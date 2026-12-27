import { mkdir } from 'node:fs/promises';
import puppeteer from 'puppeteer';
import { createLetterPayload, encodePayload } from '../src/utils/letterLink.js';
const base='http://127.0.0.1:5173', out='visual-review/visual-fix-shots';
await mkdir(out,{recursive:true});
const browser=await puppeteer.launch({headless:true});
const payload=createLetterPayload({to:'Maya',from:'Ari',occasion:'Just because',paper:'white',envelope:'blue',wax:'gold',body:'A small note for you.'});
const encoded=encodePayload(payload), created='2026-12-20T12:00:00.000Z';
const sizes=[{w:390,h:844},{w:1280,h:900}],companions=['sunshine','moonlight'],modes=['day','night'],files=[];
for(const companion of companions)for(const mode of modes)for(const size of sizes){
 const context=await browser.createBrowserContext(),page=await context.newPage();await page.setViewport({width:size.w,height:size.h,deviceScaleFactor:1});
 await page.evaluateOnNewDocument(({c,m,p,e,date})=>{localStorage.setItem('someone-cares-companion',c);localStorage.setItem('someone-cares-mode',m);localStorage.setItem('someone-cares-names-v1',JSON.stringify({you:'Ari',other:'Maya'}));localStorage.setItem('someone-cares-kept-letters-v1',JSON.stringify([{...p,encodedLink:e,created:date}]));localStorage.setItem('someone-cares-pinned-letters-v1',JSON.stringify([e]));localStorage.setItem('someone-cares-written-letters-v1',JSON.stringify([{...p,encodedLink:e,created:date}]));localStorage.setItem('someone-cares-pebbles','20');localStorage.setItem('someone-cares-good-memories-v1',JSON.stringify(Array.from({length:5},(_,i)=>({id:'good-'+i,text:'A remembered sunny moment '+(i+1)+'.',created:date}))));localStorage.setItem('someone-cares-gratitude-pebbles-v1',JSON.stringify(Array.from({length:5},(_,i)=>({id:'grat-'+i,text:'A small grateful note '+(i+1)+'.',created:date}))));localStorage.setItem('someone-cares-kept-pebbles-v1',JSON.stringify(Array.from({length:5},(_,i)=>({hash:'gift-'+i,color:'sky',word:'Hope '+(i+1),note:'A kind pebble from Maya '+(i+1)+'.',from:'Maya',created:date,keptAt:date}))))},{c:companion,m:mode,p:payload,e:encoded,date:created});
 const suffix=`${companion}-${mode}-${size.w}x${size.h}.png`;
 await page.goto(base,{waitUntil:'networkidle0'});let file=`landing-${mode}-${size.w}x${size.h}.png`;await page.screenshot({path:`${out}/${file}`,fullPage:true});files.push(file);
 await page.goto(`${base}/home`,{waitUntil:'networkidle0'});file=`home-${suffix}`;await page.screenshot({path:`${out}/${file}`,fullPage:true});files.push(file);
 await page.click('.pebble-jar');file=`pebble-modal-${suffix}`;await page.screenshot({path:`${out}/${file}`,fullPage:true});files.push(file);
 await page.goto(`${base}/calm`,{waitUntil:'networkidle0'});file=`pebble-day-${suffix}`;await page.screenshot({path:`${out}/${file}`,fullPage:true});files.push(file);
 await page.goto(`${base}/letters`,{waitUntil:'networkidle0'});file=`letters-${suffix}`;await page.screenshot({path:`${out}/${file}`,fullPage:true});files.push(file);
 await page.goto(base+'/letters',{waitUntil:'networkidle0'});await page.locator('.page-letters button.letter-paper:not(.kept-list-row)').click();await page.waitForFunction(()=>location.pathname==='/read');await page.waitForSelector('.reader-envelope');await page.click('.reader-envelope');await page.waitForSelector('.page-reader .letter-paper');file='library-read-'+suffix;await page.screenshot({path:out+'/'+file,fullPage:true});files.push(file);
 await context.close();
}
console.log(`Captured ${files.length} screenshots in ${out}`);console.log(files.join('\n'));await browser.close();


