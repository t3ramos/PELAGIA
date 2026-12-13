// The downloadable build also works in a file:// tab or a browser without storage.
// Keep the original three keys so that opening the update in place retains progress.
let storageAvailable = true;
// Include room for 36 shortest paths plus up to five timed gestures per
// campaign and editor layout, even when drawn with a high-frequency stylus.
const saveLimit = 8_000_000;
function readStored(name, fallback = null) {
  let text;
  try {
    text = localStorage.getItem(name);
  } catch {
    storageAvailable = false;
    return fallback;
  }
  if (!text || text.length > saveLimit) return fallback;
  try {
    return JSON.parse(text);
  } catch {
    return fallback;
  }
}
function saveStored(name, value) {
  try {
    localStorage.setItem(name, JSON.stringify(value));
    return true;
  } catch {
    storageAvailable = false;
    return false;
  }
}
const defaultOptions = {
  muted: false,
  ambient: 55,
  effects: 75,
  calm: matchMedia('(prefers-reduced-motion: reduce)').matches,
  contrast: false,
  points: false,
  ghost: false,
};
function readOptions(raw) {
  const prefs = { ...defaultOptions };
  if (raw)
    for (const [key, value] of Object.entries(defaultOptions)) {
      const v = raw[key];
      if (
        typeof value === 'boolean' ? typeof v === 'boolean' : Number.isInteger(v) && v >= 0 && v <= 100
      )
        prefs[key] = v;
    }
  return prefs;
}
const options = readOptions(readStored('pelagiaOptions'));
function saveOptions() {
  saveStored('pelagiaOptions', options);
}
function validGenes(genes) {
  return (
    Array.isArray(genes) &&
    genes.length === GENES &&
    genes.every((n) => Number.isFinite(n) && Math.abs(n) < 10000)
  );
}
function validateReef(raw) {
  if (!raw || !Array.isArray(raw.nodes) || !Array.isArray(raw.rocks)) return null;
  const { nodes, rocks } = raw;
  if (!nodes.length || nodes.length + rocks.length > 40) return null;
  const objects = [...nodes, ...rocks];
  for (let i = 0; i < objects.length; i++) {
    const p = objects[i],
      rock = i >= nodes.length;
    if (!Array.isArray(p) || p.length !== (i ? 3 : 2) || !p.every(Number.isInteger)) return null;
    if (p[0] < 50 || p[0] > W - 50 || p[1] < 50 || p[1] > H - 50) return null;
    if (i && !(rock ? [40] : [1, 2, 3, 4, 5, 6]).includes(p[2])) return null;
    for (let j = 0; j < i; j++) {
      if (distance(p, objects[j]) < (j >= nodes.length ? 88 : rock ? 84 : 65)) return null;
    }
  }
  return dive('Mein Riff', 'Wecke alle mit einem einzigen Strich.', 480, nodes, [], rocks);
}
function validateRecord(i, entry) {
  return validateGesture(dives[i], entry);
}
function validateGesture(d, entry) {
  const route = entry?.path;
  if (!d || !Array.isArray(route) || route.length < 2 || route.length > 512) return null;
  if (!route.every((p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite))) return null;
  const len = lengthOf(route);
  if (
    route[0][0] !== 0 ||
    route[0][1] !== 0 ||
    len < 14 ||
    len > d.limit + 0.001 ||
    !simulate(d, route).win
  )
    return null;
  return { path: route, len: Math.round(len) };
}
function validateArchive(raw, strict = false) {
  const records = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return strict ? null : records;
  for (const [key, value] of Object.entries(raw)) {
    const record = /^(0|[1-9][0-9]?)$/.test(key) && validateRecord(+key, value);
    if (!record) {
      if (strict) return null;
      continue;
    }
    records[key] = record;
  }
  return records;
}
let best = validateArchive(readStored('pelagia'));
let draft = validateReef(readStored('reef'));
let kept = readStored('pelagiaSeed');
if (!validGenes(kept)) kept = null;
const savedHigh = readStored('pelagiaHybrid');
let highTide = Number.isInteger(savedHigh) && savedHigh > 0 && savedHigh < 1e6 ? savedHigh : 0;
function persist() {
  saveStored('pelagia', best);
  if (draft) saveStored('reef', draft);
}
function saveSeed(genes) {
  kept = genes;
  saveStored('pelagiaSeed', kept);
}
function saveHigh(gen) {
  if (gen > highTide) {
    highTide = gen;
    saveStored('pelagiaHybrid', gen);
  }
}
function exportSave() {
  return {
    game: 'PELAGIA',
    version: 1,
    records: best,
    reef: draft ? { nodes: draft.nodes, rocks: draft.rocks } : null,
    seed: kept,
    hybrid: highTide,
    logbook,
  };
}
function parseSave(json) {
  if (json.length > saveLimit) throw Error('size');
  const data = JSON.parse(json);
  if (data?.game !== 'PELAGIA' || data.version !== 1) throw Error('version');
  const records = validateArchive(data.records, true),
    reef = validateReef(data.reef);
  if (
    !records ||
    (data.reef !== null && !reef) ||
    (data.seed !== null && !validGenes(data.seed)) ||
    !Number.isInteger(data.hybrid) ||
    data.hybrid < 0 ||
    data.hybrid >= 1e6
  )
    throw Error('data');
  const log = cleanLog(data.logbook, true);
  if (!log) throw Error('log');
  return { records, reef, seed: data.seed, hybrid: data.hybrid, log };
}
function importSave(data, useReef, useSeed) {
  for (const [i, entry] of Object.entries(data.records)) {
    if (!best[i] || best[i].len > entry.len) best[i] = entry;
  }
  combineLog(data.log);
  saveHigh(data.hybrid);
  if (useReef && data.reef) rememberReef(data.reef);
  if (useSeed && data.seed) saveSeed(data.seed);
  persist();
}
