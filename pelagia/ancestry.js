function fitGesture(genes, x, y, width, height) {
  const points = express(genes).map(screenVector),
    xs = points.map((q) => q[0]),
    ys = points.map((q) => q[1]);
  const left = min(...xs),
    right = max(...xs),
    top = min(...ys),
    bottom = max(...ys);
  const scale = min(width / max(25, right - left), height / max(25, bottom - top));
  return points.map(([u, v]) => [
    x + (u - (left + right) * 0.5) * scale,
    y + (v - (top + bottom) * 0.5) * scale,
  ]);
}
// Colour only the actual inherited sections. The two parent paths are drawn in
// full at low opacity so it is possible to see which directions were left out.
function paintLineage(c, a) {
  c.clearRect(0, 0, 1080, 308);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  const first = a.parent,
    second = a.mate,
    k = a.split;
  const entries = second ? [first, second, a] : first ? [first, a] : [a];
  const labels = second
    ? ['Anfang · ' + k, 'Ende · ' + (GENES - k), 'Kind']
    : first
      ? ['Elterntier', 'Kind']
      : ['Dein Strich'];
  const width = 1080 / entries.length;
  const labelling = $('geneLabels');
  labelling.innerHTML = labels.map((l) => '<span>' + l + '</span>').join('');
  const ca = first ? lineageColor(first.id) : lineageColor(a.id),
    cb = second ? lineageColor(second.id) : ca;
  entries.forEach((v, i) => {
    const left = width * i,
      child = i === entries.length - 1;
    if (i)
      stroke(
        c,
        [
          [left, 20],
          [left, 288],
        ],
        '#234258',
        2
      );
    const pts = fitGesture(v.genes, left + width / 2, 153, width - 92, 218);
    stroke(c, pts, '#5771828c', 5);
    const segment = (from, to, col) => {
      const p = pts.slice(from, to + 1);
      stroke(c, p, ink(col, 0.16), 21);
      stroke(c, p, ink(col), 6.5);
    };
    if (!second) segment(0, GENES, ca);
    else {
      if (i === 0 || child) segment(0, k, ca);
      if (i === 1 || child) segment(k, GENES, cb);
      if (child) {
        dot(c, ...pts[k], 15, '#031427');
        dot(c, ...pts[k], 10, '#fff6df');
      }
    }
    dot(c, ...pts[0], 9, '#fff');
    dot(c, ...pts.at(-1), 6, ink(i === 0 ? ca : cb));
  });
}
function family(entry, summary = false) {
  if (!entry) return;
  const o = world,
    line = [];
  for (let a = entry; a; a = a.parent) line.unshift(a);
  const success = o.hybrid?.gen >= GOAL;
  const title = summary ? (success ? 'Zwei Gesten, ein Stamm' : 'Die Flut zieht weiter') : 'Stammbaum';
  const highlight = success
    ? 'Deine gemischte Linie hat Generation ' + o.hybrid.gen + ' erreicht.'
    : 'Deine stärkste gemischte Linie kam bis Generation ' +
      (o.hybrid?.gen || 0) +
      ' von ' +
      GOAL +
      '. Versuche zwei Wege durch denselben Futterplatz.';
  show(
    `<small>Urmeer · ${Math.floor(o.time)} s · Rekord ${highTide || '–'}</small><h3 id="labtitle">${title}</h3>
  ${summary ? '<p>' + highlight + '</p>' : ''}
  <div id="labsum">
   <div><small>Spitze</small><b>${o.peak}</b></div>
   <div><small>Geburten</small><b>${o.offspring}</b></div>
   <div><small>Kreuzungen</small><b>${o.mixes}</b></div>
  </div>
  <div id="geneLabels"></div>
  <canvas width="1080" height="308" id="geneview" aria-label="Vererbte Abschnitte einer Bewegung"></canvas>
  <div class="geneHead"><span id="lineage"></span><button id="findMix" class="pageLink" hidden>Zur Kreuzung</button></div>
  <input id="strand" aria-label="Generation" type="range" min="1" max="${line.length}" value="${line.length}"${line.length === 1 ? ' disabled' : ''}>
  <div id="aboutGenes" class="fineprint"></div>
  <div class="row"><button id="continue" data-focus class="primary">${summary ? 'Frei weiterspielen' : 'Zurück'}</button>
   <button id="keep" class="sub">Geste speichern</button><button id="retry" class="sub">Neues Urmeer</button></div>`,
    'family'
  );
  const c = $('geneview').getContext('2d');
  function graph() {
    const pos = +$('strand').value - 1,
      a = line[pos];
    $('keep').textContent = 'Geste speichern';
    paintLineage(c, a);
    const kind = a.mate ? 'Kreuzung' : a.parent ? 'Mutation' : 'Ursprung';
    $('lineage').textContent = 'Generation ' + a.gen + ' / ' + line.length + ' · ' + kind;
    $('strand').setAttribute('aria-valuetext', 'Generation ' + a.gen + ', ' + kind);
    $('aboutGenes').textContent = a.mate
      ? 'Von 40 Richtungen stammen die ersten ' +
        a.split +
        ' aus der ersten Geste und die letzten ' +
        (GENES - a.split) +
        ' aus der zweiten. Der weiße Punkt im Kind markiert den Wechsel.'
      : a.parent
        ? 'Die Bewegung ist leicht verdreht und gebogen. Vergleiche sie mit der Geste des Elterntiers.'
        : 'Hier beginnt die Linie. Die Qualle wiederholt die 40 Richtungen dieser Geste.';
    const closest =
      [...line.slice(0, pos)].reverse().find((e) => e.mate) || line.slice(pos + 1).find((e) => e.mate);
    visible('findMix', !!closest || (!!o.lastMix && !a.mate));
    $('findMix').onclick = () => {
      if (closest) {
        $('strand').value = closest.gen;
        graph();
      } else if (o.lastMix) family(o.lastMix, summary);
    };
  }
  $('keep').onclick = () => {
    saveSeed(line[+$('strand').value - 1].genes);
    $('keep').textContent = 'In Saat gespeichert';
  };
  graph();
  $('strand').oninput = graph;
  $('continue').onclick = () => modal.close();
  $('retry').onclick = () => (summary ? startLab() : restartLab());
}
function restartLab() {
  if (!world.draws || ended) return startLab();
  show(`<small>Urmeer</small><h3>Neue Runde?</h3>
  <p>Deine laufende Runde endet. Deine Rekorde und die in „Saat“ gespeicherte Geste bleiben erhalten.</p>
  <div class="row"><button class="primary" data-focus id="stay">Weiterspielen</button><button class="sub" id="restart">Neu starten</button></div>`);
  $('stay').onclick = () => modal.close();
  $('restart').onclick = () => startLab();
}
