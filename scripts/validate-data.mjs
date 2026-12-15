import assert from 'node:assert/strict';
import { DAYS, validIntervals } from '../src/utils/hours.js';

export function validateCafes(cafes) {
  assert.ok(Array.isArray(cafes) && cafes.length > 0, 'At least one sourced cafe is required');
  assert.equal(new Set(cafes.map((c) => c.id)).size, cafes.length, 'Unique IDs required');
  assert.equal(new Set(cafes.map((c) => c.slug)).size, cafes.length, 'Unique slugs required');
  for (const c of cafes) {
    assert.match(c.id, /^cafe-\d+$/);
    assert.match(c.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    for (const key of ['name', 'area', 'address', 'description']) {
      assert.ok(typeof c[key] === 'string' && c[key].trim(), `${c.id}: ${key} required`);
    }
    assert.match(c.checkedAt, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(c.sources.length > 0, c.id + ': source required');
    for (const s of c.sources) {
      assert.equal(new URL(s.url).protocol, 'https:');
      assert.ok(s.fields.length && s.label);
    }
    assert.equal(new URL(c.contact.website).protocol, 'https:');
    assert.ok([null, '₱', '₱₱', '₱₱₱'].includes(c.priceRange));
    assert.ok([null, true, false].includes(c.hasOutlets));
    assert.ok([null, true, false].includes(c.petFriendly));
    assert.ok([null, 'available', 'fast', 'slow', 'none'].includes(c.wifiQuality));
    assert.ok([null, 'quiet', 'moderate', 'lively'].includes(c.noiseLevel));
    assert.ok(Array.isArray(c.tags));

    assert.ok(
      Array.isArray(c.goodFor) &&
        c.goodFor.length > 0 &&
        c.goodFor.every((g) => typeof g === 'string' && g.trim()),
      `${c.id}: goodFor highlights required`,
    );

    assert.ok(
      Array.isArray(c.menuHighlights) && c.menuHighlights.length > 0,
      `${c.id}: menuHighlights required`,
    );
    for (const item of c.menuHighlights) {
      assert.ok(
        typeof item.name === 'string' && item.name.trim(),
        `${c.id}: menu item name required`,
      );
      assert.ok(
        Number.isInteger(item.pricePhp) && item.pricePhp > 0,
        `${c.id}: menu item pricePhp must be positive integer`,
      );
      assert.ok(
        ['Coffee', 'Pastry', 'Food', 'Workspace'].includes(item.category),
        `${c.id}: invalid menu category ${item.category}`,
      );
    }

    assert.ok(
      c.dataConfidence && typeof c.dataConfidence === 'object',
      `${c.id}: dataConfidence required`,
    );
    for (const k of ['hours', 'amenities', 'prices']) {
      assert.ok(
        ['verified', 'estimated'].includes(c.dataConfidence[k]),
        `${c.id}: invalid dataConfidence.${k}`,
      );
    }

    for (const day of DAYS) {
      assert.ok(Object.hasOwn(c.hours, day));
      assert.ok(
        c.hours[day] === null || validIntervals(c.hours[day]) !== null,
        c.id + ': invalid hours',
      );
    }
    assert.ok(
      (c.lat === null && c.lng === null) ||
        (Number.isFinite(c.lat) &&
          Number.isFinite(c.lng) &&
          Math.abs(c.lat) <= 90 &&
          Math.abs(c.lng) <= 180),
    );
    for (const photo of c.photos) {
      for (const key of ['src', 'alt', 'credit', 'license', 'sourceUrl']) {
        assert.ok(photo[key], c.id + ': licensed photo metadata required');
      }
      if (photo.width !== undefined) assert.ok(Number.isFinite(photo.width) && photo.width > 0);
      if (photo.height !== undefined) assert.ok(Number.isFinite(photo.height) && photo.height > 0);
      if (photo.isIllustrative !== undefined) assert.equal(typeof photo.isIllustrative, 'boolean');
    }
  }
}
