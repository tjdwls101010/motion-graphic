/* gap-9.js — the numbers and the explaining pictures of the ninth chapter of the AI expectations gap lecture (lecture/gap-ai-builds-ai), drawn in pencil on paper: how much of the work of building a frontier model Anthropic staff think AI does today and will do by the end of 2027 and 2030, how far research teams and everyone else differ, and recursive self-improvement as a model drawing the next model. The charts are kit/props/pencil-charts.js; this file holds the numbers, read off the source, a model as a doodled chip, the loop of models drawing their successors, and one horizon's spread of answers as a band, a box and a median. Needs ink.js, pencil.js and props/pencil-charts.js. */
(function (g) {
  const MG = g.MG, IB = g.IB;
  const P = () => IB.SHEET.pencil;

  /* GAP_AI_SHARE — Anthropic staff's answers (%) to "what share of the work of building a frontier model at the level of early 2026 does AI do", today, by the end of 2027 and by the end of 2030: the median, the 10th-90th percentile whisker and the box. Read off the figure "AI's share of the work of building AI" (824e9a1fcdd5a996ad9315741ecaf17c_MD5.webp) of Anthropic's "The AI expectations gap" (2026-10-16): medians 51 / 80 / 95 and whiskers 28-80 / 51-95 / 80-100 are written on it and agree with the text; the boxes carry no numbers and were measured against its 0-100 axis (x 273-1750 px in the figure, 14.77 px a point): 40-70 / 70-90 / 90-99, to within half a point. The figure does not name the box; with whiskers at the 10th and 90th percentiles it reads as the middle half of the answers (25th-75th). Staff only: US adults were not asked. */
  IB.GAP_AI_SHARE = {
    horizons: ['오늘', '2027년 말', '2030년 말'],
    median: [51, 80, 95],
    p10: [28, 51, 80], p90: [80, 95, 100],
    box: [[40, 70], [70, 90], [90, 99]],
    asked: '2026년 8월 사내 설문',
  };
  /* GAP_TEAMS — the mean share (%) of today's work of building AI that AI does, by team: research teams (closest to building models) 60, everyone else 53. Estimates vary far more within teams than between them. The source's text (no figure). */
  IB.GAP_TEAMS = { research: 60, rest: 53 };

  // a model as a chip: a square with cut corners centred on [x, y], `size` across, a comb of pins down each side, two dot eyes and a small smile, hatched in color; faint draws it lighter
  const chipItems = (x, y, size, color, seed, o = {}) => {
    const h = size / 2, c = size * 0.16, tone = o.faint ? 0.55 : 0.95;
    const body = [[x - h + c, y - h], [x + h - c, y - h], [x + h, y - h + c], [x + h, y + h - c], [x + h - c, y + h], [x - h + c, y + h], [x - h, y + h - c], [x - h, y - h + c]];
    const comb = (sx) => {
      const pts = [], n = 3, pl = size * 0.14;
      for (let i = 0; i < n; i++) {
        const py = y - h * 0.55 + (i * h * 1.1) / (n - 1);
        pts.push([x + sx * h, py - 6], [x + sx * (h + pl), py - 6], [x + sx * (h + pl), py + 6], [x + sx * h, py + 6]);
      }
      return { pts, smooth: false, w: 2.6, tone, seed: seed + (sx > 0 ? 2 : 1), cost: 40 };
    };
    const er = Math.max(3, size * 0.035);
    return [
      { pts: body, closed: true, smooth: false, w: 3.4, tone, seed },
      comb(-1), comb(1),
      { pts: IB.ellipse(x - size * 0.17, y - size * 0.06, er, er * 1.2, 6), closed: true, w: 4, tone, seed: seed + 3, cost: 10 },
      { pts: IB.ellipse(x + size * 0.17, y - size * 0.06, er, er * 1.2, 6), closed: true, w: 4, tone, seed: seed + 4, cost: 10 },
      { pts: [[x - size * 0.13, y + size * 0.15], [x, y + size * 0.22], [x + size * 0.13, y + size * 0.15]], w: 3, tone, seed: seed + 5, cost: 16 },
      ...(color ? [{ hatch: body, color, gap: 7, alpha: o.faint ? 0.5 : 0.75, seed: seed + 6 }] : []),
    ];
  };

  /* modelChip(pg, [x, y], opts) — an AI model as a doodled chip centred on [x, y], opts.size (140) across: a square with cut corners, a comb of pins down each side, dot eyes and a small smile, hatched in opts.color (lavender; null for none), opts.label written under it (48 px). opts.faint draws it lighter. */
  IB.modelChip = (pg, [x, y], o = {}) => {
    const { size = 140, color = P().lavender, label = '', px = 48, seed = 980 } = o, items = chipItems(x, y, size, color, seed, o);
    if (label) items.push({ text: label, x, y: y + size / 2 + px * 1.2, px, align: 'center', seed: seed + 9 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  // a pencil lying from its tip [tx, ty] back along angle a (radians, the way its body runs), len long and wid thick, the body hatched in color
  const pencilItems = (tx, ty, a, len, wid, color, seed) => {
    const ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux, cone = wid * 1.5;
    const at = (d, s) => [tx + ux * d + nx * s, ty + uy * d + ny * s];
    const body = [at(cone, -wid / 2), at(len, -wid / 2), at(len, wid / 2), at(cone, wid / 2)];
    return [
      { pts: [at(0, 0), at(cone, -wid / 2), at(len, -wid / 2), at(len, wid / 2), at(cone, wid / 2), at(0, 0)], smooth: false, w: 3, seed },
      { pts: [at(cone * 0.35, -wid * 0.18), at(cone * 0.35, wid * 0.18)], w: 3.4, seed: seed + 1, cost: 10 },
      { pts: [at(len - wid * 0.7, -wid / 2), at(len - wid * 0.7, wid / 2)], w: 2.6, seed: seed + 2, cost: 12 },
      { hatch: body, color, gap: 6, alpha: 0.85, seed: seed + 3, cost: 40 },
    ];
  };

  /* rsiLoop(pg, [x, y], opts) — recursive self-improvement as a chain of models each drawing the next: a chip (opts.sizes[0], 120) at [x, y] with a stick arm holding a pencil whose point is on the top edge of a bigger chip to its right (sizes[1]), which holds a pencil drawing a bigger one still (sizes[2]), whose outline is drawn round to the pencil's point but no further; opts.labels written under the chips (48 px); then a graphite arrow under the chain, opts.under written under it (52 px). Chips hatched in opts.color (lavender), pencils in opts.pencil (yellow). About 1150 x 440 px. */
  IB.rsiLoop = (pg, [x, y], o = {}) => {
    const { sizes = [120, 170, 230], space = 150, color = P().lavender, pencil = P().yellow, labels = ['모델', '다음 모델', '그다음…'], under = '', px = 48, seed = 1000 } = o, items = [];
    const xs = [x];
    for (let i = 1; i < sizes.length; i++) xs.push(xs[i - 1] + sizes[i - 1] / 2 + space + sizes[i] / 2);
    const base = y + sizes[0] / 2;   // the chips stand on one line
    const cy = (i) => base - sizes[i] / 2;
    sizes.forEach((s, i) => {
      const last = i === sizes.length - 1, X = xs[i], Y = cy(i);
      if (!last) items.push(...chipItems(X, Y, s, color, seed + i * 40));
      else {   // the newest model, still being drawn: its outline run round from the left side to the pencil's point near its upper left corner, pins and face not yet
        const h = s / 2, c = s * 0.16;
        items.push({ pts: [[X - h, Y - h * 0.1], [X - h, Y + h - c], [X - h + c, Y + h], [X + h - c, Y + h], [X + h, Y + h - c], [X + h, Y - h + c], [X + h - c, Y - h], [X - h + s * 0.32, Y - h]], smooth: false, w: 3, tone: 0.7, seed: seed + i * 40, cost: s * 3.2 });
      }
      if (!last) {   // the arm out of its right side up to a pencil whose point is on the next chip's top edge, near its left end (where the newest outline stops)
        const n = sizes[i + 1], nx = xs[i + 1] - n / 2, tip = [nx + n * 0.32, cy(i + 1) - n / 2];
        const a = -2.55, len = 118, hand = [tip[0] + Math.cos(a) * (len * 0.72), tip[1] + Math.sin(a) * (len * 0.72)];
        const sh = [X + s / 2 + s * 0.14, Y - s * 0.05];
        items.push({ pts: [sh, [(sh[0] + hand[0]) / 2, Math.max(sh[1], hand[1]) + 18], hand], w: 3.2, seed: seed + i * 40 + 20 });
        items.push(...pencilItems(tip[0], tip[1], a, len, 20, pencil, seed + i * 40 + 22));
      }
    });
    labels.forEach((l, i) => { if (l) items.push({ text: l, x: xs[i], y: base + px * 1.3, px, align: 'center', seed: seed + 90 + i }); });
    if (under) {
      const ay = base + px * 1.3 + 70, a0 = xs[0] - sizes[0] / 2, a1 = xs[xs.length - 1] + sizes[sizes.length - 1] / 2;
      items.push({ pts: [[a0, ay], [(a0 + a1) / 2, ay + 4], [a1, ay - 6]], w: 3.6, seed: seed + 95 }, { pts: [[a1 - 26, ay - 20], [a1 + 2, ay - 6], [a1 - 24, ay + 12]], smooth: false, w: 3.4, seed: seed + 96, cost: 30 });
      items.push({ text: under, x: (a0 + a1) / 2, y: ay + 64, px: 52, align: 'center', seed: seed + 97 });
    }
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* shareSpread(pg, s, [lane, row], opts) — one horizon of a spread of answers on horizontal scale s at height lane, from a table like IB.GAP_AI_SHARE (row: the horizon's index): IB.rangeBand from its 10th to its 90th percentile (lightly hatched, the end values written beyond it), then over it its box drawn closed and hatched densely, then the median as a heavy graphite tick with '중앙값 51%' over it (opts.px, 40). All in opts.color (mustard), inside opts.at..at+dur: the band in the first 0.55 of the window, the box and median after. opts.data: the table (IB.GAP_AI_SHARE); opts.h the band's height (40). */
  IB.shareSpread = (pg, s, [lane, row], o = {}) => {
    const { data = IB.GAP_AI_SHARE, color = P().mustard, h = 40, px = 40, seed = 1100 } = o;
    const lo = data.p10[row], hi = data.p90[row], [b0, b1] = data.box[row], m = data.median[row];
    const at = o.at, dur = o.dur || 1.4, win = (a, d) => (at == null ? {} : { at: at + dur * a, dur: dur * d });
    IB.rangeBand(pg, s, [lane, lo, hi], { color, h, labels: true, px, seed, ...win(0, 0.55), alpha: 0.4 });
    const box = IB.rect(s(b0), lane - h / 2 - 3, s(b1) - s(b0), h + 6);
    const items = [
      { pts: box, closed: true, smooth: false, w: 3, seed: seed + 20 },
      { hatch: box, color, gap: 4.5, alpha: 0.95, cross: true, w: 4, seed: seed + 21, cost: 60 },
      { pts: [[s(m), lane - h / 2 - 16], [s(m), lane + h / 2 + 16]], w: 6, smooth: false, seed: seed + 22, cost: 30 },
      { text: `중앙값 ${m}%`, x: s(m), y: lane - h / 2 - 30, px, align: 'center', seed: seed + 23 },
    ];
    return IB.sketch(pg, items, { seed: seed + 20, ...o, ...win(0.6, 0.4) });
  };

  /* valuePin(pg, s, [y, v], opts) — one value pinned under a band on horizontal scale s: a short heavy coloured-pencil line hanging from y at s(v), opts.len (44) px, a scribbled dot at its foot, and opts.label written beside the dot on opts.side ('right' or 'left'), 40 px, in graphite. Colour opts.color (mustard). */
  IB.valuePin = (pg, s, [y, v], o = {}) => {
    const { color = P().mustard, len = 44, label = '', side = 'right', px = 40, seed = 1160 } = o, x = s(v), fy = y + len, items = [];
    items.push({ pts: [[x, y], [x, fy]], w: 6, color, smooth: false, seed, cost: 30 });
    const dot = [];
    for (let j = 0; j <= 14; j++) { const a = (j / 14) * Math.PI * 4, rr = 9 * (1 - 0.7 * (j / 14)); dot.push([x + Math.cos(a) * rr, fy + Math.sin(a) * rr]); }
    items.push({ pts: dot, w: 5, wob: 0.25, taper: false, color, seed: seed + 1, cost: 24 });
    if (label) items.push({ text: label, x: x + (side === 'left' ? -20 : 20), y: fy + px * 0.34, px, align: side === 'left' ? 'right' : 'left', seed: seed + 2 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* spreadKey(pg, [x, y], opts) — the key to IB.shareSpread on one line, `y` its baseline: a light band and opts.names[0] ('10–90분위'), a dense box and names[1] ('가운데 절반'), a heavy tick and names[2] ('중앙값'), in 40 px with opts.space (50) px between entries, coloured in opts.color (mustard). */
  IB.spreadKey = (pg, [x, y], o = {}) => {
    const { names = ['10–90분위', '가운데 절반', '중앙값'], color = P().mustard, px = 40, space = 50, seed = 1140 } = o, items = [], cy = y - px * 0.32;
    const tw = (t) => px * 0.86 * [...t].length;
    let cx = x;
    const band = [[cx, cy - 12], [cx + 70, cy - 13], [cx + 72, cy + 12], [cx - 2, cy + 13]];
    items.push({ pts: [[cx - 6, cy], [cx + 76, cy]], w: 3, seed }, { hatch: band, color, gap: 6, alpha: 0.4, seed: seed + 1, cost: 20 }, { text: names[0], x: cx + 92, y, px, seed: seed + 2 });
    cx += 92 + tw(names[0]) + space;
    const box = IB.rect(cx, cy - 15, 60, 30);
    items.push({ pts: box, closed: true, smooth: false, w: 3, seed: seed + 3 }, { hatch: box, color, gap: 4.5, cross: true, seed: seed + 4, cost: 20 }, { text: names[1], x: cx + 80, y, px, seed: seed + 5 });
    cx += 80 + tw(names[1]) + space;
    items.push({ pts: [[cx + 8, cy - 26], [cx + 8, cy + 26]], w: 6, smooth: false, seed: seed + 6, cost: 20 }, { text: names[2], x: cx + 34, y, px, seed: seed + 7 });
    return IB.sketch(pg, items, { seed, ...o });
  };
})(window);
