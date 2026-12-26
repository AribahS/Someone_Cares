import puppeteer from 'puppeteer';

const browser = await puppeteer.launch({ headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844 });
await page.evaluateOnNewDocument(() => {
  localStorage.setItem('someone-cares-companion', 'moonlight');
  localStorage.setItem('someone-cares-mode', 'day');
});
await page.goto('http://127.0.0.1:5173/home', { waitUntil: 'networkidle0' });
const measurements = await page.evaluate(() => Object.fromEntries(
  ['.site-header', '.scene-main', '.home-room', '.dome', '.home-floor'].map(selector => {
    const element = document.querySelector(selector);
    if (!element) return [selector, null];
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return [selector, {
      top: rect.top,
      bottom: rect.bottom,
      height: rect.height,
      paddingTop: style.paddingTop,
      marginTop: style.marginTop,
      background: style.backgroundColor,
    }];
  }),
));
console.log(JSON.stringify(measurements, null, 2));
await browser.close();
