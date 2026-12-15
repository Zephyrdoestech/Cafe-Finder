import { Link } from 'react-router';
import { Coffee } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="container empty-state">
      <Coffee size={42} />
      <div className="eyebrow">404 · A SMALL DETOUR</div>
      <h1>That spot isn’t in our guide.</h1>
      <p>The link may be out of date, or the cafe may be awaiting verification.</p>
      <Link className="button primary" to="/">
        Back to discovering
      </Link>
    </div>
  );
}
