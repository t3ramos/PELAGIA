// The simulation uses one landscape coordinate system. Tall phones rotate the view,
// including pointer coordinates, level instructions and previews, by a quarter turn.
let creatureScale = 1,
  vertical = false,
  smallScreen = false,
  stacked = false;
const screenPoint = ([x, y]) => (vertical ? [H - y, x] : [x, y]);
const screenVector = ([x, y]) => (vertical ? [-y, x] : [x, y]);
const vectorToWorld = ([x, y]) => (vertical ? [y, -x] : [x, y]);
const formatCount = (n) => String(n).padStart(2, '0');
const clamp = (x, low, high) => Math.max(low, Math.min(high, x));
// A permanent message at the foot of the water would obscure targets on tall
// phones. Keep the text available to assistive technology after it fades.
let clearMessage;
function boardMessage(text, duration = 3300) {
  const message = $('status');
  clearTimeout(clearMessage);
  message.classList.remove('soft');
  message.textContent = text;
  if (text && duration) clearMessage = setTimeout(() => message.classList.add('soft'), duration);
}
function position(e) {
  const box = canvas.getBoundingClientRect();
  const u = (e.clientX - box.left) / box.width,
    v = (e.clientY - box.top) / box.height;
  return vertical ? [v * W, (1 - u) * H] : [u * W, v * H];
}
function unit(px) {
  return (px * (vertical ? H : W)) / canvas.clientWidth;
}
function levelTip() {
  if (index === 0 && logbook.tint) return 'Zieh von der Qualle im Ring zur nächsten und lass los.';
  if (vertical && index === 5) return 'Rosa vertauscht oben und unten. Die Breite bleibt gleich.';
  if (vertical && index === 6) return 'Erst nach links, dann nach unten. Was erbt der nächste Schwarm?';
  if (vertical && index === 18)
    return 'Zwei Zacken nach rechts mit einer Kerbe dazwischen wecken die gelben Quallen.';
  if (vertical && index === 20)
    return 'Von Spitze zu Spitze. Kehre mit dem zweiten Schenkel zur Startspalte zurück.';
  if (vertical && index === 22)
    return 'Ein kurzer Bogen nach rechts und eine lange Gegenbewegung. Nutze das Spiegelbild.';
  if (vertical && index === 26)
    return 'Ein weiter Winkel nach rechts öffnet den Rückweg zur ersten Spitze.';
  return level.tip;
}
function updateMeter(value) {
  const lab = mode === 'lab',
    capacity = lab ? 3 : level.limit;
  $('energy').value = clamp(value / capacity, 0, 1);
  $('length').textContent = lab ? Math.floor(value) + ' / 3' : Math.ceil(value) + ' / ' + capacity;
  $('energy').setAttribute('aria-valuetext', Math.ceil(value) + ' von ' + capacity);
}
function surfaceProgress() {
  $('progress').querySelector('.ruler').innerHTML = dives
    .map((_, i) => '<span class="' + (best[i] ? 'lit' : '') + '"></span>')
    .join('');
  $('depth').textContent = Object.keys(best).length + ' / ' + dives.length;
  $('progress').ariaLabel = $('depth').textContent + ' Tauchgänge geschafft. Archiv öffnen.';
}
function resize() {
  const w = document.documentElement.clientWidth,
    h = document.documentElement.clientHeight,
    dpr = min(2, window.devicePixelRatio || 1);
  const style = getComputedStyle(document.querySelector('header'));
  const top = parseFloat(style.top),
    edge = parseFloat(style.left);
  const bot = parseFloat(getComputedStyle(document.querySelector('footer')).bottom);
  const old = vertical;
  smallScreen = w > h && h <= 540;
  stacked = !smallScreen && (w <= 890 || h <= 620);
  const hasTop = w <= 770 && !smallScreen;
  const safeTop = hasTop ? top + 48 : 8;
  const safeBot = w <= 770 ? max(8, bot - h * 0.046) : 10;
  const side = hasTop ? max(9, edge - 2) : max(56, edge + (smallScreen ? 40 : 58));
  let hud = smallScreen ? 40 : stacked ? 58 : w <= 1100 || h <= 750 ? 64 : 76;
  let deck = smallScreen ? 47 : stacked ? 102 : 82;
  if (mode === 'edit') {
    deck = smallScreen ? (w <= 735 ? 99 : 75) : w <= 380 ? 166 : w <= 770 ? 136 : w < 1270 ? 103 : 82;
  }
  const usable = h - safeTop - safeBot - hud - deck;
  const maxW = w - side * 2;
  vertical = usable > maxW * 1.05 && w < h;
  const ratio = vertical ? H / W : W / H;
  const bw = Math.floor(min(maxW, 1400, usable * ratio));
  const bh = Math.round(bw / ratio);
  creatureScale = clamp(494 / (vertical ? bh : bw), 1, 1.31);
  const frameWidth = Math.ceil(min(maxW, max(bw, vertical || stacked ? maxW : min(1120, w * 0.84))));
  const play = $('play');
  for (let [key, value] of Object.entries({
    frame: frameWidth,
    bw,
    bh,
    hud,
    deck,
    yshift: (safeTop - safeBot) * 0.5,
  })) {
    play.style.setProperty('--' + key, value + 'px');
  }
  play.classList.toggle('tall', vertical);
  play.classList.toggle('narrow', frameWidth < 650);
  if (mode !== 'home' && mode !== 'lab' && old !== vertical) {
    if (mode === 'idle' || mode === 'draw') $('tip').textContent = drawingTip();
    if (mode === 'done' && !result.win) $('tip').textContent = missText(result.miss);
    if (mode === 'edit') toolsUI();
  }
  if (old !== vertical && modal.open && $('ruleView')) {
    explainType(Number(article.querySelector('[data-type][aria-pressed=true]').dataset.type));
  }
  if (water.width !== Math.round(w * dpr)) water.width = Math.round(w * dpr);
  if (water.height !== Math.round(h * dpr)) water.height = Math.round(h * dpr);
  frame.redraw = true;
  sky.setTransform(dpr, 0, 0, dpr, 0, 0);
  const long = clamp(Math.round((vertical ? bh : bw) * dpr), 880, 2200),
    short = Math.round((long * H) / W);
  if (canvas.width !== (vertical ? short : long)) canvas.width = vertical ? short : long;
  if (canvas.height !== (vertical ? long : short)) canvas.height = vertical ? long : short;
  if (vertical) g.setTransform(0, long / W, -short / H, 0, short, 0);
  else g.setTransform(long / W, 0, 0, short / H, 0, 0);
  g.lineCap = 'round';
  g.lineJoin = 'round';
}
function resized() {
  if (pointer !== null) cancelStroke();
  resize();
}
addEventListener('resize', resized);
