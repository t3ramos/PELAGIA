// Reproducible, unretouched game screenshots for the private repository.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { launch, game } = require('../tests/support.cjs');
const dir = path.resolve(process.env.PELAGIA_MEDIA || '.render', 'screens');
fs.mkdirSync(dir, { recursive: true });
(async () => {
  const browser = await launch();
  try {
    const page = await browser.newPage({
      isMobile: true,
      hasTouch: true,
      viewport: { width: 390, height: 804 },
      deviceScaleFactor: 2,
    });
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
    });
    await page.setContent(fs.readFileSync(game, 'utf8'));
    const take = async (name) => {
      await page.evaluate(() => {
        frame.redraw = true;
        frame(5000);
      });
      await page.screenshot({
        path: path.join(dir, name + '.jpg'),
        quality: 90,
        animations: 'disabled',
      });
    };
    await page.evaluate(() => {
      muted = true;
      clock = 4.7;
      enter(8);
      reefPage(2, 'intro');
    });
    await take('Riffwissen');
    await page.evaluate(() => {
      enter(0);
      startStroke(false);
      path = level.hint;
      holdTime();
      round.ms = 820;
      run();
      finish();
    });
    await take('Medaille');
    await page.evaluate(() => {
      modal.close();
      enter(4);
      startStroke(false);
      holdTime();
      round.ms = 980;
      path = level.hint;
      run();
      elapsed = result.runs[8].time + 0.08;
    });
    await take('Spirale');
    await page.evaluate(() => {
      enter(16);
      startStroke(false);
      holdTime();
      round.ms = 2020;
      path = level.hint;
      run();
      elapsed = result.runs[7].time + 0.18;
    });
    await take('Tauchgang');
    await page.evaluate(() => {
      home();
      wardrobe();
      document.querySelector('[data-look=form][data-value="1"]').click();
    });
    await take('Sammlung');
    assert.deepEqual(errors, []);
    console.log('Captured game screenshots in', dir);
  } finally {
    await browser.close();
  }
})();
