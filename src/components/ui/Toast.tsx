import { useCallback, useState } from 'react';
import { CheckCircle2, Info, TriangleAlert, X } from '../icons';
import { ToastCtx, type ToastInput } from './toastContext';
import './ui.css';

type ToastItem = ToastInput & { id: number };

const ICONS = { success: CheckCircle2, info: Info, warning: TriangleAlert };

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const dismiss = (id: number) => setItems((l) => l.filter((t) => t.id !== id));
  const push = useCallback((t: ToastInput) => {
    const id = Date.now() + Math.random();
    setItems((l) => [...l.slice(-2), { ...t, id }]);
    window.setTimeout(() => setItems((l) => l.filter((x) => x.id !== id)), 5000);
  }, []);

  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {items.map((t) => {
          const Icon = ICONS[t.tone];
          return (
            <div key={t.id} className={`toast toast--${t.tone}`}>
              <Icon className="toast__icon" aria-hidden="true" />
              <div className="toast__text">
                <p className="toast__title">{t.title}</p>
                {t.text && <p className="toast__body">{t.text}</p>}
              </div>
              <button type="button" className="icon-btn toast__close" onClick={() => dismiss(t.id)} aria-label="Dismiss">
                <X />
              </button>
            </div>
          );
        })}
      </div>
    </ToastCtx.Provider>
  );
}
