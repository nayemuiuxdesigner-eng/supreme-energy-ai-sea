import { useState } from 'react';
import { ArrowRight } from '../../components/icons';
import { Modal } from '../../components/ui/Modal';
import { TextArea, TextField } from '../../components/ui/Field';
import { StatusPill } from '../../components/ui/StatusPill';
import { useToast } from '../../components/ui/toastContext';
import { useStore, type InventoryItem } from '../../app/store';
import { replayHistory, STATUS_TONE, stockStatus, units } from '../../lib/inventory';

const WHOLE = /^\d+$/;

const CirclePlus = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" aria-hidden="true">
    <circle cx="10" cy="10" r="8.2" />
    <path d="M10 6.2v7.6M6.2 10h7.6" />
  </svg>
);
const CircleMinus = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" aria-hidden="true">
    <circle cx="10" cy="10" r="8.2" />
    <path d="M6.2 10h7.6" />
  </svg>
);

/**
 * Edit one stock-history entry. The amount and the note are only editable here, never in the table.
 * Changing an amount replays the history from the oldest entry, so every later "Current stock" and the item's stock stay consistent.
 */
export function EditStockChangeModal({ item, changeId, onClose }: { item: InventoryItem; changeId: string; onClose: () => void }) {
  const { editStockChange } = useStore();
  const toast = useToast();
  const entry = item.history.find((h) => h.id === changeId);
  const [mode, setMode] = useState<'add' | 'remove'>(entry && entry.change < 0 ? 'remove' : 'add');
  const [qty, setQty] = useState(entry ? String(Math.abs(entry.change)) : '');
  const [note, setNote] = useState(entry?.note ?? '');
  const [error, setError] = useState('');

  if (!entry) return null;

  const valid = WHOLE.test(qty.trim()) && Number(qty.trim()) > 0;
  const newChange = valid ? (mode === 'add' ? 1 : -1) * Number(qty.trim()) : entry.change;
  const replay = replayHistory(item.history, entry.id, newChange);
  const projected = replay ? replay[0].after : item.stock;
  const negative = valid && !replay;
  const nowStatus = stockStatus(item.stock, item.lowAt);
  const nextStatus = stockStatus(projected, item.lowAt);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qty.trim()) return setError('Enter the stock change amount.');
    if (!valid) return setError('Use a whole number greater than 0.');
    if (negative) return setError('This amount would take the stock below 0 at an earlier point in the history.');
    editStockChange(item.id, entry.id, newChange, note.trim());
    toast({ tone: 'success', title: 'Stock change updated', text: `${item.name} · ${units(projected)}` });
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Edit Stock Change"
      subtitle={`${item.name} · ${item.size}`}
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="edit-stock-change" className="btn btn--primary">
            Save Changes
          </button>
        </>
      }
    >
      <form id="edit-stock-change" className="inv-form" onSubmit={save} noValidate>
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
                  name="edit-stock-mode"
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
            label="Stock Change Amount"
            required
            inputMode="numeric"
            placeholder="e.g. 1,000"
            value={qty}
            onChange={(e) => {
              setQty(e.target.value.replace(/[,\s]/g, ''));
              setError('');
            }}
            error={error}
          />
          <TextArea label="Note" rows={4} placeholder="e.g. New shipment received" value={note} onChange={(e) => setNote(e.target.value)} hint="Shown in the stock history" />
        </div>

        <div className={`stock-preview${negative ? ' is-invalid' : ''}`} aria-live="polite">
          <div>
            <span className="muted small">Current</span>
            <strong>{item.stock.toLocaleString('en-US')}</strong>
          </div>
          <ArrowRight aria-hidden="true" className="stock-preview__arrow" />
          <div className="stock-preview__new">
            <span className="muted small">New stock</span>
            <strong>{negative ? '—' : units(projected)}</strong>
          </div>
          {!negative && <StatusPill tone={STATUS_TONE[projected === item.stock ? nowStatus : nextStatus]}>{projected === item.stock ? nowStatus : nextStatus}</StatusPill>}
        </div>
      </form>
    </Modal>
  );
}
