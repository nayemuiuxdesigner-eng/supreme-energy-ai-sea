import { useState } from 'react';
import { ArrowRight } from '../../components/icons';
import { Modal } from '../../components/ui/Modal';
import { TextArea, TextField } from '../../components/ui/Field';
import { StatusPill } from '../../components/ui/StatusPill';
import { useToast } from '../../components/ui/toastContext';
import { useStore, type InventoryItem } from '../../app/store';
import { STATUS_TONE, stockStatus, units } from '../../lib/inventory';

type Mode = 'add' | 'remove';
const WHOLE = /^\d+$/;

/** Outlined circle icons for the Add / Remove cards (green and red, as in the Figma modal) */
const CirclePlus = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round">
    <circle cx="10" cy="10" r="8.2" />
    <path d="M10 6.2v7.6M6.2 10h7.6" />
  </svg>
);
const CircleMinus = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round">
    <circle cx="10" cy="10" r="8.2" />
    <path d="M6.2 10h7.6" />
  </svg>
);

export function UpdateStockModal({ item, open, onClose }: { item: InventoryItem; open: boolean; onClose: () => void }) {
  const { adjustStock } = useStore();
  const toast = useToast();
  const [mode, setMode] = useState<Mode>('add');
  const [qty, setQty] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const close = () => {
    setMode('add');
    setQty('');
    setNote('');
    setError('');
    onClose();
  };

  const n = WHOLE.test(qty.trim()) ? Number(qty.trim()) : 0;
  const tooMany = mode === 'remove' && n > item.stock;
  const tooManyMsg = item.stock === 0 ? 'There’s no stock to remove. Choose Add Stock instead.' : `You can remove up to ${units(item.stock)}.`;
  const next = mode === 'add' ? item.stock + n : Math.max(0, item.stock - n);
  const nowStatus = stockStatus(item.stock, item.lowAt);
  const nextStatus = stockStatus(next, item.lowAt);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qty.trim()) return setError('Enter a quantity.');
    if (!WHOLE.test(qty.trim()) || n === 0) return setError('Use a whole number greater than 0.');
    if (tooMany) return setError(tooManyMsg);
    adjustStock(item.id, mode === 'add' ? n : -n, note.trim() || (mode === 'add' ? 'Stock added' : 'Stock removed'));
    toast({ tone: 'success', title: 'Stock updated successfully.', text: `${item.name} · ${units(next)} · ${nextStatus}` });
    close();
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title="Adjust Stock"
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={close}>
            Cancel
          </button>
          <button type="submit" form="update-stock-form" className="btn btn--primary">
            Save Changes
          </button>
        </>
      }
    >
      <form id="update-stock-form" className="inv-form" onSubmit={save} noValidate>
        <div className="stock-now">
          <span className="muted small">Current stock</span>
          <strong>{units(item.stock)}</strong>
          <StatusPill tone={STATUS_TONE[nowStatus]}>{nowStatus}</StatusPill>
        </div>

        <fieldset className="stock-mode">
          <legend className="field__label">Action</legend>
          <div className="choices">
            {(
              [
                { v: 'add', label: 'Add Stock', text: 'Shipment received, returns', icon: CirclePlus },
                { v: 'remove', label: 'Remove Stock', text: 'Sales, damage, corrections', icon: CircleMinus },
              ] as const
            ).map((o) => (
              <label key={o.v} className={`choice stock-mode__choice stock-mode__choice--${o.v}`}>
                <input
                  type="radio"
                  name="stock-mode"
                  value={o.v}
                  checked={mode === o.v}
                  onChange={() => {
                    setMode(o.v);
                    setError('');
                  }}
                />
                <span className="choice__title">
                  <span className="stock-mode__icon" aria-hidden="true">
                    <o.icon />
                  </span>
                  {o.label}
                </span>
                <span className="choice__text">{o.text}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="stock-fields">
          <TextField
            label="Quantity"
            required
            inputMode="numeric"
            placeholder="e.g. 1,000"
            value={qty}
            onChange={(e) => {
              setQty(e.target.value.replace(/[,\s]/g, ''));
              setError('');
            }}
            error={error || (tooMany ? tooManyMsg : undefined)}
          />

          <TextArea
            label="Reason / Note"
            rows={4}
            placeholder={mode === 'add' ? 'e.g. New shipment received' : 'e.g. Sales order'}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            hint="Shown in the stock history"
          />
        </div>

        <div className={`stock-preview${tooMany ? ' is-invalid' : ''}`} aria-live="polite">
          <div>
            <span className="muted small">Current</span>
            <strong>{item.stock.toLocaleString('en-US')}</strong>
          </div>
          <span className={`stock-preview__op stock-preview__op--${mode}`}>
            {mode === 'add' ? '+' : '−'} {n.toLocaleString('en-US')}
          </span>
          <ArrowRight aria-hidden="true" className="stock-preview__arrow" />
          <div className="stock-preview__new">
            <span className="muted small">New stock</span>
            <strong>{tooMany ? '—' : units(next)}</strong>
          </div>
          {!tooMany && <StatusPill tone={STATUS_TONE[nextStatus]}>{nextStatus}</StatusPill>}
        </div>
      </form>
    </Modal>
  );
}
