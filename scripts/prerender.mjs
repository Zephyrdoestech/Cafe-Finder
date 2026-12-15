import fs from 'node:fs/promises';
import path from 'node:path';
import { loadEnv } from 'vite';
import { pageMetadata } from '../src/utils/metadata.js';
import { DAYS, DAY_LABELS, formatHours } from '../src/utils/hours.js';
import { validateCafes } from './validate-data.mjs';

const cafes = JSON.parse(await fs.readFile('src/data/cafes.json', 'utf8'));
validateCafes(cafes);

const env = loadEnv('production', process.cwd(), '');
const rawConfigured = (process.env.SITE_URL || env.SITE_URL || '').trim();
const configured =
  rawConfigured && !/^https?:\/\//i.test(rawConfigured)
    ? `https://${rawConfigured}`
    : rawConfigured;
const site = new URL(configured || 'http://localhost:4173');
if (
  !['https:', 'http:'].includes(site.protocol) ||
  site.pathname !== '/' ||
  site.search ||
  site.hash
) {
  throw new Error('SITE_URL must be an http(s) origin without a path, query, or fragment.');
}

const template = await fs.readFile('dist/index.html', 'utf8');
const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
  );

const paths = ['/', '/about', ...cafes.map((c) => '/cafe/' + c.slug)];

function cafeSchemaTag(cafe, url) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CafeOrCoffeeShop',
    name: cafe.name,
    description: cafe.description,
    url,
    address: {
      '@type': 'PostalAddress',
      streetAddress: cafe.address,
      addressLocality: 'Cebu City',
      addressCountry: 'PH',
    },
    ...(cafe.priceRange ? { priceRange: cafe.priceRange } : {}),
    ...(cafe.contact?.phone ? { telephone: cafe.contact.phone } : {}),
    ...(cafe.contact?.website ? { sameAs: cafe.contact.website } : {}),
    ...(Number.isFinite(cafe.lat) && Number.isFinite(cafe.lng)
      ? { geo: { '@type': 'GeoCoordinates', latitude: cafe.lat, longitude: cafe.lng } }
      : {}),
  };
  return `<script type="application/ld+json" data-cafe-schema="true">${JSON.stringify(schema)}</script>`;
}

function content(route) {
  const cafe = cafes.find((c) => route === '/cafe/' + c.slug);
  if (cafe) {
    return `<article class="container prose-page"><a href="/">← Discover cafes</a><h1>${escape(cafe.name)}</h1><p>${escape(cafe.address)}</p><p>${escape(cafe.description)}</p><p>Price tier: ${escape(cafe.priceRange || 'Unconfirmed')} · Good for: ${escape(cafe.goodFor.join(', '))}</p><h2>Menu highlights</h2><ul>${cafe.menuHighlights.map((m) => `<li>${escape(m.name)} — ₱${m.pricePhp}</li>`).join('')}</ul><h2>Published hours · Asia/Manila</h2><dl>${[1, 2, 3, 4, 5, 6, 0].map((d) => '<dt>' + DAY_LABELS[d] + '</dt><dd>' + escape(formatHours(cafe.hours[DAYS[d]])) + '</dd>').join('')}</dl><p>Source pages reviewed ${escape(cafe.checkedAt)}.</p><h2>Official sources</h2><ul>${cafe.sources.map((s) => '<li><a href="' + escape(s.url) + '">' + escape(s.label) + '</a></li>').join('')}</ul><p><a href="${escape(cafe.contact.website)}">Visit the official website</a></p><p><a href="https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent(cafe.name + ', ' + cafe.address)}">Get directions</a></p></article>`;
  }
  if (route === '/about') {
    return '<article class="container prose-page"><h1>Local places. Clear information.</h1><p>CebuCafe is an independent guide to cafes around Cebu. Each published listing includes official sources, a source-check date, and clear verified vs. estimated badges. Favorites, visited logs, and notes stay on your device; location is requested only when you choose Near me.</p><a href="/">Explore cafes</a></article>';
  }
  return `<section class="container prose-page"><h1>Good coffee. Your kind of place.</h1><p>Discover ${cafes.length} curated cafes around Cebu. Enable JavaScript for search, filters, maps, and your personal Cafe Passport.</p><ul>${cafes.map((c) => '<li><a href="/cafe/' + c.slug + '">' + escape(c.name) + '</a> — ' + escape(c.area) + '</li>').join('')}</ul><a href="/about">How we curate</a></section>`;
}

for (const route of paths) {
  const meta = pageMetadata(route, cafes);
  const url = new URL(route, site).href;
  const cafe = cafes.find((c) => route === '/cafe/' + c.slug);
  const schemaScript = cafe ? cafeSchemaTag(cafe, url) : '';

  let html = template
    .replace(/<title>.*?<\/title>/s, () => '<title>' + escape(meta.title) + '</title>')
    .replace(
      /(<meta\s+name="description"\s+content=")[^"]*(")/,
      (_, before, after) => before + escape(meta.description) + after,
    )
    .replace(
      /(<meta\s+property="og:title"\s+content=")[^"]*(")/,
      (_, before, after) => before + escape(meta.title) + after,
    )
    .replace(
      /(<meta\s+property="og:description"\s+content=")[^"]*(")/,
      (_, before, after) => before + escape(meta.description) + after,
    )
    .replace(
      'content="/og-image.png"',
      'content="' + escape(new URL('/og-image.png', site).href) + '"',
    )
    .replace('<!--app-html-->', () => content(route))
    .replace(
      '</head>',
      `<link rel="canonical" href="${escape(url)}" /><meta property="og:url" content="${escape(url)}" /><meta name="robots" content="${configured ? 'index,follow' : 'noindex,nofollow'}" />${schemaScript}</head>`,
    );
  const target = path.join('dist', route.slice(1), 'index.html');
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, html);
}

await fs.writeFile(
  'dist/sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    paths
      .map((route) => '<url><loc>' + escape(new URL(route, site).href) + '</loc></url>')
      .join('') +
    '</urlset>\n',
);
await fs.writeFile(
  'dist/robots.txt',
  configured
    ? 'User-agent: *\nAllow: /\nSitemap: ' + new URL('/sitemap.xml', site).href + '\n'
    : 'User-agent: *\nDisallow: /\n',
);
const notFound = template
  .replace(
    '<!--app-html-->',
    '<main class="container prose-page"><h1>Page not found</h1><a href="/">Discover cafes</a></main>',
  )
  .replace(/<title>.*?<\/title>/s, '<title>Page not found — CebuCafe Finder</title>')
  .replace('</head>', '<meta name="robots" content="noindex,follow" /></head>');
await fs.writeFile('dist/404.html', notFound);
console.log(
  `Generated ${paths.length} public HTML pages, sitemap, robots, and 404. ${configured ? 'Canonical origin: ' + site.origin : 'Local preview: indexing disabled until SITE_URL is set.'}`,
);
