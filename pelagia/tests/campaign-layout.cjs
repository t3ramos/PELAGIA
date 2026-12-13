const { launch, game } = require('./support.cjs');
(async () => {
  const b = await launch();
  let errors = 0;
  try {
    const p = await b.newPage();
    p.on('pageerror', (e) => {
      errors++;
      console.log(e);
    });
    await p.evaluate(() => {
      window.requestAnimationFrame = () => 0;
    });
    await p.setContent(require('node:fs').readFileSync(game, 'utf8'));
    const sizes = [
      [320, 480],
      [320, 568],
      [360, 640],
      [360, 740],
      [375, 667],
      [390, 844],
      [430, 932],
      [480, 800],
      [540, 720],
      [568, 320],
      [640, 360],
      [667, 375],
      [740, 360],
      [844, 390],
      [932, 430],
      [950, 520],
      [768, 1024],
      [820, 1180],
      [900, 1080],
      [1024, 768],
      [992, 660],
      [1366, 768],
      [1440, 900],
      [1920, 1080],
      [1280, 720],
      [1024, 600],
      [1112, 834],
      [1536, 864],
      [512, 512],
      [780, 850],
      [768, 580],
      [750, 548],
      [768, 541],
      [720, 560],
      [1080, 585],
      [902, 630],
      [897, 680],
    ];
    for (const [width, height] of sizes) {
      await p.setViewportSize({ width, height });
      const issues = await p.evaluate(() => {
        let bad = new Set();
        muted = true;
        options.calm = true;
        const rect = (id) => $(id).getBoundingClientRect();
        for (let i = 0; i < dives.length; i++) {
          enter(i);
          const test = () => {
            const name = rect('name'),
              tip = rect('tip'),
              board = rect('board'),
              n = rect('diveName'),
              action = rect('actions'),
              timer = rect('watch');
            if (
              name.right > rect('length').left ||
              $('diveName').scrollWidth > $('diveName').clientWidth + 1
            )
              bad.add('name size: ' + level.name);
            if (name.bottom > board.top + 0.5) bad.add('name lower: ' + level.name);
            if (n.top < 0 || timer.top < 0) bad.add('title: ' + level.name);
            if (
              tip.bottom > innerHeight + 0.5 ||
              action.bottom > innerHeight + 0.5 ||
              tip.bottom > rect('bottom').bottom + 1
            )
              bad.add('info too low ' + mode + ': ' + level.name);
            if (tip.top < board.bottom - 1 || action.top < board.bottom - 1)
              bad.add('info covers board ' + mode + ': ' + level.name);
            if (
              action.right > innerWidth + 0.5 ||
              action.left < -0.5 ||
              $('actions').scrollWidth > $('actions').clientWidth + 1
            )
              bad.add('actions ' + mode);
            if ($('name').scrollHeight > parseFloat(getComputedStyle($('name')).fontSize) * 1.6)
              bad.add('name wraps: ' + level.name);
            if ($('watch').scrollHeight > 25) bad.add('clock wraps: ' + level.name);
          };
          test();
          $('elapsed').textContent = '10:45,23';
          test();
          startStroke(true);
          test();
          planPoint([120, 90]);
          test();
          prepare();
          path = [
            [0, 0],
            [150, 17],
          ];
          run();
          finish();
          if (!result.win) test();
          else modal.close();
        }
        return [...bad];
      });
      if (issues.length) {
        errors += issues.length;
        console.log(width + '×' + height, issues.length, issues.slice(0, 8));
      }
    }
    console.log('36 dives × ' + sizes.length + ' viewports, ' + errors + ' layout problems');
    if (errors) process.exitCode = 1;
  } finally {
    await b.close();
  }
})();
