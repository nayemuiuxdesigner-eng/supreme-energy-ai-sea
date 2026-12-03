import { useRef, useState } from 'react';
import { Download, Eye, ImagePlus, RefreshCw, Share, Trash2, UploadArrow } from '../../components/icons';
import { Modal } from '../../components/ui/Modal';
import { SelectField, TextField } from '../../components/ui/Field';
import { EmptyState } from '../../components/ui/Misc';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { useToast } from '../../components/ui/toastContext';
import { ImageUpload } from '../../components/upload/ImageUpload';
import { useStore, type AssetKind, type Brand, type BrandAsset } from '../../app/store';
import { dataUrlBytes, downloadUrl, formatBytes, formatDayMonth, imageType } from '../../lib/brands';
import { useImageInfo } from '../../hooks/useImageInfo';

const KINDS: AssetKind[] = ['Logo & Brand Assets', 'Product Images', 'Marketing Images', 'Other Assets'];
const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

const readImage = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = reject;
    r.readAsDataURL(file);
  });

/** Visual assets for the selected brand: logo art, product, marketing and other images. */
export function BrandAssets({ brand }: { brand: Brand }) {
  const { saveBrand } = useStore();
  const toast = useToast();
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<BrandAsset | null>(null);
  const [removing, setRemoving] = useState<BrandAsset | null>(null);
  const replaceInput = useRef<HTMLInputElement>(null);
  const replacing = useRef<string | null>(null);

  const startReplace = (id: string) => {
    replacing.current = id;
    replaceInput.current?.click();
  };

  const onReplace = async (file?: File) => {
    const id = replacing.current;
    if (!file || !id) return;
    if (!IMAGE_TYPES.includes(file.type)) return toast({ tone: 'warning', title: 'Unsupported file', text: 'Use a PNG, JPG or WEBP image.' });
    const src = await readImage(file);
    saveBrand({
      ...brand,
      assets: brand.assets.map((a) => (a.id === id ? { ...a, src, fileName: file.name, size: file.size, added: new Date().toISOString() } : a)),
    });
    toast({ tone: 'success', title: 'Asset replaced', text: file.name });
  };

  const remove = (a: BrandAsset) => {
    saveBrand({ ...brand, assets: brand.assets.filter((x) => x.id !== a.id) });
    toast({ tone: 'success', title: 'Asset removed', text: a.name });
  };

  return (
    <section className="bm-panel" aria-labelledby="assets-title">
      <div className="bm-panel__head">
        <div>
          <h2 id="assets-title" className="bm-panel__title">
            Visual Assets
          </h2>
          <p className="bm-panel__sub">Logo, product images, marketing images and other approved brand artwork</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={() => setUploading(true)}>
          <UploadArrow aria-hidden="true" /> Upload Asset
        </button>
      </div>
      <hr className="bm-rule" />

      {brand.assets.length ? (
        <ul className="bm-assets">
          {brand.assets.map((a) => (
            <li key={a.id} className="bm-asset">
              <button type="button" className="bm-asset__img" onClick={() => setPreview(a)} aria-label={`Preview ${a.name}`}>
                <img src={a.src} alt="" loading="lazy" />
              </button>
              <div className="bm-asset__body">
                <div className="bm-asset__text">
                  <p className="bm-asset__name">{a.name}</p>
                  <p className="bm-asset__meta">
                    <span>
                      {imageType(a.src, a.fileName)} - {formatBytes(a.size || dataUrlBytes(a.src))}
                    </span>
                    <span>Added · {formatDayMonth(a.added)}</span>
                  </p>
                </div>
                <hr className="bm-rule" />
                <div className="bm-asset__actions">
                  {a.kind === 'Logo & Brand Assets' ? (
                    <button type="button" className="bm-btn" onClick={() => startReplace(a.id)} aria-label={`Replace ${a.name}`}>
                      <RefreshCw aria-hidden="true" /> Replace
                    </button>
                  ) : (
                    <button type="button" className="bm-btn" onClick={() => setRemoving(a)} aria-label={`Remove ${a.name}`}>
                      <Trash2 aria-hidden="true" /> Remove
                    </button>
                  )}
                  <button type="button" className="bm-btn" onClick={() => downloadUrl(a.src, a.fileName)} aria-label={`Download ${a.name}`}>
                    <Download aria-hidden="true" /> Download
                  </button>
                  <button type="button" className="bm-btn bm-btn--strong" onClick={() => setPreview(a)} aria-label={`Preview ${a.name}`}>
                    <Eye aria-hidden="true" /> Preview
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={<ImagePlus />}
          title="No visual assets yet."
          text="Upload approved images for this brand so every team uses the same artwork."
        />
      )}

      <input
        ref={replaceInput}
        type="file"
        accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
        className="sr-only"
        tabIndex={-1}
        aria-label="Replace asset"
        onChange={(e) => {
          void onReplace(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      <UploadAssetModal
        open={uploading}
        onClose={() => setUploading(false)}
        onUpload={(asset) => {
          saveBrand({ ...brand, assets: [...brand.assets, asset] });
          toast({ tone: 'success', title: 'Asset uploaded', text: `${asset.name} was added to ${brand.name}.` });
        }}
      />

      <AssetPreviewModal
        asset={preview}
        onClose={() => setPreview(null)}
        onRemove={(a) => {
          setPreview(null);
          setRemoving(a);
        }}
        onShare={(a) => {
          // Prototype: the share link points at this brand's Visual Assets tab
          const link = `${window.location.origin}/brands/${brand.id}?tab=assets#${a.id}`;
          void navigator.clipboard?.writeText(link).catch(() => undefined);
          toast({ tone: 'success', title: 'Link copied', text: 'Anyone in your workspace can open this asset with the link.' });
        }}
      />

      <ConfirmModal
        open={!!removing}
        title="Remove this asset?"
        text="This image will be removed from this brand’s visual assets."
        confirmLabel="Remove Asset"
        onClose={() => setRemoving(null)}
        onConfirm={() => removing && remove(removing)}
      />
    </section>
  );
}

function AssetPreviewModal({
  asset,
  onClose,
  onRemove,
  onShare,
}: {
  asset: BrandAsset | null;
  onClose: () => void;
  onRemove: (a: BrandAsset) => void;
  onShare: (a: BrandAsset) => void;
}) {
  const info = useImageInfo(asset?.src);
  return (
    <Modal
      open={!!asset}
      onClose={onClose}
      size="lg"
      title={asset?.name ?? ''}
      footer={
        asset && (
          <>
            <button type="button" className="btn btn--cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="button" className="btn btn--outline btn--outline-danger" onClick={() => onRemove(asset)}>
              <Trash2 aria-hidden="true" /> Remove
            </button>
            <button type="button" className="btn btn--outline" onClick={() => onShare(asset)}>
              <Share aria-hidden="true" /> Share Link
            </button>
            <button type="button" className="btn btn--primary" onClick={() => downloadUrl(asset.src, asset.fileName)}>
              <Download aria-hidden="true" /> Download
            </button>
          </>
        )
      }
    >
      {asset && (
        <>
          <div className="bm-viewer">
            <img src={asset.src} alt={asset.name} />
          </div>
          <ul className="bm-chips bm-chips--info">
            <li>
              File Type: <b className="is-products">{imageType(asset.src, asset.fileName)} (Image)</b>
            </li>
            <li>
              File Size: <b className="is-markets">{formatBytes(asset.size || info?.bytes || 0)}</b>
            </li>
            <li>
              Dimensions: <b className="is-markets">{info ? `${info.width} × ${info.height} px` : '—'}</b>
            </li>
            <li>
              Date Added <b className="is-markets">{formatDayMonth(asset.added)}</b>
            </li>
          </ul>
        </>
      )}
    </Modal>
  );
}

function UploadAssetModal({ open, onClose, onUpload }: { open: boolean; onClose: () => void; onUpload: (a: BrandAsset) => void }) {
  const [src, setSrc] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [kind, setKind] = useState<AssetKind>('Logo & Brand Assets');
  const [errors, setErrors] = useState<{ src?: string; name?: string }>({});

  const close = () => {
    setSrc(null);
    setName('');
    setKind('Logo & Brand Assets');
    setErrors({});
    onClose();
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!src) next.src = 'Choose an image to upload.';
    if (!name.trim()) next.name = 'Enter an asset name.';
    setErrors(next);
    if (!src || Object.keys(next).length) return;
    const ext = imageType(src).toLowerCase();
    onUpload({
      id: `asset-${Date.now().toString(36)}`,
      name: name.trim(),
      kind,
      src,
      fileName: `${name.trim().replace(/[^\w-]+/g, '-').toLowerCase()}.${ext}`,
      size: dataUrlBytes(src),
      added: new Date().toISOString(),
    });
    close();
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title="Upload New Asset"
      subtitle="Add a new image, or design file to your library."
      footer={
        <>
          <button type="button" className="btn btn--cancel" onClick={close}>
            Cancel
          </button>
          <button type="submit" form="upload-asset" className="btn btn--primary">
            Upload Asset
          </button>
        </>
      }
    >
      <form id="upload-asset" className="form-grid" onSubmit={submit} noValidate>
        <TextField label="Asset Name" placeholder="e.g. Summer campaign banner" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
        <SelectField label="Asset Type" value={kind} onChange={(e) => setKind(e.target.value as AssetKind)} options={KINDS.map((k) => ({ value: k, label: k }))} />
        <div className="span-2">
          <ImageUpload label="Visual Assets" title="Add Images" note="Ready to add to this brand’s library." value={src} onChange={setSrc} round />
          {errors.src && (
            <p className="field__error" role="alert">
              {errors.src}
            </p>
          )}
        </div>
      </form>
    </Modal>
  );
}
