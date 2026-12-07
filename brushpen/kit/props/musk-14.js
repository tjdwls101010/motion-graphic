/* musk-14.js — the numbers and the explaining pictures of the fourteenth chapter of the "Elon Musk's endgame" lecture (lecture/musk-unstable-equilibrium), drawn in pencil on paper: a ball balanced on a hilltop that can only roll off one side or the other (the unstable equilibrium), a switch wired to the places that rely on it (Starlink that one man can turn off), two patches stitched together (an economy's future sewn to one man and his products), the three R's as small pictures (a gavel, a price tag, a light bulb) and the old promise of electric self-reliance (a solar panel, a battery), a big stop button, a newsletter page, a row of falling dominoes (a chain reaction), and a long arrow to a star with a second arrow peeling off it (the course he set and the first step off it). Needs ink.js and pencil.js. */
(function (g) {
  const MG = g.MG, IB = g.IB;
  const P = () => IB.SHEET.pencil;
  // the window a + (b - a) of a part's own window, for a part drawn as several calls
  const sub = (o, a, b) => (o.at == null ? {} : { at: o.at + o.dur * a, dur: o.dur * (b - a) });

  /* MUSK_EQUILIBRIUM — the source's sections "머스크가 반대를 꺾거나 국가가 그를 봉쇄하거나: 불안정한 균형", "미국이 도덕화하는 사이 유럽은 규제·대체·재구상을 논한다" and "스타링크 국유화가 의제에 올랐다는 사실이 곧 불안정의 증거다": Musk throws around not $10 million but $450 million as if it were nothing; the three R strategy discussed in Europe (regulation, the EU's path; replacement, whose cost is often very high; reimagining what the technology is for); hundreds of moratoriums across the country slowing and even stopping the build-out of compute; Paul Krugman's two newsletters this week on nationalising Starlink (the Defense Production Act, the nationalisation of Montgomery Ward); a top-10 Nasdaq company; Michael Bloomberg's $80 million poured in at the end of an election, against Musk's about $450 million (IB.MUSK_POWER.donation, chapter 1). */
  IB.MUSK_EQUILIBRIUM = {
    notGift: '1,000만 달러', gift: '4억 5천만 달러',
    threeR: [{ ko: '규제', en: 'Regulation' }, { ko: '대체', en: 'Replacement' }, { ko: '재구상', en: 'Reimagine' }],
    moratoria: '수백 건', newsletters: 2, nasdaqTop: 10,
    spend: [{ who: '블룸버그', usd: 0.8, text: '8,000만 달러' }, { who: '머스크', usd: 4.5, text: '약 4억 5천만 달러' }],   // hundreds of millions of dollars
  };

  /* muskHill(pg, [x, base], opts) — an unstable equilibrium: a hill opts.w (1100) wide and opts.h (300) high whose foot runs along `base` and turns up a little at both ends into two valleys (centred near x ± 0.4 w), a ball of radius opts.r (36) balanced on its top hatched in opts.color (mustard) with two short teetering marks beside it, and an arrow down each slope from the ball toward a valley: it can only roll off one way or the other. Window opts.at, opts.dur (default 2.2 s): the hill 0.42, the ball 0.3, the arrows the rest. */
  IB.muskHill = (pg, [x, base], o = {}) => {
    const { w = 1100, h = 300, r = 36, color = P().mustard, seed = 1700 } = o, dur = o.dur || 2.2, win = { ...o, dur };
    const ground = Array.from({ length: 41 }, (_, i) => { const t = i / 20 - 1; return [x + (t * w) / 2, base - h * Math.exp(-Math.pow(t / 0.34, 2)) - 46 * Math.pow(t, 6) + 4 * Math.sin(i * 1.3 + seed)]; });
    IB.sketch(pg, [{ pts: ground, w: 3.8, seed }], { seed, ...sub(win, 0, 0.42) });
    const by = base - h - r + 3, ball = IB.ellipse(x, by, r, r, 16);
    IB.sketch(pg, [
      { pts: ball, closed: true, w: 3.6, seed: seed + 1 },
      { hatch: ball, color, gap: 6, seed: seed + 2 },
      { pts: IB.ellipse(x, by, r + 22, r + 18, 6, Math.PI * 0.8, Math.PI * 1.15), w: 2.6, tone: 0.6, seed: seed + 3, cost: 30 },
      { pts: IB.ellipse(x, by, r + 22, r + 18, 6, -Math.PI * 0.15, Math.PI * 0.2), w: 2.6, tone: 0.6, seed: seed + 4, cost: 30 },
    ], { seed: seed + 1, ...sub(win, 0.42, 0.72) });
    const slope = (s) => [[x + s * (r + 34), by - r * 0.5], [x + s * w * 0.27, base - h * 0.56]];   // well clear of the slope, so the arrows do not read as a second outline
    const [a0, a1] = slope(-1), [b0, b1] = slope(1);
    IB.pencilArrow(pg, a0, a1, { bend: 30, head: 24, w: 3.4, seed: seed + 5, ...sub(win, 0.72, 0.86) });
    IB.pencilArrow(pg, b0, b1, { bend: -30, head: 24, w: 3.4, seed: seed + 8, ...sub(win, 0.86, 1) });
    return o.at == null ? 0 : o.at + dur;
  };

  /* muskSwitch(pg, [x, y], opts) — a wall switch centred on [x, y], about 150 x 230 px at opts.s = 1: its plate (hatched lightly in opts.color, sky), the slot, the lever thrown down to 끔 (off) with 켬 written over the slot and 끔 under it (36 px a unit of s, never under 46 px), and with opts.wires ([[x, y], ...]) a wire from its right edge sagging to each of those points, the places that run on it. Window opts.at, opts.dur (default 1.6 s): plate and lever 0.6, wires the rest. */
  IB.muskSwitch = (pg, [x, y], o = {}) => {
    const { s = 1, color = P().sky, wires = [], seed = 1720 } = o, dur = o.dur || 1.6, win = { ...o, dur };
    const pw = 150 * s, ph = 230 * s, plate = IB.rect(x - pw / 2, y - ph / 2, pw, ph), slot = IB.rect(x - 14 * s, y - 50 * s, 28 * s, 100 * s);
    const tip = [x + 16 * s, y + 84 * s], knob = IB.ellipse(tip[0], tip[1], 16 * s, 14 * s, 12);   // the lever thrown down past the slot: off
    IB.sketch(pg, [
      { pts: plate, closed: true, smooth: false, w: 3.6, seed },
      { pts: slot, closed: true, smooth: false, w: 2.8, seed: seed + 1 },
      { hatch: plate, color, gap: 9, alpha: 0.45, seed: seed + 2 },
      { pts: [[x, y], tip], w: 5 * s, smooth: false, seed: seed + 3, cost: 40 },
      { pts: knob, closed: true, w: 3.4, seed: seed + 4, cost: 40 },
      { hatch: knob, color: IB.SHEET.lead, gap: 4, alpha: 0.7, seed: seed + 7, cost: 20 },
      { text: '켬', x, y: y - 66 * s, px: Math.max(46, 36 * s), align: 'center', seed: seed + 5 },
      { text: '끔', x, y: y + ph / 2 + 44 * s, px: Math.max(46, 36 * s), align: 'center', seed: seed + 6 },
    ], { seed, ...sub(win, 0, wires.length ? 0.6 : 1) });
    if (wires.length) {
      const items = wires.map(([wx, wy], i) => {
        const x0 = x + pw / 2, y0 = y - ph * 0.2 + i * 18 * s, mx = (x0 + wx) / 2, my = Math.max(y0, wy) + 40;
        return { pts: [[x0, y0], [x0 + (mx - x0) * 0.5, (y0 + my) / 2 + 10], [mx, my], [wx - (wx - mx) * 0.4, (my + wy) / 2 + 8], [wx, wy]], w: 2.6, tone: 0.6, seed: seed + 10 + i };
      });
      IB.sketch(pg, items, { seed: seed + 10, ...sub(win, 0.6, 1) });
    }
    return o.at == null ? 0 : o.at + dur;
  };

  /* muskStitch(pg, [x, y, w, h], opts) — two patches of cloth sewn together: a left patch and a right patch (each a little over half of w, tipped slightly apart) overlapping down the middle, hatched in opts.colors ([sky, yellow]), and a cross-stitched seam run down the overlap ending in a needle with its thread: one thing sewn to another for good. The caller writes what each patch is. Strokes: patches, colour, seam, needle. */
  IB.muskStitch = (pg, [x, y, w, h], o = {}) => {
    const { colors = [P().sky, P().yellow], seed = 1740 } = o, m = x + w / 2;
    const L = [[x, y + 8], [m + 16, y], [m + 18, y + h - 6], [x + 4, y + h]], R = [[m - 16, y + 2], [x + w, y + 10], [x + w - 4, y + h + 4], [m - 14, y + h - 4]];
    const seam = [];
    for (let i = 0, n = 9; i <= n; i++) seam.push([m + (i % 2 ? 22 : -22), y + 20 + ((h - 40) * i) / n]);
    const ny = y + h + 6;
    const items = [
      { pts: L, closed: true, smooth: false, w: 3.4, seed },
      { pts: R, closed: true, smooth: false, w: 3.4, seed: seed + 1 },
      { hatch: L, color: colors[0], gap: 9, alpha: 0.45, seed: seed + 2 },
      { hatch: R, color: colors[1], gap: 9, alpha: 0.5, angle: -0.7, seed: seed + 3 },
      { pts: seam, w: 3, smooth: false, seed: seed + 4 },
      { pts: [[m, y + h - 20], [m + 4, ny + 30], [m + 46, ny + 52], [m + 92, ny + 40]], w: 2.2, tone: 0.6, seed: seed + 5 },
      { pts: [[m + 92, ny + 40], [m + 190, ny + 6]], w: 4, smooth: false, seed: seed + 6, cost: 40 },
      { pts: IB.ellipse(m + 100, ny + 36, 7, 3.5, 8), closed: true, w: 2, seed: seed + 7, cost: 20 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskRIcon(pg, [x, y], kind, opts) — a small pencil picture centred on [x, y], about 200 px across at opts.s = 1, coloured in opts.color: 'gavel' (regulation: a judge's gavel over its block), 'tag' (replacement: a price tag on a string with $$$ on it: what it would cost to build again), 'bulb' (reimagine: a light bulb with a question mark in it), 'solar' (a solar panel on a stand), 'battery' (a battery with its charge bars). Strokes: outlines, then colour, then any mark on it. */
  IB.muskRIcon = (pg, [x, y], kind, o = {}) => {
    const { s = 1, color = P().yellow, seed = 1760 } = o, u = 100 * s, q = (a, b) => [x + a * u, y + b * u];
    const ln = (pts, k, extra = {}) => ({ pts, w: 3.2, seed: seed + k, ...extra });
    const rot = (pts, c, a) => pts.map(([px, py]) => [c[0] + (px - c[0]) * Math.cos(a) - (py - c[1]) * Math.sin(a), c[1] + (px - c[0]) * Math.sin(a) + (py - c[1]) * Math.cos(a)]);
    const items = [];
    if (kind === 'gavel') {
      // the handle runs up to the right from the head, the head's barrel lies across it, just over the block it strikes
      const vx = 0.8, vy = -0.6;
      const local = (cx, cy, ax, ay, la, lb) => [[-la, -lb], [la, -lb], [la, lb], [-la, lb]].map(([a, b]) => [x + (cx + a * ax - b * ay) * u, y + (cy + a * ay + b * ax) * u]);
      const head = local(-0.22, 0.12, -vy, vx, 0.42, 0.17), handle = local(-0.22 + vx * 0.62, 0.12 + vy * 0.62, vx, vy, 0.5, 0.05);
      const block = [q(-0.8, 0.66), q(-0.74, 0.54), q(0.3, 0.54), q(0.36, 0.66), q(0.36, 0.8), q(-0.8, 0.8)];
      items.push(ln(head, 0, { closed: true, smooth: false }), ln(handle, 1, { closed: true, smooth: false }), ln(block, 2, { closed: true, smooth: false }),
        ln([q(-0.8, 0.66), q(0.36, 0.66)], 3, { w: 2.4, smooth: false, cost: 30 }),
        { hatch: head, color, gap: 6, seed: seed + 4 }, { hatch: block, color, gap: 8, alpha: 0.45, seed: seed + 5 },
        ln([q(0.14, 0.4), q(0.36, 0.3)], 6, { w: 2.4, cost: 12 }), ln([q(0.22, 0.5), q(0.46, 0.46)], 7, { w: 2.4, cost: 12 }));
    } else if (kind === 'tag') {
      const tag = [q(-0.62, -0.3), q(0.42, -0.36), q(0.72, 0), q(0.42, 0.36), q(-0.62, 0.3)];
      items.push(ln([...tag, tag[0]], 0, { smooth: false }), ln(IB.ellipse(x + 0.42 * u, y, 0.07 * u, 0.07 * u, 8), 1, { closed: true, w: 2.6, cost: 20 }),
        ln([q(0.49, 0), q(0.7, -0.3), q(0.78, -0.62), q(0.62, -0.78)], 2, { w: 2.2, tone: 0.6 }),
        { hatch: tag, color, gap: 7, seed: seed + 3 }, { text: '$$$', x: x - 0.12 * u, y: y + 0.16 * u, px: 0.46 * u, align: 'center', seed: seed + 4 });
    } else if (kind === 'bulb') {
      const glass = Array.from({ length: 22 }, (_, i) => { const a = Math.PI * 0.72 + (i / 21) * Math.PI * 1.56; return [x + Math.cos(a) * 0.46 * u, y - 0.18 * u + Math.sin(a) * 0.48 * u]; });
      const neck = [glass[glass.length - 1], q(0.2, 0.36), q(-0.2, 0.36), glass[0]];
      items.push(ln([...glass, q(0.2, 0.36)], 0), ln([q(-0.2, 0.36), glass[0]], 1, { cost: 20 }),
        ln(IB.rect(x - 0.2 * u, y + 0.36 * u, 0.4 * u, 0.26 * u), 2, { closed: true, smooth: false }),
        ln([q(-0.2, 0.45), q(0.2, 0.45)], 3, { w: 2.2, smooth: false, cost: 12 }), ln([q(-0.2, 0.54), q(0.2, 0.54)], 4, { w: 2.2, smooth: false, cost: 12 }));
      [[-0.78, -0.2, -0.62, -0.2], [-0.62, -0.7, -0.5, -0.58], [0, -0.92, 0, -0.76], [0.62, -0.7, 0.5, -0.58], [0.78, -0.2, 0.62, -0.2]].forEach(([a, b, c, d], i) => items.push(ln([q(a, b), q(c, d)], 5 + i, { w: 2.6, cost: 14 })));
      items.push({ hatch: [...glass, ...neck.slice(1)], color, gap: 7, alpha: 0.6, seed: seed + 11 }, { text: '?', x, y: y - 0.02 * u, px: 0.5 * u, align: 'center', seed: seed + 12 });
    } else if (kind === 'solar') {
      const panel = [q(-0.7, -0.12), q(0.4, -0.42), q(0.72, 0.18), q(-0.38, 0.48)];
      items.push(ln(panel, 0, { closed: true, smooth: false }),
        ln([q(-0.33, -0.22), q(-0.01, 0.38)], 1, { w: 2.2, smooth: false, cost: 14 }), ln([q(0.03, -0.32), q(0.35, 0.28)], 2, { w: 2.2, smooth: false, cost: 14 }),
        ln([q(-0.54, 0.18), q(0.56, -0.12)], 3, { w: 2.2, smooth: false, cost: 14 }),
        ln([q(0.02, 0.32), q(0.06, 0.78)], 4, { smooth: false, cost: 16 }), ln([q(-0.2, 0.8), q(0.3, 0.78)], 5, { smooth: false, cost: 14 }),
        { hatch: panel, color, gap: 6, seed: seed + 6 });
    } else if (kind === 'battery') {
      const body = IB.rect(x - 0.32 * u, y - 0.6 * u, 0.64 * u, 1.3 * u);
      items.push(ln(body, 0, { closed: true, smooth: false }), ln(IB.rect(x - 0.12 * u, y - 0.74 * u, 0.24 * u, 0.14 * u), 1, { closed: true, smooth: false, cost: 20 }));
      [0.42, 0.12, -0.18].forEach((b, i) => items.push({ hatch: IB.rect(x - 0.22 * u, y + (b - 0.1) * u, 0.44 * u, 0.24 * u), color, gap: 5, seed: seed + 2 + i }));
      items.push(ln([q(0.06, -0.5), q(-0.08, -0.36), q(0.06, -0.34), q(-0.06, -0.22)], 6, { w: 2.8, smooth: false, cost: 16 }));
    }
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskStopButton(pg, [x, y], opts) — a big push button: a box opts.w (300) wide standing on y (its bottom), a domed button on top hatched in opts.color (mustard), and opts.label written on the box's face (opts.px 52). Strokes: box, dome, colour, label. */
  IB.muskStopButton = (pg, [x, y], o = {}) => {
    const { w = 300, color = P().mustard, label = '', px = 52, seed = 1800 } = o, h = w * 0.42, top = y - h;
    const box = [[x - w / 2, top + 26], [x + w / 2, top + 26], [x + w / 2 - 6, y], [x - w / 2 + 6, y]];
    const lid = IB.ellipse(x, top + 26, w / 2, 26, 18);
    const dome = [...IB.ellipse(x, top + 22, w * 0.32, w * 0.3, 14, Math.PI, Math.PI * 2), [x + w * 0.32, top + 30], [x - w * 0.32, top + 30]];
    const items = [
      { pts: box, closed: true, smooth: false, w: 3.6, seed },
      { pts: lid, closed: true, w: 3, seed: seed + 1 },
      { pts: dome, closed: true, w: 3.6, seed: seed + 2 },
      { hatch: dome, color, gap: 6, seed: seed + 3 },
      { pts: IB.ellipse(x - w * 0.12, top - w * 0.14, w * 0.06, w * 0.03, 8), closed: true, w: 2.2, tone: 0.5, seed: seed + 4, cost: 20 },
    ];
    if (label) items.push({ text: label, x, y: top + 26 + (h - 26) / 2 + px * 0.36, px, align: 'center', seed: seed + 5 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskNewsletter(pg, [x, y, w, h], opts) — a newsletter page: a sheet with a dog-eared top-right corner, a masthead band hatched in opts.color (sky), opts.title written under it (opts.px 40) and a few scribbled lines that stand for the text. */
  IB.muskNewsletter = (pg, [x, y, w, h], o = {}) => {
    const { color = P().sky, title = '', px = 40, seed = 1820 } = o, f = Math.min(44, w * 0.16);
    const band = IB.rect(x + 18, y + 18, w - 36 - f * 0.6, 34);
    const items = [
      { pts: [[x, y], [x + w - f, y], [x + w, y + f], [x + w, y + h], [x, y + h]], closed: true, smooth: false, w: 3.4, seed },
      { pts: [[x + w - f, y], [x + w - f + 4, y + f - 4], [x + w, y + f]], w: 2.4, smooth: false, seed: seed + 1, cost: 30 },
      { hatch: band, color, gap: 5, seed: seed + 2 },
    ];
    const ly0 = y + 70 + (title ? px * 1.3 : 0);
    for (let i = 0; ly0 + i * 34 < y + h - 24; i++) {
      const l1 = x + w - 24 - (i % 3 === 2 ? w * 0.3 : 0), pts = [];
      for (let k = 0; k <= 6; k++) pts.push([x + 22 + ((l1 - x - 22) * k) / 6, ly0 + i * 34 + (k % 2 ? -3 : 3)]);
      items.push({ pts, w: 2.2, tone: 0.5, seed: seed + 3 + i, cost: (l1 - x) * 0.3 });
    }
    if (title) items.push({ text: title, x: x + 22, y: y + 62 + px, px, seed: seed + 30 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskDominoes(pg, [x, base], opts) — a chain reaction: opts.n (5) dominoes standing on `base` from x rightwards, opts.pitch (84) px apart, each opts.h (150) tall, the first ones already tipping over onto the next (the first hatched in opts.color, mustard) and the rest still standing, with a curved arrow over the row. Strokes: the floor, the dominoes left to right, the colour, the arrow. */
  IB.muskDominoes = (pg, [x, base], o = {}) => {
    const { n = 5, pitch = 84, h = 150, color = P().mustard, seed = 1850 } = o, tw = h * 0.28;
    const tilt = [0.95, 0.62, 0.3];
    const tiles = Array.from({ length: n }, (_, i) => {
      const a = tilt[i] || 0, px = x + i * pitch + tw, rect = IB.rect(px - tw, base - h, tw, h);   // pivot on the bottom-right corner
      return rect.map(([qx, qy]) => [px + (qx - px) * Math.cos(a) - (qy - base) * Math.sin(a), base + (qx - px) * Math.sin(a) + (qy - base) * Math.cos(a)]);
    });
    const end = x + (n - 1) * pitch + tw;
    const items = [{ pts: [[x - 40, base + 2], [end + 50, base - 1]], w: 2.6, tone: 0.6, seed, cost: 60 }];
    tiles.forEach((t, i) => items.push({ pts: t, closed: true, smooth: false, w: 3.2, seed: seed + 1 + i }));
    items.push({ hatch: tiles[0], color, gap: 6, seed: seed + 20 });
    const ah = base - h - 46;
    items.push({ pts: [[x + 10, ah + 30], [(x + end) / 2, ah - 22], [end - 6, ah + 26]], w: 3, seed: seed + 21 },
      { pts: [[end - 30, ah + 8], [end - 4, ah + 28], [end + 2, ah - 2]], w: 3, smooth: false, seed: seed + 22, cost: 30 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskVector(pg, [x0, y0], [x1, y1], opts) — a course set for us and a way off it: a long arrow from [x0, y0] bowing up to a five-pointed star at [x1, y1] (hatched in opts.color, yellow; the "cosmic vector"), then from opts.branch (0.22) of the way along it a second, shorter arrow curving away to opts.off ([x, y], below the end by default): the first step off that course. Window opts.at, opts.dur (default 2 s): the course 0.42, the star 0.26, the way off the rest. */
  IB.muskVector = (pg, [x0, y0], [x1, y1], o = {}) => {
    const { color = P().yellow, branch = 0.22, off = [x0 + (x1 - x0) * 0.62, y0 - (y0 - y1) * 0.05], r = 46, seed = 1880 } = o, dur = o.dur || 2, win = { ...o, dur };
    const tip = [x1 - r * 1.1, y1 + r * 0.7];
    IB.pencilArrow(pg, [x0, y0], tip, { bend: -90, head: 26, w: 3.8, seed, ...sub(win, 0, 0.42) });
    const star = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, k = i % 2 ? 0.42 : 1; return [x1 + Math.cos(a) * r * k, y1 + Math.sin(a) * r * k]; });
    IB.sketch(pg, [{ pts: star, closed: true, smooth: false, w: 3.4, seed: seed + 3 }, { hatch: star, color, gap: 5, seed: seed + 4 }], { seed: seed + 3, ...sub(win, 0.42, 0.68) });
    // the branch leaves the course's chord at `branch` of the way, a little above it (the course bows up)
    const bx = x0 + (x1 - x0) * branch, by = y0 + (y1 - y0) * branch - 40;
    IB.pencilArrow(pg, [bx, by], off, { bend: 70, head: 26, w: 4.4, color: P().mustard, seed: seed + 6, ...sub(win, 0.68, 1) });
    return o.at == null ? 0 : o.at + dur;
  };
})(window);
