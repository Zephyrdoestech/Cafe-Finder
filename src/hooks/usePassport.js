import { useSyncExternalStore } from 'react';
import {
  EMPTY_ENTRY,
  isMeaningfulEntry,
  parsePassport,
  PASSPORT_STORAGE_KEY,
  sanitizeEntry,
} from '../utils/passport';

const listeners = new Set();
let passportState = {};
try {
  passportState = parsePassport(localStorage.getItem(PASSPORT_STORAGE_KEY));
} catch {
  /* Memory-only when storage is blocked. */
}

function emit() {
  listeners.forEach((fn) => fn());
}

function persist() {
  try {
    localStorage.setItem(PASSPORT_STORAGE_KEY, JSON.stringify(passportState));
  } catch {
    /* Retain current session. */
  }
  emit();
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === PASSPORT_STORAGE_KEY || event.key === null) {
      passportState = parsePassport(event.newValue);
      emit();
    }
  });
}

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const snapshot = () => passportState;

export default function usePassport() {
  const passport = useSyncExternalStore(subscribe, snapshot, snapshot);

  const updateEntry = (id, patch) => {
    const next = sanitizeEntry({ ...(passportState[id] || EMPTY_ENTRY), ...patch });
    const copy = { ...passportState };
    if (isMeaningfulEntry(next)) copy[id] = next;
    else delete copy[id];
    passportState = copy;
    persist();
  };

  return {
    passport,
    getEntry: (id) => passport[id] || EMPTY_ENTRY,
    toggleVisited: (id) => {
      const current = passportState[id] || EMPTY_ENTRY;
      const nextVisited = !current.visited;
      updateEntry(id, {
        visited: nextVisited,
        visitedAt: nextVisited ? new Date().toISOString().slice(0, 10) : null,
      });
    },
    setRating: (id, rating) => {
      const current = passportState[id] || EMPTY_ENTRY;
      updateEntry(id, { rating: current.rating === rating ? null : rating });
    },
    setNote: (id, note) => {
      updateEntry(id, { note });
    },
  };
}
