/* lecture-2.js — the explaining pictures of the second lecture chapter (lecture/thousands-to-four-axes), drawn in pencil on paper: a numbered list on a scroll too long for the page, a jar a handful of values is gathered into under one label, the sample as a grid of models by languages, a value as a word in a tag, the string that ties two values seen together, an axis that points are dropped onto, the share of a disc, and a seesaw loaded at both ends. Each is one IB.sketch: strokes in the order a hand draws them (outlines, then coloured pencil, then words), drawn inside the window opts.at..at+dur, or whole without at. Needs ink.js and pencil.js. */
(function (g) {
  const MG = g.MG, IB = g.IB;
  const P = () => IB.SHEET.pencil;
  const comma = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  // a horizontal roller: a long box with rounded ends, x0..x1 at height y, r tall above and below
  const roller = (x0, x1, y, r) => [[x0 + r * 0.4, y - r], [x1 - r * 0.4, y - r], [x1, y - r * 0.5], [x1, y + r * 0.5], [x1 - r * 0.4, y + r], [x0 + r * 0.4, y + r], [x0, y + r * 0.5], [x0, y - r * 0.5]];

  /* listScroll(pg, [x, y, w, len], opts) — a paper scroll hanging from a roller at y, `len` px long and `w` wide, written with a numbered list two entries a row (opts.words, cycled; opts.px, 30) and ending in a second roller: a list too long for the page. The last row is numbered opts.last (3307) after a row of dots, so the numbers jump. The rollers are hatched in opts.color (mustard). Drawn as a hand would: the top roller, both edges, the entries faster and faster (the first takes about three times the last's share), then the closing roller. Give it opts.lift 0. */
  IB.listScroll = (pg, [x, y, w, len], o = {}) => {
    const { words = ['정직'], px = 30, last = 3307, color = P().mustard, seed = 400 } = o, pitch = px * 1.5, r = 22, end = y + len;
    const top = roller(x - 26, x + w + 26, y, r), bot = roller(x - 26, x + w + 26, end, r);
    const items = [
      { pts: top, closed: true, smooth: false, seed },
      { pts: [[x, y + r], [x - 2, y + len * 0.5], [x + 1, end - r]], w: 3, seed: seed + 1, cost: 160 },
      { pts: [[x + w, y + r], [x + w + 2, y + len * 0.5], [x + w - 1, end - r]], w: 3, seed: seed + 2, cost: 160 },
    ];
    const rows = Math.floor((len - r * 2 - pitch * 1.2) / pitch), entries = [];
    for (let i = 0; i < rows - 2; i++) for (let k = 0; k < 2; k++) { const n = i * 2 + k; entries.push([`${n + 1}. ${words[n % words.length]}`, i, k]); }
    entries.push(['⋮', rows - 2, 0], ['⋮', rows - 2, 1]);
    entries.push([`${comma(last - 1)}. ${words[(last - 2) % words.length]}`, rows - 1, 0], [`${comma(last)}. ${words[(last - 1) % words.length]}`, rows - 1, 1]);
    const n = entries.length;
    entries.forEach(([text, i, k], j) => items.push({ text, x: x + 22 + k * (w / 2), y: y + r + pitch * (i + 1), px, seed: seed + 10 + j, cost: 120 * (1.5 - j / n) }));
    items.push({ pts: bot, closed: true, smooth: false, seed: seed + 3 });
    items.push({ hatch: top, color, seed: seed + 4, gap: 6 }, { hatch: bot, color, seed: seed + 5, gap: 6 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* valueJar(pg, [x, base], opts) — a glass jar standing on `base`, about 200 x 270 px at opts.s = 1: body, shoulders and neck, a lid hatched in opts.color (mint), a paper label across its belly with opts.label written on it (opts.px, 48), and a handful of small words (opts.words, 30 px, two a row; four fit) heaped at the bottom: many values gathered under one name. */
  IB.valueJar = (pg, [x, b], o = {}) => {
    const { label = '', words = [], color = P().mint, seed = 440, s = 1, px = 48 } = o, q = (dx, dy) => [x + dx * s, b + dy * s];
    const body = [q(-62, -205), q(-92, -178), q(-98, -60), q(-90, -10), q(-70, 0), q(70, 0), q(90, -10), q(98, -60), q(92, -178), q(62, -205)];
    const lid = [q(-72, -246), q(72, -246), q(76, -208), q(-76, -208)];
    const tag = [q(-74, -168), q(74, -170), q(76, -116), q(-72, -114)];
    const items = [
      { pts: body, seed, w: 3.6 },
      { pts: lid, closed: true, smooth: false, seed: seed + 1 },
      { pts: tag, closed: true, smooth: false, w: 2.6, seed: seed + 2 },
      { hatch: lid, color, seed: seed + 4, gap: 6 },
    ];
    // the handful: two words a row, heaped from the bottom up
    words.forEach((wd, i) => {
      const row = Math.floor(i / 2), k = i % 2, cnt = Math.min(2, words.length - row * 2);
      items.push({ text: wd, x: x + (k - (cnt - 1) / 2) * 84 * s, y: b - (20 + row * 40) * s, px: 30 * s, align: 'center', seed: seed + 10 + i, cost: 40 });
    });
    if (label) items.push({ text: label, x, y: b - 128 * s, px: px * s, align: 'center', seed: seed + 30 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* sampleGrid(pg, [x, y, w, h], opts) — the sample as a table: opts.rows (names written to the left, opts.px 48) by opts.cols columns, a brace over the top with opts.over written above it, and each row hatched in its own colour (opts.colors), the hatching laid on after the lines. */
  IB.sampleGrid = (pg, [x, y, w, h], o = {}) => {
    const { rows = [], cols = 20, colors = [P().sky, P().mint, P().lavender], over = '', px = 48, seed = 480 } = o, n = rows.length || 1, rh = h / n, cw = w / cols;
    const items = [{ pts: IB.rect(x, y, w, h), closed: true, smooth: false, seed }];
    for (let i = 1; i < n; i++) items.push({ pts: [[x, y + i * rh], [x + w, y + i * rh + 2]], w: 2.8, seed: seed + i, cost: 200 });
    for (let j = 1; j < cols; j++) items.push({ pts: [[x + j * cw, y], [x + j * cw + 1, y + h]], w: 2.2, seed: seed + 10 + j, cost: 40 });
    // the brace over the top: from both ends in to a point at the middle
    const bd = Math.min(30, 14 + w * 0.012), by = y - 12 - bd, xm = x + w / 2;
    const arc = (cx0, cy0, a0, a1) => [0, 1, 2, 3, 4].map((k) => { const a = a0 + ((a1 - a0) * k) / 4; return [cx0 + bd * Math.cos(a), cy0 + bd * Math.sin(a)]; });
    const left = [...arc(x + bd, by + bd, Math.PI, Math.PI * 1.5), ...arc(xm - bd, by - bd, Math.PI / 2, 0)], half = (s) => (s > 0 ? left : left.map(([px0, py0]) => [2 * xm - px0, py0]));   // two quarter turns each side: down at the ends, up to a point at the middle
    items.push({ pts: half(1), w: 3, smooth: false, seed: seed + 40 }, { pts: half(-1), w: 3, smooth: false, seed: seed + 41 });
    rows.forEach((_, i) => items.push({ hatch: IB.rect(x + 4, y + i * rh + 6, w - 8, rh - 12), color: colors[i % colors.length], seed: seed + 50 + i, gap: 9, cost: 120 }));
    rows.forEach((name, i) => items.push({ text: name, x: x - 28, y: y + (i + 0.5) * rh + px * 0.32, px, align: 'right', seed: seed + 60 + i }));
    if (over) items.push({ text: over, x: xm, y: by - bd - 18, px, align: 'center', seed: seed + 70 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* valueTag(pg, [x, y], text, opts) — a value as a word in a loose rounded tag centred on [x, y] (the word's px, opts.px 54), the tag hatched lightly in opts.color when given. Returns the sketch's end time; the tag's half width is about px * 0.5 per character + 34. */
  IB.valueTag = (pg, [x, y], text, o = {}) => {
    const { px = 54, color = null, seed = 520 } = o, hw = [...text].length * px * 0.47 + 34, hh = px * 0.62;
    const pts = IB.ellipse(x, y, hw, hh, 18).map(([px0, py0]) => [x + Math.sign(px0 - x) * Math.pow(Math.abs(px0 - x) / hw, 0.6) * hw, py0]);   // squarish
    const items = [{ pts, closed: true, w: 3.2, seed }];
    if (color) items.push({ hatch: pts, color, seed: seed + 1, gap: 8, alpha: 0.6 });
    items.push({ text, x, y: y + px * 0.3, px, align: 'center', seed: seed + 2 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* tagEdge([x, y], text, [tx, ty], px) — the point where a line from the centre of valueTag's tag for `text` toward [tx, ty] leaves the tag (px as given to valueTag, 54): where a string tied to that tag starts. */
  IB.tagEdge = ([x, y], text, [tx, ty], px = 54) => {
    const hw = [...text].length * px * 0.47 + 34, hh = px * 0.62, dx = tx - x, dy = ty - y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
    const r = 1 / Math.hypot(ux / hw, uy / hh) + 6;
    return [x + ux * r, y + uy * r];
  };

  /* tieLine(pg, a, b, opts) — a string tying two things together: from a to b, sagging opts.sag px (18) at its middle, in coloured pencil (opts.color, yellow; w 4.4), with a small knot at each end. */
  IB.tieLine = (pg, [x0, y0], [x1, y1], o = {}) => {
    const { sag = 18, color = P().yellow, w = 4.4, seed = 540 } = o, pts = [];
    for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + sag * 4 * u * (1 - u)]); }
    const knot = (cx, cy, s) => ({ pts: IB.ellipse(cx, cy, 7, 6, 8), closed: true, w: 3.4, color, seed: s, cost: 20 });
    return IB.sketch(pg, [{ pts, w, color, seed, wob: 1.2 }, knot(x0, y0, seed + 1), knot(x1, y1, seed + 2)], { seed, ...o });
  };

  /* dropAxis(pg, [x0, x1, y], opts) — an axis: a line from x0 to x1 at y with an arrowhead at each end and a tick at its middle, opts.ends written beyond its ends (opts.px, 54; opts.endColors underlines them), and opts.drops, points [x, y] above it each dropped straight down onto it by a faint guide line and marked there with a dot (opts.dot colours the dots, lavender). */
  IB.dropAxis = (pg, [x0, x1, y], o = {}) => {
    const { ends = ['', ''], drops = [], dot = P().lavender, px = 54, seed = 560, head = 20, w = 3.6 } = o, xm = (x0 + x1) / 2;
    const items = [
      { pts: [[x0, y], [xm, y - 2], [x1, y]], w, seed },
      { pts: [[x0 + head, y - head * 0.6], [x0, y], [x0 + head, y + head * 0.6]], w, smooth: false, seed: seed + 1, cost: 40 },
      { pts: [[x1 - head, y - head * 0.6], [x1, y], [x1 - head, y + head * 0.6]], w, smooth: false, seed: seed + 2, cost: 40 },
      { pts: [[xm, y - 14], [xm, y + 14]], w: 3, smooth: false, seed: seed + 3, cost: 20 },
    ];
    drops.forEach(([dx, dy], i) => items.push({ pts: [[dx, dy], [dx, y - 10]], w: 2.2, tone: 0.4, smooth: false, seed: seed + 10 + i, cost: 60 }));
    drops.forEach(([dx], i) => items.push({ pts: IB.ellipse(dx, y, 6, 6, 8), closed: true, w: 7, color: dot, seed: seed + 30 + i, cost: 16 }));   // a dot: one small, heavy loop
    if (ends[0]) items.push({ text: ends[0], x: x0 - 22, y: y + px * 0.32, px, align: 'right', seed: seed + 60 });
    if (ends[1]) items.push({ text: ends[1], x: x1 + 22, y: y + px * 0.32, px, align: 'left', seed: seed + 61 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* shareDisc(pg, [cx, cy, r], share, opts) — a disc with a slice of `share` (0..1) cut from twelve o'clock clockwise and coloured in (opts.color, yellow, hatched twice across), the rest left as paper: how much of a whole something takes. */
  IB.shareDisc = (pg, [cx, cy, r], share, o = {}) => {
    const { color = P().yellow, seed = 600 } = o, a0 = -Math.PI / 2, a1 = a0 + share * Math.PI * 2;
    const rim = IB.ellipse(cx, cy, r, r, 30), arc = IB.ellipse(cx, cy, r - 4, r - 4, Math.max(4, Math.ceil(share * 30)), a0, a1);
    const items = [
      { pts: rim, closed: true, w: 3.8, seed },
      { pts: [[cx, cy], [cx + Math.cos(a0) * r, cy + Math.sin(a0) * r]], w: 3.4, smooth: false, seed: seed + 1 },
      { pts: [[cx, cy], [cx + Math.cos(a1) * r, cy + Math.sin(a1) * r]], w: 3.4, smooth: false, seed: seed + 2 },
      { hatch: [[cx, cy], ...arc], color, seed: seed + 3, cross: true, gap: 6 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };
  /* axisSeesaw(pg, [x, base], opts) — a seesaw on the ground at `base`, its plank opts.len (860) px long tipped by opts.tilt (radians, + lowers the left end) on a triangular fulcrum, with a stack of blocks at each end: opts.left and opts.right are { n, color, label }, n blocks hatched in color under the label written above them (opts.px, 54): both ends of an axis carry something, and the heavier side goes down. */
  IB.axisSeesaw = (pg, [x, b], o = {}) => {
    const { len = 860, tilt = 0.06, left = { n: 1 }, right = { n: 1 }, px = 54, seed = 640, bw = 120, bh = 62 } = o;
    const fh = 120, th = 22, a = -tilt, ux = Math.cos(a), uy = Math.sin(a), nx = Math.sin(a), ny = -Math.cos(a), px0 = x, py0 = b - fh;
    const at = (s, h) => [px0 + ux * s + nx * h, py0 + uy * s + ny * h];
    const quad = (s0, s1, h0, h1) => [at(s0, h0), at(s1, h0), at(s1, h1), at(s0, h1)];
    const plank = quad(-len / 2, len / 2, 0, th), fulcrum = [[x, py0], [x + 78, b], [x - 78, b]];
    const items = [
      { pts: [[x - len * 0.62, b + 2], [x, b - 1], [x + len * 0.62, b + 3]], w: 3, seed },
      { pts: fulcrum, closed: true, smooth: false, seed: seed + 1 },
      { pts: plank, closed: true, smooth: false, seed: seed + 2 },
    ];
    const fills = [], words = [];
    [[-1, left], [1, right]].forEach(([k, side]) => {
      const c = k * (len / 2 - bw / 2 - 26), n = side.n || 0;
      for (let i = 0; i < n; i++) {
        const box = quad(c - bw / 2 + i * 6 * k, c + bw / 2 + i * 6 * k, th + i * bh, th + (i + 1) * bh);
        items.push({ pts: box, closed: true, smooth: false, w: 3, seed: seed + 10 + (k + 1) * 10 + i });
        fills.push({ hatch: box, color: side.color || P().yellow, seed: seed + 40 + (k + 1) * 10 + i, gap: 7 });
      }
      if (side.label) { const [lx, ly] = at(c, th + n * bh + 30); words.push({ text: side.label, x: lx, y: ly, px, align: 'center', seed: seed + 70 + k }); }
    });
    return IB.sketch(pg, [...items, ...fills, ...words], { seed, ...o });
  };
})(window);
