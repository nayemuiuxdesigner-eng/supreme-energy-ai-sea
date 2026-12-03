import { Link } from 'react-router-dom';
import { CheckCircle2, Globe, Layers } from '../icons';
import { Logo } from '../brand/Logo';
import { Stepper } from '../ui/Misc';
import './auth-shell.css';

/** Header shared by every pre-dashboard screen — same logo lockup and prototype tag as the app top bar. */
function AuthHeader() {
  return (
    <header className="auth-top">
      <Link to="/login" className="auth-top__logo" aria-label="Supreme Energy Ai-SEA — sign in">
        <Logo />
      </Link>
    </header>
  );
}

/** 18 drifting light particles — positions/timing vary so the motion never looks mechanical */
const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  delay: `${-((i * 1.7) % 12)}s`,
  dur: `${10 + ((i * 3) % 8)}s`,
  size: `${2 + (i % 3)}px`,
  hue: ['#5ec8ff', '#3ddc6f', '#e0b51a', '#01c4fd'][i % 4],
}));

/**
 * Framed product visual: the client's real cans floating on an animated
 * blue / cyan / green atmosphere with light particles and a soft reflection sweep.
 * Purely decorative — the form beside it never moves.
 */
function ProductVisual({ eyebrow, headline, text }: { eyebrow: string; headline: React.ReactNode; text: string }) {
  return (
    <aside className="pv" aria-hidden="true">
      <div className="pv__stage">
        <span className="pv__atmos" />
        <span className="pv__rays" />
        <span className="pv__particles">
          {PARTICLES.map((p, i) => (
            <i
              key={i}
              style={
                {
                  left: p.left,
                  animationDelay: p.delay,
                  animationDuration: p.dur,
                  width: p.size,
                  height: p.size,
                  '--p': p.hue,
                } as React.CSSProperties
              }
            />
          ))}
        </span>
        <span className="pv__floor" />
        <img className="pv__can pv__can--left" src="/products/can-energy-green.png" alt="" />
        <img className="pv__can pv__can--right" src="/products/can-bebida-green.png" alt="" />
        <img className="pv__can pv__can--front" src="/products/can-energy-premium.png" alt="" />
        <span className="pv__sweep" />
      </div>
      <div className="pv__copy">
        <p className="eyebrow">{eyebrow}</p>
        <p className="pv__title">{headline}</p>
        <p className="pv__text">{text}</p>
      </div>
    </aside>
  );
}

const PlayBadge = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9.2" />
    <path d="M10 8.6v6.8l5.4-3.4z" fill="currentColor" />
  </svg>
);

const FEATURES = [
  { icon: PlayBadge, label: 'AI Video Creation' },
  { icon: Layers, label: 'Multi-Language' },
  { icon: Globe, label: 'Global Distribution' },
];

/** Large hero visual (login / sign up): the client's AI can-and-globe artwork with the promo copy under it. */
function HeroVisual({ eyebrow, headline, text }: { eyebrow: string; headline: React.ReactNode; text: string }) {
  return (
    <section className="auth-visual" aria-hidden="true">
      <img className="auth-visual__art" src="/auth/hero-ai-can.webp" alt="" />
      <div className="auth-visual__copy">
        <p className="eyebrow">{eyebrow}</p>
        <p className="auth-visual__title">{headline}</p>
        <p className="auth-visual__text">{text}</p>
        <ul className="auth-visual__features">
          {FEATURES.map((f) => (
            <li key={f.label}>
              <span className="auth-visual__icon">
                <f.icon />
              </span>
              {f.label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/**
 * Sign-in family. `hero` (login, sign up): large visual left, form card right.
 * `compact` (forgot / reset password): form first, small product visual beside it.
 */
export function AuthShell({
  variant = 'compact',
  eyebrow = 'Premium energy · Global content',
  headline,
  text,
  children,
}: {
  variant?: 'hero' | 'compact';
  eyebrow?: string;
  headline: React.ReactNode;
  text: string;
  children: React.ReactNode;
}) {
  if (variant === 'hero') {
    return (
      <div className="shell auth-shell">
        <AuthHeader />
        <main id="main" className="auth-main auth-main--hero">
          <HeroVisual eyebrow={eyebrow} headline={headline} text={text} />
          <section className="auth-card auth-card--hero panel">{children}</section>
        </main>
      </div>
    );
  }
  return (
    <div className="shell auth-shell">
      <AuthHeader />
      <main id="main" className="auth-main">
        <section className="auth-card panel">{children}</section>
        <ProductVisual eyebrow={eyebrow} headline={headline} text={text} />
      </main>
    </div>
  );
}

const ONBOARDING_STEPS = ['Company', 'Contact', 'Company profile', 'Subscription'];

/** Onboarding + subscription: one persistent 01–04 progress indicator. */
export function OnboardingShell({
  step,
  eyebrow,
  title,
  description,
  account,
  children,
  aside,
}: {
  step: number;
  eyebrow?: string;
  title: string;
  description?: string;
  /** Signed-in account — shown so the journey from sign-up feels continuous */
  account?: { email: string; created: boolean };
  children: React.ReactNode;
  aside?: React.ReactNode;
}) {
  return (
    <div className="shell auth-shell">
      <AuthHeader />
      <main id="main" className="onb-main">
        <div className="onb-progress panel">
          {account && (
            <p className="onb-account">
              <CheckCircle2 aria-hidden="true" /> {account.created ? 'Account created' : 'Signed in'} <span>· {account.email}</span>
            </p>
          )}
          <Stepper steps={ONBOARDING_STEPS} current={step} numbered />
        </div>
        <header className="onb-intro">
          <p className="eyebrow">
            {eyebrow ?? `Set up your company · Step ${String(step + 1).padStart(2, '0')} of ${String(ONBOARDING_STEPS.length).padStart(2, '0')}`}
          </p>
          <h1 className="onb-title">{title}</h1>
          {description && <p className="onb-desc">{description}</p>}
        </header>
        <div className={aside ? 'onb-layout' : 'onb-layout onb-layout--full'}>
          <div className="onb-content">{children}</div>
          {aside && <aside className="onb-aside">{aside}</aside>}
        </div>
      </main>
    </div>
  );
}
