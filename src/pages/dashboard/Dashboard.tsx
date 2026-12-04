import type { ComponentType } from 'react';
import { Link } from 'react-router-dom';
import { Boxes, CheckCircle2, FileText, Globe, Languages, type AppIcon } from '../../components/icons';
import { KpiLanguages, KpiMarkets, KpiProducts, KpiReady } from '../../components/icons/client';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusPill } from '../../components/ui/StatusPill';
import { useCountUp } from '../../hooks/useCountUp';
import { useStore } from '../../app/store';
import { STATUS_TONE, stockStatus, type StockStatus } from '../../lib/inventory';
import { COMPLIANCE_VIEW } from '../../lib/compliance';
import { CountryFlag } from '../../components/language/Flag';
import { activity, company, kpis, type ActivityKind } from '../../data/demo';
import './dashboard.css';

const KPI_META: Record<(typeof kpis)[number]['id'], { icon: ComponentType<{ className?: string }>; label: string }> = {
  products: { icon: KpiProducts, label: 'Total Products' },
  markets: { icon: KpiMarkets, label: 'Markets' },
  languages: { icon: KpiLanguages, label: 'Languages' },
  ready: { icon: KpiReady, label: 'Content Ready' },
};

/** Badge colour (--c) and tag text colour (--t) for each activity type — client Home Screen palette */
const ACTIVITY_META: Record<ActivityKind, { icon: AppIcon; c: string; t: string; tag: string }> = {
  translation: { icon: Languages, c: '#fa6300', t: '#ff8a3d', tag: 'Translation' },
  content: { icon: FileText, c: '#14b892', t: '#2dd4bf', tag: 'Content' },
  market: { icon: Globe, c: '#7c4dff', t: '#a78bfa', tag: 'Market' },
  approved: { icon: CheckCircle2, c: '#16a34a', t: '#3ddc6f', tag: 'Ready' },
  inventory: { icon: Boxes, c: '#1d8bff', t: '#3b9bff', tag: 'Inventory' },
};

/** Short status labels used in the compact dashboard table */

export function Dashboard() {
  const { brands, inventory, markets, activeLanguages } = useStore();
  // Key figures follow the workspace data, so brands, products and markets agree with the other pages
  const figures = kpis.map((k) =>
    k.id === 'products'
      ? { ...k, value: inventory.length, hint: `across ${brands.length} ${brands.length === 1 ? 'brand' : 'brands'}` }
      : k.id === 'markets'
        ? { ...k, value: markets.length }
        : k.id === 'languages'
          ? { ...k, value: activeLanguages.length }
          : k,
  );
  return (
    <div className="dash">
      <PageHeader
        title={`Welcome Back, ${company.user.firstName}`}
        description="Here is where your workspace stands today."
        actions={
          <Link to="/translation" className="btn btn--primary">
            <Languages aria-hidden="true" /> Translate Content
          </Link>
        }
      />

      <ul className="kpis" aria-label="Key figures">
        {figures.map((k) => (
          <Kpi key={k.id} {...k} />
        ))}
      </ul>

      <div className="dash__grid dash__grid--feature">
        <RecentActivity />
        <FeaturedProduct />
      </div>

      <div className="dash__grid dash__grid--half">
        <InventorySummary />
        <ComplianceSnapshot />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */

function Kpi({ id, value, hint }: { id: (typeof kpis)[number]['id']; value: number; hint: string }) {
  const n = useCountUp(value);
  const { icon: Icon, label } = KPI_META[id];
  return (
    <li className={`kpi kpi--${id}`}>
      <div className="kpi__head">
        <span className="kpi__icon" aria-hidden="true">
          <Icon />
        </span>
        <p className="kpi__label">{label}</p>
      </div>
      <div className="kpi__body">
        <p className="kpi__value">
          <span aria-hidden="true">{n}</span>
          <span className="sr-only">{value}</span>
        </p>
        <p className="kpi__hint">{hint}</p>
      </div>
    </li>
  );
}

function RecentActivity() {
  return (
    <section className="panel" aria-labelledby="ra-title">
      <div className="card__head">
        <div>
          <h2 id="ra-title" className="card__title">
            Recent Activity
          </h2>
          <p className="card__sub">Latest changes in your workspace</p>
        </div>
        <Link to="/reports" className="link">
          View All
        </Link>
      </div>
      <ol className="log">
        {activity.map((a, i) => {
          const { icon: Icon, c, t, tag } = ACTIVITY_META[a.kind];
          return (
            <li key={i} className="log__row" style={{ '--c': c, '--t': t } as React.CSSProperties}>
              <span className="log__icon">
                <Icon aria-hidden="true" />
              </span>
              <div className="log__text">
                <p className="log__title">{a.text}</p>
                <p className="log__meta">
                  <span className="log__tag">{tag}</span> {a.meta}
                </p>
              </div>
              <time className="log__time">{a.time}</time>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function FeaturedProduct() {
  const { products } = useStore();
  const p = products.find((x) => x.sku === 'SEA-001') ?? products[0];
  if (!p) return null;
  // Brand wordmark: first word on its own line, an "Energy" second word set in the spaced brand red
  const [first, ...rest] = p.name.split(' ');
  const energy = rest[0]?.toLowerCase() === 'energy';
  return (
    <section className="panel featured" aria-labelledby="fp-title">
      <div className="featured__stage">
        <img className="featured__art" src="/products/featured-supreme.png" alt={`${p.name} can in front of the earth seen from space`} />
        <p className="featured__eyebrow">Featured Product</p>
      </div>
      <div className="featured__body">
        <h2 id="fp-title" className="featured__name" aria-label={p.name}>
          <span className="featured__name-brand">{first}</span>
          {energy ? (
            <span>
              <span className="featured__name-energy">Energy</span> {rest.slice(1).join(' ')}
            </span>
          ) : (
            <span>{rest.join(' ')}</span>
          )}
        </h2>
        <p className="featured__meta">
          {p.edition} · {p.size} · {p.sku}
        </p>
        <Link to={`/products/${p.sku}`} className="btn btn--secondary btn--sm featured__cta">
          View Product <ArrowGlyph />
        </Link>
      </div>
    </section>
  );
}

/** Small filled arrow used by the client's buttons and links */
function ArrowGlyph() {
  return (
    <svg viewBox="0 0 14 14" width="14" height="14" fill="currentColor" aria-hidden="true">
      <path d="M9.16 3.67a.58.58 0 0 0-.82.83l1.92 1.92H2.33a.58.58 0 1 0 0 1.16h7.93L8.34 9.5a.58.58 0 1 0 .82.83l2.92-2.92a.58.58 0 0 0 0-.82L9.16 3.67Z" />
    </svg>
  );
}

/**
 * Stock level meter (client design): measured against the low-stock threshold —
 * up to the threshold fills the first 37.5% (low stock), healthy stock fills up to ~69%.
 */
function stockLevel(stock: number, lowAt: number) {
  if (stock <= 0) return 0;
  if (stock <= lowAt) return (stock / lowAt) * 37.5;
  return Math.min(68.75, 37.5 + ((stock - lowAt) / lowAt) * 31.25);
}

function InventorySummary() {
  const { inventory } = useStore();
  const count = (st: StockStatus) => inventory.filter((i) => stockStatus(i.stock, i.lowAt) === st).length;
  const totalUnits = inventory.reduce((n, i) => n + i.stock, 0);
  // Items that need attention first (out → low → in stock), top 5
  const rank: Record<StockStatus, number> = { 'Out of Stock': 0, 'Low Stock': 1, 'In Stock': 2 };
  const items = [...inventory].sort((a, b) => rank[stockStatus(a.stock, a.lowAt)] - rank[stockStatus(b.stock, b.lowAt)]).slice(0, 5);
  const meterColor: Record<StockStatus, string> = { 'In Stock': '#2f6bff', 'Low Stock': '#e0b51a', 'Out of Stock': '#ff4d57' };
  return (
    <section className="panel" aria-labelledby="inv-title">
      <div className="card__head">
        <div>
          <h2 id="inv-title" className="card__title">
            Inventory Summary
          </h2>
          <p className="card__sub">
            {totalUnits.toLocaleString('en-US')} units across {inventory.length} products
          </p>
        </div>
        <Link to="/inventory" className="link">
          Inventory
        </Link>
      </div>

      <ul className="tally">
        <li style={{ '--c': '#07e29e' } as React.CSSProperties}>
          <span className="tally__num">{count('In Stock')}</span>
          <span className="hud-label">In Stock</span>
        </li>
        <li style={{ '--c': '#e0b51a' } as React.CSSProperties}>
          <span className="tally__num">{count('Low Stock')}</span>
          <span className="hud-label">Low Stock</span>
        </li>
        <li style={{ '--c': '#ff4d57' } as React.CSSProperties}>
          <span className="tally__num">{count('Out of Stock')}</span>
          <span className="hud-label">Out of Stock</span>
        </li>
      </ul>

      <div className="table-scroll">
        <table className="dtable m-cards m-stock">
          <thead>
            <tr>
              <th scope="col">SKU</th>
              <th scope="col">Product</th>
              <th scope="col" className="col-level">
                <span className="sr-only">Level</span>
              </th>
              <th scope="col" className="num">
                Stock
              </th>
              <th scope="col" className="dtable__right">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((it) => {
              const st = stockStatus(it.stock, it.lowAt);
              return (
                <tr key={it.id}>
                  <td className="dtable__code">{it.sku}</td>
                  <td className="dtable__name">{it.name}</td>
                  <td className="col-level">
                    <div className="mini-meter" aria-hidden="true">
                      <span style={{ width: `${stockLevel(it.stock, it.lowAt)}%`, background: meterColor[st] }} />
                    </div>
                  </td>
                  <td data-label="Stock" className="num">{it.stock.toLocaleString('en-US')}</td>
                  <td className="dtable__right">
                    <StatusPill tone={STATUS_TONE[st]}>{st}</StatusPill>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function ComplianceSnapshot() {
  const { markets } = useStore();
  return (
    <section className="panel" aria-labelledby="mc-title">
      <div className="card__head">
        <div>
          <h2 id="mc-title" className="card__title">
            Market Compliance
          </h2>
          <p className="card__sub">Information status by market</p>
        </div>
        <Link to="/compliance" className="link">
          Markets
        </Link>
      </div>

      <div className="table-scroll">
        <table className="dtable m-cards m-markets">
          <thead>
            <tr>
              <th scope="col">Country</th>
              <th scope="col">Status</th>
              <th scope="col" className="dtable__right">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {markets.map((m) => (
              <tr key={m.code}>
                <td>
                  <span className="dtable__market">
                    <CountryFlag code={m.code} />
                    {m.country}
                  </span>
                </td>
                <td>
                  <StatusPill tone={COMPLIANCE_VIEW[m.compliance].tone} className="pill--plain-dot">
                    {m.compliance}
                  </StatusPill>
                </td>
                <td className="dtable__right">
                  <Link to={`/compliance/${m.code}`} className="btn btn--table">
                    Manage
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
