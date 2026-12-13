let seedCursor = null,
  notice = null,
  selectedSeed = null,
  world,
  freeze = false,
  pending = 0,
  ended = false,
  flashes = [],
  lastTone = 0,
  seenTide = 0;
function announceLab(text, duration = 3) {
  notice = { text, until: world.time + duration };
}
function trackHybrid() {
  const n = world.hybrid?.gen || 0;
  if (n <= highTide) return;
  const before = unlockedIds();
  saveHigh(n);
  const gifts = newUnlocks(before);
  if (gifts.length) announceLab('Freigeschaltet · ' + gifts.map(rewardName).join(' · '), 4);
}
function exitLab() {
  visible('lab', false);
  document.querySelector('.meter small').textContent = 'Strichlänge';
  document.querySelector('.stat small').textContent = 'Wach';
}
function labHelp() {
  show(
    '<small>Urmeer · 90 Sekunden</small><h3>Dein Strich lebt</h3><p>Zeichne irgendwo im Wasser. Eine Qualle wiederholt die Form endlos. Lange und kurze Zeichnungen werden auf dieselbe Strecke skaliert. An einem Rand schwimmt sie auf der anderen Seite weiter.</p><p>Jeder grüne Lichtpunkt gibt Energie. Nach zwei Punkten entsteht ein Kind mit einer leicht veränderten Bewegung. Ohne Nahrung erlischt die Linie.</p><p><strong>Ziel</strong> ist eine gemischte Linie in Generation 10. Berühren sich zwei Farben, erbt das nächste Kind den Anfang einer Geste und das Ende der anderen. Zeichne zwei Wege, die sich kreuzen.</p><p>Alle sieben Sekunden wächst ein Strich nach. Alle 30 Sekunden verlagert sich das Futter. In der Pause kannst du einzelne Tiere antippen und ihre Vorfahren ansehen.</p><button class="primary" id="understood">Ins Urmeer ' +
      arrow +
      '</button>'
  );
  $('understood').onclick = () => modal.close();
}
function startLab(instructions = false) {
  holdTime();
  visible('watch', false);
  markHabitat(-1);
  soundStart();
  tune(0);
  modal.close();
  mode = 'lab';
  document.body.className = 'game laboratory';
  visible('intro', false);
  document.querySelector('footer').hidden = true;
  visible('play', true);
  visible('bottom', false);
  visible('editor', false);
  visible('lab', true);
  seedCursor = null;
  notice = null;
  selectedSeed = null;
  pointer = null;
  path = [];
  resetDrawing();
  pending = 0;
  flashes = [];
  lastTone = -1;
  ended = false;
  seenTide = 0;
  freeze = false;
  world = newSea(Math.floor(Math.random() * 4294967296), effect);
  document.querySelector('.meter small').textContent = 'Striche';
  document.querySelector('.stat small').textContent = 'Gemischt';
  $('board').dataset.tide = 0;
  canvas.ariaLabel = 'Urmeer. Zeichne frei ins Wasser oder tippe in der Pause auf eine Qualle.';
  $('pause').textContent = 'Pause';
  boardMessage('');
  resize();
  labUI();
  if (instructions) labHelp();
}
function effect(kind, a) {
  const pan = panAt([a.x, a.y]);
  if (kind === 'eat') {
    if (world.time - lastTone > 0.17) {
      note(a.gen + a.id, pan, 1, 0.72);
      lastTone = world.time;
    }
  } else if (kind === 'cross' || kind === 'birth') {
    voice(kind === 'cross' ? 587.33 : 293.66, 0.08, 1.9, 0, kind === 'cross' ? 1.5 : 1, pan);
  } else if (kind === 'seed') note(a.id, pan);
  flashes.push({ kind, x: a.x, y: a.y, id: a.id, start: world.time });
}
function drawLife(e) {
  if (pointer !== null || e.button > 0) return;
  let p = position(e);
  if (freeze) {
    let a = world.animals.reduce(
      (a, b) => (!a || distance([b.x, b.y], p) < distance([a.x, a.y], p) ? b : a),
      null
    );
    if (a && distance([a.x, a.y], p) < max(51, unit(24))) family(a.entry);
    return;
  }
  if (world.ink < 1) return;
  if (selectedSeed) {
    hatch(world, ...p, selectedSeed, [0, 1, 2, 3, 4][world.draws++ % 5]);
    world.ink--;
    selectedSeed = null;
    seedCursor = null;
    labUI();
    return;
  }
  boardMessage('');
  pointer = e.pointerId;
  canvas.setPointerCapture(pointer);
  path = [p];
}
function extendLife(e) {
  if (selectedSeed && e.pointerType !== 'touch') {
    seedCursor = position(e);
    return;
  }
  if (pointer !== e.pointerId) return;
  let p = position(e);
  if (distance(path.at(-1), p) > 3 && lengthOf(path) < 1350) path.push(p);
}
function releaseLife(e) {
  if (pointer !== e.pointerId) return;
  extendLife(e);
  pointer = null;
  if (lengthOf(path) < 20) {
    if (!world.draws) boardMessage('Ziehe einen längeren Strich.');
    else announceLab('Ziehe einen längeren Strich.', 1.4);
  } else seedLife(world, path);
  path = [];
  labUI();
}
function pauseLab() {
  if (pointer !== null) cancelStroke();
  freeze = !freeze;
  $('pause').textContent = freeze ? 'Weiter' : 'Pause';
  boardMessage(freeze ? 'Tippe eine Qualle an, um ihre Linie zu sehen.' : '');
}
function labUI() {
  let o = world,
    gen = o.hybrid?.gen || 0;
  let key = [
    Math.ceil(period - o.time),
    o.age,
    gen,
    o.ink.toFixed(2),
    ended,
    !!selectedSeed,
    o.animals.length,
    o.draws,
    o.mixes,
    o.record?.gen,
  ].join();
  if (o.uiKey === key) return;
  o.uiKey = key;
  $('number').textContent = 'Urmeer · ' + (ended ? 'Freies Spiel' : Math.ceil(period - o.time) + ' s');
  $('name').textContent = ['Drift', 'Blüte', 'Flut'][o.age];
  $('score').textContent = gen + ' / ' + GOAL;
  updateMeter(o.ink);
  let msg = selectedSeed
    ? 'Tippe ins Wasser, um die gewählte Geste auszusetzen.'
    : !o.draws
      ? 'Zeichne frei ins Wasser. Deine Qualle frisst grüne Lichtpunkte.'
      : !o.animals.length
        ? 'Die Linie ist erloschen. Zeichne eine neue.'
        : !o.mixes
          ? 'Kreuze verschiedene Farben, um Gesten zu mischen.'
          : 'Schwarm <strong>' +
            o.animals.length +
            '</strong> &nbsp; Kreuzungen <strong>' +
            o.mixes +
            '</strong> &nbsp; Generation <strong>' +
            o.record.gen +
            '</strong>';
  if (o.ink < 1)
    msg =
      'Nächster Strich in <strong>' +
      Math.ceil((1 - o.ink) * 7) +
      ' s</strong> · ' +
      o.animals.length +
      ' Quallen';
  $('labtext').innerHTML = msg;
  $('family').disabled = !o.record;
  $('family').style.opacity = o.record ? 1 : 0.45;
}
function paintLab(t, dt) {
  let o = world;
  if (o.draws && !freeze && !modal.open) {
    pending += dt * (pointer === null ? 1 : 0.25);
    while (pending >= STEP) {
      evolve(o);
      pending -= STEP;
      if (!ended && o.time >= period) {
        ended = true;
        family(o.hybrid || o.record, true);
        break;
      }
    }
  }
  if (o.age !== seenTide) {
    seenTide = o.age;
    tune(o.age);
    voice(146.83, 0.16, 4, 0, 2);
    $('board').dataset.tide = o.age;
    if (!ended)
      announceLab(
        o.age === 1 ? 'Blüte · Nahrung sammelt sich in Gruppen.' : 'Flut · Folge dem Futterband.'
      );
  }
  trackHybrid();
  if (!freeze && (o.draws || selectedSeed)) {
    const msg =
      notice && o.time < notice.until
        ? notice.text
        : selectedSeed
          ? 'Geste bereit · Zum Aussetzen tippen'
          : '';
    if ($('status').textContent !== msg) boardMessage(msg, 0);
  }
  labUI();
  sea(g, W, H, t);
  for (let p of o.food) {
    let q = sin(p.v + t * 3);
    glow(g, p.x, p.y, 18 + 3 * q, '65,255,190', 0.37);
    dot(g, p.x, p.y, 3.8 + 0.6 * q, '#abffdb');
  }
  flashes = flashes.filter((f) => o.time - f.start < 0.86);
  if (!options.calm)
    for (let f of flashes) {
      let z = (o.time - f.start) / 0.86,
        r = f.kind === 'eat' ? 22 : f.kind === 'cross' ? 79 : 44;
      ring(
        f.x,
        f.y,
        6 + z * r,
        ink(f.kind === 'cross' ? white : lineageColor(f.id), 0.86 * (1 - z)),
        2.3
      );
    }
  for (let a of o.animals) {
    const c = lineageColor(a.id);
    g.save();
    g.globalAlpha = Math.min(1, 0.2 + a.life / 4);
    stroke(g, a.trail, ink(c, 0.18), 5);
    stroke(g, a.trail, ink(c, 0.64), 1.4);
    medusa(
      g,
      a.x,
      a.y,
      (a.gen === 1 ? 22 : 16) * min(creatureScale, 1.18),
      a.angle + Math.PI / 2,
      t,
      lineageId(a.id),
      false,
      a.entry.serial
    );
    if (a.mate) ring(a.x, a.y, 21, ink(lineageColor(a.mate.id), 0.93), 2.2);
    if (a.fed) dot(g, a.x, a.y, 4, '#a4ffdc');
    g.restore();
  }
  if (path.length) trail(path, lineageColor(o.draws % 5), 1);
  if (selectedSeed && seedCursor && !freeze) {
    const [x, y] = seedCursor,
      c = lineageColor(o.draws % 5);
    const preview = express(selectedSeed).map(([u, v]) => [x + u, y + v]);
    g.save();
    g.setLineDash([6, 8]);
    for (let dx of [-W, 0, W])
      for (let dy of [-H, 0, H]) {
        g.save();
        g.translate(dx, dy);
        stroke(g, preview, ink(c, 0.78), 2.6);
        g.restore();
      }
    g.restore();
    ring(x, y, 24, ink(c), 2);
  }
}
$('primordial').onclick = () => startLab(true);
$('fresh').onclick = restartLab;
$('pause').onclick = pauseLab;
$('family').onclick = () => family(world.hybrid || world.record);
function plantStroke() {
  let genes = encode(path);
  startLab(true);
  selectedSeed = genes;
}
canvas.addEventListener('pointerleave', () => (seedCursor = null));
$('bank').onclick = () => {
  let seeds = Object.keys(best).map((k) => [dives[k].name, encode(best[k].path)]);
  if (kept) seeds.unshift(['Gespeicherte Geste', kept]);
  if (world.hybrid) seeds.unshift(['Beste Kreuzung', world.hybrid.genes]);
  show(
    '<small>Urmeer</small><h3>Saat</h3><p>Wähle eine Bewegung und tippe dann ins Wasser. Jede Aussaat verbraucht einen Strich. Hier findest du deine kürzesten Lösungen und die zuletzt im Stammbaum gespeicherte Geste.</p><div class="grid" id="seedlist"></div>' +
      (seeds.length
        ? ''
        : '<p>Noch keine Gesten. Löse einen Tauchgang oder speichere eine Geste im Stammbaum.</p>') +
      '<div class="row"><button id="free" class="sub">Frei zeichnen</button></div>',
    'seeds'
  );
  if (Object.keys(best).length > 1) {
    let all = document.createElement('button');
    all.className = 'sub';
    all.textContent = 'Neue Runde mit allen Gesten';
    all.onclick = releaseArchive;
    $('free').parentNode.append(all);
  }
  $('free').onclick = () => {
    selectedSeed = null;
    seedCursor = null;
    boardMessage('');
    modal.close();
  };
  seeds.forEach(([label, genes]) => {
    let b = document.createElement('button'),
      v = texture(290, 126);
    v.canvas.style.width = '100%';
    let p = fitGesture(genes, 145, 63, 235, 101);
    stroke(v, p, '#ffb18c', 4);
    dot(v, ...p[0], 6, '#fff');
    b.append(v.canvas, label);
    b.onclick = () => {
      selectedSeed = genes;
      seedCursor = null;
      if (freeze) pauseLab();
      modal.close();
    };
    $('seedlist').append(b);
  });
};

function releaseArchive() {
  startLab(true);
  let entries = Object.values(best);
  entries.forEach(({ path }, i) => {
    let angle = (i * TAU) / entries.length;
    hatch(world, W / 2 + 375 * cos(angle), H / 2 + 180 * sin(angle), encode(path), i % 5);
    world.draws++;
  });
  labUI();
}
