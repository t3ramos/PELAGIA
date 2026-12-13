function ring(x, y, r, c, width = 1, from = 0, to = TAU) {
  g.strokeStyle = c;
  g.lineWidth = width;
  g.beginPath();
  g.arc(x, y, r, from, to);
  g.stroke();
}
function anemone([x, y, r], t) {
  g.save();
  g.translate(x, y);
  glow(g, 0, 0, r * 1.65, '200,26,92', 0.63);
  dot(g, 0, 0, r * 0.75, '#020617');
  for (let i = 0; i < 68; i++) {
    let a = (i * TAU) / 68,
      d = r * (1 + 0.11 * sin(i * 25 + t)),
      u = a + 0.12 * sin(t + i);
    g.beginPath();
    g.moveTo(cos(a - 0.09) * r * 0.63, sin(a - 0.09) * r * 0.63);
    g.quadraticCurveTo(cos(a) * r * 0.86, sin(a) * r * 0.86, cos(u) * d, sin(u) * d);
    g.lineTo(cos(a + 0.09) * r * 0.63, sin(a + 0.09) * r * 0.63);
    g.fillStyle = '#040519';
    g.fill();
    dot(g, cos(u) * d, sin(u) * d, 1.3, '#ff738d');
  }
  for (let i = 0; i < 27; i++)
    dot(
      g,
      cos(i * 4) * r * 0.019 * i,
      sin(i * 4) * r * 0.02 * i,
      1.7,
      ink('224,65,112', 0.45 + 0.35 * sin(t + i))
    );
  g.restore();
}
function glyph(x, y, type) {
  let c = '#fff';
  if (type === 2 || type === 5) {
    g.save();
    if (type === 5) {
      g.translate(2 * x, 0);
      g.scale(-1, 1);
    }
    ring(x, y, 10, c, 2.4, 0.4, 5.9);
    stroke(
      g,
      [
        [4 + x, y - 5],
        [10 + x, y - 3],
        [12 + x, y - 10],
      ],
      c,
      2.4
    );
    g.restore();
  }
  if (type === 6) {
    for (let j of [-3, 5])
      stroke(
        g,
        [
          [x + j + 3, y - 6],
          [x + j - 4, y],
          [x + j + 3, y + 6],
        ],
        c,
        2.4
      );
  }
  if (type === 3) {
    ring(x, y, 6, c, 2);
    ring(x, y, 11, c, 2);
  }
  if (type === 4) {
    stroke(
      g,
      [
        [x - 11, y],
        [x + 11, y],
      ],
      c,
      2.5
    );
    for (let d of [-1, 1])
      stroke(
        g,
        [
          [x + d * 6, y - 6],
          [x + d * 12, y],
          [x + d * 6, y + 6],
        ],
        c,
        2.4
      );
  }
}
function trail(points, col, alpha) {
  g.save();
  g.globalCompositeOperation = 'lighter';
  stroke(g, points, ink(col, 0.07 * alpha), 17);
  stroke(g, points, ink(col, 0.15 * alpha), 7);
  stroke(g, points, ink(col, 0.9 * alpha), options.contrast ? 3.5 : 2);
  g.restore();
}
function paint(t) {
  const { nodes, rocks } = level,
    [sx, sy] = nodes[0];
  const live = mode === 'run',
    done = mode === 'done',
    now = live || done;
  const { paused, focus, chain } = replayState;
  if (live && paused) t = elapsed;
  sea(g, W, H, t);
  for (let p of rocks) anemone(p, t);
  const preview = mode === 'draw' ? clipRoute(path, nodes[0], rocks) : null;
  if (now) {
    let count = 0;
    result.runs.forEach((v, i) => {
      const [x, y, type = 1] = nodes[i],
        c = colors[i ? type : 0];
      g.save();
      if (chain && !chain.has(i)) g.globalAlpha = 0.18;
      if (result.first[i]) bridge(result.first[i], i, elapsed, colors[3], !!chain?.has(i));
      if (v) {
        bridge(v, i, elapsed, c, !!chain?.has(i));
        if (elapsed >= v.time) {
          count++;
          const length = min(v.length, (elapsed - v.time) * speed);
          const points = length === v.length ? v.route : cut(v.route, length);
          trail(points, c, done ? 0.72 : 0.97);
          if (!!chain?.has(i) && length > 70) direction(points, length * 0.6, '#fffae5', 10);
          if (elapsed >= v.end && v.block && v.block === 'rock')
            stopMark(v.route.at(-1), elapsed - v.end);
        }
      }
      g.restore();
    });
    const score = count + ' / ' + nodes.length;
    if ($('score').textContent !== score) $('score').textContent = score;
  }
  if (guide) {
    const p = level.hint.map(([x, y]) => [sx + x, sy + y]),
      len = lengthOf(p);
    g.setLineDash([6, 9]);
    g.lineDashOffset = -t * 26;
    stroke(g, p, '#fff6d7dc', 3);
    g.setLineDash([]);
    const end = pointAt(p, ((t * 0.55) % 1) * len);
    glow(g, ...end, 23, white, 0.6);
    dot(g, ...end, 5, '#fff5cf');
    direction(p, len * 0.53, '#fff6df', 11);
  }
  if (preview) sketchTrace(preview, t);
  drawPlan(t);
  nodes.forEach(([x, y, type = 1], i) => {
    const v = now && result.runs[i],
      awake = v && elapsed >= v.time,
      id = i ? type : 0,
      c = colors[id],
      phase = i * 5.2;
    const pulse = (sin(t * 2 + phase) + 1) * 0.5;
    g.save();
    if (chain && !chain.has(i)) g.globalAlpha = 0.3;
    if (!i && !now) {
      const source = '255,184,126';
      ring(x, y, 40 + 16 * pulse, ink(source, 0.77 * (1 - pulse)), 2);
      ring(x, y, 38, ink(source, 0.95), 1.9);
      for (let j = 0; j < 4; j++) {
        const a = (TAU * j) / 4;
        dot(g, x + cos(a) * 38, y + sin(a) * 38, 2.25, '#ffeac9');
      }
    }
    if (awake) {
      glow(g, x, y, 55, c, 0.55);
      ring(x, y, 24, ink(c, 0.86), 1.8);
      dot(g, x, y, 14, ink(c, 0.23));
      dot(g, x, y, 5, '#fff6cc');
    }
    if (!awake && i && preview && Number.isFinite(hit(preview.route, nodes[i], reach))) {
      ring(x, y, 34, '#fff5bb', 2.4, -Math.PI / 2, type === 3 ? Math.PI / 2 : Math.PI * 1.5);
      glow(g, x, y, 58, white, 0.28);
    }
    if (!i || !awake || done) {
      g.save();
      if (awake) g.globalAlpha *= live ? 0.32 : 0.64;
      glow(g, x, y, 65, c, i ? 0.15 : 0.34);
      medusa(
        g,
        x,
        y + 3 * sin(t + phase),
        (i ? 24 : 31) * creatureScale,
        0.19 * sin(t * 0.9 + phase) - (vertical ? Math.PI / 2 : 0),
        t,
        id,
        false,
        phase
      );
      g.restore();
    }
    if (i && type > 1) {
      g.save();
      g.translate(x, y);
      g.scale(creatureScale, creatureScale);
      if ((type === 2 || type === 5 || type === 6) && vertical) g.rotate(-Math.PI / 2);
      dot(g, 0, 0, 15, '#03172ddb');
      glyph(0, 0, type);
      g.restore();
    }
    if (type === 3 && now && elapsed >= result.partial[i] && !awake) {
      ring(x, y, 33, '#493f2f', 5);
      ring(x, y, 33, '#ffdc7f', 4, -Math.PI / 2, Math.PI / 2);
    }
    if (focus === i) {
      ring(x, y, 41, ink(white, 0.88), 2.1);
      ring(x, y, 47, ink(c, 0.65), 1.4);
    }
    g.restore();
  });
  if (mode === 'edit') paintEditor();
  if (done && !result.win) missMarker(result.miss, t);
  if (live && focus >= 0 && !result.runs[focus]) missMarker(findMiss(level, result, focus), t);
  if (done && result.win && !options.calm) {
    const age = t - result.finishedAt;
    g.save();
    g.globalCompositeOperation = 'lighter';
    nodes.forEach(([x, y, type = 1], i) => {
      const a = age - result.runs[i].gen * 0.065;
      if (a < 0 || a > 2.6) return;
      const c = colors[i ? type : 0],
        opacity = (1 - a / 2.6) ** 2;
      ring(x, y, 28 + 65 * a, ink(c, opacity * 0.62), 1.6);
      for (let j = 0; j < 20; j++) {
        const u = j * 2.4 + i,
          d = 21 + (1 - Math.exp(-a * 2.25)) * (23 + 43 * sin(i + j * 38) ** 2);
        dot(
          g,
          x + cos(u + 0.32 * a) * d,
          y + sin(u + 0.32 * a) * d - 23 * a,
          1.2 + sin(j * 3.1) * 0.86,
          ink(j % 4 ? c : white, opacity)
        );
      }
    });
    g.restore();
  }
  if (live)
    result.runs.forEach((v, i) => {
      g.save();
      if (chain && !chain.has(i)) g.globalAlpha = 0.16;
      movement(v, i, t);
      g.restore();
    });
}
function frame(ms) {
  const dt = clamp((ms - (frame.last ?? ms)) * 0.001, 0, 0.08);
  frame.last = ms;
  if (document.hidden || (mode === 'home' && options.calm && !frame.redraw)) {
    requestAnimationFrame(frame);
    return;
  }
  if (modal.open) {
    if (modal.dataset.view === 'wardrobe' && !options.calm) drawSpecimen(ms * 0.001);
    if (!frame.redraw) {
      requestAnimationFrame(frame);
      return;
    }
  } else clock += dt;
  frame.redraw = false;
  let t = options.calm ? 1.2 : clock,
    w = document.documentElement.clientWidth,
    h = document.documentElement.clientHeight,
    m = w < h;
  if (mode === 'home') {
    sea(sky, w, h, t);
    let r = m ? min(w * 0.22, h * 0.11) : min(w * 0.135, h * 0.245);
    for (let [x, y, size, angle, alpha, id] of [
      [0.93, 0.19, 0.23, 0.55, 0.44, 1],
      [0.55, 0.76, 0.19, 0.35, 0.37, 1],
      [0.63, 0.65, 0.1, 0.45, 0.4, 1],
      [0.88, 0.79, 0.38, 0.54, 0.52, 0],
      [0.57, 0.14, 0.12, 0.43, 0.3, 1],
    ]) {
      sky.save();
      sky.globalAlpha = alpha;
      medusa(
        sky,
        x * w,
        (m ? y * 0.47 : y) * h + sin(t * 0.72 + x * 14) * 13,
        r * size,
        angle,
        t,
        id,
        false,
        y * 10
      );
      sky.restore();
    }
    medusa(
      sky,
      w * (m ? 0.61 : 0.757) + r * 0.047 * sin(t * 0.53),
      h * (m ? 0.216 : 0.339) + r * 0.079 * cos(t * 0.85),
      r,
      0.53 + 0.11 * sin(t * 0.42),
      t,
      0,
      true,
      1.2
    );
  } else {
    sea(sky, w, h, t);
    if (mode !== 'lab') displayTimer();
    if (mode === 'run' && !modal.open) advance(dt);
    if (mode === 'lab') paintLab(t, dt);
    else paint(t);
  }
  requestAnimationFrame(frame);
}
soundUI();
home();
// Show the title creature on the very first paint, even if the browser queues its
// first animation callback after the page has already become visible.
frame(performance.now());
