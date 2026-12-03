import { useId, useRef, useState } from 'react';
import { ImagePlus, RefreshCw, Trash2, UploadArrow } from '../icons';
import './upload.css';

const TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_MB = 5;

/** Image picker: click or drag & drop, then preview, replace or remove. Kept in memory as a data URL. */
export function ImageUpload({
  value,
  onChange,
  label = 'Product image',
  title = 'Upload Product Image',
  note = 'Shown as the thumbnail in your inventory list.',
  round,
  logo,
  hideLabel,
}: {
  value: string | null;
  onChange: (dataUrl: string | null) => void;
  label?: string;
  title?: string;
  /** Shown under the file name once an image is chosen */
  note?: string;
  /** Circular preview (client popup design) */
  round?: boolean;
  /** Round preview that shows the whole image (logos) */
  logo?: boolean;
  /** Hide the field label (when the caller renders its own) */
  hideLabel?: boolean;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState('');
  const [fileName, setFileName] = useState('');

  const read = (file?: File) => {
    if (!file) return;
    if (!TYPES.includes(file.type)) return setError('Use a PNG, JPG, or WEBP image.');
    if (file.size > MAX_MB * 1024 * 1024) return setError(`Choose an image smaller than ${MAX_MB} MB.`);
    const reader = new FileReader();
    reader.onload = () => {
      setError('');
      setFileName(file.name);
      onChange(String(reader.result));
    };
    reader.onerror = () => setError('That image couldn’t be read. Try another file.');
    reader.readAsDataURL(file);
  };

  const browse = () => input.current?.click();

  return (
    <div className="field">
      <span className={hideLabel ? "sr-only" : "field__label"} id={`${id}-label`}>
        {label}
      </span>
      <input
        ref={input}
        id={id}
        type="file"
        accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
        className="sr-only"
        tabIndex={-1}
        aria-labelledby={`${id}-label`}
        onChange={(e) => {
          read(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {value ? (
        <div className={`upload upload--filled${round || logo ? ' upload--round' : ''}${logo ? ' upload--logo' : ''}`}>
          <span className="upload__preview">
            <img src={value} alt={`${label} preview`} />
          </span>
          <div className="upload__meta">
            <p className="upload__name">{fileName || label}</p>
            <p className="upload__hint">{note}</p>
            <div className="upload__actions">
              <button type="button" className="btn btn--hud btn--sm" onClick={browse}>
                <RefreshCw aria-hidden="true" /> Replace
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--sm upload__remove"
                onClick={() => {
                  onChange(null);
                  setFileName('');
                }}
              >
                <Trash2 aria-hidden="true" /> Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className={`upload upload--empty${drag ? ' is-drag' : ''}${error ? ' has-error' : ''}`}
          aria-describedby={`${id}-hint${error ? ` ${id}-err` : ''}`}
          onClick={browse}
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            read(e.dataTransfer.files?.[0]);
          }}
        >
          <span className="upload__icon" aria-hidden="true">
            {drag ? <ImagePlus /> : <UploadArrow />}
          </span>
          <span className="upload__title">{drag ? 'Drop image to upload' : title}</span>
          <span className="upload__hint" id={`${id}-hint`}>
            Drag &amp; drop or <span className="upload__browse">Browse files</span> · PNG, JPG, or WEBP
          </span>
        </button>
      )}

      {error && (
        <p className="field__error" id={`${id}-err`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
