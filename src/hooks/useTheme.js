import { useSyncExternalStore } from 'react';
import { applyTheme, resolveTheme, THEME_STORAGE_KEY } from '../utils/theme';

const listeners = new Set();

function readInitialTheme() {
  let stored = null;
  let prefersDark = false;
  try {
    stored = localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    /* Storage blocked. */
  }
  if (typeof window !== 'undefined' && window.matchMedia) {
    prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  return resolveTheme(stored, prefersDark);
}

let currentTheme = readInitialTheme();
applyTheme(currentTheme);

function emit() {
  listeners.forEach((fn) => fn());
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === THEME_STORAGE_KEY || event.key === null) {
      const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
      currentTheme = resolveTheme(event.newValue, prefersDark);
      applyTheme(currentTheme);
      emit();
    }
  });
}

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const snapshot = () => currentTheme;

export default function useTheme() {
  const theme = useSyncExternalStore(subscribe, snapshot, snapshot);
  const toggleTheme = () => {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(currentTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, currentTheme);
    } catch {
      /* Memory-only fallback when storage is blocked. */
    }
    emit();
  };
  return { theme, toggleTheme };
}
