import { useState } from 'react';
import { ArrowUpRight, FileText, ShieldCheck } from '../../components/icons';
import { TblEdit } from '../../components/icons/tableIcons';
import { TextArea } from '../../components/ui/Field';
import { useToast } from '../../components/ui/toastContext';
import { useStore, type Market } from '../../app/store';
import { MARKET_SECTIONS, type MarketSectionKey } from '../../data/marketInfo';

/** Regulatory Information tab — sections on the left, the selected section on the right */
export function RegulatoryTab({ m }: { m: Market }) {
  const { recordMarket } = useStore();
  const toast = useToast();
  const [active, setActive] = useState<MarketSectionKey>('overview');
  const [draft, setDraft] = useState<{ text: string; points: string } | null>(null);
  const section = m.info[active];
  const title = MARKET_SECTIONS.find((s) => s.key === active)?.title ?? '';

  const open = (k: MarketSectionKey) => {
    setActive(k);
    setDraft(null);
  };

  const save = () => {
    if (!draft) return;
    const points = draft.points
      .split('\n')
      .map((p) => p.replace(/^[-•*]\s*/, '').trim())
      .filter(Boolean);
    recordMarket(m.code, { info: { ...m.info, [active]: { text: draft.text.trim(), points } } }, `${title} updated`);
    setDraft(null);
    toast({ tone: 'success', title: `${title} saved`, text: m.country });
  };

  return (
    <section className="bm-panel" aria-labelledby="reg-title">
      <div className="bm-panel__head">
        <div>
          <h2 id="reg-title" className="bm-panel__title">
            Regulatory Information
          </h2>
          <p className="bm-panel__sub">Key regulatory information and requirements for {m.country}, maintained by your team.</p>
        </div>
      </div>
      <hr className="bm-rule" />

      <div className="cmp-reg">
        <nav className="cmp-reg__nav" aria-label="Regulatory sections">
          {MARKET_SECTIONS.map((s) => (
            <button key={s.key} type="button" className={`cmp-reg__item${s.key === active ? ' is-active' : ''}`} aria-current={s.key === active ? 'true' : undefined} onClick={() => open(s.key)}>
              <span className="cmp-reg__icon" aria-hidden="true">
                {s.key === 'overview' ? <ShieldCheck /> : <FileText />}
              </span>
              {s.title}
            </button>
          ))}
        </nav>

        <div className="cmp-reg__body">
          <div className="cmp-reg__titlerow">
            <h3 className="cmp-reg__title">{title}</h3>
            {!draft && (
              <button
                type="button"
                className="bm-icon-btn"
                aria-label={`Edit ${title}`}
                onClick={() => setDraft({ text: section.text, points: section.points.join('\n') })}
              >
                <TblEdit aria-hidden="true" />
              </button>
            )}
          </div>
          {draft ? (
            <div className="cmp-reg__form">
              <TextArea label="Description" rows={4} value={draft.text} onChange={(e) => setDraft({ ...draft, text: e.target.value })} placeholder="What your team knows about this topic" />
              <TextArea
                label="Key Points"
                hint="One point per line"
                rows={5}
                value={draft.points}
                onChange={(e) => setDraft({ ...draft, points: e.target.value })}
                placeholder={'e.g. Include a Nutrition Facts panel'}
              />
              <div className="cmp-reg__actions">
                <button type="button" className="btn btn--cancel" onClick={() => setDraft(null)}>
                  Cancel
                </button>
                <button type="button" className="btn btn--primary" onClick={save}>
                  Save Changes
                </button>
              </div>
            </div>
          ) : (
            <>
              {section.text ? <p className="cmp-reg__text">{section.text}</p> : !section.points.length && <p className="cmp-info__empty">No information added yet.</p>}
              {section.points.length > 0 && (
                <>
                  <h4 className="cmp-reg__sub">Key Points</h4>
                  <ul className="cmp-reg__points">
                    {section.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </>
              )}
            </>
          )}

          {m.authority.url && (
            <a className="cmp-authority" href={m.authority.url} target="_blank" rel="noreferrer">
              <span className="cmp-authority__icon" aria-hidden="true">
                <ShieldCheck />
              </span>
              <span>
                <b>{m.authority.name}</b>
                <small>Visit the official website for more information</small>
              </span>
              <ArrowUpRight aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
