import './logo.css';

/**
 * Supreme Energy AI — Software Technology System Platform lockup, taken from the client's Figma header ("Logo", 216 × 36).
 * The artwork already contains the mark, wordmark and tagline, so it is shown as one image.
 */
export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <img
      className="logo-mark"
      src="/brand/supreme-icon.png"
      width={size}
      height={size}
      alt=""
      draggable={false}
    />
  );
}

type LogoProps = {
  /** "full" = 216 × 36 lockup (sidebar, sign-in), "compact" = smaller lockup for the mobile top bar */
  variant?: 'full' | 'compact';
};

export function Logo({ variant = 'full' }: LogoProps) {
  const h = variant === 'compact' ? 28 : 36;
  return (
    <span className={`logo${variant === 'compact' ? ' logo--compact' : ''}`} aria-label="Supreme Energy AI — Software Technology System Platform">
      <img className="logo-lockup" src="/brand/ai-sea-logo.png" width={h * 6} height={h} alt="" draggable={false} />
    </span>
  );
}
