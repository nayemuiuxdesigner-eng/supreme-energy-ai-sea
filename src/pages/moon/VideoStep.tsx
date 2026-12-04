import { useRef, useState } from 'react';
import { ArrowRight, Check, Download, Info, Pencil, RefreshCw, Sparkles } from '../../components/icons';
import { FormAlert, Segmented } from '../../components/ui/Misc';
import { Modal } from '../../components/ui/Modal';
import { SelectField, TextArea, TextField } from '../../components/ui/Field';
import { StatusPill } from '../../components/ui/StatusPill';
import { useToast } from '../../components/ui/toastContext';
import type { Campaign, VideoSettings, VideoTemplateId } from '../../app/store';
import { DURATIONS, STATUS_TONE, TEMPLATE_VIDEOS, videoHeadline } from '../../lib/moon';
import { CAN_COLORS, CAN_TEMPLATES, pickMime, RATIO_IDS, RATIOS, templateById, VIDEO_TEMPLATES, type RatioId } from '../../lib/moonVideo';
import { CanPreview, formatTime, saveBlob, slug, usePoster, useVideoUrl, VideoPlayer, type MoonMedia } from './shared';
import { Swatches } from './SetupSteps';
import { TemplateGrid } from './Templates';
import { BackButton, NextButton, PanelHead, StepFooter, type WizardProps } from './Wizard';

const formatOptions = RATIO_IDS.map((id) => ({ value: id, label: `${RATIOS[id].label} · ${id}` }));
const durationOptions = DURATIONS.map((d) => ({ value: String(d), label: `${d} seconds` }));

/** Builds a starting prompt from the campaign details (a writing helper — not an AI service) */
function draftPrompt(c: Campaign) {
  const brand = c.can.brandName || c.brandName || 'our brand';
  const tpl = templateById(c.video.template);
  return `Create a ${c.video.duration}-second ${c.type.toLowerCase()} video for ${brand}. Style: ${tpl.name} — ${tpl.description} Show the ${c.can.template} can in colour ${c.can.color.toUpperCase()} with the brand logo. Headline: “${c.video.headline}”.${c.can.tagline ? ` Tagline: “${c.can.tagline}”.` : ''} Cinematic lighting, moon backdrop, energetic mood.`.slice(0, 1000);
}

/** The campaign settings every generated video is built from, with or without a prompt */
function campaignSettings(c: Campaign, media: MoonMedia): [string, string][] {
  const colour = CAN_COLORS.find((x) => x.hex === c.can.color.toLowerCase())?.name ?? c.can.color.toUpperCase();
  const can = CAN_TEMPLATES.find((x) => x.id === c.can.template)?.name ?? c.can.template;
  return [
    ['Campaign', [c.name.trim(), c.type].filter(Boolean).join(' · ')],
    ['Brand', c.can.brandName || c.brandName || media.brand?.name || 'Not named yet'],
    ['Product', media.product?.name ?? 'No catalogue product selected'],
    ['Can', `${can} · ${colour}${c.can.usePhoto ? ' · product photo' : ''}`],
    ['Template', templateById(c.video.template).name],
    ['Headline', videoHeadline(c)],
    ['Output', `${RATIOS[c.video.format].label} (${c.video.format}) · ${c.video.duration} seconds`],
  ];
}

/** What the video does when no prompt is written */
function defaultDirection(c: Campaign, media: MoonMedia) {
  const brand = c.can.brandName || c.brandName || media.brand?.name || 'your brand';
  return `${c.type} video for ${brand}${media.product ? `, featuring ${media.product.name}` : ''}. ${templateById(c.video.template).description} Uses your can design, logo and headline.`;
}

/* ------------------------------------------------------------------ Step 3 · Video Template */

export function VideoStep({ c, media, update, persist, go, gen, generate }: WizardProps) {
  const [device, setDevice] = useState<'wide' | 'tall'>(c.video.format === '9:16' || c.video.format === '4:5' ? 'tall' : 'wide');
  const [aiNotice, setAiNotice] = useState(false);
  const setVideo = (p: Partial<VideoSettings>) => update((cur) => ({ video: { ...cur.video, ...p } }));
  const promptTab = c.video.approach === 'prompt';
  const customPrompt = c.video.prompt.trim();
  // The preview screen is 16:9 (desktop) or 9:16 (mobile). Square and 4:5 videos keep their own shape inside it.
  const screenRatio: RatioId = device === 'tall' ? '9:16' : '16:9';
  const previewRatio: RatioId = c.video.format === '1:1' || c.video.format === '4:5' ? c.video.format : screenRatio;

  // No prompt (or the Video Template tab): render straight away from the campaign settings.
  // A written prompt needs an AI video service, which is not connected, so nothing is rendered from it.
  const onGenerate = () => (promptTab && customPrompt ? setAiNotice(true) : generate());
  const [shown, setShown] = useState<'template' | 'mine'>('template');
  const templateVideo = TEMPLATE_VIDEOS[c.video.template];

  const customization = (
    <div className="mm-box">
      <h3 className="mm-dot">Template Customization</h3>
      <hr className="mm-rule" />
      <div className="mm-custom">
        <TextField label="Video Headline" value={c.video.headline} maxLength={60} placeholder={videoHeadline({ ...c, video: { ...c.video, headline: '' } })} onChange={(e) => setVideo({ headline: e.target.value })} />
        <SelectField label="Video Format" value={c.video.format} onChange={(e) => { const f = e.target.value as RatioId; setVideo({ format: f }); setDevice(f === '9:16' || f === '4:5' ? 'tall' : 'wide'); }} options={formatOptions} />
        <SelectField label="Video Duration" value={String(c.video.duration)} onChange={(e) => setVideo({ duration: Number(e.target.value) })} options={durationOptions} />
      </div>
    </div>
  );

  return (
    <>
      <div className="mm-cols">
        <section className="mm-panel">
          <PanelHead title="Choose a Video Template" step={3} />

          <Segmented<VideoSettings['approach']>
            label="Creative approach"
            value={c.video.approach}
            onChange={(approach) => setVideo({ approach })}
            options={[
              { value: 'template', label: 'Video Template' },
              { value: 'prompt', label: 'Custom AI Prompt' },
            ]}
          />

          {promptTab ? (
            <>
              <div className="mm-box">
                <div className="mm-box__head">
                  <h3 className="mm-dot">Custom AI Prompt</h3>
                  <span className="mm-ai">
                    <Sparkles aria-hidden="true" /> AI service not connected
                  </span>
                </div>
                <hr className="mm-rule" />
                <p className="mm-note">
                  <i aria-hidden="true" /> No prompt needed. You can generate your video directly using your selected brand and template.
                </p>
                <TextArea label="AI Prompt" optional rows={4} maxLength={1000} value={c.video.prompt} onChange={(e) => setVideo({ prompt: e.target.value })} placeholder="Describe your video idea (optional). Leave empty to use our default creative direction." hint={`${c.video.prompt.length}/1,000`} />
                <div className="mm-box__row mm-box__row--end">
                  {c.video.prompt && (
                    <button type="button" className="mm-btn mm-btn--sm" onClick={() => setVideo({ prompt: '' })}>
                      Clear prompt
                    </button>
                  )}
                  <button type="button" className="mm-btn mm-btn--sm" onClick={() => setVideo({ prompt: draftPrompt(c) })}>
                    <Pencil aria-hidden="true" /> Help me write a prompt
                  </button>
                </div>
              </div>

              <div className="mm-box">
                <h3 className="mm-dot">{customPrompt ? 'Custom Direction' : 'Default Creative Direction'}</h3>
                <hr className="mm-rule" />
                <p className="mm-direction" aria-live="polite">
                  {customPrompt ? 'Your prompt is saved with the campaign. Generating from it needs an AI video service that is not connected yet.' : defaultDirection(c, media)}
                </p>
                <dl className="mm-kv">
                  {campaignSettings(c, media).map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              {customization}
            </>
          ) : (
            <>
              <TemplateGrid
                selected={c.video.template}
                onSelect={(template) => {
                  setVideo({ template });
                  setShown('template');
                }}
              />

              {customization}

              <div className="mm-box">
                <div className="mm-box__row">
                  <h3 className="mm-dot">Customize With AI Prompt <small>(Optional)</small></h3>
                  <button type="button" className="mm-btn mm-btn--sm" onClick={() => setVideo({ approach: 'prompt' })}>
                    <Sparkles aria-hidden="true" /> Open Custom AI Prompt
                  </button>
                </div>
                <p className="mm-note">
                  <i aria-hidden="true" /> No prompt needed. You can generate your video directly using your selected brand and template.
                </p>
              </div>
            </>
          )}

          {!pickMime() && (
            <FormAlert tone="error" title="This browser cannot create video files">
              Open the campaign in a current version of Chrome, Edge or Firefox to generate your video.
            </FormAlert>
          )}

          {gen.error && (
            <FormAlert tone="error" title="The video could not be generated">
              {gen.error}
            </FormAlert>
          )}

          <div className="mm-actions mm-actions--wrap mm-actions--gen">
            {c.versions.length > 0 && (
              <button type="button" className="mm-btn" onClick={() => go(3, 'review')}>
                View generated video
              </button>
            )}
            <button type="button" className="btn btn--primary" onClick={onGenerate} disabled={!media.params || gen.running || !pickMime()}>
              Generate Video <Sparkles aria-hidden="true" />
            </button>
          </div>
        </section>

        <aside className="mm-panel mm-side">
          <div className="mm-side__head">
            <h2 className="mm-panel__title">Video Preview</h2>
            <div className="mm-devices" role="radiogroup" aria-label="Preview device">
              <button type="button" role="radio" aria-checked={device === 'wide'} className={device === 'wide' ? 'is-active' : ''} onClick={() => setDevice('wide')} aria-label="Desktop preview" title="Desktop preview (16:9)">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3" y="4.5" width="18" height="12" rx="2" /><path d="M9 20h6M12 16.5V20" /></svg>
              </button>
              <button type="button" role="radio" aria-checked={device === 'tall'} className={device === 'tall' ? 'is-active' : ''} onClick={() => setDevice('tall')} aria-label="Mobile preview" title="Mobile preview (9:16)">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="7" y="3" width="10" height="18" rx="2.5" /></svg>
              </button>
            </div>
          </div>
          <Segmented<'template' | 'mine'>
            label="Preview source"
            value={shown}
            onChange={setShown}
            options={[
              { value: 'template', label: 'Template video' },
              { value: 'mine', label: 'Your version' },
            ]}
          />
          {/* Switching device only restyles this wrapper, so the video keeps playing from where it was */}
          <div className={`mm-screen is-${device}`}>
            <div className="mm-screen__device">
              {shown === 'template' ? (
                <video key={templateVideo.src} className="mm-sample" src={templateVideo.src} poster={templateVideo.poster} controls muted loop playsInline preload="none" />
              ) : media.params ? (
                <VideoPlayer params={media.params} ratio={previewRatio} fill />
              ) : (
                <p className="muted">{media.error || 'Preparing your can…'}</p>
              )}
            </div>
          </div>
          <p className="small muted">Selected: {templateById(c.video.template).name}</p>
          <p className="small muted">{shown === 'template' ? 'The original template video. Generate Video draws your version with your own can and headline.' : previewRatio === c.video.format ? 'A live preview of what Generate Video will create.' : `Previewed in ${previewRatio}. Generate Video creates the file in your selected Video Format (${c.video.format}).`}</p>
        </aside>
      </div>

      <StepFooter left={<BackButton onClick={() => go(2)} />}>
        <NextButton
          onClick={() => {
            persist({ step: Math.max(c.step, 3) });
            go(4);
          }}
        >
          Save &amp; Next
        </NextButton>
      </StepFooter>

      {aiNotice && (
        <Modal
          open
          onClose={() => setAiNotice(false)}
          title="AI video generation isn’t connected"
          subtitle="Nothing was generated from your prompt"
          footer={
            <>
              <button type="button" className="btn btn--secondary" onClick={() => setAiNotice(false)}>
                Keep editing
              </button>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  setAiNotice(false);
                  generate();
                }}
              >
                Generate without the prompt
              </button>
            </>
          }
        >
          <p className="muted">
            Creating a video from a written prompt needs an AI video generation API, with a backend that holds its API key and returns the finished file. Neither is connected to this platform yet.
          </p>
          <p className="mm-quote">{customPrompt}</p>
          <p className="muted">
            Your prompt stays saved with the campaign. You can generate a video now with the default creative direction: the “{templateById(c.video.template).name}” template with your brand, can, logo and headline. The prompt will not affect that video.
          </p>
        </Modal>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ Generating */

const STATUSES = ['Preparing campaign assets', 'Applying brand identity', 'Generating video scenes', 'Rendering final video', 'Video ready'];

export function GeneratingView({ c, media, gen, cancelGeneration }: WizardProps) {
  const p = gen.progress;
  const at = p >= 1 ? 4 : p >= 0.8 ? 3 : p >= 0.12 ? 2 : p >= 0.03 ? 1 : 0;
  return (
    <section className="mm-panel mm-gen" aria-live="polite">
      <div className="mm-gen__art" style={{ '--sw': c.can.color } as React.CSSProperties}>
        <span className="mm-gen__ring" aria-hidden="true" />
        <CanPreview can={media.can} className="mm-gen__can" />
      </div>
      <h2 className="mm-gen__title">{STATUSES[at]}…</h2>
      <p className="mm-gen__sub">
        “{templateById(c.video.template).name}” · {c.video.duration} seconds · {RATIOS[c.video.format].label} ({c.video.format})
      </p>
      <div className="mm-gen__bar">
        <span className="mm-meter" role="progressbar" aria-valuenow={Math.round(p * 100)} aria-valuemin={0} aria-valuemax={100}>
          <span style={{ width: `${p * 100}%` }} />
        </span>
        <strong>{Math.round(p * 100)}%</strong>
      </div>
      <ol className="mm-gen__list">
        {STATUSES.map((s, i) => (
          <li key={s} className={i < at ? 'is-done' : i === at ? 'is-now' : ''}>
            <span>{i < at ? <Check aria-hidden="true" /> : i + 1}</span>
            {s}
          </li>
        ))}
      </ol>
      <p className="small muted">
        <Info aria-hidden="true" className="mm-inline" /> The video is rendered in this browser from the template, so it takes about as long as the video plays. Please keep this tab open.
      </p>
      <button type="button" className="mm-btn" onClick={cancelGeneration}>
        Cancel
      </button>
    </section>
  );
}

/* ------------------------------------------------------------------ Generated video review */

export function ReviewVideoView({ c, media, update, persist, go, generate }: WizardProps) {
  const toast = useToast();
  const selected = c.versions.find((v) => v.version === c.approvedVersion) ?? c.versions[0];
  const video = useVideoUrl(c.id, selected.version);
  const poster = usePoster(media.params, selected.ratio);

  return (
    <>
      <div className="mm-cols">
        <section className="mm-panel">
          <PanelHead title={`Version ${selected.version}`} step={3} />
          <div className="mm-video">
            {video.url ? (
              <video key={video.url} src={video.url} poster={poster} controls playsInline style={{ aspectRatio: `${RATIOS[selected.ratio].w} / ${RATIOS[selected.ratio].h}` }} />
            ) : (
              <p className="muted">{video.loading ? 'Loading video…' : 'This video file is no longer stored in this browser. Regenerate it to watch or download it.'}</p>
            )}
          </div>
          <div className="mm-actions mm-actions--wrap">
            <button
              type="button"
              className="mm-btn"
              onClick={() => {
                persist({ status: 'Editing' });
                go(3, 'edit');
              }}
            >
              <Pencil aria-hidden="true" /> Edit Video
            </button>
            <button type="button" className="mm-btn" onClick={generate} disabled={!media.params}>
              <RefreshCw aria-hidden="true" /> Regenerate Video
            </button>
            <button
              type="button"
              className="mm-btn"
              disabled={!video.blob}
              onClick={() => {
                saveBlob(video.blob!, `${slug(c.name)}-v${selected.version}.${selected.ext}`);
                toast({ tone: 'success', title: 'Video downloaded', text: 'Saved to your device — nothing was published.' });
              }}
            >
              <Download aria-hidden="true" /> Download Video
            </button>
          </div>
        </section>

        <aside className="mm-panel mm-side">
          <h2 className="mm-panel__title">Video Details</h2>
          <dl className="mm-kv">
            <div><dt>Status</dt><dd><StatusPill tone={STATUS_TONE[c.status]}>{c.status}</StatusPill></dd></div>
            <div><dt>Duration</dt><dd>{formatTime(selected.duration)}</dd></div>
            <div><dt>Format</dt><dd>{RATIOS[selected.ratio].label} ({selected.ratio}) · {selected.ext.toUpperCase()}</dd></div>
            <div><dt>Template</dt><dd>{selected.template}</dd></div>
            <div><dt>Headline</dt><dd>{selected.headline}</dd></div>
            <div><dt>Brand</dt><dd>{c.brandName || '—'}</dd></div>
            <div><dt>Product</dt><dd>{media.product?.name ?? `${c.can.template[0].toUpperCase()}${c.can.template.slice(1)} can`}</dd></div>
          </dl>
          {c.versions.length > 1 && (
            <>
              <h3 className="mm-dot">Versions</h3>
              <ul className="mm-versions">
                {c.versions.map((v) => (
                  <li key={v.version}>
                    <button type="button" className={v.version === selected.version ? 'is-active' : ''} onClick={() => update({ approvedVersion: v.version })}>
                      <strong>Version {v.version}</strong>
                      <span>{v.template} · {v.ratio} · {formatTime(v.duration)}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="small muted">The selected version is the one used in your campaign.</p>
            </>
          )}
        </aside>
      </div>

      <StepFooter left={<BackButton onClick={() => go(3)} />}>
        <button
          type="button"
          className="btn btn--primary"
          onClick={() => {
            persist({ approvedVersion: selected.version, step: Math.max(c.step, 3) });
            go(4);
          }}
        >
          Continue to Campaign Messages <ArrowRight aria-hidden="true" />
        </button>
      </StepFooter>
    </>
  );
}

/* ------------------------------------------------------------------ Video editor */

export function EditorView({ c, media, update, persist, go, generate }: WizardProps) {
  const toast = useToast();
  const original = useRef({ video: c.video, can: c.can });
  const [replay, setReplay] = useState(0);
  const setVideo = (p: Partial<VideoSettings>) => update((cur) => ({ video: { ...cur.video, ...p } }));
  const dirty = JSON.stringify(original.current) !== JSON.stringify({ video: c.video, can: c.can });
  const back = () => go(3, c.versions.length ? 'review' : null);

  return (
    <>
      <div className="mm-cols mm-cols--editor">
        <section className="mm-panel">
          <div className="mm-panel__head">
            <h2 className="mm-panel__title">Preview</h2>
            <button type="button" className="mm-btn mm-btn--sm" onClick={() => setReplay((n) => n + 1)}>
              <RefreshCw aria-hidden="true" /> Preview Changes
            </button>
          </div>
          <div className="mm-video mm-video--live">{media.params ? <VideoPlayer key={replay} params={media.params} ratio={c.video.format} /> : <p className="muted">{media.error || 'Preparing…'}</p>}</div>
          <p className="small muted">This is a live preview of your edits. Use Regenerate Video to create the new file; earlier versions are kept.</p>
        </section>

        <aside className="mm-panel mm-side">
          <h2 className="mm-panel__title">Creative Editing</h2>
          <div className="form-grid">
            <TextField className="span-2" label="Headline" value={c.video.headline} maxLength={60} onChange={(e) => setVideo({ headline: e.target.value })} />
            <TextField className="span-2" label="Text overlay (tagline)" value={c.can.tagline} maxLength={40} onChange={(e) => update((cur) => ({ can: { ...cur.can, tagline: e.target.value } }))} />
            <SelectField className="span-2" label="Video Template" value={c.video.template} onChange={(e) => setVideo({ template: e.target.value as VideoTemplateId })} options={VIDEO_TEMPLATES.map((t) => ({ value: t.id, label: t.name, }))} />
            <SelectField label="Format" value={c.video.format} onChange={(e) => setVideo({ format: e.target.value as RatioId })} options={formatOptions} />
            <SelectField label="Duration" value={String(c.video.duration)} onChange={(e) => setVideo({ duration: Number(e.target.value) })} options={durationOptions} />
            <div className="span-2">
              <p className="field__label">Brand logo placement (title card)</p>
              <Segmented<VideoSettings['logoPosition']>
                label="Logo placement"
                value={c.video.logoPosition}
                onChange={(logoPosition) => setVideo({ logoPosition })}
                options={[
                  { value: 'top', label: 'Top' },
                  { value: 'center', label: 'Middle' },
                  { value: 'bottom', label: 'Lower' },
                ]}
              />
            </div>
            <div className="span-2">
              <p className="field__label">Can colour (also sets the effects colour)</p>
              <Swatches value={c.can.color} onChange={(color) => update((cur) => ({ can: { ...cur.can, color } }))} />
            </div>
            <TextArea className="span-2" label="AI Prompt" optional rows={3} maxLength={1000} value={c.video.prompt} onChange={(e) => setVideo({ prompt: e.target.value })} hint="Saved with the campaign for an AI video service — it does not change the generated video." />
          </div>
          <img className="mm-side__art" src={TEMPLATE_VIDEOS[c.video.template].poster} alt="" />
        </aside>
      </div>

      <StepFooter
        left={
          <button
            type="button"
            className="mm-btn"
            onClick={() => {
              persist({ video: original.current.video, can: original.current.can, status: c.versions.length ? 'Ready for Review' : 'Draft' });
              back();
            }}
          >
            Cancel Editing
          </button>
        }
      >
        <button
          type="button"
          className="mm-btn"
          disabled={!dirty}
          onClick={() => {
            persist({ status: c.versions.length ? 'Ready for Review' : 'Draft' });
            original.current = { video: c.video, can: c.can };
            toast({ tone: 'success', title: 'Changes saved', text: 'Regenerate the video to apply them to the file.' });
            back();
          }}
        >
          Save Changes
        </button>
        <button type="button" className="btn btn--primary" onClick={generate} disabled={!media.params}>
          Regenerate Video <Sparkles aria-hidden="true" />
        </button>
      </StepFooter>
    </>
  );
}
