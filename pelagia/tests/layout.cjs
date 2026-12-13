// Sweep both orientations, including short landscape windows and tablets.
const { launch, game, capture } = require('./support.cjs');
const fs = require('node:fs');
const viewports = [
  [320, 568],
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
];
(async () => {
  const b = await launch();
  let issues = 0;
  try {
    const p = await b.newPage();
    p.on('pageerror', (err) => {
      console.error(err);
      issues++;
    });
    await p.evaluate(() => {
      window.requestAnimationFrame = () => 0;
    });
    await p.setContent(fs.readFileSync(game, 'utf8'));
    const snaps = process.env.SIZES?.split(',') || [];
    const modes = ['home', 'idle', 'draw', 'run', 'won', 'lost', 'edit', 'lab'];
    for (let [width, height] of viewports) {
      if (process.env.ONLY && !snaps.includes(String(width))) continue;
      await p.setViewportSize({ width, height });
      for (let state of modes) {
        let out = await p.evaluate((state) => {
          muted = true;
          if (state === 'home') {
            home();
          }
          if (state === 'idle') enter(2);
          if (state === 'draw') {
            path = level.hint;
            remaining = level.limit - lengthOf(path);
            mode = 'draw';
            buttons();
            updateMeter(remaining);
          }
          if (state === 'run') run();
          if (state === 'won') {
            elapsed = result.end + 0.45;
            finish();
            modal.close();
          }
          if (state === 'lost') {
            path = [
              [0, 0],
              [150, 0],
            ];
            run();
            elapsed = result.end + 0.5;
            finish();
            modal.close();
          }
          if (state === 'edit') studio();
          if (state === 'lab') startLab();
          frame(2000);
          const rect = (e) => e.getBoundingClientRect();
          const elems = [
            ...document.querySelectorAll('button,input,#head,#board,#intro,#diveName,#tip,#labtext'),
          ].filter((e) => e.offsetWidth > 0);
          let bad = [];
          for (let e of elems) {
            let r = rect(e);
            let label = e.id || e.textContent.trim();
            if (
              r.left < -0.5 ||
              r.right > innerWidth + 0.5 ||
              r.bottom > innerHeight + 0.5 ||
              r.top < -0.5 ||
              e.scrollWidth > e.clientWidth + 1
            )
              bad.push(label + ' exceeds bounds');
            if (
              e.matches('button,input') &&
              !e.disabled &&
              !e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
            )
              bad.push(label + ' obstructed');
            if (e.matches('.deck *') && r.top < rect($('board')).bottom - 1)
              bad.push(label + ' overlaps board');
          }
          if (mode !== 'home' && rect($('board')).top < rect($('name')).bottom)
            bad.push('level title clips board');
          if (mode !== 'home' && rect($('name')).right > rect(document.querySelector('.meter')).left)
            bad.push('level title clips meter');
          return bad;
        }, state);
        if (out.length) {
          console.log(width + '×' + height, state, out.join(', '));
          issues += out.length;
        }
        if (
          snaps.includes(String(width)) &&
          (!process.env.STATES || process.env.STATES.split(',').includes(state))
        )
          await capture(p, 'v' + width + state, 90);
      }
    }
    console.log(issues + ' layout problems');
    if (issues) process.exitCode = 1;
  } finally {
    await b.close();
  }
})();
