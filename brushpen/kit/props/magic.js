/* props/magic.js — the things of a school for young witches and wizards in the IBM look, all newly designed (no franchise's wand, crest or object): a plain wooden wand and the light it makes (a spark at its tip, a trail of sparkles, a beam, the crackling knot where two beams meet, the puff of a spell gone wrong), a feather to lift, a cauldron over a small fire with its brew, bubbles and coloured smoke, a vial, a broomstick, a book that flies by flapping its covers and the same book shut, a library bookcase whose books can leave their slots and come back, an arched window at night, a courtyard's low wall and well with its bucket, an apple to summon and the speed lines behind it, a floating candle, a banner and an old tree for the lawn. Magic light is never a glow: it is a flat palette colour (yellow, mustard, sky, mint, lavender) inside the same ink outline as everything else, redrawn with a new seed on every drawing (pass k, the drawing number), so it crackles on twos instead of shimmering. Needs ink.js and marks.js; adds to the global IB. */
(function (g) {
  const MG = g.MG, IB = g.IB, C = IB.C;
  const TAU = Math.PI * 2;

  /* wand(ctx, grip, ang, opts) — a plain wooden wand held in a fist centred on `grip`, pointing along ang (rad, 0 = +x, +y down): a mustard shaft tapering from w to 0.45 w over len px to its tip, a stub of handle with a ring and a round knob showing 0.22 len behind the fist. Draw it before the hand that holds it (the rig's 'grip' closes over it). opts: len (70: a child of h 230 holds 0.3 h), w (5.5), lw (2.4), fill, seed. Returns the tip [x, y], where IB.spark, IB.sparkTrail and IB.beam start. */
  IB.wand = (ctx, [gx, gy], ang, o = {}) => {
    const { len = 70, w = 5.5, lw = 2.4, fill = C.mustard, seed = 900 } = o;
    const c = Math.cos(ang), s = Math.sin(ang), at = (u, n) => [gx + c * u - s * n, gy + s * u + c * n];
    const back = -0.22 * len;
    IB.ink(ctx, [at(back, -w * 0.55), at(len, -w * 0.22), at(len + w * 0.2, 0), at(len, w * 0.22), at(back, w * 0.55)], { closed: true, smooth: false, fill, w: lw, seed });
    IB.ink(ctx, [at(back * 0.55, -w * 0.62), at(back * 0.55, w * 0.62)], { w: lw * 0.8, smooth: false, seed: seed + 1, taper: false });   // the ring where the handle ends
    const k = at(back - w * 0.35, 0);
    IB.oval(ctx, k[0], k[1], w * 0.75, w * 0.75, { fill, w: lw, seed: seed + 2, n: 8 });
    return at(len + w * 0.2, 0);
  };

  /* star(at, r, k, n, inner) — the points of an n-pointed star of radius r, its inner radius inner x r, turned a little every drawing k so a held light still crackles on twos. */
  const star = ([x, y], r, k = 0, n = 4, inner = 0.36, rot = 0) => {
    const pts = [], a0 = rot + (k % 2 ? 0.3 : -0.15) - Math.PI / 2;
    for (let i = 0; i < n * 2; i++) { const a = a0 + (i / (n * 2)) * TAU, rr = i % 2 ? r * inner : r; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
    return pts;
  };

  /* spark(ctx, at, opts) — the light at a wand's tip: a four-pointed star in `color` with an ink outline, radius r, and two or three specks thrown off it; a new drawing for every k (turned and re-seeded), so hold k on twos. big: 1 for a lit tip, 2-3 for the flash of a spell leaving. opts: r (14), color (yellow), k, lw (2.4), seed. */
  IB.spark = (ctx, at, o = {}) => {
    const { r = 14, color = C.yellow, k = 0, lw = 2.4, seed = 920, specks = 3 } = o, rnd = MG.rng(seed + k * 31);
    IB.ink(ctx, star(at, r * (k % 2 ? 1 : 0.86), k), { closed: true, smooth: false, fill: color, w: lw, seed: seed + k });
    for (let i = 0; i < specks; i++) {
      const a = rnd() * TAU, d = r * (1.3 + rnd() * 0.8), p = [at[0] + Math.cos(a) * d, at[1] + Math.sin(a) * d];
      IB.ink(ctx, star(p, r * 0.3, k + i, 4, 0.4), { closed: true, smooth: false, fill: color, w: lw * 0.7, seed: seed + 50 + i + k * 7 });
    }
  };

  /* sparkTrail(ctx, pts, opts) — the sparkles a moving wand leaves: pts are where its tip was on the drawings before, newest first (sample them on the twos grid, one per drawing). Each gets a small star that shrinks along the trail, every other one a speck instead, so the trail reads as a sprinkle, not a line; a fresh seed per k keeps it crackling. opts: r (9), color, k, lw (2), seed. */
  IB.sparkTrail = (ctx, pts, o = {}) => {
    const { r = 9, color = C.yellow, k = 0, lw = 2, seed = 940 } = o, n = pts.length, rnd = MG.rng(seed + k * 17);
    pts.forEach((p, i) => {
      const u = 1 - i / (n + 1), jx = (rnd() - 0.5) * r * 1.6, jy = (rnd() - 0.5) * r * 1.6, q = [p[0] + jx, p[1] + jy];
      if ((i + k) % 2 === 0) IB.ink(ctx, star(q, r * (0.45 + 0.55 * u), k + i, 4, 0.38), { closed: true, smooth: false, fill: color, w: lw * (0.6 + 0.4 * u), seed: seed + i + k * 5 });
      else IB.oval(ctx, q[0], q[1], r * 0.28 * u + 1.2, r * 0.28 * u + 1.2, { fill: color, w: lw * 0.6, seed: seed + 30 + i + k, n: 6 });
    });
  };

  /* band(from, to, w, k, seed, taper) — the outline of a beam: a band from `from` to `to`, its half width breathing along its length by ±22 % with a new pattern every drawing k, rounded at the far end. */
  const band = ([x0, y0], [x1, y1], w, k, seed, taper = 0.55) => {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, n = Math.max(6, Math.round(L / 26)), rnd = MG.rng(seed + k * 13), up = [], dn = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, half = (w / 2) * (taper + (1 - taper) * Math.min(1, u * 4)) * (i === 0 || i === n ? 0.85 : 0.78 + rnd() * 0.44), cx = x0 + ux * L * u, cy = y0 + uy * L * u;
      up.push([cx - uy * half, cy + ux * half]);
      dn.unshift([cx + uy * half * (0.78 + rnd() * 0.44), cy - ux * half * (0.78 + rnd() * 0.44)]);
    }
    const tip = [x1 + ux * w * 0.4, y1 + uy * w * 0.4];
    return up.concat([tip], dn);
  };

  /* beam(ctx, from, to, opts) — a spell travelling from a wand tip `from` to `to`: a band w px wide in `color`, its edges wavering with a new shape every drawing k, a paper core line down its middle and short ink ticks crackling off its edges. It leaves the tip thin (taper) and swells to full width within a quarter of its length. Grow it by moving `to` on twos; draw it before the wand so the tip sits on top. opts: w (24), color, k, lw (2.6), ticks (5), seed. */
  IB.beam = (ctx, from, to, o = {}) => {
    const { w = 24, color = C.sky, k = 0, lw = 2.6, ticks = 5, seed = 960 } = o;
    const L = Math.hypot(to[0] - from[0], to[1] - from[1]);
    if (L < 2) return;
    IB.ink(ctx, band(from, to, w, k, seed), { closed: true, fill: color, w: lw, seed: seed + k, wob: 1.2 });
    const ux = (to[0] - from[0]) / L, uy = (to[1] - from[1]) / L, rnd = MG.rng(seed + 400 + k * 7), mid = [];
    for (let i = 0; i <= 8; i++) { const u = 0.12 + (i / 8) * 0.82; mid.push([from[0] + ux * L * u - uy * (rnd() - 0.5) * w * 0.22, from[1] + uy * L * u + ux * (rnd() - 0.5) * w * 0.22]); }
    IB.ink(ctx, mid, { w: Math.max(2, w * 0.2), color: C.paper, seed: seed + 200 + k, grain: 0 });
    for (let i = 0; i < ticks; i++) {
      const u = 0.18 + rnd() * 0.75, side = rnd() < 0.5 ? -1 : 1, cx = from[0] + ux * L * u, cy = from[1] + uy * L * u, nx = -uy * side, ny = ux * side, a = w * 0.62, b = w * (1.0 + rnd() * 0.5);
      IB.ink(ctx, [[cx + nx * a, cy + ny * a], [cx + nx * (a + b) * 0.6 + ux * w * 0.3, cy + ny * (a + b) * 0.6 + uy * w * 0.3], [cx + nx * (a + b), cy + ny * (a + b) - uy * 0]], { w: lw * 0.8, smooth: false, seed: seed + 300 + i + k * 9 });
    }
  };

  /* bolt(from, len, ang, k, seed) — a zig-zag crackle of three or four kinks from `from` along ang. */
  const bolt = ([x, y], len, ang, k, seed) => {
    const rnd = MG.rng(seed + k * 11), n = 4, pts = [[x, y]];
    for (let i = 1; i <= n; i++) { const u = (i / n) * len, off = i === n ? 0 : (i % 2 ? 1 : -1) * len * (0.1 + rnd() * 0.1); pts.push([x + Math.cos(ang) * u - Math.sin(ang) * off, y + Math.sin(ang) * u + Math.cos(ang) * off]); }
    return pts;
  };

  /* knot(ctx, at, opts) — where two beams meet and push: a ragged star in the first colour with a smaller star of the second inside it and a paper heart, and four zig-zag crackles thrown out round it, every drawing k a new shape and new crackles. lean (-1..1) squeezes it toward the side that is losing (the knot is shoved that way). opts: r (54), colors ([sky, yellow]), k, lean, lw (2.8), seed. */
  IB.knot = (ctx, [x, y], o = {}) => {
    const { r = 54, colors = [C.sky, C.yellow], k = 0, lean = 0, lw = 2.8, seed = 990 } = o, rnd = MG.rng(seed + k * 23);
    const rag = (rr, n, inner, sd) => { const pts = [], a0 = rnd() * TAU; for (let i = 0; i < n * 2; i++) { const a = a0 + (i / (n * 2)) * TAU, q = (i % 2 ? inner : 1) * rr * (0.82 + MG.rng(sd + i)() * 0.36), sx = 1 + 0.18 * lean * Math.cos(a); pts.push([x + Math.cos(a) * q * sx, y + Math.sin(a) * q * 0.86]); } return pts; };
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.5 + rnd() * 0.9; IB.ink(ctx, bolt([x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.6], r * (0.7 + rnd() * 0.5), a, k + i, seed + 40 + i), { w: lw * 0.9, smooth: false, seed: seed + 60 + i + k * 5 }); }
    IB.ink(ctx, rag(r, 9, 0.55, seed + k * 101), { closed: true, smooth: false, fill: colors[0], w: lw, seed: seed + k });
    IB.ink(ctx, rag(r * 0.56, 7, 0.55, seed + 50 + k * 101), { closed: true, smooth: false, fill: colors[1], w: lw * 0.85, seed: seed + 20 + k });
    IB.oval(ctx, x, y, r * 0.16, r * 0.14, { fill: C.paper, w: 0, seed: seed + 30, n: 8 });
  };

  /* poof(ctx, at, opts) — a spell that goes off in someone's face, on twos: k 0 a jagged star flash in `color` with burst lines, k 1 the flash breaking into a ring of puffs, k 2-9 the puffs (one IB.billow cloud, paper with graphite under it) swelling, rising and fraying out, with a few specks of colour drifting in them for the first drawings. Past k 9 nothing. opts: r (60: the flash radius), color (yellow), k, lw (2.8), seed. */
  IB.poof = (ctx, [x, y], o = {}) => {
    const { r = 60, color = C.yellow, k = 0, lw = 2.8, seed = 1100 } = o;
    if (k < 0 || k > 9) return;
    if (k === 0) {
      IB.burst(ctx, [x, y], { n: 8, a0: 0.2, da: TAU / 8, r0: r * 1.05, r1: r * 1.6, w: lw, seed });
      IB.ink(ctx, star([x, y], r, 0, 7, 0.45, 0.2), { closed: true, smooth: false, fill: color, w: lw, seed: seed + 1 });
      IB.ink(ctx, star([x, y], r * 0.45, 1, 5, 0.5), { closed: true, smooth: false, fill: C.paper, w: lw * 0.7, seed: seed + 2 });
      return;
    }
    const rnd = MG.rng(seed + 7), puffs = [];
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU + rnd() * 0.5, d = r * (0.4 + 0.11 * k) * (0.8 + rnd() * 0.4), rr = r * (0.42 + rnd() * 0.2) * (1 + 0.05 * k);
      puffs.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * 0.7 - k * r * 0.12, r: rr, age: Math.min(0.99, 0.05 + (k - 1) * 0.13 + rnd() * 0.08) });
    }
    puffs.push({ x, y: y - k * r * 0.14, r: r * (0.55 + 0.04 * k), age: Math.min(0.99, (k - 1) * 0.12) });
    IB.billow(ctx, puffs, { lw, seed: seed + 20 });
    if (k <= 4) for (let i = 0; i < 5; i++) { const a = rnd() * TAU, d = r * (0.6 + 0.25 * k) * (0.7 + rnd() * 0.5); IB.ink(ctx, star([x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8 - k * 8], r * 0.12 * (1.2 - k * 0.15), k + i), { closed: true, smooth: false, fill: color, w: lw * 0.6, seed: seed + 50 + i + k * 9 }); }
  };

  /* feather(ctx, at, opts) — a white quill feather centred on `at`: a long vane bowed to one side (bend), the shaft running through it and out as a bare quill at the root end, two nicks in the vane. rot turns it (0: lying along +x, the quill at the left), s scales it (1 = 92 px long), curl (-1..1) bends it more as it twists in the air. opts: rot, s, curl, lw (2.2), fill, seed. */
  IB.feather = (ctx, [x, y], o = {}) => {
    const { rot = 0, s = 1, curl = 0, lw = 2.2, fill = C.paper, seed = 1200 } = o;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const b = 6 + curl * 10, sp = (u) => [-46 + 92 * u, -b * Math.sin(Math.PI * u) * (0.6 + 0.4 * u)];
    const top = [], bot = [];
    for (let i = 0; i <= 8; i++) { const u = 0.12 + (i / 8) * 0.88, [px, py] = sp(u), wd = 13 * Math.sin(Math.PI * Math.min(1, (u - 0.12) / 0.9 * 0.92 + 0.08)) * (u > 0.9 ? 0.6 : 1); top.push([px, py - wd]); bot.unshift([px, py + wd * 0.72]); }
    IB.ink(ctx, top.concat([sp(1.02)], bot), { closed: true, fill, w: lw / s, seed });
    IB.ink(ctx, [0, 0.25, 0.5, 0.75, 1].map((u) => sp(u)), { w: (lw * 0.75) / s, seed: seed + 1 });
    for (const [u, side] of [[0.45, -1], [0.7, 1]]) { const [px, py] = sp(u), wd = side < 0 ? -12 : 9; IB.ink(ctx, [[px + 3, py + wd], [px - 3, py + wd * 0.55]], { w: (lw * 0.75) / s, smooth: false, seed: seed + 3 + u * 10 }); }
    ctx.restore();
  };

  /* cauldron(ctx, at, state, opts) — a black pot on three stubby legs over a small fire, `at` = [its centre x, the floor]: a charcoal belly r px in radius, a thick paper-edged rim, the brew's surface (state.brew, a palette colour) as an ellipse inside the rim with bubbles that rise and pop (state.k: a new set every drawing), two crossed logs and a two-drawing flame under it (state.flame 0 / 1, null for none). state.spill (0..1) runs tongues of brew over the rim and down the belly. opts: r (100), lw (3), seed. Returns { rim: [x, y] (the centre of the surface), rx, ry } for smoke, a ladle or foam. */
  IB.cauldron = (ctx, [x, floor], st = {}, o = {}) => {
    const { brew = C.mint, k = 0, flame = 0, spill = 0 } = st, { r = 100, lw = 3, seed = 1300 } = o;
    const legH = r * 0.32, cy = floor - legH - r * 0.86, rimY = cy - r * 0.66, rx = r * 0.86, ry = r * 0.2;
    // fire: two crossed logs on the floor and the flame between the legs
    IB.ink(ctx, [[x - r * 0.62, floor - 4], [x + r * 0.5, floor - r * 0.2], [x + r * 0.56, floor - r * 0.1], [x - r * 0.58, floor + 4]], { closed: true, smooth: false, fill: C.paper, w: lw * 0.9, seed: seed + 1 });
    IB.ink(ctx, [[x + r * 0.62, floor - 4], [x - r * 0.5, floor - r * 0.2], [x - r * 0.56, floor - r * 0.1], [x + r * 0.58, floor + 4]], { closed: true, smooth: false, fill: C.paper, w: lw * 0.9, seed: seed + 2 });
    if (flame != null) {
      const fl = flame ? 1 : -1, fy = floor - r * 0.12;
      IB.ink(ctx, [[x - r * 0.34, fy], [x - r * 0.3 + fl * 4, fy - r * 0.3], [x - r * 0.12, fy - r * 0.18], [x - r * 0.02 - fl * 5, fy - r * 0.44], [x + r * 0.12, fy - r * 0.2], [x + r * 0.28 + fl * 4, fy - r * 0.34], [x + r * 0.34, fy]], { closed: true, fill: C.yellow, w: lw * 0.9, seed: seed + 3 + (flame ? 1 : 0) });
    }
    // legs, belly, graphite under it
    for (const s of [-1, 0, 1]) { if (s === 0) continue; IB.ink(ctx, [[x + s * r * 0.55, cy + r * 0.6], [x + s * r * 0.72, floor], [x + s * r * 0.56, floor], [x + s * r * 0.42, cy + r * 0.7]], { closed: true, smooth: false, fill: C.charcoal, w: lw, seed: seed + 5 + s }); }
    const belly = IB.ellipse(x, cy, r, r * 0.86, 22, -0.28 * Math.PI, 1.28 * Math.PI);
    IB.ink(ctx, belly, { closed: true, fill: C.charcoal, w: lw, seed: seed + 8 });
    IB.ink(ctx, IB.ellipse(x - r * 0.42, cy - r * 0.18, r * 0.38, r * 0.5, 9, 3.3, 4.4), { w: lw * 0.9, color: '#8a8a8a', seed: seed + 9, grain: 0 });   // a dull shine on the iron
    // the rim: a thick lip, its opening filled with the brew
    IB.ink(ctx, IB.ellipse(x, rimY, rx + r * 0.1, ry + r * 0.07, 20), { closed: true, fill: C.charcoal, w: lw, seed: seed + 10 });
    IB.ink(ctx, IB.ellipse(x, rimY, rx * 0.98, ry, 20), { closed: true, fill: brew, w: lw * 0.85, seed: seed + 11 });
    // bubbles on the surface: a few circles rising, one popping as an open ring and two flecks
    const rnd = MG.rng(seed + 20 + k * 7);
    for (let i = 0; i < 4; i++) {
      const bx = x + (rnd() - 0.5) * rx * 1.5, by = rimY + (rnd() - 0.5) * ry * 0.8, br = r * (0.05 + rnd() * 0.06);
      if (i === 0) { IB.ink(ctx, IB.ellipse(bx, by - br * 0.6, br * 1.2, br * 1.1, 10, -2.9, -0.25), { w: lw * 0.7, seed: seed + 30 + k }); IB.seg(ctx, bx - br * 1.6, by - br * 2.2, bx - br * 2.0, by - br * 2.9, { w: lw * 0.6, seed: seed + 31 + k }); IB.seg(ctx, bx + br * 1.6, by - br * 2.2, bx + br * 2.0, by - br * 2.9, { w: lw * 0.6, seed: seed + 32 + k }); }
      else IB.oval(ctx, bx, by - br * 0.5, br, br * 0.9, { fill: brew, w: lw * 0.7, seed: seed + 40 + i + k * 3, n: 8 });
    }
    // brew running over the rim: rounded tongues down the belly
    if (spill > 0) [-0.62, -0.18, 0.3, 0.7].forEach((u, i) => {
      const len = r * spill * (0.55 + ((i * 37) % 10) / 20), sx = x + u * rx, top = rimY + ry * Math.sqrt(1 - u * u) * 0.9, wd = r * 0.11;
      IB.ink(ctx, [[sx - wd, top - 4], [sx - wd * 0.9, top + len * 0.7], [sx - wd * 0.5, top + len], [sx + wd * 0.5, top + len], [sx + wd * 0.9, top + len * 0.6], [sx + wd, top - 4]], { closed: true, fill: brew, w: lw * 0.85, seed: seed + 60 + i });
    });
    return { rim: [x, rimY], rx, ry };
  };

  /* brewSmoke(ctx, at, opts) — coloured smoke off a brew at `at` (the rim's centre): a column of puffs, one born every 3 drawings, each rising rise px a drawing, swelling and drifting with `drift`, drawn as one IB.billow cloud filled with the brew's colour so the smoke is the potion's. k is the drawing number since it started; n how many puffs live at once. opts: color, k, rise (16), r (24), drift (6), spread (rim width), lw (2.4), seed. */
  IB.brewSmoke = (ctx, [x, y], o = {}) => {
    const { color = C.lavender, k = 0, rise = 16, r = 24, drift = 6, spread = 80, n = 6, lw = 2.4, seed = 1400 } = o, puffs = [];
    for (let j = n - 1; j >= 0; j--) {
      const born = Math.floor(k / 3) * 3 - j * 3, age = (k - born) / (3 * n);
      if (born < 0 || age >= 1) continue;
      const rnd = MG.rng(seed + born * 5), dk = k - born;
      puffs.push({ x: x + (rnd() - 0.5) * spread + drift * dk + Math.sin(dk * 0.8 + born) * 6, y: y - 10 - dk * rise, r: r * (0.6 + 0.07 * dk) * (0.8 + rnd() * 0.4), age: Math.min(0.99, age) });
    }
    if (puffs.length) IB.billow(ctx, puffs, { lw, seed, fill: color });
  };

  /* bubbles(ctx, pts, opts) — loose bubbles of foam or brew: pts [[x, y, r], ...], each a circle in `fill` with an ink outline and a paper glint; pop: [i, ...] draws those as the open ring and two flecks of a bubble bursting. Re-seed per drawing. opts: fill (mint), lw (2.2), seed. */
  IB.bubbles = (ctx, pts, o = {}) => {
    const { fill = C.mint, lw = 2.2, pop = [], seed = 1500 } = o;
    pts.forEach(([bx, by, br], i) => {
      if (pop.includes(i)) { IB.ink(ctx, IB.ellipse(bx, by, br * 1.1, br, 10, -2.9, -0.25), { w: lw * 0.8, seed: seed + i }); IB.seg(ctx, bx - br * 1.4, by - br * 1.3, bx - br * 1.9, by - br * 1.9, { w: lw * 0.7, seed: seed + 20 + i }); IB.seg(ctx, bx + br * 1.4, by - br * 1.3, bx + br * 1.9, by - br * 1.9, { w: lw * 0.7, seed: seed + 40 + i }); return; }
      IB.oval(ctx, bx, by, br, br, { fill, w: lw, seed: seed + i, n: 10 });
      if (br > 7) IB.oval(ctx, bx - br * 0.35, by - br * 0.38, br * 0.22, br * 0.16, { fill: C.paper, w: 0, seed: seed + 60 + i, n: 6 });
    });
  };

  /* vial(ctx, at, opts) — a small round-bottomed flask with a cork, `at` = the centre of its bulb (r px): paper glass with an ink outline, the liquid (fill) filling its lower part, a neck 1.3 r long, a mustard cork; rot turns it about the bulb (pour it by tipping toward 2 rad); corked: false leaves the neck open. opts: r (20), fill (lavender), level (0.55), rot, corked, lw (2.4), seed. Returns the mouth [x, y] (where poured drops leave). */
  IB.vial = (ctx, [x, y], o = {}) => {
    const { r = 20, fill = C.lavender, level = 0.55, rot = 0, corked = true, lw = 2.4, seed = 1600 } = o;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    const nw = r * 0.36, glass = [[nw, -r * 0.8], [nw, -r * 2.1], [nw * 1.35, -r * 2.25], [-nw * 1.35, -r * 2.25], [-nw, -r * 2.1], [-nw, -r * 0.8]].concat(IB.ellipse(0, 0, r, r, 16, -Math.PI / 2 - 1.15 + Math.PI * 2, -Math.PI / 2 + 1.15).reverse());
    IB.ink(ctx, glass, { closed: true, fill: C.paper, w: 0, seed });
    const lv = r * (1 - 2 * level);   // the surface: liquid is everything of the bulb below this line
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, r * 0.98, r * 0.98, 0, 0, TAU); ctx.clip(); ctx.rotate(-rot); IB.ink(ctx, [[-r * 2, lv], [r * 2, lv], [r * 2, r * 2], [-r * 2, r * 2]], { closed: true, smooth: false, fill, w: 0, seed: seed + 1 }); IB.seg(ctx, -r * 2, lv, r * 2, lv, { w: lw * 0.7, seed: seed + 2 }); ctx.restore();
    IB.ink(ctx, glass, { closed: true, w: lw, seed: seed + 3 });
    IB.ink(ctx, IB.ellipse(-r * 0.45, -r * 0.2, r * 0.42, r * 0.5, 6, 3.4, 4.3), { w: lw * 0.6, color: C.paper, seed: seed + 4, grain: 0 });
    if (corked) IB.box(ctx, -nw * 1.05, -r * 2.75, nw * 2.1, r * 0.6, { fill: C.mustard, w: lw * 0.9, seed: seed + 5 });
    ctx.restore();
    return [x + Math.sin(rot) * r * 2.3, y - Math.cos(rot) * r * 2.3];
  };

  /* ladle(ctx, from, to, opts) — a long wooden stirring paddle from the hand end `from` to the blade end `to`: a mustard shaft and a flat blade the last quarter of it. Draw it before the hands that hold it. opts: w (9), lw (2.6), seed. */
  IB.ladle = (ctx, from, to, o = {}) => {
    const { w = 9, lw = 2.6, seed = 1650 } = o, L = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1, ux = (to[0] - from[0]) / L, uy = (to[1] - from[1]) / L, at = (u, n) => [from[0] + ux * u - uy * n, from[1] + uy * u + ux * n];
    IB.ink(ctx, [at(0, -w / 2), at(L * 0.72, -w / 2), at(L * 0.76, -w * 1.3), at(L, -w * 1.2), at(L + w * 0.5, 0), at(L, w * 1.2), at(L * 0.76, w * 1.3), at(L * 0.72, w / 2), at(0, w / 2), at(-w * 0.4, 0)], { closed: true, fill: C.mustard, w: lw, seed });
  };

  /* broom(ctx, at, opts) — a flying broomstick, `at` = the binding where the bristles meet the handle, the handle running len px along ang to its front end: a mustard pole with a rounded end, two charcoal bands round the binding, a yellow fan of straw behind it (bristle px long, spread across) with a few straw lines in it. flutter (0 / 1 / 2) is the straw's drawing as it streams in flight: hold 0 on the ground, cycle on twos in the air. opts: ang (0 = handle to the right), len (250), bristle (95), spread (1), flutter, lw (2.8), seed. Returns { tip, at, point(d) } where point(d) is the handle d px in front of the binding (seat, hands). */
  IB.broom = (ctx, [x, y], o = {}) => {
    const { ang = 0, len = 250, bristle = 95, spread = 1, flutter = 0, lw = 2.8, seed = 1700 } = o;
    const c = Math.cos(ang), s = Math.sin(ang), at = (u, n) => [x + c * u - s * n, y + s * u + c * n], wd = 9;
    // straw: a fan behind the binding, its tail edge ragged and different in each flutter drawing
    const rnd = MG.rng(seed + 10 + flutter * 3), tail = [];
    for (let i = 0; i <= 6; i++) { const v = -1 + (i / 6) * 2, n = v * 30 * spread * (0.8 + 0.2 * (1 - Math.abs(v))), u = -bristle * (0.86 + rnd() * 0.22) + Math.abs(v) * bristle * 0.12; tail.push(at(u, n + (flutter ? (flutter === 1 ? 4 : -4) * (1 - Math.abs(v)) : 0))); }
    const fan = [at(4, -wd * 0.9), at(-bristle * 0.25, -22 * spread)].concat(tail, [at(-bristle * 0.25, 22 * spread), at(4, wd * 0.9)]);
    IB.ink(ctx, fan, { closed: true, fill: C.yellow, w: lw, seed: seed + flutter });
    for (let i = 0; i < 4; i++) { const v = -0.6 + i * 0.4, p = at(-bristle * 0.3, v * 18 * spread), q = tail[1 + i + (i > 1 ? 1 : 0)]; IB.ink(ctx, [p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + (flutter ? 2 : 0)], q], { w: lw * 0.55, seed: seed + 20 + i + flutter * 4 }); }
    // handle and its binding
    IB.ink(ctx, [at(-bristle * 0.18, -wd / 2), at(len, -wd / 2), at(len + wd * 0.6, 0), at(len, wd / 2), at(-bristle * 0.18, wd / 2)], { closed: true, smooth: false, fill: C.mustard, w: lw, seed: seed + 30 });
    for (const u of [-6, 8]) IB.ink(ctx, [at(u - 4, -wd * 0.95), at(u + 4, -wd * 0.95), at(u + 4, wd * 0.95), at(u - 4, wd * 0.95)], { closed: true, smooth: false, fill: C.charcoal, w: lw * 0.8, seed: seed + 40 + u });
    return { tip: at(len + wd * 0.6, 0), at: [x, y], point: (d) => at(d, 0) };
  };

  /* flyingBook(ctx, at, opts) — a book that flies by flapping its covers like wings, `at` = its spine, seen from the side: two covers (fill) opened by `open` (rad between them, 0.3 shut .. 2.6 spread), a fan of paper pages between them; flap (0 / 1) alternates the covers up and down a little on twos. rot tips the whole book. thick widens the covers (1: 9 px; 1.8 shows them tilted toward the viewer, so a flock reads in its cover colour and not as white pages). opts: s (1 = covers 70 px), fill (sky), open (1.6), flap, rot, thick, lw (2.4), seed. */
  IB.flyingBook = (ctx, [x, y], o = {}) => {
    const { s = 1, fill = C.sky, open = 1.6, flap = 0, rot = 0, thick = 1, lw = 2.4, seed = 1800 } = o;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const half = open / 2 + (flap ? 0.22 : -0.08), L = 70, T = 9 * thick, w = lw / s;
    const cover = (a, sd) => { const ux = Math.sin(a), uy = -Math.cos(a), nx = -uy, ny = ux; IB.ink(ctx, [[0, 0], [ux * L, uy * L], [ux * L + nx * T * Math.sign(a), uy * L + ny * T * Math.sign(a)], [nx * T * Math.sign(a), ny * T * Math.sign(a)]], { closed: true, smooth: false, fill, w, seed: sd }); };
    cover(-half, seed + 1);
    for (let i = 0; i < 3; i++) { const a = -half * 0.7 + (i / 2) * half * 1.4, ux = Math.sin(a), uy = -Math.cos(a); IB.ink(ctx, [[0, 0], [ux * L * 0.55 + (i - 1) * 3, uy * L * 0.6], [ux * L * 0.92, uy * L * 0.92]], { closed: false, w: w * 0.8, seed: seed + 10 + i }); }
    IB.ink(ctx, [[0, 0]].concat(Array.from({ length: 7 }, (_, i) => { const a = -half * 0.82 + (i / 6) * half * 1.64; return [Math.sin(a) * L * 0.9, -Math.cos(a) * L * 0.9 - 4]; })), { closed: true, fill: C.paper, w, seed: seed + 5 });
    cover(half, seed + 2);
    ctx.restore();
  };

  /* floatCandle(ctx, at, opts) — a plain white pillar candle hanging in the air, its wick tip at `at`: a paper column h tall with one drip of wax down its side, and a yellow flame in two drawings (flicker 0 / 1: alternate them on threes). opts: h (64), w (20), flicker, lit (true), lw (2.4), seed. */
  IB.floatCandle = (ctx, [x, y], o = {}) => {
    const { h = 64, w = 20, flicker = 0, lit = true, lw = 2.4, seed = 1900 } = o, top = y + 8;
    IB.ink(ctx, [[x - w / 2, top + 4], [x - w / 2, top + h], [x + w / 2, top + h], [x + w / 2, top + 4], [x + w * 0.2, top], [x - w * 0.2, top + 1]], { closed: true, fill: C.paper, w: lw, seed });
    IB.ink(ctx, [[x + w * 0.1, top + 2], [x + w * 0.35, top + 8], [x + w * 0.32, top + h * 0.32], [x + w * 0.22, top + h * 0.36], [x + w * 0.16, top + 10]], { w: lw * 0.7, seed: seed + 1 });
    IB.seg(ctx, x, top + 1, x + 1, y, { w: lw * 0.8, seed: seed + 2 });
    if (!lit) return;
    const fl = flicker ? 1 : -1;
    IB.ink(ctx, [[x, y + 2], [x - w * 0.36, y - h * 0.1], [x - w * 0.18 + fl, y - h * 0.32], [x + fl * 2, y - h * 0.5], [x + w * 0.22 + fl, y - h * 0.28], [x + w * 0.36, y - h * 0.1]], { closed: true, fill: C.yellow, w: lw, seed: seed + 3 + (flicker ? 1 : 0) });
  };

  /* banner(ctx, at, opts) — a long cloth banner hung from a rail, `at` = the middle of the rail: a fill-coloured cloth w x h ending in a swallowtail, a paper band near its foot and a newly drawn emblem (a crescent and three small stars) in the middle; sway (px) pushes its tail sideways for a draught. opts: w (130), h (380), fill (lavender), sway, lw (3), seed. */
  IB.banner = (ctx, [x, y], o = {}) => {
    const { w = 130, h = 380, fill = C.lavender, sway = 0, lw = 3, seed = 2000 } = o, hw = w / 2, sx = (v) => sway * v * v;
    IB.seg(ctx, x - hw - 22, y, x + hw + 22, y, { w: lw * 2.2, seed: seed + 1 });
    IB.ink(ctx, [[x - hw, y], [x + hw, y], [x + hw + sx(0.5), y + h * 0.5], [x + hw + sx(1), y + h], [x + sx(0.9), y + h * 0.86], [x - hw + sx(1), y + h], [x - hw + sx(0.5), y + h * 0.5]], { closed: true, smooth: false, fill, w: lw, seed });
    IB.ink(ctx, [[x - hw + sx(0.78), y + h * 0.7], [x + hw + sx(0.78), y + h * 0.7], [x + hw + sx(0.82), y + h * 0.76], [x - hw + sx(0.82), y + h * 0.76]], { closed: true, smooth: false, fill: C.paper, w: lw * 0.8, seed: seed + 2 });
    const cx = x + sx(0.35), cy = y + h * 0.34, R = w * 0.28;
    IB.ink(ctx, IB.ellipse(cx, cy, R, R, 14, 0.6, 5.7).concat(IB.ellipse(cx + R * 0.42, cy - R * 0.1, R * 0.78, R * 0.82, 12, 5.0, 1.3).reverse()), { closed: true, fill: C.paper, w: lw * 0.85, seed: seed + 3 });
    [[0.62, -0.8], [0.95, -0.15], [0.7, 0.55]].forEach(([dx, dy], i) => IB.ink(ctx, star([cx + dx * R * 1.3, cy + dy * R], R * 0.2, 0, 4, 0.4), { closed: true, smooth: false, fill: C.paper, w: lw * 0.6, seed: seed + 10 + i }));
  };

  /* oldTree(ctx, at, opts) — an old tree on the school lawn, `at` = [the foot of its trunk, the floor]: a paper trunk h px tall that forks into two boughs, a mint crown of bumpy lobes over them, graphite where the trunk meets the floor and under the crown. shake (0 / 1 / 2) is the crown's drawing when something brushes it: hold 0. opts: h (520), crown (1: its size), shake, lw (3.2), seed. Returns the crown's centre and radii { crown: [x, y], rx, ry }. */
  IB.oldTree = (ctx, [x, floor], o = {}) => {
    const { h = 520, crown = 1, shake = 0, lw = 3.2, seed = 2100 } = o, tw = h * 0.09, fork = floor - h * 0.48, sh = shake === 1 ? 6 : shake === 2 ? -5 : 0;
    IB.ink(ctx, [[x - tw * 0.75, floor], [x - tw * 0.5, floor - h * 0.2], [x - tw * 0.45, fork], [x - tw * 1.8, floor - h * 0.75], [x - tw * 1.2, floor - h * 0.78], [x - tw * 0.05, fork - h * 0.08], [x + tw * 1.2, floor - h * 0.8], [x + tw * 1.8, floor - h * 0.76], [x + tw * 0.5, fork], [x + tw * 0.55, floor - h * 0.2], [x + tw * 0.85, floor]], { closed: true, fill: C.paper, w: lw, seed });
    IB.ink(ctx, [[x - tw * 0.1, floor - h * 0.08], [x + tw * 0.05, floor - h * 0.22], [x - tw * 0.05, floor - h * 0.32]], { w: lw * 0.6, seed: seed + 1 });   // a crack in the bark
    IB.shade(ctx, x - tw * 1.4, floor - h * 0.06, tw * 2.8, h * 0.06, { from: 'bottom', alpha: 0.4, seed: seed + 2 });
    const cx = x + sh, cy = floor - h * 0.86, rx = h * 0.5 * crown, ry = h * 0.3 * crown, rnd = MG.rng(seed + 3), pts = [];
    for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU, bump = i % 2 ? 1 : 0.86 + rnd() * 0.06; pts.push([cx + Math.cos(a) * rx * bump + (Math.sin(a) < 0 ? sh * 0.6 : 0), cy + Math.sin(a) * ry * bump]); }
    IB.ink(ctx, pts, { closed: true, fill: C.mint, w: lw, seed: seed + 4 + shake });
    ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.95, ry * 0.92, 0, 0, TAU); ctx.clip(); IB.shade(ctx, cx - rx, cy + ry * 0.3, rx * 2, ry * 0.7, { from: 'bottom', alpha: 0.3, seed: seed + 5 }); ctx.restore();
    for (let i = 0; i < 4; i++) { const a = 3.5 + i * 0.6, px = cx + Math.cos(a) * rx * 0.55, py = cy + Math.sin(a) * ry * 0.4 + ry * 0.2; IB.ink(ctx, IB.ellipse(px, py, rx * 0.16, ry * 0.18, 6, 3.4, 5.6), { w: lw * 0.7, seed: seed + 10 + i }); }
    return { crown: [cx, cy], rx, ry };
  };

  /* leaf(ctx, at, opts) — one mint leaf knocked loose, centred on `at`, turned by rot: an almond with a vein. Tumble it down on twos with a new rot every drawing. opts: s (1 = 26 px), rot, lw (2.2), seed. */
  IB.leaf = (ctx, [x, y], o = {}) => {
    const { s = 1, rot = 0, lw = 2.2, seed = 2200 } = o;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    IB.ink(ctx, [[-13, 0], [-2, -7], [13, 0], [-2, 7]], { closed: true, fill: C.mint, w: lw / s, seed });
    IB.seg(ctx, -12, 0, 10, 0, { w: (lw * 0.6) / s, seed: seed + 1 });
    ctx.restore();
  };

  /* bookcaseSlots(at, opts) — where the books of IB.bookcase stand, without drawing: at = [its centre x, the floor]; the same opts. Each slot { i, x (centre), y (the shelf it stands on), w, h, fill, shelf }: launch a flying book from it, or land one in it. Books are 20-38 px thick and 62-90 % of their shelf's height, now and then a gap; fill is one of opts.fills, or opts.special for the slot numbered opts.specialAt. */
  IB.bookcaseSlots = ([x, floor], o = {}) => {
    const { w = 360, h = 860, shelves = 4, seed = 2400, fills = [C.lavender, C.paper, C.charcoal], special = null, specialAt = -1 } = o;
    const side = 0.06 * w, ix0 = x - w / 2 + side, ix1 = x + w / 2 - side, iy0 = floor - h + 0.05 * h, iy1 = floor - 0.07 * h, gap = (iy1 - iy0) / shelves, rnd = MG.rng(seed), slots = [];
    for (let sh = 0; sh < shelves; sh++) {
      const y = iy0 + (sh + 1) * gap - 12;
      let cx = ix0 + 4;
      while (true) {
        if (rnd() < 0.08) cx += 18 + rnd() * 18;
        const bw = 20 + rnd() * 18, bh = (gap - 12) * (0.62 + rnd() * 0.28);
        if (cx + bw > ix1 - 4) break;
        const i = slots.length;
        slots.push({ i, x: cx + bw / 2, y, w: bw, h: bh, fill: i === specialAt && special ? special : fills[Math.floor(rnd() * fills.length)], shelf: sh });
        cx += bw + 1;
      }
    }
    return slots;
  };

  /* bookcase(ctx, at, opts) — a tall library bookcase seen from the front, at = [its centre x, the floor]: a paper carcass w x h with a cornice and a plinth, `shelves` boards, graphite under each board where the shelf above shadows the books, and the books of IB.bookcaseSlots standing on them as spines (a fill colour, two bands). gone(i) leaves slot i empty (its book is flying). opts: w (360), h (860), shelves (4), fills, special, specialAt, gone, lw (3), seed. Returns the slots. */
  IB.bookcase = (ctx, [x, floor], o = {}) => {
    const { w = 360, h = 860, shelves = 4, lw = 3, seed = 2400, gone = null } = o, slots = IB.bookcaseSlots([x, floor], o);
    const x0 = x - w / 2, top = floor - h, side = 0.06 * w, ix0 = x0 + side, iw = w - 2 * side, iy0 = top + 0.05 * h, iy1 = floor - 0.07 * h, gap = (iy1 - iy0) / shelves;
    IB.ink(ctx, IB.rect(x0, top, w, h), { closed: true, smooth: false, fill: C.paper, w: lw, seed });
    IB.ink(ctx, IB.rect(ix0, iy0, iw, iy1 - iy0), { closed: true, smooth: false, fill: C.bg, w: lw * 0.8, seed: seed + 1 });
    IB.ink(ctx, IB.rect(x0 - 14, top - 16, w + 28, 22), { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 2 });   // the cornice
    IB.ink(ctx, IB.rect(x0 - 6, floor - 0.035 * h, w + 12, 0.035 * h), { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 3 });   // the plinth
    for (let sh = 0; sh < shelves; sh++) IB.shade(ctx, ix0 + 2, iy0 + sh * gap + (sh ? 0 : 1), iw - 4, gap * 0.45, { from: 'top', alpha: 0.42, seed: seed + 10 + sh });
    slots.forEach((b) => {
      if (gone && gone(b.i)) return;
      const bx = b.x - b.w / 2, by = b.y - b.h, dark = b.fill === C.charcoal;
      IB.ink(ctx, IB.rect(bx, by, b.w, b.h), { closed: true, smooth: false, fill: b.fill, w: lw * 0.75, seed: seed + 100 + b.i });
      for (const v of [0.14, 0.82]) IB.seg(ctx, bx + 3, by + b.h * v, bx + b.w - 3, by + b.h * v, { w: lw * 0.55, color: dark ? '#9a9a9a' : C.ink, seed: seed + 300 + b.i * 2 + v * 10 });
    });
    for (let sh = 0; sh < shelves; sh++) IB.ink(ctx, IB.rect(ix0, iy0 + (sh + 1) * gap - 12, iw, 12), { closed: true, smooth: false, fill: C.paper, w: lw * 0.8, seed: seed + 20 + sh });
    return slots;
  };

  /* archWindow(ctx, at, opts) — a tall arched window at night, at = [its centre x, the top of the arch]: a paper stone frame, panes of charcoal dark with a paper crescent moon and three small stars in them, a paper mullion and transom, a sill. The charcoal panes are the only night in the picture: the wall stays the background grey. opts: w (240), h (560), lw (3.2), seed. */
  IB.archWindow = (ctx, [cx, top], o = {}) => {
    const { w = 240, h = 560, lw = 3.2, seed = 2500 } = o, r = w / 2, fw = 18;
    const shape = (rr, t0, bottom) => [[cx - rr, bottom]].concat(IB.ellipse(cx, t0 + rr, rr, rr, 18, Math.PI, Math.PI * 2), [[cx + rr, bottom]]);
    IB.ink(ctx, shape(r, top, top + h), { closed: true, smooth: false, fill: C.paper, w: lw, seed });
    IB.ink(ctx, shape(r - fw, top + fw, top + h - fw), { closed: true, smooth: false, fill: C.charcoal, w: lw * 0.8, seed: seed + 1 });
    const mx = cx + r * 0.32, my = top + r * 0.95, R = r * 0.22;
    IB.ink(ctx, IB.ellipse(mx, my, R, R, 14, 0.6, 5.7).concat(IB.ellipse(mx + R * 0.42, my - R * 0.1, R * 0.78, R * 0.82, 12, 5.0, 1.3).reverse()), { closed: true, fill: C.paper, w: lw * 0.7, seed: seed + 2 });
    [[-0.45, 0.7], [-0.2, 1.5], [0.4, 1.9]].forEach(([dx, dy], i) => IB.ink(ctx, star([cx + dx * r, top + dy * r], 6, 0, 4, 0.38), { closed: true, smooth: false, fill: C.paper, w: lw * 0.5, seed: seed + 3 + i }));
    IB.ink(ctx, IB.rect(cx - 5, top + fw, 10, h - 2 * fw), { closed: true, smooth: false, fill: C.paper, w: lw * 0.7, seed: seed + 6 });   // the mullion
    IB.ink(ctx, IB.rect(cx - r + fw, top + h * 0.58, w - 2 * fw, 10), { closed: true, smooth: false, fill: C.paper, w: lw * 0.7, seed: seed + 7 });   // the transom
    IB.ink(ctx, IB.rect(cx - r - 14, top + h, w + 28, 16), { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 8 });   // the sill
    IB.shade(ctx, cx - r, top + h + 16, w, 26, { from: 'top', alpha: 0.35, seed: seed + 9 });
  };

  /* closedBook(ctx, at, opts) — a shut book seen from the side, at = the middle of its spine: a slab len x thick of two covers (fill) with the paper of the pages between them, the spine rounded at `at`'s end; rot turns it (0: lying flat, the spine at the left). For a book landed on a head or a table. opts: len (90), thick (22), fill, rot, lw (2.6), seed. */
  IB.closedBook = (ctx, [x, y], o = {}) => {
    const { len = 90, thick = 22, fill = C.yellow, rot = 0, lw = 2.6, seed = 2600 } = o, c = Math.cos(rot), s = Math.sin(rot), at = (u, v) => [x + c * u - s * v, y + s * u + c * v], t = thick / 2;
    IB.ink(ctx, [at(0, -t), at(len, -t), at(len, t), at(0, t), at(-t * 0.5, 0)], { closed: true, fill, w: lw, seed });
    IB.ink(ctx, [at(t * 0.3, -t * 0.45), at(len - 4, -t * 0.45), at(len - 4, t * 0.45), at(t * 0.3, t * 0.45)], { closed: true, smooth: false, fill: C.paper, w: lw * 0.7, seed: seed + 1 });
    for (const v of [-0.15, 0.15]) IB.seg(ctx, ...at(t * 0.6, v * t), ...at(len - 8, v * t), { w: lw * 0.4, seed: seed + 2 + v * 10 });
  };

  /* apple(ctx, at, opts) — a small mint apple, the thing a summoning lesson calls across a courtyard, centred on `at`: a round body with a dimple at the top, a stem and one leaf; rot turns it as it flies. opts: r (15), rot, fill (mint), lw (2.4), seed. */
  IB.apple = (ctx, [x, y], o = {}) => {
    const { r = 15, rot = 0, fill = C.mint, lw = 2.4, seed = 2700 } = o, c = Math.cos(rot), s = Math.sin(rot), at = (u, v) => [x + (c * u - s * v) * r, y + (s * u + c * v) * r];
    IB.ink(ctx, [[-0.15, -0.82], [-0.7, -0.92], [-1.05, -0.3], [-0.9, 0.5], [-0.35, 0.95], [0.35, 0.95], [0.9, 0.5], [1.05, -0.3], [0.7, -0.92], [0.15, -0.82]].map(([u, v]) => at(u, v)), { closed: true, fill, w: lw, seed });
    IB.ink(ctx, [at(0, -0.8), at(0.1, -1.25)], { w: lw * 0.9, seed: seed + 1 });
    IB.ink(ctx, [at(0.08, -1.12), at(0.55, -1.45), at(0.85, -1.2), at(0.4, -1.05)], { closed: true, fill, w: lw * 0.75, seed: seed + 2 });
    IB.ink(ctx, [at(-0.55, -0.3), at(-0.5, 0.25)], { w: lw * 0.6, color: C.paper, seed: seed + 3, grain: 0 });   // a glint
  };

  /* bucket(ctx, at, opts) — a wooden well bucket, at = the centre of its body (h 70 x s px tall): staves of paper narrowing to the foot with two charcoal hoops, a rope handle arching over the mouth, and water (sky) inside showing as an ellipse when it is upright enough; rot turns it, slosh (-1..1) tips the water's surface. Returns { mouth: [x, y] (the middle of its rim), half (the rim's half width) } for water spilling out. opts: s (1), rot, water (true), slosh, lw (2.6), seed. */
  IB.bucket = (ctx, [x, y], o = {}) => {
    const { s = 1, rot = 0, water = true, slosh = 0, lw = 2.6, seed = 2750 } = o, c = Math.cos(rot), sn = Math.sin(rot), at = (u, v) => [x + (c * u - sn * v) * s, y + (sn * u + c * v) * s];
    IB.ink(ctx, [at(-30, -27), at(-40, -48), at(0, -70), at(40, -48), at(30, -27)], { w: lw * 1.1, seed: seed + 1 });   // the rope handle
    if (water && Math.cos(rot) > 0.3) IB.ink(ctx, IB.ellipse(0, -33, 30, 7, 14).map(([u, v]) => at(u, v + (u / 30) * slosh * 5)), { closed: true, fill: C.sky, w: lw * 0.8, seed: seed + 2 });
    IB.ink(ctx, [at(-32, -33), at(32, -33), at(25, 36), at(-25, 36)], { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 3 });
    for (const u of [-12, 3, 17]) IB.ink(ctx, [at(u, -31), at(u * 0.8, 34)], { w: lw * 0.5, seed: seed + 4 + u });   // staves
    for (const v of [-20, 22]) { const hw = 32 - ((v + 33) / 69) * 7; IB.ink(ctx, [at(-hw - 1, v - 4), at(hw + 1, v - 4), at(hw + 1, v + 4), at(-hw - 1, v + 4)], { closed: true, smooth: false, fill: C.charcoal, w: lw * 0.8, seed: seed + 10 + v }); }
    return { mouth: at(0, -33), half: 32 * s };
  };

  /* well(ctx, at, opts) — an old stone well in a courtyard, at = [its centre x, the floor]: a round wall of paper stone blocks w wide and 0.45 w high, two posts and a little charcoal roof over it, a crank between the posts with its rope down to the rim. Returns { rim: [x, y] (the middle of the top of the wall, where a bucket stands), roof (its two slopes, left eave to ridge to right eave: where snow lies) }. opts: w (230), lw (3), seed. */
  IB.well = (ctx, [x, floor], o = {}) => {
    const { w = 230, lw = 3, seed = 2800 } = o, hw = w / 2, wallH = 0.45 * w, top = floor - wallH, postH = 1.35 * w;
    for (const d of [-1, 1]) IB.ink(ctx, IB.rect(x + d * (hw - 8) - 8, floor - postH, 16, postH - wallH + 10), { closed: true, smooth: false, fill: C.paper, w: lw * 0.9, seed: seed + (d > 0 ? 1 : 2) });
    IB.ink(ctx, [[x - hw - 34, floor - postH + 10], [x, floor - postH - 0.32 * w], [x + hw + 34, floor - postH + 10]], { closed: true, smooth: false, fill: C.charcoal, w: lw, seed: seed + 3 });   // the roof
    IB.ink(ctx, [[x - hw + 8, floor - postH * 0.78], [x + hw - 8, floor - postH * 0.78]], { w: lw * 2, seed: seed + 4 });   // the crank's axle
    IB.ink(ctx, [[x + 10, floor - postH * 0.78], [x + 12, top - 30]], { w: lw * 0.7, seed: seed + 5 });   // the rope
    IB.ink(ctx, IB.rect(x - hw, top, w, wallH), { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 6 });
    IB.ink(ctx, IB.rect(x - hw - 8, top - 14, w + 16, 16), { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 7 });   // the coping
    for (let r = 0; r < 3; r++) { const y = top + 2 + (r + 1) * (wallH / 3.2); IB.ink(ctx, [[x - hw, y], [x + hw, y]], { w: lw * 0.6, seed: seed + 10 + r }); for (let i = 0; i < 4; i++) { const bx = x - hw + ((i + (r % 2) * 0.5) / 4) * w + w / 8; if (bx > x - hw + 6 && bx < x + hw - 6) IB.ink(ctx, [[bx, y - wallH / 3.2], [bx, y]], { w: lw * 0.6, seed: seed + 20 + r * 5 + i }); } }
    IB.shade(ctx, x - hw + 4, top + 2, w - 8, 26, { from: 'top', alpha: 0.35, seed: seed + 30 });
    IB.smear(ctx, x, floor - 8, w + 40, { h: 13, seed: seed + 31 });
    return { rim: [x, top - 14], roof: [[x - hw - 34, floor - postH + 10], [x, floor - postH - 0.32 * w], [x + hw + 34, floor - postH + 10]] };
  };

  /* lowWall(ctx, x0, x1, floor, opts) — a low courtyard wall of paper stone blocks from x0 to x1, h high, with a coping slab along its top to stand things on. Returns the coping's top y. opts: h (130), lw (3), seed. */
  IB.lowWall = (ctx, x0, x1, floor, o = {}) => {
    const { h = 130, lw = 3, seed = 2850 } = o, top = floor - h, rnd = MG.rng(seed);
    IB.ink(ctx, IB.rect(x0, top, x1 - x0, h), { closed: true, smooth: false, fill: C.paper, w: lw, seed });
    for (let r = 1; r < 3; r++) { const y = top + (r * h) / 3; IB.ink(ctx, [[x0, y], [x1, y]], { w: lw * 0.6, seed: seed + r }); }
    for (let r = 0; r < 3; r++) { let x = x0 + 40 + rnd() * 50 + (r % 2) * 30; while (x < x1 - 20) { IB.ink(ctx, [[x, top + (r * h) / 3 + 2], [x, top + ((r + 1) * h) / 3 - 2]], { w: lw * 0.6, seed: seed + 10 + Math.round(x) }); x += 80 + rnd() * 50; } }
    IB.ink(ctx, IB.rect(x0 - 10, top - 18, x1 - x0 + 20, 18), { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 5 });
    IB.shade(ctx, x0 + 4, top + 1, x1 - x0 - 8, 24, { from: 'top', alpha: 0.32, seed: seed + 6 });
    return top - 18;
  };

  /* zipLines(ctx, at, ang, opts) — the speed lines behind something summoned across a yard: n short strokes trailing from `at` against its direction of flight ang (rad), spread across its width; a new drawing for every k. opts: len (70), width (40), n (3), k, lw (2.6), seed. */
  IB.zipLines = (ctx, [x, y], ang, o = {}) => {
    const { len = 70, width = 40, n = 3, k = 0, lw = 2.6, seed = 2900 } = o, rnd = MG.rng(seed + k * 7), c = Math.cos(ang), s = Math.sin(ang);
    for (let i = 0; i < n; i++) { const v = (i / (n - 1 || 1) - 0.5) * width, a = 12 + rnd() * 14, b = a + len * (0.6 + rnd() * 0.5); IB.seg(ctx, x - c * a - s * v, y - s * a + c * v, x - c * b - s * v, y - s * b + c * v, { w: lw, seed: seed + i + k * 5 }); }
  };
})(window);
