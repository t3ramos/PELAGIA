const species = [
  'Start',
  'Kopie',
  'Rechtsdrehung',
  'Doppelkontakt',
  'Spiegel',
  'Linksdrehung',
  'Rücklauf',
];
function ruleText(i) {
  return [
    'Ziehe deinen Strich von der Qualle im hellen Ring aus.',
    'Blau beginnt am eigenen Ort und wiederholt den ganzen Strich, auch den Teil nach dem ersten Kontakt.',
    'Violett dreht die geerbte Figur um eine Vierteldrehung nach rechts. Die nächste Qualle erhält die gedrehte Figur.',
    'Gelb wartet auf zwei verschiedene Quallen. Ein halber Ring bedeutet, dass erst eine angekommen ist. Der zweite Kontakt bestimmt den Strich.',
    vertical
      ? 'Rosa tauscht oben und unten. Links und rechts bleiben erhalten.'
      : 'Rosa tauscht links und rechts. Oben und unten bleiben erhalten.',
    'Mint dreht die geerbte Figur um eine Vierteldrehung nach links. Eine Rechtsdrehung hebt sie wieder auf.',
    'Eisblau liest den Weg vom Ende her. Der letzte Abschnitt kommt zuerst und wird in umgekehrter Richtung geschwommen.',
  ][i];
}
function help(tab = 'rules') {
  if (mode === 'lab') return labHelp();
  if (!['rules', 'species', 'controls'].includes(tab)) tab = 'rules';
  const editing = mode === 'edit';
  const header = `<small>PELAGIA · Spielhilfe</small><h3>${editing ? 'Ein Riff gestalten' : 'Bewegung vererben'}</h3>
  <div class="tabs">${['rules', 'species', 'controls'].map((name, i) => `<button data-help="${name}" aria-pressed="${tab === name}">${[editing ? 'Riffeditor' : 'Regeln', 'Quallen', 'Steuerung'][i]}</button>`).join('')}</div>`;
  const footer =
    '<div class="row btns"><button id="optionsLink" class="sub">Einstellungen</button><button data-focus class="primary" id="gotIt">Verstanden</button></div>';
  let content = '';
  if (tab === 'rules') {
    if (editing)
      content = `<p>Wähle ein Werkzeug und tippe ins freie Wasser. Ziehe eine vorhandene Qualle oder einen Seeigel, um sie zu versetzen. Mit „Start“ legst du den Beginn der Bewegung fest.</p>
   <p>Über die Pfeile kannst du Änderungen zurücknehmen und wiederholen. Bis zu 40 Quallen und Seeigel passen ins Riff.</p>
   <p>Teste dein Riff mit „Spielen“. Jedes gelöste Riff bekommt eigene Bestzeiten. „Riff teilen“ erzeugt einen Code. Unter „Tauchgänge“ und „Riff laden“ kannst du Codes eingeben und deine letzten zwölf gelösten Riffe erneut öffnen.</p>`;
    else
      content = `<p><strong>Wecke alle mit einem Strich.</strong> Ziehe von der Qualle im hellen Ring aus und lass los. Jede Berührung gibt den ganzen Strich weiter. Die nächste Qualle schwimmt ihn von ihrem eigenen Ort aus.</p>
   <p>Die Leiste zeigt die verbleibende Länge. Seeigel und der Rand stoppen eine einzelne Spur. Du kannst direkt wieder am Ring beginnen.</p>
   <p>Die Uhr zählt ab deinem ersten Strich. Fehlversuche zählen mit, Pausen und die Schwimmzeit der Quallen bleiben frei. Im Archiv findest du die kürzeste Lösung und die fünf besten Zeiten pro Tauchgang.</p>
   <p>Mit „Spur zeigen“ kannst du dir eine Lösung ansehen. Der Versuch wird in den Bestzeiten als „Spur“ markiert.</p>`;
  } else if (tab === 'species') {
    const icons = ['', '●', '↻', '◎', vertical ? '↕' : '↔', '↺', '«'];
    content = `<div class="roles">${species
      .slice(1)
      .map(
        (s, i) =>
          `<button data-type="${i + 1}" class="round" title="${s}" aria-label="${s}" style="color:${ink(colors[i + 1])}">${icons[i + 1]}</button>`
      )
      .join('')}</div>
   <div id="geneLabels"><span>Dein Strich</span><span id="inheritName"></span></div>
   <canvas width="930" height="260" id="ruleView" aria-hidden="true"></canvas>
   <p id="typeRule" role="status"></p>`;
  } else
    content = `<p>Zeichne mit Maus, Stift oder Finger. In den Einstellungen kannst du „Punkt für Punkt“ aktivieren. Dann tippst du nacheinander jede Ecke und zuletzt auf „Los“.</p>
   <p>Tippe während einer Wiedergabe auf eine Qualle, um ihre Herkunft zu sehen. Der Regler spult vor und zurück. Die farbigen Markierungen zeigen die einzelnen Kontakte.</p>
   <p>Mit der Tabulatortaste erreichst du das Spielfeld. Bewege dort das Fadenkreuz mit den Pfeiltasten. Halte die Umschalttaste für kleine Schritte. Leertaste setzt eine Ecke, Rücktaste löscht sie und Eingabe startet den Strich.</p>
   <p class="fineprint">R beginnt neu. H zeigt die Spur. M schaltet den Ton um. Während der Wiedergabe springst du mit ← und → von Kontakt zu Kontakt. Esc führt zurück.</p>`;
  show(header + content + footer, 'lesson');
  $('gotIt').onclick = () => modal.close();
  $('optionsLink').onclick = settings;
  article.querySelectorAll('[data-help]').forEach((b) => (b.onclick = () => help(b.dataset.help)));
  if (tab === 'species') {
    article
      .querySelectorAll('[data-type]')
      .forEach((b) => (b.onclick = () => explainType(+b.dataset.type)));
    const suggested = mode === 'home' ? 1 : level?.nodes.find((p) => p[2] > 1)?.[2] || 1;
    explainType(suggested);
  }
}
function explainType(type) {
  $('typeRule').textContent = ruleText(type);
  $('inheritName').textContent = species[type];
  article
    .querySelectorAll('[data-type]')
    .forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.type === type)));
  const c = $('ruleView').getContext('2d');
  c.clearRect(0, 0, 930, 260);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  const route = [
    [0, 0],
    [182, 0],
    [182, -116],
  ];
  [route, inherit(route, type)].forEach((shape, i) => {
    const raw = shape.map(screenVector),
      xs = raw.map((p) => p[0]),
      ys = raw.map((p) => p[1]);
    const points = raw.map(([u, v]) => [
      232 + i * 466 + u - (max(...xs) + min(...xs)) / 2,
      130 + v - (max(...ys) + min(...ys)) / 2,
    ]);
    const id = i ? type : 0,
      col = colors[id];
    stroke(c, points, ink(col, 0.24), 19);
    stroke(c, points, ink(col), 6);
    medusa(c, ...points[0], 36, 0.12, 1, id, false, 1);
    const a = points.at(-2),
      b = points.at(-1);
    c.save();
    c.translate(...b);
    c.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
    stroke(
      c,
      [
        [-21, -13],
        [0, 0],
        [-21, 13],
      ],
      '#fff9e6',
      5
    );
    c.restore();
  });
  stroke(
    c,
    [
      [465, 15],
      [465, 245],
    ],
    '#25475d',
    2
  );
}
