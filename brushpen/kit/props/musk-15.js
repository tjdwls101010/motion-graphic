/* musk-15.js — the numbers and the explaining pictures of the fifteenth chapter of the "Elon Musk's endgame" lecture (lecture/musk-stock-anchor), drawn in pencil on paper: a ship's anchor, a basket of an index fund with one ticket in it hatched (owning a company without picking it), a share certificate, a school or a pension fund as a small building (with a target drawn over it, for an institution under attack), a wedge whose sharp tip is what everyone sees and whose broad butt is what holds, and a pension fund as a jar that money goes into and comes out of, held up on a post. Needs ink.js and pencil.js. */
(function (g) {
  const IB = g.IB;
  const P = () => IB.SHEET.pencil;
  // the window a + (b - a) of a part's own window, for a part drawn as several calls
  const sub = (o, a, b) => (o.at == null ? {} : { at: o.at + o.dur * a, dur: o.dur * (b - a) });

  /* MUSK_ANCHOR — the source's section "그러나 진짜 닻은 주식시장이다" (Slobodian): SpaceX is in the top 10 of the stock index; more than 50 % of Americans hold stock in some form, most of them tied to the health of Musk's businesses indirectly, mainly through passive funds; roughly 20-30 % of Americans, in Slobodian's estimate, have an indirect stake; Musk proposed giving every American child one SpaceX share through the automatically opened "Trump accounts", which would lift the share of citizens with a stake to about 50 %; among the top-10 investors are the Ontario Teachers' Pension (a large SpaceX holder), Harvard (a main education target of the Trump administration and of Musk) and the University of North Carolina. Shares are % of Americans. */
  IB.MUSK_ANCHOR = {
    indexTop: 10,
    holders: { v: 50, text: '50% 넘게' },
    stake: { lo: 20, hi: 30 },
    afterPlan: { v: 50, text: '약 50%' },
    perChild: '한 주',
    investors: ['온타리오 교원연금', '하버드대학교', '노스캐롤라이나대학교'],
  };

  /* muskAnchor(pg, [x, y], opts) — a ship's anchor about 260 x 340 px at opts.s = 1, `y` its ring's centre: the ring, the stock across the top of the shank, the shank, and the crown curving up into two flukes (hatched in opts.color, graphite) at the bottom. Strokes: ring, stock, shank, crown, flukes, colour. */
  IB.muskAnchor = (pg, [x, y], o = {}) => {
    const { s = 1, color = IB.SHEET.lead, seed = 1960 } = o, u = 100 * s, q = (a, b) => [x + a * u, y + b * u];
    const crown = Array.from({ length: 15 }, (_, i) => { const a = Math.PI * (0.06 + (i / 14) * 0.88); return [x + Math.cos(a) * 1.15 * u, y + 1.95 * u + Math.sin(a) * 0.95 * u]; });
    const fluke = (sgn) => [q(sgn * 1.14, 2.0), q(sgn * 1.36, 1.72), q(sgn * 1.2, 2.24)];
    const items = [
      { pts: IB.ellipse(x, y, 0.2 * u, 0.2 * u, 12), closed: true, w: 3.6, seed },
      { pts: [q(-0.62, 0.42), q(0.62, 0.42)], w: 5, smooth: false, seed: seed + 1, cost: 60 },
      { pts: [q(0, 0.2), q(0, 2.9)], w: 6, smooth: false, seed: seed + 2 },
      { pts: crown.reverse(), w: 5, seed: seed + 3 },
      { pts: fluke(-1), closed: true, smooth: false, w: 3.4, seed: seed + 4, cost: 40 },
      { pts: fluke(1), closed: true, smooth: false, w: 3.4, seed: seed + 5, cost: 40 },
      { hatch: fluke(-1), color, gap: 4, seed: seed + 6 }, { hatch: fluke(1), color, gap: 4, seed: seed + 7 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskFund(pg, [x, y], opts) — a passive fund as a basket centred on x with its rim at y, about 360 px wide at opts.s = 1, holding a heap of small tickets standing up out of it, and one of them (opts.pick, 3) hatched in opts.color (mustard): what you own without having picked it. opts.label is written on the basket's front (40 px). Strokes: the basket, its weave, the tickets, the colour, the label. */
  IB.muskFund = (pg, [x, y], o = {}) => {
    const { s = 1, color = P().mustard, pick = 3, label = '', seed = 1990 } = o, u = 100 * s, q = (a, b) => [x + a * u, y + b * u];
    const basket = [q(-1.8, 0), q(1.8, 0), q(1.45, 1.3), q(-1.45, 1.3)];
    const items = [{ pts: basket, closed: true, smooth: false, w: 3.6, seed }, { pts: IB.ellipse(x, y, 1.8 * u, 0.2 * u, 18), closed: true, w: 2.6, seed: seed + 1 }];
    [0.45, 0.9].forEach((b, i) => items.push({ pts: [q(-1.8 + 0.35 * b / 1.3 * 1, b), q(1.8 - 0.35 * b / 1.3, b)], w: 2, tone: 0.45, smooth: false, seed: seed + 2 + i, cost: 30 }));
    const tickets = [[-1.35, -0.55, -0.22], [-0.85, -0.75, 0.1], [-0.3, -0.62, -0.08], [0.2, -0.82, 0.12], [0.72, -0.6, -0.1], [1.22, -0.7, 0.18]];
    const tick = ([a, b, r]) => { const w = 0.42 * u, h = 0.7 * u, cx = x + a * u, cy = y + b * u * 0.6; return [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([px, py]) => [cx + px * Math.cos(r) - py * Math.sin(r), cy + px * Math.sin(r) + py * Math.cos(r)]); };
    tickets.forEach((t, i) => items.push({ pts: tick(t), closed: true, smooth: false, w: 2.8, seed: seed + 5 + i, cost: 40 }));
    items.push({ hatch: tick(tickets[pick]), color, gap: 4, seed: seed + 12 });
    if (label) items.push({ text: label, x, y: y + 0.85 * u, px: 40 * s, align: 'center', seed: seed + 13 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskCertificate(pg, [x, y, w, h], opts) — a share certificate: a sheet with a double border, a scalloped seal hatched in opts.color (mustard) at its lower right, opts.title written across its top (opts.px 44) and two lines that stand for the small print. */
  IB.muskCertificate = (pg, [x, y, w, h], o = {}) => {
    const { color = P().mustard, title = '', px = 44, seed = 2020 } = o, sx = x + w * 0.78, sy = y + h * 0.7, r = Math.min(w, h) * 0.15;
    const seal = Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2, k = i % 2 ? 0.82 : 1; return [sx + Math.cos(a) * r * k, sy + Math.sin(a) * r * k]; });
    const items = [
      { pts: IB.rect(x, y, w, h), closed: true, smooth: false, w: 3.4, seed },
      { pts: IB.rect(x + 12, y + 12, w - 24, h - 24), closed: true, smooth: false, w: 2, tone: 0.55, seed: seed + 1 },
      { pts: [[x + 36, y + h * 0.58], [x + w * 0.6, y + h * 0.57]], w: 2.2, tone: 0.5, smooth: false, seed: seed + 2, cost: 30 },
      { pts: [[x + 36, y + h * 0.74], [x + w * 0.5, y + h * 0.73]], w: 2.2, tone: 0.5, smooth: false, seed: seed + 3, cost: 30 },
      { pts: seal, closed: true, smooth: false, w: 2.8, seed: seed + 4 },
      { hatch: seal, color, gap: 4, seed: seed + 5 },
    ];
    if (title) items.push({ text: title, x: x + w / 2, y: y + h * 0.36, px, align: 'center', seed: seed + 6 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskHall(pg, [x, base], opts) — an institution as a small classical building standing on `base`, about 300 x 250 px at opts.s = 1: steps, four columns, a pediment hatched in opts.color (yellow), and with opts.target a target drawn over it (two rings and a cross hair, in opts.targetColor, mustard): under attack. Strokes: the building, its colour, the target. */
  IB.muskHall = (pg, [x, base], o = {}) => {
    const { s = 1, color = P().yellow, target = false, targetColor = P().mustard, seed = 2040 } = o, u = 100 * s, q = (a, b) => [x + a * u, base - b * u];
    const ped = [q(-1.55, 1.95), q(0, 2.55), q(1.55, 1.95)];
    const items = [
      { pts: [q(-1.6, 0), q(1.6, 0), q(1.6, 0.16), q(-1.6, 0.16)], closed: true, smooth: false, w: 3, seed },
      { pts: [q(-1.45, 1.75), q(1.45, 1.75), q(1.55, 1.95), q(-1.55, 1.95)], closed: true, smooth: false, w: 3, seed: seed + 1 },
      { pts: ped, closed: true, smooth: false, w: 3.2, seed: seed + 2 },
    ];
    [-1.1, -0.37, 0.37, 1.1].forEach((a, i) => items.push({ pts: [q(a - 0.13, 0.16), q(a - 0.13, 1.75)], w: 2.6, smooth: false, seed: seed + 3 + i * 2, cost: 40 }, { pts: [q(a + 0.13, 0.16), q(a + 0.13, 1.75)], w: 2.6, smooth: false, seed: seed + 4 + i * 2, cost: 40 }));
    items.push({ hatch: ped, color, gap: 5, seed: seed + 12 });
    if (target) {
      const c = q(0, 1.2), R = 1.25 * u;
      items.push({ pts: IB.ellipse(c[0], c[1], R, R, 22), closed: true, w: 3.6, color: targetColor, seed: seed + 13 },
        { pts: IB.ellipse(c[0], c[1], R * 0.5, R * 0.5, 14), closed: true, w: 3.2, color: targetColor, seed: seed + 14 },
        { pts: [[c[0] - R * 1.15, c[1]], [c[0] + R * 1.15, c[1]]], w: 2.8, color: targetColor, smooth: false, seed: seed + 15, cost: 40 },
        { pts: [[c[0], c[1] - R * 1.15], [c[0], c[1] + R * 1.15]], w: 2.8, color: targetColor, smooth: false, seed: seed + 16, cost: 40 });
    }
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskWedge(pg, [x, y, w, h], opts) — a wedge lying on its side in the box: its sharp tip at the left end (x, middle of the box), its broad butt at the right (h tall), drawn as one outline, then hatched from the butt toward the tip in opts.color (graphite, dense at the butt), and the tip's last opts.tip share (0.16) hatched in opts.tipColor (mustard): the small sharp end everyone sees and the broad end that does the holding. Strokes: outline, the butt's hatching, the tip's colour. */
  IB.muskWedge = (pg, [x, y, w, h], o = {}) => {
    const { color = IB.SHEET.lead, tipColor = P().mustard, tip = 0.16, seed = 2070 } = o, my = y + h / 2;
    const at = (f) => [x + w * f, my - (h / 2) * f], ab = (f) => [x + w * f, my + (h / 2) * f];
    const items = [
      { pts: [[x, my], at(1), ab(1)], closed: true, smooth: false, w: 4, seed },
      { hatch: [at(0.45), at(1), ab(1), ab(0.45)], color, gap: 9, alpha: 0.35, seed: seed + 1 },
      { hatch: [[x, my], at(tip), ab(tip)], color: tipColor, gap: 4, seed: seed + 2 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskPensionJar(pg, [x, y], opts) — a pension fund held up: a jar opts.s = 1 about 220 px wide whose top is at y, coins falling in at its mouth from the left (an arrow in) and an arrow out of its side to the right (money paid back out), standing on a post down to a foot about 300 px below the jar (the one who holds it up), the jar hatched lightly in opts.color (mint). Strokes: jar, colour, the arrow in, the arrow out, the post. */
  IB.muskPensionJar = (pg, [x, y], o = {}) => {
    const { s = 1, color = P().mint, seed = 2100 } = o, u = 100 * s, q = (a, b) => [x + a * u, y + b * u];
    const jar = [q(-0.7, 0), q(-0.78, 0.2), q(-1.1, 0.55), q(-1.1, 1.55), q(-0.9, 1.75), q(0.9, 1.75), q(1.1, 1.55), q(1.1, 0.55), q(0.78, 0.2), q(0.7, 0)];
    const items = [
      { pts: jar, w: 3.6, seed },
      { pts: IB.ellipse(x, y, 0.7 * u, 0.12 * u, 14), closed: true, w: 2.6, seed: seed + 1 },
      { hatch: [...jar.slice(1, -1)], color, gap: 7, alpha: 0.6, seed: seed + 2 },
      { pts: IB.ellipse(x - 0.1 * u, y + 1.1 * u, 0.24 * u, 0.24 * u, 12), closed: true, w: 2.6, seed: seed + 3, cost: 40 },
      { text: '$', x: x - 0.1 * u, y: y + 1.2 * u, px: 0.32 * u, align: 'center', seed: seed + 4 },
      { pts: [q(-1.2, 1.75), q(-0.3, 1.9), q(0.3, 1.9), q(1.2, 1.75)], w: 2.6, tone: 0.6, seed: seed + 5, cost: 40 },
      { pts: [q(-0.25, 1.9), q(-0.25, 4.6)], w: 4.4, smooth: false, seed: seed + 6 },
      { pts: [q(0.25, 1.9), q(0.25, 4.6)], w: 4.4, smooth: false, seed: seed + 7 },
      { pts: [q(-0.9, 4.6), q(0.9, 4.6)], w: 4, smooth: false, seed: seed + 8, cost: 40 },
    ];
    const win = { ...o, dur: o.dur || 2 };
    IB.sketch(pg, items, { seed, ...sub(win, 0, 0.66) });
    IB.pencilArrow(pg, [x - 3.0 * u, y - 0.6 * u], [x - 0.5 * u, y - 0.15 * u], { bend: -40, head: 22, w: 3.6, color: P().mustard, seed: seed + 9, ...sub(win, 0.66, 0.83) });
    IB.pencilArrow(pg, [x + 1.2 * u, y + 1.1 * u], [x + 3.0 * u, y + 1.6 * u], { bend: -30, head: 22, w: 3.6, color: P().mustard, seed: seed + 12, ...sub(win, 0.83, 1) });
    return o.at == null ? 0 : o.at + (o.dur || 2);
  };
})(window);
