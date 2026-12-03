import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BrandsTotal, ImagePlus, Package, Plus, StoreVerified, Tag, Translation, UploadArrow, X, type AppIcon } from '../../components/icons';
import { PageHeader } from '../../components/ui/PageHeader';
import { Modal } from '../../components/ui/Modal';
import { TextArea, TextField } from '../../components/ui/Field';
import { EmptyState } from '../../components/ui/Misc';
import { useToast } from '../../components/ui/toastContext';
import { ImageUpload } from '../../components/upload/ImageUpload';
import { LanguageSelect } from '../../components/language/LanguageSelect';
import { useStore, type Brand, type BrandAsset } from '../../app/store';
import { DEFAULT_LOGO, brandStats, type BrandStatus } from '../../lib/brands';
import './brands.css';

/** Two-digit counts, as in the client design ("02 Products") */
export const pad2 = (n: number) => String(n).padStart(2, '0');

export const STATUS_COLOR: Record<BrandStatus, string> = { Active: '#3ddc6f', 'In setup': '#ff8a3d', Inactive: '#8796bd' };

type Tile = { label: string; value: number; icon: AppIcon; tone: string };

export function Brands() {
  const { brands, products, markets } = useStore();
  const [adding, setAdding] = useState(false);
  const [fresh, setFresh] = useState<string | null>(null);

  useEffect(() => {
    if (!fresh) return;
    document.getElementById(`brand-${fresh}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const t = window.setTimeout(() => setFresh(null), 4000);
    return () => window.clearTimeout(t);
  }, [fresh]);

  // Every figure is calculated from the workspace data
  const stats = brands.map((b) => brandStats(b, products, markets));
  const marketCodes = new Set(stats.flatMap((s) => s.marketList.map((m) => m.code)));
  const tiles: Tile[] = [
    { label: 'Total Brands', value: brands.length, icon: BrandsTotal, tone: 'purple' },
    { label: 'Total Products', value: stats.reduce((n, s) => n + s.products, 0), icon: Package, tone: 'green' },
    { label: 'Target Markets', value: marketCodes.size, icon: StoreVerified, tone: 'teal' },
    { label: 'Brand Documents', value: brands.reduce((n, b) => n + b.documents.length, 0), icon: Translation, tone: 'gold' },
  ];

  return (
    <div className="stack bm">
      <PageHeader
        title="Your Brands"
        description="Manage all your brands, assets, and documents in one place."
        actions={
          <button type="button" className="btn btn--primary" onClick={() => setAdding(true)}>
            <Plus aria-hidden="true" /> Add Brand
          </button>
        }
      />

      <ul className="bm-tiles" aria-label="Brand summary">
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

      {brands.length === 0 && (
        <section className="panel">
          <EmptyState
            icon={<Tag />}
            title="No brands yet."
            text="Add your first brand to manage its identity, visual assets and documents."
            action={
              <button type="button" className="btn btn--primary" onClick={() => setAdding(true)}>
                <Plus aria-hidden="true" /> Add Brand
              </button>
            }
          />
        </section>
      )}

      <ul className="bm-cards">
        {brands.map((b, i) => {
          const s = stats[i];
          const banner = b.banner ?? b.assets[0]?.src;
          return (
            <li key={b.id} id={`brand-${b.id}`} className={`bm-card${fresh === b.id ? ' is-new' : ''}`}>
              <div className="bm-card__banner">
                {banner ? <img src={banner} alt="" loading="lazy" /> : <span className="bm-card__banner-empty" aria-hidden="true" />}
              </div>
              <div className="bm-card__body">
                <div className="bm-card__id">
                  <span className="bm-card__logo">
                    <img src={b.logo} alt="" />
                  </span>
                  <div className="bm-card__text">
                    <h2 className="bm-card__name">{b.name}</h2>
                    <p className="bm-card__tagline">{b.tagline}</p>
                  </div>
                </div>
                <ul className="bm-chips">
                  <li>
                    <b className="is-products">{pad2(s.products)}</b> Products
                  </li>
                  <li>
                    <b className="is-markets">{pad2(s.markets)}</b> Markets
                  </li>
                  <li className="bm-chips__status" style={{ '--c': STATUS_COLOR[s.status] } as React.CSSProperties}>
                    <i aria-hidden="true" /> {s.status}
                  </li>
                </ul>
                <hr className="bm-rule" />
                <Link to={`/brands/${b.id}`} className="bm-card__cta" aria-label={`Manage brand ${b.name}`}>
                  Manage Brand <ArrowRight aria-hidden="true" />
                </Link>
              </div>
            </li>
          );
        })}
      </ul>

      <AddBrandModal
        open={adding}
        onClose={() => setAdding(false)}
        onCreated={(id) => {
          setAdding(false);
          setFresh(id);
        }}
      />
    </div>
  );
}

type NewAsset = { id: string; name: string; fileName: string; size: number; src: string };
const EMPTY = {
  name: '',
  tagline: '',
  description: '',
  language: 'EN' as Brand['language'],
};

/** Add New Brand popup — used on All Brands and from Add New Product's Brand Name field */
export function AddBrandModal({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (id: string, name: string) => void }) {
  const { saveBrand, brands, workspaceLanguages } = useStore();
  const toast = useToast();
  const [form, setForm] = useState(EMPTY);
  const [logo, setLogo] = useState<string | null>(null);
  const [assets, setAssets] = useState<NewAsset[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [assetError, setAssetError] = useState('');
  const [drag, setDrag] = useState(false);
  const picker = useRef<HTMLInputElement>(null);

  const reset = () => {
    setForm(EMPTY);
    setLogo(null);
    setAssets([]);
    setErrors({});
    setAssetError('');
  };
  const close = () => {
    reset();
    onClose();
  };
  const change = (k: 'name' | 'tagline', v: string) => {
    setForm({ ...form, [k]: v });
    if (errors[k]) setErrors({ ...errors, [k]: '' });
  };

  const addFiles = (files: FileList | null) => {
    if (!files?.length) return;
    const ok = [...files].filter((f) => ['image/png', 'image/jpeg', 'image/webp'].includes(f.type) && f.size <= 5 * 1024 * 1024);
    setAssetError(ok.length < files.length ? 'Some files were skipped — use PNG, JPG or WEBP images up to 5 MB.' : '');
    ok.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () =>
        setAssets((list) => [
          ...list,
          {
            id: `${Date.now().toString(36)}-${file.name}`,
            name: file.name.replace(/\.[^.]+$/, ''),
            fileName: file.name,
            size: file.size,
            src: String(reader.result),
          },
        ]);
      reader.readAsDataURL(file);
    });
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    const name = form.name.trim();
    if (!name) next.name = 'Enter a brand name.';
    else if (brands.some((b) => b.name.toLowerCase() === name.toLowerCase())) next.name = 'A brand with this name already exists.';
    setErrors(next);
    if (Object.keys(next).length) return;

    let id =
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'brand';
    if (brands.some((b) => b.id === id)) id = `${id}-${Date.now().toString(36)}`;
    const added = new Date().toISOString();
    const brand: Brand = {
      id,
      name,
      tagline: form.tagline.trim(),
      description: form.description.trim(),
      logo: logo ?? DEFAULT_LOGO,
      language: form.language,
      assets: assets.map((a): BrandAsset => ({ ...a, kind: 'Marketing Images', added })),
      documents: [],
    };
    saveBrand(brand);
    toast({ tone: 'success', title: 'Brand created', text: `${brand.name} was added to your brands.` });
    reset();
    onCreated(id, brand.name);
  };

  return (
    <Modal
      open={open}
      onClose={close}
      size="lg"
      title="Add New Brand"
      subtitle="Create a new brand and set up the basic information."
      footer={
        <>
          <button type="button" className="btn btn--cancel" onClick={close}>
            Cancel
          </button>
          <button type="submit" form="add-brand" className="btn btn--primary">
            Create Brand
          </button>
        </>
      }
    >
      <form id="add-brand" className="form-grid" onSubmit={submit} noValidate>
        <TextField label="Brand Name" required placeholder="e.g. Supreme Energy" value={form.name} onChange={(e) => change('name', e.target.value)} error={errors.name} />
        <LanguageSelect label="Source Language" value={form.language} onChange={(c) => setForm({ ...form, language: c })} options={workspaceLanguages} />
        <TextField className="span-2" label="Tagline" placeholder="e.g. Built for the finish line." value={form.tagline} onChange={(e) => change('tagline', e.target.value)} />
        <TextArea
          className="span-2"
          label="Brand Description"
          optional
          rows={4}
          placeholder="Describe the brand in a sentence or two"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />

        <div className="span-2">
          <ImageUpload label="Brand Logo" title="Upload Brand Logo" note="Shown on the brand card & across the platform." value={logo} onChange={setLogo} logo />
        </div>

        <div className="span-2 field">
          <span className="field__label">
            Visual Assets <span className="field__opt">(Optional)</span>
          </span>
          {assets.length > 0 && (
            <ul className="bm-new-assets">
              {assets.map((a) => (
                <li key={a.id}>
                  <img src={a.src} alt="" />
                  <span>{a.fileName}</span>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`Remove ${a.fileName}`}
                    onClick={() => setAssets((list) => list.filter((x) => x.id !== a.id))}
                  >
                    <X />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            className={`upload upload--empty${drag ? ' is-drag' : ''}`}
            onClick={() => picker.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDrag(false);
              addFiles(e.dataTransfer.files);
            }}
          >
            <span className="upload__icon" aria-hidden="true">
              {drag ? <ImagePlus /> : <UploadArrow />}
            </span>
            <span className="upload__title">{drag ? 'Drop images to add them' : 'Add Images'}</span>
            <span className="upload__hint">
              Drag &amp; drop or <span className="upload__browse">Browse files</span> · PNG, JPG, or WEBP
            </span>
          </button>
          <input
            ref={picker}
            type="file"
            multiple
            accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
            className="sr-only"
            tabIndex={-1}
            aria-label="Add visual assets"
            onChange={(e) => {
              addFiles(e.target.files);
              e.target.value = '';
            }}
          />
          {assetError && (
            <p className="field__error" role="alert">
              {assetError}
            </p>
          )}
        </div>
      </form>
    </Modal>
  );
}

export function NoBrand() {
  return (
    <div className="stack">
      <PageHeader title="Brand Not Found" description="This brand doesn’t exist in your workspace." />
      <Link to="/brands" className="btn btn--secondary" style={{ width: 'max-content' }}>
        <Tag aria-hidden="true" /> Back to All Brands
      </Link>
    </div>
  );
}
