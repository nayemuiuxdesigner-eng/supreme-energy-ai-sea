import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertDiamond, ArrowLeft, ArrowRight, MoreVertical, NoteEdit, Package, PackageSearch, Pencil, Plus, Power, PowerOff, StoreVerified, Trash2, UploadArrow, X, type AppIcon } from '../../components/icons';
import { TblEye } from '../../components/icons/tableIcons';
import { PageHeader } from '../../components/ui/PageHeader';
import { Modal } from '../../components/ui/Modal';
import { SelectField, TextArea, TextField } from '../../components/ui/Field';
import { RichSelect } from '../../components/ui/RichSelect';
import { EmptyState } from '../../components/ui/Misc';
import { MoreMenu } from '../../components/ui/MoreMenu';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { useToast } from '../../components/ui/toastContext';
import { ProductThumb } from '../../components/product/ProductThumb';
import { ImageUpload } from '../../components/upload/ImageUpload';
import { DocIcon, checkFile, fromFile } from '../../components/documents/DocumentManager';
import { Flag } from '../../components/language/Flag';
import { useStore, type BrandDocument, type Product } from '../../app/store';
import { langInfo } from '../../data/demo';
import { DOC_ACCEPT, DOC_TYPES_LABEL, formatBytes } from '../../lib/brands';
import { AddBrandModal, pad2 } from '../brands/Brands';
import './products.css';

type StatusFilter = 'all' | Product['status'] | 'Inactive';
const STATUSES: Product['status'][] = ['Ready for use', 'In translation', 'Review required', 'Draft'];

/** Title-case status labels and dot colours from the client design */
export const PRODUCT_STATUS: Record<Product['status'], { label: string; color: string }> = {
  'Ready for use': { label: 'Ready For Use', color: '#3ddc6f' },
  'In translation': { label: 'In Translation', color: '#ff8a3d' },
  'Review required': { label: 'Review Required', color: '#e0b51a' },
  Draft: { label: 'Draft', color: '#8796bd' },
};

/** Status shown for a product — "Inactive" when the team deactivated it */
export function productStatus(p: Product) {
  return p.inactive ? { label: 'Inactive', color: '#c264ff' } : PRODUCT_STATUS[p.status];
}

export function ProductStatus({ p, pill }: { p: Product; pill?: boolean }) {
  const s = productStatus(p);
  return (
    <span className={`bm-status${pill ? '' : ' bm-status--plain'}`} style={{ '--c': s.color } as React.CSSProperties}>
      <i aria-hidden="true" /> {s.label}
    </span>
  );
}

/** All languages a product is prepared for (ready first) */
export const productLanguages = (p: Product) => [...p.readyLanguages, ...p.pendingLanguages.filter((l) => !p.readyLanguages.includes(l))];

type Tile = { label: string; value: number; icon: AppIcon; tone: string };

export function Products() {
  const { products, brands, updateProduct, removeProduct } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const [brand, setBrand] = useState('all');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [removing, setRemoving] = useState<Product | null>(null);
  // Opened from Dashboard / Brand Details → Add Product: ?add=1&brand=<brand name>
  const [params, setParams] = useSearchParams();
  const [adding, setAdding] = useState(params.get('add') === '1');
  const [presetBrand] = useState(params.get('brand') ?? undefined);
  useEffect(() => {
    if (params.has('add')) setParams({}, { replace: true });
  }, [params, setParams]);

  const list = useMemo(
    () =>
      products.filter(
        (p) => (brand === 'all' || p.brand === brand) && (status === 'all' || (status === 'Inactive' ? p.inactive : !p.inactive && p.status === status)),
      ),
    [products, brand, status],
  );

  // Every figure is calculated from the product records
  const tiles: Tile[] = [
    { label: 'Total Products', value: products.length, icon: Package, tone: 'green' },
    { label: 'Active Products', value: products.filter((p) => !p.inactive && p.status !== 'Draft').length, icon: StoreVerified, tone: 'teal' },
    { label: 'Draft Products', value: products.filter((p) => !p.inactive && p.status === 'Draft').length, icon: NoteEdit, tone: 'gold' },
    { label: 'Inactive Products', value: products.filter((p) => p.inactive).length, icon: AlertDiamond, tone: 'purple' },
  ];

  return (
    <div className="stack">
      <PageHeader
        title="Product Management"
        description="Manage your product portfolio, product information, and market compliance status."
        actions={
          <button type="button" className="btn btn--primary" onClick={() => setAdding(true)}>
            <Plus aria-hidden="true" /> Add Product
          </button>
        }
      />

      <ul className="bm-tiles" aria-label="Product summary">
        {tiles.map(({ label, value, icon: Icon, tone }) => (
          <li key={label} className={`bm-tile bm-tile--${tone}`}>
            <span className="bm-tile__icon" aria-hidden="true">
              <Icon />
            </span>
            <span className="bm-tile__text">
              <span className="bm-tile__value">{pad2(value)}</span>
              <span className="bm-tile__label">{label}</span>
            </span>
          </li>
        ))}
      </ul>

      <section className="prd-panel" aria-labelledby="pl-title">
        <div className="prd-panel__head">
          <h2 id="pl-title" className="bm-panel__title">
            Products List
          </h2>
          <div className="prd-filters">
            <RichSelect
              label="Brand"
              hideLabel
              value={brand}
              onChange={setBrand}
              options={[{ value: 'all', label: 'All Brands' }, ...brands.map((b) => ({ value: b.name, label: b.name }))]}
            />
            <RichSelect<StatusFilter>
              label="Status"
              hideLabel
              value={status}
              onChange={setStatus}
              options={[
                { value: 'all', label: 'All Status' },
                ...STATUSES.map((s) => ({ value: s, label: PRODUCT_STATUS[s].label })),
                { value: 'Inactive', label: 'Inactive' },
              ]}
            />
          </div>
        </div>

        {list.length ? (
          <div className="bm-table-wrap">
            <table className="bm-table prd-list m-cards">
              <thead>
                <tr>
                  <th scope="col">Product</th>
                  <th scope="col">Brand</th>
                  <th scope="col">Status</th>
                  <th scope="col">Language</th>
                  <th scope="col">Type</th>
                  <th scope="col">Size</th>
                  <th scope="col" className="prd-list__action">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {list.map((p) => {
                  const langs = productLanguages(p);
                  const shown = langs.slice(0, 3);
                  return (
                    <tr key={p.sku} className={p.inactive ? 'is-inactive' : undefined}>
                      <td>
                        <Link to={`/products/${p.sku}`} className="prd-list__product">
                          <span className="products-table__thumb">
                            <ProductThumb image={p.image} theme={p.theme} />
                          </span>
                          <span className="prd-list__name">
                            <b>{p.name}</b>
                            <small>{p.sku}</small>
                          </span>
                        </Link>
                      </td>
                      <td data-label="Brand">{p.brand}</td>
                      <td data-label="Status">
                        <ProductStatus p={p} />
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
                      <td data-label="Type">{p.type}</td>
                      <td data-label="Size">{p.size}</td>
                      <td className="prd-list__action">
                        <span className="bm-icon-actions">
                          <Link to={`/products/${p.sku}`} className="bm-icon-btn" aria-label={`View ${p.name}`}>
                            <TblEye aria-hidden="true" />
                          </Link>
                          <MoreMenu
                            label={`More actions for ${p.name}`}
                            triggerClassName="bm-icon-btn"
                            icon={<MoreVertical aria-hidden="true" />}
                            items={[
                              { label: 'Edit Product', icon: <Pencil aria-hidden="true" />, onSelect: () => navigate(`/products/${p.sku}?edit=1`) },
                              p.inactive
                                ? {
                                    label: 'Activate Product',
                                    icon: <Power aria-hidden="true" />,
                                    onSelect: () => {
                                      updateProduct(p.sku, { inactive: false });
                                      toast({ tone: 'success', title: 'Product activated', text: p.name });
                                    },
                                  }
                                : {
                                    label: 'Deactivate Product',
                                    icon: <PowerOff aria-hidden="true" />,
                                    onSelect: () => {
                                      updateProduct(p.sku, { inactive: true });
                                      toast({ tone: 'success', title: 'Product deactivated', text: `${p.name} is now inactive.` });
                                    },
                                  },
                              { label: 'Remove Product', icon: <Trash2 aria-hidden="true" />, danger: true, onSelect: () => setRemoving(p) },
                            ]}
                          />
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
            text="Try a different brand or status."
            action={
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => {
                  setBrand('all');
                  setStatus('all');
                }}
              >
                Clear filters
              </button>
            }
          />
        )}
      </section>

      <AddProductModal open={adding} onClose={() => setAdding(false)} presetBrand={presetBrand} />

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
    </div>
  );
}

/* ---------------- Add Product ---------------- */

const STEPS = [
  { title: 'Product Information', sub: 'Add the essential information about your product.' },
  { title: 'Product Details', sub: 'Add detailed information about your product.' },
  { title: 'Product File', sub: 'Spec sheets, artwork files or certificates for this product' },
];

/** Next free SKU in the SEA-### series */
function nextSku(products: Product[]) {
  const n = Math.max(0, ...products.map((p) => Number(/^SEA-(\d+)$/.exec(p.sku)?.[1] ?? 0))) + 1;
  return `SEA-${String(n).padStart(3, '0')}`;
}

/** Numbered step bar used by the product popups */
export function StepBar({ current }: { current: number }) {
  return (
    <ol className="prd-steps" aria-label="Steps">
      {STEPS.map((s, i) => (
        <li key={s.title} className={i <= current ? 'is-on' : undefined} aria-current={i === current ? 'step' : undefined}>
          <span className="prd-steps__num">{pad2(i + 1)}</span>
          <span className="prd-steps__label">{s.title}</span>
        </li>
      ))}
    </ol>
  );
}

function StepCard({ i, children }: { i: number; children: React.ReactNode }) {
  return (
    <section className="prd-step" aria-labelledby={`prd-step-${i}`}>
      <header className="prd-step__head">
        <span className="prd-step__num">{pad2(i + 1)}</span>
        <div>
          <h3 id={`prd-step-${i}`}>{STEPS[i].title}</h3>
          <p>{STEPS[i].sub}</p>
        </div>
      </header>
      {children}
    </section>
  );
}

/** Add Product: 1 Product Information → 2 Product Details → 3 Product File → Save Product */
function AddProductModal({ open, onClose, presetBrand }: { open: boolean; onClose: () => void; presetBrand?: string }) {
  const { products, brands, addProduct, saveMasterContent } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const empty = {
    name: '',
    brand: (presetBrand && brands.some((b) => b.name === presetBrand) ? presetBrand : brands[0]?.name) ?? '',
    size: '',
    type: '',
    flavor: '',
  };
  const [step, setStep] = useState(0);
  const [f, setF] = useState(empty);
  const [image, setImage] = useState<string | null>(null);
  const [content, setContent] = useState({ description: '', ingredients: '', warning: '' });
  const [docs, setDocs] = useState<BrandDocument[]>([]);
  const [pack6, setPack6] = useState<string | null>(null);
  const [pack12, setPack12] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [addingBrand, setAddingBrand] = useState(false);

  const reset = () => {
    setStep(0);
    setF(empty);
    setImage(null);
    setContent({ description: '', ingredients: '', warning: '' });
    setDocs([]);
    setPack6(null);
    setPack12(null);
    setErrors({});
  };
  const close = () => {
    reset();
    onClose();
  };

  const validateInfo = () => {
    const next: Record<string, string> = {};
    if (!f.name.trim()) next.name = 'Enter a product name.';
    if (!f.brand) next.brand = 'Choose a brand.';
    setErrors(next);
    return !Object.keys(next).length;
  };

  const save = () => {
    const sku = nextSku(products);
    const name = f.name.trim();
    addProduct({
      sku,
      brand: f.brand,
      name,
      edition: f.type.trim() || 'Standard Edition',
      type: f.type.trim() || 'Energy Drink',
      flavor: f.flavor.trim(),
      size: f.size.trim() || '355 ml · Can',
      image,
      packImage6: pack6,
      packImage12: pack12,
      theme: 'blue',
      readyLanguages: [],
      pendingLanguages: [],
      status: 'Draft',
      files: docs,
    });
    if (content.description.trim() || content.ingredients.trim() || content.warning.trim()) {
      saveMasterContent(sku, { name, description: content.description.trim(), ingredients: content.ingredients.trim(), nutrition: [], warning: content.warning.trim() });
    }
    toast({ tone: 'success', title: 'Product saved', text: `${name} (${sku}) was added as a draft.` });
    close();
    navigate(`/products/${sku}`);
  };

  const footer = (
    <>
      {step > 0 ? (
        <button type="button" className="btn btn--cancel" onClick={() => setStep(step - 1)}>
          <ArrowLeft aria-hidden="true" /> Back
        </button>
      ) : (
        <button type="button" className="btn btn--cancel" onClick={close}>
          Cancel
        </button>
      )}
      {step < 2 ? (
        <button type="button" className="btn btn--primary" onClick={() => (step > 0 || validateInfo()) && setStep(step + 1)}>
          Continue <ArrowRight aria-hidden="true" />
        </button>
      ) : (
        <button type="button" className="btn btn--primary" onClick={save}>
          Save Product
        </button>
      )}
    </>
  );

  return (
    <Modal open={open} onClose={close} size="lg" title="Add New Product" footer={footer}>
      <StepBar current={step} />

      {step === 0 && (
        <StepCard i={0}>
          <div className="form-grid">
            <TextField className="span-2" label="Product Name" required placeholder="e.g. Supreme Energy Drink" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} error={errors.name} />
            <SelectField
              label="Brand Name"
              required
              value={f.brand}
              onChange={(e) => setF({ ...f, brand: e.target.value })}
              options={brands.map((b) => ({ value: b.name, label: b.name }))}
              // Create a brand without leaving the product; it is selected once created
              action={{ label: 'Add New Brand', onSelect: () => setAddingBrand(true) }}
              error={errors.brand}
              hint={brands.length ? undefined : 'No brands yet — choose “+ Add New Brand” to create one.'}
            />
            <TextField label="Product Size" placeholder="e.g. 355 ml · Can" value={f.size} onChange={(e) => setF({ ...f, size: e.target.value })} />
            <TextField label="Type" placeholder="e.g. Energy Drink" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })} />
            <TextField label="Flavor" optional placeholder="e.g. Blue (Premium)" value={f.flavor} onChange={(e) => setF({ ...f, flavor: e.target.value })} />
            <div className="span-2">
              <ImageUpload label="Product Image" title="Upload Product Image" value={image} onChange={setImage} note="Shown in the product list and wherever this product appears." />
            </div>
          </div>
          <AddBrandModal
            open={addingBrand}
            onClose={() => setAddingBrand(false)}
            onCreated={(_, name) => {
              setAddingBrand(false);
              setF((cur) => ({ ...cur, brand: name }));
              setErrors((cur) => ({ ...cur, brand: '' }));
            }}
          />
        </StepCard>
      )}

      {step === 1 && (
        <StepCard i={1}>
          <div className="form-grid">
            <TextArea className="span-2" label="Product Description" rows={4} placeholder="A tropical mango energy drink with a smooth, bright finish." value={content.description} onChange={(e) => setContent({ ...content, description: e.target.value })} />
            <TextArea className="span-2" label="Ingredients" rows={4} placeholder="Carbonated water, sugar, mango juice concentrate, citric acid, taurine, caffeine, natural flavors." value={content.ingredients} onChange={(e) => setContent({ ...content, ingredients: e.target.value })} />
            <TextArea className="span-2" label="Warning" rows={4} placeholder="Not recommended for children, pregnant or nursing women, or people sensitive to caffeine." value={content.warning} onChange={(e) => setContent({ ...content, warning: e.target.value })} />
          </div>
        </StepCard>
      )}

      {step === 2 && (
        <StepCard i={2}>
          <div className="form-grid">
            <div className="span-2">
              <MultiDocUpload docs={docs} onChange={setDocs} />
            </div>
            <div className="span-2">
              <ImageUpload label="Product 6-pack Image (Optional)" title="Upload Image" value={pack6} onChange={setPack6} note="Shown when the 6-pack format is selected." />
            </div>
            <div className="span-2">
              <ImageUpload label="Product 12-pack Image (Optional)" title="Upload Image" value={pack12} onChange={setPack12} note="Shown when the 12-pack format is selected." />
            </div>
          </div>
        </StepCard>
      )}
    </Modal>
  );
}

/** Product Document (Optional): several files can be added to one product */
function MultiDocUpload({ docs, onChange }: { docs: BrandDocument[]; onChange: (d: BrandDocument[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState('');

  const add = (files: FileList | null) => {
    if (!files?.length) return;
    const ok = [...files].filter((f) => !checkFile(f));
    setError(ok.length < files.length ? `Some files were skipped — use ${DOC_TYPES_LABEL} files.` : '');
    onChange([...docs, ...ok.map((f, i) => ({ id: `doc-${Date.now().toString(36)}-${i}`, name: f.name.replace(/\.[^.]+$/, ''), ...fromFile(f) }))]);
  };

  return (
    <div className="field">
      <span className="field__label">
        Product Document <span className="field__opt">(Optional)</span>
      </span>
      {docs.length > 0 && (
        <ul className="prd-docs">
          {docs.map((d) => (
            <li key={d.id}>
              <DocIcon fileName={d.fileName} />
              <span>{d.fileName}</span>
              <small>{formatBytes(d.size)}</small>
              <button type="button" className="icon-btn" aria-label={`Remove ${d.fileName}`} onClick={() => onChange(docs.filter((x) => x.id !== d.id))}>
                <X />
              </button>
            </li>
          ))}
        </ul>
      )}
      <button
        type="button"
        className={`upload upload--empty${drag ? ' is-drag' : ''}`}
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          add(e.dataTransfer.files);
        }}
      >
        <span className="upload__icon" aria-hidden="true">
          <UploadArrow />
        </span>
        <span className="upload__title">Upload Document</span>
        <span className="upload__hint">
          Drag &amp; drop or <span className="upload__browse">Browse files</span> · PDF, DOC, XLS, PPT, PNG or JPG
        </span>
      </button>
      <input
        ref={input}
        type="file"
        multiple
        accept={DOC_ACCEPT}
        className="sr-only"
        tabIndex={-1}
        aria-label="Add product documents"
        onChange={(e) => {
          add(e.target.files);
          e.target.value = '';
        }}
      />
      {error ? (
        <p className="field__error" role="alert">
          {error}
        </p>
      ) : (
        <p className="field__hint">Can add multiple files to a single product.</p>
      )}
    </div>
  );
}
