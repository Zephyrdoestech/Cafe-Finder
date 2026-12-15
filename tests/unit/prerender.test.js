import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { pageMetadata } from '../../src/utils/metadata.js';

const root = process.cwd();

function fixture() {
  const dir = mkdtempSync(join(tmpdir(), 'cebu-prerender-'));
  mkdirSync(join(dir, 'dist'), { recursive: true });
  mkdirSync(join(dir, 'src/data'), { recursive: true });
  writeFileSync(join(dir, 'dist/index.html'), readFileSync(join(root, 'index.html')));
  writeFileSync(join(dir, 'src/data/cafes.json'), readFileSync(join(root, 'src/data/cafes.json')));
  return dir;
}

function run(dir, variables) {
  const env = { ...process.env, SITE_URL: '', CF_PAGES: '', ...variables };
  return spawnSync(process.execPath, [resolve(root, 'scripts/prerender.mjs')], {
    cwd: dir,
    env,
    encoding: 'utf8',
  });
}

test('configured release uses the public origin for metadata, schema, sitemap, and robots', () => {
  const dir = fixture();
  const result = run(dir, { SITE_URL: 'https://cafes.example' });
  assert.equal(result.status, 0, result.stderr);
  const html = readFileSync(join(dir, 'dist/cafe/workplace-cafe-it-park/index.html'), 'utf8');
  assert.match(
    html,
    /rel="canonical" href="https:\/\/cafes.example\/cafe\/workplace-cafe-it-park"/,
  );
  assert.match(html, /content="index,follow"/);
  assert.match(html, /name="description"\s+content="A coworking cafe at Ayala/);
  assert.match(html, /property="og:description"\s+content="A coworking cafe at Ayala/);
  assert.match(html, /"@type":"CafeOrCoffeeShop"/);
  assert.match(html, /Menu highlights/);
  assert.ok(!html.includes('localhost'));
  assert.match(
    readFileSync(join(dir, 'dist/robots.txt'), 'utf8'),
    /Sitemap: https:\/\/cafes.example\/sitemap.xml/,
  );
  assert.ok(readFileSync(join(dir, 'dist/sitemap.xml'), 'utf8').includes('/cafe/tightrope-coffee'));
});

test('local preview is non-indexable and Cloudflare release rejects missing origin', () => {
  const dir = fixture();
  assert.equal(run(dir, {}).status, 0);
  assert.match(readFileSync(join(dir, 'dist/robots.txt'), 'utf8'), /Disallow: \//);
  assert.notEqual(run(fixture(), { CF_PAGES: '1' }).status, 0);
  assert.notEqual(run(fixture(), { SITE_URL: 'https://cafes.example/subpath' }).status, 0);
});

test('metadata recognizes direct routes with a trailing slash', () => {
  const cafes = JSON.parse(readFileSync('src/data/cafes.json', 'utf8'));
  const meta = pageMetadata('/cafe/workplace-cafe-it-park/', cafes);
  assert.equal(meta.noindex, undefined);
  assert.ok(meta.title.startsWith('Workplace Cafe'));
});
