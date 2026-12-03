import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from '../icons';
import './ui.css';

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  /** Supporting line under the title (client modal design) */
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'md' | 'lg' | 'xl';
};

/** Accessible dialog: focus moves in on open, Tab is trapped, Escape and the scrim close it. */
export function Modal({ open, onClose, title, eyebrow, subtitle, children, footer, size = 'md' }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  // Callers pass a fresh onClose every render. Keeping it in a ref means the focus effect below runs only when the
  // dialog opens or closes — not on every keystroke — so focus is never pulled to the opener or the first field mid-typing.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const root = ref.current;
    const focusables = () =>
      Array.from(
        root?.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])') ?? [],
      ).filter((el) => !el.hasAttribute('disabled'));
    // Land on the first text field / dropdown of the form; dialogs without one (confirmations) keep the first control after Close
    const firstField = Array.from(
      root?.querySelectorAll<HTMLElement>(
        '.modal__body input:not([type="radio"]):not([type="checkbox"]):not([type="file"]):not([type="hidden"]), .modal__body textarea, .modal__body .rich-select__button',
      ) ?? [],
    ).find((el) => !el.hasAttribute('disabled'));
    (firstField ?? focusables()[1] ?? focusables()[0])?.focus();
    document.body.style.overflow = 'hidden';

    // With stacked dialogs (e.g. Add New Brand over Add New Product) only the top one handles keys
    const isTop = () => {
      const scrims = document.querySelectorAll('.modal-scrim');
      return scrims[scrims.length - 1] === root?.parentElement;
    };
    const onKey = (e: KeyboardEvent) => {
      if (!isTop()) return;
      if (e.key === 'Escape') onCloseRef.current();
      if (e.key === 'Tab') {
        const els = focusables();
        if (!els.length) return;
        const first = els[0];
        const last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      // Keep the page locked while another dialog is still open
      // (this dialog's scrim is already gone from the DOM when the cleanup runs)
      if (!document.querySelector('.modal-scrim')) document.body.style.overflow = '';
      // Hand focus back to whatever opened the dialog (only if it still exists)
      if (previous?.isConnected) previous.focus();
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div className="modal-scrim" onMouseDown={(e) => e.target === e.currentTarget && onCloseRef.current()}>
      <div ref={ref} className={`modal modal--${size}`} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className="modal__head">
          <div>
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            <h2 id={titleId} className="modal__title">
              {title}
            </h2>
            {subtitle && <p className="modal__sub">{subtitle}</p>}
          </div>
          <button type="button" className="icon-btn modal__close" onClick={onClose} aria-label="Close dialog">
            <X />
          </button>
        </div>
        <div className="modal__body">{children}</div>
        {footer && <div className="modal__foot">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
