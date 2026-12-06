/* lecture-6.js — the explaining pictures of the last lecture chapter (lecture/open-questions), drawn in pencil on paper: a stack of sheets whose height and colour bands stand for how much and what kind of data a language has, a drawn question mark, two bars with the gap between them, a row of an open checklist with its little icon (roots, heart, two languages, three people, a dial, a monitor), a glance at the four value axes, an unfinished map and a dashed trail that runs on into blank paper; and a heading written over twice (IB.pressed). Each picture is one IB.sketch: strokes in the order a hand draws them (outlines, then coloured pencil, then words), drawn inside the window opts.at..at+dur, or whole without at. Needs ink.js and pencil.js. */
(function (g) {
  const MG = g.MG, IB = g.IB;
  const P = () => IB.SHEET.pencil;

  /* dataStack(pg, [x, base], opts) — a pile of opts.n loose sheets (18) opts.w wide (220) standing on `base`, opts.pitch px a sheet (13), each sheet a little askew so the sides are ragged: drawn as the floor, the two sides, then the sheet edges from the bottom up, so the pile seems to grow. opts.bands: [[from, to, color], ...] hatches the sheets from..to (counted from the bottom) in a coloured pencil, the kind of writing they are. opts.label is written under it (opts.px, 48). */
  IB.dataStack = (pg, [x, b], o = {}) => {
    const { n = 18, w = 220, pitch = 13, bands = [], label = '', px = 48, seed = 600 } = o;
    const off = (i) => (i === 0 ? 0 : (MG.hash(seed, i) - 0.5) * 12), y = (i) => b - i * pitch;
    const side = (dx) => Array.from({ length: n + 1 }, (_, i) => [x + dx + off(i), y(i)]);
    const items = [
      { pts: [[x - 34, b + 2], [x + w / 2, b + 3], [x + w + 34, b]], w: 3, seed },
      { pts: side(0), smooth: false, seed: seed + 1 },
      { pts: side(w), smooth: false, seed: seed + 2 },
    ];
    for (let i = 1; i <= n; i++) items.push({ pts: [[x + off(i) + 2, y(i)], [x + off(i) + w / 2, y(i) + 1.5], [x + w + off(i) - 2, y(i)]], w: i === n ? 3.4 : 2.2, seed: seed + 10 + i, cost: w * 0.3 });
    bands.forEach(([f, t, color], k) => items.push({ hatch: [[x + off(f) + 3, y(f) - 2], [x + w + off(f) - 3, y(f) - 2], [x + w + off(t) - 3, y(t) + 2], [x + off(t) + 3, y(t) + 2]], color, gap: 6, seed: seed + 60 + k }));
    if (label) items.push({ text: label, x: x + w / 2, y: b + px * 1.25, px, align: 'center', seed: seed + 80 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* questionHook(pg, [x, y], opts) — a big drawn question mark, its top at [x, y] and opts.h tall (160): the hook in one stroke, then the dot, hatched in opts.color (graphite by default) so it reads as a pressed point. */
  IB.questionHook = (pg, [x, y], o = {}) => {
    const { h = 160, w = 6, color = IB.SHEET.lead, seed = 640 } = o, q = (u, v) => [x + u * h, y + v * h];
    const hook = [q(-0.3, 0.27), q(-0.26, 0.1), q(-0.12, 0.01), q(0.06, 0), q(0.23, 0.08), q(0.29, 0.23), q(0.21, 0.37), q(0.05, 0.47), q(-0.01, 0.58), q(0, 0.72)];
    const dot = IB.ellipse(x + 0.005 * h, y + 0.9 * h, 0.05 * h, 0.05 * h, 10);
    const items = [{ pts: hook, w, color, seed, wob: 1.2 }, { pts: dot, closed: true, w: w * 0.7, color, seed: seed + 1, cost: 40 }, { hatch: dot, color, gap: 4, w: 4, seed: seed + 2, cross: true, cost: 10 }];
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* gapBars(pg, [x, base], opts) — two bars standing on `base`, the left full (opts.h, 150) and the right short (opts.short, 0.55 of it), with a dashed line out from the top of the tall one and a two-headed arrow over the gap: one side served less well than the other. Bars hatched in opts.color (sky). */
  IB.gapBars = (pg, [x, b], o = {}) => {
    const { h = 150, short = 0.55, bw = 54, color = P().sky, seed = 660 } = o, hs = h * short, x1 = x + bw + 30;
    const A = IB.rect(x, b - h, bw, h), B = IB.rect(x1, b - hs, bw, hs), ax = x1 + bw / 2;
    const items = [
      { pts: A, closed: true, smooth: false, seed },
      { pts: B, closed: true, smooth: false, seed: seed + 1 },
    ];
    for (let k = 0; k < 3; k++) { const d0 = x + bw + 8 + k * 26; items.push({ pts: [[d0, b - h], [d0 + 14, b - h]], w: 2.6, seed: seed + 3 + k, cost: 20 }); }
    items.push(
      { pts: [[ax, b - h + 6], [ax, b - hs - 8]], w: 3, seed: seed + 8 },
      { pts: [[ax - 10, b - h + 18], [ax, b - h + 4], [ax + 10, b - h + 18]], w: 3, smooth: false, seed: seed + 9, cost: 30 },
      { pts: [[ax - 10, b - hs - 20], [ax, b - hs - 6], [ax + 10, b - hs - 20]], w: 3, smooth: false, seed: seed + 10, cost: 30 },
      { hatch: A, color, seed: seed + 11 },
      { hatch: B, color, seed: seed + 12 },
    );
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* the little pictures of the checklist rows, each about 110 x 100 px round [cx, cy], as sketch items: outlines first, colour last */
  const ICONS = {
    roots: (cx, cy, s) => {
      const leaf = (d) => [[cx + 2, cy - 26], [cx + d * 18, cy - 46], [cx + d * 40, cy - 46], [cx + d * 24, cy - 28]];
      return [
        { pts: [[cx - 52, cy + 4], [cx, cy + 6], [cx + 52, cy + 3]], w: 3, seed: s },
        { pts: [[cx + 1, cy + 5], [cx - 1, cy - 20], [cx + 2, cy - 38]], w: 3.2, seed: s + 1 },
        { pts: leaf(-1), closed: true, w: 2.8, seed: s + 2 },
        { pts: leaf(1), closed: true, w: 2.8, seed: s + 3 },
        { pts: [[cx, cy + 6], [cx - 6, cy + 26], [cx - 28, cy + 44]], w: 2.6, seed: s + 4 },
        { pts: [[cx + 1, cy + 6], [cx + 6, cy + 30], [cx + 22, cy + 50]], w: 2.6, seed: s + 5 },
        { pts: [[cx - 5, cy + 22], [cx + 14, cy + 30], [cx + 30, cy + 28]], w: 2.2, seed: s + 6 },
        { pts: [[cx - 14, cy + 36], [cx - 10, cy + 52]], w: 2.2, seed: s + 7 },
        { hatch: leaf(-1), color: P().mint, gap: 5, w: 3.4, seed: s + 8 },
        { hatch: leaf(1), color: P().mint, gap: 5, w: 3.4, seed: s + 9 },
      ];
    },
    heart: (cx, cy, s) => {
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, k = 2.9; pts.push([cx + k * 16 * Math.pow(Math.sin(a), 3), cy - 4 - k * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]); }
      return [{ pts, closed: true, w: 3.2, seed: s }, { hatch: pts, color: P().lavender, gap: 6, seed: s + 1 }];
    },
    tongues: (cx, cy, s) => {
      const bub = (bx, by, rx, ry, tail) => [...IB.ellipse(bx, by, rx, ry, 16, tail + 0.3, tail + Math.PI * 2 - 0.3), [bx + Math.cos(tail) * rx * 1.45, by + Math.sin(tail) * ry * 1.7]];
      const A = bub(cx - 18, cy - 18, 36, 26, 2.3), B = bub(cx + 24, cy + 20, 34, 24, 0.8);
      return [
        { pts: A, closed: true, w: 3, seed: s },
        { pts: B, closed: true, w: 3, seed: s + 1 },
        { hatch: B, color: P().sky, gap: 6, w: 3.6, seed: s + 2 },
        { text: '가', x: cx - 18, y: cy - 6, px: 34, align: 'center', seed: s + 3 },
        { text: 'A', x: cx + 24, y: cy + 31, px: 32, align: 'center', seed: s + 4 },
      ];
    },
    people: (cx, cy, s) => {
      const one = (x, y, r, k) => [
        { pts: IB.ellipse(x, y, r, r * 1.08, 12), closed: true, w: 2.8, seed: s + k * 3 },
        { pts: [[x - r * 1.45, cy + 46], [x - r * 1.25, y + r * 1.7], [x, y + r * 1.35], [x + r * 1.25, y + r * 1.7], [x + r * 1.45, cy + 46]], w: 2.8, seed: s + k * 3 + 1 },
      ];
      return [...one(cx - 44, cy + 6, 11, 0), ...one(cx, cy - 12, 15, 1), ...one(cx + 44, cy - 4, 13, 2)];
    },
    dial: (cx, cy, s) => {
      const face = IB.ellipse(cx, cy + 4, 38, 38, 18), items = [{ pts: face, closed: true, w: 3.2, seed: s }];
      for (let i = 0; i < 5; i++) { const a = Math.PI * (0.8 + i * 0.35), c = Math.cos(a), sn = Math.sin(a); items.push({ pts: [[cx + c * 46, cy + 4 + sn * 46], [cx + c * 56, cy + 4 + sn * 56]], w: 2.6, seed: s + 1 + i, cost: 14 }); }
      items.push(
        { pts: [[cx - 10, cy + 16], [cx + 22, cy - 18]], w: 4.4, seed: s + 8 },
        { hatch: face, color: P().lavender, gap: 7, w: 3.4, alpha: 0.6, seed: s + 10 },
      );
      return items;
    },
    monitor: (cx, cy, s) => {
      const scr = IB.rect(cx - 50, cy - 38, 100, 66);
      return [
        { pts: scr, closed: true, smooth: false, w: 3.2, seed: s },
        { pts: [[cx - 6, cy + 28], [cx - 10, cy + 46], [cx + 10, cy + 46], [cx + 6, cy + 28]], smooth: false, w: 2.8, seed: s + 1 },
        { pts: [[cx - 26, cy + 48], [cx + 26, cy + 48]], w: 2.8, seed: s + 2 },
        { pts: [[cx - 40, cy - 2], [cx - 18, cy - 2], [cx - 10, cy - 20], [cx + 2, cy + 14], [cx + 12, cy - 6], [cx + 40, cy - 6]], smooth: false, w: 3, seed: s + 3 },
        { hatch: scr, color: P().sky, gap: 7, w: 3.2, alpha: 0.55, seed: s + 4 },
      ];
    },
  };

  /* taskRow(pg, [x, y], opts) — one row of the open checklist, `y` its text's baseline: an empty tick box and a little picture opts.icon ('roots' | 'heart' | 'tongues' | 'people' | 'dial' | 'monitor') drawn over opts.pic s (1.0) and scaled by opts.s (1: about 110 x 100 px), then 0.1 s later opts.text written in opts.px (64) at the handwriting rate, so the whole row takes IB.taskRow.time(text, pic). The box is never ticked: these are the jobs still to do. Returns the text's line box. */
  IB.taskRow = (pg, [x, y], o = {}) => {
    const { icon = null, text = '', px = 64, seed = 700, pic = 1.0, at = null, s = 1 } = o, bs = Math.round(px * 0.72), by = y - px * 0.62;
    const items = [{ pts: [[x, by], [x + bs, by - 2], [x + bs + 2, by + bs], [x - 1, by + bs + 1]], closed: true, smooth: false, w: 3.2, seed, cost: 80 }];
    const ix = x + bs + 40 + 56 * s, iy = by + bs / 2 - 6 * s, k = ([px_, py_]) => [ix + (px_ - ix) * s, iy + (py_ - iy) * s];   // opts.s scales the picture about its centre (lines keep their width)
    if (icon) items.push(...ICONS[icon](ix, iy, seed + 10).map((it) => (it.pts ? { ...it, pts: it.pts.map(k) } : it.hatch ? { ...it, hatch: it.hatch.map(k) } : { ...it, ...((p) => ({ x: p[0], y: p[1] }))(k([it.x, it.y])), px: it.px * s })));
    IB.sketch(pg, items, { seed, at, dur: pic });
    return IB.write(pg, text, x + bs + (icon ? 66 + 112 * s : 34), y, { px, seed: seed + 40, at: at == null ? null : at + pic + 0.1 });
  };
  IB.taskRow.time = (text, pic = 1.0) => pic + 0.1 + IB.writeTime(text);
  IB.taskRow.ICONS = Object.keys(ICONS);

  /* axesGlimpse(pg, [x, y], opts) — the four value axes at a glance, centred on [x, y]: four short level lines opts.w wide (200) and opts.gap apart (44), each with a mid tick and a dot hatched in opts.color (lavender) at opts.at positions (-1 .. 1 along the line). */
  IB.axesGlimpse = (pg, [x, y], o = {}) => {
    const { w = 200, gap = 44, color = P().lavender, pos = [-0.4, 0.25, 0.55, -0.15], seed = 760 } = o, items = [], dots = [];
    pos.forEach((p, i) => {
      const ly = y + (i - 1.5) * gap, dx = x + p * w * 0.42;
      items.push({ pts: [[x - w / 2, ly], [x + w / 2, ly + 1]], w: 2.8, seed: seed + i });
      items.push({ pts: [[x, ly - 8], [x, ly + 8]], w: 2.2, seed: seed + 10 + i, cost: 16 });
      const d = IB.ellipse(dx, ly, 10, 10, 10);
      items.push({ pts: d, closed: true, w: 2.6, seed: seed + 20 + i, cost: 30 });
      dots.push({ hatch: d, color, gap: 4, w: 3.4, cross: true, seed: seed + 30 + i, cost: 10 });
    });
    return IB.sketch(pg, [...items, ...dots], { seed, ...o });
  };

  /* unfinishedMap(pg, [x, y, w, h], opts) — a map still being drawn: a compass, a coast round the left of the box whose line breaks off toward the right with a few faint tries beyond it, a lake and the river out of it, three mountains, a flag where the trail starts; then the land hatched in opts.land (mint) only part of the way across, so the colour stops before the line does, the lake in opts.water (sky) and the flag in opts.flag (lavender). The right of the box is left blank paper. IB.unfinishedMap.start(box) is the flag's foot, where IB.dashTrail picks up. */
  const MAP = {
    coast: [[0.66, 0.08], [0.57, 0.05], [0.49, 0.11], [0.4, 0.07], [0.3, 0.1], [0.22, 0.06], [0.14, 0.15], [0.08, 0.27], [0.12, 0.36], [0.06, 0.47], [0.09, 0.6], [0.05, 0.7], [0.13, 0.82], [0.24, 0.86], [0.33, 0.94], [0.45, 0.9], [0.55, 0.95], [0.64, 0.91]],
    shade: [[0.4, 0.07], [0.3, 0.1], [0.22, 0.06], [0.14, 0.15], [0.08, 0.27], [0.12, 0.36], [0.06, 0.47], [0.09, 0.6], [0.05, 0.7], [0.13, 0.82], [0.24, 0.86], [0.33, 0.94], [0.42, 0.9], [0.45, 0.74], [0.4, 0.6], [0.46, 0.44], [0.41, 0.28], [0.45, 0.14]],
    river: [[0.31, 0.37], [0.27, 0.48], [0.31, 0.6], [0.27, 0.72], [0.29, 0.9]],
    flag: [0.18, 0.64],
  };
  IB.unfinishedMap = (pg, [x, y, w, h], o = {}) => {
    const { land = P().mint, water = P().sky, flag: fc = P().lavender, seed = 800 } = o, q = ([u, v]) => [x + u * w, y + v * h], k = Math.min(w, h) / 560;
    const lake = IB.ellipse(x + 0.31 * w, y + 0.29 * h, 0.06 * w, 0.075 * h, 14), [fx, fy] = q(MAP.flag), flag = [[fx, fy - 84 * k], [fx + 56 * k, fy - 70 * k], [fx, fy - 54 * k]];
    const mount = (u, v, s) => { const [px, py] = q([u, v - 0.045]); return [q([u - 0.035, v + 0.04]), [px, py - s * k], q([u + 0.035, v + 0.04])]; };
    const [cx, cy] = q([0.04, 0.9]), r = 34 * k;
    const items = [
      { pts: MAP.coast.map(q), seed, wob: 1.2 },
      { pts: [q([0.7, 0.07]), q([0.75, 0.09])], w: 2.4, tone: 0.4, seed: seed + 1, cost: 30 },
      { pts: [q([0.69, 0.92]), q([0.73, 0.9])], w: 2.4, tone: 0.4, seed: seed + 2, cost: 30 },
      { pts: lake, closed: true, w: 3, seed: seed + 3 },
      { pts: MAP.river.map(q), w: 2.6, wob: 1.4, seed: seed + 4 },
      { pts: mount(0.37, 0.74, 0), smooth: false, w: 3, seed: seed + 5, cost: 40 },
      { pts: mount(0.45, 0.7, 10), smooth: false, w: 3, seed: seed + 6, cost: 40 },
      { pts: mount(0.53, 0.75, 0), smooth: false, w: 3, seed: seed + 7, cost: 40 },
      { pts: [[fx, fy], [fx, fy - 86 * k]], w: 3, seed: seed + 8 },
      { pts: flag, closed: true, smooth: false, w: 2.8, seed: seed + 9, cost: 40 },
      { pts: [[cx, cy + r], [cx, cy - r]], w: 2.8, seed: seed + 20, cost: 30 },
      { pts: [[cx - r * 0.6, cy], [cx + r * 0.6, cy]], w: 2.4, seed: seed + 21, cost: 20 },
      { pts: [[cx - 8 * k, cy - r + 14 * k], [cx, cy - r - 2], [cx + 8 * k, cy - r + 14 * k]], smooth: false, w: 2.8, seed: seed + 22, cost: 20 },
      { hatch: MAP.shade.map(q), color: land, gap: 9, alpha: 0.6, seed: seed + 10 },
      { hatch: lake, color: water, gap: 6, seed: seed + 11 },
      { hatch: flag, color: fc, gap: 5, w: 3.4, seed: seed + 12, cost: 10 },
      { text: 'N', x: cx, y: cy - r - 12 * k, px: 34 * k, align: 'center', seed: seed + 13 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };
  IB.unfinishedMap.start = ([x, y, w, h]) => [x + MAP.flag[0] * w, y + MAP.flag[1] * h];

  /* pressed(pg, text, x, y, opts) — a line written over twice, the second pass a hair to the lower right and lighter, with IB.write's options: a heading that reads heavier in graphite without the felt-tip look of Gaegu 700. Both passes run in the same window. Returns the first pass's line box(es). */
  IB.pressed = (pg, text, x, y, o = {}) => {
    const k = (o.px || 56) / 112;
    const box = IB.write(pg, text, x, y, { tone: 0.85, ...o, weight: 400 });
    IB.write(pg, text, x + 2.5 * k, y + 1.5 * k, { ...o, weight: 400, tone: 0.6 });
    return box;
  };

  /* dashTrail(pg, pts, opts) — a dashed pencil path along pts: dashes opts.dash px long (22) every opts.every px (40), drawn one after another in order, so the path seems to be walked; the last dashes can run off the paper's edge. Graphite by default (w 3.4). */
  IB.dashTrail = (pg, pts, o = {}) => {
    const { dash = 22, every = 40, w = 3.4, color = IB.SHEET.lead, seed = 840 } = o, L = IB.pathLength(pts), items = [];
    const at = (d) => {
      for (let i = 1, s = 0; i < pts.length; i++) {
        const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        if (s + seg >= d || i === pts.length - 1) { const v = MG.clamp((d - s) / (seg || 1)); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * v, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * v]; }
        s += seg;
      }
      return pts[0];
    };
    for (let d = 6, k = 0; d + dash <= L; d += every, k++) items.push({ pts: [at(d), at(d + dash * 0.5), at(d + dash)], w, color, seed: seed + k, wob: 0.6 });
    return IB.sketch(pg, items, { seed, lift: 0, ...o });
  };
})(window);
