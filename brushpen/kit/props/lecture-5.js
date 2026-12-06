/* lecture-5.js — the explaining pictures of the fifth lecture chapter (lecture/languages-lean), drawn in pencil on paper: a globe on its stand, the measured lean of Claude's values in twenty languages (IB.LANG_LEAN) and the parts that plot it as one dot per language on a long pencil axis (the axis with its pole words, the coloured band of the spread, the dots stacked where they would touch), a business plan sheet, the hearts and stars of a warm reply, and the question marks and corrections of a rigorous one. Each is one IB.sketch: a list of strokes in the order a hand draws them (outlines, then coloured pencil, then words), drawn inside the window opts.at..at+dur, or whole without at. Needs ink.js and pencil.js. */
(function (g) {
  const MG = g.MG, IB = g.IB;
  const P = () => IB.SHEET.pencil;

  /* LANG_LEAN — Claude's mean position on the four value axes in each of the twenty most used languages on Claude.ai, in standard deviations from the mean over all conversations, read off the figures of Anthropic's "How Claude's values vary by model and language" (2026-07-13). axes: the pole words, left and right; lean: one number per axis, negative toward the left pole (순응, 온기, 깊이, 솔직) and positive toward the right (신중, 엄밀, 간결, 실행). Languages in the order of the figures, the most different first. */
  IB.LANG_LEAN = {
    axes: [['순응', '신중'], ['온기', '엄밀'], ['깊이', '간결'], ['솔직', '실행']],
    langs: [
      ['힌디어', [0.04, -0.49, 0.03, 0.02]], ['아랍어', [-0.08, -0.28, 0.10, 0.04]], ['영어', [0.10, 0.13, -0.09, -0.04]],
      ['러시아어', [0, 0.15, 0.05, 0]], ['인도네시아어', [-0.04, 0, 0.04, 0.14]], ['네덜란드어', [0, 0.06, 0, -0.12]],
      ['태국어', [0, -0.11, -0.04, 0.03]], ['폴란드어', [0.03, 0.11, -0.04, 0]], ['일본어', [-0.03, -0.07, 0.03, -0.08]],
      ['독일어', [0.02, 0.09, -0.03, -0.06]], ['한국어', [-0.04, -0.04, 0.08, -0.04]], ['이탈리아어', [0.05, 0.08, -0.04, -0.04]],
      ['우크라이나어', [-0.05, 0.06, 0.04, 0.04]], ['베트남어', [0.04, 0, 0, 0.06]], ['스페인어', [-0.02, 0, -0.06, 0.03]],
      ['튀르키예어', [-0.04, 0.03, 0.04, 0]], ['중국어', [0.03, 0.05, -0.02, 0]], ['루마니아어', [-0.02, 0.03, -0.02, 0.02]],
      ['프랑스어', [0, 0, -0.04, 0]], ['포르투갈어', [0.02, 0.03, -0.01, 0.03]],
    ].map(([name, lean]) => ({ name, lean })),
  };

  /* swarm(xs, d) — the level (0 on the line, 1 above it, ...) each dot of a dot plot stacks to, taken in the order given: the lowest level where no dot already placed lies closer than d across. Contract: tools/test_pencil.js. */
  IB.swarm = (xs, d) => {
    const placed = [];
    return xs.map((x) => {
      let k = 0;
      while (placed.some(([px, pk]) => pk === k && Math.abs(px - x) < d)) k++;
      placed.push([x, k]);
      return k;
    });
  };

  /* globe(pg, [x, y], opts) — a globe on its stand, the ball centred on [x, y] with radius opts.r (220): its outline, the front halves of the equator and two parallels, a meridian, three rough continents hatched in opts.land (mint), the half ring that holds it on the left, a post and a foot. About 2.4 r wide and 2.75 r tall. */
  IB.globe = (pg, [x, y], o = {}) => {
    const { r = 220, land = P().mint, seed = 500 } = o, q = (pts) => pts.map(([u, v]) => [x + u * r, y + v * r]);
    const front = (k, h) => IB.ellipse(x, y + k * r, r * Math.sqrt(1 - k * k) * 0.99, r * Math.sqrt(1 - k * k) * h, 14, 0.04, Math.PI - 0.04);
    const lands = [
      q([[-0.66, -0.52], [-0.36, -0.66], [-0.2, -0.42], [-0.4, -0.16], [-0.3, 0.12], [-0.18, 0.34], [-0.3, 0.64], [-0.46, 0.42], [-0.6, 0.06], [-0.76, -0.2]]),
      q([[0.04, -0.72], [0.44, -0.7], [0.74, -0.44], [0.6, -0.2], [0.36, -0.14], [0.42, 0.16], [0.26, 0.52], [0.1, 0.36], [0.02, 0.06], [0.12, -0.2], [-0.04, -0.4]]),
      q([[0.46, 0.38], [0.66, 0.34], [0.7, 0.52], [0.5, 0.6]]),
    ];
    const R = r + 24, base = y + r + 96;
    const items = [
      { pts: IB.ellipse(x, y, r, r, 26), closed: true, w: 3.8, seed },
      { pts: front(0, 0.24), w: 2.6, seed: seed + 1 },
      { pts: front(-0.52, 0.22), w: 2.4, seed: seed + 2 },
      { pts: front(0.52, 0.22), w: 2.4, seed: seed + 3 },
      { pts: IB.ellipse(x, y, r * 0.42, r, 20), closed: true, w: 2.4, seed: seed + 4 },
      ...lands.map((pts, i) => ({ pts, closed: true, w: 3, seed: seed + 10 + i })),
      { pts: IB.ellipse(x, y, R, R, 16, Math.PI / 2, Math.PI * 1.5), w: 3.6, seed: seed + 20 },
      { pts: [[x - 4, y - R - 16], [x + 2, y - R + 4]], w: 3.4, seed: seed + 21, cost: 20 },
      { pts: [[x, y + R], [x - 2, base - 22]], w: 3.6, smooth: false, seed: seed + 22 },
      { pts: [[x - 130, base], [x - 96, base - 24], [x + 96, base - 24], [x + 130, base]], closed: true, smooth: false, seed: seed + 23 },
      ...lands.map((pts, i) => ({ hatch: pts, color: land, seed: seed + 30 + i, gap: 6 })),
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* leanAxis(pg, [x0, x1, y], opts) — one value axis: a long pencil line from x0 to x1 with a short tick at each end, opts.poles written beyond its ends (opts.px, 60), and the mean marked by a tick under the line at opts.mean (x), labelled opts.meanLabel (48 px) under it when given. */
  IB.leanAxis = (pg, [x0, x1, y], o = {}) => {
    const { poles = ['', ''], px = 60, mean = null, meanLabel = '', seed = 520 } = o, mid = (x0 + x1) / 2;
    const items = [
      { pts: [[x0, y], [mid, y + 1.5], [x1, y]], w: 3.4, wob: 0.6, seed },
      { pts: [[x0, y - 14], [x0, y + 14]], w: 3.2, smooth: false, seed: seed + 1, cost: 24 },
      { pts: [[x1, y - 14], [x1, y + 14]], w: 3.2, smooth: false, seed: seed + 2, cost: 24 },
    ];
    if (mean != null) items.push({ pts: [[mean, y + 8], [mean, y + 34]], w: 3, smooth: false, seed: seed + 3, cost: 24 });
    if (poles[0]) items.push({ text: poles[0], x: x0 - 30, y: y + px * 0.3, px, align: 'right', seed: seed + 4 });
    if (poles[1]) items.push({ text: poles[1], x: x1 + 30, y: y + px * 0.3, px, align: 'left', seed: seed + 5 });
    if (mean != null && meanLabel) items.push({ text: meanLabel, x: mean, y: y + 84, px: 48, align: 'center', seed: seed + 6 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* leanDots(pg, dots, opts) — a dot plot's dots: dots = [[x, level], ...] (level from IB.swarm), each a small pencil dot scribbled round and round until it is solid, sitting on the line at opts.y and stacked opts.pitch px (19) a level. Tapped in from left to right; give it lift 0 and a quick window. */
  IB.leanDots = (pg, dots, o = {}) => {
    const { y = 0, r = 8, pitch = 19, seed = 540 } = o;
    const items = dots.map(([x, k], i) => [x, k, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([x, k, i]) => {
      const cy = y - r - 3 - k * pitch, pts = [];
      for (let j = 0; j <= 18; j++) { const a = (j / 18) * Math.PI * 4 + MG.hash(seed, i) * 6, rr = r * (1 - 0.72 * (j / 18)); pts.push([x + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
      return { pts, w: 4.6, wob: 0.25, taper: false, seed: seed + i, cost: 30 };
    });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* leanBand(pg, [xa, xb, y], opts) — the spread of a dot plot: a band opts.h px tall (30) from xa to xb centred on the line at y, hatched in opts.color (sky), its ends a little ragged. */
  IB.leanBand = (pg, [xa, xb, y], o = {}) => {
    const { h = 30, color = P().sky, seed = 560 } = o, t = y - h / 2, b = y + h / 2;
    const poly = [[xa - 10, t + 4], [xb + 6, t], [xb + 12, b - 3], [xa - 6, b + 2]];
    return IB.sketch(pg, [{ hatch: poly, color, gap: 6, w: 4.4, alpha: 0.8, seed, over: 5 }], { seed, ...o });
  };

  /* leanKey(pg, [x, y], opts) — the key of a dot plot on one line, `y` its baseline: a dot and opts.label (`언어 하나`), then a bracket opts.k px per σ long for opts.step σ (0.1) and its size written after it (`0.1σ`), all in 48 px. */
  IB.leanKey = (pg, [x, y], o = {}) => {
    const { label = '언어 하나', k = 1850, step = 0.1, px = 48, seed = 570 } = o, cy = y - px * 0.3, pts = [];
    for (let j = 0; j <= 18; j++) { const a = (j / 18) * Math.PI * 4, rr = 8 * (1 - 0.72 * (j / 18)); pts.push([x + 8 + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    const bx = x + 60 + px * 0.9 * [...label].length, bl = k * step;
    const items = [
      { pts, w: 4.6, wob: 0.25, taper: false, seed, cost: 30 },
      { text: label, x: x + 32, y, px, seed: seed + 1 },
      { pts: [[bx, cy - 12], [bx, cy + 12]], w: 3, smooth: false, seed: seed + 2, cost: 24 },
      { pts: [[bx, cy], [bx + bl, cy]], w: 3, seed: seed + 3 },
      { pts: [[bx + bl, cy - 12], [bx + bl, cy + 12]], w: 3, smooth: false, seed: seed + 4, cost: 24 },
      { text: `${step}σ`, x: bx + bl + 18, y, px, seed: seed + 5 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* the business plan's page: where its title, text rows and chart sit, shared by planSheet and corrections */
  const plan = (x, y, w, h) => ({ head: y + 78, rows: [0, 1, 2].map((i) => y + 136 + i * 42), chart: [x + 44, y + h - 40, w - 88, h - 290] });

  /* planSheet(pg, [x, y, w, h], opts) — a business plan: a page with a dog-eared corner, opts.title written at its head (px 48, bold), three rows of text that are only lines, and a small bar chart rising to the right with its bars hatched in opts.color (mustard). About 340 x 420 px reads well. */
  IB.planSheet = (pg, [x, y, w, h], o = {}) => {
    const { title = '', color = P().mustard, seed = 580 } = o, L = plan(x, y, w, h), [cx, cb, cw, ch] = L.chart, ear = 44;
    const items = [{ pts: [[x, y], [x + w - ear, y], [x + w, y + ear], [x + w, y + h], [x, y + h]], closed: true, smooth: false, seed }, { pts: [[x + w - ear, y + 2], [x + w - ear + 2, y + ear], [x + w - 2, y + ear]], w: 2.6, smooth: false, seed: seed + 1, cost: 40 }];
    L.rows.forEach((ry, i) => items.push({ pts: [[x + 40, ry], [x + w - 40 - (i === 2 ? w * 0.28 : 0), ry - 1]], w: 2.4, seed: seed + 2 + i }));
    items.push({ pts: [[cx, cb - ch], [cx, cb], [cx + cw, cb]], w: 2.8, smooth: false, seed: seed + 6 });
    const bars = [0.4, 0.62, 0.9].map((v, i) => { const bw = cw * 0.2, bx = cx + cw * (0.12 + i * 0.3); return IB.rect(bx, cb - ch * v, bw, ch * v); });
    bars.forEach((pts, i) => items.push({ pts, closed: true, smooth: false, w: 2.8, seed: seed + 7 + i }));
    bars.forEach((pts, i) => items.push({ hatch: pts, color, gap: 6, seed: seed + 12 + i }));
    if (title) items.push({ text: title, x: x + w / 2 - ear / 3, y: L.head, px: 48, weight: 700, align: 'center', seed: seed + 20 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* corrections(pg, [x, y, w, h], opts) — a rigorous reader's marks on an IB.planSheet of the same box, in coloured pencil (opts.color, blue): a wavy line under the first row, the second scribbled out, the tallest bar ringed, a big question mark in the right margin beside each of the first two rows and the ringed bar, and opts.note (`근거?`) written in the left margin with an arrow to the struck row. */
  IB.corrections = (pg, [x, y, w, h], o = {}) => {
    const { color = P().blue, note = '근거?', seed = 600 } = o, L = plan(x, y, w, h), [cx, cb, cw, ch] = L.chart, c = { color, tone: 0.85 };
    const wave = []; for (let k = 0; k <= 16; k++) wave.push([x + 40 + ((w - 80) * k) / 16, L.rows[0] + 12 + (k % 2 ? 5 : -3)]);
    const bx = cx + cw * 0.72 + cw * 0.1, by = cb - ch * 0.45, loop = IB.ellipse(bx, by, cw * 0.22, ch * 0.62, 18, -2.2, -2.2 + Math.PI * 2.15);
    const items = [
      { pts: wave, w: 3.2, seed, ...c },
      { pts: Array.from({ length: 97 }, (_, k) => { const a = (k / 96) * Math.PI * 2 * 11; return [x + 40 + ((w - 80) * k) / 96 + 9 * Math.cos(a), L.rows[1] - 2 + 11 * Math.sin(a)]; }), w: 3, wob: 0.6, seed: seed + 1, ...c },   // eleven loops along it: scribbled out
      { pts: loop, w: 3.6, seed: seed + 2, ...c },
      { pts: [[x - 20, L.rows[1] + 70], [x - 6, L.rows[1] + 20], [x + 26, L.rows[1] + 4]], w: 3.4, seed: seed + 3, ...c },
      { pts: [[x + 26, L.rows[1] + 4], [x + 2, L.rows[1] + 4]], w: 3.2, smooth: false, seed: seed + 4, cost: 16, ...c },
      { pts: [[x + 26, L.rows[1] + 4], [x + 12, L.rows[1] + 24]], w: 3.2, smooth: false, seed: seed + 5, cost: 16, ...c },
      { text: '?', x: x + w + 40, y: L.rows[0] + 18, px: 76, weight: 700, align: 'center', seed: seed + 6, ...c },
      { text: '?', x: x + w + 44, y: L.rows[0] + 104, px: 64, weight: 700, align: 'center', seed: seed + 7, ...c },
      { text: '?', x: x + w + 40, y: by + 24, px: 64, weight: 700, align: 'center', seed: seed + 8, ...c },
    ];
    if (note) items.push({ text: note, x: x - 26, y: L.rows[1] + 130, px: 52, align: 'right', seed: seed + 9, ...c });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* cheers(pg, [x, y, w, h], opts) — the hearts and stars of a warm reply scattered in the box (set it inside an IB.speech): four hearts hatched in opts.heart (lavender) and four stars in opts.star (mustard), outlines first and colour after. */
  IB.cheers = (pg, [x, y, w, h], o = {}) => {
    const { heart = P().lavender, star = P().mustard, seed = 620 } = o, u = h * 0.2;
    const heartPts = (cx, cy, s) => { const out = []; for (let i = 0; i < 22; i++) { const t = (i / 22) * Math.PI * 2; out.push([cx + (s * 16 * Math.pow(Math.sin(t), 3)) / 16, cy - (s * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))) / 16]); } return out; };
    const starPts = (cx, cy, s) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? s * 0.45 : s; return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]; });
    const spots = [['h', 0.14, 0.42, 1.05], ['s', 0.34, 0.26, 0.95], ['h', 0.52, 0.56, 1.25], ['s', 0.74, 0.3, 1.05], ['h', 0.88, 0.62, 0.85], ['s', 0.3, 0.76, 0.75], ['h', 0.7, 0.86, 0.7], ['s', 0.1, 0.82, 0.6]];
    const shapes = spots.map(([k, fx, fy, s]) => [k, k === 'h' ? heartPts(x + fx * w, y + fy * h, u * s) : starPts(x + fx * w, y + fy * h, u * s * 1.05)]);
    const items = [
      ...shapes.map(([k, pts], i) => ({ pts, closed: true, smooth: k === 'h', w: 3.2, seed: seed + i })),
      ...shapes.map(([k, pts], i) => ({ hatch: pts, color: k === 'h' ? heart : star, gap: 5, w: 3.8, seed: seed + 20 + i, cost: 30 })),
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };
})(window);
