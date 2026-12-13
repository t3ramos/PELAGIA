// A genome is a sequence of headings, sampled at equal arc-length intervals.
// Each pulse advances the swimmer by one fraction of that sequence.
const GENES = 40,
  STEP = 1 / 60,
  GOAL = 10,
  period = 90;
function encode(route) {
  const len = lengthOf(route);
  let prev = route[0],
    angles = [];
  for (let i = 1; i <= GENES; i++) {
    const p = cut(route, (len * i) / GENES).at(-1);
    angles.push(Math.atan2(p[1] - prev[1], p[0] - prev[0]));
    prev = p;
  }
  return angles;
}
function express(genes) {
  let p = [[0, 0]];
  for (let a of genes) {
    const [x, y] = p.at(-1);
    p.push([x + 6 * Math.cos(a), y + 6 * Math.sin(a)]);
  }
  return p;
}
function newSea(seed, notify = () => {}) {
  let random = randomStream(seed);
  let ocean = {
    ticks: 0,
    time: 0,
    animals: [],
    food: [],
    peak: 0,
    record: null,
    offspring: 0,
    mixes: 0,
    draws: 0,
    ink: 3,
    serial: 0,
    age: 0,
    history: [],
    notify,
    random,
  };
  for (let i = 0; i < 57; i++) feed(ocean);
  return ocean;
}
function feed(o) {
  let f = o.random,
    age = o.age,
    x = f() * W,
    y = f() * H;
  if (age === 1 && f() < 0.82) {
    let group = Math.floor(f() * 3),
      a = f() * TAU,
      r = Math.sqrt(f()) * 106;
    x = 185 + group * 365 + Math.cos(a) * r;
    y = H / 2 + 142 * Math.sin(group * 2 + o.time * 0.21) + Math.sin(a) * r;
  }
  if (age === 2 && f() < 0.8) {
    y = H / 2 + (f() - 0.5) * 95 + 194 * Math.sin(x * 0.007 + o.time * 0.24);
  }
  o.food.push({ x, y, v: f() * TAU, born: o.time });
}
function hatch(o, x, y, genes, id, parent = null, mate = null, split = null) {
  if (o.animals.length >= 55) o.animals.shift();
  let entry = {
    genes,
    id,
    split: mate ? split : null,
    gen: parent ? parent.gen + 1 : 1,
    serial: ++o.serial,
    parent: parent?.entry,
    mate: mate ? { genes: mate.genes, id: mate.id, gen: mate.gen } : null,
    hybrid: !!mate || !!parent?.entry.hybrid,
    at: o.time,
  };
  const a = {
    x,
    y,
    genes,
    id,
    entry,
    gen: entry.gen,
    age: 0,
    life: parent ? 8 : 16,
    fed: 0,
    trail: [],
    mate: null,
    lock: 0,
    angle: genes[0],
  };
  o.animals.push(a);
  if (!o.record || entry.gen > o.record.gen) o.record = entry;
  o.peak = Math.max(o.peak, o.animals.length);
  if (entry.hybrid && (!o.hybrid || entry.gen > o.hybrid.gen)) o.hybrid = entry;
  if (parent) {
    o.offspring++;
    if (mate) {
      o.mixes++;
      o.lastMix = entry;
    }
  }
  o.notify(mate ? 'cross' : parent ? 'birth' : 'seed', a);
  return a;
}
function seedLife(o, route) {
  if (o.ink < 1 || route.length < 2 || lengthOf(route) < 20) return;
  let genes = encode(route),
    id = [0, 1, 2, 3, 4][o.draws++ % 5];
  o.ink--;
  hatch(o, ...route[0], genes, id);
}
function child(o, a) {
  let f = o.random,
    m = a.mate,
    split = 13 + Math.floor(f() * 14),
    turn = (f() - 0.5) * 1.02,
    mut = (f() - 0.5) * 0.49;
  const genes = a.genes.map(
    (angle, i) => (m && i >= split ? m.genes[i] : angle) + turn + mut * Math.sin(i * 0.157)
  );
  hatch(o, a.x, a.y, genes, m && split < 20 ? m.id : a.id, a, m, split);
  a.mate = null;
  a.fed = 0;
  a.life -= 5;
}
function evolve(o) {
  // Count whole simulation steps. Adding 1/60 repeatedly used to leave the last
  // step a few picoseconds short of 90 s, delaying the final tide and summary.
  const dt = STEP;
  o.time = ++o.ticks * dt;
  o.age = Math.floor(o.time / 30) % 3;
  let f = o.random;
  o.ink = Math.min(3, o.ink + dt / 7);
  if (o.food.length < 95 && f() < dt * [3.2, 4.2, 5.2][o.age]) feed(o);
  o.food = o.food.filter((p) => o.time - p.born < 19);
  for (let p of o.food) {
    p.x = (W + p.x + dt * (6 + 9 * Math.sin(p.v + o.time * 0.32))) % W;
    p.y = (H + p.y + dt * 9 * Math.cos(p.v - o.time * 0.38)) % H;
  }
  const list = o.animals.slice();
  for (let a of list) {
    a.age += dt;
    a.life -= dt;
    a.lock -= dt;
    const phase = a.age * 15,
      a0 = a.genes[Math.floor(phase) % GENES];
    // Interpolate only the visible heading. The centre follows the recorded genes.
    const turn = a0 - a.angle;
    a.angle += Math.atan2(Math.sin(turn), Math.cos(turn)) * 0.29;
    a.x += Math.cos(a0) * dt * 90;
    a.y += Math.sin(a0) * dt * 90;
    if (a.x < 0 || a.x >= W || a.y < 0 || a.y >= H) {
      a.x = (a.x + W) % W;
      a.y = (a.y + H) % H;
      a.trail = [];
    }
    if (Math.floor(a.age * 60) % 2 === 0) {
      a.trail.push([a.x, a.y]);
      if (a.trail.length > 81) a.trail.shift();
    }
    for (let i = o.food.length - 1; i >= 0; i--) {
      let p = o.food[i];
      if ((p.x - a.x) ** 2 + (p.y - a.y) ** 2 < 21 ** 2) {
        o.food.splice(i, 1);
        a.life = Math.min(a.life + 3, 17);
        a.fed++;
        o.notify('eat', a);
        if (a.fed >= 2) child(o, a);
      }
    }
    if (a.lock <= 0)
      for (let b of list) {
        if (b === a || a.id === b.id || b.lock > 0 || a.age < 0.7 || b.age < 0.7) continue;
        if ((a.x - b.x) ** 2 + (a.y - b.y) ** 2 < 36 ** 2) {
          a.mate = b;
          b.mate = a;
          a.lock = b.lock = 3;
          o.notify('pair', a);
          break;
        }
      }
  }
  o.animals = o.animals.filter((a) => a.life > 0 && a.age < 29);
  if (o.history.length < Math.min(period, Math.floor(o.time)))
    o.history.push([o.animals.length, o.record?.gen || 0]);
}
