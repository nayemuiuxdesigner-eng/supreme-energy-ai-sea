import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertTriangle, ArrowRight, CheckCircle2, Download, FileOutput, FileText, Info, Languages, Save, Sparkles, X } from '../../components/icons';
import { TblDownload, TblEye, TblFile, TblTranslate } from '../../components/icons/tableIcons';
import { PageHeader } from '../../components/ui/PageHeader';
import { TextArea, TextField } from '../../components/ui/Field';
import { RichSelect } from '../../components/ui/RichSelect';
import { EmptyState } from '../../components/ui/Misc';
import { StatusPill } from '../../components/ui/StatusPill';
import { ProductThumb } from '../../components/product/ProductThumb';
import { useToast } from '../../components/ui/toastContext';
import { useStore, type InventoryItem } from '../../app/store';
import { langInfo, type LangCode } from '../../data/demo';
import { LangLabel } from '../../components/language/Flag';
import { LanguageSelect } from '../../components/language/LanguageSelect';
import { RTL, contentFor, hasSampleContent, type ProductContent } from '../../data/content';
import { baseSku } from '../../lib/labels';
import { ContentView } from '../products/ProductDetail';
import '../brands/brands.css';
import '../products/products.css';
import './translation.css';

const langName = (c: LangCode) => langInfo(c).name;
type StatusFilter = 'all' | 'needs' | 'done';
type Phase = 'idle' | 'loading' | 'done' | 'error';
type View =
  | { kind: 'idle' }
  | { kind: 'details'; sku: string }
  | { kind: 'files'; sku: string }
  | { kind: 'edit'; sku: string }
  | { kind: 'batch'; phase: 'loading' | 'done'; skus: string[]; skipped: string[] };

/** Product images from the Figma Label Translation design (first 12 label items, in list order) */
function LabelThumb({ item, items }: { item: InventoryItem; items: InventoryItem[] }) {
  const idx = items.findIndex((i) => i.sku === item.sku);
  if (idx < 0 || idx >= 12) {
    return (
      <span className="products-table__thumb">
        <ProductThumb image={item.image} theme={item.theme} />
      </span>
    );
  }
  return (
    <span className="tr-thumb">
      <img src={`/products/lt/${String(idx + 1).padStart(2, '0')}.png`} alt="" loading="lazy" />
    </span>
  );
}

const itemTitle = (i: InventoryItem) => i.name;
const itemSub = (i: InventoryItem) => `${i.sku} · ${i.size}`;

export function Translation() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { products, inventory, workspaceLanguages, activeLanguages, masterContent, getTranslation, saveTranslation, translations } = useStore();
  const langOptions = workspaceLanguages.filter((c) => activeLanguages.includes(c));

  // Every label item (product × pack format) — 12 in the sample workspace
  const items = inventory;
  const byId = (sku: string) => items.find((i) => i.sku === sku);

  const [source, setSource] = useState<LangCode>((params.get('source') as LangCode) || 'EN');
  const [target, setTarget] = useState<LangCode>((params.get('target') as LangCode) || 'FR');
  const initial = params.get('sku');
  const [selected, setSelected] = useState<Set<string>>(new Set(initial && byId(initial) ? [initial] : []));
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [view, setView] = useState<View>({ kind: 'idle' });
  const [hint, setHint] = useState('');

  // Single-product editor state (the original translate → edit → save workflow)
  const [phase, setPhase] = useState<Phase>('idle');
  const [draft, setDraft] = useState<ProductContent | null>(null);
  const [baseline, setBaseline] = useState<ProductContent | null>(null);
  const [error, setError] = useState('');
  const [savedStatus, setSavedStatus] = useState<'Translated' | 'Ready for use' | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const parentOf = (sku: string) => products.find((p) => p.sku === baseSku(sku));
  const originalFor = (sku: string): ProductContent => {
    const p = parentOf(sku);
    if (!p) return { name: '', description: '', ingredients: '', nutrition: [], warning: '' };
    const masterLang: LangCode = p.brand === 'Supremo' ? 'ES' : 'EN';
    return source === masterLang ? masterContent(p.sku) : contentFor(p.sku, source);
  };
  const emptyDraftFor = (original: ProductContent): ProductContent => ({
    name: '',
    description: '',
    ingredients: '',
    nutrition: original.nutrition.map((n) => ({ ...n })),
    warning: '',
  });
  /** What "Translate" produces: the prepared sample translation, or an empty draft to fill in by hand */
  const generate = (sku: string): ProductContent => {
    const p = parentOf(sku);
    return hasSampleContent(target) && p ? contentFor(p.sku, target) : emptyDraftFor(originalFor(sku));
  };
  const problemFor = (sku: string): string => {
    if (source === target) return 'Choose a target language that is different from the source language.';
    if (!originalFor(sku).description) return `There is no ${langName(source)} content to translate from yet for this product.`;
    return '';
  };

  const statusOf = (sku: string) => getTranslation(sku, target)?.status ?? null;
  const translatedLangs = (sku: string) => workspaceLanguages.filter((l) => translations[`${sku}:${l}`]);

  // Changing the languages restarts an open editor from whatever is saved
  const viewRef = useRef(view);
  viewRef.current = view;
  useEffect(() => {
    // Any translation still being prepared was for the previous language — drop it so it can't appear under the new one
    window.clearTimeout(timer.current);
    const v = viewRef.current;
    if (v.kind === 'edit') {
      const t = getTranslation(v.sku, target);
      setPhase(t ? 'done' : 'idle');
      setDraft(t?.content ?? null);
      setBaseline(t?.content ?? null);
      setSavedStatus(t?.status ?? null);
      setError('');
    } else if (v.kind === 'batch') {
      // Batch results belong to the old language pair
      setView({ kind: 'idle' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source, target]);

  const changeSource = (c: LangCode) => {
    setSource(c);
    // The two languages can't be the same: move the target to the next available language
    if (c === target) setTarget(langOptions.find((l) => l !== c) ?? target);
  };

  const openEditor = (sku: string, autoTranslate: boolean) => {
    const t = getTranslation(sku, target);
    setView({ kind: 'edit', sku });
    setHint('');
    setError('');
    setPhase(t ? 'done' : 'idle');
    setDraft(t?.content ?? null);
    setBaseline(t?.content ?? null);
    setSavedStatus(t?.status ?? null);
    if (autoTranslate && !t) translateOne(sku);
  };

  const translateOne = (sku: string) => {
    const problem = problemFor(sku);
    if (problem) {
      setError(problem);
      setPhase('error');
      return;
    }
    setError('');
    setPhase('loading');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const result = generate(sku);
      setDraft(result);
      setBaseline(result);
      setSavedStatus(null);
      setPhase('done');
    }, 1400);
  };

  const translateSelected = () => {
    const skus = items.filter((i) => selected.has(i.sku)).map((i) => i.sku);
    if (!skus.length) {
      setHint('Select at least one product to translate.');
      return;
    }
    setHint('');
    if (skus.length === 1) {
      openEditor(skus[0], true);
      return;
    }
    const ok = skus.filter((s) => !problemFor(s));
    const skipped = skus.filter((s) => problemFor(s));
    setView({ kind: 'batch', phase: 'loading', skus: ok, skipped });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      // Every product gets its own draft, saved as "Translated" so it can be reviewed one by one
      ok.forEach((s) => {
        if (!getTranslation(s, target)) saveTranslation(s, target, { status: 'Translated', content: generate(s), source, updated: new Date().toLocaleString() });
      });
      setView({ kind: 'batch', phase: 'done', skus: ok, skipped });
      toast({ tone: 'success', title: `${ok.length} products translated`, text: `${langName(source)} → ${langName(target)} · saved as drafts` });
    }, 1600);
  };

  const save = (status: 'Translated' | 'Ready for use') => {
    if (view.kind !== 'edit' || !draft) return;
    const it = byId(view.sku);
    saveTranslation(view.sku, target, { status, content: draft, source, updated: new Date().toLocaleString() });
    setSavedStatus(status);
    setBaseline(draft);
    toast({
      tone: 'success',
      title: status === 'Ready for use' ? 'Marked ready for use' : 'Translation saved',
      text: `${it?.name ?? ''} · ${langName(source)} → ${langName(target)}`,
    });
  };

  const edited = useMemo(() => {
    if (!draft || !baseline) return new Set<string>();
    const s = new Set<string>();
    (['name', 'description', 'ingredients', 'warning'] as const).forEach((k) => draft[k] !== baseline[k] && s.add(k));
    draft.nutrition.forEach((n, i) => n.value !== baseline.nutrition[i]?.value && s.add(`n${i}`));
    return s;
  }, [draft, baseline]);
  const dirty = edited.size > 0 && savedStatus !== null;
  const rtl = RTL.includes(target);

  const counts = { done: items.filter((i) => statusOf(i.sku)).length, needs: items.filter((i) => !statusOf(i.sku)).length };
  const listed = items.filter((i) => statusFilter === 'all' || (statusFilter === 'done' ? !!statusOf(i.sku) : !statusOf(i.sku)));
  const allOn = listed.length > 0 && listed.every((i) => selected.has(i.sku));
  const someOn = listed.some((i) => selected.has(i.sku));
  const toggle = (sku: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(sku)) n.delete(sku);
      else n.add(sku);
      return n;
    });
  const toggleAll = () =>
    setSelected((s) => {
      const n = new Set(s);
      if (allOn) listed.forEach((i) => n.delete(i.sku));
      else listed.forEach((i) => n.add(i.sku));
      return n;
    });
  const closePanel = () => {
    setView({ kind: 'idle' });
    setPhase('idle');
  };

  const panelItem = view.kind === 'details' || view.kind === 'files' || view.kind === 'edit' ? byId(view.sku) : undefined;

  /* ---------------- Right-hand panel ---------------- */
  let panel: React.ReactNode;

  if (view.kind === 'idle' || (view.kind !== 'batch' && !panelItem)) {
    // Nothing chosen: only the generic "Ready To Translate" panel — no product details
    panel = (
      <section className="tr-panel tr-target" aria-labelledby="tr-title">
        <div className="tr-panel__head">
          <p className="tr-lang">
            Target · <LangLabel code={target} size="sm" />
          </p>
          <h2 id="tr-title" className="tr-panel__title">
            Translated Content
          </h2>
        </div>
        <div className="tr-ready">
          <span className="tr-ready__icon" aria-hidden="true">
            <Sparkles />
          </span>
          <h3>Ready To Translate</h3>
          <p>
            {selected.size
              ? `Press Translate to prepare ${langName(target)} content for the ${selected.size === 1 ? 'selected product' : `${selected.size} selected products`}.`
              : `Select one or more products, then press Translate to prepare ${langName(target)} content.`}
          </p>
          {hint && (
            <p className="tr-hint" role="alert">
              {hint}
            </p>
          )}
        </div>
        <button type="button" className="btn btn--primary tr-go" onClick={translateSelected}>
          <Languages aria-hidden="true" /> Translate{selected.size > 1 ? ` ${selected.size} Products` : ''}
        </button>
      </section>
    );
  } else if (view.kind === 'batch') {
    panel = (
      <section className="tr-panel tr-target" aria-labelledby="tr-title" aria-busy={view.phase === 'loading'}>
        <div className="tr-panel__head">
          <p className="tr-lang">
            Target · <LangLabel code={target} size="sm" />
          </p>
          <h2 id="tr-title" className="tr-panel__title">
            Translated Content
          </h2>
          {view.phase === 'done' && (
            <button type="button" className="bm-icon-btn" aria-label="Close" onClick={closePanel}>
              <X aria-hidden="true" />
            </button>
          )}
        </div>
        {view.phase === 'loading' ? (
          <div className="tr-loading" role="status">
            <span className="tr-loading__orb" aria-hidden="true">
              <span className="spinner-dots" />
            </span>
            <p>
              Preparing {view.skus.length} <LangLabel code={target} /> translations…
            </p>
          </div>
        ) : (
          <>
            <p className="tr-batch__sum">
              <CheckCircle2 aria-hidden="true" /> {view.skus.length} products translated into {langName(target)}
            </p>
            <ul className="tr-batch">
              {view.skus.map((s) => {
                const it = byId(s);
                return (
                  <li key={s}>
                    <span>
                      <b>{it ? itemTitle(it) : s}</b>
                      <small>{it ? itemSub(it) : ''}</small>
                    </span>
                    <button type="button" className="btn btn--hud btn--sm" onClick={() => openEditor(s, false)}>
                      Review
                    </button>
                  </li>
                );
              })}
            </ul>
            {view.skipped.length > 0 && (
              <p className="tr-hint">
                {view.skipped.length} skipped — no {langName(source)} content to translate from.
              </p>
            )}
            <p className="small muted" style={{ marginTop: 10 }}>
              Drafts are saved. Review each product to edit it or mark it ready for use.
            </p>
          </>
        )}
      </section>
    );
  } else if (view.kind === 'details' && panelItem) {
    const orig = originalFor(panelItem.sku);
    panel = (
      <section className="tr-panel tr-target" aria-labelledby="tr-title">
        <div className="tr-panel__head">
          <p className="tr-lang">
            Source · <LangLabel code={source} size="sm" />
          </p>
          <h2 id="tr-title" className="tr-panel__title">
            Product Details
          </h2>
          <button type="button" className="bm-icon-btn" aria-label="Close details" onClick={closePanel}>
            <X aria-hidden="true" />
          </button>
        </div>
        <div className="tr-who">
          <LabelThumb item={panelItem} items={items} />
          <span className="prd-list__name">
            <b>{itemTitle(panelItem)}</b>
            <small>{itemSub(panelItem)}</small>
          </span>
        </div>
        {orig.description ? (
          <ContentView c={orig} dir={RTL.includes(source) ? 'rtl' : 'ltr'} />
        ) : (
          <EmptyState icon={<AlertTriangle />} title="No source content" text="Add content to this product before translating." />
        )}
        <button
          type="button"
          className="btn btn--primary tr-go"
          onClick={() => {
            setSelected(new Set([panelItem.sku]));
            openEditor(panelItem.sku, true);
          }}
        >
          <Languages aria-hidden="true" /> Translate
        </button>
      </section>
    );
  } else if (view.kind === 'files' && panelItem) {
    const langs = translatedLangs(panelItem.sku);
    panel = (
      <section className="tr-panel tr-target" aria-labelledby="tr-title">
        <div className="tr-panel__head">
          <p className="tr-lang">{itemTitle(panelItem)}</p>
          <h2 id="tr-title" className="tr-panel__title">
            Translated Files
          </h2>
          <button type="button" className="bm-icon-btn" aria-label="Close files" onClick={closePanel}>
            <X aria-hidden="true" />
          </button>
        </div>
        <div className="tr-who">
          <LabelThumb item={panelItem} items={items} />
          <span className="prd-list__name">
            <b>{itemTitle(panelItem)}</b>
            <small>{itemSub(panelItem)}</small>
          </span>
        </div>
        {langs.length ? (
          <ul className="tr-files">
            {langs.map((l) => {
              const t = translations[`${panelItem.sku}:${l}`];
              return (
                <li key={l}>
                  <span className="tr-files__icon" aria-hidden="true">
                    <FileText />
                  </span>
                  <span className="tr-files__main">
                    <b>
                      {itemTitle(panelItem)} — {langName(l)}
                    </b>
                    <small>
                      {langName(t.source)} → {langName(l)} · {t.updated}
                    </small>
                  </span>
                  <StatusPill tone={t.status === 'Ready for use' ? 'success' : 'info'}>{t.status}</StatusPill>
                  <Link to={`/translation/output?sku=${panelItem.sku}&target=${l}`} className="btn btn--hud btn--sm">
                    <Download aria-hidden="true" /> Open
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState icon={<FileText />} title="No translated files yet" text="Translate this product to create its files." />
        )}
      </section>
    );
  } else if (view.kind === 'edit' && panelItem) {
    panel = (
      <section className="tr-panel tr-target" aria-labelledby="tr-title" aria-busy={phase === 'loading'}>
        <div className="tr-panel__head">
          <p className="tr-lang">
            Target · <LangLabel code={target} size="sm" />
          </p>
          <h2 id="tr-title" className="tr-panel__title">
            Translated Content
          </h2>
          {savedStatus && <StatusPill tone={savedStatus === 'Ready for use' ? 'success' : 'info'}>{savedStatus}</StatusPill>}
          <button type="button" className="bm-icon-btn" aria-label="Close translation" onClick={closePanel}>
            <X aria-hidden="true" />
          </button>
        </div>
        <div className="tr-who">
          <LabelThumb item={panelItem} items={items} />
          <span className="prd-list__name">
            <b>{itemTitle(panelItem)}</b>
            <small>{itemSub(panelItem)}</small>
          </span>
        </div>

        {phase === 'idle' && (
          <div className="tr-ready">
            <span className="tr-ready__icon" aria-hidden="true">
              <Sparkles />
            </span>
            <h3>Ready To Translate</h3>
            <p>
              Press Translate to prepare {langName(target)} content for {panelItem.name}.
            </p>
          </div>
        )}

        {phase === 'loading' && (
          <div className="tr-loading" role="status">
            <span className="tr-loading__orb" aria-hidden="true">
              <span className="spinner-dots" />
            </span>
            <p>
              Preparing <LangLabel code={target} /> translation…
            </p>
          </div>
        )}

        {phase === 'error' && (
          <div className="tr-error" role="alert">
            <AlertTriangle aria-hidden="true" />
            <div>
              <p className="tr-error__title">Translation could not start</p>
              <p>{error}</p>
            </div>
          </div>
        )}

        {phase === 'done' && draft && !hasSampleContent(target) && (
          <p className="tr-manual">
            <Info aria-hidden="true" />
            <span>
              No sample <LangLabel code={target} size="sm" /> translation is available — enter the content below.
            </span>
          </p>
        )}

        {phase === 'done' && draft && (
          <div className="tr-edit" dir={rtl ? 'rtl' : 'ltr'} lang={target.toLowerCase()}>
            <div className={edited.has('name') ? 'is-edited' : undefined}>
              <TextField label="Product name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </div>
            <div className={edited.has('description') ? 'is-edited' : undefined}>
              <TextArea label="Description" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
            </div>
            <div className={edited.has('ingredients') ? 'is-edited' : undefined}>
              <TextArea label="Ingredients" value={draft.ingredients} onChange={(e) => setDraft({ ...draft, ingredients: e.target.value })} />
            </div>
            <fieldset className="tr-nutri">
              <legend className="field__label">Product facts</legend>
              {draft.nutrition.map((n, i) => (
                <div key={i} className={`tr-nutri__row${edited.has(`n${i}`) ? ' is-edited' : ''}`}>
                  <span>{n.label}</span>
                  <input
                    className="input"
                    aria-label={n.label}
                    value={n.value}
                    onChange={(e) =>
                      setDraft({ ...draft, nutrition: draft.nutrition.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)) })
                    }
                  />
                </div>
              ))}
            </fieldset>
            <div className={edited.has('warning') ? 'is-edited' : undefined}>
              <TextArea label="Warning" value={draft.warning} onChange={(e) => setDraft({ ...draft, warning: e.target.value })} />
            </div>
            {edited.size > 0 && <p className="small tr-edited-note">Orange markers show fields you edited.</p>}
          </div>
        )}

        <button type="button" className="btn btn--primary tr-go" onClick={() => translateOne(panelItem.sku)} disabled={phase === 'loading'}>
          <Languages aria-hidden="true" />
          {phase === 'done' ? 'Translate again' : 'Translate'}
        </button>

        {phase === 'done' && draft && (
          <div className="tr-actions2">
            <p className="small muted">
              {dirty
                ? 'You have unsaved edits.'
                : savedStatus === 'Ready for use'
                  ? 'This translation is marked ready for use.'
                  : savedStatus
                    ? 'Draft saved. Mark it ready once reviewed.'
                    : 'Review the translation, then save it.'}
            </p>
            <div className="actions">
              <button type="button" className="btn btn--secondary" onClick={() => save('Translated')}>
                <Save aria-hidden="true" /> Save draft
              </button>
              <button type="button" className="btn btn--hud" onClick={() => save('Ready for use')}>
                <CheckCircle2 aria-hidden="true" /> Mark ready for use
              </button>
              <button
                type="button"
                className="btn btn--primary"
                disabled={!savedStatus || dirty}
                title={!savedStatus ? 'Save the translation first' : dirty ? 'Save your edits first' : undefined}
                onClick={() => navigate(`/translation/output?sku=${panelItem.sku}&target=${target}`)}
              >
                <FileOutput aria-hidden="true" /> View output <ArrowRight aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </section>
    );
  }

  const editing = view.kind === 'edit' && panelItem ? panelItem : undefined;
  const originalPanel =
    editing && phase !== 'idle' ? (
      <section className="tr-panel" aria-labelledby="orig-title">
        <div className="tr-panel__head">
          <p className="tr-lang">
            Source · <LangLabel code={source} size="sm" />
          </p>
          <h2 id="orig-title" className="tr-panel__title">
            Original Content
          </h2>
        </div>
        {originalFor(editing.sku).description ? (
          <ContentView c={originalFor(editing.sku)} dir={RTL.includes(source) ? 'rtl' : 'ltr'} />
        ) : (
          <EmptyState icon={<AlertTriangle />} title="No source content" text="Add content to this product before translating." />
        )}
      </section>
    ) : null;

  return (
    <div className="stack">
      <PageHeader title="Label Translation" description="Translate and manage product label content into different languages." />

      <section className="tr-filters" aria-label="Translation setup">
        <RichSelect<StatusFilter>
          label="Product"
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: 'all', label: `All Products (${items.length})` },
            { value: 'needs', label: `Needs Translation (${counts.needs})` },
            { value: 'done', label: `Translated (${counts.done})` },
          ]}
        />
        <LanguageSelect label="Source Language" value={source} onChange={changeSource} options={langOptions} />
        <LanguageSelect label="Target Language" value={target} onChange={setTarget} options={langOptions} disabled={[source]} />
      </section>

      <div className="tr-layout">
        <section className="tr-panel tr-list" aria-label="Products">
          <table className="bm-table tr-table m-cards">
            <thead>
              <tr>
                <th scope="col" className="tr-table__check">
                  <input
                    type="checkbox"
                    className="tr-check"
                    aria-label={allOn ? 'Deselect all products' : 'Select all products'}
                    checked={allOn}
                    ref={(el) => {
                      if (el) el.indeterminate = !allOn && someOn;
                    }}
                    onChange={toggleAll}
                  />
                </th>
                <th scope="col">Product</th>
                <th scope="col">Status</th>
                <th scope="col" className="tr-table__action">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {!listed.length && (
                <tr>
                  <td colSpan={4} className="tr-empty">
                    No products match this filter.
                  </td>
                </tr>
              )}
              {listed.map((i) => {
                const st = statusOf(i.sku);
                const translated = !!st;
                const on = selected.has(i.sku);
                const open = (view.kind === 'details' || view.kind === 'files' || view.kind === 'edit') && view.sku === i.sku;
                return (
                  <tr key={i.sku} className={open ? 'is-active' : undefined}>
                    <td className="tr-table__check">
                      <input type="checkbox" className="tr-check" aria-label={`Select ${i.name}, ${i.size}`} checked={on} onChange={() => toggle(i.sku)} />
                    </td>
                    <td>
                      <span className="tr-pick">
                        <LabelThumb item={i} items={items} />
                        <span className="prd-list__name">
                          <b>{i.name}</b>
                          <small>{itemSub(i)}</small>
                        </span>
                      </span>
                    </td>
                    <td>
                      <span className="bm-status bm-status--plain" style={{ '--c': translated ? '#3ddc6f' : '#e0b51a' } as React.CSSProperties}>
                        <i aria-hidden="true" /> {st === 'Ready for use' ? 'Ready For Use' : translated ? 'Translated' : 'Needs Translate'}
                      </span>
                    </td>
                    <td className="tr-table__action">
                      <span className="bm-icon-actions">
                        {translated ? (
                          <>
                            <button type="button" className="bm-icon-btn" aria-label={`View translated files for ${i.name}, ${i.size}`} onClick={() => setView({ kind: 'files', sku: i.sku })}>
                              <TblFile aria-hidden="true" />
                            </button>
                            <Link to={`/translation/output?sku=${i.sku}&target=${target}`} className="bm-icon-btn" aria-label={`Open ${langName(target)} output for ${i.name}, ${i.size}`}>
                              <TblDownload aria-hidden="true" />
                            </Link>
                          </>
                        ) : (
                          <>
                            <button type="button" className="bm-icon-btn" aria-label={`View details for ${i.name}, ${i.size}`} onClick={() => setView({ kind: 'details', sku: i.sku })}>
                              <TblEye aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="bm-icon-btn"
                              aria-label={`Translate ${i.name}, ${i.size}`}
                              onClick={() => {
                                setSelected(new Set([i.sku]));
                                openEditor(i.sku, true);
                              }}
                            >
                              <TblTranslate aria-hidden="true" />
                            </button>
                          </>
                        )}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="tr-selcount" aria-live="polite">
            {selected.size} of {items.length} selected
          </p>
        </section>

        <div className="tr-side">
          {panel}
          {originalPanel}
        </div>
      </div>
    </div>
  );
}
