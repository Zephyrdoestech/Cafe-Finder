import { useState, lazy, Suspense, useEffect, useRef, useMemo } from 'react';
import { Coffee, Heart, Grid2X2, List, Map, Check } from 'lucide-react';
import { Link } from 'react-router';
import cafes from '../data/cafes.json';
import useFilteredCafes from '../hooks/useFilteredCafes';
import useFavorites from '../hooks/useFavorites';
import usePassport from '../hooks/usePassport';
import useCustomCafes from '../hooks/useCustomCafes';
import useTheme from '../hooks/useTheme';
import useNow from '../hooks/useNow';
import { DEFAULTS, discover } from '../utils/discovery';
import { getOpenStatus } from '../utils/hours';
import FilterBar from '../components/FilterBar';
import CafeCard from '../components/CafeCard';
import { MapSkeleton } from '../components/LoadingSkeleton';

const MapView = lazy(() => import('../components/MapView'));
let sessionPosition = null;

export default function Home() {
  const { filters, update, clear, toggleTag } = useFilteredCafes();
  const { favorites, isFavorite, toggleFavorite } = useFavorites();
  const { passport, getEntry } = usePassport();
  const { customCafes } = useCustomCafes();
  const { theme } = useTheme();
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

  const locate = () => {
    if (!navigator.geolocation) {
      setMessage('Location is unavailable in this browser. You can still filter by area.');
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
        setMessage('Sorted by straight-line distance. Location stays in this tab.');
      },
      (error) => {
        if (!mounted.current) return;
        setLocating(false);
        setMessage(
          error.code === 1
            ? 'Location access was declined. Choose an area or keep browsing.'
            : 'Could not determine your location. Try again or choose an area.',
        );
      },
      { timeout: 10000, maximumAge: 60000 },
    );
  };

  const savedCount = allCafes.filter((c) => favorites.includes(c.id)).length;
  const visitedCount = allCafes.filter((c) => passport[c.id]?.visited).length;
  const passportMode = filters.favorites || filters.visited;

  const isPresetAll =
    !filters.open &&
    !filters.outlets &&
    !filters.pets &&
    !filters.vibe &&
    filters.tags.length === 0 &&
    !filters.wifi &&
    !filters.noise &&
    !filters.area &&
    !filters.price;

  const applyPreset = (patch) => {
    update({
      ...DEFAULTS,
      q: filters.q,
      sort: filters.sort,
      view: filters.view,
      favorites: filters.favorites,
      visited: filters.visited,
      ...patch,
    });
  };

  return (
    <>
      <section className="masthead">
        <div className="container">
          <div className="masthead-row">
            <div>
              <h1>
                {passportMode
                  ? filters.visited
                    ? 'Visited cafes'
                    : 'Saved cafes'
                  : 'Cebu Coffee Guide'}
              </h1>
              <p className="masthead-meta">
                {passportMode
                  ? `${savedCount} saved · ${visitedCount} visited · Stored in this browser`
                  : `${allCafes.length} cafes across Cebu City & Mandaue · ${openCount} open right now`}
              </p>
            </div>
          </div>

          {passportMode ? (
            <div className="preset-tabs">
              <button
                type="button"
                className="preset-tab"
                aria-pressed={filters.favorites}
                onClick={() => update({ favorites: true, visited: false })}
              >
                <Heart size={13} style={{ marginRight: 5 }} />
                Saved ({savedCount})
              </button>
              <button
                type="button"
                className="preset-tab"
                aria-pressed={filters.visited}
                onClick={() => update({ visited: true, favorites: false })}
              >
                <Check size={13} style={{ marginRight: 5 }} />
                Visited ({visitedCount})
              </button>
            </div>
          ) : (
            <div className="preset-tabs" role="group" aria-label="Quick presets">
              <button
                type="button"
                className="preset-tab"
                aria-pressed={isPresetAll}
                onClick={() => applyPreset({})}
              >
                All
              </button>
              <button
                type="button"
                className="preset-tab"
                aria-pressed={filters.open && !filters.outlets && !filters.pets}
                onClick={() => applyPreset({ open: true })}
              >
                Open now
              </button>
              <button
                type="button"
                className="preset-tab"
                aria-pressed={filters.wifi === 'fast' && filters.outlets}
                onClick={() => applyPreset({ wifi: 'fast', outlets: true })}
              >
                Study & Wi-Fi
              </button>
              <button
                type="button"
                className="preset-tab"
                aria-pressed={filters.tags.includes('open-24/7')}
                onClick={() => applyPreset({ tags: ['open-24/7'] })}
              >
                24/7
              </button>
              <button
                type="button"
                className="preset-tab"
                aria-pressed={filters.vibe === 'Specialty coffee'}
                onClick={() => applyPreset({ vibe: 'Specialty coffee' })}
              >
                Specialty
              </button>
              <button
                type="button"
                className="preset-tab"
                aria-pressed={filters.pets}
                onClick={() => applyPreset({ pets: true })}
              >
                Pet-friendly
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="container discovery" id="discover">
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
            <strong>{results.length}</strong> {results.length === 1 ? 'cafe' : 'cafes'}
          </p>
          <div className="results-controls">
            <label className="sort-label">
              Sort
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
                  <Icon size={16} />
                </button>
              ))}
            </div>
          </div>
        </div>

        {results.length === 0 ? (
          <div className="empty-state">
            {passportMode ? <Heart size={28} /> : <Coffee size={28} />}
            <h3>
              {filters.favorites && !savedCount
                ? 'No saved cafes yet'
                : filters.visited && !visitedCount
                  ? 'No visited check-ins yet'
                  : 'No cafes match these filters'}
            </h3>
            <p>
              {filters.favorites && !savedCount
                ? 'Bookmark any cafe with the heart icon to save it here.'
                : filters.visited && !visitedCount
                  ? 'Mark a cafe as visited on its detail page to track your spots.'
                  : 'Try another neighborhood or clear your active filters.'}
            </p>
            <button type="button" className="button primary" onClick={clear}>
              Clear filters
            </button>
            {passportMode && (
              <Link className="button" to="/">
                Browse directory
              </Link>
            )}
          </div>
        ) : filters.view === 'map' ? (
          <Suspense fallback={<MapSkeleton />}>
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
          <span>
            Official branch links are included on every cafe page. Typical menu prices and amenities
            reflect local reports.
          </span>
          <Link to="/about" className="text-button">
            About & sources
          </Link>
        </div>
      </section>
    </>
  );
}
