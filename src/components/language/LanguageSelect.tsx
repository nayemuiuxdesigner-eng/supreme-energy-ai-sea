import { langInfo, type LangCode } from '../../data/demo';
import { RichSelect } from '../ui/RichSelect';
import { Flag } from './Flag';
import './language.css';

/** Language dropdown with a flag beside every option. */
export function LanguageSelect({
  label,
  value,
  options,
  onChange,
  disabled = [],
  className,
}: {
  label: string;
  value: LangCode;
  options: LangCode[];
  onChange: (code: LangCode) => void;
  /** Codes shown but not selectable (e.g. the source language in a target picker) */
  disabled?: LangCode[];
  className?: string;
}) {
  return (
    <RichSelect<LangCode>
      label={label}
      value={value}
      onChange={onChange}
      className={className}
      options={options.map((code) => {
        const l = langInfo(code);
        return {
          value: code,
          disabled: disabled.includes(code),
          icon: <Flag code={code} />,
          label: (
            <>
              {l.name}
              {l.native !== l.name && (
                <span className="lang-label__native" lang={l.code.toLowerCase()}>
                  {' '}
                  ({l.native})
                </span>
              )}
            </>
          ),
        };
      })}
    />
  );
}
