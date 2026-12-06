/* gap-7.js — the numbers and the explaining pictures of the seventh chapter of the AI expectations gap lecture (lecture/gap-exposure-unemployment), drawn in pencil on paper: how the 2030 unemployment rate people forecast rises with how much of their own work they think AI will be able to do, the same line for US workers and Anthropic staff, and the staff's own headcount forecast. The charts are kit/props/pencil-charts.js; this file holds the numbers, read off the source, and the small pictures a lecture needs round a chart: a dashed reference level, a lightly shaded zone, a slope step and two people who see different futures but forecast the same. Needs ink.js, pencil.js and props/pencil-charts.js. */
(function (g) {
  const IB = g.IB;
  const P = () => IB.SHEET.pencil;
  // a dashed straight line as short strokes, dash px drawn and gap px left between them
  const dashes = (x0, y0, x1, y1, dash, gap, w, seed, extra = {}) => {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, out = [];
    for (let s = 0, i = 0; s < L; s += dash + gap, i++) { const e = Math.min(L, s + dash); out.push({ pts: [[x0 + ux * s, y0 + uy * s], [x0 + ux * e, y0 + uy * e]], w, smooth: false, wob: 0.3, seed: seed + i, cost: 10, ...extra }); }
    return out;
  };
  // an arrow as three strokes (shaft, two barbs), as IB.pencilArrow draws it, for use inside one IB.sketch
  const arrow = ([x0, y0], [x1, y1], seed, o = {}) => {
    const { head = 20, w = 3.2, color = IB.SHEET.lead } = o, a = Math.atan2(y1 - y0, x1 - x0);
    const barb = (s) => [[x1 - Math.cos(a + s * 0.5) * head, y1 - Math.sin(a + s * 0.5) * head], [x1, y1]];
    return [{ pts: [[x0, y0], [x1, y1]], w, color, wob: 0.6, seed }, { pts: barb(1), w, color, smooth: false, seed: seed + 1, cost: 16 }, { pts: barb(-1), w, color, smooth: false, seed: seed + 2, cost: 16 }];
  };

  /* GAP_EXPOSURE — the 2030 unemployment rate (%) each group forecasts on average, by how much of their own work hours they think AI will be able to do by 2030 (the band, in %), and how each group spreads over the bands. Read off the figure "Own AI exposure and unemployment forecasts" (e21cb4b334e8debc577938c685a60195_MD5.webp) of Anthropic's "The AI expectations gap" (2026-10-16): panel A's points to 0.1 (its grid is 2 points to 65 px), with the error bars as drawn (the figure does not say which interval) in adultsBar / staffBar; panel B's shares (%) are printed on its bars. 'adults' are the employed US respondents ("US workers"); staff have no point or bar in the three lowest bands (fewer than 20 respondents there, the text says, so they were left out). The text's 7-8 % below half and 12.2 % at 80 %+ agree with it. */
  IB.GAP_EXPOSURE = {
    bands: ['<5', '5–9', '10–19', '20–34', '35–49', '50–64', '65–79', '80+'],
    edges: [0, 5, 10, 20, 35, 50, 65, 80, 100],
    adults: [7.9, 7.3, 6.9, 8.1, 7.5, 8.8, 10.0, 12.2],
    staff: [null, null, null, 9.1, 9.6, 9.6, 10.9, 12.7],
    adultsBar: [[7.4, 8.4], [6.7, 8.0], [6.4, 7.3], [7.6, 8.6], [7.0, 8.0], [8.2, 9.4], [8.9, 11.0], [10.7, 13.6]],
    staffBar: [null, null, null, [7.7, 10.5], [8.5, 10.6], [8.7, 10.5], [10.0, 11.8], [12.1, 13.2]],
    share: { adults: [24, 10, 13, 18, 13, 11, 6, 5], staff: [null, null, null, 5, 7, 14, 19, 55] },
  };
  /* GAP_UNEMPLOYMENT — the numbers of the section's text: respondents were told unemployment is about 4.2 % now and asked for 2030; bands with fewer than 20 respondents were left out; workers who think AI will do less than half of their work forecast 7-8 %, those at 80 % or more 12.2 % on average, above the peak of the global financial crisis; across all US workers each 10 points more of one's work exposed adds 0.4 points to the forecast; with exposure held fixed, how many of the eight tasks one thinks AI will do has nothing to do with it. crisisPeak is not in the source: it is only where the scene draws the dashed "financial crisis peak" line, at the US peak of the Great Recession (10.0 %, BLS, October 2009); the scene writes no number on it. */
  IB.GAP_UNEMPLOYMENT = { now: 4.2, year: 2030, minN: 20, half: 50, belowHalf: [7, 8], high: 80, top: 12.2, perTen: [10, 0.4], tasks: 8, crisisPeak: 10.0 };
  /* GAP_HEADCOUNT — what Anthropic staff expect of the company's headcount over the next 12 months (the source's text): 95 % expect it to grow, by 66 % at the median, and 27 % expect it at least to double. Personal expectations in an internal survey, not the company's plans or its view of its headcount. */
  IB.GAP_HEADCOUNT = { months: 12, grow: 95, median: 66, doubleOrMore: 27 };

  /* levelLine(pg, [a0, a1, at], opts) — a dashed graphite level across a chart (a value to measure against: today's rate, a past peak): from x a0 to a1 at height `at`, dashes opts.dash (16) px with opts.gap (11) px between, and opts.label written just over its left end (opts.px 40; opts.side 'right' writes it after the right end instead). opts.dir 'v' stands it up instead, from y a0 (the bottom) to a1 at x `at`, its label centred over its top: a divide between categories. */
  IB.levelLine = (pg, [a0, a1, at], o = {}) => {
    const { dir = 'h', label = '', px = 40, side = 'left', dash = 16, gap = 11, w = 2.8, color = IB.SHEET.lead, seed = 1600 } = o, V = dir === 'v';
    const items = V ? dashes(at, a0, at, a1, dash, gap, w, seed, color === IB.SHEET.lead ? {} : { color }) : dashes(a0, at, a1, at, dash, gap, w, seed, color === IB.SHEET.lead ? {} : { color });
    if (label) items.push(V ? { text: label, x: at, y: a1 - 12, px, align: 'center', seed: seed + 90 } : side === 'right' ? { text: label, x: a1 + 14, y: at + px * 0.34, px, seed: seed + 90 } : { text: label, x: a0 + 8, y: at - 12, px, seed: seed + 90 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* zoneBand(pg, [x0, y0, x1, y1], opts) — a stretch of a chart marked by a light coloured-pencil shading between x0..x1 and y0..y1 (top to bottom), its ends a little ragged, no outline: where the points lie flat, or the one band held fixed. opts.color (yellow), alpha 0.45, gap 9; opts.label written centred over it (opts.px 40). */
  IB.zoneBand = (pg, [x0, y0, x1, y1], o = {}) => {
    const { color = P().yellow, alpha = 0.45, gap = 9, label = '', px = 40, angle, seed = 1650 } = o;
    const poly = [[x0 - 4, y0 + 3], [x1 + 5, y0 - 2], [x1 + 2, y1 + 4], [x0 + 3, y1 - 1]];
    const items = [{ hatch: poly, color, alpha, gap, angle, w: 5, over: 4, seed }];
    if (label) items.push({ text: label, x: (x0 + x1) / 2, y: y0 - 14, px, align: 'center', seed: seed + 5 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* slopeStep(pg, [x, y], opts) — a slope drawn as one step: from its lower-left corner (x, y) the run opts.run (220) px to the right and the rise opts.rise (80) px up in graphite, then the slope itself as a coloured-pencil arrow from the corner to the top (opts.color, sky), and opts.labels [run, rise] written under the run and right of the rise (opts.px 44). Not to scale: it reads "this much more of that gives this much more of this". */
  IB.slopeStep = (pg, [x, y], o = {}) => {
    const { run = 220, rise = 80, color = P().sky, labels = ['', ''], px = 44, seed = 1700 } = o;
    const items = [
      { pts: [[x, y], [x + run, y]], w: 3, wob: 0.5, seed },
      { pts: [[x + run, y], [x + run, y - rise]], w: 3, wob: 0.5, seed: seed + 1 },
      ...arrow([x + 4, y - 4], [x + run - 6, y - rise + 6], seed + 2, { color, w: 6, head: 26 }),
    ];
    if (labels[0]) items.push({ text: labels[0], x: x + run / 2, y: y + 14 + px * 0.8, px, align: 'center', seed: seed + 10 });
    if (labels[1]) items.push({ text: labels[1], x: x + run + 18, y: y - rise / 2 + px * 0.34, px, seed: seed + 11 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* sameForecast(pg, [x, y], opts) — two people of one group who stand in the same exposure band but think differently of AI: two small doodles side by side, opts.gapX (250) px apart from x, their heads at y, each with what they think written under (opts.says, 40 px), and from each a graphite arrow down to one shared answer (opts.result, 44 px) centred under them: their forecasts do not differ. opts.key (a key of IB.GROUPS, 'adults'), opts.r (26). One window: the first person, the second, then the arrows and the answer. */
  IB.sameForecast = (pg, [x, y], o = {}) => {
    const { key = 'adults', says = ['', ''], result = '', gapX = 250, r = 26, at = null, dur = 2.4, seed = 1750 } = o, xs = [x + r * 1.6, x + r * 1.6 + gapX];
    const part = (a, b) => (at == null ? {} : { at: at + dur * a, dur: dur * (b - a) });
    xs.forEach((cx, i) => IB.groupDoodle(pg, [cx, y], key, { r, ...part(i * 0.3, i * 0.3 + 0.22), seed: seed + i * 20 }));
    const ty = y + r * 2.3 + 52, my = ty + 110, mx = (xs[0] + xs[1]) / 2, items = [];
    says.forEach((t, i) => items.push({ text: t, x: xs[i], y: ty, px: 40, align: 'center', seed: seed + 50 + i }));
    xs.forEach((cx, i) => items.push(...arrow([cx + (mx - cx) * 0.15, ty + 18], [mx + (cx - mx) * 0.22, my - 44], seed + 60 + i * 4)));
    if (result) items.push({ text: result, x: mx, y: my, px: 44, align: 'center', seed: seed + 70 });
    return IB.sketch(pg, items, { seed: seed + 40, ...o, ...part(0.56, 1) });
  };
})(window);
