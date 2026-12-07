/* musk-4.js — the numbers and the explaining pictures of the fourth chapter of the "Elon Musk's endgame" lecture, told in two scenes (lecture/musk-turn-right for the first two causes, lecture/musk-meme-stock for the last two): how a beneficiary of the Obama years turned right, in four causes. A compass whose needle has swung from left to right (the old needle left faint), the things of each cause as small pencil pictures (a government building, a solar panel and an oil barrel, a plug, a hard hat, a lectern, a club door with its sign, an open letter with its signatures, a virus, a phone, a cup), the four causes as a board round the compass (told, still to come, or already told and faint), a social-media post with its likes, a sketch of posts in bursts against a value that steps up under each burst, and the two pedals of a car (an obstacle or an accelerant). No logos and no likenesses: people are named in writing. Needs ink.js and pencil.js. */
(function (g) {
  const MG = g.MG, IB = g.IB;
  const P = () => IB.SHEET.pencil;

  /* MUSK_TURN — the chapter's section of the source ("오바마 정부의 수혜자를 우파로 돌린 것은 소외, 사내 저항, 코로나, 양극화의 수익성이다"): in 2012-2013 Musk backed Obama, an ordinary Silicon Valley politics; by 2022 (Klein) he was becoming a leader of the tech right, the turn on woke and politics coming before the turn on AI. Slobodian's four causes: the government (a loan of nearly $500 million from the Department of Energy under Obama's renewables push; under Biden 'electric autonomy' was part of a pro-labour, pro-union line and his companies were not favoured; the White House Correspondents' Dinner where Trump was mocked: "if you hate me, fine, I'll start my own club"), the workplace (racial and gender justice movements, open letters and walkouts), Covid ("the coronavirus panic is dumb", his first tweet with a million likes; Trump backed him; he reopened the Fremont plant against California's order and got away with it), and Twitter (an experiment in what makes him richer; in 2021 the world's richest man as a "human meme stock"; polarisation an accelerant, not an obstacle). */
  IB.MUSK_TURN = {
    before: '2012–2013', after: '2022', richest: '2021',
    loan: '5억 달러 가까이', likes: '100만',
    causes: ['정부와의 이해관계', '일터의 변화', '코로나', '트위터 몰입'],
  };

  // a point at compass angle a (degrees, 0 up, clockwise) d px from [x, y]
  const polar = (x, y, a, d) => [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];

  /* musk4Compass(pg, [x, y, r], opts) — a compass of radius r whose needle has swung: the rim and a fainter inner rim, eight ticks (the four quarters longer), opts.poles ([left, right] words, 52 px) written outside its left and right, the old needle at opts.from (degrees, 0 up and clockwise; -55) left as a faint outline, a curved arrow inside the rim from the old to the new, and the new needle at opts.to (65) with its pointing half hatched in opts.color (mustard) and its tail lightly in graphite, and the hub. Strokes in that order. */
  IB.musk4Compass = (pg, [x, y, r], o = {}) => {
    const { from = -55, to = 65, poles = ['', ''], px = 52, color = P().mustard, seed = 1600 } = o;
    const needle = (a, k) => { const tip = polar(x, y, a, r * 0.74), tail = polar(x, y, a + 180, r * 0.74), s1 = polar(x, y, a + 90, r * 0.11 * k), s2 = polar(x, y, a - 90, r * 0.11 * k); return { tip, tail, s1, s2 }; };
    const old = needle(from, 0.8), now = needle(to, 1);
    const items = [
      { pts: IB.ellipse(x, y, r, r, 28), closed: true, w: 3.8, seed },
      { pts: IB.ellipse(x, y, r * 0.86, r * 0.86, 26), closed: true, w: 2.2, tone: 0.5, seed: seed + 1 },
    ];
    for (let i = 0; i < 8; i++) items.push({ pts: [polar(x, y, i * 45, r * 0.86), polar(x, y, i * 45, r * (i % 2 ? 0.78 : 0.7))], w: i % 2 ? 2.2 : 3, smooth: false, seed: seed + 2 + i, cost: 12 });
    if (poles[0]) items.push({ text: poles[0], x: x - r - 24, y: y + px * 0.34, px, align: 'right', seed: seed + 10 });
    if (poles[1]) items.push({ text: poles[1], x: x + r + 24, y: y + px * 0.34, px, seed: seed + 11 });
    items.push({ pts: [old.tip, old.s1, old.tail, old.s2], closed: true, smooth: false, w: 2.4, tone: 0.42, seed: seed + 12 });
    const arc = Array.from({ length: 13 }, (_, i) => polar(x, y, from + 12 + ((to - from - 24) * i) / 12, r * 0.6)), end = arc[12], back = polar(x, y, to - 24 - 9, r * 0.6), ux = end[0] - back[0], uy = end[1] - back[1], ul = Math.hypot(ux, uy) || 1;
    const barb = (s) => [[end[0] - (ux / ul) * 22 + (s * -uy / ul) * 12, end[1] - (uy / ul) * 22 + (s * ux / ul) * 12], end];
    items.push({ pts: arc, w: 3, seed: seed + 13 }, { pts: barb(1), w: 3, smooth: false, seed: seed + 14, cost: 14 }, { pts: barb(-1), w: 3, smooth: false, seed: seed + 15, cost: 14 });
    items.push({ pts: [now.tip, now.s1, now.tail, now.s2], closed: true, smooth: false, w: 3.6, seed: seed + 16 },
      { hatch: [now.tip, now.s1, [x, y], now.s2], color, gap: 5, seed: seed + 17 },
      { hatch: [now.tail, now.s1, [x, y], now.s2], color: IB.SHEET.lead, alpha: 0.35, gap: 7, seed: seed + 18 },
      { pts: IB.ellipse(x, y, r * 0.06, r * 0.06, 8), closed: true, w: 4, seed: seed + 19, cost: 16 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* musk4Icon(pg, [x, y], kind, opts) — one thing of the chapter as a small pencil picture centred on [x, y], about 140 px across at opts.s = 1, its main part hatched in opts.color (yellow): 'gov' (a government building: pediment, beam, four columns, two steps), 'solar' (a solar panel on its stand under a small sun), 'barrel' (an oil barrel with its hoops), 'plug' (an electric plug with a bolt on it and its cord), 'hardhat' (a worker's hard hat: labour), 'podium' (a lectern with a microphone: a dinner's speech), 'door' (a club door under a hanging sign as wide as opts.label, which is written on it at 34 px x s), 'letter' (an open letter: lines of text and a column of signatures), 'virus' (a ball with knobbed spikes), 'phone' (a phone with posts on its screen), 'trophy' (a cup with '1' on it). Strokes: outlines, then the hatching, then any words. */
  IB.musk4Icon = (pg, [x, y], kind, o = {}) => {
    const { s = 1, color = P().yellow, label = '', seed = 1700 } = o, u = 70 * s, q = (a, b) => [x + a * u, y + b * u];
    const ln = (pts, k, extra = {}) => ({ pts, w: 3.2, seed: seed + k, ...extra });
    const box = (a, b, c, d) => [q(a, b), q(c, b), q(c, d), q(a, d)];
    const items = [];
    if (kind === 'gov') {
      const ped = [q(-0.95, -0.38), q(0, -0.86), q(0.95, -0.38)];
      items.push(ln(ped, 0, { closed: true, smooth: false }), ln(box(-0.88, -0.38, 0.88, -0.24), 1, { closed: true, smooth: false, w: 2.8 }));
      [-0.62, -0.21, 0.21, 0.62].forEach((a, i) => items.push(ln([q(a - 0.07, -0.24), q(a - 0.07, 0.5)], 2 + i * 2, { smooth: false, w: 2.6, cost: 20 }), ln([q(a + 0.07, -0.24), q(a + 0.07, 0.5)], 3 + i * 2, { smooth: false, w: 2.6, cost: 20 })));
      items.push(ln([q(-0.98, 0.52), q(0.98, 0.52)], 10, { smooth: false }), ln([q(-1.1, 0.66), q(1.1, 0.66)], 11, { smooth: false }),
        { hatch: ped, color, gap: 6, seed: seed + 12 });
    } else if (kind === 'solar') {
      const panel = [q(-0.85, -0.05), q(0.55, -0.42), q(0.88, 0.16), q(-0.52, 0.52)];
      items.push(ln(panel, 0, { closed: true, smooth: false }), ln([q(-0.68, 0.23), q(0.72, -0.13)], 1, { w: 2.2, smooth: false, cost: 16 }),
        ln([q(-0.15, -0.23), q(0.18, 0.34)], 2, { w: 2.2, smooth: false, cost: 16 }), ln([q(0.05, 0.36), q(0.05, 0.86)], 3, { smooth: false }), ln([q(-0.3, 0.88), q(0.4, 0.88)], 4, { smooth: false, cost: 16 }),
        ln(IB.ellipse(x - 0.72 * u, y - 0.74 * u, 0.17 * u, 0.17 * u, 10), 5, { closed: true, w: 2.8 }));
      [0, 1, 2, 3, 4, 5].forEach((i) => { const a = i * 60 + 15; items.push(ln([polar(x - 0.72 * u, y - 0.74 * u, a, 0.25 * u), polar(x - 0.72 * u, y - 0.74 * u, a, 0.36 * u)], 6 + i, { w: 2.2, smooth: false, cost: 8 })); });
      items.push({ hatch: panel, color, gap: 6, seed: seed + 12 }, { hatch: IB.ellipse(x - 0.72 * u, y - 0.74 * u, 0.17 * u, 0.17 * u, 10), color: P().mustard, gap: 4, seed: seed + 13 });
    } else if (kind === 'barrel') {
      const body = [q(-0.46, -0.66), q(-0.5, 0), q(-0.46, 0.66), q(0.46, 0.66), q(0.5, 0), q(0.46, -0.66)];
      items.push(ln(IB.ellipse(x, y - 0.66 * u, 0.46 * u, 0.13 * u, 14), 0, { closed: true }), ln([q(-0.46, -0.66), q(-0.5, 0), q(-0.46, 0.66)], 1), ln([q(0.46, -0.66), q(0.5, 0), q(0.46, 0.66)], 2),
        ln(IB.ellipse(x, y + 0.66 * u, 0.46 * u, 0.13 * u, 10, 0, Math.PI), 3), ln(IB.ellipse(x, y - 0.22 * u, 0.49 * u, 0.13 * u, 10, 0, Math.PI), 4, { w: 2.4 }), ln(IB.ellipse(x, y + 0.24 * u, 0.49 * u, 0.13 * u, 10, 0, Math.PI), 5, { w: 2.4 }),
        ln([q(0.18, -0.68), q(0.18, -0.6)], 6, { w: 4, cost: 8 }), { hatch: body, color, gap: 7, alpha: 0.8, seed: seed + 7 });
    } else if (kind === 'plug') {
      const bodyP = box(-0.36, -0.3, 0.36, 0.38), bolt = [q(0.06, -0.2), q(-0.12, 0.08), q(0.04, 0.08), q(-0.08, 0.3)];
      items.push(ln(bodyP, 0, { closed: true, smooth: false }), ln([q(-0.16, -0.3), q(-0.16, -0.74)], 1, { w: 4, smooth: false, cost: 16 }), ln([q(0.16, -0.3), q(0.16, -0.74)], 2, { w: 4, smooth: false, cost: 16 }),
        ln([q(0, 0.38), q(0.08, 0.62), q(-0.12, 0.8), q(0.1, 1.0)], 3, { w: 2.8 }), { hatch: bodyP, color, gap: 6, seed: seed + 4 }, ln(bolt, 5, { w: 3.4, smooth: false }));
    } else if (kind === 'hardhat') {
      const dome = [q(-0.66, 0.16), ...IB.ellipse(x, y + 0.16 * u, 0.66 * u, 0.7 * u, 14, Math.PI, Math.PI * 2).slice(1, -1), q(0.66, 0.16)];
      items.push(ln(dome, 0), ln([q(-0.92, 0.18), q(-0.7, 0.3), q(0.7, 0.3), q(0.92, 0.18)], 1), ln([q(-0.08, -0.52), q(-0.08, 0.16)], 2, { w: 2.4, cost: 16 }), ln([q(0.08, -0.52), q(0.08, 0.16)], 3, { w: 2.4, cost: 16 }),
        { hatch: [...dome, q(-0.66, 0.16)], color, gap: 6, seed: seed + 4 });
    } else if (kind === 'podium') {
      const front = [q(-0.42, -0.16), q(0.42, -0.16), q(0.32, 0.84), q(-0.32, 0.84)];
      items.push(ln([q(-0.56, -0.34), q(0.56, -0.2), q(0.5, -0.1), q(-0.56, -0.2)], 0, { closed: true, smooth: false }), ln(front, 1, { closed: true, smooth: false }),
        ln([q(0.18, -0.3), q(0.26, -0.56), q(0.4, -0.74)], 2, { w: 2.6 }), ln(IB.ellipse(x + 0.45 * u, y - 0.82 * u, 0.1 * u, 0.13 * u, 8), 3, { closed: true, w: 3 }),
        ln([q(-0.18, 0.22), q(0.18, 0.22)], 4, { w: 2.4, smooth: false, cost: 12 }), { hatch: front, color, gap: 7, seed: seed + 5 });
    } else if (kind === 'door') {
      const half = Math.max(0.62, ([...label].length * 34 * s * 0.5 + 14) / u), door = box(-0.42, -0.62, 0.42, 0.9), sign = box(-half, -1.4, half, -0.76);
      items.push(ln(door, 0, { closed: true, smooth: false }), ln(box(-0.3, -0.48, 0.3, 0.08), 1, { closed: true, smooth: false, w: 2.2, tone: 0.6 }), ln(IB.ellipse(x + 0.28 * u, y + 0.22 * u, 0.05 * u, 0.05 * u, 6), 2, { closed: true, w: 4, cost: 8 }),
        ln([q(-0.3, -0.76), q(-0.3, -0.62)], 3, { w: 2.2, smooth: false, cost: 8 }), ln([q(0.3, -0.76), q(0.3, -0.62)], 4, { w: 2.2, smooth: false, cost: 8 }), ln(sign, 5, { closed: true, smooth: false, w: 3 }),
        ln([q(-0.8, 0.92), q(0.8, 0.92)], 6, { smooth: false }), { hatch: door, color, gap: 7, alpha: 0.75, seed: seed + 7 }, { hatch: sign, color: P().mustard, gap: 6, alpha: 0.5, seed: seed + 8 });
      if (label) items.push({ text: label, x, y: y - 0.88 * u, px: 34 * s, align: 'center', seed: seed + 9 });
    } else if (kind === 'letter') {
      const page = box(-0.56, -0.8, 0.56, 0.8);
      items.push(ln(page, 0, { closed: true, smooth: false }));
      [-0.58, -0.42, -0.26, -0.1].forEach((b, i) => items.push(ln([q(-0.4, b), q(i === 3 ? 0.1 : 0.4, b)], 1 + i, { w: 2, tone: 0.6, smooth: false, cost: 10 })));
      [0.12, 0.3, 0.48, 0.64].forEach((b, i) => { const a = -0.42 + (i % 2) * 0.44; items.push(ln([q(a, b + 0.03), q(a + 0.08, b - 0.06), q(a + 0.14, b + 0.04), q(a + 0.22, b - 0.05), q(a + 0.3, b + 0.02)], 5 + i, { w: 2.4, cost: 10 })); });
      items.push({ hatch: page, color, gap: 9, alpha: 0.45, seed: seed + 9 });
    } else if (kind === 'virus') {
      const ball = IB.ellipse(x, y, 0.44 * u, 0.44 * u, 16);
      items.push(ln(ball, 0, { closed: true }));
      for (let i = 0; i < 8; i++) { const a = i * 45 + 20, k = polar(x, y, a, 0.72 * u); items.push(ln([polar(x, y, a, 0.44 * u), k], 1 + i * 2, { w: 2.6, smooth: false, cost: 10 }), ln(IB.ellipse(k[0], k[1], 0.08 * u, 0.08 * u, 6), 2 + i * 2, { closed: true, w: 2.6, cost: 10 })); }
      items.push({ hatch: ball, color, gap: 6, seed: seed + 17 }, ln(IB.ellipse(x - 0.12 * u, y - 0.08 * u, 0.08 * u, 0.08 * u, 6), 18, { closed: true, w: 2.4, cost: 8 }), ln(IB.ellipse(x + 0.16 * u, y + 0.14 * u, 0.06 * u, 0.06 * u, 6), 19, { closed: true, w: 2.4, cost: 8 }));
    } else if (kind === 'phone') {
      const body = box(-0.4, -0.78, 0.4, 0.78), screen = box(-0.3, -0.6, 0.3, 0.54);
      items.push(ln(body, 0, { closed: true }), ln(screen, 1, { closed: true, smooth: false, w: 2.4 }), ln(IB.ellipse(x, y + 0.66 * u, 0.05 * u, 0.05 * u, 6), 2, { closed: true, w: 3, cost: 8 }));
      [-0.44, -0.22, 0, 0.22].forEach((b, i) => items.push(ln([q(-0.2, b), q(i % 2 ? 0.06 : 0.18, b)], 3 + i, { w: 2.2, smooth: false, cost: 8 })));
      items.push({ hatch: screen, color, gap: 6, alpha: 0.6, seed: seed + 8 });
    } else if (kind === 'trophy') {
      const bowl = [q(-0.5, -0.74), q(0.5, -0.74), q(0.44, -0.3), q(0.16, 0.04), q(-0.16, 0.04), q(-0.44, -0.3)];
      items.push(ln(bowl, 0, { closed: true }), ln(IB.ellipse(x - 0.5 * u, y - 0.46 * u, 0.2 * u, 0.2 * u, 10, Math.PI * 0.5, Math.PI * 1.5), 1, { w: 2.8 }), ln(IB.ellipse(x + 0.5 * u, y - 0.46 * u, 0.2 * u, 0.2 * u, 10, -Math.PI * 0.5, Math.PI * 0.5), 2, { w: 2.8 }),
        ln([q(0, 0.04), q(0, 0.42)], 3, { w: 3.4, smooth: false, cost: 12 }), ln(box(-0.36, 0.42, 0.36, 0.64), 4, { closed: true, smooth: false }),
        { hatch: bowl, color, gap: 6, seed: seed + 5 }, { text: '1', x, y: y - 0.22 * u, px: 0.5 * u, align: 'center', seed: seed + 6 });
    }
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* musk4Causes(pg, [x, y], opts) — the four causes as a board round a compass: an IB.musk4Compass (r opts.r, 150) at [x, y] with its needle swung right, and a round slot for each cause at its four corners (opts.dx 520, opts.dy 200 from the centre; slot r 88): the number pressed in the slot's upper left (56 px) and the cause (IB.MUSK_TURN.causes) written under it (48 px). Slots in opts.done (indices, [0, 1]) are a solid ring with the cause's icon inside (gov, letter, virus, phone); slots in opts.faint are a light ring with the name only, faint (already told); the rest are dashed rings with the name (still to come). Window opts.at, opts.dur (default 4 s): the compass takes 0.32 of it, each slot a quarter of the rest. */
  IB.musk4Causes = (pg, [x, y], o = {}) => {
    const { r = 150, dx = 520, dy = 200, done = [0, 1], faint = [], seed = 2100 } = o, dur = o.dur || 4, win = { ...o, dur };
    const sub = (a, b) => (o.at == null ? {} : { at: o.at + dur * a, dur: dur * (b - a) });
    IB.musk4Compass(pg, [x, y, r], { from: -55, to: 75, seed: seed, ...sub(0, 0.32) });
    const kinds = ['gov', 'letter', 'virus', 'phone'], colors = [P().yellow, P().yellow, P().mint, P().sky];
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy], i) => {
      const cx = x + sx * dx, cy = y + sy * dy, R = 88, a = 0.32 + i * 0.17, b = a + 0.17, light = faint.includes(i), solid = done.includes(i);
      const items = [];
      if (solid || light) items.push({ pts: IB.ellipse(cx, cy, R, R, 22), closed: true, w: light ? 2.6 : 3.6, tone: light ? 0.4 : 0.9, seed: seed + 10 + i });
      else for (let k = 0; k < 14; k++) items.push({ pts: IB.ellipse(cx, cy, R, R, 4, (k / 14) * Math.PI * 2, ((k + 0.55) / 14) * Math.PI * 2), w: 3, tone: 0.7, seed: seed + 20 + i * 14 + k, cost: 8 });
      items.push({ text: String(i + 1), x: cx - R * 1.22, y: cy - R * 0.62, px: 56, align: 'center', tone: light ? 0.45 : 0.9, seed: seed + 80 + i },
        { text: IB.MUSK_TURN.causes[i], x: cx, y: cy + R + 64, px: 48, align: 'center', tone: light ? 0.45 : 0.9, seed: seed + 90 + i });
      IB.sketch(pg, items, { seed: seed + 10 + i, ...(o.at == null ? {} : { at: o.at + dur * a, dur: dur * 0.17 * (solid ? 0.45 : 1) }) });
      if (solid) IB.musk4Icon(pg, [cx, cy], kinds[i], { s: 0.82, color: colors[i], seed: seed + 100 + i * 30, ...(o.at == null ? {} : { at: o.at + dur * (a + 0.17 * 0.45), dur: dur * 0.17 * 0.55 }) });
    });
    return o.at == null ? 0 : o.at + dur;
  };

  /* musk4Post(pg, [x, y, w, h], opts) — a post on a social network as a card (top-left x, y): the card with its corners cut round, a round avatar hatched in opts.color (sky) and the poster's name (opts.name, 46 px) beside it, the post written in opts.px (50) lines (opts.text, a string or lines), and at its foot a heart hatched in opts.heart (lavender) with opts.likes written after it (48 px). Strokes in that order. */
  IB.musk4Post = (pg, [x, y, w, h], o = {}) => {
    const { name = '', text = '', likes = '', px = 50, color = P().sky, heart = P().lavender, seed = 1800 } = o, lines = Array.isArray(text) ? text : text ? [text] : [];
    const c = 22, card = [[x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c], [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c]];
    const av = IB.ellipse(x + 58, y + 58, 28, 28, 12);
    const hx = x + 62, hy = y + h - 50, hs = 1.9, hp = Array.from({ length: 24 }, (_, i) => { const t = (i / 24) * Math.PI * 2; return [hx + hs * 16 * Math.pow(Math.sin(t), 3), hy - hs * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; });
    const items = [
      { pts: card, closed: true, smooth: false, w: 3.4, seed },
      { pts: av, closed: true, w: 3, seed: seed + 1, cost: 40 },
      { hatch: av, color, gap: 5, seed: seed + 2 },
    ];
    if (name) items.push({ text: name, x: x + 104, y: y + 74, px: 46, seed: seed + 3 });
    lines.forEach((line, i) => items.push({ text: line, x: x + 40, y: y + 150 + i * px * 1.32, px, seed: seed + 4 + i }));
    if (likes) items.push({ pts: hp, closed: true, w: 3, seed: seed + 9, cost: 40 }, { hatch: hp, color: heart, gap: 4, seed: seed + 10 }, { text: likes, x: hx + 50, y: hy + 16, px: 48, seed: seed + 11 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* musk4Twin(pg, [x, y, w, h], opts) — a sketch (no numbers: a picture of the claim, not data) of posts and a value moving together: on a time line across the top band, opts.bursts (shares of w, [0.18, 0.46, 0.78]) bursts of spiky marks (posts that look like 'brain rot'), each a zigzag stroke; along the bottom a base line and a graphite value line that steps up just after each burst, then faint dashed guides from each burst down to its step, and the value line's rise hatched lightly under it in opts.color (mustard). Strokes: the two base lines, the bursts, the value line, the guides, the hatching. */
  IB.musk4Twin = (pg, [x, y, w, h], o = {}) => {
    const { bursts = [0.18, 0.46, 0.78], color = P().mustard, seed = 1900 } = o, top = y + h * 0.3, base = y + h;
    const items = [{ pts: [[x, top], [x + w, top]], w: 2.6, smooth: false, seed }, { pts: [[x, base], [x + w, base]], w: 3, smooth: false, seed: seed + 1 }];
    bursts.forEach((b, i) => {
      const bx = x + w * b, n = 9, zig = Array.from({ length: n * 2 + 1 }, (_, k) => [bx - 52 + (k * 104) / (n * 2), k % 2 ? top - h * (0.12 + 0.16 * MG.hash(seed + i, k)) : top]);
      items.push({ pts: zig, w: 2.6, smooth: false, seed: seed + 2 + i, cost: 60 });
    });
    const steps = [[x, base - h * 0.08]];
    let lvl = h * 0.08;
    bursts.forEach((b, i) => { const sx = x + w * b + 60; steps.push([sx, base - lvl]); lvl += h * (0.14 + 0.03 * i); steps.push([sx + 26, base - lvl]); });
    steps.push([x + w, base - lvl - h * 0.02]);
    items.push({ pts: steps, w: 4, smooth: false, seed: seed + 6 });
    bursts.forEach((b, i) => {
      const gx = x + w * b + 70;
      for (let yy = top + 14, k = 0; yy < steps[1 + i * 2][1] - 24; yy += 30, k++) items.push({ pts: [[gx, yy], [gx, yy + 14]], w: 2, tone: 0.45, smooth: false, seed: seed + 10 + i * 20 + k, cost: 6 });
    });
    items.push({ hatch: [...steps, [x + w, base], [x, base]], color, gap: 9, alpha: 0.55, seed: seed + 8 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* musk4Pedals(pg, [x, base], opts) — the two pedals of a car on a floor line at `base`, side by side about x: the wide brake on the left (lightly hatched in graphite) and the tall, narrow accelerator on the right (hatched in opts.color, mustard), each on its arm from a pivot above, and opts.labels ([brake, accelerator], 48 px) written under them. About 520 x 330 px at opts.s = 1. */
  IB.musk4Pedals = (pg, [x, b], o = {}) => {
    const { s = 1, color = P().mustard, labels = ['', ''], px = 48, seed = 2000 } = o, q = (dx, dy) => [x + dx * s, b + dy * s];
    const brake = [q(-250, -150), q(-90, -158), q(-84, -78), q(-246, -70)], gas = [q(90, -250), q(160, -254), q(172, -30), q(102, -26)];
    const items = [
      { pts: [q(-300, 0), q(300, 0)], w: 3, smooth: false, seed },
      { pts: [q(-170, -320), q(-168, -154)], w: 3.4, smooth: false, seed: seed + 1 },
      { pts: brake, closed: true, w: 3.6, smooth: false, seed: seed + 2 },
      { pts: [q(132, -330), q(126, -252)], w: 3.4, smooth: false, seed: seed + 3 },
      { pts: gas, closed: true, w: 3.6, smooth: false, seed: seed + 4 },
      { hatch: brake, color: IB.SHEET.lead, alpha: 0.3, gap: 8, seed: seed + 5 },
      { hatch: gas, color, gap: 6, seed: seed + 6 },
    ];
    [-0.4, 0, 0.4].forEach((k, i) => items.push({ pts: [q(110 + 10 + k * 40, -200 + i * 60), q(150 + k * 30, -205 + i * 60)], w: 2.2, tone: 0.6, smooth: false, seed: seed + 7 + i, cost: 8 }));
    if (labels[0]) items.push({ text: labels[0], x: x - 168 * s, y: b + px * 1.2, px, align: 'center', seed: seed + 10 });
    if (labels[1]) items.push({ text: labels[1], x: x + 132 * s, y: b + px * 1.2, px, align: 'center', seed: seed + 11 });
    return IB.sketch(pg, items, { seed, ...o });
  };
})(window);
