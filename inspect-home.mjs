import puppeteer from 'puppeteer';
const browser=await puppeteer.launch({headless:true});const page=await browser.newPage({viewport:{width:390,height:844}});
await page.evaluateOnNewDocument(()=>{localStorage.setItem('someone-cares-companion','moonlight');localStorage.setItem('someone-cares-mode','day')});
await page.goto('http://127.0.0.1:5173/home',{waitUntil:'networkidle0'});
console.log(JSON.stringify(await page.evaluate(()=>Object.fromEntries(['header.sticky','.page-home','.page-home .visual-content','.page-home .visual-content>.app-container','.home-world','.home-scene-container','.home-card-content'].map(s=>{const e=document.querySelector(s),r=e.getBoundingClientRect(),c=getComputedStyle(e);return[s,{top:r.top,bottom:r.bottom,height:r.height,paddingTop:c.paddingTop,marginTop:c.marginTop,background:c.backgroundColor}]}))),null,2));await browser.close();
