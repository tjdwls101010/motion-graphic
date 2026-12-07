/* musk-6.js — the facts and the explaining pictures of the sixth chapter of the "Elon Musk's endgame" lecture (lecture/musk-real-achievements), drawn in pencil on paper: a thought cloud (wishing someone you dislike were not impressive), a price tag that has come down, a factory and a crate of parts, a long hall under one saw-tooth roof with the supply chain inside it, the shape of output falling and coming back (a table only: lines drawn with pencil-charts.js), a stumbling block and a technology frontier pushed up. Needs ink.js, time.js, pencil.js and props/musk-1.js (IB.muskIcon). */
(function (g) {
  const MG = g.MG, IB = g.IB;
  const P = () => IB.SHEET.pencil;
  // the window a..b (0..1) of a part's own window, for a part drawn as several calls
  const sub = (o, a, b) => (o.at == null ? {} : { at: o.at + o.dur * a, dur: o.dur * (b - a) });

  /* MUSK_REAL — the source's section "🏭다만 그 약속을 믿게 하는 성취는 진짜다" (The Ezra Klein Show, "Elon Musk's Endgame"). Klein: wanting someone you dislike not to be impressive is a real intellectual error, and much of the left that has understandably turned from Musk's politics thinks this way; what he built is remarkable and real: whatever one says of profits or price-earnings ratios, Starlink can actually be used, a Tesla can actually be driven, and sending cargo to space has become relatively affordable. Slobodian agrees: one secret is that he was ahead of deglobalisation, reshoring and the reterritorialisation of production; founding SpaceX in 2002 he cut the cost of reaching orbit partly by bringing production in house, custom-making many parts himself instead of leaning on subcontractors and long procurement, which sped everything up; Tesla's gigafactories gathered the supply chain under one roof as far as they could; so in 2020, when border closures hit carmakers hard, Tesla was hit too but bounced back far faster; before the great supply shocks of Covid and the war in Ukraine he already ran a partly decoupled production model. Slobodian grants this is a real stumbling block for the critics who would call him a liar, a fraud or a mere crony capitalist: he often pushes up the technology frontier of the economies he deals with. The source gives no figures for the 2020 fall and rebound: `rebound` is the shape only (a carmaker's output against time, 100 before the closures), drawn without numbers and labelled as a shape. */
  IB.MUSK_REAL = {
    spacex: 2002, closures: 2020,
    real: [['satellite', '스타링크는', '실제로 쓸 수 있고'], ['car', '테슬라는', '실제로 몰 수 있으며'], ['rocket', '우주로 화물 보내기는', '예전과 달리', '감당할 만해졌다']],
    trends: ['탈세계화', '리쇼어링', '생산의 재영토화'],
    shocks: ['코로나', '우크라이나 전쟁'],
    critics: ['거짓말쟁이', '사기꾼', '단순한 정실 자본가'],
    rebound: {
      others: [[0, 100], [1, 99], [1.6, 74], [2.2, 52], [3, 50], [4, 58], [5, 68], [6, 77], [7, 84], [8, 89]],
      tesla: [[0, 100], [1, 100], [1.6, 82], [2.1, 72], [2.7, 86], [3.4, 102], [4.2, 114], [5.2, 124], [6.5, 132], [8, 138]],
    },
  };

  /* muskDashes(pg, pts, opts) — a dashed pencil line along pts walked in one go: dashes opts.dash px long (24) every opts.every px (40), dash k showing over its own stretch of the window opts.at..at+dur as the walk passes it (eased like a stroke), so a long dashed path needs no stroke's worth of drawings per dash (lecture-6's IB.dashTrail draws each dash as a stroke). Graphite (opts.color), w 3.4. Whole when at is left out. */
  IB.muskDashes = (pg, pts, o = {}) => {
    const { dash = 24, every = 40, w = 3.4, color = IB.SHEET.lead, tone = 0.9, seed = 1590 } = o, L = IB.pathLength(pts);
    const go = o.at == null ? L : IB.strokeEase(MG.clamp((IB.twos(pg.t) - o.at) / (o.dur || 1))) * L;
    const along = (d) => { for (let i = 1, s = 0; i < pts.length; i++) { const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (s + seg >= d || i === pts.length - 1) { const v = MG.clamp((d - s) / (seg || 1)); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * v, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * v]; } s += seg; } return pts[0]; };
    for (let d = 4, k = 0; d + dash <= L; d += every, k++) if (go > d) IB.lead(pg, [along(d), along(d + dash / 2), along(d + dash)], { w, color, tone, wob: 0.6, seed: seed + k, u: MG.clamp((go - d) / dash) });
    return o.at == null ? 0 : o.at + (o.dur || 1);
  };

  /* muskThought(pg, [x, y, w, h], opts) — a thought cloud in the box: a scalloped outline (opts.bumps, 9), then two small rings trailing from it toward opts.tail ([x, y], the thinker's head), then opts.text (a line or lines, opts.px 46) written in it. Strokes: cloud, rings, words. */
  IB.muskThought = (pg, [x, y, w, h], o = {}) => {
    const { tail = [x - 60, y + h + 80], text = [], px = 46, bumps = 9, seed = 1600 } = o, lines = Array.isArray(text) ? text : [text];
    const cx = x + w / 2, cy = y + h / 2, n = bumps * 8;
    const cloud = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, k = 0.9 + 0.12 * Math.abs(Math.sin(a * bumps / 2)); return [cx + Math.cos(a) * (w / 2) * k, cy + Math.sin(a) * (h / 2) * k]; });
    const items = [{ pts: cloud, closed: true, w: 3.2, seed }];
    const a = Math.atan2((tail[1] - cy) / (h / 2), (tail[0] - cx) / (w / 2)), ex = cx + Math.cos(a) * (w / 2) * 1.05, ey = cy + Math.sin(a) * (h / 2) * 1.05;
    [[0.38, 16], [0.72, 10]].forEach(([v, r], i) => items.push({ pts: IB.ellipse(ex + (tail[0] - ex) * v, ey + (tail[1] - ey) * v, r * 1.2, r, 10), closed: true, w: 2.8, seed: seed + 1 + i, cost: 40 }));
    const pitch = px * 1.25, y0 = cy - ((lines.length - 1) * pitch) / 2 + px * 0.34;
    lines.forEach((t, i) => items.push({ text: t, x: cx, y: y0 + i * pitch, px, align: 'center', seed: seed + 10 + i }));
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskPriceTag(pg, [x, y], opts) — a price that has come down: a shop tag centred on [x, y] (about 150 x 84 px at opts.s 1) pointing left, its hole and string, '$' written on it, the tag hatched in opts.color (yellow), and a bold arrow down beside its right end in graphite. */
  IB.muskPriceTag = (pg, [x, y], o = {}) => {
    const { s = 1, color = P().yellow, seed = 1640 } = o, q = (a, b) => [x + a * s, y + b * s];
    const tag = [q(-78, 0), q(-46, -42), q(72, -42), q(72, 42), q(-46, 42)];
    const items = [
      { pts: tag, closed: true, smooth: false, w: 3.4, seed },
      { pts: IB.ellipse(x - 46 * s, y, 9 * s, 9 * s, 10), closed: true, w: 2.6, seed: seed + 1, cost: 30 },
      { pts: [q(-54, -4), q(-80, -30), q(-96, -62)], w: 2.4, tone: 0.7, seed: seed + 2, cost: 30 },
      { hatch: tag, color, gap: 7, seed: seed + 3 },
      { text: '$', x: x + 14 * s, y: y + 20 * s, px: 58 * s, align: 'center', seed: seed + 4 },
      { pts: [q(108, -56), q(110, 0), q(108, 56)], w: 5, seed: seed + 5 },
      { pts: [q(84, 30), q(108, 60), q(132, 30)], w: 5, smooth: false, seed: seed + 6, cost: 40 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskFactory(pg, [x, base], opts) — a factory standing on `base`, centred on x, opts.w wide (240): its wall, a saw-tooth roof of three teeth, a chimney with a curl of smoke, a door and a row of windows, the wall hatched lightly in opts.color (mint). */
  IB.muskFactory = (pg, [x, base], o = {}) => {
    const { w = 240, color = P().mint, seed = 1660 } = o, h = w * 0.42, x0 = x - w / 2, top = base - h, tooth = w / 3, th = w * 0.17;
    const wall = IB.rect(x0, top, w, h), roof = [[x0, top]];
    for (let i = 0; i < 3; i++) roof.push([x0 + tooth * i, top - th], [x0 + tooth * (i + 1), top]);
    const ch = [x0 + w * 0.76, top - th * 1.9, w * 0.08];
    const items = [
      { pts: wall, closed: true, smooth: false, w: 3.4, seed },
      { pts: roof, smooth: false, w: 3.2, seed: seed + 1 },
      { pts: [[ch[0], top - th * 0.35], [ch[0], ch[1]], [ch[0] + ch[2], ch[1]], [ch[0] + ch[2], top - th * 0.1]], smooth: false, w: 3, seed: seed + 2 },
      { pts: [[ch[0] + ch[2] * 0.5, ch[1] - 8], [ch[0] - 4, ch[1] - 30], [ch[0] + 22, ch[1] - 52], [ch[0] + 4, ch[1] - 76]], w: 2.4, tone: 0.6, seed: seed + 3, cost: 40 },
      { pts: IB.rect(x0 + w * 0.42, base - h * 0.55, w * 0.16, h * 0.55), closed: true, smooth: false, w: 2.8, seed: seed + 4 },
    ];
    [0.1, 0.24, 0.66, 0.8].forEach((v, i) => items.push({ pts: IB.rect(x0 + w * v, top + h * 0.22, w * 0.1, h * 0.24), closed: true, smooth: false, w: 2.4, seed: seed + 5 + i, cost: 30 }));
    items.push({ hatch: wall, color, gap: 9, alpha: 0.5, seed: seed + 10 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskCrate(pg, [x, y], opts) — a crate of parts drawn as a box in two-point view, its front centred on [x, y], opts.size (90) px: front, top and side faces, a cross of slats on the front, the top hatched in opts.color (yellow), and opts.label written under it (opts.px 40). */
  IB.muskCrate = (pg, [x, y], o = {}) => {
    const { size = 90, color = P().yellow, label = '', px = 40, seed = 1680 } = o, s = size / 2, d = size * 0.3;
    const front = IB.rect(x - s, y - s, size, size), top = [[x - s, y - s], [x - s + d, y - s - d], [x + s + d, y - s - d], [x + s, y - s]], side = [[x + s, y - s], [x + s + d, y - s - d], [x + s + d, y + s - d], [x + s, y + s]];
    const items = [
      { pts: front, closed: true, smooth: false, w: 3.2, seed },
      { pts: top, closed: true, smooth: false, w: 2.8, seed: seed + 1 },
      { pts: side, smooth: false, w: 2.8, seed: seed + 2 },
      { pts: [[x - s + 6, y - s + 6], [x + s - 6, y + s - 6]], smooth: false, w: 2.2, tone: 0.6, seed: seed + 3, cost: 30 },
      { hatch: top, color, gap: 6, seed: seed + 4 },
    ];
    if (label) items.push({ text: label, x, y: y + s + px * 1.1, px, align: 'center', seed: seed + 5 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  // the small pictures of the supply chain inside the one-roof hall, about 110 px across round [cx, cy], as sketch items
  const battery = (cx, cy, color, seed) => { const b = IB.rect(cx - 34, cy - 50, 68, 100); return [
    { pts: b, closed: true, smooth: false, w: 3.2, seed }, { pts: IB.rect(cx - 14, cy - 62, 28, 12), closed: true, smooth: false, w: 2.6, seed: seed + 1, cost: 30 },
    { hatch: b, color, gap: 7, seed: seed + 2 }, { pts: [[cx + 8, cy - 30], [cx - 10, cy + 4], [cx + 10, cy + 4], [cx - 8, cy + 32]], smooth: false, w: 3.6, seed: seed + 3, cost: 40 }]; };
  const gear = (cx, cy, color, seed) => { const n = 9, pts = []; for (let i = 0; i < n * 4; i++) { const a = (i / (n * 4)) * Math.PI * 2, r = i % 4 < 2 ? 50 : 38; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return [
    { pts, closed: true, smooth: false, w: 3, seed }, { pts: IB.ellipse(cx, cy, 14, 14, 10), closed: true, w: 2.8, seed: seed + 1, cost: 30 }, { hatch: pts, color, gap: 7, alpha: 0.6, seed: seed + 2 }]; };
  const shell = (cx, cy, color, seed) => { const body = [[cx - 70, cy + 22], [cx - 68, cy - 2], [cx - 42, cy - 10], [cx - 24, cy - 34], [cx + 22, cy - 34], [cx + 44, cy - 10], [cx + 70, cy - 4], [cx + 70, cy + 22]]; return [
    { pts: [...body, [cx - 70, cy + 22]], closed: true, smooth: false, w: 3.2, seed }, { pts: [[cx - 20, cy - 28], [cx + 18, cy - 28], [cx + 32, cy - 12], [cx - 34, cy - 12]], closed: true, smooth: false, w: 2.4, seed: seed + 1, cost: 30 },
    { hatch: body, color, gap: 8, alpha: 0.55, seed: seed + 2 }]; };

  /* muskOneRoof(pg, [x, y, w, h], opts) — a supply chain gathered under one roof: a long hall (top-left x, y; the roof's teeth rise above y) with a saw-tooth roof, and inside it, left to right, a battery, a motor (a gear), a car body and a finished car (IB.muskIcon 'car'), each with its name under it (opts.names, 40 px) and a short arrow to the next, hatched in opts.color (yellow). Window opts.at, opts.dur (default 3 s): the hall 0.3, then each station and its arrow in turn. */
  IB.muskOneRoof = (pg, [x, y, w, h], o = {}) => {
    const { color = P().yellow, names = ['배터리', '모터', '차체', '자동차'], px = 40, seed = 1700 } = o, dur = o.dur || 3, win = { ...o, dur };
    const teeth = 6, tw = w / teeth, th = h * 0.16, roof = [[x, y + h], [x, y]];
    for (let i = 0; i < teeth; i++) roof.push([x + tw * i, y - th], [x + tw * (i + 1), y]);
    roof.push([x + w, y + h]);
    IB.sketch(pg, [{ pts: roof, smooth: false, w: 3.6, seed }, { pts: [[x - 30, y + h], [x + w + 30, y + h]], w: 3.2, seed: seed + 1 }], { seed, ...sub(win, 0, 0.3) });
    const cy = y + h * 0.48, xs = [0.13, 0.37, 0.61, 0.86].map((v) => x + w * v), pics = [battery, gear, shell];
    xs.forEach((cx, i) => {
      const a = 0.3 + i * 0.175, b = a + 0.175, items = i < 3 ? pics[i](cx, cy, color, seed + 10 + i * 10) : [];
      if (i < 3) items.push({ text: names[i], x: cx, y: cy + 70 + px, px, align: 'center', seed: seed + 15 + i * 10 });
      if (i < 3) IB.sketch(pg, items, { seed: seed + 10 + i * 10, ...sub(win, a, b - 0.04) });
      else { IB.muskIcon(pg, [cx, cy], 'car', { s: 0.95, color, seed: seed + 50, ...sub(win, a, b - 0.06) }); IB.write(pg, names[3], cx, cy + 70 + px, { px, align: 'center', seed: seed + 55, ...(o.at == null ? {} : { at: o.at + dur * (b - 0.06), rate: 14 }) }); }
      if (i < 3) IB.pencilArrow(pg, [cx + 76, cy], [xs[i + 1] - 80, cy], { head: 16, w: 3, seed: seed + 60 + i, ...sub(win, b - 0.04, b) });
    });
    return o.at == null ? 0 : o.at + dur;
  };

  /* muskRock(pg, [x, base], opts) — a stumbling block: a lumpy stone opts.w wide (220) sitting on `base`, centred on x, two cracks across it, a strip of ground under it, the stone hatched in opts.color (graphite, lightly). */
  IB.muskRock = (pg, [x, base], o = {}) => {
    const { w = 220, color = IB.SHEET.lead, seed = 1780 } = o, h = w * 0.55;
    const stone = Array.from({ length: 16 }, (_, i) => { const a = Math.PI + (i / 15) * Math.PI, k = 0.92 + 0.12 * MG.hash(seed, i); return [x + Math.cos(a) * (w / 2) * k, base + Math.sin(a) * h * k]; });
    const items = [
      { pts: [...stone, stone[0]], w: 3.6, seed },
      { pts: [[x - w * 0.62, base + 2], [x + w * 0.64, base]], w: 3, seed: seed + 1 },
      { pts: [[x - w * 0.12, base - h * 0.92], [x - w * 0.02, base - h * 0.6], [x - w * 0.1, base - h * 0.4]], w: 2.4, smooth: false, seed: seed + 2, cost: 30 },
      { pts: [[x + w * 0.26, base - h * 0.7], [x + w * 0.18, base - h * 0.48]], w: 2.4, smooth: false, seed: seed + 3, cost: 20 },
      { hatch: stone, color, gap: 8, alpha: 0.35, seed: seed + 4 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskFrontier(pg, [x, y, w, h], opts) — a technology frontier pushed up: in the box, the old frontier as a dashed graphite curve low in it, then the new one as a solid curve higher up, three arrows rising from the old to the new, the band between them hatched in opts.color (mustard), and opts.labels [old, new] written at the right ends of the curves (opts.px 40). */
  IB.muskFrontier = (pg, [x, y, w, h], o = {}) => {
    const { color = P().mustard, labels = [], px = 40, seed = 1800 } = o, n = 12;
    const curve = (lift) => Array.from({ length: n + 1 }, (_, i) => { const v = i / n; return [x + v * w, y + h - (0.12 + 0.6 * Math.sqrt(v) + lift) * h * 0.82]; });
    const lo = curve(0), hi = curve(0.36), items = [];
    for (let i = 0; i < n; i += 1) if (i % 2 === 0) items.push({ pts: [lo[i], [(lo[i][0] + lo[i + 1][0]) / 2, (lo[i][1] + lo[i + 1][1]) / 2]], w: 3, tone: 0.7, smooth: false, seed: seed + i, cost: 6 });
    items.push({ pts: hi, w: 4, seed: seed + 20 });
    [0.25, 0.5, 0.75].forEach((v, i) => { const k = Math.round(v * n), a = lo[k], b = hi[k]; items.push({ pts: [[a[0], a[1] - 8], [b[0], b[1] + 12]], w: 3.2, smooth: false, seed: seed + 30 + i, cost: 20 }, { pts: [[b[0] - 12, b[1] + 26], [b[0], b[1] + 10], [b[0] + 12, b[1] + 26]], w: 3.2, smooth: false, seed: seed + 35 + i, cost: 12 }); });
    items.push({ hatch: [...hi, ...lo.slice().reverse()], color, gap: 8, alpha: 0.5, seed: seed + 40 });
    if (labels[0]) items.push({ text: labels[0], x: lo[n][0] + 16, y: lo[n][1] + px * 0.34, px, seed: seed + 41 });
    if (labels[1]) items.push({ text: labels[1], x: hi[n][0] + 16, y: hi[n][1] + px * 0.34, px, seed: seed + 42 });
    return IB.sketch(pg, items, { seed, ...o });
  };
})(window);
