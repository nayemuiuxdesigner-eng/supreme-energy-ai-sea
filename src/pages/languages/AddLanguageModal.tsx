import { useState } from 'react';
import { Check, Plus, SearchX } from '../../components/icons';
import { Modal } from '../../components/ui/Modal';
import { SearchInput } from '../../components/ui/Field';
import { EmptyState } from '../../components/ui/Misc';
import { Flag } from '../../components/language/Flag';
import { LANGUAGE_CATALOG, type LangCode } from '../../data/demo';

/** Pick one supported language that isn't in the workspace yet. */
export function AddLanguageModal({
  open,
  existing,
  onClose,
  onAdd,
}: {
  open: boolean;
  existing: LangCode[];
  onClose: () => void;
  onAdd: (code: LangCode) => void;
}) {
  const [q, setQ] = useState('');
  const [picked, setPicked] = useState<LangCode | null>(null);

  const close = () => {
    setQ('');
    setPicked(null);
    onClose();
  };

  const term = q.trim().toLowerCase();
  const available = LANGUAGE_CATALOG.filter((l) => !existing.includes(l.code));
  const shown = available.filter(
    (l) => !term || l.name.toLowerCase().includes(term) || l.native.toLowerCase().includes(term) || l.code.toLowerCase() === term,
  );

  return (
    <Modal
      open={open}
      onClose={close}
      title="Add Language"
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={close}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn--primary"
            disabled={!picked}
            onClick={() => {
              if (!picked) return;
              onAdd(picked);
              close();
            }}
          >
            <Plus aria-hidden="true" /> Add Language
          </button>
        </>
      }
    >
      <div className="lang-pick">
        <p className="muted">Select a language to add to your brand content.</p>

        <div className="lang-pick__search">
          <SearchInput value={q} onChange={setQ} placeholder="Search language…" label="Search language" />
        </div>

        {available.length === 0 ? (
          <EmptyState icon={<Check />} title="All supported languages added" text="Every supported language is already in your workspace." />
        ) : shown.length ? (
          <fieldset className="lang-pick__list">
            <legend className="sr-only">Available languages</legend>
            {shown.map((l) => (
              <label key={l.code} className="lang-pick__row">
                <input type="radio" name="add-language" value={l.code} checked={picked === l.code} onChange={() => setPicked(l.code)} />
                <Flag code={l.code} size="lg" />
                <span className="lang-pick__names">
                  <span className="lang-pick__name">{l.name}</span>
                  {l.native !== l.name && (
                    <span className="lang-pick__native" lang={l.code.toLowerCase()} dir={l.dir === 'RTL' ? 'rtl' : undefined}>
                      {l.native}
                    </span>
                  )}
                </span>
                <span className="lang-pick__check" aria-hidden="true">
                  <Check />
                </span>
              </label>
            ))}
          </fieldset>
        ) : (
          <EmptyState icon={<SearchX />} title="No languages found" text={`No supported language matches “${q.trim()}”.`} />
        )}
      </div>
    </Modal>
  );
}
