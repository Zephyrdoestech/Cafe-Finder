import { Link, useLocation } from 'react-router';
import { ArrowUpRight, Check, Heart, MapPin, PawPrint, Plug, Star, Wifi } from 'lucide-react';
import CafeImage from './CafeImage';
import OpenStatus from './OpenStatus';

export default function CafeCard({
  cafe,
  now,
  isFavorite,
  onToggleFavorite,
  viewMode,
  eager = false,
  passportEntry = null,
}) {
  const location = useLocation();
  const minPrice = cafe.menuHighlights?.length
    ? Math.min(...cafe.menuHighlights.map((m) => m.pricePhp))
    : null;

  return (
    <article className={`cafe-card ${viewMode === 'list' ? 'list-card' : ''}`}>
      <Link
        className="card-photo-link"
        to={`/cafe/${cafe.slug}`}
        state={{ from: location.pathname + location.search }}
        tabIndex={-1}
        aria-hidden="true"
      >
        <CafeImage photo={cafe.photos[0]} name={cafe.name} area={cafe.area} eager={eager} />
        {(passportEntry?.visited || passportEntry?.rating || cafe.isCustom) && (
          <div className="card-badges-overlay">
            {cafe.isCustom && <span className="card-pill">Added by you</span>}
            {passportEntry?.visited && (
              <span className="card-pill">
                <Check size={12} /> Visited
              </span>
            )}
            {passportEntry?.rating && (
              <span className="card-pill">
                <Star size={12} fill="currentColor" /> {passportEntry.rating}
              </span>
            )}
          </div>
        )}
      </Link>
      <button
        className={`save-button icon-button ${isFavorite ? 'saved' : ''}`}
        onClick={() => onToggleFavorite(cafe.id)}
        aria-label={`${isFavorite ? 'Unsave' : 'Save'} ${cafe.name}`}
        aria-pressed={isFavorite}
      >
        <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} />
      </button>
      <div className="card-content">
        <div className="card-eyebrow">
          <span>
            <MapPin size={13} />
            {cafe.area}
          </span>
          <span>
            {cafe.distance != null
              ? `≈ ${cafe.distance.toFixed(1)} km`
              : `${cafe.priceRange || '₱₱'}${minPrice ? ` · from ₱${minPrice}` : ''}`}
          </span>
        </div>
        <h3>
          <Link to={`/cafe/${cafe.slug}`} state={{ from: location.pathname + location.search }}>
            {cafe.name}
            <ArrowUpRight size={18} />
          </Link>
        </h3>
        <p className="card-description">{cafe.description}</p>
        <div className="card-amenities" aria-label="Key amenities">
          {cafe.wifiQuality && cafe.wifiQuality !== 'none' && (
            <span className="amenity-mini">
              <Wifi size={12} />
              {cafe.wifiQuality === 'fast' ? 'Fast Wi-Fi' : 'Wi-Fi'}
            </span>
          )}
          {cafe.hasOutlets && (
            <span className="amenity-mini">
              <Plug size={12} /> Outlets
            </span>
          )}
          {cafe.petFriendly && (
            <span className="amenity-mini">
              <PawPrint size={12} /> Pet friendly
            </span>
          )}
        </div>
        <div className="card-bottom">
          <OpenStatus cafe={cafe} now={now} />
          <span className="card-type">{cafe.vibe || 'Coffee & company'}</span>
        </div>
      </div>
    </article>
  );
}
