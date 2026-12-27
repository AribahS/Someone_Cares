import assert from 'node:assert/strict';
import puppeteer from 'puppeteer';
const browser=await puppeteer.launch({headless:true}),page=await browser.newPage();
await page.setViewport({width:390,height:844});await page.evaluateOnNewDocument(()=>{localStorage.setItem('someone-cares-companion','moonlight');localStorage.setItem('someone-cares-mode','night');localStorage.setItem('someone-cares-names-v1',JSON.stringify({you:'Ari',other:'Maya'}));});
await page.goto('http://127.0.0.1:5173/calm',{waitUntil:'networkidle0'});
assert.equal(await page.$$eval('.calm-experience-card',els=>els.length),4);
for(const [slug,selector] of [['breathe','.breathe-orb'],['hug','.full-hug-comfort'],['globe','.full-snow-globe-section .snow-globe'],['play','.snowplay-canvas']]){
 await page.goto('http://127.0.0.1:5173/calm');await page.click(`#calm-card-${slug}`);await page.waitForFunction((path)=>location.pathname===path,{},`/calm/${slug}`);await page.waitForSelector(selector);assert.equal(await page.$eval('body',el=>getComputedStyle(el).overflow),'hidden');assert.equal(await page.$$('.site-header').then(xs=>xs.length),0);
 if(slug==='hug'){const box=await page.$eval('.full-hug-comfort',el=>{const r=el.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}});await page.mouse.move(box.x,box.y);await page.mouse.down();await new Promise(r=>setTimeout(r,2150));await page.mouse.up();await page.waitForFunction(()=>document.querySelector('.hug-reply')?.textContent.includes('Maya is thinking of you too.'));}
 if(slug==='play'){assert.equal(await page.$eval('.snowplay-penguin.left',el=>el.getAttribute('aria-label')),'Tap or drag Moonlight');assert.equal(await page.$eval('.snowplay-penguin.right',el=>el.getAttribute('aria-label')),'Tap or drag Sunshine');await page.click('.snowfall-options button:last-child');await page.evaluate(()=>[...document.querySelectorAll('.snowplay-controls button')].find(button=>button.textContent.trim()==='Hug').click());await page.waitForFunction(()=>document.querySelector('.snowplay-bubble').textContent.includes('hug'));}
 await page.keyboard.press('Escape');await page.waitForFunction(()=>location.pathname==='/calm');await page.waitForFunction(()=>getComputedStyle(document.body).overflow!=='hidden');
}
console.log('PASS: Calm hub, four full-screen routes, body lock, Escape, hug hold and snow play controls');await browser.close();
