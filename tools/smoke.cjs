const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const server = http.createServer((req, res) => {
  const file = req.url === '/' ? 'index.html' : req.url.slice(1);
  if (
    !/^(index\.html|(assets|lib|js)\/[\w./-]+)$/.test(file) ||
    file.includes('..') ||
    !fs.statSync(file, { throwIfNoEntry: false })?.isFile()
  ) {
    res.writeHead(404).end();
    return;
  }
  const types = {
    '.js': 'text/javascript',
    '.html': 'text/html',
    '.webp': 'image/webp',
    '.ogg': 'audio/ogg',
    '.woff2': 'font/woff2',
  };
  res.setHeader(
    'Content-Type',
    types[path.extname(file)] || 'application/octet-stream',
  );
  res.write(fs.readFileSync(file));
  if (file === 'js/main.js')
    res.write(
      '\nwindow.test={get run(){return run},get mode(){return mode},screen,get buttons(){return buttons.length}}',
    );
  res.end();
});
async function main() {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH,
  });
  try {
    const p = await browser.newPage({
      viewport: { width: 1280, height: 720 },
      hasTouch: true,
      locale: 'tr-TR',
    });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto('http://127.0.0.1:' + server.address().port);
    await p.waitForSelector('#load', { state: 'detached' });
    const tap = async (x, y) => {
      await p.touchscreen.tap(x, y);
      await p.waitForTimeout(150);
    };
    const snapshot = async (name) => {
      if (process.env.SHOTS)
        await p.screenshot({
          path: path.join(process.env.SHOTS, name + '.png'),
        });
    };
    const ammo = () => p.evaluate(() => test.run.guns.map((g) => g.ammo));
    await snapshot('menu');
    for (let i = 1; i <= 3; i++) {
      await tap(740, 628);
      assert.equal(
        await p.evaluate(() => localStorage.getItem('harbor.sound')),
        String(i % 3),
      );
    }
    await tap(888, 423);
    await p.waitForFunction(() => window.test?.mode === 'game');
    const cdp = await p.context().newCDPSession(p);
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [
        { x: 185, y: 205, id: 1 },
        { x: 1150, y: 178, id: 2 },
      ],
    });
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    });
    assert.deepEqual(await ammo(), [9, 10, 9]);
    await p.keyboard.press('s');
    assert.deepEqual(await ammo(), [9, 9, 9]);
    await snapshot('game');
    await p.keyboard.press('p');
    await p.waitForFunction(() => test.mode === 'pause' && test.buttons > 0);
    await tap(640, 370);
    await tap(788, 291);
    await tap(714, 392);
    await tap(546, 496);
    assert.equal(await p.evaluate(() => document.documentElement.lang), 'ar');
    await snapshot('rtl');
    await tap(640, 557);
    await tap(640, 258);
    await tap(100, 656);
    await tap(1100, 200);
    assert.deepEqual(await ammo(), [8, 9, 9]);
    await p.evaluate(() => {
      test.run.start(5);
      test.run.left = test.run.safe = test.run.before = 0;
      test.run.state = 'clear';
    });
    await p.waitForTimeout(180);
    await tap(640, 445);
    assert.deepEqual(await ammo(), [20, 20, 20]);
    await p.evaluate(() => {
      test.run.homes.forEach((h) => (h.up = false));
      test.run.state = 'over';
      test.screen('over');
    });
    await p.waitForTimeout(180);
    await tap(640, 350);
    assert.equal(
      await p.evaluate(
        () => test.run.used && test.run.homes.filter((h) => h.up).length,
      ),
      3,
    );
    await p.keyboard.press('o');
    await p.waitForFunction(() => !!document.fullscreenElement, null, {
      timeout: 3000,
    });
    assert.deepEqual(errors, []);
    console.log(
      'Chromium: menu, sound, multitouch, keyboard, manual battery, Arabic, rewards and fullscreen passed',
    );
  } finally {
    await browser.close();
  }
}
main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => server.close());
