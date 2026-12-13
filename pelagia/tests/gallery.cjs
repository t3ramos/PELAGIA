const fs = require('node:fs');
const { launch, game, capture } = require('./support.cjs');
const sizes = [
  [320, 568],
  [390, 844],
  [568, 320],
  [844, 390],
  [768, 1024],
  [1366, 768],
];
(async () => {
  const b = await launch();
  let errors = 0;
  try {
    for (const [width, height] of sizes) {
      if (process.env.SIZES && !process.env.SIZES.split(',').includes(String(width))) continue;
      const p = await b.newPage({ isMobile: width < 900, hasTouch: true, viewport: { width, height } });
      p.on('pageerror', (e) => {
        errors++;
        console.log(e);
      });
      await p.evaluate(() => {
        window.requestAnimationFrame = () => 0;
      });
      await p.setContent(fs.readFileSync(game, 'utf8'));
      const show = async (tag, code) => {
        const issues = await p.evaluate((code) => {
          muted = true;
          eval(code);
          frame(2200);
          const bad = [];
          const els = document.querySelectorAll(
            modal.open
              ? '#modal button, #modal select, #modal h3, #modal input, #modal .resultStats, #modal .tally, #modal .choices'
              : 'button,#head,#board,#diveName,#tip,#labtext'
          );
          for (const el of els) {
            if (!el.offsetWidth) continue;
            const r = el.getBoundingClientRect();
            if (
              r.x < -0.6 ||
              r.right > innerWidth + 0.6 ||
              (!modal.open && r.bottom > innerHeight + 0.6) ||
              el.scrollWidth > el.clientWidth + 1
            )
              bad.push((el.id || el.textContent.trim()).slice(0, 20) + ' outside');
            if (el.matches('#next,#toWater') && r.bottom > modal.getBoundingClientRect().bottom + 1)
              bad.push(el.id + ' needs scroll');
          }
          if (modal.open && modal.scrollWidth > modal.clientWidth + 1) bad.push('modal overflow');
          if (document.documentElement.clientWidth < innerWidth - 1) bad.push('viewport enlarged');
          return bad;
        }, code);
        if (issues.length) {
          errors += issues.length;
          console.log(width, tag, issues);
        }
        if (!process.env.STATES || process.env.STATES.split(',').includes(tag))
          await capture(p, 'pre' + width + tag);
      };
      await show('home', 'home()');
      await show('story', 'sail(0)');
      await show('one', 'modal.close()');
      await show('win', 'path=level.hint;startTimer();round.ms=475;run();finish()');
      await show('skin', 'wardrobe()');
      await show('tasks', "wardrobe('','awards')");
      await show('list', 'rankings(0)');
      await show('maps', 'catalog(0)');
      await show('map2', 'catalog(1)');
      await show('map3', 'catalog(2)');
      await show('kelp', 'enter(4)');
      await show('cold', 'enter(16)');
      await show('last', 'enter(35)');
      await show('final', 'path=level.hint;startTimer();round.ms=17340;run();finish()');
      await p.close();
    }
    console.log(errors + ' dialog issues');
    if (errors) process.exitCode = 1;
  } finally {
    await b.close();
  }
})();
