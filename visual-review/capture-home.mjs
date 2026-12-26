import puppeteer from 'puppeteer';
const browser=await puppeteer.launch({headless:true}),page=await browser.newPage();
for(const [viewport,width,height] of [['phone',390,844],['laptop',1440,900]]){await page.setViewport({width,height});for(const companion of ['sunshine','moonlight'])for(const mode of ['day','night']){await page.goto('http://127.0.0.1:5173/home',{waitUntil:'domcontentloaded'});await page.evaluate(({companion,mode})=>{localStorage.setItem('someone-cares-companion',companion);localStorage.setItem('someone-cares-mode',mode)},{companion,mode});await page.goto('http://127.0.0.1:5173/home',{waitUntil:'networkidle0'});await page.screenshot({path:`visual-review/redesign/${viewport}-home-${companion}-${mode}.png`,fullPage:true});}}
await browser.close();
