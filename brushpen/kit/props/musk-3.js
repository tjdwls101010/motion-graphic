/* musk-3.js — the facts and the explaining pictures of the third chapter of the "Elon Musk's endgame" lecture (lecture/musk-why-the-risk), drawn in pencil on paper: a die for a bet, a stack of chips put on the table, a party's flagpole, a rope that ties someone's hands, a lever's fulcrum under a plank, a handshake, a crowd split apart, a parliament drawn as a half ring of seat blocks, a key, and a stage whose curtain hides who works behind it. Needs ink.js, time.js, pencil.js, props/musk-1.js (and what it needs). */
(function (g) {
  const MG = g.MG, IB = g.IB;
  const P = () => IB.SHEET.pencil;

  /* MUSK_RISK — the third section of the source ("순수한 사업가라면 피했을 위험을 떠안는 이유"). Klein doubts the answer: with Musk's interests another strategy might look best; his businesses are deeply tied to government, so binding himself hard to one side, in the US or in Europe where he has backed parties of the right, creates risk: if in 2029 Jon Ossoff, Gavin Newsom or AOC is president and the Democrats hold Congress, relying on SpaceX, Starlink and perhaps the Pentagon's Grok could itself look like a huge risk; so to Klein this is not a master of business shoring up his position, purely rational, but someone who believes something and stakes a great deal to push that belief on the world. Slobodian agrees it is unusual, since business leaders have mostly wielded influence behind the scenes, but sees two tracks: deepen the financial and structural dependence so that even a President Ossoff or AOC has little room to rein in the fulcrum of the US stock market's health and the ruler of key advanced sectors (hands tied), and use the hyper-polarising tactics that have become his brand even among Silicon Valley's leaders to be the first partner of whoever rules next. Europe follows the same logic: a rational man would compromise with the ruling parties of Western Europe and make peace with the EU for market access; Musk attacks Brussels and the established centrist parties head on and has joined forces he sees, in Slobodian's reading, as "the Tesla of politics", the AfD or Restore Britain, risen from the fringe, which he hopes will bring down the established social-democratic and Christian-democratic parties entirely. The risk is great, but so is the reward if he is at the front when the model of governing changes. */
  IB.MUSK_RISK = {
    year: 2029,
    presidents: ['존 오소프', '개빈 뉴섬', 'AOC'],
    relied: ['스페이스X', '스타링크', '국방부의 그록'],
    fringe: ['독일대안당(AfD)', '리스토어 브리튼'],
    centre: ['사회민주주의', '기독교민주주의'],
  };

  /* muskDice(pg, [x, y], opts) — a die seen from above and the right, centred on [x, y], about 150 px at opts.s = 1: the front face, the top and the side, five pips on the front, three on the top, two on the side, the top hatched in opts.color (mustard). Strokes: faces, pips, colour. */
  IB.muskDice = (pg, [x, y], o = {}) => {
    const { s = 1, color = P().mustard, seed = 1900 } = o, a = 56 * s, d = 30 * s;
    const F = [[x - a, y - a + d * 0.4], [x + a - d, y - a + d * 0.4], [x + a - d, y + a], [x - a, y + a]];
    const T = [F[0], [F[0][0] + d, F[0][1] - d], [F[1][0] + d, F[1][1] - d], F[1]];
    const Sd = [F[1], T[2], [F[2][0] + d, F[2][1] - d], F[2]];
    const items = [{ pts: [...F, F[0]], w: 3.6, smooth: false, seed }, { pts: [F[0], T[1], T[2], F[1]], w: 3.2, smooth: false, seed: seed + 1 }, { pts: [T[2], Sd[2], F[2]], w: 3.2, smooth: false, seed: seed + 2 }];
    const fx = (u, v) => [F[0][0] + (F[1][0] - F[0][0]) * u, F[0][1] + (F[3][1] - F[0][1]) * v];
    const pip = (p, r, k) => ({ pts: IB.ellipse(p[0], p[1], r, r * 0.9, 8), closed: true, w: 2.6, seed: seed + 10 + k, cost: 12 });
    [[0.25, 0.25], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0.75, 0.75]].forEach(([u, v], k) => items.push(pip(fx(u, v), 6 * s, k)));
    const tp = (u, v) => [T[0][0] + (T[3][0] - T[0][0]) * u + d * v, T[0][1] - d * v];
    [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]].forEach(([u, v], k) => items.push(pip(tp(u, v), 4.5 * s, 6 + k)));
    const sp = (u, v) => [F[1][0] + d * u, F[1][1] - d * u + (F[2][1] - F[1][1]) * v];
    [[0.3, 0.3], [0.7, 0.72]].forEach(([u, v], k) => items.push(pip(sp(u, v), 4 * s, 10 + k)));
    items.push({ hatch: T, color, gap: 6, seed: seed + 20 }, { hatch: Sd, color, gap: 8, alpha: 0.6, seed: seed + 21 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskChips(pg, [x, base], opts) — a bet: opts.n (5) poker chips stacked on the line `base`, centred on x, each opts.r (60) px across the face, drawn from the bottom up (the rim, then the edge), their edges hatched in opts.color (mustard) and the top face marked with a ring. Strokes: chip by chip, then colour. */
  IB.muskChips = (pg, [x, b], o = {}) => {
    const { n = 5, r = 60, color = P().mustard, seed = 1940 } = o, th = r * 0.32, ry = r * 0.34, items = [], fills = [];
    for (let k = 0; k < n; k++) {
      const cy = b - ry - k * th, dx = (MG.hash(seed, k) - 0.5) * r * 0.16, cx = x + dx;
      const band = [...IB.ellipse(cx, cy, r, ry, 14, 0, Math.PI), ...IB.ellipse(cx, cy - th, r, ry, 14, Math.PI, 0)];
      items.push({ pts: IB.ellipse(cx, cy, r, ry, 16, 0, Math.PI), w: 3, seed: seed + k * 3 }, { pts: [[cx - r, cy], [cx - r, cy - th]], w: 2.6, smooth: false, seed: seed + k * 3 + 1, cost: 10 }, { pts: [[cx + r, cy], [cx + r, cy - th]], w: 2.6, smooth: false, seed: seed + k * 3 + 2, cost: 10 });
      fills.push({ hatch: band, color, gap: 6, angle: -1.3, seed: seed + 30 + k, cost: 20 });
      if (k === n - 1) items.push({ pts: IB.ellipse(cx, cy - th, r, ry, 20), closed: true, w: 3, seed: seed + 50 }, { pts: IB.ellipse(cx, cy - th, r * 0.6, ry * 0.6, 14), closed: true, w: 2.2, tone: 0.7, seed: seed + 51 });
    }
    return IB.sketch(pg, [...items, ...fills], { seed, lift: 1, ...o });
  };

  /* muskPost(pg, [x, base], opts) — a party as a flagpole planted on `base`, opts.h (300) px tall, with a pennant at its top (hatched in opts.flag, none by default: the parties are named, not coloured) and opts.label written under its foot (opts.px 48). */
  IB.muskPost = (pg, [x, b], o = {}) => {
    const { h = 300, flag = null, label = '', px = 48, seed = 1980 } = o, top = b - h;
    const cloth = [[x + 2, top + 4], [x + h * 0.36, top + h * 0.1], [x + 2, top + h * 0.2]];
    const items = [{ pts: [[x - 40, b], [x + 40, b]], w: 3.2, smooth: false, seed }, { pts: [[x, b], [x + 1, top]], w: 4, smooth: false, seed: seed + 1 }, { pts: [...cloth, cloth[0]], w: 3, smooth: false, seed: seed + 2 }];
    if (flag) items.push({ hatch: cloth, color: flag, gap: 6, seed: seed + 3 });
    if (label) items.push({ text: label, x, y: b + px * 1.1, px, align: 'center', seed: seed + 4 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskRope(pg, [x, y], opts) — hands tied: a rope wound three times round a doodled person's middle at [x, y] (opts.w, 150, wide), each turn a tilted loop, a knot at the front and its two loose ends hanging, in coloured pencil (opts.color, mustard, w 4.4). Strokes: turns, knot, ends. */
  IB.muskRope = (pg, [x, y], o = {}) => {
    const { w = 150, color = P().mustard, seed = 2000 } = o, items = [];
    [-1, 0, 1].forEach((k, i) => items.push({ pts: IB.ellipse(x, y + k * 16, w / 2, 12, 18, 0.15 + k * 0.05, Math.PI * 2 + 0.15 + k * 0.05), w: 4.4, color, seed: seed + i }));
    items.push({ pts: IB.ellipse(x + 6, y + 24, 9, 8, 10), closed: true, w: 4.4, color, seed: seed + 4, cost: 20 },
      { pts: [[x + 4, y + 30], [x - 6, y + 58], [x - 2, y + 76]], w: 4, color, seed: seed + 5, cost: 30 }, { pts: [[x + 12, y + 30], [x + 22, y + 56], [x + 18, y + 72]], w: 4, color, seed: seed + 6, cost: 30 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskFulcrum(pg, [x, base], opts) — a plank balanced on a fulcrum standing on `base`: the fulcrum a triangle (opts.th, 120, tall) hatched in opts.color (mustard), the plank opts.w (620) wide and level on its point, opts.label written along the plank (opts.px 46), and a short ground line. The fulcrum's name is the caller's. Strokes: ground, fulcrum, plank, colour, label. */
  IB.muskFulcrum = (pg, [x, b], o = {}) => {
    const { w = 620, th = 120, color = P().mustard, label = '', px = 46, seed = 2020 } = o, top = b - th, pk = 34;
    const tri = [[x - th * 0.6, b], [x, top], [x + th * 0.6, b]];
    const plank = [[x - w / 2, top - pk], [x + w / 2, top - pk - 4], [x + w / 2, top], [x - w / 2, top + 2]];
    const items = [
      { pts: [[x - th, b], [x + th, b]], w: 3, smooth: false, seed },
      { pts: [...tri, tri[0]], w: 3.6, smooth: false, seed: seed + 1 },
      { pts: [...plank, plank[0]], w: 3.6, smooth: false, seed: seed + 2 },
      { hatch: tri, color, gap: 6, cross: true, seed: seed + 3 },
    ];
    if (label) items.push({ text: label, x, y: top - pk / 2 + px * 0.34, px, align: 'center', seed: seed + 4 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskHandshake(pg, [x, y], opts) — two hands clasped, seen from the side, centred on [x, y], about 360 x 150 px at opts.s = 1: a sleeve from the left (hatched opts.colors[0], yellow) and one from the right (opts.colors[1], none), the two hands meeting with the knuckles of the near one and the thumb over them. Strokes: sleeves, cuffs, hands, fingers, colour. */
  IB.muskHandshake = (pg, [x, y], o = {}) => {
    const { s = 1, colors = [P().yellow, null], seed = 2040 } = o, q = (a, b) => [x + a * s, y + b * s];
    const L = [q(-180, -44), q(-70, -34), q(-70, 30), q(-180, 42)], R = [q(180, -40), q(72, -32), q(72, 32), q(180, 46)];
    const hand = [q(-70, -30), q(-30, -46), q(20, -40), q(54, -22), q(72, -30), q(72, 30), q(40, 34), q(-10, 40), q(-70, 28)];
    const items = [
      { pts: L, w: 3.4, seed }, { pts: R, w: 3.4, seed: seed + 1 },
      { pts: [q(-70, -34), q(-60, 0), q(-70, 30)], w: 3, seed: seed + 2, cost: 30 }, { pts: [q(72, -32), q(62, 0), q(72, 32)], w: 3, seed: seed + 3, cost: 30 },
      { pts: hand, closed: true, w: 3.4, seed: seed + 4 },
      ...[-6, 10, 24].map((dy, k) => ({ pts: [q(-6 + k * 4, dy - 4), q(30, dy - 2), q(54, dy + 2)], w: 2.4, seed: seed + 5 + k, cost: 24 })),
      { pts: [q(-40, -40), q(-8, -60), q(22, -54), q(30, -44)], w: 3, seed: seed + 9, cost: 30 },
    ];
    if (colors[0]) items.push({ hatch: L, color: colors[0], gap: 7, seed: seed + 10 });
    if (colors[1]) items.push({ hatch: R, color: colors[1], gap: 7, seed: seed + 11 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskPolar(pg, [cx, cy, w], opts) — a crowd split in two: opts.n (5) tiny doodled people on each side of a gap that widens across w px, the two groups leaning apart, and a bold arrow under each pointing outward (in opts.color, mustard); opts.r is a head's radius (16). Strokes: left people, right people, arrows. */
  IB.muskPolar = (pg, [cx, cy, w], o = {}) => {
    const { n = 5, r = 16, color = P().mustard, seed = 2060 } = o, items = [], pr = r;
    [-1, 1].forEach((side) => {
      for (let k = 0; k < n; k++) {
        const px = cx + side * (w * 0.16 + k * w * 0.065), py = cy + (k % 2) * 18 - 6, lean = side * 0.18;
        items.push({ pts: [[px - pr * 1.4 + lean * 30, py + pr * 2.6], ...IB.ellipse(px + lean * 14, py - pr * 0.2, pr, pr, 10, Math.PI * 0.7, Math.PI * 2.3), [px + pr * 1.4 + lean * 30, py + pr * 2.6]], w: 2.8, seed: seed + (side + 1) * 10 + k, cost: 40 });
      }
    });
    [-1, 1].forEach((side, k) => {
      const a = [cx + side * w * 0.1, cy + pr * 6.8], e = [cx + side * w * 0.5, cy + pr * 6.8];
      items.push({ pts: [a, e], w: 5, color, smooth: false, seed: seed + 40 + k }, { pts: [[e[0] - side * 22, e[1] - 16], e, [e[0] - side * 22, e[1] + 16]], w: 5, color, smooth: false, seed: seed + 42 + k, cost: 24 });
    });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskSeats(pg, [cx, base, r], blocks, opts) — a parliament as a half ring of seat blocks on the line `base`, outer radius r and inner 0.42 r, filled from the left: blocks [{ share, color, alpha, raise }] with shares adding up to 1, each block outlined and hatched in its colour; a block with raise (px) is drawn lifted that far out of the ring along its middle (a party rising from the fringe). Strokes: the base line, the blocks' outlines left to right, their colour. */
  const seatPoly = ([cx, b, r], blocks, i) => {
    let a0 = Math.PI;
    for (let k = 0; k < i; k++) a0 += blocks[k].share * Math.PI;
    const a1 = a0 + blocks[i].share * Math.PI, m = (a0 + a1) / 2, lift = blocks[i].raise || 0, ox = Math.cos(m) * lift, oy = Math.sin(m) * lift, ri = r * 0.42, n = Math.max(3, Math.round(blocks[i].share * 24));
    const outer = Array.from({ length: n + 1 }, (_, k) => { const a = a0 + ((a1 - a0) * k) / n; return [cx + ox + Math.cos(a) * r, b + oy + Math.sin(a) * r]; });
    const inner = Array.from({ length: n + 1 }, (_, k) => { const a = a1 - ((a1 - a0) * k) / n; return [cx + ox + Math.cos(a) * ri, b + oy + Math.sin(a) * ri]; });
    return { poly: [...outer, ...inner], mid: [cx + ox + Math.cos(m) * r * 0.71, b + oy + Math.sin(m) * r * 0.71], out: [cx + ox + Math.cos(m) * (r + 60), b + oy + Math.sin(m) * (r + 60)] };
  };
  /* muskSeatAt([cx, base, r], blocks, i) — where block i of muskSeats lies: { mid (its middle), out (60 px beyond its outer edge) }. */
  IB.muskSeatAt = (ring, blocks, i) => { const { mid, out } = seatPoly(ring, blocks, i); return { mid, out }; };
  IB.muskSeats = (pg, [cx, b, r], blocks, o = {}) => {
    const { seed = 2080 } = o, items = [{ pts: [[cx - r - 30, b], [cx + r + 30, b]], w: 3, smooth: false, seed }], fills = [];
    blocks.forEach((bl, i) => {
      const { poly } = seatPoly([cx, b, r], blocks, i);
      items.push({ pts: [...poly, poly[0]], w: 3.2, smooth: false, seed: seed + 1 + i });
      if (bl.color) fills.push({ hatch: poly, color: bl.color, gap: 7, alpha: bl.alpha == null ? 0.8 : bl.alpha, seed: seed + 20 + i });
    });
    return IB.sketch(pg, [...items, ...fills], { seed, ...o });
  };

  /* muskKey(pg, [x, y], opts) — a key lying level, its bow (a ring) at the left centred on [x, y] and its bit to the right, about 260 px long at opts.s = 1, the bow hatched in opts.color (yellow). */
  IB.muskKey = (pg, [x, y], o = {}) => {
    const { s = 1, color = P().yellow, seed = 2120 } = o, q = (a, b) => [x + a * s, y + b * s];
    const bow = IB.ellipse(x, y, 44 * s, 40 * s, 18);
    const items = [
      { pts: bow, closed: true, w: 3.6, seed },
      { pts: IB.ellipse(x, y, 16 * s, 14 * s, 10), closed: true, w: 2.6, seed: seed + 1, cost: 20 },
      { pts: [q(44, -8), q(260, -8), q(260, 8), q(44, 8)], w: 3.4, smooth: false, seed: seed + 2 },
      { pts: [q(210, 8), q(210, 40), q(230, 40), q(230, 24), q(244, 24), q(244, 8)], w: 3, smooth: false, seed: seed + 3, cost: 40 },
      { hatch: [...bow].filter((_, i) => i % 2 === 0), color, gap: 6, seed: seed + 4 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskCurtain(pg, [x, y, w, h], opts) — a stage seen from the hall, in the box: the stage floor's front edge, a scalloped valance across the top, two drapes gathered at the sides (fold lines, hatched in opts.color, mustard), and opts.peek (3) dashed heads half hidden behind the edge of each drape: the ones who work behind the curtain. The front of the stage is left empty for the caller. Strokes: floor, valance, drapes, folds, heads, colour. */
  IB.muskCurtain = (pg, [x, y, w, h], o = {}) => {
    const { color = P().mustard, peek = 3, seed = 2140 } = o, items = [], fills = [];
    const fy = y + h, vy = y + h * 0.14, dw = w * 0.2;
    items.push({ pts: [[x - 20, fy], [x + w + 20, fy]], w: 3.6, smooth: false, seed }, { pts: [[x, fy], [x + 30, fy - 30], [x + w - 30, fy - 30], [x + w, fy]], w: 2.4, tone: 0.7, smooth: false, seed: seed + 1 });
    const val = [[x, y]];
    for (let k = 0; k <= 8; k++) val.push([x + (w * k) / 8, k % 2 ? vy + 18 : vy]);
    val.push([x + w, y]);
    items.push({ pts: [...val, [x, y]], w: 3.2, seed: seed + 2 });
    [-1, 1].forEach((side, s) => {
      const x0 = side < 0 ? x : x + w, x1 = x0 - side * dw, mid = side < 0 ? x + dw * 0.75 : x + w - dw * 0.75;
      const drape = [[x0, vy], [x1, vy], [mid, y + h * 0.62], [x1 - side * dw * 0.1, fy - 30], [x0, fy - 30]];
      items.push({ pts: drape, w: 3.4, seed: seed + 4 + s });
      [0.3, 0.6].forEach((v, k) => items.push({ pts: [[x0 - side * dw * v, vy + 10], [x0 - side * dw * v * 0.7, y + h * 0.55], [x0 - side * dw * v * 0.8, fy - 36]], w: 2, tone: 0.6, seed: seed + 8 + s * 2 + k, cost: 40 }));
      fills.push({ hatch: drape, color, gap: 7, seed: seed + 14 + s });
      for (let k = 0; k < peek; k++) {
        const hx = x1 - side * (14 + k * 30) + side * 70, hy = y + h * 0.36 + k * h * 0.15, r = 22;
        for (let d = 0; d < 6; d++) { const a0 = (side < 0 ? -Math.PI / 2 : Math.PI / 2) + (d / 6) * Math.PI, a1 = a0 + Math.PI / 10; items.push({ pts: IB.ellipse(hx, hy, r, r, 4, a0, a1), w: 2.4, tone: 0.8, seed: seed + 30 + s * 40 + k * 6 + d, cost: 8 }); }
      }
    });
    return IB.sketch(pg, [...items, ...fills], { seed, lift: 1, ...o });
  };
})(window);
