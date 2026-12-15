import { Link } from 'react-router';
import { useAppActions } from '../context/appActionsContext';

export default function Footer() {
  const { openSuggestModal } = useAppActions();

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <span>Cebu Cafes · Independent directory for Cebu City & Mandaue</span>
        <div className="footer-links">
          <button type="button" onClick={() => openSuggestModal('add')}>
            Suggest a cafe
          </button>
          <Link to="/about">About & sources</Link>
          <span>© {new Date().getFullYear()}</span>
        </div>
      </div>
    </footer>
  );
}
