/* pencil-charts.js — survey charts for the lecture family, drawn in pencil on paper: the numbers of a source figure redrawn as a hand would chalk them up in a lecture, never the figure's own design. Value axes with ticks and faint guide lines, category names, bars that grow out from the axis as they are drawn (horizontal or vertical, groups side by side, stacked, or stacked to 100 % for shares of answers), histograms, lines and points, range bands, value labels, and a legend of small doodled people for the groups asked. Bars and fills are coloured-pencil hatching (never flat), outlines and words graphite. One palette for every chart: the groups of a survey keep their colour in every chapter (IB.GROUPS: US adults sky, Anthropic staff mustard; the subgroups mint or lavender).
   Data go through a scale (IB.chartScale: data to px, one per axis), so a part takes values, not pixels; the layout maths (scales, nice ticks, stacking, lanes side by side) is pure and its contract is tools/test_pencil.js. Each drawing part is one IB.sketch: strokes in the order a hand draws them (outline, then colour, then words), drawn inside opts.at..at+dur, or whole without at. A bar's outline runs out along one edge, down its end and back along the other, so it is seen to grow before it is filled. Dot strips wrap lecture-5's IB.leanDots and IB.swarm; a gap arrow wraps lecture-4's IB.sigmaArrow. Needs ink.js, pencil.js, props/lecture-4.js and props/lecture-5.js. */
(function (g) {
  const MG = g.MG, IB = g.IB;
  const P = () => IB.SHEET.pencil;

  /* ---------- the groups of a survey and their colours ---------- */
  /* GROUPS — who was asked, the same in every chapter: the name written in a legend, the coloured pencil (a key of IB.SHEET.pencil, or 'lead' for graphite) and the mark on the group's doodle. US adults sky, Anthropic staff mustard (with a lanyard badge); the subgroups, never more than one on a screen with the two main groups, mint or lavender. */
  IB.GROUPS = {
    adults: { name: '미국 성인', pencil: 'sky', mark: null },
    staff: { name: '앤트로픽 직원', pencil: 'mustard', mark: 'badge' },
    regular: { name: '정기 사용자', pencil: 'mint', mark: 'laptop' },
    never: { name: '안 써 본 사람', pencil: 'lavender', mark: null },
    visitors: { name: '탐색기 방문자', pencil: 'lavender', mark: null },
  };
  /* groupColor(key) — the coloured pencil of a group in IB.GROUPS (or of a palette name such as 'mint', or 'lead' for graphite). */
  IB.groupColor = (key) => {
    const k = IB.GROUPS[key] ? IB.GROUPS[key].pencil : key;
    return k === 'lead' ? IB.SHEET.lead : P()[k];
  };

  /* ---------- layout maths (pure; contract: tools/test_pencil.js) ---------- */
  /* chartScale([d0, d1], [p0, p1]) — a straight map from data to px along one axis: s(v). p0 > p1 runs up the page. Not clamped. s.d and s.p keep the domain and range. */
  IB.chartScale = ([d0, d1], [p0, p1]) => {
    const s = (v) => p0 + ((v - d0) / (d1 - d0)) * (p1 - p0);
    s.d = [d0, d1]; s.p = [p0, p1];
    return s;
  };
  /* niceTicks([lo, hi], n) — tick values about (hi - lo) / n apart, the step 1, 2 or 5 x 10^k nearest on a log scale, from the first multiple of the step at or above lo up to hi. */
  IB.niceTicks = ([lo, hi], n = 4) => {
    const raw = (hi - lo) / n, mag = Math.pow(10, Math.floor(Math.log10(raw))), r = raw / mag;
    const step = (r >= Math.sqrt(50) ? 10 : r >= Math.sqrt(10) ? 5 : r >= Math.sqrt(2) ? 2 : 1) * mag, out = [];
    for (let i = Math.ceil(lo / step - 1e-9); i * step <= hi + 1e-9; i++) out.push(Number((i * step).toFixed(10)));
    return out;
  };
  /* stackSpans(values) — the [from, to] of each segment of a stacked bar, each starting where the one before ends. */
  IB.stackSpans = (values) => {
    let s = 0;
    return values.map((v) => [s, (s += v)]);
  };
  /* shareSpans(values, total) — stackSpans scaled so the whole bar is total (100): a bar of shares of answers. */
  IB.shareSpans = (values, total = 100) => {
    const sum = values.reduce((a, b) => a + b, 0);
    return IB.stackSpans(values.map((v) => (v * total) / sum));
  };
  /* groupLanes(centre, n, thick, gap) — the centres of n bars side by side about a category's centre: thick px each, gap px between. */
  IB.groupLanes = (c, n, thick, gap) => Array.from({ length: n }, (_, i) => c + (i - (n - 1) / 2) * (thick + gap));

  /* ---------- pieces shared by the parts ---------- */
  const fmtNum = (v) => String(Math.round(v * 10) / 10);
  // a point along a bar: v on the value axis, d across it from the lane's centre
  const along = (dir, s, lane) => (dir === 'v' ? (v, d) => [lane + d, s(v)] : (v, d) => [s(v), lane + d]);
  // where a bar's value is written: past its tip, level with it (h) or over it (v)
  const tipLabel = (dir, s, lane, v0, v1, px, gap = 14) => {
    const fwd = (s(v1) - s(v0)) * (dir === 'v' ? -1 : 1) >= 0;
    return dir === 'v'
      ? { x: lane, y: fwd ? s(v1) - gap : s(v1) + gap + px * 0.7, align: 'center' }
      : { x: s(v1) + (fwd ? gap : -gap), y: lane + px * 0.34, align: fwd ? 'left' : 'right' };
  };
  // one bar segment's strokes: the outline out along one edge, across the end and back (open at its base, which is the axis or the segment before), then the hatching
  const barItems = (dir, s, lane, v0, v1, o, seed) => {
    const { thick = 32, color = P().sky, gap = 5.5, alpha = 0.9, angle, cross = false, w = 3 } = o, q = along(dir, s, lane), t = thick / 2;
    if (Math.abs(s(v1) - s(v0)) < 1) return [];
    const len = Math.abs(s(v1) - s(v0)), poly = [q(v0, -t), q(v1, -t), q(v1, t), q(v0, t)];
    return [
      { pts: poly, smooth: false, w, color, tone: 0.95, wob: 0.5, seed, cost: 2 * len + thick },
      { hatch: poly, color, gap, alpha, angle, cross, w: 4, seed: seed + 1, cost: Math.max(30, len * 0.45) },
    ];
  };
  // a scribbled solid dot, as lecture-5's dots are drawn
  const dotItem = (x, y, r, color, seed, i) => {
    const pts = [];
    for (let j = 0; j <= 18; j++) { const a = (j / 18) * Math.PI * 4 + MG.hash(seed, i) * 6, rr = r * (1 - 0.72 * (j / 18)); pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
    return { pts, w: r * 0.58, wob: 0.25, taper: false, color, seed: seed + i, cost: 30 };
  };
  const textWidth = (pg, text, px) => {
    const c = pg.lead; c.save(); c.font = `400 ${px}px Gaegu`;
    const w = c.measureText(text).width * 0.9;   // IB.write sets characters 0.9 of their measured advance apart
    c.restore();
    return w;
  };

  /* ---------- axes and names ---------- */
  /* chartAxis(pg, s, opts) — a value axis for scale s: a graphite line over s's range (and opts.ext px past its far end, 20) at opts.cross px, along the bottom (opts.side 'x', ticks and their numbers under it) or up the left (side 'y', ticks and numbers to its left). Ticks at opts.ticks (IB.niceTicks of s's domain by default), written by opts.fmt (String) with opts.unit after the last one only; opts.px 40. opts.grid: faint guide lines that long across the plot from each tick but the first (0 for none). opts.title: the axis' name, under its far end (x) or over its top (y), 44 px. */
  IB.chartAxis = (pg, s, o = {}) => {
    const { side = 'x', cross = 0, ticks = IB.niceTicks(s.d), fmt = fmtNum, unit = '', px = 40, grid = 0, ext = 20, title = '', seed = 700 } = o;
    const lo = Math.min(...s.p), hi = Math.max(...s.p), X = side === 'x';
    const pt = (a, d) => (X ? [a, cross + d] : [cross - d, a]);
    const far = X ? hi + ext : lo - ext, near = X ? lo : hi;
    const items = [{ pts: [pt(near, 0), pt((near + far) / 2, X ? 1.5 : -1.5), pt(far, 0)], w: 3.2, wob: 0.6, seed }];
    ticks.forEach((v, i) => items.push({ pts: [pt(s(v), 0), pt(s(v), 12)], w: 2.8, smooth: false, seed: seed + 10 + i, cost: 20 }));
    if (grid) ticks.forEach((v, i) => { if (s(v) !== near) items.push({ pts: [pt(s(v), -6), pt(s(v), -grid)], w: 2, tone: 0.28, wob: 0.4, seed: seed + 40 + i, cost: 30 }); });
    ticks.forEach((v, i) => {
      const text = fmt(v) + (i === ticks.length - 1 ? unit : '');
      items.push(X ? { text, x: s(v), y: cross + 12 + px * 0.95, px, align: 'center', seed: seed + 70 + i } : { text, x: cross - 22, y: s(v) + px * 0.34, px, align: 'right', seed: seed + 70 + i });
    });
    if (title) items.push(X ? { text: title, x: hi + ext, y: cross + 12 + px * 2.1, px: 44, align: 'right', seed: seed + 99 } : { text: title, x: cross, y: lo - ext - 24, px: 44, align: 'center', seed: seed + 99 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* chartLabels(pg, names, lanes, opts) — the categories of a chart, one name per lane: right-aligned at opts.x and level with each lane (opts.dir 'h', bars running right), or centred under each lane at opts.y (dir 'v'). opts.px 46. */
  IB.chartLabels = (pg, names, lanes, o = {}) => {
    const { dir = 'h', x = 0, y = 0, px = 46, seed = 720 } = o;
    const items = names.map((text, i) => (dir === 'v' ? { text, x: lanes[i], y, px, align: 'center', seed: seed + i } : { text, x, y: lanes[i] + px * 0.34, px, align: 'right', seed: seed + i }));
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* ---------- bars ---------- */
  /* chartBar(pg, s, [lane, v0, v1], opts) — one bar on scale s from v0 to v1 (v0 is the axis' 0, or where the segment before ends), its centre line at lane px: running right (opts.dir 'h') or up (dir 'v'), opts.thick (32) px across, outlined and hatched in opts.color (sky; gap 5.5, alpha 0.9, angle and cross as IB.hatch: a lighter alpha and wider gap read as a later, less certain part), its value written past its tip in graphite (opts.label: a string, or false; by default v1 and opts.unit, opts.px 40). Nothing is drawn for an empty bar but its label. */
  IB.chartBar = (pg, s, [lane, v0, v1], o = {}) => {
    const { dir = 'h', px = 40, unit = '', label = fmtNum(v1) + unit, seed = 740 } = o, items = barItems(dir, s, lane, v0, v1, o, seed);
    if (label !== false) items.push({ text: label, ...tipLabel(dir, s, lane, v0, v1, px), px, seed: seed + 2 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* rubValue(pg, s, [lane, v], opts) — rub out the value an IB.chartBar with the same scale, lane, dir, px and label wrote past its tip at v (opts.from: where that bar started, the axis' 0 by default), so the bar can grow over it: a small eraser over just the number, the bar untouched. Window opts.at, opts.dur (0.25 s). */
  IB.rubValue = (pg, s, [lane, v], o = {}) => {
    const { dir = 'h', px = 40, unit = '', label = fmtNum(v) + unit, from = s.d[0], dur = 0.25 } = o, L = tipLabel(dir, s, lane, from, v, px), w = textWidth(pg, label, px);
    const x0 = L.align === 'left' ? L.x : L.align === 'right' ? L.x - w : L.x - w / 2;
    IB.erase(pg, [x0 + 4, L.y - px * 0.7, Math.max(4, w - 8), px * 0.72], { size: 12, ...o, dur });
  };

  /* stackedBar(pg, s, lane, values, opts) — one bar of segments laid end to end (IB.stackSpans of values, or IB.shareSpans with opts.share, a bar of shares that ends at 100), drawn segment by segment, each outlined and hatched in its colour (opts.colors, one per segment, or opts.color for all) with its own hatch (opts.alphas, opts.gaps: per segment). opts.labels: 'inside' writes each segment's size (with opts.unit) centred in it when it fits, 'end' writes the total past the tip, or a list of strings, one per segment, centred in each; opts.names: a word per segment under the bar (h) or beside it (v), 36 px. Other options as IB.chartBar. */
  IB.stackedBar = (pg, s, lane, values, o = {}) => {
    const { dir = 'h', share = false, colors = null, color = P().sky, alphas = [], gaps = [], labels = 'inside', names = null, unit = '', px = 40, thick = 32, seed = 760 } = o;
    const spans = share ? IB.shareSpans(values) : IB.stackSpans(values), q = along(dir, s, lane), items = [];
    spans.forEach(([a, b], i) => items.push(...barItems(dir, s, lane, a, b, { ...o, color: colors ? colors[i] : color, alpha: alphas[i] == null ? 0.9 : alphas[i], gap: gaps[i] || 5.5 }, seed + i * 4)));
    spans.forEach(([a, b], i) => {
      const room = Math.abs(s(b) - s(a)), [mx, my] = q((a + b) / 2, 0);
      const text = Array.isArray(labels) ? labels[i] : labels === 'inside' ? fmtNum(values[i] * (share ? 100 / values.reduce((x, y) => x + y, 0) : 1)) + unit : null;
      if (text && (Array.isArray(labels) || room > px * 0.5 * [...text].length + 10)) items.push({ text, x: mx, y: my + px * 0.34, px, align: 'center', seed: seed + 60 + i });
      if (names && names[i]) items.push(dir === 'v' ? { text: names[i], x: lane + thick / 2 + 14, y: my + 12, px: 36, seed: seed + 80 + i } : { text: names[i], x: mx, y: lane + thick / 2 + 44, px: 36, align: 'center', seed: seed + 80 + i });
    });
    if (labels === 'end') { const end = spans[spans.length - 1][1]; items.push({ text: fmtNum(end) + unit, ...tipLabel(dir, s, lane, spans[0][0], end, px), px, seed: seed + 99 }); }
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* shareBar(pg, s, lane, values, opts) — IB.stackedBar of shares of answers: the segments scaled to 100 %, each labelled inside with its share and '%'. */
  IB.shareBar = (pg, s, lane, values, o = {}) => IB.stackedBar(pg, s, lane, values, { share: true, unit: '%', ...o });

  /* gapArrow(pg, s, [lane, from, to], opts) — the gap between two values on a horizontal scale s as a hatched coloured-pencil arrow from `from` to `to` at height lane (lecture-4's IB.sigmaArrow at one px per unit), opts.h (22) thick, opts.color (lavender), with opts.label (none by default) written past its tip. */
  IB.gapArrow = (pg, s, [lane, from, to], o = {}) => IB.sigmaArrow(pg, [s(from), lane], s(to) - s(from), { k: 0.1, h: 22, value: '', ...o, ...(o.label ? { value: o.label } : {}) });

  /* ---------- distributions ---------- */
  /* histogram(pg, sx, sy, bins, opts) — bars standing side by side: bins = [[x0, x1, v], ...] on scales sx (across) and sy (up), drawn as one skyline stroke from the baseline (sy(0)) over the tops and down, then the dividers between bins, then each bin hatched in opts.color (sky; opts.angle lets two groups' histograms be told apart where they overlap) and, with opts.labels (true, or a list), its value over it (opts.unit, opts.px 38). */
  IB.histogram = (pg, sx, sy, bins, o = {}) => {
    const { color = P().sky, gap = 6, alpha = 0.8, angle, labels = false, unit = '', px = 38, base = sy.d[0], w = 3, seed = 780 } = o, y0 = sy(base);
    const sky = [[sx(bins[0][0]), y0]];
    bins.forEach(([a, b, v]) => sky.push([sx(a), sy(v)], [sx(b), sy(v)]));
    sky.push([sx(bins[bins.length - 1][1]), y0]);
    const items = [{ pts: sky, smooth: false, w, wob: 0.5, seed }];
    bins.slice(1).forEach(([a, , v], i) => { const top = Math.max(sy(v), sy(bins[i][2])); if (y0 - top > 4) items.push({ pts: [[sx(a), y0], [sx(a), top]], w: 2.4, smooth: false, seed: seed + 1 + i, cost: 20 }); });
    bins.forEach(([a, b, v], i) => { if (y0 - sy(v) > 2) items.push({ hatch: IB.rect(sx(a), sy(v), sx(b) - sx(a), y0 - sy(v)), color, gap, alpha, angle, w: 4, seed: seed + 30 + i, cost: 40 }); });
    if (labels) bins.forEach(([a, b, v], i) => { const text = Array.isArray(labels) ? labels[i] : fmtNum(v) + unit; if (text) items.push({ text, x: (sx(a) + sx(b)) / 2, y: sy(v) - 12, px, align: 'center', seed: seed + 60 + i }); });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* dotStrip(pg, s, values, opts) — a dot plot of single answers along a horizontal scale s: one graphite dot per value standing on the line at opts.y, dots that would touch stacked opts.pitch (19) px a level (lecture-5's IB.swarm and IB.leanDots; opts.r 8). */
  IB.dotStrip = (pg, s, values, o = {}) => {
    const { r = 8 } = o, xs = values.map(s), levels = IB.swarm(xs, 2 * r + 1);
    return IB.leanDots(pg, xs.map((x, i) => [x, levels[i]]), { seed: 800, ...o });
  };

  /* ---------- lines, points and ranges ---------- */
  /* chartLine(pg, sx, sy, pts, opts) — a line through data points pts = [[x, y], ...]: one stroke (graphite, or opts.color; opts.w 4; opts.smooth false for straight pieces), then with opts.dots a scribbled dot on every point (opts.r 9), with opts.under the area down to sy's baseline hatched lightly in opts.under's colour, and opts.labels (a list, null to skip one) written over the points (opts.px 40). */
  IB.chartLine = (pg, sx, sy, pts, o = {}) => {
    const { color = IB.SHEET.lead, w = 4, smooth = true, dots = false, r = 9, under = null, labels = null, px = 40, seed = 820 } = o, xy = pts.map(([x, y]) => [sx(x), sy(y)]);
    const items = [{ pts: xy, w, color, smooth, wob: 0.6, seed }];
    if (dots) xy.forEach(([x, y], i) => items.push(dotItem(x, y, r, color, seed + 10, i)));
    if (under) { const b = sy(sy.d[0]); items.push({ hatch: [...xy, [xy[xy.length - 1][0], b], [xy[0][0], b]], color: under, gap: 8, alpha: 0.5, seed: seed + 40, cost: 80 }); }
    if (labels) xy.forEach(([x, y], i) => { if (labels[i]) items.push({ text: labels[i], x, y: y - r - 14, px, align: 'center', seed: seed + 60 + i }); });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* chartDots(pg, sx, sy, pts, opts) — points pts = [[x, y], ...] as scribbled solid dots (opts.r 9) in opts.color (graphite), tapped in in the order given, each with opts.labels[i] beside it (to its right, 40 px) when given. */
  IB.chartDots = (pg, sx, sy, pts, o = {}) => {
    const { color = IB.SHEET.lead, r = 9, labels = null, px = 40, seed = 840 } = o, items = [];
    pts.forEach(([x, y], i) => items.push(dotItem(sx(x), sy(y), r, color, seed, i)));
    if (labels) pts.forEach(([x, y], i) => { if (labels[i]) items.push({ text: labels[i], x: sx(x) + r + 14, y: sy(y) + px * 0.34, px, seed: seed + 60 + i }); });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* rangeBand(pg, s, [lane, lo, hi], opts) — a range of answers (a 10-90 percentile span, '19-40 %') on scale s at lane px: a whisker from lo to hi with an end tick at each, a band opts.h (30) across hatched in opts.color (sky; opts.alpha 0.8, opts.gap 6) with ragged ends like lecture-5's spread band, a mark at opts.mid (a median) when given, and opts.labels [lo text, hi text] (true: the values and opts.unit) written beyond its ends (opts.px 40). Running right (opts.dir 'h') or up (dir 'v'). opts.band [a, b] lays the band over a..b only (a 25-75 percentile box on a 10-90 whisker); opts.band false leaves the band out: a bare whisker, an error bar. */
  IB.rangeBand = (pg, s, [lane, lo, hi], o = {}) => {
    const { dir = 'h', h = 30, color = P().sky, alpha = 0.8, gap = 6, mid = null, labels = false, unit = '', px = 40, band: withBand = true, seed = 860 } = o, q = along(dir, s, lane), t = h / 2, k = (s(hi) - s(lo)) >= 0 ? 1 : -1;
    const [b0, b1] = Array.isArray(withBand) ? withBand : [lo, hi];
    const tick = (v, a, i) => ({ pts: [q(v, -a), q(v, a)], w: 3.2, smooth: false, seed: seed + 1 + i, cost: 24 });
    const off = (v, dv, d) => { const [x, y] = q(v, d); return dir === 'v' ? [x, y + dv] : [x + dv, y]; };   // dv px along the axis' own direction
    const band = [off(b0, -10 * k, -t + 4), off(b1, 6 * k, -t), off(b1, 12 * k, t - 3), off(b0, -6 * k, t + 2)];
    const items = [{ pts: [q(lo, 0), q(hi, 0)], w: 3, seed }, tick(lo, t + 8, 0), tick(hi, t + 8, 1)];
    if (withBand !== false) items.push({ hatch: band, color, gap, w: 4.4, alpha, over: 5, seed: seed + 5, cost: 60 });
    if (mid != null) items.push({ pts: [q(mid, -t - 12), q(mid, t + 12)], w: 5, smooth: false, seed: seed + 6, cost: 30 });
    if (labels) {
      const [a, b] = Array.isArray(labels) ? labels : [fmtNum(lo) + unit, fmtNum(hi) + unit];
      const lab = (v, text, sgn) => (dir === 'v' ? { text, x: lane, y: s(v) + sgn * k * 18 + (sgn * k > 0 ? px * 0.7 : 0), px, align: 'center' } : { text, x: s(v) + sgn * k * 18, y: lane + px * 0.34, px, align: sgn * k > 0 ? 'left' : 'right' });
      if (a) items.push({ ...lab(lo, a, -1), seed: seed + 7 });
      if (b) items.push({ ...lab(hi, b, 1), seed: seed + 8 });
    }
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* ---------- who was asked ---------- */
  // a group's doodle: a head and shoulders, the shirt hatched in its colour (that is the legend's swatch), and its mark
  const doodleItems = (x, y, key, o, seed) => {
    const g0 = IB.GROUPS[key] || {}, { r = 24, color = IB.groupColor(key), mark = g0.mark } = o;
    const sh = [[x - r * 1.6, y + r * 2.3], [x - r * 1.35, y + r * 1.55], [x - r * 0.5, y + r * 1.25], [x + r * 0.5, y + r * 1.25], [x + r * 1.35, y + r * 1.55], [x + r * 1.6, y + r * 2.3]];
    const items = [
      { pts: IB.ellipse(x, y, r, r * 1.06, 14), closed: true, w: 3, seed },
      { pts: sh, w: 3, seed: seed + 1 },
      { pts: IB.ellipse(x - r * 0.36, y - r * 0.06, 2.6, 3.2, 6), closed: true, w: 4, seed: seed + 2, cost: 10 },
      { pts: IB.ellipse(x + r * 0.36, y - r * 0.06, 2.6, 3.2, 6), closed: true, w: 4, seed: seed + 3, cost: 10 },
      { pts: [[x - r * 0.28, y + r * 0.4], [x, y + r * 0.56], [x + r * 0.28, y + r * 0.4]], w: 2.6, seed: seed + 4, cost: 16 },
    ];
    if (mark === 'badge') items.push({ pts: [[x - r * 0.42, y + r * 1.3], [x, y + r * 1.86], [x + r * 0.42, y + r * 1.3]], w: 2.4, seed: seed + 5, cost: 20 }, { pts: IB.rect(x - r * 0.2, y + r * 1.86, r * 0.4, r * 0.32), closed: true, smooth: false, w: 2.6, seed: seed + 6, cost: 20 });
    if (mark === 'laptop') items.push({ pts: [[x + r * 1.0, y + r * 2.25], [x + r * 1.2, y + r * 1.4], [x + r * 2.2, y + r * 1.4], [x + r * 2.0, y + r * 2.25]], closed: true, smooth: false, w: 2.6, seed: seed + 5, cost: 30 }, { pts: [[x + r * 0.7, y + r * 2.3], [x + r * 2.4, y + r * 2.3]], w: 2.8, seed: seed + 6, cost: 20 });
    items.push({ hatch: [...sh, [x - r * 1.6, y + r * 2.3]], color, gap: 5, w: 3.8, seed: seed + 9, cost: 40 });
    return items;
  };

  /* groupDoodle(pg, [x, y], key, opts) — the small doodled person who stands for a group of IB.GROUPS (`y` the head's centre, opts.r 24): head, dot eyes, a small smile, shoulders whose shirt is hatched in the group's colour (opts.color to override), and its mark: a lanyard badge (staff), a laptop at its side (regular users). Not a character: it never moves once drawn. */
  IB.groupDoodle = (pg, [x, y], key, o = {}) => IB.sketch(pg, doodleItems(x, y, key, o, o.seed || 880), { seed: 880, ...o });

  /* chartLegend(pg, [x, y], keys, opts) — a chart's key: for each group (a key of IB.GROUPS, or { key, name, color }) its doodle and its name written after it (opts.px 44, `y` the names' baseline), in a row (opts.dir 'row', opts.space px between entries, 56) or a column (dir 'col', opts.pitch px apart, 2.2 px). Drawn once per chapter, on its first chart. */
  IB.chartLegend = (pg, [x, y], keys, o = {}) => {
    const { dir = 'row', px = 44, r = 22, space = 56, pitch = px * 2.2, seed = 900 } = o, items = [];
    let cx = x, cy = y;
    keys.forEach((k, i) => {
      const e = typeof k === 'string' ? { key: k } : k, name = e.name || (IB.GROUPS[e.key] || {}).name || '';
      const hy = cy - px * 0.3 - r * 0.9;   // the doodle's head, so its shoulders end near the name's baseline
      items.push(...doodleItems(cx + r * 1.6, hy, e.key, { r, ...(e.color ? { color: e.color } : {}) }, seed + i * 20));
      items.push({ text: name, x: cx + r * 3.6 + 12, y: cy, px, seed: seed + i * 20 + 15 });
      if (dir === 'col') cy += pitch; else cx += r * 3.6 + 12 + px * 0.9 * [...name].length + space;
    });
    return IB.sketch(pg, items, { seed, ...o });
  };
})(window);
