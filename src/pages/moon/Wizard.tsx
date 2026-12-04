import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from '../../components/icons';
import { useToast } from '../../components/ui/toastContext';
import { useStore, type Campaign } from '../../app/store';
import { newCampaign, videoHeadline } from '../../lib/moon';
import { recordVideo, templateById, VIDEO_TEMPLATES } from '../../lib/moonVideo';
import { putVideo, videoKey } from '../../lib/videoStore';
import { BrandStep, CanStep } from './SetupSteps';
import { EditorView, GeneratingView, ReviewVideoView, VideoStep } from './VideoStep';
import { DoneView, MessagesStep, ReviewStep, ShareView } from './FinishSteps';
import { useMoonMedia, type MoonMedia } from './shared';
import './moon.css';

export const STEPS = ['Campaign & Branding', 'Product & Can', 'Video Template', 'Messages', 'Review & Launch'];
export type View = 'generating' | 'review' | 'edit' | 'share' | 'done' | null;

export type Generation = { progress: number; error: string; running: boolean };
export type WizardProps = {
  c: Campaign;
  media: MoonMedia;
  saved: boolean;
  update: (patch: Partial<Campaign> | ((c: Campaign) => Partial<Campaign>)) => void;
  /** Saves the campaign (creating it the first time) with an optional patch */
  persist: (patch?: Partial<Campaign>) => void;
  go: (step: number, view?: View) => void;
  gen: Generation;
  generate: () => void;
  cancelGeneration: () => void;
};

const TITLES: Record<string, [string, string]> = {
  setup: ['Campaign Setup & Branding', 'Add your campaign details and brand identity.'],
  messages: ['Campaign Messages', 'Write what visitors read alongside your video.'],
  launch: ['Review & Launch', 'See the complete campaign before you share it.'],
  generating: ['Generating Video', 'Your campaign video is being created.'],
  review: ['Generated Video', 'Watch the result, then edit, regenerate or continue.'],
  edit: ['Edit Video', 'Adjust the video, preview it and generate an updated version.'],
  share: ['Share & Download', 'Download your files or share the campaign link yourself.'],
  done: ['Campaign Ready', 'Your campaign is saved and ready to share.'],
};

const FRESH_ID = () => `c${Date.now().toString(36)}`;

/** Create or continue a campaign: five steps, plus the video screens and sharing */
export function Wizard() {
  const { id } = useParams();
  const isNew = id === 'new';
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { campaigns, saveCampaign } = useStore();
  const toast = useToast();
  const stored = isNew ? undefined : campaigns.find((x) => x.id === id);

  const [draft, setDraft] = useState<Campaign>(() => {
    const c = newCampaign(FRESH_ID());
    const t = params.get('template');
    if (VIDEO_TEMPLATES.some((x) => x.id === t)) c.video.template = t as Campaign['video']['template'];
    return c;
  });
  const saved = !!stored || campaigns.some((x) => x.id === draft.id);
  const c = stored ?? campaigns.find((x) => x.id === draft.id) ?? draft;
  const cRef = useRef(c);
  cRef.current = c;
  const campaignsRef = useRef(campaigns);
  campaignsRef.current = campaigns;
  const justSaved = useRef(false);

  const media = useMoonMedia(c);
  const [gen, setGen] = useState<Generation>({ progress: 0, error: '', running: false });
  const abort = useRef<AbortController | null>(null);

  const step = Math.min(5, Math.max(1, Number(params.get('step')) || 1));
  const view = (params.get('view') as View) ?? null;

  const apply = (patch: Partial<Campaign> | ((c: Campaign) => Partial<Campaign>), store: boolean) => {
    const next = { ...cRef.current, ...(typeof patch === 'function' ? patch(cRef.current) : patch) };
    cRef.current = next;
    if (store) {
      justSaved.current = true;
      saveCampaign(next);
    }
    else setDraft(next);
  };
  const update: WizardProps['update'] = (patch) => apply(patch, saved);
  const persist: WizardProps['persist'] = (patch = {}) => apply(patch, true);

  const go: WizardProps['go'] = (s, v = null) => {
    // A new campaign gets its own address once it has been saved (same route, so nothing is remounted)
    const savedNow = campaignsRef.current.some((x) => x.id === cRef.current.id) || justSaved.current;
    const path = savedNow ? cRef.current.id : 'new';
    navigate(`/moon/${path}?step=${s}${v ? `&view=${v}` : ''}`, { replace: isNew });
    window.scrollTo({ top: 0 });
  };

  const cancelGeneration = () => abort.current?.abort();

  const generate = async () => {
    const cur = cRef.current;
    if (!media.params || gen.running) return;
    const before = cur.versions.length ? 'Ready for Review' : 'Draft';
    persist({ status: 'Generating', step: Math.max(cur.step, 2) });
    setGen({ progress: 0, error: '', running: true });
    go(3, 'generating');
    const ac = new AbortController();
    abort.current = ac;
    try {
      const result = await recordVideo({ ...media.params, template: cur.video.template, headline: videoHeadline(cur), duration: cur.video.duration }, cur.video.format, (p) => setGen((g) => ({ ...g, progress: p })), ac.signal);
      URL.revokeObjectURL(result.url);
      const version = (cur.versions[0]?.version ?? 0) + 1;
      await putVideo(videoKey(cur.id, version), result.blob);
      const entry = { version, at: new Date().toISOString(), ratio: result.ratio, duration: result.duration, ext: result.ext, size: result.blob.size, template: templateById(cur.video.template).name, headline: videoHeadline(cur) };
      persist({ versions: [entry, ...cRef.current.versions], approvedVersion: version, status: 'Ready for Review', step: Math.max(cRef.current.step, 3) });
      setGen({ progress: 1, error: '', running: false });
      go(3, 'review');
    } catch (e) {
      const cancelled = e instanceof DOMException && e.name === 'AbortError';
      persist({ status: before });
      setGen({ progress: 0, error: cancelled ? '' : e instanceof Error ? e.message : 'The video could not be generated.', running: false });
      if (cancelled) toast({ tone: 'info', title: 'Generation cancelled' });
      go(3);
    } finally {
      abort.current = null;
    }
  };

  useEffect(() => () => abort.current?.abort(), []);

  if (!isNew && !stored && draft.id !== id) {
    return (
      <div className="stack mm">
        <h1 className="mm-title">Campaign not found</h1>
        <p className="mm-sub">This campaign isn’t saved in this browser.</p>
        <Link to="/moon" className="btn btn--secondary" style={{ width: 'max-content' }}>
          <ArrowLeft aria-hidden="true" /> Back to Send Me to the Moon
        </Link>
      </div>
    );
  }

  const props: WizardProps = { c, media, saved, update, persist, go, gen, generate, cancelGeneration };
  // A generating screen without a running render (e.g. after a refresh) falls back to the video step
  const effView: View = view === 'generating' && !gen.running ? null : view === 'review' && !c.versions.length ? null : view;
  const titleKey = effView ?? (step <= 3 ? 'setup' : step === 4 ? 'messages' : 'launch');
  const [title, sub] = TITLES[titleKey];
  const current = effView === 'share' || effView === 'done' ? 5 : effView ? 3 : step;

  return (
    <div className="stack mm">
      <div>
        <Link to="/moon" className="link mm-back">
          <ArrowLeft aria-hidden="true" /> Back to Send Me to the Moon
        </Link>
        <h1 className="mm-title">{title}</h1>
        <p className="mm-sub">{sub}</p>
      </div>

      <nav className="mm-steps" aria-label="Campaign steps">
        <ol>
          {STEPS.map((label, i) => {
            const n = i + 1;
            const open = saved ? n <= Math.max(c.step + 1, current) : n === 1;
            const done = c.step >= n && n !== current;
            return (
              <li key={label}>
                <button type="button" className={`mm-step${n === current ? ' is-current' : ''}${done ? ' is-done' : ''}`} aria-current={n === current ? 'step' : undefined} disabled={!open || gen.running} onClick={() => go(n)}>
                  <span className="mm-step__n">{done ? <Check aria-hidden="true" /> : n}</span>
                  {label}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {effView === 'generating' ? (
        <GeneratingView {...props} />
      ) : effView === 'review' ? (
        <ReviewVideoView {...props} />
      ) : effView === 'edit' ? (
        <EditorView {...props} />
      ) : effView === 'share' ? (
        <ShareView {...props} />
      ) : effView === 'done' ? (
        <DoneView {...props} />
      ) : step === 1 ? (
        <BrandStep {...props} />
      ) : step === 2 ? (
        <CanStep {...props} />
      ) : step === 3 ? (
        <VideoStep {...props} />
      ) : step === 4 ? (
        <MessagesStep {...props} />
      ) : (
        <ReviewStep {...props} />
      )}
    </div>
  );
}

/** The bar under each step */
export function StepFooter({ left, children }: { left: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="mm-foot">
      {left}
      <div className="mm-foot__right">{children}</div>
    </div>
  );
}

export const BackButton = ({ onClick }: { onClick: () => void }) => (
  <button type="button" className="mm-btn" onClick={onClick}>
    <ArrowLeft aria-hidden="true" /> Back
  </button>
);

export const NextButton = ({ onClick, children, disabled }: { onClick: () => void; children: React.ReactNode; disabled?: boolean }) => (
  <button type="button" className="btn btn--primary" onClick={onClick} disabled={disabled}>
    {children} <ArrowRight aria-hidden="true" />
  </button>
);

export function PanelHead({ title, step }: { title: string; step?: number }) {
  return (
    <div className="mm-panel__head">
      <h2 className="mm-panel__title">{title}</h2>
      {step && <span className="mm-stepchip">Step {step} of 5</span>}
    </div>
  );
}
