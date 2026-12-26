import { mkdir } from 'node:fs/promises';
import puppeteer from 'puppeteer';
import { createLetterPayload, createPostcardPayload, encodePayload } from '../src/utils/letterLink.js';

const base = 'http://127.0.0.1:5173';
const out = 'visual-review/round-two-shots';
await mkdir(out, { recursive: true });
const browser = await puppeteer.launch({ headless: true });
const letter = createLetterPayload({ to: 'Maya', from: 'Ari', occasion: 'Just because', body: 'A small note for you.' });
const card = createPostcardPayload({ to: 'Maya', from: 'Ari', art: 'sunshine', body: 'Thinking of you.', signoff: 'Ari' });
const linkLetter = encodePayload(letter), linkCard = encodePayload(card);
const now = new Date().toISOString();
const sizes = [{ w: 390, h: 844 }, { w: 1440, h: 900 }];
const companions = ['sunshine', 'moonlight'];
const modes = ['day', 'night'];
const files = [];
for (const companion of companions) for (const mode of modes) for (const size of sizes) {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  await page.setViewport({ width: size.w, height: size.h, deviceScaleFactor: 1 });
  await page.goto(base, { waitUntil: 'networkidle0' });
  await page.evaluate(({ companionId, theme, letterEncoded, postcardEncoded, timestamp }) => {
    localStorage.setItem('someone-cares-companion', companionId);
    localStorage.setItem('someone-cares-mode', theme);
    localStorage.setItem('someone-cares-names-v1', JSON.stringify({ you: 'Ari', other: 'Maya' }));
    const l = { v: 2, kind: 'letter', from: 'Ari', to: 'Maya', occasion: 'Just because', body: 'A small note for you.', encodedLink: letterEncoded, created: timestamp };
    const p = { v: 2, kind: 'postcard', from: 'Ari', to: 'Maya', art: 'sunshine', body: 'Thinking of you.', encodedLink: postcardEncoded, created: timestamp };
    localStorage.setItem('someone-cares-kept-letters-v1', JSON.stringify([l]));
    localStorage.setItem('someone-cares-kept-postcards-v1', JSON.stringify([p]));
    localStorage.setItem('someone-cares-written-letters-v1', JSON.stringify([l, p]));
    localStorage.setItem('someone-cares-pinned-letters-v1', JSON.stringify([letterEncoded]));
  }, { companionId: companion, theme: mode, letterEncoded: linkLetter, postcardEncoded: linkCard, timestamp: now });
  await page.goto(`${base}/home`, { waitUntil: 'networkidle0' });
  const suffix = `${companion}-${mode}-${size.w}x${size.h}.png`;
  await page.click('[aria-label="Settings"]');
  let file = `home-settings-${suffix}`; await page.screenshot({ path: `${out}/${file}`, fullPage: true }); files.push(file);
  await page.goto(`${base}/letters`, { waitUntil: 'networkidle0' });
  file = `letters-${suffix}`; await page.screenshot({ path: `${out}/${file}`, fullPage: true }); files.push(file);
  await page.goto(`${base}/home`, { waitUntil: 'networkidle0' });
  await page.click('.pebble-jar');
  file = `pebble-jar-${suffix}`; await page.screenshot({ path: `${out}/${file}`, fullPage: true }); files.push(file);
  await page.goto(`${base}/write`, { waitUntil: 'networkidle0' });
  file = `write-${suffix}`; await page.screenshot({ path: `${out}/${file}`, fullPage: true }); files.push(file);
  await context.close();
}
console.log(files.join('\n'));
await browser.close();
