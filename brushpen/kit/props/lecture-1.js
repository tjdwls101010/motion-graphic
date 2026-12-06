/* lecture-1.js — the explaining pictures of the first lecture chapter (lecture/values-open-questions), drawn in pencil on paper: a signpost at a fork, a doodled face with shoulders, the zigzag of a quarrel, a speech bubble, a drop of value seeping out, a charter with a big frame, a heap of chat bubbles, a rule checklist, a balance, a magnifier and a ruler. Each is one IB.sketch: a list of strokes in the order a hand draws them (outlines, then coloured pencil, then words), drawn inside the window opts.at..at+dur, or whole without at. The face, bubble, drop and magnifier are plain enough for the later chapters to reuse. Needs ink.js and pencil.js. */
(function (g) {
  const MG = g.MG, IB = g.IB;
  const P = () => IB.SHEET.pencil;
  const xy = ([x, y]) => ({ x, y });
  const rrect = (x, y, w, h, r = 14) => [[x + r, y], [x + w - r, y], [x + w, y + r], [x + w, y + h - r], [x + w - r, y + h], [x + r, y + h], [x, y + h - r], [x, y + r]];

  /* signpost(pg, [x, base], opts) — a post planted at `base` with two arrow boards, the upper pointing left and the lower right, each hatched in opts.colors and labelled with opts.labels (opts.px, 48). About 580 x 470 px at opts.s = 1. */
  IB.signpost = (pg, [x, b], o = {}) => {
    const { labels = ['', ''], colors = [P().yellow, P().yellow], seed = 100, s = 1, px = 48 } = o, top = b - 470 * s, q = (dx, dy) => [x + dx * s, top + dy * s];
    const board = (y, d) => [q(d * 14, y), q(d * 250, y), q(d * 292, y + 40), q(d * 250, y + 80), q(d * 14, y + 80)];
    const L = board(50, -1), R = board(165, 1);
    const items = [
      { pts: [q(-11, 470), q(-13, 0), q(12, 2), q(11, 470)], smooth: false, seed },
      { pts: L, closed: true, smooth: false, seed: seed + 1 },
      { pts: R, closed: true, smooth: false, seed: seed + 2 },
      { pts: [q(-130, 474), q(-20, 470), q(40, 472), q(150, 468)], w: 3, seed: seed + 3 },
      { pts: [q(-74, 469), q(-84, 446)], w: 2.6, seed: seed + 4, cost: 20 },
      { pts: [q(-66, 469), q(-62, 438)], w: 2.6, seed: seed + 9, cost: 20 },
      { pts: [q(-58, 469), q(-42, 450)], w: 2.6, seed: seed + 10, cost: 20 },
      { hatch: L, color: colors[0], seed: seed + 5 },
      { hatch: R, color: colors[1], seed: seed + 6 },
    ];
    if (labels[0]) items.push({ text: labels[0], ...xy(q(-142, 90 + px * 0.36 / s)), px, align: 'center', seed: seed + 7 });
    if (labels[1]) items.push({ text: labels[1], ...xy(q(142, 205 + px * 0.36 / s)), px, align: 'center', seed: seed + 8 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* doodleFace(pg, [x, y], opts) — a doodled head and shoulders, `y` the head's centre: a round head (opts.r, 64 px), dot eyes looking opts.look (-1 left .. 1 right), brows and a mouth for opts.mood ('calm' | 'cross' | 'smile' | 'puzzled'), and shoulders whose shirt is hatched in opts.shirt (none by default). Not a character: it never moves once drawn. */
  IB.doodleFace = (pg, [x, y], o = {}) => {
    const { r = 64, look = 0, mood = 'calm', shirt = null, seed = 120 } = o, ex = look * r * 0.18;
    const head = IB.ellipse(x, y, r, r * 1.06, 16);
    const shoulders = [[x - r * 1.75, y + r * 2.5], [x - r * 1.45, y + r * 1.62], [x - r * 0.55, y + r * 1.3], [x + r * 0.55, y + r * 1.3], [x + r * 1.45, y + r * 1.62], [x + r * 1.75, y + r * 2.5]];
    const eye = (s) => IB.ellipse(x + ex + s * r * 0.36, y - r * 0.08, r * 0.06, r * 0.08, 6);
    const brow = (s) => {
      const k = mood === 'cross' ? 0.22 : mood === 'puzzled' ? (s < 0 ? -0.18 : 0.06) : -0.06;
      return [[x + ex + s * r * 0.18, y - r * 0.34 + k * r], [x + ex + s * r * 0.52, y - r * 0.4 - k * r * 0.6]];
    };
    const my = y + r * 0.45, mx = x + ex * 0.8;
    const mouth = mood === 'smile' ? [[mx - r * 0.3, my - 4], [mx, my + r * 0.16], [mx + r * 0.3, my - 4]]
      : mood === 'cross' ? [[mx - r * 0.28, my + 8], [mx - r * 0.1, my], [mx + r * 0.1, my + 2], [mx + r * 0.28, my + 10]]
      : mood === 'puzzled' ? [[mx - r * 0.24, my + 4], [mx, my - 2], [mx + r * 0.22, my + 6]]
      : [[mx - r * 0.24, my + 2], [mx + r * 0.24, my]];
    const items = [
      { pts: head, closed: true, seed },
      { pts: shoulders, seed: seed + 1 },
      { pts: eye(-1), closed: true, w: 5, seed: seed + 2 },
      { pts: eye(1), closed: true, w: 5, seed: seed + 3 },
      { pts: brow(-1), w: 3.2, seed: seed + 4 },
      { pts: brow(1).reverse(), w: 3.2, seed: seed + 5 },
      { pts: mouth, w: 3.2, seed: seed + 6 },
    ];
    if (shirt) items.push({ hatch: [...shoulders, [x + r * 1.75, y + r * 2.5], [x - r * 1.75, y + r * 2.5]], color: shirt, seed: seed + 7 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* clashZag(pg, [x, y], opts) — the jagged bolt drawn between two people at odds, centred on [x, y], opts.h tall (150), with two short sparks on each side. */
  IB.clashZag = (pg, [x, y], o = {}) => {
    const { h = 150, seed = 140, color = IB.SHEET.lead } = o, z = h / 2;
    const bolt = [[x + 14, y - z], [x - 12, y - z * 0.2], [x + 16, y + z * 0.05], [x - 10, y + z]];
    const items = [{ pts: bolt, smooth: false, w: 4, color, seed }];
    for (const s of [-1, 1]) for (const k of [0, 1]) items.push({ pts: [[x + s * (30 + k * 6), y - 30 + k * 50], [x + s * (58 + k * 8), y - 44 + k * 66]], w: 3, color, seed: seed + 3 + k + s });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* speech(pg, [x, y, w, h], opts) — a speech bubble in the box, its tail reaching to opts.tail ([x, y], below-left by default). Inside: opts.text (a list of lines written in px 44) or opts.lines scribbled lines that stand for words. opts.fill hatches it in a coloured pencil. */
  IB.speech = (pg, [x, y, w, h], o = {}) => {
    const { tail = [x + w * 0.2, y + h + h * 0.4], lines = 0, text = null, fill = null, px = 44, seed = 160, lw = 3.4 } = o;
    const cx = x + w / 2, cy = y + h / 2, rx = w / 2, ry = h / 2, ta = Math.atan2((tail[1] - cy) / ry, (tail[0] - cx) / rx), n = 26, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = ta + 0.22 + (i / n) * (Math.PI * 2 - 0.44), c = Math.cos(a), sn = Math.sin(a);
      pts.push([cx + Math.sign(c) * Math.pow(Math.abs(c), 0.8) * rx, cy + Math.sign(sn) * Math.pow(Math.abs(sn), 0.8) * ry]);   // a squarish oval
    }
    pts.push(tail);
    const items = [{ pts, closed: true, w: lw, seed }];
    for (let i = 0; i < lines; i++) {
      const ly = y + h * (0.3 + (0.42 * i) / Math.max(1, lines - 1)), l0 = x + w * 0.18, l1 = x + w * (i === lines - 1 ? 0.58 : 0.82), q = [];
      for (let k = 0; k <= 8; k++) q.push([l0 + ((l1 - l0) * k) / 8, ly + (k % 2 ? -5 : 4)]);
      items.push({ pts: q, w: 2.6, seed: seed + 2 + i, cost: (l1 - l0) * 0.5 });
    }
    if (fill) items.push({ hatch: pts, color: fill, seed: seed + 20 });
    if (text) text.forEach((t, i) => items.push({ text: t, x: cx, y: cy + (i - (text.length - 1) / 2) * px * 1.3 + px * 0.35, px, align: 'center', seed: seed + 30 + i }));
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* valueDrop(pg, [x, y], opts) — a drop of colour, `y` its tip and opts.h (96) tall, hatched in opts.color with opts.label written under it (opts.px, 48): a value seeping out of an answer. opts.drip (px) draws the short dashed trail it left above its tip. */
  IB.valueDrop = (pg, [x, y], o = {}) => {
    const { h = 96, color = P().lavender, label = '', seed = 180, px = 48, drip = 0 } = o, r = h * 0.36, cy = y + h - r;
    const drop = [[x, y], [x + r * 0.55, cy - r * 0.9], [x + r, cy], [x + r * 0.7, cy + r * 0.72], [x, cy + r], [x - r * 0.7, cy + r * 0.72], [x - r, cy], [x - r * 0.55, cy - r * 0.9]];
    const items = [];
    for (let k = 0; k < 3 && drip > 0; k++) { const y0 = y - drip + (k * drip) / 3; items.push({ pts: [[x, y0], [x + 1, y0 + drip / 6]], w: 3, seed: seed + 10 + k, cost: 20 }); }   // the trail it left on its way down
    items.push({ pts: drop, closed: true, w: 3.2, seed }, { hatch: drop, color, seed: seed + 1, gap: 6 });
    if (label) items.push({ text: label, x, y: y + h + px * 1.15, px, align: 'center', seed: seed + 2 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* charter(pg, [x, y, w, h], opts) — the charter as a big frame: a sheet with a doubled border, opts.title written in its header (56 px), a few lines of text that are only lines, and a round seal hatched in opts.seal (mustard) at the bottom right. */
  IB.charter = (pg, [x, y, w, h], o = {}) => {
    const { title = '', seal = P().mustard, seed = 200 } = o, hd = Math.min(110, h * 0.2);
    const items = [
      { pts: IB.rect(x, y, w, h), closed: true, smooth: false, seed },
      { pts: IB.rect(x + 18, y + 18, w - 36, h - 36), closed: true, smooth: false, w: 2.4, seed: seed + 1 },
      { pts: [[x + 40, y + hd + 18], [x + w - 40, y + hd + 16]], w: 2.8, seed: seed + 2 },
    ];
    const rows = Math.max(2, Math.floor((h - hd - 150) / 46));
    for (let i = 0; i < rows; i++) items.push({ pts: [[x + 56, y + hd + 70 + i * 46], [x + w - 56 - (i % 3 === 2 ? w * 0.3 : MG.hash(seed, i) * 40), y + hd + 69 + i * 46]], w: 2.4, seed: seed + 5 + i });
    const sx = x + w - 92, sy = y + h - 90, sealPts = IB.ellipse(sx, sy, 40, 40, 14);
    items.push({ pts: sealPts, closed: true, w: 3, seed: seed + 30 }, { hatch: sealPts, color: seal, seed: seed + 31, cross: true, gap: 6 });
    if (title) items.push({ text: title, x: x + w / 2, y: y + hd - 6, px: 60, weight: 700, align: 'center', seed: seed + 32 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* bubbleHeap(pg, [x, y, w, h], opts) — a heap of small chat bubbles (opts.n, 30; opts.size scales them) piling up in the box from its bottom, widest there and touching rather than tangled, drawn faster and faster (the first takes about four times the last's share); every fourth hatched in opts.color. Give it opts.lift 0 and a window of 2.5-3.5 s. */
  IB.bubbleHeap = (pg, [x, y, w, h], o = {}) => {
    const { n = 30, color = P().lavender, seed = 220, size = 1 } = o, r = MG.rng(seed), placed = [];
    for (let i = 0; i < n; i++) {
      // a few tries for each bubble, keeping the one that crowds its neighbours least, so they pile up touching rather than tangled
      let best = null;
      for (let k = 0; k < 24; k++) {
        const v = Math.pow(r(), 0.7), half = (w / 2) * (0.45 + 0.55 * v);   // more of them low down, and the heap wider there
        const bw = (54 + r() * 46) * size, c = { cx: x + w / 2 + (r() * 2 - 1) * half, cy: y + h * (0.12 + 0.82 * v), bw, bh: bw * (0.58 + r() * 0.12), k: r() < 0.5 ? -1 : 1 };
        c.gap = Math.min(Infinity, ...placed.map((q) => Math.hypot(q.cx - c.cx, (q.cy - c.cy) * 1.5) - 0.42 * (q.bw + c.bw)));
        if (!best || c.gap > best.gap) best = c;
        if (best.gap > 0) break;
      }
      placed.push(best);
    }
    placed.sort((a, b) => b.cy - a.cy);   // drawn from the bottom of the heap up
    const items = [], fills = [];
    placed.forEach(({ cx, cy, bw, bh, k }, i) => {
      const ta = k < 0 ? 2.3 : 0.84, pts = [];
      for (let j = 0; j <= 14; j++) { const a = ta + 0.35 + (j / 14) * (Math.PI * 2 - 0.7); pts.push([cx + (Math.cos(a) * bw) / 2, cy - bh / 2 + (Math.sin(a) * bh) / 2]); }
      pts.push([cx + k * bw * 0.38, cy + bh * 0.35]);
      items.push({ pts, closed: true, w: 2.8, seed: seed + i, cost: 4 - 3 * (i / n) });
      if (i % 4 === 1) fills.push({ hatch: pts, color, seed: seed + 100 + i, gap: 6, w: 3.4, cost: 0.6 });
    });
    return IB.sketch(pg, [...items, ...fills], { seed, ...o });
  };

  /* checklist(pg, [x, y, w, h], opts) — a card of rules: opts.title written at the top (56 px, bold), then rows of a tick box and a line of text (some boxes ticked). */
  IB.checklist = (pg, [x, y, w, h], o = {}) => {
    const { title = '', rows = 5, seed = 260 } = o, items = [{ pts: rrect(x, y, w, h, 18), closed: true, smooth: false, seed }];
    const top = y + (title ? 110 : 40), step = (h - (top - y) - 30) / rows;
    for (let i = 0; i < rows; i++) {
      const ry = top + i * step, bx = x + 36;
      items.push({ pts: IB.rect(bx, ry, 34, 34), closed: true, smooth: false, w: 2.8, seed: seed + 10 + i, cost: 60 });
      items.push({ pts: [[bx + 60, ry + 20], [x + w - 40 - (i % 2) * w * 0.22, ry + 18]], w: 2.4, seed: seed + 30 + i, cost: 120 });
      if (i % 3 !== 2) items.push({ pts: [[bx + 6, ry + 16], [bx + 15, ry + 28], [bx + 40, ry - 6]], w: 3.4, smooth: false, seed: seed + 50 + i, cost: 30 });
    }
    if (title) items.push({ text: title, x: x + w / 2, y: y + 74, px: 56, weight: 700, align: 'center', seed: seed + 70 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* balance(pg, [x, base], opts) — a balance on a foot at `base`, about 680 x 440 px at opts.s = 1: pillar, beam tipped by opts.tilt (radians, + lowers the right), and two pans on strings hatched in opts.color (mint); opts.labels are written under the pans (opts.px, 52). */
  IB.balance = (pg, [x, b], o = {}) => {
    const { tilt = 0, color = P().mint, labels = ['', ''], seed = 300, s = 1, px = 52 } = o, top = b - 400 * s, arm = 250 * s, q = (dx, dy) => [x + dx * s, b + dy * s];
    const end = (k) => [x + k * arm * Math.cos(tilt), top + k * arm * Math.sin(tilt)];
    const pan = (k) => { const [ex, ey] = end(k), py = ey + 170 * s; return { ex, ey, py, bowl: [[ex - 92 * s, py], [ex - 70 * s, py + 36 * s], [ex, py + 50 * s], [ex + 70 * s, py + 36 * s], [ex + 92 * s, py]] }; };
    const A = pan(-1), B = pan(1), foot = [q(-110, 0), q(-70, -40), q(70, -40), q(110, 0)];
    const items = [
      { pts: foot, closed: true, smooth: false, seed },
      { pts: [q(0, -40), [x, top]], smooth: false, seed: seed + 1 },
      { pts: IB.ellipse(x, top - 14 * s, 16 * s, 16 * s, 10), closed: true, w: 3, seed: seed + 2 },
      { pts: [end(-1), end(1)], smooth: false, w: 4, seed: seed + 3 },
    ];
    for (const [k, p] of [[0, A], [1, B]]) {
      items.push({ pts: [[p.ex, p.ey], [p.ex - 88 * s, p.py]], smooth: false, w: 2.4, seed: seed + 10 + k * 5 });
      items.push({ pts: [[p.ex, p.ey], [p.ex + 88 * s, p.py]], smooth: false, w: 2.4, seed: seed + 11 + k * 5 });
      items.push({ pts: p.bowl, closed: true, seed: seed + 12 + k * 5 });
    }
    items.push({ hatch: A.bowl, color, seed: seed + 30 }, { hatch: B.bowl, color, seed: seed + 31 }, { hatch: foot, color, seed: seed + 32 });
    labels.forEach((l, k) => l && items.push({ text: l, x: [A, B][k].ex, y: [A, B][k].py + 50 * s + px * 1.2, px, align: 'center', seed: seed + 40 + k }));
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* magnifier(pg, [x, y], opts) — a magnifying glass, lens centred on [x, y] with radius opts.r (90), its handle running down to the right and hatched in opts.color (mustard), two glints on the glass. */
  IB.magnifier = (pg, [x, y], o = {}) => {
    const { r = 90, color = P().mustard, seed = 340, angle = 0.8 } = o, ca = Math.cos(angle), sa = Math.sin(angle), nx = -sa, ny = ca;
    const h0 = [x + ca * (r + 10), y + sa * (r + 10)], len = r * 1.7, hw = r * 0.16;
    const handle = [[h0[0] + nx * hw, h0[1] + ny * hw], [h0[0] + ca * len + nx * hw, h0[1] + sa * len + ny * hw], [h0[0] + ca * len - nx * hw, h0[1] + sa * len - ny * hw], [h0[0] - nx * hw, h0[1] - ny * hw]];
    const items = [
      { pts: IB.ellipse(x, y, r, r, 20), closed: true, w: 4, seed },
      { pts: IB.ellipse(x, y, r + 11, r + 11, 20), closed: true, w: 3, seed: seed + 1 },
      { pts: [[x + ca * (r + 11), y + sa * (r + 11)], h0], w: 3.4, seed: seed + 2 },
      { pts: handle, closed: true, smooth: false, seed: seed + 3 },
      { pts: IB.ellipse(x, y, r * 0.66, r * 0.66, 10, -2.6, -1.7), w: 3, seed: seed + 4 },
      { pts: IB.ellipse(x, y, r * 0.66, r * 0.66, 4, -1.45, -1.2), w: 3, seed: seed + 5 },
      { hatch: handle, color, seed: seed + 6, gap: 6 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* ruler(pg, [x, y, len], opts) — a ruler `len` px long lying with its top edge at y, a tick every len / 20 (longer every fifth), hatched lightly in opts.color (yellow). */
  IB.ruler = (pg, [x, y, len], o = {}) => {
    const { color = P().yellow, seed = 370 } = o, h = 64, body = IB.rect(x, y, len, h), items = [{ pts: body, closed: true, smooth: false, seed }];
    for (let i = 1; i < 20; i++) { const tx = x + (len * i) / 20; items.push({ pts: [[tx, y], [tx, y + (i % 5 ? 16 : 30)]], smooth: false, w: 2.4, seed: seed + i, cost: 14 }); }
    items.push({ hatch: body, color, seed: seed + 40, gap: 8, alpha: 0.6 });
    return IB.sketch(pg, items, { seed, ...o });
  };
})(window);
