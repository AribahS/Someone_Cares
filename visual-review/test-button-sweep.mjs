import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import puppeteer from 'puppeteer';
import { createLetterPayload, createPostcardPayload, createPebblePayload, encodePayload } from '../src/utils/letterLink.js';

const base = 'http://127.0.0.1:5173';
const now = new Date().toISOString();
const lp = createLetterPayload({ to: 'Maya', from: 'Ari', occasion: 'Just because', paper: 'cream', envelope: 'blue', wax: 'gold', body: 'A small note for you.' });
const pp = createPostcardPayload({ to: 'Maya', from: 'Ari', art: 'heart', body: 'Thinking of you.', signoff: 'Ari' });
const gp = createPebblePayload({ to: 'Maya', from: 'Ari', color: 'sky', word: 'Hope', note: 'A tiny gift.' });
const ll = `${base}/open#${encodePayload(lp)}`, pl = `${base}/open#${encodePayload(pp)}`, gl = `${base}/open#${encodePayload(gp)}`;
const keys = {
  companion: 'someone-cares-companion', names: 'someone-cares-names-v1', kept: 'someone-cares-kept-letters-v1', keptCards: 'someone-cares-kept-postcards-v1', pins: 'someone-cares-pinned-letters-v1', written: 'someone-cares-written-letters-v1', notes: 'someone-cares-self-notes-v1', gratitude: 'someone-cares-gratitude-pebbles-v1', good: 'someone-cares-good-memories-v1', gifts: 'someone-cares-kept-pebbles-v1',
};
const seed = {
  [keys.companion]: 'sunshine', [keys.names]: JSON.stringify({ you: 'Ari', other: 'Maya' }),
  [keys.kept]: JSON.stringify([{ ...lp, encodedLink: new URL(ll).hash.slice(1), created: now }]),
  [keys.keptCards]: JSON.stringify([{ ...pp, encodedLink: new URL(pl).hash.slice(1), created: now }]),
  [keys.pins]: JSON.stringify([new URL(ll).hash.slice(1)]),
  [keys.written]: JSON.stringify([{ ...lp, encodedLink: new URL(ll).hash.slice(1), created: now }, { ...pp, encodedLink: new URL(pl).hash.slice(1), created: now }]),
  [keys.notes]: JSON.stringify([{ id: 'note-a', body: 'A note to myself.', created: now }]),
  [keys.gratitude]: JSON.stringify([{ id: 'grat-a', text: 'A warm cup.', created: now }]),
  [keys.good]: JSON.stringify([{ id: 'good-a', text: 'A sunny walk.', date: '1999-01-01', created: now }]),
  [keys.gifts]: JSON.stringify([{ hash: 'gift-a', color: 'sky', word: 'Hope', note: 'A tiny gift.', from: 'Maya', created: now, keptAt: now }]),
};
const browser = await puppeteer.launch({ headless: true });
const failures = [];
const scenarios = [
  { name: 'intro', path: '/', seed: false },
  { name: 'pick', path: '/pick-companion?next=/home' },
  { name: 'names', path: '/names?next=/home' },
  { name: 'home', path: '/home' },
  { name: 'home jar', path: '/home', setup: p => p.click('.pebble-jar') },
  { name: 'home good modal', path: '/home', setup: p => p.click('.mark-good-btn') },
  { name: 'home settings', path: '/home', setup: p => p.click('[aria-label="Settings"]') },
  { name: 'home feeling', path: '/home', setup: async p => { await p.evaluate(() => [...document.querySelectorAll('.feeling-stone')][0].click()); } },
  { name: 'letters', path: '/letters' },
  { name: 'letter delete confirmation', path: '/letters', setup: async p => p.evaluate(() => [...document.querySelectorAll('.scroll-slot .inline-delete-trigger')][0]?.click()) },
  { name: 'read', path: '/home', setup: async p => { await p.click('.feeling-stone'); await p.click('.read-feeling'); } },
  { name: 'write letter step 1', path: '/write' },
  { name: 'write letter step 2', path: '/write', setup: async p => { await p.click('.writer-step-actions .btn-primary'); } },
  { name: 'write letter step 3', path: '/write', setup: async p => { await p.click('.writer-step-actions .btn-primary'); await p.click('.writer-step-actions .btn-primary'); } },
  { name: 'write letter step 4', path: '/write', setup: async p => { await p.click('.writer-step-actions .btn-primary'); await p.click('.writer-step-actions .btn-primary'); await p.click('.writer-step-actions .btn-primary'); } },
  { name: 'write postcard', path: '/write?mode=postcard' },
  { name: 'write pebble', path: '/write?mode=pebble' },
  { name: 'write self', path: '/write?mode=self' },
  { name: 'calm', path: '/calm' },
  { name: 'about', path: '/about' },
  { name: 'open letter sealed', path: `/open${new URL(ll).hash}` },
  { name: 'open letter unfolded', path: `/open${new URL(ll).hash}`, setup: async p => { await p.click('.letter-envelope'); await new Promise(resolve => setTimeout(resolve, 1750)); } },
  { name: 'postcard front', path: `/open${new URL(pl).hash}` },
  { name: 'postcard back', path: `/open${new URL(pl).hash}`, setup: async p => { await p.evaluate(() => [...document.querySelectorAll('button')].find(node => node.textContent.includes('Turn card over'))?.click()); } },
  { name: 'pebble gift', path: `/open${new URL(gl).hash}` },
  { name: 'reply', path: `/reply${new URL(ll).hash}` },
  { name: 'listen start', path: '/listen' },
  { name: 'listen mid conversation', path: '/listen', setup: p => sendListen(p, ['Work has been weighing on me today.']) },
  { name: 'listen options', path: '/listen', setup: p => sendListen(p, ['Work has been weighing on me today.', 'The deadline is close and I feel overwhelmed.']) },
  { name: 'listen heavy', path: '/listen', setup: p => sendListen(p, ['I want to die tonight.']) },
  { name: 'listen after let it go', path: '/listen', setup: p => clearListen(p) },
];
const selector = 'button:not([disabled]),a[href],[role="button"]:not([disabled]),[role="tab"]';
const listenOnly = process.argv.includes('--listen-only');
async function sendListen(page, messages) {
  for (const value of messages) {
    const before = await page.$$eval('.listen-bubble.listen-penguin:not(.listen-thinking)', items => items.length);
    await page.$eval('#listen-input', (node, text) => { const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set; setter.call(node, text); node.dispatchEvent(new Event('input', { bubbles: true })); }, value);
    await page.click('.listen-compose-actions .btn-primary');
    await page.waitForFunction(count => document.querySelectorAll('.listen-bubble.listen-penguin:not(.listen-thinking)').length > count, {}, before);
  }
}
async function clearListen(page) {
  await sendListen(page, ['A little has been on my mind.']);
  await page.evaluate(() => [...document.querySelectorAll('button')].find(button => button.textContent.trim() === 'Let it go')?.click());
  await page.waitForFunction(() => !document.querySelector('.listen-clearing') && document.querySelectorAll('.listen-user').length === 0);
}
async function makePage(scenario) {
  const context = await browser.createBrowserContext(); const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(`pageerror: ${error.message}`));
  page.on('dialog', dialog => dialog.dismiss());
  page.on('console', message => { if (message.type() === 'error') errors.push(`console: ${message.text()}`); });
  await page.evaluateOnNewDocument(values => { for (const [key, value] of Object.entries(values)) localStorage.setItem(key, value); window.print = () => { document.documentElement.dataset.printCalled = 'true'; }; window.__auditErrors=[]; addEventListener('unhandledrejection', event => window.__auditErrors.push(String(event.reason))); }, scenario.seed === false ? {} : seed);
  await page.goto(`${base}${scenario.path}`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#root > *');
  if (scenario.setup) { await scenario.setup(page); await new Promise(resolve => setTimeout(resolve, 100)); }
  return { context, page, errors };
}
function signature(data) { return JSON.stringify(data); }
for (const scenario of scenarios) {
  if (listenOnly && !scenario.name.startsWith('listen ')) continue;
  console.log(`Sweeping ${scenario.name}`);
  const baseSetup = await makePage(scenario);
  const controls = await baseSetup.page.evaluate(query => [...document.querySelectorAll(query)].filter(node => {
    const rect = node.getBoundingClientRect(); const style = getComputedStyle(node);
    return rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden' && style.display !== 'none';
  }).map((node, index) => ({ index, label: (node.innerText || node.textContent || node.getAttribute('aria-label') || node.getAttribute('title') || node.getAttribute('href') || node.tagName).trim().replace(/\s+/gu, ' ').slice(0, 80) })), selector);
  await baseSetup.context.close();
  for (const control of controls) {
    const trial = await makePage(scenario);
    const beforeShot = createHash('sha256').update(await trial.page.screenshot({ fullPage: true })).digest('hex');
    const before = await trial.page.evaluate(({ query, index }) => {
      const nodes = [...document.querySelectorAll(query)].filter(node => { const r = node.getBoundingClientRect(); const s = getComputedStyle(node); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; });
      const body = document.body.innerText;
      return { href: location.href, body, attrs: nodes.map(node => [node.getAttribute('aria-pressed'), node.getAttribute('aria-selected'), node.getAttribute('aria-expanded'), node.className]), dialogs: document.querySelectorAll('[role="dialog"]').length, printCalled: document.documentElement.dataset.printCalled, index };
    }, { query: selector, index: control.index });
    if (control.label.includes('Hold for a hug')) {
      const box = await trial.page.$eval('.hug-hold-button', node => { const r = node.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
      await trial.page.mouse.move(box.x, box.y); await trial.page.mouse.down(); await new Promise(resolve => setTimeout(resolve, 2100)); await trial.page.mouse.up();
    } else await trial.page.evaluate(({ query, index }) => {
      const nodes = [...document.querySelectorAll(query)].filter(node => { const r = node.getBoundingClientRect(); const s = getComputedStyle(node); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; });
      nodes[index]?.click();
    }, { query: selector, index: control.index });
    await new Promise(resolve => setTimeout(resolve, control.label.includes('Hold for a hug') ? 150 : 100));
    const after = await trial.page.evaluate(({ query }) => {
      const nodes = [...document.querySelectorAll(query)].filter(node => { const r = node.getBoundingClientRect(); const s = getComputedStyle(node); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; });
      return { href: location.href, body: document.body.innerText, attrs: nodes.map(node => [node.getAttribute('aria-pressed'), node.getAttribute('aria-selected'), node.getAttribute('aria-expanded'), node.className]), dialogs: document.querySelectorAll('[role="dialog"]').length, printCalled: document.documentElement.dataset.printCalled, unhandled: window.__auditErrors };
    }, { query: selector });
    const afterShot = createHash('sha256').update(await trial.page.screenshot({ fullPage: true })).digest('hex');
    const changed = before.href !== after.href || before.body !== after.body || before.dialogs !== after.dialogs || before.printCalled !== after.printCalled || signature(before.attrs) !== signature(after.attrs) || beforeShot !== afterShot;
    if (!changed) failures.push({ state: scenario.name, control: control.label, reason: 'no observable change' });
    failures.push(...trial.errors.map(error => ({ state: scenario.name, control: control.label, reason: error })));
    failures.push(...(after.unhandled || []).map(error => ({ state: scenario.name, control: control.label, reason: `unhandled rejection: ${error}` })));
    await trial.context.close();
  }
}
if (!listenOnly) {
  const menuPage = await makePage({ name: 'settings dismiss checks', path: '/home' });
  await menuPage.page.click('[aria-label="Settings"]');
  await menuPage.page.keyboard.press('Escape');
  assert.equal(await menuPage.page.$eval('[aria-label="Settings"]', node => node.getAttribute('aria-expanded')), 'false', 'Escape closes settings');
  await menuPage.page.click('[aria-label="Settings"]');
  await menuPage.page.click('.scene-main');
  assert.equal(await menuPage.page.$eval('[aria-label="Settings"]', node => node.getAttribute('aria-expanded')), 'false', 'outside click closes settings');
  await menuPage.page.click('[aria-label="Settings"]');
  await menuPage.page.click('.settings-menu-item');
  await menuPage.page.waitForFunction(() => location.pathname === '/names');
  assert.equal(await menuPage.page.$eval('[aria-label="Settings"]', node => node.getAttribute('aria-expanded')), 'false', 'choice closes settings');
  await menuPage.context.close();
}
console.table(failures);
console.log(`Sweep: ${listenOnly ? scenarios.filter(scenario => scenario.name.startsWith('listen ')).length : scenarios.length} states, ${failures.length} failures`);
await browser.close();
assert.equal(failures.length, 0, 'Button sweep found controls with no observable change or runtime errors');


