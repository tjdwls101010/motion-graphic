/* musk-13.js — the numbers and the explaining pictures of the thirteenth chapter of the "Elon Musk's endgame" lecture (lecture/musk-selling-transition), drawn in pencil on paper: how to sell a transition that few will come through. A life line from now to the end of a life with the transition that has to finish inside it, an empty chair (no successor), a shelter from the rain (the refuges on offer), gold bars and a passport, a filter that lets few through, the dashed path of a rocket leaving a planet (escape velocity), a summit with a flag (a future to be conquered), concentric rings round one man (the closer, the likelier to pass), and many hands into one machine (collective work). Needs ink.js, time.js and pencil.js. */
(function (g) {
  const MG = g.MG, IB = g.IB;
  const P = () => IB.SHEET.pencil;
  const sub = (o, a, b) => (o.at == null ? {} : { at: o.at + o.dur * a, dur: o.dur * (b - a) });

  /* MUSK_TRANSITION — the section "필터를 통과할 사람이 극소수라면 전환기를 어떻게 팔 것인가" and "두려운 미래가 두렵지 않게 들리는 이유: 남성적 의지와 파스칼의 내기" of the source: Musk has no real succession plan; he holds 85 % of SpaceX's voting shares, and if he died tomorrow people would just wait for them to be distributed, so he leans on the transition finishing in his lifetime (from now to the milestone ten years on, to the end of his life); the refuges far-right and neoliberal thinkers offered (whiteness, gold reserves, the value of citizenship, Bannon's point in Trump's first campaign); the answer is the ethno-nationalist, social-war script politicians have used for more than 100 years; Trump's third presidential campaign; "the world spirit on horseback". */
  IB.MUSK_TRANSITION = {
    voting: 0.85, votingLabel: '85%',
    stops: ['지금', '10년 뒤 이정표', '생의 끝'],
    refuges: ['너의 백인성이 너를 구하리라', '금 보유고가 너를 구하리라', '시민권의 가치가 너를 구하리라'],
    script: '100년 넘게', campaign: '세 번째 대선 캠페인', horse: '말 위의 세계정신',
  };

  // many short strokes walked in one window (as in musk-12.js): stroke k shows over its share of the window by length
  const walk = (pg, strokes, o, extra = {}) => {
    const L = strokes.map((p) => IB.pathLength(p)), tot = L.reduce((a, b) => a + b, 0);
    const u = o.at == null ? 1 : MG.clamp((IB.twos(pg.t) - o.at) / o.dur), go = IB.strokeEase(u) * tot;
    let s = 0;
    strokes.forEach((p, k) => { if (go > s) IB.lead(pg, p, { w: 2.6, wob: 0.6, smooth: false, seed: (o.seed || 1) + k, ...extra, u: MG.clamp((go - s) / L[k]) }); s += L[k]; });
  };

  /* muskLifeline(pg, [x0, x1, y], opts) — a life drawn as a time line: an arrow from x0 to x1 at y with ticks at opts.stops (shares of its length, [0, 0.38, 1]), the last one a short double bar (the end), and the transition as a band above the line from x0 to opts.until (a share, 0.9), hatched in opts.color (mustard) and closed by a bracket. Strokes: the line, its head, the ticks, the band's outline, its colour. */
  IB.muskLifeline = (pg, [x0, x1, y], o = {}) => {
    const { stops = [0, 0.38, 1], until = 0.9, color = P().mustard, seed = 2700 } = o, X = (f) => x0 + (x1 - x0) * f, bx = X(until);
    const items = [{ pts: [[x0, y], [x1 + 40, y]], w: 3.8, smooth: false, seed }, { pts: [[x1 + 18, y - 14], [x1 + 42, y], [x1 + 18, y + 14]], w: 3.4, smooth: false, seed: seed + 1 }];
    stops.forEach((f, i) => items.push({ pts: [[X(f), y - 18], [X(f), y + 18]], w: 3.4, smooth: false, seed: seed + 2 + i, cost: 20 }));
    const last = X(stops[stops.length - 1]);
    items.push({ pts: [[last + 10, y - 18], [last + 10, y + 18]], w: 3.4, smooth: false, seed: seed + 9, cost: 20 });
    const band = [[x0, y - 70], [bx, y - 70], [bx, y - 30], [x0, y - 30]];
    items.push({ pts: [[x0, y - 30], [x0, y - 70], [bx, y - 70], [bx, y - 30]], w: 3, smooth: false, seed: seed + 10 }, { hatch: band, color, gap: 6, seed: seed + 11 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskSign13(pg, [x, y], kind, opts) — a small pencil sign centred on [x, y], about 150 px across at opts.s = 1, coloured in opts.color (yellow):
       'chair'     an empty chair seen from the side (no one to take the seat)
       'gold'      three gold bars stacked (gold reserves)
       'passport'  a passport with a globe on its cover (the value of citizenship)
       'hourglass' an hourglass with its sand running out
     Strokes: outlines, then the colour. */
  IB.muskSign13 = (pg, [x, y], kind, o = {}) => {
    const { s = 1, color = P().yellow, seed = 2800 } = o, u = 75 * s, q = (a, b) => [x + a * u, y + b * u];
    const ln = (pts, k, extra = {}) => ({ pts, w: 3.2, seed: seed + k, smooth: false, ...extra });
    const items = [];
    if (kind === 'chair') {
      const seat = [q(-0.5, 0.05), q(0.5, 0.05), q(0.5, 0.2), q(-0.5, 0.2)], back = [q(-0.5, 0.05), q(-0.5, -0.9), q(-0.32, -0.9), q(-0.32, 0.05)];
      items.push(ln(back, 0, { closed: true }), ln(seat, 1, { closed: true }), ln([q(-0.45, 0.2), q(-0.45, 0.9)], 2, { w: 3.4 }), ln([q(0.45, 0.2), q(0.45, 0.9)], 3, { w: 3.4 }),
        { hatch: back, color, gap: 6, seed: seed + 4 }, { hatch: seat, color, gap: 5, seed: seed + 5 });
    } else if (kind === 'gold') {
      const bar = (cx, cy) => [[cx - 0.42 * u, cy + 0.14 * u], [cx - 0.3 * u, cy - 0.14 * u], [cx + 0.3 * u, cy - 0.14 * u], [cx + 0.42 * u, cy + 0.14 * u]];
      const bars = [bar(x - 0.45 * u, y + 0.3 * u), bar(x + 0.45 * u, y + 0.3 * u), bar(x, y)];
      bars.forEach((b, i) => items.push(ln(b, i, { closed: true })));
      bars.forEach((b, i) => items.push({ hatch: b, color: P().mustard, gap: 5, seed: seed + 5 + i }));
    } else if (kind === 'passport') {
      const cover = [q(-0.5, -0.7), q(0.5, -0.7), q(0.5, 0.7), q(-0.5, 0.7)];
      items.push(ln(cover, 0, { closed: true }), ln(IB.ellipse(x, y - 0.12 * u, 0.26 * u, 0.26 * u, 14), 1, { closed: true, smooth: true, w: 2.6 }),
        ln([q(-0.26, -0.12), q(0.26, -0.12)], 2, { w: 2.2, cost: 10 }), ln(IB.ellipse(x, y - 0.12 * u, 0.11 * u, 0.26 * u, 12), 3, { closed: true, smooth: true, w: 2.2, cost: 12 }),
        ln([q(-0.3, 0.45), q(0.3, 0.45)], 4, { w: 2.4, cost: 12 }), { hatch: cover, color, gap: 7, alpha: 0.7, seed: seed + 5 });
    } else if (kind === 'hourglass') {
      const glass = [q(-0.4, -0.8), q(0.4, -0.8), q(0.06, 0), q(0.4, 0.8), q(-0.4, 0.8), q(-0.06, 0)];
      const sand = [q(-0.3, 0.8), q(0.3, 0.8), q(0, 0.42)];
      items.push(ln([q(-0.5, -0.8), q(0.5, -0.8)], 0, { w: 4 }), ln([q(-0.5, 0.8), q(0.5, 0.8)], 1, { w: 4 }), ln(glass, 2, { closed: true, w: 3 }), ln([q(0, 0), q(0, 0.42)], 3, { w: 2, cost: 8 }),
        { hatch: sand, color: P().mustard, gap: 4, seed: seed + 4 }, { hatch: [q(-0.12, -0.18), q(0.12, -0.18), q(0.04, -0.04), q(-0.04, -0.04)], color: P().mustard, gap: 3, seed: seed + 5 });
    }
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskShelter(pg, [x, y, w, h], opts) — a shelter in the rain (somewhere safe in uncertain times): a gabled roof hatched in opts.color (sky) on two posts with a ground line under it, and slanting rain outside it on both sides, walked in one go. Window opts.at, opts.dur (default 1.6 s): the roof and posts 0.6, the rain the rest. */
  IB.muskShelter = (pg, [x, y, w, h], o = {}) => {
    const { color = P().sky, seed = 2900 } = o, dur = o.dur || 1.6, win = { ...o, dur }, cx = x + w / 2, ey = y + h * 0.3;
    const roof = [[x - 30, ey], [cx, y], [x + w + 30, ey], [x + w + 6, ey + 22], [cx, y + 30], [x - 6, ey + 22]];
    IB.sketch(pg, [{ pts: roof, closed: true, smooth: false, w: 3.6, seed }, { pts: [[x + 24, ey + 16], [x + 26, y + h]], w: 3.6, smooth: false, seed: seed + 1 }, { pts: [[x + w - 24, ey + 16], [x + w - 22, y + h]], w: 3.6, smooth: false, seed: seed + 2 },
      { pts: [[x - 120, y + h], [x + w + 120, y + h]], w: 2.4, tone: 0.6, smooth: false, seed: seed + 3 }, { hatch: roof, color, gap: 7, seed: seed + 4 }], { seed, ...sub(win, 0, 0.6) });
    const rain = [];
    for (let i = 0; i < 14; i++) { const side = i % 2 ? 1 : -1, rx = side < 0 ? x - 150 + (i >> 1) * 14 : x + w + 40 + (i >> 1) * 14, ry = y - 40 + MG.hash(seed, i) * h * 0.8; rain.push([[rx + 16, ry], [rx, ry + 46]]); }
    walk(pg, rain, { seed: seed + 10, ...sub(win, 0.6, 1) }, { w: 2.2, tone: 0.6 });
    return o.at == null ? 0 : o.at + dur;
  };

  /* muskFilter(pg, [x, y, w, h], opts) — a filter standing in the box: a wide mouth at the top (an ellipse w across), its sides narrowing to a short spout at the bottom (opts.spout, 0.12 of w wide), with a mesh across its mouth (four lines) and the inside hatched lightly in opts.color (graphite). Strokes: mouth, sides, spout, mesh, colour. */
  IB.muskFilter = (pg, [x, y, w, h], o = {}) => {
    const { spout = 0.12, color = IB.SHEET.lead, seed = 3000 } = o, cx = x + w / 2, sw = (w * spout) / 2, ny = y + h * 0.78;
    const mouth = IB.ellipse(cx, y, w / 2, w * 0.09, 20);
    const items = [
      { pts: mouth, closed: true, w: 3.4, seed },
      { pts: [[x, y], [cx - sw, ny], [cx - sw, y + h]], w: 3.6, smooth: false, seed: seed + 1 },
      { pts: [[x + w, y], [cx + sw, ny], [cx + sw, y + h]], w: 3.6, smooth: false, seed: seed + 2 },
    ];
    [-0.6, -0.2, 0.2, 0.6].forEach((k, i) => items.push({ pts: [[cx + k * w * 0.42 - 20, y - w * 0.07 * Math.sqrt(1 - k * k)], [cx + k * w * 0.42 + 20, y + w * 0.07 * Math.sqrt(1 - k * k)]], w: 2, tone: 0.6, smooth: false, seed: seed + 3 + i, cost: 10 }));
    items.push({ hatch: [[x + 8, y + 6], [x + w - 8, y + 6], [cx + sw - 2, ny], [cx + sw - 2, y + h], [cx - sw + 2, y + h], [cx - sw + 2, ny]], color, alpha: 0.18, gap: 9, seed: seed + 10 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskEscape(pg, [x, y], opts) — leaving a planet: the curve of a planet's surface low at the left (the top of a circle of radius opts.r, 260, closed and coloured by its chord), a dashed path that lifts off it and bends up and away to the right, opts.len (620) long, ending in an arrowhead, and a dashed outer ring the path crosses (the escape) labelled by the caller. The dashes are walked in one go. Window opts.at, opts.dur (default 1.4 s): the planet 0.3, the ring 0.25, the path the rest. */
  IB.muskEscape = (pg, [x, y], o = {}) => {
    const { r = 260, len = 620, seed = 3100 } = o, dur = o.dur || 1.4, win = { ...o, dur };
    const planet = IB.ellipse(x, y + r, r, r, 30, Math.PI * 1.12, Math.PI * 1.88);
    IB.sketch(pg, [{ pts: planet, w: 3.6, seed }, { hatch: planet, color: P().sky, gap: 8, alpha: 0.5, seed: seed + 1 }], { seed, ...sub(win, 0, 0.3) });
    const ring = IB.ellipse(x, y + r, r + 150, r + 150, 40, Math.PI * 1.22, Math.PI * 1.7), dashes = [];
    for (let i = 0; i + 1 < ring.length; i += 2) dashes.push([ring[i], ring[i + 1]]);
    walk(pg, dashes, { seed: seed + 10, ...sub(win, 0.3, 0.55) }, { w: 2.2, tone: 0.55 });
    const path = Array.from({ length: 25 }, (_, i) => { const t = i / 24; return [x + 10 + t * len * 0.85, y - 6 - Math.pow(t, 1.7) * len * 0.75]; }), seg = [];
    for (let i = 0; i + 1 < path.length; i += 2) seg.push([path[i], path[i + 1]]);
    walk(pg, seg, { seed: seed + 40, ...sub(win, 0.55, 0.95) }, { w: 3.4 });
    const e = path[path.length - 1], d = path[path.length - 3], a = Math.atan2(e[1] - d[1], e[0] - d[0]);
    IB.sketch(pg, [{ pts: [[e[0] - 22 * Math.cos(a - 0.5), e[1] - 22 * Math.sin(a - 0.5)], e, [e[0] - 22 * Math.cos(a + 0.5), e[1] - 22 * Math.sin(a + 0.5)]], w: 3.4, smooth: false, seed: seed + 80 }], { seed: seed + 80, ...sub(win, 0.95, 1) });
    return o.at == null ? 0 : o.at + dur;
  };
  /* muskEscape.end([x, y], opts) — where the escape path's arrow ends, to put the rocket or a label by. */
  IB.muskEscape.end = ([x, y], o = {}) => { const { len = 620 } = o; return [x + 10 + len * 0.85, y - 6 - len * 0.75]; };

  /* muskSummit(pg, [x, base], opts) — a future to be conquered: a mountain of two peaks on a ground line at `base`, opts.w (520) wide and opts.h (380) tall, a flag on the higher peak (hatched in opts.color, mustard), a winding path up its face, and light hatching on its shaded side. Strokes: ground, ridge, path, pole, flag, colour. */
  IB.muskSummit = (pg, [x, b], o = {}) => {
    const { w = 520, h = 380, color = P().mustard, seed = 3200 } = o, q = (a, c) => [x + a * w, b - c * h];
    const ridge = [q(-0.5, 0), q(-0.22, 0.55), q(-0.1, 0.42), q(0.08, 1), q(0.28, 0.6), q(0.5, 0)];
    const top = q(0.08, 1), flag = [[top[0], top[1] - 110], [top[0] + 90, top[1] - 96], [top[0] + 80, top[1] - 70], [top[0], top[1] - 62]];
    const items = [
      { pts: [q(-0.62, 0), q(0.62, 0)], w: 2.6, tone: 0.6, smooth: false, seed },
      { pts: ridge, w: 3.8, smooth: false, seed: seed + 1 },
      { pts: [q(-0.15, 0.02), q(0.05, 0.18), q(-0.08, 0.34), q(0.12, 0.5), q(0.02, 0.68), q(0.08, 0.86)], w: 2.2, tone: 0.55, seed: seed + 2 },
      { pts: [top, [top[0], top[1] - 112]], w: 3.4, smooth: false, seed: seed + 3 },
      { pts: flag, closed: true, smooth: false, w: 3, seed: seed + 4 },
      { hatch: flag, color, gap: 5, seed: seed + 5 },
      { hatch: [q(0.08, 1), q(0.28, 0.6), q(0.5, 0), q(0.12, 0)], color: IB.SHEET.lead, alpha: 0.22, gap: 8, seed: seed + 6 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskRings(pg, [cx, cy], opts) — the closer, the likelier: opts.radii ([180, 300, 420]) dashed rings round a centre left for something placed there, and on each ring opts.per (5) small doodled heads, those on the inner opts.pass rings (1) with their shirts hatched in opts.color (yellow): the ones who come through. The rings are walked in one go. Window opts.at, opts.dur (default 2 s): the rings 0.4, the people the rest, from the inside out. */
  IB.muskRings = (pg, [cx, cy], o = {}) => {
    const { radii = [180, 300, 420], per = 5, pass = 1, color = P().yellow, seed = 3300 } = o, dur = o.dur || 2, win = { ...o, dur };
    const dashes = [];
    radii.forEach((r) => { const ring = IB.ellipse(cx, cy, r, r * 0.62, 48); for (let i = 0; i + 1 < ring.length; i += 2) dashes.push([ring[i], ring[i + 1]]); });
    walk(pg, dashes, { seed: seed + 1, ...sub(win, 0, 0.4) }, { w: 2.2, tone: 0.6 });
    const items = [], fills = [];
    radii.forEach((r, k) => { for (let j = 0; j < per; j++) {
      const a = -Math.PI * 0.9 + (j / per) * Math.PI * 2 + k * 0.5, px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r * 0.62, hr = 13;
      const sh = [[px - hr * 1.4, py + hr * 2.6], [px - hr * 1.1, py + hr * 1.3], [px + hr * 1.1, py + hr * 1.3], [px + hr * 1.4, py + hr * 2.6]];
      items.push({ pts: IB.ellipse(px, py, hr, hr * 1.05, 10), closed: true, w: 2.6, seed: seed + 10 + k * 10 + j, cost: 26 }, { pts: sh, w: 2.6, smooth: false, seed: seed + 40 + k * 10 + j, cost: 22 });
      if (k < pass) fills.push({ hatch: sh, color, gap: 4, seed: seed + 70 + j, cost: 10 });
    } });
    IB.sketch(pg, [...items, ...fills], { seed: seed + 10, ...sub(win, 0.4, 1) });
    return o.at == null ? 0 : o.at + dur;
  };
})(window);
