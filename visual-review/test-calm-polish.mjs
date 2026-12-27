import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import puppeteer from 'puppeteer';

const base = 'http://127.0.0.1:5174';
const out = 'visual-review/calm-polish-shots';
await mkdir(out, { recursive: true });
const browser = await puppeteer.launch({ headless: true });
const combos = [
  { companion: 'sunshine', mode: 'day', sky: 'pale blue' },
  { companion: 'sunshine', mode: 'night', sky: 'deep blue' },
  { companion: 'moonlight', mode: 'day', sky: 'blush pink' },
  { companion: 'moonlight', mode: 'night', sky: 'raspberry rose' },
];
const sizes = [{ width: 390, height: 700 }, { width: 1366, height: 650 }];
const contrast = (foreground, background) => {
  const rgb = (color) => color.match(/[\d.]+/g).slice(0, 3).map(Number).map((channel) => { const value = channel / 255; return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4; });
  const [a, b] = [rgb(foreground), rgb(background)].map((channels) => channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722).sort((x, y) => y - x);
  return (a + .05) / (b + .05);
};
const go = async (page, combo, route) => {
  await page.evaluateOnNewDocument(({ companion, mode }) => {
    localStorage.setItem('someone-cares-companion', companion);
    localStorage.setItem('someone-cares-mode', mode);
  }, combo);
  await page.goto(`${base}${route}`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.fullscreen-calm');
  assert.equal(await page.$eval('.fullscreen-calm', (el) => el.dataset.companion), combo.companion);
  assert.equal(await page.$eval('.fullscreen-calm', (el) => el.dataset.mode), combo.mode);
};

for (const combo of combos) {
  for (const route of ['/calm/breathe', '/calm/hug', '/calm/globe', '/calm/play']) {
    const page = await browser.newPage();
    await page.setViewport({ width: 390, height: 800 });
    await go(page, combo, route);
    const bg = await page.$eval('.fullscreen-calm', (el) => getComputedStyle(el).backgroundImage);
    if (combo.companion === 'sunshine' && combo.mode === 'night') assert.match(bg, /11, 31, 63/);
    if (combo.companion === 'moonlight' && combo.mode === 'night') assert.match(bg, /61, 16, 48/);
    if (route === '/calm/breathe') {
      const selected = await page.$eval('.breathing-speeds button[aria-pressed=true]', (el) => ({ fg: getComputedStyle(el).color, bg: getComputedStyle(el).backgroundColor }));
      assert.ok(contrast(selected.fg, selected.bg) >= 4.5, `${combo.companion} ${combo.mode} Breathe selected chip contrast`);
    }
    if (route === '/calm/globe') {
      assert.equal(await page.$$eval('.fullscreen-calm h1', (els) => els.filter((el) => el.textContent.trim() === 'Snow globe').length), 1);
      assert.equal(await page.$('.full-snow-globe-section h2'), null);
      assert.equal(await page.$('.full-snow-globe-section>div:first-child p'), null);
      for (const button of await page.$$('.full-snow-globe-section .snow-globe-actions button')) {
        const box = await button.boundingBox(); assert.ok(box.height >= 48); assert.ok(box.y + box.height <= 790);
      }
      const globe = await page.$eval('.snow-globe', (el) => ({ rect: el.getBoundingClientRect().toJSON(), offsetHeight: el.offsetHeight, style: getComputedStyle(el).height, display: getComputedStyle(el).display, transform: getComputedStyle(el).transform, section: el.parentElement.getBoundingClientRect().toJSON(), root: document.querySelector('.fullscreen-content').getBoundingClientRect().toJSON() }));
      console.log('globe-size', combo, globe);
      assert.ok(globe.rect.height >= 300 && globe.rect.height <= 430, `390x800 globe height ${globe.rect.height}`);
    }
    const mute = await page.$eval('.fullscreen-top-actions button:last-child', (el) => ({ label: el.getAttribute('aria-label'), icon: el.querySelector('svg')?.getAttribute('class') }));
    assert.equal(mute.label, 'Unmute sound'); assert.match(mute.icon, /volume-x/);
    await page.click('.fullscreen-top-actions button:last-child');
    assert.equal(await page.$eval('.fullscreen-top-actions button:last-child', (el) => el.getAttribute('aria-label')), 'Mute sound');
    await page.close();
  }

  for (const route of ['/calm/globe', '/calm/play']) {
    for (const size of sizes) {
      const page = await browser.newPage();
      await page.setViewport({ ...size, deviceScaleFactor: 1 });
      await go(page, combo, route);
      if (route === '/calm/globe') {
        const controls = await page.$eval('.snow-globe-actions', (el) => ({ bottom: el.getBoundingClientRect().bottom, buttons: [...el.querySelectorAll('button')].map((button) => button.getBoundingClientRect().height) }));
        assert.ok(controls.bottom <= size.height - 10, `${combo.companion}/${combo.mode} globe controls clip at ${size.width}`);
        assert.ok(controls.buttons.every((height) => height >= 48));
      }
      await page.screenshot({ path: `${out}/${route.slice(6)}-${combo.companion}-${combo.mode}-${size.width}x${size.height}.png`, fullPage: true });
      await page.close();
    }
  }
}

const page = await browser.newPage();
await page.setViewport({ width: 390, height: 800 });
await go(page, { companion: 'sunshine', mode: 'day' }, '/calm/play');
const scene = '.snowplay-scene';
await page.waitForTimeout(4200);
assert.equal(await page.$('.snowplay-bubble'), null, 'opening speech fades after four seconds');

const count = async () => page.$eval(scene, (el) => Number(el.dataset.interactionCount));
const beforeTap = await count();
await page.click('.snowplay-penguin-button[aria-label="Tap or drag Sunshine"]');
await page.waitForFunction((previous) => Number(document.querySelector('.snowplay-scene').dataset.interactionCount) > previous, {}, beforeTap);
assert.match(await page.$eval('.snowplay-bubble', (el) => el.textContent), /^(Hi!|Brr!|Nice snow!)$/);

const snowmanBefore = await count();
await page.$eval('.snowplay-snowman', (el) => el.dispatchEvent(new MouseEvent('click', { bubbles: true })));
await page.waitForFunction((previous) => Number(document.querySelector('.snowplay-scene').dataset.interactionCount) > previous, {}, snowmanBefore);

const canvas = await page.$('.snowplay-canvas');
const box = await canvas.boundingBox();
let ridgeBefore = await page.$eval(scene, (el) => Number(el.dataset.ridgeVersion));
await page.mouse.click(box.x + box.width * .08, box.y + box.height * .94);
await page.waitForFunction((previous) => Number(document.querySelector('.snowplay-scene').dataset.ridgeVersion) > previous, {}, ridgeBefore);

ridgeBefore = await page.$eval(scene, (el) => Number(el.dataset.ridgeVersion));
await page.mouse.move(box.x + box.width * .12, box.y + box.height * .94); await page.mouse.down();
await page.mouse.move(box.x + box.width * .48, box.y + box.height * .93, { steps: 8 }); await page.mouse.up();
await page.waitForFunction((previous) => Number(document.querySelector('.snowplay-scene').dataset.ridgeVersion) > previous, {}, ridgeBefore);

const penguin = await page.$('.snowplay-penguin-button[aria-label="Tap or drag Sunshine"]');
const leftBefore = await page.$eval('.snowplay-penguin-fo', (el) => Number(el.getAttribute('x')));
const penguinBox = await penguin.boundingBox();
await page.mouse.move(penguinBox.x + penguinBox.width / 2, penguinBox.y + penguinBox.height / 2); await page.mouse.down();
await page.mouse.move(penguinBox.x + penguinBox.width / 2 + 70, penguinBox.y + penguinBox.height / 2, { steps: 7 }); await page.mouse.up();
await page.waitForFunction((previous) => Number(document.querySelector('.snowplay-penguin-fo').getAttribute('x')) !== previous, {}, leftBefore);
assert.ok(await page.$('.snowplay-penguin-button.sliding'));

for (const [level, expected] of [['Light', '40'], ['Medium', '90'], ['Heavy', '160']]) {
  await page.click(`.snowfall-options button:text-is("${level}")`).catch(async () => page.evaluate((text) => [...document.querySelectorAll('.snowfall-options button')].find((button) => button.textContent.trim() === text).click(), level));
  assert.equal(await page.$eval(scene, (el) => el.dataset.flakeCount), expected);
  const selected = await page.$eval('.snowfall-options button[aria-pressed=true]', (el) => ({ fg: getComputedStyle(el).color, bg: getComputedStyle(el).backgroundColor }));
  assert.ok(contrast(selected.fg, selected.bg) >= 4.5, `${level} selected snowfall contrast`);
}

await page.click('.snowplay-controls button:last-child');
assert.equal(await page.$eval(scene, (el) => el.dataset.ridgeVersion), String(ridgeBefore + 1));
await page.click('.snowplay-controls button:not(.snowfall-options button)');
await page.waitForFunction(() => document.querySelector('.snowplay-scene').dataset.hugging === 'true');
console.log('PASS: palette checks on all four Calm routes, globe layout at 390x700 and 1366x650, mute labels/icons, selected control contrast, and Play interactions (penguin tap, snowman, ridge tap/drag, penguin slide, snowfall levels, brush, Hug, and four-second intro fade).');
await browser.close();
