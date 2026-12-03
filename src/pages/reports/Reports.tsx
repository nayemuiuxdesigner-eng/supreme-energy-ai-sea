import { CheckCircle2, Download, Globe, Languages, Package } from '../../components/icons';
import { PageHeader } from '../../components/ui/PageHeader';
import { useToast } from '../../components/ui/toastContext';
import { useStore } from '../../app/store';
import { langInfo } from '../../data/demo';
import { Flag } from '../../components/language/Flag';
import { Stat } from '../inventory/Inventory';
import { CountryFlag } from '../../components/language/Flag';
import { COMPLIANCE_NOTE, COMPLIANCE_STATES, COMPLIANCE_VIEW } from '../../lib/compliance';
import type { Product } from '../../app/store';
import { BarChart, Donut, HBars, Legend, useSeriesToggle, type Series } from '../../components/charts/Charts';

const MARKET_SERIES: Series[] = [
  { key: 'ready', label: 'Ready', color: '#2f6bff' },
  { key: 'pending', label: 'Pending', color: 'rgba(94, 200, 255, 0.4)' },
];
const STOCK_SERIES: Series[] = [{ key: 'units', label: 'Units on hand', color: '#2f6bff' }];
const noHidden = new Set<string>();

const PRODUCT_STATUSES: Product['status'][] = ['Draft', 'In translation', 'Review required', 'Ready for use'];
const PRODUCT_STATUS_COLOR: Record<Product['status'], string> = {
  Draft: '#8796bd',
  'In translation': '#ff8a3d',
  'Review required': '#e0b51a',
  'Ready for use': '#3ddc6f',
};

export function Reports() {
  const { products, markets, activeLanguages, inventory, workspaceLanguages } = useStore();
  const toast = useToast();
  const mk = useSeriesToggle(MARKET_SERIES);

  const readySets = products.reduce((n, p) => n + p.readyLanguages.length, 0);
  const allSets = products.reduce((n, p) => n + p.readyLanguages.length + p.pendingLanguages.length, 0);

  const byMarket = markets.map((m) => {
    const ready = products.filter((p) => m.languages.every((l) => p.readyLanguages.includes(l))).length;
    return { code: m.code, country: m.country, ready, pending: products.length - ready };
  });
  const byStatus = PRODUCT_STATUSES.map((st) => ({ st, n: products.filter((p) => p.status === st).length }));
  const byCompliance = COMPLIANCE_STATES.map((st) => ({ st, n: markets.filter((m) => m.compliance === st).length }));

  const byLang = workspaceLanguages.map(langInfo).map((l) => {
    const targeting = products.filter((p) => [...p.readyLanguages, ...p.pendingLanguages].includes(l.code));
    const ready = targeting.filter((p) => p.readyLanguages.includes(l.code)).length;
    return { ...l, ready, total: targeting.length, pct: targeting.length ? Math.round((ready / targeting.length) * 100) : 0 };
  });

  const byEdition = products.map((p) => ({
    p,
    units: inventory.filter((s) => s.sku.startsWith(p.sku)).reduce((n, s) => n + s.stock, 0),
  }));

  const exportCsv = () => {
    const rows = [
      ['Market', 'Code', 'Editions with content ready', 'Editions pending'],
      ...byMarket.map((m) => [m.country, m.code, String(m.ready), String(m.pending)]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ai-sea-content-by-market-sample.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast({ tone: 'success', title: 'CSV downloaded', text: 'ai-sea-content-by-market-sample.csv' });
  };

  return (
    <div className="stack">
      <PageHeader
        title="Reports & Analytics"
        description="Monitor business performance and review your available reports."
        actions={
          <>
            <button type="button" className="btn btn--secondary" onClick={exportCsv}>
              <Download aria-hidden="true" /> Export CSV
            </button>
          </>
        }
      />

      <ul className="grid grid--4">
        <Stat icon={<Package />} c="#00efbe" label="Products" value={products.length * 3} hint={`${products.length} editions`} />
        <Stat icon={<Globe />} c="#c264ff" label="Markets" value={markets.length} hint="countries & regions" />
        <Stat icon={<Languages />} c="#e0b51a" label="Languages" value={activeLanguages.length} hint="active" />
        <Stat
          icon={<CheckCircle2 />}
          c="#19e1cd"
          label="Content Sets Ready"
          value={`${readySets}/${allSets}`}
          hint="edition × language"
        />
      </ul>

      <section className="panel" aria-labelledby="chart-title">
        <div className="card__head">
          <div>
            <h2 id="chart-title" className="card__title">
              Content readiness by market
            </h2>
            <p className="card__sub">Editions whose content is ready in every language used in the market</p>
          </div>
          <Legend series={MARKET_SERIES} hidden={mk.hidden} onToggle={mk.toggle} />
        </div>
        {byMarket.length ? (
          <BarChart
            ariaLabel="Content readiness by market"
            series={MARKET_SERIES}
            hidden={mk.hidden}
            data={byMarket.map((m) => ({
              key: m.code,
              name: m.country,
              label: (
                <>
                  <CountryFlag code={m.code} size="sm" /> {m.code}
                </>
              ),
              values: { ready: m.ready, pending: m.pending },
            }))}
          />
        ) : (
          <p className="ch-empty">No markets yet — add a market in Market Compliance to see readiness here.</p>
        )}
      </section>

      <div className="grid grid--2">
        <section className="panel" aria-labelledby="status-r">
          <div className="card__head">
            <div>
              <h2 id="status-r" className="card__title">
                Translation & content status
              </h2>
              <p className="card__sub">Editions by workflow status</p>
            </div>
          </div>
          {products.length ? (
            <Donut
              ariaLabel="Editions by workflow status"
              centreLabel="Editions"
              slices={byStatus.map(({ st, n }) => ({ key: st, label: st, value: n, color: PRODUCT_STATUS_COLOR[st] }))}
            />
          ) : (
            <p className="ch-empty">No products yet.</p>
          )}
        </section>

        <section className="panel" aria-labelledby="dist-r">
          <div className="card__head">
            <div>
              <h2 id="dist-r" className="card__title">
                Market distribution
              </h2>
              <p className="card__sub">Markets by compliance status</p>
            </div>
          </div>
          {markets.length ? (
            <Donut
              ariaLabel="Markets by compliance status"
              centreLabel="Markets"
              slices={byCompliance.map(({ st, n }) => ({ key: st, label: st, value: n, color: COMPLIANCE_VIEW[st].color }))}
            />
          ) : (
            <p className="ch-empty">No markets yet.</p>
          )}
          <p className="card__note">{COMPLIANCE_NOTE}</p>
        </section>
      </div>

      <div className="grid grid--2">
        <section className="panel" aria-labelledby="lang-r">
          <div className="card__head">
            <div>
              <h2 id="lang-r" className="card__title">
                Language readiness
              </h2>
              <p className="card__sub">Editions with content ready, per language</p>
            </div>
          </div>
          {byLang.length ? (
            <HBars
              rows={byLang.map((l) => ({
                key: l.code,
                label: (
                  <>
                    <Flag code={l.code} size="lg" /> {l.name}
                  </>
                ),
                value: l.ready,
                total: l.total,
              }))}
            />
          ) : (
            <p className="ch-empty">No languages yet.</p>
          )}
        </section>

        <section className="panel" aria-labelledby="inv-r">
          <div className="card__head">
            <div>
              <h2 id="inv-r" className="card__title">
                Stock by edition
              </h2>
              <p className="card__sub">Units on hand across all pack formats</p>
            </div>
          </div>
          {byEdition.length ? (
            <BarChart
              ariaLabel="Units on hand by edition"
              stacked={false}
              series={STOCK_SERIES}
              hidden={noHidden}
              data={byEdition.map(({ p, units }) => ({ key: p.sku, name: `${p.name} · ${p.edition}`, label: p.name.replace(/^Supreme\s*/i, '') || p.name, values: { units } }))}
            />
          ) : (
            <p className="ch-empty">No inventory yet.</p>
          )}
        </section>
      </div>
    </div>
  );
}
