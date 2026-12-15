import { useState, lazy, Suspense, useEffect, useRef, useMemo } from 'react';
import {
  Coffee,
  Heart,
  ArrowRight,
  Grid2X2,
  List,
  Map,
  ArrowDown,
  Sparkles,
  Check,
} from 'lucide-react';
import { Link } from 'react-router';
import cafes from '../data/cafes.json';
import useFilteredCafes from '../hooks/useFilteredCafes';
import useFavorites from '../hooks/useFavorites';
import usePassport from '../hooks/usePassport';
import useCustomCafes from '../hooks/useCustomCafes';
import useTheme from '../hooks/useTheme';
import useNow from '../hooks/useNow';
import { discover } from '../utils/discovery';
import { getOpenStatus } from '../utils/hours';
import { useAppActions } from '../context/appActionsContext';
import FilterBar from '../components/FilterBar';
import CafeCard from '../components/CafeCard';

const MapView = lazy(() => import('../components/MapView'));
let sessionPosition = null;

const QUICK_AREAS = [
  'IT Park',
  'Banilad',
  'Ramos',
  'Cebu Business Park',
  'Mabolo',
  'Lahug',
  'Kasambagan',
  'Mandaue',
];

export default function Home() {
  const { filters, update, clear, toggleTag } = useFilteredCafes();
  const { favorites, isFavorite, toggleFavorite } = useFavorites();
  const { passport, getEntry } = usePassport();
  const { customCafes } = useCustomCafes();
  const { theme } = useTheme();
  const { openMoodFinder } = useAppActions();
  const now = useNow();

  const [position, setPosition] = useState(() => sessionPosition);
  const [locating, setLocating] = useState(false);
  const [message, setMessage] = useState('');
  const mounted = useRef(true);
  const latestUpdate = useRef(update);

  useEffect(() => {
    latestUpdate.current = update;
  }, [update]);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const allCafes = useMemo(() => [...cafes, ...customCafes], [customCafes]);

  const results = useMemo(
    () => discover(allCafes, filters, favorites, position, now, passport),
    [allCafes, filters, favorites, position, now, passport],
  );

  const openCount = useMemo(
    () => allCafes.filter((c) => getOpenStatus(c.hours, now).isOpen).length,
    [allCafes, now],
  );

  const featuredCafe = useMemo(
    () => allCafes.find((c) => c.slug === 'the-good-cup') || allCafes[0],
    [allCafes],
  );

  const locate = () => {
    if (!navigator.geolocation) {
      setMessage('Location is unavailable in this browser. You can still search by area.');
      return;
    }
    setLocating(true);
    setMessage('');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (!mounted.current) return;
        sessionPosition = { lat: coords.latitude, lng: coords.longitude };
        setPosition(sessionPosition);
        setLocating(false);
        latestUpdate.current({ sort: 'nearest' });
        setMessage(
          'Sorted by approximate straight-line distance. Your location stays in this tab.',
        );
      },
      (error) => {
        if (!mounted.current) return;
        setLocating(false);
        setMessage(
          error.code === 1
            ? 'Location access was declined. Choose an area or keep browsing.'
            : 'We couldn’t find your location. Try again or choose an area.',
        );
      },
      { timeout: 10000, maximumAge: 60000 },
    );
  };

  const savedCount = allCafes.filter((c) => favorites.includes(c.id)).length;
  const visitedCount = allCafes.filter((c) => passport[c.id]?.visited).length;
  const passportMode = filters.favorites || filters.visited;

  return (
    <>
      {!passportMode ? (
        <section className="hero">
          <div className="container hero-grid">
            <div>
              <div className="eyebrow">
                <span className="dot" /> {allCafes.length} CEBU CAFES · {openCount} OPEN RIGHT NOW
              </div>
              <h1>
                Good coffee.
                <br />
                <em>Your kind of place.</em>
              </h1>
              <p className="hero-lead">
                For a deep-focus afternoon, a late-night study sprint, or a sunlit weekend brunch
                around Cebu. Explore real hours, Wi-Fi, outlets, and typical menu prices.
              </p>
              <div className="hero-actions">
                <a href="#discover" className="button primary">
                  Explore cafes <ArrowDown size={16} />
                </a>
                <button type="button" className="button accent" onClick={openMoodFinder}>
                  <Sparkles size={16} />
                  Help me pick
                </button>
              </div>
              <div className="hero-neighborhoods" aria-label="Quick neighborhood filters">
                <span>Neighborhoods</span>
                {QUICK_AREAS.map((area) => (
                  <button
                    key={area}
                    type="button"
                    className={`chip ${filters.area === area ? 'selected' : ''}`}
                    aria-pressed={filters.area === area}
                    onClick={() => update({ area: filters.area === area ? '' : area })}
                  >
                    {area}
                  </button>
                ))}
              </div>
            </div>
            {featuredCafe && (
              <Link to={`/cafe/${featuredCafe.slug}`} className="hero-feature-card">
                <div className="hero-feature-media">
                  <img
                    src={featuredCafe.photos[0]?.src}
                    alt={featuredCafe.photos[0]?.alt || featuredCafe.name}
                    width={1200}
                    height={750}
                    fetchPriority="high"
                  />
                </div>
                <div className="hero-feature-meta">
                  <div>
                    <strong>{featuredCafe.name}</strong>
                    <span>
                      {featuredCafe.area} · {featuredCafe.vibe} · {featuredCafe.priceRange}
                    </span>
                  </div>
                  <ArrowRight size={18} />
                </div>
              </Link>
            )}
          </div>
        </section>
      ) : (
        <section className="saved-hero container">
          <div className="eyebrow">YOUR CAFE PASSPORT</div>
          <h1>{filters.visited ? 'Places you’ve been.' : 'Places to come back to.'}</h1>
          <p>
            {savedCount} saved · {visitedCount} visited · Stored privately on this device.
          </p>
          <div className="passport-tabs">
            <button
              type="button"
              className={`chip ${filters.favorites ? 'selected' : ''}`}
              aria-pressed={filters.favorites}
              onClick={() => update({ favorites: true, visited: false })}
            >
              <Heart size={14} />
              Saved ({savedCount})
            </button>
            <button
              type="button"
              className={`chip ${filters.visited ? 'selected' : ''}`}
              aria-pressed={filters.visited}
              onClick={() => update({ visited: true, favorites: false })}
            >
              <Check size={14} />
              Visited ({visitedCount})
            </button>
          </div>
        </section>
      )}

      <section className="container discovery" id="discover">
        <div className="section-heading">
          <div>
            <div className="eyebrow">EXPLORE AT YOUR OWN PACE</div>
            <h2>{passportMode ? 'Your Cebu collection' : 'Find a place that feels right.'}</h2>
          </div>
          <Link to="/about" className="curation-link">
            How we curate <ArrowRight size={15} />
          </Link>
        </div>

        <FilterBar
          cafes={allCafes}
          filters={filters}
          update={update}
          clear={clear}
          toggleTag={toggleTag}
          onLocate={locate}
          locating={locating}
        />

        <div
          role="status"
          className={message || (filters.sort === 'nearest' && !position) ? 'notice' : ''}
        >
          {message ||
            (filters.sort === 'nearest' && !position
              ? 'Tap Near me to enable distance sorting. Showing alphabetical results until then.'
              : '')}
        </div>

        <div className="results-toolbar">
          <p aria-live="polite">
            <strong>{results.length}</strong> {results.length === 1 ? 'cafe' : 'cafes'} to discover
          </p>
          <div className="results-controls">
            <label className="sort-label">
              Sort by
              <select
                aria-label="Sort cafes"
                value={filters.sort}
                onChange={(e) => update({ sort: e.target.value })}
              >
                <option value="name">Name A–Z</option>
                <option value="open">Open now first</option>
                <option value="price">Price: low to high</option>
                <option value="nearest">Nearest to me</option>
              </select>
            </label>
            <div className="view-toggle" aria-label="View options">
              {[
                ['grid', Grid2X2],
                ['list', List],
                ['map', Map],
              ].map(([view, Icon]) => (
                <button
                  type="button"
                  key={view}
                  aria-label={`${view[0].toUpperCase() + view.slice(1)} view`}
                  aria-pressed={filters.view === view}
                  onClick={() => update({ view })}
                >
                  <Icon size={17} />
                </button>
              ))}
            </div>
          </div>
        </div>

        {results.length === 0 ? (
          <div className="empty-state">
            {passportMode ? <Heart size={38} /> : <Coffee size={38} />}
            <h3>
              {filters.favorites && !savedCount
                ? 'Your next favorite is out there.'
                : filters.visited && !visitedCount
                  ? 'No visited check-ins yet.'
                  : 'No cafes match just yet.'}
            </h3>
            <p>
              {filters.favorites && !savedCount
                ? 'Save a cafe with the heart button and find it here whenever you need it.'
                : filters.visited && !visitedCount
                  ? 'Open any cafe page and mark it as visited to track your Cebu coffee spots.'
                  : 'Try a different neighborhood or clear your filters to see more places.'}
            </p>
            <button type="button" className="button primary" onClick={clear}>
              Clear filters
            </button>
            {passportMode && (
              <Link className="button" to="/">
                Explore cafes <ArrowRight size={16} />
              </Link>
            )}
          </div>
        ) : filters.view === 'map' ? (
          <Suspense
            fallback={
              <div className="map-loading" role="status">
                Loading your map…
              </div>
            }
          >
            <MapView cafes={results} now={now} userPosition={position} theme={theme} />
          </Suspense>
        ) : (
          <div className={filters.view === 'list' ? 'cafe-list' : 'cafe-grid'}>
            {results.map((cafe, index) => (
              <CafeCard
                key={cafe.id}
                cafe={cafe}
                now={now}
                isFavorite={isFavorite(cafe.id)}
                onToggleFavorite={toggleFavorite}
                viewMode={filters.view}
                eager={index < 3}
                passportEntry={getEntry(cafe.id)}
              />
            ))}
          </div>
        )}

        <div className="guide-note">
          <Coffee size={22} />
          <div>
            <strong>Good plans start with good information.</strong>
            <p>
              We distinguish official branch sources from typical local pricing and amenities.
              Confirm holiday hours before a special trip.
            </p>
          </div>
          <Link to="/about">
            How we curate <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </>
  );
}
