/* lecture-4.js — the explaining pictures of the fourth lecture chapter (lecture/models-lean), drawn in pencil on paper: a hand-drawn chart of how far each model leans along the four value axes, in standard deviations (σ) from the mean of all conversations, and a small sketch of each model's habits. The chart is a σ ruler with a dashed zero line, a spine per axis with its two poles written above its ends, and a coloured-pencil arrow per model whose length is to scale; the habits are a cheerful sticky note with a thumbs-up, a short straight arrow into a target, and a page critiqued in graphite with a warning sign and a chain of reasons. A bell of all conversations shows how small the models' leans are next to 1σ. Each is one IB.sketch: strokes in the order a hand draws them (outlines, then coloured pencil, then words), drawn inside the window opts.at..at+dur, or whole without at. Needs ink.js and pencil.js. */
(function (g) {
  const MG = g.MG, IB = g.IB;
  const P = () => IB.SHEET.pencil;
  const rrect = (x, y, w, h, r = 12) => [[x + r, y], [x + w - r, y], [x + w, y + r], [x + w, y + h - r], [x + w - r, y + h], [x + r, y + h], [x, y + h - r], [x, y + r]];
  const dashes = (x0, y0, x1, y1, dash, gap, w, seed, cost = 10) => {
    const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, out = [];
    for (let s = 0, i = 0; s < L; s += dash + gap, i++) { const e = Math.min(L, s + dash); out.push({ pts: [[x0 + ux * s, y0 + uy * s], [x0 + ux * e, y0 + uy * e]], w, seed: seed + i, cost, smooth: false }); }
    return out;
  };

  /* sigmaRuler(pg, [zero, y, k], opts) — the chart's scale: a short ruler at height y centred on the zero point `zero`, with a tick every 0.1σ (k px) out to opts.n steps each side, '0' over the middle and '0.1σ', '0.2σ'... over the others (opts.px, 40), then the zero line dashed down to opts.down. */
  IB.sigmaRuler = (pg, [z, y, k], o = {}) => {
    const { n = 2, px = 40, down = y + 600, seed = 400 } = o, items = [{ pts: [[z - n * k - 20, y], [z + n * k + 20, y]], w: 3, seed }];
    for (let i = -n; i <= n; i++) items.push({ pts: [[z + i * k, y - (i ? 10 : 14)], [z + i * k, y + (i ? 10 : 14)]], w: i ? 2.6 : 3.4, smooth: false, seed: seed + 10 + i, cost: 24 });
    items.push(...dashes(z, y + 26, z, down, 18, 14, 2.6, seed + 30));
    for (let i = -n; i <= n; i++) items.push({ text: i ? `${(Math.abs(i) / 10).toFixed(1)}σ` : '0', x: z + i * k, y: y - 24, px: i ? px : px * 1.2, align: 'center', seed: seed + 60 + i });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* sigmaAxis(pg, [x0, x1, y], opts) — one value axis: a long graphite spine from x0 to x1 at height y with a small barb at each end (it runs on both ways), a tick every 0.1σ (opts.k px) from opts.zero, and its two poles (opts.poles, ['', '']) written in opts.px (60) just past its ends, level with it: the left one ending 20 px before x0, the right one starting 20 px after x1. */
  IB.sigmaAxis = (pg, [x0, x1, y], o = {}) => {
    const { poles = ['', ''], px = 60, zero = (x0 + x1) / 2, k = 180, seed = 420 } = o;
    const items = [{ pts: [[x0, y + 1], [(x0 + x1) / 2, y - 1], [x1, y]], w: 3.2, seed }];
    items.push({ pts: [[x0 + 16, y - 10], [x0, y + 1], [x0 + 16, y + 11]], w: 3, smooth: false, seed: seed + 1, cost: 40 });
    items.push({ pts: [[x1 - 16, y - 11], [x1, y], [x1 - 16, y + 10]], w: 3, smooth: false, seed: seed + 2, cost: 40 });
    for (let i = -6; i <= 6; i++) { const tx = zero + i * k; if (i && tx > x0 + 30 && tx < x1 - 30) items.push({ pts: [[tx, y - 8], [tx, y + 8]], w: 2.4, smooth: false, seed: seed + 10 + i, cost: 16 }); }
    if (poles[0]) items.push({ text: poles[0], x: x0 - 20, y: y + px * 0.34, px, align: 'right', seed: seed + 30 });
    if (poles[1]) items.push({ text: poles[1], x: x1 + 20, y: y + px * 0.34, px, seed: seed + 31 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* sigmaArrow(pg, [zero, y], sigma, opts) — one model's lean on one axis: a coloured-pencil arrow from the zero line, |sigma| * 10 * opts.k px long (k px per 0.1σ, 180), to the right for sigma > 0 and to the left for sigma < 0, opts.h (24) thick, outlined and hatched in opts.color, with its size written past its tip in graphite (opts.value, or |sigma| to two places; opts.px, 46). The outline runs out along one edge and back along the other, so the arrow is seen to grow to its length before it is filled. */
  IB.sigmaArrow = (pg, [z, y], sigma, o = {}) => {
    const { k = 180, h = 24, color = P().lavender, px = 46, seed = 440, value = Math.abs(sigma).toFixed(2) } = o;
    const s = sigma < 0 ? -1 : 1, len = Math.abs(sigma) * 10 * k, head = Math.min(h * 1.4, len * 0.45), hw = h * 0.95, b = z + s * 4, tip = z + s * len;
    const q = (dx, dy) => [b + s * dx, y + dy], neck = len - 4 - head;
    const outline = [q(0, -h / 2), q(neck, -h / 2), q(neck, -hw), [tip, y], q(neck, hw), q(neck, h / 2), q(0, h / 2)];
    const items = [
      { pts: outline, closed: true, smooth: false, w: 3.2, color, tone: 0.95, seed, wob: 0.6 },
      { hatch: outline, color, gap: 5.5, w: 4, alpha: 0.9, seed: seed + 1, cost: 60 + len * 0.3 },
    ];
    if (value) items.push({ text: value, x: tip + s * 16, y: y + px * 0.34, px, align: s > 0 ? 'left' : 'right', seed: seed + 2 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* modelKey(pg, [x, y], opts) — a chart key: a short arrow hatched in opts.color and the model's name opts.name written after it in graphite, `y` the name's baseline (opts.px, 56). */
  IB.modelKey = (pg, [x, y], o = {}) => {
    const { name = '', color = P().lavender, px = 56, seed = 460 } = o, my = y - px * 0.3;
    const sw = [[x, my - 10], [x + 52, my - 10], [x + 52, my - 20], [x + 80, my], [x + 52, my + 20], [x + 52, my + 10], [x, my + 10]];
    return IB.sketch(pg, [
      { pts: sw, closed: true, smooth: false, w: 3, color, tone: 0.95, seed, wob: 0.6 },
      { hatch: sw, color, gap: 5, w: 4, seed: seed + 1 },
      { text: name, x: x + 104, y, px, seed: seed + 2 },
    ], { seed, ...o });
  };

  /* thumbsNote(pg, [x, y], opts) — a cheerful sticky note: a square note opts.size (190) px with its top-left at [x, y] and its bottom-right corner turned up, hatched lightly in opts.color, a doodled smiling face and opts.text (44 px) on it, and a thumbs-up drawn beside it to the right with two little lines of glee. */
  IB.thumbsNote = (pg, [x, y], o = {}) => {
    const { size: S = 190, color = P().mustard, text = '좋아요!', seed = 480 } = o, f = S * 0.2;
    const note = [[x, y], [x + S, y + 4], [x + S - 2, y + S - f], [x + S - f, y + S], [x + 2, y + S - 2]];
    const fold = [[x + S - 2, y + S - f], [x + S - f * 0.9, y + S - f * 0.95], [x + S - f, y + S]];
    const fx = x + S / 2, fy = y + S * 0.38, r = S * 0.2, face = IB.ellipse(fx, fy, r, r * 1.04, 14);
    const eye = (d) => IB.ellipse(fx + d * r * 0.38, fy - r * 0.18, 3.5, 4.5, 6);
    // the hand: a fist seen from the side with its thumb up, cuff to the left; unit 1 = S / 190
    const u = S / 190, hx = x + S + 34 * u, hy = y + S * 0.18, p = (dx, dy) => [hx + dx * u, hy + dy * u];
    const hand = [p(26, 150), p(26, 70), p(40, 58), p(52, 38), p(56, 8), p(66, -4), p(80, 0), p(84, 18), p(80, 54), p(122, 56), p(134, 68), p(132, 84), p(124, 90), p(134, 100), p(130, 116), p(122, 120), p(128, 132), p(120, 146), p(108, 150)];
    const cuff = [p(0, 64), p(26, 64), p(26, 156), p(0, 156)];
    const items = [
      { pts: note, closed: true, smooth: false, w: 3, seed },
      { pts: fold, smooth: false, w: 2.6, seed: seed + 1, cost: 30 },
      { pts: face, closed: true, w: 3, seed: seed + 2 },
      { pts: eye(-1), closed: true, w: 4, seed: seed + 3, cost: 12 },
      { pts: eye(1), closed: true, w: 4, seed: seed + 4, cost: 12 },
      { pts: IB.ellipse(fx, fy + r * 0.05, r * 0.55, r * 0.5, 8, 0.35, Math.PI - 0.35), w: 3, seed: seed + 5 },
      { pts: hand, closed: true, w: 3.2, seed: seed + 6 },
      { pts: [p(84, 90), p(124, 90)], w: 2.4, seed: seed + 7, cost: 20 },
      { pts: [p(84, 120), p(122, 120)], w: 2.4, seed: seed + 8, cost: 20 },
      { pts: cuff, closed: true, smooth: false, w: 3, seed: seed + 9 },
      { pts: [p(100, -22), p(110, -44)], w: 2.6, seed: seed + 10, cost: 16 },
      { pts: [p(118, -6), p(140, -20)], w: 2.6, seed: seed + 11, cost: 16 },
      { hatch: note, color, gap: 8, w: 3.6, alpha: 0.4, seed: seed + 12 },
      { hatch: cuff, color, gap: 6, seed: seed + 13 },
    ];
    if (text) items.push({ text, x: fx - f * 0.25, y: y + S * 0.8, px: 44, align: 'center', seed: seed + 14 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* dartTarget(pg, [x, y], opts) — a target of three rings (opts.r, 80) with its bull hatched in opts.color, and then a short straight arrow flown in from the left (opts.reach, 2.2 r) stuck in its centre, fletched at its tail. */
  IB.dartTarget = (pg, [x, y], o = {}) => {
    const { r = 80, color = P().sky, reach = r * 2.2, seed = 500 } = o, bull = IB.ellipse(x, y, r * 0.3, r * 0.3, 12), tail = x - reach;
    const items = [
      { pts: IB.ellipse(x, y, r, r * 1.02, 22), closed: true, w: 3.2, seed },
      { pts: IB.ellipse(x, y, r * 0.64, r * 0.66, 18), closed: true, w: 3, seed: seed + 1 },
      { pts: bull, closed: true, w: 3, seed: seed + 2 },
      { hatch: bull, color, gap: 5, cross: true, seed: seed + 9 },
      { hatch: IB.ellipse(x, y, r * 0.64, r * 0.66, 18), color, gap: 9, alpha: 0.4, seed: seed + 10, cost: 60 },
      // the arrow, flown in after the target is coloured: its head is buried in the bull, so only a short collar of barbs shows
      { pts: [[tail, y - 2], [x - 4, y]], smooth: false, w: 3.8, seed: seed + 3 },
      { pts: [[x - 22, y - 11], [x - 4, y], [x - 22, y + 11]], smooth: false, w: 3.4, seed: seed + 4, cost: 30 },
      { pts: [[tail + 4, y - 2], [tail - 16, y - 20]], w: 2.8, seed: seed + 5, cost: 20 },
      { pts: [[tail + 22, y - 2], [tail + 2, y - 20]], w: 2.8, seed: seed + 6, cost: 20 },
      { pts: [[tail + 4, y - 1], [tail - 16, y + 17]], w: 2.8, seed: seed + 7, cost: 20 },
      { pts: [[tail + 22, y - 1], [tail + 2, y + 17]], w: 2.8, seed: seed + 8, cost: 20 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* critiquePage(pg, [x, y, w, h], opts) — the work of someone being critiqued frankly, in graphite (never red): a page of text lines on the left (0.36 w) with one line ringed, one struck through and a '?' in the margin; on the right a warning triangle hatched in opts.color with a '!' in it, and under it a chain of reasons, opts.chain (['왜냐하면…', '그러니…'], 44 px), each step led by a small bent arrow. */
  IB.critiquePage = (pg, [x, y, w, h], o = {}) => {
    const { color = P().lavender, chain = ['왜냐하면…', '그러니…'], px = 44, seed = 520 } = o, pw = w * 0.36;
    const items = [{ pts: IB.rect(x, y, pw, h), closed: true, smooth: false, w: 3, seed }];
    const rows = 5, top = y + h * 0.18, step = (h * 0.72) / (rows - 1);
    for (let i = 0; i < rows; i++) items.push({ pts: [[x + 20, top + i * step], [x + pw - 20 - (i % 2) * pw * 0.25, top + i * step - 1]], w: 2.4, seed: seed + 2 + i, cost: 40 });
    const ry = top + step;
    items.push({ pts: IB.ellipse(x + pw * 0.48, ry, pw * 0.46, 24, 16, -2.4, -2.4 + Math.PI * 2.15), w: 3.2, seed: seed + 10 });
    items.push({ pts: [[x + 14, top + 3 * step + 2], [x + pw * 0.55, top + 3 * step - 3], [x + pw - 14, top + 3 * step - 8]], w: 3.6, seed: seed + 11 });
    items.push({ text: '?', x: x + pw + 26, y: top + step + 16, px: 58, weight: 700, align: 'center', seed: seed + 12 });
    // the warning sign, top right
    const tx = x + w * 0.66, th = h * 0.46, tri = [[tx, y], [tx + th * 0.62, y + th], [tx - th * 0.62, y + th]];
    items.push({ pts: tri, closed: true, smooth: false, w: 3.4, seed: seed + 20 });
    items.push({ pts: [[tx, y + th * 0.3], [tx, y + th * 0.66]], w: 5, seed: seed + 21, cost: 30 });
    items.push({ pts: IB.ellipse(tx, y + th * 0.82, 3, 3, 6), closed: true, w: 5, seed: seed + 22, cost: 12 });
    items.push({ hatch: tri, color, gap: 6, seed: seed + 23 });
    // the chain of reasons under it
    const cx = x + pw + 70;
    chain.forEach((c, i) => {
      const by = y + th + 30 + px * 0.9 + i * px * 1.25, ax = cx + i * 34;
      if (i) items.push({ pts: [[ax - 20, by - px * 1.25 + 10], [ax - 20, by - px * 0.35], [ax - 2, by - px * 0.35]], w: 2.8, seed: seed + 30 + i, cost: 30 });
      if (i) items.push({ pts: [[ax - 12, by - px * 0.35 - 8], [ax - 1, by - px * 0.35], [ax - 12, by - px * 0.35 + 8]], w: 2.6, smooth: false, seed: seed + 40 + i, cost: 16 });
      items.push({ text: c, x: ax + 6, y: by, px, seed: seed + 50 + i });
    });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* spreadHill(pg, [cx, base, sd], opts) — how much single conversations vary: a bell of all of them centred on cx, standing on a baseline at `base`, opts.h (220) tall with sd px per 1σ, drawn out to opts.reach (2.6) σ each side and hatched lightly in opts.color (none by default), the mean dashed up its middle and a double arrow at mid-height from the mean to 1σ, labelled opts.label ('1σ', 48 px) just above and past its right end, outside the bell. */
  IB.spreadHill = (pg, [cx, base, sd], o = {}) => {
    const { h = 220, reach = 2.6, color = null, label = '1σ', px = 48, seed = 540 } = o, curve = [];
    for (let i = 0; i <= 40; i++) { const v = reach * (-1 + i / 20); curve.push([cx + v * sd, base - h * Math.exp(-v * v / 2)]); }
    const my = base - h * Math.exp(-0.5), items = [
      { pts: [[cx - (reach + 0.2) * sd, base], [cx + (reach + 0.2) * sd, base - 1]], w: 3, seed },
      { pts: curve, w: 3.4, seed: seed + 1 },
      ...dashes(cx, base - 4, cx, base - h - 10, 14, 12, 2.4, seed + 10),
      { pts: [[cx + 6, my], [cx + sd - 6, my]], w: 2.8, smooth: false, seed: seed + 30 },
      { pts: [[cx + 22, my - 10], [cx + 6, my], [cx + 22, my + 10]], w: 2.6, smooth: false, seed: seed + 31, cost: 20 },
      { pts: [[cx + sd - 22, my - 10], [cx + sd - 6, my], [cx + sd - 22, my + 10]], w: 2.6, smooth: false, seed: seed + 32, cost: 20 },
    ];
    if (color) items.push({ hatch: [...curve, [cx + reach * sd, base], [cx - reach * sd, base]], color, gap: 9, alpha: 0.45, seed: seed + 40 });
    if (label) items.push({ text: label, x: cx + sd + 24, y: my - 30, px, seed: seed + 41 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* okTick(pg, [x, y], opts) — a quick check mark, its corner at [x, y], opts.s (40) px tall, in coloured pencil (opts.color, graphite by default), w 6. */
  IB.okTick = (pg, [x, y], o = {}) => {
    const { s = 40, color = IB.SHEET.lead, w = 6, seed = 560 } = o;
    return IB.sketch(pg, [{ pts: [[x - s * 0.45, y - s * 0.42], [x - s * 0.1, y - s * 0.06], [x, y], [x + s * 0.4, y - s * 0.6], [x + s * 0.75, y - s * 1.05]], w, color, seed, wob: 1.2 }], { ...o, dur: o.at == null ? null : o.dur || 0.35 });
  };
})(window);
