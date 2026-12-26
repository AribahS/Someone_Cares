import puppeteer from 'puppeteer';
const browser=await puppeteer.launch({headless:true});
const page=await browser.newPage();
await page.setViewport({width:1200,height:630,deviceScaleFactor:1});
await page.goto('file:///C:/SomeoneCares/public/og-letter.svg');
await page.screenshot({path:'public/og-letter.png'});
await browser.close();
