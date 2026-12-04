import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, History } from '../../components/icons';
import '../brands/brands.css';
import '../products/products.css';
import { TblAdjust, TblEdit } from '../../components/icons/tableIcons';
import { PageHeader } from '../../components/ui/PageHeader';
import { EmptyState } from '../../components/ui/Misc';
import { ProductThumb } from '../../components/product/ProductThumb';
import { useStore } from '../../app/store';
import { formatWhen, signed, stockStatus, units } from '../../lib/inventory';
import { UpdateStockModal } from './UpdateStockModal';
import { EditStockChangeModal } from './EditStockChangeModal';
import './inventory.css';

export function InventoryDetail() {
  const { id = '' } = useParams();
  const location = useLocation();
  const back = (location.state as { from?: string } | null)?.from ?? '/inventory';
  const { inventory, products } = useStore();
  const item = inventory.find((i) => i.id === id);
  const [editing, setEditing] = useState<string | null>(null);
  const [updating, setUpdating] = useState(!!(location.state as { adjust?: boolean } | null)?.adjust);

  if (!item) {
    return (
      <div className="stack">
        <PageHeader title="Product not found" description="This product isn’t in your inventory." />
        <Link to="/inventory" className="btn btn--secondary" style={{ width: 'max-content' }}>
          <ArrowLeft aria-hidden="true" /> Back to inventory
        </Link>
      </div>
    );
  }

  const st = stockStatus(item.stock, item.lowAt);
  const prod = products.find((p) => item.sku === p.sku || item.sku.startsWith(p.sku + '-'));
  const stColor = st === 'In Stock' ? '#3ddc6f' : st === 'Low Stock' ? '#e0b51a' : '#ff4d57';

  return (
    <div className="stack">
      <Link to={back} className="link back-link">
        <ArrowLeft aria-hidden="true" /> Inventory overview
      </Link>

      <PageHeader
        title={item.name}
        description={
          <span className="inv-sub">
            {prod?.brand ?? 'Supreme Energy'} · {item.size} · SKU {item.sku}
            <span className="bm-status" style={{ '--c': stColor } as React.CSSProperties}>
              <i aria-hidden="true" /> {st}
            </span>
          </span>
        }
        actions={
          <button type="button" className="btn btn--primary" onClick={() => setUpdating(true)}>
            <TblAdjust aria-hidden="true" /> Adjust Stock
          </button>
        }
      />

      <div className="inv-detail">
        {/* Product information */}
        <section className="inv-card" aria-labelledby="prod-info">
          <div className="inv-card__in">
            <div className="inv-card__head">
              <h2 id="prod-info" className="inv-card__title">
                Product Information
              </h2>
              <p className="inv-card__sub">Details for this inventory record</p>
            </div>
            <div className="inv-product">
              <span className="inv-shot">
                {item.sku === 'SEA-001' ? (
                  <img src="/products/lt/detail-01.png" alt={`${item.name} product image`} />
                ) : (
                  <ProductThumb image={item.image} theme={item.theme} alt={`${item.name} product image`} />
                )}
              </span>
              <dl className="inv-kv">
                <div>
                  <dt>Description:</dt>
                  <dd>{item.description || <span className="muted">No description</span>}</dd>
                </div>
                <div>
                  <dt>Brand Name:</dt>
                  <dd>{prod?.brand ?? '—'}</dd>
                </div>
                <div>
                  <dt>SKU:</dt>
                  <dd>{item.sku}</dd>
                </div>
                <div>
                  <dt>Size / Variant:</dt>
                  <dd>{item.size}</dd>
                </div>
                {prod?.flavor && (
                  <div>
                    <dt>Flavor:</dt>
                    <dd>{prod.flavor}</dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        </section>

        {/* Inventory information */}
        <section className="inv-card" aria-labelledby="inv-info">
          <div className="inv-card__in">
            <div className="inv-card__head">
              <h2 id="inv-info" className="inv-card__title">
                Inventory Information
              </h2>
              <p className="inv-card__sub">Current quantity on hand</p>
            </div>
            <div className="inv-figure2">
              <span className="inv-figure2__chip">Current Stock</span>
              <p>
                <strong>{item.stock.toLocaleString('en-US')}</strong> units
              </p>
            </div>
            <dl className="inv-kv inv-kv--rows">
              <div>
                <dt>Status:</dt>
                <dd>
                  <span className="bm-status bm-status--plain" style={{ '--c': stColor } as React.CSSProperties}>
                    <i aria-hidden="true" /> {st}
                  </span>
                </dd>
              </div>
              <div>
                <dt>Last Updated:</dt>
                <dd>{formatWhen(item.updated)}</dd>
              </div>
              <div>
                <dt>Low-stock level:</dt>
                <dd className="inv-warn">{units(item.lowAt)} or fewer</dd>
              </div>
            </dl>
          </div>
        </section>
      </div>

      {/* Stock history */}
      <section className="prd-panel" aria-labelledby="stock-history">
        <div className="inv-panel__head inv-panel__head--stack">
          <h2 id="stock-history" className="bm-panel__title">
            Stock History
          </h2>
          <p className="inv-panel__sub">How the quantity changed over time, newest first.</p>
        </div>
        {item.history.length ? (
          <div className="bm-table-wrap">
            <table className="bm-table inv-history m-cards">
              <thead>
                <tr>
                  <th scope="col">Updated Date &amp; Time</th>
                  <th scope="col">Stock Change</th>
                  <th scope="col">Current Stock</th>
                  <th scope="col">Reason / Note</th>
                  <th scope="col" className="prd-list__action">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {item.history.map((h) => (
                  <tr key={h.id}>
                    <td data-label="Updated Date & Time" className="inv-when">{formatWhen(h.at)}</td>
                    <td data-label="Stock Change" className={`inv-change inv-change--${h.change > 0 ? 'up' : h.change < 0 ? 'down' : 'flat'}`}>{signed(h.change)}</td>
                    <td data-label="Current Stock">{h.after.toLocaleString('en-US')}</td>
                    <td data-label="Reason / Note">{h.note}</td>
                    <td className="prd-list__action">
                      <button
                        type="button"
                        className="bm-icon-btn"
                        aria-label={`Edit the ${formatWhen(h.at)} stock change`}
                        onClick={() => setEditing(h.id)}
                      >
                        <TblEdit aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={<History />} title="No stock changes yet" text="Changes you make with Adjust Stock appear here." />
        )}
      </section>

      {editing && <EditStockChangeModal key={editing} item={item} changeId={editing} onClose={() => setEditing(null)} />}

      <UpdateStockModal item={item} open={updating} onClose={() => setUpdating(false)} />
    </div>
  );
}

