// Shared by the game and by the browser-free simulation tests.
const TAU = Math.PI * 2,
  { sin, cos, hypot, abs, min, max, sqrt } = Math;
function randomStream(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
const W = 1100,
  H = 580,
  reach = 36,
  speed = 223;
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function lengthOf(path) {
  return path.slice(1).reduce((v, p, i) => v + distance(path[i], p), 0);
}
function cut(path, len) {
  let out = [path[0]];
  for (let i = 1; i < path.length; i++) {
    let a = path[i - 1],
      b = path[i],
      d = distance(a, b);
    if (d > len) {
      out.push(a.map((x, k) => x + (len * (b[k] - x)) / d));
      break;
    }
    out.push(b);
    len -= d;
  }
  return out;
}
function hit(path, [x, y], radius) {
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    const [u, v] = path[i - 1],
      dx = path[i][0] - u,
      dy = path[i][1] - v,
      l = Math.hypot(dx, dy);
    if (!l) continue;
    const h = ((x - u) * dx + (y - v) * dy) / l,
      k = radius ** 2 - ((x - u) * dy - (y - v) * dx) ** 2 / l ** 2;
    if (k >= 0 && h + Math.sqrt(k) >= 0 && h - Math.sqrt(k) <= l)
      return total + Math.max(0, h - Math.sqrt(k));
    total += l;
  }
  return Infinity;
}
// Distance along an already clipped route. Used by both the live swimmer and replay.
function pointAt(points, position) {
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i],
      d = distance(a, b);
    if (d && position <= d) {
      const f = Math.max(0, position) / d;
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    }
    position -= d;
  }
  return points.at(-1);
}
function closestPoint(points, target) {
  let point = points[0],
    dist = distance(point, target),
    along = 0,
    passed = 0;
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1],
      u = points[i][0] - x,
      v = points[i][1] - y,
      d = u * u + v * v;
    if (!d) continue;
    const f = Math.min(1, Math.max(0, ((target[0] - x) * u + (target[1] - y) * v) / d));
    const q = [x + u * f, y + v * f],
      gap = distance(target, q);
    if (gap < dist) {
      dist = gap;
      point = q;
      along = passed + Math.sqrt(d) * f;
    }
    passed += Math.sqrt(d);
  }
  return { dist, point, along };
}
// The first obstacle stops only this swimmer. A child always receives the entire gesture.
function clipRoute(local, [x, y], rocks = []) {
  const full = local.map(([u, v]) => [x + u, y + v]);
  let route = full,
    block = null;
  for (let j = 1; j < full.length; j++) {
    const [u, v] = full[j];
    if (u >= 0 && u <= W && v >= 0 && v <= H) continue;
    const [a, b] = full[j - 1];
    const f = Math.min(
      u < 0 ? a / (a - u) : u > W ? (W - a) / (u - a) : 1,
      v < 0 ? b / (b - v) : v > H ? (H - b) / (v - b) : 1
    );
    route = full.slice(0, j);
    route.push([a + f * (u - a), b + f * (v - b)]);
    block = 'edge';
    break;
  }
  const crash = Math.min(...rocks.map((p) => hit(route, p, p[2] + 9)));
  if (Number.isFinite(crash)) {
    route = cut(route, crash);
    block = 'rock';
  }
  return { route, full, crash, block, length: lengthOf(route) };
}
function inherit(shape, type) {
  if (type === 2) return shape.map(([u, v]) => [-v, u]);
  if (type === 4) return shape.map(([u, v]) => [-u, v]);
  if (type === 5) return shape.map(([u, v]) => [v, -u]);
  if (type === 6) {
    const [x, y] = shape.at(-1);
    return shape
      .slice()
      .reverse()
      .map(([u, v]) => [u - x, v - y]);
  }
  return shape;
}
// Process contacts in time order. Ties use target, then parent index for reproducible replay.
function simulate(level, path) {
  const { nodes, rocks = [] } = level,
    runs = Array(nodes.length).fill(null),
    partial = [],
    first = [];
  const queue = [{ i: 0, time: 0, shape: path, parent: -1, from: null }];
  while (queue.length) {
    queue.sort((a, b) => b.time - a.time || b.i - a.i || b.parent - a.parent);
    const { i, time, shape, parent, from } = queue.pop();
    if (runs[i]) continue;
    const type = nodes[i][2];
    if (type === 3) {
      if (partial[i] === undefined) {
        partial[i] = time;
        first[i] = { time, parent, from };
        continue;
      }
      if (parent === first[i].parent) continue;
    }
    const local = inherit(shape, type);
    const trace = clipRoute(local, nodes[i], rocks);
    runs[i] = {
      ...trace,
      time,
      parent,
      from,
      end: time + trace.length / speed,
      gen: i ? runs[parent].gen + 1 : 0,
    };
    nodes.forEach((p, j) => {
      if (i === j || runs[j]) return;
      const d = hit(trace.route, p, reach);
      if (Number.isFinite(d))
        queue.push({
          i: j,
          time: time + d / speed + 0.085,
          shape: local,
          parent: i,
          from: pointAt(trace.route, d),
        });
    });
  }
  const alive = runs.filter(Boolean);
  return {
    runs,
    partial,
    first,
    count: alive.length,
    win: alive.length === nodes.length,
    end: Math.max(...alive.map((r) => r.end), ...partial.filter(Number.isFinite)),
    last: Math.max(...alive.map((r) => r.time)),
  };
}
// Explain the actual missed contact. Only consider a blockage causal when the uncut
// gesture would have touched the sleeping creature beyond that obstacle.
function findMiss(level, result, only = -1) {
  let closest = null,
    rank = Infinity;
  level.nodes.forEach((node, i) => {
    if (result.runs[i] || (only !== -1 && only !== i)) return;
    const one = result.first[i];
    result.runs.forEach((run, parent) => {
      if (!run || one?.parent === parent) return;
      const { dist, point, along } = closestPoint(run.route, node);
      const blocked = run.block && Number.isFinite(hit(run.full, node, reach)) ? run.block : null;
      const score = dist - (one ? 400 : 0) - (blocked ? 150 : 0);
      if (score >= rank) return;
      rank = score;
      closest = {
        i,
        parent,
        point,
        along,
        gap: Math.max(1, Math.ceil(dist - reach)),
        blocked,
        one: !!one,
      };
    });
    if (one && !closest)
      closest = { i, parent: one.parent, point: one.from, one: true, blocked: null, gap: 0 };
  });
  return closest;
}
function dive(name, tip, limit, nodes, hint, rocks = []) {
  return { name, tip, limit, nodes, hint: [[0, 0], ...hint], rocks };
}
const dives = [
  dive(
    'Der erste Funke',
    'Zieh von der goldenen Qualle zur ersten blauen und lass los.',
    240,
    [
      [150, 330],
      [350, 310],
      [550, 290],
      [750, 270],
      [950, 250],
    ],
    [[200, -20]]
  ),
  dive(
    'Zwei Arme',
    'Zeichne eine Ecke. Jede berührte Qualle erbt den ganzen Strich.',
    372,
    [
      [250, 450],
      [450, 450],
      [450, 305],
      [650, 450],
      [650, 305],
      [650, 160],
      [850, 305],
      [850, 160],
    ],
    [
      [200, 0],
      [200, -145],
    ]
  ),
  dive(
    'Der stille Schlund',
    'Schwarze Seeigel stoppen die Bewegung. Zeichne einen Bogen.',
    385,
    [
      [115, 300],
      [405, 300],
      [695, 300],
      [985, 300],
    ],
    [
      [75, -80],
      [145, -95],
      [220, -77],
      [290, 0],
    ],
    [
      [260, 300, 51],
      [550, 300, 51],
      [840, 300, 51],
    ]
  ),
  dive(
    'Vierteldrehung',
    'Violett dreht den geerbten Strich um 90° nach rechts.',
    236,
    [
      [215, 185],
      [425, 185],
      [635, 185],
      [845, 185, 2],
      [845, 395, 2],
      [635, 395],
      [425, 395],
      [215, 395],
    ],
    [[210, 0]]
  ),
  dive(
    'Spirale',
    'Jede Drehung zählt weiter. Folge der Spirale von außen nach innen.',
    206,
    [
      [180, 105],
      [360, 105],
      [540, 105],
      [720, 105],
      [900, 105, 2],
      [900, 285],
      [900, 465, 2],
      [720, 465],
      [540, 465],
      [360, 465, 2],
      [360, 285, 2],
      [540, 285],
      [720, 285],
    ],
    [[180, 0]],
    [
      [180, 285, 44],
      [180, 465, 44],
    ]
  ),
  dive(
    'Gegenstrom',
    'Rosa spiegelt den Strich links und rechts. Die Höhe bleibt gleich.',
    242,
    [
      [165, 490],
      [340, 410],
      [515, 330, 4],
      [340, 250],
      [165, 170, 4],
      [340, 90],
    ],
    [[175, -80]]
  ),
  dive(
    'Zickzack',
    'Erst nach unten, dann nach rechts. Was erbt der nächste Schwarm?',
    350,
    [
      [355, 85],
      [355, 210, 4],
      [555, 210],
      [355, 335],
      [555, 335],
      [155, 335],
      [155, 460],
      [355, 460],
      [555, 460],
      [755, 460],
    ],
    [
      [0, 125],
      [200, 125],
    ],
    [
      [555, 87, 37],
      [755, 220, 43],
    ]
  ),
  dive(
    'Zwillinge',
    'Zwei Kreise bedeuten, dass zwei verschiedene Quallen den Ort berühren müssen.',
    380,
    [
      [245, 445],
      [445, 445],
      [445, 290],
      [645, 445],
      [645, 290, 3],
      [645, 135],
      [845, 290],
      [845, 135, 3],
    ],
    [
      [200, 0],
      [200, -155],
    ]
  ),
  dive(
    'Doppelhelix',
    'Ein Strich kann zwei entgegengesetzte Äste wachsen lassen.',
    408,
    [
      [140, 290],
      [305, 208],
      [305, 372],
      [470, 126],
      [470, 290, 3],
      [470, 454],
      [635, 208, 3],
      [635, 372, 3],
      [800, 126],
      [800, 290, 3],
      [800, 454],
      [965, 208, 3],
      [965, 372, 3],
    ],
    [
      [165, -82],
      [165, 82],
    ],
    [
      [140, 100, 35],
      [140, 480, 35],
    ]
  ),
  dive(
    'Die Gabel',
    'Zwei Drehungen, zwei Wege. Lenke beide mit demselben Strich.',
    342,
    [
      [185, 300],
      [370, 300],
      [370, 155, 2],
      [555, 300, 2],
      [555, 155],
      [740, 155],
      [555, 485],
      [700, 485],
      [925, 155],
    ],
    [
      [185, 0],
      [185, -145],
    ],
    [
      [280, 155, 34],
      [393, 470, 40],
    ]
  ),
  dive(
    'Polarnacht',
    'Was geschieht mit dem Bogen, wenn Rosa ihn spiegelt?',
    355,
    [
      [155, 490],
      [350, 390],
      [545, 290],
      [740, 190, 4],
      [545, 90],
    ],
    [
      [20, -108],
      [78, -152],
      [195, -100],
    ],
    [
      [252, 440, 40],
      [447, 340, 40],
      [642, 240, 40],
      [864, 372, 45],
    ]
  ),
  dive(
    'Ursprung',
    'Finde den Strich, der alle Stimmen verbindet.',
    420,
    [
      [130, 300],
      [310, 220],
      [310, 380],
      [490, 140, 2],
      [490, 300, 3],
      [490, 460],
      [670, 220],
      [670, 380],
      [850, 140],
      [850, 300, 3],
      [850, 460],
      [1030, 220, 3],
      [1030, 380, 3],
      [570, 320, 4],
      [615, 500],
      [410, 320],
    ],
    [
      [180, -80],
      [180, 80],
    ],
    [
      [270, 80, 40],
      [745, 80, 40],
      [930, 520, 34],
    ]
  ),
];

// Act II. The mint jelly rotates the whole inherited figure counterclockwise.
dives.push(
  dive(
    'Linksdrehung',
    'Mint dreht deinen Strich um 90° nach links. Verbinde die ersten beiden Quallen.',
    218,
    [
      [160, 465],
      [350, 465],
      [540, 465],
      [730, 465],
      [920, 465, 5],
      [920, 275],
      [920, 85, 5],
      [730, 85],
      [540, 85],
      [350, 85],
      [160, 85],
    ],
    [[190, 0]],
    [
      [350, 275, 45],
      [730, 275, 45],
    ]
  ),
  dive(
    'Der Webstuhl',
    'Eine schräge Gerade kann sich im Wechsel von Mint und Violett durch das Riff weben.',
    212,
    [
      [100, 165],
      [257, 268, 5],
      [360, 111, 2],
      [517, 214],
      [674, 317],
      [831, 420, 5],
      [934, 263, 5],
      [777, 160],
      [620, 57],
    ],
    [[157, 103]],
    [
      [260, 450, 42],
      [485, 387, 38],
      [635, 170, 35],
    ]
  ),
  dive(
    'Beidrehen',
    'Eine Ecke hat zwei Enden. Lass Mint an der zweiten Spitze abbiegen.',
    411,
    [
      [180, 485],
      [385, 485],
      [385, 310, 5],
      [385, 105],
      [210, 105],
      [590, 485],
      [590, 310, 5],
      [590, 105],
      [795, 485],
      [795, 310, 5],
      [795, 105],
      [1000, 310],
    ],
    [
      [205, 0],
      [205, -175],
    ],
    [
      [280, 300, 45],
      [900, 170, 36],
    ]
  ),
  dive(
    'Nadelöhr',
    'Schwinge um den ersten Seeigel. Auf dem Scheitel des Bogens wartet noch eine Qualle.',
    446,
    [
      [225, 465],
      [385, 353],
      [545, 465, 5],
      [545, 145, 5],
      [225, 145, 5],
      [705, 353],
      [1025, 353],
    ],
    [
      [90, -92],
      [160, -112],
      [235, -90],
      [320, 0],
    ],
    [
      [385, 448, 37],
      [545, 314, 35],
      [385, 145, 40],
      [225, 310, 40],
      [850, 353, 44],
    ]
  ),
  dive(
    'Fächer',
    'Triff beide Spitzen des ersten Fächers. Ein grüner Ast kehrt quer in die Mitte zurück.',
    362,
    [
      [140, 365],
      [295, 287, 5],
      [217, 132],
      [373, 132],
      [295, 443],
      [450, 365],
      [450, 521],
      [605, 287, 3],
      [605, 443, 5],
      [683, 288],
      [527, 132],
      [683, 132],
    ],
    [
      [155, -78],
      [155, 78],
    ],
    [
      [120, 197, 36],
      [877, 367, 50],
    ]
  ),
  dive(
    'Zwei Gezeiten',
    'Zwei Rechtsdrehungen kehren die Richtung um. Wie verhält sich Rosa davor?',
    201,
    [
      [150, 502],
      [310, 428],
      [470, 354, 4],
      [310, 280, 2],
      [384, 120, 2],
      [544, 194],
      [704, 268, 5],
      [778, 108, 2],
      [938, 182],
    ],
    [[160, -74]],
    [
      [216, 184, 39],
      [494, 464, 38],
      [858, 366, 52],
    ]
  ),
  dive(
    'Herzschlag',
    'Zwei gleiche Anstiege mit einem Tal dazwischen wecken die gelben Quallen.',
    397,
    [
      [125, 310],
      [305, 310],
      [395, 230, 3],
      [485, 310],
      [575, 230, 3],
      [665, 310],
      [755, 230, 3],
      [845, 310],
      [935, 230, 3],
      [485, 150, 5],
      [665, 150],
      [845, 150],
    ],
    [
      [90, -80],
      [180, 0],
      [270, -80],
    ],
    [
      [215, 327, 35],
      [394, 327, 35],
      [574, 327, 35],
      [754, 327, 35],
      [934, 327, 35],
    ]
  ),
  dive(
    'Doppelschleife',
    'Zeichne drei Seiten eines Rechtecks. Lass die Seite am Start offen.',
    528,
    [
      [185, 436],
      [185, 280],
      [185, 124, 5],
      [367, 280],
      [367, 124],
      [549, 124],
      [367, 436],
      [549, 280, 3],
      [549, 436],
      [731, 124],
      [731, 280, 5],
      [731, 436],
      [913, 280],
      [913, 436],
    ],
    [
      [0, -156],
      [182, -156],
      [182, 0],
    ],
    [
      [275, 362, 34],
      [459, 358, 37],
      [641, 361, 34],
      [822, 361, 37],
    ]
  ),
  dive(
    'Zinnen',
    'Von einer Spitze zur nächsten. Der zweite Schenkel führt auf die Höhe des Starts zurück.',
    389,
    [
      [160, 385],
      [295, 255],
      [430, 385, 5],
      [430, 115],
      [565, 250],
      [700, 115],
      [700, 385],
      [835, 250, 2],
      [970, 385, 2],
    ],
    [
      [135, -130],
      [270, 0],
    ],
    [
      [295, 388, 37],
      [433, 248, 35],
      [700, 252, 37],
      [835, 382, 35],
    ]
  ),
  dive(
    'Blinde Ecke',
    'Richte den ersten Schenkel auf die nahe blaue Qualle. Wo landet die Ecke nach einer Drehung?',
    357,
    [
      [160, 96],
      [160, 225],
      [357, 225, 2],
      [236, 225],
      [228, 422],
      [160, 354],
      [357, 354],
      [554, 483, 5],
      [683, 483],
      [683, 286],
      [812, 286],
    ],
    [
      [0, 129],
      [197, 129],
    ],
    [
      [306, 128, 35],
      [465, 275, 35],
      [609, 198, 36],
      [802, 395, 39],
    ]
  ),
  dive(
    'Druckwelle',
    'Ein kurzer Aufstieg und eine lange Gegenbewegung. Nutze das Spiegelbild am Ende.',
    395,
    [
      [105, 295],
      [270, 202],
      [270, 388],
      [435, 109],
      [435, 295, 3],
      [435, 481],
      [600, 202],
      [600, 388, 3],
      [765, 109],
      [765, 295, 3],
      [765, 481, 4],
      [930, 388],
      [930, 202, 5],
      [837, 57],
    ],
    [
      [165, -93],
      [165, 93],
    ],
    [
      [110, 120, 42],
      [112, 475, 42],
      [670, 99, 33],
    ]
  ),
  dive(
    'Flechtwerk',
    'Spanne ein Dreieck bis zur gelben Spitze. Mehrere Wege treffen sich dort.',
    524,
    [
      [105, 292],
      [260, 222],
      [260, 362],
      [415, 292, 3],
      [415, 152],
      [415, 432],
      [570, 222, 3],
      [570, 362, 3],
      [725, 152, 5],
      [725, 292, 3],
      [725, 432],
      [880, 222, 2],
      [880, 362, 3],
      [1035, 292, 3],
      [570, 82],
      [570, 502],
    ],
    [
      [155, -70],
      [155, 70],
      [310, 0],
    ],
    [
      [260, 92, 36],
      [260, 493, 36],
      [868, 490, 34],
    ]
  )
);

// Act III. Reversing the ordered line changes its first segment as well as its heading.
dives.push(
  dive(
    'Rücklauf',
    'Eisblau liest den Strich vom Ende her. Triff es an der Ecke, bevor du den letzten Schenkel ziehst.',
    425,
    [
      [125, 302],
      [345, 302, 6],
      [345, 132],
      [125, 132],
      [345, 472],
      [565, 472],
      [785, 472],
      [1005, 472],
    ],
    [
      [220, 0],
      [220, 170],
    ],
    [
      [565, 302, 46],
      [785, 302, 46],
    ]
  ),
  dive(
    'Kreuzstrom',
    'Streiche durch die drei Quallen in einer Reihe. Eisblau in der Mitte geht seinen eigenen Weg.',
    382,
    [
      [143, 340],
      [303, 256],
      [303, 340, 6],
      [303, 424],
      [303, 172],
      [143, 256],
      [463, 172],
      [463, 340, 3],
      [463, 508],
      [623, 256, 3],
      [623, 424, 3],
      [783, 340, 3],
      [943, 256],
      [943, 424],
    ],
    [
      [160, -84],
      [160, 84],
    ],
    [
      [450, 78, 32],
      [798, 82, 42],
    ]
  ),
  dive(
    'Eisfenster',
    'Ein breites Dach öffnet den Rückweg zur ersten Spitze.',
    485,
    [
      [165, 437],
      [355, 322, 6],
      [165, 207],
      [545, 437],
      [735, 322, 6],
      [925, 437],
      [545, 207],
      [355, 92],
    ],
    [
      [190, -115],
      [380, 0],
    ],
    [
      [355, 448, 53],
      [355, 201, 38],
      [735, 450, 50],
    ]
  ),
  dive(
    'Der Krebs',
    'Zwei Knicke im Strich. Lass die erste Ecke frei und triff die zweite genau.',
    534,
    [
      [320, 435],
      [460, 250, 6],
      [290, 250],
      [150, 435],
      [630, 250, 2],
      [630, 390],
      [815, 390],
      [815, 530],
      [1000, 530],
    ],
    [
      [140, 0],
      [140, -185],
      [310, -185],
    ],
    [
      [365, 335, 35],
      [544, 375, 37],
      [899, 461, 33],
    ]
  ),
  dive(
    'Eisschollen',
    'Drei gleich lange Schenkel bilden die Kante des Eises. An der zweiten Ecke beginnt der Rücklauf.',
    551,
    [
      [250, 289],
      [397, 372, 5],
      [480, 225],
      [396, 78],
      [544, 289, 6],
      [397, 206],
      [103, 206],
      [691, 372],
      [838, 455],
      [985, 372],
    ],
    [
      [147, 83],
      [294, 0],
      [441, 83],
    ],
    [
      [652, 493, 38],
      [691, 210, 47],
      [842, 300, 35],
    ]
  ),
  dive(
    'Riss',
    'Die Figur endet auf derselben Achse, auf der sie angefangen hat. Zwei Kopien schließen die Lücke.',
    552,
    [
      [470, 208],
      [659, 208, 6],
      [848, 208],
      [848, 73],
      [659, 73],
      [1037, 208],
      [1037, 73],
      [659, 343, 2],
      [659, 532],
      [524, 532],
      [470, 343, 4],
      [281, 343],
      [281, 478],
      [470, 478],
    ],
    [
      [189, 0],
      [189, 135],
      [0, 135],
    ],
    [
      [565, 275, 31],
      [374, 412, 32],
      [759, 142, 32],
    ]
  ),
  dive(
    'Kiemen',
    'Streiche an Eisblau vorbei und zeichne einen langen Steg. Ein kurzer Haken vollendet ihn.',
    615,
    [
      [250, 345],
      [435, 225, 6],
      [340, 295],
      [340, 55],
      [155, 175],
      [435, 465],
      [530, 395],
      [620, 345],
      [715, 275, 3],
      [715, 515],
      [805, 225],
      [900, 395, 3],
      [990, 345],
    ],
    [
      [185, -120],
      [185, 120],
      [280, 50],
    ],
    [
      [178, 427, 40],
      [516, 125, 35],
      [936, 502, 33],
    ]
  ),
  dive(
    'Eisblume',
    'Folge drei Seiten einer Raute. Ihre offenen Enden zeigen zum Start zurück.',
    528,
    [
      [350, 294],
      [465, 179, 6],
      [580, 64],
      [580, 294],
      [465, 409, 2],
      [580, 524],
      [695, 179],
      [810, 294],
      [695, 409],
      [810, 64],
      [810, 524],
      [925, 179, 3],
      [925, 409, 3],
      [1040, 294],
    ],
    [
      [115, -115],
      [230, 0],
      [115, 115],
    ],
    [
      [469, 293, 35],
      [694, 294, 35],
      [927, 291, 34],
    ]
  ),
  dive(
    'Hadal',
    'Lege einen Bogen um den Seeigel. Ziehe ihn über Eisblau hinaus bis zur nächsten Qualle.',
    447,
    [
      [153, 330],
      [393, 330, 6],
      [293, 195],
      [168, 170],
      [83, 260],
      [463, 400],
      [613, 299],
      [703, 400],
      [773, 470],
      [853, 299],
      [923, 369],
      [1013, 470],
    ],
    [
      [85, -90],
      [150, -101],
      [210, -65],
      [240, 0],
      [310, 70],
    ],
    [
      [277, 333, 37],
      [603, 401, 42],
      [906, 472, 37],
    ]
  ),
  dive(
    'Drei Spitzen',
    'Zwei Knicke und eine letzte Gerade. Der Rücklauf benutzt diese Gerade zuerst.',
    542,
    [
      [225, 318],
      [365, 218, 6],
      [215, 218],
      [75, 118],
      [505, 318],
      [655, 318],
      [795, 218, 5],
      [935, 318, 2],
      [695, 78],
      [1035, 458],
    ],
    [
      [140, -100],
      [280, 0],
      [430, 0],
    ],
    [
      [363, 330, 38],
      [514, 147, 44],
      [654, 211, 36],
    ]
  ),
  dive(
    'Grabenkante',
    'Erreiche zuerst beide Enden des kurzen Stegs. Dann ziehe die Linie bis zur nächsten Spitze.',
    539,
    [
      [208, 290],
      [358, 210, 6],
      [358, 370],
      [508, 290, 3],
      [508, 450],
      [658, 210],
      [658, 370, 3],
      [808, 130],
      [808, 290, 3],
      [808, 450],
      [958, 210, 4],
      [958, 370, 6],
      [208, 130],
      [58, 210],
    ],
    [
      [150, -80],
      [150, 80],
      [300, 0],
    ],
    [
      [214, 445, 41],
      [530, 117, 43],
      [957, 477, 37],
    ]
  ),
  dive(
    'Pelagia',
    'Verbinde die beiden nahen Spitzen und kehre zur Mitte zurück. Jede Stimme trägt den Rest.',
    537,
    [
      [232, 290],
      [382, 208, 6],
      [382, 372],
      [532, 290, 3],
      [532, 454],
      [682, 208, 2],
      [682, 372, 3],
      [832, 126],
      [832, 290, 3],
      [832, 454, 5],
      [982, 208, 4],
      [982, 372, 3],
      [232, 126],
      [82, 208],
      [606, 358],
      [610, 505],
      [750, 304],
    ],
    [
      [150, -82],
      [150, 82],
      [300, 0],
    ],
    [
      [238, 461, 35],
      [508, 103, 34],
      [953, 500, 40],
    ]
  )
);

// Preserve significant corners without charging an entire stroke for tiny finger
// tremors. The maximum deviation is specified in world-space units per device.
function simplifyGesture(points, epsilon) {
  if (points.length < 3 || epsilon <= 0) return points;
  const keep = new Uint8Array(points.length),
    last = points.length - 1,
    stack = [[0, last]];
  keep[0] = keep[last] = 1;
  while (stack.length) {
    const [a, b] = stack.pop();
    if (b - a < 2) continue;
    const [x, y] = points[a],
      u = points[b][0] - x,
      v = points[b][1] - y,
      d = u * u + v * v;
    let maxDist = epsilon * epsilon,
      at = -1;
    for (let i = a + 1; i < b; i++) {
      const dx = points[i][0] - x,
        dy = points[i][1] - y;
      const f = d ? Math.min(1, Math.max(0, (dx * u + dy * v) / d)) : 0;
      const delta = (dx - u * f) ** 2 + (dy - v * f) ** 2;
      if (delta > maxDist) {
        maxDist = delta;
        at = i;
      }
    }
    if (at !== -1) {
      keep[at] = 1;
      stack.push([a, at], [at, b]);
    }
  }
  return points.filter((_, i) => keep[i]);
}
