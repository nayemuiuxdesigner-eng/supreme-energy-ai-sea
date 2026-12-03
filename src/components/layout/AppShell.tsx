import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Lock } from '../icons';
import { useStore } from '../../app/store';
import { isLocked } from '../../lib/subscription';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import './layout.css';

/** Pages that stay available when the trial has ended (so the user can choose a plan) */
const ALWAYS_OPEN = ['/subscription', '/settings'];

export function AppShell() {
  const [navOpen, setNavOpen] = useState(false);
  const { pathname } = useLocation();
  const { subscription } = useStore();
  const restricted = isLocked(subscription.status) && !ALWAYS_OPEN.some((p) => pathname.startsWith(p));
  const ended = subscription.status === 'ended';
  const moon = pathname.startsWith('/moon');

  useEffect(() => {
    setNavOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    if (!navOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setNavOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [navOpen]);

  return (
    <div className="shell">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Sidebar open={navOpen} onClose={() => setNavOpen(false)} />
      {navOpen && <div className="shell__scrim" onClick={() => setNavOpen(false)} aria-hidden="true" />}
      <div className="shell__main">
        <Topbar onMenu={() => setNavOpen(true)} menuOpen={navOpen} />
        <main id="main" className="page" tabIndex={-1}>
          {restricted ? (
            <section className="panel restricted" aria-labelledby="restricted-title">
              <span className="empty__icon" style={{ borderColor: 'var(--warning)', color: 'var(--warning)' }} aria-hidden="true">
                <Lock />
              </span>
              <p className="eyebrow">{moon ? 'Send Me to the Moon · Locked' : 'Access restricted'}</p>
              <h1 id="restricted-title" className="restricted__title">
                {moon
                  ? 'Available to active subscribers'
                  : ended
                    ? 'Your subscription has ended'
                    : 'Your free trial has ended'}
              </h1>
              <p className="muted">
                {moon
                  ? 'Send Me to the Moon is included in both plans for active subscribers. Choose a plan to unlock your campaign — its setup is kept.'
                  : 'Choose a plan to continue using this module. Your workspace content is kept.'}
              </p>
              <Link to="/subscription" className="btn btn--primary">
                Choose a Plan
              </Link>
            </section>
          ) : (
            <Outlet />
          )}
        </main>
      </div>
    </div>
  );
}
