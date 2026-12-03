import { useState } from 'react';
import { Check, Globe, Languages as LanguagesIcon, Plus } from '../../components/icons';
import { PageHeader } from '../../components/ui/PageHeader';
import { Tabs, TabPanel } from '../../components/ui/Tabs';
import { RichSelect } from '../../components/ui/RichSelect';
import { TextArea, TextField } from '../../components/ui/Field';
import { Flag, LangLabel } from '../../components/language/Flag';
import { EmptyState } from '../../components/ui/Misc';
import { useToast } from '../../components/ui/toastContext';
import { useStore } from '../../app/store';
import { langInfo, type LangCode } from '../../data/demo';
import { BRAND_COPY, RTL } from '../../data/content';
import { BrandTranslateModal } from './BrandTranslateModal';
import { AddLanguageModal } from './AddLanguageModal';
import '../brands/brands.css';
import './languages.css';

type TabId = 'languages' | 'content';

const OK = '#3ddc6f';
const OFF = '#8796bd';

/** Dot + label status, as in the Figma language screens */
function Dot({ on, label, plain }: { on: boolean; label?: string; plain?: boolean }) {
  return (
    <span className={`bm-status${plain ? ' bm-status--plain' : ''}`} style={{ '--c': on ? OK : OFF } as React.CSSProperties}>
      <i aria-hidden="true" /> {label ?? (on ? 'Active' : 'Inactive')}
    </span>
  );
}

export function Languages() {
  const { workspaceLanguages, addLanguage, activeLanguages, toggleLanguage, products, markets, brands, brandTranslations, saveBrandTranslation } = useStore();
  const toast = useToast();
  const [tab, setTab] = useState<TabId>('languages');
  const [selected, setSelected] = useState<LangCode>('EN');
  const [adding, setAdding] = useState(false);
  const [brandId, setBrandId] = useState(brands[0]?.id ?? '');
  const [lang, setLang] = useState<LangCode>('EN');
  const [translating, setTranslating] = useState(false);

  const sel = langInfo(selected);
  const languages = workspaceLanguages.map(langInfo);
  const targeting = products.filter((p) => [...p.readyLanguages, ...p.pendingLanguages].includes(selected));
  const ready = products.filter((p) => p.readyLanguages.includes(selected));
  const inMarkets = markets.filter((m) => m.languages.includes(selected));
  const brand = brands.find((b) => b.id === brandId) ?? brands[0];
  const brandProducts = brand ? products.filter((p) => p.brand === brand.name) : [];
  const isSource = !!brand && lang === brand.language;
  const saved = brand ? brandTranslations[`${brand.id}:${lang}`] : undefined;
  const rtl = RTL.includes(lang);
  // Prepared sample copy for this brand in the chosen language (when there is one)
  const prepared = brand ? BRAND_COPY[brand.id]?.[lang] : undefined;

  // Editable copy of the brand's content in the chosen language (the source language is read-only here)
  const valuesFor = () =>
    brand
      ? isSource
        ? { tagline: brand.tagline, description: brand.description }
        : {
            tagline: saved?.tagline ?? prepared?.tagline ?? brand.tagline,
            description: saved?.description ?? prepared?.description ?? brand.description,
          }
      : { tagline: '', description: '' };
  const [edit, setEdit] = useState<{ key: string; tagline: string; description: string } | null>(null);
  const key = `${brand?.id}:${lang}:${saved?.updated ?? ''}`;
  const form = edit && edit.key === key ? edit : { key, ...valuesFor() };
  // Fields start from the saved translation, or from the brand's original content so only the translated wording needs editing
  const base = valuesFor();
  // A prepared translation can be saved as it is; original text copied into the form must be edited first
  const dirty = !isSource && ((!saved && !!prepared) || form.tagline !== base.tagline || form.description !== base.description);

  const openContent = (code: LangCode) => {
    setLang(code);
    setTab('content');
  };

  return (
    <div className="stack">
      <PageHeader
        title="Languages"
        description="Manage your brand content in multiple languages. English is the default language."
        actions={
          <button type="button" className="btn btn--primary" onClick={() => setAdding(true)}>
            <Plus aria-hidden="true" /> Add Language
          </button>
        }
      />

      <Tabs<TabId>
        label="Language sections"
        idPrefix="lang"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'languages', label: 'Languages' },
          { id: 'content', label: 'Brand Content' },
        ]}
      />

      {tab === 'languages' && (
        <TabPanel idPrefix="lang" id="languages">
          <div className="bl-split">
            <section className="bl-panel" aria-labelledby="ll-title">
              <div className="bl-inner">
                <h2 id="ll-title" className="bl-title">
                  Language list
                </h2>
                <p className="bl-sub">
                  {activeLanguages.length} of {languages.length} languages active
                </p>
                <ul className="bl-list">
                  {languages.map((l) => {
                    const active = activeLanguages.includes(l.code);
                    const count = products.filter((p) => p.readyLanguages.includes(l.code)).length;
                    return (
                      <li key={l.code}>
                        <button
                          type="button"
                          className={`bl-lang${selected === l.code ? ' is-active' : ''}`}
                          onClick={() => setSelected(l.code)}
                          aria-pressed={selected === l.code}
                        >
                          <Flag code={l.code} size="lg" />
                          <span className="bl-lang__main">
                            <span className="bl-lang__name">
                              {l.name}{' '}
                              {l.native !== l.name && (
                                <span className="bl-lang__native" lang={l.code.toLowerCase()}>
                                  ({l.native})
                                </span>
                              )}
                              {l.isDefault && <span className="lang-default">Default</span>}
                            </span>
                            <span className="bl-lang__meta">
                              Content ready for {count} of {products.length} editions · {l.dir}
                            </span>
                          </span>
                          <Dot on={active} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </section>

            <aside className="bl-panel bl-detail" aria-live="polite" aria-label="Language details">
              <span className="bl-chip">Language Details</span>
              <div className="bl-detail__box">
                <p className="bl-detail__name" lang={sel.code.toLowerCase()}>
                  <Flag code={sel.code} size="lg" /> {sel.native}
                </p>
                <p className="bl-detail__sub">
                  {sel.name} · {sel.dir === 'RTL' ? 'Right-to-left script' : 'Left-to-right script'}
                </p>
              </div>

              <dl className="bl-facts">
                <div>
                  <dt>Status</dt>
                  <dd>
                    <Dot on={activeLanguages.includes(sel.code)} />
                  </dd>
                </div>
                <div>
                  <dt>Editions ready</dt>
                  <dd>
                    {ready.length} / {targeting.length || '—'}
                  </dd>
                </div>
                <div>
                  <dt>Code</dt>
                  <dd>{sel.code}</dd>
                </div>
                <div>
                  <dt>Markets</dt>
                  <dd>{inMarkets.map((m) => m.code).join(' · ') || '—'}</dd>
                </div>
              </dl>

              <h3 className="bl-detail__targets">
                Products targeting <LangLabel code={sel.code} size="sm" />
              </h3>
              {targeting.length ? (
                <ul className="bl-products">
                  {targeting.map((p) => (
                    <li key={p.sku}>
                      <span>
                        <b>{p.name}</b>
                        <small>{p.sku}</small>
                      </span>
                      <Dot plain on={p.readyLanguages.includes(sel.code)} label={p.readyLanguages.includes(sel.code) ? 'Ready' : 'Pending'} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="small muted">No products target this language yet.</p>
              )}

              <div className="bl-actions">
                {!sel.isDefault && (
                  <button
                    type="button"
                    className="btn btn--hud"
                    onClick={() => {
                      const was = activeLanguages.includes(sel.code);
                      toggleLanguage(sel.code);
                      toast({ tone: 'info', title: `${sel.name} ${was ? 'deactivated' : 'activated'}` });
                    }}
                  >
                    {activeLanguages.includes(sel.code) ? 'Deactivate' : 'Activate'}
                  </button>
                )}
                {!sel.isDefault && brands.length > 0 && (
                  <button type="button" className="btn btn--primary" onClick={() => openContent(sel.code)}>
                    <LanguagesIcon aria-hidden="true" /> Translate Content
                  </button>
                )}
              </div>
            </aside>
          </div>
        </TabPanel>
      )}

      {tab === 'content' && !brand && (
        <TabPanel idPrefix="lang" id="content">
          <div className="bl-panel">
            <EmptyState icon={<Globe />} title="No brands yet" text="Add a brand in Brand Management to prepare its content by language." />
          </div>
        </TabPanel>
      )}

      {tab === 'content' && brand && (
        <TabPanel idPrefix="lang" id="content">
          <div className="bl-split bl-split--content">
            <section className="bl-panel" aria-labelledby="sl-title">
              <div className="bl-inner">
                <h2 id="sl-title" className="bl-title">
                  Select Language
                </h2>
                <ul className="bl-list bl-list--radio" role="radiogroup" aria-label="Select language">
                  {languages.map((l) => {
                    const on = lang === l.code;
                    return (
                      <li key={l.code}>
                        <button type="button" role="radio" aria-checked={on} className={`bl-lang bl-lang--pick${on ? ' is-active' : ''}`} onClick={() => setLang(l.code)}>
                          <Flag code={l.code} size="lg" />
                          <span className="bl-lang__name">
                            {l.name}{' '}
                            {l.native !== l.name && (
                              <span className="bl-lang__native" lang={l.code.toLowerCase()}>
                                ({l.native})
                              </span>
                            )}
                            {l.isDefault && <span className="lang-default">Default</span>}
                          </span>
                          <span className={`bl-radio${on ? ' is-on' : ''}`} aria-hidden="true">
                            {on && <Check />}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </section>

            <section className="bl-panel" aria-labelledby="bc-title">
              <div className="bl-inner bl-inner--form">
                <div className="bl-form__head">
                  <div>
                    <h2 id="bc-title" className="bl-title">
                      Brand Content - {langInfo(lang).name}
                    </h2>
                    <p className="bl-sub">Manage your brand content for the selected language</p>
                  </div>
                  <Dot on={activeLanguages.includes(lang)} />
                </div>

                <div className="bl-form">
                  <RichSelect
                    label="Brand Name"
                    required
                    value={brand.id}
                    onChange={setBrandId}
                    options={brands.map((b) => ({ value: b.id, label: b.name }))}
                  />
                  <TextField
                    label="Tagline"
                    value={form.tagline}
                    readOnly={isSource}
                    dir={rtl ? 'rtl' : 'ltr'}
                    lang={lang.toLowerCase()}
                    placeholder={`Tagline in ${langInfo(lang).name}`}
                    onChange={(e) => setEdit({ ...form, tagline: e.target.value })}
                  />
                  <TextArea
                    label="Description"
                    rows={4}
                    value={form.description}
                    readOnly={isSource}
                    dir={rtl ? 'rtl' : 'ltr'}
                    lang={lang.toLowerCase()}
                    placeholder={`Description in ${langInfo(lang).name}`}
                    onChange={(e) => setEdit({ ...form, description: e.target.value })}
                  />
                  {isSource ? (
                    <p className="field__hint">This is the original brand content. Edit it in Brand Management.</p>
                  ) : (
                    <p className="field__hint">
                      {saved
                        ? 'Saved translation.'
                        : prepared
                          ? `Prepared ${langInfo(lang).name} content for ${brand.name} — review and edit it, then save.`
                          : `No prepared ${langInfo(lang).name} content — ${brand.name}’s original ${langInfo(brand.language).name} text is loaded for you to edit.`}
                    </p>
                  )}

                  <div>
                    <p className="field__label">Products</p>
                    {brandProducts.length ? (
                      <ul className="bl-products bl-products--boxed">
                        {brandProducts.map((p) => {
                          const isReady = p.readyLanguages.includes(lang);
                          return (
                            <li key={p.sku}>
                              <span>
                                <b>{p.name}</b>
                                <small>{p.sku}</small>
                              </span>
                              <Dot plain on={isReady} label={isReady ? 'Ready' : 'Pending'} />
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="small muted">No products for this brand yet.</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="bl-foot">
                <button type="button" className="btn btn--secondary" disabled={isSource || !dirty} onClick={() => setEdit(null)}>
                  Reset
                </button>
                <div className="bl-foot__right">
                  {!isSource && (
                    <button type="button" className="btn btn--hud" onClick={() => setTranslating(true)}>
                      <LanguagesIcon aria-hidden="true" /> Translate Content
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn--primary"
                    disabled={isSource || !dirty}
                    onClick={() => {
                      saveBrandTranslation(brand.id, lang, { name: saved?.name ?? '', tagline: form.tagline.trim(), description: form.description.trim() });
                      setEdit(null);
                      toast({ tone: 'success', title: 'Brand content saved', text: `${brand.name} · ${langInfo(lang).name}` });
                    }}
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </section>
          </div>
        </TabPanel>
      )}

      {translating && brand && !isSource && (
        <BrandTranslateModal brand={brand} target={lang} onClose={() => setTranslating(false)} onSaved={() => setTranslating(false)} />
      )}

      <AddLanguageModal
        open={adding}
        existing={workspaceLanguages}
        onClose={() => setAdding(false)}
        onAdd={(code) => {
          addLanguage(code);
          setSelected(code);
          setTab('languages');
          toast({ tone: 'success', title: `${langInfo(code).name} added`, text: 'Added to your languages and marked Active.' });
        }}
      />
    </div>
  );
}
