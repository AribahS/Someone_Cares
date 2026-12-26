import assert from 'node:assert/strict';
import puppeteer from 'puppeteer';

const base = 'http://127.0.0.1:5173';
const browser = await puppeteer.launch({ headless: true });
const fresh = async () => { const context = await browser.createBrowserContext(); const page = await context.newPage(); await page.setViewport({ width: 390, height: 844 }); await page.goto(base, { waitUntil: 'networkidle0' }); return { context, page }; };
const click = async (page, text) => page.evaluate(label => { const item = [...document.querySelectorAll('button,a')].find(node => (node.textContent.trim().includes(label) || node.getAttribute('aria-label') === label)); if (!item) throw new Error(`Missing control: ${label}`); item.click(); }, text);
const fill = async (page, selector, value) => page.$eval(selector, (node, text) => { const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(node), 'value').set; setter.call(node, text); node.dispatchEvent(new Event('input', { bubbles: true })); }, value);

const readFlow = await fresh();
await click(readFlow.page, 'I need a letter');
await readFlow.page.waitForSelector('.pick-card');
await click(readFlow.page, 'Continue with Sunshine');
await readFlow.page.waitForFunction(() => location.pathname === '/home');
assert.equal(await readFlow.page.$('#your-name'), null);
console.log('PASS: anyone path reaches Home without names');
await readFlow.context.close();

const writeFlow = await fresh();
await click(writeFlow.page, 'Write a letter');
await writeFlow.page.waitForSelector('.pick-card');
await click(writeFlow.page, 'Continue with Moonlight');
await writeFlow.page.waitForSelector('#your-name');
await fill(writeFlow.page, '#your-name', 'Ari');
await fill(writeFlow.page, '#other-name', 'Maya');
await click(writeFlow.page, 'Save names');
await writeFlow.page.waitForFunction(() => location.pathname === '/write');
console.log('PASS: two people path asks names then reaches Write');
await writeFlow.context.close();

const feelingFlow = await fresh();
const requests = [];
feelingFlow.page.on('request', request => requests.push(request.url()));
await click(feelingFlow.page, 'I need a letter');
await feelingFlow.page.waitForSelector('.pick-card');
await click(feelingFlow.page, 'Continue with Sunshine');
await feelingFlow.page.waitForFunction(() => location.pathname === '/home');
await feelingFlow.page.waitForSelector('.feeling-stone');
await click(feelingFlow.page, 'Sad');
await click(feelingFlow.page, 'Read a letter for sad');
await feelingFlow.page.waitForFunction(() => location.pathname === '/read');
const privateStateCheck = await feelingFlow.page.evaluate(() => ({ href: location.href, local: JSON.stringify(localStorage), session: JSON.stringify(sessionStorage) }));
assert.doesNotMatch(privateStateCheck.href, /sad|sad-\d+/i);
assert.doesNotMatch(privateStateCheck.local, /sad/i);
assert.doesNotMatch(privateStateCheck.session, /sad/i);
assert.equal(requests.some(url => /sad(?:-\d+)?/i.test(url)), false);
console.log('PASS: feeling and letter ID remain out of URL, storage, and requests');
await feelingFlow.context.close();

const directRead = await fresh();
await directRead.page.goto(`${base}/read`, { waitUntil: 'networkidle0' });
await directRead.page.waitForFunction(() => location.pathname === '/letters');
console.log('PASS: direct /read redirects to Letters');
await directRead.context.close();

const introAbout = await fresh();
await click(introAbout.page, 'About and privacy');
await introAbout.page.waitForFunction(() => location.pathname === '/about');
console.log('PASS: About and privacy is reachable from Intro');
await introAbout.context.close();

const homeAbout = await fresh();
await click(homeAbout.page, 'I need a letter');
await homeAbout.page.waitForSelector('.pick-card');
await click(homeAbout.page, 'Continue with Sunshine');
await homeAbout.page.waitForFunction(() => location.pathname === '/home');
await homeAbout.page.waitForSelector('.home-privacy a');
await click(homeAbout.page, 'About and privacy');
await homeAbout.page.waitForFunction(() => location.pathname === '/about');
console.log('PASS: About and privacy is reachable from Home footer');
await homeAbout.context.close();

const settingsAbout = await fresh();
await click(settingsAbout.page, 'I need a letter');
await settingsAbout.page.waitForSelector('.pick-card');
await click(settingsAbout.page, 'Continue with Sunshine');
await settingsAbout.page.waitForFunction(() => location.pathname === '/home');
await settingsAbout.page.waitForSelector('button[aria-label="Settings"]');
await click(settingsAbout.page, 'Settings');
await click(settingsAbout.page, 'About and privacy');
await settingsAbout.page.waitForFunction(() => location.pathname === '/about');
console.log('PASS: About and privacy is reachable from Settings');
await settingsAbout.context.close();

const hug = await fresh();
await click(hug.page, 'I need a letter');
await hug.page.waitForSelector('.pick-card');
await click(hug.page, 'Continue with Sunshine');
await hug.page.waitForFunction(() => location.pathname === '/home');
await hug.page.goto(`${base}/calm`, { waitUntil: 'networkidle0' });
await hug.page.waitForSelector('.hug-hold-button');
await hug.page.$eval('.hug-hold-button', node => { node.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1, pointerType: 'mouse' })); });
await new Promise(resolve => setTimeout(resolve, 2200));
const reply = await hug.page.$eval('.hug-reply', node => node.textContent);
assert.match(reply, /is right here with you/);
assert.doesNotMatch(reply, /Someone|Ari|Maya/);
console.log('PASS: hug reply works without saved names');
await hug.context.close();

await browser.close();





