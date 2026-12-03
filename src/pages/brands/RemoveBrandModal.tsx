import { useState } from 'react';
import { AlertTriangle, Trash2 } from '../../components/icons';
import { Modal } from '../../components/ui/Modal';
import '../../components/ui/more-menu.css';

type Counts = { products: number; markets: number; assets: number; documents: number };

/** Remove-brand confirmation: review what's associated, confirm, then a short processing state. */
export function RemoveBrandModal({
  open,
  brandName,
  counts,
  onClose,
  onRemoved,
}: {
  open: boolean;
  brandName: string;
  counts: Counts;
  onClose: () => void;
  /** Called after the processing step — the caller removes the brand and shows success */
  onRemoved: () => void;
}) {
  const [processing, setProcessing] = useState(false);

  const confirm = () => {
    setProcessing(true);
    window.setTimeout(() => {
      setProcessing(false);
      onRemoved();
    }, 1200);
  };

  return (
    <Modal
      open={open}
      onClose={() => !processing && onClose()}
      title={`Remove ${brandName}?`}
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onClose} disabled={processing}>
            Cancel
          </button>
          <button type="button" className="btn btn--danger" onClick={confirm} disabled={processing} aria-busy={processing}>
            {processing ? <span className="spinner" aria-hidden="true" /> : <Trash2 aria-hidden="true" />}
            {processing ? 'Removing…' : 'Remove Brand'}
          </button>
        </>
      }
    >
      <div className="remove-brand" aria-live="polite">
        <p className="muted">This will remove the brand from your workspace. Associated products and content may also be affected.</p>

        <div>
          <p className="remove-brand__label">Associated with this brand</p>
          <ul className="remove-brand__counts">
            <li>
              <strong>{counts.products}</strong> {counts.products === 1 ? 'Product' : 'Products'}
            </li>
            <li>
              <strong>{counts.markets}</strong> {counts.markets === 1 ? 'Market' : 'Markets'}
            </li>
            <li>
              <strong>{counts.assets}</strong> {counts.assets === 1 ? 'Visual Asset' : 'Visual Assets'}
            </li>
            <li>
              <strong>{counts.documents}</strong> {counts.documents === 1 ? 'Document' : 'Documents'}
            </li>
          </ul>
        </div>

        <p className="remove-brand__warning" role="note">
          <AlertTriangle aria-hidden="true" />
          Removing this brand may affect its associated products, content, translations, visual assets, and documents.
        </p>

        {processing && (
          <p className="small muted" role="status">
            Removing {brandName}…
          </p>
        )}
      </div>
    </Modal>
  );
}
