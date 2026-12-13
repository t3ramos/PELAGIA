// Timeline and inspection share the exact same contact record as an ordinary attempt.
// Scrubbing never re-runs physics, awards a second record, or plays skipped sounds.
const replayState = { paused: false, rate: 1, focus: -1, chain: null };
const playbackEnd = () => result.end + 0.35;
function seconds(value) {
  return Math.max(0, value).toFixed(1).replace('.', ',') + ' s';
}
function resetPlayback() {
  replayState.paused = false;
  replayState.rate = 1;
  clearFocus();
}
function clearFocus() {
  replayState.focus = -1;
  replayState.chain = null;
}
function updateTransport() {
  const { paused, rate } = replayState;
  const label = paused ? 'Abspielen' : 'Pause';
  $('hold').innerHTML =
    '<svg viewBox="0 0 24 24"><path style="fill:currentColor" d="' +
    (paused ? 'M7 4L20 12L7 20Z' : 'M6 4H9V20H6ZM15 4H18V20H15Z') +
    '"/></svg>';
  $('hold').title = label;
  $('hold').ariaLabel = label;
  $('rate').textContent = String(rate).replace('.', ',') + '×';
  $('rate').ariaLabel = 'Tempo ' + $('rate').textContent + ' ändern';
  syncTime();
}
function syncTime() {
  const fraction = clamp(elapsed / playbackEnd(), 0, 1);
  $('seek').value = Math.round(fraction * 1000);
  $('seek').style.setProperty('--played', fraction * 100 + '%');
  const value = seconds(min(elapsed, result.end));
  if ($('timeLabel').value !== value) {
    $('timeLabel').value = value;
    $('seek').setAttribute('aria-valuetext', value + ' von ' + seconds(result.end));
  }
}
function markContacts() {
  let ticks = '';
  const tick = (at, id) =>
    '<span style="left:' + (100 * at) / playbackEnd() + '%;color:' + ink(colors[id]) + '"></span>';
  result.runs.forEach((v, i) => {
    if (v) ticks += tick(v.time, i ? level.nodes[i][2] || 1 : 0);
  });
  result.first.forEach((v) => (ticks += tick(v.time, 3)));
  $('contacts').innerHTML = ticks;
}
function beginPlayback(rate = 1) {
  holdTime();
  resetPlayback();
  replayState.rate = rate;
  mode = 'run';
  elapsed = -0.001;
  guide = false;
  boardMessage('');
  $('tip').textContent = 'Jede Qualle gibt den ganzen Strich weiter.';
  markContacts();
  buttons();
  updateTransport();
}
function run() {
  // Stop at release. Computing all contacts on a slower device must cost no time.
  holdTime();
  result = simulate(level, path);
  releaseTimer(result.win);
  displayTimer();
  result.miss = findMiss(level, result);
  const distanceDrawn = lengthOf(path);
  updateMeter(max(0, level.limit - distanceDrawn));
  // Persist a valid solve immediately, even if the tab closes during the swim.
  if (result.win) {
    const len = Math.round(distanceDrawn);
    recordWin(len, index >= 0 && (!best[index] || best[index].len > len));
  }
  beginPlayback();
}
function togglePlayback() {
  if (mode !== 'run') return;
  replayState.paused = !replayState.paused;
  if (!replayState.paused && elapsed >= playbackEnd() - 0.001) return finish();
  clearFocus();
  boardMessage(replayState.paused ? 'Pause · Tippe auf eine Qualle' : '');
  updateTransport();
}
function scrub(t) {
  if (mode !== 'run') return;
  elapsed = clamp(t, 0, playbackEnd());
  replayState.paused = true;
  clearFocus();
  boardMessage('');
  updateTransport();
}
function stepContact(sign) {
  const times = [
    0,
    ...result.runs.filter(Boolean).map((r) => r.time),
    ...result.partial.filter(Number.isFinite),
    playbackEnd(),
  ];
  const sorted = times.sort((a, b) => sign * (a - b));
  const next = sorted.find((t) => sign * (t - elapsed) > 0.001);
  scrub(next ?? (sign > 0 ? playbackEnd() : 0));
}
function advance(dt) {
  if (replayState.paused) return;
  const prev = elapsed;
  elapsed += dt * replayState.rate;
  result.runs.forEach((v, i) => {
    if (!v) return;
    if (v.time > prev && v.time <= elapsed)
      note(v.gen, panAt(level.nodes[i]), i ? level.nodes[i][2] || 1 : 0);
    if (isFinite(v.crash) && v.end > prev && v.end <= elapsed)
      voice(122, 0.07, 0.5, 0, 0.4, panAt(v.route.at(-1)));
  });
  result.first.forEach((v, i) => {
    if (v.time > prev && v.time <= elapsed) voice(440, 0.065, 0.75, 0, 1.12, panAt(level.nodes[i]));
  });
  if (elapsed >= playbackEnd()) finish();
  else syncTime();
}
function missText(m) {
  if (!m) return levelTip();
  if (m.one) return 'Gelb hat einen Kontakt. Eine zweite Qualle muss es ebenfalls berühren.';
  if (m.blocked === 'rock') return 'Der Seeigel blockiert die Spur. Führe sie in einem Bogen vorbei.';
  if (m.blocked === 'edge') return 'Die Spur endet am Rand. Lenke sie weiter ins Riff.';
  if (m.gap <= 32)
    return (
      'Fast da! Noch ' +
      m.gap +
      (m.gap === 1 ? ' Einheit' : ' Einheiten') +
      ' bis zum markierten Kontakt.'
    );
  return levelTip();
}
function finish() {
  const first = !result.settled;
  mode = 'done';
  elapsed = playbackEnd();
  resetPlayback();
  result.finishedAt = first ? clock : -100;
  result.settled = true;
  const len = Math.round(lengthOf(path));
  if (first) previousStroke = result.win ? null : path;
  if (result.win) {
    const record = first && lastResult?.record;
    boardMessage('Alle wach · ' + result.count + ' Stimmen');
    $('tip').textContent =
      'Strichlänge ' +
      len +
      (index < 0 ? '' : record ? '  ·  Persönlicher Bestwert' : '  ·  Bestwert ' + best[index].len);
    if (first) [220, 293.66, 369.99, 440, 659.26].forEach((f, i) => voice(f, 0.086, 4, i * 0.13));
  } else {
    const left = level.nodes.length - result.count;
    boardMessage(left === 1 ? 'Eine Qualle schläft noch.' : left + ' Quallen schlafen noch.');
    $('tip').textContent = missText(result.miss);
    if (first) voice(196, 0.07, 1.6, 0, 0.75);
  }
  $('score').textContent = result.count + ' / ' + level.nodes.length;
  buttons();
  if (first && result.win) showResult();
  else resumeTime();
}
function inspectNode(i) {
  const type = level.nodes[i][2] || 1;
  const description = [
    '',
    'Blau kopiert den Strich.',
    'Violett dreht ihn um 90° nach rechts.',
    'Gelb braucht zwei verschiedene Quallen.',
    vertical ? 'Rosa tauscht oben und unten.' : 'Rosa tauscht links und rechts.',
    'Mint dreht ihn um 90° nach links.',
    'Eisblau liest den Strich rückwärts.',
  ][type];
  if (mode === 'idle') {
    replayState.focus = i;
    boardMessage(description);
    return;
  }
  if (mode === 'done') beginPlayback(0.5);
  if (mode !== 'run') return;
  const event = result.runs[i],
    one = result.first[i],
    miss = !event && findMiss(level, result, i);
  scrub(event ? event.time : playbackEnd());
  const chain = new Set();
  function visit(k) {
    if (k < 0 || chain.has(k)) return;
    chain.add(k);
    if (result.runs[k]) visit(result.runs[k].parent);
    if (result.first[k]) visit(result.first[k].parent);
  }
  visit(i);
  if (miss) visit(miss.parent);
  replayState.focus = i;
  replayState.chain = chain;
  const text = event
    ? ['', 'Kopie', 'Vierteldrehung', 'Zweiter Kontakt', 'Spiegelung', 'Linksdrehung', 'Rücklauf'][
        type
      ] +
      ' · ' +
      seconds(event.time)
    : one
      ? 'Gelb · Nur eine Berührung'
      : miss?.blocked === 'rock'
        ? 'Vom Seeigel gestoppt'
        : miss?.gap <= 32
          ? 'Noch ' + miss.gap + ' bis zum Kontakt'
          : 'Ohne Kontakt';
  boardMessage(text);
}
$('hold').onclick = togglePlayback;
$('rate').onclick = () => {
  replayState.rate = replayState.rate === 1 ? 2 : replayState.rate === 2 ? 0.5 : 1;
  updateTransport();
};
$('seek').oninput = () => scrub((+$('seek').value / 1000) * playbackEnd());
$('skip').onclick = finish;
$('replay').onclick = () => beginPlayback(0.5);
function replayRecord(i, entry) {
  enter(i);
  path = entry.path;
  result = simulate(level, path);
  result.settled = true;
  round.finished = true;
  round.started = !!entry.cs;
  round.untimed = !entry.cs;
  round.ms = (entry.cs || 0) * 10;
  displayTimer();
  lastResult = {
    entry,
    rank: null,
    medal: entry.cs ? grade(i, entry.cs) : 0,
    record: false,
    previous: fastest(i)?.cs,
    rewards: [],
    saved: true,
  };
  updateMeter(level.limit - lengthOf(path));
  beginPlayback(0.5);
}
