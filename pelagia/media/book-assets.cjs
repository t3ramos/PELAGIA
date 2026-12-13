// Extract book illustrations and typeset data from the same application used by players.
const fs = require('node:fs'),
  path = require('node:path');
const { launch } = require('../tests/support.cjs');
const output = path.resolve(process.env.PELAGIA_MEDIA || '.render', 'book');
fs.mkdirSync(output, { recursive: true });
(async () => {
  const b = await launch();
  let errors = [];
  try {
    const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
    p.on('pageerror', (e) => {
      errors.push(e.message);
      console.error(e);
    });
    await p.evaluate(() => {
      window.requestAnimationFrame = () => 0;
    });
    await p.setContent(fs.readFileSync(path.resolve(__dirname, '../../PELAGIA.html'), 'utf8'));
    const info = await p.evaluate(async () => {
      muted = true;
      const sheets = [];
      for (const name of ['--sea', '--reef-1', '--reef-2', '--reef-3']) {
        const css = getComputedStyle(document.documentElement).getPropertyValue(name);
        const img = new Image();
        img.src = css.slice(css.indexOf('data:'), css.lastIndexOf(')')).replace(/["']$/, '');
        await img.decode();
        sheets.push(img);
      }
      function ocean(c, r) {
        const w = c.canvas.width,
          h = c.canvas.height;
        if (r === -1) c.drawImage(sheets[0], 0, 0, w, h);
        else c.drawImage(sheets[Math.floor(r / 3) + 1], 0, (r % 3) * 512 + 2, 1024, 508, 0, 0, w, h);
      }
      function field() {
        prepareSurface();
        const c = texture(canvas.width, canvas.height);
        return c;
      }
      function prepareSurface() {
        vertical = false;
        creatureScale = 1;
        canvas.width = 1650;
        canvas.height = 870;
        g.setTransform(1.5, 0, 0, 1.5, 0, 0);
        g.lineJoin = 'round';
        g.lineCap = 'round';
      }
      function finish(c, r) {
        ocean(c, r);
        c.fillStyle = '#04142a55';
        c.fillRect(0, 0, c.canvas.width, c.canvas.height);
        c.drawImage(canvas, 0, 0);
        return c.canvas;
      }
      const push = (c, transparent = false) =>
        c.toDataURL(transparent ? 'image/png' : 'image/jpeg', 0.946).split(',')[1];
      const sample = validateReef({
        nodes: [
          [210, 420],
          [430, 420, 5],
          [430, 200, 2],
          [650, 200, 2],
          [650, 420, 5],
          [870, 420, 5],
          [870, 200, 1],
        ],
        rocks: [
          [280, 305, 40],
          [545, 313, 40],
          [755, 311, 40],
        ],
      });
      if (
        !sample ||
        !simulate(sample, [
          [0, 0],
          [220, 0],
        ]).win
      )
        throw Error('Example must be playable');
      window.illustrate = (name, i) => {
        const t = 2.3;
        clock = t;
        if (name === 'reef') {
          const c = texture(1024, 508);
          ocean(c, i);
          return push(c.canvas);
        }
        if (name === 'role') {
          const c = texture(260, 300);
          c.lineCap = c.lineJoin = 'round';
          medusa(c, 135, 105, 73, 0.18, t, i, false, i);
          if (i > 1) {
            prepareSurface();
            g.setTransform(3, 0, 0, 3, 135, 105);
            dot(g, 0, 0, 15, '#03172ddb');
            glyph(0, 0, i);
            c.drawImage(canvas, 0, 0);
          }
          return push(c.canvas, true);
        }
        if (name === 'form') {
          const tint = [0, 6, 4, 1, 7, 2][i],
            c = texture(336, 476);
          const prev = colors[0];
          colors[0] = pigments[tint];
          playerForm = i;
          bells[0] = null;
          tentaclePaint.delete(0);
          c.lineCap = c.lineJoin = 'round';
          medusa(c, 172, 140, 105, 0.07, t, 0, false, i * 0.29);
          colors[0] = prev;
          playerForm = 0;
          bells[0] = null;
          tentaclePaint.delete(0);
          return push(c.canvas, true);
        }
        if (name === 'chain') {
          enter(1);
          const c = field();
          path = level.hint;
          result = simulate(level, path);
          mode = 'run';
          elapsed = 2.12;
          paint(t);
          return push(finish(c, 0));
        }
        if (name === 'editor') {
          draft = sample;
          studio();
          const c = field();
          paint(t);
          return push(finish(c, -1));
        }
        if (name === 'lab') {
          startLab();
          world = newSea(1234);
          freeze = true;
          const routes = [
            [
              [132, 345],
              [290, 230],
              [480, 350],
            ],
            [
              [325, 195],
              [238, 460],
            ],
            [
              [760, 130],
              [860, 220],
              [750, 300],
              [560, 280],
            ],
            [
              [545, 441],
              [860, 340],
            ],
          ];
          for (let j = 0; j < 1200; j++) {
            const n = [0, 72, 172, 600].indexOf(j);
            if (n !== -1) seedLife(world, routes[n]);
            evolve(world);
          }
          const c = field();
          paintLab(t, 0);
          return push(finish(c, -1));
        }
        if (name === 'cross') {
          family(world.lastMix);
          return push($('geneview'), true);
        }
        throw Error(name);
      };
      return {
        acts,
        reefs,
        levels: dives.map((d, i) => ({
          name: d.name,
          gold: medalTargets[i][0],
          silver: medalTargets[i][1],
        })),
        forms,
        tintNames,
        rewards: rewardsList.map((r) => [r.name, r.task, rewardName(r), r.kind]),
        rules: species.slice(1).map((label, i) => [label, ruleText(i + 1)]),
        code: 'PEL2-' + btoa(JSON.stringify([sample.nodes, sample.rocks])),
        genes: GENES,
        goal: GOAL,
        period,
      };
    });
    async function capture(name, i = null, alpha = false) {
      const image = await p.evaluate(([name, id]) => illustrate(name, id), [name, i]);
      const file = name + (i === null ? '' : '-' + i) + (alpha ? '.png' : '.jpg');
      fs.writeFileSync(path.join(output, file), Buffer.from(image, 'base64'));
    }
    for (let i = 0; i < 9; i++) await capture('reef', i);
    for (let i = 1; i <= 6; i++) await capture('role', i, true);
    for (let i = 0; i < 6; i++) await capture('form', i, true);
    for (const name of ['chain', 'editor', 'lab', 'cross']) await capture(name, null, name === 'cross');
    info.split = await p.evaluate(() => world.lastMix.split);
    if (errors.length) throw Error(errors.join('\n'));
    fs.writeFileSync(path.join(output, 'book.json'), JSON.stringify(info, null, 2));
    console.log(
      'Prepared 25 illustrations, ' +
        info.levels.length +
        ' targets, ' +
        info.rewards.length +
        ' achievements. Split at ' +
        info.split
    );
  } finally {
    await b.close();
  }
})();
