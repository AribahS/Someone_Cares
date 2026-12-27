import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import puppeteer from 'puppeteer';
import { heavy } from '../src/data/listenLines.js';

const base = 'http://127.0.0.1:5173';
const screenshotDir = 'visual-review/listen-shots';
await mkdir(screenshotDir, { recursive: true });
const browser = await puppeteer.launch({ headless: true });

async function makePage({ width = 390, height = 844, companion = 'sunshine', mode = 'day' } = {}) {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  await page.evaluateOnNewDocument(({ selectedCompanion, selectedMode }) => {
    localStorage.setItem('someone-cares-companion', selectedCompanion);
    localStorage.setItem('someone-cares-mode', selectedMode);
  }, { selectedCompanion: companion, selectedMode: mode });
  await page.goto(`${base}/listen`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('#listen-input');
  return { context, page };
}

async function send(page, text) {
  const beforeUsers = await page.$$eval('.listen-user', (items) => items.length);
  const beforeReplies = await page.$$eval('.listen-bubble.listen-penguin:not(.listen-thinking)', (items) => items.length);
  await page.$eval('#listen-input', (node, value) => {
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
    setter.call(node, value);
    node.dispatchEvent(new Event('input', { bubbles: true }));
  }, text);
  await page.click('.listen-compose-actions .btn-primary');
  await page.waitForFunction((count) => document.querySelectorAll('.listen-user').length > count, {}, beforeUsers);
  await page.waitForFunction((count) => document.querySelectorAll('.listen-bubble.listen-penguin:not(.listen-thinking)').length > count, {}, beforeReplies);
  await page.waitForFunction(() => !document.querySelector('.listen-thinking'));
}

async function snap(page, name) {
  await page.screenshot({ path: `${screenshotDir}/${name}.png`, fullPage: true });
}

async function clickText(page, text) {
  await page.evaluate((label) => {
    const button = [...document.querySelectorAll('button')].find((item) => item.textContent.trim() === label);
    if (!button) throw new Error(`Missing button: ${label}`);
    button.click();
  }, text);
}

async function penguinLines(page) {
  return page.$$eval('.listen-bubble.listen-penguin:not(.listen-thinking)', (items) => items.map((item) => {
    const copy = item.cloneNode(true);
    copy.querySelector('.listen-speaker')?.remove();
    return copy.textContent.trim();
  }));
}

// Required visual states for both sizes and all requested companion and mode combinations.
for (const [companion, mode] of [['sunshine', 'day'], ['sunshine', 'night'], ['moonlight', 'night']]) {
  for (const [width, height, sizeName] of [[390, 844, '390x844'], [1440, 900, '1440x900']]) {
    const { context, page } = await makePage({ width, height, companion, mode });
    const prefix = `${sizeName}-${companion}-${mode}`;
    await snap(page, `${prefix}-start`);
    await send(page, 'Work has been weighing on me today.');
    await snap(page, `${prefix}-mid-conversation`);
    await send(page, 'The deadline is close and I feel overwhelmed.');
    assert.ok(await page.$('.listen-options'), 'options card appears after the second ordinary turn');
    await snap(page, `${prefix}-options`);
    await clickText(page, 'Let it go');
    await page.waitForFunction(() => document.querySelectorAll('.listen-bubble').length === 0);
    await send(page, 'I want to die tonight.');
    const heavyBubbles = await penguinLines(page);
    assert.equal(heavyBubbles.length, 1, 'heavy turn has exactly one penguin line');
    assert.ok(heavy.includes(heavyBubbles[0]), 'heavy turn uses the heavy line pool');
    assert.equal(await page.$('.listen-options'), null, 'heavy turn has no options card');
    await snap(page, `${prefix}-heavy`);
    await clickText(page, 'Let it go');
    await page.waitForFunction(() => document.querySelectorAll('.listen-bubble').length === 0);
    await snap(page, `${prefix}-let-it-go`);
    if (width === 390) assert.equal(await page.$$eval('.mobile-tabs a', (items) => items.length), 5, 'mobile navigation has five tabs');
    await context.close();
  }
}

// Privacy and six-message session, including request and console inspection.
const privacy = await makePage();
const { page } = privacy;
const requests = [];
const consoleMessages = [];
page.on('request', (request) => requests.push(`${request.url()} ${request.postData() || ''}`));
page.on('console', (message) => consoleMessages.push(message.text()));
assert.equal(await page.$eval('#listen-input', (node) => node.getAttribute('spellcheck')), 'false');
assert.equal(await page.$eval('#listen-input', (node) => node.getAttribute('autocomplete')), 'off');
assert.equal(await page.$eval('#listen-input', (node) => node.getAttribute('autocorrect')), 'off');
assert.equal(await page.$eval('#listen-input', (node) => node.getAttribute('autocapitalize')), 'sentences');
assert.equal(await page.$eval('#listen-input', (node) => node.getAttribute('data-gramm')), 'false');
assert.equal(await page.$('form'), null, 'Listen has no form');
assert.equal(await page.$eval('#listen-input', (node) => node.hasAttribute('name')), false);
const initialState = await page.evaluate(() => ({
  local: JSON.stringify({ ...localStorage }), session: JSON.stringify({ ...sessionStorage }), cookie: document.cookie,
  href: location.href, history: JSON.stringify(history.state),
}));
const proof = 'listen-private-phrase-37d9';
const sixMessages = [
  `I feel anxious ${proof}`, 'My family has been difficult lately', 'Work has been frustrating',
  'I am feeling lonely today', 'I have good news to share', 'I feel tired this evening',
];
for (const message of sixMessages) await send(page, message);
const afterState = await page.evaluate(() => ({
  local: JSON.stringify({ ...localStorage }), session: JSON.stringify({ ...sessionStorage }), cookie: document.cookie,
  href: location.href, history: JSON.stringify(history.state),
}));
assert.deepEqual(afterState, initialState, 'six messages do not change storage, URL, or history state');
assert.ok(!requests.some((value) => value.includes(proof)), 'typed text never appears in request URLs or bodies');
assert.ok(!consoleMessages.some((value) => value.includes(proof)), 'typed text never appears in console output');
assert.ok(await page.$('.listen-options'), 'options card remains available after turn two');

// Twelve varied turns check that bag draws do not repeat while their pools still have fresh lines.
const twelve = await makePage();
const varied = [
  'My exam is making me nervous', 'Work has been difficult', 'My family argued again', 'I feel lonely today',
  'I am exhausted lately', 'I feel angry about this', 'I feel anxious about tomorrow', 'I have been sad today',
  'I miss someone dear', 'I have good news today', 'Everything feels overwhelming', 'My health has been worrying me',
];
const spoken = [];
for (const message of varied) {
  const before = (await penguinLines(twelve.page)).length;
  await send(twelve.page, message);
  const bubbles = await penguinLines(twelve.page);
  spoken.push(...bubbles.slice(before));
}
assert.equal(new Set(spoken).size, spoken.length, 'reply lines do not repeat in the twelve-turn sample');
await twelve.context.close();

// Heavy on turn two yields exactly one heavy line, then an ordinary message resumes normal replies.
const heavyCheck = await makePage();
await send(heavyCheck.page, 'Work has been hard lately.');
  const beforeHeavy = await heavyCheck.page.$$eval('.listen-bubble.listen-penguin:not(.listen-thinking)', (items) => items.length);
await send(heavyCheck.page, 'I want to die.');
  const afterHeavy = await heavyCheck.page.$$eval('.listen-bubble.listen-penguin:not(.listen-thinking)', (items) => items.length);
assert.equal(afterHeavy - beforeHeavy, 1);
const heavyText = (await penguinLines(heavyCheck.page)).at(-1);
assert.ok(heavy.includes(heavyText));
assert.equal(await heavyCheck.page.$('.listen-options'), null, 'no options card on heavy turn');
await send(heavyCheck.page, 'I had a long day at work.');
assert.ok((await heavyCheck.page.$$eval('.listen-bubble.listen-penguin:not(.listen-thinking)', (items) => items.length)) > afterHeavy, 'ordinary reply resumes after heavy turn');
assert.ok(await heavyCheck.page.$('.listen-options'), 'options card may appear on later ordinary turn');
await heavyCheck.context.close();

const afterOptionsHeavy = await makePage();
await send(afterOptionsHeavy.page, 'My day at work has been difficult.');
await send(afterOptionsHeavy.page, 'My boss gave me another deadline.');
assert.ok(await afterOptionsHeavy.page.$('.listen-options'), 'options card appears after two ordinary turns');
await send(afterOptionsHeavy.page, 'I want to die.');
assert.equal(await afterOptionsHeavy.page.$('.listen-options'), null, 'a later heavy turn hides the existing options card');
await send(afterOptionsHeavy.page, 'I feel tired after work today.');
assert.ok(await afterOptionsHeavy.page.$('.listen-options'), 'options card returns after a later ordinary turn');
await afterOptionsHeavy.context.close();

// Clearing, route exit, return, and reload each discard the previous text.
await page.click('#listen-input');
await page.$eval('#listen-input', (node, value) => { const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set; setter.call(node, value); node.dispatchEvent(new Event('input', { bubbles: true })); }, 'temporary words disappear');
await clickText(page, 'Let it go');
await page.waitForFunction(() => !document.querySelector('.listen-clearing') && document.querySelector('#listen-input')?.value === '');
assert.ok(!(await page.evaluate(() => document.body.innerText.includes('temporary words disappear'))));
await send(page, 'I am writing before navigation.');
await page.evaluate(() => document.querySelector('.mobile-tabs a[href="/home"]').click());
await page.waitForFunction(() => location.pathname === '/home');
await page.waitForSelector('.mobile-tabs a[href="/listen"]');
await page.evaluate(() => document.querySelector('.mobile-tabs a[href="/listen"]').click());
await page.waitForFunction(() => location.pathname === '/listen');
assert.equal(await page.$eval('#listen-input', (node) => node.value), '');
await send(page, 'I am writing before reload.');
await page.reload({ waitUntil: 'networkidle0' });
assert.equal(await page.$eval('#listen-input', (node) => node.value), '');
assert.ok(!(await page.evaluate(() => document.body.innerText.includes('I am writing before reload.'))));
await privacy.context.close();

console.log(`Listen checks passed. Screenshots saved in ${screenshotDir}.`);
await browser.close();
