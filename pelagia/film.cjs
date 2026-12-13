// Render deterministic gameplay and title sequences with the actual offline build.
// Use --stills for a quick storyboard before rendering the complete trailer.
const { launch } = require('./tests/support.cjs');
const fs = require('node:fs'),
  path = require('node:path');
const stills = process.argv.includes('--stills');
const output = path.resolve(process.env.PELAGIA_MEDIA || '.render', stills ? 'preview' : '');
fs.mkdirSync(path.join(output, 'frames'), { recursive: true });
(async () => {
  const browser = await launch();
  let errors = [];
  try {
    const p = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
    p.on('pageerror', (e) => {
      errors.push(e.message);
      console.error(e);
    });
    await p.evaluate(() => {
      window.requestAnimationFrame = () => 0;
    });
    await p.setContent(fs.readFileSync(path.resolve(__dirname, '../PELAGIA.html'), 'utf8'));
    await p.addScriptTag({ path: path.resolve(__dirname, 'media/camera.js') });
    const movie = await p.evaluate(() => feature.setup());
    console.log(movie);
    async function render(t, file, kind = 'movie') {
      const data = await p.evaluate(([time, pass]) => feature.frame(time, pass), [t, kind]);
      fs.writeFileSync(path.join(output, file), Buffer.from(data, 'base64'));
      if (errors.length) throw Error(errors.join('\n'));
    }
    await render(2.6, 'poster.jpg', 'poster');
    await render(2.4, 'cover.jpg', 'cover');
    if (stills) {
      for (let t of [
        1, 3.35, 4.7, 6.8, 9.3, 12.8, 14.95, 17.4, 21.5, 23.3, 26.75, 28.7, 30.9, 32.45, 35, 38, 41.2,
        45.6, 49.5,
      ]) {
        await render(t, 'shot-' + t + '.jpg');
      }
    } else {
      for (let i = 0; i < movie.duration * movie.fps; i++) {
        await render(i / movie.fps, 'frames/' + String(i).padStart(5, '0') + '.jpg');
        if (i % (movie.fps * 2) === 0) console.log('Frame ' + i + ' / ' + movie.duration * movie.fps);
      }
    }
    const metrics = await p.evaluate(() => feature.metrics());
    console.log(metrics.stats);
    fs.writeFileSync(path.join(output, 'music.json'), JSON.stringify({ ...movie, ...metrics }));
  } finally {
    await browser.close();
  }
})();
