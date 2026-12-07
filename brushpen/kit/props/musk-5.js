/* musk-5.js — the numbers and the explaining pictures of the fifth chapter of the "Elon Musk's endgame" lecture (lecture/musk-promised-future-price): a trillion dollars as the price of a promised future, not of profits. A short stack of coins (what the companies earned), a thought cloud (a future someone is promised), a price tag hanging on its string, a humanoid robot, and a hand pointing with its index finger. No logos and no likenesses. Needs ink.js and pencil.js. */
(function (g) {
  const MG = g.MG, IB = g.IB;
  const P = () => IB.SHEET.pencil;

  /* MUSK_PRICE — the chapter's section of the source ("1조 달러는 이익이 아니라 약속된 미래의 가격이다"): by estimates Musk was worth $39 billion in 2020, 4 % of what he has now, and reached $1 trillion six years later; it was not the companies making huge profits that moved it; Klein had not felt the speed himself. His companies' price-to-earnings ratios are absurdly high next to their rivals'; Slobodian and Tarnoff call it 'financial fabulism' (projecting a promise of perhaps infinite future earnings, not present fundamentals), Musk its most iconic case. Tesla can present itself as the future of motorisation, and beyond it of humanoid robots; SpaceX cut the cost of putting things in orbit by more than 90 %, built an internet of more than 11,000 satellites and 12 million subscribers, and changed the ability to win wars in places like Ukraine. Sums are in units of 100 million dollars (억 달러), so the bars of the chart share one scale: 390 and 10,000. */
  IB.MUSK_PRICE = {
    worth2020: 390, worthNow: 10000, years: 6, share: 4,
    worth2020Label: '390억 달러', worthNowLabel: '1조 달러',
    costCut: '90% 넘게', satellites: '1만 1천 기', subscribers: '1,200만 명',   // each 'more than' in the source
  };

  /* musk5Coins(pg, [x, base], opts) — a short stack of opts.n coins (4) standing on a line at `base`, each coin an ellipse's front edge opts.w px wide (120) and 16 px thick, the top one seen whole with a $ on it, the stack hatched in opts.color (mustard): money earned, small. */
  IB.musk5Coins = (pg, [x, b], o = {}) => {
    const { n = 4, w = 120, color = P().mustard, seed = 2300 } = o, rx = w / 2, ry = w * 0.16, th = 16;
    const items = [{ pts: [[x - rx - 40, b], [x + rx + 40, b]], w: 2.8, smooth: false, seed }];
    for (let i = 0; i < n; i++) {
      const cy = b - ry - i * th;
      items.push({ pts: [...IB.ellipse(x, cy, rx, ry, 10, 0, Math.PI), [x - rx, cy - th]], w: 3, seed: seed + 1 + i, cost: w * 1.6 });
    }
    const topY = b - ry - n * th, top = IB.ellipse(x, topY, rx, ry, 18);
    items.push({ pts: top, closed: true, w: 3.2, seed: seed + 10 }, { pts: [[x + rx, topY], [x + rx, b - ry]], w: 3, smooth: false, seed: seed + 11, cost: 20 },
      { hatch: [...IB.ellipse(x, topY, rx, ry, 18, Math.PI, 0), ...IB.ellipse(x, b - ry, rx, ry, 18, 0, Math.PI)], color, gap: 6, alpha: 0.8, seed: seed + 12 },
      { text: '$', x, y: topY + ry * 0.6, px: ry * 1.8, align: 'center', seed: seed + 13 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* musk5Cloud(pg, [x, y, w, h], opts) — a thought cloud filling the box: a lumpy outline of opts.n bumps (11) round the box's ellipse, two small puffs trailing from its lower left toward opts.tail ([x, y], below-left by default), and the inside hatched lightly in opts.color (sky). The bumps are set by the seed. */
  IB.musk5Cloud = (pg, [x, y, w, h], o = {}) => {
    const { n = 11, color = P().sky, tail = null, seed = 2400 } = o, cx = x + w / 2, cy = y + h / 2, rx = w / 2, ry = h / 2;
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2, bump = 0.12 + 0.05 * MG.hash(seed, i);
      for (let k = 0; k <= 6; k++) { const a = a0 + ((a1 - a0) * k) / 6, r = 1 - bump + bump * 2 * Math.sin((k / 6) * Math.PI); pts.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]); }
    }
    const [tx, ty] = tail || [x + w * 0.08, y + h * 1.25];
    const p1 = [x + w * 0.2 + (tx - x - w * 0.2) * 0.45, y + h * 0.95 + (ty - y - h * 0.95) * 0.45], p2 = [tx, ty];
    const items = [
      { pts, closed: true, w: 3.6, seed },
      { pts: IB.ellipse(p1[0], p1[1], w * 0.045, h * 0.07, 10), closed: true, w: 3, seed: seed + 1, cost: 40 },
      { pts: IB.ellipse(p2[0], p2[1], w * 0.025, h * 0.04, 8), closed: true, w: 3, seed: seed + 2, cost: 30 },
      { hatch: pts, color, gap: 11, alpha: 0.35, seed: seed + 3 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* musk5Tag(pg, [x, y], opts) — a price tag hanging from [x, y] on a string opts.drop px long (120): the string, the tag (its pointed end up, opts.w x opts.h, 300 x 150) with its eyelet, the tag hatched in opts.color (yellow) and opts.text pressed on it (opts.px 64). Returns the tag's box. */
  IB.musk5Tag = (pg, [x, y], o = {}) => {
    const { drop = 120, w = 300, h = 150, text = '', px = 64, color = P().yellow, seed = 2500 } = o, top = y + drop, hw = w / 2;
    const tag = [[x, top], [x + hw, top + h * 0.3], [x + hw, top + h * 1.3], [x - hw, top + h * 1.3], [x - hw, top + h * 0.3]];
    const items = [
      { pts: [[x, y], [x + 8, y + drop * 0.5], [x, top + h * 0.22]], w: 2.4, seed },
      { pts: tag, closed: true, smooth: false, w: 3.6, seed: seed + 1 },
      { pts: IB.ellipse(x, top + h * 0.22, 9, 9, 8), closed: true, w: 2.8, seed: seed + 2, cost: 20 },
      { hatch: tag, color, gap: 7, alpha: 0.8, seed: seed + 3 },
    ];
    if (text) items.push({ text, x, y: top + h * 0.95, px, align: 'center', seed: seed + 4 }, { text, x: x + 2.5, y: top + h * 0.95 + 1.5, px, align: 'center', tone: 0.55, seed: seed + 4, cost: 1 });
    IB.sketch(pg, items, { seed, ...o });
    return { x: x - hw, y: top, w, h: h * 1.3 };
  };

  /* musk5Robot(pg, [x, y], opts) — a humanoid robot standing, about 120 x 300 px at opts.s = 1 with `y` its waist: a rounded box head with a visor slit, the neck, a chest plate, jointed arms hanging, legs, feet; the chest and visor hatched in opts.color (lavender). Strokes: head, body, limbs, then the colour. */
  IB.musk5Robot = (pg, [x, y], o = {}) => {
    const { s = 1, color = P().lavender, seed = 2600 } = o, q = (a, b) => [x + a * s, y + b * s];
    const head = [q(-34, -168), q(34, -168), q(40, -150), q(40, -112), q(34, -104), q(-34, -104), q(-40, -112), q(-40, -150)];
    const visor = [q(-26, -144), q(26, -144), q(26, -128), q(-26, -128)];
    const chest = [q(-48, -90), q(48, -90), q(42, 0), q(-42, 0)];
    const items = [
      { pts: head, closed: true, smooth: false, w: 3.4, seed },
      { pts: visor, closed: true, smooth: false, w: 2.6, seed: seed + 1, cost: 30 },
      { pts: [q(0, -104), q(0, -90)], w: 3, smooth: false, seed: seed + 2, cost: 10 },
      { pts: chest, closed: true, smooth: false, w: 3.4, seed: seed + 3 },
      { pts: [q(-48, -84), q(-66, -40), q(-62, 10)], w: 3.2, seed: seed + 4 },
      { pts: [q(48, -84), q(66, -40), q(62, 10)], w: 3.2, seed: seed + 5 },
      { pts: IB.ellipse(x - 66 * s, y - 40 * s, 6 * s, 6 * s, 6), closed: true, w: 2.4, seed: seed + 6, cost: 8 },
      { pts: IB.ellipse(x + 66 * s, y - 40 * s, 6 * s, 6 * s, 6), closed: true, w: 2.4, seed: seed + 7, cost: 8 },
      { pts: [q(-24, 0), q(-28, 66), q(-26, 128)], w: 3.4, seed: seed + 8 },
      { pts: [q(24, 0), q(28, 66), q(26, 128)], w: 3.4, seed: seed + 9 },
      { pts: [q(-44, 132), q(-10, 132)], w: 3.6, smooth: false, seed: seed + 10, cost: 12 },
      { pts: [q(10, 132), q(44, 132)], w: 3.6, smooth: false, seed: seed + 11, cost: 12 },
      { hatch: chest, color, gap: 7, seed: seed + 12 },
      { hatch: visor, color: IB.SHEET.lead, gap: 4, alpha: 0.6, seed: seed + 13 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* musk5Hand(pg, [x, y], opts) — a hand pointing right with its index finger, the fingertip at [x, y], about 260 x 130 px at opts.s = 1: the finger, the folded fingers under it, the thumb, the back of the hand and the cuff (hatched in opts.color, sky). */
  IB.musk5Hand = (pg, [x, y], o = {}) => {
    const { s = 1, color = P().sky, seed = 2700 } = o, q = (a, b) => [x + a * s, y + b * s];
    const cuff = [q(-262, -34), q(-212, -40), q(-208, 74), q(-258, 78)];
    const items = [
      { pts: [q(-150, -22), q(-60, -20), q(-6, -16), q(2, -6), q(-6, 4), q(-80, 6)], w: 3.4, seed },
      { pts: [q(-96, 6), q(-60, 12), q(-56, 30), q(-98, 32)], w: 3, seed: seed + 1 },
      { pts: [q(-100, 32), q(-66, 38), q(-64, 56), q(-104, 58)], w: 3, seed: seed + 2 },
      { pts: [q(-106, 58), q(-76, 64), q(-78, 80), q(-118, 80)], w: 3, seed: seed + 3 },
      { pts: [q(-150, -22), q(-128, -46), q(-96, -50), q(-90, -38), q(-120, -26)], w: 3, seed: seed + 4 },
      { pts: [q(-150, -22), q(-206, -30), q(-206, 72), q(-150, 82), q(-118, 80)], w: 3.4, seed: seed + 5 },
      { pts: cuff, closed: true, smooth: false, w: 3.2, seed: seed + 6 },
      { hatch: cuff, color, gap: 6, seed: seed + 7 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };
})(window);
