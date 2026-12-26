import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import puppeteer from 'puppeteer';

const base = 'http://127.0.0.1:5173';
const out = 'visual-review/calm-comfort';
await mkdir(out, { recursive: true });
const browser = await puppeteer.launch({ headless: true });
const context = await browser.createBrowserContext();
const page = await context.newPage();
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
await page.goto(base, { waitUntil: 'networkidle0' });
await page.evaluate(() => {
  localStorage.setItem('someone-cares-mode', 'night');
  localStorage.setItem('someone-cares-companion', 'moonlight');
  localStorage.setItem('someone-cares-names-v1', JSON.stringify({ you: 'River', other: 'Blue Moon' }));
});
await page.goto(`${base}/calm`, { waitUntil: 'networkidle0' });
await page.waitForSelector('.calm-page');

const snap = async (selector, name) => {
  await page.$eval(selector, (element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await delay(100);
  await page.screenshot({ path: `${out}/${name}`, fullPage: false });
};
const button = async (text) => {
  const point = await page.evaluate((label) => {
    const found = [...document.querySelectorAll('button')].find((item) => item.innerText.trim().includes(label) && item.getClientRects().length);
    if (!found) throw new Error(`Button not found: ${label}`);
    found.scrollIntoView({ block: 'center', behavior: 'instant' });
    const { x, y, width, height } = found.getBoundingClientRect();
    return { x: x + width / 2, y: y + height / 2 };
  }, text);
  await page.mouse.click(point.x, point.y);
};
const hold = async (selector, duration) => {
  await page.$eval(selector, (element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const box = await page.$eval(selector, (element) => { const { x, y, width, height } = element.getBoundingClientRect(); return { x: x + width / 2, y: y + height / 2 }; });
  await page.mouse.move(box.x, box.y);
  await page.mouse.down();
  await delay(duration);
  await page.mouse.up();
};

await button('Start');
await page.waitForFunction(() => document.querySelector('.breathing-circle')?.classList.contains('is-breathing'));
assert.equal(await page.$eval('.breathing-phase', (node) => node.innerText), 'Inhale');
assert.equal(await page.$eval('.breathing-countdown', (node) => node.innerText), '4s');
assert.equal(await page.$eval('.breathing-circle .peng-belly', (node) => node.classList.contains('belly-inhale')), true);
await snap('.breathing-card', '01-breathing-normal.png');
await button('Slower');
assert.equal(await page.$eval('.breathing-countdown', (node) => node.innerText), '6s');
await button('Start');
assert.equal(await page.$eval('.breathing-circle .peng-belly', (node) => getComputedStyle(node).animationDuration), '6s');
await snap('.breathing-card', '02-breathing-slower.png');
await button('Reset');

await hold('.hug-hold-button', 650);
assert.equal(await page.$eval('.hug-reply', (node) => node.innerText), '', 'early release must not complete the hug');
await delay(950);
await hold('.hug-hold-button', 2150);
assert.equal(await page.$eval('.hug-reply', (node) => node.innerText), 'Blue Moon is thinking of you too.');
assert.equal(await page.$eval('.hug-overlay', (node) => node.classList.contains('is-received')), true);
await snap('.hug-comfort', '03-hug-complete.png');
await page.waitForFunction(() => !document.querySelector('.hug-overlay')?.classList.contains('is-received'), { timeout: 2500 });

await page.$eval('.snow-globe', (element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
let globe = await page.$eval('.snow-globe', (element) => { const { x, y, width, height } = element.getBoundingClientRect(); return { x, y, width, height }; });
await page.mouse.move(globe.x + globe.width * .25, globe.y + globe.height * .38);
await page.mouse.down();
await page.mouse.move(globe.x + globe.width * .75, globe.y + globe.height * .58, { steps: 8 });
await page.mouse.up();
assert.match(await page.$eval('.snow-globe-status', (node) => node.innerText), /swirling/u);
await snap('.snow-globe-section', '04-snow-globe-drag.png');
await button('Settle');
assert.equal(await page.$eval('.snow-globe-status', (node) => node.innerText), 'The snow is settling.');
await page.waitForFunction(() => document.querySelector('.snow-globe-status')?.innerText === 'The snow has settled.', { timeout: 15000 });
await snap('.snow-globe-section', '05-snow-globe-settled.png');

await page.evaluate(() => {
  Object.defineProperty(navigator, 'maxTouchPoints', { configurable: true, value: 0 });
  const nativeMatchMedia = window.matchMedia.bind(window);
  window.matchMedia = (query) => query === '(pointer: coarse)'
    ? { matches: false, media: query, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return false; } }
    : nativeMatchMedia(query);
  Object.defineProperty(window, 'DeviceMotionEvent', { configurable: true, value: function DeviceMotionEvent() {} });
});
const desktopPhoneMotionUnavailable = await page.evaluate(() => {
  const Motion = window.DeviceMotionEvent;
  const touchDevice = (navigator.maxTouchPoints || 0) > 0 || window.matchMedia('(pointer: coarse)').matches;
  return !Motion || (!touchDevice && typeof Motion.requestPermission !== 'function');
});
if (desktopPhoneMotionUnavailable) {
  await button('Shake with my phone');
  assert.equal(await page.$eval('.snow-globe-status[role="status"]', (node) => node.innerText), 'Phone motion is unavailable here. You can still drag the globe.');
  assert.equal(await page.$eval('.snow-globe-actions .btn-primary', (node) => node.innerText.includes('Stop phone shake')), false);
}
await page.evaluate(() => {
  Object.defineProperty(window, 'DeviceMotionEvent', { configurable: true, value: Object.assign(function DeviceMotionEvent() {}, { requestPermission: async () => 'granted' }) });
});
await button('Shake with my phone');
await page.waitForFunction(() => [...document.querySelectorAll('button')].some((item) => item.innerText.includes('Stop phone shake')));
await page.evaluate(() => {
  const event = new Event('devicemotion');
  Object.defineProperty(event, 'accelerationIncludingGravity', { value: { x: 16, y: 4, z: 9 } });
  window.dispatchEvent(event);
});
assert.match(await page.$eval('.snow-globe-status', (node) => node.innerText), /swirling/u, 'phone motion starts the swirl');
await button('Stop phone shake');
await button('Settle');

await page.goto(`${base}/home`, { waitUntil: 'networkidle0' });
await page.waitForSelector('.home-room');
await page.click('.settings-wrap > button');
const birthday = await page.evaluate(() => { const now = new Date(); return { month: String(now.getMonth() + 1).padStart(2, '0'), day: String(now.getDate()).padStart(2, '0') }; });
await page.select('select[aria-label="Their birthday month"]', birthday.month);
await page.select('select[aria-label="Their birthday day"]', birthday.day);
assert.equal(await page.$$('.peng-birthday-hat').then((items) => items.length > 0), true, 'birthday hat appears for today');
assert.equal((await page.$eval('.speech', (node) => node.innerText)).includes('Happy birthday, Blue Moon!'), true);
assert.equal(await page.$$('.peng-scarf').then((items) => items.length > 0), true, 'winter scarf appears in December');
await page.click('.settings-wrap > button');
await snap('.home-room', '06-birthday-outfit.png');
await page.click('.settings-wrap > button');
await page.click('.settings-outfits input');
assert.equal(await page.$$('.peng-birthday-hat').then((items) => items.length), 0, 'Outfits toggle hides accessories');
await page.evaluate(() => localStorage.setItem('someone-cares-companion', 'sunshine'));
await page.reload({ waitUntil: 'networkidle0' });
await page.waitForSelector('.home-room');
await page.click('.settings-wrap > button');
await page.click('.settings-outfits input');
assert.equal(await page.$$('.peng-birthday-hat').then((items) => items.length > 0), true, 'Sunshine receives the same date-based outfit');
await page.click('.settings-wrap > button');
await snap('.home-room', '07-birthday-outfit-sunshine.png');

await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
await page.goto(`${base}/calm`, { waitUntil: 'networkidle0' });
await page.waitForSelector('.calm-page');
await button('Start');
assert.equal(await page.$eval('.breathing-circle .peng-belly', (node) => node.classList.contains('belly-inhale')), true, 'breathing remains usable with reduced motion');
assert.equal(await page.$eval('.breathing-circle .peng-belly', (node) => getComputedStyle(node).animationName), 'none', 'belly animation is static with reduced motion');
await snap('.breathing-card', '08-reduced-motion-breathing.png');
await hold('.hug-hold-button', 2150);
assert.equal(await page.$eval('.hug-reply', (node) => node.innerText), 'Blue Moon is thinking of you too.', 'hug remains usable with reduced motion');
assert.equal(await page.$eval('.hug-heart-pulse', (node) => getComputedStyle(node).animationName), 'none', 'heart pulse is static with reduced motion');
await snap('.hug-comfort', '09-reduced-motion-hug.png');
await page.$eval('.snow-globe', (element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
globe = await page.$eval('.snow-globe', (element) => { const { x, y, width, height } = element.getBoundingClientRect(); return { x, y, width, height }; });
await page.mouse.move(globe.x + globe.width * .3, globe.y + globe.height * .35);
await page.mouse.down();
await page.mouse.move(globe.x + globe.width * .7, globe.y + globe.height * .6, { steps: 6 });
await page.mouse.up();
assert.equal(await page.$eval('.snow-globe-status', (node) => node.innerText), 'The snow is lifted and still.');
await button('Settle');
assert.equal(await page.$eval('.snow-globe-status', (node) => node.innerText), 'The snow has settled.');
await snap('.snow-globe-section', '10-reduced-motion-globe.png');
await snap('.pebble-day', '11-pebble-day-contrast.png');

const shots = [
  '01-breathing-normal.png', '02-breathing-slower.png', '03-hug-complete.png',
  '04-snow-globe-drag.png', '05-snow-globe-settled.png', '06-birthday-outfit.png',
  '07-birthday-outfit-sunshine.png', '08-reduced-motion-breathing.png',
  '09-reduced-motion-hug.png', '10-reduced-motion-globe.png', '11-pebble-day-contrast.png',
];
const gallery = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Someone Cares · Calm comfort review</title><style>body{margin:0;background:#3d1030;color:#fff0f6;font:16px/1.5 system-ui}header{padding:18px 22px;background:#7a2552}h1{margin:0;font:600 26px Georgia}.grid{padding:18px;display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px}.shot{display:block;overflow:hidden;border:1px solid #ffaccd80;border-radius:15px;background:#6e1e4b;color:#fff0f6;text-decoration:none}.shot img{display:block;width:100%;height:auto}.shot span{display:block;padding:9px 12px;font-weight:650}</style><header><h1>Calm comfort · phone review</h1><p>390px wide · hug timing · snow globe drag and settle · breathing speeds · birthday outfit · reduced motion</p></header><main class="grid">${shots.map(name => `<a class="shot" href="${name}"><img loading="lazy" src="${name}" alt="${name.replaceAll('-', ' ').replace('.png', '')}"><span>${name.replace('.png', '').replaceAll('-', ' ')}</span></a>`).join('')}</main></html>`;
await writeFile(`${out}/index.html`, gallery);
console.log(JSON.stringify({ hugEarlyRelease: true, hugComplete: true, globeDrag: true, phoneMotion: true, desktopPhoneMotionUnavailable, settle: true, breathing: { normal: true, slower: true }, birthdayOutfit: true, outfitsToggle: true, reducedMotion: true, screenshots: shots }, null, 2));
await context.close();
await browser.close();
