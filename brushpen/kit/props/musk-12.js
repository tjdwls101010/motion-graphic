/* musk-12.js — the numbers and the explaining pictures of the twelfth chapter of the "Elon Musk's endgame" lecture (lecture/musk-hierarchy-lineage), drawn in pencil on paper: the lineage of the view that hierarchy is natural, from the neoliberals' panic when the Cold War ended to the IQ that AI eats, and the key Klein finds to Musk's contradictions. A broken brick wall (the Berlin Wall), small signs for what the neoliberals came to fear, two streams that merge into one (an alliance), a ladder (a hierarchy), a brick road whose old bricks are being replaced (the road to serfdom), a bell curve whose top tail shrinks and its tail enlarged in a call-out, a stage under a spotlight (who gets to be the protagonist), a light cone from the Earth to the stars, a figure kneeling to a chip, and the pieces of Technocracy Incorporated (a struck price tag and ballot box, an energy note, engineers in hard hats). Needs ink.js, time.js and pencil.js. */
(function (g) {
  const MG = g.MG, IB = g.IB;
  const P = () => IB.SHEET.pencil;
  const sub = (o, a, b) => (o.at == null ? {} : { at: o.at + o.dur * a, dur: o.dur * (b - a) });
  // the source's "녹색과 분홍 벽돌": the palette has no pink, so the road's new bricks take this one coloured pencil of their own (a soft rose, well away from red)
  const PINK = '#f2a9c6';

  /* MUSK_LINEAGE — the section "위계의 계보: 신자유주의자의 공포에서 AI가 먹어 치운 IQ까지" and "모순을 꿰는 열쇠는 무엇이 주인공 자격을 갖느냐다" of the source: Klein holds Slobodian's Hayek's Bastards important for Musk and the modern right; its protagonists named themselves neoliberals in 1938 (Friedman, Hayek, Becker, Stigler; favoured by Thatcher and Reagan); at the Cold War's end they panicked ("the red enemy became the green enemy"); the alliance of market freedom with those against progressive politics for other reasons (Rothbard and Buchanan's paleoconservatism, the AfD); the book's subtitle; Murray and Herrnstein's The Bell Curve (1994); the top 10 % that IQ predicted shrinking to 0.1 %; Musk's maternal grandfather Joshua Haldeman, Technocracy Incorporated in 1930s Canada, the erg. */
  IB.MUSK_LINEAGE = {
    book: '하이에크의 사생아들', named: '1938',
    names: ['프리드먼', '하이에크', '베커', '스티글러'], patrons: ['대처', '레이건'],
    paleo: ['로스바드', '뷰캐넌'], afd: '독일대안당',
    subtitle: '인종, 금, IQ, 그리고 극우의 자본주의',
    bellCurve: { title: '벨 커브', year: '1994', authors: ['머리', '헌스타인'] },
    top: [0.10, 0.001], topLabel: ['상위 10%', '0.1%'],
    grandfather: { name: '조슈아 홀더먼', when: '1930년대', where: '캐나다', group: '테크노크라시 주식회사', unit: '에르그' },
  };

  // many short strokes walked in one window: stroke k shows over its share of the window by length, so a wall's joints need not take two drawings each
  const walk = (pg, strokes, o, extra = {}) => {
    const L = strokes.map((p) => IB.pathLength(p)), tot = L.reduce((a, b) => a + b, 0);
    const u = o.at == null ? 1 : MG.clamp((IB.twos(pg.t) - o.at) / o.dur), go = IB.strokeEase(u) * tot;
    let s = 0;
    strokes.forEach((p, k) => { if (go > s) IB.lead(pg, p, { w: 2.8, wob: 0.6, smooth: false, seed: (o.seed || 1) + k, ...extra, u: MG.clamp((go - s) / L[k]) }); s += L[k]; });
  };

  /* muskBrokenWall(pg, [x, y, w, h], opts) — a brick wall (the Berlin Wall) broken through in its middle: two standing pieces whose inner edges step down brick by brick, the breach wide at the top and narrowing to the ground, opts.rows (4) courses of bricks, a ground line, and three loose bricks lying on the ground in front of the breach. Window opts.at, opts.dur (default 2 s): the outlines 0.45, the courses and joints 0.4 walked in one go, the loose bricks the rest. */
  IB.muskBrokenWall = (pg, [x, y, w, h], o = {}) => {
    const { rows = 4, seed = 1700 } = o, dur = o.dur || 2, win = { ...o, dur }, rh = h / rows, bl = rh * 1.8;
    // where each course of the left piece ends and of the right piece begins, from the top course down
    const Lx = Array.from({ length: rows }, (_, r) => x + w * [0.32, 0.41, 0.37, 0.46, 0.44, 0.5][r % 6]);
    const Rx = Array.from({ length: rows }, (_, r) => x + w * [0.72, 0.63, 0.67, 0.6, 0.62, 0.56][r % 6]);
    const stair = (E) => { const p = []; E.forEach((ex, r) => p.push([ex, y + rh * r], [ex, y + rh * (r + 1)])); return p; };
    const left = [[x, y + h], [x, y], ...stair(Lx)], right = [[x + w, y + h], [x + w, y], ...stair(Rx)];
    IB.sketch(pg, [{ pts: left, smooth: false, w: 3.6, seed }, { pts: right, smooth: false, w: 3.6, seed: seed + 1 }, { pts: [[x - 30, y + h], [x + w + 30, y + h]], w: 2.6, tone: 0.6, smooth: false, seed: seed + 2 }], { seed, ...sub(win, 0, 0.45) });
    const strokes = [];
    for (let r = 1; r < rows; r++) { const yy = y + rh * r; strokes.push([[x, yy], [Math.max(Lx[r - 1], Lx[r]), yy]], [[x + w, yy], [Math.min(Rx[r - 1], Rx[r]), yy]]); }
    for (let r = 0; r < rows; r++) {
      const y0 = y + rh * r, y1 = y0 + rh;
      for (let jx = x + (r % 2 ? bl / 2 : bl); jx < x + w - 24; jx += bl) if (jx < Lx[r] - 26 || jx > Rx[r] + 26) strokes.push([[jx, y0 + 3], [jx + 1, y1 - 3]]);
    }
    walk(pg, strokes, { seed: seed + 10, ...sub(win, 0.45, 0.85) });
    const bw = rh * 1.3, bh = rh * 0.8, foot = y + h;
    const brick = (cx, cy, a) => { const c = Math.cos(a), s = Math.sin(a), q = (dx, dy) => [cx + dx * c - dy * s, cy + dx * s + dy * c]; return [q(-bw / 2, -bh / 2), q(bw / 2, -bh / 2), q(bw / 2, bh / 2), q(-bw / 2, bh / 2)]; };
    const mid = (Lx[rows - 1] + Rx[rows - 1]) / 2;
    const fallen = [brick(mid - bw * 0.7, foot + bh * 0.35, 0.1), brick(mid + bw * 0.45, foot + bh * 0.5, -0.28), brick(mid + bw * 1.6, foot + bh * 0.42, 0.06)];
    IB.sketch(pg, fallen.map((pts, i) => ({ pts, closed: true, smooth: false, w: 3, seed: seed + 30 + i })), { seed: seed + 30, ...sub(win, 0.85, 1) });
    return o.at == null ? 0 : o.at + dur;
  };

  /* muskSymbol(pg, [x, y], kind, opts) — a small pencil sign centred on [x, y], about 130 px across at opts.s = 1, coloured in opts.color (yellow):
       'thermo'   the Earth with a thermometer standing in it (warming; the campaign against greenhouse gases)
       'equal'    two figures on a level beam (equal pay and representation)
       'placard'  a raised placard with lines for words (a movement's demands)
       'baby'     a swaddled baby (the birth rate)
       'aid'      a crate with a cross on its side (foreign aid)
       'gate'     a closed gate (against immigration)
       'pricetag' a price tag on a string
       'ballot'   a ballot box with a paper going in
       'erg'      a note with a lightning bolt in place of a face (energy as money)
       'engineer' a doodled head in a hard hat
     Strokes: outlines, the colour, any word. */
  IB.muskSymbol = (pg, [x, y], kind, o = {}) => {
    const { s = 1, color = P().yellow, seed = 1800 } = o, u = 65 * s, q = (a, b) => [x + a * u, y + b * u];
    const ln = (pts, k, extra = {}) => ({ pts, w: 3, seed: seed + k, ...extra });
    const items = [];
    if (kind === 'thermo') {
      const globe = IB.ellipse(x - 0.15 * u, y + 0.1 * u, 0.72 * u, 0.72 * u, 18);
      const land = [q(-0.6, -0.1), q(-0.3, -0.32), q(-0.05, -0.18), q(-0.1, 0.12), q(-0.4, 0.3), q(-0.62, 0.18)];
      const tube = [q(0.5, 0.5), q(0.5, -0.9), q(0.56, -1.0), q(0.7, -1.0), q(0.76, -0.9), q(0.76, 0.5)];
      const bulb = IB.ellipse(x + 0.63 * u, y + 0.66 * u, 0.2 * u, 0.2 * u, 12);
      items.push(ln(globe, 0, { closed: true }), ln(land, 1, { closed: true, w: 2.4 }), ln(tube, 2, { smooth: false }), ln(bulb, 3, { closed: true }),
        ln([q(0.76, -0.6), q(0.86, -0.6)], 4, { w: 2.2, cost: 10 }), ln([q(0.76, -0.25), q(0.86, -0.25)], 5, { w: 2.2, cost: 10 }),
        { hatch: globe, color, alpha: 0.5, gap: 8, seed: seed + 6 }, { hatch: [q(0.56, 0.5), q(0.56, -0.7), q(0.7, -0.7), q(0.7, 0.5)], color: P().mustard, gap: 4, seed: seed + 7 }, { hatch: bulb, color: P().mustard, gap: 4, seed: seed + 8 });
    } else if (kind === 'equal') {
      const fig = (cx, k) => [ln(IB.ellipse(cx, y - 0.62 * u, 0.17 * u, 0.17 * u, 10), k, { closed: true, w: 2.8 }), ln([[cx, y - 0.45 * u], [cx, y - 0.02 * u]], k + 1, { w: 2.8, cost: 16 }), ln([[cx - 0.24 * u, y - 0.3 * u], [cx, y - 0.36 * u], [cx + 0.24 * u, y - 0.3 * u]], k + 2, { w: 2.6, cost: 14 })];
      items.push(ln([q(-1, 0), q(1, 0)], 0, { w: 3.6, smooth: false }), ln([q(0, 0), q(-0.16, 0.5), q(0.16, 0.5), q(0, 0)], 1, { closed: true, smooth: false, w: 3 }),
        ...fig(x - 0.62 * u, 2), ...fig(x + 0.62 * u, 6),
        { hatch: [q(-0.16, 0.5), q(0, 0.02), q(0.16, 0.5)], color, gap: 5, seed: seed + 10 }, { text: '=', x, y: y - 0.32 * u, px: 0.7 * u, align: 'center', seed: seed + 11 });
    } else if (kind === 'placard') {
      const board = [q(-0.8, -0.95), q(0.8, -0.95), q(0.8, 0.05), q(-0.8, 0.05)];
      items.push(ln(board, 0, { closed: true, smooth: false }), ln([q(0, 0.05), q(0.02, 0.95)], 1, { w: 3.6, smooth: false }),
        ln([q(-0.55, -0.66), q(0.5, -0.68)], 2, { w: 2.4, tone: 0.7, cost: 14 }), ln([q(-0.55, -0.42), q(0.3, -0.44)], 3, { w: 2.4, tone: 0.7, cost: 14 }), ln([q(-0.55, -0.18), q(0.45, -0.2)], 4, { w: 2.4, tone: 0.7, cost: 14 }),
        { hatch: board, color, alpha: 0.55, gap: 8, seed: seed + 5 });
    } else if (kind === 'baby') {
      const head = IB.ellipse(x - 0.42 * u, y - 0.12 * u, 0.32 * u, 0.32 * u, 12);
      const wrap = [q(-0.18, -0.42), q(0.6, -0.36), q(0.92, -0.06), q(0.66, 0.34), q(-0.2, 0.34), q(-0.6, 0.18)];
      items.push(ln(head, 0, { closed: true }), ln(wrap, 1, { closed: false }), ln([q(-0.06, -0.38), q(0.04, 0.3)], 2, { w: 2.4, cost: 12 }),
        ln(IB.ellipse(x - 0.52 * u, y - 0.16 * u, 0.03 * u, 0.04 * u, 6), 3, { closed: true, w: 4, cost: 6 }), ln(IB.ellipse(x - 0.32 * u, y - 0.16 * u, 0.03 * u, 0.04 * u, 6), 4, { closed: true, w: 4, cost: 6 }),
        ln([q(-0.5, 0.0), q(-0.42, 0.05), q(-0.34, 0.0)], 5, { w: 2.4, cost: 8 }),
        { hatch: [...wrap, q(-0.2, 0.34)], color, gap: 7, seed: seed + 6 });
    } else if (kind === 'aid') {
      const front = [q(-0.75, -0.3), q(0.45, -0.3), q(0.45, 0.6), q(-0.75, 0.6)], top = [q(-0.75, -0.3), q(-0.45, -0.62), q(0.75, -0.62), q(0.45, -0.3)], side = [q(0.45, -0.3), q(0.75, -0.62), q(0.75, 0.28), q(0.45, 0.6)];
      items.push(ln(front, 0, { closed: true, smooth: false }), ln(top, 1, { closed: true, smooth: false, w: 2.6 }), ln(side, 2, { closed: true, smooth: false, w: 2.6 }),
        ln([q(-0.15, -0.12), q(-0.15, 0.42)], 3, { w: 4, cost: 12 }), ln([q(-0.42, 0.15), q(0.12, 0.15)], 4, { w: 4, cost: 12 }),
        { hatch: front, color, alpha: 0.5, gap: 8, seed: seed + 5 });
    } else if (kind === 'gate') {
      const bars = [-0.6, -0.3, 0, 0.3, 0.6];
      items.push(ln([q(-0.85, 0.75), q(-0.85, -0.8)], 0, { w: 4, smooth: false }), ln([q(0.85, 0.75), q(0.85, -0.8)], 1, { w: 4, smooth: false }),
        ln([q(-0.85, -0.55), q(0.85, -0.55)], 2, { smooth: false }), ln([q(-0.85, 0.5), q(0.85, 0.5)], 3, { smooth: false }));
      bars.forEach((b, i) => items.push(ln([q(b, -0.72), q(b, 0.62)], 4 + i, { w: 2.6, smooth: false, cost: 16 })));
      items.push(ln(IB.rect(x - 0.12 * u, y - 0.12 * u, 0.24 * u, 0.24 * u), 10, { closed: true, smooth: false, w: 2.8 }), { hatch: IB.rect(x - 0.12 * u, y - 0.12 * u, 0.24 * u, 0.24 * u), color, gap: 4, seed: seed + 11 });
    } else if (kind === 'pricetag') {
      const tag = [q(-0.45, -0.75), q(0.15, -0.75), q(0.75, -0.1), q(0.15, 0.75), q(-0.45, 0.75)];
      items.push(ln(tag, 0, { closed: true, smooth: false }), ln(IB.ellipse(x + 0.3 * u, y, 0.1 * u, 0.1 * u, 8), 1, { closed: true, w: 2.6 }),
        ln([q(0.38, -0.04), q(0.72, -0.4), q(0.9, -0.9)], 2, { w: 2.2, cost: 14 }), { hatch: tag, color, gap: 7, alpha: 0.6, seed: seed + 3 },
        { text: '$', x: x - 0.2 * u, y: y + 0.24 * u, px: 0.6 * u, align: 'center', seed: seed + 4 });
    } else if (kind === 'ballot') {
      const box = [q(-0.7, -0.3), q(0.7, -0.3), q(0.7, 0.75), q(-0.7, 0.75)], paper = [q(-0.25, -0.95), q(0.25, -0.95), q(0.25, -0.22), q(-0.25, -0.22)];
      items.push(ln(box, 0, { closed: true, smooth: false }), ln([q(-0.35, -0.3), q(0.35, -0.3)], 1, { w: 5, cost: 10 }), ln(paper, 2, { closed: true, smooth: false, w: 2.6 }),
        ln([q(-0.12, -0.7), q(0, -0.56), q(0.16, -0.82)], 3, { w: 2.8, cost: 10 }), { hatch: box, color, gap: 8, alpha: 0.5, seed: seed + 4 });
    } else if (kind === 'erg') {
      const note = [q(-1.1, -0.6), q(1.1, -0.6), q(1.1, 0.6), q(-1.1, 0.6)], inner = [q(-0.95, -0.46), q(0.95, -0.46), q(0.95, 0.46), q(-0.95, 0.46)];
      const bolt = [q(0.12, -0.42), q(-0.18, 0.04), q(0.04, 0.04), q(-0.12, 0.42), q(0.26, -0.1), q(0.04, -0.1), q(0.2, -0.42)];
      items.push(ln(note, 0, { closed: true, smooth: false, w: 3.4 }), ln(inner, 1, { closed: true, smooth: false, w: 1.8, tone: 0.5 }), ln(bolt, 2, { closed: true, smooth: false, w: 3 }),
        { hatch: note, color, gap: 9, alpha: 0.45, seed: seed + 3 }, { hatch: bolt, color: P().mustard, gap: 4, seed: seed + 4 });
    } else if (kind === 'engineer') {
      const head = IB.ellipse(x, y, 0.36 * u, 0.38 * u, 12), hat = [q(-0.42, -0.12), q(-0.36, -0.42), q(-0.12, -0.6), q(0.12, -0.6), q(0.36, -0.42), q(0.42, -0.12)];
      const shoulders = [q(-0.72, 1.0), q(-0.56, 0.6), q(-0.2, 0.48), q(0.2, 0.48), q(0.56, 0.6), q(0.72, 1.0)];
      items.push(ln(head, 0, { closed: true }), ln([...hat, q(0.56, -0.1), q(-0.56, -0.1)], 1, { closed: true, smooth: false, w: 3 }), ln(shoulders, 2, { w: 3 }),
        ln(IB.ellipse(x - 0.13 * u, y + 0.06 * u, 0.03 * u, 0.04 * u, 6), 3, { closed: true, w: 4, cost: 6 }), ln(IB.ellipse(x + 0.13 * u, y + 0.06 * u, 0.03 * u, 0.04 * u, 6), 4, { closed: true, w: 4, cost: 6 }),
        { hatch: [...hat, q(0.42, -0.12)], color, gap: 4, seed: seed + 5 });
    }
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskStreams(pg, [a, b], m, e, opts) — two streams that flow together: bands opts.w (64) px wide from a and from b (each [x, y]) curving into m, and one band on from m to e ending in an arrowhead. The first is hatched in opts.colors[0] (yellow), the second in opts.colors[1] (mustard) at the other slant, the joined band in both; opts.alphas ([1, 1]) lighten them (graphite wants about 0.4). Window opts.at, opts.dur (default 2.2 s): the first band 0.3, the second 0.3, the joined one the rest. */
  IB.muskStreams = (pg, [a, b], m, e, o = {}) => {
    const { w = 64, colors = [P().yellow, P().mustard], alphas = [1, 1], seed = 1900 } = o, dur = o.dur || 2.2, win = { ...o, dur };
    const curve = (p0, p1, n = 16) => { const c = [(p0[0] + p1[0]) / 2, p0[1]], d = [(p0[0] + p1[0]) / 2, p1[1]]; return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, s = 1 - t; return [s * s * s * p0[0] + 3 * s * s * t * c[0] + 3 * s * t * t * d[0] + t * t * t * p1[0], s * s * s * p0[1] + 3 * s * s * t * c[1] + 3 * s * t * t * d[1] + t * t * t * p1[1]]; }); };
    const edges = (line, hw, taperEnd = 1) => {
      const L = [], R = [];
      line.forEach((p, i) => { const q0 = line[Math.max(0, i - 1)], q1 = line[Math.min(line.length - 1, i + 1)], dx = q1[0] - q0[0], dy = q1[1] - q0[1], n = Math.hypot(dx, dy) || 1, k = hw * (1 - (1 - taperEnd) * (i / (line.length - 1))); L.push([p[0] - (dy / n) * k, p[1] + (dx / n) * k]); R.push([p[0] + (dy / n) * k, p[1] - (dx / n) * k]); });
      return [L, R];
    };
    const band = (line, color, alpha, angle, hw, k) => { const [L, R] = edges(line, hw); return [{ pts: L, w: 3.2, seed: seed + k }, { pts: R, w: 3.2, seed: seed + k + 1 }, { hatch: [...L, ...R.slice().reverse()], color, alpha, angle, gap: 7, seed: seed + k + 2 }]; };
    const A = curve(a, m), B = curve(b, m);
    IB.sketch(pg, band(A, colors[0], alphas[0], -1.0, w / 2, 0), { seed, ...sub(win, 0, 0.3) });
    IB.sketch(pg, band(B, colors[1], alphas[1], 1.0, w / 2, 10), { seed: seed + 10, ...sub(win, 0.3, 0.6) });
    const hw = w * 0.62, jl = [[m[0], m[1] - hw], [e[0] - w * 0.9, e[1] - hw]], jr = [[m[0], m[1] + hw], [e[0] - w * 0.9, e[1] + hw]];
    const head = [[e[0] - w * 0.9, e[1] - hw * 1.7], e, [e[0] - w * 0.9, e[1] + hw * 1.7]], body = [jl[0], jl[1], head[0], e, head[2], jr[1], jr[0]];
    IB.sketch(pg, [{ pts: jl, w: 3.2, smooth: false, seed: seed + 20 }, { pts: jr, w: 3.2, smooth: false, seed: seed + 21 }, { pts: [jl[1], ...head, jr[1]], w: 3.4, smooth: false, seed: seed + 22 },
      { hatch: body, color: colors[0], alpha: alphas[0], angle: -1.0, gap: 8, seed: seed + 23 }, { hatch: body, color: colors[1], alpha: alphas[1], angle: 1.0, gap: 9, seed: seed + 24 }], { seed: seed + 20, ...sub(win, 0.6, 1) });
    return o.at == null ? 0 : o.at + dur;
  };

  /* muskLadder(pg, [x, y, w, h], opts) — a ladder standing in the box (a hierarchy): two rails a little out of true, opts.rungs (6) rungs, the top one hatched in opts.color (mustard), opts.people ([[rung index from the top, how many], ...]) small doodled people standing on those rungs, and opts.labels ([[rung index from the top, text], ...]) written right of the ladder at those rungs (opts.px 48). Strokes: rails, rungs, the top rung's colour, the people, the labels. */
  IB.muskLadder = (pg, [x, y, w, h], o = {}) => {
    const { rungs = 6, color = P().mustard, labels = [], people = [], px = 48, seed = 2000 } = o, step = h / (rungs + 0.4);
    const items = [{ pts: [[x + 6, y], [x + 2, y + h * 0.5], [x, y + h]], w: 4, seed }, { pts: [[x + w - 6, y], [x + w - 2, y + h * 0.5], [x + w, y + h]], w: 4, seed: seed + 1 }];
    for (let i = 0; i < rungs; i++) { const yy = y + step * (i + 0.7); items.push({ pts: [[x + 4, yy], [x + w - 4, yy - 3]], w: 3.6, smooth: false, seed: seed + 2 + i, cost: w * 0.6 }); }
    const r0 = y + step * 0.7;
    items.push({ hatch: [[x + 6, r0 - 3], [x + w - 6, r0 - 6], [x + w - 6, r0 + 18], [x + 6, r0 + 21]], color, gap: 5, seed: seed + 20 });
    // little people standing on rungs: a head and shoulders each, spread across the rung
    people.forEach(([i, n], k) => { const ry = y + step * (i + 0.7) - 4, hr = 15; for (let j = 0; j < n; j++) { const px0 = x + (w * (j + 1)) / (n + 1), hy = ry - hr * 2.9; items.push({ pts: IB.ellipse(px0, hy, hr, hr * 1.05, 10), closed: true, w: 2.8, seed: seed + 50 + k * 5 + j, cost: 30 }, { pts: [[px0 - hr * 1.3, ry], [px0 - hr * 1.0, hy + hr * 1.35], [px0 + hr * 1.0, hy + hr * 1.35], [px0 + hr * 1.3, ry]], w: 2.8, seed: seed + 70 + k * 5 + j, cost: 30 }); } });
    labels.forEach(([i, text], k) => items.push({ text, x: x + w + 34, y: y + step * (i + 0.7) + px * 0.32, px, seed: seed + 30 + k }));
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskRoad(pg, [x, y, w, h], opts) — a brick road running away from the viewer: wide at the bottom of the box, narrowing toward its top, laid in opts.rows (6) courses of bricks. The far courses are old bricks hatched in graphite; the near ones (opts.fresh, 3) are new bricks hatched by turns in opts.colors (mint and a soft rose: the source's green and pink bricks). A small sign on a post stands off its left edge (opts.side 'right': its right) with opts.sign written on it (opts.px 46). Window opts.at, opts.dur (default 2.6 s): the edges and the sign 0.25, the courses and joints 0.3 walked in one go, the old bricks 0.15, the new ones the rest, from the far end toward the viewer. */
  IB.muskRoad = (pg, [x, y, w, h], o = {}) => {
    const { rows = 6, fresh = 3, colors = [P().mint, PINK], sign = '', side = 'left', px = 46, seed = 2100 } = o, dur = o.dur || 2.6, win = { ...o, dur };
    const cx = x + w / 2, topW = w * 0.24, rowY = (k) => y + h * Math.pow(k / rows, 1.35), halfAt = (yy) => topW / 2 + ((yy - y) / h) * (w - topW) / 2;
    const edgeL = [[cx - topW / 2, y], [x, y + h]], edgeR = [[cx + topW / 2, y], [x + w, y + h]];
    // the sign stands just off the road's left (or, with opts.side 'right', right) edge a quarter of the way down
    const sy = y + h * 0.25, sx = side === 'right' ? cx + halfAt(sy) + 150 : cx - halfAt(sy) - 150, board = [[sx - 110, sy - 70], [sx + 110, sy - 74], [sx + 110, sy + 4], [sx - 110, sy + 8]];
    const signItems = [{ pts: edgeL, w: 3.6, smooth: false, seed }, { pts: edgeR, w: 3.6, smooth: false, seed: seed + 1 }];
    if (sign) signItems.push({ pts: [[sx, sy + 6], [sx + 2, sy + 210]], w: 3.6, smooth: false, seed: seed + 2 }, { pts: board, closed: true, smooth: false, w: 3.2, seed: seed + 3 }, { text: sign, x: sx, y: sy - 18, px, align: 'center', seed: seed + 4 });
    IB.sketch(pg, signItems, { seed, ...sub(win, 0, 0.25) });
    const strokes = [], bricks = [];
    for (let k = 1; k < rows; k++) { const yy = rowY(k), hw = halfAt(yy); strokes.push([[cx - hw, yy], [cx + hw, yy]]); }
    for (let k = 0; k < rows; k++) {
      const y0 = rowY(k), y1 = rowY(k + 1), n = 3, off = k % 2 ? 0.5 : 0;
      const at = (yy, v) => cx - halfAt(yy) + 2 * halfAt(yy) * v;
      const cuts = [0]; for (let i = 1; i <= n; i++) { const v = (i - off) / n; if (v > 0.02 && v < 0.98) cuts.push(v); } cuts.push(1);
      cuts.slice(1, -1).forEach((v) => strokes.push([[at(y0, v), y0 + 2], [at(y1, v), y1 - 2]]));
      for (let i = 0; i < cuts.length - 1; i++) bricks.push({ k, i, poly: [[at(y0, cuts[i]) + 3, y0 + 3], [at(y0, cuts[i + 1]) - 3, y0 + 3], [at(y1, cuts[i + 1]) - 3, y1 - 3], [at(y1, cuts[i]) + 3, y1 - 3]] });
    }
    walk(pg, strokes, { seed: seed + 10, ...sub(win, 0.25, 0.55) });
    const old = bricks.filter((b) => b.k < rows - fresh), fr = bricks.filter((b) => b.k >= rows - fresh);
    IB.sketch(pg, old.map((b, i) => ({ hatch: b.poly, color: IB.SHEET.lead, alpha: 0.32, gap: 6, w: 2, seed: seed + 40 + i })), { seed: seed + 40, ...sub(win, 0.55, 0.7) });
    IB.sketch(pg, fr.map((b, i) => ({ hatch: b.poly, color: colors[(b.k + b.i) % 2], gap: 7, seed: seed + 80 + i })), { seed: seed + 80, ...sub(win, 0.7, 1) });
    return o.at == null ? 0 : o.at + dur;
  };
  /* muskRoad.rowY(box, rows, k) — the y of course line k of the road in the box (0 its far end, rows its near end), to place labels by. */
  IB.muskRoad.rowY = ([, y, , h], rows, k) => y + h * Math.pow(k / rows, 1.35);

  /* muskBell(pg, [cx, base, sd], opts) — a bell curve of a population: the baseline, the curve opts.h (300) tall with sd px per standard deviation out to opts.reach (3.2) each side, and with opts.tail (a z) the top tail from z on hatched in opts.color (yellow, opts.alpha 1) behind a dashed cut line. opts.only: 'curve' draws the baseline and curve, 'tail' the cut and its hatching (so a later tail can be drawn on a curve already standing); both by default. */
  IB.muskBell = (pg, [cx, base, sd], o = {}) => {
    const { h = 300, reach = 3.2, tail = null, color = P().yellow, alpha = 1, only = null, seed = 2200 } = o;
    const f = (v) => base - h * Math.exp(-v * v / 2), n = 48, curve = Array.from({ length: n + 1 }, (_, i) => { const v = -reach + (2 * reach * i) / n; return [cx + v * sd, f(v)]; });
    const items = [];
    if (only !== 'tail') items.push({ pts: [[cx - (reach + 0.25) * sd, base], [cx + (reach + 0.25) * sd, base]], w: 3, smooth: false, seed }, { pts: curve, w: 3.8, seed: seed + 1 });
    if (only !== 'curve' && tail != null) {
      const tx = cx + tail * sd, poly = [[tx, base]];
      for (let i = 0; i <= 16; i++) { const v = tail + ((reach - tail) * i) / 16; poly.push([cx + v * sd, f(v)]); }
      poly.push([cx + reach * sd, base]);
      const dash = []; for (let yy = base; yy > f(tail) - 60; yy -= 26) dash.push([[tx, yy], [tx, Math.max(f(tail) - 60, yy - 14)]]);
      dash.forEach((d, i) => items.push({ pts: d, w: 2.6, smooth: false, seed: seed + 10 + i, cost: 4 }));
      items.push({ hatch: poly, color, alpha, gap: 5, seed: seed + 30, cost: 50 });
    }
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskTailZoom(pg, [cx, base, sd, h], z, [zx, zy, r], opts) — a call-out on a bell of IB.muskBell's geometry: a small ring round its top tail at z, two lines out to a big ring at [zx, zy] of radius r, and inside it the curve from z - 0.7 on drawn large (its baseline across the ring) with the tail from z on hatched dense in opts.color (mustard): a sliver too thin to see on the bell itself. Strokes: the small ring, the two lines, the big ring, the baseline, the curve, the hatching. */
  IB.muskTailZoom = (pg, [cx, base, sd, h], z, [zx, zy, r], o = {}) => {
    const { color = P().mustard, seed = 2300 } = o, tx = cx + z * sd, ty = base - 14;
    const v0 = z - 0.7, v1 = z + 0.9, f = (v) => Math.exp(-v * v / 2), bl = zy + r * 0.42, X = (v) => zx - r * 0.82 + ((v - v0) / (v1 - v0)) * r * 1.64, Y = (v) => bl - (f(v) / f(v0)) * r * 1.05;
    const curve = Array.from({ length: 25 }, (_, i) => { const v = v0 + ((v1 - v0) * i) / 24; return [X(v), Math.max(zy - r * 0.9, Y(v))]; });
    const poly = [[X(z), bl]]; for (let i = 0; i <= 12; i++) { const v = z + ((v1 - z) * i) / 12; poly.push([X(v), Y(v)]); } poly.push([X(v1), bl]);
    const half = Math.sqrt(r * r - (bl - zy) * (bl - zy)) - 4;
    const a = Math.atan2(zy - ty, zx - tx), nx = -Math.sin(a), ny = Math.cos(a), r0 = 26;
    const items = [
      { pts: IB.ellipse(tx, ty, r0, r0, 12), closed: true, w: 2.8, seed },
      { pts: [[tx + nx * r0, ty + ny * r0], [zx + nx * r * 0.97 - Math.cos(a) * r * 0.25, zy + ny * r * 0.97 - Math.sin(a) * r * 0.25]], w: 2.2, tone: 0.55, smooth: false, seed: seed + 1 },
      { pts: [[tx - nx * r0, ty - ny * r0], [zx - nx * r * 0.97 - Math.cos(a) * r * 0.25, zy - ny * r * 0.97 - Math.sin(a) * r * 0.25]], w: 2.2, tone: 0.55, smooth: false, seed: seed + 2 },
      { pts: IB.ellipse(zx, zy, r, r, 28), closed: true, w: 3.6, seed: seed + 3 },
      { pts: [[zx - half, bl], [zx + half, bl]], w: 3, smooth: false, seed: seed + 4 },
      { pts: curve, w: 3.6, seed: seed + 5 },
      { hatch: poly, color, gap: 4, cross: true, seed: seed + 6, cost: 40 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskStage(pg, [x, y, w, h], opts) — a theatre stage in the box (the show and who gets to be its protagonist): the stage's front edge and floor, a curtain gathered at each side (hatched in opts.curtain, lavender... by default mustard), a valance along the top, and a spotlight from the top centre: a cone down to a pool of light on the floor, hatched lightly in opts.light (yellow), left empty for whoever stands there. Strokes: floor, curtains, valance, cone, pool, colours. */
  IB.muskStage = (pg, [x, y, w, h], o = {}) => {
    const { curtain = P().mustard, light = P().yellow, seed = 2400 } = o, fy = y + h * 0.82, cx = x + w / 2;
    const floor = [[x, fy], [x + w, fy], [x + w - 20, y + h], [x + 20, y + h]];
    const curtL = [[x, y + h * 0.08], [x + w * 0.2, y + h * 0.08], [x + w * 0.12, y + h * 0.4], [x + w * 0.08, fy - 10], [x, fy]];
    const curtR = curtL.map(([px, py]) => [2 * cx - px, py]);
    const val = [[x - 10, y], [x + w + 10, y], [x + w + 10, y + h * 0.08], ...Array.from({ length: 9 }, (_, i) => [x + w + 10 - ((w + 20) * (i + 0.5)) / 9, y + h * 0.08 + (i % 2 ? 0 : 22)]), [x - 10, y + h * 0.08]];
    const pool = IB.ellipse(cx, fy + (y + h - fy) * 0.45, w * 0.17, (y + h - fy) * 0.32, 18);
    const lamp = [cx, y + h * 0.12], cone = [lamp, [cx - w * 0.17, fy + (y + h - fy) * 0.45], [cx + w * 0.17, fy + (y + h - fy) * 0.45]];
    const items = [
      { pts: floor, closed: true, smooth: false, w: 3.6, seed },
      { pts: curtL, w: 3.2, seed: seed + 1 }, { pts: curtR, w: 3.2, seed: seed + 2 },
      { pts: [[x + w * 0.06, y + h * 0.12], [x + w * 0.05, fy - 16]], w: 2, tone: 0.5, seed: seed + 3, cost: 20 }, { pts: [[x + w * 0.94, y + h * 0.12], [x + w * 0.95, fy - 16]], w: 2, tone: 0.5, seed: seed + 4, cost: 20 },
      { pts: val, closed: true, smooth: false, w: 3, seed: seed + 5 },
      { pts: [cone[1], lamp, cone[2]], w: 2.4, tone: 0.55, smooth: false, seed: seed + 6 },
      { pts: pool, closed: true, w: 3, seed: seed + 7 },
      { hatch: curtL, color: curtain, gap: 7, seed: seed + 8 }, { hatch: curtR, color: curtain, gap: 7, seed: seed + 9 }, { hatch: val, color: curtain, gap: 6, seed: seed + 10 },
      { hatch: [...cone, ...pool.slice(9, 18).reverse()], color: light, gap: 9, alpha: 0.45, seed: seed + 11 }, { hatch: pool, color: light, gap: 5, seed: seed + 12 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };
  /* muskStage.spot(box) — the centre of the stage's pool of light, where a protagonist would stand. */
  IB.muskStage.spot = ([x, y, w, h]) => { const fy = y + h * 0.82; return [x + w / 2, fy + (y + h - fy) * 0.45]; };

  /* muskCone(pg, [x, y], opts) — consciousness spread to the stars: a small Earth at [x, y] (r opts.r, 46) with a light cone opening to its right, opts.len (420) long and opts.spread (0.32 rad each side), hatched lightly in opts.color (yellow), with five small stars in its far half. */
  IB.muskCone = (pg, [x, y], o = {}) => {
    const { r = 46, len = 420, spread = 0.32, color = P().yellow, seed = 2500 } = o;
    const a = [x + r * 0.9, y - r * 0.35], b = [x + r * 0.9, y + r * 0.35], ea = [x + len, y - Math.tan(spread) * len], eb = [x + len, y + Math.tan(spread) * len];
    const star = (sx, sy, s, k) => ({ pts: [[sx, sy - s], [sx + s * 0.25, sy - s * 0.25], [sx + s, sy], [sx + s * 0.25, sy + s * 0.25], [sx, sy + s], [sx - s * 0.25, sy + s * 0.25], [sx - s, sy], [sx - s * 0.25, sy - s * 0.25]], closed: true, smooth: false, w: 2.4, seed: seed + k, cost: 14 });
    const items = [
      { pts: IB.ellipse(x, y, r, r, 14), closed: true, w: 3.4, seed },
      { pts: [[x - r * 0.62, y - r * 0.2], [x - r * 0.2, y - r * 0.55], [x + r * 0.18, y - r * 0.3], [x + r * 0.05, y + r * 0.05], [x - r * 0.35, y + r * 0.32], [x - r * 0.6, y + r * 0.1]], closed: true, w: 2.4, seed: seed + 1, cost: 20 },
      { pts: [a, ea], w: 3, smooth: false, seed: seed + 2 }, { pts: [b, eb], w: 3, smooth: false, seed: seed + 3 },
      star(x + len * 0.62, y - len * 0.12, 16, 4), star(x + len * 0.82, y + len * 0.1, 20, 5), star(x + len * 0.92, y - len * 0.2, 13, 6), star(x + len * 0.7, y + len * 0.2, 12, 7), star(x + len * 0.5, y + len * 0.02, 11, 8),
      { hatch: [a, ea, eb, b], color, gap: 10, alpha: 0.4, seed: seed + 10 }, { hatch: IB.ellipse(x, y, r - 4, r - 4, 14), color: P().sky, gap: 6, seed: seed + 11 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskKneel(pg, [x, base], opts) — a plain stick figure kneeling on the ground line at `base`, facing right, head bowed and both hands down before it, opts.s (1) about 170 px tall: a person kneeling before what is in front of it (no one in particular). */
  IB.muskKneel = (pg, [x, b], o = {}) => {
    const { s = 1, seed = 2600 } = o, q = (dx, dy) => [x + dx * s, b + dy * s];
    const items = [
      { pts: [q(-120, 0), q(140, 0)], w: 2.6, tone: 0.6, smooth: false, seed },
      { pts: IB.ellipse(x + 34 * s, b - 118 * s, 20 * s, 21 * s, 10), closed: true, w: 3.4, seed: seed + 1 },
      { pts: [q(18, -100), q(-10, -72), q(-34, -36)], w: 3.6, seed: seed + 2 },
      { pts: [q(-34, -36), q(-8, -4), q(26, -2)], w: 3.4, seed: seed + 3 },
      { pts: [q(-34, -36), q(-62, -2), q(-92, 0)], w: 3.4, seed: seed + 4 },
      { pts: [q(8, -84), q(40, -48), q(58, -6)], w: 3.2, seed: seed + 5 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };
})(window);
