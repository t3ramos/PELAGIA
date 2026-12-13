// The same validation applies to placement, dragging, imported reefs and saved drafts.
let redoStack = [],
  editing = null;
function studio() {
  if (!draft)
    draft = dive(
      'Mein Riff',
      'Wecke alle mit einem einzigen Strich.',
      480,
      [
        [190, 290],
        [420, 290, 1],
        [650, 290, 1],
        [880, 290, 1],
      ],
      []
    );
  enter(-1, true);
  toolsUI();
}
function toolsUI() {
  const labels = [
    'Start',
    'Kopie',
    '↻ Rechts',
    '◎ Paar',
    vertical ? '↕ Spiegel' : '↔ Spiegel',
    '↺ Links',
    '« Rücklauf',
    'Seeigel',
    'Radieren',
  ];
  $('tools').innerHTML = labels
    .map(
      (s, i) =>
        `<button data-tool="${i}" style="color:${i < 7 ? ink(colors[i]) : '#fff'}" aria-pressed="${i === tool}">${s}</button>`
    )
    .join('');
  [...$('tools').children].forEach(
    (b, i) =>
      (b.onclick = () => {
        tool = i;
        toolsUI();
        boardMessage(
          tool === 8
            ? 'Zum Entfernen antippen.'
            : tool === 0
              ? 'Tippe ins Wasser, um den Start zu versetzen.'
              : ''
        );
      })
  );
  $('undo').disabled = !historyStack.length;
  $('redo').disabled = !redoStack.length;
  canvas.ariaLabel = 'Riffeditor. Antippen zum Setzen. Ziehen zum Verschieben.';
}
function rememberReef(next) {
  if (draft) historyStack.push(JSON.stringify(draft));
  if (historyStack.length > 90) historyStack.shift();
  redoStack = [];
  draft = next;
  persist();
}
function restoreReef(redo = false) {
  const from = redo ? redoStack : historyStack,
    to = redo ? historyStack : redoStack;
  if (!from.length) return;
  to.push(JSON.stringify(draft));
  draft = JSON.parse(from.pop());
  level = draft;
  persist();
  prepare(true);
  toolsUI();
}
function snapToGrid(p) {
  return p.map((v, i) => clamp(Math.round(v / 10) * 10, 50, (i ? H : W) - 50));
}
function nearestObject(p) {
  let match = null,
    range = Infinity;
  for (const key of ['nodes', 'rocks'])
    level[key].forEach((q, i) => {
      const d = distance(q, p);
      if (d < range && d <= max(key === 'nodes' ? 39 : 48, unit(17))) {
        range = d;
        match = { key, i, pos: q };
      }
    });
  return match;
}
function editDown(e, p) {
  if (e.button > 0 || pointer !== null) return;
  pointer = e.pointerId;
  canvas.setPointerCapture(pointer);
  const item = nearestObject(p);
  editing = { start: p, item, tool, at: snapToGrid(p), moved: false, preview: null };
  boardMessage('');
  if (!item) editMove(e);
}
function editMove(e) {
  if (!editing || pointer !== e.pointerId) return;
  const p = position(e),
    { start, item, tool: k } = editing;
  if (!editing.moved && distance(start, p) > max(6, unit(5))) editing.moved = true;
  if (k === 8) return;
  editing.at = snapToGrid(item ? p.map((v, i) => v - start[i] + item.pos[i]) : p);
  editing.preview = editedReef();
}
function editedReef() {
  const { at: p, item, tool: k } = editing;
  const nodes = level.nodes.slice(),
    rocks = level.rocks.slice(),
    candidate = { nodes, rocks };
  if (k === 8) {
    if (!item || (item.key === 'nodes' && !item.i)) return null;
    candidate[item.key].splice(item.i, 1);
  } else if (item) {
    candidate[item.key][item.i] = [...p, ...item.pos.slice(2)];
  } else if (k === 0) nodes[0] = p;
  else if (k === 7) rocks.push([...p, 40]);
  else nodes.push([...p, k]);
  return validateReef(candidate);
}
function editUp(e) {
  if (!editing || e.pointerId !== pointer) return;
  editMove(e);
  const { tool: k, item, moved } = editing,
    next = editedReef();
  pointer = null;
  editing = null;
  if (k === 8 && item?.key === 'nodes' && !item.i) return boardMessage('Der Start bleibt im Riff.');
  if (k === 8 && !item) return;
  if (k !== 8 && item && !moved)
    return boardMessage('Ziehe die Qualle oder den Seeigel zum Verschieben.');
  if (!next) {
    boardMessage(
      !item && k > 0 && level.nodes.length + level.rocks.length >= 40
        ? 'Das Riff ist voll.'
        : 'Zu nah. Lass etwas Platz.'
    );
    return;
  }
  if (JSON.stringify([next.nodes, next.rocks]) === JSON.stringify([level.nodes, level.rocks])) return;
  rememberReef(next);
  level = draft;
  prepare(true);
  toolsUI();
  note(k, panAt(position(e)));
}
function paintEditor() {
  if (!editing) return;
  const { tool: k, at: p, item, preview } = editing;
  if (k === 8 && !item) return;
  const rock = item ? item.key === 'rocks' : k === 7;
  const color = preview ? '#bdf9e6' : '#ff829c';
  g.save();
  if (item) {
    g.setLineDash([6, 7]);
    stroke(g, [item.pos, p], color, 2);
    g.setLineDash([]);
  }
  const [x, y] = k === 8 ? item.pos : p;
  dot(g, x, y, rock ? 40 : 27, preview ? '#84f5ed33' : '#ff6d9a30');
  ring(x, y, rock ? 46 : 34, color, 2.4);
  g.restore();
}
function share(load = false) {
  const recent =
    load && logbook.custom.length
      ? `<h4>Zuletzt gelöste eigene Riffe</h4>
  <div class="maps">${logbook.custom
    .map(
      (d, i) => `<button data-recall="${i}" class="map">
   <div class="mapArt"><canvas width="270" height="142" aria-hidden="true"></canvas></div>
   <span>${d.nodes.length} Quallen</span><em>${timeText(d.times[0].cs)}</em>
  </button>`
    )
    .join('')}</div>`
      : '';
  show(`<small>Eigenes Riff</small><h3>Riff ${load ? 'laden' : 'teilen'}</h3>
  <p>${load ? 'Füge den Code eines Riffs ein. Der neue Entwurf ersetzt deinen bisherigen. Mit dem Zurück-Pfeil im Editor kannst du ihn wiederherstellen.' : 'Gib diesen Code weiter. Andere können dein Riff über „Tauchgänge“ und „Riff laden“ öffnen.'}</p>
  <textarea id="code" rows="4" spellcheck="false" autocapitalize="off" aria-label="Riffcode"></textarea>
  <div class="row"><button class="primary" data-focus id="transfer">${load ? 'Laden' : 'Kopieren'}</button><span id="feedback" role="status"></span></div>${recent}`);
  article.querySelectorAll('[data-recall]').forEach((button, i) => {
    const d = logbook.custom[i];
    miniMap(button.querySelector('canvas'), d);
    button.onclick = () => {
      rememberReef(validateReef(d));
      studio();
    };
  });
  if (!load)
    $('code').value =
      (draft.nodes.some((q) => q[2] > 4) ? 'PEL2-' : 'PEL1-') +
      btoa(JSON.stringify([draft.nodes, draft.rocks]));
  $('transfer').onclick = async () => {
    if (!load) {
      const code = $('code'),
        status = $('feedback');
      code.select();
      try {
        await navigator.clipboard.writeText(code.value);
        status.textContent = 'Kopiert';
      } catch {
        status.textContent = 'Markierten Text kopieren.';
      }
      return;
    }
    try {
      const s = $('code').value.replace(/\s/g, '');
      if (s.length > 3000 || !/^PEL[12]-/.test(s)) throw Error();
      const [nodes, rocks] = JSON.parse(atob(s.slice(5)));
      const next = validateReef({ nodes, rocks });
      if (!next) throw Error();
      rememberReef(next);
      studio();
    } catch {
      $('feedback').textContent = 'Ungültiger Riffcode.';
    }
  };
}
$('undo').onclick = () => restoreReef();
$('redo').onclick = () => restoreReef(true);
$('save').onclick = () => share();
$('test').onclick = () => {
  if (level.nodes.length < 2) boardMessage('Setze noch eine Qualle.');
  else {
    previousStroke = null;
    resetTimer();
    prepare();
  }
};
