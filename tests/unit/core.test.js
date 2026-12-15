import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getOpenStatus, manilaParts, minutes, formatHours } from '../../src/utils/hours.js';
import {
  discover,
  DEFAULTS,
  readFilters,
  writeFilters,
  distanceKm,
  findSimilarCafes,
} from '../../src/utils/discovery.js';
import { parseFavorites } from '../../src/utils/favorites.js';
import { parsePassport } from '../../src/utils/passport.js';
import { createCustomCafe, parseCustomCafes } from '../../src/utils/customCafes.js';
import { resolveTheme } from '../../src/utils/theme.js';
import { resolveMapTilerKey, mapTilerStyleUrl } from '../../src/utils/maptiler.js';
import { shareCafe } from '../../src/utils/share.js';
import { validateCafes } from '../../scripts/validate-data.mjs';

const week = (value) =>
  Object.fromEntries(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((day) => [day, value]));
const at = (date) => new Date(date + '+08:00');

test('Manila date boundaries are independent of the machine timezone', () => {
  assert.deepEqual(manilaParts(new Date('2026-09-20T16:30:00Z')), { day: 1, minute: 30 });
});

test('overnight hours come from the previous day, including closed current days', () => {
  const hours = {
    ...week([]),
    fri: [{ open: '18:00', close: '02:00' }],
    sat: [{ open: '10:00', close: '23:00' }],
  };
  assert.equal(getOpenStatus(hours, at('2026-09-19T01:00:00')).isOpen, true);
  assert.equal(getOpenStatus(hours, at('2026-09-19T02:00:00')).isOpen, false);
  assert.equal(getOpenStatus({ ...hours, sat: [] }, at('2026-09-19T01:00:00')).isOpen, true);
  assert.equal(getOpenStatus(hours, at('2026-09-18T01:00:00')).isOpen, false);
});

test('same-day closing, midnight closing, and next opening have correct boundaries', () => {
  const hours = {
    ...week([]),
    mon: [{ open: '08:00', close: '00:00' }],
    wed: [{ open: '09:00', close: '18:00' }],
  };
  assert.equal(getOpenStatus(hours, at('2026-09-21T08:00:00')).isOpen, true);
  assert.equal(getOpenStatus(hours, at('2026-09-22T00:00:00')).isOpen, false);
  assert.match(getOpenStatus(hours, at('2026-09-21T01:00:00')).label, /8:00 AM/);
  assert.match(getOpenStatus(hours, at('2026-09-22T01:00:00')).label, /tomorrow 9:00 AM/);
  assert.match(getOpenStatus(hours, at('2026-09-23T18:00:00')).label, /Monday 8:00 AM/);
});

test('unknown yesterday does not hide known today hours', () => {
  const hours = {
    ...week(null),
    mon: [{ open: '09:00', close: '18:00' }],
  };
  const status = getOpenStatus(hours, at('2026-09-21T07:00:00'));
  assert.equal(status.state, 'closed');
  assert.match(status.label, /9:00 AM/);
});

test('unknown, malformed, 24-hour and multiple intervals', () => {
  assert.equal(getOpenStatus(week(null)).state, 'unknown');
  assert.equal(getOpenStatus(week('24h')).isOpen, true);
  assert.equal(getOpenStatus(week([{ open: '99:00', close: '12:00' }])).state, 'unknown');
  assert.equal(minutes('13:99'), null);
  assert.equal(formatHours(null), 'Hours unconfirmed');
  assert.equal(formatHours([]), 'Closed');
  const split = week([
    { open: '08:00', close: '12:00' },
    { open: '14:00', close: '18:00' },
  ]);
  assert.match(getOpenStatus(split, at('2026-09-21T13:00:00')).label, /2:00 PM/);
  assert.equal(getOpenStatus(split, at('2026-09-21T14:00:00')).isOpen, true);
});

const cafe = (id, name, extra = {}) => ({
  id,
  name,
  address: 'Cebu',
  description: 'Coffee',
  area: 'Ramos',
  tags: ['study-friendly'],
  priceRange: null,
  wifiQuality: null,
  noiseLevel: null,
  hasOutlets: null,
  petFriendly: null,
  lat: 10.3,
  lng: 123.9,
  hours: week(null),
  ...extra,
});

const data = [
  cafe('cafe-001', 'Zeta', {
    priceRange: '₱',
    hasOutlets: true,
    wifiQuality: 'available',
    hours: week('24h'),
  }),
  cafe('cafe-002', 'Álpha', { priceRange: '₱₱', hasOutlets: false, lat: 10.4 }),
  cafe('cafe-003', 'Beta'),
];

test('combined filters, normalized queries, favorites, visited and unknown amenities', () => {
  assert.deepEqual(
    discover(data, {
      ...DEFAULTS,
      q: ' STUDY friendly ',
      outlets: true,
      wifi: 'available',
      open: true,
    }).map((c) => c.id),
    ['cafe-001'],
  );
  assert.equal(discover(data, { ...DEFAULTS, q: 'alpha' })[0].id, 'cafe-002');
  assert.equal(discover(data, { ...DEFAULTS, pets: true }).length, 0);
  assert.equal(discover(data, { ...DEFAULTS, favorites: true }, ['cafe-003'])[0].id, 'cafe-003');
  assert.equal(
    discover(data, { ...DEFAULTS, visited: true }, [], null, new Date(), {
      'cafe-002': { visited: true },
    })[0].id,
    'cafe-002',
  );
  assert.equal(discover(data, { ...DEFAULTS, area: 'Banilad' }).length, 0);
});

test('name, price, and open ordering, with unknown prices last', () => {
  assert.deepEqual(
    discover(data, DEFAULTS).map((c) => c.id),
    ['cafe-002', 'cafe-003', 'cafe-001'],
  );
  assert.deepEqual(
    discover(data, { ...DEFAULTS, sort: 'price' }).map((c) => c.id),
    ['cafe-001', 'cafe-002', 'cafe-003'],
  );
  assert.deepEqual(
    discover(data, { ...DEFAULTS, sort: 'open' }).map((c) => c.id),
    ['cafe-001', 'cafe-002', 'cafe-003'],
  );
});

test('distance uses kilometers, handles unknown coordinates, and sorts nearest', () => {
  assert.equal(distanceKm({ lat: 0, lng: 0 }, { lat: 0, lng: 0 }), 0);
  assert.ok(Math.abs(distanceKm({ lat: 0, lng: 0 }, { lat: 0, lng: 1 }) - 111.195) < 0.01);
  assert.equal(distanceKm(null, data[0]), null);
  assert.equal(distanceKm({ lat: null, lng: null }, data[0]), null);
  assert.equal(
    discover(data, { ...DEFAULTS, sort: 'nearest' }, [], { lat: 10.4, lng: 123.9 })[0].id,
    'cafe-002',
  );
  assert.equal(discover(data, { ...DEFAULTS, sort: 'nearest' })[0].id, 'cafe-002');
});

test('URL roundtrip and invalid enum defaults', () => {
  const f = {
    ...DEFAULTS,
    q: 'coffee & study',
    tags: ['study-friendly', 'bakery'],
    open: true,
    visited: true,
    view: 'map',
    sort: 'open',
    favorites: true,
  };
  assert.deepEqual(readFilters(writeFilters(f)), f);
  assert.equal(readFilters(new URLSearchParams('view=bad&sort=bad')).view, 'grid');
  assert.deepEqual(readFilters(new URLSearchParams('tag=a&tag=a')).tags, ['a']);
});

test('favorites, passport, custom cafes, theme and google maps key resolution survive malformed inputs', () => {
  for (const input of ['null', '{}', 'not json', '123']) {
    assert.deepEqual(parseFavorites(input), []);
    assert.deepEqual(parsePassport(input), {});
    assert.deepEqual(parseCustomCafes(input), []);
  }
  assert.deepEqual(parseFavorites('["cafe-001","cafe-001",42,null,"invalid","custom-test-1"]'), [
    'cafe-001',
    'custom-test-1',
  ]);
  const passport = parsePassport(
    JSON.stringify({
      'cafe-002': { visited: true, visitedAt: '2026-12-15', rating: 5, note: 'Quiet corner' },
      badId: { visited: true, rating: 9 },
      'cafe-003': { visited: false, rating: 99, note: '' },
    }),
  );
  assert.deepEqual(Object.keys(passport), ['cafe-002']);
  assert.equal(passport['cafe-002'].rating, 5);

  const created = createCustomCafe({
    name: 'Test Roastery',
    area: 'Lahug',
    address: 'Salinas Dr, Cebu City',
    hoursPreset: '24h',
  });
  assert.ok(created);
  assert.match(created.id, /^custom-test-roastery-/);
  assert.equal(created.hours.mon, '24h');

  assert.equal(resolveTheme('dark', false), 'dark');
  assert.equal(resolveTheme(null, true), 'dark');
  assert.equal(resolveTheme(null, false), 'light');

  assert.equal(resolveMapTilerKey('env-key', 'stored-key'), 'env-key');
  assert.equal(resolveMapTilerKey('', ' stored-key '), 'stored-key');
  assert.equal(resolveMapTilerKey('', ''), '');
  assert.match(mapTilerStyleUrl('my-key', 'dark'), /streets-v2-dark\/style\.json\?key=my-key/);
});

test('share uses clipboard fallback and gracefully handles cancellation and failures', async () => {
  let copied;
  assert.equal(
    await shareCafe(data[0], 'https://example.com', {
      clipboard: {
        writeText: async (text) => {
          copied = text;
        },
      },
    }),
    'Link copied to clipboard.',
  );
  assert.equal(copied, 'https://example.com');
  assert.equal(
    await shareCafe(data[0], 'url', {
      share: async () => {
        throw { name: 'AbortError' };
      },
    }),
    '',
  );
  assert.match(await shareCafe(data[0], 'url', {}), /Copy the link/);
});

test('published 16-cafe dataset has real non-AI photos and powers all filters & similar cafes', () => {
  const cafes = JSON.parse(readFileSync('src/data/cafes.json', 'utf8'));
  validateCafes(cafes);
  assert.equal(cafes.length, 16);
  assert.ok(cafes.every((c) => c.photos[0].isIllustrative === false));

  for (const price of ['₱', '₱₱', '₱₱₱']) {
    assert.ok(discover(cafes, { ...DEFAULTS, price }).length > 0, `price ${price} must match`);
  }
  for (const noise of ['quiet', 'moderate', 'lively']) {
    assert.ok(discover(cafes, { ...DEFAULTS, noise }).length > 0, `noise ${noise} must match`);
  }
  assert.ok(discover(cafes, { ...DEFAULTS, pets: true }).length > 0);
  assert.ok(discover(cafes, { ...DEFAULTS, outlets: true }).length > 0);

  const similar = findSimilarCafes(cafes[0], cafes, 3);
  assert.equal(similar.length, 3);
  assert.ok(!similar.some((c) => c.id === cafes[0].id));
});
