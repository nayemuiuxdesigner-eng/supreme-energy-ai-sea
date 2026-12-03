import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Building2, Check, Landmark, Lock, Pencil } from '../../components/icons';
import { OnboardingShell } from '../../components/layout/AuthShell';
import { SelectField, TextField } from '../../components/ui/Field';
import { useStore, type Company } from '../../app/store';
import { EMAIL_RE } from '../../lib/validation';
import { BUSINESS_TYPES, COUNTRIES, PHONE_RE } from '../../lib/company';
import './auth-pages.css';

const STEPS = [
  { title: 'Company information', text: 'Tell us about the company that will use Ai-SEA.', next: 'Contact information' },
  { title: 'Contact information', text: 'Who should we contact about this workspace?', next: 'Company profile' },
  { title: 'Company profile', text: 'Review your details. You can edit any section before choosing your plan.', next: 'Subscription & 7-day free trial' },
];

type Errors = Partial<Record<keyof Company, string>>;

export function Onboarding() {
  const navigate = useNavigate();
  const location = useLocation();
  const { company, setCompany, userName, userEmail, newAccount } = useStore();
  // Returning from Subscription lands on the Company profile review
  const [step, setStep] = useState<number>(() => {
    const s = (location.state as { step?: number } | null)?.step;
    return s === 2 && company.name ? 2 : 0;
  });
  const [form, setForm] = useState<Company>({
    ...company,
    contactName: company.contactName || userName,
    contactEmail: company.contactEmail || userEmail,
  });
  const [ownershipChosen, setOwnershipChosen] = useState(!!company.name);
  const [errors, setErrors] = useState<Errors>({});

  const set = <K extends keyof Company>(k: K, v: Company[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const validate = (s: number): Errors => {
    const e: Errors = {};
    if (s === 0) {
      if (!form.name.trim()) e.name = 'Enter your company name.';
      if (!form.businessType) e.businessType = 'Select your business type.';
      if (!form.country) e.country = 'Select your country.';
      if (!ownershipChosen) e.ownership = 'Choose Public or Private company.';
    }
    if (s === 1) {
      if (!form.contactName.trim()) e.contactName = 'Enter the contact person’s name.';
      if (!form.contactEmail.trim()) e.contactEmail = 'Enter a business email.';
      else if (!EMAIL_RE.test(form.contactEmail.trim())) e.contactEmail = 'Enter a valid email address, e.g. name@company.com.';
      if (form.contactPhone && !PHONE_RE.test(form.contactPhone)) e.contactPhone = 'Use digits, spaces, + ( ) or -.';
    }
    return e;
  };

  const next = () => {
    const e = validate(step);
    setErrors(e);
    if (Object.keys(e).length) {
      window.setTimeout(() => document.querySelector<HTMLElement>('[aria-invalid="true"], .choice-grid--error input')?.focus(), 0);
      return;
    }
    setCompany({ ...form, name: form.name.trim(), contactName: form.contactName.trim(), contactEmail: form.contactEmail.trim() });
    if (step < 2) setStep(step + 1);
    else navigate('/pricing');
    window.scrollTo(0, 0);
  };

  const goTo = (s: number) => {
    setErrors({});
    setStep(s);
    window.scrollTo(0, 0);
  };

  const s = STEPS[step];

  return (
    <OnboardingShell
      step={step}
      title={s.title}
      description={s.text}
      account={{ email: userEmail, created: newAccount }}
      aside={<Summary form={form} ownershipChosen={ownershipChosen} />}
    >
      <form
        className="panel onb-card"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          next();
        }}
      >
        {step < 2 && (
          <p className="onb-required">
            <span aria-hidden="true">*</span> Required field
          </p>
        )}

        {step === 0 && (
          <div className="form-grid">
            <TextField
              className="span-2"
              label="Company name"
              required
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              error={errors.name}
              placeholder="e.g. Supreme Energy Beverages"
              autoComplete="organization"
            />
            <SelectField
              label="Business type"
              required
              value={form.businessType}
              onChange={(e) => set('businessType', e.target.value)}
              error={errors.businessType}
              placeholder="Select business type"
              options={BUSINESS_TYPES.map((b) => ({ value: b, label: b }))}
            />
            <SelectField
              label="Country"
              required
              value={form.country}
              onChange={(e) => set('country', e.target.value)}
              error={errors.country}
              placeholder="Select a country"
              options={COUNTRIES.map((c) => ({ value: c, label: c }))}
            />
            <fieldset className="onb-fieldset span-2">
              <legend className="field__label">
                Public or private company <span aria-hidden="true">*</span>
              </legend>
              <div className={`choices${errors.ownership ? ' choice-grid--error' : ''}`}>
                {(
                  [
                    { v: 'Public', title: 'Public company', t: 'Listed on a stock exchange', icon: Landmark },
                    { v: 'Private', title: 'Private company', t: 'Privately held', icon: Lock },
                  ] as const
                ).map((o) => (
                  <label key={o.v} className="choice choice--row">
                    <input
                      type="radio"
                      name="ownership"
                      checked={ownershipChosen && form.ownership === o.v}
                      onChange={() => {
                        set('ownership', o.v);
                        setOwnershipChosen(true);
                      }}
                      aria-invalid={!!errors.ownership && !ownershipChosen}
                    />
                    <span className="choice__check" aria-hidden="true">
                      <Check />
                    </span>
                    <span className="choice__row-icon" aria-hidden="true">
                      <o.icon />
                    </span>
                    <span>
                      <span className="choice__title">{o.title}</span>
                      <span className="choice__text">{o.t}</span>
                    </span>
                  </label>
                ))}
              </div>
              {errors.ownership && (
                <p className="field__error" role="alert">
                  {errors.ownership}
                </p>
              )}
            </fieldset>
          </div>
        )}

        {step === 1 && (
          <div className="form-grid">
            <TextField
              label="Contact person"
              required
              value={form.contactName}
              onChange={(e) => set('contactName', e.target.value)}
              error={errors.contactName}
              autoComplete="name"
            />
            <TextField
              label="Business email"
              type="email"
              required
              value={form.contactEmail}
              onChange={(e) => set('contactEmail', e.target.value)}
              error={errors.contactEmail}
              autoComplete="email"
            />
            <TextField
              label="Phone"
              type="tel"
              value={form.contactPhone}
              onChange={(e) => set('contactPhone', e.target.value)}
              error={errors.contactPhone}
              hint="Optional"
              autoComplete="tel"
            />
            <TextField
              label="Job title"
              value={form.contactRole}
              onChange={(e) => set('contactRole', e.target.value)}
              hint="Optional"
              autoComplete="organization-title"
            />
          </div>
        )}

        {step === 2 && (
          <div className="review">
            <ReviewBlock title="Company information" onEdit={() => goTo(0)}>
              <p className="review__main">{form.name}</p>
              <dl className="review__list">
                <div>
                  <dt>Business type</dt>
                  <dd>{form.businessType}</dd>
                </div>
                <div>
                  <dt>Country</dt>
                  <dd>{form.country}</dd>
                </div>
                <div>
                  <dt>Company type</dt>
                  <dd>{form.ownership} company</dd>
                </div>
              </dl>
            </ReviewBlock>
            <ReviewBlock title="Contact information" onEdit={() => goTo(1)}>
              <p className="review__main">{form.contactName}</p>
              <dl className="review__list">
                <div>
                  <dt>Business email</dt>
                  <dd>{form.contactEmail}</dd>
                </div>
                {form.contactPhone && (
                  <div>
                    <dt>Phone</dt>
                    <dd>{form.contactPhone}</dd>
                  </div>
                )}
                {form.contactRole && (
                  <div>
                    <dt>Job title</dt>
                    <dd>{form.contactRole}</dd>
                  </div>
                )}
              </dl>
            </ReviewBlock>
          </div>
        )}

        <div className="onb-nav">
          {step > 0 ? (
            <button type="button" className="btn btn--secondary" onClick={() => goTo(step - 1)}>
              <ArrowLeft aria-hidden="true" /> Back
            </button>
          ) : (
            <span />
          )}
          <div className="onb-nav__next">
            <span className="onb-nav__hint">Next: {s.next}</span>
            <button type="submit" className="btn btn--primary">
              {step === 2 ? 'Confirm & choose plan' : 'Continue'} <ArrowRight aria-hidden="true" />
            </button>
          </div>
        </div>
      </form>
    </OnboardingShell>
  );
}

function Summary({ form, ownershipChosen }: { form: Company; ownershipChosen: boolean }) {
  const rows: [string, string][] = [
    ['Company', form.name],
    ['Business type', form.businessType],
    ['Country', form.country],
    ['Company type', ownershipChosen ? `${form.ownership} company` : ''],
    ['Contact', form.contactName],
    ['Email', form.contactEmail],
  ];
  const done = rows.filter(([, v]) => v).length;
  return (
    <div className="panel onb-summary">
      <div className="onb-summary__visual" aria-hidden="true" />
      <p className="eyebrow">Your workspace</p>
      <p className="onb-summary__name">
        <Building2 aria-hidden="true" /> {form.name || 'Your company'}
      </p>
      <div className="onb-summary__meter" aria-label={`${done} of ${rows.length} details completed`}>
        <span style={{ width: `${(done / rows.length) * 100}%` }} />
      </div>
      <dl className="onb-summary__list">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd className={v ? undefined : 'is-empty'}>{v || 'Not set yet'}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function ReviewBlock({ title, onEdit, children }: { title: string; onEdit: () => void; children: React.ReactNode }) {
  return (
    <section className="review__block" aria-label={title}>
      <div className="review__head">
        <h2>{title}</h2>
        <button type="button" className="btn btn--hud btn--sm" onClick={onEdit} aria-label={`Edit ${title.toLowerCase()}`}>
          <Pencil aria-hidden="true" /> Edit
        </button>
      </div>
      <div className="review__body">{children}</div>
    </section>
  );
}
