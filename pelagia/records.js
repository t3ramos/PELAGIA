// Centiseconds are stored and compared as integers. Gold and silver limits are
// inclusive. Finishing a dive always earns at least bronze, even with a guide.
const medalTargets = [
  [100, 300],
  [170, 550],
  [205, 620],
  [110, 345],
  [110, 365],
  [115, 400],
  [180, 610],
  [190, 620],
  [195, 680],
  [190, 630],
  [225, 700],
  [240, 800],
  [110, 350],
  [125, 430],
  [205, 630],
  [255, 760],
  [225, 690],
  [130, 460],
  [235, 730],
  [260, 810],
  [210, 660],
  [195, 640],
  [215, 680],
  [270, 840],
  [190, 620],
  [230, 730],
  [210, 630],
  [285, 860],
  [270, 850],
  [280, 900],
  [305, 935],
  [275, 875],
  [325, 960],
  [270, 850],
  [290, 905],
  [305, 950],
];
const medalNames = ['Offen', 'Bronze', 'Silber', 'Gold'];
const reefCapacity = 12;
function goals(i) {
  if (i >= 0) return medalTargets[i];
  // Personal layouts have no authored solution. Account for the number of
  // targets, special transformations and obstacles when setting the pace.
  const special = draft.nodes.filter((p) => p[2] > 1).length;
  const gold = min(520, 100 + 10 * (draft.nodes.length - 2) + 15 * (draft.rocks.length + special));
  return [gold, 3 * gold];
}
function grade(i, cs) {
  const [gold, silver] = goals(i);
  return cs <= gold ? 3 : cs <= silver ? 2 : 1;
}
function timeText(cs) {
  const mins = Math.floor(cs / 6000),
    seconds = Math.floor(cs / 100) % 60;
  return (
    (mins ? mins + ':' + formatCount(seconds) : seconds) +
    ',' +
    formatCount(cs % 100) +
    (mins ? '' : ' s')
  );
}
function cleanRuns(d, entries, strict) {
  if (!Array.isArray(entries) || entries.length > 5) return strict ? null : [];
  const cleaned = [];
  for (const e of entries) {
    const valid =
      Number.isInteger(e?.cs) &&
      e.cs >= 1 &&
      e.cs < 1e9 &&
      Number.isInteger(e.tries) &&
      e.tries > 0 &&
      e.tries < 1e6 &&
      (!strict || typeof e.assisted === 'boolean') &&
      validateGesture(d, e);
    if (!valid) {
      if (strict) return null;
      continue;
    }
    cleaned.push({ ...valid, cs: e.cs, tries: e.tries, assisted: !!e.assisted });
  }
  return cleaned.sort(compareRuns);
}
function reefKey(d) {
  return JSON.stringify([d.nodes, d.rocks]);
}
function cleanLog(raw, strict = false) {
  const out = {
    times: {},
    custom: [],
    seen: [],
    quiz: [],
    craft: false,
    craftGold: false,
    form: 0,
    tint: 0,
  };
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return strict ? null : out;
  if (
    strict &&
    (!raw.times ||
      typeof raw.times !== 'object' ||
      Array.isArray(raw.times) ||
      !Array.isArray(raw.seen) ||
      !Array.isArray(raw.quiz) ||
      typeof raw.craft !== 'boolean')
  )
    return null;
  const ids = (v) =>
    Array.isArray(v)
      ? [...new Set(v.filter((x) => Number.isInteger(x) && x >= 0 && x < reefs.length))]
      : [];
  out.seen = ids(raw.seen);
  out.quiz = ids(raw.quiz);
  if (
    strict &&
    (out.seen.length !== raw.seen.length ||
      out.quiz.length !== raw.quiz.length ||
      !Number.isInteger(raw.form) ||
      !Number.isInteger(raw.tint) ||
      raw.form < 0 ||
      raw.form >= forms.length ||
      raw.tint < 0 ||
      raw.tint >= tintNames.length)
  )
    return null;
  out.craft = raw.craft === true;
  out.craftGold = out.craft && raw.craftGold === true;
  for (const k of ['form', 'tint'])
    if (Number.isInteger(raw[k]) && raw[k] >= 0 && raw[k] < 20) out[k] = raw[k];
  if (raw.times && typeof raw.times === 'object') {
    for (const [key, entries] of Object.entries(raw.times)) {
      const i = +key;
      if (String(i) !== key || !Number.isInteger(i) || i < 0 || i >= dives.length) {
        if (strict) return null;
        continue;
      }
      const times = cleanRuns(dives[i], entries, strict);
      if (!times) return null;
      if (times.length) out.times[i] = times;
    }
  }
  if (raw.custom !== undefined) {
    if (!Array.isArray(raw.custom) || raw.custom.length > reefCapacity) return strict ? null : out;
    for (const entry of raw.custom) {
      const d = validateReef(entry);
      const times = d && d.nodes.length > 1 && cleanRuns(d, entry.times, strict);
      if (!times?.length || out.custom.some((a) => reefKey(a) === reefKey(d))) {
        if (strict) return null;
        continue;
      }
      out.custom.push({ nodes: d.nodes, rocks: d.rocks, times });
    }
  }
  return out;
}
function compareRuns(a, b) {
  return a.cs - b.cs || a.tries - b.tries || a.len - b.len;
}
const logbook = cleanLog(readStored('pelagiaLog'));
function saveLog() {
  saveStored('pelagiaLog', logbook);
}
function timesFor(i, d = draft, write = false) {
  if (i >= 0) {
    if (write) logbook.times[i] ??= [];
    return logbook.times[i] || [];
  }
  const key = reefKey(d),
    pos = logbook.custom.findIndex((a) => reefKey(a) === key);
  if (!write) return logbook.custom[pos]?.times || [];
  const board =
    pos < 0 ? { nodes: d.nodes, rocks: d.rocks, times: [] } : logbook.custom.splice(pos, 1)[0];
  logbook.custom.unshift(board);
  if (logbook.custom.length > reefCapacity) logbook.custom.pop();
  return board.times;
}
function addTime(entries, entry) {
  entries.push(entry);
  entries.sort(compareRuns);
  entries.length = min(5, entries.length);
  const rank = entries.indexOf(entry);
  return rank < 0 ? null : rank + 1;
}
// Fresh and decoded records can have a different object key order. Preserve
// legitimate ties, while making repeated imports of the same backup idempotent.
function runKey(e) {
  return JSON.stringify([e.cs, e.len, e.tries, e.assisted, e.path]);
}
function mergeTimes(list, imported) {
  const existing = new Map();
  for (const e of list) {
    const k = runKey(e);
    existing.set(k, (existing.get(k) || 0) + 1);
  }
  for (const e of imported) {
    const k = runKey(e);
    if (existing.get(k) > 0) existing.set(k, existing.get(k) - 1);
    else addTime(list, e);
  }
}
function combineLog(other) {
  if (!other) return;
  for (const key of ['seen', 'quiz']) logbook[key] = [...new Set([...logbook[key], ...other[key]])];
  logbook.craft = logbook.craft || other.craft;
  logbook.craftGold = logbook.craftGold || other.craftGold;
  for (const [i, entries] of Object.entries(other.times)) {
    mergeTimes(timesFor(+i, null, true), entries);
    for (const e of entries) {
      if (!best[i] || best[i].len > e.len) best[i] = { path: e.path, len: e.len };
    }
  }
  for (const d of other.custom.slice().reverse()) mergeTimes(timesFor(-1, d, true), d.times);
  saveLog();
}
function fastest(i) {
  return timesFor(i)[0];
}
function bestGrade(i) {
  return fastest(i) ? grade(i, fastest(i).cs) : 0;
}
function medalTotals(start = 0, count = dives.length) {
  const totals = [0, 0, 0, 0];
  for (let i = start; i < start + count; i++) totals[bestGrade(i)]++;
  return totals;
}
// Active player time starts at the first contact with the source. It includes
// thinking between misses. Automatic playback, modal dialogs and hidden tabs stop it.
let round,
  lastResult = null;
function resetTimer() {
  round = { ms: 0, since: null, started: false, finished: false, tries: 0, assisted: false };
  lastResult = null;
  displayTimer();
}
function timingAllowed() {
  return (
    round?.started &&
    !round.finished &&
    mode !== 'run' &&
    mode !== 'home' &&
    mode !== 'edit' &&
    mode !== 'lab' &&
    !modal.open &&
    !document.hidden
  );
}
function holdTime(now = performance.now()) {
  if (round && round.since !== null) {
    round.ms += max(0, now - round.since);
    round.since = null;
  }
}
function resumeTime(now = performance.now()) {
  if (timingAllowed() && round.since === null) round.since = now;
}
function startTimer() {
  if (!round || round.finished) resetTimer();
  round.started = true;
  if (guide) round.assisted = true;
  resumeTime();
}
function readTime() {
  if (!round) return 0;
  const running = round.since === null ? 0 : max(0, performance.now() - round.since);
  return Math.round((round.ms + running) / 10);
}
function releaseTimer(win) {
  holdTime();
  if (!round?.started || round.finished) return;
  round.tries++;
  if (win) round.finished = true;
}
function displayTimer() {
  if (!round || $('watch').hidden) return;
  const cs = readTime(),
    label = round.untimed ? '–' : timeText(cs);
  if ($('elapsed').textContent !== label) $('elapsed').textContent = label;
  const rank = round.started ? grade(index, cs) : 0;
  if ($('watch').dataset.grade !== String(rank)) $('watch').dataset.grade = rank;
}
function recordWin(len, record) {
  const old = fastest(index),
    earnedBefore = unlockedIds();
  if (index >= 0 && record) {
    best[index] = { len, path };
    persist();
  }
  if (index === -1) logbook.craft = true;
  const cs = round?.started ? max(1, readTime()) : null;
  const entry = { cs, len, path, tries: max(1, round?.tries || 0), assisted: !!round?.assisted };
  let rank = null,
    medal = 0;
  if (cs !== null) {
    rank = addTime(timesFor(index, draft, true), entry);
    medal = grade(index, cs);
    if (index < 0 && medal === 3) logbook.craftGold = true;
  }
  if (round) {
    round.finished = true;
    if (cs) round.ms = cs * 10;
  }
  saveLog();
  displayTimer();
  const rewards = newUnlocks(earnedBefore);
  lastResult = {
    entry,
    rank,
    medal,
    previous: old?.cs || null,
    record,
    newTime: !!cs && (!old || cs < old.cs),
    rewards,
  };
  return lastResult;
}
document.addEventListener('visibilitychange', () => (document.hidden ? holdTime() : resumeTime()));
modal.addEventListener('close', () => {
  if (!modal.open) resumeTime();
});
