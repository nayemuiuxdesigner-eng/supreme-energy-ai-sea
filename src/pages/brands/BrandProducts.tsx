import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Package, Pencil, Plus, Trash2 } from '../../components/icons';
import { EmptyState } from '../../components/ui/Misc';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { useToast } from '../../components/ui/toastContext';
import { ProductThumb } from '../../components/product/ProductThumb';
import { Flag } from '../../components/language/Flag';
import { langInfo } from '../../data/demo';
import { useStore, type Brand, type Product } from '../../app/store';

/** Dot colours of the product statuses in the client design */
const STATUS: Record<Product['status'], { label: string; color: string }> = {
  'Ready for use': { label: 'Ready For Use', color: '#3ddc6f' },
  'In translation': { label: 'In Translation', color: '#ff8a3d' },
  'Review required': { label: 'Review Required', color: '#e0b51a' },
  Draft: { label: 'Draft', color: '#8796bd' },
};

/** Products that belong to this brand. Adding a product uses the existing Product Management flow. */
export function BrandProducts({ brand, items }: { brand: Brand; items: Product[] }) {
  const { removeProduct } = useStore();
  const toast = useToast();
  const [removing, setRemoving] = useState<Product | null>(null);

  const addProduct = (
    <Link to={`/products?add=1&brand=${encodeURIComponent(brand.name)}`} className="btn btn--primary">
      <Plus aria-hidden="true" /> Add Product
    </Link>
  );

  return (
    <section className="bm-panel" aria-labelledby="brand-products">
      <div className="bm-panel__head">
        <div>
          <h2 id="brand-products" className="bm-panel__title">
            Products
          </h2>
          <p className="bm-panel__sub">
            {items.length} {items.length === 1 ? 'product belongs' : 'products belong'} to {brand.name}
          </p>
        </div>
        {items.length > 0 && addProduct}
      </div>
      <hr className="bm-rule" />

      {items.length ? (
        <div className="bm-table-wrap">
          <table className="bm-table products-table m-cards">
            <thead>
              <tr>
                <th scope="col">Product</th>
                <th scope="col">SKU</th>
                <th scope="col">Brand</th>
                <th scope="col">Status</th>
                <th scope="col">Type</th>
                <th scope="col">Language</th>
                <th scope="col" className="bm-table__right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => {
                const langs = [...p.readyLanguages, ...p.pendingLanguages.filter((l) => !p.readyLanguages.includes(l))];
                const shown = langs.slice(0, 4);
                const st = STATUS[p.status];
                return (
                  <tr key={p.sku}>
                    <td>
                      <span className="products-table__name">
                        <span className="products-table__thumb">
                          <ProductThumb image={p.image} theme={p.theme} />
                        </span>
                        {p.name}
                      </span>
                    </td>
                    <td data-label="SKU">{p.sku}</td>
                    <td data-label="Brand">{p.brand}</td>
                    <td data-label="Status">
                      <span className="bm-status bm-status--plain" style={{ '--c': st.color } as React.CSSProperties}>
                        <i aria-hidden="true" /> {st.label}
                      </span>
                    </td>
                    <td data-label="Type">{p.edition}</td>
                    <td data-label="Language">
                      <span className="flag-stack" aria-label={langs.map((l) => langInfo(l).name).join(', ')}>
                        {shown.map((l) => (
                          <Flag key={l} code={l} />
                        ))}
                        {langs.length > shown.length && <b>+{langs.length - shown.length}</b>}
                      </span>
                    </td>
                    <td className="bm-table__right">
                      <span className="bm-icon-actions">
                        <button type="button" className="bm-icon-btn bm-icon-btn--danger" onClick={() => setRemoving(p)} aria-label={`Remove product ${p.name}`}>
                          <Trash2 aria-hidden="true" />
                        </button>
                        <Link to={`/products/${p.sku}?edit=1`} className="bm-icon-btn" aria-label={`Edit product ${p.name}`}>
                          <Pencil aria-hidden="true" />
                        </Link>
                        <Link to={`/products/${p.sku}`} className="bm-icon-btn" aria-label={`View product ${p.name}`}>
                          <Eye aria-hidden="true" />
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
          icon={<Package />}
          title="No products for this brand yet."
          text={`Add a product in Product Management — it will be linked to ${brand.name}.`}
          action={addProduct}
        />
      )}

      <ConfirmModal
        open={!!removing}
        title={`Remove ${removing?.name ?? 'product'}?`}
        text="The product and its stock records will be removed from your workspace. This can’t be undone."
        confirmLabel="Remove Product"
        onClose={() => setRemoving(null)}
        onConfirm={() => {
          if (!removing) return;
          removeProduct(removing.sku);
          toast({ tone: 'success', title: 'Product removed', text: `${removing.name} (${removing.sku})` });
        }}
      />
    </section>
  );
}
