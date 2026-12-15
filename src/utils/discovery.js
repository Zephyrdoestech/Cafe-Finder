import { getOpenStatus } from './hours.js';

export const DEFAULTS = {
  q: '',
  area: '',
  price: '',
  wifi: '',
  noise: '',
  vibe: '',
  tags: [],
  outlets: false,
  pets: false,
  open: false,
  visited: false,
  sort: 'name',
  view: 'grid',
  favorites: false,
};

export function readFilters(params) {
  const state = { ...DEFAULTS, tags: [...new Set(params.getAll('tag'))] };
  for (const key of ['q', 'area', 'price', 'wifi', 'noise', 'vibe']) {
    state[key] = params.get(key) || '';
  }
  for (const key of ['outlets', 'pets', 'open', 'favorites', 'visited']) {
    state[key] = params.get(key) === 'true';
  }
  if (['name', 'price', 'nearest', 'open'].includes(params.get('sort'))) {
    state.sort = params.get('sort');
  }
  if (['grid', 'list', 'map'].includes(params.get('view'))) {
    state.view = params.get('view');
  }
  return state;
}

export function writeFilters(state) {
  const params = new URLSearchParams();
  Object.entries(state).forEach(([key, value]) => {
    if (key === 'tags') value.forEach((tag) => params.append('tag', tag));
    else if (value && value !== DEFAULTS[key]) params.set(key, String(value));
  });
  return params;
}

export function hasCoordinates(cafe) {
  return (
    Number.isFinite(cafe.lat) &&
    Number.isFinite(cafe.lng) &&
    Math.abs(cafe.lat) <= 90 &&
    Math.abs(cafe.lng) <= 180
  );
}

export function distanceKm(a, b) {
  if (!a || !b || !hasCoordinates(a) || !hasCoordinates(b)) return null;
  const rad = (n) => (n * Math.PI) / 180;
  const d =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(Math.min(1, d)));
}

const normalize = (value) =>
  String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[-—]/g, ' ');

export function discover(
  cafes,
  f,
  favorites = [],
  position = null,
  now = new Date(),
  passport = {},
) {
  return cafes
    .filter((c) => {
      const menuText = (c.menuHighlights || []).map((m) => m.name).join(' ');
      const text = normalize(
        [
          c.name,
          c.area,
          c.address,
          c.description,
          c.vibe || '',
          ...(c.tags || []),
          ...(c.goodFor || []),
          menuText,
        ].join(' '),
      );
      return (
        normalize(f.q)
          .trim()
          .split(/\s+/)
          .every((word) => text.includes(word)) &&
        (!f.favorites || favorites.includes(c.id)) &&
        (!f.visited || Boolean(passport?.[c.id]?.visited)) &&
        (!f.area || c.area === f.area) &&
        (!f.price || c.priceRange === f.price) &&
        (!f.wifi || c.wifiQuality === f.wifi) &&
        (!f.noise || c.noiseLevel === f.noise) &&
        (!f.vibe || c.vibe === f.vibe) &&
        (!f.outlets || c.hasOutlets === true) &&
        (!f.pets || c.petFriendly === true) &&
        (!f.open || getOpenStatus(c.hours, now).isOpen) &&
        f.tags.every((t) => c.tags.includes(t))
      );
    })
    .map((c) => ({ ...c, distance: distanceKm(position, c) }))
    .sort((a, b) => {
      const byName = a.name.localeCompare(b.name);
      if (f.sort === 'price') {
        return (a.priceRange?.length || 99) - (b.priceRange?.length || 99) || byName;
      }
      if (f.sort === 'nearest') {
        return (a.distance ?? Infinity) - (b.distance ?? Infinity) || byName;
      }
      if (f.sort === 'open') {
        const aOpen = getOpenStatus(a.hours, now).isOpen ? 0 : 1;
        const bOpen = getOpenStatus(b.hours, now).isOpen ? 0 : 1;
        return aOpen - bOpen || byName;
      }
      return byName;
    });
}

export function findSimilarCafes(target, allCafes, limit = 3) {
  if (!target) return [];
  const targetTags = new Set(target.tags || []);
  return allCafes
    .filter((c) => c.id !== target.id)
    .map((c) => {
      let score = 0;
      if (c.area === target.area) score += 3;
      if (c.vibe && c.vibe === target.vibe) score += 2;
      for (const tag of c.tags || []) {
        if (targetTags.has(tag)) score += 1;
      }
      const dist = distanceKm(target, c);
      if (dist !== null) {
        if (dist < 2) score += 2;
        else if (dist < 5) score += 1;
      }
      return { cafe: c, score, dist: dist ?? Infinity };
    })
    .sort((a, b) => b.score - a.score || a.dist - b.dist || a.cafe.name.localeCompare(b.cafe.name))
    .slice(0, limit)
    .map((entry) => entry.cafe);
}

export const MOODS = [
  {
    id: 'deep-focus',
    title: 'Deep Focus & Study',
    subtitle: 'Quiet rooms, reliable Wi-Fi, and power outlets.',
    filterPatch: { noise: 'quiet', outlets: true },
  },
  {
    id: 'all-nighter',
    title: 'Late-Night & 24/7',
    subtitle: 'Open past midnight for deadlines and night owls.',
    filterPatch: { tags: ['open-24/7'] },
  },
  {
    id: 'specialty-coffee',
    title: 'Specialty Pour-Over',
    subtitle: 'Single-origin roasters and precision espresso bars.',
    filterPatch: { vibe: 'Specialty coffee' },
  },
  {
    id: 'brunch-catchup',
    title: 'Brunch & Catch-Up',
    subtitle: 'Pastries, warm meals, and relaxed table seating.',
    filterPatch: { tags: ['bakery'] },
  },
  {
    id: 'pet-patio',
    title: 'Pet-Friendly Patio',
    subtitle: 'Bring your dog along for coffee and fresh air.',
    filterPatch: { pets: true },
  },
  {
    id: 'budget-study',
    title: 'Budget-Friendly',
    subtitle: 'Great coffee and workspace value under ₱150.',
    filterPatch: { price: '₱' },
  },
];

export function matchMood(cafes, moodId, { openOnly = false, now = new Date() } = {}) {
  const pool = openOnly ? cafes.filter((c) => getOpenStatus(c.hours, now).isOpen) : cafes;
  return pool
    .map((c) => {
      let score = 0;
      const reasons = [];
      const is24h = c.tags?.includes('open-24/7');

      if (moodId === 'deep-focus') {
        if (c.noiseLevel === 'quiet') {
          score += 4;
          reasons.push('Quiet atmosphere');
        }
        if (c.wifiQuality === 'fast') {
          score += 3;
          reasons.push('Fast Wi-Fi');
        } else if (c.wifiQuality === 'available') {
          score += 1;
          reasons.push('Wi-Fi available');
        }
        if (c.hasOutlets) {
          score += 2;
          reasons.push('Power outlets');
        }
        if (c.tags?.includes('study-friendly') || c.tags?.includes('coworking')) score += 2;
      } else if (moodId === 'all-nighter') {
        if (is24h) {
          score += 5;
          reasons.push('Open 24/7');
        }
        if (c.tags?.includes('open-late')) {
          score += 4;
          reasons.push('Open past midnight');
        }
        if (c.hasOutlets) {
          score += 2;
          reasons.push('Power outlets');
        }
        if (c.wifiQuality === 'fast') score += 1;
      } else if (moodId === 'specialty-coffee') {
        if (c.vibe === 'Specialty coffee') {
          score += 5;
          reasons.push('Specialty coffee bar');
        }
        if (c.tags?.includes('specialty-coffee') || c.tags?.includes('pour-over')) {
          score += 3;
          reasons.push('Craft pour-over & espresso');
        }
        if (c.tags?.includes('roastery')) {
          score += 2;
          reasons.push('In-house roaster');
        }
      } else if (moodId === 'brunch-catchup') {
        if (c.vibe === 'Cafe & bakery' || c.vibe === 'Brunch cafe') {
          score += 4;
          reasons.push(c.vibe);
        }
        if (c.tags?.includes('meals')) {
          score += 3;
          reasons.push('Full meals');
        }
        if (c.tags?.includes('bakery') || c.tags?.includes('pastries')) {
          score += 2;
          reasons.push('Fresh pastries');
        }
      } else if (moodId === 'pet-patio') {
        if (c.petFriendly) {
          score += 6;
          reasons.push('Pets welcome');
        }
        if (c.tags?.includes('outdoor-seating')) {
          score += 3;
          reasons.push('Outdoor seating');
        }
      } else if (moodId === 'budget-study') {
        if (c.priceRange === '₱') {
          score += 5;
          reasons.push('Budget tier (₱)');
        } else if (c.priceRange === '₱₱') {
          score += 2;
          reasons.push('Mid-range (₱₱)');
        }
        if (c.hasOutlets) {
          score += 2;
          reasons.push('Power outlets');
        }
        if (c.wifiQuality === 'fast') score += 1;
      }

      return { cafe: c, score, reasons };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.cafe.name.localeCompare(b.cafe.name))
    .slice(0, 3);
}
