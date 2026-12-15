import { useState, useRef } from 'react';
import { Link, useLocation } from 'react-router';
import { Coffee, Menu, X, Heart, ArrowUpRight, Sun, Moon, PlusCircle } from 'lucide-react';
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
          <span className="brand-icon">
            <Coffee size={22} />
          </span>
          <span>
            CebuCafe<span className="brand-sub">YOUR LOCAL COFFEE GUIDE</span>
          </span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          <Link to="/" aria-current={location.pathname === '/' && !saved ? 'page' : undefined}>
            Discover
          </Link>
          <Link to="/?favorites=true" aria-current={saved ? 'page' : undefined}>
            <Heart size={15} />
            Saved cafes{' '}
            <span className="count" data-testid="saved-count">
              {count}
            </span>
          </Link>
          <Link to="/about" aria-current={location.pathname === '/about' ? 'page' : undefined}>
            Our approach <ArrowUpRight size={14} />
          </Link>
          <button type="button" className="nav-action" onClick={() => openSuggestModal('add')}>
            <PlusCircle size={15} />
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
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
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
            {open ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" className="mobile-nav" aria-label="Mobile navigation">
          <Link onClick={close} to="/">
            Discover
          </Link>
          <Link onClick={close} to="/?favorites=true">
            Saved cafes ({count})
          </Link>
          <Link onClick={close} to="/about">
            Our approach
          </Link>
          <button
            type="button"
            onClick={() => {
              close();
              openSuggestModal('add');
            }}
          >
            <PlusCircle size={16} />
            Suggest a cafe
          </button>
        </nav>
      )}
    </header>
  );
}
