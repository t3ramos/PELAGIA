// Optional second-engine pass. Exercise standard Web APIs without any Chromium-specific hooks.
const { firefox, webkit } = require('playwright');
const { game, capture } = require('./support.cjs');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');
const direct = process.argv.includes('--file');
const engines = process.argv.slice(2).filter((arg) => arg !== '--file');
if (engines.some((engine) => !['firefox', 'webkit'].includes(engine))) {
  throw Error('Usage: node tests/compatibility.cjs [--file] [firefox] [webkit]');
}
const url = direct ? pathToFileURL(game).href : 'http://localhost/PELAGIA.html';
const body = direct ? null : fs.readFileSync(game);

async function openGame(page, errors) {
  page.setDefaultTimeout(7500);
  page.on('pageerror', (err) => {
    errors.push(err.message);
    console.error(err.message);
  });
  // WebKit's offline flag also blocks file: navigations. Reject all HTTP(S) requests
  // at the page instead. In the origin-based test only the HTML is served in memory.
  await page.route(/^https?:/, (route) => {
    const request = route.request().url();
    if (!direct && request === url) {
      return route.fulfill({ contentType: 'text/html; charset=UTF-8', body });
    }
    if (direct || request !== 'http://localhost/favicon.ico') errors.push(request);
    return route.abort();
  });
  await page.goto(url);
  assert.equal(page.url(), url);
}

async function check(type) {
  const browser = await type.launch();
  try {
    const c = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      reducedMotion: 'reduce',
    });
    const p = await c.newPage(),
      errors = [];
    const click = (id) => p.click('#' + id);
    await openGame(p, errors);
    assert.equal(await p.evaluate(() => options.calm), true);
    assert.ok(
      await p.evaluate(() => {
        const region = sky.getImageData(790, 115, 300, 220).data;
        let light = 0;
        for (let i = 0; i < region.length; i += 4) if (region[i] > 190 && region[i + 3] > 100) light++;
        return light > 2000;
      }),
      'Title creature must be visible on first paint'
    );
    await capture(p, type.name() + '-home');
    await click('begin');
    await click('toWater');
    const r = await p.locator('#field').boundingBox();
    await p.mouse.move(r.x + (150 * r.width) / 1100, r.y + (330 * r.height) / 580);
    await p.mouse.down();
    await p.mouse.move(r.x + (350 * r.width) / 1100, r.y + (310 * r.height) / 580, { steps: 9 });
    await p.mouse.up();
    assert.ok(await p.evaluate(() => result?.win));
    if (await p.locator('#skip').isVisible()) await click('skip');
    assert.ok(await p.locator('dialog[open] #next').isVisible());
    await capture(p, type.name() + '-win');
    await click('scoresLink');
    await click('goBack');
    await click('next');
    await p.setViewportSize({ width: 390, height: 844 });
    await p.waitForFunction(() => vertical);
    await capture(p, type.name() + '-phone');
    await click('settings');
    await p.check('#opt-points');
    await click('prefsDone');
    const field = await p.locator('#field').boundingBox();
    for (const [x, y] of [
      [450, 450],
      [450, 305],
    ]) {
      await p.mouse.click(
        field.x + ((580 - y) * field.width) / 580,
        field.y + (x * field.height) / 1100
      );
    }
    await click('swim');
    assert.ok(await p.evaluate(() => result?.win));
    await click('skip');
    await click('next');
    const complete = await p.evaluate(() => {
      muted = true;
      for (let i = 2; i < dives.length; i++) {
        if (modal.open) modal.close();
        if (index !== i) throw Error('wrong dive ' + i);
        startStroke(false);
        path = level.hint;
        run();
        finish();
        if (!modal.open || !$('next') || !lastResult.medal) throw Error('missing result for ' + i);
        $('next').click();
      }
      $('release').click();
      $('understood').click();
      return [mode, world.draws, world.animals.length, Object.keys(best).length];
    });
    assert.deepEqual(complete, ['lab', 36, 36, 36]);
    await p.reload();
    assert.deepEqual(
      await p.evaluate(() => [Object.keys(logbook.times).length, logbook.seen.length, options.points]),
      [36, 9, true]
    );
    await click('choose');
    await p.click('[data-act="2"]');
    await click('allScores');
    await click('goBack');
    assert.ok(await p.locator('[data-act="2"][aria-pressed=true]').isVisible());
    await click('close');
    await click('collection');
    await click('awards');
    await click('recordsLink');
    await click('goBack');
    assert.ok(await p.locator('#awards[aria-pressed=true]').isVisible());
    if (type === webkit) {
      // Playwright's WebKit port supports touch input and a mobile viewport.
      // Start a second, empty profile to catch synthetic second clicks on dialogs.
      const phone = await browser.newPage({
        isMobile: true,
        hasTouch: true,
        viewport: { width: 375, height: 720 },
        deviceScaleFactor: 2,
      });
      await openGame(phone, errors);
      await phone.tap('#settings');
      await phone.tap('#opt-points');
      await phone.tap('#prefsDone');
      await phone.tap('#begin');
      await phone.tap('#quiz');
      await phone.tap('[data-answer="1"]');
      await phone.tap('#toWater');
      const box = await phone.locator('#field').boundingBox();
      assert.ok(box.height > box.width);
      await phone.touchscreen.tap(
        box.x + (box.width * (580 - 310)) / 580,
        box.y + (box.height * 350) / 1100
      );
      await phone.tap('#swim');
      await phone.tap('#skip');
      await capture(phone, 'webkit-tap');
      await phone.tap('#next');
      assert.deepEqual(
        await phone.evaluate(() => [mode, index, logbook.quiz.length, logbook.times[0].length]),
        ['idle', 1, 1, 1]
      );
      await phone.close();
      console.log('Mobile WebKit OK: taps, quiz, point control and result dialog');
    }
    assert.deepEqual(errors, []);
    console.log(
      type.name(),
      browser.version(),
      direct ? '(file)' : '(origin)',
      'OK: mouse, portrait points, 36 results, archive, collection, Urmeer and reload'
    );
  } finally {
    await browser.close();
  }
}
(async () => {
  for (const type of [firefox, webkit]) {
    if (!engines.length || engines.includes(type.name())) await check(type);
  }
})();
