import { useId, useState } from 'react';
import { Check, Eye, EyeOff, Search } from '../icons';
import { RichSelect, type SelectAction } from './RichSelect';
import './ui.css';

type Base = { label: string; error?: string; hint?: string; className?: string; /** Shows '(Optional)' after the label */ optional?: boolean };

export function TextField({
  label,
  error,
  hint,
  className,
  optional,
  ...input
}: Base & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className={`field${error ? ' has-error' : ''}${className ? ` ${className}` : ''}`}>
      <label className="field__label" htmlFor={id}>
        {label}
        {input.required && <span className="field__req" aria-hidden="true"> *</span>}
        {optional && <span className="field__opt"> (Optional)</span>}
      </label>
      <input
        id={id}
        className="input"
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined}
        {...input}
      />
      {error ? (
        <p id={`${id}-err`} className="field__error" role="alert">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="field__hint">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

export function TextArea({
  label,
  error,
  hint,
  className,
  optional,
  ...input
}: Base & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <div className={`field${error ? ' has-error' : ''}${className ? ` ${className}` : ''}`}>
      <label className="field__label" htmlFor={id}>
        {label}
        {input.required && <span className="field__req" aria-hidden="true"> *</span>}
        {optional && <span className="field__opt"> (Optional)</span>}
      </label>
      <textarea id={id} className="input textarea" aria-invalid={!!error} {...input} />
      {error ? (
        <p className="field__error" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="field__hint">{hint}</p>
      )}
    </div>
  );
}

/**
 * Labelled dropdown — the platform dropdown (RichSelect) behind a form-field API.
 * `onChange` receives { target: { value } } so callers read e.target.value as with a native select.
 */
export function SelectField({
  label,
  error,
  hint,
  className,
  options,
  placeholder,
  optional,
  value,
  onChange,
  required,
  disabled,
  action,
}: Base & {
  options: { value: string; label: string; disabled?: boolean }[];
  placeholder?: string;
  value: string;
  onChange: (e: { target: { value: string } }) => void;
  required?: boolean;
  disabled?: boolean;
  /** Row below the options, e.g. "+ Add New Brand" */
  action?: SelectAction;
}) {
  return (
    <RichSelect
      label={label}
      value={value}
      options={options}
      onChange={(v) => onChange({ target: { value: v } })}
      className={className}
      placeholder={placeholder}
      action={action}
      required={required}
      optional={optional}
      disabled={disabled}
      error={error}
      hint={hint}
    />
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search',
  label = 'Search',
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  label?: string;
}) {
  return (
    <label className="search">
      <Search aria-hidden="true" />
      <span className="sr-only">{label}</span>
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </label>
  );
}

/** Password input with a show/hide toggle (same field styling). */
export function PasswordField({
  label,
  error,
  hint,
  className,
  optional,
  ...input
}: Base & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'>) {
  const id = useId();
  const [show, setShow] = useState(false);
  return (
    <div className={`field${error ? ' has-error' : ''}${className ? ` ${className}` : ''}`}>
      <label className="field__label" htmlFor={id}>
        {label}
        {input.required && <span className="field__req" aria-hidden="true"> *</span>}
        {optional && <span className="field__opt"> (Optional)</span>}
      </label>
      <div className="pw-wrap">
        <input
          id={id}
          className="input"
          type={show ? 'text' : 'password'}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined}
          {...input}
        />
        <button
          type="button"
          className="pw-wrap__toggle"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={show}
        >
          {show ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        </button>
      </div>
      {error ? (
        <p id={`${id}-err`} className="field__error" role="alert">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="field__hint">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

/** Live password requirement checklist */
export function PasswordRules({ value }: { value: string }) {
  const rules = [
    { ok: value.length >= 8, label: 'At least 8 characters' },
    { ok: /[A-Za-z]/.test(value) && /\d/.test(value), label: 'Letters and a number' },
  ];
  return (
    <ul className="pw-rules" aria-label="Password requirements">
      {rules.map((r) => (
        <li key={r.label} className={r.ok ? 'is-ok' : undefined}>
          <Check aria-hidden="true" /> {r.label}
          <span className="sr-only">{r.ok ? ' — met' : ' — not met'}</span>
        </li>
      ))}
    </ul>
  );
}