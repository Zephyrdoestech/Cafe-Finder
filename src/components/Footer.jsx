import { Link } from 'react-router';
import { Coffee, ArrowUpRight } from 'lucide-react';
import { useAppActions } from '../context/appActionsContext';

export default function Footer() {
  const { openMoodFinder, openSuggestModal } = useAppActions();

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <Link to="/" className="footer-brand">
            <Coffee size={22} /> CebuCafe
          </Link>
          <p>A little local knowledge. A better coffee break in Cebu.</p>
        </div>
        <div className="footer-links">
          <button type="button" onClick={openMoodFinder}>
            Help me pick
          </button>
          <button type="button" onClick={() => openSuggestModal('add')}>
            Suggest a cafe
          </button>
          <Link to="/about">
            About this guide <ArrowUpRight size={14} />
          </Link>
          <span>© {new Date().getFullYear()} CebuCafe Finder</span>
        </div>
      </div>
    </footer>
  );
}
