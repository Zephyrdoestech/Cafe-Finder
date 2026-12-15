export const MAPTILER_KEY_STORAGE = 'cebu-cafe-maptiler-key';

export function getEnvMapTilerKey() {
  return (import.meta.env?.VITE_MAPTILER_API_KEY || '').trim();
}

export function getStoredMapTilerKey() {
  try {
    return (localStorage.getItem(MAPTILER_KEY_STORAGE) || '').trim();
  } catch {
    return '';
  }
}

export function resolveMapTilerKey(
  envKey = getEnvMapTilerKey(),
  storedKey = getStoredMapTilerKey(),
) {
  return (envKey || storedKey || '').trim();
}

export function mapTilerStyleUrl(apiKey, theme = 'light') {
  const style = theme === 'dark' ? 'streets-v2-dark' : 'streets-v2';
  return `https://api.maptiler.com/maps/${style}/style.json?key=${encodeURIComponent(apiKey)}`;
}
