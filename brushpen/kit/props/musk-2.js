/* musk-2.js — the facts and the explaining pictures of the second chapter of the "Elon Musk's endgame" lecture (lecture/musk-three-dependencies), drawn in pencil on paper: the world's dependence on Musk as three slabs stacked under a globe (money, machines, message), the economy as a temple whose one pillar is him, a piggy bank for the savings that hold his shares, the one gate to low orbit with payloads queueing at it, a satellite's beam down to a spot, a frame that challenges bounce off, an echo chamber, and a wave of regulation. Needs ink.js, time.js, pencil.js, props/musk-1.js (and what it needs). */
(function (g) {
  const MG = g.MG, IB = g.IB;
  const P = () => IB.SHEET.pencil;

  /* MUSK_DEPEND — the second section of the source ("4억 5천만 달러로 사려는 것은 세계의 의존이다"), all of it Slobodian's answer: Musk wants to set harder the dependence he already enjoys, which comes in three layers, money, machines and message. Money: SpaceX is now among the world's top tech companies, and Tesla is a big share of the tech stocks people hold through pension funds and personal accounts, so attacking him is attacking a pillar of the US political economy and of the world's. Machines: SpaceX is the de facto monopoly launcher one has to go through to put anything in low orbit, and Starlink is becoming the basic means of communication for battlefield operations and rural consumers. Message: an ecosystem where his framing of problems and solutions goes unchallenged and cannot be challenged; the Twitter purchase of October 2022, long called one of the worst business failures in US history, was in Slobodian's reading quite effective at shutting people in his echo chamber; showing in the midterms that he can raise and drop candidates hones control of that ecosystem and gets ahead of the wave of regulation he fears will come with a Democratic majority. */
  IB.MUSK_DEPEND = {
    layers: ['돈', '기계', '메시지'],   // bottom to top, as the source lists them
    twitter: '2022년 10월',
  };

  /* muskLayerFace([cx, y, w], i, opts) — where the front face of slab i (0 the bottom) of IB.muskLayers lies: [x, y, w, h]. opts.h as for muskLayers. */
  IB.muskLayerFace = ([cx, y, w], i, o = {}) => { const h = o.h || 130; return [cx - w / 2, y - (i + 1) * h, w, h]; };

  /* muskLayers(pg, [cx, y, w], opts) — three slabs stacked on the paper, `y` the bottom of the lowest, w wide and opts.h (130) tall each, seen a little from above and the right (each slab's side face shows, the top slab's top face too). Built from the bottom up: each slab's outline, then the faces in opts.on (indices, all by default) hatched in opts.colors[i], then opts.labels written on the front faces (opts.px, 0.4 of h). opts.globe sits a globe of that radius on the top (outline, equator, meridian, land in opts.land, mint), drawn last. Strokes are few (about four a slab): it reads at 220 px wide as a map of where a chapter is. */
  IB.muskLayers = (pg, [cx, y, w], o = {}) => {
    const { h = 130, colors = [P().mustard, IB.SHEET.lead, P().mint], labels = [], on = [0, 1, 2], px = h * 0.4, globe = 0, land = P().mint, seed = 1600 } = o;
    const dx = w * 0.1, dy = -h * 0.42, items = [], fills = [], words = [];
    for (let i = 0; i < 3; i++) {
      const [x0, y0, , hh] = IB.muskLayerFace([cx, y, w], i, { h }), x1 = x0 + w, y1 = y0 + hh, inset = i * w * 0.025;
      const front = [[x0 + inset, y0], [x1 - inset, y0], [x1 - inset, y1], [x0 + inset, y1]];
      const side = [[x1 - inset, y0], [x1 - inset + dx, y0 + dy], [x1 - inset + dx, y1 + dy], [x1 - inset, y1]];
      items.push({ pts: [...front, front[0]], w: 3.6, smooth: false, seed: seed + i * 4 }, { pts: [side[1], side[2], side[3]], w: 3, smooth: false, seed: seed + i * 4 + 1 }, { pts: [side[0], side[1]], w: 3, smooth: false, seed: seed + i * 4 + 2, cost: 30 });
      if (i === 2) items.push({ pts: [[x0 + inset, y0], [x0 + inset + dx, y0 + dy], [x1 - inset + dx, y0 + dy]], w: 3, smooth: false, seed: seed + 13 });
      if (on.includes(i)) fills.push({ hatch: front, color: colors[i], gap: 8, alpha: colors[i] === IB.SHEET.lead ? 0.32 : 0.75, seed: seed + 20 + i }, { hatch: side, color: colors[i], gap: 10, alpha: colors[i] === IB.SHEET.lead ? 0.42 : 0.9, cross: true, seed: seed + 24 + i, cost: 30 });
      if (labels[i]) words.push({ text: labels[i], x: cx - dx * 0.1, y: y0 + hh / 2 + px * 0.34, px, align: 'center', seed: seed + 30 + i });
    }
    const all = [...items, ...fills, ...words];
    if (globe) {
      const gx = cx + dx * 0.5, gy = y - 3 * h + dy * 0.5 - globe * 0.92;
      all.push({ pts: IB.ellipse(gx, gy, globe, globe, 24), closed: true, w: 3.6, seed: seed + 40 },
        { pts: IB.ellipse(gx, gy, globe * 0.99, globe * 0.24, 14, 0.04, Math.PI - 0.04), w: 2.4, seed: seed + 41 },
        { pts: IB.ellipse(gx, gy, globe * 0.42, globe, 14, -Math.PI / 2, Math.PI / 2), w: 2.4, seed: seed + 42 });
      const blob = (pts) => pts.map(([u, v]) => [gx + u * globe, gy + v * globe]);
      [[[-0.66, -0.5], [-0.34, -0.66], [-0.2, -0.4], [-0.38, -0.12], [-0.22, 0.3], [-0.42, 0.56], [-0.62, 0.1]], [[0.08, -0.72], [0.48, -0.66], [0.72, -0.4], [0.4, -0.16], [0.38, 0.26], [0.16, 0.42], [0.08, 0.04], [0.16, -0.3]]]
        .forEach((l, k) => all.push({ hatch: blob(l), color: land, gap: 7, seed: seed + 44 + k }));
    }
    return IB.sketch(pg, all, { seed, ...o });
  };

  /* muskPillars(pg, [cx, base], opts) — an economy drawn as a temple standing on `base`: two steps, opts.n (5) columns, the beam with opts.label written on it (opts.px 46) and a pediment; opts.w (560) wide, about 0.8 w tall. Column opts.mark (index, none by default) is hatched in opts.color (mustard): the one pillar that is a man; with opts.markAt ({ at, dur }) that hatching comes later in its own window, so the temple can stand before the pillar is named. Strokes: steps, columns left to right, beam, pediment, colour, label. */
  IB.muskPillars = (pg, [cx, b], o = {}) => {
    const { w = 560, n = 5, label = '', px = 46, mark = -1, color = P().mustard, seed = 1640 } = o;
    const x0 = cx - w / 2, x1 = cx + w / 2, s1 = b - w * 0.04, s2 = s1 - w * 0.04, top = s2 - w * 0.46, beam = top - w * 0.11, peak = beam - w * 0.2;
    const items = [
      { pts: [[x0 - 20, b], [x1 + 20, b], [x1 + 20, s1], [x0 - 20, s1], [x0 - 20, b]], w: 3.4, smooth: false, seed },
      { pts: [[x0, s1], [x0, s2], [x1, s2], [x1, s1]], w: 3.2, smooth: false, seed: seed + 1 },
    ];
    const cw = w * 0.085, pitch = (w - w * 0.16) / (n - 1), cols = [];
    for (let k = 0; k < n; k++) {
      const c = x0 + w * 0.08 + k * pitch, col = [[c - cw / 2, s2], [c - cw / 2, top], [c + cw / 2, top], [c + cw / 2, s2]];
      cols.push(col);
      items.push({ pts: col, w: 3, smooth: false, seed: seed + 4 + k }, { pts: [[c, s2 - 8], [c, top + 8]], w: 1.6, tone: 0.4, smooth: false, seed: seed + 20 + k, cost: 14 });
    }
    items.push({ pts: [[x0 - 10, top], [x1 + 10, top], [x1 + 10, beam], [x0 - 10, beam], [x0 - 10, top]], w: 3.4, smooth: false, seed: seed + 30 },
      { pts: [[x0 - 26, beam], [cx, peak], [x1 + 26, beam], [x0 - 26, beam]], w: 3.4, smooth: false, seed: seed + 31 });
    const fill = mark >= 0 && mark < n ? { hatch: cols[mark], color, gap: 6, cross: true, seed: seed + 32 } : null;
    if (fill && !o.markAt) items.push(fill);
    if (label) items.push({ text: label, x: cx, y: (top + beam) / 2 + px * 0.34, px, align: 'center', seed: seed + 33 });
    if (fill && o.markAt) IB.sketch(pg, [fill], { seed: seed + 32, ...(o.at == null ? {} : o.markAt) });
    return IB.sketch(pg, items, { seed, ...o });
  };
  /* muskPillarAt([cx, base], k, opts) — the centre of column k of muskPillars at the same place and opts: [x, y]. */
  IB.muskPillarAt = ([cx, b], k, o = {}) => { const { w = 560, n = 5 } = o, s2 = b - w * 0.08, top = s2 - w * 0.46; return [cx - w / 2 + w * 0.08 + k * ((w - w * 0.16) / (n - 1)), (s2 + top) / 2]; };

  /* muskPiggy(pg, [x, y], opts) — savings as a piggy bank centred on [x, y], about 300 x 210 px at opts.s = 1, facing right: body, snout with two nostrils, ear, eye, four short legs, a curled tail, the coin slot on its back, and the body hatched in opts.color (yellow). */
  IB.muskPiggy = (pg, [x, y], o = {}) => {
    const { s = 1, color = P().yellow, seed = 1680 } = o, q = (a, b) => [x + a * s, y + b * s];
    const body = IB.ellipse(x, y, 130 * s, 88 * s, 22);
    const items = [
      { pts: body, closed: true, w: 3.6, seed },
      { pts: IB.ellipse(x + 136 * s, y + 4 * s, 18 * s, 30 * s, 12), closed: true, w: 3.2, seed: seed + 1 },
      { pts: [q(70, -70), q(84, -118), q(104, -66)], w: 3.2, seed: seed + 2 },
      { pts: IB.ellipse(x + 82 * s, y - 24 * s, 5 * s, 6 * s, 6), closed: true, w: 3, seed: seed + 3, cost: 10 },
      ...[-78, -34, 30, 74].map((a, i) => ({ pts: [q(a - 12, 66 + (i % 2) * 6), q(a - 14, 112), q(a + 14, 112), q(a + 12, 64 + (i % 2) * 6)], w: 3, smooth: false, seed: seed + 4 + i })),
      { pts: [q(-128, -10), q(-158, -22), q(-150, -44), q(-136, -30), q(-160, -4)], w: 2.8, seed: seed + 8 },
      { pts: [q(-34, -86), q(30, -86)], w: 6, smooth: false, seed: seed + 9, cost: 20 },
      { pts: IB.ellipse(x + 131 * s, y + 4 * s, 3 * s, 5 * s, 5), closed: true, w: 2.4, seed: seed + 10, cost: 8 },
      { pts: IB.ellipse(x + 142 * s, y + 4 * s, 3 * s, 5 * s, 5), closed: true, w: 2.4, seed: seed + 11, cost: 8 },
      { hatch: body, color, gap: 8, alpha: 0.75, seed: seed + 12 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskGate(pg, [x, y, w, h], opts) — the one way up to low orbit, in the box: the earth's curve along the bottom, a dashed arc of low orbit above it with opts.orbit written at its right end (opts.px 46), a gate of two posts and a heavy lintel (hatched mustard) standing on the earth in the middle, and opts.n (6) payload boxes queued on the ground from both sides toward it, each nearer one a little bigger. The rocket going through is the caller's (IB.muskIcon 'rocket' over the gate). Strokes: earth, orbit dashes, gate, boxes, word. */
  IB.muskGate = (pg, [x, y, w, h], o = {}) => {
    const { n = 6, orbit = '', px = 46, color = P().yellow, seed = 1700 } = o;
    const cx = x + w / 2, R = w * 1.3, ey = y + h, cy = ey - h * 0.18 + R;   // the earth: a circle much wider than the box, its top just inside the bottom
    const arc = (r, a0, a1, m) => Array.from({ length: m + 1 }, (_, i) => { const a = -Math.PI / 2 + a0 + ((a1 - a0) * i) / m; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
    const span = Math.asin((w / 2) / R) * 0.98, ground = (dxx) => cy - Math.sqrt(R * R - dxx * dxx);
    const items = [{ pts: arc(R, -span, span, 30), w: 3.8, seed }];
    const orb = R + h * 0.62, osp = Math.asin((w / 2) / orb) * 0.96, dashes = 16;
    for (let k = 0; k < dashes; k++) { const a0 = -osp + ((2 * osp) * k) / dashes, a1 = a0 + ((2 * osp) / dashes) * 0.55; items.push({ pts: arc(orb, a0, a1, 3), w: 2.8, tone: 0.75, seed: seed + 2 + k, cost: 14 }); }
    const gw = w * 0.1, gh = h * 0.3, gb = ground(0);
    const lintel = [[cx - gw * 1.45, gb - gh - 26], [cx + gw * 1.45, gb - gh - 28], [cx + gw * 1.45, gb - gh], [cx - gw * 1.45, gb - gh + 2]];
    items.push({ pts: [[cx - gw, gb], [cx - gw, gb - gh]], w: 4.4, smooth: false, seed: seed + 20 }, { pts: [[cx + gw, gb], [cx + gw, gb - gh]], w: 4.4, smooth: false, seed: seed + 21 },
      { pts: [...lintel, lintel[0]], w: 4, smooth: false, seed: seed + 22 });
    const boxes = [];
    for (let k = 0; k < n; k++) {
      const side = k % 2 ? 1 : -1, j = Math.floor(k / 2), d = gw * 2.2 + j * w * 0.11, bx = cx + side * d, bs = 46 - j * 7, bb = ground(bx - cx);
      const box = [[bx - bs / 2, bb], [bx - bs / 2, bb - bs], [bx + bs / 2, bb - bs], [bx + bs / 2, bb]];
      boxes.push(box);
      items.push({ pts: [...box, box[0]], w: 2.8, smooth: false, seed: seed + 30 + k, cost: 30 });
    }
    boxes.forEach((b, k) => items.push({ hatch: b, color, gap: 6, seed: seed + 40 + k, cost: 12 }));
    items.push({ hatch: lintel, color: P().mustard, gap: 5, cross: true, seed: seed + 48, cost: 20 });
    if (orbit) { const [ox, oy] = arc(orb, osp, osp, 1)[0]; items.push({ text: orbit, x: ox - 10, y: oy - 18, px, align: 'right', seed: seed + 50 }); }
    return IB.sketch(pg, items, { seed, lift: 1, ...o });
  };
  /* muskGateTop([x, y, w, h]) — the middle of muskGate's lintel: where its rocket rises from. */
  IB.muskGateTop = ([x, y, w, h]) => { const R = w * 1.3, cy = y + h - h * 0.18 + R; return [x + w / 2, cy - R - h * 0.3 - 28]; };

  /* muskBeam(pg, from, to, opts) — a satellite's signal coming down: two thin graphite lines from `from` to either side of `to` (opts.spread px, 60), the cone between them hatched faintly in opts.color (sky), and three short arcs of signal across it near `to`. Strokes: the two edges, the arcs, the colour. */
  IB.muskBeam = (pg, [fx, fy], [tx, ty], o = {}) => {
    const { spread = 60, color = P().sky, seed = 1740 } = o, a = Math.atan2(ty - fy, tx - fx), nx = -Math.sin(a), ny = Math.cos(a), L = Math.hypot(tx - fx, ty - fy);
    const L0 = [fx + nx * 6, fy + ny * 6], L1 = [tx + nx * spread, ty + ny * spread], R0 = [fx - nx * 6, fy - ny * 6], R1 = [tx - nx * spread, ty - ny * spread];
    const items = [{ pts: [L0, L1], w: 2, tone: 0.6, smooth: false, seed }, { pts: [R0, R1], w: 2, tone: 0.6, smooth: false, seed: seed + 1 }];
    [0.62, 0.74, 0.86].forEach((v, k) => {
      const c = [fx + (tx - fx) * v, fy + (ty - fy) * v], r = spread * v * 0.9;
      items.push({ pts: Array.from({ length: 9 }, (_, i) => { const u = -1 + (2 * i) / 8; return [c[0] + nx * r * u + Math.cos(a) * r * 0.22 * (1 - u * u), c[1] + ny * r * u + Math.sin(a) * r * 0.22 * (1 - u * u)]; }), w: 2.6, color, tone: 0.95, seed: seed + 3 + k, cost: 24 });
    });
    items.push({ hatch: [L0, L1, R1, R0], color, gap: 12, alpha: 0.35, seed: seed + 8, cost: L * 0.06 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskFrame(pg, [x, y, w, h], opts) — a framing nobody can challenge: a heavy picture frame (an outer and an inner rectangle joined at the corners, the band hatched in opts.color, mint) with opts.n (4) arrows flying at it from outside, each stopping short at the frame with three short sparks where it glanced off. What is inside is the caller's. Strokes: frame, mitres, colour, then arrow by arrow. */
  IB.muskFrame = (pg, [x, y, w, h], o = {}) => {
    const { n = 4, band = 30, color = P().mint, seed = 1760 } = o;
    const out = IB.rect(x, y, w, h), inn = IB.rect(x + band, y + band, w - 2 * band, h - 2 * band);
    const items = [
      { pts: [...out, out[0]], w: 4, smooth: false, seed },
      { pts: [...inn, inn[0]], w: 3, smooth: false, seed: seed + 1 },
      ...out.map((p, i) => ({ pts: [p, inn[i]], w: 2.4, smooth: false, seed: seed + 2 + i, cost: 12 })),
      { hatch: [out[0], out[1], out[2], out[3], out[0], inn[0], inn[3], inn[2], inn[1], inn[0]], color, gap: 7, alpha: 0.8, seed: seed + 6 },
    ];
    // arrows from the left, top, right and bottom-right, in that order, stopping a few px off the frame
    const hits = [[x - 4, y + h * 0.4, -1, 0.2], [x + w * 0.62, y - 4, -0.25, -1], [x + w + 4, y + h * 0.58, 1, -0.15], [x + w * 0.3, y + h + 4, -0.3, 1], [x - 4, y + h * 0.8, -1, -0.1], [x + w + 4, y + h * 0.2, 1, 0.25]];
    hits.slice(0, n).forEach(([hx, hy, ux, uy], k) => {
      const m = Math.hypot(ux, uy), vx = ux / m, vy = uy / m, s = [hx + vx * 190, hy + vy * 190], e = [hx + vx * 22, hy + vy * 22], a = Math.atan2(e[1] - s[1], e[0] - s[0]);
      items.push({ pts: [s, [(s[0] + e[0]) / 2 + vy * 8, (s[1] + e[1]) / 2 - vx * 8], e], w: 3, seed: seed + 10 + k * 5 },
        { pts: [[e[0] - Math.cos(a - 0.45) * 22, e[1] - Math.sin(a - 0.45) * 22], e, [e[0] - Math.cos(a + 0.45) * 22, e[1] - Math.sin(a + 0.45) * 22]], w: 3, smooth: false, seed: seed + 11 + k * 5, cost: 24 });
      [-0.9, 0, 0.9].forEach((d, j) => { const b = a + Math.PI + d; items.push({ pts: [[e[0] + Math.cos(b) * 12 + vy * d * 10, e[1] + Math.sin(b) * 12 - vx * d * 10], [e[0] + Math.cos(b) * 30 + vy * d * 16, e[1] + Math.sin(b) * 30 - vx * d * 16]], w: 2.2, smooth: false, seed: seed + 12 + k * 5 + j, cost: 8 }); });
    });
    return IB.sketch(pg, items, { seed, lift: 1, ...o });
  };

  /* muskEcho(pg, [cx, base, r], opts) — an echo chamber: a dome of radius r on the floor line `base`, its inside hatched faintly in opts.fill (mint; null leaves it paper, for a dome drawn round a clipping), opts.n (5) tiny doodled people sitting in a row on the floor (0: none, the clipping is the people), a small megaphone at its left wall, and the voice from it drawn as two arrows that go up to the dome, glance off it (sparks) and come down onto the people (or onto opts.land, two [x, y]). Strokes: floor, dome, megaphone, people, the voice, colour. */
  IB.muskEcho = (pg, [cx, b, r], o = {}) => {
    const { n = 5, fill = P().mint, land = null, seed = 1800 } = o;
    const dome = Array.from({ length: 25 }, (_, i) => { const a = Math.PI + (Math.PI * i) / 24; return [cx + Math.cos(a) * r, b + Math.sin(a) * r * 0.92]; });
    const items = [
      { pts: [[cx - r - 40, b], [cx + r + 40, b]], w: 3.4, seed },
      { pts: dome, w: 4, seed: seed + 1 },
    ];
    const mx = cx - r * 0.78, my = b - r * 0.3, u = r * 0.1;
    items.push({ pts: [[mx - u, my - u * 0.5], [mx + u * 1.4, my - u * 1.4], [mx + u * 1.4, my + u * 1.4], [mx - u, my + u * 0.5], [mx - u, my - u * 0.5]], w: 3, smooth: false, seed: seed + 2 });
    const pr = r * 0.07, gap = (r * 1.2) / Math.max(1, n - 1), heads = [];
    for (let k = 0; k < n; k++) {
      const px = cx - r * 0.46 + k * gap, py = b - pr * 2.6;
      heads.push([px, py]);
      items.push({ pts: [[px - pr * 1.5, b - 2], ...IB.ellipse(px, py - pr * 0.2, pr, pr, 10, Math.PI * 0.7, Math.PI * 2.3), [px + pr * 1.5, b - 2]], w: 2.8, seed: seed + 4 + k, cost: 40 });
    }
    // the voice: a straight line up from the megaphone's mouth to the dome, where it glances off (three short sparks), and down onto its landing: an echo, not a reply
    const voice = (k, to) => {
      const e = [to[0], to[1] - (land ? 0 : pr * 1.8)], mouth = [mx + u * 1.7, my - u * (0.5 - k)];
      const hx = mouth[0] + (e[0] - mouth[0]) * 0.5, hr = r * 0.97, hit = [hx, b - 0.92 * Math.sqrt(Math.max(0, hr * hr - (hx - cx) * (hx - cx)))];
      const ang = Math.atan2(e[1] - hit[1], e[0] - hit[0]);
      items.push({ pts: [mouth, hit, e], w: 2.8, smooth: false, seed: seed + 20 + k * 3 },
        { pts: [[e[0] - Math.cos(ang - 0.5) * 18, e[1] - Math.sin(ang - 0.5) * 18], e, [e[0] - Math.cos(ang + 0.5) * 18, e[1] - Math.sin(ang + 0.5) * 18]], w: 2.8, smooth: false, seed: seed + 21 + k * 3, cost: 20 });
      [-0.7, 0, 0.7].forEach((d, i) => { const a = -Math.PI / 2 + d; items.push({ pts: [[hit[0] + Math.cos(a) * 10, hit[1] + Math.sin(a) * 10], [hit[0] + Math.cos(a) * 24, hit[1] + Math.sin(a) * 24]], w: 2.2, smooth: false, seed: seed + 22 + k * 3 + i * 7, cost: 8 }); });
    };
    const to = land || [heads[Math.max(0, n - 2)], heads[Math.min(n - 1, 1)]];
    voice(0, to[0]); voice(1, to[1]);
    if (fill) items.push({ hatch: [...dome, [cx + r, b], [cx - r, b]], color: fill, gap: 11, alpha: 0.4, seed: seed + 30 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskWave(pg, [x, y, w, h], opts) — a big wave rolling in from the left, in the box: its back rising from the bottom left to a crest at about 0.7 w that curls over and down, three lines of foam along the curl and the face, hatched in opts.color (sky). Strokes: the outline, the foam, the colour. */
  IB.muskWave = (pg, [x, y, w, h], o = {}) => {
    const { color = P().sky, seed = 1840 } = o, q = (a, b) => [x + a * w, y + b * h];
    const body = [q(0, 1), q(0.12, 0.84), q(0.3, 0.6), q(0.48, 0.3), q(0.62, 0.08), q(0.74, 0.02), q(0.86, 0.08), q(0.92, 0.2), q(0.88, 0.3), q(0.8, 0.26), q(0.76, 0.34), q(0.8, 0.52), q(0.9, 0.74), q(1, 1)];
    const items = [
      { pts: body, w: 3.8, seed },
      { pts: [q(0, 1), q(1, 1)], w: 3, seed: seed + 1 },
      { pts: [q(0.66, 0.14), q(0.76, 0.1), q(0.84, 0.16)], w: 2.6, seed: seed + 2, cost: 30 },
      { pts: [q(0.56, 0.36), q(0.62, 0.5), q(0.7, 0.66)], w: 2.4, tone: 0.7, seed: seed + 3, cost: 30 },
      { pts: [q(0.36, 0.66), q(0.46, 0.76), q(0.6, 0.84)], w: 2.4, tone: 0.7, seed: seed + 4, cost: 30 },
      { hatch: body, color, gap: 8, alpha: 0.8, seed: seed + 5 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };
})(window);
