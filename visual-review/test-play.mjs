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

    // 1. No horizontal overflow & both penguins inside stage
    const layout = await page.evaluate(() => {
      const stage = document.querySelector('.play-stage').getBoundingClientRect();
      const pengs = [...document.querySelectorAll('.play-peng')].map((el) => el.getBoundingClientRect());
      return {
        overflowX: document.documentElement.scrollWidth > window.innerWidth,
        stage: { left: stage.left, right: stage.right, top: stage.top, bottom: stage.bottom, width: stage.width, height: stage.height },
        pengs: pengs.map((r) => ({ left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height })),
      };
    });
    assert.equal(layout.overflowX, false, `Horizontal overflow at ${vp.width}x${vp.height}`);
    for (const p of layout.pengs) {
      assert.ok(p.left >= 0 && p.right <= vp.width, `Penguin outside horizontal bounds at ${vp.width}`);
      assert.ok(p.top >= layout.stage.top && p.bottom <= layout.stage.bottom + 5, `Penguin outside stage vertical bounds at ${vp.width}`);
      assert.ok(p.height >= 120 && p.height <= 285, `Penguin height out of range at ${vp.width}: ${p.height}`);
    }
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `playscreen-${vp.width}x${vp.height}-start.png`) });

    // 2. Sound button off by default, toggles on/off
    const soundBtn = 'button[aria-label="Sound"]';
    assert.equal(await page.$eval(soundBtn, (el) => el.getAttribute('aria-pressed')), 'false');
    await page.click(soundBtn);
    assert.equal(await page.$eval(soundBtn, (el) => el.getAttribute('aria-pressed')), 'true');
    await page.click(soundBtn);
    assert.equal(await page.$eval(soundBtn, (el) => el.getAttribute('aria-pressed')), 'false');

    // 3. Fullscreen button toggles fullscreen (or exits cleanly)
    const fullBtn = await page.$('button[aria-label="Fullscreen"], button[aria-label="Exit fullscreen"]');
    assert.ok(fullBtn, `Fullscreen button missing at ${vp.width}`);
    await fullBtn.click();
    await new Promise((r) => setTimeout(r, 200));
    const isFull = await page.evaluate(() => Boolean(document.fullscreenElement));
    if (isFull) {
      assert.ok(await page.$('button[aria-label="Exit fullscreen"]'), 'Exit fullscreen label not updated');
      await page.click('button[aria-label="Exit fullscreen"]');
      await new Promise((r) => setTimeout(r, 200));
      assert.equal(await page.evaluate(() => Boolean(document.fullscreenElement)), false);
    }

    // 4. Snowfall levels (Light / Medium / Heavy)
    for (const level of ['Light', 'Heavy', 'Medium']) {
      await page.evaluate((text) => {
        [...document.querySelectorAll('.play-levels button')].find((b) => b.textContent === text).click();
      }, level);
      await new Promise((r) => setTimeout(r, 80));
      const pressed = await page.evaluate((text) => {
        return [...document.querySelectorAll('.play-levels button')].find((b) => b.textContent === text).getAttribute('aria-pressed');
      }, level);
      assert.equal(pressed, 'true', `Level ${level} not pressed at ${vp.width}`);
    }

    // 5. Hug button
    await page.evaluate(() => {
      [...document.querySelectorAll('.play-bar button')].find((b) => b.textContent.includes('Hug')).click();
    });
    assert.equal(await page.$eval('.play-msg', (el) => el.textContent), 'A big warm hug.');
    await new Promise((r) => setTimeout(r, 1350));
    const hugOpacity = await page.$eval('.play-heart', (el) => Number(getComputedStyle(el).opacity));
    assert.ok(hugOpacity > 0.5, `Hug heart did not appear at ${vp.width}: opacity=${hugOpacity}`);

    // 6. Dragging a penguin
    const pengBefore = await page.$eval('.play-peng', (el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, left: r.left };
    });
    await page.mouse.move(pengBefore.x, pengBefore.y);
    await page.mouse.down();
    await page.mouse.move(pengBefore.x + 55, pengBefore.y - 20, { steps: 6 });
    await page.mouse.up();
    await new Promise((r) => setTimeout(r, 150));
    const pengAfter = await page.$eval('.play-peng', (el) => el.getBoundingClientRect().left);
    assert.ok(pengAfter > pengBefore.left + 15, `Penguin did not move on drag at ${vp.width}`);

    // 7. Throwing a snowball (tap empty sky + tap penguin to throw at the other penguin)
    const skyX = layout.stage.left + layout.stage.width * 0.5;
    const skyY = layout.stage.top + layout.stage.height * 0.25;
    await page.mouse.click(skyX, skyY);
    await new Promise((r) => setTimeout(r, 500));

    const pengTapPos = await page.$eval('.play-peng', (el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    await page.mouse.click(pengTapPos.x, pengTapPos.y);
    await new Promise((r) => setTimeout(r, 520));
    assert.equal(
      await page.$eval('.play-msg', (el) => el.textContent),
      'Penguin snowball fight!',
      `Tapping penguin did not throw snowball at other penguin at ${vp.width}`
    );

    // 8. Brushing (Brush button + dragging on floor)
    await page.evaluate(() => {
      [...document.querySelectorAll('.play-bar button')].find((b) => b.textContent.includes('Brush')).click();
    });
    assert.equal(await page.$eval('.play-msg', (el) => el.textContent), 'All swept.');
    const floorY = layout.stage.top + layout.stage.height - 15;
    await page.mouse.move(layout.stage.left + 30, floorY);
    await page.mouse.down();
    await page.mouse.move(layout.stage.left + 150, floorY, { steps: 5 });
    await page.mouse.up();

    // 9. Scoop snowballs directly from the snow ground (no buttons!), check too-big warning & build full snowman
    const startR = Math.min(30, Math.max(16, layout.stage.height * 0.036));
    const groundY = layout.stage.top + layout.stage.height - 20;
    const floorRollY = layout.stage.top + layout.stage.height - 36 - startR;

    // Initial ball 1 sits at w * 0.5 (small, unrolled). Scoop & pack 2nd ball at w * 0.65, roll it large, and test too-big warning on b0x!
    const b0x = layout.stage.left + layout.stage.width * 0.5;
    const b1x = layout.stage.left + layout.stage.width * 0.4;
    const scoop2X = layout.stage.left + layout.stage.width * 0.65;
    await page.mouse.move(scoop2X, groundY);
    await page.mouse.down();
    await page.mouse.move(scoop2X + 115, groundY, { steps: 10 });
    await page.mouse.move(scoop2X - 40, groundY, { steps: 10 });
    await page.mouse.move(b0x, floorRollY - 65, { steps: 8 });
    await new Promise((r) => setTimeout(r, 120));
    await page.mouse.up();
    await new Promise((r) => setTimeout(r, 150));
    assert.equal(
      await page.$eval('.play-msg', (el) => el.textContent),
      'That snowball is too big to stack on top.',
      `Too-big warning missing at ${vp.width}`
    );

    // Reload cleanly for the full 3-ball snowman build by scooping 2 small balls onto rolled base 1!
    await page.reload({ waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 400));

    // Roll starter ball 1 at w * 0.5 -> w * 0.4 to grow it large
    await page.mouse.move(b0x, floorRollY);
    await page.mouse.down();
    await page.mouse.move(b1x - 75, floorRollY, { steps: 8 });
    await page.mouse.move(b1x, floorRollY, { steps: 8 });
    await new Promise((r) => setTimeout(r, 120));
    await page.mouse.up();
    await new Promise((r) => setTimeout(r, 150));

    // Scoop 2nd ball on ground, roll a bit, and stack onto ball 1
    await page.mouse.move(scoop2X, groundY);
    await page.mouse.down();
    await page.mouse.move(scoop2X + 32, groundY, { steps: 6 });
    await page.mouse.move(b1x + 12, floorRollY - 80, { steps: 8 });
    await new Promise((r) => setTimeout(r, 120));
    await page.mouse.up();
    await new Promise((r) => setTimeout(r, 180));
    assert.equal(await page.$eval('.play-msg', (el) => el.textContent), 'Stacked!', `2nd ball did not stack on base at ${vp.width}`);

    // Scoop 3rd ball on ground and stack onto 2nd ball -> completes snowman!
    const scoop3X = layout.stage.left + layout.stage.width * 0.55;
    await page.mouse.move(scoop3X, groundY);
    await page.mouse.down();
    await page.mouse.move(scoop3X + 20, groundY, { steps: 6 });
    await page.mouse.move(b1x - 8, floorRollY - 125, { steps: 8 });
    await new Promise((r) => setTimeout(r, 120));
    await page.mouse.up();
    await new Promise((r) => setTimeout(r, 1150));
    assert.equal(await page.$eval('.play-msg', (el) => el.textContent), 'You built a snowman!', `3rd ball did not complete snowman at ${vp.width}`);

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `playscreen-${vp.width}x${vp.height}-snowman.png`) });

    // 10. Stack a 4th ball (stays), then a 5th ball (> 4 snowballs) -> breaks into ice!
    await page.mouse.move(scoop2X, groundY);
    await page.mouse.down();
    await page.mouse.move(scoop2X + 16, groundY, { steps: 5 });
    await page.mouse.move(b1x, floorRollY - 145, { steps: 8 });
    await new Promise((r) => setTimeout(r, 120));
    await page.mouse.up();
    await new Promise((r) => setTimeout(r, 180));
    assert.equal(await page.$eval('.play-msg', (el) => el.textContent), 'Stacked!', `4th ball did not stack at ${vp.width}`);

    await page.mouse.move(scoop3X, groundY);
    await page.mouse.down();
    await page.mouse.move(scoop3X + 14, groundY, { steps: 5 });
    await page.mouse.move(b1x, floorRollY - 180, { steps: 8 });
    await new Promise((r) => setTimeout(r, 120));
    await page.mouse.up();
    await new Promise((r) => setTimeout(r, 180));
    assert.equal(
      await page.$eval('.play-msg', (el) => el.textContent),
      'Too tall! The snowman broke into ice.',
      `5th ball did not break snowman into ice at ${vp.width}`
    );

    // 11. Build a 2-ball snowman and crash it into the right penguin -> breaks into ice!
    await page.reload({ waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 400));
    await page.mouse.move(b0x, floorRollY);
    await page.mouse.down();
    await page.mouse.move(b1x - 60, floorRollY, { steps: 7 });
    await page.mouse.move(b1x, floorRollY, { steps: 7 });
    await new Promise((r) => setTimeout(r, 120));
    await page.mouse.up();
    await new Promise((r) => setTimeout(r, 150));

    await page.mouse.move(scoop2X, groundY);
    await page.mouse.down();
    await page.mouse.move(scoop2X + 20, groundY, { steps: 5 });
    await page.mouse.move(b1x, floorRollY - 75, { steps: 7 });
    await new Promise((r) => setTimeout(r, 120));
    await page.mouse.up();
    await new Promise((r) => setTimeout(r, 180));
    assert.equal(await page.$eval('.play-msg', (el) => el.textContent), 'Stacked!');

    const rightPeng = await page.evaluate(() => {
      const r = document.querySelectorAll('.play-peng')[1].getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.bottom - 30 };
    });
    await page.mouse.move(b1x, floorRollY);
    await page.mouse.down();
    await page.mouse.move(rightPeng.x, rightPeng.y, { steps: 8 });
    await page.mouse.up();
    await new Promise((r) => setTimeout(r, 150));
    assert.equal(
      await page.$eval('.play-msg', (el) => el.textContent),
      'Crash! The snowman broke into ice.',
      `Crashing snowman into penguin did not break into ice at ${vp.width}`
    );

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
