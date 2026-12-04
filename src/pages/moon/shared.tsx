import { useEffect, useMemo, useRef, useState } from 'react';
import { Modal } from '../../components/ui/Modal';
import { TextArea, TextField } from '../../components/ui/Field';
import { Trash2 } from '../../components/icons';
import { useStore, type Campaign, type Milestone } from '../../app/store';
import { DEFAULT_LOGO } from '../../lib/brands';
import { videoHeadline } from '../../lib/moon';
import { buildCan, buildLogo, drawFrame, RATIOS, timeline, type CanArt, type CanSource, type RatioId, type VideoParams } from '../../lib/moonVideo';
import { getVideo, videoKey } from '../../lib/videoStore';

export const ACCENT = '#01c4fd';

/**
 * Brand Logo, Product View and sample video exactly as supplied in the client's Figma frames and upload.
 * Published on the owner's confirmation that showing this brand is approved. To swap them for another brand,
 * replace the three files in public/moon/vcola (or point these paths elsewhere).
 */
export const FIGMA_ART = {
  logo: '/moon/vcola/vcola-logo.webp',
  can: '/moon/vcola/vcola-can.webp',
  video: '/moon/vcola/vcola-campaign.mp4',
};

export const canArt = (c: Campaign, hasLogo: boolean): CanArt => ({
  template: c.can.template,
  color: c.can.color,
  finish: 'gloss',
  usePhoto: c.can.usePhoto,
  showLogo: hasLogo,
  showName: true,
  brandName: c.can.brandName || c.brandName || 'Your brand',
  tagline: c.can.tagline,
  namePlacement: 'center',
});

/** Logo, product image and the drawn can for a campaign, plus everything the video renderer needs */
export function useMoonMedia(c: Campaign) {
  const { brands, products } = useStore();
  const brand = brands.find((b) => b.id === c.brandId) ?? null;
  const product = products.find((p) => p.sku === c.productSku) ?? null;
  const logoSrc = c.logo ?? brand?.logo ?? DEFAULT_LOGO;
  const productSrc = c.productImage ?? product?.image ?? null;
  const art = useMemo(() => canArt(c, true), [c.can, c.brandName]); // eslint-disable-line react-hooks/exhaustive-deps
  const [state, setState] = useState<{ can: CanSource | null; logo: HTMLImageElement | null; error: string }>({ can: null, logo: null, error: '' });

  useEffect(() => {
    let alive = true;
    Promise.all([buildCan(art, logoSrc, productSrc), buildLogo(logoSrc)])
      .then(([can, logo]) => alive && setState({ can, logo, error: '' }))
      .catch(() => alive && setState((s) => ({ ...s, error: 'The product image could not be loaded. Choose another image or switch off “Use product photo”.' })));
    return () => {
      alive = false;
    };
  }, [art, logoSrc, productSrc]);

  const headline = videoHeadline(c);
  const params = useMemo<VideoParams | null>(
    () =>
      state.can
        ? {
            template: c.video.template,
            hidden: [],
            headline,
            tagline: c.can.tagline,
            primary: c.can.color,
            accent: ACCENT,
            duration: c.video.duration,
            logoPosition: c.video.logoPosition,
            brandName: c.can.brandName || c.brandName,
            can: state.can.image,
            canAspect: state.can.aspect,
            logo: state.logo,
          }
        : null,
    [state, c.video, headline, c.can.tagline, c.can.color, c.can.brandName, c.brandName],
  );

  return { ...state, params, brand, product, logoSrc, productSrc, hasLogo: !!(c.logo || brand) };
}
export type MoonMedia = ReturnType<typeof useMoonMedia>;

export const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

export function CanPreview({ can, className }: { can: CanSource | null; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv || !can) return;
    cv.height = 720;
    cv.width = Math.round(720 * can.aspect);
    cv.getContext('2d')!.drawImage(can.image, 0, 0, cv.width, cv.height);
  }, [can]);
  return <canvas ref={ref} className={className} role="img" aria-label="Customised can preview" />;
}

/** Live preview of the template with the campaign's can and text: play / pause and scrub */
export function VideoPlayer({ params, ratio, autoPlay = true, fill = false }: { params: VideoParams; ratio: RatioId; autoPlay?: boolean; /** Size comes from the surrounding preview screen */ fill?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const tRef = useRef(0);
  const [playing, setPlaying] = useState(autoPlay);
  const [t, setT] = useState(0);
  const total = timeline(params.template, params.hidden, params.duration).total;
  const { w, h } = RATIOS[ratio];
  const cw = Math.round(w * 0.6);
  const ch = Math.round(h * 0.6);

  useEffect(() => {
    tRef.current = 0;
    setT(0);
  }, [params.template, params.duration]); // a change of shape keeps the playback position

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;
    cv.width = cw;
    cv.height = ch;
    let raf = 0;
    let last = performance.now();
    let shown = 0;
    const loop = (now: number) => {
      tRef.current += (now - last) / 1000;
      last = now;
      if (tRef.current >= total) tRef.current = 0;
      drawFrame(ctx, cw, ch, tRef.current, params);
      if (now - shown > 120) {
        shown = now;
        setT(tRef.current);
      }
      raf = requestAnimationFrame(loop);
    };
    // A paused preview shows a representative frame rather than the black first frame
    drawFrame(ctx, cw, ch, playing ? tRef.current : tRef.current || total * 0.3, params);
    if (playing) raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [params, cw, ch, playing, total]);

  const width = fill ? '100%' : ratio === '9:16' ? 'min(100%, 280px)' : ratio === '4:5' ? 'min(100%, 380px)' : '100%';
  return (
    <div className="vp" style={{ width }}>
      <canvas ref={ref} className="vp__canvas" style={fill ? undefined : { aspectRatio: `${w} / ${h}` }} role="img" aria-label="Video preview" />
      <div className="vp__bar">
        <button type="button" className="vp__btn" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause preview' : 'Play preview'}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={playing ? 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z' : 'M8 5v14l11-7z'} fill="currentColor" />
          </svg>
        </button>
        <input
          type="range"
          className="vp__range"
          min={0}
          max={total}
          step={0.05}
          value={t}
          aria-label="Playback position"
          onChange={(e) => {
            tRef.current = Number(e.target.value);
            setT(tRef.current);
            const ctx = ref.current?.getContext('2d');
            if (ctx) drawFrame(ctx, cw, ch, tRef.current, params);
          }}
        />
        <span className="vp__time">
          {formatTime(t)} / {formatTime(total)}
        </span>
      </div>
    </div>
  );
}

/** The rendered file of a campaign version, loaded from this browser's storage */
export function useVideoUrl(campaignId: string, version: number | null | undefined) {
  const [state, setState] = useState<{ url: string; blob: Blob | null; loading: boolean }>({ url: '', blob: null, loading: !!version });
  useEffect(() => {
    if (!version) return setState({ url: '', blob: null, loading: false });
    let alive = true;
    let url = '';
    setState({ url: '', blob: null, loading: true });
    getVideo(videoKey(campaignId, version))
      .then((blob) => {
        if (!alive) return;
        url = blob ? URL.createObjectURL(blob) : '';
        setState({ url, blob: blob ?? null, loading: false });
      })
      .catch(() => alive && setState({ url: '', blob: null, loading: false }));
    return () => {
      alive = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [campaignId, version]);
  return state;
}

/** Still from the title card, shown before a rendered video is played (its first frame is a fade from black) */
export function usePoster(params: VideoParams | null, ratio: RatioId | undefined) {
  return useMemo(() => {
    if (!params || !ratio) return undefined;
    const { w, h } = RATIOS[ratio];
    const cv = document.createElement('canvas');
    cv.width = Math.round(w / 2);
    cv.height = Math.round(h / 2);
    const total = timeline(params.template, params.hidden, params.duration).total;
    drawFrame(cv.getContext('2d')!, cv.width, cv.height, total - 1.2, params);
    return cv.toDataURL('image/jpeg', 0.85);
  }, [params, ratio]);
}

export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'campaign';

export function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export const campaignLink = (id: string) => `${window.location.origin}/moon/${id}/view`;

export function MilestoneModal({ initial, onClose, onSave, onRemove }: { initial?: Milestone; onClose: () => void; onSave: (m: Omit<Milestone, 'id'>) => void; onRemove?: () => void }) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [target, setTarget] = useState(initial?.target ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [error, setError] = useState('');
  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={initial ? 'Edit Milestone' : 'Add Milestone'}
      subtitle="A step on the campaign journey."
      footer={
        <>
          {onRemove && (
            <button type="button" className="btn btn--danger" style={{ marginRight: 'auto' }} onClick={onRemove}>
              <Trash2 aria-hidden="true" /> Remove
            </button>
          )}
          <button type="button" className="btn btn--secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="milestone-form" className="btn btn--primary">
            {initial ? 'Save Changes' : 'Add Milestone'}
          </button>
        </>
      }
    >
      <form
        id="milestone-form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (!title.trim()) return setError('Enter a milestone name.');
          onSave({ title: title.trim(), target: target.trim(), description: description.trim() });
        }}
      >
        <div className="form-grid">
          <TextField label="Name" required value={title} onChange={(e) => { setTitle(e.target.value); setError(''); }} error={error} placeholder="e.g. Lift-off" />
          <TextField label="Target" optional value={target} onChange={(e) => setTarget(e.target.value)} placeholder="e.g. 500 subscribers" />
          <TextArea className="span-2" label="Description" optional rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
      </form>
    </Modal>
  );
}
