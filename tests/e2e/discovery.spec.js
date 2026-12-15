import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const cards = (page) => page.locator('.cafe-card');

test.beforeEach(async ({ page }) => {
  // Deterministic map failure exercises the real fallback without relying on public tile uptime.
  await page.route('https://*.basemaps.cartocdn.com/**', (route) => route.abort());
  await page.route('https://tile.openstreetmap.org/**', (route) => route.abort());
});

test('search, filter URLs, view changes, detail and back preserve context', async ({ page }) => {
  await page.goto('/');
  await expect(cards(page)).toHaveCount(16);
  await page.getByRole('searchbox', { name: 'Search cafes' }).fill('Workplace');
  await expect(cards(page)).toHaveCount(2);
  await page.getByRole('button', { name: 'List view', exact: true }).click();
  await expect(page).toHaveURL(/q=Workplace.*view=list/);
  await page.reload();
  await expect(page.getByRole('searchbox')).toHaveValue('Workplace');
  await expect(page.locator('.list-card')).toHaveCount(2);
  await cards(page)
    .first()
    .getByRole('link', { name: /Workplace/ })
    .click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Workplace');
  await expect(page.getByRole('heading', { name: 'Opening hours' })).toBeVisible();
  await page.getByRole('link', { name: 'Back to discovering' }).click();
  await expect(page.getByRole('searchbox')).toHaveValue('Workplace');
  await expect(page.locator('.list-card')).toHaveCount(2);
  await page.getByRole('button', { name: 'Map view', exact: true }).click();
  await expect(page.locator('.map-result')).toHaveCount(2);
  await page.locator('.map-result').first().getByRole('button').click();
  await expect(page.locator('.leaflet-popup')).toBeVisible();
  await expect(page.getByText('Map tiles couldn’t load.', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Grid view', exact: true }).click();
  await page.goBack();
  await expect(page.getByRole('button', { name: 'Map view', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('favorites update header, detail, saved page and a second tab', async ({ page, context }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Save Workplace Cafe — IT Park', exact: true }).click();
  await expect(page.getByTestId('saved-count')).toHaveText('1');
  const second = await context.newPage();
  await second.goto('/?favorites=true');
  await expect(cards(second)).toHaveCount(1);
  await page.getByRole('button', { name: 'Unsave Workplace Cafe — IT Park', exact: true }).click();
  await expect(cards(second)).toHaveCount(0);
  await page.goto('/cafe/workplace-cafe-it-park');
  await page.getByRole('button', { name: 'Save cafe', exact: true }).click();
  await expect(page.getByTestId('saved-count')).toHaveText('1');
  await expect(cards(second)).toHaveCount(1);
  await second.reload();
  await expect(cards(second)).toHaveCount(1);
});

test('all filter controls return real Cebu matches, reset, and handle empty map state', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Filters', exact: true }).click();
  await page.getByLabel('Area', { exact: true }).selectOption('Ramos');
  await page.getByLabel('Wi-Fi', { exact: true }).selectOption('fast');
  await expect(cards(page)).toHaveCount(1);
  await page.getByRole('button', { name: 'Pet friendly', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'No cafes match just yet.' })).toBeVisible();
  await page.getByRole('button', { name: 'Map view', exact: true }).click();
  await expect(page.locator('.map-shell')).toHaveCount(0);
  await page.getByRole('button', { name: 'Clear filters', exact: true }).click();
  await expect(page.locator('.map-result')).toHaveCount(16);
  await page.getByRole('button', { name: 'Grid view', exact: true }).click();
  await page.getByLabel('Price', { exact: true }).selectOption('₱');
  await expect(cards(page)).toHaveCount(3);
  await page.getByLabel('Noise', { exact: true }).selectOption('quiet');
  await expect(cards(page)).toHaveCount(2);
  await page.getByRole('button', { name: 'Clear all', exact: true }).click();
  await expect(cards(page)).toHaveCount(16);
});

test('geolocation denied, successful, and nearest refresh states', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.geolocation.getCurrentPosition = (_success, error) => error({ code: 1 });
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Near me', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('Location access was declined');
  await expect(cards(page)).toHaveCount(16);
  await page.evaluate(() => {
    navigator.geolocation.getCurrentPosition = (success) =>
      success({ coords: { latitude: 10.33, longitude: 123.905 } });
  });
  await page.getByRole('button', { name: 'Near me', exact: true }).click();
  await expect(page).toHaveURL(/sort=nearest/);
  await expect(cards(page).first()).toContainText('km');
  expect(page.url()).not.toContain('123.905');
  await cards(page)
    .first()
    .getByRole('link', { name: /Workplace/ })
    .click();
  await page.getByRole('link', { name: 'Back to discovering' }).click();
  await expect(cards(page).first()).toContainText('km');
  await page.reload();
  await expect(page.getByRole('status')).toContainText('Tap Near me');
});

test('share fallback, copy address, source links and valid directions', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text) => {
          window.copiedText = text;
        },
      },
      configurable: true,
    });
  });
  await page.goto('/cafe/workplace-cafe-it-park');
  await page.getByRole('button', { name: 'Copy address', exact: true }).click();
  await expect(
    page.getByRole('status').filter({ hasText: 'Address copied to clipboard.' }),
  ).toBeVisible();
  expect(await page.evaluate(() => window.copiedText)).toContain('Central Bloc');

  await page.getByRole('button', { name: 'Share', exact: true }).click();
  await expect(
    page.getByRole('status').filter({ hasText: 'Link copied to clipboard.' }),
  ).toBeVisible();
  expect(await page.evaluate(() => window.copiedText)).toContain('/cafe/workplace-cafe-it-park');

  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async () => {
          throw new Error('denied');
        },
      },
      configurable: true,
    });
  });
  await page.getByRole('button', { name: 'Share', exact: true }).click();
  await expect(page.getByLabel('Cafe link')).toHaveValue(/workplace-cafe-it-park/);
  await expect(page.getByRole('link', { name: 'Google Maps directions' })).toHaveAttribute(
    'href',
    /maps\/dir\/\?api=1&destination=/,
  );
  await expect(page.getByRole('link', { name: 'Call the cafe' })).toHaveAttribute(
    'href',
    'tel:+63323266715',
  );
  await expect(page.getByRole('link', { name: 'Workplace locations' })).toHaveAttribute(
    'href',
    'https://theworkplacecafe.com/our-locations/',
  );
});

test('real WebP photos load cleanly, malformed/blocked storage recovers, and missing routes render 404', async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem('cebu-cafe-finder-favorites', '{"bad":"value"}'),
  );
  await page.goto('/');
  await expect(cards(page)).toHaveCount(16);
  await expect(page.getByText('Photo coming soon')).toHaveCount(0);

  const firstImgLoaded = await page
    .locator('.cafe-card img')
    .first()
    .evaluate((img) => img.complete && img.naturalWidth > 0);
  expect(firstImgLoaded).toBeTruthy();

  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new Error('blocked');
    };
  });
  await page.getByRole('button', { name: 'Save Workplace Cafe — IT Park', exact: true }).click();
  await expect(page.getByTestId('saved-count')).toHaveText('1');
  await page.goto('/cafe/not-a-real-cafe');
  await expect(page.getByRole('heading', { name: 'That spot isn’t in our guide.' })).toBeVisible();
  await page.goto('/unknown-route');
  await expect(page.getByRole('heading', { name: 'That spot isn’t in our guide.' })).toBeVisible();
});

test('personal cafe passport, mood finder, and suggest custom cafe work end-to-end', async ({
  page,
}) => {
  await page.goto('/cafe/the-good-cup');
  await page.getByRole('button', { name: 'Mark as visited' }).click();
  await page.getByRole('button', { name: 'Rate 5 out of 5 stars' }).click();
  await page.getByLabel('Private study / coffee note').fill('Best cold white in Ramos.');
  await page.reload();
  await expect(page.getByRole('button', { name: /Visited/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.getByLabel('Private study / coffee note')).toHaveValue(
    'Best cold white in Ramos.',
  );
  await page.goto('/?visited=true');
  await expect(cards(page)).toHaveCount(1);
  await expect(cards(page).first()).toContainText('Good Cup Coffee');

  await page.goto('/');
  await page.locator('#main').getByRole('button', { name: 'Help me pick' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: /Pet-Friendly Patio/ }).click();
  await expect(page.locator('.mood-match')).toHaveCount(3);
  await page.getByRole('button', { name: 'Close mood finder' }).click();

  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('button', { name: 'Suggest a cafe' })
    .click();
  await page.getByLabel('Cafe name *').fill('Sparrow Yard Coffee');
  await page.getByLabel('Area / Neighborhood *').fill('Lahug');
  await page.getByLabel('Address *').fill('Gorordo Ave, Lahug, Cebu City');
  await page.getByRole('button', { name: 'Add to my guide' }).click();
  await expect(page.getByText('Sparrow Yard Coffee added!')).toBeVisible();
  await page.getByRole('link', { name: 'View cafe page' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sparrow Yard Coffee');
  await page.getByRole('button', { name: 'Remove custom cafe' }).click();
  await expect(cards(page)).toHaveCount(16);
});

for (const width of [360, 768, 1440]) {
  test(`layout and keyboard navigation at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/');
    await expect(cards(page)).toHaveCount(16);
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#main')).toBeFocused();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    ).toBeTruthy();
    await page.getByRole('heading', { level: 1 }).click();
    await page.screenshot({ path: `test-results/home-${width}.png`, fullPage: true });
    if (width === 360) {
      await page.getByRole('button', { name: 'Open menu' }).click();
      await expect(page.getByRole('navigation', { name: 'Mobile navigation' })).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused();
    }
    await page.goto('/cafe/workplace-cafe-it-park');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Workplace Cafe — IT Park');
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    ).toBeTruthy();
    await page.screenshot({ path: `test-results/detail-${width}.png`, fullPage: true });
    expect(errors).toEqual([]);
  });
}

test('public HTML contains route-specific metadata and content before JavaScript', async ({
  request,
}) => {
  const response = await request.get('/cafe/workplace-cafe-it-park/');
  const html = await response.text();
  expect(html).toContain('<title>Workplace Cafe — IT Park — CebuCafe Finder</title>');
  expect(html).toContain('Published hours · Asia/Manila');
  expect(html).toContain('CafeOrCoffeeShop');
  expect(html).toContain('rel="canonical"');
  expect(await (await request.get('/sitemap.xml')).text()).toContain(
    '/cafe/workplace-cafe-it-park',
  );
  expect(await (await request.get('/robots.txt')).text()).toContain('User-agent: *');
});

test('discovery, filters, details, dark mode and mobile menu pass automated accessibility checks', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Filters', exact: true }).click();
  let scan = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(scan.violations).toEqual([]);

  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.screenshot({ path: 'test-results/home-dark-1440.png', fullPage: true });
  scan = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(scan.violations).toEqual([]);

  await page.goto('/cafe/workplace-cafe-it-park/');
  await expect(page.getByRole('heading', { name: 'Opening hours' })).toBeVisible();
  await page.screenshot({ path: 'test-results/detail-dark-1440.png', fullPage: true });
  scan = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(scan.violations).toEqual([]);

  await page.setViewportSize({ width: 360, height: 1000 });
  await page.getByRole('button', { name: 'Open menu' }).click();
  scan = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(scan.violations).toEqual([]);
});
