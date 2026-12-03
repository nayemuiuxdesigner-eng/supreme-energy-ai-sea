import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Download, FileText, Info } from '../../components/icons';
import { PageHeader } from '../../components/ui/PageHeader';
import { DemoNote, EmptyState } from '../../components/ui/Misc';
import { useToast } from '../../components/ui/toastContext';
import { useStore } from '../../app/store';
import { langInfo, type LangCode } from '../../data/demo';
import { LangLabel } from '../../components/language/Flag';
import { FIELD_LABELS, PDF_SUPPORTED, RTL, contentFor } from '../../data/content';
import { baseSku } from '../../lib/labels';
import { downloadContentPdf, downloadContentText, exportFileName, type ExportMeta } from '../../lib/exportContent';
import './translation.css';

/** Preferred market per language for the demo export */
const MARKET_FOR: Partial<Record<LangCode, string>> = { FR: 'FR', ES: 'US', AR: 'SA', EN: 'US' };

/** Translation Output Preview — what the customer downloads (content only, not packaging artwork). */
export function Output() {
  const [params] = useSearchParams();
  const toast = useToast();
  const { products, inventory, getTranslation, markets, masterContent } = useStore();
  const [busy, setBusy] = useState(false);

  const sku = params.get('sku') ?? 'SEA-001';
  const target = (params.get('target') as LangCode) ?? 'FR';
  const item = inventory.find((i) => i.sku === sku);
  const product = products.find((p) => p.sku === baseSku(sku));
  const t = product ? getTranslation(sku, target) : undefined;

  if (!product || !t) {
    return (
      <div className="stack">
        <PageHeader eyebrow="Translation output" title="No output yet" />
        <div className="panel">
          <EmptyState
            icon={<FileText />}
            title="This translation hasn’t been saved"
            text="Translate the product and save it before previewing the output."
            action={
              <Link to={`/translation?sku=${sku}&target=${target}`} className="btn btn--primary">
                Open translation
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const name = (c: LangCode) => langInfo(c).name;
  const marketCode = MARKET_FOR[target];
  const market = markets.find((m) => m.code === marketCode)?.country ?? 'Not assigned';
  const masterLang: LangCode = product.brand === 'Supremo' ? 'ES' : 'EN';
  const source = t.source === masterLang ? masterContent(product.sku) : contentFor(product.sku, t.source);
  const labels = FIELD_LABELS[target] ?? FIELD_LABELS.EN!;
  const rtl = RTL.includes(target);
  const pdfOk = PDF_SUPPORTED.includes(target);

  const meta: ExportMeta = {
    productName: item ? `${item.name} (${item.size})` : product.name,
    sku,
    brand: product.brand,
    edition: product.edition,
    size: product.size,
    sourceLang: name(t.source),
    targetLang: name(target),
    market,
    status: t.status,
    labels,
    image: product.image,
  };

  const pdf = async () => {
    setBusy(true);
    try {
      await downloadContentPdf(meta, t.content, source);
      toast({ tone: 'success', title: 'PDF downloaded', text: exportFileName(meta, 'pdf') });
    } catch {
      toast({ tone: 'warning', title: 'PDF could not be created', text: 'Please try again.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="stack">
      <Link to={`/translation?sku=${sku}&target=${target}`} className="link" style={{ width: 'max-content' }}>
        <ArrowLeft aria-hidden="true" /> Back to translation
      </Link>
      <PageHeader
        eyebrow="Translation output"
        title="What the customer downloads"
        description={
          <>
            {item?.name ?? product.name} · <LangLabel code={t.source} /> → <LangLabel code={target} /> · {market}
          </>
        }
      />

      <div className="panel out-bar">
        <p className="small muted">
          <Info aria-hidden="true" style={{ width: 14, height: 14, verticalAlign: -2, marginRight: 6 }} />
          A localized <strong className="text-white">content</strong> export — not a packaging design or final artwork.
        </p>
        <div className="actions">
          <button type="button" className="btn btn--secondary" onClick={() => downloadContentText(meta, t.content)}>
            <FileText aria-hidden="true" /> Download .txt
          </button>
          <button
            type="button"
            className="btn btn--primary"
            onClick={pdf}
            disabled={!pdfOk || busy}
            title={pdfOk ? undefined : 'PDF fonts for this script are not yet integrated'}
          >
            <Download aria-hidden="true" /> {busy ? 'Creating PDF…' : 'Download PDF'}
          </button>
        </div>
      </div>
      {!pdfOk && (
        <DemoNote>
          PDF export for <LangLabel code={target} /> needs an embedded font for its script, which is not yet integrated. Use the
          .txt download for now.
        </DemoNote>
      )}

      <article className="out-doc" aria-label="Output preview">
        <div className="out-doc__band">
          <img src="/brand/supreme-icon.png" alt="" />
          <div>
            <p className="out-doc__brand">SUPREME ENERGY Ai-SEA</p>
            <p className="out-doc__kind">Localized product content export</p>
          </div>
        </div>

        <div className="out-doc__body">
          <p className="out-doc__demo">
            <strong>DEMONSTRATION DOCUMENT</strong>
            Illustrative sample content generated by Ai-SEA. Not legally verified and not approved label copy.
          </p>

          <div className="out-doc__head">
            <div dir={rtl ? 'rtl' : 'ltr'} lang={target.toLowerCase()}>
              <p className="out-doc__title">{t.content.name}</p>
              <p className="out-doc__sub" dir="ltr">
                {product.brand} · {product.edition} · {product.size}
              </p>
            </div>
            {product.image && <img className="out-doc__can" src={product.image} alt="" />}
          </div>

          <dl className="out-meta">
            {[
              ['Product', product.name],
              ['SKU', product.sku],
              ['Target market', market],
              ['Source language', <LangLabel code={t.source} />],
              ['Target language', <LangLabel code={target} />],
              ['Translation status', t.status],
              ['Review status', 'Not legally reviewed (demo)'],
              ['File name', pdfOk ? exportFileName(meta, 'pdf') : exportFileName(meta, 'txt')],
              ['Last updated', t.updated],
            ].map(([k, v]) => (
              <div key={String(k)}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>

          <div dir={rtl ? 'rtl' : 'ltr'} lang={target.toLowerCase()} style={{ display: 'grid', gap: 22 }}>
            <section className="out-sec">
              <h3>{labels.description}</h3>
              <p>{t.content.description}</p>
            </section>
            <section className="out-sec">
              <h3>{labels.ingredients}</h3>
              <p>{t.content.ingredients}</p>
            </section>
            <section className="out-sec">
              <h3>{labels.nutrition}</h3>
              <table>
                <tbody>
                  {t.content.nutrition.map((n) => (
                    <tr key={n.label}>
                      <th scope="row">{n.label}</th>
                      <td>{n.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
            <section className="out-sec">
              <h3>{labels.warning}</h3>
              <p>{t.content.warning}</p>
            </section>
          </div>

          <div className="out-ref">
            <strong>
              Source content (<LangLabel code={t.source} size="sm" />) — for reference
            </strong>
            <br />
            {source.name}. {source.description}
          </div>
        </div>

        <p className="out-doc__foot">Demonstration export · Content only — not packaging artwork</p>
      </article>
    </div>
  );
}
