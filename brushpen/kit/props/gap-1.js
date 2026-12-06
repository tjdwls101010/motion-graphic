/* gap-1.js — the facts and the explaining pictures of the first chapter of the AI expectations gap lecture (lecture/gap-where-views-split), drawn in pencil on paper: how fast AI capability may go from here (one known past and a fan of uncertain futures), AI building the next AI (recursive self-improvement), a crowd standing for a national sample, the five expectations asked about as small icons, and the economic model they are fed into. Each is one IB.sketch: strokes in the order a hand draws them (outlines, then coloured pencil, then words), drawn inside opts.at..at+dur, or whole without at. Needs ink.js and pencil.js. */
(function (g) {
  const MG = g.MG, IB = g.IB;
  const P = () => IB.SHEET.pencil;

  /* GAP_SURVEY — the design of the survey and the shape of its findings, from the opening of Anthropic's "The AI expectations gap" (2026-10-16): when it ran, the two groups (US adults, a nationally representative sample of 10,980 weighted to the nation; Anthropic staff, unweighted), what it asked about, the three findings, and the five expectations the economic model takes as inputs (keys for IB.gap1Icon). */
  IB.GAP_SURVEY = {
    when: '2026년 8월',
    adults: { n: 10980, weighted: true },
    staff: { weighted: false },
    asked: ['능력', '확산', '시간 절약', '자율성', '재취업'],
    findings: ['오늘엔 같고, 속도에서 갈린다', '내 일 전망에서 격차가 가장 크다', '그래도 노동시장 추론은 같다'],
    inputs: [['capability', '능력'], ['adoption', '확산'], ['autonomy', '자율성'], ['time', '시간 절약'], ['reemploy', '재취업']],
  };

  /* gap1Fan(pg, [x, y, w, h], opts) — how fast AI capability goes, as a hand-drawn line chart in the box: a time axis along the bottom ('시간') and a capability axis up the left ('AI 능력'), each with an arrowhead, the known past drawn firm up to a 'now' tick at opts.now (0.42 of the width), then three futures fanning out from there, slow, steep and between, drawn lighter, with the fan between them hatched lightly in opts.color (yellow) and a question mark past their ends. */
  IB.gap1Fan = (pg, [x, y, w, h], o = {}) => {
    const { now = 0.42, color = P().yellow, px = 44, seed = 1000 } = o, b = y + h, nx = x + w * now, ny = y + h * 0.6;
    const curve = (x0, y0, x1, y1, k, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * Math.pow(u, k)]; });
    const past = curve(x + 24, b - 34, nx, ny, 1.5);
    const ends = [[x + w - 10, y + h * 0.5, 0.8], [x + w - 30, y + h * 0.2, 1.5], [x + w * 0.74, y - 10, 2.8]];
    const futures = ends.map(([ex, ey, k]) => curve(nx, ny, ex, ey, k));
    const fan = [...futures[0], ...futures[2].slice().reverse()];
    const items = [
      { pts: [[x, b], [x + w + 30, b - 1]], w: 3.2, seed },
      { pts: [[x + w + 8, b - 13], [x + w + 30, b - 1], [x + w + 8, b + 11]], smooth: false, w: 3, seed: seed + 1, cost: 30 },
      { pts: [[x, b], [x + 1, y - 30]], w: 3.2, seed: seed + 2 },
      { pts: [[x - 12, y - 8], [x + 1, y - 30], [x + 13, y - 8]], smooth: false, w: 3, seed: seed + 3, cost: 30 },
      { pts: past, w: 4.6, seed: seed + 4 },
      { pts: [[nx, b - 12], [nx, b + 12]], w: 3, smooth: false, seed: seed + 5, cost: 20 },
      ...futures.map((pts, i) => ({ pts, w: 3.2, tone: 0.45, seed: seed + 6 + i })),
      { hatch: fan, color, gap: 8, alpha: 0.6, seed: seed + 10, cost: 80 },
      { text: '?', x: x + w + 10, y: y + h * 0.3, px: 96, align: 'center', seed: seed + 11 },
      { text: '지금', x: nx, y: b + 12 + px, px, align: 'center', seed: seed + 12 },
      { text: '시간', x: x + w + 30, y: b + 12 + px, px, align: 'right', seed: seed + 13 },
      { text: 'AI 능력', x: x + 24, y: y - 2, px, seed: seed + 14 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* gap1Loop(pg, [x, y], opts) — AI making the next AI: three chips side by side from x, each bigger than the last (opts.size, 72, growing 1.3 times), their bottoms on the line y, each with an inner die and 'AI' written in it, an arching arrow from the top of each to the next, and the chips hatched in opts.color (lavender), the later ones deeper. About 620 x 260 px. */
  IB.gap1Loop = (pg, [x, y], o = {}) => {
    const { size = 72, color = P().lavender, seed = 1030 } = o, sizes = [size, size * 1.3, size * 1.69], items = [];
    let cx = x;
    const chips = sizes.map((s) => { const c = [cx, y - s, s]; cx += s + 110; return c; });
    chips.forEach(([cx0, cy0, s], i) => {
      items.push({ pts: IB.rect(cx0, cy0, s, s), closed: true, smooth: false, w: 3.2, seed: seed + i });
      items.push({ pts: IB.rect(cx0 + s * 0.2, cy0 + s * 0.2, s * 0.6, s * 0.6), closed: true, smooth: false, w: 2.4, seed: seed + 5 + i, cost: 40 });
      [0.33, 0.66].forEach((k, n) => items.push({ pts: [[cx0 - 14, cy0 + s * k], [cx0, cy0 + s * k]], smooth: false, w: 2.6, seed: seed + 10 + i * 4 + n, cost: 12 }, { pts: [[cx0 + s, cy0 + s * k], [cx0 + s + 14, cy0 + s * k]], smooth: false, w: 2.6, seed: seed + 12 + i * 4 + n, cost: 12 }));   // pins out of both sides
      if (i < chips.length - 1) {
        const [nx0, ny0, ns] = chips[i + 1], ax = cx0 + s * 0.6, bx = nx0 + ns * 0.4, top = Math.min(cy0, ny0) - 60;
        const arc = Array.from({ length: 13 }, (_, j) => { const u = j / 12; return [ax + (bx - ax) * u, (1 - u) * (1 - u) * (cy0 - 8) + 2 * u * (1 - u) * top + u * u * (ny0 - 8)]; });
        const [tx, ty] = arc[12], [px0, py0] = arc[10], a = Math.atan2(ty - py0, tx - px0);
        items.push({ pts: arc, w: 3.2, seed: seed + 20 + i });
        items.push({ pts: [[tx - Math.cos(a - 0.5) * 22, ty - Math.sin(a - 0.5) * 22], [tx, ty], [tx - Math.cos(a + 0.5) * 22, ty - Math.sin(a + 0.5) * 22]], smooth: false, w: 3, seed: seed + 24 + i, cost: 30 });
      }
    });
    chips.forEach(([cx0, cy0, s], i) => items.push({ hatch: IB.rect(cx0, cy0, s, s), color, gap: [8, 6.5, 5][i], alpha: [0.5, 0.7, 0.9][i], seed: seed + 30 + i, cost: 40 }));
    chips.forEach(([cx0, cy0, s], i) => items.push({ text: 'AI', x: cx0 + s / 2, y: cy0 + s * 0.62, px: s * 0.34, align: 'center', seed: seed + 40 + i }));
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* gap1Icon(pg, [x, y], kind, opts) — the small picture of one of the five expectations, about opts.s (110) px across, centred on [x, y]: 'capability' a staircase with a star on its top step, 'adoption' a dot with three ripples spreading from it, 'autonomy' a little robot head on its own, 'time' a stopwatch, 'reemploy' a briefcase with an arrow turning round it. Its accent is hatched in opts.color (yellow). */
  IB.gap1Icon = (pg, [x, y], kind, o = {}) => {
    const { s = 110, color = P().yellow, seed = 1060 } = o, u = s / 110, q = (dx, dy) => [x + dx * u, y + dy * u];
    const star = (cx, cy, r) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]; });
    let items;
    if (kind === 'capability') {
      const stairs = [q(-52, 46), q(-52, 20), q(-18, 20), q(-18, -6), q(16, -6), q(16, -32), q(50, -32), q(50, 46)];
      const st = star(x + 33 * u, y - 52 * u, 18 * u);
      items = [{ pts: stairs, closed: true, smooth: false, w: 3, seed }, { pts: st, closed: true, smooth: false, w: 2.8, seed: seed + 1 }, { hatch: st, color, gap: 4, seed: seed + 2, cost: 30 }, { hatch: stairs, color, gap: 9, alpha: 0.45, seed: seed + 3, cost: 40 }];
    } else if (kind === 'adoption') {
      const dot = IB.ellipse(x, y, 12 * u, 12 * u, 10);
      items = [{ pts: dot, closed: true, w: 3, seed }, ...[28, 44, 60].map((r, i) => ({ pts: IB.ellipse(x, y, r * u, r * u * 0.92, 16, -0.9, 0.9), w: 3 - i * 0.3, tone: 0.8 - i * 0.12, seed: seed + 1 + i }))
        , ...[28, 44, 60].map((r, i) => ({ pts: IB.ellipse(x, y, r * u, r * u * 0.92, 16, Math.PI - 0.9, Math.PI + 0.9), w: 3 - i * 0.3, tone: 0.8 - i * 0.12, seed: seed + 5 + i })), { hatch: dot, color, gap: 4, cross: true, seed: seed + 9, cost: 20 }];
    } else if (kind === 'autonomy') {
      const head = IB.rect(x - 40 * u, y - 30 * u, 80 * u, 66 * u);
      items = [
        { pts: head, closed: true, smooth: false, w: 3.2, seed },
        { pts: [q(0, -30), q(0, -50)], w: 3, seed: seed + 1, cost: 20 },
        { pts: IB.ellipse(x, y - 56 * u, 7 * u, 7 * u, 8), closed: true, w: 3, seed: seed + 2, cost: 20 },
        { pts: IB.ellipse(x - 17 * u, y - 4 * u, 8 * u, 8 * u, 8), closed: true, w: 3, seed: seed + 3, cost: 20 },
        { pts: IB.ellipse(x + 17 * u, y - 4 * u, 8 * u, 8 * u, 8), closed: true, w: 3, seed: seed + 4, cost: 20 },
        { pts: [q(-16, 20), q(16, 20)], w: 3, seed: seed + 5, cost: 20 },
        { hatch: head, color, gap: 7, alpha: 0.55, seed: seed + 6, cost: 40 },
      ];
    } else if (kind === 'time') {
      const face = IB.ellipse(x, y + 6 * u, 46 * u, 46 * u, 20);
      items = [
        { pts: face, closed: true, w: 3.2, seed },
        { pts: [q(-8, -42), q(-8, -54), q(8, -54), q(8, -42)], smooth: false, w: 3, seed: seed + 1, cost: 30 },
        { pts: [q(0, 6), q(0, -26)], w: 3.4, seed: seed + 2, cost: 30 },
        { pts: [q(0, 6), q(22, 18)], w: 3.4, seed: seed + 3, cost: 30 },
        { hatch: IB.ellipse(x, y + 6 * u, 46 * u, 46 * u, 20, -Math.PI / 2, 0).concat([[x, y + 6 * u]]), color, gap: 5, seed: seed + 4, cost: 30 },
      ];
    } else {
      const bag = IB.rect(x - 44 * u, y - 14 * u, 88 * u, 58 * u), turn = IB.ellipse(x, y + 8 * u, 64 * u, 62 * u, 18, -2.6, 1.3);
      const [tx, ty] = turn[turn.length - 1], a = 1.3 + Math.PI / 2;
      items = [
        { pts: bag, closed: true, smooth: false, w: 3.2, seed },
        { pts: [q(-16, -14), q(-16, -28), q(16, -28), q(16, -14)], smooth: false, w: 3, seed: seed + 1, cost: 30 },
        { pts: [q(-44, 8), q(44, 8)], w: 2.4, seed: seed + 2, cost: 20 },
        { pts: turn, w: 3, tone: 0.8, seed: seed + 3 },
        { pts: [[tx - Math.cos(a - 0.55) * 18, ty - Math.sin(a - 0.55) * 18], [tx, ty], [tx - Math.cos(a + 0.55) * 18, ty - Math.sin(a + 0.55) * 18]], smooth: false, w: 3, seed: seed + 4, cost: 20 },
        { hatch: bag, color, gap: 6, alpha: 0.7, seed: seed + 5, cost: 40 },
      ];
    }
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* gap1Crowd(pg, [x, y], opts) — a crowd standing for a large sample: opts.rows (3) rows of opts.cols (7) small people, each a head and shoulders in one stroke (opts.r 16), the back rows higher, smaller and fainter, set out from [x, y] (the front row's shoulders) rightwards opts.pitch (60) px apart, opts.share (0.45) of the shirts hatched in opts.color (sky). Drawn back row first, quickly. */
  IB.gap1Crowd = (pg, [x, y], o = {}) => {
    const { rows = 3, cols = 7, r = 16, pitch = 60, color = P().sky, share = 0.45, seed = 1100 } = o, items = [], shirts = [];
    for (let j = rows - 1; j >= 0; j--) for (let i = 0; i < cols; i++) {
      const k = 1 - j * 0.12, rr = r * k, cx = x + i * pitch + (j % 2) * pitch * 0.5 + (MG.hash(seed + j, i) - 0.5) * 8, base = y - j * r * 3.5;
      const hy = base - rr * 2.4, head = IB.ellipse(cx, hy, rr, rr * 1.05, 10, Math.PI / 2, Math.PI / 2 + Math.PI * 2);
      const pts = [[cx - rr * 1.6, base], [cx - rr * 1.2, base - rr * 1.1], [cx - rr * 0.3, base - rr * 1.3], ...head, [cx + rr * 0.3, base - rr * 1.3], [cx + rr * 1.2, base - rr * 1.1], [cx + rr * 1.6, base]];
      items.push({ pts, w: 2.6, tone: 0.75 - j * 0.15, seed: seed + j * 20 + i, cost: 30 });
      if (MG.hash(seed + 7 * j, i) < share) shirts.push([[cx - rr * 1.6, base], [cx - rr * 1.2, base - rr * 1.1], [cx + rr * 1.2, base - rr * 1.1], [cx + rr * 1.6, base]]);
    }
    shirts.forEach((poly, i) => items.push({ hatch: poly, color, gap: 5, alpha: 0.7, seed: seed + 200 + i, cost: 12 }));
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* gap1Model(pg, [x, y, w, h], opts) — the economic model as a machine: a box with two meshing gears and a little dial in it, its name opts.label ('경제 모델', 52 px) written over the gears, and the box hatched lightly in opts.color (lavender). The scene draws the arrows in and out. */
  IB.gap1Model = (pg, [x, y, w, h], o = {}) => {
    const { label = '경제 모델', color = P().lavender, seed = 1140 } = o;
    const gear = (cx, cy, r, n, ph) => Array.from({ length: n * 4 + 1 }, (_, i) => { const a = ph + (i / (n * 4)) * Math.PI * 2, rr = r * ([1, 1, 0.8, 0.8][i % 4]); return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]; });
    const g1 = [x + w * 0.33, y + h * 0.62, h * 0.24], g2 = [x + w * 0.64, y + h * 0.56, h * 0.18];
    const box = IB.rect(x, y, w, h);
    const items = [
      { pts: box, closed: true, smooth: false, w: 3.6, seed },
      { pts: gear(...g1, 10, 0), closed: true, smooth: false, w: 3, seed: seed + 1 },
      { pts: IB.ellipse(g1[0], g1[1], g1[2] * 0.3, g1[2] * 0.3, 10), closed: true, w: 2.6, seed: seed + 2, cost: 30 },
      { pts: gear(...g2, 8, 0.2), closed: true, smooth: false, w: 3, seed: seed + 3 },
      { pts: IB.ellipse(g2[0], g2[1], g2[2] * 0.3, g2[2] * 0.3, 10), closed: true, w: 2.6, seed: seed + 4, cost: 30 },
      { pts: IB.ellipse(x + w * 0.86, y + h * 0.78, h * 0.09, h * 0.09, 12), closed: true, w: 2.6, seed: seed + 5, cost: 30 },
      { pts: [[x + w * 0.86, y + h * 0.78], [x + w * 0.86 + h * 0.06, y + h * 0.72]], w: 2.6, seed: seed + 6, cost: 16 },
      { hatch: box, color, gap: 9, alpha: 0.4, seed: seed + 7, cost: 80 },
      { text: label, x: x + w / 2, y: y + h * 0.24, px: 52, align: 'center', seed: seed + 8 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };
})(window);
