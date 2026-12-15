import { useSyncExternalStore } from 'react';
import { parseFavorites, STORAGE_KEY } from '../utils/favorites';
const listeners = new Set();
let favorites = [];
try {
  favorites = parseFavorites(localStorage.getItem(STORAGE_KEY));
} catch {
  /* Memory-only when storage is blocked. */
}
function emit() {
  listeners.forEach((fn) => fn());
}
if (typeof window !== 'undefined')
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      favorites = parseFavorites(event.newValue);
      emit();
    }
  });
const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const snapshot = () => favorites;
export default function useFavorites() {
  const saved = useSyncExternalStore(subscribe, snapshot, snapshot);
  return {
    favorites: saved,
    isFavorite: (id) => saved.includes(id),
    toggleFavorite: (id) => {
      favorites = favorites.includes(id) ? favorites.filter((x) => x !== id) : [...favorites, id];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
      } catch {
        /* Retain current session. */
      }
      emit();
    },
  };
}
