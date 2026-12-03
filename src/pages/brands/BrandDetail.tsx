import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, MoreVertical, Pencil, Power, PowerOff, Trash2, UploadArrow } from '../../components/icons';
import { Tabs, TabPanel } from '../../components/ui/Tabs';
import { TextArea, TextField } from '../../components/ui/Field';
import { EmptyState } from '../../components/ui/Misc';
import { MoreMenu } from '../../components/ui/MoreMenu';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/toastContext';
import { useStore, type Brand } from '../../app/store';
import { LanguageSelect } from '../../components/language/LanguageSelect';
import { brandStats, formatBytes } from '../../lib/brands';
import { useImageInfo } from '../../hooks/useImageInfo';
import { NoBrand, STATUS_COLOR } from './Brands';
import { BrandAssets } from './BrandAssets';
import { BrandDocuments } from './BrandDocuments';
import { BrandProducts } from './BrandProducts';
import { RemoveBrandModal } from './RemoveBrandModal';
import './brands.css';

type TabId = 'profile' | 'assets' | 'documents' | 'products';
const TABS: TabId[] = ['profile', 'assets', 'documents', 'products'];
const LOGO_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];

export function BrandDetail() {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const { brands, saveBrand, removeBrand, products, markets, workspaceLanguages } = useStore();
  const toast = useToast();
  const brand = brands.find((b) => b.id === id);
  const tab = (TABS.includes(params.get('tab') as TabId) ? params.get('tab') : 'profile') as TabId;
  const setTab = (t: TabId) => setParams(t === 'profile' ? {} : { tab: t }, { replace: true });
  const [form, setForm] = useState<Brand | null>(brand ?? null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [removed, setRemoved] = useState<string | null>(null);
  const nameInput = useRef<HTMLDivElement>(null);
  const logoInput = useRef<HTMLInputElement>(null);
  const logoInfo = useImageInfo(brand?.logo);

  // Reset the form only when another brand is opened — not on every save of the current one
  useEffect(() => {
    setForm(brand ?? null);
    setEditing(false);
    setErrors({});
    setRemoved(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Success state after a brand was removed
  if (removed) {
    return (
      <div className="stack">
        <section className="panel">
          <EmptyState
            icon={<CheckCircle2 />}
            title="Brand removed successfully."
            text={`${removed} no longer appears in your brand list. Its products remain in Product Management.`}
            action={
              <Link to="/brands" className="btn btn--primary">
                <ArrowLeft aria-hidden="true" /> Back to All Brands
              </Link>
            }
          />
        </section>
      </div>
    );
  }

  if (!brand || !form) return <NoBrand />;
  const s = brandStats(brand, products, markets);
  const counts = { products: s.products, markets: s.markets, assets: brand.assets.length, documents: brand.documents.length };

  const startEdit = () => {
    setTab('profile');
    setForm(brand);
    setErrors({});
    setEditing(true);
    window.setTimeout(() => nameInput.current?.querySelector('input')?.focus(), 0);
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    const name = form.name.trim();
    if (!name) next.name = 'Enter a brand name.';
    else if (brands.some((b) => b.id !== brand.id && b.name.toLowerCase() === name.toLowerCase())) next.name = 'A brand with this name already exists.';
    setErrors(next);
    if (Object.keys(next).length) return;
    // Keep logo, assets and documents from the store — they're managed on their own
    const saved = { ...brand, name, tagline: form.tagline.trim(), description: form.description.trim(), language: form.language };
    saveBrand(saved);
    setForm(saved);
    setEditing(false);
    toast({ tone: 'success', title: 'Changes saved', text: `${name} brand profile updated.` });
  };

  const replaceLogo = (file: File | undefined) => {
    if (!file) return;
    if (!LOGO_TYPES.includes(file.type)) {
      toast({ tone: 'warning', title: 'Unsupported file', text: 'Choose a PNG, JPG, WEBP or SVG image.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      saveBrand({ ...brand, logo: String(reader.result), logoFileName: file.name });
      toast({ tone: 'success', title: 'Brand logo replaced', text: file.name });
    };
    reader.readAsDataURL(file);
  };

  // While viewing (not editing), always show the latest saved data
  const shown = editing ? { ...form, logo: brand.logo } : brand;
  const logoName = brand.logoFileName ?? (brand.logo.startsWith('data:') ? 'brand-logo' : brand.logo.split('/').pop());
  const previewImage = brand.preview ?? brand.banner ?? brand.assets[0]?.src;

  return (
    <div className="stack bm">
      <div className="bm-head">
        <Link to="/brands" className="link bm-back">
          <ArrowLeft aria-hidden="true" /> Back to All Brands
        </Link>
        <div className="bm-head__row">
          <span className="bm-head__logo" aria-hidden="true">
            <img src={brand.logo} alt="" />
          </span>
          <div className="bm-head__text">
            <div className="bm-head__title">
              <h1 className="page-title">{brand.name}</h1>
              <span className="bm-status" style={{ '--c': STATUS_COLOR[s.status] } as React.CSSProperties}>
                <i aria-hidden="true" /> {s.status}
              </span>
            </div>
            {brand.tagline && <p className="bm-head__tagline">{brand.tagline}</p>}
          </div>
          <div className="bm-head__actions">
            <button type="button" className="btn btn--outline" onClick={startEdit}>
              <Pencil aria-hidden="true" /> Edit Brand
            </button>
            <MoreMenu
              label={`More actions for ${brand.name}`}
              triggerClassName="btn btn--primary bm-head__more"
              icon={<MoreVertical aria-hidden="true" />}
              items={[
                { label: 'Edit Brand', icon: <Pencil aria-hidden="true" />, onSelect: startEdit },
                brand.inactive
                  ? { label: 'Activate Brand', icon: <Power aria-hidden="true" />, onSelect: () => setToggling(true) }
                  : { label: 'Deactivate Brand', icon: <PowerOff aria-hidden="true" />, onSelect: () => setToggling(true) },
                { label: 'Remove Brand', icon: <Trash2 aria-hidden="true" />, danger: true, onSelect: () => setRemoving(true) },
              ]}
            />
          </div>
        </div>
      </div>

      <div className="bm-tabs">
        <Tabs<TabId>
          label="Brand sections"
          idPrefix="brand"
          value={tab}
          onChange={setTab}
          tabs={[
            { id: 'profile', label: 'Brand Profile' },
            { id: 'assets', label: 'Visual Assets' },
            { id: 'documents', label: 'Brand Documents' },
            { id: 'products', label: 'Products' },
          ]}
        />
      </div>

      {tab === 'profile' && (
        <TabPanel idPrefix="brand" id="profile">
          <div className="bm-profile">
            <form className="bm-panel bm-form" onSubmit={save} noValidate>
              <div className="bm-panel__head">
                <div>
                  <h2 className="bm-panel__title">Brand Information</h2>
                  <p className="bm-panel__sub">Name, tagline, description, source language and logo</p>
                </div>
              </div>
              <hr className="bm-rule" />
              <fieldset className="form-grid plain-fieldset" disabled={!editing}>
                <div ref={nameInput}>
                  <TextField label="Brand Name" value={shown.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
                </div>
                <LanguageSelect
                  label="Source Language"
                  value={shown.language}
                  onChange={(c) => setForm({ ...form, language: c })}
                  options={workspaceLanguages}
                />
                <TextField className="span-2" label="Tagline" value={shown.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} />
                <TextArea
                  className="span-2"
                  label="Brand Description"
                  optional
                  rows={4}
                  value={shown.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </fieldset>
              <div className="field bm-logo">
                <span className="field__label">Brand Logo</span>
                <div className="bm-logo__row">
                  <span className="bm-logo__thumb">
                    <img src={brand.logo} alt="Current brand logo" />
                  </span>
                  <div className="bm-logo__meta">
                    <p className="bm-logo__name">{logoName}</p>
                    <p className="bm-logo__size">{logoInfo ? formatBytes(logoInfo.bytes) : '—'}</p>
                    <button type="button" className="btn btn--secondary btn--sm" onClick={() => logoInput.current?.click()}>
                      <UploadArrow aria-hidden="true" /> Replace logo
                    </button>
                    <input
                      ref={logoInput}
                      type="file"
                      accept=".png,.jpg,.jpeg,.webp,.svg,image/*"
                      className="sr-only"
                      tabIndex={-1}
                      aria-label="Replace brand logo"
                      onChange={(e) => {
                        replaceLogo(e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />
                  </div>
                </div>
              </div>
              {editing && (
                <div className="bm-form__foot">
                  <button
                    type="button"
                    className="btn btn--cancel"
                    onClick={() => {
                      setForm(brand);
                      setErrors({});
                      setEditing(false);
                    }}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn--primary">
                    Save Changes
                  </button>
                </div>
              )}
            </form>

            <aside className="bm-preview" aria-label="Current brand preview">
              <div className="bm-preview__stage">
                {previewImage && <img src={previewImage} alt="" />}
                <span className="bm-preview__tag">Current Brand Preview</span>
              </div>
              <div className="bm-preview__body">
                <span className="bm-preview__logo">
                  <img src={brand.logo} alt="" />
                </span>
                <p className="bm-preview__name">{shown.name || 'Brand name'}</p>
                <p className="bm-preview__tagline">{shown.tagline || 'Tagline'}</p>
                {shown.description && <p className="bm-preview__desc">{shown.description}</p>}
              </div>
            </aside>
          </div>
        </TabPanel>
      )}

      {tab === 'assets' && (
        <TabPanel idPrefix="brand" id="assets">
          <BrandAssets brand={brand} />
        </TabPanel>
      )}

      {tab === 'documents' && (
        <TabPanel idPrefix="brand" id="documents">
          <BrandDocuments brand={brand} />
        </TabPanel>
      )}

      {tab === 'products' && (
        <TabPanel idPrefix="brand" id="products">
          <BrandProducts brand={brand} items={s.items} />
        </TabPanel>
      )}

      <Modal
        open={toggling}
        onClose={() => setToggling(false)}
        title={`${brand.inactive ? 'Activate' : 'Deactivate'} ${brand.name}?`}
        subtitle={brand.inactive ? 'Make this brand active again.' : 'Pause this brand without deleting anything.'}
        footer={
          <>
            <button type="button" className="btn btn--cancel" onClick={() => setToggling(false)}>
              Cancel
            </button>
            <button
              type="button"
              className={brand.inactive ? 'btn btn--primary' : 'btn btn--danger'}
              onClick={() => {
                const next = !brand.inactive;
                saveBrand({ ...brand, inactive: next });
                setToggling(false);
                toast({
                  tone: 'success',
                  title: next ? `${brand.name} deactivated` : `${brand.name} activated`,
                  text: next ? 'Status is now Inactive. You can activate it again at any time.' : 'The brand is active again.',
                });
              }}
            >
              {brand.inactive ? <Power aria-hidden="true" /> : <PowerOff aria-hidden="true" />}
              {brand.inactive ? 'Activate Brand' : 'Deactivate Brand'}
            </button>
          </>
        }
      >
        <p className="muted">
          {brand.inactive
            ? `${brand.name} will be active again. Its profile, products, visual assets and documents are unchanged.`
            : `${brand.name} will be temporarily inactive. Nothing is deleted — its profile, products, visual assets and documents stay as they are, and you can activate the brand again later.`}
        </p>
      </Modal>

      <RemoveBrandModal
        open={removing}
        brandName={brand.name}
        counts={counts}
        onClose={() => setRemoving(false)}
        onRemoved={() => {
          setRemoving(false);
          setRemoved(brand.name);
          removeBrand(brand.id);
        }}
      />
    </div>
  );
}
