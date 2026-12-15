import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, SlidersHorizontal, X, LocateFixed } from 'lucide-react';

const labelTag = (tag) => tag.replaceAll('-', ' ');

export default function FilterBar({
  cafes,
  filters: f,
  update,
  clear,
  toggleTag,
  onLocate,
  locating,
}) {
  const [expanded, setExpanded] = useState(false);
  const [draft, setDraft] = useState(null);
  const debounceTimer = useRef(null);
  const inputValue = draft ?? f.q;

  useEffect(() => {
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, []);

  const handleSearchChange = (value) => {
    setDraft(value);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    if (value === '') {
      setDraft(null);
      update({ q: '' }, true);
      return;
    }
    debounceTimer.current = setTimeout(() => {
      update({ q: value }, true);
      setDraft(null);
    }, 180);
  };

  const areas = useMemo(
    () => [...new Set(cafes.map((c) => c.area).filter(Boolean))].sort(),
    [cafes],
  );
  const vibes = useMemo(
    () => [...new Set(cafes.map((c) => c.vibe).filter(Boolean))].sort(),
    [cafes],
  );
  const allTags = useMemo(() => [...new Set(cafes.flatMap((c) => c.tags || []))].sort(), [cafes]);

  const selects = useMemo(
    () => [
      ['area', 'Area', areas.map((x) => [x, x])],
      [
        'price',
        'Price',
        [
          ['₱', '₱ · Budget (up to ₱150)'],
          ['₱₱', '₱₱ · Mid-range (₱151–₱250)'],
          ['₱₱₱', '₱₱₱ · Premium (₱250+)'],
        ],
      ],
      [
        'wifi',
        'Wi-Fi',
        [
          ['fast', 'Fast'],
          ['available', 'Available'],
          ['slow', 'Slow'],
          ['none', 'Not available'],
        ],
      ],
      [
        'noise',
        'Noise',
        [
          ['quiet', 'Quiet'],
          ['moderate', 'Moderate'],
          ['lively', 'Lively'],
        ],
      ],
      ['vibe', 'Vibe', vibes.map((x) => [x, x])],
    ],
    [areas, vibes],
  );

  const active = ['q', 'area', 'price', 'wifi', 'noise', 'vibe', 'outlets', 'pets', 'open'].filter(
    (k) => f[k],
  );
  const count = active.length + f.tags.length;

  return (
    <div className="filter-panel">
      <div className="search-row">
        <div className="search-field">
          <Search size={17} aria-hidden="true" />
          <label className="sr-only" htmlFor="cafe-search">
            Search cafes
          </label>
          <input
            id="cafe-search"
            type="search"
            placeholder="Search by name, area, drink, or vibe…"
            value={inputValue}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>
        <button
          type="button"
          className={`button ${expanded ? 'selected' : ''}`}
          aria-expanded={expanded}
          aria-controls="advanced-filters"
          onClick={() => setExpanded(!expanded)}
        >
          <SlidersHorizontal size={15} />
          Filters{count > 0 && <span className="count">{count}</span>}
        </button>
        <button
          type="button"
          className="button locate-button"
          onClick={onLocate}
          disabled={locating}
        >
          <LocateFixed size={15} />
          {locating ? 'Locating…' : 'Near me'}
        </button>
      </div>

      {expanded && (
        <div id="advanced-filters" className="advanced-filters">
          <div className="select-grid">
            {selects.map(([key, label, options]) => (
              <label key={key}>
                {label}
                <select
                  aria-label={label}
                  value={f[key]}
                  onChange={(e) => update({ [key]: e.target.value })}
                >
                  <option value="">Any {label.toLowerCase()}</option>
                  {f[key] && !options.some(([v]) => v === f[key]) && (
                    <option value={f[key]}>{f[key]}</option>
                  )}
                  {options.map(([value, text]) => (
                    <option key={value} value={value}>
                      {text}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <div className="checkbox-row" style={{ marginTop: '12px' }}>
            <label>
              <input type="checkbox" checked={f.open} onChange={() => update({ open: !f.open })} />
              Open now
            </label>
            <label>
              <input
                type="checkbox"
                checked={f.outlets}
                onChange={() => update({ outlets: !f.outlets })}
              />
              Power outlets
            </label>
            <label>
              <input type="checkbox" checked={f.pets} onChange={() => update({ pets: !f.pets })} />
              Pet friendly
            </label>
          </div>
          <fieldset>
            <legend>Tags</legend>
            <div className="tag-row">
              {allTags.map((tag) => (
                <button
                  type="button"
                  key={tag}
                  className={`chip ${f.tags.includes(tag) ? 'selected' : ''}`}
                  aria-pressed={f.tags.includes(tag)}
                  onClick={() => toggleTag(tag)}
                >
                  {labelTag(tag)}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
      )}

      {count > 0 && (
        <div className="active-filters" aria-label="Active filters">
          {active.map((key) => (
            <button
              type="button"
              className="filter-token"
              key={key}
              onClick={() => {
                if (key === 'q') setDraft(null);
                update({ [key]: typeof f[key] === 'boolean' ? false : '' });
              }}
              aria-label={`Remove ${key} filter`}
            >
              {key === 'q'
                ? `“${f[key]}”`
                : typeof f[key] === 'boolean'
                  ? { open: 'Open now', outlets: 'Power outlets', pets: 'Pet friendly' }[key]
                  : `${key}: ${f[key]}`}
              <X size={12} />
            </button>
          ))}
          {f.tags.map((tag) => (
            <button type="button" className="filter-token" key={tag} onClick={() => toggleTag(tag)}>
              {labelTag(tag)}
              <X size={12} />
            </button>
          ))}
          <button
            type="button"
            className="text-button"
            onClick={() => {
              setDraft(null);
              clear();
            }}
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}
