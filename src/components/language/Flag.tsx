import { langInfo, type LangCode } from '../../data/demo';
import { FLAG_SRC } from './flags';
import './language.css';

/** Small flag for a language — decorative; the language name beside it carries the meaning. */
export function Flag({ code, size = 'md', round }: { code: LangCode; size?: 'sm' | 'md' | 'lg'; /** Circular flag */ round?: boolean }) {
  const src = FLAG_SRC[langInfo(code).flag];
  return <span className={`flag flag--${size}${round ? ' flag--round' : ''}`} aria-hidden="true">{src && <img src={src} alt="" loading="lazy" />}</span>;
}

/** Flag + language name (optionally with the native name), used everywhere a language is shown. */
export function LangLabel({ code, native, short, size }: { code: LangCode; native?: boolean; short?: boolean; size?: 'sm' | 'md' | 'lg' }) {
  const l = langInfo(code);
  return (
    <span className="lang-label">
      <Flag code={code} size={size} />
      <span>
        {short ? l.code : l.name}
        {native && l.native !== l.name && (
          <span className="lang-label__native" lang={l.code.toLowerCase()} dir={l.dir === 'RTL' ? 'rtl' : undefined}>
            {' '}
            ({l.native})
          </span>
        )}
      </span>
    </span>
  );
}

/** Flag for a market / country (ISO 3166 alpha-2 code, e.g. "US") — decorative beside the country name. */
export function CountryFlag({ code, size = 'md', round }: { code: string; size?: 'sm' | 'md' | 'lg'; /** Circular flag, e.g. inside dropdown options */ round?: boolean }) {
  const src = FLAG_SRC[code.toLowerCase()];
  return <span className={`flag flag--${size}${round ? ' flag--round' : ''}`} aria-hidden="true">{src && <img src={src} alt="" loading="lazy" />}</span>;
}
