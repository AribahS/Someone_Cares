import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import puppeteer from 'puppeteer';

const out = 'visual-review/envelope-landing-shots';
await mkdir(out, { recursive: true });
const browser = await puppeteer.launch({ headless: true });
const sizes = [{ width: 390, height: 800 }, { width: 1366, height: 650 }];
const luminance = (color) => {
  const channels = color.match(/[\d.]+/g).slice(0, 3).map(Number).map((channel) => { const value = channel / 255; return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4; });
  return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
};
const ratio = (a, b) => { const values = [luminance(a), luminance(b)].sort((x, y) => y - x); return (values[0] + .05) / (values[1] + .05); };
for (const mode of ['day', 'night']) {
  for (const size of sizes) {
    const page = await browser.newPage();
    await page.setViewport({ ...size, deviceScaleFactor: 1 });
    await page.evaluateOnNewDocument((theme) => localStorage.setItem('someone-cares-mode', theme), mode);
    await page.goto('http://127.0.0.1:5174/', { waitUntil: 'networkidle0' });
    await new Promise((resolve) => setTimeout(resolve, 4300));
    assert.equal(await page.$eval('.envelope-landing', (el) => el.dataset.mode), mode);
    assert.equal(await page.$eval('.envelope-landing', (el) => el.scrollHeight), size.height);
    assert.equal(await page.$eval('body', (el) => el.textContent.includes('Letters for the two of you.')), false);
    const state = await page.evaluate(() => ({
      flap: getComputedStyle(document.querySelector('.env-flap')).transform,
      sunshine: getComputedStyle(document.querySelector('.envelope-sunshine')).opacity,
      moonlight: getComputedStyle(document.querySelector('.envelope-moonlight')).opacity,
      sheets: [...document.querySelectorAll('.envelope-letter')].map((item) => getComputedStyle(item).opacity),
      seal: getComputedStyle(document.querySelector('.envelope-seal')).opacity,
      actions: [...document.querySelectorAll('.envelope-actions a')].map((item) => item.getBoundingClientRect().toJSON()),
    }));
    assert.match(state.flap, /matrix/); assert.equal(state.sunshine, '1'); assert.equal(state.moonlight, '1');
    assert.deepEqual(state.sheets, ['1', '1']); assert.equal(state.seal, '1');
    assert.ok(state.actions.every((rect) => rect.height >= 48 && rect.bottom <= size.height));
    const textColors = await page.$$eval('.envelope-heading h1,.envelope-heading p,.envelope-about,.envelope-actions a', (items) => items.map((item) => getComputedStyle(item).color));
    for (const color of textColors) assert.ok(ratio(color, 'rgb(177, 206, 227)') >= 4.5, `${mode} text contrast ${color}`);
    await page.screenshot({ path: `${out}/${mode}-${size.width}x${size.height}.png`, fullPage: true });
    await page.click('.envelope-theme-toggle');
    assert.notEqual(await page.$eval('.envelope-landing', (el) => el.dataset.mode), mode, 'theme toggle follows app theme state');
    await page.close();
  }
}

const sequencePage = await browser.newPage();
await sequencePage.setViewport({ width: 390, height: 800 });
await sequencePage.goto('http://127.0.0.1:5174/', { waitUntil: 'domcontentloaded' });
const opening = () => sequencePage.evaluate(() => ({
  flap: new DOMMatrix(getComputedStyle(document.querySelector('.env-flap')).transform).d,
  sunshine: Number(getComputedStyle(document.querySelector('.envelope-sunshine')).opacity),
  moonlight: Number(getComputedStyle(document.querySelector('.envelope-moonlight')).opacity),
  letterPink: Number(getComputedStyle(document.querySelector('.letter-pink')).opacity),
  seal: Number(getComputedStyle(document.querySelector('.envelope-seal')).opacity),
}));
await new Promise((resolve) => setTimeout(resolve, 1700));
const afterSunshine = await opening(); assert.ok(afterSunshine.flap > .98 && afterSunshine.sunshine > .98 && afterSunshine.moonlight === 0 && afterSunshine.letterPink === 0);
await new Promise((resolve) => setTimeout(resolve, 900));
const afterMoonlight = await opening(); assert.ok(afterMoonlight.moonlight > .98 && afterMoonlight.letterPink < .5);
await new Promise((resolve) => setTimeout(resolve, 900));
const afterLetters = await opening(); assert.ok(afterLetters.letterPink > .98 && afterLetters.seal < .98);
await new Promise((resolve) => setTimeout(resolve, 750));
assert.ok((await opening()).seal > .98);
await sequencePage.close();

const page = await browser.newPage();
await page.setViewport({ width: 390, height: 800 });
await page.evaluateOnNewDocument(() => localStorage.setItem('someone-cares-mode', 'day'));
await page.goto('http://127.0.0.1:5174/', { waitUntil: 'networkidle0' });
await new Promise((resolve) => setTimeout(resolve, 4200));
for (const selector of ['.envelope-sunshine button', '.envelope-moonlight button', '.envelope-seal']) {
  await page.click(selector);
  assert.equal(await page.$$eval('.burst-heart', (items) => items.length), 10, `${selector} emits ten hearts`);
  await new Promise((resolve) => setTimeout(resolve, 1550));
  assert.equal(await page.$$('.burst-heart').then((items) => items.length), 0, 'heart burst clears');
}
const keyboardPage = await browser.newPage();
await keyboardPage.setViewport({ width: 390, height: 800 });
await keyboardPage.goto('http://127.0.0.1:5174/', { waitUntil: 'networkidle0' });
await keyboardPage.keyboard.press('Tab');
assert.equal(await keyboardPage.evaluate(() => document.activeElement.classList.contains('envelope-theme-toggle')), true, 'theme toggle is first in keyboard order');
const outline = await keyboardPage.$eval('.envelope-theme-toggle', (element) => getComputedStyle(element).outlineStyle);
assert.notEqual(outline, 'none', 'theme toggle has a visible keyboard focus ring');
await keyboardPage.keyboard.press('Tab');
assert.match(await keyboardPage.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.textContent), /Sunshine/);
await keyboardPage.keyboard.press('Enter');
assert.equal(await keyboardPage.$$eval('.burst-heart', (items) => items.length), 10, 'keyboard activates penguin button');
await keyboardPage.close();
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
await page.reload({ waitUntil: 'networkidle0' });
const reducedState = await page.evaluate(() => ({
  flap: getComputedStyle(document.querySelector('.env-flap')).transform,
  penguinAnimation: getComputedStyle(document.querySelector('.envelope-sunshine')).animationName,
  letterOpacity: getComputedStyle(document.querySelector('.envelope-letter')).opacity,
  sealOpacity: getComputedStyle(document.querySelector('.envelope-seal')).opacity,
}));
assert.match(reducedState.flap, /matrix\(1, 0, 0, 1, 0, 0\)/);
assert.equal(reducedState.penguinAnimation, 'none'); assert.equal(reducedState.letterOpacity, '1'); assert.equal(reducedState.sealOpacity, '1');
await page.click('.envelope-sunshine button');
assert.equal(await page.$$('.burst-heart').then((items) => items.length), 0, 'reduced motion disables heart bursts');
console.log('PASS: opening order completed, both modes and viewport sizes fit without scrolling, Sunshine/Moonlight/seal send ten hearts, keyboard focus and Enter work, and reduced motion shows an open static envelope without bursts.');
await browser.close();
