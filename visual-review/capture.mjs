import puppeteer from 'puppeteer';
import { mkdir } from 'node:fs/promises';
await mkdir('visual-review/redesign',{recursive:true});
const browser=await puppeteer.launch({headless:true});
const page=await browser.newPage();
const viewports=[['phone',390,844],['laptop',1440,900]];
const screens=[['home','/home'],['letters','/letters'],['write','/write'],['calm','/calm'],['pick-companion','/pick-companion']];
for(const [viewport,width,height] of viewports){
 await page.setViewport({width,height,deviceScaleFactor:1});
 for(const companion of ['moonlight']) for(const mode of ['day','night']){
  await page.goto('http://127.0.0.1:5173/home',{waitUntil:'networkidle0'});
  await page.evaluate(({companion,mode})=>{localStorage.setItem('someone-cares-companion',companion);localStorage.setItem('someone-cares-mode',mode)}, {companion,mode});
  for(const [screen,path] of screens){
   await page.goto(`http://127.0.0.1:5173${path}`,{waitUntil:'networkidle0'});
   await page.screenshot({path:`visual-review/redesign/${viewport}-${screen}-${companion}-${mode}.png`,fullPage:true});
  }
 }
}
await browser.close();
