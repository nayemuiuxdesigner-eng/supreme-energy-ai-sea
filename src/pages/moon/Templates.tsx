import { useEffect, useState } from 'react';
import { Modal } from '../../components/ui/Modal';
import type { VideoTemplateId } from '../../app/store';
import { DEFAULT_LOGO } from '../../lib/brands';
import { TEMPLATE_ART } from '../../lib/moon';
import { buildCan, buildLogo, timeline, VIDEO_TEMPLATES, type VideoParams } from '../../lib/moonVideo';
import { ACCENT, FIGMA_ART, formatTime, VideoPlayer } from './shared';

const PlayIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 4.5v15l12-7.5z" />
  </svg>
);

/** A Supreme-branded sample so templates can be previewed before a campaign exists */
function useSample(): VideoParams | null {
  const [p, setP] = useState<VideoParams | null>(null);
  useEffect(() => {
    let alive = true;
    Promise.all([
      buildCan({ template: 'classic', color: '#2f6bff', finish: 'gloss', usePhoto: false, showLogo: true, showName: true, brandName: 'Supreme', tagline: 'Fuel Your Next Move', namePlacement: 'center' }, DEFAULT_LOGO, null),
      buildLogo(DEFAULT_LOGO),
    ]).then(([can, logo]) => alive && setP({ template: 'moon', hidden: [], headline: 'Send Me to the Moon', tagline: 'Fuel Your Next Move', primary: '#2f6bff', accent: ACCENT, logoPosition: 'top', brandName: 'Supreme', can: can.image, canAspect: can.aspect, logo }));
    return () => {
      alive = false;
    };
  }, []);
  return p;
}

/** Template cards as designed: artwork, name, length and a Preview button */
/** The client's uploaded sample video, shown on the Moon Journey card */
const sampleVideo = (id: VideoTemplateId) => (id === 'journey' ? FIGMA_ART.video : undefined);
const autoPlays = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function TemplateGrid({
  selected,
  onSelect,
  params,
  duration,
}: {
  selected?: VideoTemplateId;
  onSelect: (id: VideoTemplateId) => void;
  /** The campaign's own can and text; a Supreme sample is used when absent */
  params?: VideoParams | null;
  duration?: number;
}) {
  const sample = useSample();
  const base = params ?? sample;
  const [preview, setPreview] = useState<VideoTemplateId | null>(null);
  const pv = preview ? VIDEO_TEMPLATES.find((t) => t.id === preview)! : null;
  return (
    <>
      <div className="mm-tpls" role="radiogroup" aria-label="Video template">
        {VIDEO_TEMPLATES.map((t) => (
          <div key={t.id} className={`mm-tpl${selected === t.id ? ' is-active' : ''}`}>
            <button type="button" role="radio" aria-checked={selected === t.id} className="mm-tpl__pick" onClick={() => onSelect(t.id)} aria-label={`Use the ${t.name} template`}>
              {sampleVideo(t.id) ? (
                <video src={sampleVideo(t.id)} poster={TEMPLATE_ART[t.id]} autoPlay={autoPlays()} muted loop playsInline preload="metadata" aria-hidden="true" />
              ) : (
                <img src={TEMPLATE_ART[t.id]} alt="" className={t.id === 'journey' ? 'is-contain' : undefined} />
              )}
            </button>
            <div className="mm-tpl__foot">
              <div>
                <p className="mm-tpl__name">{t.name}</p>
                <p className="mm-tpl__meta">
                  {t.scenes.length} scenes · {duration ?? Math.round(timeline(t.id, []).total)} sec
                </p>
              </div>
              <button type="button" className="mm-btn mm-btn--sm" onClick={() => setPreview(t.id)}>
                <PlayIcon /> Preview
              </button>
            </div>
          </div>
        ))}
      </div>
      {pv && (
        <Modal
          open
          onClose={() => setPreview(null)}
          size="xl"
          title={pv.name}
          subtitle={pv.description}
          footer={
            <>
              <button type="button" className="btn btn--secondary" onClick={() => setPreview(null)}>
                Close
              </button>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  onSelect(pv.id);
                  setPreview(null);
                }}
              >
                Use Template
              </button>
            </>
          }
        >
          {sampleVideo(pv.id) ? (
            <>
              <video className="mm-sample" src={sampleVideo(pv.id)} controls autoPlay playsInline />
              <p className="small muted" style={{ marginTop: 10 }}>
                Sample video. A video you generate with this template is drawn with your own can, colours and headline.
              </p>
            </>
          ) : (
            <>
              {base ? <VideoPlayer params={{ ...base, template: pv.id, duration }} ratio="16:9" /> : <p className="muted">Loading preview…</p>}
              <p className="small muted" style={{ marginTop: 10 }}>
                {params ? 'Preview with your can, colours and headline.' : 'Preview with a Supreme sample can.'} Length {formatTime(duration ?? timeline(pv.id, []).total)}.
              </p>
            </>
          )}
        </Modal>
      )}
    </>
  );
}
