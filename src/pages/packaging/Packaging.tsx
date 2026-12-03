import { PageHeader } from '../../components/ui/PageHeader';
import { Rocket } from '../../components/icons';
import './packaging.css';

/** Phase 2 placeholder — intentionally has no functional packaging controls. Layout and artwork follow the Figma "Packaging & Labels" frame. */
export function Packaging() {
  return (
    <div className="stack">
      <PageHeader title="Packaging & Labels" description="Manage product packaging, label designs, and print-ready assets." />

      <section className="pk-soon" aria-labelledby="pk-title">
        <p className="pk-soon__kicker" aria-hidden="true">
          COMING SOON
        </p>
        <div className="pk-soon__art" aria-hidden="true">
          <img className="pk-soon__stage" src="/packaging/hero-stage.png" alt="" draggable={false} />
          <img className="pk-soon__can" src="/packaging/hero-can.png" alt="" draggable={false} />
        </div>
        <p className="pk-soon__pill">
          <Rocket aria-hidden="true" /> Coming Soon
        </p>
        <h2 id="pk-title" className="pk-soon__title">
          Packaging &amp; Labels is <span>Coming Soon</span>
        </h2>
        <p className="pk-soon__text">
          We’re working on a powerful design and packaging workspace to help you create labels, manage packaging, and prepare print-ready
          assets.
        </p>
        <span className="pk-soon__line" aria-hidden="true" />
      </section>
    </div>
  );
}
