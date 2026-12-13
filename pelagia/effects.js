// The visual language of a contact: a luminous bridge, an echo, then a smaller source ring.
function direction(points, at, c, size = 8) {
  const [x, y] = pointAt(points, at),
    a = pointAt(points, at - 8),
    b = pointAt(points, at + 8);
  if (distance(a, b) < 0.01) return;
  g.save();
  g.translate(x, y);
  g.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
  stroke(
    g,
    [
      [-size, -size * 0.58],
      [0, 0],
      [-size, size * 0.58],
    ],
    c,
    2.4
  );
  g.restore();
}
function burst(x, y, c, age, r, n) {
  if (age < 0 || age >= 1) return;
  const power = (1 - age) ** 2;
  for (let j = 0; j < n; j++) {
    const a = j * 2.39996 + x * 0.26,
      d = r * (0.25 + 0.75 * sin(j * 9 + y) ** 2) * (0.22 + 0.78 * (1 - (1 - age) ** 3));
    dot(
      g,
      x + cos(a + age * 0.3) * d,
      y + sin(a + age * 0.3) * d - 14 * age,
      1.25 + 0.82 * sin(j * 4),
      ink(j % 5 ? c : white, power)
    );
  }
}
function bridge(event, i, t, col, bright) {
  if (!event.from || t < event.time - 0.085) return;
  const to = level.nodes[i],
    a = event.from,
    age = t - event.time;
  const f = clamp(1 + age / 0.085, 0, 1);
  const b = [a[0] + (to[0] - a[0]) * f, a[1] + (to[1] - a[1]) * f];
  stroke(g, [a, b], ink(col, bright ? 0.8 : 0.35), bright ? 3.5 : 1.75);
  if (age < 0.24) {
    glow(g, ...b, 37, col, 0.84);
    dot(g, ...b, 4, ink(white, 0.88));
  }
  if (age < 0) return;
  if (age < 0.85) ring(to[0], to[1], 24 + age * 90, ink(col, 0.84 * (1 - age / 0.85) ** 2), 2);
  burst(to[0], to[1], col, age / 0.78, 70, 17);
}
function stopMark(p, age = 1, edge = false) {
  const [x, y] = p,
    c = edge ? '255,208,153' : '255,100,130';
  glow(g, x, y, 43, c, 0.75);
  ring(x, y, 11, ink(c, 0.98), 2.3);
  for (let d of [-1, 1])
    stroke(
      g,
      [
        [x - 4, y - 4 * d],
        [x + 4, y + 4 * d],
      ],
      '#fff9e6',
      2.4
    );
  burst(x, y, c, age / 0.62, 56, 14);
}
function sketchTrace(trace, t) {
  const { route, full, block } = trace,
    p = full.at(-1),
    c = colors[0];
  trail(route, c, 1);
  if (block) {
    const rest = full.slice(route.length - 1);
    g.setLineDash([6, 9]);
    stroke(g, [route.at(-1), ...rest], '#ffb0acbd', 2.4);
    g.setLineDash([]);
    stopMark(route.at(-1), 1, block === 'edge');
  }
  if (trace.length > 90) direction(route, trace.length * 0.56, '#ffecce', 10);
  glow(g, ...p, 40, c, 0.88);
  dot(g, ...p, 5, remaining ? '#fff' : '#ff7b71');
  ring(...p, reach, remaining ? '#ffebc577' : '#ffb883', 2);
  if (trace.length > 20)
    ring(...p, reach, '#fff1c8cc', 2.4, -Math.PI / 2, (TAU * remaining) / level.limit - Math.PI / 2);
}
function missMarker(m, t) {
  if (!m) return;
  const q = level.nodes[m.i],
    u = m.point,
    r = 36 + 2.7 * sin(t * 3);
  const color = m.one ? '255,220,118' : '255,173,141';
  if (!m.one && !m.blocked && m.gap <= 68) {
    const f = reach / distance(q, u),
      end = [q[0] + (u[0] - q[0]) * f, q[1] + (u[1] - q[1]) * f];
    g.setLineDash([3, 5]);
    stroke(g, [u, end], ink(color), 2.4);
    g.setLineDash([]);
    dot(g, ...u, 4, ink(white));
  }
  if (m.one) return;
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + 0.18;
    ring(q[0], q[1], r, ink(color, 0.91), 2.65, a, a + 0.56);
  }
}
function movement(v, i, t) {
  if (!v || elapsed < v.time || elapsed > v.end + 0.35) return;
  const d = clamp((elapsed - v.time) * speed, 0, v.length);
  const [x, y] = pointAt(v.route, d),
    [a, b] = pointAt(v.route, max(0, d - 21)),
    [u, w] = pointAt(v.route, d + 17);
  const id = i ? level.nodes[i][2] || 1 : 0,
    c = colors[id];
  g.save();
  g.globalAlpha *= min(1, (v.end + 0.35 - elapsed) / 0.35);
  for (let j = 1; j <= 7; j++) {
    let h = d - 14 - j * 6;
    if (h < 0) break;
    const [m, n] = pointAt(v.route, h);
    dot(
      g,
      m + sin(i + j * 3 + t * 4) * (j + 3),
      n + cos(j * 5 + t * 4) * (j + 3),
      1.8 - j * 0.16,
      ink(c, 0.76 - j * 0.085)
    );
  }
  medusa(g, x, y, (i ? 22 : 26) * creatureScale, Math.atan2(u - a, b - w), t, id, false, i);
  g.restore();
}
