import { VALID_CAFE_ID } from './favorites.js';

export const PASSPORT_STORAGE_KEY = 'cebu-cafe-finder-passport';

export const EMPTY_ENTRY = {
  visited: false,
  visitedAt: null,
  rating: null,
  note: '',
};

export function sanitizeEntry(entry) {
  if (!entry || typeof entry !== 'object') return { ...EMPTY_ENTRY };
  const visited = entry.visited === true;
  const visitedAt =
    visited && typeof entry.visitedAt === 'string' && /^\d{4}-\d{2}-\d{2}/.test(entry.visitedAt)
      ? entry.visitedAt.slice(0, 10)
      : null;
  const rating =
    Number.isInteger(entry.rating) && entry.rating >= 1 && entry.rating <= 5 ? entry.rating : null;
  const note = typeof entry.note === 'string' ? entry.note.slice(0, 500) : '';
  return { visited, visitedAt, rating, note };
}

export function isMeaningfulEntry(entry) {
  return Boolean(entry.visited || entry.rating !== null || entry.note.trim().length > 0);
}

export function parsePassport(raw) {
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out = {};
    for (const [id, entry] of Object.entries(parsed)) {
      if (!VALID_CAFE_ID.test(id)) continue;
      const clean = sanitizeEntry(entry);
      if (isMeaningfulEntry(clean)) out[id] = clean;
    }
    return out;
  } catch {
    return {};
  }
}
