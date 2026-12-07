/* musk-8.js — the explaining pictures of the eighth chapter of the "Elon Musk's endgame" lecture (lecture/musk-curiosity-truth), drawn in pencil on paper: an AI as a chip with a face that can be pleased, bored or cross, an old television set with people or a whole world on its screen (a show someone watches), a bucket of popcorn, a small planet with or without people on it, a doodled alien, a remote control with its power button, a heap of paperclips, a brake pedal, a doodled head that is half chip (the human-machine symbiote), the lecture's timeline with year ticks and a skip, a framed painting of three figures in tricorn hats, a shelf with boxed products, a price tag and a virus. Chapter 9 uses the virus too. No logos: products carry their names in handwriting. Needs ink.js, time.js, pencil.js and props/musk-1.js. */
(function (g) {
  const MG = g.MG, IB = g.IB;
  const P = () => IB.SHEET.pencil;
  const arc = (cx, cy, rx, ry, a0, a1, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
  // a tiny stick person standing at [x, y] (its feet), h tall, leaning by angle a (radians from upright, positive to the right): head, body, arms, legs
  const stickman = (x, y, h, a, seed, w = 2.6) => {
    const ux = Math.sin(a), uy = -Math.cos(a), nx = -uy, ny = ux, at = (d, s) => [x + ux * d * h + nx * s * h, y + uy * d * h + ny * s * h];
    const hc = at(0.86, 0);
    return [
      { pts: IB.ellipse(hc[0], hc[1], h * 0.12, h * 0.12, 8), closed: true, w, seed, cost: 12 },
      { pts: [at(0.74, 0), at(0.36, 0)], w, smooth: false, seed: seed + 1, cost: 10 },
      { pts: [at(0.5, -0.2), at(0.64, 0), at(0.5, 0.2)], w, smooth: false, seed: seed + 2, cost: 10 },
      { pts: [at(0, -0.16), at(0.36, 0), at(0, 0.16)], w, smooth: false, seed: seed + 3, cost: 10 },
    ];
  };

  /* muskChatBot(pg, [x, y], opts) — an AI as a doodled chip centred on [x, y], opts.size (160) across: a square with cut corners, a short antenna with a bead on top, three pins down each side, and a face for opts.mood: 'calm' (dot eyes, a flat mouth), 'delight' (eyes shut in two upturned arcs, a wide open smile), 'bored' (half-shut lidded eyes, a mouth sagging, and a small 'z z' over its shoulder), 'cross' (brows down to the middle, a frown). Eyes look toward opts.look (-1 left .. 1 right). The face hatched in opts.color (mint; null for none), opts.label written under it (opts.px 44). */
  IB.muskChatBot = (pg, [x, y], o = {}) => {
    const { size = 160, mood = 'calm', look = 0, color = P().mint, label = '', px = 44, seed = 1600 } = o, h = size / 2, c = size * 0.16, ex = look * size * 0.06;
    const body = [[x - h + c, y - h], [x + h - c, y - h], [x + h, y - h + c], [x + h, y + h - c], [x + h - c, y + h], [x - h + c, y + h], [x - h, y + h - c], [x - h, y - h + c]];
    const comb = (sx) => {
      const pts = [], pl = size * 0.12;
      for (let i = 0; i < 3; i++) { const py = y - h * 0.5 + i * h * 0.5; pts.push([x + sx * h, py - 6], [x + sx * (h + pl), py - 6], [x + sx * (h + pl), py + 6], [x + sx * h, py + 6]); }
      return { pts, smooth: false, w: 2.6, seed: seed + (sx > 0 ? 2 : 1), cost: 36 };
    };
    const items = [
      { pts: body, closed: true, smooth: false, w: 3.6, seed },
      { pts: [[x + 2, y - h], [x - 1, y - h - size * 0.2]], w: 3, seed: seed + 3, cost: 12 },
      { pts: IB.ellipse(x, y - h - size * 0.25, size * 0.05, size * 0.05, 8), closed: true, w: 3, seed: seed + 4, cost: 12 },
      comb(-1), comb(1),
    ];
    const s = size, eyY = y - s * 0.07, eL = x + ex - s * 0.18, eR = x + ex + s * 0.18, er = Math.max(3.5, s * 0.035), my = y + s * 0.2;
    const dot = (ax, k) => ({ pts: IB.ellipse(ax, eyY, er, er * 1.2, 6), closed: true, w: 4.4, seed: seed + k, cost: 10 });
    if (mood === 'delight') {
      items.push({ pts: arc(eL, eyY + s * 0.03, s * 0.07, s * 0.06, Math.PI * 1.1, Math.PI * 1.9, 6), w: 3.4, seed: seed + 5, cost: 12 },
        { pts: arc(eR, eyY + s * 0.03, s * 0.07, s * 0.06, Math.PI * 1.1, Math.PI * 1.9, 6), w: 3.4, seed: seed + 6, cost: 12 },
        { pts: [[x + ex - s * 0.17, my - s * 0.04], ...arc(x + ex, my - s * 0.04, s * 0.17, s * 0.14, 0, Math.PI, 8).reverse()], closed: true, w: 3.2, seed: seed + 7, cost: 20 });
    } else if (mood === 'bored') {
      const lid = (ax, k) => ({ pts: [[ax - s * 0.075, eyY], [ax + s * 0.075, eyY + 1]], w: 3.4, seed: seed + k, cost: 10 });
      const half = (ax, k) => ({ pts: arc(ax, eyY + 1, s * 0.06, s * 0.05, 0.15, Math.PI - 0.15, 5), w: 3, seed: seed + k, cost: 10 });
      items.push(lid(eL, 5), half(eL, 6), lid(eR, 7), half(eR, 8),
        { pts: [[x + ex - s * 0.13, my + s * 0.03], [x + ex, my], [x + ex + s * 0.13, my + s * 0.04]], w: 3, seed: seed + 9, cost: 14 },
        { text: 'z', x: x + h + s * 0.14, y: y - h + s * 0.06, px: Math.max(30, s * 0.28), seed: seed + 10 }, { text: 'z', x: x + h + s * 0.36, y: y - h - s * 0.2, px: Math.max(40, s * 0.38), seed: seed + 11 });
    } else if (mood === 'cross') {
      items.push(dot(eL, 5), dot(eR, 6),
        { pts: [[eL - s * 0.1, eyY - s * 0.15], [eL + s * 0.08, eyY - s * 0.08]], w: 3.6, seed: seed + 7, cost: 10 },
        { pts: [[eR + s * 0.1, eyY - s * 0.15], [eR - s * 0.08, eyY - s * 0.08]], w: 3.6, seed: seed + 8, cost: 10 },
        { pts: arc(x + ex, my + s * 0.1, s * 0.15, s * 0.09, Math.PI * 1.15, Math.PI * 1.85, 6), w: 3.4, seed: seed + 9, cost: 14 });
    } else {
      items.push(dot(eL, 5), dot(eR, 6), { pts: [[x + ex - s * 0.12, my], [x + ex + s * 0.12, my + 1]], w: 3.2, seed: seed + 7, cost: 12 });
    }
    if (color) items.push({ hatch: body, color, gap: 7, alpha: 0.7, seed: seed + 12 });
    if (label) items.push({ text: label, x, y: y + h + px * 1.25, px, align: 'center', seed: seed + 13 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskWorld(pg, [x, y, r], opts) — a small planet: a circle of radius r centred on [x, y], two rough continents hatched in opts.land (mint), and opts.people tiny stick people standing on its upper rim, spread over opts.spread radians (1.6) about the top. With people 0 it is an empty world. */
  IB.muskWorld = (pg, [x, y, r], o = {}) => {
    const { land = P().mint, people = 0, spread = 1.6, seed = 1640 } = o;
    const blob = (cx, cy, rx, ry, k) => Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2, q = 0.8 + 0.3 * MG.hash(seed + k, i); return [x + cx * r + Math.cos(a) * rx * r * q, y + cy * r + Math.sin(a) * ry * r * q]; });
    const c1 = blob(-0.3, -0.12, 0.34, 0.26, 1), c2 = blob(0.34, 0.32, 0.26, 0.2, 2);
    const items = [{ pts: IB.ellipse(x, y, r, r, 22), closed: true, w: 3.4, seed }, { pts: c1, closed: true, w: 2.4, seed: seed + 1 }, { pts: c2, closed: true, w: 2.4, seed: seed + 2 }];
    for (let i = 0; i < people; i++) { const a = people > 1 ? -spread / 2 + (spread * i) / (people - 1) : 0; items.push(...stickman(x + Math.sin(a) * r, y - Math.cos(a) * r, r * 0.42, a, seed + 10 + i * 4)); }
    items.push({ hatch: c1, color: land, gap: 6, seed: seed + 5 }, { hatch: c2, color: land, gap: 6, seed: seed + 6 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskTV(pg, [x, y, w, h], opts) — an old television set, the cabinet's top-left at [x, y], w x h: the cabinet, a rounded screen in its left four fifths, two knobs and a speaker grille on the right, a V of rabbit-ear antennae with beads, and two short legs. On the screen, opts.inside: 'people' (a ground line with four tiny stick people on it) or 'world' (a small planet with people on its rim); the screen hatched in opts.color (yellow, light) as its glow. */
  IB.muskTV = (pg, [x, y, w, h], o = {}) => {
    const { inside = 'people', color = P().yellow, seed = 1680 } = o;
    const sw = w * 0.76, sx = x + w * 0.05, sy = y + h * 0.08, sh = h * 0.84, k = Math.min(sw, sh) * 0.12;
    const screen = [[sx + k, sy], [sx + sw - k, sy], [sx + sw, sy + k], [sx + sw, sy + sh - k], [sx + sw - k, sy + sh], [sx + k, sy + sh], [sx, sy + sh - k], [sx, sy + k]];
    const kx = x + w * 0.905, items = [
      { pts: IB.rect(x, y, w, h), closed: true, smooth: false, w: 3.8, seed },
      { pts: screen, closed: true, w: 3.2, seed: seed + 1 },
      { pts: [[x + w * 0.5, y], [x + w * 0.32, y - h * 0.34]], w: 3, seed: seed + 2, cost: 30 },
      { pts: [[x + w * 0.5, y], [x + w * 0.7, y - h * 0.3]], w: 3, seed: seed + 3, cost: 30 },
      { pts: IB.ellipse(x + w * 0.32, y - h * 0.34, 7, 7, 8), closed: true, w: 3, seed: seed + 4, cost: 10 },
      { pts: IB.ellipse(x + w * 0.7, y - h * 0.3, 7, 7, 8), closed: true, w: 3, seed: seed + 5, cost: 10 },
      { pts: IB.ellipse(kx, y + h * 0.2, w * 0.035, w * 0.035, 10), closed: true, w: 3, seed: seed + 6, cost: 14 },
      { pts: IB.ellipse(kx, y + h * 0.38, w * 0.035, w * 0.035, 10), closed: true, w: 3, seed: seed + 7, cost: 14 },
    ];
    [0.56, 0.64, 0.72, 0.8].forEach((v, i) => items.push({ pts: [[kx - w * 0.035, y + h * v], [kx + w * 0.035, y + h * v]], w: 2.4, smooth: false, seed: seed + 8 + i, cost: 8 }));
    items.push({ pts: [[x + w * 0.12, y + h], [x + w * 0.08, y + h + h * 0.1]], w: 3.4, seed: seed + 12, cost: 10 }, { pts: [[x + w * 0.88, y + h], [x + w * 0.92, y + h + h * 0.1]], w: 3.4, seed: seed + 13, cost: 10 });
    if (inside === 'people') {
      const gy = sy + sh * 0.84;
      items.push({ pts: [[sx + sw * 0.08, gy], [sx + sw * 0.92, gy + 2]], w: 2.6, seed: seed + 14 });
      [0.22, 0.4, 0.6, 0.78].forEach((v, i) => items.push(...stickman(sx + sw * v, gy, sh * 0.42, (i % 2 ? 1 : -1) * 0.06, seed + 20 + i * 4, 2.8)));
    } else if (inside === 'world') {
      const r = sh * 0.3;
      items.push(...[{ pts: IB.ellipse(sx + sw / 2, sy + sh * 0.6, r, r, 20), closed: true, w: 3, seed: seed + 14 }]);
      [-0.7, -0.23, 0.23, 0.7].forEach((a, i) => items.push(...stickman(sx + sw / 2 + Math.sin(a) * r, sy + sh * 0.6 - Math.cos(a) * r, r * 0.46, a, seed + 20 + i * 4, 2.6)));
    }
    if (color) items.push({ hatch: screen, color, gap: 9, alpha: 0.45, seed: seed + 40 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskPopcorn(pg, [x, y], opts) — a striped bucket of popcorn, its bottom centred on [x, y], about 120 x 150 px at opts.s = 1: the tapering bucket, its stripes hatched in opts.color (mustard), and a heap of puffs over its rim. */
  IB.muskPopcorn = (pg, [x, y], o = {}) => {
    const { s = 1, color = P().mustard, seed = 1720 } = o, u = 60 * s;
    const top = y - 2.0 * u, bucket = [[x - 0.85 * u, top], [x + 0.85 * u, top], [x + 0.6 * u, y], [x - 0.6 * u, y]];
    const items = [{ pts: bucket, closed: true, smooth: false, w: 3.2, seed }];
    const puffs = [[-0.6, -0.12], [-0.22, -0.3], [0.2, -0.28], [0.58, -0.1], [0, -0.55], [-0.4, -0.5], [0.4, -0.48]];
    puffs.forEach(([a, b], i) => items.push({ pts: Array.from({ length: 9 }, (_, k) => { const t = (k / 8) * Math.PI * 2, q = 0.85 + 0.25 * MG.hash(seed + i, k); return [x + a * u + Math.cos(t) * 0.24 * u * q, top + b * u + Math.sin(t) * 0.2 * u * q]; }), closed: true, w: 2.4, seed: seed + 1 + i, cost: 16 }));
    [[-0.85, -0.5, -0.6, -0.42], [-0.17, 0.17, -0.12, 0.12], [0.5, 0.85, 0.42, 0.6]].forEach(([a0, a1, b0, b1], i) => items.push({ hatch: [[x + a0 * u, top], [x + a1 * u, top], [x + b1 * u, y], [x + b0 * u, y]], color, gap: 5, angle: -1.3, seed: seed + 20 + i }));
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskAlien(pg, [x, y], opts) — a doodled alien, `y` its head's centre: a head wide at the top and narrow at the chin (opts.r, 56), two big slanted eyes hatched in graphite, two feelers with beads, a small mouth and shoulders whose shirt is hatched in opts.shirt (none by default). A generic figure, like IB.doodleFace. */
  IB.muskAlien = (pg, [x, y], o = {}) => {
    const { r = 56, shirt = null, seed = 1760 } = o;
    const head = Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2, sn = Math.sin(a); return [x + Math.cos(a) * r * (sn > 0 ? 1 - sn * 0.42 : 1.08), y + sn * r * (sn > 0 ? 1.12 : 0.96)]; });
    const eye = (s) => { const cx = x + s * r * 0.4, cy = y + r * 0.02, a = s * 0.45; return Array.from({ length: 10 }, (_, i) => { const t = (i / 10) * Math.PI * 2, ex = Math.cos(t) * r * 0.26, ey = Math.sin(t) * r * 0.14; return [cx + ex * Math.cos(a) - ey * Math.sin(a), cy + ex * Math.sin(a) + ey * Math.cos(a)]; }); };
    const shoulders = [[x - r * 1.6, y + r * 2.5], [x - r * 1.3, y + r * 1.66], [x - r * 0.45, y + r * 1.34], [x + r * 0.45, y + r * 1.34], [x + r * 1.3, y + r * 1.66], [x + r * 1.6, y + r * 2.5]];
    const items = [
      { pts: head, closed: true, w: 3.4, seed },
      { pts: [[x - r * 0.35, y - r * 0.92], [x - r * 0.55, y - r * 1.5]], w: 3, seed: seed + 1, cost: 14 }, { pts: [[x + r * 0.35, y - r * 0.92], [x + r * 0.55, y - r * 1.5]], w: 3, seed: seed + 2, cost: 14 },
      { pts: IB.ellipse(x - r * 0.57, y - r * 1.58, 7, 7, 8), closed: true, w: 3, seed: seed + 3, cost: 10 }, { pts: IB.ellipse(x + r * 0.57, y - r * 1.58, 7, 7, 8), closed: true, w: 3, seed: seed + 4, cost: 10 },
      { pts: eye(-1), closed: true, w: 3, seed: seed + 5, cost: 16 }, { pts: eye(1), closed: true, w: 3, seed: seed + 6, cost: 16 },
      { pts: [[x - r * 0.12, y + r * 0.62], [x + r * 0.12, y + r * 0.63]], w: 3, seed: seed + 7, cost: 10 },
      { pts: shoulders, w: 3.4, seed: seed + 8 },
      { hatch: eye(-1), color: IB.SHEET.lead, gap: 4, cross: true, seed: seed + 9, cost: 20 }, { hatch: eye(1), color: IB.SHEET.lead, gap: 4, cross: true, seed: seed + 10, cost: 20 },
    ];
    if (shirt) items.push({ hatch: [...shoulders, [x - r * 1.6, y + r * 2.5]], color: shirt, seed: seed + 11 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskRemote(pg, [x, y], opts) — a remote control standing upright, centred on [x, y], about 80 x 210 px at opts.s = 1: its rounded body hatched lightly in opts.color (none by default), the power button near its top (a circle with the power sign in it) hatched in opts.power (mustard), and six small buttons under it. */
  IB.muskRemote = (pg, [x, y], o = {}) => {
    const { s = 1, color = null, power = P().mustard, seed = 1800 } = o, w = 80 * s, h = 210 * s, k = 18 * s;
    const body = [[x - w / 2 + k, y - h / 2], [x + w / 2 - k, y - h / 2], [x + w / 2, y - h / 2 + k], [x + w / 2, y + h / 2 - k], [x + w / 2 - k, y + h / 2], [x - w / 2 + k, y + h / 2], [x - w / 2, y + h / 2 - k], [x - w / 2, y - h / 2 + k]];
    const py = y - h * 0.28, pr = w * 0.24, btn = IB.ellipse(x, py, pr, pr, 12);
    const items = [{ pts: body, closed: true, w: 3.4, seed }, { pts: btn, closed: true, w: 3, seed: seed + 1, cost: 16 },
      { pts: arc(x, py, pr * 0.52, pr * 0.52, -Math.PI * 0.3, Math.PI * 1.3, 10), w: 2.6, seed: seed + 2, cost: 12 }, { pts: [[x, py - pr * 0.7], [x, py - pr * 0.05]], w: 2.8, seed: seed + 3, cost: 8 }];
    for (let i = 0; i < 6; i++) { const bx = x + (i % 2 ? 1 : -1) * w * 0.2, by = y + h * 0.02 + Math.floor(i / 2) * h * 0.13; items.push({ pts: [[bx - w * 0.1, by], [bx + w * 0.1, by]], w: 4, smooth: false, seed: seed + 4 + i, cost: 6 }); }
    if (power) items.push({ hatch: btn, color: power, gap: 5, seed: seed + 12 });
    if (color) items.push({ hatch: body, color, gap: 8, alpha: 0.4, seed: seed + 13 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  // one paperclip, its middle at [cx, cy], len long, turned by rot (radians): the inner loop, the wide turn at the top, the outer loop
  const clipPts = (cx, cy, len, rot) => {
    const u = len * 0.19, L = len, pts = [];
    pts.push([-0.33 * u, 0.3 * L], [-0.33 * u, 0.72 * L], ...arc(0, 0.72 * L, 0.33 * u, 0.33 * u, Math.PI, 0, 6).slice(1), [0.33 * u, 0.15 * L]);
    pts.push(...arc(-0.335 * u, 0.15 * L, 0.665 * u, 0.665 * u, 0, -Math.PI, 8).slice(1), [-u, 0.85 * L], ...arc(0, 0.85 * L, u, u, Math.PI, 0, 8).slice(1), [u, 0.32 * L]);
    const c = Math.cos(rot), s = Math.sin(rot);
    return pts.map(([a, b]) => { const yy = b - 0.5 * L; return [cx + a * c - yy * s, cy + a * s + yy * c]; });
  };
  /* muskClips(pg, [x, y], opts) — paperclips: one standing upright at [x, y] (opts.n 1) or a heap of opts.n lying every which way in a low mound centred on [x, y], each opts.len (110) long, in graphite; opts.color hatches nothing but tints the clips' line (coloured pencil) when given. */
  IB.muskClips = (pg, [x, y], o = {}) => {
    const { n = 1, len = 110, color = null, seed = 1840 } = o, items = [];
    // a low mound: rows of 5, 4, 3, ... clips from the bottom up, each a little off its place and lying at its own angle
    const place = [];
    for (let row = 0, left = n; left > 0; row++) { const k = Math.min(left, Math.max(1, (n === 1 ? 1 : 5) - row)); for (let j = 0; j < k; j++) place.push([row, j, k]); left -= k; }
    place.forEach(([row, j, k], i) => {
      const dx = n === 1 ? 0 : (j - (k - 1) / 2) * len * 0.62 + (MG.hash(seed, i) - 0.5) * len * 0.25, dy = n === 1 ? 0 : -row * len * 0.36 + (MG.hash(seed + 1, i) - 0.5) * len * 0.12;
      const rot = n === 1 ? 0 : (MG.hash(seed + 2, i) > 0.5 ? 1 : -1) * (0.5 + MG.hash(seed + 3, i) * 0.9);
      items.push({ pts: clipPts(x + dx, y + dy, len, rot), w: 3, color: color || undefined, seed: seed + 3 + i });
    });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskBrake(pg, [x, y], opts) — a brake pedal, its pad's centre at [x, y], about 200 x 260 px at opts.s = 1: the floor line, the arm swinging down from a pivot at the upper left to the pad, the pad tilted and ribbed with its face hatched in opts.color (mustard), and a heavy arrow pressing down on it from above. */
  IB.muskBrake = (pg, [x, y], o = {}) => {
    const { s = 1, color = P().mustard, seed = 1880 } = o, u = 100 * s;
    const pad = [[x - 0.8 * u, y - 0.2 * u], [x + 0.8 * u, y - 0.42 * u], [x + 0.86 * u, y + 0.08 * u], [x - 0.74 * u, y + 0.3 * u]];
    const items = [
      { pts: [[x - 1.3 * u, y + 0.62 * u], [x + 1.2 * u, y + 0.6 * u]], w: 3, seed, cost: 30 },
      { pts: IB.ellipse(x - 0.9 * u, y - 1.3 * u, 0.1 * u, 0.1 * u, 8), closed: true, w: 3, seed: seed + 1, cost: 10 },
      { pts: [[x - 0.88 * u, y - 1.2 * u], [x - 0.55 * u, y - 0.6 * u], [x - 0.1 * u, y - 0.24 * u]], w: 4.2, seed: seed + 2 },
      { pts: pad, closed: true, smooth: false, w: 3.4, seed: seed + 3 },
    ];
    [-0.4, 0, 0.4].forEach((v, i) => items.push({ pts: [[x + v * u - 0.02 * u, y - 0.16 * u - v * 0.13 * u], [x + v * u + 0.04 * u, y + 0.06 * u - v * 0.13 * u]], w: 2.4, seed: seed + 4 + i, cost: 8 }));
    items.push({ hatch: pad, color, gap: 6, seed: seed + 8 });
    items.push({ pts: [[x + 0.15 * u, y - 1.35 * u], [x + 0.12 * u, y - 0.55 * u]], w: 5, seed: seed + 9, cost: 20 }, { pts: [[x - 0.08 * u, y - 0.78 * u], [x + 0.12 * u, y - 0.52 * u], [x + 0.32 * u, y - 0.8 * u]], w: 5, smooth: false, seed: seed + 10, cost: 14 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskCyborg(pg, [x, y], opts) — the human-machine symbiote as a doodled head and shoulders, `y` the head's centre (opts.r, 64): the left half a face (a dot eye, half a smile), the right half a chip (a seam down the middle, a square eye, circuit traces ending in small rings, two pins out of its side), shoulders whose shirt is hatched in opts.shirt (yellow) and the chip half hatched in opts.chip (mint). */
  IB.muskCyborg = (pg, [x, y], o = {}) => {
    const { r = 64, shirt = P().yellow, chip = P().mint, seed = 1920 } = o;
    const half = [[x, y - r * 1.06], ...arc(x, y, r, r * 1.06, -Math.PI / 2, Math.PI / 2, 10).slice(1), [x, y + r * 1.06]];
    const shoulders = [[x - r * 1.75, y + r * 2.5], [x - r * 1.45, y + r * 1.62], [x - r * 0.55, y + r * 1.3], [x + r * 0.55, y + r * 1.3], [x + r * 1.45, y + r * 1.62], [x + r * 1.75, y + r * 2.5]];
    const items = [
      { pts: IB.ellipse(x, y, r, r * 1.06, 16), closed: true, w: 3.6, seed },
      { pts: [[x + 1, y - r * 1.04], [x - 2, y - r * 0.2], [x + 2, y + r * 0.4], [x, y + r * 1.04]], w: 2.6, seed: seed + 1 },
      { pts: IB.ellipse(x - r * 0.38, y - r * 0.1, r * 0.06, r * 0.08, 6), closed: true, w: 5, seed: seed + 2, cost: 10 },
      { pts: IB.rect(x + r * 0.24, y - r * 0.24, r * 0.26, r * 0.24), closed: true, smooth: false, w: 3, seed: seed + 3, cost: 14 },
      { pts: [[x - r * 0.42, y + r * 0.42], [x - r * 0.18, y + r * 0.54], [x, y + r * 0.5]], w: 3, seed: seed + 4, cost: 12 },
      { pts: [[x, y + r * 0.5], [x + r * 0.32, y + r * 0.5]], w: 3, smooth: false, seed: seed + 5, cost: 10 },
      { pts: [[x + r * 0.08, y - r * 0.6], [x + r * 0.4, y - r * 0.6], [x + r * 0.5, y - r * 0.48]], w: 2.4, smooth: false, seed: seed + 6, cost: 12 },
      { pts: IB.ellipse(x + r * 0.56, y - r * 0.42, 6, 6, 6), closed: true, w: 2.4, seed: seed + 7, cost: 8 },
      { pts: [[x + r * 0.1, y + r * 0.2], [x + r * 0.62, y + r * 0.2]], w: 2.4, smooth: false, seed: seed + 8, cost: 12 },
      { pts: IB.ellipse(x + r * 0.68, y + r * 0.2, 6, 6, 6), closed: true, w: 2.4, seed: seed + 9, cost: 8 },
      { pts: [[x + r * 0.98, y - r * 0.1], [x + r * 1.2, y - r * 0.1], [x + r * 1.2, y + r * 0.02], [x + r * 0.98, y + r * 0.02]], smooth: false, w: 2.4, seed: seed + 10, cost: 12 },
      { pts: shoulders, w: 3.4, seed: seed + 11 },
      { hatch: half, color: chip, gap: 6, alpha: 0.75, seed: seed + 12 },
    ];
    if (shirt) items.push({ hatch: [...shoulders, [x - r * 1.75, y + r * 2.5]], color: shirt, seed: seed + 13 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskTimeline(pg, [x0, x1, y], opts) — a stretch of the lecture's timeline: a graphite line from x0 to x1 at height y (w 4), broken by a double slash at each x of opts.skip (years passed over), with an arrowhead at x1 when opts.head; then a tick at each of opts.ticks = [[x, label], ...] with its label written above it (opts.px 60). */
  IB.muskTimeline = (pg, [x0, x1, y], o = {}) => {
    const { skip = [], ticks = [], head = false, px = 60, seed = 1960 } = o, items = [], cuts = [x0, ...skip.flatMap((s) => [s - 14, s + 14]), x1];
    for (let i = 0; i < cuts.length; i += 2) items.push({ pts: [[cuts[i], y + (i % 4 ? 1 : 0)], [cuts[i + 1], y + (i % 4 ? 0 : 1)]], w: 4, seed: seed + i });
    skip.forEach((s, i) => items.push({ pts: [[s - 22, y + 22], [s - 6, y - 22]], w: 3.4, seed: seed + 20 + i * 2, cost: 12 }, { pts: [[s + 6, y + 22], [s + 22, y - 22]], w: 3.4, seed: seed + 21 + i * 2, cost: 12 }));
    if (head) items.push({ pts: [[x1 - 26, y - 16], [x1 + 2, y], [x1 - 26, y + 17]], w: 4, smooth: false, seed: seed + 30, cost: 16 });
    ticks.forEach(([tx, label], i) => items.push({ pts: [[tx, y - 20], [tx + 1, y + 20]], w: 4.4, seed: seed + 40 + i, cost: 10 }, { text: label, x: tx, y: y - 42, px, align: 'center', seed: seed + 50 + i }));
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskFramePic(pg, [x, y, w, h], opts) — a framed painting, its top-left at [x, y]: a broad frame (outer and inner edges, the mitred corners) hatched in opts.color (mustard, a gilt frame), and in it opts.figures (3) doodled busts side by side, each a round head with dot eyes under a tricorn hat, on shoulders: a group portrait in eighteenth-century hats. Nobody in particular; nothing about them is shaded. */
  IB.muskFramePic = (pg, [x, y, w, h], o = {}) => {
    const { figures = 3, color = P().mustard, seed = 2000 } = o, b = Math.min(w, h) * 0.09, inner = IB.rect(x + b, y + b, w - 2 * b, h - 2 * b);
    const frame = [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y], [x + b, y + b], [x + b, y + h - b], [x + w - b, y + h - b], [x + w - b, y + b], [x + b, y + b]];
    const items = [{ pts: IB.rect(x, y, w, h), closed: true, smooth: false, w: 3.6, seed }, { pts: inner, closed: true, smooth: false, w: 3, seed: seed + 1 },
      ...[[x, y, x + b, y + b], [x + w, y, x + w - b, y + b], [x, y + h, x + b, y + h - b], [x + w, y + h, x + w - b, y + h - b]].map(([a, c, d, e], i) => ({ pts: [[a, c], [d, e]], w: 2.4, smooth: false, seed: seed + 2 + i, cost: 8 }))];
    const iw = w - 2 * b, ih = h - 2 * b, r = Math.min(iw / figures / 3.4, ih * 0.15);
    for (let i = 0; i < figures; i++) {
      const fx = x + b + (iw * (i + 0.5)) / figures, fy = y + b + ih * 0.46 + (i % 2 ? -r * 0.15 : r * 0.12);
      items.push({ pts: IB.ellipse(fx, fy, r, r * 1.08, 14), closed: true, w: 3, seed: seed + 10 + i * 6 },
        { pts: [[fx - r * 1.45, fy - r * 0.72], [fx - r * 0.7, fy - r * 1.75], [fx, fy - r * 1.4], [fx + r * 0.7, fy - r * 1.75], [fx + r * 1.45, fy - r * 0.72], [fx, fy - r * 0.95], [fx - r * 1.45, fy - r * 0.72]], w: 3, smooth: false, seed: seed + 11 + i * 6, cost: 30 },
        { pts: IB.ellipse(fx - r * 0.36, fy + r * 0.05, 3.5, 4.2, 6), closed: true, w: 4, seed: seed + 12 + i * 6, cost: 8 }, { pts: IB.ellipse(fx + r * 0.36, fy + r * 0.05, 3.5, 4.2, 6), closed: true, w: 4, seed: seed + 13 + i * 6, cost: 8 },
        { pts: [[fx - r * 1.5, y + h - b], [fx - r * 1.3, fy + r * 1.5], [fx - r * 0.5, fy + r * 1.2], [fx + r * 0.5, fy + r * 1.2], [fx + r * 1.3, fy + r * 1.5], [fx + r * 1.5, y + h - b]], w: 3, seed: seed + 14 + i * 6, cost: 40 });
    }
    items.push({ hatch: frame, color, gap: 6, alpha: 0.8, seed: seed + 40 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  // a virus's strokes centred on [x, y], radius r: its round body, eight spikes with a knob at each tip, two dots inside, the body hatched in color
  const virusItems = (x, y, r, color, seed, w = 3.2) => {
    const body = Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2, q = 1 + 0.06 * Math.sin(a * 3 + seed); return [x + Math.cos(a) * r * q, y + Math.sin(a) * r * q]; });
    const items = [{ pts: body, closed: true, w, seed }];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2, c = Math.cos(a), s = Math.sin(a);
      items.push({ pts: [[x + c * r, y + s * r], [x + c * r * 1.42, y + s * r * 1.42]], w: w * 0.85, smooth: false, seed: seed + 1 + i, cost: r * 0.3 },
        { pts: IB.ellipse(x + c * r * 1.55, y + s * r * 1.55, r * 0.13, r * 0.13, 6), closed: true, w: w * 0.85, seed: seed + 20 + i, cost: r * 0.3 });
    }
    items.push({ pts: IB.ellipse(x - r * 0.3, y - r * 0.15, r * 0.12, r * 0.12, 6), closed: true, w: w * 0.9, seed: seed + 40, cost: 8 }, { pts: IB.ellipse(x + r * 0.25, y + r * 0.3, r * 0.09, r * 0.09, 6), closed: true, w: w * 0.9, seed: seed + 41, cost: 8 });
    if (color) items.push({ hatch: body, color, gap: Math.max(4, r * 0.12), seed: seed + 42 });
    return items;
  };
  /* muskVirus(pg, [x, y], opts) — a virus as a pencil drawing centred on [x, y]: a round body of radius opts.r (60) with eight spikes, each tipped with a knob, two small dots inside, the body hatched in opts.color (mint; null for none). */
  IB.muskVirus = (pg, [x, y], o = {}) => {
    const { r = 60, color = P().mint, seed = 2040 } = o;
    return IB.sketch(pg, virusItems(x, y, r, color, seed, r < 30 ? 2.4 : 3.2), { seed, ...o });
  };

  /* muskShelf(pg, [x, y, w], opts) — a shop shelf: a plank w px long with its top at y (22 px thick, hatched lightly in opts.color, mustard) on two brackets under its ends. Products stand on it at y. */
  IB.muskShelf = (pg, [x, y, w], o = {}) => {
    const { color = P().mustard, seed = 2080 } = o, plank = IB.rect(x, y, w, 22);
    const items = [{ pts: plank, closed: true, smooth: false, w: 3.4, seed }];
    [x + w * 0.12, x + w * 0.88].forEach((bx, i) => items.push({ pts: [[bx - 30, y + 22], [bx - 30, y + 90], [bx + 34, y + 22]], w: 3, smooth: false, seed: seed + 1 + i, cost: 30 }));
    items.push({ hatch: plank, color, gap: 7, alpha: 0.6, seed: seed + 4 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskProduct(pg, [x, base, w, h], opts) — a boxed product standing on a shelf at `base`, centred on x, w x h: the box with the edge of its lid, its name written across the middle (opts.name, opts.px 50), the box hatched in opts.color (none by default); opts.virus sticks a small virus (r 24, hatched mint) on its upper right corner; opts.tag hangs a price tag out to its right on a string from its upper right corner with opts.tag written on it (opts.tagPx 44) and the tag hatched in opts.tagColor (yellow). Strokes: box, lid, name, colour, then virus or tag. */
  IB.muskProduct = (pg, [x, base, w, h], o = {}) => {
    const { name = '', px = 50, color = null, virus = false, tag = '', tagPx = 44, tagColor = P().yellow, seed = 2120 } = o, x0 = x - w / 2, y0 = base - h;
    const items = [{ pts: IB.rect(x0, y0, w, h), closed: true, smooth: false, w: 3.4, seed }, { pts: [[x0 + 2, y0 + h * 0.16], [x0 + w - 2, y0 + h * 0.16 + 1]], w: 2.4, smooth: false, seed: seed + 1, cost: 20 }];
    if (name) items.push({ text: name, x, y: y0 + h * 0.6 + px * 0.3, px, align: 'center', seed: seed + 2 });
    if (color) items.push({ hatch: IB.rect(x0, y0, w, h), color, gap: 8, alpha: 0.45, seed: seed + 3 });
    if (virus) items.push(...virusItems(x0 + w - 6, y0 + 8, 24, P().mint, seed + 10, 2.4));
    if (tag) {
      const tw = [...tag].length * tagPx * 1.06 + 64, th = tagPx * 1.55, tx = x0 + w + 24, ty = y0 + h * 0.34;
      const card = [[tx, ty + th / 2], [tx + 30, ty], [tx + tw, ty], [tx + tw, ty + th], [tx + 30, ty + th]];
      items.push({ pts: [[x0 + w - 10, y0 + 12], [x0 + w + 8, y0 + 36], [tx + 22, ty + th / 2]], w: 2.2, seed: seed + 60, cost: 20 }, { pts: card, closed: true, smooth: false, w: 3, seed: seed + 61 },
        { pts: IB.ellipse(tx + 22, ty + th / 2, 6, 6, 6), closed: true, w: 2.4, seed: seed + 62, cost: 8 }, { hatch: card, color: tagColor, gap: 6, seed: seed + 63 },
        { text: tag, x: tx + 30 + (tw - 30) / 2, y: ty + th / 2 + tagPx * 0.32, px: tagPx, align: 'center', seed: seed + 64 });
    }
    return IB.sketch(pg, items, { seed, ...o });
  };
})(window);
