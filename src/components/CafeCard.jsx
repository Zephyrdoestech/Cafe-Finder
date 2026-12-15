import { Link, useLocation } from 'react-router';
import { Heart } from 'lucide-react';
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
  const traits = [
    cafe.vibe,
    cafe.wifiQuality === 'fast' ? 'Fast Wi-Fi' : cafe.wifiQuality === 'available' ? 'Wi-Fi' : null,
    cafe.hasOutlets ? 'Outlets' : null,
    cafe.noiseLevel === 'quiet' ? 'Quiet' : null,
    cafe.petFriendly ? 'Pet friendly' : null,
    passportEntry?.visited ? 'Visited' : null,
  ].filter(Boolean);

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
      </Link>
      <button
        type="button"
        className={`save-button icon-button ${isFavorite ? 'saved' : ''}`}
        onClick={() => onToggleFavorite(cafe.id)}
        aria-label={`${isFavorite ? 'Unsave' : 'Save'} ${cafe.name}`}
        aria-pressed={isFavorite}
      >
        <Heart size={16} fill={isFavorite ? 'currentColor' : 'none'} />
      </button>
      <div className="card-content">
        <div className="card-title-row">
          <h3>
            <Link to={`/cafe/${cafe.slug}`} state={{ from: location.pathname + location.search }}>
              {cafe.name}
            </Link>
          </h3>
          <span className="card-price">
            {cafe.distance != null ? `${cafe.distance.toFixed(1)} km` : cafe.priceRange || '₱₱'}
          </span>
        </div>
        <div className="card-meta-line">
          <span>{cafe.area}</span>
          <span>·</span>
          <OpenStatus cafe={cafe} now={now} />
        </div>
        <p className="card-description">{cafe.description}</p>
        {traits.length > 0 && <div className="card-facts">{traits.join(' · ')}</div>}
      </div>
    </article>
  );
}
