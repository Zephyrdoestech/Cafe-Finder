import { useState, useEffect, useRef, lazy, Suspense, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import {
  ArrowLeft,
  ArrowUpRight,
  MapPin,
  Clock3,
  Heart,
  Share2,
  Navigation,
  Wifi,
  Plug,
  Volume2,
  PawPrint,
  Phone,
  ExternalLink,
  Copy,
  Check,
  Star,
  Flag,
  Trash2,
} from 'lucide-react';
import CafeImage from './CafeImage';
import CafeCard from './CafeCard';
import OpenStatus from './OpenStatus';
import { MapSkeleton } from './LoadingSkeleton';
import useNow from '../hooks/useNow';
import useTheme from '../hooks/useTheme';
import { useAppActions } from '../context/appActionsContext';
import { DAYS, DAY_LABELS, formatHours, manilaParts } from '../utils/hours';
import { shareCafe } from '../utils/share';
import { findSimilarCafes, hasCoordinates } from '../utils/discovery';

const MapView = lazy(() => import('./MapView'));

const confirm = (value) => (value == null ? 'Unconfirmed' : value ? 'Available' : 'Not available');
const titleCase = (value) =>
  typeof value === 'string' && value.length > 0
    ? value[0].toUpperCase() + value.slice(1)
    : 'Unconfirmed';

export default function CafeDetail({
  cafe,
  allCafes,
  isFavorite,
  onToggleFavorite,
  passport,
  onToggleVisited,
  onSetRating,
  onSetNote,
  onRemoveCustom,
}) {
  const now = useNow();
  const { theme } = useTheme();
  const { openSuggestModal } = useAppActions();
  const { state } = useLocation();
  const navigate = useNavigate();
  const from = typeof state?.from === 'string' && state.from.startsWith('/?') ? state.from : '/';

  const [message, setMessage] = useState('');
  const [addressCopied, setAddressCopied] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [showMap, setShowMap] = useState(() => typeof IntersectionObserver === 'undefined');
  const locationRef = useRef(null);

  useEffect(() => {
    if (showMap || !locationRef.current || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShowMap(true);
          observer.disconnect();
        }
      },
      { rootMargin: '240px' },
    );
    observer.observe(locationRef.current);
    return () => observer.disconnect();
  }, [showMap]);

  const mapCafes = useMemo(() => [cafe], [cafe]);
  const similarCafes = useMemo(() => findSimilarCafes(cafe, allCafes, 3), [cafe, allCafes]);
  const photo = cafe.photos[photoIndex];
  const { day: today } = manilaParts(now);

  const entry = passport.getEntry(cafe.id);
  const favorited = isFavorite(cafe.id);
  const destination = encodeURIComponent(cafe.name + ', ' + cafe.address);
  const google = `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
  const apple = `https://maps.apple.com/?daddr=${destination}`;

  const share = async () =>
    setMessage(await shareCafe(cafe, window.location.origin + '/cafe/' + cafe.slug));

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(cafe.address);
      setAddressCopied(true);
      setMessage('Address copied to clipboard.');
      setTimeout(() => setAddressCopied(false), 2000);
    } catch {
      setMessage('Could not copy address automatically.');
    }
  };

  return (
    <article className="container detail-page">
      <Link className="back-link" to={from}>
        <ArrowLeft size={15} />
        Back to directory
      </Link>
      <div className="detail-title-row">
        <div>
          <div className="detail-kicker">
            <span>{cafe.area}, Cebu</span>
            {cafe.vibe && <span>· {cafe.vibe}</span>}
            {cafe.isCustom && <span>· Added by you</span>}
          </div>
          <h1>{cafe.name}</h1>
          <div className="address-row">
            <p className="address">
              <MapPin size={16} />
              {cafe.address}
            </p>
            <button
              type="button"
              className="button compact"
              onClick={copyAddress}
              aria-label="Copy address"
            >
              {addressCopied ? <Check size={14} /> : <Copy size={14} />}
              {addressCopied ? 'Copied' : 'Copy address'}
            </button>
          </div>
        </div>
        <div className="detail-actions">
          <button type="button" className="button" onClick={share}>
            <Share2 size={16} />
            Share
          </button>
          <button
            type="button"
            className={`button ${favorited ? 'selected' : ''}`}
            onClick={() => onToggleFavorite(cafe.id)}
            aria-pressed={favorited}
          >
            <Heart size={16} fill={favorited ? 'currentColor' : 'none'} />
            {favorited ? 'Saved' : 'Save cafe'}
          </button>
        </div>
      </div>

      <div role="status" className={message ? 'notice' : ''}>
        {message}
      </div>

      {message.includes('Copy the link') && (
        <label className="share-fallback">
          Cafe link
          <input
            readOnly
            value={window.location.origin + '/cafe/' + cafe.slug}
            onFocus={(e) => e.target.select()}
          />
        </label>
      )}

      <div className="detail-layout">
        <div className="detail-main">
          <div className="detail-photo">
            <CafeImage
              key={photo?.src || 'placeholder'}
              photo={photo}
              name={cafe.name}
              area={cafe.area}
              sizes="(max-width: 1024px) 100vw, 720px"
              eager
            />
          </div>
          {photo && (
            <p className="photo-credit">
              Photo:{' '}
              <a href={photo.sourceUrl} target="_blank" rel="noreferrer">
                {photo.credit}
              </a>{' '}
              · {photo.license}
            </p>
          )}
          {cafe.photos.length > 1 && (
            <div className="gallery-controls" aria-label="Photo gallery">
              {cafe.photos.map((p, i) => (
                <button
                  type="button"
                  className="chip"
                  key={p.src}
                  aria-pressed={photoIndex === i}
                  onClick={() => setPhotoIndex(i)}
                >
                  Photo {i + 1}
                </button>
              ))}
            </div>
          )}

          <section className="detail-section">
            <h2>Overview</h2>
            <p>{cafe.description}</p>
            {cafe.goodFor?.length > 0 && (
              <div className="good-for-grid" aria-label="Best for">
                {cafe.goodFor.map((item) => (
                  <span className="good-for-pill" key={item}>
                    {item}
                  </span>
                ))}
              </div>
            )}
            <div className="tag-row">
              {cafe.tags.map((tag) => (
                <Link className="chip" key={tag} to={'/?tag=' + encodeURIComponent(tag)}>
                  {tag.replaceAll('-', ' ')}
                </Link>
              ))}
            </div>
          </section>

          {cafe.menuHighlights?.length > 0 && (
            <section className="detail-section">
              <h2>Menu & typical prices</h2>
              <div className="menu-list">
                {cafe.menuHighlights.map((item) => (
                  <div className="menu-item" key={item.name}>
                    <div>
                      <strong>{item.name}</strong>
                      <span>{item.category}</span>
                    </div>
                    <strong>₱{item.pricePhp}</strong>
                  </div>
                ))}
              </div>
              <p className="fine-print">
                {cafe.priceNote || 'Typical Cebu branch pricing; items may vary.'}
              </p>
            </section>
          )}

          <section className="detail-section">
            <h2>Amenities</h2>
            <div className="amenity-grid">
              {[
                [Wifi, 'Wi-Fi', titleCase(cafe.wifiQuality)],
                [Volume2, 'Noise level', titleCase(cafe.noiseLevel)],
                [Plug, 'Power outlets', confirm(cafe.hasOutlets)],
                [
                  PawPrint,
                  'Pet policy',
                  cafe.petFriendly == null
                    ? 'Unconfirmed'
                    : cafe.petFriendly
                      ? 'Pets welcome'
                      : 'No pets',
                ],
              ].map(([Icon, label, value]) => (
                <div className="amenity" key={label}>
                  <Icon size={18} />
                  <div>
                    <span>{label}</span>
                    <strong>{value}</strong>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="detail-section" ref={locationRef}>
            <h2>Location</h2>
            <p style={{ marginBottom: '12px' }}>{cafe.address}</p>
            {hasCoordinates(cafe) ? (
              showMap ? (
                <Suspense fallback={<MapSkeleton compact />}>
                  <MapView cafes={mapCafes} now={now} compact theme={theme} />
                </Suspense>
              ) : (
                <MapSkeleton compact />
              )
            ) : (
              <p className="notice">
                Exact coordinates are unconfirmed. Use Google Maps or Apple Maps below.
              </p>
            )}
            <div className="detail-actions" style={{ marginTop: '12px' }}>
              <a className="button primary" href={google} target="_blank" rel="noreferrer">
                <Navigation size={15} />
                Google Maps directions
              </a>
              <a className="button" href={apple} target="_blank" rel="noreferrer">
                Apple Maps <ExternalLink size={14} />
              </a>
            </div>
          </section>
        </div>

        <aside className="detail-sidebar">
          <section className="info-panel" aria-labelledby="visited-heading">
            <h2 id="visited-heading">Visited & notes</h2>
            <button
              type="button"
              className={`button full-width ${entry.visited ? 'selected' : ''}`}
              aria-pressed={entry.visited}
              onClick={() => onToggleVisited(cafe.id)}
            >
              <Check size={15} />
              {entry.visited
                ? `Visited${entry.visitedAt ? ` · ${entry.visitedAt}` : ''}`
                : 'Mark as visited'}
            </button>
            <div>
              <span className="fine-print">Your rating</span>
              <div className="star-row" role="group" aria-label="Personal rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className={`star-button ${entry.rating && entry.rating >= star ? 'filled' : ''}`}
                    aria-label={`Rate ${star} out of 5 stars`}
                    aria-pressed={entry.rating === star}
                    onClick={() => onSetRating(cafe.id, star)}
                  >
                    <Star
                      size={15}
                      fill={entry.rating && entry.rating >= star ? 'currentColor' : 'none'}
                    />
                  </button>
                ))}
              </div>
            </div>
            <label className="form-field">
              Private study / coffee note
              <textarea
                className="passport-note"
                value={entry.note}
                onChange={(e) => onSetNote(cafe.id, e.target.value)}
                placeholder="Favorite seat, Wi-Fi corner, go-to order…"
              />
            </label>
            <span className="fine-print">Saved in this browser only.</span>
          </section>

          <section className="info-panel">
            <OpenStatus cafe={cafe} now={now} />
            <h2>
              <Clock3 size={18} />
              Opening hours
            </h2>
            <p className="fine-print">Asia/Manila time</p>
            <dl className="hours-list">
              {[1, 2, 3, 4, 5, 6, 0].map((day) => (
                <div key={day} className={day === today ? 'today' : ''}>
                  <dt>
                    {DAY_LABELS[day]}
                    {day === today && <small>Today</small>}
                  </dt>
                  <dd>{formatHours(cafe.hours[DAYS[day]])}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="info-panel">
            <h2>Contact & links</h2>
            <p>
              Price tier: <strong>{cafe.priceRange || 'Unconfirmed'}</strong>
            </p>
            {cafe.contact.phone && (
              <a className="button full-width" href={`tel:${cafe.contact.phone}`}>
                <Phone size={15} />
                Call {cafe.contact.phone}
              </a>
            )}
            <a
              className="button full-width"
              href={cafe.contact.website}
              target="_blank"
              rel="noreferrer"
            >
              Official website <ArrowUpRight size={15} />
            </a>
          </section>

          <section className="source-panel">
            <h2>Sources</h2>
            <p className="fine-print">
              Reviewed{' '}
              {new Date(cafe.checkedAt + 'T00:00:00+08:00').toLocaleDateString('en-PH', {
                timeZone: 'Asia/Manila',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
              .
            </p>
            {cafe.sources?.length > 0 && (
              <ul>
                {cafe.sources.map((s) => (
                  <li key={s.url}>
                    <a href={s.url} target="_blank" rel="noreferrer">
                      {s.label}
                      <ArrowUpRight size={12} />
                    </a>
                    <small>{s.fields.join(', ')}</small>
                  </li>
                ))}
              </ul>
            )}
            <button
              type="button"
              className="button compact full-width"
              onClick={() => openSuggestModal('report', cafe)}
            >
              <Flag size={14} />
              Report an update
            </button>
            {cafe.isCustom && (
              <button
                type="button"
                className="button compact full-width"
                onClick={() => {
                  onRemoveCustom(cafe.id);
                  navigate('/');
                }}
              >
                <Trash2 size={14} />
                Remove custom cafe
              </button>
            )}
          </section>
        </aside>
      </div>

      {similarCafes.length > 0 && (
        <section className="similar-section" aria-labelledby="similar-heading">
          <h2 id="similar-heading">Nearby & similar cafes</h2>
          <div className="cafe-grid">
            {similarCafes.map((item) => (
              <CafeCard
                key={item.id}
                cafe={item}
                now={now}
                isFavorite={isFavorite(item.id)}
                onToggleFavorite={onToggleFavorite}
                viewMode="grid"
                passportEntry={passport.getEntry(item.id)}
              />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
