import { useId, useMemo, useState } from 'react';
import './charts.css';

export type Series = { key: string; label: string; color: string };

/** Clickable legend — hiding a series removes it from the chart and rescales it. */
export function Legend({ series, hidden, onToggle }: { series: Series[]; hidden: Set<string>; onToggle: (key: string) => void }) {
  return (
    <ul className="ch-legend" aria-label="Chart legend">
      {series.map((s) => (
        <li key={s.key}>
          <button type="button" className={`ch-legend__btn${hidden.has(s.key) ? ' is-off' : ''}`} aria-pressed={!hidden.has(s.key)} onClick={() => onToggle(s.key)}>
            <i style={{ background: s.color }} /> {s.label}
          </button>
        </li>
      ))}
    </ul>
  );
}

export function useSeriesToggle(series: Series[]) {
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const toggle = (key: string) =>
    setHidden((h) => {
      const next = new Set(h);
      if (next.has(key)) next.delete(key);
      else if (series.length - next.size > 1) next.add(key); // always keep one series visible
      return next;
    });
  return { hidden, toggle };
}

const niceMax = (v: number) => {
  if (v <= 4) return Math.max(v, 1);
  const step = v <= 10 ? 2 : v <= 50 ? 10 : v <= 200 ? 50 : 100 * Math.ceil(v / 1000 || 1);
  return Math.ceil(v / step) * step;
};

type BarDatum = { key: string; label: React.ReactNode; name: string; values: Record<string, number> };

/** Vertical (optionally stacked) bar chart with grid lines, y-axis and hover/focus tooltips. */
export function BarChart({
  data,
  series,
  hidden,
  stacked = true,
  ariaLabel,
  format = (n: number) => n.toLocaleString('en-US'),
}: {
  data: BarDatum[];
  series: Series[];
  hidden: Set<string>;
  stacked?: boolean;
  ariaLabel: string;
  format?: (n: number) => string;
}) {
  const [tip, setTip] = useState<string | null>(null);
  const visible = series.filter((s) => !hidden.has(s.key));
  const totalOf = (d: BarDatum) =>
    stacked ? visible.reduce((n, s) => n + (d.values[s.key] ?? 0), 0) : Math.max(0, ...visible.map((s) => d.values[s.key] ?? 0));
  const max = niceMax(Math.max(0, ...data.map(totalOf)));
  const ticks = useMemo(() => {
    const n = 4;
    return Array.from({ length: n + 1 }, (_, i) => Math.round((max / n) * i * 100) / 100);
  }, [max]);

  return (
    <div className="ch-bar" role="group" aria-label={ariaLabel}>
      <div className="ch-bar__y" aria-hidden="true">
        {[...ticks].reverse().map((t) => (
          <span key={t}>{format(t)}</span>
        ))}
      </div>
      <div className="ch-bar__plot">
        <div className="ch-bar__grid" aria-hidden="true">
          {ticks.map((t) => (
            <i key={t} />
          ))}
        </div>
        <div className="ch-bar__cols">
          {data.map((d, i) => {
            const open = tip === d.key;
            return (
              <div key={d.key} className="ch-bar__slot">
                <button
                  type="button"
                  className={`ch-bar__col${open ? ' is-open' : ''}`}
                  aria-label={`${d.name}: ${visible.map((s) => `${s.label} ${format(d.values[s.key] ?? 0)}`).join(', ')}`}
                  onMouseEnter={() => setTip(d.key)}
                  onMouseLeave={() => setTip(null)}
                  onFocus={() => setTip(d.key)}
                  onBlur={() => setTip(null)}
                >
                  <span className={stacked ? 'ch-bar__stack' : 'ch-bar__group'}>
                    {visible.map((s, si) => {
                      const v = d.values[s.key] ?? 0;
                      return (
                        <span
                          key={s.key}
                          className="ch-bar__seg"
                          style={{ height: `${(v / max) * 100}%`, background: s.color, animationDelay: `${i * 40 + si * 30}ms` }}
                        />
                      );
                    })}
                  </span>
                </button>
                {open && (
                  <div className="ch-tip" role="status">
                    <p className="ch-tip__title">{d.name}</p>
                    {visible.map((s) => (
                      <p key={s.key} className="ch-tip__row">
                        <i style={{ background: s.color }} /> {s.label} <strong>{format(d.values[s.key] ?? 0)}</strong>
                      </p>
                    ))}
                  </div>
                )}
                <span className="ch-bar__label">{d.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

type Slice = { key: string; label: string; value: number; color: string };

/** Donut with a total in the centre, hover tooltips and a legend that doubles as a series toggle. */
export function Donut({ slices, centreLabel, ariaLabel }: { slices: Slice[]; centreLabel: string; ariaLabel: string }) {
  const id = useId();
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [hover, setHover] = useState<string | null>(null);
  const shown = slices.filter((s) => !hidden.has(s.key));
  const total = shown.reduce((n, s) => n + s.value, 0);
  const grand = slices.reduce((n, s) => n + s.value, 0);
  const R = 70;
  const C = 2 * Math.PI * R;
  let offset = 0;

  const toggle = (key: string) =>
    setHidden((h) => {
      const next = new Set(h);
      if (next.has(key)) next.delete(key);
      else if (slices.length - next.size > 1) next.add(key);
      return next;
    });
  const active = slices.find((s) => s.key === hover);

  return (
    <div className="ch-donut">
      <div className="ch-donut__ring">
        <svg viewBox="0 0 180 180" role="img" aria-labelledby={`${id}-t`}>
          <title id={`${id}-t`}>{ariaLabel}</title>
          <circle cx="90" cy="90" r={R} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="18" />
          {total > 0 &&
            shown
              .filter((s) => s.value > 0)
              .map((s) => {
                const len = (s.value / total) * C;
                const gap = shown.filter((x) => x.value > 0).length > 1 ? 3 : 0;
                const el = (
                  <circle
                    key={s.key}
                    cx="90"
                    cy="90"
                    r={R}
                    fill="none"
                    stroke={s.color}
                    strokeWidth={hover === s.key ? 22 : 18}
                    strokeLinecap="butt"
                    strokeDasharray={`${Math.max(len - gap, 0.5)} ${C - Math.max(len - gap, 0.5)}`}
                    strokeDashoffset={-offset}
                    transform="rotate(-90 90 90)"
                    style={{ transition: 'stroke-width .15s, stroke-dasharray .35s, stroke-dashoffset .35s', cursor: 'pointer' }}
                    onMouseEnter={() => setHover(s.key)}
                    onMouseLeave={() => setHover(null)}
                  />
                );
                offset += len;
                return el;
              })}
        </svg>
        <div className="ch-donut__centre" aria-hidden="true">
          <strong>{active ? active.value : total}</strong>
          <span>{active ? active.label : centreLabel}</span>
        </div>
      </div>
      <ul className="ch-donut__list">
        {slices.map((s) => (
          <li key={s.key}>
            <button
              type="button"
              className={`ch-donut__row${hidden.has(s.key) ? ' is-off' : ''}`}
              aria-pressed={!hidden.has(s.key)}
              onClick={() => toggle(s.key)}
              onMouseEnter={() => setHover(s.key)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(s.key)}
              onBlur={() => setHover(null)}
            >
              <i style={{ background: s.color }} />
              <span>{s.label}</span>
              <strong>{s.value}</strong>
              <em>{grand ? Math.round((s.value / grand) * 100) : 0}%</em>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Horizontal progress bars (value of total) with a rounded track and a tooltip title. */
export function HBars({ rows, color = 'linear-gradient(90deg,#1d4ed8,#5ec8ff)' }: { rows: { key: string; label: React.ReactNode; value: number; total: number; text?: string }[]; color?: string }) {
  return (
    <ul className="ch-hbars">
      {rows.map((r) => {
        const pct = r.total ? Math.round((r.value / r.total) * 100) : 0;
        return (
          <li key={r.key} title={`${pct}%`}>
            <span className="ch-hbars__label">{r.label}</span>
            <span className="ch-hbars__track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
              <span style={{ width: `${pct}%`, background: color }} />
            </span>
            <span className="ch-hbars__val">{r.text ?? `${r.value}/${r.total}`}</span>
          </li>
        );
      })}
    </ul>
  );
}
