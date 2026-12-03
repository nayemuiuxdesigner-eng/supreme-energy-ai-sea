import { useEffect, useId, useRef, useState } from 'react';
import { MoreHorizontal } from '../icons';
import './more-menu.css';

export type MenuItem = { label: string; icon?: React.ReactNode; onSelect: () => void; danger?: boolean };

/** "…" button with a short action menu. ↑/↓ move, Enter chooses, Esc closes. */
export function MoreMenu({
  label,
  items,
  triggerClassName = 'icon-btn',
  icon,
}: {
  label: string;
  items: MenuItem[];
  /** Classes for the trigger button (defaults to a plain icon button) */
  triggerClassName?: string;
  /** Trigger glyph (defaults to a horizontal ellipsis) */
  icon?: React.ReactNode;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  // The menu floats above the page (fixed) so scrolling tables never clip it; it opens upward near the bottom
  const [pos, setPos] = useState<React.CSSProperties>({});
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!open) return;
    refs.current[0]?.focus({ preventScroll: true });
    const away = (e: MouseEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const dismiss = () => setOpen(false);
    document.addEventListener('mousedown', away);
    window.addEventListener('resize', dismiss);
    // Listen for scrolling from the next frame on, so opening (and focusing) the menu doesn't close it
    const frame = requestAnimationFrame(() => window.addEventListener('scroll', dismiss, true));
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('mousedown', away);
      window.removeEventListener('resize', dismiss);
      window.removeEventListener('scroll', dismiss, true);
    };
  }, [open]);

  const toggle = () => {
    if (open) return setOpen(false);
    const r = button.current?.getBoundingClientRect();
    if (r) {
      const height = items.length * 42 + 10;
      const up = r.bottom + 6 + height > window.innerHeight && r.top - 6 - height > 0;
      setPos({ position: 'fixed', right: window.innerWidth - r.right, top: up ? r.top - 6 - height : r.bottom + 6, left: 'auto' });
    }
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    button.current?.focus();
  };

  return (
    <div className="more" ref={root}>
      <button
        ref={button}
        type="button"
        className={`${triggerClassName} more__button`}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={toggle}
      >
        {icon ?? <MoreHorizontal aria-hidden="true" />}
      </button>
      {open && (
        <div
          id={id}
          className="more__menu"
          style={pos}
          role="menu"
          aria-label={label}
          onKeyDown={(e) => {
            if (e.key === 'Tab') return setOpen(false);
            if (!['Escape', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
            e.preventDefault();
            e.stopPropagation();
            const i = refs.current.findIndex((r) => r === document.activeElement);
            if (e.key === 'Escape') close();
            else refs.current[(i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length]?.focus();
          }}
        >
          {items.map((it, i) => (
            <button
              key={it.label}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="menuitem"
              tabIndex={-1}
              className={`more__item${it.danger ? ' more__item--danger' : ''}`}
              onClick={() => {
                setOpen(false);
                it.onSelect();
              }}
            >
              {it.icon}
              {it.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
