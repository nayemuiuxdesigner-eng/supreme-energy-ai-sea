import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, FolderOpen, Globe, History, Plus, ShieldCheck } from '../../components/icons';
import { TblManage } from '../../components/icons/tableIcons';
import { PageHeader } from '../../components/ui/PageHeader';
import { Modal } from '../../components/ui/Modal';
import { SelectField, TextField } from '../../components/ui/Field';
import { MultiSelect } from '../../components/ui/MultiSelect';
import { marketProfileFor } from '../../data/marketInfo';
import { useToast } from '../../components/ui/toastContext';
import { CountryFlag, Flag } from '../../components/language/Flag';
import { useStore } from '../../app/store';
import { COUNTRY_LANGUAGES, langInfo, type LangCode } from '../../data/demo';
import { ComplianceBadge, InfoBadge } from './badges';
import { formatWhen } from '../../lib/inventory';
import { pad2 } from '../brands/Brands';
import '../brands/brands.css';
import '../products/products.css';
import './compliance.css';

/** Markets the team can add (anything not already in the workspace) */
const ADDABLE: { country: string; code: string }[] = [
  { country: 'Spain', code: 'ES' },
  { country: 'Italy', code: 'IT' },
  { country: 'Netherlands', code: 'NL' },
  { country: 'United Arab Emirates', code: 'AE' },
  { country: 'Saudi Arabia', code: 'SA' },
  { country: 'India', code: 'IN' },
  { country: 'Japan', code: 'JP' },
  { country: 'China', code: 'CN' },
  { country: 'Bangladesh', code: 'BD' },
];

export function Compliance() {
  const { markets, addMarket, workspaceLanguages } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [adding, setAdding] = useState(false);
  const [pick, setPick] = useState('');
  const [region, setRegion] = useState('');
  const [authority, setAuthority] = useState('');
  const [url, setUrl] = useState('');
  const [langs, setLangs] = useState<LangCode[]>(['EN']);
  const [urlError, setUrlError] = useState('');
  const infoAvailable = markets.filter((x) => x.infoStatus === 'Available').length;
  const readyCount = markets.filter((x) => x.compliance === 'Ready').length;
  const options = ADDABLE.filter((a) => !markets.some((m) => m.code === a.code));

  // Older links (?manage=US) open the market's Manage screen
  const manage = params.get('manage');
  if (manage && markets.some((m) => m.code === manage)) return <Navigate to={`/compliance/${manage}`} replace />;

  const tiles = [
    { label: 'Total Market', value: markets.length, icon: Globe, tone: 'green' },
    { label: 'Information Available', value: infoAvailable, icon: ShieldCheck, tone: 'teal' },
    { label: 'Status Ready', value: readyCount, icon: CheckCircle2, tone: 'green' },
    { label: 'Status Pending', value: markets.length - readyCount, icon: History, tone: 'gold' },
  ];

  const close = () => {
    setAdding(false);
    setPick('');
    setRegion('');
    setAuthority('');
    setUrl('');
    setLangs(['EN']);
    setUrlError('');
  };

  // Choosing a market fills in what is known about it; every field can still be edited
  const choose = (code: string) => {
    setPick(code);
    const p = marketProfileFor(code);
    setRegion(p.region);
    setAuthority(p.authority.name);
    setUrl(p.authority.url);
    setUrlError('');
    // Languages follow the country mapping (only those the workspace supports); the team can still change them
    const mapped = (COUNTRY_LANGUAGES[code] ?? ['EN']).filter((l) => workspaceLanguages.includes(l));
    setLangs(mapped.length ? mapped : ['EN']);
  };

  const submit = () => {
    const m = ADDABLE.find((a) => a.code === pick);
    if (!m) return;
    const site = url.trim();
    if (site && !/^https?:\/\/[^\s.]+\.[^\s]{2,}$/i.test(site)) return setUrlError('Enter a full web address, e.g. https://www.fda.gov');
    addMarket(m.country, m.code, { region: region.trim(), authority: { name: authority.trim(), url: site }, languages: langs });
    toast({ tone: 'success', title: 'Market added', text: `${m.country} starts as Information Missing, Status Pending.` });
    close();
    navigate(`/compliance/${m.code}`);
  };

  return (
    <div className="stack">
      <PageHeader
        title="Market Compliance"
        description="Track the regulatory information and documents your team holds for each market."
        actions={
          <button type="button" className="btn btn--primary" onClick={() => setAdding(true)} disabled={!options.length}>
            <Plus aria-hidden="true" /> Add Market
          </button>
        }
      />

      <ul className="bm-tiles" aria-label="Markets by status">
        {tiles.map(({ label, value, icon: Icon, tone }) => (
          <li key={label} className={`bm-tile bm-tile--${tone}`}>
            <span className="bm-tile__icon" aria-hidden="true">
              <Icon />
            </span>
            <span className="bm-tile__text">
              <span className="bm-tile__value">{pad2(value)}</span>
              <span className="bm-tile__label">{label}</span>
            </span>
          </li>
        ))}
      </ul>

      <section className="prd-panel" aria-labelledby="mk-title">
        <div className="prd-panel__head">
          <div>
            <h2 id="mk-title" className="bm-panel__title">
              Central Regulatory Compliance
            </h2>
          </div>
          <p className="cmp-langs" aria-label="Supported languages">
            <span>Supported languages</span>
            {workspaceLanguages.map((c) => (
              <span key={c} className="cmp-langs__chip">
                <Flag code={c} /> {langInfo(c).name}
              </span>
            ))}
          </p>
        </div>
        <div className="bm-table-wrap">
          <table className="bm-table prd-list cmp-table m-cards">
            <thead>
              <tr>
                <th scope="col">Country/Market</th>
                <th scope="col" className="cmp-col-lang">
                  Language(s)
                </th>
                <th scope="col">Documents</th>
                <th scope="col">Information</th>
                <th scope="col">Status</th>
                <th scope="col">Last Updated</th>
                <th scope="col" className="prd-list__action">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {markets.map((m) => {
                return (
                  <tr key={m.code}>
                    <td>
                      <span className="dtable__market">
                        <CountryFlag code={m.code} size="lg" round />
                        <span className="text-white">{m.country}</span>
                      </span>
                    </td>
                    <td data-label="Language(s)" className="cmp-col-lang">
                      <span className="cmp-chips">
                        {m.languages.map((l) => (
                          <span key={l} className="cmp-chip">
                            <Flag code={l} round /> {langInfo(l).name}
                          </span>
                        ))}
                      </span>
                    </td>
                    <td data-label="Documents">
                      <Link to={`/compliance/${m.code}/files`} className="cmp-files" aria-label={`View files for ${m.country}`}>
                        <FolderOpen aria-hidden="true" /> View Files · {m.documents.length}
                      </Link>
                    </td>
                    <td data-label="Information">
                      <InfoBadge value={m.infoStatus} />
                    </td>
                    <td data-label="Status">
                      <ComplianceBadge value={m.compliance} />
                    </td>
                    <td data-label="Last Updated" className="inv-when">{formatWhen(m.updated)}</td>
                    <td className="prd-list__action">
                      <Link to={`/compliance/${m.code}`} className="btn btn--table" aria-label={`Manage ${m.country}`}>
                        <TblManage aria-hidden="true" /> Manage
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>


      <Modal
        open={adding}
        onClose={close}
        size="lg"
        title="Add Market"
        subtitle="Add a country or region your team wants to track."
        footer={
          <>
            <button type="button" className="btn btn--secondary" onClick={close}>
              Cancel
            </button>
            <button type="button" className="btn btn--primary" disabled={!pick || !langs.length} onClick={submit}>
              Add Market
            </button>
          </>
        }
      >
        <div className="form-grid">
          <SelectField
            className="span-2"
            label="Select Market"
            required
            value={pick}
            onChange={(e) => choose(e.target.value)}
            placeholder="Select a country"
            options={options.map((o) => ({ value: o.code, label: o.country, icon: <CountryFlag code={o.code} round /> }))}
          />
          <TextField label="Region" optional value={region} onChange={(e) => setRegion(e.target.value)} placeholder="e.g. North America" />
          <TextField label="Regulatory Authority" optional value={authority} onChange={(e) => setAuthority(e.target.value)} placeholder="e.g. FDA" />
          <TextField className="span-2" label="Authority Website" optional type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" error={urlError} />
          <MultiSelect<LangCode>
            className="span-2"
            label="Select Language"
            required
            values={langs}
            onChange={setLangs}
            placeholder="Select one or more languages"
            options={workspaceLanguages.map((c) => ({ value: c, label: langInfo(c).name, icon: <Flag code={c} /> }))}
            error={langs.length ? undefined : 'Choose at least one language.'}
            hint={pick ? `Suggested for ${ADDABLE.find((a) => a.code === pick)?.country}: ${(COUNTRY_LANGUAGES[pick] ?? ['EN']).map((l) => langInfo(l).name).join(', ')}. You can change this.` : undefined}
          />
        </div>
      </Modal>
    </div>
  );
}
