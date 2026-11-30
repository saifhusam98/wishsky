import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright-core';

const root = path.resolve('.');
let server;
let browser;
let url;

before(async () => {
  server = createServer(async (request, response) => {
    try {
      const pathname = new URL(request.url, 'http://localhost').pathname;
      const file = path.resolve(root, `.${pathname === '/' ? '/index.html' : pathname}`);
      if (!file.startsWith(`${root}${path.sep}`)) throw new Error('Invalid path');
      const content = await readFile(file);
      const mime = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
      response.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
      response.end(content);
    } catch {
      response.writeHead(404);
      response.end();
    }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  url = `http://127.0.0.1:${server.address().port}/`;
  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
    headless: true,
    args: ['--no-sandbox', '--enable-unsafe-swiftshader']
  });
});

after(async () => {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
});

test('legacy wishes and new celestial shapes survive galaxy navigation and sharing', async () => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const legacyWish = { id: 'legacy', text: 'أمنية قديمة', x: .5, y: .5, color: '#f4c778' };
  await page.addInitScript(wish => localStorage.setItem('wishsky.wishes.v1', JSON.stringify([wish])), legacyWish);
  await page.goto(`${url}?lang=ar`, { waitUntil: 'networkidle' });
  assert.equal(await page.locator('#wish-list .wish-item').count(), 1);
  await page.locator('#wish-kind').selectOption('moon');
  await page.locator('#wish-galaxy').selectOption('ocean');
  await page.locator('#wish-input').fill('أمنية القمر');
  await page.locator('#wish-form button[type=submit]').click();
  await page.locator('#wish-kind').selectOption('ringed');
  await page.locator('#wish-input').fill('كوكب بحلقات');
  await page.locator('#wish-form button[type=submit]').click();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('wishsky.wishes.v1')));
  assert.deepEqual(saved.map(wish => [wish.kind || 'star', wish.galaxy || 'aurora']), [
    ['star', 'aurora'], ['moon', 'ocean'], ['ringed', 'ocean']
  ]);
  await page.locator('#universe-tab').click();
  await page.locator('#universe-canvas canvas').waitFor();
  assert.equal(await page.locator('#universe-list button').count(), 2);
  await page.locator('#universe-list button').first().click();
  assert.equal(await page.locator('#universe-message').innerText(), 'أمنية القمر');
  assert.equal(await page.locator('#universe-list button').first().getAttribute('aria-pressed'), 'true');
  await page.locator('#universe-galaxy').selectOption('aurora');
  assert.equal(await page.locator('#universe-list button').count(), 1);
  assert.equal(await page.locator('#universe-list button').innerText(), 'أمنية قديمة');
  const canvas = page.locator('#universe-canvas canvas');
  await page.waitForTimeout(100);
  const clickBounds = await canvas.boundingBox();
  await page.mouse.click(clickBounds.x + clickBounds.width / 2, clickBounds.y + clickBounds.height / 2);
  assert.equal(await page.locator('#universe-message').innerText(), 'أمنية قديمة');
  const beforeOrbit = await canvas.screenshot();
  const bounds = await canvas.boundingBox();
  await page.mouse.move(bounds.x + bounds.width * .45, bounds.y + bounds.height * .4);
  await page.mouse.down();
  await page.mouse.move(bounds.x + bounds.width * .65, bounds.y + bounds.height * .5, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(100);
  const afterOrbit = await canvas.screenshot();
  assert.notDeepEqual(beforeOrbit, afterOrbit, 'dragging must change the 3D view');
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'share', { configurable: true, value: async data => { window.sharedUrl = data.url; } });
  });
  await page.locator('#share-button').click();
  const sharedUrl = await page.evaluate(() => window.sharedUrl);
  assert(sharedUrl);
  const sharedContext = await browser.newContext();
  const sharedPage = await sharedContext.newPage();
  await sharedPage.goto(sharedUrl, { waitUntil: 'networkidle' });
  await sharedPage.locator('#universe-tab').click();
  await sharedPage.locator('#universe-galaxy').selectOption('ocean');
  assert.equal(await sharedPage.locator('#universe-list button').count(), 2);
  const oldLink = `${url}?sky=${Buffer.from(JSON.stringify([legacyWish])).toString('base64url')}&lang=ar`;
  const oldPage = await sharedContext.newPage();
  await oldPage.goto(oldLink, { waitUntil: 'networkidle' });
  await oldPage.locator('#universe-tab').click();
  assert.equal(await oldPage.locator('#universe-list button').innerText(), 'أمنية قديمة');
  assert.deepEqual(errors, []);
  await sharedContext.close();
  await context.close();
});

test('mobile layout, galaxy controls, and bridge remain usable', async () => {
  const context = await browser.newContext({ viewport: { width: 320, height: 720 }, locale: 'ar', reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(`${url}?lang=ar`, { waitUntil: 'networkidle' });
  await page.locator('#wish-kind').selectOption('sun');
  await page.locator('#wish-galaxy').selectOption('rose');
  await page.locator('#wish-input').fill('أمنية الشمس');
  await page.locator('#wish-form button[type=submit]').click();
  for (const kind of ['planet', 'ice']) {
    await page.locator('#wish-kind').selectOption(kind);
    await page.locator('#wish-input').fill(`Wish ${kind}`);
    await page.locator('#wish-form button[type=submit]').click();
  }
  await page.reload({ waitUntil: 'networkidle' });
  assert.equal(await page.locator('.wish-item').count(), 3);
  await page.locator('#universe-tab').click();
  await page.locator('#universe-canvas canvas').waitFor();
  await page.locator('#universe-galaxy').selectOption('rose');
  assert.equal(await page.locator('#universe-galaxy').inputValue(), 'rose');
  assert.equal(await page.locator('#universe-list button').count(), 3);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await page.locator('#universe-add').click();
  assert.equal(await page.locator('#wish-input').evaluate(node => node === document.activeElement), true);
  await page.locator('#bridge-tab').click();
  await page.locator('#lock-input').fill('وعد');
  await page.locator('#lock-form button[type=submit]').click();
  assert.equal(await page.locator('#bridge-message').innerText(), 'وعد');
  await context.close();
});

test('unavailable WebGL leaves wishes accessible', async () => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, ...args) {
      if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') return null;
      return getContext.call(this, type, ...args);
    };
  });
  await page.goto(`${url}?lang=en`, { waitUntil: 'networkidle' });
  await page.locator('#wish-input').fill('A wish');
  await page.locator('#wish-form button[type=submit]').click();
  await page.locator('#universe-tab').click();
  await page.locator('#universe-error:not([hidden])').waitFor();
  assert.match(await page.locator('#universe-error').innerText(), /could not be opened/);
  assert.equal(await page.locator('#universe-list button').innerText(), 'A wish');
  await page.locator('#sky-tab').click();
  assert.equal(await page.locator('.wish-item').count(), 1);
  await context.close();
});
