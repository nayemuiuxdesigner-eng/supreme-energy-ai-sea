import { useRef, useState } from 'react';
import { ChevronDown, Download, FileText, FileUp, RefreshCw, Trash2, UploadArrow } from '../../components/icons';
import { Modal } from '../../components/ui/Modal';
import { SelectField, TextArea, TextField } from '../../components/ui/Field';
import { EmptyState } from '../../components/ui/Misc';
import { TblDownload, TblEye, TblTrash, TblUpload } from '../../components/icons/tableIcons';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { useToast } from '../../components/ui/toastContext';
import { DocIcon, DocViewer, checkFile, fromFile } from '../../components/documents/DocumentManager';
import { useStore, type BrandDocument, type DocumentStatus, type Market } from '../../app/store';
import { DOC_ACCEPT, DOC_MAX_MB, DOC_TYPES_LABEL, canPreview, docTypeLabel, documentUrl, downloadUrl, formatBytes } from '../../lib/brands';
import { MARKET_DOC_TYPES, formatDay } from '../../lib/compliance';

const STATUS_COLOR: Record<DocumentStatus, string> = { Active: '#3ddc6f', 'Needs Review': '#e0b51a', Outdated: '#8796bd' };

/** Documents tab — the documents stored for one market */
export function DocumentsTab({ m }: { m: Market }) {
  const { recordMarket } = useStore();
  const toast = useToast();
  const [uploading, setUploading] = useState(false);
  const [viewing, setViewing] = useState<BrandDocument | null>(null);
  const [removing, setRemoving] = useState<BrandDocument | null>(null);
  const [asc, setAsc] = useState(true);
  const docs = [...m.documents].sort((a, b) => (asc ? 1 : -1) * a.name.localeCompare(b.name));
  const download = async (d: BrandDocument) => downloadUrl(await documentUrl(d, m.country), d.fileName);

  const uploadButton = (
    <button type="button" className="btn btn--primary" onClick={() => setUploading(true)}>
      <TblUpload aria-hidden="true" /> Upload Document
    </button>
  );

  return (
    <section className="bm-panel" aria-labelledby="docs-title">
      <div className="bm-panel__head">
        <div>
          <h2 id="docs-title" className="bm-panel__title">
            Documents
          </h2>
          <p className="bm-panel__sub">
            Manage documents and files for {m.country} · {m.documents.length} {m.documents.length === 1 ? 'document' : 'documents'}
          </p>
        </div>
        {uploadButton}
      </div>
      <hr className="bm-rule" />

      {docs.length ? (
        <div className="bm-table-wrap">
          <table className="bm-table docs-table cmp-docs m-cards">
            <thead>
              <tr>
                <th scope="col" aria-sort={asc ? 'ascending' : 'descending'}>
                  <button type="button" className="cmp-sort" onClick={() => setAsc(!asc)}>
                    Name <ChevronDown aria-hidden="true" className={asc ? undefined : 'is-desc'} />
                  </button>
                </th>
                <th scope="col">Type</th>
                <th scope="col">Format</th>
                <th scope="col">Uploaded</th>
                <th scope="col">Status</th>
                <th scope="col" className="bm-table__right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {docs.map((d) => {
                const status = d.status ?? 'Active';
                return (
                  <tr key={d.id}>
                    <td>
                      <span className="docs-table__name">
                        <DocIcon fileName={d.fileName} />
                        {d.name}
                      </span>
                    </td>
                    <td data-label="Type">{d.category ?? 'Other'}</td>
                    <td data-label="Format">{docTypeLabel(d.fileName)}</td>
                    <td data-label="Uploaded">
                      <span className="cmp-uploaded">
                        {formatDay(d.added ?? d.updated)}
                        <small>{d.uploadedBy ?? 'Your team'}</small>
                      </span>
                    </td>
                    <td data-label="Status">
                      <span className="bm-status" style={{ '--c': STATUS_COLOR[status] } as React.CSSProperties}>
                        <i aria-hidden="true" /> {status}
                      </span>
                    </td>
                    <td className="bm-table__right">
                      <span className="bm-icon-actions">
                        <button type="button" className="bm-icon-btn" onClick={() => setRemoving(d)} aria-label={`Remove ${d.name}`}>
                          <TblTrash aria-hidden="true" />
                        </button>
                        <button type="button" className="bm-icon-btn" onClick={() => void download(d)} aria-label={`Download ${d.name}`}>
                          <TblDownload aria-hidden="true" />
                        </button>
                        <button type="button" className="bm-icon-btn" onClick={() => setViewing(d)} aria-label={`Preview ${d.name}`}>
                          <TblEye aria-hidden="true" />
                        </button>
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          icon={<FileText />}
          title="No documents available"
          text={`Upload requirement summaries, guides or correspondence to keep ${m.country}'s information in one place.`}
          action={uploadButton}
        />
      )}

      {uploading && <UploadDocumentModal m={m} onClose={() => setUploading(false)} />}

      {viewing && (
        <Modal
          open
          onClose={() => setViewing(null)}
          size="lg"
          title={viewing.name}
          subtitle={[viewing.category ?? 'Document', docTypeLabel(viewing.fileName), formatBytes(viewing.size), `Uploaded ${formatDay(viewing.added ?? viewing.updated)}`].join(' · ')}
          footer={
            <>
              <button type="button" className="btn btn--outline cmp-foot-right" onClick={() => void download(viewing)}>
                <Download aria-hidden="true" /> Download
              </button>
              <button type="button" className="btn btn--primary" onClick={() => setViewing(null)}>
                Close
              </button>
            </>
          }
        >
          <DocViewer doc={viewing} url={viewing.url && canPreview(viewing) ? viewing.url : null} owner={m.country} ownerNoun="market" />
        </Modal>
      )}

      <ConfirmModal
        open={!!removing}
        title="Remove this document?"
        text={`${removing?.name ?? 'This document'} will be removed from ${m.country}.`}
        confirmLabel="Remove Document"
        onClose={() => setRemoving(null)}
        onConfirm={() => {
          if (!removing) return;
          recordMarket(m.code, { documents: m.documents.filter((d) => d.id !== removing.id) }, `Removed ${removing.fileName}`);
          toast({ tone: 'success', title: 'Document removed', text: removing.name });
        }}
      />
    </section>
  );
}

/** Upload Document */
function UploadDocumentModal({ m, onClose }: { m: Market; onClose: () => void }) {
  const { recordMarket, userName } = useStore();
  const toast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState('');
  const [type, setType] = useState('');
  const [description, setDescription] = useState('');
  const [drag, setDrag] = useState(false);
  const [errors, setErrors] = useState<{ file?: string; name?: string; type?: string }>({});

  const pick = (f?: File) => {
    if (!f) return;
    const err = checkFile(f);
    setErrors({ ...errors, file: err });
    if (err) return;
    setFile(f);
    if (!name.trim()) setName(f.name.replace(/\.[^.]+$/, ''));
  };

  const submit = () => {
    const next = { file: file ? '' : 'Choose a file to upload.', name: name.trim() ? '' : 'Enter a document name.', type: type ? '' : 'Select a document type.' };
    setErrors(next);
    if (!file || next.name || next.type) return;
    const ext = file.name.slice(file.name.lastIndexOf('.'));
    const doc: BrandDocument = {
      id: `doc-${Date.now().toString(36)}`,
      name: name.trim(),
      ...fromFile(file),
      fileName: `${name.trim()}${ext}`,
      category: type,
      status: 'Active',
      added: new Date().toISOString(),
      uploadedBy: userName || 'Your team',
      description: description.trim() || undefined,
    };
    recordMarket(m.code, { documents: [doc, ...m.documents] }, `Uploaded ${doc.fileName}`);
    toast({ tone: 'success', title: 'Document uploaded', text: `${doc.name} · ${m.country}` });
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Upload Document"
      subtitle={`Add a new document for ${m.country}`}
      footer={
        <>
          <button type="button" className="btn btn--cancel" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn btn--primary" onClick={submit}>
            Upload Document
          </button>
        </>
      }
    >
      <div className="form-grid">
        <div className="span-2 field">
          <input
            ref={input}
            type="file"
            accept={DOC_ACCEPT}
            className="sr-only"
            tabIndex={-1}
            aria-label="Choose a document"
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
              className={`upload upload--empty upload--tall${drag ? ' is-drag' : ''}${errors.file ? ' has-error' : ''}`}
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
              <span className="upload__title">{drag ? 'Drop to add the document' : 'Drag and drop your file here'}</span>
              <span className="upload__browse">or click to browse</span>
              <span className="upload__hint upload__hint--xs">
                {DOC_TYPES_LABEL} (max {DOC_MAX_MB} MB)
              </span>
            </button>
          )}
          {errors.file && (
            <p className="field__error" role="alert">
              {errors.file}
            </p>
          )}
        </div>
        <TextField label="Document Name" placeholder="Enter document name" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
        <SelectField
          label="Document Type"
          placeholder="Select document type"
          value={type}
          onChange={(e) => setType(e.target.value)}
          options={MARKET_DOC_TYPES.map((c) => ({ value: c, label: c }))}
          error={errors.type}
        />
        <TextArea className="span-2" label="Description" optional rows={3} placeholder="Add a description about this document..." value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
    </Modal>
  );
}
