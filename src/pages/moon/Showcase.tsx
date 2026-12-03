import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from '../../components/icons';
import { useStore, type Campaign } from '../../app/store';
import { latestVersion } from '../../lib/moon';
import { RATIOS } from '../../lib/moonVideo';
import { CanPreview, useMoonMedia, usePoster, useVideoUrl, type MoonMedia } from './shared';
import './moon.css';

/** The complete campaign as a visitor would see it: brand, can, video, messages, call to action and milestones */
export function CampaignShowcase({ c, media }: { c: Campaign; media: MoonMedia }) {
  const version = latestVersion(c);
  const video = useVideoUrl(c.id, version?.version);
  const poster = usePoster(media.params, version?.ratio);
  const logo = c.logo ?? media.brand?.logo;
  const m = c.messages;
  return (
    <article className="mm-show" style={{ '--sw': c.can.color } as React.CSSProperties} aria-label={`${c.name} campaign`}>
      <header className="mm-show__brand">
        {logo && <img src={logo} alt="" />}
        <span>{c.brandName || 'Your brand'}</span>
        <em>{c.type}</em>
      </header>
      <div className="mm-show__hero">
        <div>
          <h2>{m.headline || c.name || 'Campaign headline'}</h2>
          <p>{m.description || c.intro}</p>
          {m.welcome && <p className="mm-show__quote">{m.welcome}</p>}
          <span className="mm-msg__cta">{m.cta || 'Join the journey'}</span>
        </div>
        <div className="mm-show__can">
          <CanPreview can={media.can} />
        </div>
      </div>
      <div className="mm-show__video">
        {video.url && version ? (
          <video src={video.url} poster={poster} controls playsInline style={{ aspectRatio: `${RATIOS[version.ratio].w} / ${RATIOS[version.ratio].h}` }} />
        ) : (
          <p className="muted small">{video.loading ? 'Loading video…' : 'No campaign video yet.'}</p>
        )}
      </div>
      {m.promo && <p className="mm-show__promo">{m.promo}</p>}
      {c.milestones.length > 0 && (
        <ol className="mm-show__miles" aria-label="Campaign milestones">
          {c.milestones.map((x, i) => (
            <li key={x.id}>
              <span>{i + 1}</span>
              <strong>{x.title}</strong>
              <small>{x.target || x.description}</small>
            </li>
          ))}
        </ol>
      )}
      {m.closing && <p className="mm-show__end">{m.closing}</p>}
    </article>
  );
}

/** /moon/:id/view — the campaign link */
export function CampaignView() {
  const { id } = useParams();
  const { campaigns } = useStore();
  const c = campaigns.find((x) => x.id === id);
  if (!c) {
    return (
      <div className="stack mm">
        <h1 className="mm-title">Campaign not available</h1>
        <p className="mm-sub">This campaign isn’t saved in this browser. Public campaign pages need hosting and a backend.</p>
        <Link to="/moon" className="btn btn--secondary" style={{ width: 'max-content' }}>
          <ArrowLeft aria-hidden="true" /> Back to Send Me to the Moon
        </Link>
      </div>
    );
  }
  return <ViewBody c={c} />;
}

function ViewBody({ c }: { c: Campaign }) {
  const media = useMoonMedia(c);
  return (
    <div className="stack mm">
      <div className="mm-viewbar">
        <Link to="/moon" className="link mm-back">
          <ArrowLeft aria-hidden="true" /> Back to Send Me to the Moon
        </Link>
        <Link to={`/moon/${c.id}?step=5`} className="mm-btn mm-btn--sm">
          Edit Campaign
        </Link>
      </div>
      <section className="mm-panel">
        <CampaignShowcase c={c} media={media} />
      </section>
    </div>
  );
}
