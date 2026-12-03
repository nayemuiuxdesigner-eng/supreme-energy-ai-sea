import { useState } from 'react';
import { Modal } from '../../components/ui/Modal';
import { TextArea, TextField } from '../../components/ui/Field';
import { LangLabel } from '../../components/language/Flag';
import { useToast } from '../../components/ui/toastContext';
import { useStore, type Brand } from '../../app/store';
import { BRAND_COPY, RTL } from '../../data/content';
import { langInfo, type LangCode } from '../../data/demo';

export const BRAND_FIELDS = [
  { key: 'name', label: 'Brand Name', multiline: false },
  { key: 'tagline', label: 'Tagline', multiline: false },
  { key: 'description', label: 'Brand Description', multiline: true },
] as const;
type FieldKey = (typeof BRAND_FIELDS)[number]['key'];

/**
 * Bilingual Branding translation workspace — brand content only.
 * The original (source) fields are read-only and never modified; the translation is stored per brand and language.
 * No translation service is connected, so the translated text is entered and edited by hand.
 */
export function BrandTranslateModal({ brand, target, onClose, onSaved }: { brand: Brand; target: LangCode; onClose: () => void; onSaved: () => void }) {
  const { brandTranslations, saveBrandTranslation } = useStore();
  const toast = useToast();
  const existing = brandTranslations[`${brand.id}:${target}`];
  const [step, setStep] = useState<'edit' | 'review'>('edit');
  const [form, setForm] = useState<Record<FieldKey, string>>({
    // Starts from the saved translation, or from the brand's original content to be edited into the target language
    name: existing?.name ?? brand.name,
    tagline: existing?.tagline ?? BRAND_COPY[brand.id]?.[target]?.tagline ?? brand.tagline,
    description: existing?.description ?? BRAND_COPY[brand.id]?.[target]?.description ?? brand.description,
  });
  const [error, setError] = useState('');

  const src = langInfo(brand.language);
  const tgt = langInfo(target);
  const rtl = RTL.includes(target);
  const original: Record<FieldKey, string> = { name: brand.name, tagline: brand.tagline, description: brand.description };

  const review = () => {
    if (!BRAND_FIELDS.some((f) => form[f.key].trim())) return setError(`Enter at least one translated field in ${tgt.name}.`);
    setError('');
    setStep('review');
  };

  const save = () => {
    saveBrandTranslation(brand.id, target, { name: form.name.trim(), tagline: form.tagline.trim(), description: form.description.trim() });
    toast({ tone: 'success', title: 'Brand translation saved', text: `${brand.name} · ${tgt.name}` });
    onSaved();
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="xl"
      title={step === 'edit' ? 'Translate Brand Content' : 'Review Translation'}
      subtitle={`${brand.name} · ${src.name} → ${tgt.name}`}
      footer={
        step === 'edit' ? (
          <>
            <button type="button" className="btn btn--secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="button" className="btn btn--primary" onClick={review}>
              Review Translation
            </button>
          </>
        ) : (
          <>
            <button type="button" className="btn btn--secondary" onClick={() => setStep('edit')}>
              Back to Editing
            </button>
            <button type="button" className="btn btn--primary" onClick={save}>
              Save Translation
            </button>
          </>
        )
      }
    >
      <div className="bt-cols">
        <section aria-label="Original brand content">
          <p className="bt-col__head">
            Original · <LangLabel code={brand.language} size="sm" />
          </p>
          {BRAND_FIELDS.map((f) => (
            <div key={f.key} className="bt-orig">
              <p className="bt-orig__label">{f.label}</p>
              <p className="bt-orig__value">{original[f.key] || <span className="muted">Not set</span>}</p>
            </div>
          ))}
        </section>

        <section aria-label="Translated brand content">
          <p className="bt-col__head">
            Translation · <LangLabel code={target} size="sm" />
          </p>
          {step === 'edit' ? (
            <>
              {BRAND_FIELDS.map((f) =>
                f.multiline ? (
                  <TextArea
                    key={f.key}
                    label={f.label}
                    optional
                    rows={5}
                    dir={rtl ? 'rtl' : 'ltr'}
                    lang={target.toLowerCase()}
                    value={form[f.key]}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  />
                ) : (
                  <TextField
                    key={f.key}
                    label={f.label}
                    optional
                    dir={rtl ? 'rtl' : 'ltr'}
                    lang={target.toLowerCase()}
                    value={form[f.key]}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  />
                ),
              )}
              {error && (
                <p className="field__error" role="alert">
                  {error}
                </p>
              )}
              <p className="field__hint">The original content is loaded for you — edit it into {tgt.name}. No translation service is connected, and the original is never changed.</p>
            </>
          ) : (
            BRAND_FIELDS.map((f) => (
              <div key={f.key} className="bt-orig">
                <p className="bt-orig__label">{f.label}</p>
                <p className="bt-orig__value" dir={rtl ? 'rtl' : 'ltr'} lang={target.toLowerCase()}>
                  {form[f.key] || <span className="muted">Not translated</span>}
                </p>
              </div>
            ))
          )}
        </section>
      </div>
    </Modal>
  );
}
