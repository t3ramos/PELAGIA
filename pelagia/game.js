const $ = (id) => document.getElementById(id),
  water = $('water'),
  sky = water.getContext('2d'),
  canvas = $('field'),
  g = canvas.getContext('2d');
const arrow = '<svg viewBox="0 0 24 24"><path d="M4 12H20M14 6L20 12L14 18"/></svg>';
let mode = 'home',
  level,
  index = 0,
  path = [],
  result,
  elapsed = 0,
  guide = false,
  pointer = null,
  tool = 1,
  historyStack = [],
  clock = 0,
  muted = options.muted;
const modal = $('modal'),
  article = modal.querySelector('article');
function visible(id, b) {
  $(id).hidden = !b;
}
function home() {
  holdTime();
  resetDrawing();
  editing = null;
  visible('lab', false);
  visible('energy', true);
  mode = 'home';
  pointer = null;
  modal.close();
  document.body.className = '';
  visible('intro', true);
  visible('play', false);
  document.querySelector('footer').hidden = false;
  tune(0);
  surfaceProgress();
  let first = dives.findIndex((_, i) => !best[i]);
  index = first < 0 ? 0 : first;
  $('begin').innerHTML = (index ? 'Fortsetzen' : 'Eintauchen') + arrow;
  resize();
}
function soundStart() {
  if (!muted) music(true);
}
function enter(i, edit = false) {
  exitLab();
  soundStart();
  modal.close();
  index = i;
  level = i < 0 ? draft : dives[i];
  tune(Math.floor(i / 12));
  markHabitat(i);
  resetTimer();
  previousStroke = null;
  document.body.className = 'game';
  visible('intro', false);
  document.querySelector('footer').hidden = true;
  visible('play', true);
  prepare(edit);
}
function prepare(edit = false) {
  if (round?.finished || edit) resetTimer();
  pointer = null;
  editing = null;
  elapsed = 0;
  result = null;
  path = [];
  guide = false;
  mode = edit ? 'edit' : 'idle';
  resetPlayback();
  resetDrawing();
  resumeTime();
  visible('watch', !edit);
  displayTimer();
  $('number').textContent =
    index < 0 ? 'Freies Riff' : actName(index) + ' · ' + formatCount((index % 12) + 1) + ' / 12';
  $('number').dataset.short =
    index < 0 ? 'Riff' : roman[Math.floor(index / 12)] + ' · ' + formatCount((index % 12) + 1);
  $('name').textContent = edit ? 'Riff gestalten' : level.name;
  boardMessage('');
  $('energy').value = 1;
  $('tip').textContent = edit
    ? 'Tippe ins Wasser, um etwas zu setzen. Wähle „Start“, um den Beginn zu versetzen.'
    : drawingTip();
  $('score').textContent = '1 / ' + level.nodes.length;
  canvas.ariaLabel = edit
    ? 'Riffeditor. Antippen zum Setzen. Ziehen zum Verschieben.'
    : 'Spielfeld. Zeichne ab der Qualle im Ring.';
  visible('editor', edit);
  visible('bottom', !edit);
  buttons();
  resize();
  updateMeter(level.limit);
}
function buttons() {
  let finished = mode === 'done',
    won = finished && result.win,
    live = mode === 'run';
  const planning = mode === 'draw' && planActive;
  visible('backPoint', planning);
  visible('swim', planning);
  $('backPoint').disabled = path.length < 2;
  $('swim').disabled = lengthOf(path) < 14;
  visible('transport', live);
  visible('tip', !live);
  visible('skip', live);
  visible('reefBook', index >= 0 && mode === 'idle' && !guide);
  visible('bestRun', mode === 'idle' && !guide);
  visible('reset', (mode !== 'idle' || index < 0) && !(live && result.win && !result.settled));
  $('reset').textContent = index < 0 && mode === 'idle' ? 'Bearbeiten' : won ? 'Nochmal' : 'Neu';
  visible('replay', finished);
  visible('outcome', won && !!lastResult);
  visible('editAgain', index < 0 && finished && !won);
  visible('hint', index >= 0 && (mode === 'idle' || (finished && !won)));
  $('hint').textContent = guide ? 'Spur aus' : 'Spur zeigen';
  $('hint').classList.toggle('selected', guide);
}
let offset, remaining;
function down(e) {
  if (mode === 'lab') return drawLife(e);
  if (pointer !== null || e.button > 0 || mode === 'home') return;
  let p = position(e);
  if (mode === 'edit') return editDown(e, p);
  if ((options.points || planActive) && mode !== 'run') return planPoint(p);
  let start = level.nodes[0],
    d = distance(p, start);
  const nearest = level.nodes.reduce(
    (k, q, i) => (distance(q, p) < distance(level.nodes[k], p) ? i : k),
    0
  );
  if (nearest && distance(level.nodes[nearest], p) < max(42, unit(19))) return inspectNode(nearest);
  if (d > max(60, unit(23))) {
    clearFocus();
    if (mode === 'idle' || mode === 'done') boardMessage('Beginne bei der Qualle im Ring.');
    return;
  }
  // A tap on the start while a winning chain is playing opens its result.
  // Keep the solved attempt safe even when the player starts over in a hurry.
  if (mode === 'run' && result.win && !result.settled) return finish();
  pointer = e.pointerId;
  canvas.setPointerCapture(pointer);
  initFreehand(e, p);
  startStroke(false);
}
function move(e) {
  if (mode === 'lab') return extendLife(e);
  if (mode === 'edit') return editMove(e);
  if (planActive && mode === 'draw' && e.pointerType !== 'touch') {
    cursor = position(e);
    return;
  }
  if (e.pointerId !== pointer || mode !== 'draw' || remaining <= 0) return;
  if (e.type === 'pointermove' && typeof e.getCoalescedEvents === 'function') {
    for (const sample of e.getCoalescedEvents()) extendFreehand(sample);
  }
  extendFreehand(e);
}
function up(e) {
  if (mode === 'lab') return releaseLife(e);
  if (mode === 'edit') return editUp(e);
  if (pointer !== e.pointerId) return;
  move(e);
  pointer = null;
  if (lengthOf(path) < 14) {
    let was = guide;
    prepare();
    guide = was;
    buttons();
    return;
  }
  run();
}
canvas.onpointerdown = down;
canvas.onpointermove = move;
canvas.onpointerup = up;
function cancelStroke() {
  if (pointer === null) return;
  pointer = null;
  editing = null;
  path = [];
  if (mode === 'draw') prepare();
}
canvas.onpointercancel = canvas.onlostpointercapture = (e) => {
  if (pointer === e.pointerId) cancelStroke();
};
addEventListener('blur', cancelStroke);
function show(html, view = '') {
  holdTime();
  if (pointer !== null) cancelStroke();
  modal.dataset.view = view;
  article.innerHTML = html;
  let h = article.querySelector('h3');
  if (h) {
    if (!h.id) h.id = 'dialogtitle';
    modal.setAttribute('aria-labelledby', h.id);
  }
  if (!modal.open) modal.showModal();
  holdTime();
  frame.redraw = true;
  modal.scrollTop = 0;
  article.querySelector('[data-focus]')?.focus({ preventScroll: true });
}
$('studio').onclick = studio;
$('home').onclick = home;
$('begin').onclick = () => sail(index);
$('progress').onclick = $('choose').onclick = $('catalog').onclick = () => catalog();
$('help').onclick = help;
$('close').onclick = () => modal.close();
modal.onclick = (e) => {
  if (
    e.target === modal &&
    !article.contains(e.target) &&
    (e.clientX < modal.getBoundingClientRect().left ||
      e.clientX > modal.getBoundingClientRect().right ||
      e.clientY < modal.getBoundingClientRect().top ||
      e.clientY > modal.getBoundingClientRect().bottom)
  )
    modal.close();
};
$('sound').onclick = toggleSound;
$('full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    visible('full', false);
  }
};
visible('full', document.fullscreenEnabled);
$('reset').onclick = () => {
  if (mode === 'run' && result.win && !result.settled) return finish();
  const edit = mode === 'idle' && index < 0;
  prepare(edit);
  if (edit) toolsUI();
};
$('hint').onclick = () => {
  let b = !guide;
  prepare();
  guide = b;
  if (b) round.assisted = true;
  buttons();
};
$('outcome').onclick = showResult;
$('editAgain').onclick = () => {
  prepare(true);
  toolsUI();
};
$('reefBook').onclick = () => reefPage(Math.floor(index / 4));
$('watch').onclick = $('bestRun').onclick = () => rankings(index);

document.onkeydown = (e) => {
  if (modal.open) return;
  if ((e.ctrlKey || e.metaKey || e.altKey) && mode !== 'edit') return;
  if (planKey(e) || e.repeat) return;
  let k = e.key.toLowerCase();
  if (k === 'm') $('sound').click();
  if (k === 'escape') home();
  if (mode === 'lab') {
    if (e.code === 'Space' && document.activeElement.tagName !== 'BUTTON') {
      e.preventDefault();
      pauseLab();
    }
    return;
  }
  if (mode === 'edit' && (e.ctrlKey || e.metaKey) && (k === 'z' || k === 'y')) {
    e.preventDefault();
    restoreReef(k === 'y' || e.shiftKey);
    return;
  }
  if (mode === 'home' || mode === 'edit') return;
  if (mode === 'run' && e.target.tagName !== 'INPUT') {
    if (e.code === 'Space' && document.activeElement.tagName !== 'BUTTON') {
      e.preventDefault();
      togglePlayback();
      return;
    }
    if (k === 'arrowleft' || k === 'arrowright') {
      e.preventDefault();
      stepContact(k === 'arrowleft' ? -1 : 1);
      return;
    }
  }
  if (k === 'r') $('reset').click();
  if (k === 'h' && !$('hint').hidden) $('hint').click();
  if (k === 'enter' && !$('outcome').hidden && document.activeElement.tagName !== 'BUTTON') showResult();
};
// Treat a tap explicitly when a control appeared just after a canvas drag.
// Keep ordinary mouse clicks, keyboard activation and scrolling native.
let tap;
document.addEventListener(
  'pointerdown',
  (e) => {
    if (e.pointerType === 'touch' && e.isPrimary) {
      const button = e.target.closest('button');
      tap = button ? { button, x: e.clientX, y: e.clientY } : null;
    }
  },
  true
);
document.addEventListener('pointercancel', () => (tap = null), true);
document.addEventListener(
  'touchend',
  (e) => {
    const touch = e.changedTouches[0],
      target = tap;
    tap = null;
    if (!e.cancelable || !target || e.touches.length || !touch || !target.button.contains(e.target))
      return;
    if (hypot(touch.clientX - target.x, touch.clientY - target.y) > 14) return;
    e.preventDefault();
    target.button.click();
  },
  { passive: false }
);
