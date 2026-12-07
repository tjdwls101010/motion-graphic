/* musk-7.js — the facts and the explaining pictures of the seventh chapter of the "Elon Musk's endgame" lecture, told as two scenes (lecture/musk-quasi-infinite-economy, lecture/musk-humans-marginal), drawn in pencil on paper: working back from a future (a timeline with a flag and a dashed arrow home), a humanoid robot and a crowd of them, bits on a screen, an atom, the sign of the infinite, two overlapping fields with their overlap coloured, a company as a box and an umbrella (musk-quasi-infinite-economy), and for musk-humans-marginal a chimpanzee's head, a heart, a steering wheel, and people pushed to the margin of a large circle. Needs ink.js, time.js, pencil.js and props/musk-6.js (IB.muskDashes). */
(function (g) {
  const MG = g.MG, IB = g.IB;
  const P = () => IB.SHEET.pencil;
  // a closed outline round [cx, cy], radii rx, ry, turned by rot (radians)
  const oval = (cx, cy, rx, ry, rot = 0, n = 24) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, x = Math.cos(a) * rx, y = Math.sin(a) * ry; return [cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]; });

  /* MUSK_FUTURE — the source's section "🤖그가 파는 미래에서 인간은 주변으로 밀려난다" (The Ezra Klein Show, "Elon Musk's Endgame"). Klein: Musk works backward from a possible future, and to justify today's valuations he has to sell a different future, not the world already built. In an interview with The Economist, asked what his companies will do in ten years and how they will make money, Musk said the economy can be seen as digital intelligence and physical intelligence; for intelligence to act on the physical world it needs humanoid robots, "a great many bots", and intelligence moves from appearing only digitally to "shaping atoms"; the economy being the production of goods and the provision of services, a vast number of robots with vast digital intelligence makes a "quasi-infinite economy", and the future becomes very different from the past. Klein reads this as the present promise of "Musk Industries": not that Musk personally will dominate AI, but that his complex of companies will bring AI from bits into atoms and dominate where AI and robots meet; whether it will come true is unknown. Slobodian: it needs vast synergies between adjacent technologies, and one engine of this year's rise in his wealth was progress in gathering a vertically integrated Musk Industries under one name: xAI absorbed X and then SpaceX absorbed xAI (recently), and Musk now openly calls for Tesla and SpaceX to merge — the largest merger in history if it happens, bringing the part that handles atoms (as humanoid robots) and the part that handles AI under SpaceX's umbrella. In the same interview, over a frame of just 5-10 years, Musk said it would be vanity to think he would control a super-genius AI far smarter than himself; asked whether he is sure humans will no longer hold control in ten years, he said it is unlikely they will; if the gap between AI and humans grows far larger than that between humans and chimpanzees, it is hard to imagine the chimpanzees in charge; so what matters most for AI safety is that AI be maximally truth-seeking and curious, and then it will look after humanity. Klein spells out that world: within ten years money disappears, humans lose control of the whole world, and Musk himself no longer actually controls his own companies. Slobodian: a very hard future to sell — it is very hard to build consent and legitimacy on a goal of being marginalised, if not subordinated, economically and civilisationally, to a superintelligence. */
  IB.MUSK_FUTURE = {
    horizon: 10, controlYears: '5–10년',
    quotes: { bots: '아주 많은 봇', atoms: '원자를 빚는', economy: '준무한(quasi-infinite) 경제' },
    economy: ['디지털 지능', '물리적 지능'], made: ['재화의 생산', '서비스의 제공'],
    merger: { absorbed: [['xAI', 'X'], ['스페이스X', 'xAI']], asked: ['테슬라', '스페이스X'] },
    klein: ['돈이 사라지고', '인간이 세계 전체의 통제권을 잃고', '머스크조차 자기 회사를 통제하지 못한다'],
  };

  /* muskBackcast(pg, [x0, x1, y], opts) — working back from the future: a timeline arrow from x0 to x1 at y, a flag planted at its far end hatched in opts.color (mustard), opts.labels [near, far] written under its ends (opts.px 48), then a dashed arrow that arcs back over the line from the flag to the near end (opts.arc px high, 170). Window opts.at, opts.dur (default 2.4 s): line 0.25, flag 0.2, words 0.2, the arc back the rest. */
  IB.muskBackcast = (pg, [x0, x1, y], o = {}) => {
    const { color = P().mustard, labels = ['지금', '미래'], px = 48, arc = 170, seed = 1900 } = o, dur = o.dur || 2.4;
    const w = (a, b) => (o.at == null ? {} : { at: o.at + dur * a, dur: dur * (b - a) });
    IB.pencilArrow(pg, [x0, y], [x1, y], { head: 24, w: 4, seed, ...w(0, 0.25) });
    const fx = x1 - 30, top = y - 150, cloth = [[fx + 2, top], [fx + 70, top + 8], [fx + 64, top + 34], [fx + 74, top + 60], [fx + 2, top + 52]];
    IB.sketch(pg, [{ pts: [[fx, y - 4], [fx + 1, top]], w: 3.6, smooth: false, seed: seed + 1 }, { pts: cloth, closed: true, smooth: false, w: 3, seed: seed + 2 }, { hatch: cloth, color, gap: 6, seed: seed + 3 }], { seed: seed + 1, ...w(0.25, 0.45) });
    IB.sketch(pg, [{ text: labels[0], x: x0, y: y + px * 1.2, px, seed: seed + 4 }, { text: labels[1], x: fx, y: y + px * 1.2, px, align: 'center', seed: seed + 5 }], { seed: seed + 4, ...w(0.45, 0.65) });
    const n = 24, path = Array.from({ length: n + 1 }, (_, i) => { const v = i / n; return [fx - 20 - (fx - 20 - x0 - 30) * v, y - 30 - Math.sin(v * Math.PI) * arc]; });
    IB.muskDashes(pg, path, { dash: 22, every: 38, w: 3.6, ...w(0.65, 0.95), seed: seed + 6 });
    const e = path[n], d = path[n - 1], a = Math.atan2(e[1] - d[1], e[0] - d[0]);
    IB.sketch(pg, [{ pts: [[e[0] - Math.cos(a - 0.5) * 24, e[1] - Math.sin(a - 0.5) * 24], e, [e[0] - Math.cos(a + 0.5) * 24, e[1] - Math.sin(a + 0.5) * 24]], w: 3.6, smooth: false, seed: seed + 7 }], { seed: seed + 7, ...w(0.95, 1) });
    return o.at == null ? 0 : o.at + dur;
  };

  /* muskBot(pg, [x, y], opts) — a humanoid robot standing with its feet at y, centred on x, about 120 x 260 px at opts.s 1: a round helmet with a visor, a neck, a boxy chest with a panel, arms with clamp hands, legs; the visor and chest hatched in opts.color (sky). Strokes: helmet, visor, body, arms, legs, colour. */
  IB.muskBot = (pg, [x, y], o = {}) => {
    const { s = 1, color = P().sky, seed = 1940 } = o, q = (a, b) => [x + a * s, y + b * s];
    const chest = [q(-42, -170), q(42, -170), q(38, -95), q(-38, -95)], visor = [q(-26, -224), q(26, -224), q(22, -204), q(-22, -204)];
    const items = [
      { pts: IB.ellipse(x, y - 216 * s, 36 * s, 38 * s, 16), closed: true, w: 3.4, seed },
      { pts: visor, closed: true, smooth: false, w: 2.8, seed: seed + 1, cost: 40 },
      { pts: [q(-8, -178), q(-8, -170)], w: 2.6, smooth: false, seed: seed + 2, cost: 10 },
      { pts: chest, closed: true, smooth: false, w: 3.2, seed: seed + 3 },
      { pts: IB.rect(x - 14 * s, y - 150 * s, 28 * s, 22 * s), closed: true, smooth: false, w: 2.4, seed: seed + 4, cost: 20 },
      { pts: [q(-42, -164), q(-58, -120), q(-56, -84), q(-48, -76)], w: 3, seed: seed + 5 },
      { pts: [q(42, -164), q(58, -120), q(56, -84), q(48, -76)], w: 3, seed: seed + 6 },
      { pts: [q(-24, -95), q(-26, -48), q(-24, 0), q(-40, 0)], w: 3.2, smooth: false, seed: seed + 7 },
      { pts: [q(24, -95), q(26, -48), q(24, 0), q(40, 0)], w: 3.2, smooth: false, seed: seed + 8 },
      { hatch: visor, color: IB.SHEET.lead, gap: 4, alpha: 0.5, seed: seed + 9, cost: 20 },
      { hatch: chest, color, gap: 7, seed: seed + 10 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskBotCrowd(pg, [x, y, w], opts) — a great many robots: opts.n (12) small robot outlines in a row from x to x + w with their feet at y, each smaller and lighter going back to the right (perspective), every one a single stroke (helmet, body and legs in one line) plus its chest hatched in opts.color (sky), drawn quickly one after another. */
  IB.muskBotCrowd = (pg, [x, y, w], o = {}) => {
    const { n = 12, color = P().sky, seed = 1960 } = o, items = [], hatches = [];
    for (let i = 0; i < n; i++) {
      const k = 1 - (i / n) * 0.55, bx = x + w * (1 - Math.pow(1 - i / n, 1.4)) , s = 0.55 * k, by = y - (1 - k) * 60, q = (a, b) => [bx + a * s, by + b * s];
      const head = IB.ellipse(bx, by - 216 * s, 34 * s, 36 * s, 10, Math.PI * 0.5, Math.PI * 2.5);
      items.push({ pts: [...head, q(-8, -178), q(-40, -170), q(-36, -95), q(-24, -95), q(-24, 0), q(-6, 0), q(0, -90), q(6, 0), q(24, 0), q(24, -95), q(36, -95), q(40, -170), q(8, -178)], w: 2.6, tone: 0.5 + 0.45 * k, smooth: false, seed: seed + i, cost: 30 });
      hatches.push({ hatch: [q(-38, -168), q(38, -168), q(34, -98), q(-34, -98)], color, gap: 6, alpha: 0.4 + 0.5 * k, seed: seed + 40 + i, cost: 8 });
    }
    return IB.sketch(pg, [...items, ...hatches], { seed, lift: 0, ...o });
  };

  /* muskBits(pg, [x, y, w, h], opts) — intelligence that lives only in bits: a screen (top-left x, y) on a short stand, rows of 0s and 1s written in it (opts.rows 3, opts.px 40) and its glass hatched lightly in opts.color (sky). */
  IB.muskBits = (pg, [x, y, w, h], o = {}) => {
    const { color = P().sky, rows = 3, px = 40, seed = 1990 } = o, glass = IB.rect(x, y, w, h);
    const items = [
      { pts: glass, closed: true, smooth: false, w: 3.6, seed },
      { pts: [[x + w / 2, y + h], [x + w / 2, y + h + 34], [x + w * 0.3, y + h + 40], [x + w * 0.7, y + h + 40]], w: 3, smooth: false, seed: seed + 1, cost: 40 },
      { hatch: glass, color, gap: 10, alpha: 0.35, seed: seed + 2, cost: 40 },
    ];
    const cols = Math.max(3, Math.floor((w - 30) / (px * 0.75)));
    for (let r = 0; r < rows; r++) items.push({ text: Array.from({ length: cols }, (_, c) => (MG.hash(seed + r, c) > 0.5 ? '1' : '0')).join(' '), x: x + w / 2, y: y + (h / (rows + 1)) * (r + 1) + px * 0.34, px, align: 'center', seed: seed + 10 + r });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskAtom(pg, [x, y], opts) — an atom: three orbits (ellipses opts.r px long, 110, turned 60 degrees apart) drawn round a nucleus hatched dense in opts.color (mustard), with a dot of an electron on each orbit. */
  IB.muskAtom = (pg, [x, y], o = {}) => {
    const { r = 110, color = P().mustard, seed = 2010 } = o, items = [];
    [0, Math.PI / 3, -Math.PI / 3].forEach((rot, i) => items.push({ pts: oval(x, y, r, r * 0.34, rot), closed: true, w: 3, seed: seed + i }));
    const core = IB.ellipse(x, y, r * 0.16, r * 0.16, 12);
    items.push({ pts: core, closed: true, w: 3, seed: seed + 3, cost: 30 }, { hatch: core, color, gap: 4, cross: true, seed: seed + 4, cost: 20 });
    [0, Math.PI / 3, -Math.PI / 3].forEach((rot, i) => { const a = 0.9 + i * 2.1, ex = Math.cos(a) * r, ey = Math.sin(a) * r * 0.34, px = x + ex * Math.cos(rot) - ey * Math.sin(rot), py = y + ex * Math.sin(rot) + ey * Math.cos(rot); items.push({ pts: IB.ellipse(px, py, 7, 7, 8), closed: true, w: 5, seed: seed + 10 + i, cost: 12 }); });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskInfinity(pg, [x, y], opts) — the sign of the infinite drawn large: a lemniscate opts.w wide (420) centred on [x, y], gone over twice in heavy graphite (the second pass a hair off), its two loops hatched in opts.color (yellow). */
  IB.muskInfinity = (pg, [x, y], o = {}) => {
    const { w = 420, color = P().yellow, seed = 2030 } = o, a = w / 2, n = 48;
    const loop = (dx, dy) => Array.from({ length: n + 1 }, (_, i) => { const t = (i / n) * Math.PI * 2, d = 1 + Math.sin(t) ** 2; return [x + dx + (a * Math.cos(t)) / d, y + dy + (a * Math.sin(t) * Math.cos(t)) / d * 1.25]; });
    const half = (sgn) => Array.from({ length: 25 }, (_, i) => { const t = (sgn > 0 ? -Math.PI / 2 : Math.PI / 2) + (i / 24) * Math.PI, d = 1 + Math.sin(t) ** 2; return [x + (a * Math.cos(t)) / d, y + (a * Math.sin(t) * Math.cos(t)) / d * 1.25]; });
    return IB.sketch(pg, [
      { pts: loop(0, 0), w: 6.5, seed },
      { pts: loop(2.5, 1.5), w: 3.5, tone: 0.6, seed: seed + 1 },
      { hatch: half(1), color, gap: 7, seed: seed + 2 },
      { hatch: half(-1), color, gap: 7, seed: seed + 3 },
    ], { seed, ...o });
  };

  /* muskVenn(pg, [cx, cy], opts) — two fields that overlap: circles of radius opts.r (240) whose centres stand opts.d (300) apart about [cx, cy], opts.names [left, right] written inside each away from the overlap (opts.px 60), then the overlap hatched dense in opts.color (mustard) and opts.label written under it below the circles (opts.lpx 48). */
  IB.muskVenn = (pg, [cx, cy], o = {}) => {
    const { r = 240, d = 300, names = ['AI', '로봇'], color = P().mustard, label = '', px = 60, lpx = 48, seed = 2050 } = o;
    const L = [cx - d / 2, cy], Rr = [cx + d / 2, cy], lens = [];
    const h = Math.acos(d / 2 / r);
    for (let i = 0; i <= 16; i++) { const a = -h + (2 * h * i) / 16; lens.push([L[0] + Math.cos(a) * r, L[1] + Math.sin(a) * r]); }
    for (let i = 0; i <= 16; i++) { const a = Math.PI + h - (2 * h * i) / 16; lens.push([Rr[0] + Math.cos(a) * r, Rr[1] + Math.sin(a) * r]); }
    const items = [
      { pts: IB.ellipse(L[0], L[1], r, r, 30), closed: true, w: 3.6, seed },
      { pts: IB.ellipse(Rr[0], Rr[1], r, r, 30), closed: true, w: 3.6, seed: seed + 1 },
      { text: names[0], x: L[0] - r * 0.4, y: cy + px * 0.34, px, align: 'center', seed: seed + 2 },
      { text: names[1], x: Rr[0] + r * 0.4, y: cy + px * 0.34, px, align: 'center', seed: seed + 3 },
      { hatch: lens, color, gap: 6, cross: true, seed: seed + 4 },
    ];
    if (label) items.push({ text: label, x: cx, y: cy + r + lpx * 1.3, px: lpx, align: 'center', seed: seed + 5 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskCoBox(pg, [x, y, w, h], opts) — a company as a box with rounded corners (top-left x, y), its name written at its top left inside (opts.px 52), the box hatched lightly in opts.color when given; opts.dashed walks it in dashes (IB.muskDashes) over the first half of the window: a company not yet joined. */
  IB.muskCoBox = (pg, [x, y, w, h], o = {}) => {
    const { name = '', color = null, px = 52, dashed = false, seed = 2070 } = o, k = Math.min(28, w * 0.12, h * 0.12);
    const box = [[x + k, y], [x + w - k, y], [x + w - k * 0.3, y + k * 0.3], [x + w, y + k], [x + w, y + h - k], [x + w - k * 0.3, y + h - k * 0.3], [x + w - k, y + h], [x + k, y + h], [x + k * 0.3, y + h - k * 0.3], [x, y + h - k], [x, y + k], [x + k * 0.3, y + k * 0.3]];
    const items = [], dur = o.dur || 1, rest = { seed, ...o, ...(o.at == null ? {} : dashed ? { at: o.at + dur * 0.5, dur: dur * 0.5 } : {}) };
    if (dashed) IB.muskDashes(pg, [...box, box[0]], { w: 3.2, seed: seed + 20, ...(o.at == null ? {} : { at: o.at, dur: dur * 0.5 }) });
    else items.push({ pts: box, closed: true, smooth: false, w: 3.6, seed });
    if (color) items.push({ hatch: box, color, gap: 9, alpha: 0.4, seed: seed + 1 });
    if (name) items.push({ text: name, x: x + 22, y: y + px * 1.15, px, seed: seed + 2 });
    return items.length ? IB.sketch(pg, items, rest) : (o.at == null ? 0 : o.at + dur);
  };

  /* muskUmbrella(pg, [x, y, w], opts) — an open umbrella whose canopy spans x..x + w with its top at y: the canopy's scalloped rim and its ribs, the canopy opts.rise of w tall (0.32), the shaft down from its peak to a hooked handle (opts.shaft px, 0.5 w), the canopy hatched in opts.color (lavender) and opts.label written on it (opts.px 56). Strokes: canopy, ribs, shaft, colour, word. */
  IB.muskUmbrella = (pg, [x, y, w], o = {}) => {
    const { color = P().lavender, label = '', px = 56, shaft = w * 0.5, rise = 0.32, seed = 2090 } = o, cx = x + w / 2, hgt = w * rise, base = y + hgt;
    const dome = Array.from({ length: 25 }, (_, i) => { const a = Math.PI + (i / 24) * Math.PI; return [cx + Math.cos(a) * w / 2, base + Math.sin(a) * hgt]; });
    const ribs = 4, rim = [];
    for (let i = 0; i < ribs; i++) for (let j = 0; j <= 8; j++) { const v = (i + j / 8) / ribs; rim.push([x + w * v, base - Math.sin((j / 8) * Math.PI) * hgt * 0.16]); }
    const items = [{ pts: [...dome, ...rim.slice().reverse()], closed: true, w: 3.6, seed }];
    for (let i = 1; i < ribs; i++) items.push({ pts: [[cx, y], [cx + (x + (w * i) / ribs - cx) * 0.6, y + hgt * 0.45], [x + (w * i) / ribs, base]], w: 2.4, tone: 0.7, seed: seed + i, cost: 40 });
    items.push({ pts: [[cx, y - 18], [cx, y]], w: 3.4, smooth: false, seed: seed + 8, cost: 10 }, { pts: [[cx, base - 6], [cx, base + shaft], [cx - 8, base + shaft + 26], [cx - 30, base + shaft + 26], [cx - 36, base + shaft + 8]], w: 4, seed: seed + 9 });
    items.push({ hatch: [...dome, ...rim.slice().reverse()], color, gap: 8, alpha: 0.7, seed: seed + 10 });
    if (label) items.push({ text: label, x: cx, y: base - hgt * 0.38 + px * 0.34, px, align: 'center', seed: seed + 11 });
    return IB.sketch(pg, items, { seed, ...o });
  };


  /* muskChimp(pg, [x, y], opts) — a chimpanzee's head as a doodle centred on [x, y] (opts.r, 54): a round head with large round ears, a wide muzzle in its lower half, two dot eyes under a brow line, nostrils and a mouth; the muzzle hatched lightly in opts.color (mustard). Not a likeness of anyone. */
  IB.muskChimp = (pg, [x, y], o = {}) => {
    const { r = 54, color = P().mustard, seed = 2110 } = o, muzzle = IB.ellipse(x, y + r * 0.38, r * 0.62, r * 0.42, 16);
    const items = [
      { pts: IB.ellipse(x, y, r, r * 0.96, 18), closed: true, w: 3.4, seed },
      { pts: IB.ellipse(x - r * 1.08, y + r * 0.02, r * 0.28, r * 0.34, 10, Math.PI * 0.35, Math.PI * 1.65), w: 3, seed: seed + 1, cost: 30 },
      { pts: IB.ellipse(x + r * 1.08, y + r * 0.02, r * 0.28, r * 0.34, 10, -Math.PI * 0.65, Math.PI * 0.65), w: 3, seed: seed + 2, cost: 30 },
      { pts: muzzle, closed: true, w: 3, seed: seed + 3 },
      { pts: [[x - r * 0.5, y - r * 0.2], [x - r * 0.15, y - r * 0.3], [x + r * 0.15, y - r * 0.3], [x + r * 0.5, y - r * 0.2]], w: 3, seed: seed + 4, cost: 20 },
      { pts: IB.ellipse(x - r * 0.26, y - r * 0.08, 4, 4, 6), closed: true, w: 6, seed: seed + 5, cost: 8 },
      { pts: IB.ellipse(x + r * 0.26, y - r * 0.08, 4, 4, 6), closed: true, w: 6, seed: seed + 6, cost: 8 },
      { pts: [[x - r * 0.3, y + r * 0.56], [x, y + r * 0.62], [x + r * 0.3, y + r * 0.56]], w: 2.8, seed: seed + 7, cost: 16 },
      { hatch: muzzle, color, gap: 7, alpha: 0.6, seed: seed + 8 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskHeart(pg, [x, y], opts) — a heart centred on [x, y], opts.s (1: about 120 px wide), outlined and hatched in opts.color (lavender). */
  IB.muskHeart = (pg, [x, y], o = {}) => {
    const { s = 1, color = P().lavender, seed = 2130 } = o, pts = Array.from({ length: 33 }, (_, i) => { const t = (i / 32) * Math.PI * 2; return [x + 3.6 * s * 16 * Math.sin(t) ** 3, y - 3.6 * s * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; });
    return IB.sketch(pg, [{ pts, closed: true, w: 3.6, seed }, { hatch: pts, color, gap: 6, seed: seed + 1 }], { seed, ...o });
  };

  /* muskWheel(pg, [x, y], opts) — a steering wheel centred on [x, y] (opts.r, 80): the rim drawn twice for its thickness, a hub and three spokes, the rim hatched lightly in opts.color (sky): who is in control. */
  IB.muskWheel = (pg, [x, y], o = {}) => {
    const { r = 80, color = P().sky, seed = 2150 } = o, outer = IB.ellipse(x, y, r, r, 24), inner = IB.ellipse(x, y, r * 0.82, r * 0.82, 24);
    const items = [{ pts: outer, closed: true, w: 3.6, seed }, { pts: inner, closed: true, w: 2.8, seed: seed + 1 }, { pts: IB.ellipse(x, y, r * 0.2, r * 0.2, 12), closed: true, w: 3.2, seed: seed + 2, cost: 30 }];
    [Math.PI, 0, Math.PI / 2].forEach((a, i) => items.push({ pts: [[x + Math.cos(a) * r * 0.2, y + Math.sin(a) * r * 0.2], [x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82]], w: 3.2, smooth: false, seed: seed + 3 + i, cost: 20 }));
    items.push({ hatch: [...outer, ...inner.slice().reverse()], color, gap: 6, alpha: 0.6, seed: seed + 6 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskMargin(pg, [cx, cy, r], opts) — people pushed to the margin: a large circle of radius r hatched in opts.color (lavender) with opts.label written in its middle (opts.px 60), a dashed ring further out (1.55 r), and opts.n (7) small doodled people (a head and shoulders in one stroke) standing on that ring, each with a short arrow out from the circle toward them. Strokes: circle, colour, word, ring, people, arrows (n x 2 + 4). */
  IB.muskMargin = (pg, [cx, cy, r], o = {}) => {
    const { color = P().lavender, label = '', px = 60, n = 7, seed = 2170 } = o, R = r * 1.55, items = [];
    const core = IB.ellipse(cx, cy, r, r, 30);
    items.push({ pts: core, closed: true, w: 4, seed }, { hatch: core, color, gap: 9, alpha: 0.6, seed: seed + 1 });
    if (label) items.push({ text: label, x: cx, y: cy + px * 0.34, px, align: 'center', seed: seed + 2 });
    items.push({ pts: IB.ellipse(cx, cy, R, R, 40), closed: true, w: 2.2, tone: 0.35, seed: seed + 10 });
    for (let i = 0; i < n; i++) {
      // one stroke a person: left shoulder, up the neck, round the head, back down, right shoulder
      const a = -Math.PI / 2 + ((i + 0.5) / n) * Math.PI * 2, px0 = cx + Math.cos(a) * R, py0 = cy + Math.sin(a) * R;
      const head = IB.ellipse(px0, py0 - 24, 13, 13, 12, Math.PI / 2, Math.PI * 2.5);
      items.push({ pts: [[px0 - 22, py0 + 16], [px0 - 12, py0 - 4], ...head, [px0 + 12, py0 - 4], [px0 + 22, py0 + 16]], w: 3, seed: seed + 60 + i, cost: 20 });
    }
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + ((i + 0.5) / n) * Math.PI * 2, s0 = r * 1.06, s1 = R - 50, ca = Math.cos(a), sa = Math.sin(a), e = [cx + ca * s1, cy + sa * s1];
      items.push({ pts: [[cx + ca * s0, cy + sa * s0], e, [e[0] - ca * 14 - sa * 9, e[1] - sa * 14 + ca * 9], e, [e[0] - ca * 14 + sa * 9, e[1] - sa * 14 - ca * 9]], w: 2.6, smooth: false, seed: seed + 80 + i, cost: 12 });
    }
    return IB.sketch(pg, items, { seed, ...o });
  };
})(window);
