import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { DocumentManager } from '../../components/documents/DocumentManager';
import { ArrowLeft, FileText, Languages, Package, Pencil } from '../../components/icons';
import { PageHeader } from '../../components/ui/PageHeader';
import { Modal } from '../../components/ui/Modal';
import { SelectField, TextArea, TextField } from '../../components/ui/Field';
import { DemoNote, EmptyState } from '../../components/ui/Misc';
import { useToast } from '../../components/ui/toastContext';
import { ImageUpload } from '../../components/upload/ImageUpload';
import { Flag } from '../../components/language/Flag';
import { useStore, type Product } from '../../app/store';
import { langInfo } from '../../data/demo';
import type { ProductContent } from '../../data/content';
import { ProductStatus } from './Products';
import './products.css';

type TabId = 'info' | 'details' | 'files';
type Pack = 'single' | '6' | '12';
const TABS: { id: TabId; label: string }[] = [
  { id: 'info', label: 'Product Information' },
  { id: 'details', label: 'Product Details' },
  { id: 'files', label: 'Existing Files' },
];
const PACKS: { id: Pack; label: string }[] = [
  { id: 'single', label: 'Single can' },
  { id: '6', label: '6-pack' },
  { id: '12', label: '12-pack' },
];

export function ProductDetail() {
  const { sku = '' } = useParams();
  const { products, updateProduct, masterContent, saveMasterContent, inventory, workspaceLanguages } = useStore();
  const toast = useToast();
  const p = products.find((x) => x.sku === sku);
  const [tab, setTab] = useState<TabId>('info');
  const [pack, setPack] = useState<Pack>('single');
  // Product Management ⋮ → Edit Product opens this page with ?edit=1
  const [params, setParams] = useSearchParams();
  const [editInfo, setEditInfo] = useState(params.get('edit') === '1');
  useEffect(() => {
    if (params.has('edit')) setParams({}, { replace: true });
  }, [params, setParams]);
  const [editDetails, setEditDetails] = useState(false);

  // Each product opens on its own first tab and single-can view
  useEffect(() => {
    setTab('info');
    setPack('single');
  }, [sku]);

  if (!p) {
    return (
      <div className="stack">
        <PageHeader title="Product Not Found" description="This SKU doesn’t exist in your workspace." />
        <Link to="/products" className="btn btn--secondary" style={{ width: 'max-content' }}>
          <Package aria-hidden="true" /> Back to All Products
        </Link>
      </div>
    );
  }

  const content = masterContent(p.sku);
  const langs = [...p.readyLanguages, ...p.pendingLanguages];
  const units = inventory.filter((s) => s.sku === p.sku || s.sku.startsWith(`${p.sku}-`)).reduce((n, s) => n + s.stock, 0);
  const packs = PACKS.filter((x) => x.id === 'single' || (x.id === '6' ? p.packImage6 : p.packImage12));
  const showcase = pack === '6' ? p.showcase?.six : pack === '12' ? p.showcase?.twelve : p.showcase?.single;
  const plain = pack === '6' ? p.packImage6 : pack === '12' ? p.packImage12 : p.image;

  return (
    <div className="stack prd">
      <div className="prd-head">
        <Link to="/products" className="link prd-back">
          <ArrowLeft aria-hidden="true" /> All Products
        </Link>
        <div className="prd-head__row">
          <div className="prd-head__text">
            <h1 className="page-title">{p.name}</h1>
            <p className="prd-head__sub">
              <span>
                {p.brand} · {p.size.split(' · ')[0]} · SKU {p.sku}
              </span>
              <ProductStatus p={p} />
            </p>
          </div>
          <Link to={`/translation?sku=${p.sku}`} className="btn btn--primary">
            <Languages aria-hidden="true" /> Translate Content
          </Link>
        </div>
      </div>

      <div className="prd-layout">
        <section className="prd-main" aria-label="Product sections">
          <div className="tabs prd-tabs" role="tablist" aria-label="Product sections">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                id={`prd-tab-${t.id}`}
                aria-selected={tab === t.id}
                aria-controls={`prd-panel-${t.id}`}
                className={`tab${tab === t.id ? ' is-active' : ''}`}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="prd-card" role="tabpanel" id={`prd-panel-${tab}`} aria-labelledby={`prd-tab-${tab}`}>
            {tab === 'info' && (
              <>
                <CardHead title="Product Information" sub="Name, brand, type, size and flavor of this product">
                  <button type="button" className="btn btn--outline" onClick={() => setEditInfo(true)}>
                    <Pencil aria-hidden="true" /> Edit Info
                  </button>
                </CardHead>
                <dl className="prd-kv">
                  {[
                    ['Product Name', p.name],
                    ['Brand Name', p.brand],
                    ['Product Type', p.type],
                    ['Product Size', p.size],
                    ['SKU', p.sku],
                    ['Flavor', p.flavor || '—'],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}:</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              </>
            )}

            {tab === 'details' && (
              <>
                <CardHead title="Product Details" sub="Master content used as the source for translation">
                  <button type="button" className="btn btn--outline" onClick={() => setEditDetails(true)}>
                    <Pencil aria-hidden="true" /> Edit Details
                  </button>
                </CardHead>
                {content.description || content.ingredients || content.warning ? (
                  <ContentView c={content} />
                ) : (
                  <EmptyState icon={<FileText />} title="No details yet" text="Add a description, ingredients and warnings to prepare this product for translation." />
                )}
              </>
            )}

            {tab === 'files' && (
              <DocumentManager
                bare
                compact
                owner={p.name}
                ownerNoun="product"
                docs={p.files ?? []}
                onChange={(files) => updateProduct(p.sku, { files })}
                title="Existing Files"
                sub="Artwork and documents attached to this product"
                emptyTitle="No files yet"
                emptyText="Upload spec sheets, artwork files or certificates to keep them with this product."
              />
            )}
          </div>
        </section>

        <aside className="prd-side" aria-label="Product image and status">
          <div className={`prd-stage${showcase ? '' : ' prd-stage--plain'}`}>
            {showcase ? <img src={showcase} alt={`${p.name} ${pack === 'single' ? 'can' : `${pack}-pack`}`} /> : plain && <img className="prd-stage__product" src={plain} alt={`${p.name} ${pack === 'single' ? 'can' : `${pack}-pack`}`} />}
            <span className="prd-stage__tag">Product Image</span>
          </div>

          {packs.length > 1 && (
            <div className="segmented prd-packs" role="radiogroup" aria-label="Pack format">
              {packs.map((x) => (
                <button key={x.id} type="button" role="radio" aria-checked={pack === x.id} className={`segmented__opt${pack === x.id ? ' is-active' : ''}`} onClick={() => setPack(x.id)}>
                  {x.label}
                </button>
              ))}
            </div>
          )}

          <dl className="prd-stats">
            <div>
              <dt>Status</dt>
              <dd>
                <ProductStatus p={p} pill />
              </dd>
            </div>
            <div>
              <dt>Content Ready</dt>
              <dd>
                {p.readyLanguages.length} of {langs.length || '—'} Languages
              </dd>
            </div>
            <div>
              <dt>Units In Stock</dt>
              <dd className="prd-stats__num">{units ? units.toLocaleString('en-US') : '--'}</dd>
            </div>
            <div>
              <dt>Pack Formats</dt>
              <dd>{['1', p.packImage6 && '6', p.packImage12 && '12'].filter(Boolean).join(' · ')}</dd>
            </div>
          </dl>

          <ul className="prd-langs" aria-label="Language content">
            {workspaceLanguages.map(langInfo).map((l) => (
              <li key={l.code} className={p.readyLanguages.includes(l.code) ? 'is-ready' : undefined} title={`${l.name}${p.readyLanguages.includes(l.code) ? ' · content ready' : ''}`}>
                <Flag code={l.code} size="sm" />
                {l.code}
              </li>
            ))}
          </ul>
        </aside>
      </div>

      <DemoNote>Illustrative sample content — not approved or legally verified label copy.</DemoNote>

      {editInfo && (
        <EditProductModal
          p={p}
          onClose={() => setEditInfo(false)}
          onSave={(v) => {
            updateProduct(p.sku, v);
            setEditInfo(false);
            toast({ tone: 'success', title: 'Product updated', text: v.name });
          }}
        />
      )}
      {editDetails && (
        <EditDetailsModal
          initial={content}
          onClose={() => setEditDetails(false)}
          onSave={(c) => {
            saveMasterContent(p.sku, c);
            setEditDetails(false);
            toast({ tone: 'success', title: 'Product details saved', text: 'Translations based on the old content may need review.' });
          }}
        />
      )}
    </div>
  );
}

function CardHead({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <div className="prd-card__head">
      <div>
        <h2 className="prd-card__title">{title}</h2>
        <p className="prd-card__sub">{sub}</p>
      </div>
      {children}
    </div>
  );
}

/** Product details (master content). Also used by Label Translation for the original text. */
export function ContentView({ c, dir }: { c: ProductContent; dir?: 'rtl' | 'ltr' }) {
  return (
    <div className="content-view" dir={dir}>
      {c.name && (
        <div>
          <h3>Product name</h3>
          <p className="text-white">{c.name}</p>
        </div>
      )}
      {c.description && (
        <div>
          <h3>Description</h3>
          <p>{c.description}</p>
        </div>
      )}
      {c.ingredients && (
        <div>
          <h3>Ingredients</h3>
          <p>{c.ingredients}</p>
        </div>
      )}
      {c.nutrition.length > 0 && (
        <div>
          <h3>Product facts</h3>
          <table className="nutri">
            <tbody>
              {c.nutrition.map((n) => (
                <tr key={n.label}>
                  <th scope="row">{n.label}</th>
                  <td>{n.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {c.warning && (
        <div>
          <h3>Warning</h3>
          <p>{c.warning}</p>
        </div>
      )}
    </div>
  );
}

type Info = Pick<Product, 'name' | 'brand' | 'size' | 'type' | 'flavor' | 'image'>;

/** Edit Product — name, brand, size, type, flavor and the product image */
function EditProductModal({ p, onClose, onSave }: { p: Product; onClose: () => void; onSave: (v: Info) => void }) {
  const { brands } = useStore();
  const [v, setV] = useState<Info>({ name: p.name, brand: p.brand, size: p.size, type: p.type, flavor: p.flavor, image: p.image });
  const [err, setErr] = useState<Record<string, string>>({});
  const brandOptions = [...new Set([p.brand, ...brands.map((b) => b.name)])];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!v.name.trim()) next.name = 'Enter a product name.';
    if (!v.brand) next.brand = 'Choose a brand.';
    setErr(next);
    if (!Object.keys(next).length) onSave({ ...v, name: v.name.trim(), size: v.size.trim(), type: v.type.trim(), flavor: v.flavor.trim() });
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title="Edit Product"
      footer={
        <>
          <button type="button" className="btn btn--cancel" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="edit-product" className="btn btn--primary">
            Update Now
          </button>
        </>
      }
    >
      <form id="edit-product" className="form-grid" onSubmit={submit} noValidate>
        <TextField className="span-2" label="Product Name" required value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} error={err.name} />
        <SelectField label="Brand Name" required value={v.brand} onChange={(e) => setV({ ...v, brand: e.target.value })} options={brandOptions.map((b) => ({ value: b, label: b }))} error={err.brand} />
        <TextField label="Product Size" value={v.size} onChange={(e) => setV({ ...v, size: e.target.value })} placeholder="e.g. 355 ml · Can" />
        <TextField label="Type" value={v.type} onChange={(e) => setV({ ...v, type: e.target.value })} placeholder="e.g. Energy Drink" />
        <TextField label="Flavor" optional value={v.flavor} onChange={(e) => setV({ ...v, flavor: e.target.value })} />
        <div className="span-2">
          <ImageUpload label="Product Image" title="Upload Product Image" value={v.image} onChange={(image) => setV({ ...v, image })} note="Shown on the product card and wherever this product appears." />
        </div>
      </form>
    </Modal>
  );
}

/** Edit Product Details — description, ingredients with product facts, warning */
function EditDetailsModal({ initial, onClose, onSave }: { initial: ProductContent; onClose: () => void; onSave: (c: ProductContent) => void }) {
  const [c, setC] = useState(initial);
  const [err, setErr] = useState('');
  const setFact = (i: number, value: string) => setC({ ...c, nutrition: c.nutrition.map((n, j) => (j === i ? { ...n, value } : n)) });

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title="Edit Product Details"
      footer={
        <>
          <button type="button" className="btn btn--cancel" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => {
              if (!c.description.trim()) return setErr('Enter a product description.');
              onSave({ ...c, description: c.description.trim(), ingredients: c.ingredients.trim(), warning: c.warning.trim() });
            }}
          >
            Update Now
          </button>
        </>
      }
    >
      <TextArea label="Product Description" rows={4} value={c.description} onChange={(e) => setC({ ...c, description: e.target.value })} error={err} />
      <div className="field">
        <span className="field__label" id="ingr-label">
          Ingredients
        </span>
        <div className="prd-ingredients">
          <textarea className="prd-ingredients__text" aria-labelledby="ingr-label" rows={3} value={c.ingredients} onChange={(e) => setC({ ...c, ingredients: e.target.value })} />
          {c.nutrition.length > 0 && (
            <dl className="prd-facts-edit" aria-label="Product facts">
              {c.nutrition.map((n, i) => (
                <div key={n.label}>
                  <dt>{n.label}</dt>
                  <dd>
                    <input className="prd-facts-edit__input" aria-label={n.label} value={n.value} onChange={(e) => setFact(i, e.target.value)} />
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
      <TextArea label="Warning" rows={4} value={c.warning} onChange={(e) => setC({ ...c, warning: e.target.value })} />
    </Modal>
  );
}
