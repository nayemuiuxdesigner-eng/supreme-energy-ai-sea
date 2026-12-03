import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Plus } from "../icons";
import "./rich-select.css";

export type RichOption<T extends string> = {
  value: T;
  label: React.ReactNode;
  /** Leading visual — flag, logo… */
  icon?: React.ReactNode;
  disabled?: boolean;
};

/** Extra row under the options (client design: "+ Add New Brand") */
export type SelectAction = {
  label: string;
  onSelect: () => void;
  icon?: React.ReactNode;
};

/**
 * The platform dropdown (client design): navy panel, 40px rows, selected row outlined,
 * optional action row below a divider. Every select in the app uses it.
 * Click or ↓/Enter/Space to open, ↑/↓ to move, Enter to choose, Esc to close.
 */
export function RichSelect<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
  hideLabel,
  placeholder,
  action,
  required,
  optional,
  disabled,
  error,
  hint,
}: {
  label: string;
  value: T | "";
  options: RichOption<T>[];
  onChange: (v: T) => void;
  className?: string;
  /** Keep the label for screen readers only */
  hideLabel?: boolean;
  /** Shown while no option is chosen */
  placeholder?: string;
  action?: SelectAction;
  required?: boolean;
  /** Shows "(Optional)" after the label */
  optional?: boolean;
  disabled?: boolean;
  error?: string;
  hint?: string;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const selected = options.findIndex((o) => o.value === value);
  // Rows the keyboard can reach: the options, then the action row
  const count = options.length + (action ? 1 : 0);
  const [active, setActive] = useState(Math.max(0, selected));
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  // The list is drawn on <body> with fixed coordinates, so no dialog or card can clip it; it flips upward when there is no room below
  const [pos, setPos] = useState<React.CSSProperties>({});
  const current = selected >= 0 ? options[selected] : undefined;

  useEffect(() => {
    if (!open) return;
    list.current?.focus();
    const away = (e: MouseEvent) =>
      !root.current?.contains(e.target as Node) &&
      !panel.current?.contains(e.target as Node) &&
      setOpen(false);
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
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
        position: "fixed",
        left: r.left,
        width: r.width,
        right: "auto",
        zIndex: 3000,
        ...(up ? { bottom: window.innerHeight - r.top + gap, top: "auto" } : { top: r.bottom + gap }),
        ["--rs-max" as string]: `${Math.min(248, room - 8)}px`,
      });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open]);

  useEffect(() => {
    if (open)
      list.current
        ?.querySelector<HTMLElement>(`[data-i="${active}"]`)
        ?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const openList = () => {
    if (disabled) return;
    setActive(Math.max(0, selected));
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    button.current?.focus();
  };
  const choose = (i: number) => {
    if (action && i === options.length) {
      close();
      action.onSelect();
      return;
    }
    const o = options[i];
    if (!o || o.disabled) return;
    onChange(o.value);
    close();
  };
  const move = (dir: 1 | -1) => {
    let i = active;
    for (let n = 0; n < count; n++) {
      i = (i + dir + count) % count;
      if (i === options.length || !options[i].disabled) break;
    }
    setActive(i);
  };

  return (
    <div
      className={`field rich-select${error ? " has-error" : ""}${className ? ` ${className}` : ""}`}
      ref={root}
    >
      <span
        className={hideLabel ? "sr-only" : "field__label"}
        id={`${id}-label`}
      >
        {label}
        {required && (
          <span className="field__req" aria-hidden="true">
            {" "}
            *
          </span>
        )}
        {optional && <span className="field__opt"> (Optional)</span>}
      </span>
      <div className="rich-select__control">
        <button
          ref={button}
          type="button"
          className="input rich-select__button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-labelledby={`${id}-label ${id}-value`}
          aria-invalid={!!error}
          aria-describedby={
            error ? `${id}-err` : hint ? `${id}-hint` : undefined
          }
          disabled={disabled}
          onClick={() => (open ? setOpen(false) : openList())}
          onKeyDown={(e) => {
            if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
              e.preventDefault();
              openList();
            }
          }}
        >
          {current?.icon}
          <span
            id={`${id}-value`}
            className={`rich-select__value${current ? "" : " is-placeholder"}`}
          >
            {current ? current.label : (placeholder ?? "Select")}
          </span>
          <ChevronDown aria-hidden="true" className="rich-select__chev" />
        </button>

        {open &&
          createPortal(
          <div className="rich-select__panel" ref={panel} style={pos}>
            <ul
              ref={list}
              className="rich-select__list"
              role="listbox"
              tabIndex={-1}
              aria-labelledby={`${id}-label`}
              aria-activedescendant={`${id}-opt-${active}`}
              onKeyDown={(e) => {
                if (e.key === "Tab") return setOpen(false);
                if (
                  !["ArrowDown", "ArrowUp", "Enter", " ", "Escape"].includes(
                    e.key,
                  )
                )
                  return;
                e.preventDefault();
                // Escape closes only the list, not a dialog around it
                e.stopPropagation();
                if (e.key === "ArrowDown") move(1);
                else if (e.key === "ArrowUp") move(-1);
                else if (e.key === "Escape") close();
                else choose(active);
              }}
            >
              {options.map((o, i) => (
                <li
                  key={o.value}
                  id={`${id}-opt-${i}`}
                  data-i={i}
                  role="option"
                  aria-selected={o.value === value}
                  aria-disabled={o.disabled || undefined}
                  className={`rich-select__opt${i === active ? " is-active" : ""}${o.disabled ? " is-disabled" : ""}`}
                  onMouseEnter={() => !o.disabled && setActive(i)}
                  onClick={() => choose(i)}
                >
                  {o.icon}
                  <span className="rich-select__opt-label">{o.label}</span>
                </li>
              ))}
              {action && (
                <>
                  <li className="rich-select__divider" role="presentation" />
                  <li
                    id={`${id}-opt-${options.length}`}
                    data-i={options.length}
                    role="option"
                    aria-selected={false}
                    className={`rich-select__opt rich-select__action${active === options.length ? " is-active" : ""}`}
                    onMouseEnter={() => setActive(options.length)}
                    onClick={() => choose(options.length)}
                  >
                    {action.icon ?? <Plus aria-hidden="true" />}
                    <span className="rich-select__opt-label">
                      {action.label}
                    </span>
                  </li>
                </>
              )}
            </ul>
          </div>,
          document.body,
        )}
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
