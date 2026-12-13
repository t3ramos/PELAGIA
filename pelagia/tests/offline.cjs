// Feed the real standalone file to an offline browser. The in-memory URL gives
// localStorage a stable origin. The test allows no requests for game resources.
const { launch, game, capture } = require('./support.cjs');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const body = fs.readFileSync(game);
const url = 'http://localhost/PELAGIA.html';

function bonusCode() {
  // Pass --pdf to prove that even the line-wrapped code pasted from the printed
  // page is accepted. By default no PDF software or media assets are required.
  if (process.argv.includes('--pdf')) {
    const text = execFileSync(
      process.env.PYTHON || 'python3',
      [
        '-c',
        'import pymupdf,sys; print(pymupdf.open(sys.argv[1])[9].get_text())',
        path.join(path.dirname(game), 'Bewegungsoekologie.pdf'),
      ],
      { encoding: 'utf8' }
    );
    const found = /PEL2-[A-Za-z0-9+\/=]+(?:\n[A-Za-z0-9+\/=]{10,})*/.exec(text);
    assert.ok(found, 'Missing code on page 10');
    return found[0];
  }
  const reef = [
    [
      [210, 420],
      [430, 420, 5],
      [430, 200, 2],
      [650, 200, 2],
      [650, 420, 5],
      [870, 420, 5],
      [870, 200, 1],
    ],
    [
      [280, 305, 40],
      [545, 313, 40],
      [755, 311, 40],
    ],
  ];
  return 'PEL2-' + Buffer.from(JSON.stringify(reef)).toString('base64');
}

(async () => {
  const browser = await launch();
  try {
    const c = await browser.newContext({ offline: true, viewport: { width: 1250, height: 800 } });
    const errors = [];
    await c.route('**/*', (r) => {
      if (r.request().url() === url && r.request().isNavigationRequest())
        return r.fulfill({ contentType: 'text/html; charset=UTF-8', body });
      errors.push(r.request().url());
      return r.abort();
    });
    const p = await c.newPage();
    p.setDefaultTimeout(7500);
    p.on('pageerror', (err) => {
      errors.push(err.message);
      console.error(err);
    });
    const click = (id) => p.click('#' + id);
    await p.goto(url);
    assert.equal(await p.evaluate(() => navigator.onLine), false);
    assert.deepEqual(
      await p.evaluate(async () => {
        const result = [];
        for (const name of ['--sea', '--reef-1', '--reef-2', '--reef-3']) {
          const css = getComputedStyle(document.documentElement).getPropertyValue(name);
          const img = new Image();
          img.src = css.slice(css.indexOf('data:'), css.lastIndexOf(')')).replace(/["']$/, '');
          await img.decode();
          result.push([img.naturalWidth, img.naturalHeight]);
        }
        return result;
      }),
      [
        [2200, 1200],
        [1024, 1536],
        [1024, 1536],
        [1024, 1536],
      ]
    );
    await click('choose');
    await click('load');
    await p.fill('#code', bonusCode());
    await click('transfer');
    assert.equal(await p.evaluate(() => draft?.nodes.length), 7);
    await click('test');
    const start = await p.locator('#field').boundingBox();
    await p.mouse.move(start.x + (start.width * 210) / 1100, start.y + (start.height * 420) / 580);
    await p.mouse.down();
    await p.mouse.move(start.x + (start.width * 430) / 1100, start.y + (start.height * 420) / 580, {
      steps: 10,
    });
    await p.mouse.up();
    assert.ok(
      await p.evaluate(() => result.win && logbook.craft && lastResult.medal > 0 && fastest(-1))
    );
    await click('skip');
    await capture(p, 'bonus');
    await click('scoresLink');
    assert.equal(await p.locator('.scoreRow').count(), 1);
    assert.equal(await p.evaluate(() => Object.keys(logbook.times).length), 0);
    await click('goBack');
    await click('next');
    assert.equal(await p.evaluate(() => mode), 'edit');
    // Edits receive their own leaderboard. Reloading a solved design restores its records.
    await p.evaluate(() => {
      rememberReef(
        validateReef({
          nodes: [
            [100, 100],
            [320, 100, 1],
          ],
          rocks: [],
        })
      );
      studio();
    });
    await click('test');
    await click('bestRun');
    assert.equal(await p.locator('.scoreRow').count(), 0);
    await click('goBack');
    await click('catalog');
    await click('load');
    await capture(p, 'custom-archive');
    await p.click('[data-recall="0"]');
    await click('test');
    await click('bestRun');
    await p.click('[data-pos="0"]');
    await click('skip');
    assert.deepEqual(await p.evaluate(() => [mode, result.win, timesFor(-1).length]), ['done', true, 1]);
    await click('home');
    await click('begin');
    await click('toWater');
    // A solved run must survive leaving during the automatic swim.
    await p.evaluate(() => {
      startStroke(false);
      appendPoint([200, -20]);
      run();
    });
    await p.reload();
    assert.deepEqual(
      await p.evaluate(() => [
        best[0]?.len,
        logbook.times[0]?.length,
        logbook.craft,
        draft?.nodes.length,
      ]),
      [201, 1, true, 7]
    );
    // Use the real win handler and question buttons to complete a saved collection.
    const archive = await p.evaluate(() => {
      muted = true;
      const events = [];
      for (let i = 0; i < dives.length; i++) {
        sail(i);
        if (!(i % 4)) {
          const r = Math.floor(i / 4);
          if (!modal.open) reefPage(r);
          $('quiz').click();
          const answers = article.querySelectorAll('[data-answer]');
          answers[(reefs[r].correct + 1) % 3].click();
          if (logbook.quiz.includes(r)) throw Error('Incorrect answer was counted');
          answers[reefs[r].correct].click();
          $('toWater').click();
        }
        startStroke(false);
        path = level.hint;
        run();
        finish();
        if (!modal.open || modal.dataset.view !== 'result') throw Error('Missing result for ' + i);
        events.push(lastResult.medal);
        modal.close();
      }
      const o = newSea(45);
      for (let j = 0; j < period / STEP; j++) {
        if (j % 850 === 0)
          seedLife(o, [
            [120, 290],
            [350, 245],
            [395, 310],
          ]);
        evolve(o);
      }
      world = o;
      trackHybrid();
      const copy = JSON.stringify(exportSave());
      // Merging one's own backup twice must never multiply the entries.
      importSave(parseSave(copy), false, false);
      importSave(parseSave(copy), false, false);
      return [
        unlockedIds().length,
        events.length,
        medalTotals()[3],
        logbook.times[0].length,
        logbook.quiz.length,
        highTide,
        logbook.custom.length,
        logbook.custom[0].times.length,
      ];
    });
    assert.deepEqual(archive, [12, 36, 36, 2, 9, 10, 1, 1]);
    await p.reload();
    await click('collection');
    await click('awards');
    assert.equal(await p.locator('.task.earned').count(), 12);
    await capture(p, 'all-awards');
    await click('skins');
    assert.equal(await p.locator('.option.locked').count(), 0);
    await p.click('[data-look=form][data-value="5"]');
    await p.click('[data-look=tint][data-value="7"]');
    await click('dressed');
    await p.reload();
    assert.deepEqual(await p.evaluate(() => [playerForm, logbook.tint]), [5, 7]);
    const checks = await p.evaluate(() => {
      muted = true;
      for (let i = 0; i < dives.length; i++) {
        const [gold, silver] = goals(i);
        if (
          !(
            gold > 0 &&
            silver > gold &&
            grade(i, gold) === 3 &&
            grade(i, gold + 1) === 2 &&
            grade(i, silver) === 2 &&
            grade(i, silver + 1) === 1
          )
        ) {
          throw Error('Medal boundary for dive ' + i);
        }
      }
      // Round-trip thirteen layouts with an identical stroke. Only their
      // origin changes. It must not be possible to reuse one layout's scores.
      for (let j = 0; j < 13; j++) {
        const y = 100 + 20 * j;
        draft = validateReef({
          nodes: [
            [100, y],
            [320, y, 1],
          ],
          rocks: [],
        });
        enter(-1);
        if (timesFor(-1).length) throw Error('Different editor layouts share times');
        startStroke(false);
        holdTime();
        round.ms = 400 + j * 20;
        appendPoint([220, 0]);
        run();
        finish();
      }
      const saved = parseSave(JSON.stringify(exportSave())).log;
      return [
        saved.custom.length,
        saved.custom[0].nodes[0][1],
        saved.custom.at(-1).nodes[0][1],
        saved.custom[0].times[0].cs,
        Object.keys(saved.times).length,
      ];
    });
    assert.deepEqual(checks, [12, 340, 120, 64, 36]);
    // An opaque document has no persistent storage. The game still has to work.
    const q = await c.newPage();
    q.on('pageerror', (err) => errors.push(err.message));
    await q.setContent(body.toString('utf8'));
    assert.deepEqual(
      await q.evaluate(() => {
        enter(0);
        startStroke(false);
        path = level.hint;
        run();
        finish();
        settings();
        return [storageAvailable, !!best[0], !!document.querySelector('.storageNote')];
      }),
      [false, true, true]
    );
    assert.deepEqual(errors, []);
    console.log(
      'Offline OK. All rewards, art sheets, bonus reef, reload during playback, deduplication and fallback storage verified.'
    );
  } finally {
    await browser.close();
  }
})();
