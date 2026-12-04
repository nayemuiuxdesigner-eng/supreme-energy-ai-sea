import { useState } from 'react';
import { Modal } from '../../components/ui/Modal';
import type { VideoTemplateId } from '../../app/store';
import { TEMPLATE_VIDEOS } from '../../lib/moon';
import { VIDEO_TEMPLATES } from '../../lib/moonVideo';

const PlayIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 4.5v15l12-7.5z" />
  </svg>
);

/** Plays the card's video silently while it is hovered or focused; nothing is downloaded until then */
const hoverPlay = {
  onMouseEnter: (e: React.SyntheticEvent<HTMLElement>) => void e.currentTarget.querySelector('video')?.play().catch(() => undefined),
  onFocus: (e: React.SyntheticEvent<HTMLElement>) => void e.currentTarget.querySelector('video')?.play().catch(() => undefined),
  onMouseLeave: (e: React.SyntheticEvent<HTMLElement>) => stop(e.currentTarget.querySelector('video')),
  onBlur: (e: React.SyntheticEvent<HTMLElement>) => stop(e.currentTarget.querySelector('video')),
};
function stop(v: HTMLVideoElement | null) {
  if (!v) return;
  v.pause();
  v.load(); // back to the poster frame
}

/** Template cards: video thumbnail, the video's filename as its name, and a Preview button */
export function TemplateGrid({ selected, onSelect }: { selected?: VideoTemplateId; onSelect: (id: VideoTemplateId) => void }) {
  const [preview, setPreview] = useState<VideoTemplateId | null>(null);
  const pv = preview ? VIDEO_TEMPLATES.find((t) => t.id === preview)! : null;
  return (
    <>
      <div className="mm-tpls" role="radiogroup" aria-label="Video template">
        {VIDEO_TEMPLATES.map((t) => {
          const video = TEMPLATE_VIDEOS[t.id];
          return (
            <div key={t.id} className={`mm-tpl${selected === t.id ? ' is-active' : ''}`}>
              <button type="button" role="radio" aria-checked={selected === t.id} className="mm-tpl__pick" onClick={() => onSelect(t.id)} aria-label={`Use the ${video.name} template`} {...hoverPlay}>
                <video src={video.src} poster={video.poster} muted loop playsInline preload="none" aria-hidden="true" />
              </button>
              <div className="mm-tpl__foot">
                <div>
                  <p className="mm-tpl__name">{video.name}</p>
                  <p className="mm-tpl__meta">{selected === t.id ? 'Selected · ' : ''}0:10 video</p>
                </div>
                <button type="button" className="mm-btn mm-btn--sm" onClick={() => setPreview(t.id)} aria-label={`Preview ${video.name}`}>
                  <PlayIcon /> Preview
                </button>
              </div>
            </div>
          );
        })}
      </div>
      {pv && (
        <Modal
          open
          onClose={() => setPreview(null)}
          size="xl"
          title={TEMPLATE_VIDEOS[pv.id].name}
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
          <video className="mm-sample" src={TEMPLATE_VIDEOS[pv.id].src} poster={TEMPLATE_VIDEOS[pv.id].poster} controls autoPlay playsInline />
          <p className="small muted" style={{ marginTop: 10 }}>
            Template video. Generate Video draws an animated version in this style with your own can, colours and headline; it does not edit this footage.
          </p>
        </Modal>
      )}
    </>
  );
}
