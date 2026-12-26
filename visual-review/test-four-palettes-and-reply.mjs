import assert from 'node:assert/strict';
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import puppeteer from 'puppeteer';
import { decodeLetter } from '../src/utils/letterLink.js';

const base = 'http://127.0.0.1:5173';
const out = 'visual-review/four-palettes-and-reply';
await mkdir(out, { recursive: true });
const browser = await puppeteer.launch({ headless: true });

const clickButton = async (page, text) => {
  const buttons = await page.$$('button');
  for (const button of buttons) {
    if ((await button.evaluate(item => item.innerText)).includes(text)) { await button.evaluate(item => item.click()); return; }
  }
  throw new Error(`Button not found: ${text}`);
};
const clickTab = async (page, label) => page.evaluate((text) => {
  const link = [...document.querySelectorAll('.mobile-tabs a')].find(item => item.innerText.includes(text));
  if (!link) throw new Error(`Tab not found: ${text}`);
  link.click();
}, label);
const setViewport = async page => page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
const fillText = async (page, selector, value) => page.$eval(selector, (element, text) => {
  const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
  setter.call(element, text);
  element.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: text }));
}, value);
const makeLetter = async (page, body, screenshot) => {
  await clickTab(page, 'Write');
  await page.waitForFunction(() => location.pathname === '/write');
  await page.waitForSelector('.writer-panel');
  await clickButton(page, 'Write letter');
  await page.waitForSelector('textarea[aria-label="Letter text"]');
  await fillText(page, 'textarea[aria-label="Letter text"]', body);
  await clickButton(page, 'Choose paper');
  if (screenshot.includes('moonlight')) {
    assert.equal(await page.$eval('fieldset:nth-child(2) button[aria-pressed="true"]', node => node.innerText), 'Rose');
  }
  await clickButton(page, 'Preview letter');
  assert.equal(await page.$eval('.writer-preview .letter-body-serif p', node => getComputedStyle(node).color), 'rgb(59, 42, 53)', 'preview text must stay dark on paper');
  await page.screenshot({ path: `${out}/${screenshot}`, fullPage: true });
};
const openLink = async (page, link, fileName) => {
  await page.goto(link, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.letter-envelope');
  await page.waitForSelector('.letter-sender-note');
  await clickButton(page, 'Break the seal');
  await page.waitForSelector('.letter-body-serif', { timeout: 4000 });
  await page.screenshot({ path: `${out}/${fileName}`, fullPage: true });
};

const senderContext = await browser.createBrowserContext();
await senderContext.overridePermissions(base, ['clipboard-read', 'clipboard-write']);
const sender = await senderContext.newPage();
await setViewport(sender);
await sender.goto(base, { waitUntil: 'networkidle0' });
await clickButton(sender, 'Write a letter');
await sender.waitForSelector('.pick-card');
await clickButton(sender, 'Continue with Sunshine');
await sender.waitForFunction(() => location.pathname === '/names');
await sender.waitForSelector('#your-name');
await sender.locator('#your-name').fill('Black Dahlia');
await sender.locator('#other-name').fill('Blue Moon');
await clickButton(sender, 'Save names');
await sender.waitForFunction(() => location.pathname === '/write');
await clickTab(sender, 'Home');
await sender.waitForFunction(() => location.pathname === '/home');
await sender.evaluate(() => localStorage.setItem('someone-cares-mode', 'night'));
await sender.reload({ waitUntil: 'networkidle0' });
await sender.waitForFunction(() => document.documentElement.dataset.companion === 'sunshine' && document.documentElement.dataset.mode === 'night');
await sender.screenshot({ path: `${out}/01-home-sunshine-night.png`, fullPage: true });
const sunshineWall = await sender.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--wall').trim());
assert.equal(sunshineWall, '#0b1f3f');

const originalBody = 'Dear Blue Moon,\n\nI am thinking of you tonight.\nTum hamesha mere dil ke paas ho.\n\nWith love,\nBlack Dahlia';
await makeLetter(sender, originalBody, '02-write-preview-sunshine-night.png');
await clickButton(sender, 'Create link');
const link = await sender.$eval('#created-link', node => node.value);
const original = decodeLetter(new URL(link).hash);
assert.equal(original.from, 'Black Dahlia');
assert.equal(original.to, 'Blue Moon');
assert.equal(original.paper, 'cream');
assert.equal(original.envelope, 'blue');
await clickButton(sender, 'Copy link');
await sender.waitForFunction(() => [...document.querySelectorAll('[role="status"]')].some(node => node.innerText.includes('copied') || node.innerText.includes('unavailable')));

const readerContext = await browser.createBrowserContext();
const reader = await readerContext.newPage();
await setViewport(reader);
await reader.goto(base, { waitUntil: 'networkidle0' });
await reader.evaluate(() => localStorage.setItem('someone-cares-mode', 'night'));
await reader.goto(link, { waitUntil: 'networkidle0' });
assert.equal(await reader.$eval('.letter-sender-note', node => node.innerText), 'A letter from Black Dahlia');
assert.deepEqual(await reader.evaluate(() => JSON.parse(localStorage.getItem('someone-cares-names-v1'))), { you: 'Blue Moon', other: 'Black Dahlia' });
await reader.click('.letter-envelope');
await reader.waitForSelector('.letter-body-serif', { timeout: 4000 });
assert.equal(await reader.$eval('.letter-body-serif p', node => node.textContent), originalBody);
assert.equal(await reader.$eval('.open-letter-paper', node => getComputedStyle(node).backgroundColor), 'rgb(255, 249, 236)');
await reader.screenshot({ path: `${out}/03-opened-sunshine-night.png`, fullPage: true });
await clickButton(reader, 'Write back');
await reader.waitForFunction(() => location.pathname === '/reply');
assert.equal(await reader.$eval('.reply-screen h1', node => node.innerText), 'Reply to Black Dahlia');
assert.match(await reader.$eval('#root textarea[aria-label="Reply text"]', node => node.value), /^Dear Black Dahlia,\n\n$/);
await reader.screenshot({ path: `${out}/04-reply-sunshine-night.png`, fullPage: true });
const replyBody = 'Dear Black Dahlia,\n\nTum bahut yaad aati ho.\nI will write back soon.';
await fillText(reader, 'textarea[aria-label="Reply text"]', replyBody);
assert.equal(await reader.$eval('.reply-counter', node => node.innerText), `${replyBody.trim().split(/\s+/u).length} / 500 words`);
await clickButton(reader, 'Create link');
const replyLink = await reader.$eval('#reply-link', node => node.value);
const replyPayload = decodeLetter(new URL(replyLink).hash);
assert.equal(replyPayload.from, 'Blue Moon');
assert.equal(replyPayload.to, 'Black Dahlia');
assert.equal(replyPayload.body, replyBody);
await clickButton(reader, 'Copy link');
await reader.waitForFunction(() => [...document.querySelectorAll('[role="status"]')].some(node => node.innerText.includes('copied') || node.innerText.includes('unavailable')));

const replyReader = await senderContext.newPage();
await setViewport(replyReader);
await openLink(replyReader, replyLink, '05-opened-reply-sunshine-night.png');
assert.equal(await replyReader.$eval('.letter-body-serif p', node => node.textContent), replyBody);
assert.equal(await replyReader.$eval('.letter-to', node => node.innerText), 'A letter from Blue Moon');

const moonContext = await browser.createBrowserContext();
const moon = await moonContext.newPage();
await setViewport(moon);
await moon.goto(base, { waitUntil: 'networkidle0' });
await moon.evaluate(() => {
  localStorage.setItem('someone-cares-mode', 'night');
  localStorage.setItem('someone-cares-companion', 'moonlight');
  localStorage.setItem('someone-cares-names-v1', JSON.stringify({ you: 'Night Reader', other: 'Friend' }));
});
await moon.goto(link, { waitUntil: 'networkidle0' });
await moon.waitForFunction(() => document.documentElement.dataset.companion === 'moonlight' && document.documentElement.dataset.mode === 'night');
const moonRoot = await moon.evaluate(() => ({ wall: getComputedStyle(document.documentElement).getPropertyValue('--wall').trim(), surface: getComputedStyle(document.documentElement).getPropertyValue('--surface').trim() }));
assert.equal(moonRoot.wall, '#3d1030');
assert.equal(moonRoot.surface, 'rgba(110,30,75,.72)');
assert.deepEqual(await moon.evaluate(() => JSON.parse(localStorage.getItem('someone-cares-names-v1'))), { you: 'Night Reader', other: 'Friend' }, 'existing names are not overwritten');
assert.equal(await moon.$eval('.letter-sender-note', node => node.innerText), 'A letter from Black Dahlia');
await moon.click('.letter-envelope');
await moon.waitForSelector('.letter-body-serif', { timeout: 4000 });
assert.equal(await moon.$eval('.open-letter-paper', node => getComputedStyle(node).backgroundColor), 'rgb(255, 249, 236)');
await moon.screenshot({ path: `${out}/06-opened-moonlight-night.png`, fullPage: true });
await clickButton(moon, 'Write back');
await moon.waitForFunction(() => location.pathname === '/reply');
assert.equal(await moon.$eval('.reply-screen h1', node => node.innerText), 'Reply to Black Dahlia');
assert.match(await moon.$eval('textarea[aria-label="Reply text"]', node => node.value), /^Dear Black Dahlia,/);
await moon.screenshot({ path: `${out}/07-reply-moonlight-night.png`, fullPage: true });

const moonSenderContext = await browser.createBrowserContext();
const moonSender = await moonSenderContext.newPage();
await setViewport(moonSender);
await moonSender.goto(base, { waitUntil: 'networkidle0' });
await moonSender.evaluate(() => {
  localStorage.setItem('someone-cares-mode', 'night');
  localStorage.setItem('someone-cares-companion', 'moonlight');
  localStorage.setItem('someone-cares-names-v1', JSON.stringify({ you: 'Black Dahlia', other: 'Blue Moon' }));
});
await moonSender.reload({ waitUntil: 'networkidle0' });
await moonSender.waitForFunction(() => location.pathname === '/home' && document.documentElement.dataset.companion === 'moonlight');
await moonSender.screenshot({ path: `${out}/08-home-moonlight-night.png`, fullPage: true });
await makeLetter(moonSender, 'Dear Blue Moon,\n\nA warm thought for you tonight.\nAlways, Black Dahlia', '09-write-preview-moonlight-night.png');
const moonWall = await moonSender.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--wall').trim());
assert.equal(moonWall, '#3d1030');

const shots = (await readdir(out)).filter(name => name.endsWith('.png')).sort();
const gallery = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Someone Cares · Four palettes and replies</title><style>body{margin:0;background:#0b1f3f;color:#f1f8ff;font:16px/1.5 system-ui}header{padding:20px 24px;background:#17407a}h1{margin:0;font:600 28px Georgia}.grid{padding:20px 24px;display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px}.shot{display:block;overflow:hidden;background:#17407a;border:1px solid #9cc8f0;border-radius:16px;color:#f1f8ff;text-decoration:none}.shot img{display:block;width:100%;height:auto}.shot span{display:block;padding:10px 13px;font-weight:650}</style><header><h1>Someone Cares · palette and reply review</h1><p>390 px wide · Sunshine and Moonlight night palettes · fresh reader context · original and reply links round-tripped</p></header><main class="grid">${shots.map(name => `<a class="shot" href="${name}"><img loading="lazy" src="${name}" alt="${name.replaceAll('-', ' ').replace('.png', '')}"><span>${name.replace('.png', '').replaceAll('-', ' ')}</span></a>`).join('')}</main></html>`;
await writeFile(`${out}/index.html`, gallery);
console.log(JSON.stringify({ sender: original.from, recipient: original.to, autoNames: true, existingNamesPreserved: true, originalExact: true, replyExact: true, replyNamesReversed: true, palettes: { sunshine: sunshineWall, moonlight: moonWall }, screenshots: shots }, null, 2));
await Promise.all([senderContext.close(), readerContext.close(), moonContext.close(), moonSenderContext.close()]);
await browser.close();
