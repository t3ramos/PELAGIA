// Original title animation and captures of the same paint(), simulate() and
// evolve() routines used in play. Times in this file are measured in seconds.
const feature = (() => {
  const w = 1920,
    h = 1080,
    fps = 30,
    duration = 52;
  const shots = [
    { at: 0, kind: 'title' },
    {
      at: 4,
      kind: 'puzzle',
      id: 1,
      writing: 1.55,
      caption: 'Zeichne eine Bewegung.',
      after: 'Jede Berührung gibt sie weiter.',
    },
    { at: 10, kind: 'puzzle', id: 4, writing: 1.03, caption: 'Eine Drehung wird zur Spirale.' },
    { at: 15.5, kind: 'story' },
    { at: 20, kind: 'puzzle', id: 16, writing: 1.48, caption: 'Zwei Wege wecken die gelbe Qualle.' },
    { at: 25.5, kind: 'puzzle', id: 35, writing: 1.6, caption: 'Ein Strich. Siebzehn Quallen.' },
    { at: 31.5, kind: 'collection' },
    { at: 36.5, kind: 'lab' },
    { at: 46.5, kind: 'end' },
  ];
  const finale = shots.findLast((s) => s.kind === 'puzzle');
  const scoreTime = Math.round(finale.writing * 100);
  const scoreGrade = grade(finale.id, scoreTime);
  const images = [],
    variants = [],
    cues = [];
  const strokes = [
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
    [
      [100, 250],
      [380, 325],
    ],
    [
      [940, 110],
      [750, 210],
      [650, 460],
    ],
  ];
  const seedTimes = [0, 72, 172, 600, 1350, 2150];
  let c,
    base,
    medal,
    shot,
    elapsedFrames = 0,
    take,
    step = 0,
    t0 = 0,
    stats = {};
  const smooth = (x) => {
    x = clamp(x, 0, 1);
    return x * x * (3 - 2 * x);
  };
  function picture(src) {
    const img = new Image();
    img.src = src;
    return img.decode().then(() => img);
  }
  async function setup() {
    muted = true;
    options.calm = false;
    options.contrast = false;
    c = texture(w, h);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.imageSmoothingQuality = 'high';
    for (let key of ['--sea', '--reef-1', '--reef-2', '--reef-3']) {
      let css = getComputedStyle(document.documentElement).getPropertyValue(key).trim();
      const uri = css.slice(css.indexOf('data:'), css.lastIndexOf(')')).replace(/["']$/, '');
      images.push(await picture(uri));
    }
    const svg = badge(scoreGrade).replace(
      '<svg',
      '<svg xmlns="http://www.w3.org/2000/svg" width="216" height="242" style="color:#ffda8a"'
    );
    medal = await picture('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
    base = queen;
    const prev = colors[0];
    for (let [tint, form] of [
      [4, 2],
      [6, 1],
      [1, 3],
    ]) {
      colors[0] = pigments[tint];
      variants.push({ bell: bell(0, true), tint, form });
    }
    colors[0] = prev;
    return { duration, fps, cuts: shots.map((s) => s.at), width: w, height: h };
  }
  function word(text, x, y, size, opts = {}) {
    c.save();
    c.font =
      (opts.sans ? (opts.weight || 500) + ' ' : '') +
      size +
      'px ' +
      (opts.sans ? 'system-ui, sans-serif' : '"Liberation Serif", "Times New Roman", serif');
    c.textAlign = opts.center ? 'center' : 'left';
    c.letterSpacing = (opts.space || 0) + 'px';
    c.fillStyle = opts.color || '#fff5e3';
    c.shadowBlur = opts.blurred ?? 13;
    c.shadowColor = '#03121ffd';
    c.fillText(text, x, y);
    c.restore();
  }
  function eyebrow(text, x, y, center = false, size = 24) {
    word(text, x, y, size, { sans: true, color: '#ffc19a', space: 5.2, weight: 600, center });
  }
  function wash(top, bottom, from = 0, to = h) {
    const shade = c.createLinearGradient(0, from, 0, to);
    shade.addColorStop(0, top);
    shade.addColorStop(1, bottom);
    c.fillStyle = shade;
    c.fillRect(0, 0, w, h);
  }
  function backdrop(reef = -1) {
    if (reef < 0) {
      const img = images[0];
      c.drawImage(img, 0, 0, img.width, img.height, 0, 0, w, h);
    } else {
      const img = images[1 + Math.floor(reef / 3)],
        sw = (508 * w) / h;
      c.drawImage(img, (1024 - sw) / 2, (reef % 3) * 512 + 2, sw, 508, 0, 0, w, h);
    }
  }
  function title(a, end = false, poster = false, cover = false) {
    const t = a + 1.6;
    sea(c, w, h, t);
    c.save();
    c.globalCompositeOperation = 'destination-over';
    backdrop();
    c.restore();
    wash('#02122958', '#010b1b8c', 0, h);
    const x = 1439 - 14 * a,
      y = 408 + 28 * sin(t * 0.79),
      r = 252 + a * 3;
    const school = [
      [1721, 175, 54, 0.43, 1],
      [986, 184, 30, 0.4, 1],
      [1749, 892, 95, 0.51, 0],
      [1064, 809, 48, 0.5, 1],
      [910, 694, 31, 0.31, 1],
    ];
    for (let [x0, y0, r0, opacity, id] of school) {
      c.save();
      c.globalAlpha = opacity;
      medusa(
        c,
        x0 + sin(t * 0.61 + y0) * 17,
        y0 + 22 * cos(t * 0.89 + x0),
        r0,
        0.39,
        t,
        id,
        false,
        x0 * 0.03
      );
      c.restore();
    }
    medusa(c, x, y, r, 0.43 + 0.07 * sin(t * 0.68), t, 0, true, 1.3);
    if (cover) return;
    c.save();
    c.globalAlpha = poster ? 1 : smooth((a - 0.08) * 1.6);
    const x0 = 157;
    stroke(
      c,
      [
        [x0, 369],
        [x0 + 66, 369],
      ],
      '#ffc9a9',
      2
    );
    eyebrow(end ? 'DREI AKTE   /   NEUN LEBENSRÄUME' : 'BEWEGUNGSÖKOLOGIE', x0 + 91, 378, false, 21);
    word('PELAGIA', x0 - 7, 572, 161, { space: 13 });
    c.globalAlpha = poster ? 1 : smooth((a - 0.42) * 1.4);
    word(end ? 'Wie weit reicht dein Strich?' : 'Ein Ozean lernt.', x0, 666, 55);
    if (end || poster)
      word('36 TAUCHGÄNGE     /     URMEER     /     RIFFEDITOR', x0, 788, 20, {
        sans: true,
        color: '#b9e3ed',
        space: 3.1,
      });
    c.restore();
  }
  function titleBand(label, text, a, opacity = 1) {
    wash('rgba(1,10,23,0)', 'rgba(1,10,23,.98)', 750, 1085);
    c.save();
    c.globalAlpha = smooth(2.75 * a);
    const y = 991 + 13 * (1 - c.globalAlpha);
    eyebrow(label, 960, y - 68, true, 21);
    c.globalAlpha *= opacity;
    word(text, 960, y, 53, { center: true });
    c.restore();
  }
  function prepareScene() {
    canvas.width = w;
    canvas.height = Math.round((w * H) / W);
    g.setTransform(w / W, 0, 0, w / W, 0, 0);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.imageSmoothingQuality = 'high';
    vertical = false;
    creatureScale = 1;
  }
  function playPuzzle(scene, a, len, t) {
    if (shot !== scene) {
      enter(scene.id);
      prepareScene();
      const r = simulate(level, level.hint);
      if (!r.win) throw Error(level.name);
      const multiplier = (r.end + 0.28) / (len - scene.writing - 0.6);
      take = { r, multiplier };
      r.runs.forEach((v, i) =>
        cues.push([
          scene.at + scene.writing + v.time / multiplier,
          v.gen + (i % 3),
          panAt(level.nodes[i]),
          'note',
        ])
      );
      stats[level.name] = { nodes: r.count, speed: multiplier };
      result = r;
      result.finishedAt = scene.at + len - 0.6;
    }
    const id = scene.id,
      region = Math.floor(id / 4);
    backdrop(region);
    wash('#00142e35', '#020d2077');
    const writing = a < scene.writing;
    path = writing ? cut(level.hint, lengthOf(level.hint) * smooth(a / scene.writing)) : level.hint;
    remaining = level.limit - lengthOf(path);
    elapsed = (a - scene.writing) * take.multiplier;
    mode = writing ? 'draw' : elapsed < result.end + 0.28 ? 'run' : 'done';
    paint(t);
    c.drawImage(canvas, 0, scene.id >= 12 ? -75 : -10);
    const caption = scene.after && a > 2.65 ? scene.after : scene.caption;
    const key = actName(id).toUpperCase() + '   /   ' + reefs[region].name.toUpperCase();
    titleBand(key, caption, a, scene.after ? smooth(abs(a - 2.65) * 6) : 1);
  }
  function story(a, t) {
    sea(c, w, h, t);
    c.save();
    c.globalCompositeOperation = 'destination-over';
    backdrop(2);
    c.restore();
    wash('#02172b19', '#010b20ce');
    c.save();
    c.globalAlpha = smooth(a * 1.7);
    eyebrow('RIFFWISSEN   /   BELIZE', 960, 408, true, 24);
    word('Great Blue Hole', 960, 540, 119, { center: true, space: 2 });
    c.globalAlpha = smooth((a - 0.45) * 2.1);
    word('Als hier Tropfsteine wuchsen, lag die Höhle im Trockenen.', 960, 638, 40, {
      center: true,
      sans: true,
      weight: 400,
    });
    c.restore();
  }
  function collection(a, t) {
    sea(c, w, h, t);
    c.save();
    c.globalCompositeOperation = 'destination-over';
    backdrop();
    c.restore();
    wash('#020d225f', '#020d229c');
    const prev = colors[0];
    for (let i of [0, 2, 1]) {
      const variant = variants[i],
        phase = 2.3 * i + 1.5;
      colors[0] = pigments[variant.tint];
      playerForm = variant.form;
      queen = variant.bell;
      const x = [1047, 1332, 1684][i] + sin(phase + a * 0.5) * 28;
      const y = [331, 554, 265][i] + sin(phase + a * 0.82) * 40 - 8 * a;
      medusa(
        c,
        x,
        y,
        [143, 200, 119][i],
        [0.27, 0.45, -0.08][i] + 0.09 * cos(t * 0.51 + phase),
        t,
        0,
        true,
        phase
      );
    }
    colors[0] = prev;
    playerForm = 0;
    queen = base;
    c.save();
    c.globalAlpha = smooth(a * 1.9);
    c.drawImage(medal, 169, 299, 119, 133);
    eyebrow(
      medalNames[scoreGrade].toUpperCase() + '  /  ' + timeText(scoreTime).toUpperCase(),
      324,
      357,
      false,
      24
    );
    word('Bestzeit   ·   ' + dives[finale.id].name, 324, 404, 28, { sans: true, color: '#d4e9f2' });
    word('Deine Qualle.', 157, 562, 94);
    word('Dein Leuchten.', 157, 660, 94);
    c.globalAlpha = smooth((a - 0.32) * 1.55);
    word(
      rewardsList.length +
        ' Erfolge   ·   ' +
        forms.length +
        ' Formen   ·   ' +
        tintNames.length +
        ' Farben',
      161,
      758,
      30,
      {
        sans: true,
        weight: 400,
        color: '#d4e9f2',
      }
    );
    c.restore();
  }
  function lab(a, t) {
    if (shot?.kind !== 'lab') {
      startLab();
      world = newSea(1234, effect);
      freeze = true;
      prepareScene();
      elapsedFrames = 0;
      flashes = [];
      step = 0;
      t0 = 0;
    }
    const simTime = a < 3 ? a : 3 + (a - 3) * 9.4;
    while (elapsedFrames <= Math.floor(simTime * 60)) {
      const idx = seedTimes.indexOf(elapsedFrames);
      if (idx >= 0) seedLife(world, strokes[idx]);
      evolve(world);
      elapsedFrames++;
      if (world.mixes > step && t - t0 > 0.26) {
        cues.push([t, world.hybrid.gen, 0.44 * Math.sin(step), 'cross']);
        step = world.mixes;
        t0 = t;
      }
    }
    paintLab(t, 0);
    backdrop();
    wash('#03132a59', '#020f22b0');
    c.drawImage(canvas, 0, 0);
    const v = world.hybrid?.gen || 0;
    let label =
      a < 4
        ? 'URMEER   /   90 SEKUNDEN'
        : 'URMEER   /   ZEITRAFFER   /   ' + world.mixes + ' KREUZUNGEN';
    titleBand(
      label,
      a < 4
        ? 'Wenn sich zwei Gesten treffen …'
        : a < 7
          ? '… erben ihre Kinder ein Stück von beiden.'
          : 'Eine neue Linie in Generation ' + v + '.',
      a
    );
    stats.ocean = { at: world.time, generation: v, crossings: world.mixes };
  }
  function frame(t, pass = 'movie') {
    clock = t;
    c.save();
    c.clearRect(0, 0, w, h);
    if (pass !== 'movie') {
      title(t, false, pass === 'poster', pass === 'cover');
    } else {
      let n = shots.findLastIndex((s) => t >= s.at);
      const s = shots[n],
        a = t - s.at,
        len = (shots[n + 1]?.at || duration) - s.at;
      if (s.kind === 'title' || s.kind === 'end') title(a, s.kind === 'end');
      if (s.kind === 'puzzle') {
        if (shot !== s) shot = null;
        playPuzzle(s, a, len, t);
      }
      if (s.kind === 'story') story(a, t);
      if (s.kind === 'collection') collection(a, t);
      if (s.kind === 'lab') lab(a, t);
      shot = s;
      const opacity =
        1 - min(smooth(a / (n === 0 ? 0.85 : 0.3)), smooth((len - a) / (s.kind === 'end' ? 1.1 : 0.31)));
      if (opacity > 0) {
        c.fillStyle = ink('1,10,23', opacity);
        c.fillRect(0, 0, w, h);
      }
    }
    c.restore();
    return c.canvas.toDataURL('image/jpeg', pass === 'movie' ? 0.959 : 0.974).split(',')[1];
  }
  return { setup, frame, metrics: () => ({ cues, stats }) };
})();
