import { NavLink } from 'react-router-dom';
import { ArrowRight, X } from '../icons';
import { NAV } from '../../app/nav';
import { daysLeftText, PLANS, TRIAL_DAYS, useStore } from '../../app/store';
import { SUB_LABEL, isLocked } from '../../lib/subscription';
import { Logo } from '../brand/Logo';

type Props = { open: boolean; onClose: () => void };

/** The trial bar is drawn as 7 segments (client design): one segment per trial day */
const TRIAL_SEGMENTS = 7;

export function Sidebar({ open, onClose }: Props) {
  const { subscription } = useStore();
  const plan = PLANS[subscription.plan];
  const headLabel = subscription.status === 'active' ? 'Plan active' : SUB_LABEL[subscription.status];
  const headValue =
    subscription.status === 'trial'
      ? daysLeftText(subscription.trialDay)
      : subscription.status === 'active'
        ? plan.name
        : subscription.status === 'cancelled'
          ? 'Until Period End'
          : 'Choose a Plan';

  return (
    <aside id="app-sidebar" className={`sidebar${open ? ' is-open' : ''}`} aria-label="Primary">
      <div className="sidebar__brand">
        <NavLink to="/dashboard" className="sidebar__logo" aria-label="Go to dashboard">
          <Logo />
        </NavLink>
        <button type="button" className="icon-btn sidebar__close" onClick={onClose} aria-label="Close navigation">
          <X />
        </button>
      </div>

      {/* Tapping any link closes the drawer, including the page already open */}
      <nav className="sidebar__nav" onClick={(e) => (e.target as HTMLElement).closest('a') && onClose()}>
        {NAV.map((group) => (
          <div key={group.label} className="sidebar__group">
            <p className="sidebar__group-label">{group.label}</p>
            <ul>
              {group.items.map((item) => {
                return (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      className={({ isActive }) => `nav-item${isActive ? ' is-active' : ''}`}
                    >
                      {({ isActive }) => {
                        // Active item uses the Solid glyph, every other item the Bulk glyph
                        const Icon = isActive ? item.iconActive : item.icon;
                        return (
                          <>
                            <Icon className="nav-item__icon" aria-hidden="true" />
                            <span className="nav-item__label">{item.label}</span>
                            {item.badge === 'soon' && <span className="nav-item__soon">Soon</span>}
                          </>
                        );
                      }}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="sidebar__plan">
        <div className="sidebar__plan-head">
          <span className="hud-label">{headLabel}</span>
          <span className={`sidebar__plan-days${isLocked(subscription.status) ? ' is-warn' : ''}`}>{headValue}</span>
        </div>
        {subscription.status === 'trial' && (
          <div
            className="sidebar__plan-cells"
            role="progressbar"
            aria-label="Free trial progress"
            aria-valuemin={0}
            aria-valuemax={TRIAL_DAYS}
            aria-valuenow={subscription.trialDay}
            aria-valuetext={`Day ${subscription.trialDay} of ${TRIAL_DAYS}`}
          >
            {Array.from({ length: TRIAL_SEGMENTS }, (_, i) => (
              <span key={i} className={i < ((subscription.trialDay - 1) % TRIAL_SEGMENTS) + 1 ? 'is-used' : undefined} />
            ))}
          </div>
        )}
        <p className="sidebar__plan-note">
          {plan.name} plan · ${plan.perMonth}/mo{subscription.status === 'trial' ? ' after trial' : plan.total ? ' equivalent' : ''}
        </p>
        <NavLink to="/subscription" className="link sidebar__plan-link" onClick={onClose}>
          View Plan <ArrowRight aria-hidden="true" />
        </NavLink>
      </div>
    </aside>
  );
}
