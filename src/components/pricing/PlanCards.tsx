import { useState } from 'react';
import { Check, CheckCircle2, Rocket, Sparkles } from '../icons';
import { PLANS, TRIAL_DAYS, type PlanId } from '../../app/store';
import { Modal } from '../ui/Modal';
import './pricing.css';

const money =(n: number) => `$${n.toLocaleString('en-US')}`;

const FEATURES = [
  'Brand & product management',
  'Bilingual branding & language management',
  'Label translation & content preparation',
  'Translated content export',
  'Inventory & market compliance',
  'Reports & analytics',
];

function PlanBody({ id }: { id: PlanId }) {
  const p = PLANS[id];
  return (
    <>
      {p.badge && <span className="plan__badge">{p.badge}</span>}
      <p className="plan__trial">
        <Sparkles aria-hidden="true" /> {TRIAL_DAYS}-day free trial included
      </p>
      <h3 id={`plan-${id}`} className="plan__name">
        {p.name}
      </h3>
      <p className="plan__price">
        {money(p.perMonth)}
        <span>/month{id === 'annual' ? ' equivalent' : ''}</span>
      </p>
      <p className="plan__billed">
        {id === 'annual' ? (
          <>
            <strong>{money(p.total!)}</strong> total for 12 months · <strong className="plan__save">Save {money(p.savings!)}</strong>
          </>
        ) : (
          <>Billed monthly after your {TRIAL_DAYS}-day free trial</>
        )}
      </p>
      <ul className="plan__features">
        <li className="plan__moon">
          <Rocket aria-hidden="true" /> Send Me to the Moon included
        </li>
        {FEATURES.map((f) => (
          <li key={f}>
            <Check aria-hidden="true" /> {f}
          </li>
        ))}
      </ul>
    </>
  );
}

/**
 * Two paid plans — the 7-day free trial is part of both (no separate "trial plan").
 * mode="select": cards are radio options (onboarding). mode="action": each card has its own button (subscription page).
 */
export function PlanCards({
  mode = 'action',
  selected,
  currentPlan,
  ctaLabel = `Start ${TRIAL_DAYS}-Day Free Trial`,
  onSelect,
}: {
  mode?: 'select' | 'action';
  selected?: PlanId | null;
  currentPlan?: PlanId;
  ctaLabel?: string;
  onSelect: (plan: PlanId) => void;
}) {
  if (mode === 'select') {
    return (
      <div className="plans" role="radiogroup" aria-label="Choose a plan">
        {(['monthly', 'annual'] as const).map((id) => {
          const isSel = selected === id;
          return (
            <label key={id} className={`plan plan--${id} plan--selectable${isSel ? ' is-selected' : ''}`}>
              <input
                type="radio"
                name="plan"
                className="sr-only"
                checked={isSel}
                onChange={() => onSelect(id)}
                aria-labelledby={`plan-${id}`}
              />
              {isSel && (
                <span className="plan__check" aria-hidden="true">
                  <Check />
                </span>
              )}
              <PlanBody id={id} />
              <span className={`btn plan__cta${isSel ? ' is-on' : ''}`} aria-hidden="true">
                {isSel ? (
                  <>
                    <CheckCircle2 /> Selected
                  </>
                ) : (
                  'Select this plan'
                )}
              </span>
            </label>
          );
        })}
      </div>
    );
  }

  return (
    <div className="plans">
      {(['monthly', 'annual'] as const).map((id) => {
        const current = currentPlan === id;
        return (
          <article key={id} className={`plan plan--${id}`} aria-labelledby={`plan-${id}`}>
            <PlanBody id={id} />
            <button
              type="button"
              className={`btn plan__cta${current ? ' is-current' : ''}`}
              onClick={() => onSelect(id)}
              disabled={current}
            >
              {current ? 'Current plan' : ctaLabel}
            </button>
            <p className="plan__small">
              {id === 'annual'
                ? 'Annual payment collection (upfront or instalments) is still to be confirmed.'
                : 'If cancelled, access continues until the end of the current paid period.'}
            </p>
          </article>
        );
      })}
    </div>
  );
}

/** Confirmation before the trial starts — transparent about what is and isn't confirmed. */
export function TrialConfirm({
  plan,
  onClose,
  onConfirm,
  confirmLabel = `Start ${TRIAL_DAYS}-Day Free Trial`,
}: {
  plan: PlanId | null;
  onClose: () => void;
  onConfirm: (plan: PlanId) => void;
  confirmLabel?: string;
}) {
  const [busy, setBusy] = useState(false);
  if (!plan) return null;
  const p = PLANS[plan];

  return (
    <Modal
      open={!!plan}
      onClose={() => !busy && onClose()}
      eyebrow="Confirm your free trial"
      title="Your plan"
      footer={
        <>
          <button type="button" className="btn btn--secondary" onClick={onClose} disabled={busy}>
            Back
          </button>
          <button
            type="button"
            className="btn btn--primary"
            disabled={busy}
            aria-busy={busy}
            onClick={() => {
              setBusy(true);
              window.setTimeout(() => {
                setBusy(false);
                onConfirm(plan);
              }, 600);
            }}
          >
            {busy ? 'Starting…' : confirmLabel}
          </button>
        </>
      }
    >
      <p className="confirm__banner">
        <Sparkles aria-hidden="true" /> {TRIAL_DAYS} days free — then your selected plan
      </p>
      <dl className="confirm">
        <div>
          <dt>Selected plan</dt>
          <dd>{p.name}</dd>
        </div>
        <div>
          <dt>Free trial</dt>
          <dd>{TRIAL_DAYS} days, starting when you confirm</dd>
        </div>
        <div>
          <dt>After the trial</dt>
          <dd>
            {money(p.perMonth)}/month{plan === 'annual' ? ' equivalent' : ''}
            {plan === 'annual' && (
              <span className="confirm__sub">
                {money(p.total!)} total for 12 months · saves {money(p.savings!)} vs. monthly
              </span>
            )}
          </dd>
        </div>
        <div>
          <dt>Send Me to the Moon</dt>
          <dd className="confirm__yes">
            <CheckCircle2 aria-hidden="true" /> Included
          </dd>
        </div>
        <div>
          <dt>Billing</dt>
          <dd>
            Nothing is charged during the trial. Billing starts after the trial, subject to the confirmed billing terms.
            {plan === 'annual' && ' Whether the 12-month total is charged upfront or monthly has not yet been confirmed.'}
          </dd>
        </div>
      </dl>
      <p className="confirm__note">No payment details are collected and no payment provider is connected.</p>
    </Modal>
  );
}
