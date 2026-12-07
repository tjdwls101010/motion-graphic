/* musk-16.js — the numbers and the explaining pictures of the sixteenth and last chapter of the "Elon Musk's endgame" lecture (lecture/musk-simulation-game), drawn in pencil on paper: a game pad and a thought bubble (the suspicion that this is a game), screens with small worlds in them (the simulation argument), a rocket on its way to the moon and Mars, a row of small figures in which most are shadow people and a few are players, a figure held up on props (what keeps a delusion standing), the technology stack from the ground through the cloud to the apps, and the recap board: one small pencil glyph and keyword per earlier chapter. Needs ink.js, time.js, pencil.js, props/pencil-charts.js and props/musk-1.js. */
(function (g) {
  const MG = g.MG, IB = g.IB;
  const P = () => IB.SHEET.pencil;
  // the window a + (b - a) of a part's own window, for a part drawn as several calls
  const sub = (o, a, b) => (o.at == null ? {} : { at: o.at + o.dur * a, dur: o.dur * (b - a) });

  /* MUSK_SIM — the section "이 권력의 주인은 세상이 게임일지 모른다고 의심한다": asked on Walter Isaacson's show how sure he is that we live in a simulation, Musk said that at a dinner at his home a physicist and a computer scientist, each a leader in the field, answered at once 0 % and 100 %, and he would put it at 50 %; Klein has heard him say how improbable it is to be Elon Musk: building spaceships, swaying world politics, about 250 million followers on X, the first trillionaire. */
  IB.MUSK_SIM = {
    answers: [['물리학자', 0], ['컴퓨터과학자', 100], ['머스크', 50]],
    followers: '약 2억 5천만', trillionaire: '최초의 조만장자',
  };
  /* MUSK_BOOKS — the section "땅속에서 앱까지, 기술 정치경제를 읽는 세 권": Slobodian's three recent books, in the order he gives them, up the stack from under the ground to the cloud and the apps. lines: what the source says of each, cut to short lines (four or five, each short enough to be written at 52 px beside the stack) (Extraction: the climate challenge, a world still run by the price mechanism and where the state stands in it; no machine and above all no data centre runs unless raw material is dug out of the ground somewhere, and the book draws the compromises, tensions and struggles that come of it. Silicon Empires: corrects the blur of tech talk, in which chips become frontier labs become neoclouds and data centres, though these markets run on very different dynamics; the best walk up the stack to what AI is as a built thing. Against Tech Oligarchy: two organisers from inside Silicon Valley firms, Redwine who led Kickstarter's successful organising and both of whom tried to organise Twitter's staff when Musk bought it; class struggle and class politics inside the tech companies, and union recognition is not always the way, since it can slow the drive that draws people into a movement). */
  IB.MUSK_BOOKS = [
    { layer: '땅', title: '《추출》', sub: '녹색 자본주의의 프런티어', authors: '테아 리오프랑코스',
      lines: ['18개월쯤 밀려나 있던 기후의 도전,', '가격 메커니즘으로 도는 세계와 국가의 자리', '어떤 데이터센터도 땅에서 캐낸 원자재 없이는 돌지 않는다', '그 과정의 정치적 타협과 긴장, 투쟁'] },
    { layer: '클라우드', title: '《실리콘 제국》', sub: '', authors: '닉 서르닉',
      lines: ['반도체, 프런티어 연구소, 네오클라우드, 데이터센터는', '한 이야기로 뒤섞이지만 실제로는', '매우 다른 역학으로 움직인다', 'AI가 구축된 실체로서 무엇인지, 스택을 따라 차분히'] },
    { layer: '앱', title: '《테크 과두제에 맞서》', sub: '', authors: 'J. S. 탄 · 클라리사 레드와인',
      lines: ['킥스타터 조직화를 이끌고, 머스크 인수 때', '트위터 직원을 조직하려 한 내부자', '기술 기업 안에도 계급투쟁과 계급 정치가 있다', '노조 인정이 늘 길은 아니다:', '사람들을 운동으로 끄는 힘을 늦출 수 있다'] },
  ];
  /* MUSK_RECAP — the recap board: the lecture's scenes in order, each as its chapter number, a keyword or two cut from its heading (lines, written under the glyph) and the glyph that stands for it (IB.muskGlyph). Chapters 7, 8, 9, 10, 12 and 16 are two scenes each and chapter 14 three; the last scene (the three books) is the board itself and has no tile. */
  IB.MUSK_RECAP = [
    { ch: 1, lines: ['국가만 한', '개인'], glyph: 'border' },
    { ch: 2, lines: ['세 층의', '의존'], glyph: 'layers' },
    { ch: 3, lines: ['사업가라면', '피할 위험'], glyph: 'dice' },
    { ch: 4, lines: ['우파로 돈', '네 요인'], glyph: 'compass' },
    { ch: 5, lines: ['약속된', '미래의 가격'], glyph: 'tag' },
    { ch: 6, lines: ['성취는', '진짜'], glyph: 'gear' },
    { ch: 7, lines: ['준무한', '경제'], glyph: 'bot' },
    { ch: 7, lines: ['주변으로', '밀려나는 인간'], glyph: 'margin' },
    { ch: 8, lines: ['호기심'], glyph: 'question' },
    { ch: 8, lines: ['진리 추구'], glyph: 'check' },
    { ch: 9, lines: ['정신', '바이러스'], glyph: 'virus' },
    { ch: 9, lines: ['바이러스', '엔진'], glyph: 'satellite' },
    { ch: 10, lines: ['포스트휴먼', '과도기'], glyph: 'hourglass' },
    { ch: 10, lines: ['공감 버그와', 'NPC'], glyph: 'bug' },
    { ch: 11, lines: ['사회계약은', '없다'], glyph: 'contract' },
    { ch: 12, lines: ['위계의', '계보'], glyph: 'ladder' },
    { ch: 12, lines: ['주인공', '자격'], glyph: 'bell' },
    { ch: 13, lines: ['전환기를', '파는 법'], glyph: 'megaphone' },
    { ch: 14, lines: ['불안정한', '균형'], glyph: 'tilt' },
    { ch: 14, lines: ['정지 버튼'], glyph: 'button' },
    { ch: 14, lines: ['기술계의', '바티칸'], glyph: 'dome' },
    { ch: 15, lines: ['주식시장이라는', '닻'], glyph: 'anchor' },
    { ch: 16, lines: ['게임이라는', '의심'], glyph: 'pad' },
  ];

  /* muskGamepad(pg, [x, y], opts) — a game pad centred on [x, y], about 200 px across at opts.s = 1: its body with two grips, a cross on the left, four round buttons on the right, the body hatched in opts.color (mustard). */
  IB.muskGamepad = (pg, [x, y], o = {}) => {
    const { s = 1, color = P().mustard, seed = 1600 } = o, u = 100 * s, q = (a, b) => [x + a * u, y + b * u];
    const body = [q(-0.62, -0.32), q(0, -0.27), q(0.62, -0.32), q(0.9, -0.12), q(1.0, 0.32), q(0.88, 0.5), q(0.66, 0.42), q(0.42, 0.16), q(-0.42, 0.16), q(-0.66, 0.42), q(-0.88, 0.5), q(-1.0, 0.32), q(-0.9, -0.12)];
    const items = [
      { pts: body, closed: true, w: 3.6, seed },
      { pts: [q(-0.62, -0.08), q(-0.34, -0.08)], w: 4, smooth: false, seed: seed + 1, cost: 20 },
      { pts: [q(-0.48, -0.22), q(-0.48, 0.06)], w: 4, smooth: false, seed: seed + 2, cost: 20 },
    ];
    [[0.48, -0.08], [0.62, -0.2], [0.76, -0.08], [0.62, 0.04]].forEach(([a, b], i) => items.push({ pts: IB.ellipse(x + a * u, y + b * u, 0.055 * u, 0.055 * u, 8), closed: true, w: 3, seed: seed + 3 + i, cost: 14 }));
    items.push({ hatch: body, color, gap: 7, alpha: 0.7, seed: seed + 9 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskThoughtBubble(pg, [x, y, w, h], opts) — a thought bubble in the box: a scalloped cloud outline and two small circles trailing from its edge toward opts.tail ([x, y], below right by default), the head that is thinking it. opts.fill hatches the cloud lightly in a coloured pencil. */
  IB.muskThoughtBubble = (pg, [x, y, w, h], o = {}) => {
    const { tail = [x + w * 1.05, y + h * 1.25], fill = null, seed = 1620 } = o, cx = x + w / 2, cy = y + h / 2, n = 60;
    const cloud = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, k = 1 + 0.07 * Math.abs(Math.sin(a * 5.5)); return [cx + Math.cos(a) * (w / 2) * 0.93 * k, cy + Math.sin(a) * (h / 2) * 0.9 * k]; });
    const a = Math.atan2((tail[1] - cy) / h, (tail[0] - cx) / w), ex = cx + Math.cos(a) * w * 0.5, ey = cy + Math.sin(a) * h * 0.5;
    const dot = (v, r, k) => ({ pts: IB.ellipse(ex + (tail[0] - ex) * v, ey + (tail[1] - ey) * v, r, r * 0.9, 10), closed: true, w: 3, seed: seed + k, cost: 30 });
    const items = [{ pts: cloud, closed: true, w: 3.4, seed }, dot(0.4, 17, 1), dot(0.85, 10, 2)];
    if (fill) items.push({ hatch: cloud, color: fill, gap: 10, alpha: 0.3, seed: seed + 3 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  // a small world: a circle with two scribbled continents, the land hatched in `color`
  const worldItems = (x, y, r, color, seed) => {
    const land = [[[-0.6, -0.4], [-0.2, -0.6], [0.0, -0.3], [-0.2, 0.1], [-0.1, 0.5], [-0.4, 0.4], [-0.7, 0.0]], [[0.2, -0.5], [0.6, -0.3], [0.5, 0.1], [0.3, 0.4], [0.15, 0.0]]].map((p) => p.map(([a, b]) => [x + a * r, y + b * r]));
    return [
      { pts: IB.ellipse(x, y, r, r, 16), closed: true, w: 2.8, seed, cost: r * 3 },
      ...land.map((pts, i) => ({ pts, closed: true, w: 2.2, seed: seed + 1 + i, cost: r * 1.2 })),
      ...land.map((pts, i) => ({ hatch: pts, color, gap: 5, seed: seed + 4 + i })),
    ];
  };

  /* muskScreen(pg, [x, y, w], opts) — a computer screen, top-left at [x, y], w wide and 0.62 w tall, on a short neck and foot; with opts.world a small world drawn inside it (land hatched in opts.color, mint): one of the many simulated worlds. Without it the screen is left empty for something drawn into it. */
  IB.muskScreen = (pg, [x, y, w], o = {}) => {
    const { world = false, color = P().mint, seed = 1640 } = o, h = w * 0.62, cx = x + w / 2;
    const items = [
      { pts: IB.rect(x, y, w, h), closed: true, smooth: false, w: 3.2, seed },
      { pts: IB.rect(x + w * 0.05, y + w * 0.05, w * 0.9, h - w * 0.1), closed: true, smooth: false, w: 2, tone: 0.55, seed: seed + 1 },
      { pts: [[cx - w * 0.06, y + h], [cx - w * 0.07, y + h + w * 0.12], [cx + w * 0.07, y + h + w * 0.12], [cx + w * 0.06, y + h]], smooth: false, w: 2.8, seed: seed + 2, cost: w * 0.3 },
      { pts: [[cx - w * 0.2, y + h + w * 0.13], [cx + w * 0.2, y + h + w * 0.13]], smooth: false, w: 3, seed: seed + 3, cost: w * 0.3 },
    ];
    if (world) items.push(...worldItems(cx, y + h / 2, h * 0.3, color, seed + 10));
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskMoonMars(pg, [x, y], opts) — a rocket (IB.muskIcon's, opts.s 0.8) at [x, y] with a dashed trail curving up and away to the moon (a cratered circle, opts.r 46) and on to Mars (hatched in opts.color, mustard), each named under it (opts.px 40). About 520 x 380 px at opts.k = 1 (the spread; the rocket's size is opts.s); the moon sits up right of the rocket, Mars further right. */
  IB.muskMoonMars = (pg, [x, y], o = {}) => {
    const { s = 0.8, k = 1, r = 46, color = P().mustard, px = 40, names = ['달', '화성'], seed = 1660 } = o, dur = o.dur || 2.2, win = { ...o, dur };
    const moon = [x + 230 * k, y - 200 * k], mars = [x + 440 * k, y - 80 * k];
    IB.muskIcon(pg, [x, y], 'rocket', { s, color: P().yellow, seed, ...sub(win, 0, 0.38) });
    const items = [];
    [[[x + 40 * k, y - 90 * k], [x + 110 * k, y - 190 * k], moon], [[moon[0] + r + 14, moon[1] + 14], [moon[0] + 120 * k, moon[1] + 40 * k], [mars[0] - r - 10, mars[1] - 12]]].forEach(([a, b, c], k) => {
      for (let i = 0; i < 4; i++) {
        const v0 = 0.08 + i * 0.22, v1 = v0 + 0.11, at = (v) => [(1 - v) * (1 - v) * a[0] + 2 * v * (1 - v) * b[0] + v * v * c[0], (1 - v) * (1 - v) * a[1] + 2 * v * (1 - v) * b[1] + v * v * c[1]];
        if (k === 0 && i === 3) break;
        items.push({ pts: [at(v0), at(v1)], w: 2.6, tone: 0.7, seed: seed + 10 + k * 5 + i, cost: 12 });
      }
    });
    items.push({ pts: IB.ellipse(moon[0], moon[1], r, r, 16), closed: true, w: 3.2, seed: seed + 20 },
      { pts: IB.ellipse(moon[0] - r * 0.3, moon[1] - r * 0.2, r * 0.16, r * 0.14, 8), closed: true, w: 2.2, seed: seed + 21, cost: 14 },
      { pts: IB.ellipse(moon[0] + r * 0.3, moon[1] + r * 0.3, r * 0.12, r * 0.1, 8), closed: true, w: 2.2, seed: seed + 22, cost: 14 },
      { pts: IB.ellipse(mars[0], mars[1], r * 0.8, r * 0.8, 16), closed: true, w: 3.2, seed: seed + 23 },
      { hatch: IB.ellipse(mars[0], mars[1], r * 0.8, r * 0.8, 16), color, gap: 6, seed: seed + 24 },
      { text: names[0], x: moon[0], y: moon[1] + r + px * 1.05, px, align: 'center', seed: seed + 25 },
      { text: names[1], x: mars[0], y: mars[1] + r + px * 0.9, px, align: 'center', seed: seed + 26 });
    IB.sketch(pg, items, { seed: seed + 10, ...sub(win, 0.4, 1) });
    return o.at == null ? 0 : o.at + dur;
  };

  // one small standing figure, feet at [x, b], h tall: a round head on a body like a bell, as one outline (up the left side, round the head from the neck, down the right side) so it is one stroke
  const figure = (x, b, h) => {
    const r = h * 0.13, hy = b - h + r, sh = hy + r * 1.35, nk = h * 0.055;
    const left = [[x - h * 0.12, b], [x - h * 0.16, sh + h * 0.28], [x - h * 0.15, sh + h * 0.06], [x - nk, sh]];
    const right = [[x + nk, sh], [x + h * 0.15, sh + h * 0.06], [x + h * 0.16, sh + h * 0.28], [x + h * 0.12, b]];
    const a0 = Math.PI / 2 + Math.asin(Math.min(1, nk / r)), head = IB.ellipse(x, hy, r, r * 1.06, 14, a0, a0 + Math.PI * 2 - 2 * Math.asin(Math.min(1, nk / r)));
    return { outline: [...left, ...head, ...right], body: [...left, ...right], head: IB.ellipse(x, hy, r, r * 1.06, 12), top: hy - r * 1.06 };
  };

  /* muskFigures(pg, [x, b, w], opts) — a row of opts.n (7) small standing figures spread across w from x, their feet on b, opts.h (170) tall: with opts.shadow every figure but those in opts.players is a shadow person, outlined faintly and hatched dense in graphite, and each player is outlined firmly, its body hatched in opts.color (mustard) and marked by a small pointer over its head, as a game marks the one you play; without shadow all are plain outlines, one kind of being. Strokes: one outline per figure left to right, the hatching, the pointers. */
  IB.muskFigures = (pg, [x, b, w], o = {}) => {
    const { n = 7, h = 170, shadow = false, players = [], color = P().mustard, seed = 1700 } = o, step = n > 1 ? w / (n - 1) : 0;
    const figs = Array.from({ length: n }, (_, i) => ({ ...figure(x + i * step, b, h * (0.94 + 0.08 * MG.hash(seed, i))), cx: x + i * step, player: players.includes(i) }));
    const items = [];
    figs.forEach((f, i) => { const faint = shadow && !f.player; items.push({ pts: f.outline, w: faint ? 2.2 : 3.2, tone: faint ? 0.5 : 0.95, seed: seed + i * 4, cost: h * 1.2 }); });
    if (shadow) figs.forEach((f, i) => items.push(f.player ? { hatch: f.body, color, gap: 6, seed: seed + 80 + i, cost: 30 } : { hatch: [...f.outline], color: IB.SHEET.lead, alpha: 0.42, gap: 4, seed: seed + 80 + i, cost: 30 }));
    figs.filter((f) => shadow && f.player).forEach((f, i) => {
      const t = f.top - 14, tri = [[f.cx - 16, t - 26], [f.cx + 16, t - 26], [f.cx, t]];
      items.push({ pts: tri, closed: true, smooth: false, w: 3, seed: seed + 120 + i, cost: 30 }, { hatch: tri, color, gap: 4, seed: seed + 130 + i, cost: 12 });
    });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskPropped(pg, [x, b], opts) — something held up only by props: a player figure (as in IB.muskFigures, hatched opts.color, mustard, with its pointer) standing on a plank about 300 px above the ground line at b, the plank resting on three slanting props; opts.labels (one per prop, left to right, 48 px) are written beside the props; opts.only 'labels' draws just those, so they can be written in a later beat than the drawing. About 560 px wide and 520 px tall. Strokes: the ground, the props, the plank, the figure, its colour, the labels. */
  IB.muskPropped = (pg, [x, b], o = {}) => {
    const { color = P().mustard, labels = [], px = 48, only = null, seed = 1760 } = o, top = b - 300;
    const props = [[[x - 230, b], [x - 130, top + 26]], [[x + 8, b], [x - 4, top + 26]], [[x + 230, b], [x + 130, top + 26]]];
    const plank = [[x - 190, top], [x + 190, top - 4], [x + 192, top + 24], [x - 188, top + 26]];
    const f = figure(x, top, 190), t = f.top - 16, tri = [[x - 16, t - 26], [x + 16, t - 26], [x, t]];
    const items = [{ pts: [[x - 290, b + 2], [x, b - 2], [x + 290, b + 3]], w: 3.4, seed }];
    props.forEach((pts, i) => items.push({ pts, w: 5, smooth: false, seed: seed + 1 + i }));
    items.push({ pts: plank, closed: true, smooth: false, w: 3.4, seed: seed + 5 }, { pts: f.outline, w: 3.4, seed: seed + 6 },
      { hatch: f.body, color, gap: 6, seed: seed + 8 }, { pts: tri, closed: true, smooth: false, w: 3, seed: seed + 9, cost: 30 }, { hatch: tri, color, gap: 4, seed: seed + 10, cost: 12 },
      { hatch: plank, color: IB.SHEET.lead, alpha: 0.3, gap: 7, seed: seed + 11 });
    const words = labels.map((text, i) => { const [[x0, y0], [x1, y1]] = props[i], lx = (x0 + x1) / 2 + (i === 0 ? -24 : i === 2 ? 24 : 22), ly = (y0 + y1) / 2 + 10; return { text, x: lx, y: ly, px, align: i === 0 ? 'right' : 'left', seed: seed + 20 + i }; });
    return IB.sketch(pg, only === 'labels' ? words : [...items, ...words], { seed, ...o });
  };

  /* muskStack(pg, [x, y, w, h], opts) — the technology stack as a cut through the ground, in three bands of h / 3 from the top: the apps (a phone with app tiles hatched in opts.app, mustard), the cloud (a cloud hatched lightly in opts.cloud, sky, beside a server rack), and the ground (its surface line along the band's top with a data centre standing on it, stones, veins of ore hatched in opts.ore, mustard, and a dotted path from the ore up to the data centre, the two named small: opts.tags, ['데이터센터', '원자재']), each band's name (opts.names, opts.px 40) at its upper right. The pictures are sized by the smaller of the band's width and 1.5 times its height, so a band may be a strip (a whole stack on one screen) or a whole screen tall (one band per screen, the camera climbing the stack). opts.layer (0 ground, 1 cloud, 2 apps) draws just that band, so the stack can be built from the ground up beat by beat; leave it out for all three in one window. */
  IB.muskStack = (pg, [x, y, w, h], o = {}) => {
    const { layer = null, names = ['땅', '클라우드', '앱'], px = 40, ore = P().mustard, cloud = P().sky, app = P().mustard, seed = 1800 } = o, bh = h / 3;
    if (layer == null) {
      const dur = o.dur || 3;
      [0, 1, 2].forEach((k) => IB.muskStack(pg, [x, y, w, h], { ...o, layer: k, ...sub({ ...o, dur }, k / 3, (k + 1) / 3) }));
      return o.at == null ? 0 : o.at + dur;
    }
    const top = y + (2 - layer) * bh, mid = top + bh / 2, u = Math.min(w, bh * 1.5), items = [], tags = [];
    const name = { text: names[layer], x: x + w - 16, y: top + px * 1.5, px, align: 'right', seed: seed + 9 };
    if (layer === 0) {
      const sy = top + u * 0.07, surf = [[x, sy + 6], [x + w * 0.25, sy - 2], [x + w * 0.5, sy + 8], [x + w * 0.75, sy - 4], [x + w, sy + 4]];
      const vein = (cx, cy) => [[cx - u * 0.16, cy - u * 0.02], [cx + u * 0.02, cy - u * 0.07], [cx + u * 0.17, cy - u * 0.01], [cx + u * 0.04, cy + u * 0.05]];
      const veins = [vein(x + w * 0.26, mid - bh * 0.05), vein(x + w * 0.62, mid + bh * 0.18)];
      // a data centre standing on the surface, fed by a dotted path up from the ore: no machine runs without what is dug out of the ground
      const bw = u * 0.34, bh2 = u * 0.2, bx = x + w * 0.12, by = sy + 2 - bh2, dc = IB.rect(bx, by, bw, bh2), vx = veins[0][1][0], vy = veins[0][1][1];
      items.push({ pts: surf, w: 3.6, seed }, { pts: dc, closed: true, smooth: false, w: 3.2, seed: seed + 10 });
      [0.3, 0.55, 0.8].forEach((v, i) => items.push({ pts: [[bx + bw * 0.12, by + bh2 * v], [bx + bw * 0.88, by + bh2 * v]], w: 2, smooth: false, seed: seed + 11 + i, cost: 12 }));
      for (let i = 0; i < 4; i++) { const a = (i + 0.2) / 4.4, b = (i + 0.6) / 4.4, at = (v) => [vx + (bx + bw * 0.5 - vx) * v, vy + (sy + 8 - vy) * v]; items.push({ pts: [at(a), at(b)], w: 2.6, tone: 0.75, seed: seed + 14 + i, cost: 10 }); }
      tags.push({ text: o.tags ? o.tags[0] : '데이터센터', x: bx + bw / 2, y: by - px * 0.35, px: px * 0.8, align: 'center', seed: seed + 18 }, { text: o.tags ? o.tags[1] : '원자재', x: veins[0][2][0] + 14, y: veins[0][2][1] + px * 0.3, px: px * 0.8, seed: seed + 19 });
      [[0.18, 0.12], [0.72, -0.12], [0.44, 0.34]].forEach(([a, b], i) => items.push({ pts: IB.ellipse(x + w * a, mid + bh * b, u * 0.07, u * 0.05, 9), closed: true, w: 2.8, seed: seed + 1 + i, cost: u * 0.3 }));
      veins.forEach((pts, i) => items.push({ pts, closed: true, w: 2.6, seed: seed + 4 + i }));
      veins.forEach((pts, i) => items.push({ hatch: pts, color: ore, gap: 5, seed: seed + 6 + i }));
      items.push({ hatch: [[x, sy + 6], [x + w, sy + 4], [x + w, top + bh], [x, top + bh]], color: IB.SHEET.lead, alpha: 0.12, gap: 12, seed: seed + 8, cost: 60 });
    } else if (layer === 1) {
      const cx = x + w * 0.32, cy = top + bh * 0.4, n = 40;
      const cl = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, k = 1 + 0.1 * Math.abs(Math.sin(a * 3.5)); return [cx + Math.cos(a) * u * 0.32 * k, cy + Math.sin(a) * u * 0.19 * k]; });
      const rw = u * 0.16, rh = u * 0.44, rx = x + w * 0.66, ry = cy + u * 0.04 - rh / 2, rack = IB.rect(rx, ry, rw, rh);
      items.push({ pts: [[x, top + bh], [x + w, top + bh]], w: 2, tone: 0.4, smooth: false, seed: seed + 20 }, { pts: cl, closed: true, w: 3.2, seed: seed + 21 }, { pts: rack, closed: true, smooth: false, w: 3, seed: seed + 22 });
      [0.25, 0.5, 0.75].forEach((v, i) => items.push({ pts: [[rx + 8, ry + rh * v], [rx + rw - 8, ry + rh * v]], w: 2.2, smooth: false, seed: seed + 23 + i, cost: 14 }));
      items.push({ pts: [[cx + u * 0.31, cy + u * 0.06], [rx, ry + rh * 0.3]], w: 2.2, tone: 0.6, seed: seed + 27, cost: 16 }, { hatch: cl, color: cloud, gap: 8, alpha: 0.7, seed: seed + 28 });
    } else {
      const pw = u * 0.3, ph = u * 0.56, px0 = x + w * 0.45 - pw / 2, py0 = top + bh * 0.42 - ph / 2, phone = IB.rect(px0, py0, pw, ph), tiles = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) tiles.push(IB.rect(px0 + pw * (0.14 + c * 0.42), py0 + ph * (0.12 + r * 0.25), pw * 0.3, ph * 0.17));
      items.push({ pts: [[x, top + bh], [x + w, top + bh]], w: 2, tone: 0.4, smooth: false, seed: seed + 40 }, { pts: phone, closed: true, smooth: false, w: 3.4, seed: seed + 41 }, { pts: [[px0 + pw * 0.38, py0 + ph * 0.92], [px0 + pw * 0.62, py0 + ph * 0.92]], w: 3, smooth: false, seed: seed + 49, cost: 12 });
      tiles.forEach((pts, i) => items.push({ pts, closed: true, smooth: false, w: 2.2, seed: seed + 42 + i, cost: 16 }));
      tiles.forEach((pts, i) => items.push({ hatch: pts, color: app, gap: 5, alpha: 0.7, seed: seed + 50 + i, cost: 8 }));
    }
    items.push(name, ...tags);
    return IB.sketch(pg, items, { seed: seed + layer * 50, ...o });
  };

  /* muskGlyph(pg, [x, y], kind, opts) — a small pencil glyph for the recap board, centred on [x, y], about 130 px across at opts.s = 1, its colour hatched in opts.color (mustard): 'border' (a dashed border with a flag: almost a state), 'layers' (three slabs stacked: money, machines, message), 'tag' (a price tag: a promised future's price), 'bot' (a robot: the quasi-infinite economy), 'virus' (a mind virus), 'bug' (a beetle: empathy as a bug), 'contract' (a contract with an empty signature line struck through: no social contract), 'ladder' (hierarchy), 'tilt' (a beam tipping on its fulcrum: an unstable balance), 'anchor' (the stock market as anchor), 'dice' (a risk taken), 'compass' (a turn of direction), 'gear' (real making), 'margin' (a small person outside a large circle: pushed to the margin), 'question' (curiosity), 'check' (a box ticked: truth-seeking), 'hourglass' (a transition), 'bell' (a bell curve with its top tail hatched), 'megaphone' (selling), 'money' (wealth) and 'satellite' (one channel from chatbot to satellite), all IB.muskIcon's, 'button' (a stop button), 'dome' (a domed building: something like the Vatican), 'pad' (a game pad: IB.muskGamepad). */
  IB.muskGlyph = (pg, [x, y], kind, o = {}) => {
    const { s = 1, color = P().mustard, seed = 1900 } = o, u = 65 * s, q = (a, b) => [x + a * u, y + b * u];
    if (kind === 'border') return IB.muskBorder(pg, [x - u, y - 0.62 * u, 2 * u, 1.5 * u], { dashed: true, fill: color, flag: color, seed, ...o });
    if (kind === 'megaphone' || kind === 'money' || kind === 'satellite') return IB.muskIcon(pg, [x, y], kind, { color, seed, ...o, s: s * 0.95 });
    if (kind === 'pad') return IB.muskGamepad(pg, [x, y], { color, seed, ...o, s: s * 0.68 });
    const ln = (pts, k, extra = {}) => ({ pts, w: 3, seed: seed + k, ...extra });
    const items = [];
    if (kind === 'layers') {
      const slab = (b) => [q(-0.9, b), q(0.1, b - 0.28), q(0.9, b), q(-0.1, b + 0.28)];
      const slabs = [slab(0.5), slab(0.05), slab(-0.4)];
      slabs.forEach((p, i) => items.push(ln(p, i, { closed: true, smooth: false })));
      items.push({ hatch: slabs[2], color, gap: 6, seed: seed + 5 });
    } else if (kind === 'tag') {
      const tag = [q(-0.85, -0.3), q(0.35, -0.6), q(0.85, -0.05), q(0.45, 0.6), q(-0.65, 0.5)];
      items.push(ln(tag, 0, { closed: true, smooth: false }), ln(IB.ellipse(x + 0.5 * u, y - 0.08 * u, 0.1 * u, 0.1 * u, 8), 1, { closed: true, cost: 14 }), ln([q(0.58, -0.12), q(0.85, -0.6), q(1.0, -0.9)], 2, { w: 2.4, cost: 20 }),
        { hatch: tag, color, gap: 7, alpha: 0.7, seed: seed + 3 }, { text: '$', x: x - 0.2 * u, y: y + 0.28 * u, px: 0.8 * u, align: 'center', seed: seed + 4 });
    } else if (kind === 'bot') {
      const head = IB.rect(x - 0.55 * u, y - 0.75 * u, 1.1 * u, 0.75 * u), body = IB.rect(x - 0.4 * u, y + 0.08 * u, 0.8 * u, 0.7 * u);
      items.push(ln(head, 0, { closed: true, smooth: false }), ln(body, 1, { closed: true, smooth: false }), ln([q(0, -0.75), q(0, -1.0)], 2, { cost: 12 }), ln(IB.ellipse(x, y - 1.05 * u, 0.07 * u, 0.07 * u, 8), 3, { closed: true, cost: 10 }),
        ln(IB.ellipse(x - 0.22 * u, y - 0.4 * u, 0.1 * u, 0.1 * u, 8), 4, { closed: true, cost: 12 }), ln(IB.ellipse(x + 0.22 * u, y - 0.4 * u, 0.1 * u, 0.1 * u, 8), 5, { closed: true, cost: 12 }),
        ln([q(-0.4, 0.25), q(-0.75, 0.55)], 6, { cost: 12 }), ln([q(0.4, 0.25), q(0.75, 0.55)], 7, { cost: 12 }), { hatch: body, color, gap: 6, seed: seed + 8 });
    } else if (kind === 'virus') {
      const core = IB.ellipse(x, y, 0.5 * u, 0.5 * u, 14);
      items.push(ln(core, 0, { closed: true }));
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.2, c = Math.cos(a), sn = Math.sin(a); items.push(ln([[x + c * 0.5 * u, y + sn * 0.5 * u], [x + c * 0.82 * u, y + sn * 0.82 * u]], 1 + i, { cost: 10 }), ln(IB.ellipse(x + c * 0.9 * u, y + sn * 0.9 * u, 0.08 * u, 0.08 * u, 6), 10 + i, { closed: true, w: 2.6, cost: 8 })); }
      items.push({ hatch: core, color, gap: 6, seed: seed + 20 });
    } else if (kind === 'bug') {
      const shell = IB.ellipse(x, y + 0.1 * u, 0.48 * u, 0.62 * u, 14);
      items.push(ln(shell, 0, { closed: true }), ln(IB.ellipse(x, y - 0.66 * u, 0.24 * u, 0.18 * u, 10), 1, { closed: true, cost: 14 }), ln([q(0, -0.5), q(0, 0.72)], 2, { w: 2.4, cost: 14 }));
      [-1, 1].forEach((sd) => { [-0.2, 0.15, 0.5].forEach((b, i) => items.push(ln([q(sd * 0.45, b), q(sd * 0.78, b - 0.12 + i * 0.12)], 3 + i + (sd > 0 ? 3 : 0), { w: 2.6, cost: 10 }))); items.push(ln([q(sd * 0.1, -0.8), q(sd * 0.36, -1.08)], sd > 0 ? 10 : 11, { w: 2.4, cost: 10 })); });
      items.push({ hatch: shell, color, gap: 6, seed: seed + 12 });
    } else if (kind === 'contract') {
      const sheet = IB.rect(x - 0.6 * u, y - 0.85 * u, 1.2 * u, 1.6 * u);
      items.push(ln(sheet, 0, { closed: true, smooth: false }));
      [-0.55, -0.3, -0.05].forEach((b, i) => items.push(ln([q(-0.4, b), q(i === 2 ? 0.1 : 0.4, b)], 1 + i, { w: 2.2, tone: 0.7, cost: 12 })));
      items.push(ln([q(-0.4, 0.45), q(0.4, 0.45)], 4, { w: 2.6, cost: 12 }), { hatch: IB.rect(x - 0.6 * u, y + 0.2 * u, 1.2 * u, 0.55 * u), color, gap: 6, alpha: 0.6, seed: seed + 5 },
        ln([q(-0.75, -0.95), q(0.75, 0.9)], 6, { w: 4, smooth: false }));
    } else if (kind === 'ladder') {
      items.push(ln([q(-0.42, 0.9), q(-0.34, -0.95)], 0, { smooth: false }), ln([q(0.42, 0.9), q(0.34, -0.95)], 1, { smooth: false }));
      [0.62, 0.25, -0.12, -0.49, -0.82].forEach((b, i) => items.push(ln([q(-0.4 + (0.9 - b) * 0.04, b), q(0.4 - (0.9 - b) * 0.04, b)], 2 + i, { w: 2.6, cost: 12 })));
      items.push({ hatch: [q(-0.37, -0.82), q(0.37, -0.82), q(0.36, -0.49), q(-0.36, -0.49)], color, gap: 5, seed: seed + 9 });
    } else if (kind === 'tilt') {
      const tri = [q(-0.25, 0.8), q(0, 0.3), q(0.25, 0.8)], beam = [q(-0.95, -0.05), q(0.95, 0.42)], wl = IB.rect(x - 0.9 * u, y - 0.45 * u, 0.36 * u, 0.36 * u);
      items.push(ln(tri, 0, { closed: true, smooth: false }), ln(beam, 1, { w: 4, smooth: false }), ln(wl, 2, { closed: true, smooth: false }), ln(IB.ellipse(x + 0.72 * u, y + 0.2 * u, 0.15 * u, 0.15 * u, 8), 3, { closed: true, cost: 14 }),
        ln([q(-0.95, 0.92), q(0.95, 0.92)], 4, { w: 2.4, tone: 0.6 }), { hatch: wl, color, gap: 5, seed: seed + 5 });
    } else if (kind === 'anchor') {
      items.push(ln(IB.ellipse(x, y - 0.8 * u, 0.15 * u, 0.15 * u, 8), 0, { closed: true, cost: 14 }), ln([q(0, -0.65), q(0, 0.8)], 1, { w: 4, smooth: false }), ln([q(-0.38, -0.42), q(0.38, -0.42)], 2, { w: 3.6, smooth: false }),
        ln(IB.ellipse(x, y + 0.2 * u, 0.7 * u, 0.6 * u, 14, 0.15, Math.PI - 0.15), 3, { w: 4 }),
        ln([q(-0.68, 0.33), q(-0.82, 0.12), q(-0.55, 0.22)], 4, { smooth: false }), ln([q(0.68, 0.33), q(0.82, 0.12), q(0.55, 0.22)], 5, { smooth: false }),
        { hatch: [q(-0.12, -0.42), q(0.12, -0.42), q(0.12, 0.78), q(-0.12, 0.78)], color, gap: 5, seed: seed + 6 });
    } else if (kind === 'dice') {
      const front = [q(-0.6, -0.25), q(0.25, -0.25), q(0.25, 0.65), q(-0.6, 0.65)], topF = [q(-0.6, -0.25), q(-0.25, -0.6), q(0.6, -0.6), q(0.25, -0.25)], side = [q(0.25, -0.25), q(0.6, -0.6), q(0.6, 0.3), q(0.25, 0.65)];
      items.push(ln(front, 0, { closed: true, smooth: false }), ln([q(-0.6, -0.25), q(-0.25, -0.6), q(0.6, -0.6), q(0.6, 0.3), q(0.25, 0.65)], 1, { smooth: false }), ln([q(0.25, -0.25), q(0.6, -0.6)], 2, { smooth: false, cost: 12 }));
      [[-0.38, -0.03], [-0.17, 0.2], [0.04, 0.43]].forEach(([a, b], i) => items.push(ln(IB.ellipse(x + a * u, y + b * u, 0.06 * u, 0.06 * u, 6), 3 + i, { closed: true, w: 3.4, cost: 8 })));
      items.push({ hatch: side, color, gap: 5, seed: seed + 7 }, { hatch: topF, color, gap: 7, alpha: 0.5, seed: seed + 8 });
    } else if (kind === 'compass') {
      const needle = [q(0, -0.62), q(0.13, 0), q(0, 0.62), q(-0.13, 0)];
      items.push(ln(IB.ellipse(x, y, 0.8 * u, 0.8 * u, 18), 0, { closed: true }), ln(needle, 1, { closed: true, smooth: false }),
        { hatch: [q(0, -0.62), q(0.13, 0), q(-0.13, 0)], color, gap: 4, seed: seed + 3 });
    } else if (kind === 'gear') {
      const n = 8, g = [];
      for (let i = 0; i < n * 4; i++) { const a = (i / (n * 4)) * Math.PI * 2, r = (i % 4 < 2 ? 0.78 : 0.6) * u; g.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
      items.push(ln(g, 0, { closed: true, smooth: false }), ln(IB.ellipse(x, y, 0.22 * u, 0.22 * u, 10), 1, { closed: true, cost: 20 }), { hatch: g, color, gap: 7, alpha: 0.6, seed: seed + 2 });
    } else if (kind === 'margin') {
      const ring = IB.ellipse(x - 0.3 * u, y, 0.6 * u, 0.6 * u, 18), f = figure(x + 0.7 * u, y + 0.85 * u, 1.3 * u), bot = IB.rect(x - 0.5 * u, y - 0.25 * u, 0.4 * u, 0.4 * u);
      items.push(ln(ring, 0, { closed: true }), ln(bot, 1, { closed: true, smooth: false }), ln(f.outline, 2, { w: 2.6 }), { hatch: ring, color, gap: 8, alpha: 0.5, seed: seed + 5 });
    } else if (kind === 'question') {
      items.push(ln(IB.ellipse(x, y, 0.78 * u, 0.78 * u, 18), 0, { closed: true }), { hatch: IB.ellipse(x, y, 0.78 * u, 0.78 * u, 18), color, gap: 8, alpha: 0.5, seed: seed + 1 }, { text: '?', x, y: y + 0.36 * u, px: 1.1 * u, align: 'center', seed: seed + 2 });
    } else if (kind === 'check') {
      const box = IB.rect(x - 0.6 * u, y - 0.6 * u, 1.2 * u, 1.2 * u);
      items.push(ln(box, 0, { closed: true, smooth: false }), { hatch: box, color, gap: 8, alpha: 0.45, seed: seed + 1 }, ln([q(-0.38, 0.0), q(-0.08, 0.32), q(0.62, -0.62)], 2, { w: 5, smooth: false }));
    } else if (kind === 'hourglass') {
      const glass = [q(-0.45, -0.8), q(0.45, -0.8), q(0.06, 0), q(0.45, 0.8), q(-0.45, 0.8), q(-0.06, 0)];
      items.push(ln([q(-0.6, -0.86), q(0.6, -0.86)], 0, { w: 3.6, smooth: false }), ln([q(-0.6, 0.86), q(0.6, 0.86)], 1, { w: 3.6, smooth: false }), ln(glass, 2, { closed: true, smooth: false }),
        { hatch: [q(-0.25, 0.5), q(0.25, 0.5), q(0.45, 0.8), q(-0.45, 0.8)], color, gap: 4, seed: seed + 3 }, { hatch: [q(-0.3, -0.62), q(0.3, -0.62), q(0.06, -0.2), q(-0.06, -0.2)], color, gap: 4, seed: seed + 4 });
    } else if (kind === 'bell') {
      const curve = Array.from({ length: 25 }, (_, i) => { const v = -1 + i / 12; return q(v * 0.95, 0.55 - 1.15 * Math.exp(-v * v * 4.5)); });
      const tail = curve.filter(([px]) => px >= x + 0.5 * u);
      items.push(ln([q(-1.0, 0.56), q(1.0, 0.56)], 0, { w: 2.6, smooth: false }), ln(curve, 1, { w: 3.2 }), ln([q(0.5, 0.56), q(0.5, 0.0)], 2, { w: 2.2, tone: 0.6, cost: 10 }),
        { hatch: [...tail, q(0.95, 0.56), q(0.5, 0.56)], color, gap: 4, seed: seed + 3 });
    } else if (kind === 'button') {
      items.push(ln(IB.ellipse(x, y + 0.1 * u, 0.78 * u, 0.5 * u, 16), 0, { closed: true }), ln(IB.ellipse(x, y - 0.05 * u, 0.55 * u, 0.36 * u, 14), 1, { closed: true }),
        { hatch: IB.ellipse(x, y - 0.05 * u, 0.55 * u, 0.36 * u, 14), color, gap: 5, seed: seed + 2 }, ln(IB.rect(x - 0.14 * u, y - 0.17 * u, 0.28 * u, 0.24 * u), 3, { closed: true, smooth: false, w: 3.4, cost: 14 }));
    } else if (kind === 'dome') {
      const dome = [q(-0.5, -0.1), ...IB.ellipse(x, y - 0.1 * u, 0.5 * u, 0.55 * u, 12, Math.PI, Math.PI * 2).slice(1, -1), q(0.5, -0.1)];
      items.push(ln([q(-0.85, 0.75), q(0.85, 0.75)], 0, { smooth: false }), ln([q(-0.7, 0.75), q(-0.7, -0.1), q(0.7, -0.1), q(0.7, 0.75)], 1, { smooth: false }), ln(dome, 2),
        ln([q(0, -0.65), q(0, -0.95)], 3, { cost: 8 }), ln([q(-0.1, -0.85), q(0.1, -0.85)], 4, { cost: 8 }));
      [-0.42, -0.14, 0.14, 0.42].forEach((a, i) => items.push(ln([q(a, -0.02), q(a, 0.7)], 5 + i, { w: 2.2, smooth: false, cost: 10 })));
      items.push({ hatch: dome, color, gap: 5, seed: seed + 10 });
    }
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskRecapTile(pg, [x, y, w, h], item, opts) — one scene on the recap board: with opts.number its chapter number ('2장', 46 px, light) at the tile's top left, item's glyph (IB.muskGlyph, item.glyph, opts.s 0.8) in the middle of its upper part and item.lines written under it, centred (opts.px 46, 1.1 px apart). Window opts.at, opts.dur: the number and the glyph take the first opts.dur - the lines' writing time (at least 0.4 s), the lines are written at the usual rate after. */
  IB.muskRecapTile = (pg, [x, y, w, h], item, o = {}) => {
    const { color = P().mustard, px = 46, s = 0.8, number = false, seed = 2000 + item.ch * 30 + item.lines[0].length } = o, wt = IB.writeTime(item.lines), at = o.at, body = at == null ? 0 : Math.max(0.4, (o.dur || 1.3) - wt);
    const ly = y + h - (item.lines.length - 1) * px * 1.1 - px * 0.3;
    if (number) IB.write(pg, `${item.ch}장`, x + 6, y + 40, { px: 46, tone: 0.55, seed: seed + 1, ...(at == null ? {} : { at }) });
    IB.muskGlyph(pg, [x + w / 2, y + (ly - px - y) / 2 + 8], item.glyph, { s, color, seed, ...(at == null ? {} : { at: at + 0.1, dur: body - 0.1 }) });
    IB.write(pg, item.lines, x + w / 2, ly, { px, pitch: px * 1.1, align: 'center', seed: seed + 2, ...(at == null ? {} : { at: at + body }) });
    return at == null ? 0 : at + body + wt;
  };
})(window);
