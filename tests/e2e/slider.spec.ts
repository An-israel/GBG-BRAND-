/**
 * Home page banner (v1.4.0): slides glide in, the Christmas Clearout is slide 2,
 * the owner's own flyer is slide 3 (hidden until she uploads it), and it can be paused.
 */
import { expect, test } from '@playwright/test';
import { LIVE } from './helpers.js';

test.skip(LIVE, 'offline scenarios with known sample data');

test('banner: the shop banner is slide 1 and the Christmas Clearout is slide 2', async ({ page }) => {
  await page.goto('/index');
  const slider = page.locator('hero-slider');
  await expect(slider).toHaveAttribute('aria-roledescription', 'carousel');
  const slides = slider.locator('[data-slide]');
  await expect(slides).toHaveCount(2); // slide 3 is hidden until a flyer is uploaded
  await expect(slides.nth(0).getByRole('heading', { level: 1 })).toContainText('Big bargains');
  await expect(slides.nth(1).locator('h2.hero-xmas__heading')).toContainText('The Big Christmas Clearout');
  await expect(slides.nth(1)).toContainText('11–19 December 2026');
  await expect(slides.nth(1)).toContainText('9 days of bigger bargains.');
  await expect(slides.nth(1)).toContainText('gbgbargainshop.co.uk');
  await expect(slides.nth(1).locator('.hero-xmas__badge')).toHaveAttribute('aria-label', 'Up to 70% Off');
});

test('banner: arrows, dots and swipe move between slides, and only the visible slide is reachable', async ({ page }) => {
  await page.goto('/index');
  const slides = page.locator('hero-slider [data-slide]');
  const dots = page.locator('[data-slider-dot]');
  await expect(dots).toHaveCount(2);
  await expect(dots.nth(0)).toHaveAttribute('aria-current', 'true');
  await expect(slides.nth(1)).toHaveAttribute('inert', '');
  await dots.nth(1).click();
  await expect(dots.nth(1)).toHaveAttribute('aria-current', 'true');
  await expect(slides.nth(0)).toHaveAttribute('inert', '');
  await expect(slides.nth(1)).not.toHaveAttribute('inert', '');
  // the track glides sideways by one full slide width
  await expect.poll(() => page.locator('[data-slider-track]').evaluate((t) => Math.abs(t.scrollLeft - t.clientWidth))).toBeLessThan(2);
  await dots.nth(0).click();
  await expect(dots.nth(0)).toHaveAttribute('aria-current', 'true');
  await expect.poll(() => page.locator('[data-slider-track]').evaluate((t) => t.scrollLeft)).toBeLessThan(2);
});

test('banner: slides on its own, can be paused, and stays still for reduced motion', async ({ page, browser }) => {
  await page.goto('/index');
  const pause = page.locator('[data-slider-pause]');
  await expect(pause).toHaveAttribute('aria-label', 'Pause slideshow');
  await expect(page.locator('hero-slider')).toHaveAttribute('data-autoplay', '6');
  await pause.click();
  await expect(pause).toHaveAttribute('aria-pressed', 'true');
  await expect(pause).toHaveAttribute('aria-label', 'Play slideshow');

  const calm = await browser.newContext({ reducedMotion: 'reduce' });
  const p2 = await calm.newPage();
  await p2.goto('/index');
  await expect(p2.locator('[data-slider-pause]')).toHaveAttribute('aria-pressed', 'true');
  await calm.close();
});

test('banner: the logo badge is used in the header when no logo is uploaded', async ({ page }) => {
  await page.goto('/index');
  await expect(page.locator('.header__logo-img--badge')).toBeVisible();
  await expect(page.locator('.header__logo-img--badge')).toHaveAttribute('alt', 'GBG Bargain Shop');
});

test('Shop our collections: five cards with the prices from the client\'s note', async ({ page }) => {
  await page.goto('/index');
  await expect(page.locator('.collections-band__title')).toHaveText('Shop our collections');
  await expect(page.locator('.band-card__name')).toHaveText(['Fashion Clearance', 'Jewellery', 'Bags & Accessories', 'Perfumes', 'Christmas Gifts']);
  await expect(page.locator('.band-card__price')).toHaveText(['From £3', 'From £1', 'From £5', 'From £5', 'Under £25']);
});

test('fresh store: header categories not created yet still show, as searches', async ({ page, isMobile }) => {
  test.skip(isMobile, 'computer menu');
  await page.goto('/fresh-index');
  const items = await page.locator('.header__nav .nav > li > .nav__link').allInnerTexts();
  expect(items.map((t) => t.trim())).toEqual(['Fashion Clearance', 'Jewellery', 'Bags & Accessories', 'Perfumes', 'Christmas Gifts', 'Visit Us']);
  await expect(page.locator('.header__nav .nav__link', { hasText: 'Perfumes' })).toHaveAttribute('href', '/search?q=Perfumes');
});

test('speed: the top of the home page loads no Google Maps and no Christmas photo until later', async ({ page }) => {
  const google: string[] = [];
  page.on('request', (r) => { if (/google\.com\/maps/.test(r.url())) google.push(r.url()); });
  await page.goto('/index', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('[data-map] iframe')).not.toHaveAttribute('src', /.+/);
  expect(google).toHaveLength(0);
  // once the page has finished loading the Christmas slide's photo is fetched (so the slide is ready)
  await expect(page.locator('.hero-xmas__bg')).toHaveAttribute('src', /christmas-gifts/, { timeout: 8000 });
});
