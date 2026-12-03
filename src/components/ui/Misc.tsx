import { AlertCircle, Check, CheckCircle2, FlaskConical } from '../icons';
import './ui.css';

/** Inline notice that marks simulated / demonstration behaviour */
export function DemoNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="demo-note">
      <FlaskConical aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

export function EmptyState({
  icon,
  title,
  text,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="empty">
      <span className="empty__icon" aria-hidden="true">
        {icon}
      </span>
      <p className="empty__title">{title}</p>
      <p className="empty__text">{text}</p>
      {action}
    </div>
  );
}

/** Numbered progress steps (onboarding, translation flow) */
export function Stepper({ steps, current, numbered }: { steps: string[]; current: number; numbered?: boolean }) {
  return (
    <ol className="stepper" aria-label="Progress">
      {steps.map((s, i) => {
        const state = i < current ? 'done' : i === current ? 'current' : 'todo';
        return (
          <li key={s} className={`stepper__item is-${state}`} aria-current={state === 'current' ? 'step' : undefined}>
            <span className="stepper__dot">
              {state === 'done' ? <Check aria-hidden="true" /> : numbered ? String(i + 1).padStart(2, '0') : i + 1}
            </span>
            <span className="stepper__label">{s}</span>
            <span className="sr-only">{state === 'done' ? ' (completed)' : state === 'current' ? ' (current step)' : ''}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** Segmented control (radio group styled as pills) */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          className={`segmented__opt${o.value === value ? ' is-active' : ''}`}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Form-level message (invalid credentials, success notices) */
export function FormAlert({ tone, title, children }: { tone: 'error' | 'success'; title: string; children?: React.ReactNode }) {
  const Icon = tone === 'error' ? AlertCircle : CheckCircle2;
  return (
    <div className={`form-alert form-alert--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <Icon aria-hidden="true" />
      <div>
        <p className="form-alert__title">{title}</p>
        {children && <p className="form-alert__text">{children}</p>}
      </div>
    </div>
  );
}