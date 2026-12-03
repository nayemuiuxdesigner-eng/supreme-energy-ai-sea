export type Tone = 'success' | 'warning' | 'progress' | 'error' | 'info' | 'neutral' | 'magenta';

export function StatusPill({ tone, children, className }: { tone: Tone; children: React.ReactNode; className?: string }) {
  return <span className={`pill pill--${tone}${className ? ` ${className}` : ''}`}>{children}</span>;
}
