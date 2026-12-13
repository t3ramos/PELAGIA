// Both continuous strokes and point-by-point drawing use identical length rules.
// Keyboard input is in screen directions, which may be rotated relative to the reef.
let planActive = false,
  cursor = null,
  previousStroke = null;
let rawStroke = [],
  softStart = 0,
  tremor = 0;
function initFreehand(e, p) {
  offset = p;
  rawStroke = [[0, 0]];
  const finger = e.pointerType === 'touch';
  // Remove the initial fingertip offset over the first part of the movement.
  // At the next jelly the visible tip is back under the pointer.
  softStart = clamp(unit(finger ? 36 : 25), 55, 122);
  tremor = clamp(unit(finger ? 1.55 : e.pointerType === 'pen' ? 0.65 : 0.95), 0.85, 5.2);
}
function extendFreehand(e) {
  if (!remaining) return;
  const start = level.nodes[0],
    p = position(e),
    w = max(0, 1 - distance(p, offset) / softStart);
  const q = p.map((v, i) => v - start[i] - (offset[i] - start[i]) * w);
  if (distance(rawStroke.at(-1), q) < 2.6) return;
  rawStroke.push(q);
  const smooth = simplifyGesture(rawStroke, tremor);
  remaining = max(0, level.limit - lengthOf(smooth));
  path = remaining ? smooth : cut(smooth, level.limit);
  updateMeter(remaining);
  if (!remaining) boardMessage('Strich verbraucht · Loslassen', 0);
}
function resetDrawing() {
  planActive = false;
  cursor = null;
}
function drawingTip() {
  if (planActive)
    return remaining
      ? 'Setze Ecken. „Los“ startet die Bewegung.'
      : 'Die ganze Länge ist aufgebraucht. Wähle „Los“.';
  if (mode === 'idle' && options.points)
    return 'Tippe die Endpunkte deines Strichs an. Der Start im Ring steht fest.';
  return levelTip();
}
function startStroke(isPlan) {
  resetPlayback();
  planActive = isPlan;
  cursor = null;
  mode = 'draw';
  result = null;
  path = [[0, 0]];
  remaining = level.limit;
  startTimer();
  boardMessage('');
  updateMeter(remaining);
  $('tip').textContent = drawingTip();
  $('score').textContent = '1 / ' + level.nodes.length;
  buttons();
  voice(220, 0.11, 1.1, 0, 1.5, panAt(level.nodes[0]));
}
function appendPoint(p) {
  if (remaining <= 0) return false;
  const a = path.at(-1),
    d = distance(a, p);
  if (d < 3) return false;
  if (d >= remaining) p = p.map((v, i) => a[i] + ((v - a[i]) * remaining) / d);
  remaining = max(0, remaining - d);
  path.push(p);
  updateMeter(remaining);
  if (!remaining && !planActive) boardMessage('Strich verbraucht · Loslassen', 0);
  return true;
}
function asOffset(p) {
  return p.map((v, i) => v - level.nodes[0][i]);
}
function absolute(p) {
  return p.map((v, i) => v + level.nodes[0][i]);
}
function planPoint(worldPoint) {
  if (!planActive) startStroke(true);
  if (appendPoint(asOffset(worldPoint))) note(path.length - 2, panAt(worldPoint), 1, 0.38);
  cursor = null;
  $('tip').textContent = drawingTip();
  buttons();
}
function undoPoint() {
  if (!planActive || path.length < 2) return;
  path.pop();
  cursor = null;
  remaining = level.limit - lengthOf(path);
  updateMeter(remaining);
  $('tip').textContent = drawingTip();
  buttons();
}
function swim() {
  if (!planActive || lengthOf(path) < 14) return;
  resetDrawing();
  run();
}
function planKey(e) {
  if (!['idle', 'draw', 'done'].includes(mode) || pointer !== null) return false;
  const key = e.key.toLowerCase(),
    arrows = { arrowup: [0, -1], arrowdown: [0, 1], arrowleft: [-1, 0], arrowright: [1, 0] };
  if (key in arrows && document.activeElement === canvas) {
    if (!planActive) startStroke(true);
    const a = cursor || absolute(path.at(-1)),
      step = e.shiftKey ? 2 : 10;
    cursor = vectorToWorld(arrows[key]).map((v, i) => clamp(a[i] + v * step, 0, i ? H : W));
    e.preventDefault();
    return true;
  }
  if (!planActive || document.activeElement?.tagName === 'BUTTON') return false;
  if (e.code === 'Space') {
    if (cursor) planPoint(cursor);
  } else if (key === 'enter') {
    if (cursor) planPoint(cursor);
    swim();
  } else if (key === 'backspace') undoPoint();
  else if (key === 'escape') prepare();
  else return false;
  e.preventDefault();
  return true;
}
function drawPlan(t) {
  if (previousStroke && options.ghost && !guide && (mode === 'idle' || mode === 'draw')) {
    g.save();
    g.setLineDash([6, 9]);
    stroke(g, previousStroke.map(absolute), '#ffd0b980', 2.4);
    g.restore();
  }
  if (!planActive || mode !== 'draw') return;
  for (let p of path.slice(1)) {
    const [x, y] = absolute(p);
    dot(g, x, y, 8, '#031223');
    ring(x, y, 7, '#ffd3ab', 2.6);
  }
  if (!cursor || remaining <= 0) return;
  const a = absolute(path.at(-1)),
    d = distance(a, cursor);
  const to = d > remaining ? cursor.map((v, i) => a[i] + ((v - a[i]) * remaining) / d) : cursor;
  g.save();
  g.setLineDash([5, 6]);
  stroke(g, [a, to], '#ffffffc0', 2.4);
  g.restore();
  ring(...to, reach, '#fff5d5a6', 1.8);
  ring(...cursor, 9, '#ffdea8', 2.3);
  dot(g, ...cursor, 3, '#fff9e8');
}
$('backPoint').onclick = undoPoint;
$('swim').onclick = swim;
canvas.addEventListener('pointerleave', () => {
  if (planActive) cursor = null;
});
