import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Download, Eye, Info, Mail, MessageSquare, Pencil, Plus } from '../../components/icons';
import { TextArea, TextField } from '../../components/ui/Field';
import { StatusPill } from '../../components/ui/StatusPill';
import { useToast } from '../../components/ui/toastContext';
import type { Campaign, CampaignMessages, Milestone } from '../../app/store';
import { latestVersion, STATUS_TONE } from '../../lib/moon';
import { drawFrame, RATIOS, timeline } from '../../lib/moonVideo';
import { campaignLink, MilestoneModal, saveBlob, slug, usePoster, useVideoUrl, type MoonMedia } from './shared';
import { CampaignShowcase } from './Showcase';
import { BackButton, NextButton, PanelHead, StepFooter, type WizardProps } from './Wizard';

const FIELDS: { key: keyof CampaignMessages; label: string; rows?: number; placeholder: (c: Campaign) => string }[] = [
  { key: 'headline', label: 'Campaign headline', placeholder: (c) => `${c.brandName || 'Your brand'} is going to the Moon` },
  { key: 'description', label: 'Main campaign description', rows: 3, placeholder: () => 'What is happening and why it matters' },
  { key: 'welcome', label: 'Welcome message', rows: 2, placeholder: () => 'Welcome aboard! Every step brings us closer.' },
  { key: 'promo', label: 'Promotional message', rows: 2, placeholder: () => 'Your offer or announcement' },
  { key: 'cta', label: 'Call-to-action text', placeholder: () => 'Join the journey' },
  { key: 'closing', label: 'Completion or closing message', rows: 2, placeholder: () => 'Moon landing achieved. Thank you!' },
];

/* ------------------------------------------------------------------ Step 4 · Messages */

export function MessagesStep({ c, media, update, persist, go }: WizardProps) {
  const toast = useToast();
  const navigate = useNavigate();
  const [dialog, setDialog] = useState<string | null>(null);
  const editing = c.milestones.find((m) => m.id === dialog);
  const setMsg = (key: keyof CampaignMessages, value: string) => update((cur) => ({ messages: { ...cur.messages, [key]: value } }));
  const setMilestones = (milestones: Milestone[], title: string) => {
    persist({ milestones });
    setDialog(null);
    toast({ tone: 'success', title });
  };
  const keep = () => persist({ step: Math.max(c.step, 4) });
  const logo = c.logo ?? media.brand?.logo;

  return (
    <>
      <div className="mm-cols">
        <section className="mm-panel">
          <PanelHead title="Campaign Messages" step={4} />
          <div className="mm-box">
            <div className="form-grid">
              {FIELDS.map((f) =>
                f.rows ? (
                  <TextArea key={f.key} className="span-2" label={f.label} optional rows={f.rows} maxLength={400} value={c.messages[f.key]} placeholder={f.placeholder(c)} onChange={(e) => setMsg(f.key, e.target.value)} />
                ) : (
                  <TextField key={f.key} className="span-2" label={f.label} optional maxLength={80} value={c.messages[f.key]} placeholder={f.placeholder(c)} onChange={(e) => setMsg(f.key, e.target.value)} />
                ),
              )}
            </div>
          </div>

          <div className="mm-box">
            <div className="mm-box__head">
              <h3 className="mm-dot">
                Campaign Milestones <small>(Optional)</small>
              </h3>
              <button type="button" className="mm-btn mm-btn--sm" disabled={c.milestones.length >= 6} onClick={() => setDialog('new')}>
                <Plus aria-hidden="true" /> Add Milestone
              </button>
            </div>
            {c.milestones.length ? (
              <ol className="mm-miles">
                {c.milestones.map((m, i) => (
                  <li key={m.id}>
                    <span>{i + 1}</span>
                    <div>
                      <strong>{m.title}</strong>
                      <small>{[m.target, m.description].filter(Boolean).join(' · ')}</small>
                    </div>
                    <button type="button" className="mm-btn mm-btn--icon" onClick={() => setDialog(m.id)} aria-label={`Edit milestone ${m.title}`}>
                      <Pencil aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="small muted">No milestones yet. Add steps such as Lift-off, Orbit and Moon if your campaign has them.</p>
            )}
          </div>
        </section>

        <aside className="mm-panel mm-side">
          <h2 className="mm-panel__title">Live Preview</h2>
          <div className="mm-msg" style={{ '--sw': c.can.color } as React.CSSProperties}>
            <p className="mm-msg__brand">
              {logo && <img src={logo} alt="" />} {c.brandName || 'Your brand'}
            </p>
            <h3>{c.messages.headline || c.name || 'Campaign headline'}</h3>
            <p>{c.messages.description || c.intro}</p>
            {c.messages.welcome && <p className="mm-msg__quote">{c.messages.welcome}</p>}
            {c.messages.promo && <p>{c.messages.promo}</p>}
            <span className="mm-msg__cta">{c.messages.cta || 'Join the journey'}</span>
            {c.messages.closing && <p className="mm-msg__end">{c.messages.closing}</p>}
          </div>
        </aside>
      </div>

      <StepFooter left={<BackButton onClick={() => go(3, c.versions.length ? 'review' : null)} />}>
        <button
          type="button"
          className="mm-btn"
          onClick={() => {
            keep();
            toast({ tone: 'success', title: 'Messages saved' });
          }}
        >
          Save Messages
        </button>
        <button
          type="button"
          className="mm-btn"
          onClick={() => {
            keep();
            navigate(`/moon/${c.id}/view`);
          }}
        >
          <Eye aria-hidden="true" /> Preview Campaign
        </button>
        <NextButton
          onClick={() => {
            keep();
            go(5);
          }}
        >
          Continue
        </NextButton>
      </StepFooter>

      {dialog === 'new' && <MilestoneModal onClose={() => setDialog(null)} onSave={(m) => setMilestones([...c.milestones, { id: `m${Date.now().toString(36)}`, ...m }], 'Milestone added')} />}
      {editing && (
        <MilestoneModal
          key={editing.id}
          initial={editing}
          onClose={() => setDialog(null)}
          onSave={(m) => setMilestones(c.milestones.map((x) => (x.id === editing.id ? { ...x, ...m } : x)), 'Milestone updated')}
          onRemove={() => setMilestones(c.milestones.filter((x) => x.id !== editing.id), 'Milestone removed')}
        />
      )}
    </>
  );
}

/* ------------------------------------------------------------------ Step 5 · Review */

export function ReviewStep({ c, media, persist, go }: WizardProps) {
  const toast = useToast();
  const missing = [!c.name.trim() && 'a campaign name', !c.brandName.trim() && 'a brand name'].filter(Boolean);
  return (
    <>
      <section className="mm-panel">
        <PanelHead title="Campaign Preview" step={5} />
        <CampaignShowcase c={c} media={media} />
        {!c.versions.length && (
          <p className="mm-note">
            <i aria-hidden="true" /> No video has been generated yet. You can still save and share the campaign, or go back to Video Template to generate one.
          </p>
        )}
      </section>

      <StepFooter
        left={
          <div className="mm-foot__group">
            <button type="button" className="mm-btn" onClick={() => go(1)}>
              <Pencil aria-hidden="true" /> Edit Campaign
            </button>
            <button type="button" className="mm-btn" onClick={() => go(3, c.versions.length ? 'edit' : null)}>
              <Pencil aria-hidden="true" /> Edit Video
            </button>
            <button type="button" className="mm-btn" onClick={() => go(4)}>
              <Pencil aria-hidden="true" /> Edit Messages
            </button>
          </div>
        }
      >
        <button
          type="button"
          className="mm-btn"
          onClick={() => {
            persist({ status: c.versions.length ? 'Ready for Review' : 'Draft' });
            toast({ tone: 'success', title: 'Saved as draft' });
          }}
        >
          Save as Draft
        </button>
        <NextButton
          disabled={missing.length > 0}
          onClick={() => {
            persist({ status: 'Ready to Share', step: 5 });
            go(5, 'share');
          }}
        >
          Continue to Share
        </NextButton>
      </StepFooter>
      {missing.length > 0 && <p className="small muted">Add {missing.join(' and ')} to continue.</p>}
    </>
  );
}

/* ------------------------------------------------------------------ Share & download */

function useShareActions(c: Campaign, media: MoonMedia) {
  const toast = useToast();
  const version = latestVersion(c);
  const video = useVideoUrl(c.id, version?.version);
  const poster = usePoster(media.params, version?.ratio);
  const link = campaignLink(c.id);
  const done = (title: string) => toast({ tone: 'success', title, text: 'Saved to your device — nothing was published.' });

  return {
    version,
    video,
    poster,
    link,
    copy: async () => {
      try {
        await navigator.clipboard.writeText(link);
        toast({ tone: 'success', title: 'Campaign link copied' });
      } catch {
        toast({ tone: 'warning', title: 'Couldn’t copy the link', text: 'Select it and copy manually.' });
      }
    },
    downloadVideo: () => {
      if (!video.blob || !version) return;
      saveBlob(video.blob, `${slug(c.name)}-v${version.version}.${version.ext}`);
      done('Video downloaded');
    },
    downloadThumbnail: () => {
      if (!media.params) return;
      const cv = document.createElement('canvas');
      cv.width = 1280;
      cv.height = 720;
      const tl = timeline(c.video.template, [], c.video.duration);
      drawFrame(cv.getContext('2d')!, 1280, 720, tl.total - 1.2, media.params);
      cv.toBlob((b) => {
        if (!b) return;
        saveBlob(b, `${slug(c.name)}-thumbnail.png`);
        done('Thumbnail downloaded');
      }, 'image/png');
    },
    downloadCan: () => {
      if (!media.can) return;
      const cv = document.createElement('canvas');
      cv.height = 1200;
      cv.width = Math.round(1200 * media.can.aspect);
      cv.getContext('2d')!.drawImage(media.can.image, 0, 0, cv.width, cv.height);
      cv.toBlob((b) => {
        if (!b) return;
        saveBlob(b, `${slug(c.name)}-can.png`);
        done('Can artwork downloaded');
      }, 'image/png');
    },
    downloadCopy: () => {
      const m = c.messages;
      const text = [
        `Campaign: ${c.name}`,
        `Brand: ${c.brandName}`,
        `Link: ${link}`,
        '',
        `Headline: ${m.headline}`,
        `Description: ${m.description || c.intro}`,
        `Welcome: ${m.welcome}`,
        `Promotion: ${m.promo}`,
        `Call to action: ${m.cta}`,
        `Closing: ${m.closing}`,
        '',
        ...c.milestones.map((x, i) => `Milestone ${i + 1}: ${x.title}${x.target ? ` (${x.target})` : ''}`),
      ].join('\n');
      saveBlob(new Blob([text], { type: 'text/plain' }), `${slug(c.name)}-messages.txt`);
      done('Campaign text downloaded');
    },
  };
}

export function ShareView({ c, media, go }: WizardProps) {
  const s = useShareActions(c, media);
  const text = c.messages.headline || c.name;
  const u = encodeURIComponent(s.link);
  const t = encodeURIComponent(text);
  const channels = [
    { name: 'X', href: `https://twitter.com/intent/tweet?url=${u}&text=${t}` },
    { name: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { name: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { name: 'WhatsApp', href: `https://wa.me/?text=${t}%20${u}`, icon: MessageSquare },
    { name: 'Telegram', href: `https://t.me/share/url?url=${u}&text=${t}`, icon: MessageSquare },
    { name: 'Email', href: `mailto:?subject=${t}&body=${t}%0A${u}`, icon: Mail },
  ];

  return (
    <>
      <div className="mm-cols">
        <section className="mm-panel">
          <PanelHead title="Campaign Link" step={5} />
          <div className="mm-box">
            <div className="mm-linkrow">
              <input className="input" readOnly value={s.link} aria-label="Campaign link" onFocus={(e) => e.currentTarget.select()} />
              <button type="button" className="btn btn--primary" onClick={s.copy}>
                Copy Link
              </button>
              <Link to={`/moon/${c.id}/view`} className="mm-btn">
                <Eye aria-hidden="true" /> Open Campaign Preview
              </Link>
            </div>
            <p className="mm-note">
              <i aria-hidden="true" /> This link opens the campaign in this browser only. A public campaign page that others can open needs hosting and a backend, which aren’t connected yet.
            </p>
          </div>

          <div className="mm-box">
            <h3 className="mm-dot">Share Manually</h3>
            <div className="mm-channels">
              {channels.map((ch) => (
                <a key={ch.name} className="mm-btn" href={ch.href} target={ch.href.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer">
                  {ch.icon && <ch.icon aria-hidden="true" />} {ch.name}
                </a>
              ))}
            </div>
            <p className="small muted">Each button opens that service so you can post it yourself. Nothing is published automatically. To share the video itself, download it and attach it.</p>
          </div>

          <div className="mm-box">
            <h3 className="mm-dot">Downloads</h3>
            <div className="mm-downloads">
              <button type="button" className="mm-dl" onClick={s.downloadVideo} disabled={!s.video.blob}>
                <Download aria-hidden="true" />
                <span>
                  <strong>Final Video</strong>
                  <small>{s.version ? `Version ${s.version.version} · ${s.version.ratio} · ${s.version.ext.toUpperCase()}` : 'Generate a video first'}</small>
                </span>
              </button>
              <button type="button" className="mm-dl" onClick={s.downloadThumbnail} disabled={!media.params}>
                <Download aria-hidden="true" />
                <span>
                  <strong>Campaign Thumbnail</strong>
                  <small>PNG · 1280 × 720</small>
                </span>
              </button>
              <button type="button" className="mm-dl" onClick={s.downloadCan} disabled={!media.can}>
                <Download aria-hidden="true" />
                <span>
                  <strong>Can Artwork</strong>
                  <small>PNG, transparent background</small>
                </span>
              </button>
              <button type="button" className="mm-dl" onClick={s.downloadCopy}>
                <Download aria-hidden="true" />
                <span>
                  <strong>Campaign Messages</strong>
                  <small>Text file with link and milestones</small>
                </span>
              </button>
            </div>
            <p className="mm-note">
              <i aria-hidden="true" /> QR code download isn’t available yet: it needs a QR code library to be added to the project.
            </p>
          </div>
        </section>

        <aside className="mm-panel mm-side">
          <h2 className="mm-panel__title">Final Video</h2>
          {s.video.url && s.version ? (
            <video className="mm-side__video" src={s.video.url} poster={s.poster} controls playsInline style={{ aspectRatio: `${RATIOS[s.version.ratio].w} / ${RATIOS[s.version.ratio].h}` }} />
          ) : (
            <p className="muted small">{s.video.loading ? 'Loading video…' : 'No video file yet.'}</p>
          )}
          <p className="small muted">
            <Info aria-hidden="true" className="mm-inline" /> Downloading or copying the link does not mark the campaign as published.
          </p>
        </aside>
      </div>

      <StepFooter left={<BackButton onClick={() => go(5)} />}>
        <NextButton onClick={() => go(5, 'done')}>Finish</NextButton>
      </StepFooter>
    </>
  );
}

/* ------------------------------------------------------------------ Campaign ready */

export function DoneView({ c, media, go }: WizardProps) {
  const s = useShareActions(c, media);
  return (
    <section className="mm-panel mm-done">
      <span className="mm-done__icon" aria-hidden="true">
        <CheckCircle2 />
      </span>
      <h2 className="mm-done__title">Your campaign is ready</h2>
      <p className="muted">It’s saved under My Campaigns. Share it whenever you like.</p>
      <div className="mm-done__video">
        {s.video.url && s.version ? (
          <video src={s.video.url} poster={s.poster} controls playsInline style={{ aspectRatio: `${RATIOS[s.version.ratio].w} / ${RATIOS[s.version.ratio].h}` }} />
        ) : (
          <img src={c.productImage ?? '/moon/campaign-hero.webp'} alt="" />
        )}
      </div>
      <p className="mm-done__name">
        {c.name} <StatusPill tone={STATUS_TONE[c.status]}>{c.status}</StatusPill>
      </p>
      <p className="muted small">{c.brandName}</p>
      <input className="input mm-done__link" readOnly value={s.link} aria-label="Campaign link" onFocus={(e) => e.currentTarget.select()} />
      <div className="mm-actions mm-actions--center mm-actions--wrap">
        <Link to={`/moon/${c.id}/view`} className="btn btn--primary">
          View Campaign <ArrowRight aria-hidden="true" />
        </Link>
        <button type="button" className="mm-btn" onClick={s.copy}>
          Copy Campaign Link
        </button>
        <button type="button" className="mm-btn" onClick={s.downloadVideo} disabled={!s.video.blob}>
          <Download aria-hidden="true" /> Download Video
        </button>
        <button type="button" className="mm-btn" onClick={() => go(5, 'share')}>
          Share options
        </button>
        <Link to="/moon" className="mm-btn">
          Back to My Campaigns
        </Link>
      </div>
    </section>
  );
}
