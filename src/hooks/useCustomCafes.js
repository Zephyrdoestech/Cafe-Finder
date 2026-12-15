import { useSyncExternalStore } from 'react';
import { createCustomCafe, CUSTOM_CAFES_STORAGE_KEY, parseCustomCafes } from '../utils/customCafes';

const listeners = new Set();
let customState = [];
try {
  customState = parseCustomCafes(localStorage.getItem(CUSTOM_CAFES_STORAGE_KEY));
} catch {
  /* Memory-only when storage is blocked. */
}

function emit() {
  listeners.forEach((fn) => fn());
}

function persist() {
  try {
    localStorage.setItem(CUSTOM_CAFES_STORAGE_KEY, JSON.stringify(customState));
  } catch {
    /* Retain current session. */
  }
  emit();
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === CUSTOM_CAFES_STORAGE_KEY || event.key === null) {
      customState = parseCustomCafes(event.newValue);
      emit();
    }
  });
}

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const snapshot = () => customState;

export default function useCustomCafes() {
  const customCafes = useSyncExternalStore(subscribe, snapshot, snapshot);

  return {
    customCafes,
    addCustomCafe: (form) => {
      const created = createCustomCafe(form);
      if (!created) return null;
      customState = [created, ...customState];
      persist();
      return created;
    },
    removeCustomCafe: (id) => {
      customState = customState.filter((c) => c.id !== id);
      persist();
    },
  };
}
