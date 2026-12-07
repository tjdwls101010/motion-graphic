/* musk-10.js — the words and the explaining pictures of the tenth chapter of the "Elon Musk's endgame" lecture, told in two scenes (lecture/musk-posthuman-transition and lecture/musk-empathy-bug), drawn in pencil on paper: a classical column with a chipped capital and a crack (Western civilisation as Musk describes it), a virus, two dials turned together (reason and the limbic instinct), a span bridged in its middle (a transition handed on), two steps with a chip above a head (our place under a superintelligence), two strands merging into one, an open padlock (a security hole), a bug, a page of core code with numbered lines, a short leap over a gap, a row of game pawns (one player, the rest blank non-player pieces) and a few question cards. Each is one IB.sketch: outlines, then coloured pencil, then words. Needs ink.js, time.js and pencil.js. */
(function (g) {
  const MG = g.MG, IB = g.IB;
  const P = () => IB.SHEET.pencil;

  /* MUSK_EMPATHY — the source's sections "머스크는 자신을 인류 역사를 포스트휴먼에게 넘기는 과도기로 여긴다", "공감을 서구 문명의 버그로 보면 사회질서는 프로그래밍 문제가 된다" and "아파르트헤이트 사회에는 NPC와 플레이어가 있었다". quote: what Musk said on Joe Rogan's show, word for word as the source gives it (the block quote), split into the lines it is written in; rogan: the phrase the source puts in quotation marks; years: "지난 250년간, 적어도 미국에서는 분명히"; legacy: the five ideas every political thinker had to grapple with in those years, in the source's order. */
  IB.MUSK_EMPATHY = {
    quote: ['“서구 문명의 근본적인 약점은 공감이다.', '공감 익스플로잇, 서구 문명의 버그인', '공감 반응 말이다. 공감은 좋은 것이지만', '곰곰이 따져 봐야지, 로봇처럼', '프로그래밍되어서는 안 된다.”'],
    rogan: '문명적 자살 공감',
    years: 250,
    legacy: ['민주주의', '인민주권', '인민에 대한 돌봄', '정치적으로 확장된 공감', '대등한 동료의 공동체'],
  };

  /* civColumn(pg, [x, base], opts) — a classical column standing on `base`, opts.h tall (460): a two-step plinth, a shaft narrowing a little upward with three flutes, an Ionic capital (a flared neck, a slab with a curl at each end) whose right corner has broken off, and a crack running down from the break; the shaft hatched lightly in opts.color (yellow). Strokes: plinth, shaft, capital, flutes, crack, colour. */
  IB.civColumn = (pg, [x, b], o = {}) => {
    const { h = 460, color = P().yellow, seed = 1600 } = o, w = h * 0.24, top = b - h;
    const p0 = b - h * 0.06, p1 = p0 - h * 0.045, c0 = top + h * 0.17, c1 = top + h * 0.09;
    const plinth = IB.rect(x - w * 0.8, p0, w * 1.6, b - p0), torus = IB.rect(x - w * 0.64, p1, w * 1.28, p0 - p1);
    const shaft = [[x - w / 2, p1], [x - w * 0.44, c0], [x + w * 0.44, c0], [x + w / 2, p1]];
    // the slab, its right corner broken off in a jagged line
    const slab = [[x - w * 0.86, c1], [x - w * 0.86, top + h * 0.03], [x + w * 0.42, top + h * 0.03], [x + w * 0.5, top + h * 0.06], [x + w * 0.62, top + h * 0.05], [x + w * 0.7, c1 - 2]];
    const crack = [[x + w * 0.3, c0 + 4], [x + w * 0.18, c0 + h * 0.1], [x + w * 0.28, c0 + h * 0.17], [x + w * 0.12, c0 + h * 0.3]];
    const items = [
      { pts: plinth, closed: true, smooth: false, w: 3.4, seed },
      { pts: torus, closed: true, smooth: false, w: 3, seed: seed + 1 },
      { pts: shaft, smooth: false, w: 3.6, seed: seed + 2 },
      { pts: [[x - w * 0.44, c0], [x - w * 0.6, c1], [x + w * 0.6, c1], [x + w * 0.44, c0]], smooth: false, w: 3, seed: seed + 3 },
      { pts: slab, smooth: false, w: 3.4, seed: seed + 4 },
      { pts: Array.from({ length: 16 }, (_, i) => { const a = i * 0.7, r = h * 0.034 * (1 - i / 20); return [x - w * 0.74 + Math.cos(a) * r, top + h * 0.064 + Math.sin(a) * r]; }), w: 2.6, seed: seed + 5, cost: 30 },
    ];
    [-0.2, 0, 0.2].forEach((k, i) => items.push({ pts: [[x + w * k * 1.05, p1 - 6], [x + w * k, c0 + 6]], w: 2, tone: 0.45, smooth: false, seed: seed + 6 + i, cost: 30 }));
    items.push({ pts: crack, w: 2.6, smooth: false, seed: seed + 9, cost: 30 },
      { pts: [[x + w * 0.64, top + h * 0.11], [x + w * 0.72, top + h * 0.13]], w: 2.4, smooth: false, seed: seed + 10, cost: 10 },
      { hatch: shaft, color, gap: 9, alpha: 0.5, seed: seed + 11 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* wokeVirus(pg, [x, y], opts) — a virus centred on [x, y]: a lumpy round body of radius opts.r (60) with eight spikes, each ending in a short cross bar, the body hatched in opts.color (mint). Strokes: body, spikes, colour. */
  IB.wokeVirus = (pg, [x, y], o = {}) => {
    const { r = 60, color = P().mint, seed = 1640 } = o;
    const body = Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2, k = 1 + 0.06 * Math.sin(a * 4 + 1); return [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k]; });
    const items = [{ pts: body, closed: true, w: 3.4, seed }];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.3, c = Math.cos(a), s = Math.sin(a), t = [x + c * r * 1.5, y + s * r * 1.5];
      items.push({ pts: [[x + c * r, y + s * r], t, [t[0] - s * r * 0.14, t[1] + c * r * 0.14], [t[0] + s * r * 0.14, t[1] - c * r * 0.14]], w: 2.8, smooth: false, seed: seed + 1 + i, cost: 24 });
    }
    items.push({ hatch: body, color, gap: 7, seed: seed + 10 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* twoDials(pg, [x, y], opts) — two knobs side by side, centred on [x - gap/2, y] and [x + gap/2, y] (opts.gap 380, opts.r 74): each a ring with five ticks over its top, a pointer turned to opts.turn[k] (radians from straight up; [-0.6, 0.7]) and a hub hatched in opts.colors[k] (yellow, lavender), and opts.labels[k] written under it (opts.px 48). Strokes: the left dial, the right dial, the labels. */
  IB.twoDials = (pg, [x, y], o = {}) => {
    const { gap = 380, r = 74, turn = [-0.6, 0.7], colors = [P().yellow, P().mustard], labels = ['', ''], px = 48, seed = 1660 } = o, items = [];
    [0, 1].forEach((k) => {
      const cx = x + (k ? gap / 2 : -gap / 2), hub = IB.ellipse(cx, y, r * 0.36, r * 0.36, 12), s = seed + k * 20, a = turn[k];
      items.push({ pts: IB.ellipse(cx, y, r, r, 22), closed: true, w: 3.4, seed: s }, { pts: hub, closed: true, w: 3, seed: s + 1 });
      [-1, -0.5, 0, 0.5, 1].forEach((v, i) => { const ta = v * 1.05 - Math.PI / 2; items.push({ pts: [[cx + Math.cos(ta) * r * 1.14, y + Math.sin(ta) * r * 1.14], [cx + Math.cos(ta) * r * 1.32, y + Math.sin(ta) * r * 1.32]], w: 2.6, smooth: false, seed: s + 2 + i, cost: 10 }); });
      items.push({ pts: [[cx, y], [cx + Math.sin(a) * r * 0.86, y - Math.cos(a) * r * 0.86]], w: 4.4, smooth: false, seed: s + 8, cost: 24 }, { hatch: hub, color: colors[k], gap: 5, seed: s + 9 });
    });
    labels.forEach((l, k) => l && items.push({ text: l, x: x + (k ? gap / 2 : -gap / 2), y: y + r + px * 1.5, px, align: 'center', seed: seed + 50 + k }));
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* handoffSpan(pg, [x0, x1, y], opts) — one history handed on to another: a road from x0 to x1 at height y ending in an arrowhead, its middle third a bridge over a gap (the gap's two walls dropping 110 px, an arch under the deck from wall to wall, a rail with posts over it), the bridge hatched in opts.color (lavender); opts.from written under its left end, opts.to under its right end and opts.mid over the bridge (opts.px 48). Strokes: the road and the gap, the bridge, its colour, the words. */
  IB.handoffSpan = (pg, [x0, x1, y], o = {}) => {
    const { color = P().lavender, from = '', to = '', mid = '', px = 48, seed = 1700 } = o, L = x1 - x0, a = x0 + L * 0.36, b = x0 + L * 0.64, d = 110;
    const arch = Array.from({ length: 13 }, (_, i) => { const v = i / 12; return [a + (b - a) * v, y + d - Math.sin(v * Math.PI) * (d - 16)]; });
    const items = [
      { pts: [[x0, y], [a, y], [a + 3, y + d * 0.5], [a - 4, y + d]], w: 3.6, smooth: false, seed },
      { pts: [[x1 - 4, y], [b, y], [b - 3, y + d * 0.5], [b + 5, y + d]], w: 3.6, smooth: false, seed: seed + 1 },
      { pts: [[x1 - 26, y - 15], [x1, y], [x1 - 26, y + 15]], w: 3.4, smooth: false, seed: seed + 2, cost: 30 },
      { pts: arch, w: 3.4, seed: seed + 3 },
      { pts: [[a, y - 34], [b, y - 34]], w: 2.6, smooth: false, seed: seed + 4 },
    ];
    [0, 0.25, 0.5, 0.75, 1].forEach((v, i) => items.push({ pts: [[a + (b - a) * v, y - 34], [a + (b - a) * v, y]], w: 2.2, smooth: false, seed: seed + 5 + i, cost: 10 }));
    items.push({ hatch: [[a, y], [b, y], ...arch.slice().reverse()], color, gap: 7, seed: seed + 11 });
    if (from) items.push({ text: from, x: x0 + (a - x0) / 2, y: y + px * 1.5, px, align: 'center', seed: seed + 12 });
    if (mid) items.push({ text: mid, x: (a + b) / 2, y: y - 34 - px * 0.6, px, align: 'center', seed: seed + 13 });
    if (to) items.push({ text: to, x: b + (x1 - b) / 2, y: y + px * 1.5, px, align: 'center', seed: seed + 14 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* twoStrands(pg, [x0, y0, x1, y1], opts) — two concerns becoming one: a strand from [x0, y0] and one from [x0, y1], each in its own coloured pencil (opts.colors, sky and mustard), curving in to meet at 0.55 of the way across, then one heavy graphite line on to x1 at the middle height with an arrowhead; opts.labels[k] written over the start of each strand (opts.px 48) and opts.merged under the arrow's end. Strokes: the two strands, the joined line, its head, the words. */
  IB.twoStrands = (pg, [x0, y0, x1, y1], o = {}) => {
    const { colors = [P().sky, P().mustard], labels = ['', ''], merged = '', px = 48, seed = 1720 } = o, xm = x0 + (x1 - x0) * 0.55, ym = (y0 + y1) / 2;
    const strand = (ys) => Array.from({ length: 11 }, (_, i) => { const v = i / 10; return [x0 + (xm - x0) * v, ys + (ym - ys) * (v * v * (3 - 2 * v))]; });
    const items = [
      { pts: strand(y0), w: 7, color: colors[0], tone: 0.95, seed },
      { pts: strand(y1), w: 7, color: colors[1], tone: 0.95, seed: seed + 1 },
      { pts: [[xm, ym], [x1, ym]], w: 6, smooth: false, seed: seed + 2 },
      { pts: [[x1 - 30, ym - 18], [x1, ym], [x1 - 30, ym + 18]], w: 4.4, smooth: false, seed: seed + 3, cost: 30 },
    ];
    labels.forEach((l, k) => l && items.push({ text: l, x: x0, y: (k ? y1 : y0) - px * 0.55, px, seed: seed + 10 + k }));
    if (merged) items.push({ text: merged, x: x1, y: ym + px * 1.5, px, align: 'right', seed: seed + 12 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* openLock(pg, [x, y], opts) — a padlock hanging open, its body centred on [x, y] (opts.w 190 x 0.8 of it): the body, the shackle up out of its left side and over, its right leg pulled well out of its socket, a keyhole, and a crack across the body; the body hatched in opts.color (sky) and opts.label written under it (opts.px 48). A hole in what should hold. Strokes: body, shackle, keyhole, crack, colour, word. */
  IB.openLock = (pg, [x, y], o = {}) => {
    const { w = 190, color = P().sky, label = '', px = 48, seed = 1740 } = o, h = w * 0.8, top = y - h / 2, sx = w * 0.3;
    const body = IB.rect(x - w / 2, top, w, h);
    const shackle = [[x - sx, top], [x - sx, top - h * 0.62], ...IB.ellipse(x + 10, top - h * 0.62 - 10, sx + 10, sx * 0.95, 12, Math.PI, Math.PI * 2), [x + sx + 20, top - h * 0.65], [x + sx + 20, top - h * 0.4]];
    const hole = IB.ellipse(x, y - h * 0.08, w * 0.07, w * 0.07, 10);
    const items = [
      { pts: body, closed: true, smooth: false, w: 3.6, seed },
      { pts: shackle, w: 4.4, seed: seed + 1 },
      { pts: hole, closed: true, w: 3, seed: seed + 2, cost: 30 },
      { pts: [[x - w * 0.03, y], [x - w * 0.05, y + h * 0.2], [x + w * 0.05, y + h * 0.2], [x + w * 0.03, y]], smooth: false, w: 2.8, seed: seed + 3, cost: 30 },
      { pts: [[x - w / 2 + 4, top + h * 0.28], [x - w * 0.28, top + h * 0.4], [x - w * 0.18, top + h * 0.32], [x - w * 0.12, top + h * 0.46]], w: 2.6, smooth: false, seed: seed + 4, cost: 30 },
      { hatch: body, color, gap: 8, seed: seed + 5 },
    ];
    if (label) items.push({ text: label, x, y: top + h + px * 1.5, px, align: 'center', seed: seed + 6 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* codeBug(pg, [x, y], opts) — a bug seen from above, centred on [x, y] and opts.s (1) about 110 px long, turned by opts.rot (radians, 0 head up): a shell split down the middle, a head, three legs a side bent at the knee and two feelers; the shell hatched in opts.color (mustard). Strokes: shell, split, head, legs, feelers, colour. */
  IB.codeBug = (pg, [x, y], o = {}) => {
    const { s = 1, rot = 0, color = P().mustard, seed = 1760 } = o, u = 55 * s, c = Math.cos(rot), sn = Math.sin(rot);
    const q = (a, b) => [x + (a * c - b * sn) * u, y + (a * sn + b * c) * u];
    const shell = Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2; return q(Math.cos(a) * 0.42, 0.18 + Math.sin(a) * 0.62); });
    const items = [
      { pts: shell, closed: true, w: 3.2, seed },
      { pts: [q(0, -0.42), q(0, 0.8)], w: 2.2, smooth: false, seed: seed + 1, cost: 20 },
      { pts: Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return q(Math.cos(a) * 0.22, -0.62 + Math.sin(a) * 0.18); }), closed: true, w: 3, seed: seed + 2, cost: 24 },
    ];
    [-0.12, 0.2, 0.52].forEach((b, i) => [-1, 1].forEach((side, j) => items.push({ pts: [q(side * 0.38, b), q(side * 0.72, b - 0.22 + i * 0.12), q(side * 0.86, b + 0.08 + i * 0.16)], w: 2.4, smooth: false, seed: seed + 3 + i * 2 + j, cost: 14 })));
    [-1, 1].forEach((side, j) => items.push({ pts: [q(side * 0.1, -0.78), q(side * 0.26, -1.05), q(side * 0.42, -1.12)], w: 2.2, seed: seed + 10 + j, cost: 14 }));
    items.push({ hatch: shell, color, gap: 6, seed: seed + 12 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* coreCodeRow([x, y, w, h], n, i) — where line i of n of an IB.coreCode page is written: [x, baseline] of its text. */
  IB.coreCodeRow = ([x, y, w, h], n, i) => { const pitch = (h - 84) / n; return [x + 92, y + 84 + pitch * (i + 0.68)]; };
  /* coreCode(pg, [x, y, w, h], opts) — a page of code: its frame, a header bar with opts.title, a gutter down the left with line numbers in light graphite, and opts.lines written one to a row (all at opts.px, 46), lightly hatched behind in opts.color (none by default). Strokes: frame, header line, gutter, title, then each number and its line. */
  IB.coreCode = (pg, [x, y, w, h], o = {}) => {
    const { lines = [], title = '', px = 46, color = null, seed = 1780 } = o, n = lines.length;
    const items = [
      { pts: IB.rect(x, y, w, h), closed: true, smooth: false, w: 3.4, seed },
      { pts: [[x, y + 64], [x + w, y + 64]], w: 2.8, smooth: false, seed: seed + 1 },
      { pts: [[x + 66, y + 64], [x + 66, y + h]], w: 2, tone: 0.45, smooth: false, seed: seed + 2 },
    ];
    if (color) items.push({ hatch: IB.rect(x, y, w, 64), color, gap: 8, seed: seed + 3 });
    if (title) items.push({ text: title, x: x + 26, y: y + 48, px, seed: seed + 4 });
    lines.forEach((l, i) => {
      const [tx, ty] = IB.coreCodeRow([x, y, w, h], n, i);
      items.push({ text: String(i + 1), x: x + 34, y: ty, px, align: 'center', tone: 0.5, seed: seed + 10 + i, cost: 20 }, { text: l, x: tx, y: ty, px, seed: seed + 20 + i });
    });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* leapGap(pg, [x, y, gap], opts) — a leap of interpretation: two ledges whose tops are at y, a gap px apart about x (each opts.ledge 240 px wide and 110 deep, hatched lightly in opts.color, lavender), and a dashed arc over the gap from one edge to the other ending in an arrowhead, opts.label written over its top (opts.px 46). The gap is drawn short when the leap is. Strokes: the ledges, their colour, the dashes, the head, the word. */
  IB.leapGap = (pg, [x, y, gap], o = {}) => {
    const { ledge = 240, color = P().lavender, label = '', px = 46, seed = 1800 } = o, a = x - gap / 2, b = x + gap / 2, rise = 70 + gap * 0.5;
    const left = [[a - ledge, y], [a, y], [a + 6, y + 40], [a - 8, y + 70], [a + 4, y + 110], [a - ledge, y + 110]];
    const right = [[b + ledge, y], [b, y], [b - 6, y + 36], [b + 10, y + 74], [b - 2, y + 110], [b + ledge, y + 110]];
    const items = [
      { pts: left, smooth: false, w: 3.4, seed },
      { pts: right, smooth: false, w: 3.4, seed: seed + 1 },
      { hatch: left, color, gap: 9, alpha: 0.6, seed: seed + 2 },
      { hatch: right, color, gap: 9, alpha: 0.6, seed: seed + 3 },
    ];
    const arc = (v) => [a - 20 + (b - a + 40) * v, y - 16 - Math.sin(v * Math.PI) * rise];
    for (let k = 0; k < 7; k++) items.push({ pts: [arc(k / 7), arc(k / 7 + 0.07)], w: 3, seed: seed + 4 + k, cost: 14 });
    const e = arc(1), e0 = arc(0.93), ang = Math.atan2(e[1] - e0[1], e[0] - e0[0]);
    items.push({ pts: [[e[0] - Math.cos(ang - 0.5) * 24, e[1] - Math.sin(ang - 0.5) * 24], e, [e[0] - Math.cos(ang + 0.5) * 24, e[1] - Math.sin(ang + 0.5) * 24]], w: 3, smooth: false, seed: seed + 12, cost: 24 });
    if (label) items.push({ text: label, x, y: y - 16 - rise - px * 0.5, px, align: 'center', seed: seed + 13 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* pawnRow(pg, [x, base], opts) — game pawns standing on `base` from x rightward, opts.space px apart (120): opts.n blank pawns in light graphite (6, non-player pieces: no face, no colour) and, at the front (left), one larger pawn hatched in opts.color (mustard) with a star over its head (the player); opts.labels [player, others] written over the player's star and over the middle of the others (opts.px 46). Strokes: the player, its star and colour, then the others, then the words. */
  IB.pawnRow = (pg, [x, b], o = {}) => {
    const { n = 6, space = 120, color = P().mustard, labels = ['', ''], px = 46, seed = 1820 } = o, items = [];
    const pawn = (cx, s) => {
      const q = (a, c) => [cx + a * s, b - c * s];
      return { body: [q(-38, 0), q(-34, 12), q(-16, 22), q(-12, 60), q(-22, 66), q(-22, 74), q(-10, 78), q(10, 78), q(22, 74), q(22, 66), q(12, 60), q(16, 22), q(34, 12), q(38, 0)], head: IB.ellipse(cx, b - 98 * s, 22 * s, 22 * s, 12) };
    };
    const P0 = pawn(x, 1.45), star = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 9 : 22; return [x + Math.cos(a) * r, b - 192 + Math.sin(a) * r]; });
    items.push({ pts: P0.body, closed: true, smooth: false, w: 3.6, seed }, { pts: P0.head, closed: true, w: 3.6, seed: seed + 1 }, { pts: star, closed: true, smooth: false, w: 3, seed: seed + 2, cost: 40 },
      { hatch: P0.body, color, gap: 6, seed: seed + 3 }, { hatch: P0.head, color, gap: 6, seed: seed + 4 }, { hatch: star, color, gap: 4, seed: seed + 5, cost: 20 });
    for (let i = 0; i < n; i++) { const p = pawn(x + space * (i + 1.25), 1); items.push({ pts: [...p.body], closed: true, smooth: false, w: 2.6, tone: 0.5, seed: seed + 10 + i * 2, cost: 60 }, { pts: p.head, closed: true, w: 2.6, tone: 0.5, seed: seed + 11 + i * 2, cost: 30 }); }
    if (labels[0]) items.push({ text: labels[0], x, y: b - 232, px, align: 'center', seed: seed + 40 });
    if (labels[1]) items.push({ text: labels[1], x: x + space * (n / 2 + 0.75), y: b - 150, px, align: 'center', seed: seed + 41 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* rankSteps(pg, [x, base], opts) — who stands above whom: two steps rising to the right from x on `base` (each opts.w 260 wide, the high one opts.h 230 tall, the low one 0.4 of it), a glowing chip on the high step (a square with pins and rays, hatched in opts.color, yellow) and a doodled head on the low one, opts.labels [low, high] written on the steps' faces (opts.px 46), and a short arrow pushing down from where the head stood beside the high step: what was once our place handed to something above us. Strokes: the steps, the chip, the head, the arrow, the words. */
  IB.rankSteps = (pg, [x, b], o = {}) => {
    const { w = 260, h = 230, color = P().yellow, labels = ['', ''], px = 46, seed = 1840 } = o, lo = h * 0.4;
    const steps = [[x, b], [x, b - lo], [x + w, b - lo], [x + w, b - h], [x + 2 * w, b - h], [x + 2 * w, b]];
    const cx = x + w * 1.5, cy = b - h - 90, chip = IB.rect(cx - 52, cy - 52, 104, 104), hx = x + w * 0.5, hy = b - lo - 64;
    const items = [{ pts: [...steps, [x, b]], closed: true, smooth: false, w: 3.6, seed }, { pts: [[x + w, b - lo], [x + w, b]], w: 2.4, tone: 0.5, smooth: false, seed: seed + 1, cost: 20 },
      { pts: chip, closed: true, smooth: false, w: 3.4, seed: seed + 2 }];
    [-28, 0, 28].forEach((d, i) => items.push({ pts: [[cx + d, cy - 52], [cx + d, cy - 68]], w: 2.4, smooth: false, seed: seed + 3 + i, cost: 8 }, { pts: [[cx + d, cy + 52], [cx + d, cy + 68]], w: 2.4, smooth: false, seed: seed + 6 + i, cost: 8 }));
    [-2.4, -1.57, -0.74].forEach((a, i) => items.push({ pts: [[cx + Math.cos(a) * 96, cy + Math.sin(a) * 96], [cx + Math.cos(a) * 124, cy + Math.sin(a) * 124]], w: 2.4, tone: 0.6, smooth: false, seed: seed + 9 + i, cost: 10 }));
    items.push({ hatch: chip, color, gap: 6, seed: seed + 12 },
      { pts: IB.ellipse(hx, hy, 34, 36, 14), closed: true, w: 3.2, seed: seed + 13 }, { pts: [[hx - 12, hy - 4], [hx - 10, hy - 2]], w: 4, smooth: false, seed: seed + 14, cost: 6 }, { pts: [[hx + 10, hy - 4], [hx + 12, hy - 2]], w: 4, smooth: false, seed: seed + 15, cost: 6 },
      { pts: [[hx - 46, b - lo - 2], [hx - 40, hy + 40], [hx + 40, hy + 40], [hx + 46, b - lo - 2]], w: 3, seed: seed + 16 },
      { pts: [[x + w * 0.85, b - h + 30], [x + w * 0.85, b - lo - 40]], w: 3.2, smooth: false, seed: seed + 17 }, { pts: [[x + w * 0.85 - 14, b - lo - 62], [x + w * 0.85, b - lo - 40], [x + w * 0.85 + 14, b - lo - 62]], w: 3, smooth: false, seed: seed + 18, cost: 20 });
    labels.forEach((l, k) => l && items.push({ text: l, x: x + w * (k + 0.5), y: k ? b - h * 0.42 : b - lo * 0.3, px, align: 'center', seed: seed + 20 + k }));
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* askCards(pg, [x, y], opts) — a few small cards in a row from [x, y] (top-left of the first; opts.w 330 x opts.h 130, opts.gap 36 apart), each tipped a little and with one of opts.texts written in its middle (opts.px 46), outlined in graphite at opts.tone (0.7; lower it for questions that do not apply). Strokes: each card then its words. */
  IB.askCards = (pg, [x, y], o = {}) => {
    const { texts = [], w = 330, h = 130, gap = 36, px = 46, tone = 0.7, seed = 1860 } = o, items = [];
    texts.forEach((t, i) => {
      const cx = x + i * (w + gap) + w / 2, cy = y + h / 2, a = (MG.hash(seed, i) - 0.5) * 0.07, c = Math.cos(a), s = Math.sin(a);
      const card = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([u, v]) => [cx + u * c - v * s, cy + u * s + v * c]);
      items.push({ pts: card, closed: true, smooth: false, w: 3, tone, seed: seed + i * 3 }, { text: t, x: cx, y: cy + px * 0.32, px, align: 'center', tone, seed: seed + i * 3 + 1 });
    });
    return IB.sketch(pg, items, { seed, ...o });
  };
})(window);
