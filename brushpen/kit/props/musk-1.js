/* musk-1.js — the numbers and the explaining pictures of the first chapter of the "Elon Musk's endgame" lecture (lecture/musk-state-sized), drawn in pencil on paper, and the marks every chapter of that lecture shares: who is speaking (the host Ezra Klein in sky, the historian Quinn Slobodian in lavender: a doodled head with its shirt hatched in that colour and the name, and a coloured rule down the side of what that person said), the companies as pencil icons (no logos: a rocket, a satellite, a car, a brain with a chip, a megaphone, a money bag), a zoom call-out that shows a share too thin to see on a bar, a dashed border of something almost a state, and a book. Every chapter of the lecture loads this file for the speaker marks and icons. Needs ink.js, time.js, pencil.js, props/lecture-4.js, props/lecture-5.js and props/pencil-charts.js. */
(function (g) {
  const MG = g.MG, IB = g.IB;
  const P = () => IB.SHEET.pencil;
  // the window a + (b - a) of a part's own window, for a part drawn as several calls
  const sub = (o, a, b) => (o.at == null ? {} : { at: o.at + o.dur * a, dur: o.dur * (b - a) });

  /* MUSK_SPEAKERS — the two voices of the conversation (The Ezra Klein Show, "Elon Musk's Endgame"): who they are as the source introduces them and the coloured pencil that marks what each of them says, in every chapter. A fact (a sum, a date) is written without a mark; Musk's own words are written in quotation marks. */
  IB.MUSK_SPEAKERS = {
    klein: { name: '클라인', full: '에즈라 클라인', role: '진행', pencil: 'sky' },
    slobodian: { name: '슬로보디언', full: '퀸 슬로보디언', role: '보스턴대학교 국제사 교수', pencil: 'lavender' },
  };
  /* MUSK_POWER — the first section of the source ("국가에 준하는 권력이 한 사람의 변덕을 따른다"): Musk gave about $450 million to the Republican side, the largest gift by one person in one election cycle and a quarter of all the Republicans received this cycle; to a man worth about $1 trillion, $300-400 million is what about $100 is to the median US household; he holds X, Starlink, SpaceX, Neuralink and Tesla; leaving out those who rule a superpower as a state (Trump, Xi Jinping), no one has gathered this much wealth, attention and power over core infrastructure. Slobodian's books: Muskism (with Ben Tarnoff), and before it Globalists and Hayek's Bastards. */
  IB.MUSK_POWER = {
    donation: '약 4억 5천만 달러', gopShare: 1 / 4,
    netWorth: '약 1조 달러', gift: '3억–4억 달러', household: '100달러',
    holdings: ['X', '스타링크', '스페이스X', '뉴럴링크', '테슬라'],
    rulers: ['트럼프', '시진핑'],
    books: { muskism: '머스크주의', coauthor: '벤 타르노프', before: ['글로벌리스트', '하이에크의 사생아들'] },
  };

  /* muskSpeaker(pg, [x, y], who, opts) — who is speaking: the doodled head of IB.chartLegend with its shirt hatched in the speaker's pencil and the name after it (`y` the name's baseline; opts.px 44, opts.r 22), the short name ('클라인') or with opts.full the full one; opts.role writes the role under the name (opts.role true: the one in IB.MUSK_SPEAKERS; 0.72 of px). who: 'klein' | 'slobodian'. Window opts.at, opts.dur (default IB.muskSpeaker.time: the role is written at the sheet's pace at the window's end, the doodle and name before it). */
  IB.muskSpeaker = (pg, [x, y], who, o = {}) => {
    const sp = IB.MUSK_SPEAKERS[who], { px = 44, r = 22, full = false, role = false, seed = 1100 } = o;
    const roleText = role === true ? sp.role : role, rt = roleText ? IB.writeTime(roleText) : 0, dur = o.dur || IB.muskSpeaker.time(who, o), w = { ...o, dur };
    IB.chartLegend(pg, [x, y], [{ key: who, name: full ? sp.full : sp.name, color: IB.groupColor(sp.pencil) }], { px, r, seed, ...sub(w, 0, roleText ? (dur - rt - 0.1) / dur : 1) });
    if (roleText) IB.write(pg, roleText, x + r * 3.6 + 14, y + px * 0.98, { px: px * 0.72, seed: seed + 50, ...(o.at == null ? {} : { at: o.at + dur - rt }) });
    return o.at == null ? 0 : o.at + dur;
  };
  /* muskSpeaker.time(who, opts) — the window a speaker mark needs with the same opts, so its name and role are written at IB.SHEET.rate: the doodle (1.3 s) and the name (0.1 s a character), then the role at the sheet's pace. */
  IB.muskSpeaker.time = (who, o = {}) => {
    const sp = IB.MUSK_SPEAKERS[who], roleText = o.role === true ? sp.role : o.role;
    return 1.3 + [...(o.full ? sp.full : sp.name)].length * 0.1 + (roleText ? 0.1 + IB.writeTime(roleText) : 0);
  };
  /* muskPie(pg, [cx, cy, r], share, opts) — a whole drawn as a disc and a share of it coloured in, in two steps so the whole can stand on the page before its share is known: opts.only 'rim' draws just the rim (graphite, w 3.8), 'slice' just the two radii of the slice from twelve o'clock clockwise and its hatching (opts.color, mustard, hatched twice across); neither draws both. lecture-2's IB.shareDisc draws the two in one window. */
  IB.muskPie = (pg, [cx, cy, r], share, o = {}) => {
    const { only = 'rim', color = P().mustard, seed = 1600 } = o, a0 = -Math.PI / 2, a1 = a0 + share * Math.PI * 2;
    const items = only === 'rim' ? [{ pts: IB.ellipse(cx, cy, r, r, 32), closed: true, w: 3.8, seed }] : [
      { pts: [[cx, cy], [cx + Math.cos(a0) * r, cy + Math.sin(a0) * r]], w: 3.4, smooth: false, seed: seed + 1 },
      { pts: [[cx, cy], [cx + Math.cos(a1) * r, cy + Math.sin(a1) * r]], w: 3.4, smooth: false, seed: seed + 2 },
      { hatch: [[cx, cy], ...IB.ellipse(cx, cy, r - 4, r - 4, Math.max(4, Math.ceil(share * 32)), a0, a1)], color, seed: seed + 3, cross: true, gap: 6 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };
  /* muskSaidBar(pg, [x, y0, y1], who, opts) — the rule down the left of a block of what one speaker said: a coloured-pencil line in the speaker's pencil from y0 to y1 at x, drawn downward, w 7. Window opts.at, opts.dur (0.35 s). */
  IB.muskSaidBar = (pg, [x, y0, y1], who, o = {}) => {
    const { w = 7, seed = 1150 } = o, color = IB.groupColor(IB.MUSK_SPEAKERS[who].pencil);
    return IB.sketch(pg, [{ pts: [[x + 2, y0], [x - 1, (y0 * 2 + y1) / 3], [x + 1, (y0 + y1 * 2) / 3], [x - 2, y1]], w, color, tone: 0.95, wob: 0.8, seed }], { ...o, dur: o.at == null ? null : o.dur || 0.35 });
  };

  /* muskIcon(pg, [x, y], kind, opts) — one of the things Musk holds as a small pencil picture centred on [x, y], about 140 px across at opts.s = 1, its body hatched in opts.color (yellow): 'rocket' (SpaceX), 'satellite' (Starlink), 'car' (Tesla), 'brain' (Neuralink: a brain's two hemispheres, folded, wired to a small chip), 'megaphone' (X: a voice that reaches everyone), 'money' (a money bag with a $). No logos. Strokes: outlines, then the hatching. */
  IB.muskIcon = (pg, [x, y], kind, o = {}) => {
    const { s = 1, color = P().yellow, seed = 1200 } = o, u = 70 * s, q = (a, b) => [x + a * u, y + b * u];
    const ln = (pts, k, extra = {}) => ({ pts, w: 3.2, seed: seed + k, ...extra });
    const items = [];
    if (kind === 'rocket') {
      const body = [q(-0.28, 0.55), q(-0.28, -0.38), q(-0.17, -0.76), q(0, -1.0), q(0.17, -0.76), q(0.28, -0.38), q(0.28, 0.55)];
      const flame = [q(-0.13, 0.7), q(-0.09, 0.92), q(-0.02, 0.84), q(0.03, 1.04), q(0.08, 0.86), q(0.13, 0.7)];
      items.push(ln([...body, q(-0.28, 0.55)], 0, { smooth: false }), ln(IB.ellipse(x, y - 0.28 * u, 0.12 * u, 0.12 * u, 10), 1, { closed: true, w: 2.8 }),
        ln([q(-0.28, 0.12), q(-0.55, 0.62), q(-0.28, 0.55)], 2, { smooth: false }), ln([q(0.28, 0.12), q(0.55, 0.62), q(0.28, 0.55)], 3, { smooth: false }),
        ln([q(-0.17, 0.55), q(-0.13, 0.68), q(0.13, 0.68), q(0.17, 0.55)], 4, { smooth: false, w: 2.8 }), ln(flame, 5, { w: 2.6 }),
        { hatch: body, color, alpha: 0.55, gap: 8, seed: seed + 6 }, { hatch: flame, color: P().mustard, gap: 5, seed: seed + 7 });
    } else if (kind === 'satellite') {
      const box = IB.rect(x - 0.22 * u, y - 0.22 * u, 0.44 * u, 0.44 * u), L = IB.rect(x - 1.14 * u, y - 0.2 * u, 0.8 * u, 0.4 * u), R = IB.rect(x + 0.34 * u, y - 0.2 * u, 0.8 * u, 0.4 * u);
      items.push(ln(box, 0, { closed: true, smooth: false }), ln([q(-0.22, 0), q(-0.34, 0)], 1, { smooth: false, cost: 12 }), ln([q(0.22, 0), q(0.34, 0)], 2, { smooth: false, cost: 12 }),
        ln(L, 3, { closed: true, smooth: false }), ln(R, 4, { closed: true, smooth: false }));
      [-0.87, -0.61, 0.61, 0.87].forEach((a, i) => items.push(ln([q(a, -0.2), q(a, 0.2)], 5 + i, { w: 2.2, smooth: false, cost: 12 })));
      items.push(ln([q(0, -0.22), q(0, -0.44)], 9, { smooth: false, cost: 14 }), ln(IB.ellipse(x, y - 0.52 * u, 0.16 * u, 0.07 * u, 10), 10, { closed: true, w: 2.6 }),
        { hatch: L, color, gap: 6, seed: seed + 11 }, { hatch: R, color, gap: 6, seed: seed + 12 });
    } else if (kind === 'car') {
      const body = [q(-1.0, 0.22), q(-0.98, -0.06), q(-0.62, -0.16), q(-0.36, -0.46), q(0.3, -0.46), q(0.6, -0.16), q(0.98, -0.08), q(1.0, 0.22)];
      const glass = [q(-0.32, -0.38), q(0.26, -0.38), q(0.46, -0.18), q(-0.5, -0.18)];
      items.push(ln([...body, q(0.75, 0.22)], 0, { smooth: false }), ln([q(-0.35, 0.22), q(0.35, 0.22)], 1, { smooth: false, cost: 20 }), ln([q(-1.0, 0.22), q(-0.75, 0.22)], 2, { smooth: false, cost: 10 }),
        ln(IB.ellipse(x - 0.55 * u, y + 0.22 * u, 0.19 * u, 0.19 * u, 12), 3, { closed: true }), ln(IB.ellipse(x + 0.55 * u, y + 0.22 * u, 0.19 * u, 0.19 * u, 12), 4, { closed: true }),
        ln(glass, 5, { closed: true, smooth: false, w: 2.6 }), ln([q(-0.03, -0.38), q(-0.03, -0.18)], 6, { w: 2.4, cost: 10 }),
        { hatch: [...body, q(1.0, 0.22)], color, alpha: 0.6, gap: 7, seed: seed + 7 });
    } else if (kind === 'brain') {
      // from the front and a little above: two hemispheres side by side with the fissure between them, folds in each, the stem under the middle, and a chip wired to the right one
      const half = (sx) => Array.from({ length: 19 }, (_, i) => { const a = -Math.PI / 2 - sx * (i / 18) * Math.PI, r = 1 + 0.045 * Math.sin(i * 1.9); return [x - sx * 0.03 * u + Math.cos(a) * 0.52 * u * r, y - 0.06 * u + Math.sin(a) * 0.5 * u * r]; });   // sx 1: the left one, its flat side on the fissure
      const L = half(1), R = half(-1);
      const wave = (a, b, c, d, k) => ln(Array.from({ length: 9 }, (_, i) => { const v = i / 8; return q(a + (c - a) * v, b + (d - b) * v + Math.sin(v * Math.PI * 4) * 0.045); }), k, { w: 2.6, tone: 0.8, cost: 26 });
      const chip = IB.rect(x + 0.66 * u, y + 0.4 * u, 0.3 * u, 0.3 * u);
      items.push(ln(L, 0, { closed: true }), ln(R, 1, { closed: true }));
      [[-0.4, -0.38, -0.12, -0.42], [-0.46, -0.08, -0.1, -0.12], [-0.38, 0.22, -0.12, 0.2]].forEach(([a, b, c, d], k) => {
        items.push(wave(a, b, c, d, 2 + k * 2), wave(-a, b + 0.02, -c, d + 0.02, 3 + k * 2));
      });
      items.push(ln([q(-0.07, 0.48), q(-0.05, 0.76)], 8, { w: 3, cost: 14 }), ln([q(0.07, 0.48), q(0.05, 0.76)], 9, { w: 3, cost: 14 }),
        ln(chip, 10, { closed: true, smooth: false, w: 2.8 }), ln([q(0.42, 0.26), q(0.58, 0.34), q(0.7, 0.42)], 11, { w: 2.6, cost: 14 }));
      [0.47, 0.55, 0.63].forEach((b, i) => items.push(ln([q(0.96, b), q(1.08, b)], 12 + i, { w: 2.2, smooth: false, cost: 8 })));
      items.push({ hatch: L, color, alpha: 0.5, gap: 8, seed: seed + 16 }, { hatch: R, color, alpha: 0.5, gap: 8, seed: seed + 17 }, { hatch: chip, color: IB.SHEET.lead, alpha: 0.5, gap: 5, seed: seed + 18 });
    } else if (kind === 'megaphone') {
      const cone = [q(-0.5, -0.18), q(0.42, -0.62), q(0.42, 0.62), q(-0.5, 0.18)];
      items.push(ln(cone, 0, { closed: true, smooth: false }), ln(IB.ellipse(x + 0.42 * u, y, 0.13 * u, 0.62 * u, 14), 1, { closed: true, w: 2.8 }),
        ln(IB.rect(x - 0.72 * u, y - 0.2 * u, 0.22 * u, 0.4 * u), 2, { closed: true, smooth: false, w: 2.8 }), ln([q(-0.18, 0.1), q(-0.12, 0.56), q(0.04, 0.56)], 3, { w: 2.8 }));
      [0.3, 0.52].forEach((r, i) => items.push(ln(IB.ellipse(x + 0.6 * u, y, r * u, r * 1.5 * u, 8, -0.75, 0.75), 4 + i, { w: 2.6 })));
      items.push({ hatch: cone, color, gap: 7, seed: seed + 6 });
    } else if (kind === 'money') {
      const bag = [q(-0.22, -0.5), q(-0.5, -0.04), q(-0.62, 0.42), q(-0.4, 0.74), q(0.4, 0.74), q(0.62, 0.42), q(0.5, -0.04), q(0.22, -0.5)];
      items.push(ln(bag, 0, { closed: false }), ln([q(-0.22, -0.5), q(-0.34, -0.78), q(-0.1, -0.68), q(0, -0.84), q(0.1, -0.68), q(0.34, -0.78), q(0.22, -0.5)], 1, { w: 2.8 }),
        ln([q(-0.26, -0.48), q(0, -0.44), q(0.26, -0.48)], 2, { w: 4, cost: 16 }),
        { hatch: [...bag, q(0, -0.48)], color, gap: 7, seed: seed + 3 }, { text: '$', x, y: y + 0.42 * u, px: 0.72 * u, align: 'center', seed: seed + 4 });
    }
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskZoom(pg, [tx, ty], [cx, cy, r], opts) — a call-out that enlarges the tip of a bar: a small ring round the tip at [tx, ty] (opts.r0, 24), two lines from it to a big ring at [cx, cy] of radius r, and inside the big ring the bar's end drawn large (its body hatched in opts.bar, yellow) with a sliver at the very end hatched dense in opts.color (graphite) — a share far too thin to see on the bar itself — and opts.label written under the ring (opts.px 44). Strokes: the small ring, the two lines, the big ring, the bar's edges, the bar, the sliver, the label. */
  IB.muskZoom = (pg, [tx, ty], [cx, cy, r], o = {}) => {
    const { r0 = 24, bar = P().yellow, color = IB.SHEET.lead, label = '', px = 44, seed = 1300 } = o;
    const bh = r * 0.4, xs = cx - Math.sqrt(r * r - bh * bh) + 6, xe = cx + r * 0.42, sw = r * 0.15;
    const a = Math.atan2(cy - ty, cx - tx), nx = -Math.sin(a), ny = Math.cos(a);
    const body = [[xs, cy - bh], [xe - sw, cy - bh], [xe - sw, cy + bh], [xs, cy + bh]], sliver = [[xe - sw, cy - bh], [xe, cy - bh], [xe, cy + bh], [xe - sw, cy + bh]];
    const items = [
      { pts: IB.ellipse(tx, ty, r0, r0 * 1.15, 12), closed: true, w: 2.8, seed },
      { pts: [[tx + nx * r0, ty + ny * r0 * 1.1], [cx + nx * r * 0.97 - Math.cos(a) * r * 0.25, cy + ny * r * 0.97 - Math.sin(a) * r * 0.25]], w: 2.2, tone: 0.55, smooth: false, seed: seed + 1 },
      { pts: [[tx - nx * r0, ty - ny * r0 * 1.1], [cx - nx * r * 0.97 - Math.cos(a) * r * 0.25, cy - ny * r * 0.97 - Math.sin(a) * r * 0.25]], w: 2.2, tone: 0.55, smooth: false, seed: seed + 2 },
      { pts: IB.ellipse(cx, cy, r, r, 24), closed: true, w: 3.6, seed: seed + 3 },
      { pts: [[xs, cy - bh], [xe, cy - bh], [xe, cy + bh], [xs, cy + bh]], w: 3, smooth: false, seed: seed + 4 },
      { pts: [[xe - sw, cy - bh], [xe - sw, cy + bh]], w: 2.4, smooth: false, seed: seed + 5, cost: 20 },
      { hatch: body, color: bar, gap: 6, alpha: 0.8, seed: seed + 6 },
      { hatch: sliver, color, gap: 4, cross: true, seed: seed + 7, cost: 40 },
    ];
    if (label) items.push({ text: label, x: cx, y: cy + r + px * 1.15, px, align: 'center', seed: seed + 8 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskBorder(pg, [x, y, w, h], opts) — a country's border as a rough closed outline in the box, solid or, with opts.dashed, in dashes walked round (something that is almost a state but not one), a flag on a pole planted at its top (the flag hatched in opts.flag, mustard) and, with opts.fill, the inside hatched lightly in that colour. The outline's wobble is fixed by the seed. Window opts.at, opts.dur (default 1.6 s): outline 0.62, flag 0.22, fill the rest. */
  IB.muskBorder = (pg, [x, y, w, h], o = {}) => {
    const { dashed = false, flag = P().mustard, fill = null, seed = 1400 } = o, dur = o.dur || 1.6, win = { ...o, dur };
    const cx = x + w / 2, cy = y + h / 2, n = 22;
    const pts = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2, k = 0.9 + 0.14 * MG.hash(seed, i) + 0.05 * Math.sin(a * 3); return [cx + Math.cos(a) * (w / 2) * k, cy + Math.sin(a) * (h / 2) * k]; });
    if (dashed) {
      // the dashes are walked round in one go: dash k shows over its own stretch of the outline's window, so thirty dashes need not take thirty strokes' worth of drawings
      const ring = [...pts, pts[0]], L = IB.pathLength(ring), dash = 36, every = 62, u = o.at == null ? 1 : MG.clamp((IB.twos(pg.t) - o.at) / (dur * 0.62)), go = IB.strokeEase(u) * L;
      const along = (d) => { for (let i = 1, s = 0; i < ring.length; i++) { const seg = Math.hypot(ring[i][0] - ring[i - 1][0], ring[i][1] - ring[i - 1][1]); if (s + seg >= d) { const v = (d - s) / seg; return [ring[i - 1][0] + (ring[i][0] - ring[i - 1][0]) * v, ring[i - 1][1] + (ring[i][1] - ring[i - 1][1]) * v]; } s += seg; } return ring[ring.length - 1]; };
      for (let d = 0, k = 0; d + dash <= L; d += every, k++) if (go > d) IB.lead(pg, [along(d), along(d + dash / 2), along(d + dash)], { w: 4, wob: 0.6, seed: seed + 20 + k, u: MG.clamp((go - d) / dash) });
    } else IB.sketch(pg, [{ pts, closed: true, w: 3.8, seed }], { seed, ...sub(win, 0, 0.62) });
    const [fx, fy] = pts[0], top = fy - h * 0.34, cloth = [[fx + 3, top], [fx + w * 0.1, top + 6], [fx + w * 0.2, top + 2], [fx + w * 0.19, top + h * 0.15], [fx + w * 0.1, top + h * 0.16], [fx + 3, top + h * 0.13]];
    const items = [{ pts: [[fx, fy + 4], [fx + 1, top]], w: 3.4, smooth: false, seed: seed + 1 }, { pts: cloth, closed: true, smooth: false, w: 3, seed: seed + 2 }, { hatch: cloth, color: flag, gap: 6, seed: seed + 3 }];
    IB.sketch(pg, items, { seed: seed + 1, ...sub(win, 0.62, fill ? 0.84 : 1) });
    if (fill) IB.sketch(pg, [{ hatch: pts, color: fill, gap: 10, alpha: 0.35, seed: seed + 4 }], { seed: seed + 4, ...sub(win, 0.84, 1) });
    return o.at == null ? 0 : o.at + dur;
  };

  /* muskBook(pg, [x, y, w, h], opts) — a book standing face out: its cover (top-left x, y), the spine's crease near the left edge, the pages' edge showing along the right and the bottom, the cover hatched lightly in opts.color (none by default) and opts.title written on it in the middle (a string or lines, opts.px 44; set in 《 》 by the caller). */
  IB.muskBook = (pg, [x, y, w, h], o = {}) => {
    const { color = null, title = '', px = 44, seed = 1500 } = o, lines = Array.isArray(title) ? title : title ? [title] : [];
    const cover = IB.rect(x, y, w, h);
    const items = [
      { pts: cover, closed: true, smooth: false, w: 3.6, seed },
      { pts: [[x + w * 0.1, y + 4], [x + w * 0.1, y + h - 4]], w: 2.4, tone: 0.6, smooth: false, seed: seed + 1 },
      { pts: [[x + w, y + 8], [x + w + 14, y + 18], [x + w + 14, y + h + 12], [x + 12, y + h + 12], [x, y + h]], w: 2.6, smooth: false, seed: seed + 2 },
      { pts: [[x + w + 7, y + 14], [x + w + 7, y + h + 6], [x + 8, y + h + 6]], w: 1.8, tone: 0.45, smooth: false, seed: seed + 3 },
    ];
    if (color) items.push({ hatch: cover, color, gap: 8, alpha: 0.5, seed: seed + 4 });
    const pitch = px * 1.2, y0 = y + h / 2 - ((lines.length - 1) * pitch) / 2 + px * 0.32;
    lines.forEach((text, i) => items.push({ text, x: x + w * 0.55, y: y0 + i * pitch, px, align: 'center', seed: seed + 10 + i }));
    return IB.sketch(pg, items, { seed, ...o });
  };
})(window);
