import puppeteer from 'puppeteer';
const base = 'http://127.0.0.1:5173';
const browser = await puppeteer.launch({ headless: true });
const logs = [];
const clickText = async (page, text, selector = 'a,button') => page.evaluate(({ text: label, selector: query }) => {
  const node = [...document.querySelectorAll(query)].find(item => (item.innerText || item.textContent || '').trim().includes(label));
  if (!node) throw new Error(`Control missing: ${label}`);
  node.click();
}, { text, selector });
const record = async (page, profile, action) => {
  const immediate = await page.evaluate(() => location.pathname + location.search + location.hash);
  await new Promise(resolve => setTimeout(resolve, 1000));
  const settled = await page.evaluate(() => location.pathname + location.search + location.hash);
  logs.push({ profile, action, immediate, afterOneSecond: settled });
};
async function profile(saved) {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844 });
  page.on('pageerror', error => logs.push({ error: error.message }));
  await page.evaluateOnNewDocument(({ savedProfile }) => {
    if (savedProfile) {
      localStorage.setItem('someone-cares-companion', 'moonlight');
      localStorage.setItem('someone-cares-names-v1', JSON.stringify({ you: 'Ari', other: 'Maya' }));
    }
  }, { savedProfile: saved });
  await page.goto(base, { waitUntil: 'networkidle0' });
  await record(page, saved ? 'saved' : 'fresh', 'load /');
  await clickText(page, 'I need a letter'); await record(page, saved ? 'saved' : 'fresh', 'I need a letter');
  if (await page.evaluate(() => location.pathname) === '/pick-companion') {
    await clickText(page, 'Continue with Sunshine'); await record(page, 'fresh', 'choose Sunshine');
  }
  await page.goto(base, { waitUntil: 'networkidle0' });
  await clickText(page, 'Write a letter'); await record(page, saved ? 'saved' : 'fresh', 'Write a letter');
  if (await page.evaluate(() => location.pathname) === '/pick-companion') {
    await clickText(page, 'Continue with Moonlight'); await page.waitForSelector('#your-name');
  }
  if (await page.evaluate(() => location.pathname) === '/names') {
    const fill = async (selector, value) => page.$eval(selector, (node, text) => { const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(node), 'value').set; setter.call(node, text); node.dispatchEvent(new Event('input', { bubbles: true })); }, value);
    await fill('#your-name', 'Ari'); await fill('#other-name', 'Maya'); await clickText(page, 'Save names'); await record(page, saved ? 'saved' : 'fresh', 'save names');
  }
  for (const tab of ['Home', 'Letters', 'Write', 'Calm']) {
    await clickText(page, tab, '.desktop-tabs a, .mobile-tabs a'); await record(page, saved ? 'saved' : 'fresh', `${tab} tab`);
  }
  await clickText(page, 'Someone Cares', '.brand'); await record(page, saved ? 'saved' : 'fresh', 'logo');
  await page.close();
}
await profile(false);
await profile(true);
console.log(JSON.stringify(logs, null, 2));
await browser.close();
