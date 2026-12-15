export const STORAGE_KEY = 'cebu-cafe-finder-favorites';
export const VALID_CAFE_ID = /^(?:cafe-\d+|custom-[a-z0-9-]+)$/;

export function parseFavorites(raw) {
  try {
    const value = JSON.parse(raw);
    return Array.isArray(value)
      ? [...new Set(value.filter((id) => typeof id === 'string' && VALID_CAFE_ID.test(id)))]
      : [];
  } catch {
    return [];
  }
}
