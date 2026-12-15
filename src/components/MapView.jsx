import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import {
  Map as MapLibreMap,
  NavigationControl,
  Popup,
  Marker,
  LngLatBounds,
  setWorkerUrl,
} from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';
import { ArrowUpRight, KeyRound, MapPin } from 'lucide-react';
import OpenStatus from './OpenStatus';
import useMapTilerKey from '../hooks/useMapTilerKey';
import { hasCoordinates } from '../utils/discovery';
import { mapTilerStyleUrl } from '../utils/maptiler';

setWorkerUrl(maplibreWorkerUrl);

export default function MapView({
  cafes,
  now,
  compact = false,
  userPosition = null,
  theme = 'light',
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const { apiKey, isFromEnv, saveKey, clearKey } = useMapTilerKey();

  const [keyInput, setKeyInput] = useState('');
  const [selected, setSelected] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [mapError, setMapError] = useState('');
  const [mapLoaded, setMapLoaded] = useState(false);

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef({});
  const popupRef = useRef(null);
  const userMarkerRef = useRef(null);

  const mapped = useMemo(() => cafes.filter(hasCoordinates), [cafes]);
  const numberById = useMemo(
    () => Object.fromEntries(mapped.map((c, index) => [c.id, index + 1])),
    [mapped],
  );
  const mappedKey = mapped.map((c) => c.id).join(',');
  const active = mapped.some((c) => c.id === selected) ? selected : null;
  const fromPath = location.pathname === '/' ? location.pathname + location.search : '/';

  useEffect(() => {
    if (!apiKey || !mapContainerRef.current) return undefined;

    let cancelled = false;
    const styleUrl = mapTilerStyleUrl(apiKey, theme);

    const map = new MapLibreMap({
      container: mapContainerRef.current,
      style: styleUrl,
      center: [123.905, 10.318],
      zoom: 12.5,
      attributionControl: true,
    });
    map.addControl(new NavigationControl({ showCompass: false }), 'top-left');
    mapInstanceRef.current = map;

    map.on('load', () => {
      if (!cancelled) setMapLoaded(true);
    });

    map.on('error', (e) => {
      if (cancelled) return;
      const status = e?.error?.status;
      if (status === 401 || status === 403) {
        setMapLoaded(true);
        setMapError('MapTiler API key was rejected. Check your key at cloud.maptiler.com.');
      }
    });

    const popup = new Popup({ offset: 16, closeButton: true });
    popupRef.current = popup;

    const bounds = new LngLatBounds();
    const newMarkers = {};

    mapped.forEach((cafe, index) => {
      const num = index + 1;
      const el = document.createElement('button');
      el.type = 'button';
      el.className = compact ? 'maplibre-marker single-pin' : 'maplibre-marker';
      el.textContent = compact ? '' : String(num);
      el.title = cafe.name;
      el.setAttribute('aria-label', compact ? cafe.name : `${num}. ${cafe.name}`);

      el.addEventListener('mouseenter', () => setHovered(cafe.id));
      el.addEventListener('mouseleave', () =>
        setHovered((prev) => (prev === cafe.id ? null : prev)),
      );

      el.addEventListener('click', (e) => {
        e.stopPropagation();
        setSelected(cafe.id);
        const content = document.createElement('div');
        content.className = 'maplibre-popup-body';
        const title = document.createElement('strong');
        title.textContent = cafe.name;
        const meta = document.createElement('div');
        meta.className = 'maplibre-popup-meta';
        meta.textContent = [cafe.area, cafe.priceRange].filter(Boolean).join(' · ');
        const addr = document.createElement('p');
        addr.textContent = cafe.address;
        const link = document.createElement('a');
        link.href = `/cafe/${cafe.slug}`;
        link.textContent = 'View cafe →';
        link.onclick = (evt) => {
          evt.preventDefault();
          navigate(`/cafe/${cafe.slug}`, { state: { from: fromPath } });
        };
        content.append(title, meta, addr, link);
        popup.setLngLat([cafe.lng, cafe.lat]).setDOMContent(content).addTo(map);
      });

      const marker = new Marker({ element: el }).setLngLat([cafe.lng, cafe.lat]).addTo(map);
      newMarkers[cafe.id] = marker;
      bounds.extend([cafe.lng, cafe.lat]);
    });
    markersRef.current = newMarkers;

    if (mapped.length === 1) {
      map.jumpTo({ center: [mapped[0].lng, mapped[0].lat], zoom: 15 });
    } else if (mapped.length > 1) {
      map.fitBounds(bounds, { padding: 48, maxZoom: 15, duration: 0 });
    }

    const observer = new ResizeObserver(() => map.resize());
    observer.observe(mapContainerRef.current);

    return () => {
      cancelled = true;
      observer.disconnect();
      popup.remove();
      for (const m of Object.values(newMarkers)) m.remove();
      markersRef.current = {};
      userMarkerRef.current?.remove();
      userMarkerRef.current = null;
      map.remove();
      mapInstanceRef.current = null;
    };
    // Re-create map cleanly when API key, theme, compact, or mapped cafe IDs change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKey, mappedKey, theme, compact]);

  useEffect(() => {
    for (const [id, marker] of Object.entries(markersRef.current)) {
      const el = marker.getElement();
      const isHighlighted = id === active || id === hovered;
      el.classList.toggle('active', isHighlighted);
      el.style.zIndex = isHighlighted ? '10' : '';
    }
  }, [active, hovered]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    userMarkerRef.current?.remove();
    userMarkerRef.current = null;

    if (!compact && userPosition && hasCoordinates(userPosition)) {
      const dot = document.createElement('div');
      dot.className = 'maplibre-user-dot';
      dot.setAttribute('aria-label', 'Your location');
      userMarkerRef.current = new Marker({ element: dot })
        .setLngLat([userPosition.lng, userPosition.lat])
        .addTo(map);
    }
  }, [userPosition, compact, apiKey, theme]);

  const selectCafe = (cafe) => {
    setSelected(cafe.id);
    const marker = markersRef.current[cafe.id];
    if (marker) {
      marker.getElement().click();
      mapInstanceRef.current?.flyTo({ center: [cafe.lng, cafe.lat], zoom: 15 });
    }
  };

  const handleKeySubmit = (e) => {
    e.preventDefault();
    if (!keyInput.trim()) return;
    setMapError('');
    saveKey(keyInput.trim());
    setKeyInput('');
  };

  return (
    <div className={`map-shell ${compact ? 'compact-map' : ''}`}>
      <div className="map-canvas">
        {!apiKey || mapError ? (
          <div className="map-key-overlay">
            <KeyRound size={22} aria-hidden="true" />
            <h3>{mapError ? 'MapTiler API key issue' : 'Connect MapTiler'}</h3>
            <p>
              {mapError
                ? mapError
                : 'Enter your free MapTiler API key (no credit card required) to display the interactive vector map of Cebu.'}
            </p>
            {!isFromEnv && (
              <form className="map-key-form" onSubmit={handleKeySubmit}>
                <label className="sr-only" htmlFor="maptiler-key-input">
                  MapTiler API key
                </label>
                <input
                  id="maptiler-key-input"
                  type="password"
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  placeholder="Paste your MapTiler API key…"
                />
                <button type="submit" className="button primary">
                  Connect map
                </button>
                {apiKey && (
                  <button
                    type="button"
                    className="button"
                    onClick={() => {
                      setMapError('');
                      clearKey();
                    }}
                  >
                    Clear key
                  </button>
                )}
              </form>
            )}
            <p className="fine-print">
              Get a free key at <code>cloud.maptiler.com</code>, or set{' '}
              <code>VITE_MAPTILER_API_KEY</code> in <code>.env.local</code>.
            </p>
          </div>
        ) : (
          <>
            <div
              ref={mapContainerRef}
              className="google-map-container"
              aria-label="Interactive MapTiler map of Cebu cafes"
            />
            {!mapLoaded && (
              <div className="map-loading-overlay" role="status">
                Loading Cebu map…
              </div>
            )}
            {!isFromEnv && (
              <div className="map-key-bar">
                <span>MapTiler connected</span>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => {
                    setMapError('');
                    clearKey();
                  }}
                >
                  Change key
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {!compact && (
        <div className="map-results">
          <div className="map-results-heading">
            {mapped.length} places in Cebu
            <span>Select a cafe to locate or view details</span>
          </div>
          {cafes.map((c) => {
            const num = numberById[c.id];
            return (
              <div
                className={`map-result ${active === c.id ? 'active' : ''}`}
                key={c.id}
                onMouseEnter={() => setHovered(c.id)}
                onMouseLeave={() => setHovered((prev) => (prev === c.id ? null : prev))}
              >
                <button
                  type="button"
                  onClick={() => selectCafe(c)}
                  disabled={!hasCoordinates(c) || !apiKey}
                  aria-pressed={active === c.id}
                >
                  <span className="map-result-top">
                    {num && <span className="map-result-num">{num}</span>}
                    <MapPin size={13} /> {c.area} {c.priceRange ? `· ${c.priceRange}` : ''}
                  </span>
                  <strong>{c.name}</strong>
                  <OpenStatus cafe={c} now={now} />
                </button>
                <Link
                  aria-label={`View ${c.name}`}
                  to={`/cafe/${c.slug}`}
                  state={{ from: fromPath }}
                >
                  <ArrowUpRight size={18} />
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
