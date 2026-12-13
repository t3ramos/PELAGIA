const colors = [
  '255,122,75',
  '70,222,247',
  '198,132,255',
  '255,206,102',
  '255,91,125',
  '94,247,168',
  '187,214,255',
  '255,122,75',
];
function ink(c, a = 1) {
  return 'rgba(' + c + ',' + a + ')';
}
function dot(g, x, y, r, color) {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
}
function glow(g, x, y, r, c, a) {
  let v = g.createRadialGradient(x, y, 0, x, y, r);
  v.addColorStop(0, ink(c, a));
  v.addColorStop(0.4, ink(c, a * 0.42));
  v.addColorStop(1, ink(c, 0));
  dot(g, x, y, r, v);
}
function stroke(g, pts, col, width = 1) {
  g.strokeStyle = col;
  g.lineWidth = width;
  g.beginPath();
  for (let [x, y] of pts) g.lineTo(x, y);
  g.stroke();
}
function texture(w, h) {
  let b = document.createElement('canvas');
  b.width = w;
  b.height = h;
  return b.getContext('2d');
}
// In the Urmeer, colours denote ancestry even when the start jelly wears a new tint.
function lineageId(id) {
  return id === 0 ? 7 : id;
}
function lineageColor(id) {
  return colors[lineageId(id)];
}
const white = '255,251,224';
function bell(id, big) {
  const c = colors[id],
    rand = randomStream(391),
    s = big ? 4 : 1,
    g = texture(320 * s, 300 * s);
  g.scale(s, s);
  g.translate(160, 150);
  glow(g, 0, -12, 149, c, 0.46);
  g.globalCompositeOperation = 'lighter';
  // Curves on a scalloped, translucent dome
  function surface(a, t) {
    const u = t * 1.72,
      flute = cos(22 * a + t * 0.9),
      radius = sin(u) * (97 + flute * 2.7 * t * t + 2 * sin(5 * a));
    return [
      radius * sin(a),
      14 - 92 * cos(u) + cos(a) * sin(u) * 21 + flute * 4 * t ** 5 + 3 * sin(a * 3 + u) * t,
    ];
  }
  const seq = (steps, fn) => {
    const n = big ? steps : Math.max(4, Math.round(steps * 0.49));
    return Array.from({ length: n + 1 }, (_, i) => fn(i / n));
  };
  // Fine filaments smaller than a screen pixel converge to a soft sheen at this size.
  const stride = big ? 1 : 3;
  for (let back of [1, 0]) {
    let start = back ? Math.PI / 2 : -Math.PI / 2;
    for (let i = 0; i < 430; i += stride) {
      let t = i / 430,
        pts = seq(144, (u) => surface(start + Math.PI * u, t));
      stroke(
        g,
        pts,
        ink(c, stride * (0.015 + 0.072 * t ** 4 + 0.07 * (1 - t) ** 12) * (back ? 0.6 : 1)),
        1.6
      );
    }
    for (let i = 0; i < 144; i += stride) {
      let a = start + (i * Math.PI) / 144;
      stroke(
        g,
        seq(70, (t) => surface(a + 0.025 * sin(8 * t + a * 9), t)),
        ink(c, rand() * 0.16 * stride),
        rand() * 1.7
      );
    }
    for (let i = 0; i < 12; i++) {
      let a = start + ((i + 0.5) * TAU) / 22;
      let branch = (t) => a - 0.04 * t + 0.026 * sin(t * 9 + a * 7);
      stroke(
        g,
        seq(60, (t) => surface(branch(t), t)),
        ink(c, 0.36),
        2.1
      );
      stroke(
        g,
        seq(60, (t) => surface(branch(t), t)),
        ink(white, 0.42),
        0.46
      );
      for (let j = 0; j < 35; j += stride) {
        let p = rand() * 0.94,
          side = rand() < 0.5 ? 1 : -1;
        stroke(
          g,
          seq(12, (t) =>
            surface(branch(p) + side * (0.12 * t + 0.008 * sin(12 * t + j)), min(1, p + 0.11 * t))
          ),
          ink(c, rand() * 0.39 * stride),
          0.52
        );
      }
    }
    for (let i = 0; i < 3400; i += stride) {
      let a = start + rand() * Math.PI,
        t = sqrt(rand()),
        [x, y] = surface(a, t);
      dot(
        g,
        x,
        y,
        (rand() ** 4 * 1.15 + 0.13) * sqrt(stride),
        ink(rand() < 0.4 ? white : c, rand() * 0.56)
      );
    }
    for (let i = 0; i < 9; i++)
      stroke(
        g,
        seq(320, (u) => surface(start + u * Math.PI, 0.965 + i * 0.004)),
        ink(i === 7 ? white : c, 0.26),
        0.8
      );
    for (let i = 0; i < 320; i++) {
      let [x, y] = surface(start + rand() * Math.PI, 1);
      dot(g, x, y + rand() * 4, rand() * 1.3, ink(white, rand() * 0.74));
    }
    if (back) {
      for (let i = 0; i < 5; i++) {
        let a = (i * TAU) / 5;
        for (let j = 0; j < 30; j += stride)
          stroke(
            g,
            seq(72, (t) => {
              let p = t * TAU,
                r = 16 + 8 * cos(p) + j * 0.16;
              return [
                (22 + r * cos(p)) * cos(a) - r * sin(p) * sin(a),
                -9 + ((22 + r * cos(p)) * sin(a) + r * sin(p) * cos(a)) * 0.77,
              ];
            }),
            ink(c, 0.16 * stride),
            0.75
          );
      }
      glow(g, 0, 0, 59, c, 0.8);
      glow(g, 0, 0, 24, white, 0.6);
    }
  }
  for (let sign of [-1, 1])
    for (let i = 0; i < 6; i++)
      stroke(
        g,
        seq(60, (t) => surface(sign * (1.55 - i * 0.013), t)),
        ink(white, 0.16),
        0.8
      );
  return g.canvas;
}
const bells = [];
let queen = bell(0, true),
  playerForm = 0;
function dome(id) {
  if (!bells[id]) bells[id] = bell(id, false);
  return bells[id];
}
// Prepare the two surface colours first. Fill the rest between frames.
dome(0);
dome(1);
function warmNext(id) {
  if (id >= colors.length) return;
  const schedule = window.requestIdleCallback || ((fn) => setTimeout(fn, 140));
  schedule(() => {
    dome(id);
    warmNext(id + 1);
  });
}
warmNext(2);
// Cache the tiny tendrils as vector paths. Each body keeps its own breathing,
// heading and position. The large surface animals use this geometry directly.
const tentacleFrames = [],
  tentaclePaint = new Map(),
  poses = 180;
function tendrils(index) {
  if (tentacleFrames[index]) return tentacleFrames[index];
  const t = (TAU * index) / poses,
    drift = sin(t),
    pulse = sin(2 * t);
  const groups = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
  for (let i = 0; i < 11; i++) {
    const path = groups[i % 6 ? 0 : 1];
    const a = i * 2.39996,
      root = sin(a) * 88,
      len = 150 + 95 * (1 + sin(a * 14.6)) + 55 * cos(a);
    for (let j = 0; j <= 20; j++) {
      const f = j / 20,
        l = f * len;
      const x =
        root * (1 + 0.07 * pulse + 0.19 * sin(l * 0.024 - t) * f) +
        f * (44 * sin(l * 0.017 - t + i * 0.4) + drift * 52 + sin(i * 86) * 45) +
        l * 0.35 * sin(t - l * 0.007);
      const y = 15 + cos(a) * 19 + l;
      if (!j) path.moveTo(x, y);
      else path.lineTo(x, y);
    }
  }
  for (let i = 0; i < 3; i++) {
    const path = groups[i % 3 ? 2 : 3],
      length = 185 + sin(i * 4) * 36;
    for (let j = 0; j <= 36; j++) {
      const f = j / 36,
        l = f * length,
        u = l * 0.19 + i * 11 - t * 2,
        w = (1 - f) ** 0.65;
      const x =
        cos(i * 4) * 44 +
        sin(l * 0.044 - t + i * 4) * 15 * (0.35 + f) +
        l * 0.34 * sin(t - l * 0.007) +
        17 * f * sin(i + l * 0.017 - t) +
        w * (10 * cos(u) + 3 * sin(4 * u));
      const y = l + 9 + 7 * cos(i) + 4 * sin(u) + w * 5 * sin(2 * u);
      if (!j) path.moveTo(x, y);
      else path.lineTo(x, y);
    }
  }
  return (tentacleFrames[index] = groups);
}
function paintTendrils(g, id, t, phase) {
  const index = Math.floor((((((t * 1.16 + phase) % TAU) + TAU) % TAU) * poses) / TAU);
  const paths = tendrils(index);
  if (!tentaclePaint.has(id)) {
    const paints = [0, 1, 2, 3].map((i) => {
      const arm = i > 1,
        col = i === 3 ? white : colors[id];
      const grad = g.createLinearGradient(0, 0, 0, arm ? 210 : 355);
      grad.addColorStop(0, ink(col, arm ? 0.26 : 0.72));
      grad.addColorStop(0.58, ink(i === 1 ? white : col, arm ? 0.14 : 0.28));
      grad.addColorStop(1, ink(col, 0));
      return grad;
    });
    tentaclePaint.set(id, paints);
  }
  const paints = tentaclePaint.get(id);
  for (let i = 0; i < 4; i++) {
    g.strokeStyle = paints[i];
    g.lineWidth = i > 1 ? 5 : 2.25;
    g.stroke(paths[i]);
  }
}
// A bounded, lazy atlas for small translucent tails. Keep separate dynamic bodies so
// the bell still breathes continuously even on frames that share a tail pose.
const smallTailFrames = 80,
  tailWidth = 132,
  tailHeight = 116;
const tailCache = colors.map(() => ({ ready: new Set() }));
function smallTendrils(g, id, t, phase) {
  const i = Math.floor((((((t * 1.16 + phase) % TAU) + TAU) % TAU) * smallTailFrames) / TAU);
  const cache = tailCache[id],
    x = (i % 10) * tailWidth,
    y = Math.floor(i / 10) * tailHeight;
  if (!cache.ctx) cache.ctx = texture(tailWidth * 10, tailHeight * 8);
  if (!cache.ready.has(i)) {
    const c = cache.ctx;
    c.save();
    c.beginPath();
    c.rect(x, y, tailWidth, tailHeight);
    c.clip();
    c.translate(x + tailWidth / 2, y + 2);
    c.scale(0.28, 0.28);
    c.globalCompositeOperation = 'lighter';
    c.lineJoin = 'round';
    c.lineCap = 'round';
    paintTendrils(c, id, 0, (i * TAU) / smallTailFrames);
    c.restore();
    cache.ready.add(i);
  }
  g.drawImage(
    cache.ctx.canvas,
    x,
    y,
    tailWidth,
    tailHeight,
    -tailWidth / 0.56,
    -2 / 0.28,
    tailWidth / 0.28,
    tailHeight / 0.28
  );
}
function longTendrils(g, t, phase, c, pulse, drift) {
  const N = 90;
  for (let i = 0; i < 67; i++) {
    const a = i * 2.39996,
      root = sin(a) * 88,
      len = 1.5 * (150 + 95 * (1 + sin(a * 14.6)) + 55 * cos(a)),
      pts = [];
    for (let j = 0; j <= N; j++) {
      const f = j / N,
        l = f * len;
      pts.push([
        root * (1 + 0.07 * pulse + 0.19 * sin(l * 0.024 - t) * f) +
          f * (44 * sin(l * 0.017 - t + i * 0.4) + drift * 52 + sin(i * 86) * 45) +
          l * 0.35 * sin(phase - l * 0.007 + t * 0.5),
        15 + cos(a) * 19 + l,
      ]);
    }
    const line = g.createLinearGradient(0, 0, 0, len);
    line.addColorStop(0, ink(c, 0.75));
    line.addColorStop(0.56, ink(i % 6 ? c : white, 0.4));
    line.addColorStop(1, ink(c, 0));
    stroke(g, pts, line, 0.32 + 0.58 * (sin(i) + 1));
    g.fillStyle = ink(white, 0.33);
    g.beginPath();
    for (let k = 4; k < N; k += 5) {
      const [x, y] = pts[k];
      g.moveTo(x + 0.52, y);
      g.arc(x, y, 0.52, 0, TAU);
    }
    g.fill();
  }
  // Folded oral arms retain their detail close to the camera. Batch neighbouring
  // fibres by brightness so drawing them doesn't require thousands of state changes.
  for (let i = 0; i < 7; i++) {
    const length = 300 + sin(i * 4) * 70,
      n = 230;
    const folds = Array.from({ length: 10 }, () => new Path2D());
    const filaments = Array.from({ length: 8 }, () => new Path2D());
    let last;
    for (let j = 0; j <= n; j++) {
      const f = j / n,
        l = f * length,
        u = l * 0.19 + i * 11 - t * 1.4,
        w = (1 - f) ** 0.65;
      const x =
        cos(i * 4) * 44 +
        sin(l * 0.044 - t + i * 4) * 15 * (0.35 + f) +
        l * 0.34 * sin(phase - l * 0.007 + t * 0.5) +
        17 * f * sin(i + l * 0.017 - t);
      const y = l + 9 + 7 * cos(i) + 4 * sin(u);
      const p = [x + w * (10 * cos(u) + 3 * sin(4 * u)), y + w * 5 * sin(2 * u)];
      const filament = filaments[Math.round(w * 7)];
      filament.moveTo(x, y);
      filament.lineTo(...p);
      const fold = folds[Math.round((0.19 + 0.12 * cos(u)) * w * 29)];
      if (last) {
        fold.moveTo(...last);
        fold.lineTo(...p);
      }
      last = p;
    }
    g.lineWidth = 2.5;
    filaments.forEach((v, j) => {
      if (j) {
        g.strokeStyle = ink(c, (0.24 * j) / 7);
        g.stroke(v);
      }
    });
    g.lineWidth = 1.9;
    folds.forEach((v, j) => {
      if (j) {
        g.strokeStyle = ink(i % 3 ? c : white, j / 25);
        g.stroke(v);
      }
    });
  }
}
function medusa(g, x, y, r, angle, t, id = 0, large = false, phase = 0) {
  const pulse = sin(t * 2.35 + phase);
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.scale(r / 100, r / 100);
  g.globalCompositeOperation = 'lighter';
  if (large) longTendrils(g, t, phase, colors[id], pulse, sin(t * 0.72 + phase));
  else if (r <= 33) smallTendrils(g, id, t, phase);
  else paintTendrils(g, id, t, phase);
  g.scale(1 + pulse * 0.067, 1 - pulse * 0.07);
  const form = id === 0 || id === 7 ? playerForm : 0;
  if (form === 2) g.scale(0.88, 1.14);
  if (form === 3 || form === 5) g.scale(1.13, 0.82);
  if (large && !queen) queen = bell(0, true);
  g.drawImage(large ? queen : dome(id), -160, -150, 320, 300);
  if (form) ornament(g, form, t, colors[0], phase);
  g.restore();
}
const rng = randomStream(321),
  snow = Array.from({ length: 235 }, () => [rng(), rng(), rng(), rng()]);
function sea(g, w, h, t) {
  g.clearRect(0, 0, w, h);
  for (let [u, v, a, b] of snow) {
    let x = u * w + 26 * sin(t * 0.26 + v * 60),
      y = ((((v + 1 - t * (a + 0.3) * 0.016) % 1) + 1) % 1) * h;
    dot(g, x, y, b * b * 1.65 + 0.38, ink('176,239,255', (0.31 + 0.23 * sin(t * a + u * 100)) * b));
  }
}

// Cosmetic silhouettes in local jelly coordinates. Only the leading species changes.
// All gameplay contact circles, genes and orientation rules are kept independent.
function ornament(g, style, t, c, phase) {
  if (!style) return;
  const wave = sin(t * 2 + phase);
  g.save();
  g.lineWidth = 2;
  g.lineJoin = 'round';
  if (style === 1 || style === 4) {
    const n = style === 1 ? 9 : 15;
    for (let i = 0; i < n; i++) {
      const theta = (i / (n - 1) - 0.5) * Math.PI * 0.95;
      const d = (style === 1 ? 14 : 7) + 8 * (1 + sin(i * 2.7 + t * 1.6));
      g.save();
      g.translate(sin(theta) * 91, 12 - cos(theta) * 87);
      g.rotate(theta);
      g.beginPath();
      g.moveTo(-9, 6);
      g.quadraticCurveTo(-3, -8, 0, -d);
      g.quadraticCurveTo(4, -8, 9, 5);
      g.strokeStyle = ink(white, 0.65);
      g.stroke();
      g.fillStyle = ink(c, 0.36);
      g.fill();
      dot(g, 0, -d, style === 1 ? 4 : 2.5, ink(white, 0.85));
      g.restore();
    }
  }
  if (style === 2 || style === 5) {
    const n = style === 2 ? 5 : 9;
    for (let i = 0; i < n; i++) {
      const u = (i / (n - 1)) * 2 - 1;
      let a = [],
        b = [];
      for (let j = 0; j <= 36; j++) {
        const f = j / 36,
          y = 18 + f * (style === 2 ? 314 - 70 * abs(u) : 218 + 42 * sin(16 * u));
        const x = u * 86 * (1 + (style === 5 ? 0.63 : 0.31) * f) + sin(8 * f - t * 1.1 + u) * f * 65;
        const r = (style === 2 ? 14 : 9) * sin(Math.PI * f) * (1 + 0.36 * sin(24 * f + t * 1.7 + i));
        a.push([x + r, y]);
        b.push([x - r, y]);
      }
      stroke(g, [...a, ...b.reverse()], ink(c, 0.51), 1.7);
      g.fillStyle = ink(c, 0.12);
      g.fill();
      dot(g, ...a.at(-1), 3 + wave, ink(white, 0.61));
    }
  }
  if (style === 3) {
    for (let i = -6; i <= 6; i++) {
      const a = (i / 6) * 1.52;
      g.beginPath();
      g.moveTo(2 * sin(a), -45);
      g.quadraticCurveTo(88 * sin(a), -82 * cos(a), 89 * sin(a), 29 - 12 * cos(a));
      g.strokeStyle = i % 2 ? ink('3,28,58', 0.72) : ink(white, 0.72);
      g.lineWidth = i % 2 ? 5 : 3;
      g.stroke();
    }
    g.strokeStyle = ink(white, 0.85);
    g.lineWidth = 2.2;
    g.beginPath();
    g.ellipse(0, -7, 44, 31, 0, 0, TAU);
    g.stroke();
  }
  if (style === 4 || style === 5) {
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8;
      g.save();
      g.translate(0, -17);
      g.rotate(a + t * 0.12);
      g.beginPath();
      g.ellipse(0, 33, 13 + 2 * wave, 29, 0, 0, TAU);
      g.strokeStyle = ink(white, 0.78);
      g.lineWidth = 2.6;
      g.stroke();
      g.restore();
    }
  }
  g.restore();
}
