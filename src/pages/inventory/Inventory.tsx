import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Layers, PackageOpen, PackageSearch, PackageX, Plus } from '../../components/icons';
import { TblAdjust, TblEye } from '../../components/icons/tableIcons';
import { PageHeader } from '../../components/ui/PageHeader';
import { RichSelect } from '../../components/ui/RichSelect';
import { EmptyState, Segmented } from '../../components/ui/Misc';
import { Flag } from '../../components/language/Flag';
import { langInfo } from '../../data/demo';
import { pad2 } from '../brands/Brands';
import '../products/products.css';
import { ProductThumb } from '../../components/product/ProductThumb';
import { useStore } from '../../app/store';
import { formatWhen, stockStatus, type StockStatus } from '../../lib/inventory';
import { AddProductModal } from './AddProductModal';
import './inventory.css';

type Filter = 'all' | 'in' | 'low' | 'out';
const FILTER_STATUS: Record<Exclude<Filter, 'all'>, StockStatus> = { in: 'In Stock', low: 'Low Stock', out: 'Out of Stock' };
const STATUS_COLOR: Record<StockStatus, string> = { 'In Stock': '#3ddc6f', 'Low Stock': '#e0b51a', 'Out of Stock': '#ff4d57' };
const ROW_CLASS: Record<StockStatus, string> = { 'In Stock': '', 'Low Stock': '', 'Out of Stock': '' };

export function Inventory() {
  const { inventory, products, brands } = useStore();
  // Filters live in the URL so "back" from a product keeps the same view
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const filter = (['in', 'low', 'out'].includes(params.get('status') ?? '') ? params.get('status') : 'all') as Filter;
  const size = params.get('size') ?? '';
  const brand = params.get('brand') ?? '';
  const [adding, setAdding] = useState(false);
  const [fresh, setFresh] = useState<string | null>(null);

  const setParam = (k: string, v: string) => {
    const next = new URLSearchParams(params);
    if (v && v !== 'all') next.set(k, v);
    else next.delete(k);
    setParams(next, { replace: true });
  };

  useEffect(() => {
    if (!fresh) return;
    const t = window.setTimeout(() => setFresh(null), 4000);
    return () => window.clearTimeout(t);
  }, [fresh]);

  const counts = useMemo(() => {
    const c: Record<StockStatus, number> = { 'In Stock': 0, 'Low Stock': 0, 'Out of Stock': 0 };
    inventory.forEach((i) => c[stockStatus(i.stock, i.lowAt)]++);
    return c;
  }, [inventory]);
  const productOf = (sku: string) => products.find((p) => sku === p.sku || sku.startsWith(`${p.sku}-`));
  // Every brand in the workspace, plus any brand a product still carries after its brand was removed
  const brandNames = useMemo(() => [...new Set([...brands.map((b) => b.name), ...products.map((p) => p.brand)])], [brands, products]);
  const sizes = useMemo(() => [...new Set(inventory.map((i) => i.size))].sort(), [inventory]);

  const term = q.trim().toLowerCase();
  const rows = inventory.filter(
    (i) =>
      (filter === 'all' || stockStatus(i.stock, i.lowAt) === FILTER_STATUS[filter]) &&
      (!size || i.size === size) &&
      (!brand || productOf(i.sku)?.brand === brand) &&
      (!term || i.name.toLowerCase().includes(term) || i.sku.toLowerCase().includes(term)),
  );

  const addButton = (
    <button type="button" className="btn btn--primary" onClick={() => setAdding(true)}>
      <Plus aria-hidden="true" /> Add Products
    </button>
  );

  return (
    <div className="stack">
      <PageHeader
        title="Inventory Overview"
        description="Track and manage your product inventory across all SKUs."
        actions={inventory.length ? addButton : undefined}
      />

      {inventory.length === 0 ? (
        <section className="panel">
          <EmptyState
            icon={<PackageOpen />}
            title="No products in inventory yet."
            text="Add your first product to start managing your inventory."
            action={addButton}
          />
        </section>
      ) : (
        <>
          <ul className="bm-tiles" aria-label="Inventory summary">
            {[
              { label: 'Total Products', value: inventory.length, hint: 'in your inventory', icon: Layers, tone: 'green' },
              { label: 'In Stock', value: counts['In Stock'], hint: 'above low-stock level', icon: CheckCircle2, tone: 'teal' },
              { label: 'Low Stock', value: counts['Low Stock'], hint: 'Low Stock', icon: AlertTriangle, tone: 'gold' },
              { label: 'Out of Stock', value: counts['Out of Stock'], hint: '0 units on hand', icon: PackageX, tone: 'red' },
            ].map(({ label, value, hint, icon: Icon, tone }) => (
              <li key={label} className={`bm-tile bm-tile--${tone}`}>
                <span className="bm-tile__icon" aria-hidden="true">
                  <Icon />
                </span>
                <span className="bm-tile__text">
                  <span className="bm-tile__head">{label}</span>
                  <span className="bm-tile__row">
                    <span className="bm-tile__value">{pad2(value)}</span>
                    <span className="bm-tile__label">{hint}</span>
                  </span>
                </span>
              </li>
            ))}
          </ul>

          <section className="prd-panel" aria-labelledby="inv-list">
            <h2 id="inv-list" className="sr-only">
              Products
            </h2>
            <div className="prd-panel__head inv-bar">
              <Segmented<Filter>
                label="Inventory status"
                value={filter}
                onChange={(v) => setParam('status', v)}
                options={[
                  { value: 'all', label: `All (${inventory.length})` },
                  { value: 'in', label: `In Stock (${counts['In Stock']})` },
                  { value: 'low', label: `Low Stock (${counts['Low Stock']})` },
                  { value: 'out', label: `Out of Stock (${counts['Out of Stock']})` },
                ]}
              />
              <div className="prd-filters">
                <RichSelect
                  label="Brand"
                  hideLabel
                  value={brand || 'all'}
                  onChange={(v) => setParam('brand', v === 'all' ? '' : v)}
                  options={[{ value: 'all', label: 'All Brands' }, ...brandNames.map((b) => ({ value: b, label: b }))]}
                />
                <RichSelect
                  label="Size / Variant"
                  hideLabel
                  value={size || 'all'}
                  onChange={(v) => setParam('size', v === 'all' ? '' : v)}
                  options={[{ value: 'all', label: 'All Sizes / Variants' }, ...sizes.map((s) => ({ value: s, label: s }))]}
                />
              </div>
            </div>

            {rows.length ? (
              <div className="bm-table-wrap">
                <table className="bm-table prd-list inv-table m-cards">
                  <thead>
                    <tr>
                      <th scope="col">Product</th>
                      <th scope="col">Brand</th>
                      <th scope="col">Size / Variant</th>
                      <th scope="col">Stock</th>
                      <th scope="col">Status</th>
                      <th scope="col">Language</th>
                      <th scope="col">Last Updated</th>
                      <th scope="col" className="prd-list__action">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((i) => {
                      const st = stockStatus(i.stock, i.lowAt);
                      const prod = productOf(i.sku);
                      const langs = prod ? [...prod.readyLanguages, ...prod.pendingLanguages.filter((l) => !prod.readyLanguages.includes(l))] : [];
                      const shown = langs.slice(0, 3);
                      const from = `/inventory${params.toString() ? `?${params.toString()}` : ''}`;
                      return (
                        <tr key={i.id} className={`${ROW_CLASS[st]}${fresh === i.id ? ' is-new' : ''}`}>
                          <td>
                            <Link to={`/inventory/${i.id}`} state={{ from }} className="prd-list__product">
                              <span className="products-table__thumb">
                                <ProductThumb image={i.image} theme={i.theme} />
                              </span>
                              <span className="prd-list__name">
                                <b>{i.name}</b>
                                <small>{i.sku}</small>
                              </span>
                            </Link>
                          </td>
                          <td data-label="Brand">{prod?.brand ?? <span className="muted">—</span>}</td>
                          <td data-label="Size / Variant">{i.size}</td>
                          <td data-label="Stock" className={`inv-qty inv-qty--${st === 'In Stock' ? 'ok' : st === 'Low Stock' ? 'low' : 'out'}`}>{i.stock.toLocaleString('en-US')}</td>
                          <td data-label="Status">
                            <span className="bm-status bm-status--plain" style={{ '--c': STATUS_COLOR[st] } as React.CSSProperties}>
                              <i aria-hidden="true" /> {st}
                            </span>
                          </td>
                          <td data-label="Language">
                            {langs.length ? (
                              <span className="flag-stack" aria-label={langs.map((l) => langInfo(l).name).join(', ')}>
                                {shown.map((l) => (
                                  <Flag key={l} code={l} />
                                ))}
                                {langs.length > shown.length && <b>+{langs.length - shown.length}</b>}
                              </span>
                            ) : (
                              <span className="muted">—</span>
                            )}
                          </td>
                          <td data-label="Last Updated" className="inv-when">{formatWhen(i.updated)}</td>
                          <td className="prd-list__action">
                            <span className="bm-icon-actions">
                              <Link to={`/inventory/${i.id}`} state={{ from, adjust: true }} className="bm-icon-btn" aria-label={`Adjust stock for ${i.name}, ${i.size}`}>
                                <TblAdjust aria-hidden="true" />
                              </Link>
                              <Link to={`/inventory/${i.id}`} state={{ from }} className="bm-icon-btn" aria-label={`View ${i.name}, ${i.size}`}>
                                <TblEye aria-hidden="true" />
                              </Link>
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                icon={<PackageSearch />}
                title="No products match"
                text="Try a different name or SKU, or clear the filters."
                action={
                  <button type="button" className="btn btn--secondary" onClick={() => setParams(new URLSearchParams(), { replace: true })}>
                    Clear filters
                  </button>
                }
              />
            )}
          </section>

        </>
      )}

      <AddProductModal
        open={adding}
        onClose={() => setAdding(false)}
        onAdded={(id) => {
          setParams(new URLSearchParams(), { replace: true });
          setFresh(id);
        }}
      />
    </div>
  );
}

export function Stat({ icon, c, label, value, hint }: { icon: React.ReactNode; c: string; label: string; value: React.ReactNode; hint?: string }) {
  return (
    <li className="stat" style={{ '--c': c } as React.CSSProperties}>
      <div className="stat__head">
        <span className="stat__icon" aria-hidden="true">
          {icon}
        </span>
        <p className="stat__label">{label}</p>
      </div>
      <div className="stat__body">
        <p className="stat__value">{value}</p>
        {hint && <p className="stat__hint">{hint}</p>}
      </div>
    </li>
  );
}
