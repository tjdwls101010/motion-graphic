/* gap-4.js — the numbers and the explaining pictures of the fourth chapter of the AI expectations gap lecture (lecture/gap-autonomy), drawn in pencil on paper: for five tasks AI is assumed to be useful for, who each group thinks will do the work in 2030, AI alone or with a worker only checking (automation, which replaces the worker) or the worker doing most of it with AI's help or alone (augmentation, which makes the worker more productive). The charts are kit/props/pencil-charts.js; this file holds the numbers, read off the source, and the small pictures the chapter is told with: an AI chip, a stack of finished papers, the four answer options as boxes, and a bracket gathering two of them. Needs ink.js, pencil.js and props/pencil-charts.js (the worker is IB.groupDoodle in graphite). */
(function (g) {
  const IB = g.IB;
  const P = () => IB.SHEET.pencil;

  /* GAP_AUTONOMY — for five tasks, the share (%) of each group expecting AI to do the task alone, or mostly with a worker only checking, in 2030 (the first two of four options; the other two are the worker doing most of it with AI's help, and the worker alone). Read off the figure "How autonomous will AI be?" (4c379918d74b555e62febfae277d5967_MD5.webp) of Anthropic's "The AI expectations gap" (2026-10-16), which shows only the first two options together, with values on its bars; the text gives the same ten. The rest of each bar (100 minus the share: staff 1-7, adults 34-44, "4 in 10" US adults) is the worker side; the source does not split it further. */
  IB.GAP_AUTONOMY = {
    tasks: ['일상 이메일', '세금 신고', '장부 정리', '계약서', '소프트웨어 제품'],
    staff: [96, 99, 98, 93, 98],
    adults: [66, 62, 64, 57, 56],
    options: [['AI 혼자'], ['AI가 대부분,', '노동자는 점검'], ['노동자가 대부분,', 'AI는 거듦'], ['노동자 혼자']],
    year: 2030,
  };

  /* aiChip(pg, [x, y], opts) — AI drawn as a small chip: a rounded square opts.r (46) px from its centre to its side, a comb of pins on each side, 'AI' written in it and its face hatched lightly in opts.color (yellow). Strokes: outline, the four combs, colour, the word. */
  IB.aiChip = (pg, [x, y], o = {}) => {
    const { r = 46, color = P().yellow, seed = 1200 } = o, q = r * 0.62, items = [];
    const sq = [[x - r, y - r + 10], [x - r + 10, y - r], [x + r - 10, y - r], [x + r, y - r + 10], [x + r, y + r - 10], [x + r - 10, y + r], [x - r + 10, y + r], [x - r, y + r - 10]];
    items.push({ pts: sq, closed: true, smooth: false, w: 3.4, wob: 0.5, seed });
    // each side's pins as one stroke out and back along it: out, along, in, along, out ...
    const comb = (dx, dy, nx, ny) => {
      const pts = [];
      [-q, 0, q].forEach((d) => { const bx = x + dx * r + nx * d, by = y + dy * r + ny * d; pts.push([bx, by], [bx + dx * r * 0.32, by + dy * r * 0.32], [bx + nx * 4 + dx * r * 0.32, by + ny * 4 + dy * r * 0.32], [bx + nx * 4, by + ny * 4]); });
      return pts;
    };
    [[0, -1, 1, 0], [1, 0, 0, 1], [0, 1, -1, 0], [-1, 0, 0, -1]].forEach(([dx, dy, nx, ny], i) => items.push({ pts: comb(dx, dy, nx, ny), smooth: false, w: 2.6, seed: seed + 1 + i, cost: r * 0.9 }));
    items.push({ hatch: IB.rect(x - r + 8, y - r + 8, 2 * r - 16, 2 * r - 16), color, gap: 6.5, alpha: 0.75, seed: seed + 6, cost: 40 });
    items.push({ text: 'AI', x, y: y + r * 0.32, px: Math.round(r * 0.95), align: 'center', seed: seed + 7 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* docStack(pg, [x, y], opts) — finished work as a stack of opts.n (1) papers centred on x, y (each opts.w 92 x 1.3 of it, the ones behind stepped up and right by 12 px), the front one with a folded corner and three lines of make-believe writing, and with opts.tick a check mark over it in opts.color (graphite): done. */
  IB.docStack = (pg, [x, y], o = {}) => {
    const { n = 1, w = 92, tick = false, color = IB.SHEET.lead, seed = 1220 } = o, h = w * 1.3, f = w * 0.22, items = [];
    for (let i = n - 1; i >= 1; i--) { const ox = x - w / 2 + i * 12, oy = y - h / 2 - i * 12; items.push({ pts: [[ox + 12, oy], [ox + w, oy], [ox + w, oy + h], [ox + w - 12, oy + h]], smooth: false, w: 2.8, seed: seed + 10 + i, cost: w + h * 0.5 }); }
    const x0 = x - w / 2, y0 = y - h / 2;
    items.push(
      { pts: [[x0, y0], [x0 + w - f, y0], [x0 + w, y0 + f], [x0 + w, y0 + h], [x0, y0 + h]], closed: true, smooth: false, w: 3.2, wob: 0.5, seed },
      { pts: [[x0 + w - f, y0], [x0 + w - f + 2, y0 + f - 2], [x0 + w, y0 + f]], smooth: false, w: 2.4, seed: seed + 1, cost: 30 },
    );
    [0.3, 0.48, 0.66].forEach((k, i) => items.push({ pts: [[x0 + w * 0.18, y0 + h * k], [x0 + w * (i === 2 ? 0.55 : 0.8), y0 + h * k - 1]], w: 2.4, tone: 0.7, seed: seed + 2 + i, cost: w * 0.4 }));
    if (tick) items.push({ pts: [[x - w * 0.2, y + h * 0.18], [x - w * 0.04, y + h * 0.36], [x + w * 0.38, y - h * 0.08]], smooth: false, w: 5, color, seed: seed + 9, cost: 60 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* whoOption(pg, [x, y, w, h], kind, opts) — one of the four answers to "who will do this task in 2030?" as a box (top-left x, y) with who does the work in it: kind 0 the AI chip alone, 1 the chip large with a small worker checking (a tick by them), 2 a worker large with a small chip helping, 3 the worker alone; under the box its words (IB.GAP_AUTONOMY.options[kind], opts.px 40). The worker is IB.groupDoodle in graphite ('lead'). Drawn box, then the larger figure, the smaller one, the words, in the window opts.at..at+dur (whole without at). */
  IB.whoOption = (pg, [x, y, w, h], kind, o = {}) => {
    const { px = 40, seed = 1240, at = null, dur = 1.6 } = o, cx = x + w / 2, cy = y + h / 2;
    const win = (a, b) => (at == null ? {} : { at: at + a * dur, dur: (b - a) * dur });
    IB.sketch(pg, [{ pts: IB.rect(x, y, w, h), closed: true, smooth: false, w: 3, wob: 0.5, seed }], { seed, ...win(0, 0.18) });
    const big = h * 0.24, small = h * 0.15;
    const chip = (px0, py0, r, k) => IB.aiChip(pg, [px0, py0], { r, seed: seed + 10 + k, ...win(...(k ? [0.5, 0.72] : [0.2, 0.48])) });
    const worker = (px0, py0, r, k) => IB.groupDoodle(pg, [px0, py0], 'lead', { r, seed: seed + 30 + k, ...win(...(k ? [0.5, 0.72] : [0.2, 0.48])) });
    if (kind === 0) chip(cx, cy, big, 0);
    if (kind === 1) { chip(cx - w * 0.14, cy, big, 0); worker(cx + w * 0.27, cy - h * 0.1, small * 0.95, 1); }
    if (kind === 2) { worker(cx - w * 0.12, cy - h * 0.2, big * 0.95, 0); chip(cx + w * 0.28, cy + h * 0.12, small, 1); }
    if (kind === 3) worker(cx, cy - h * 0.2, big * 0.95, 0);
    if (kind === 1) IB.sketch(pg, [{ pts: [[cx + w * 0.17, cy + h * 0.3], [cx + w * 0.22, cy + h * 0.36], [cx + w * 0.34, cy + h * 0.2]], smooth: false, w: 4, seed: seed + 50 }], { seed, ...win(0.74, 0.84) });
    const words = IB.GAP_AUTONOMY.options[kind];
    IB.sketch(pg, words.map((text, i) => ({ text, x: cx, y: y + h + 56 + i * px * 1.3, px, align: 'center', seed: seed + 60 + i })), { seed, ...win(0.84, 1) });
  };

  /* underBracket(pg, [x0, x1, y], opts) — a square bracket under a span gathering what is above it: short legs up at x0 and x1, the bar along y and a small point down at its middle, with opts.label written under the point (opts.px 48; opts.color draws the label's underline in coloured pencil). Graphite. */
  IB.underBracket = (pg, [x0, x1, y], o = {}) => {
    const { label = '', px = 48, seed = 1280 } = o, m = (x0 + x1) / 2;
    const items = [
      { pts: [[x0, y - 22], [x0 + 2, y], [m - 12, y + 1], [m, y + 14], [m + 12, y], [x1 - 2, y - 1], [x1, y - 22]], smooth: false, w: 3.2, wob: 0.5, seed },
    ];
    if (label) items.push({ text: label, x: m, y: y + 22 + px, px, align: 'center', seed: seed + 1 });
    return IB.sketch(pg, items, { seed, ...o });
  };
})(window);
