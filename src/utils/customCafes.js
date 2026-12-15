import { DAYS } from './hours.js';

export const CUSTOM_CAFES_STORAGE_KEY = 'cebu-cafe-finder-custom-cafes';

const HOUR_PRESETS = {
  regular: [{ open: '08:00', close: '20:00' }],
  early: [{ open: '07:00', close: '18:00' }],
  late: [{ open: '10:00', close: '00:00' }],
  '24h': '24h',
};

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

export function createCustomCafe(form) {
  const name = String(form?.name || '').trim();
  const area = String(form?.area || '').trim();
  const address = String(form?.address || '').trim();
  if (!name || !area || !address) return null;

  const baseSlug = slugify(name) || 'local-cafe';
  const suffix = Math.random().toString(36).slice(2, 6);
  const slug = `custom-${baseSlug}-${suffix}`;
  const scheduleValue = HOUR_PRESETS[form?.hoursPreset] || HOUR_PRESETS.regular;
  const hours = Object.fromEntries(DAYS.map((day) => [day, scheduleValue]));

  const tags = ['community-pick'];
  if (form?.hoursPreset === '24h') tags.push('open-24/7');
  if (form?.hasOutlets) tags.push('outlets');
  if (form?.wifiQuality === 'fast') tags.push('fast-wifi');
  if (form?.petFriendly) tags.push('pet-friendly');

  const today = new Date().toISOString().slice(0, 10);

  return {
    id: slug,
    slug,
    name,
    area,
    address,
    lat: null,
    lng: null,
    coordinateAccuracy: 'approximate',
    priceRange: ['₱', '₱₱', '₱₱₱'].includes(form?.priceRange) ? form.priceRange : '₱₱',
    priceNote: 'Added to your personal local guide.',
    vibe: String(form?.vibe || 'Local gem').trim() || 'Local gem',
    hours,
    tags,
    wifiQuality: ['available', 'fast', 'slow', 'none'].includes(form?.wifiQuality)
      ? form.wifiQuality
      : 'available',
    noiseLevel: ['quiet', 'moderate', 'lively'].includes(form?.noiseLevel)
      ? form.noiseLevel
      : 'moderate',
    hasOutlets: Boolean(form?.hasOutlets),
    petFriendly: Boolean(form?.petFriendly),
    photos: [],
    goodFor: ['Added by you'],
    menuHighlights: [],
    dataConfidence: { hours: 'estimated', amenities: 'estimated', prices: 'estimated' },
    description:
      String(form?.description || '').trim() ||
      `Personal cafe addition in ${area}, saved locally in this browser.`,
    contact: {
      website: 'https://www.openstreetmap.org/search?query=' + encodeURIComponent(`${name} Cebu`),
      phone: null,
    },
    checkedAt: today,
    sources: [],
    isCustom: true,
  };
}

export function parseCustomCafes(raw) {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (c) =>
        c &&
        typeof c === 'object' &&
        typeof c.id === 'string' &&
        /^custom-[a-z0-9-]+$/.test(c.id) &&
        typeof c.slug === 'string' &&
        typeof c.name === 'string' &&
        c.name.trim(),
    );
  } catch {
    return [];
  }
}
