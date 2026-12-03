import { useState } from 'react';
import { CalendarClock, CreditCard, Rocket, Sparkles } from '../../components/icons';
import { PageHeader } from '../../components/ui/PageHeader';
import { PlanCards, TrialConfirm } from '../../components/pricing/PlanCards';
import { DemoNote, Segmented } from '../../components/ui/Misc';
import { StatusPill } from '../../components/ui/StatusPill';
import { useToast } from '../../components/ui/toastContext';
import { PLANS, TRIAL_DAYS, trialDaysLeft, useStore, type PlanId, type Subscription as Sub } from '../../app/store';
import { Stat } from '../inventory/Inventory';

const money = (n: number) => `$${n.toLocaleString('en-US')}`;

export function Subscription() {
  const { subscription, setSubscription } = useStore();
  const toast = useToast();
  const [switching, setSwitching] = useState<PlanId | null>(null);
  const plan = PLANS[subscription.plan];
  const daysLeft = trialDaysLeft(subscription.trialDay);

  const state = {
    trial: {
      tone: 'success' as const,
      label: 'Free trial',
      title: `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left in your free trial`,
      text: `Your ${plan.name} Plan begins when the trial ends, subject to the confirmed billing terms.`,
    },
    active: {
      tone: 'info' as const,
      label: 'Active',
      title: `${plan.name} Plan is active`,
      text: 'All Phase 1 modules and Send Me to the Moon are available.',
    },
    cancelled: {
      tone: 'warning' as const,
      label: 'Cancelled',
      title: `${plan.name} Plan cancelled`,
      text: 'Access — including Send Me to the Moon — continues until the end of the current subscription period. After that, modules are locked until a plan is active again.',
    },
    expired: {
      tone: 'warning' as const,
      label: 'Trial ended',
      title: 'Your free trial has ended',
      text: 'Choose a plan to restore access. Workspace content is kept, but modules are restricted until a plan is active.',
    },
    ended: {
      tone: 'error' as const,
      label: 'Subscription ended',
      title: 'Your subscription has ended',
      text: 'Modules and Send Me to the Moon are locked. Choose a plan to restore access — your workspace content and campaign setup are kept.',
    },
  }[subscription.status];

  return (
    <div className="stack">
      <PageHeader eyebrow="Subscription" title="Your plan" description="Manage your plan. Both plans include the 7-day free trial and Send Me to the Moon." />

      <section className={`panel sub-status sub-status--${subscription.status}`} aria-live="polite">
        <div className="sub-status__main">
          <StatusPill tone={state.tone}>{state.label}</StatusPill>
          <h2 className="sub-status__title">{state.title}</h2>
          <p className="muted">{state.text}</p>
          {subscription.status === 'trial' && (
            <div className="sub-cells" role="progressbar" aria-label="Free trial progress" aria-valuemin={0} aria-valuemax={TRIAL_DAYS} aria-valuenow={subscription.trialDay}>
              {Array.from({ length: TRIAL_DAYS }, (_, i) => (
                <span key={i} className={i < subscription.trialDay ? 'is-used' : undefined} />
              ))}
            </div>
          )}
        </div>
        <div className="sub-status__side">
          <p className="small muted">Preview account state</p>
          <Segmented<Sub['status']>
            label="Preview account state"
            value={subscription.status}
            onChange={(status) => setSubscription({ ...subscription, status })}
            options={[
              { value: 'trial', label: 'Trial' },
              { value: 'active', label: 'Active' },
              { value: 'cancelled', label: 'Cancelled' },
              { value: 'expired', label: 'Trial ended' },
              { value: 'ended', label: 'Ended' },
            ]}
          />
        </div>
      </section>

      <ul className="grid grid--3">
        <Stat icon={<CreditCard />} c="var(--brand-sky)" label="Current Plan" value={plan.name} hint={`${money(plan.perMonth)}/month${plan.total ? ' equivalent' : ''}`} />
        <Stat icon={<CalendarClock />} c="var(--site-green)" label="Trial" value={`${TRIAL_DAYS} days`} hint={subscription.status === 'trial' ? `day ${subscription.trialDay} of ${TRIAL_DAYS}` : 'included in both plans'} />
        <Stat icon={<Rocket />} c="var(--accent-magenta)" label="Send Me to the Moon" value="Included" hint="both plans" />
      </ul>

      <div>
        <p className="eyebrow" style={{ textAlign: 'center' }}>
          <Sparkles aria-hidden="true" style={{ width: 13, height: 13, verticalAlign: -2 }} /> {TRIAL_DAYS} days free — then your selected plan
        </p>
        <h2 className="section-title" style={{ textAlign: 'center', margin: '6px 0 20px' }}>
          Compare plans
        </h2>
        <PlanCards currentPlan={subscription.plan} ctaLabel="Switch to this plan" onSelect={setSwitching} />
      </div>

      <DemoNote>
        No payments are processed and no payment provider is connected. The account-state switch above only previews how each
        state is shown.
      </DemoNote>

      <TrialConfirm
        plan={switching}
        confirmLabel="Confirm plan"
        onClose={() => setSwitching(null)}
        onConfirm={(p) => {
          setSubscription({ ...subscription, plan: p });
          setSwitching(null);
          toast({ tone: 'success', title: `${PLANS[p].name} Plan selected` });
        }}
      />
    </div>
  );
}
