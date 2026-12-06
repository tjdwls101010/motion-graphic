/* gap-6.js — the numbers and the explaining pictures of the sixth chapter of the AI expectations gap lecture (lecture/gap-own-job), drawn in pencil on paper: how much of their own working hours each group thinks AI will be able to do by 2030, how many put it at 80 % or more, and how the answer differs by occupation. The charts are kit/props/pencil-charts.js; this file holds the numbers, read off the source, and the pictures of how the two groups answered (a slider, a row of brackets to pick from) and a head count of twenty doodled people with some of them coloured in. Needs ink.js and pencil.js. */
(function (g) {
  const IB = g.IB;
  const P = () => IB.SHEET.pencil;

  /* GAP_OWNJOB — the share of their current working hours each group thinks AI will be able to do by 2030 (the source's text): Anthropic staff (n 1,147) answered on a slider, mean 75 %, and 55 % of them put it at 80 % or more; US workers, the US respondents in work (n 2,278), picked a bracket, scored at its midpoint, mean 28 %, and 1 in 20 put it at 80 % or more. */
  IB.GAP_OWNJOB = {
    staff: { n: '1,147', mean: 75, over80: 55, how: '슬라이더' },
    workers: { n: '2,278', mean: 28, over80: [1, 20], how: '구간 중간값' },
  };
  /* GAP_OCCUPATION — the mean share (%) of own work hours AI can do by 2030, by occupation, with its error bar [lo, hi] and the group's size, top to bottom as in the figure "How much of their own work AI can do by 2030" (a3add72f90183f8f4b0dbdbd1fa17dcb_MD5.webp) of Anthropic's "The AI expectations gap" (2026-10-16). The means and sizes are printed on the figure (and the text gives 28, 25, 31, 33, 40 and 75); the error bars are not, and were read off its pixels (0 at x 674, 100 at x 1815: 11.41 px a percent) to the nearest half percent. key: the IB.GROUPS colour of the row (US workers sky, the regular AI users among them mint, staff mustard). */
  IB.GAP_OCCUPATION = [
    { name: '미국 노동자 전체', n: '2,278', mean: 28, err: [26.5, 29.5], key: 'adults' },
    { name: '육체 기능·생산·운송', n: '895', mean: 25, err: [23, 27], key: 'adults' },
    { name: '경영·사업·금융', n: '468', mean: 31, err: [28.5, 34], key: 'adults' },
    { name: '컴퓨터·공학·과학', n: '331', mean: 33, err: [30, 36], key: 'adults' },
    { name: '… 그중 AI 정기 사용자', n: '173', mean: 40, err: [36, 43.5], key: 'regular' },
    { name: '앤트로픽 직원', n: '1,147', mean: 75, err: [74, 76.5], key: 'staff' },
  ];

  /* answerSlider(pg, [x0, x1, y], opts) — a slider to answer on: a rounded track from x0 to x1 at height y, its part up to opts.value (0..1, 0.75) hatched in opts.color (mustard), a round knob there, and '0%' and '100%' under its ends (36 px). */
  IB.answerSlider = (pg, [x0, x1, y], o = {}) => {
    const { value = 0.75, color = P().mustard, seed = 1200 } = o, h = 22, kx = x0 + (x1 - x0) * value;
    const track = [[x0 + h / 2, y - h / 2], [x1 - h / 2, y - h / 2], [x1, y], [x1 - h / 2, y + h / 2], [x0 + h / 2, y + h / 2], [x0, y]];
    const items = [
      { pts: track, closed: true, smooth: false, w: 3, seed },
      { hatch: [[x0 + 4, y - h / 2 + 3], [kx, y - h / 2 + 3], [kx, y + h / 2 - 3], [x0 + 4, y + h / 2 - 3]], color, gap: 5, alpha: 0.9, seed: seed + 1, cost: 40 },
      { pts: IB.ellipse(kx, y, 26, 26, 16), closed: true, w: 3.6, seed: seed + 2 },
      { hatch: IB.ellipse(kx, y, 24, 24, 12), color, gap: 5, cross: true, seed: seed + 3, cost: 30 },
      { text: '0%', x: x0, y: y + 70, px: 36, align: 'center', seed: seed + 4 },
      { text: '100%', x: x1, y: y + 70, px: 36, align: 'center', seed: seed + 5 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* bracketPicker(pg, [x0, x1, y], opts) — a question answered by picking a bracket: opts.n boxes (5) side by side from x0 to x1, centred on height y and 60 px tall, the picked one (opts.pick, 1) hatched in opts.color (sky), and a dot at its midpoint under it with a short arrow down to it from the box: the bracket is scored at its middle. */
  IB.bracketPicker = (pg, [x0, x1, y], o = {}) => {
    const { n = 5, pick = 1, color = P().sky, seed = 1220 } = o, w = (x1 - x0) / n, h = 60, items = [];
    for (let i = 0; i < n; i++) items.push({ pts: IB.rect(x0 + i * w + 6, y - h / 2, w - 12, h), closed: true, smooth: false, w: 3, seed: seed + i });
    const bx = x0 + pick * w, mx = bx + w / 2;
    items.push(
      { hatch: IB.rect(bx + 6, y - h / 2, w - 12, h), color, gap: 6, alpha: 0.85, seed: seed + 20, cost: 40 },
      { pts: [[mx, y + h / 2 + 8], [mx, y + h / 2 + 52]], w: 3, smooth: false, seed: seed + 21, cost: 20 },
      { pts: [[mx - 10, y + h / 2 + 40], [mx, y + h / 2 + 54], [mx + 10, y + h / 2 + 40]], w: 3, smooth: false, seed: seed + 22, cost: 16 },
      { pts: IB.ellipse(mx, y + h / 2 + 70, 9, 9, 10), closed: true, w: 6, seed: seed + 23, cost: 16 },
    );
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* headCount(pg, [x, y], opts) — opts.n tiny doodled people (20) in rows of opts.cols (10), opts.pitch px apart (52), the first row's heads at height y and its first person at x, each one stroke from shoulder up round the head and down to the other shoulder (head radius opts.r, 12), and the first opts.k of them (left to right, top to bottom) with their body hatched in opts.color (mustard): k out of n. */
  IB.headCount = (pg, [x, y], o = {}) => {
    const { n = 20, cols = 10, pitch = 52, r = 12, k = 0, color = P().mustard, seed = 1240 } = o, items = [], bodies = [];
    for (let i = 0; i < n; i++) {
      const cx = x + (i % cols) * pitch, cy = y + Math.floor(i / cols) * pitch * 1.25;
      const loop = IB.ellipse(cx, cy, r, r * 1.05, 12, Math.PI / 2, Math.PI / 2 + Math.PI * 2);
      const body = [[cx - r * 1.5, cy + r * 2.6], [cx - r * 1.3, cy + r * 1.6], [cx - r * 0.5, cy + r * 1.2], [cx + r * 0.5, cy + r * 1.2], [cx + r * 1.3, cy + r * 1.6], [cx + r * 1.5, cy + r * 2.6]];
      items.push({ pts: [body[0], body[1], body[2], ...loop, body[3], body[4], body[5]], w: 2.8, wob: 0.4, seed: seed + i, cost: 40 });
      if (i < k) bodies.push({ hatch: [...body, [cx + r * 1.5, cy + r * 2.6]], color, gap: 4, alpha: 0.95, w: 3.6, seed: seed + 40 + i, cost: 14 });
    }
    return IB.sketch(pg, [...items, ...bodies], { seed, ...o });
  };
})(window);
