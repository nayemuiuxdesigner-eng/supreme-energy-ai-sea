import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { SelectField, TextArea, TextField } from '../../components/ui/Field';
import { useToast } from '../../components/ui/toastContext';
import { ImageUpload } from '../../components/upload/ImageUpload';
import { useStore, type CanDesign } from '../../app/store';
import { CAMPAIGN_TYPES } from '../../lib/moon';
import { FIGMA_ART } from './shared';
import { BackButton, NextButton, PanelHead, StepFooter, type WizardProps } from './Wizard';

/* ------------------------------------------------------------------ Step 1 · Campaign & Branding */

export function BrandStep({ c, media, update, persist, go }: WizardProps) {
  const { brands } = useStore();
  const toast = useToast();
  const [tried, setTried] = useState(false);
  const figmaLogo = !c.logo && c.brandName.trim() ? FIGMA_ART.logo : undefined;
  const logo = c.logo ?? figmaLogo ?? media.brand?.logo ?? null;

  const setBrandName = (name: string) =>
    update((cur) => {
      const match = brands.find((b) => b.name.toLowerCase() === name.trim().toLowerCase());
      const follows = !cur.can.brandName || cur.can.brandName === cur.brandName;
      return { brandName: name, brandId: match?.id ?? null, can: follows ? { ...cur.can, brandName: name } : cur.can };
    });

  const next = () => {
    setTried(true);
    if (!c.name.trim() || !c.brandName.trim()) return;
    persist({ step: Math.max(c.step, 1) });
    go(2);
  };

  return (
    <>
      <div className="mm-cols">
        <section className="mm-panel">
          <PanelHead title="Campaign Details" step={1} />
          <div className="mm-box">
            <div className="form-grid">
              <TextField className="span-2" label="Campaign Name" required value={c.name} onChange={(e) => update({ name: e.target.value })} placeholder="e.g. Cosmic Energy Drink" error={tried && !c.name.trim() ? 'Enter a campaign name.' : undefined} />
              <div className="span-2">
                <TextField label="Brand Name" required list="mm-brands" value={c.brandName} onChange={(e) => setBrandName(e.target.value)} placeholder="e.g. Supreme" hint={media.brand ? 'Logo and details taken from Brand Management.' : 'Type a name, or pick one of your saved brands.'} error={tried && !c.brandName.trim() ? 'Enter a brand name.' : undefined} />
                <datalist id="mm-brands">
                  {brands.map((b) => (
                    <option key={b.id} value={b.name} />
                  ))}
                </datalist>
              </div>
              <SelectField label="Campaign Type" value={c.type} onChange={(e) => update({ type: e.target.value })} options={CAMPAIGN_TYPES.map((t) => ({ value: t, label: t }))} />
              <TextField label="Campaign Start Date" type="date" value={c.startDate} onChange={(e) => update({ startDate: e.target.value })} />
              <TextArea className="span-2" label="Intro Message" rows={5} value={c.intro} onChange={(e) => update({ intro: e.target.value })} hint="This message introduces the campaign to your audience." />
            </div>
          </div>
        </section>

        <aside className="mm-panel mm-side">
          <h2 className="mm-panel__title">Brand Logo</h2>
          <div className="mm-stage mm-stage--logo">{logo ? <img className={figmaLogo ? 'mm-figlogo' : undefined} src={logo} alt={`${c.brandName || 'Brand'} logo`} /> : <p>No Logo Yet?</p>}</div>
          <ImageUpload label="Upload Logo" title="Upload or Select brand logo" note="Used on the can and in the video." value={c.logo} onChange={(l) => update({ logo: l })} logo round />
          {!c.logo && brands.length > 0 && (
            <div className="mm-brandpick" role="group" aria-label="Select a saved brand logo">
              {brands.map((b) => (
                <button key={b.id} type="button" className={c.brandId === b.id ? 'is-active' : ''} onClick={() => setBrandName(b.name)} title={b.name}>
                  <img src={b.logo} alt={b.name} />
                </button>
              ))}
            </div>
          )}
        </aside>
      </div>

      <StepFooter
        left={
          <button
            type="button"
            className="mm-btn"
            onClick={() => {
              persist();
              toast({ tone: 'success', title: 'Draft saved', text: c.name || 'Untitled campaign' });
              go(1);
            }}
          >
            Save as Draft
          </button>
        }
      >
        <NextButton onClick={next}>Save &amp; Continue</NextButton>
      </StepFooter>
    </>
  );
}

/* ------------------------------------------------------------------ Step 2 · Product & Can */

const CANS: { id: CanDesign['template']; name: string; text: string }[] = [
  { id: 'classic', name: 'Classic Can', text: 'Standard beverage can' },
  { id: 'slim', name: 'Slim Can', text: 'Slim premium format' },
  { id: 'tall', name: 'Tall Can', text: 'Extended can format' },
];
export const SWATCHES = [
  { name: 'Red', hex: '#e3121b' },
  { name: 'Blue', hex: '#2f6bff' },
  { name: 'Green', hex: '#1fa867' },
  { name: 'Purple', hex: '#7b45d8' },
  { name: 'Gold', hex: '#cfa513' },
  { name: 'White', hex: '#f4f8ff' },
  { name: 'Black', hex: '#1f2127' },
];

export function Swatches({ value, onChange }: { value: string; onChange: (hex: string) => void }) {
  const [text, setText] = useState<string | null>(null);
  return (
    <div className="mm-colors">
      <div className="mm-colors__set" role="group" aria-label="Can colour">
        {SWATCHES.map((s) => {
          const on = value.toLowerCase() === s.hex;
          return <button key={s.hex} type="button" className={`mm-sw${on ? ' is-active' : ''}`} style={{ background: s.hex }} aria-label={s.name} title={s.name} aria-pressed={on} onClick={() => onChange(s.hex)} />;
        })}
      </div>
      <div className="mm-colors__custom">
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} aria-label="Custom colour" />
        <input
          className="input mm-hex"
          value={text ?? value.toUpperCase()}
          maxLength={7}
          aria-label="Colour code"
          onChange={(e) => {
            setText(e.target.value);
            if (/^#[0-9a-f]{6}$/i.test(e.target.value)) onChange(e.target.value.toLowerCase());
          }}
          onBlur={() => setText(null)}
        />
      </div>
    </div>
  );
}

export function CanStep({ c, media, update, persist, go }: WizardProps) {
  const { products } = useStore();
  const file = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const setCan = (p: Partial<CanDesign>) => update((cur) => ({ can: { ...cur.can, ...p } }));
  const logo = c.logo ?? FIGMA_ART.logo;

  const replaceLogo = (f?: File) => {
    if (!f) return;
    if (!/^image\/(png|jpeg|webp)$/.test(f.type) || f.size > 5 * 1024 * 1024) return toast({ tone: 'warning', title: 'Use a PNG, JPG or WEBP image under 5 MB' });
    const r = new FileReader();
    r.onload = () => update({ logo: String(r.result) });
    r.readAsDataURL(f);
  };

  return (
    <>
      <div className="mm-cols">
        <section className="mm-panel">
          <PanelHead title="Product & Can Design" step={2} />

          <div className="mm-box">
            <h3 className="mm-dot">Can Template</h3>
            <div className="mm-cans" role="radiogroup" aria-label="Can template">
              {CANS.map((t) => (
                <button key={t.id} type="button" role="radio" aria-checked={c.can.template === t.id} className={`mm-can${c.can.template === t.id ? ' is-active' : ''}`} onClick={() => setCan({ template: t.id, usePhoto: false })}>
                  <span className="mm-can__img">
                    <img src={`/moon/figma/can-${t.id}.webp`} alt="" />
                  </span>
                  <span className="mm-can__name">{t.name}</span>
                  <span className="mm-can__text">{t.text}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mm-box">
            <h3 className="mm-dot">Can Color &amp; Finish</h3>
            <Swatches value={c.can.color} onChange={(color) => setCan({ color })} />
            <hr className="mm-rule" />
            <div className="form-grid">
              <TextField label="Brand Name on Can" value={c.can.brandName} maxLength={24} onChange={(e) => setCan({ brandName: e.target.value })} />
              <TextField label="Product Tagline" value={c.can.tagline} maxLength={40} onChange={(e) => setCan({ tagline: e.target.value })} />
            </div>
          </div>

          <div className="mm-box">
            <h3 className="mm-dot">
              Select Product <small>(Optional)</small>
            </h3>
            <div className="form-grid">
              <SelectField
                className="span-2"
                label="Existing Product"
                value={c.productSku ?? ''}
                placeholder="Select Your Product"
                onChange={(e) => update({ productSku: e.target.value || null })}
                options={products.filter((p) => !p.inactive).map((p) => ({ value: p.sku, label: `${p.name} · ${p.size}` }))}
              />
              <div className="span-2">
                <ImageUpload label="Or, Upload Product" title="Upload Product logo or artwork" note="Used for this campaign only." value={c.productImage} onChange={(productImage) => update((cur) => ({ productImage, can: { ...cur.can, usePhoto: !!productImage } }))} />
              </div>
              <label className="mm-check span-2">
                <input type="checkbox" checked={c.can.usePhoto} disabled={!media.productSrc} onChange={(e) => setCan({ usePhoto: e.target.checked })} />
                <span>
                  Use the product photo instead of the drawn can
                  <small>{media.productSrc ? ' — the colour is applied as a tint.' : ' — select or upload a product first.'}</small>
                </span>
              </label>
              <p className="small muted span-2">
                Manage products in <Link to="/products" className="link">Product Management</Link>.
              </p>
            </div>
          </div>
        </section>

        <aside className="mm-panel mm-side">
          <h2 className="mm-panel__title">Product View</h2>
          <div className="mm-stage mm-stage--can" style={{ '--sw': c.can.color } as React.CSSProperties}>
            <img className="mm-figcan" src={FIGMA_ART.can} alt="Product view" />
          </div>
          <div className="mm-side__row">
            <span>Brand Logo</span>
            <button type="button" className="link" onClick={() => file.current?.click()}>
              Replace Logo
            </button>
            <input ref={file} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => replaceLogo(e.target.files?.[0])} />
          </div>
          <div className="mm-logostrip">{logo ? <img src={logo} alt="Brand logo" /> : <span className="small muted">No logo yet</span>}</div>
          <p className="small muted">Sample product image. Your colour, shape and text are applied to the can used in the video.</p>
        </aside>
      </div>

      <StepFooter left={<BackButton onClick={() => go(1)} />}>
        <NextButton
          onClick={() => {
            persist({ step: Math.max(c.step, 2) });
            go(3);
          }}
        >
          Save &amp; Next
        </NextButton>
      </StepFooter>
    </>
  );
}
