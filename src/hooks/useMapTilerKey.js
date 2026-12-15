import { useSyncExternalStore } from 'react';
import {
  getEnvMapTilerKey,
  getStoredMapTilerKey,
  MAPTILER_KEY_STORAGE,
  resolveMapTilerKey,
} from '../utils/maptiler';

const listeners = new Set();
let storedKey = getStoredMapTilerKey();

function emit() {
  listeners.forEach((fn) => fn());
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === MAPTILER_KEY_STORAGE || event.key === null) {
      storedKey = getStoredMapTilerKey();
      emit();
    }
  });
}

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

const snapshot = () => storedKey;

export default function useMapTilerKey() {
  const currentStored = useSyncExternalStore(subscribe, snapshot, snapshot);
  const envKey = getEnvMapTilerKey();
  const apiKey = resolveMapTilerKey(envKey, currentStored);

  const saveKey = (next) => {
    const clean = String(next || '').trim();
    storedKey = clean;
    try {
      if (clean) localStorage.setItem(MAPTILER_KEY_STORAGE, clean);
      else localStorage.removeItem(MAPTILER_KEY_STORAGE);
    } catch {
      /* Memory-only fallback. */
    }
    emit();
  };

  const clearKey = () => saveKey('');

  return {
    apiKey,
    isFromEnv: Boolean(envKey),
    saveKey,
    clearKey,
  };
}
