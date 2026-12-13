const forms = ['Pelagia', 'Krone', 'Schleier', 'Kompass', 'Sternenkelch', 'Tiefseefächer'];
const tintNames = [
  'Sonnengold',
  'Lagune',
  'Hibiskus',
  'Jade',
  'Lavendel',
  'Perlmutt',
  'Sonnenwende',
  'Gletscher',
];
const pigments = [
  '255,122,75',
  '43,240,201',
  '255,90,160',
  '85,241,147',
  '170,128,255',
  '226,242,255',
  '255,181,64',
  '105,175,255',
];
function completeAct(n) {
  return actProgress(n) === 12;
}
// A single source for the unlock condition, collection progress and field guide.
function award(name, task, kind, id, target, progress) {
  return { name, task, kind, id, target, progress, earned: () => progress() >= target };
}
const rewardsList = [
  award('Erstes Licht', 'Löse einen Tauchgang.', 'tint', 1, 1, () => Object.keys(best).length),
  award('Goldschimmer', 'Verdiene deine erste Goldmedaille.', 'form', 1, 1, () =>
    logbook.craftGold ? 1 : medalTotals()[3]
  ),
  award('Riffkenner', 'Beantworte drei Wissensfragen richtig.', 'tint', 3, 3, () => logbook.quiz.length),
  award('Eigene Strömung', 'Löse dein selbst gestaltetes Riff.', 'tint', 2, 1, () =>
    Number(logbook.craft)
  ),
  award('Im Sonnenlicht', 'Schließe alle zwölf Tauchgänge in Akt I ab.', 'form', 2, 12, () =>
    actProgress(0)
  ),
  award('Neue Richtung', 'Löse vier Tauchgänge in Akt II.', 'tint', 4, 4, () => actProgress(1)),
  award('Im Zwielicht', 'Schließe alle zwölf Tauchgänge in Akt II ab.', 'form', 3, 12, () =>
    actProgress(1)
  ),
  award(
    'Spuren im Eis',
    'Beantworte alle neun Wissensfragen richtig.',
    'tint',
    7,
    reefs.length,
    () => logbook.quiz.length
  ),
  award('Zwei Linien', 'Züchte eine gemischte Linie im Urmeer.', 'tint', 5, 1, () =>
    Number(highTide >= 2)
  ),
  award(
    'Zehnte Generation',
    'Erreiche Generation 10 mit einer gemischten Linie.',
    'form',
    5,
    GOAL,
    () => highTide
  ),
  award(
    'Goldene Flut',
    'Gewinne zwölf Goldmedaillen in verschiedenen Tauchgängen.',
    'tint',
    6,
    12,
    () => medalTotals()[3]
  ),
  award(
    'Vom Licht zum Grund',
    'Löse alle 36 Tauchgänge.',
    'form',
    4,
    dives.length,
    () => Object.keys(best).length
  ),
];
function rewardName(r) {
  return (r.kind === 'form' ? forms : tintNames)[r.id];
}
function unlockedIds() {
  return rewardsList.filter((r) => r.earned());
}
function awardFor(k, v) {
  return rewardsList.find((r) => r.kind === k && r.id === v);
}
function awardProgress(r) {
  if (r.target < 2 || r.earned()) return '';
  return '<span class="taskCount">' + r.progress() + ' / ' + r.target + '</span>';
}
function newUnlocks(before) {
  const earned = unlockedIds().filter((r) => !before.includes(r));
  if (earned.length) $('collection').classList.add('new');
  return earned;
}
function unlocked(k, v) {
  return v === 0 || !!awardFor(k, v)?.earned();
}
function applyStyle() {
  for (let k of ['form', 'tint']) if (!unlocked(k, logbook[k])) logbook[k] = 0;
  playerForm = logbook.form;
  const color = pigments[logbook.tint];
  if (colors[0] !== color) {
    colors[0] = color;
    bells[0] = null;
    queen = null;
    tailCache[0] = { ready: new Set() };
    tentaclePaint.delete(0);
  }
  document.documentElement.style.setProperty('--swatch', ink(color));
  frame.redraw = true;
  if (mode === 'idle' || mode === 'draw') $('tip').textContent = drawingTip();
  if (mode === 'edit') toolsUI();
}
function wardrobe(back = '', tab = 'skin') {
  $('collection').classList.remove('new');
  const choices = unlockedIds();
  const head = `<small>Sammlung · ${choices.length} / ${rewardsList.length} Erfolge</small>
   <h3>Meine Qualle</h3>
   <div class="tabs"><button id="skins" aria-pressed="${tab === 'skin'}">Aussehen</button><button id="awards" aria-pressed="${tab === 'awards'}">Erfolge</button><button id="recordsLink">Bestzeiten</button></div>`;
  const footer = `<div class="row btns"><span class="fineprint">Die Spielregeln bleiben gleich.</span><button class="primary" data-focus id="dressed">${back === 'result' ? 'Zum Ergebnis' : 'Fertig'}</button></div>`;
  if (tab === 'awards') {
    const row = (r) => `<div class="task${r.earned() ? ' earned' : ''}">
   <span class="tick" aria-label="${r.earned() ? 'Erreicht' : 'Offen'}">${r.earned() ? '✓' : '○'}</span><div><strong>${r.name}</strong>${awardProgress(r)}<p>${r.task}</p></div>
   <div class="gift">${r.kind === 'tint' ? '<span class="chip" style="--tint:' + ink(pigments[r.id]) + '"></span>' : '✧ '}${rewardName(r)}</div>
  </div>`;
    show(head + `<div class="checklist">${rewardsList.map(row).join('')}</div>` + footer, 'wardrobe');
  } else {
    const option = (k, label, i) => {
      const available = unlocked(k, i);
      const preview =
        k === 'tint' ? `<span class="chip" style="--tint:${ink(pigments[i])}"></span>` : '';
      return `<button data-look="${k}" data-value="${i}" aria-pressed="${logbook[k] === i}" class="option${available ? '' : ' locked'}">${preview}${label}${available ? '' : ' <svg viewBox="0 0 16 16" aria-label="gesperrt"><rect x="3" y="7" width="10" height="8" rx="2"/><path d="M5 7V5a3 3 0 016 0v2"/></svg>'}</button>`;
    };
    show(
      head +
        `<div class="dressing"><div class="tank">
    <canvas id="specimen" width="480" height="600" aria-label="Vorschau der gewählten Qualle"></canvas>
    <div><b id="species"></b><small id="glowName"></small></div>
   </div><div class="looks"><h4>Form</h4>
    <div class="choices">${forms.map((s, i) => option('form', s, i)).join('')}</div>
    <h4>Leuchtfarbe</h4>
    <div class="choices">${tintNames.map((s, i) => option('tint', s, i)).join('')}</div>
   </div></div><div id="lookNote" role="status"></div>` +
        footer,
      'wardrobe'
    );
    const update = () => {
      $('species').textContent = forms[logbook.form];
      $('glowName').textContent = tintNames[logbook.tint];
      article
        .querySelectorAll('[data-look]')
        .forEach((b) =>
          b.setAttribute('aria-pressed', String(logbook[b.dataset.look] === +b.dataset.value))
        );
      drawSpecimen(clock);
    };
    update();
    article.querySelectorAll('[data-look]').forEach(
      (b) =>
        (b.onclick = () => {
          const k = b.dataset.look,
            i = +b.dataset.value;
          if (!unlocked(k, i)) {
            const r = awardFor(k, i);
            $('lookNote').innerHTML = r.name + ' · ' + r.task + awardProgress(r);
            $('lookNote').scrollIntoView({ block: 'nearest' });
            return;
          }
          $('lookNote').textContent = '';
          logbook[k] = i;
          applyStyle();
          saveLog();
          update();
          note(2 + (i % 4));
        })
    );
  }
  $('dressed').onclick = () => (back === 'result' ? showResult() : modal.close());
  $('skins').onclick = () => wardrobe(back, 'skin');
  $('awards').onclick = () => wardrobe(back, 'awards');
  $('recordsLink').onclick = () => rankings(max(0, index), () => wardrobe(back, tab));
}
function drawSpecimen(t) {
  const preview = $('specimen');
  if (!preview) return;
  const c = preview.getContext('2d');
  c.clearRect(0, 0, 480, 600);
  glow(c, 248, 184, 218, colors[0], 0.21);
  medusa(c, 251, 166 + 7 * sin(t), 107, 0.2 + 0.12 * cos(t * 0.62), t, 0, false, 2);
}
$('collection').onclick = () => wardrobe();
applyStyle();
