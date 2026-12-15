import { useState, useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Link, useLocation } from 'react-router';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, ArrowUpRight } from 'lucide-react';
import OpenStatus from './OpenStatus';
import { hasCoordinates } from '../utils/discovery';
import { getOpenStatus } from '../utils/hours';

function createPinIcon(priceRange, isOpen, isHighlighted) {
  const label = priceRange || '☕';
  return L.divIcon({
    className: 'cafe-pin',
    html: `<span class="cafe-pin-pill ${isHighlighted ? 'active' : ''}"><span class="cafe-pin-dot ${isOpen ? '' : 'closed'}"></span>${label}</span>`,
    iconSize: [48, 28],
    iconAnchor: [24, 14],
  });
}

const userIcon = L.divIcon({
  className: 'cafe-pin',
  html: '<div class="user-location-pin" aria-label="Your location"></div>',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

function MapBehavior({ cafes, selected }) {
  const map = useMap();
  const mappedKey = cafes.map((c) => c.id).join(',');

  useEffect(() => {
    if (cafes.length) {
      map.fitBounds(
        cafes.map((c) => [c.lat, c.lng]),
        { padding: [40, 40], maxZoom: 15, animate: false },
      );
    }
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
    // Only re-fit when the set of mapped cafe IDs changes, not on timer ticks or favorites.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, mappedKey]);

  useEffect(() => {
    const cafe = cafes.find((c) => c.id === selected);
    if (cafe) {
      map.flyTo([cafe.lat, cafe.lng], 16, {
        animate: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      });
    }
  }, [map, cafes, selected]);

  return null;
}

export default function MapView({
  cafes,
  now,
  compact = false,
  userPosition = null,
  theme = 'light',
}) {
  const location = useLocation();
  const [selected, setSelected] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [useOsmFallback, setUseOsmFallback] = useState(false);
  const [tileError, setTileError] = useState(false);
  const [retry, setRetry] = useState(0);
  const markers = useRef({});
  const mapped = useMemo(() => cafes.filter(hasCoordinates), [cafes]);
  const active = mapped.some((c) => c.id === selected) ? selected : null;

  const tileUrl = useOsmFallback
    ? 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
    : theme === 'dark'
      ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
      : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';

  const attribution = useOsmFallback
    ? '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>';

  const selectCafe = (cafe) => {
    setSelected(cafe.id);
    markers.current[cafe.id]?.openPopup();
  };

  return (
    <div className={`map-shell ${compact ? 'compact-map' : ''}`}>
      <div className="map-canvas">
        <MapContainer
          center={[10.3157, 123.9]}
          zoom={13}
          scrollWheelZoom={false}
          className="leaflet-map"
        >
          <TileLayer
            key={`${retry}-${useOsmFallback ? 'osm' : theme}`}
            attribution={attribution}
            url={tileUrl}
            eventHandlers={{
              tileload: () => setTileError(false),
              tileerror: () => {
                if (!useOsmFallback) {
                  setUseOsmFallback(true);
                } else {
                  setTileError(true);
                }
              },
            }}
          />
          <MapBehavior cafes={mapped} selected={active} />
          {!compact && userPosition && hasCoordinates(userPosition) && (
            <Marker
              position={[userPosition.lat, userPosition.lng]}
              icon={userIcon}
              title="You are here"
            >
              <Popup>
                <div className="map-popup">
                  <strong>Your location</strong>
                  <p>Used only in this tab for distance sorting.</p>
                </div>
              </Popup>
            </Marker>
          )}
          {mapped.map((c) => {
            const open = getOpenStatus(c.hours, now).isOpen;
            const highlighted = active === c.id || hovered === c.id;
            return (
              <Marker
                key={c.id}
                position={[c.lat, c.lng]}
                icon={createPinIcon(c.priceRange, open, highlighted)}
                title={c.name}
                alt={c.name}
                zIndexOffset={highlighted ? 500 : 0}
                ref={(ref) => {
                  if (ref) markers.current[c.id] = ref;
                  else delete markers.current[c.id];
                }}
                eventHandlers={{
                  click: () => setSelected(c.id),
                  mouseover: () => setHovered(c.id),
                  mouseout: () => setHovered((prev) => (prev === c.id ? null : prev)),
                }}
              >
                <Popup>
                  <div className="map-popup">
                    {c.photos?.[0]?.src && <img src={c.photos[0].src} alt={c.name} />}
                    <strong>{c.name}</strong>
                    <OpenStatus cafe={c} now={now} />
                    <p>{c.address}</p>
                    <Link
                      to={`/cafe/${c.slug}`}
                      state={{
                        from: location.pathname === '/' ? location.pathname + location.search : '/',
                      }}
                    >
                      View cafe →
                    </Link>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
        {tileError && (
          <div className="map-notice" role="status">
            Map tiles couldn’t load. Cafe details and directions are still available.
            <button
              type="button"
              className="text-button"
              onClick={() => {
                setTileError(false);
                setUseOsmFallback(false);
                setRetry((x) => x + 1);
              }}
            >
              Retry map
            </button>
          </div>
        )}
      </div>
      {!compact && (
        <div className="map-results">
          <div className="map-results-heading">
            {mapped.length} places on the map<span>Approximate pins · confirm with directions</span>
          </div>
          {cafes.map((c) => (
            <div
              className={`map-result ${active === c.id ? 'active' : ''}`}
              key={c.id}
              onMouseEnter={() => setHovered(c.id)}
              onMouseLeave={() => setHovered((prev) => (prev === c.id ? null : prev))}
            >
              <button
                type="button"
                onClick={() => selectCafe(c)}
                disabled={!hasCoordinates(c)}
                aria-pressed={active === c.id}
              >
                <span>
                  <MapPin size={14} />
                  {c.area} {c.priceRange ? `· ${c.priceRange}` : ''}
                </span>
                <strong>{c.name}</strong>
                <OpenStatus cafe={c} now={now} />
                {!hasCoordinates(c) && <small>Map pin unconfirmed</small>}
              </button>
              <Link
                aria-label={`View ${c.name}`}
                to={`/cafe/${c.slug}`}
                state={{ from: location.pathname + location.search }}
              >
                <ArrowUpRight size={20} />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
