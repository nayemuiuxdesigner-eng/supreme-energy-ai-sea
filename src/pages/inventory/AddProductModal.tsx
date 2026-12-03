import { useState } from 'react';
import { Save } from '../../components/icons';
import { Modal } from '../../components/ui/Modal';
import { TextArea, TextField } from '../../components/ui/Field';
import { StatusPill } from '../../components/ui/StatusPill';
import { useToast } from '../../components/ui/toastContext';
import { useStore } from '../../app/store';
import { LOW_STOCK_THRESHOLD, STATUS_TONE, stockStatus } from '../../lib/inventory';
import { ImageUpload } from '../../components/upload/ImageUpload';

type Form = { name: string; sku: string; size: string; description: string; stock: string };
type Errors = Partial<Record<keyof Form, string>>;
const EMPTY: Form = { name: '', sku: '', size: '', description: '', stock: '' };
const WHOLE = /^\d+$/;

export function AddProductModal({ open, onClose, onAdded }: { open: boolean; onClose: () => void; onAdded: (id: string) => void }) {
  const { inventory, addInventoryItem } = useStore();
  const toast = useToast();
  const [f, setF] = useState<Form>(EMPTY);
  const [image, setImage] = useState<string | null>(null);
  const [errors, setErrors] = useState<Errors>({});

  const close = () => {
    setF(EMPTY);
    setImage(null);
    setErrors({});
    onClose();
  };

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setF({ ...f, [k]: e.target.value });
    if (errors[k]) setErrors({ ...errors, [k]: undefined });
  };

  const qty = WHOLE.test(f.stock.trim()) ? Number(f.stock.trim()) : null;
  const preview = qty === null ? null : stockStatus(qty);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const sku = f.sku.trim().toUpperCase();
    const next: Errors = {};
    if (!f.name.trim()) next.name = 'Enter the product name.';
    if (!sku) next.sku = 'Enter a SKU.';
    else if (inventory.some((i) => i.sku.toUpperCase() === sku)) next.sku = 'This SKU already exists in your inventory.';
    if (!f.size.trim()) next.size = 'Enter the size or variant.';
    if (!f.stock.trim()) next.stock = 'Enter the initial stock quantity.';
    else if (qty === null) next.stock = 'Use a whole number of 0 or more.';
    setErrors(next);
    if (Object.keys(next).length) return;

    const id = addInventoryItem({
      name: f.name.trim(),
      sku,
      size: f.size.trim(),
      description: f.description.trim(),
      image,
      stock: qty ?? 0,
    });
    toast({ tone: 'success', title: 'Product added successfully.', text: `${f.name.trim()} · ${(qty ?? 0).toLocaleString('en-US')} units` });
    close();
    onAdded(id);
  };

  return (
    <Modal
      open={open}
      onClose={close}
      size="lg"
      eyebrow="Inventory"
      title="Add Product"
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={close}>
            Cancel
          </button>
          <button type="submit" form="add-product-form" className="btn btn--primary">
            <Save aria-hidden="true" /> Save Product
          </button>
        </>
      }
    >
      <form id="add-product-form" className="inv-form" onSubmit={save} noValidate>
        <ImageUpload value={image} onChange={setImage} />

        <div className="inv-form__grid">
          <TextField label="Product name" required placeholder="e.g. Energy Drink" value={f.name} onChange={set('name')} error={errors.name} />
          <TextField
            label="SKU"
            required
            placeholder="e.g. SEA-005"
            autoCapitalize="characters"
            value={f.sku}
            onChange={set('sku')}
            error={errors.sku}
          />
          <TextField label="Size / Variant" required placeholder="e.g. 250 ml can" value={f.size} onChange={set('size')} error={errors.size} />
          <TextField
            label="Initial stock quantity"
            required
            inputMode="numeric"
            placeholder="0"
            value={f.stock}
            onChange={set('stock')}
            error={errors.stock}
            hint="Units on hand right now"
          />
        </div>

        <TextArea
          label="Product description"
          rows={3}
          placeholder="Short description of the product"
          value={f.description}
          onChange={set('description')}
        />

        <p className="inv-form__status" aria-live="polite">
          <span>Inventory status</span>
          {preview ? <StatusPill tone={STATUS_TONE[preview]}>{preview}</StatusPill> : <span className="muted">Set automatically from the quantity</span>}
          <span className="muted small">Low Stock at {LOW_STOCK_THRESHOLD.toLocaleString('en-US')} units or fewer · Out of Stock at 0</span>
        </p>
      </form>
    </Modal>
  );
}
