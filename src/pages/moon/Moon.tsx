import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Download, Info, Plus, Rocket, Trash2 } from '../../components/icons';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Modal } from '../../components/ui/Modal';
import { MoreMenu } from '../../components/ui/MoreMenu';
import { SelectField } from '../../components/ui/Field';
import { StatusPill } from '../../components/ui/StatusPill';
import { useToast } from '../../components/ui/toastContext';
import { useStore, type Campaign, type CampaignStatus } from '../../app/store';
import { latestVersion, progressPct, STATUS_TONE, TEMPLATE_ART } from '../../lib/moon';
import { deleteVideo, getVideo, videoKey } from '../../lib/videoStore';
import { campaignLink, FIGMA_ART, saveBlob, slug } from './shared';
import { TemplateGrid } from './Templates';
import './moon.css';

const VideoIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <rect x="3" y="6.5" width="13" height="11" rx="2.5" />
    <path d="M16 10.5l5-3v9l-5-3" />
  </svg>
);
const LinkIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
    <path d="M10 14a4 4 0 005.7 0l2.8-2.8a4 4 0 00-5.7-5.7L11.5 7" />
    <path d="M14 10a4 4 0 00-5.7 0l-2.8 2.8a4 4 0 005.7 5.7L12.5 17" />
  </svg>
);

/** Banner video: plays muted on a loop, with pause and sound buttons; the rocket artwork is its poster */
function HeroMedia() {
  const ref = useRef<HTMLVideoElement>(null);
  const [auto] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  return (
    <div className="mm-hero__media">
      <video ref={ref} className="mm-hero__video" src={FIGMA_ART.video} poster="/moon/campaign-hero.webp" autoPlay={auto} muted={muted} loop playsInline preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} aria-label="Send Me to the Moon campaign video" />
      <div className="mm-hero__ctrl">
        <button type="button" onClick={() => (ref.current?.paused ? ref.current.play() : ref.current?.pause())} aria-label={playing ? 'Pause video' : 'Play video'}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={playing ? 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z' : 'M8 5v14l11-7z'} fill="currentColor" />
          </svg>
        </button>
        <button type="button" onClick={() => setMuted((m) => !m)} aria-label={muted ? 'Turn sound on' : 'Turn sound off'} aria-pressed={!muted}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 9.5h3l4.5-4v13l-4.5-4H5z" />
            <path d={muted ? 'M16 9.5l5 5M21 9.5l-5 5' : 'M16 9a4.5 4.5 0 010 6M18.5 6.5a8 8 0 010 11'} />
          </svg>
        </button>
      </div>
    </div>
  );
}

type Filter = 'all' | CampaignStatus;

/** Send Me to the Moon — home: the campaign workspace banner and My Campaigns */
export function Moon() {
  const { campaigns, removeCampaign, subscription } = useStore();
  const navigate = useNavigate();
  const toast = useToast();
  const [templates, setTemplates] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');
  const [deleting, setDeleting] = useState<Campaign | null>(null);
  const shown = campaigns.filter((c) => filter === 'all' || c.status === filter);

  const download = async (c: Campaign) => {
    const v = latestVersion(c);
    const blob = v ? await getVideo(videoKey(c.id, v.version)).catch(() => undefined) : undefined;
    if (!v || !blob) return toast({ tone: 'warning', title: 'No video to download', text: 'Generate the video again from the campaign.' });
    saveBlob(blob, `${slug(c.name)}-v${v.version}.${v.ext}`);
    toast({ tone: 'success', title: 'Video downloaded', text: 'Saved to your device — nothing was published.' });
  };

  const copy = async (c: Campaign) => {
    try {
      await navigator.clipboard.writeText(campaignLink(c.id));
      toast({ tone: 'success', title: 'Campaign link copied' });
    } catch {
      toast({ tone: 'warning', title: 'Couldn’t copy the link' });
    }
  };

  return (
    <div className="stack mm">
      <header className="mm-head">
        <div>
          <h1 className="mm-title">Send Me to the Moon</h1>
          <p className="mm-sub">A dedicated space for ideas, custom campaign milestones, &amp; progress updates.</p>
        </div>
        <button type="button" className="mm-btn" onClick={() => setTemplates(true)}>
          <VideoIcon /> Explore Video Templates
        </button>
      </header>

      {subscription.status === 'cancelled' && (
        <p className="mm-note" role="status">
          <Info aria-hidden="true" /> Your subscription is cancelled. Send Me to the Moon stays available until the end of the current subscription period.
        </p>
      )}

      <section className="mm-hero">
        <div className="mm-hero__body">
          <span className="mm-badge">
            <Rocket aria-hidden="true" /> Campaign Workspace
          </span>
          <h2 className="mm-hero__title">
            Turn Your <span>Beverage Brand</span> Into A Campaign That Goes Further.
          </h2>
          <p className="mm-hero__text">Customize your product, create branded promotional videos, set campaign milestones, and prepare content to share</p>
          <span className="mm-hero__rule" />
          <div className="mm-hero__cta">
            <Link to="/moon/new" className="btn btn--primary">
              <Plus aria-hidden="true" /> Create Campaign
            </Link>
            <button type="button" className="mm-btn" onClick={() => setTemplates(true)}>
              <VideoIcon /> Video Templates
            </button>
          </div>
        </div>
        <HeroMedia />
      </section>

      <section className="mm-panel mm-list" aria-labelledby="my-title">
        <div className="mm-list__head">
          <h2 id="my-title" className="mm-panel__title">
            My Campaigns
          </h2>
          {campaigns.length > 0 && (
            <SelectField
              className="mm-filter"
              label="Filter campaigns"
              value={filter}
              onChange={(e) => setFilter(e.target.value as Filter)}
              options={[{ value: 'all', label: 'All Campaigns' }, ...(['Draft', 'Ready for Review', 'Ready to Share'] as CampaignStatus[]).map((s) => ({ value: s, label: s }))]}
            />
          )}
        </div>

        {!campaigns.length ? (
          <div className="mm-empty">
            <img src="/moon/figma/empty-art.webp" alt="" />
            <p className="mm-empty__title">No Campaigns Yet</p>
            <p className="mm-empty__text">Your next big campaign starts here. Create your first campaign and bring your beverage brand to life.</p>
            <Link to="/moon/new" className="btn btn--primary">
              <Plus aria-hidden="true" /> Create Your First Campaign
            </Link>
          </div>
        ) : !shown.length ? (
          <p className="muted mm-none">No campaigns with this status.</p>
        ) : (
          <ul className="mm-cards">
            {shown.map((c) => {
              const ready = c.status === 'Ready to Share' || c.status === 'Active';
              return (
                <li key={c.id} className="mm-card">
                  <img className={`mm-card__img${c.video.template === 'journey' ? ' is-contain' : ''}`} src={TEMPLATE_ART[c.video.template]} alt="" />
                  <div className="mm-card__row">
                    <p className="mm-card__name">{c.name || 'Untitled campaign'}</p>
                    <StatusPill tone={STATUS_TONE[c.status]}>{c.status}</StatusPill>
                    <MoreMenu
                      label={`More actions for ${c.name || 'campaign'}`}
                      items={[{ label: 'Delete campaign', icon: <Trash2 aria-hidden="true" />, danger: true, onSelect: () => setDeleting(c) }]}
                    />
                  </div>
                  {ready ? (
                    <>
                      <p className="mm-card__meta">
                        {c.brandName} · Updated {new Date(c.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                      <div className="mm-card__actions">
                        <button type="button" className="mm-btn mm-btn--icon" onClick={() => download(c)} aria-label="Download video" disabled={!c.versions.length}>
                          <Download aria-hidden="true" />
                        </button>
                        <button type="button" className="mm-btn mm-btn--icon" onClick={() => copy(c)} aria-label="Copy campaign link">
                          <LinkIcon />
                        </button>
                        <Link to={`/moon/${c.id}/view`} className="mm-btn mm-btn--grow">
                          View Campaign <ArrowRight aria-hidden="true" />
                        </Link>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="mm-card__progress">
                        <span>Campaign setup progress</span>
                        <span>{progressPct(c)}%</span>
                      </div>
                      <span className="mm-meter" role="progressbar" aria-valuenow={progressPct(c)} aria-valuemin={0} aria-valuemax={100}>
                        <span style={{ width: `${progressPct(c)}%` }} />
                      </span>
                      <div className="mm-card__actions">
                        <button type="button" className="mm-btn mm-btn--grow" onClick={() => navigate(c.status === 'Ready for Review' ? `/moon/${c.id}?step=3&view=review` : `/moon/${c.id}?step=${Math.min(5, c.step + 1)}`)}>
                          {c.status === 'Ready for Review' ? 'Review Video' : 'Continue Draft'} <ArrowRight aria-hidden="true" />
                        </button>
                      </div>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {templates && (
        <Modal open onClose={() => setTemplates(false)} size="xl" title="Video Templates" subtitle="Preview a template, or pick one to start a new campaign.">
          <TemplateGrid
            onSelect={(id) => {
              setTemplates(false);
              navigate(`/moon/new?template=${id}`);
            }}
          />
        </Modal>
      )}

      <ConfirmModal
        open={!!deleting}
        title={`Delete “${deleting?.name || 'Untitled campaign'}”?`}
        text="This removes the campaign, its messages, milestones and generated videos from this browser. This can’t be undone."
        confirmLabel="Delete Campaign"
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return;
          deleting.versions.forEach((v) => deleteVideo(videoKey(deleting.id, v.version)).catch(() => undefined));
          removeCampaign(deleting.id);
          toast({ tone: 'success', title: 'Campaign deleted' });
        }}
      />
    </div>
  );
}
