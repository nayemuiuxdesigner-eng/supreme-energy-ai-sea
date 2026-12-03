import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from '../icons';
import './rich-select.css';

export type MultiOption<T extends string> = { value: T; label: React.ReactNode; icon?: React.ReactNode };

/**
 * Dropdown that lets several options be ticked at once (same look as RichSelect).
 * The list is drawn on <body> with fixed coordinates so no dialog can clip it, and flips upward when there is no room below.
 */
export function MultiSelect<T extends string>({
  label,
  values,
  options,
  onChange,
  required,
  placeholder = 'Select',
  className,
  error,
  hint,
}: {
  label: string;
  values: T[];
  options: MultiOption<T>[];
  onChange: (v: T[]) => void;
  required?: boolean;
  placeholder?: string;
  className?: string;
  error?: string;
  hint?: string;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<React.CSSProperties>({});
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const picked = options.filter((o) => values.includes(o.value));

  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => !root.current?.contains(e.target as Node) && !panel.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener('mousedown', away);
    document.addEventListener('keydown', esc, true);
    return () => {
      document.removeEventListener('mousedown', away);
      document.removeEventListener('keydown', esc, true);
    };
  }, [open]);

  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const r = button.current?.getBoundingClientRect();
      if (!r) return;
      const gap = 6;
      const below = window.innerHeight - r.bottom - gap - 12;
      const above = r.top - gap - 12;
      const up = below < 200 && above > below;
      const room = Math.max(120, up ? above : below);
      setPos({
        position: 'fixed',
        left: r.left,
        width: r.width,
        right: 'auto',
        zIndex: 3000,
        ...(up ? { bottom: window.innerHeight - r.top + gap, top: 'auto' } : { top: r.bottom + gap }),
        ['--rs-max' as string]: `${Math.min(248, room - 8)}px`,
      });
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [open]);

  const toggle = (v: T) => onChange(values.includes(v) ? values.filter((x) => x !== v) : [...values, v]);

  return (
    <div className={`field rich-select${error ? ' has-error' : ''}${className ? ` ${className}` : ''}`} ref={root}>
      <span className="field__label" id={`${id}-label`}>
        {label}
        {required && (
          <span className="field__req" aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </span>
      <div className="rich-select__control">
        <button
          ref={button}
          type="button"
          className="input rich-select__button multi__button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-labelledby={`${id}-label`}
          aria-invalid={!!error}
          onClick={() => setOpen((o) => !o)}
        >
          <span className="rich-select__value multi__value">
            {picked.length ? (
              picked.map((o) => (
                <span key={o.value} className="multi__chip">
                  {o.icon}
                  {o.label}
                </span>
              ))
            ) : (
              <span className="is-placeholder">{placeholder}</span>
            )}
          </span>
          <ChevronDown aria-hidden="true" className="rich-select__chev" />
        </button>
        {open &&
          createPortal(
            <div className="rich-select__panel" ref={panel} style={pos}>
              <ul className="rich-select__list" role="listbox" aria-multiselectable="true" aria-labelledby={`${id}-label`}>
                {options.map((o) => {
                  const on = values.includes(o.value);
                  return (
                    <li key={o.value} role="option" aria-selected={on} className={`rich-select__opt${on ? ' is-selected' : ''}`} onClick={() => toggle(o.value)}>
                      {o.icon}
                      <span className="rich-select__opt-label">{o.label}</span>
                      <span className={`multi__check${on ? ' is-on' : ''}`} aria-hidden="true">
                        {on && <Check />}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>,
            document.body,
          )}
      </div>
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
