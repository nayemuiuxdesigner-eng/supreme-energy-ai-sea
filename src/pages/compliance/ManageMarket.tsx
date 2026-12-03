import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, History, Pencil, RefreshCw } from '../../components/icons';
import { Modal } from '../../components/ui/Modal';
import { TextArea, TextField } from '../../components/ui/Field';
import { RichSelect } from '../../components/ui/RichSelect';
import { EmptyState } from '../../components/ui/Misc';
import { useToast } from '../../components/ui/toastContext';
import { CountryFlag, Flag } from '../../components/language/Flag';
import { useStore, type Market } from '../../app/store';
import { langInfo, type ComplianceState, type InfoState, type LangCode } from '../../data/demo';
import { formatDay, canBeReady, COMPLIANCE_NOTE, COMPLIANCE_STATES, COMPLIANCE_VIEW, INFO_STATES, INFO_VIEW } from '../../lib/compliance';
import { ComplianceBadge, InfoBadge } from './badges';
import { NoMarket, useMarket } from './marketShared';
import { RegulatoryTab } from './RegulatoryInfo';
import { DocumentsTab } from './MarketDocuments';
import './compliance.css';

export type MarketTab = 'overview' | 'regulatory' | 'documents' | 'history';
const TABS: { id: MarketTab; label: string; path: string }[] = [
  { id: 'overview', label: 'Overview', path: '' },
  { id: 'regulatory', label: 'Regulatory Information', path: '/regulatory' },
  { id: 'documents', label: 'Documents', path: '/files' },
  { id: 'history', label: 'History', path: '/history' },
];

/** Manage Market — one market, with Overview / Regulatory Information / Documents / History tabs */
export function ManageMarket({ tab }: { tab: MarketTab }) {
  const m = useMarket();
  const [updating, setUpdating] = useState(false);
  if (!m) return <NoMarket />;

  return (
    <div className="stack">
      <div className="cmp-head">
        <Link to="/compliance" className="link cmp-back">
          <ArrowLeft aria-hidden="true" /> Back to Markets
        </Link>
        <div className="cmp-head__row">
          <div className="cmp-head__text">
            <h1 className="page-title">{m.country}</h1>
            <p className="cmp-head__sub">Manage regulatory information, documents and status for this market.</p>
          </div>
          <button type="button" className="btn btn--outline" onClick={() => setUpdating(true)}>
            <RefreshCw aria-hidden="true" /> Edit Status
          </button>
        </div>
      </div>

      <nav className="tabs cmp-tabs" aria-label="Market sections">
        {TABS.map((t) => (
          <Link key={t.id} to={`/compliance/${m.code}${t.path}`} className={`tab${t.id === tab ? ' is-active' : ''}`} aria-current={t.id === tab ? 'page' : undefined}>
            {t.label}
          </Link>
        ))}
      </nav>

      {tab === 'overview' && <OverviewTab m={m} />}
      {tab === 'regulatory' && <RegulatoryTab m={m} />}
      {tab === 'documents' && <DocumentsTab m={m} />}
      {tab === 'history' && <HistoryTab m={m} />}

      {updating && <UpdateStatusModal m={m} onClose={() => setUpdating(false)} />}
    </div>
  );
}

/* ---------------- Overview ---------------- */

function OverviewTab({ m }: { m: Market }) {
  const [editing, setEditing] = useState(false);
  const [editingInfo, setEditingInfo] = useState(false);
  const rows: [string, React.ReactNode][] = [
    ['Country:', m.country],
    ['Region:', m.region || '—'],
    [
      'Information:',
      <span className="cmp-kv__inline">
        <InfoBadge value={m.infoStatus} />
        <button type="button" className="link cmp-kv__edit" onClick={() => setEditingInfo(true)}>
          Edit Information
        </button>
      </span>,
    ],
    ['Compliance Status:', <ComplianceBadge value={m.compliance} />],
    ['Regulatory Authority:', m.authority.name || '—'],
    [
      'Supported Languages:',
      <span className="cmp-langlist">
        {m.languages.map((c) => (
          <span key={c}>
            <Flag code={c} /> {langInfo(c).name}
          </span>
        ))}
      </span>,
    ],
    ['Last Updated:', `${formatDay(m.updated)} by ${m.updatedBy}`],
  ];

  return (
    <>
      <section className="bm-panel" aria-labelledby="details-title">
        <div className="bm-panel__head">
          <h2 id="details-title" className="bm-panel__title">
            Market Details
          </h2>
          <button type="button" className="btn btn--outline btn--sm" onClick={() => setEditing(true)}>
            <Pencil aria-hidden="true" /> Edit Market
          </button>
        </div>
        <hr className="bm-rule" />
        <div className="cmp-details">
          <span className="cmp-details__flag" aria-hidden="true">
            <CountryFlag code={m.code} size="lg" />
          </span>
          <dl className="cmp-kv">
            {rows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {editing && <EditDetailsModal m={m} onClose={() => setEditing(false)} />}
      {editingInfo && <EditInfoModal m={m} onClose={() => setEditingInfo(false)} />}
    </>
  );
}

function EditDetailsModal({ m, onClose }: { m: Market; onClose: () => void }) {
  const { recordMarket, workspaceLanguages } = useStore();
  const toast = useToast();
  const [region, setRegion] = useState(m.region);
  const [authority, setAuthority] = useState(m.authority.name);
  const [url, setUrl] = useState(m.authority.url);
  const [languages, setLanguages] = useState<LangCode[]>(m.languages);
  const options = [...new Set([...m.languages, ...workspaceLanguages])];
  const toggle = (c: LangCode) => setLanguages((l) => (l.includes(c) ? l.filter((x) => x !== c) : [...l, c]));

  return (
    <Modal
      open
      onClose={onClose}
      title="Edit Market Details"
      subtitle={`Region, regulatory authority and languages for ${m.country}`}
      footer={
        <>
          <button type="button" className="btn btn--cancel" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn--primary"
            disabled={!languages.length}
            onClick={() => {
              recordMarket(m.code, { region: region.trim(), authority: { name: authority.trim(), url: url.trim() }, languages }, 'Market details updated');
              toast({ tone: 'success', title: 'Market details saved', text: m.country });
              onClose();
            }}
          >
            Save Changes
          </button>
        </>
      }
    >
      <div className="form-grid">
        <TextField label="Region" value={region} onChange={(e) => setRegion(e.target.value)} placeholder="e.g. North America" />
        <TextField label="Regulatory Authority" value={authority} onChange={(e) => setAuthority(e.target.value)} placeholder="e.g. FDA" />
        <TextField className="span-2" label="Authority Website" type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" />
        <fieldset className="span-2 plain-fieldset cmp-lang-pick">
          <legend className="field__label">Supported Languages</legend>
          <div>
            {options.map((c) => (
              <label key={c} className={`cmp-lang-chip${languages.includes(c) ? ' is-checked' : ''}`}>
                <input type="checkbox" checked={languages.includes(c)} onChange={() => toggle(c)} />
                <Flag code={c} /> {langInfo(c).name}
              </label>
            ))}
          </div>
          {!languages.length && <p className="field__error">Choose at least one language.</p>}
        </fieldset>
      </div>
    </Modal>
  );
}

/** Edit Compliance Status — Ready / Pending, chosen by the team; nothing is verified automatically. Never changes Information. */
function UpdateStatusModal({ m, onClose }: { m: Market; onClose: () => void }) {
  const { recordMarket } = useStore();
  const toast = useToast();
  const [value, setValue] = useState<ComplianceState>(m.compliance);
  const [note, setNote] = useState('');
  const readyAllowed = canBeReady(m.infoStatus);

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title="Edit Compliance Status"
      subtitle={m.country}
      footer={
        <>
          <button type="button" className="btn btn--cancel" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn--primary"
            disabled={value === m.compliance || (value === 'Ready' && !readyAllowed)}
            onClick={() => {
              const text = `Compliance status changed from ${m.compliance} to ${value}`;
              recordMarket(m.code, { compliance: value }, note.trim() ? `${text} — ${note.trim()}` : text);
              toast({ tone: 'success', title: 'Compliance status updated', text: `${m.country}: ${value}` });
              onClose();
            }}
          >
            Save Status
          </button>
        </>
      }
    >
      <div className="cmp-form-box">
        <div className="cmp-current">
          <span className="field__label">Current status</span>
          <ComplianceBadge value={m.compliance} />
        </div>
        <RichSelect<ComplianceState>
          label="New status"
          required
          value={value}
          onChange={setValue}
          options={COMPLIANCE_STATES.map((st) => ({
            value: st,
            label: st,
            disabled: st === 'Ready' && !readyAllowed,
            icon: <i className="cmp-dot" style={{ background: COMPLIANCE_VIEW[st].color }} aria-hidden="true" />,
          }))}
          hint={readyAllowed ? COMPLIANCE_VIEW[value].hint : 'Ready is not available while Information is Missing. Update the information first.'}
        />
        <TextArea label="Note" optional rows={4} placeholder="e.g. Documents reviewed by the team" value={note} onChange={(e) => setNote(e.target.value)} />
      </div>
      <p className="cmp-disclaimer">{COMPLIANCE_NOTE}</p>
    </Modal>
  );
}

/** Edit Information — Available / Missing. Separate from Compliance Status and never changes it. */
function EditInfoModal({ m, onClose }: { m: Market; onClose: () => void }) {
  const { recordMarket } = useStore();
  const toast = useToast();
  const [value, setValue] = useState<InfoState>(m.infoStatus);
  const [note, setNote] = useState('');
  // A Ready country must be set back to Pending first — it is never changed automatically
  const missingAllowed = m.compliance !== 'Ready';

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title="Edit Information"
      subtitle={m.country}
      footer={
        <>
          <button type="button" className="btn btn--cancel" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn--primary"
            disabled={value === m.infoStatus || (value === 'Missing' && !missingAllowed)}
            onClick={() => {
              const text = `Information changed from ${m.infoStatus} to ${value}`;
              recordMarket(m.code, { infoStatus: value }, note.trim() ? `${text} — ${note.trim()}` : text);
              toast({ tone: 'success', title: 'Information updated', text: `${m.country}: ${value}` });
              onClose();
            }}
          >
            Save Information
          </button>
        </>
      }
    >
      <div className="cmp-form-box">
        <div className="cmp-current">
          <span className="field__label">Current information</span>
          <InfoBadge value={m.infoStatus} />
        </div>
        <RichSelect<InfoState>
          label="Information"
          required
          value={value}
          onChange={setValue}
          options={INFO_STATES.map((st) => ({
            value: st,
            label: st,
            disabled: st === 'Missing' && !missingAllowed,
            icon: <i className="cmp-dot" style={{ background: INFO_VIEW[st].color }} aria-hidden="true" />,
          }))}
          hint={missingAllowed ? INFO_VIEW[value].hint : 'Set the Compliance Status to Pending before marking the information as Missing.'}
        />
        <TextArea label="Note" optional rows={4} placeholder="e.g. Labeling guide received from the distributor" value={note} onChange={(e) => setNote(e.target.value)} />
      </div>
    </Modal>
  );
}

/* ---------------- History ---------------- */

function HistoryTab({ m }: { m: Market }) {
  return (
    <section className="bm-panel" aria-labelledby="history-title">
      <div>
        <h2 id="history-title" className="bm-panel__title">
          History
        </h2>
        <p className="bm-panel__sub">Changes your team made to {m.country}</p>
      </div>
      <hr className="bm-rule" />
      {m.history.length ? (
        <ol className="cmp-history">
          {m.history.map((h) => (
            <li key={h.id}>
              <span className="cmp-history__dot" aria-hidden="true" />
              <div>
                <p className="cmp-history__text">{h.text}</p>
                <p className="cmp-history__meta">
                  {formatDay(h.at)} · {h.by}
                </p>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <EmptyState icon={<History />} title="No changes yet" text="Status updates, edits and uploads appear here." />
      )}
    </section>
  );
}
