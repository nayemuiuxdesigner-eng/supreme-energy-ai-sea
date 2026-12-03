import { Link } from 'react-router-dom';
import { Compass } from '../components/icons';
import { EmptyState } from '../components/ui/Misc';

export function NotFound() {
  return (
    <div className="panel" style={{ maxWidth: 640, margin: '40px auto' }}>
      <EmptyState
        icon={<Compass />}
        title="Page not found"
        text="This page doesn’t exist. Use the navigation to find what you need."
        action={
          <Link to="/dashboard" className="btn btn--primary">
            Go to dashboard
          </Link>
        }
      />
    </div>
  );
}
