/* gap-8.js — the numbers and explaining pictures of the eighth chapter of the AI expectations gap lecture (lecture/gap-gdp-scenarios), drawn in pencil on paper: each person's answers run through the economic model of "Economic Scenarios for Transformative AI" (five inputs, one 2030 GDP growth rate out), the paper's three reference scenarios as dotted lines, the spread of the implied growth for US adults, Anthropic staff and the visitors of the online scenario explorer, how much those spreads overlap, and what 17.1 % growth means (GDP doubling about every four and a half years). The distributions are drawn with kit/props/pencil-charts.js (IB.rangeBand with a box); this file holds the numbers, read off the source, and the pictures: the model as a machine with five slots and an output dial, a dotted scenario line, the overlap of two spreads, a doubling sketch, the explorer as a browser window of sliders, and a clock. Needs ink.js and pencil.js. */
(function (g) {
  const IB = g.IB;
  const P = () => IB.SHEET.pencil;

  /* GAP_GDP — the 2030 GDP growth (% a year) each respondent's answers imply in the model, read off the figure "The economy people's answers imply" (1cfc9d6c0dc66b883d6f88eec5413100_MD5.webp) of Anthropic's "The AI expectations gap" (2026-10-16) and its caption: per group [10th, 25th, 50th, 75th, 90th] percentile (the caption: the thick bar spans the 25th to 75th percentile, the thin line the 10th to 90th). The medians are the text's (5.4, 12.5, 17.1); the other four were measured off the figure's axis (0-30 %, 46.9 px a point), good to about 0.1. n: respondents who answered all five input questions (US adults: only the half asked about 2030; visitors: completed the quiz in the 48 hours after launch). scenarios: the paper's three, with their annual GDP growth. */
  IB.GAP_GDP = {
    groups: {
      adults: { n: '3,259', q: [2.2, 3.2, 5.4, 9.9, 16.8] },
      visitors: { n: '23,075', q: [5.1, 7.5, 12.5, 19.0, 24.6] },
      staff: { n: '1,093', q: [6.4, 10.4, 17.1, 24.6, 28.9] },
    },
    scenarios: [['완만', 2.4], ['상당', 5.4], ['극단', 15.4]],
  };
  /* GAP_MODEL_INPUTS — the model's five inputs and the survey question each comes from (the source: "the capability, adoption, autonomy, time-savings and re-employment questions are these inputs, in turn"): [input, question]. */
  IB.GAP_MODEL_INPUTS = [['능력', '능력 문항'], ['확산', '도입 문항'], ['자동화', '자율성 문항'], ['생산성', '시간 절약 문항'], ['전환 마찰', '재취업 문항']];
  /* GAP_EXPLORER — the online scenario explorer (the source's text): launched 2026-09-09 at anthropic.com/institute/econ-scenarios with shorter versions of the August questions; 23,075 visitors from more than 140 countries completed it in its first 48 hours; their median implies 12.5 % growth. */
  IB.GAP_EXPLORER = { date: '2026-09-09', url: '…/institute/econ-scenarios', hours: 48, countries: '140여', n: '23,075', median: 12.5 };

  /* doublingYears(rate) — the years something growing rate % a year takes to double: ln 2 / ln(1 + rate / 100) (17.1 % -> 4.39, the source's "about every four and a half years"); Infinity for no growth. Contract: tools/test_pencil.js. */
  IB.doublingYears = (rate) => (rate <= 0 ? Infinity : Math.log(2) / Math.log(1 + rate / 100));

  // a round-cornered box as a closed path
  const rounded = (x, y, w, h, r) => {
    const pts = [], c = [[x + w - r, y + r, -Math.PI / 2], [x + w - r, y + h - r, 0], [x + r, y + h - r, Math.PI / 2], [x + r, y + r, Math.PI]];
    c.forEach(([cx, cy, a0]) => { for (let i = 0; i <= 4; i++) { const a = a0 + (i / 4) * (Math.PI / 2); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } });
    return pts;
  };
  // a gear: a toothed rim of n teeth round [cx, cy], the teeth r * 0.18 deep
  const gear = (cx, cy, r, n, turn = 0) => {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = turn + (i / n) * Math.PI * 2, s = Math.PI / n;
      [[a - s * 0.5, r * 0.84], [a - s * 0.3, r], [a + s * 0.3, r], [a + s * 0.5, r * 0.84]].forEach(([b, rr]) => pts.push([cx + Math.cos(b) * rr, cy + Math.sin(b) * rr]));
    }
    return pts;
  };
  // a dotted line as one coloured-pencil pass: short level ticks hatched across a narrow strip, so the dots stack up quickly instead of each costing a stroke
  const dotted = (x, y0, y1, seed, o = {}) => ({ hatch: IB.rect(x - 2.5, Math.min(y0, y1), 5, Math.abs(y1 - y0)), color: IB.SHEET.lead, layer: 'lead', angle: 0.0001, gap: o.gap || 13, w: o.w || 3.6, alpha: o.alpha || 0.8, over: 1, seed, cost: o.cost || 60 });

  /* gdpMachine(pg, [x, y, w, h], opts) — the economic model as a machine: a cabinet, a funnel-shaped slot on its left side at each height of opts.slots (absolute y's: where an input goes in), two meshing gears on its right half hatched in opts.color (lavender), a small chimney on its roof, and an output pipe from the middle of its right side opts.pipe px long (140). Words (the inputs' names, the model's name) are the scene's. */
  IB.gdpMachine = (pg, [x, y, w, h], o = {}) => {
    const { slots = [], color = P().lavender, pipe = 140, seed = 1600 } = o, gx = x + w * 0.74, R = Math.min(w, h) * 0.17;
    const g1 = gear(gx, y + h * 0.3, R, 10), g2 = gear(gx + R * 0.45, y + h * 0.3 + R * 1.72, R * 0.66, 8, 0.2), my = y + h / 2;
    const items = [
      { pts: IB.rect(x, y, w, h), closed: true, smooth: false, w: 3.8, seed },
      { pts: [[x + w * 0.62, y], [x + w * 0.62, y - 54], [x + w * 0.72, y - 54], [x + w * 0.72, y]], smooth: false, w: 3.4, seed: seed + 1 },
      ...slots.map((sy, i) => ({ pts: [[x - 30, sy - 30], [x + 4, sy - 12], [x + 4, sy + 12], [x - 30, sy + 30]], smooth: false, w: 3.2, seed: seed + 10 + i, cost: 60 })),
      { pts: g1, closed: true, smooth: false, w: 3.2, wob: 0.5, seed: seed + 20 },
      { pts: IB.ellipse(gx, y + h * 0.3, R * 0.26, R * 0.26, 10), closed: true, w: 3, seed: seed + 21, cost: 30 },
      { pts: g2, closed: true, smooth: false, w: 3.2, wob: 0.5, seed: seed + 22 },
      { pts: IB.ellipse(gx + R * 0.45, y + h * 0.3 + R * 1.72, R * 0.2, R * 0.2, 10), closed: true, w: 3, seed: seed + 23, cost: 30 },
      { pts: [[x + w, my - 16], [x + w + pipe, my - 16]], w: 3.4, seed: seed + 30 },
      { pts: [[x + w, my + 16], [x + w + pipe, my + 16]], w: 3.4, seed: seed + 31 },
      { hatch: g1, color, gap: 6, seed: seed + 40 },
      { hatch: g2, color, gap: 6, seed: seed + 41 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* gdpDial(pg, [cx, cy, r], opts) — a gauge: a half-round face of radius r standing on its flat edge at cy, a tick every opts.steps (6) along the rim, the face hatched lightly in opts.color (yellow), and either a needle from the hub at opts.needle (0 = the left end .. 1 = the right) or opts.text written in the face (a '?', 70 px). */
  IB.gdpDial = (pg, [cx, cy, r], o = {}) => {
    const { color = P().yellow, steps = 6, needle = null, text = null, seed = 1660 } = o;
    const rim = IB.ellipse(cx, cy, r, r, 24, Math.PI, Math.PI * 2), at = (u, k) => [cx + Math.cos(Math.PI + u * Math.PI) * r * k, cy + Math.sin(Math.PI + u * Math.PI) * r * k];
    const items = [
      { pts: [...rim, [cx - r, cy]], closed: true, smooth: false, w: 3.8, seed },
      ...Array.from({ length: steps + 1 }, (_, i) => ({ pts: [at(i / steps, 0.98), at(i / steps, 0.84)], w: 3, smooth: false, seed: seed + 2 + i, cost: 20 })),
      { pts: IB.ellipse(cx, cy - 2, 10, 10, 10), closed: true, w: 4, seed: seed + 20, cost: 20 },
      { hatch: [...IB.ellipse(cx, cy, r * 0.8, r * 0.8, 20, Math.PI, Math.PI * 2)], color, gap: 8, alpha: 0.6, seed: seed + 21 },
    ];
    if (needle != null) items.push({ pts: [[cx, cy - 2], at(needle, 0.74)], w: 4.4, smooth: false, seed: seed + 30 });
    if (text) items.push({ text, x: cx, y: cy - r * 0.4, px: Math.min(70, r * 0.6), align: 'center', seed: seed + 31 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* scenarioLine(pg, s, [v, y0, y1], opts) — a reference value as a dotted graphite line across a chart at s(v), from y0 down to y1, with opts.label written over its top end (opts.px 44; opts.align 'center', or 'left' / 'right' to set the label to that side of the line so near lines' labels miss each other). */
  IB.scenarioLine = (pg, s, [v, y0, y1], o = {}) => {
    const { label = '', px = 44, align = 'center', seed = 1700 } = o, x = s(v), lx = align === 'left' ? x - 8 : align === 'right' ? x + 8 : x;
    const items = [dotted(x, y0, y1, seed, { cost: Math.abs(y1 - y0) * 0.25 })];
    if (label) items.push({ text: label, x: lx, y: y0 - 16, px, align: align === 'left' ? 'right' : align === 'right' ? 'left' : 'center', seed: seed + 1 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* gapOverlap(pg, s, [a, b, ya, yb, ym], opts) — where two spreads overlap, on scale s: a dotted line down from one row's end (at a, from ya to yb) and one up from the other's (at b), a two-headed graphite arrow between them at ym, its middle hatched lightly in opts.color (yellow) when given, and opts.label written over the arrow (opts.px 50). */
  IB.gapOverlap = (pg, s, [a, b, ya, yb, ym], o = {}) => {
    const { label = '', px = 50, color = null, seed = 1720 } = o, xa = s(a), xb = s(b), hd = 20;
    const items = [
      dotted(xa, ya, yb, seed),
      dotted(xb, ya, yb, seed + 1),
      { pts: [[xa + 6, ym], [(xa + xb) / 2, ym - 2], [xb - 6, ym]], w: 3.6, seed: seed + 2 },
      { pts: [[xa + 6 + hd, ym - hd * 0.6], [xa + 6, ym], [xa + 6 + hd, ym + hd * 0.6]], w: 3.4, smooth: false, seed: seed + 3, cost: 30 },
      { pts: [[xb - 6 - hd, ym - hd * 0.6], [xb - 6, ym], [xb - 6 - hd, ym + hd * 0.6]], w: 3.4, smooth: false, seed: seed + 4, cost: 30 },
    ];
    if (color) items.push({ hatch: IB.rect(xa + 4, ya, xb - xa - 8, yb - ya), color, gap: 9, alpha: 0.45, seed: seed + 5 });
    if (label) items.push({ text: label, x: (xa + xb) / 2, y: ym - 22, px, align: 'center', seed: seed + 6 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* doublingSketch(pg, [x, base], opts) — growth that doubles: one block opts.s px square (52) standing on a short ground line at `base` from x, an arrow opts.span px long (160) over to two blocks stacked as high, both hatched in opts.color (mustard), opts.over written over the arrow (opts.px 40) and opts.names [under the one, under the two] (['GDP', 'GDP ×2']) under them. About 2 s + span wide. */
  IB.doublingSketch = (pg, [x, base], o = {}) => {
    const { s = 52, span = 160, color = P().mustard, over = '', names = ['GDP', 'GDP ×2'], px = 40, seed = 1740 } = o;
    const b1 = IB.rect(x + 10, base - s, s, s), x2 = x + 10 + s + span, b2 = IB.rect(x2, base - s, s, s), b3 = IB.rect(x2, base - 2 * s, s, s);
    const items = [
      { pts: [[x - 6, base], [x2 + s + 14, base]], w: 3, seed },
      { pts: b1, closed: true, smooth: false, w: 3.2, seed: seed + 1 },
      { pts: [[x + s + 26, base - s * 0.6], [x2 - 16, base - s * 0.6]], w: 3.4, seed: seed + 2 },
      { pts: [[x2 - 32, base - s * 0.6 - 12], [x2 - 14, base - s * 0.6], [x2 - 32, base - s * 0.6 + 12]], w: 3.2, smooth: false, seed: seed + 3, cost: 24 },
      { pts: b2, closed: true, smooth: false, w: 3.2, seed: seed + 4 },
      { pts: b3, closed: true, smooth: false, w: 3.2, seed: seed + 5 },
      { hatch: b1, color, gap: 6, seed: seed + 6 },
      { hatch: [...IB.rect(x2, base - 2 * s, s, 2 * s)], color, gap: 6, seed: seed + 7 },
    ];
    if (over) items.push({ text: over, x: (x + s + 26 + x2 - 16) / 2, y: base - s * 0.6 - 18, px, align: 'center', seed: seed + 8 });
    if (names) names.forEach((n, i) => n && items.push({ text: n, x: i ? x2 + s / 2 : x + 10 + s / 2, y: base + px + 6, px: px * 0.9, align: 'center', seed: seed + 9 + i }));
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* explorerWindow(pg, [x, y, w, h], opts) — the online scenario explorer as a browser window: the frame, a title bar with three small circles and an address bar with opts.url written in it (34 px), then opts.rows (4) question rows inside, each a short scribbled line of words over a slider track with its knob hatched in opts.color (lavender), and a small gauge (IB.gdpDial) at the bottom right reading '?'. */
  IB.explorerWindow = (pg, [x, y, w, h], o = {}) => {
    const { url = '', rows = 4, color = P().lavender, seed = 1760 } = o, bar = 64, items = [];
    items.push({ pts: IB.rect(x, y, w, h), closed: true, smooth: false, w: 3.8, seed });
    items.push({ pts: [[x + 6, y + bar], [x + w - 6, y + bar]], w: 3.2, seed: seed + 1 });
    [0, 1, 2].forEach((i) => items.push({ pts: IB.ellipse(x + 34 + i * 30, y + bar / 2, 9, 9, 10), closed: true, w: 2.8, seed: seed + 2 + i, cost: 16 }));
    items.push({ pts: rounded(x + 140, y + 14, w - 170, bar - 28, 16), closed: true, w: 2.8, seed: seed + 6 });
    const top = y + bar + 40, pitch = (h - bar - 70) / rows, kx = [0.62, 0.35, 0.8, 0.5];
    for (let i = 0; i < rows; i++) {
      const ry = top + i * pitch, tx0 = x + 50, tx1 = x + w * 0.62, k = tx0 + (tx1 - tx0) * kx[i % 4];
      items.push({ pts: [[tx0, ry], [tx0 + (w * 0.3) * (0.7 + 0.3 * ((i * 7) % 3) / 2), ry - 2]], w: 3, tone: 0.55, wob: 1.2, seed: seed + 10 + i * 4 });
      items.push({ pts: [[tx0, ry + 44], [tx1, ry + 44]], w: 3.2, seed: seed + 11 + i * 4 });
      items.push({ pts: IB.ellipse(k, ry + 44, 15, 15, 12), closed: true, w: 3.2, seed: seed + 12 + i * 4, cost: 30 });
      items.push({ hatch: IB.ellipse(k, ry + 44, 13, 13, 10), color, gap: 5, seed: seed + 13 + i * 4, cost: 20 });
    }
    if (url) items.push({ text: url, x: x + 166, y: y + bar / 2 + 12, px: 34, seed: seed + 40 });
    IB.sketch(pg, items, { seed, ...o, dur: o.at == null ? null : o.dur * 0.62 });
    const r = Math.min(w * 0.14, 90);
    return IB.gdpDial(pg, [x + w * 0.83, y + h - 60, r], { text: '?', color: P().yellow, seed: seed + 60, ...(o.at == null ? {} : { at: o.at + o.dur * 0.62, dur: o.dur * 0.38 }) });
  };

  /* gapClock(pg, [cx, cy, r], opts) — a wall clock: its rim, twelve ticks (longer every third), two hands and a hub, the face hatched lightly in opts.color (none by default). */
  IB.gapClock = (pg, [cx, cy, r], o = {}) => {
    const { color = null, seed = 1800 } = o, at = (a, k) => [cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k];
    const items = [{ pts: IB.ellipse(cx, cy, r, r, 22), closed: true, w: 3.8, seed }];
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; items.push({ pts: [at(a, 0.92), at(a, i % 3 ? 0.82 : 0.72)], w: 2.8, smooth: false, seed: seed + 1 + i, cost: 12 }); }
    items.push({ pts: [[cx, cy], at(-Math.PI / 2 + 0.1, 0.7)], w: 4, smooth: false, seed: seed + 20 }, { pts: [[cx, cy], at(0.5, 0.5)], w: 4.4, smooth: false, seed: seed + 21 });
    if (color) items.push({ hatch: IB.ellipse(cx, cy, r * 0.94, r * 0.94, 18), color, gap: 9, alpha: 0.45, seed: seed + 30 });
    return IB.sketch(pg, items, { seed, ...o });
  };
})(window);
