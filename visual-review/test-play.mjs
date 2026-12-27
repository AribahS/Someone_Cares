import assert from 'node:assert/strict';
import { execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer';

const PORT = 4178;
const BASE_URL = `http://localhost:${PORT}`;
const SCREENSHOT_DIR = path.resolve('visual-review/play-screenshots');
fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], {
  cwd: process.cwd(),
  shell: true,
  stdio: 'pipe',
});

await new Promise((resolve, reject) => {
  const timeout = setTimeout(() => reject(new Error('Preview server failed to start')), 15000);
  server.stdout.on('data', (chunk) => {
    if (chunk.toString().includes(String(PORT))) {
      clearTimeout(timeout);
      resolve();
    }
  });
});

const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });

try {
  for (const vp of [
    { width: 390, height: 844 },
    { width: 1366, height: 768 },
  ]) {
    const context = await browser.createBrowserContext();
    const page = await context.newPage();
    const pageErrors = [];
    const consoleErrors = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.setViewport(vp);
    await page.goto(`${BASE_URL}/calm/play`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 400));

    // 1. No sideways scroll & Snowman fully visible at start
    const layout = await page.evaluate(() => {
      const sm = document.querySelector('.snowplay-snowman').getBoundingClientRect();
      const stage = document.querySelector('.snowplay-stage').getBoundingClientRect();
      return {
        overflowX: document.documentElement.scrollWidth > window.innerWidth,
        sm: { left: sm.left, right: sm.right, top: sm.top, bottom: sm.bottom, width: sm.width },
        stage: { left: stage.left, right: stage.right, top: stage.top, bottom: stage.bottom },
      };
    });
    assert.equal(layout.overflowX, false, `Horizontal overflow at ${vp.width}x${vp.height}`);
    assert.ok(layout.sm.left >= 0, `Snowman clipped on left at ${vp.width}: ${layout.sm.left}`);
    assert.ok(layout.sm.right <= vp.width, `Snowman clipped on right at ${vp.width}`);
    assert.ok(layout.sm.top >= layout.stage.top, `Snowman clipped on top at ${vp.width}`);

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `play-${vp.width}x${vp.height}-start.png`) });

    // 2. Sound button starts off, toggles on/off
    const soundBtn = 'button[aria-label="Unmute sound"], button[aria-label="Mute sound"]';
    assert.equal(await page.$eval(soundBtn, (el) => el.getAttribute('aria-pressed')), 'false');
    await page.click(soundBtn);
    assert.equal(await page.$eval(soundBtn, (el) => el.getAttribute('aria-pressed')), 'true');
    await page.click(soundBtn);
    assert.equal(await page.$eval(soundBtn, (el) => el.getAttribute('aria-pressed')), 'false');

    // 3. Snowfall buttons (Light / Medium / Heavy)
    for (const [label, expected] of [
      ['Light', '26'],
      ['Heavy', '220'],
      ['Medium', '95'],
    ]) {
      await page.evaluate((text) => {
        [...document.querySelectorAll('.snowfall-options button')].find((b) => b.textContent === text).click();
      }, label);
      await new Promise((r) => setTimeout(r, 80));
      const actual = await page.$eval('.snowplay-scene', (el) => el.getAttribute('data-flake-count'));
      assert.equal(actual, expected, `Snowfall ${label} flake count mismatch at ${vp.width}`);
    }

    // 4. Hug button (moves penguins together, shows heart, repeated clicks don't break)
    await page.evaluate(() => {
      [...document.querySelectorAll('.snowplay-controls button')].find((b) => b.textContent.includes('Hug')).click();
    });
    await new Promise((r) => setTimeout(r, 120));
    await page.evaluate(() => {
      [...document.querySelectorAll('.snowplay-controls button')].find((b) => b.textContent.includes('Hug')).click();
    });
    await new Promise((r) => setTimeout(r, 650));
    const hugState = await page.evaluate(() => {
      const slots = [...document.querySelectorAll('.snowplay-penguin-slot')];
      const l = slots[0].getBoundingClientRect();
      const r = slots[1].getBoundingClientRect();
      return {
        hugging: document.querySelector('.snowplay-scene').getAttribute('data-hugging'),
        heartVisible: Boolean(document.querySelector('.snowplay-heart')),
        gap: Math.abs(l.left + l.width / 2 - (r.left + r.width / 2)),
      };
    });
    assert.equal(hugState.hugging, 'true', `Hug state did not activate at ${vp.width}`);
    assert.equal(hugState.heartVisible, true, `Hug heart not visible at ${vp.width}`);
    assert.ok(hugState.gap < 140, `Penguins did not move together to hug at ${vp.width}: gap=${hugState.gap}`);
    await new Promise((r) => setTimeout(r, 1100));
    assert.equal(await page.$eval('.snowplay-scene', (el) => el.getAttribute('data-hugging')), 'false');
    await new Promise((r) => setTimeout(r, 600));

    // 5. Brush the snow
    const beforeBrush = Number(await page.$eval('.snowplay-scene', (el) => el.getAttribute('data-ridge-version')));
    await page.evaluate(() => {
      [...document.querySelectorAll('.snowplay-controls button')].find((b) => b.textContent.includes('Brush the snow')).click();
    });
    await new Promise((r) => setTimeout(r, 100));
    const afterBrush = Number(await page.$eval('.snowplay-scene', (el) => el.getAttribute('data-ridge-version')));
    assert.ok(afterBrush > beforeBrush, `Brush button did not update ridge at ${vp.width}`);

    // 6. Drag left penguin & confirm it moves and stays inside stage
    const leftRect = await page.$eval('.snowplay-penguin-button', (el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, left: r.left };
    });
    await page.mouse.move(leftRect.x, leftRect.y);
    await page.mouse.down();
    await page.mouse.move(leftRect.x + 65, leftRect.y - 10, { steps: 6 });
    await page.mouse.up();
    await new Promise((r) => setTimeout(r, 650));
    const afterDragLeft = await page.$eval('.snowplay-penguin-button', (el) => {
      const r = el.getBoundingClientRect();
      return { left: r.left, right: r.right };
    });
    assert.ok(afterDragLeft.left > leftRect.left + 20, `Penguin did not move on drag at ${vp.width}: before=${leftRect.left} after=${afterDragLeft.left}`);
    assert.ok(afterDragLeft.left >= 0 && afterDragLeft.right <= vp.width, `Penguin dragged outside viewport at ${vp.width}`);

    // 7. Rebuild snowman step-by-step (1 -> 2 -> 3 -> 4) & drag snowman
    await page.evaluate(() => {
      [...document.querySelectorAll('.snowplay-controls button')].find((b) => b.textContent.includes('Rebuild snowman')).click();
    });
    await new Promise((r) => setTimeout(r, 100));
    assert.equal(await page.$eval('.snowplay-scene', (el) => el.getAttribute('data-snowman-step')), '1');
    for (const expectedStep of ['2', '3', '4']) {
      await page.click('.snowplay-snowman');
      await new Promise((r) => setTimeout(r, 80));
      assert.equal(await page.$eval('.snowplay-scene', (el) => el.getAttribute('data-snowman-step')), expectedStep);
    }

    const smBefore = await page.$eval('.snowplay-snowman', (el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, left: r.left };
    });
    await page.mouse.move(smBefore.x, smBefore.y);
    await page.mouse.down();
    await page.mouse.move(smBefore.x - 50, smBefore.y, { steps: 5 });
    await page.mouse.up();
    await new Promise((r) => setTimeout(r, 150));
    const smAfter = await page.$eval('.snowplay-snowman', (el) => {
      const r = el.getBoundingClientRect();
      return { left: r.left, right: r.right };
    });
    assert.ok(smAfter.left < smBefore.left - 15, `Snowman did not move on drag at ${vp.width}`);
    assert.ok(smAfter.left >= 0 && smAfter.right <= vp.width, `Snowman dragged outside bounds at ${vp.width}`);

    // 8. Snowball: tap sky throws one, drag sky does NOT throw one
    const stageBox = await page.$eval('.snowplay-stage', (el) => {
      const r = el.getBoundingClientRect();
      return { left: r.left, top: r.top, width: r.width, height: r.height };
    });
    const skyX = stageBox.left + stageBox.width * 0.5;
    const skyY = stageBox.top + stageBox.height * 0.3;
    const ballsBefore = Number(await page.$eval('.snowplay-scene', (el) => el.getAttribute('data-snowball-count')));
    await page.mouse.click(skyX, skyY);
    await new Promise((r) => setTimeout(r, 120));
    const ballsAfterClick = Number(await page.$eval('.snowplay-scene', (el) => el.getAttribute('data-snowball-count')));
    assert.equal(ballsAfterClick, ballsBefore + 1, `Sky click did not throw snowball at ${vp.width}`);

    await page.mouse.move(skyX, skyY);
    await page.mouse.down();
    await page.mouse.move(skyX + 60, skyY + 30, { steps: 6 });
    await page.mouse.up();
    await new Promise((r) => setTimeout(r, 100));
    const ballsAfterDrag = Number(await page.$eval('.snowplay-scene', (el) => el.getAttribute('data-snowball-count')));
    assert.equal(ballsAfterDrag, ballsAfterClick, `Sky drag threw a snowball at ${vp.width}`);

    assert.deepEqual(pageErrors, [], `Page errors at ${vp.width}: ${pageErrors.join('; ')}`);
    assert.deepEqual(consoleErrors, [], `Console errors at ${vp.width}: ${consoleErrors.join('; ')}`);

    console.log(`PASS ${vp.width}x${vp.height}`);
    await context.close();
  }
} finally {
  await browser.close();
  try {
    if (process.platform === 'win32') {
      execSync(`taskkill /pid ${server.pid} /T /F`, { stdio: 'ignore' });
    } else {
      server.kill('SIGTERM');
    }
  } catch {
    /* ignore */
  }
}
