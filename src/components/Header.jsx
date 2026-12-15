import { useState, useRef } from 'react';
import { Link, useLocation } from 'react-router';
import { Menu, X, Sun, Moon, Plus } from 'lucide-react';
import useFavorites from '../hooks/useFavorites';
import useCustomCafes from '../hooks/useCustomCafes';
import useTheme from '../hooks/useTheme';
import { useAppActions } from '../context/appActionsContext';
import cafes from '../data/cafes.json';

export default function Header() {
  const [open, setOpen] = useState(false);
  const menu = useRef(null);
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const saved = params.get('favorites') === 'true';
  const mapView = params.get('view') === 'map';
  const { favorites } = useFavorites();
  const { customCafes } = useCustomCafes();
  const { theme, toggleTheme } = useTheme();
  const { openSuggestModal } = useAppActions();

  const allCafes = [...cafes, ...customCafes];
  const count = allCafes.filter((c) => favorites.includes(c.id)).length;
  const close = () => setOpen(false);
  const themeLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <header
      className="site-header"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          close();
          menu.current?.focus();
        }
      }}
    >
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="container header-inner">
        <Link to="/" className="brand" onClick={close} aria-label="CebuCafe Finder home">
          <span>Cebu Cafes</span>
          <span className="brand-city">Cebu City</span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          <Link
            to="/"
            aria-current={location.pathname === '/' && !saved && !mapView ? 'page' : undefined}
          >
            Directory
          </Link>
          <Link to="/?view=map" aria-current={mapView ? 'page' : undefined}>
            Map
          </Link>
          <Link to="/?favorites=true" aria-current={saved ? 'page' : undefined}>
            Saved{' '}
            <span className="count" data-testid="saved-count">
              {count}
            </span>
          </Link>
          <Link to="/about" aria-current={location.pathname === '/about' ? 'page' : undefined}>
            About
          </Link>
          <button type="button" className="nav-action" onClick={() => openSuggestModal('add')}>
            <Plus size={14} />
            Suggest a cafe
          </button>
        </nav>
        <div className="header-tools">
          <button
            type="button"
            className="icon-button"
            aria-label={themeLabel}
            title={themeLabel}
            onClick={toggleTheme}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button
            ref={menu}
            type="button"
            className="icon-button mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" className="mobile-nav" aria-label="Mobile navigation">
          <Link onClick={close} to="/">
            Directory
          </Link>
          <Link onClick={close} to="/?view=map">
            Map
          </Link>
          <Link onClick={close} to="/?favorites=true">
            Saved ({count})
          </Link>
          <Link onClick={close} to="/about">
            About
          </Link>
          <button
            type="button"
            onClick={() => {
              close();
              openSuggestModal('add');
            }}
          >
            <Plus size={15} />
            Suggest a cafe
          </button>
        </nav>
      )}
    </header>
  );
}
