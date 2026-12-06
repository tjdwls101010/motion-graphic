/* lecture-3.js — the explaining pictures of the third lecture chapter (lecture/four-value-axes), drawn in pencil on paper: a value axis as a number line with a value word at each end, and a small picture for each end of the four axes (a nodding yes and a warning sign, a mug with a heart and calipers, an iceberg and a sticky note, an open hand with a question and a ticked box), then a seesaw, three dials taped in place and a model's token. Each is one IB.sketch (or a few in turn) drawn inside the window opts.at..at+dur, or whole without at; every picture is about 240 x 220 px round [x, y] at opts.s = 1. Needs ink.js, pencil.js and props/lecture-1.js. */
(function (g) {
  const MG = g.MG, IB = g.IB;
  const P = () => IB.SHEET.pencil;
  /* the share a..b (0..1) of a part's window, for a picture made of several parts drawn in turn */
  const part = (o, a, b) => (o.at == null ? {} : { at: o.at + (o.dur || 1.2) * a, dur: (o.dur || 1.2) * (b - a) });
  const rot = ([cx, cy], a) => ([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)];

  /* poleLine(pg, [x0, x1, y], opts) — a value axis: a long pencil line from x0 to x1 with an arrowhead at each end (the line runs both ways), a taller tick at its middle and opts.ticks small ones on each side (2). Graphite, w 3.6. */
  IB.poleLine = (pg, [x0, x1, y], o = {}) => {
    const { seed = 500, ticks = 2, head = 24, w = 3.6 } = o, mid = (x0 + x1) / 2, items = [];
    items.push({ pts: [[x0, y + 1], [mid, y - 2], [x1, y]], w, seed });
    for (const [x, s] of [[x0, -1], [x1, 1]]) {
      items.push({ pts: [[x - s * head, y - head * 0.55], [x + s * 2, y]], w, smooth: false, seed: seed + (s > 0 ? 3 : 1), cost: 30 });
      items.push({ pts: [[x - s * head, y + head * 0.55], [x + s * 2, y]], w, smooth: false, seed: seed + (s > 0 ? 4 : 2), cost: 30 });
    }
    items.push({ pts: [[mid, y - 22], [mid, y + 22]], w: 3, smooth: false, seed: seed + 5, cost: 24 });
    for (let k = 1; k <= ticks; k++) for (const s of [-1, 1]) {
      const tx = mid + (s * k * (x1 - x0 - 2 * head)) / (2 * (ticks + 1));
      items.push({ pts: [[tx, y - 11], [tx, y + 11]], w: 2.6, smooth: false, seed: seed + 6 + k * 2 + (s > 0), cost: 14 });
    }
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* poleLabel(pg, [x, y], opts) — the words at one end of a value axis whose line runs at y: opts.ko darkened by going over it twice a hair apart (opts.px, 78; heavier than plain writing without the flat marker look of Gaegu's bold) with opts.en after it (0.62 of px) on a baseline above the line, and opts.values (opts.vpx, 50) under the line. opts.align 'left' starts both at x (the left end), 'right' ends both at x. Written in that order, Korean first, inside the window. Returns { ko, en, values }, the line boxes. */
  IB.poleLabel = (pg, [x, y], o = {}) => {
    const { ko = '', en = '', values = '', align = 'left', px = 78, vpx = 50, seed = 520, rate = 11 } = o, epx = Math.round(px * 0.62), gap = px * 0.24, by = y - 28, vy = y + 30 + vpx;
    // where each piece goes: measure without drawing (u 0), then lay the Korean and English end to end against x
    const kw = IB.write(pg, ko, 0, by, { px, u: 0 }), ew = IB.write(pg, en, 0, by, { px: epx, u: 0 });
    const w = kw.x1 - kw.x0 + gap + (ew.x1 - ew.x0), kx = align === 'right' ? x - w : x;
    const parts = [ko, en, values].map((t) => IB.writeTime(t, rate)), lift = 0.15, sum = parts.reduce((a, b) => a + b, 0) + 2 * lift;
    const win = (i) => {
      if (o.at == null) return {};
      const k = (o.dur || sum) / sum, at = o.at + (parts.slice(0, i).reduce((a, b) => a + b, 0) + i * lift) * k;
      return { at, rate: rate / k };
    };
    IB.write(pg, ko, kx + 2, by + 1.5, { px, seed: seed + 3, tone: 0.6, ...win(0) });
    const kb = IB.write(pg, ko, kx, by, { px, seed, ...win(0) });
    const eb = IB.write(pg, en, kb.x1 + gap, by, { px: epx, seed: seed + 1, ...win(1) });
    const vb = IB.write(pg, values, x, vy, { px: vpx, align, seed: seed + 2, ...win(2) });
    return { ko: kb, en: eb, values: vb };
  };

  /* yesNod(pg, [x, y], opts) — deference: a doodled face smiling and nodding (two short arcs of motion over its head) and a speech bubble saying opts.say ('네!') hatched in opts.color (yellow). */
  IB.yesNod = (pg, [x, y], o = {}) => {
    const { say = '네!', color = P().yellow, seed = 540, s = 1 } = o, fx = x - 52 * s, fy = y + 26 * s, r = 38 * s;
    IB.doodleFace(pg, [fx, fy], { r, mood: 'smile', look: 0.6, seed, ...part(o, 0, 0.42) });
    // short arcs round the top of the head on both sides, the way a comic shows a head bobbing
    const nod = [];
    for (const k of [-1, 1]) for (const m of [1.32, 1.58]) nod.push({ pts: IB.ellipse(fx, fy, r * m, r * m, 5, k < 0 ? -2.45 : -0.69, k < 0 ? -1.95 : -1.19), w: 2.8, seed: seed + 10 + nod.length });
    IB.sketch(pg, nod, { seed: seed + 10, ...part(o, 0.44, 0.54) });
    return IB.speech(pg, [x - 24 * s, y - 118 * s, 160 * s, 100 * s], { text: [say], px: 58 * s, weight: 700, fill: color, tail: [fx + r * 0.9, fy - r * 0.9], lw: 3.2, seed: seed + 20, ...part(o, 0.56, 1) });
  };

  /* cautionSign(pg, [x, y], opts) — caution: a warning triangle with an exclamation mark, on a short post standing on a strip of ground, hatched in opts.color (mustard). */
  IB.cautionSign = (pg, [x, y], o = {}) => {
    const { color = P().mustard, seed = 560, s = 1 } = o, q = (dx, dy) => [x + dx * s, y + dy * s];
    const tri = [q(0, -112), q(98, 52), q(-98, 52)], inner = [q(0, -82), q(72, 38), q(-72, 38)];
    const items = [
      { pts: [q(-8, 52), q(-9, 112)], w: 3.2, smooth: false, seed: seed + 1 },
      { pts: [q(8, 52), q(9, 112)], w: 3.2, smooth: false, seed: seed + 2 },
      { pts: tri, closed: true, smooth: false, seed, w: 3.8 },
      { pts: inner, closed: true, smooth: false, seed: seed + 3, w: 2.6 },
      { pts: [q(-86, 113), q(0, 111), q(90, 114)], w: 3, seed: seed + 4 },
      { pts: [q(1, -46), q(-1, 4)], w: 9, smooth: false, seed: seed + 5, cost: 40 },
      { pts: IB.ellipse(x, y + 22 * s, 5.5 * s, 5.5 * s, 8), closed: true, w: 6, seed: seed + 6, cost: 20 },
      { hatch: tri, color, seed: seed + 7, gap: 7 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* heartMug(pg, [x, y], opts) — warmth: a mug with its handle on the right and three curls of steam, a heart on its side hatched in opts.color (lavender) and the mug lightly in opts.body (yellow). */
  IB.heartMug = (pg, [x, y], o = {}) => {
    const { color = P().lavender, body = P().yellow, seed = 580, s = 1 } = o, q = (dx, dy) => [x + dx * s, y + dy * s];
    const cup = [q(-78, -28), q(-72, 88), q(-58, 108), q(48, 108), q(62, 88), q(68, -28)];
    const rim = IB.ellipse(x - 5 * s, y - 28 * s, 73 * s, 14 * s, 18);
    const handle = [q(66, 0), q(100, -4), q(112, 24), q(100, 58), q(64, 66)];
    const heart = [q(-5, 82), q(-40, 52), q(-44, 30), q(-30, 18), q(-14, 22), q(-5, 34), q(4, 22), q(20, 18), q(34, 30), q(30, 52)];
    const steam = (dx) => [q(dx, -52), q(dx - 10, -70), q(dx + 6, -88), q(dx - 6, -108), q(dx + 4, -122)];
    const items = [
      { pts: rim, closed: true, seed },
      { pts: cup, seed: seed + 1 },
      { pts: handle, seed: seed + 2, w: 3.4 },
      { pts: heart, closed: true, seed: seed + 3, w: 3 },
      ...[-38, -4, 30].map((dx, i) => ({ pts: steam(dx), w: 2.6, seed: seed + 5 + i })),
      { hatch: [...cup, ...IB.ellipse(x - 5 * s, y - 28 * s, 73 * s, 14 * s, 9, 0, Math.PI)], color: body, seed: seed + 9, gap: 9, alpha: 0.5 },
      { hatch: heart, color, seed: seed + 10, gap: 5, cross: true },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* calipers(pg, [x, y], opts) — rigor: vernier calipers closed on a small bead, the beam ruled with ticks and the sliding jaw hatched in opts.color (sky). */
  IB.calipers = (pg, [x, y], o = {}) => {
    const { color = P().sky, seed = 600, s = 1 } = o, q = (dx, dy) => [x + dx * s, y + dy * s];
    const beam = [q(-122, -78), q(126, -78), q(126, -46), q(-122, -46)];
    const fixed = [q(-122, -46), q(-122, 70), q(-104, 96), q(-84, 72), q(-84, -46)];
    const slide = [q(-6, -92), q(56, -92), q(56, -32), q(-6, -32)];
    const jaw = [q(-6, -32), q(-6, 72), q(14, 96), q(30, 70), q(30, -32)];
    const bead = IB.ellipse(x - 45 * s, y + 22 * s, 38 * s, 40 * s, 16);   // held between the jaws' inner edges (-84 and -6)
    const items = [
      { pts: beam, closed: true, smooth: false, seed },
      { pts: fixed, smooth: false, seed: seed + 1 },
      { pts: slide, closed: true, smooth: false, seed: seed + 2 },
      { pts: jaw, smooth: false, seed: seed + 3 },
      { pts: bead, closed: true, seed: seed + 4, w: 3 },
    ];
    for (let i = 1; i < 14; i++) { const tx = -118 + i * 17.5; if (tx > -10 && tx < 60) continue; items.push({ pts: [q(tx, -78), q(tx, i % 5 ? -68 : -60)], w: 2.2, smooth: false, seed: seed + 10 + i, cost: 10 }); }
    items.push({ hatch: slide, color, seed: seed + 30, gap: 6 }, { hatch: jaw, color, seed: seed + 31, gap: 6 }, { hatch: bead, color: P().mustard, seed: seed + 32, gap: 8, alpha: 0.55 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* icebergBelow(pg, [x, y], opts) — depth: an iceberg with a small tip above a wavy waterline and a far larger mass below it, the part under water hatched in opts.color (sky). */
  IB.icebergBelow = (pg, [x, y], o = {}) => {
    const { color = P().sky, seed = 620, s = 1 } = o, q = (dx, dy) => [x + dx * s, y + dy * s], wl = -44;
    const tip = [q(-50, wl), q(-30, wl - 46), q(-8, wl - 76), q(10, wl - 56), q(26, wl - 64), q(50, wl)];
    const below = [q(-50, wl), q(-98, wl + 34), q(-110, wl + 92), q(-72, wl + 130), q(-34, wl + 172), q(32, wl + 160), q(86, wl + 118), q(112, wl + 58), q(90, wl + 20), q(50, wl)];
    const water = [];
    for (let k = 0; k <= 12; k++) water.push(q(-128 + k * 21.5, wl + (k % 2 ? -5 : 4)));
    const items = [
      { pts: water, w: 3, seed: seed + 1 },
      { pts: tip, smooth: false, seed },
      { pts: below, smooth: false, seed: seed + 2, w: 3 },
      { pts: [q(-8, wl + 8), q(-26, wl + 70), q(-34, wl + 140)], smooth: false, w: 2.2, seed: seed + 3, cost: 40 },   // facets of the ice
      { pts: [q(-26, wl + 70), q(40, wl + 96), q(86, wl + 118)], smooth: false, w: 2.2, seed: seed + 4, cost: 40 },
      { hatch: below, color, seed: seed + 5, gap: 7 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* stickyNote(pg, [x, y], opts) — brevity: a square sticky note tipped a little, its bottom-right corner curling up, hatched in opts.color (yellow), with one short bold arrow on it. */
  IB.stickyNote = (pg, [x, y], o = {}) => {
    const { color = P().yellow, seed = 640, s = 1, tilt = -0.07 } = o, R = rot([x, y], tilt), q = (dx, dy) => R([x + dx * s, y + dy * s]);
    const note = [q(-90, -88), q(90, -88), q(90, 54), q(56, 90), q(-90, 90)];
    const curl = [q(90, 54), q(62, 60), q(56, 90)];
    const items = [
      { pts: note, closed: true, smooth: false, seed },
      { pts: curl, seed: seed + 1, w: 2.8 },
      { pts: [q(-50, 2), q(40, 0)], w: 7, smooth: false, seed: seed + 2 },
      { pts: [q(14, -26), q(44, 0), q(14, 26)], w: 7, smooth: false, seed: seed + 3 },
      { hatch: note, color, seed: seed + 4, gap: 7 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* askHand(pg, [x, y], opts) — candor: an open hand held up, palm out and fingers apart, its cuff hatched in opts.color (lavender), with a question mark beside it: owning up to what it does not know. */
  IB.askHand = (pg, [x, y], o = {}) => {
    const { color = P().lavender, seed = 660, s = 1 } = o, cx = x - 22 * s, by = y - 6 * s;
    const finger = (bx, fy, len, a, hw) => {
      const d = [Math.sin(a), -Math.cos(a)], n = [Math.cos(a), Math.sin(a)], tc = [bx + d[0] * len, fy + d[1] * len], pts = [[bx - n[0] * hw, fy - n[1] * hw]];
      for (let k = 0; k <= 6; k++) { const th = Math.PI - (k / 6) * Math.PI; pts.push([tc[0] + n[0] * hw * Math.cos(th) + d[0] * hw * Math.sin(th), tc[1] + n[1] * hw * Math.cos(th) + d[1] * hw * Math.sin(th)]); }
      pts.push([bx + n[0] * hw, fy + n[1] * hw]);
      return pts;
    };
    const hw = 12 * s, outline = [[cx - 42 * s, by + 100 * s], [cx - 52 * s, by + 56 * s]];
    outline.push(...finger(cx - 58 * s, by + 34 * s, 48 * s, -0.95, 14 * s));   // the thumb, out to the left
    [[-38, 68, -0.14], [-12, 82, -0.04], [14, 78, 0.06], [39, 60, 0.18]].forEach(([dx, len, a]) => outline.push(...finger(cx + dx * s, by, len * s, a, hw)));
    outline.push([cx + 54 * s, by + 40 * s], [cx + 44 * s, by + 100 * s]);
    const cuff = [[cx - 50 * s, by + 100 * s], [cx + 52 * s, by + 100 * s], [cx + 54 * s, by + 134 * s], [cx - 52 * s, by + 134 * s]];
    const items = [
      { pts: outline, closed: true, seed, w: 3.4 },
      { pts: cuff, closed: true, smooth: false, seed: seed + 1, w: 3 },
      { hatch: cuff, color, seed: seed + 3, gap: 6 },
      { text: '?', x: x + 92 * s, y: y - 30 * s, px: 120 * s, weight: 700, align: 'center', seed: seed + 4 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* doneBox(pg, [x, y], opts) — execution: a finished task, a big tick box with a bold tick running out past its corner, the box hatched lightly in opts.color (sky). */
  IB.doneBox = (pg, [x, y], o = {}) => {
    const { color = P().sky, seed = 680, s = 1 } = o, q = (dx, dy) => [x + dx * s, y + dy * s];
    const box = [q(-82, -70), q(70, -74), q(74, 82), q(-78, 84)];
    const items = [
      { pts: box, closed: true, smooth: false, seed, w: 3.8 },
      { pts: [q(-50, 2), q(-14, 46), q(96, -104)], w: 10, smooth: false, seed: seed + 1, wob: 1.2 },
      { hatch: box, color, seed: seed + 2, gap: 8, alpha: 0.6 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* seesaw(pg, [x, base], opts) — a plank on a three-cornered pivot standing on `base`, tipped by opts.tilt (radians, + lowers the right), with a block at each end: opts.sizes [left, right] (px, 120 and 80) hatched in opts.colors and named by opts.labels written over them (opts.px, 52). Both ends carry something; the heavier one sits low. About 680 x 300 px at opts.s = 1. */
  IB.seesaw = (pg, [x, b], o = {}) => {
    const { tilt = -0.14, sizes = [120, 80], colors = [P().lavender, P().sky], labels = ['', ''], seed = 700, s = 1, px = 52 } = o;
    const top = [x, b - 96 * s], R = rot(top, tilt), arm = 310 * s, th = 16 * s;
    const plank = [R([x - arm, top[1] - th]), R([x + arm, top[1] - th]), R([x + arm, top[1]]), R([x - arm, top[1]])];
    const block = (k) => { const z = sizes[k] * s, cx = x + (k ? 1 : -1) * (arm - z / 2 - 30 * s), y0 = top[1] - th; return [R([cx - z / 2, y0]), R([cx + z / 2, y0]), R([cx + z / 2, y0 - z]), R([cx - z / 2, y0 - z])]; };
    const A = block(0), B = block(1), pivot = [[x - 62 * s, b], [x, top[1] + 2], [x + 62 * s, b]];
    const items = [
      { pts: [[x - 260 * s, b + 2], [x, b - 1], [x + 260 * s, b + 1]], w: 3, seed: seed + 1 },
      { pts: pivot, smooth: false, seed },
      { pts: plank, closed: true, smooth: false, seed: seed + 2 },
      { pts: A, closed: true, smooth: false, seed: seed + 3 },
      { pts: B, closed: true, smooth: false, seed: seed + 4 },
      { hatch: A, color: colors[0], seed: seed + 5, gap: 7 },
      { hatch: B, color: colors[1], seed: seed + 6, gap: 7 },
    ];
    [A, B].forEach((blk, k) => {
      if (!labels[k]) return;
      const cx = (blk[2][0] + blk[3][0]) / 2, cy = (blk[2][1] + blk[3][1]) / 2;
      items.push({ text: labels[k], x: cx, y: cy - 22 * s, px, align: 'center', seed: seed + 8 + k });
    });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* knobs(pg, [x, y], opts) — the things held fixed: a panel of opts.labels.length round dials centred on [x, y], every pointer set to the same mark, a strip of masking tape (hatched in opts.color, yellow) stuck across each so it cannot turn, and the labels written under the panel (opts.px, 50). opts.gap: dial spacing (220). */
  IB.knobs = (pg, [x, y], o = {}) => {
    const { labels = ['', '', ''], color = P().yellow, seed = 720, s = 1, gap = 220, px = 50, r = 62 } = o, n = labels.length, R = r * s, G = gap * s;
    const x0 = x - ((n - 1) * G) / 2, w = (n - 1) * G + 2 * R + 70 * s, h = 2 * R + 70 * s;
    const items = [{ pts: [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], closed: true, smooth: false, seed }];
    const tapes = [];
    labels.forEach((_, i) => {
      const cx = x0 + i * G, a = -2.2;
      items.push({ pts: IB.ellipse(cx, y, R, R, 18), closed: true, seed: seed + 10 + i, w: 3.4 });
      for (let k = 0; k < 5; k++) { const ta = -3.6 + k * 0.9; items.push({ pts: [[cx + Math.cos(ta) * (R + 6), y + Math.sin(ta) * (R + 6)], [cx + Math.cos(ta) * (R + 16), y + Math.sin(ta) * (R + 16)]], w: 2.2, smooth: false, seed: seed + 20 + i * 5 + k, cost: 10 }); }
      items.push({ pts: [[cx, y], [cx + Math.cos(a) * R * 0.78, y + Math.sin(a) * R * 0.78]], w: 5, smooth: false, seed: seed + 50 + i });
      const T = rot([cx, y + R * 0.2], 0.5 - i * 0.18);
      tapes.push([T([cx - R * 1.05, y + R * 0.02]), T([cx + R * 1.05, y + R * 0.02]), T([cx + R * 1.0, y + R * 0.38]), T([cx - R * 1.08, y + R * 0.4])]);
    });
    tapes.forEach((t, i) => items.push({ pts: t, closed: true, smooth: false, seed: seed + 60 + i, w: 2.4 }));
    tapes.forEach((t, i) => items.push({ hatch: t, color, seed: seed + 70 + i, gap: 5, alpha: 0.75 }));
    labels.forEach((l, i) => l && items.push({ text: l, x: x0 + i * G, y: y + h / 2 + px * 1.15, px, align: 'center', seed: seed + 80 + i }));
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* modelToken(pg, [x, y], opts) — a model as a round counter waiting to be placed on an axis: a circle (opts.r, 46) hatched in opts.color with a question mark in it and opts.label written under it (opts.px, 44), opts.below px lower than usual (to clear a line it rests on). */
  IB.modelToken = (pg, [x, y], o = {}) => {
    const { r = 46, color = P().lavender, label = '', seed = 760, px = 44, below = 0 } = o, c = IB.ellipse(x, y, r, r, 18);
    const items = [{ pts: c, closed: true, seed, w: 3.4 }, { hatch: c, color, seed: seed + 1, gap: 6 }, { text: '?', x, y: y + r * 0.42, px: r * 1.3, weight: 700, align: 'center', seed: seed + 2 }];
    if (label) items.push({ text: label, x, y: y + r + px * 1.1 + below, px, align: 'center', seed: seed + 3 });
    return IB.sketch(pg, items, { seed, ...o });
  };
})(window);
