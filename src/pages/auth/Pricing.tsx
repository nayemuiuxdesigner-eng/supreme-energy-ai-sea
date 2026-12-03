import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Boxes,
  CheckCircle2,
  Globe,
  Languages,
  LayoutDashboard,
  Package,
  Rocket,
  ShieldCheck,
  Sparkles,
  Tag,
} from '../../components/icons';
import { OnboardingShell } from '../../components/layout/AuthShell';
import { PlanCards, TrialConfirm } from '../../components/pricing/PlanCards';
import { PLANS, TRIAL_DAYS, useStore, type PlanId } from '../../app/store';
import './auth-pages.css';

const money = (n: number) => `$${n.toLocaleString('en-US')}`;

const ACCESS = [
  { icon: LayoutDashboard, label: 'Dashboard' },
  { icon: Tag, label: 'Brand management' },
  { icon: Package, label: 'Product management' },
  { icon: Globe, label: 'Bilingual branding' },
  { icon: Languages, label: 'Label translation' },
  { icon: Boxes, label: 'Inventory' },
  { icon: ShieldCheck, label: 'Market compliance' },
  { icon: BarChart3, label: 'Reports & analytics' },
  { icon: Rocket, label: 'Send Me to the Moon' },
];

/** Step 05 — choose a plan (trial included in both), confirm, then trial activated. */
export function Pricing() {
  const navigate = useNavigate();
  const { setSubscription, userEmail, newAccount } = useStore();
  const account = { email: userEmail, created: newAccount };
  const [selected, setSelected] = useState<PlanId | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [activated, setActivated] = useState<PlanId | null>(null);

  if (activated) {
    const p = PLANS[activated];
    return (
      <OnboardingShell step={4} eyebrow="You’re all set" title="Onboarding complete" account={account}>
        <section className="panel activated" aria-labelledby="act-title">
          <span className="activated__icon" aria-hidden="true">
            <CheckCircle2 />
          </span>
          <h2 id="act-title" className="activated__title">
            Your {TRIAL_DAYS}-day free trial has started
          </h2>
          <p className="muted">Your company is set up and every module is ready. Nothing is charged during the trial.</p>

          <dl className="pairs activated__facts">
            <div>
              <dt>Selected plan</dt>
              <dd>{p.name}</dd>
            </div>
            <div>
              <dt>Trial status</dt>
              <dd className="activated__live">
                <span aria-hidden="true" /> Active · {TRIAL_DAYS} days free
              </dd>
            </div>
            <div>
              <dt>After the trial</dt>
              <dd>
                {money(p.perMonth)}/month{activated === 'annual' ? ` equivalent · ${money(p.total!)} for 12 months` : ''}
              </dd>
            </div>
            <div>
              <dt>Send Me to the Moon</dt>
              <dd>Included</dd>
            </div>
          </dl>

          <h3 className="activated__sub">What you can access</h3>
          <ul className="activated__access">
            {ACCESS.map((a) => (
              <li key={a.label}>
                <a.icon aria-hidden="true" /> {a.label}
              </li>
            ))}
          </ul>

          <button type="button" className="btn btn--primary activated__cta" onClick={() => navigate('/dashboard')}>
            Go to Dashboard <ArrowRight aria-hidden="true" />
          </button>
        </section>
      </OnboardingShell>
    );
  }

  const sel = selected ? PLANS[selected] : null;

  return (
    <OnboardingShell
      step={3}
      title="Subscription"
      description="Start with a 7-day free trial. After the trial, your selected plan applies. Both plans include Send Me to the Moon."
      account={account}
    >
      <div className="pricing-step">
        <p className="trial-banner">
          <Sparkles aria-hidden="true" /> {TRIAL_DAYS} days free — then your selected plan
        </p>

        <PlanCards mode="select" selected={selected} onSelect={setSelected} />

        <div className={`panel select-bar${sel ? ' is-ready' : ''}`} aria-live="polite">
          <div className="select-bar__info">
            {sel ? (
              <>
                <p className="small muted">Selected plan</p>
                <p className="select-bar__plan">
                  {sel.name} · {money(sel.perMonth)}/month{selected === 'annual' ? ' equivalent' : ''}
                </p>
                <p className="small" style={{ color: 'var(--success)' }}>
                  {TRIAL_DAYS}-day free trial · Send Me to the Moon included
                </p>
              </>
            ) : (
              <>
                <p className="select-bar__plan">Select a plan to continue</p>
                <p className="small muted">Your {TRIAL_DAYS}-day free trial starts with either plan.</p>
              </>
            )}
          </div>
          <div className="select-bar__actions">
            <span className="onb-nav__hint select-bar__hint">Next: onboarding complete → dashboard</span>
            <button type="button" className="btn btn--secondary" onClick={() => navigate('/onboarding', { state: { step: 2 } })}>
              <ArrowLeft aria-hidden="true" /> Back
            </button>
            <button type="button" className="btn btn--primary" disabled={!selected} onClick={() => setConfirming(true)}>
              <Sparkles aria-hidden="true" /> Start {TRIAL_DAYS}-Day Free Trial
            </button>
          </div>
        </div>
      </div>

      <TrialConfirm
        plan={confirming ? selected : null}
        onClose={() => setConfirming(false)}
        onConfirm={(plan) => {
          setSubscription({ plan, status: 'trial', trialDay: 1 });
          setConfirming(false);
          setActivated(plan);
          window.scrollTo(0, 0);
        }}
      />
    </OnboardingShell>
  );
}
