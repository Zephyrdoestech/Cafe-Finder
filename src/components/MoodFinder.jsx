import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import { matchMood, MOODS } from '../utils/discovery';
import OpenStatus from './OpenStatus';

export default function MoodFinder({ cafes, now, onApplyMood, onClose }) {
  const [selectedMood, setSelectedMood] = useState(MOODS[0].id);
  const [openOnly, setOpenOnly] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const activeMood = MOODS.find((m) => m.id === selectedMood) || MOODS[0];
  const matches = matchMood(cafes, selectedMood, { openOnly, now });

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mood-finder-title"
      >
        <div className="modal-header">
          <div>
            <div className="eyebrow">
              <Sparkles size={13} /> HELP ME PICK
            </div>
            <h2 id="mood-finder-title">What kind of coffee day is it?</h2>
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label="Close mood finder"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={openOnly}
            onChange={(e) => setOpenOnly(e.target.checked)}
          />
          <span>Only show cafes open right now</span>
        </label>

        <div className="mood-grid">
          {MOODS.map((mood) => (
            <button
              type="button"
              key={mood.id}
              className={`mood-option ${selectedMood === mood.id ? 'active' : ''}`}
              aria-pressed={selectedMood === mood.id}
              onClick={() => setSelectedMood(mood.id)}
            >
              <strong>{mood.title}</strong>
              <span>{mood.subtitle}</span>
            </button>
          ))}
        </div>

        <div className="eyebrow">TOP CEBU MATCHES FOR {activeMood.title.toUpperCase()}</div>
        {matches.length === 0 ? (
          <p className="notice">
            No cafes match right now with “Open right now” enabled. Uncheck it to see all spots.
          </p>
        ) : (
          <div className="mood-results">
            {matches.map(({ cafe, reasons }) => (
              <Link
                key={cafe.id}
                to={`/cafe/${cafe.slug}`}
                className="mood-match"
                onClick={onClose}
              >
                <div className="mood-match-info">
                  <strong>{cafe.name}</strong>
                  <small>
                    {cafe.area} · {cafe.priceRange || '₱₱'}
                  </small>
                  <div className="mood-reasons">
                    <OpenStatus cafe={cafe} now={now} />
                    {reasons.map((r) => (
                      <span className="amenity-mini" key={r}>
                        {r}
                      </span>
                    ))}
                  </div>
                </div>
                <ArrowRight size={18} />
              </Link>
            ))}
          </div>
        )}

        <div className="detail-actions" style={{ marginTop: '20px' }}>
          <button
            type="button"
            className="button primary"
            onClick={() => {
              onApplyMood({ ...activeMood.filterPatch, open: openOnly });
              onClose();
            }}
          >
            Show all matching in directory <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
