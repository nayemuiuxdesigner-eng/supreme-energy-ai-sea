import { useId, useRef, useState } from 'react';
import { Download, Eye, FileText, FileUp, MoreVertical, Plus, RefreshCw, Share, Trash2, UploadArrow } from '../icons';
import { FILE_TYPE_ICON, FileGeneric } from '../icons/filetypes';
import { Modal } from '../ui/Modal';
import { TextField } from '../ui/Field';
import { EmptyState } from '../ui/Misc';
import { MoreMenu } from '../ui/MoreMenu';
import { ConfirmModal } from '../ui/ConfirmModal';
import { useToast } from '../ui/toastContext';
import type { BrandDocument } from '../../app/store';
import {
  DOC_ACCEPT,
  DOC_MAX_MB,
  DOC_TYPES_LABEL,
  canPreview,
  docTypeLabel,
  documentUrl,
  downloadUrl,
  formatBytes,
  formatDateTime,
  formatDay,
  formatDayMonth,
  isAcceptedDoc,
  isImageDoc,
} from '../../lib/brands';
import '../upload/upload.css';
import './documents.css';

export const checkFile = (file: File) =>
  !isAcceptedDoc(file) ? `Use a ${DOC_TYPES_LABEL} file.` : file.size > DOC_MAX_MB * 1024 * 1024 ? `Choose a file smaller than ${DOC_MAX_MB} MB.` : '';

export const fromFile = (file: File) => ({
  fileName: file.name,
  mime: file.type || 'application/octet-stream',
  size: file.size,
  updated: new Date().toISOString(),
  url: URL.createObjectURL(file),
});

/** Type badge colours from the client Brand Documents table */
export const BADGE: Record<string, string> = { PDF: 'red', ZIP: 'red', PPT: 'gold', PPTX: 'gold', AI: 'gold', DOC: 'green', DOCX: 'green', XLS: 'green', XLSX: 'green' };

export function DocIcon({ fileName }: { fileName: string }) {
  const Icon = FILE_TYPE_ICON[docTypeLabel(fileName)] ?? FileGeneric;
  return <Icon className="doc-icon" />;
}

export type DocumentManagerProps = {
  /** Owner shown on sample placeholder PDFs, e.g. the brand or market name */
  owner: string;
  docs: BrandDocument[];
  onChange: (docs: BrandDocument[]) => void;
  title: string;
  sub: string;
  emptyTitle: string;
  emptyText: string;
  /** "brand" / "market" — used in the remove confirmation */
  ownerNoun: string;
  /** Render without the panel wrapper (e.g. inside a modal) */
  bare?: boolean;
  /** Product files layout: no Type column, dates without time, outline Upload button */
  compact?: boolean;
};

/** Documents for one record: upload, view, download, replace, remove (with confirmation). */
export function DocumentManager({ owner, docs, onChange, title, sub, emptyTitle, emptyText, ownerNoun, bare, compact }: DocumentManagerProps) {
  const toast = useToast();
  const [uploading, setUploading] = useState(false);
  const [viewing, setViewing] = useState<{ doc: BrandDocument; url: string | null } | null>(null);
  const [deleting, setDeleting] = useState<BrandDocument | null>(null);
  const replaceInput = useRef<HTMLInputElement>(null);
  const replacing = useRef<string | null>(null);

  const setDocs = onChange;

  // Uploaded files open as themselves; sample records show the placeholder sheet
  const view = (d: BrandDocument) => setViewing({ doc: d, url: d.url && canPreview(d) ? d.url : null });
  const download = async (d: BrandDocument) => downloadUrl(await documentUrl(d, owner), d.fileName);

  const onReplace = (file?: File) => {
    const id = replacing.current;
    if (!file || !id) return;
    const err = checkFile(file);
    if (err) return toast({ tone: 'warning', title: 'File not replaced', text: err });
    setDocs(docs.map((d) => (d.id === id ? { ...d, ...fromFile(file) } : d)));
    toast({ tone: 'success', title: 'Document replaced', text: file.name });
  };

  const uploadButton = (
    <button type="button" className={compact ? 'btn btn--outline' : 'btn btn--primary'} onClick={() => setUploading(true)}>
      {compact ? <UploadArrow aria-hidden="true" /> : <Plus aria-hidden="true" />} Upload Document
    </button>
  );

  return (
    <section className={bare ? undefined : 'bm-panel'} aria-labelledby="docs-title">
      <div className="bm-panel__head">
        <div>
          <h2 id="docs-title" className="bm-panel__title">
            {title}
          </h2>
          <p className="bm-panel__sub">{sub}</p>
        </div>
        {docs.length > 0 && uploadButton}
      </div>
      <hr className="bm-rule" />

      {docs.length ? (
        <div className="bm-table-wrap">
          <table className="bm-table docs-table m-cards">
            <thead>
              <tr>
                <th scope="col">Name</th>
                {!compact && <th scope="col">Type</th>}
                <th scope="col">Size</th>
                <th scope="col" className="bm-table__right">
                  Added Date
                </th>
                <th scope="col" className="bm-table__right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {docs.map((d) => {
                const type = docTypeLabel(d.fileName);
                return (
                  <tr key={d.id}>
                    <td>
                      <span className="docs-table__name">
                        <DocIcon fileName={d.fileName} />
                        {d.fileName}
                      </span>
                    </td>
                    {!compact && (
                      <td data-label="Type">
                        <span className={`type-badge type-badge--${BADGE[type] ?? 'blue'}`}>{type}</span>
                      </td>
                    )}
                    <td data-label="Size" className="docs-table__size">{formatBytes(d.size)}</td>
                    <td data-label="Added Date" className="bm-table__right docs-table__date">{compact ? formatDay(d.updated) : formatDateTime(d.updated)}</td>
                    <td className="bm-table__right">
                      <span className="bm-icon-actions">
                        <button type="button" className="bm-icon-btn" onClick={() => view(d)} aria-label={`View ${d.fileName}`}>
                          <Eye aria-hidden="true" />
                        </button>
                        <button type="button" className="bm-icon-btn" onClick={() => void download(d)} aria-label={`Download ${d.fileName}`}>
                          <Download aria-hidden="true" />
                        </button>
                        <MoreMenu
                          label={`More actions for ${d.fileName}`}
                          triggerClassName="bm-icon-btn"
                          icon={<MoreVertical aria-hidden="true" />}
                          items={[
                            {
                              label: 'Replace',
                              icon: <RefreshCw aria-hidden="true" />,
                              onSelect: () => {
                                replacing.current = d.id;
                                replaceInput.current?.click();
                              },
                            },
                            { label: 'Remove', icon: <Trash2 aria-hidden="true" />, danger: true, onSelect: () => setDeleting(d) },
                          ]}
                        />
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState icon={<FileText />} title={emptyTitle} text={emptyText} action={uploadButton} />
      )}

      <input
        ref={replaceInput}
        type="file"
        accept={DOC_ACCEPT}
        className="sr-only"
        tabIndex={-1}
        aria-label="Replace document"
        onChange={(e) => {
          onReplace(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      <UploadDocumentModal
        open={uploading}
        onClose={() => setUploading(false)}
        onUpload={(doc) => {
          setDocs([doc, ...docs]);
          toast({ tone: 'success', title: 'Document uploaded successfully.', text: doc.fileName });
        }}
      />

      <Modal
        open={!!viewing}
        onClose={() => setViewing(null)}
        size="lg"
        title={viewing?.doc.fileName ?? ''}
        footer={
          viewing && (
            <>
              <button type="button" className="btn btn--cancel" onClick={() => setViewing(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn--outline btn--outline-danger"
                onClick={() => {
                  setDeleting(viewing.doc);
                  setViewing(null);
                }}
              >
                <Trash2 aria-hidden="true" /> Remove
              </button>
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => {
                  void navigator.clipboard?.writeText(`${window.location.href.split('#')[0]}#${viewing.doc.id}`).catch(() => undefined);
                  toast({ tone: 'success', title: 'Link copied', text: 'Anyone in your workspace can open this document with the link.' });
                }}
              >
                <Share aria-hidden="true" /> Share Link
              </button>
              <button type="button" className="btn btn--primary" onClick={() => void download(viewing.doc)}>
                <Download aria-hidden="true" /> Download
              </button>
            </>
          )
        }
      >
        {viewing && (
          <>
            <DocViewer doc={viewing.doc} url={viewing.url} owner={owner} ownerNoun={ownerNoun} />
            <ul className="bm-chips bm-chips--info">
              <li>
                File Type: <b className="is-products">{docTypeLabel(viewing.doc.fileName)}</b>
              </li>
              <li>
                File Size: <b className="is-markets">{formatBytes(viewing.doc.size)}</b>
              </li>
              <li>
                Date Added <b className="is-markets">{formatDayMonth(viewing.doc.updated)}</b>
              </li>
            </ul>
          </>
        )}
      </Modal>

      <ConfirmModal
        open={!!deleting}
        title="Remove this document?"
        text={`This document will be removed from this ${ownerNoun}.`}
        confirmLabel="Remove Document"
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return;
          setDocs(docs.filter((d) => d.id !== deleting.id));
          toast({ tone: 'success', title: 'Document removed', text: deleting.fileName });
        }}
      />
    </section>
  );
}

/** Document viewer: the uploaded file itself, or a page preview of a sample record (client design) */
export function DocViewer({ doc, url, owner, ownerNoun }: { doc: BrandDocument; url: string | null; owner: string; ownerNoun: string }) {
  if (url && isImageDoc(doc)) {
    return (
      <div className="bm-viewer">
        <img src={url} alt={doc.name} />
      </div>
    );
  }
  if (url) return <iframe className="doc-viewer doc-viewer--frame" src={url} title={doc.fileName} />;
  return (
    <div className="doc-viewer" role="img" aria-label={`Preview of ${doc.fileName}`}>
      <div className="doc-viewer__bar">
        <span aria-hidden="true">☰</span>
        <b>{doc.fileName}</b>
        <span className="doc-viewer__pages">1 / 1</span>
        <span>100%</span>
      </div>
      <div className="doc-viewer__stage">
        <div className="doc-page">
          <div className="doc-page__head">
            <p className="doc-page__brand">SUPREME ENERGY Ai-SEA</p>
            <p className="doc-page__owner">
              {owner} · {ownerNoun === 'brand' ? 'Brand' : ownerNoun === 'market' ? 'Market' : 'Product'} document
            </p>
          </div>
          <div className="doc-page__body">
            <p className="doc-page__title">{doc.name}</p>
            {[96, 90, 94, 72, 88, 60].map((w, i) => (
              <span key={i} className="doc-page__line" style={{ width: `${w}%` }} />
            ))}
            <p className="doc-page__note">Sample document. The live platform opens the original file your company uploaded.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function UploadDocumentModal({ open, onClose, onUpload }: { open: boolean; onClose: () => void; onUpload: (d: BrandDocument) => void }) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState('');
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState('');

  const close = () => {
    setFile(null);
    setName('');
    setError('');
    onClose();
  };

  const pick = (f?: File) => {
    if (!f) return;
    const err = checkFile(f);
    setError(err);
    if (!err) setFile(f);
  };

  const submit = () => {
    if (!file) return setError('Choose a document to upload.');
    const base = file.name.replace(/\.[^.]+$/, '');
    const docName = name.trim() || base;
    const ext = file.name.slice(file.name.lastIndexOf('.'));
    onUpload({
      id: `doc-${Date.now().toString(36)}`,
      name: docName,
      ...fromFile(file),
      // A custom name becomes the file name the document is listed and downloaded as
      fileName: name.trim() ? `${docName}${ext}` : file.name,
    });
    close();
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title="Upload New Document"
      subtitle="Add a new brand document, image, or design file to your library"
      footer={
        <>
          <button type="button" className="btn btn--cancel" onClick={close}>
            Cancel
          </button>
          <button type="button" className="btn btn--primary" onClick={submit} disabled={!file}>
            Upload Document
          </button>
        </>
      }
    >
      <div className="form-grid">
        <TextField
          className="span-2"
          label="Document Name"
          optional
          placeholder={file ? file.name.replace(/\.[^.]+$/, '') : 'e.g. Brand Guidelines'}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <div className="span-2 field">
          <span className="field__label" id={`${id}-label`}>
            Upload File
          </span>
          <input
            ref={input}
            type="file"
            accept={DOC_ACCEPT}
            className="sr-only"
            tabIndex={-1}
            aria-labelledby={`${id}-label`}
            onChange={(e) => {
              pick(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          {file ? (
            <div className="upload upload--file">
              <DocIcon fileName={file.name} />
              <div className="upload__meta">
                <p className="upload__name">{file.name}</p>
                <p className="upload__hint">
                  {docTypeLabel(file.name)} · {formatBytes(file.size)}
                </p>
                <div className="upload__actions">
                  <button type="button" className="btn btn--sm" onClick={() => input.current?.click()}>
                    <RefreshCw aria-hidden="true" /> Replace
                  </button>
                  <button type="button" className="btn btn--sm upload__remove" onClick={() => setFile(null)}>
                    <Trash2 aria-hidden="true" /> Remove
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <button
              type="button"
              className={`upload upload--empty upload--tall${drag ? ' is-drag' : ''}${error ? ' has-error' : ''}`}
              onClick={() => input.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDrag(true);
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDrag(false);
                pick(e.dataTransfer.files?.[0]);
              }}
            >
              <span className="upload__icon" aria-hidden="true">
                {drag ? <FileUp /> : <UploadArrow />}
              </span>
              <span className="upload__title">{drag ? 'Drop to add the document' : 'Add Document'}</span>
              <span className="upload__hint">
                Drag &amp; drop or <span className="upload__browse">Browse files</span>
              </span>
              <span className="upload__hint upload__hint--xs">
                {DOC_TYPES_LABEL} · up to {DOC_MAX_MB} MB
              </span>
            </button>
          )}
          {error && (
            <p className="field__error" role="alert">
              {error}
            </p>
          )}
        </div>
      </div>
    </Modal>
  );
}
