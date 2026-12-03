import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from '../../components/icons';
import { PageHeader } from '../../components/ui/PageHeader';
import { useStore } from '../../app/store';

/** The market named in the URL (/compliance/:code/...) */
export function useMarket() {
  const { code } = useParams();
  const { markets } = useStore();
  return markets.find((m) => m.code === code);
}

export function NoMarket() {
  return (
    <div className="stack">
      <PageHeader title="Market Not Found" description="This market doesn’t exist in your workspace." />
      <Link to="/compliance" className="btn btn--secondary" style={{ width: 'max-content' }}>
        <ArrowLeft aria-hidden="true" /> Back to Markets
      </Link>
    </div>
  );
}
