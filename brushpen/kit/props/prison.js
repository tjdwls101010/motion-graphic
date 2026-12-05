/* props/prison.js — the places and things of a prison drama, designed for this repository (no prison, agency, insignia or film is copied): a cell's barred front whose door slides, a cellblock of two tiers seen side-on, the yard's chain-link fence with coiled wire on top, a guard tower whose searchlight is line-work only, a low yard wall with tally marks, a crack in the yard with a green shoot in it, a tin cup that pours, the laundry room's canvas bin on casters and its washers, a box truck that can be shown cut away, a long pole, a checkpoint booth, a rolling gate seen in the oblique view (IB.schoolGate's: depth runs up and to the right), a bench, the hearing room's door, table, chairs, rubber stamp and form, a paper bag of belongings, a passenger waving from a bus window (IB.bus), the kerb and the noise of a street. Flat fills and ink outlines; steel is grey, canvas and concrete are paper, the truck's stripe is mustard, the shoot green, the stamp's ink mint; walls, ground and sky are never painted. Needs ink.js, marks.js, figure.js and props/traffic.js; adds to the global IB. */
(function (g) {
  const MG = g.MG, IB = g.IB, C = IB.C, PI = Math.PI;
  const { lerp, clamp } = MG;
  const STEEL = '#c9c9c9', DARK = '#9a9a9a', MESH = '#b4b4b4', INSIDE = '#e3e3e3', LGREY = '#bdbdbd';
  const GZ = [0.8, -0.3];   // the oblique view's depth: z px away from the viewer lands (0.8 z, -0.3 z) px off (as IB.schoolGate)

  /* ---------- cells ---------- */
  /* cellFront(ctx, at, opts) — one cell's barred front seen straight on, `at` = [its left edge, the floor]: a charcoal header and sill, two posts, round steel bars (one every 34 px) with a flat cross bar, and inside, drawn paler as further away, a bunk frame with its mattress and a shelf. The left half is the door: open 0..1 slides it right behind the fixed bars (a machine: move it on ones), its lock box on its leading stile. opts.w (300), ht (430), lw (3), bunk (true). Returns { door: [x, floor] } (the doorway's middle). */
  IB.cellFront = (ctx, [x, floor], o = {}) => {
    const { w = 300, ht = 430, open = 0, lw = 3, bunk = true, seed = 2000 } = o, top = floor - ht, dw = w / 2, off = clamp(open) * (dw - 18);
    ctx.save();
    if (bunk) {   // the cell's inside, paler: the bunk against the back wall, a shelf
      const bc = DARK, bw = lw * 0.55;
      IB.ink(ctx, [[x + 40, floor - 30], [x + 40, top + 110]], { w: bw, color: bc, seed: seed + 1, smooth: false });
      IB.ink(ctx, [[x + w - 50, floor - 30], [x + w - 50, top + 110]], { w: bw, color: bc, seed: seed + 2, smooth: false });
      for (const y of [floor - 120, top + 170]) IB.box(ctx, x + 36, y - 22, w - 82, 22, { fill: C.paper, w: bw, color: bc, seed: seed + 3 + y });
      IB.seg(ctx, x + w * 0.55, top + 60, x + w - 30, top + 60, { w: bw, color: bc, seed: seed + 6 });
      IB.shade(ctx, x + 10, floor - 30, w - 20, 26, { from: 'bottom', seed: seed + 7, alpha: 0.35 });
    }
    const bar = (bx, sd) => IB.tube(ctx, [[bx, top + 26], [bx, floor - 10]], { w: 9, edge: lw * 0.55, fill: STEEL, seed: sd });
    // the door leaf: its own rails and bars, slid right by `off`
    const dx = x + off;
    for (let i = 1; i < 5; i++) bar(dx + (i * dw) / 5, seed + 10 + i);
    IB.box(ctx, dx + 4, top + 26, dw - 8, 12, { fill: STEEL, w: lw * 0.6, seed: seed + 20 });
    IB.box(ctx, dx + 4, floor - 24, dw - 8, 12, { fill: STEEL, w: lw * 0.6, seed: seed + 21 });
    IB.box(ctx, dx + 4, top + ht * 0.52, dw - 8, 10, { fill: STEEL, w: lw * 0.6, seed: seed + 22 });
    IB.tube(ctx, [[dx + 8, top + 26], [dx + 8, floor - 12]], { w: 14, edge: lw * 0.6, fill: STEEL, seed: seed + 23 });   // the leading stile
    IB.box(ctx, dx + 2, top + ht * 0.44, 24, 34, { fill: C.charcoal, w: lw * 0.6, seed: seed + 24 });   // the lock box
    // the fixed half, in front of the door when it slides
    for (let i = 0; i < 5; i++) bar(x + dw + (i * dw) / 5 + dw / 10, seed + 30 + i);
    IB.box(ctx, x + dw, top + ht * 0.52, dw - 8, 10, { fill: STEEL, w: lw * 0.6, seed: seed + 40 });
    IB.box(ctx, x - 12, top, w + 24, 28, { fill: C.charcoal, w: lw, seed: seed + 41 });   // header
    IB.box(ctx, x - 12, floor - 12, w + 24, 12, { fill: C.charcoal, w: lw * 0.8, seed: seed + 42 });   // sill
    for (const px of [x - 12, x + w - 6]) IB.box(ctx, px, top, 18, ht, { fill: C.paper, w: lw, seed: seed + 43 + px });
    ctx.restore();
    return { door: [x + dw / 2 + off * 0.5, floor] };
  };

  /* cellblock(ctx, at, opts) — a row of cells seen side-on, `at` = [the row's left edge, the floor]: `n` cell fronts (IB.cellFront, cellW wide) between paper wall piers, and with tiers 2 a catwalk slab over them with a railing (posts, a top and a mid rail) and a second row of cells behind it. open(tier, i) gives each door's slide (0..1). opts.lw, cellW (300), ht (430), pier (40). Returns { walk: y } (the catwalk's floor). */
  IB.cellblock = (ctx, [x0, floor], o = {}) => {
    const { n = 4, cellW = 300, ht = 430, pier = 40, tiers = 2, lw = 3, open = () => 0, seed = 2100 } = o, span = cellW + pier, walk = floor - ht - 46;
    ctx.save();
    const row = (fl, tier) => {
      for (let i = 0; i < n; i++) IB.cellFront(ctx, [x0 + pier + i * span, fl], { w: cellW, ht, open: open(tier, i), lw, seed: seed + tier * 100 + i * 7 });
      for (let i = 0; i <= n; i++) IB.box(ctx, x0 + i * span - 12, fl - ht - 8, pier + 4, ht + 8, { fill: C.paper, w: lw, seed: seed + 60 + tier * 100 + i });
    };
    if (tiers > 1) row(walk, 1);
    row(floor, 0);
    if (tiers > 1) {
      const L = x0 - 30, R = x0 + n * span + pier + 30;
      IB.box(ctx, L, walk, R - L, 26, { fill: C.paper, w: lw, seed: seed + 80 });
      IB.shade(ctx, L, walk + 26, R - L, 34, { from: 'top', seed: seed + 81, alpha: 0.4 });
      for (let x = L + 20; x < R; x += 150) IB.tube(ctx, [[x, walk], [x, walk - 150]], { w: 8, edge: lw * 0.5, fill: STEEL, seed: seed + 82 + x });
      IB.tube(ctx, [[L, walk - 150], [R, walk - 150]], { w: 10, edge: lw * 0.55, fill: STEEL, seed: seed + 90 });
      IB.tube(ctx, [[L, walk - 76], [R, walk - 76]], { w: 7, edge: lw * 0.5, fill: STEEL, seed: seed + 91 });
    }
    ctx.restore();
    return { walk };
  };

  /* ---------- the yard ---------- */
  /* yardFence(ctx, [x0, x1, floor], opts) — the yard's fence seen side-on: grey posts every `post` px, a top and a bottom rail, chain-link mesh in pale diagonal lines (see-through), and a coil of razor wire along the top in loose ink loops with barbs. opts.ht (520), post (300), wire (true), lw (3). The mesh is pale on purpose: anything behind it still reads. */
  IB.yardFence = (ctx, [x0, x1, floor], o = {}) => {
    const { ht = 520, post = 300, wire = true, lw = 3, seed = 2200 } = o, top = floor - ht;
    ctx.save();
    ctx.save(); ctx.beginPath(); ctx.rect(x0, top + 8, x1 - x0, ht - 14); ctx.clip();
    for (let k = -ht, i = 0; k < x1 - x0 + ht; k += 30, i++) {
      IB.ink(ctx, [[x0 + k, floor], [x0 + k + ht, top]], { w: 1.2, color: MESH, grain: 0, smooth: false, wob: 0.5, step: 14, seed: seed + i });
      IB.ink(ctx, [[x0 + k, top], [x0 + k + ht, floor]], { w: 1.2, color: MESH, grain: 0, smooth: false, wob: 0.5, step: 14, seed: seed + 500 + i });
    }
    ctx.restore();
    IB.tube(ctx, [[x0, top + 10], [x1, top + 10]], { w: 9, edge: lw * 0.55, fill: STEEL, seed: seed + 900 });
    IB.tube(ctx, [[x0, floor - 8], [x1, floor - 8]], { w: 7, edge: lw * 0.5, fill: STEEL, seed: seed + 901 });
    for (let x = x0 + 20, i = 0; x < x1; x += post, i++) {
      IB.tube(ctx, [[x, floor], [x, top - 40]], { w: 13, edge: lw * 0.6, fill: STEEL, seed: seed + 910 + i });
      if (wire) IB.ink(ctx, [[x, top - 40], [x - 34, top - 76]], { w: lw * 0.8, seed: seed + 930 + i, smooth: false });   // the arm that holds the coil
      IB.shade(ctx, x - 26, floor - 6, 52, 10, { from: 'bottom', seed: seed + 950 + i, alpha: 0.4 });
    }
    if (wire) IB.razorWire(ctx, [x0, x1, top - 32], { lw, seed: seed + 1000 });
    ctx.restore();
  };
  /* razorWire(ctx, [x0, x1, y], opts) — a coil of razor wire lying along the line y from x0 to x1 (opts.slope tips that line: y + slope x (x - x0), for a fence running away in depth): overlapping open ink loops (r 22) like a spring seen side-on, with barbs ticked on them. opts.r, lw, slope, seed. */
  IB.razorWire = (ctx, [x0, x1, y], o = {}) => {
    const { r = 22, lw = 3, slope = 0, seed = 2300 } = o, step = r * 1.15, lw2 = Math.max(1.4, lw * 0.5);
    for (let x = x0 + r, i = 0; x < x1 - r * 0.5; x += step, i++) {
      const yy = y + (x - x0) * slope, rr = r * (0.92 + 0.16 * MG.hash(seed, i));
      IB.ink(ctx, IB.ellipse(x, yy - rr, rr, rr * 0.86, 12), { closed: true, w: lw2, seed: seed + i, from: 0.08, to: 0.9 });
      const a = (i * 2.1) % (2 * PI), bx = x + Math.cos(a) * rr, by = yy - rr + Math.sin(a) * rr * 0.86;
      IB.ink(ctx, [[bx - 4, by - 4], [bx + 4, by + 4]], { w: lw2, seed: seed + 200 + i, smooth: false });
      IB.ink(ctx, [[bx - 4, by + 4], [bx + 4, by - 4]], { w: lw2, seed: seed + 400 + i, smooth: false });
    }
  };
  /* chain-link mesh over the parallelogram of a fence panel that runs from z0 to z1 in depth (P(z, up) places a point), up from lo to hi: two sets of parallel diagonals, clipped to the panel */
  const meshPanel = (ctx, P, z0, z1, lo, hi, sd, gap = 34) => {
    const a = P(z0, lo), b = P(z1, lo), c = P(z1, hi), d = P(z0, hi);
    ctx.save(); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.lineTo(...d); ctx.closePath(); ctx.clip();
    const H = hi - lo;
    for (let z = Math.min(z0, z1) - H, i = 0; z < Math.max(z0, z1) + H; z += gap, i++) {
      IB.ink(ctx, [P(z, lo), P(z + H, hi)], { w: 1.1, color: MESH, grain: 0, smooth: false, step: 14, seed: sd + i });
      IB.ink(ctx, [P(z, hi), P(z + H, lo)], { w: 1.1, color: MESH, grain: 0, smooth: false, step: 14, seed: sd + 400 + i });
    }
    ctx.restore();
  };

  /* guardTower(ctx, at, opts) — a guard tower standing at `at` = [its middle, the floor]: two splayed steel legs braced with an X at each storey and a ladder, a cab with a window band and a balcony rail, a flat roof with graphite under its eave, and a searchlight on the roof's corner. The light is never a lit area: opts.beam { a (rad, 0 = +x, PI / 2 straight down), len, half (rad) } draws its beam as two long thin ink lines from the lamp's mouth with a few short hatches across it near the lamp. opts.ht (780: floor to roof), lw (3), dir (1: the lamp on the right corner). Returns { lamp: [x, y], cab: [x, y] (the balcony's floor middle) }. */
  IB.guardTower = (ctx, [x, floor], o = {}) => {
    const { ht = 780, lw = 3, beam = null, dir = 1, seed = 2400 } = o, roof = floor - ht, cabB = roof + 170, cw = 230;
    ctx.save();
    const legT = [x - 80, x + 80], legB = [x - 120, x + 120];
    for (let i = 0; i < 3; i++) {   // bracing, storey by storey
      const y0 = lerp(cabB, floor, i / 3), y1 = lerp(cabB, floor, (i + 1) / 3), xl0 = lerp(legT[0], legB[0], i / 3), xl1 = lerp(legT[0], legB[0], (i + 1) / 3), xr0 = lerp(legT[1], legB[1], i / 3), xr1 = lerp(legT[1], legB[1], (i + 1) / 3);
      IB.ink(ctx, [[xl0, y0], [xr1, y1]], { w: lw * 0.6, seed: seed + i, smooth: false });
      IB.ink(ctx, [[xr0, y0], [xl1, y1]], { w: lw * 0.6, seed: seed + 10 + i, smooth: false });
      IB.ink(ctx, [[xl1, y1], [xr1, y1]], { w: lw * 0.7, seed: seed + 20 + i, smooth: false });
    }
    for (let i = 0; i < 2; i++) IB.tube(ctx, [[legT[i], cabB], [legB[i], floor]], { w: 16, edge: lw * 0.6, fill: STEEL, seed: seed + 30 + i });
    // the ladder up the middle
    IB.ink(ctx, [[x - 18, floor], [x - 18, cabB]], { w: lw * 0.6, seed: seed + 40, smooth: false });
    IB.ink(ctx, [[x + 18, floor], [x + 18, cabB]], { w: lw * 0.6, seed: seed + 41, smooth: false });
    for (let y = floor - 30, i = 0; y > cabB; y -= 36, i++) IB.ink(ctx, [[x - 18, y], [x + 18, y]], { w: lw * 0.5, seed: seed + 50 + i, smooth: false });
    // the cab
    IB.box(ctx, x - cw / 2, roof + 30, cw, cabB - roof - 30, { fill: C.paper, w: lw, seed: seed + 80 });
    for (let i = 0; i < 3; i++) IB.box(ctx, x - cw / 2 + 14 + i * 70, roof + 48, 62, 58, { fill: INSIDE, w: lw * 0.7, seed: seed + 81 + i });
    IB.box(ctx, x - cw / 2 - 26, cabB, cw + 52, 16, { fill: C.paper, w: lw, seed: seed + 90 });
    IB.shade(ctx, x - cw / 2 - 20, cabB + 16, cw + 40, 30, { from: 'top', seed: seed + 91, alpha: 0.45 });
    IB.tube(ctx, [[x - cw / 2 - 22, cabB - 64], [x + cw / 2 + 22, cabB - 64]], { w: 8, edge: lw * 0.5, fill: STEEL, seed: seed + 92 });
    for (let k = 0; k <= 4; k++) IB.ink(ctx, [[x - cw / 2 - 18 + k * ((cw + 36) / 4), cabB], [x - cw / 2 - 18 + k * ((cw + 36) / 4), cabB - 64]], { w: lw * 0.6, seed: seed + 93 + k, smooth: false });
    IB.ink(ctx, [[x - cw / 2 - 40, roof + 30], [x + cw / 2 + 40, roof + 30], [x + cw / 2 + 24, roof + 6], [x - cw / 2 - 24, roof + 6]], { closed: true, smooth: false, fill: C.charcoal, w: lw, seed: seed + 100 });
    IB.shade(ctx, x - cw / 2 - 30, roof + 30, cw + 60, 26, { from: 'top', seed: seed + 101, alpha: 0.5 });
    // the searchlight: a drum on a yoke at the roof's corner, turned to the beam
    const L = [x + dir * (cw / 2 + 4), roof - 22], a = beam ? beam.a : dir === 1 ? 0.5 : PI - 0.5;
    IB.ink(ctx, [[L[0] - 14, roof + 6], [L[0], L[1] + 6], [L[0] + 14, roof + 6]], { w: lw * 0.8, seed: seed + 110, smooth: false });
    ctx.save(); ctx.translate(L[0], L[1]); ctx.rotate(a);
    IB.box(ctx, -26, -18, 44, 36, { fill: C.charcoal, w: lw * 0.8, seed: seed + 111 });
    IB.oval(ctx, 20, 0, 7, 20, { fill: C.paper, w: lw * 0.8, seed: seed + 112, n: 10 });
    ctx.restore();
    const mouth = [L[0] + Math.cos(a) * 22, L[1] + Math.sin(a) * 22];
    if (beam) {
      const half = beam.half || 0.09, len = beam.len || 900, nx = -Math.sin(a), ny = Math.cos(a);
      for (const s of [-1, 1]) { const p0 = [mouth[0] + nx * s * 18, mouth[1] + ny * s * 18], aa = a + s * half; IB.ink(ctx, [p0, [p0[0] + Math.cos(aa) * len, p0[1] + Math.sin(aa) * len]], { w: lw * 0.55, seed: seed + 120 + s, smooth: false }); }
      for (let k = 0; k < 4; k++) {   // short hatches across the beam, thinning out
        const d = 70 + k * 64, wd = 18 + d * Math.tan(half), c = [mouth[0] + Math.cos(a) * d, mouth[1] + Math.sin(a) * d];
        IB.ink(ctx, [[c[0] + nx * wd * 0.5, c[1] + ny * wd * 0.5], [c[0] - nx * wd * 0.5, c[1] - ny * wd * 0.5]], { w: Math.max(1.2, lw * (0.5 - k * 0.09)), seed: seed + 130 + k, smooth: false });
      }
    }
    ctx.restore();
    return { lamp: mouth, cab: [x, cabB] };
  };

  /* yardWall(ctx, [x0, x1, floor], opts) — a low concrete wall seen side-on, its top `ht` px up (120): paper with a capping strip and a few hairline cracks, graphite at its foot, and on its face `tally` scratched day marks (groups of four with a stroke across the fifth), the last one `fresh` (0..1, drawn on). */
  IB.yardWall = (ctx, [x0, x1, floor], o = {}) => {
    const { ht = 120, tally = 0, fresh = 1, lw = 3, seed = 2500 } = o, top = floor - ht;
    ctx.save();
    IB.box(ctx, x0, top, x1 - x0, ht, { fill: C.paper, w: lw, seed });
    IB.box(ctx, x0 - 8, top - 14, x1 - x0 + 16, 16, { fill: C.paper, w: lw, seed: seed + 1 });
    IB.ink(ctx, [[x0 + (x1 - x0) * 0.7, top + 2], [x0 + (x1 - x0) * 0.72, top + 30], [x0 + (x1 - x0) * 0.69, top + 52]], { w: 1.3, seed: seed + 2 });
    IB.shade(ctx, x0 - 10, floor - 6, x1 - x0 + 20, 12, { from: 'bottom', seed: seed + 3, alpha: 0.45 });
    for (let i = 0; i < tally; i++) {
      const grp = Math.floor(i / 5), j = i % 5, gx = x0 + 30 + grp * 66, last = i === tally - 1, u = last ? fresh : 1;
      if (j < 4) IB.ink(ctx, [[gx + j * 11, top + 34], [gx + j * 11 + 2, top + 34 + 42 * u]], { w: 2.2, color: C.charcoal, seed: seed + 10 + i, smooth: false });
      else IB.ink(ctx, [[gx - 8, top + 66], [gx - 8 + 56 * u, top + 66 - 26 * u]], { w: 2.2, color: C.charcoal, seed: seed + 10 + i, smooth: false });
    }
    ctx.restore();
  };

  /* crackShoot(ctx, at, opts) — a crack in the yard's concrete at `at` = [where the shoot comes up, the floor line] and the shoot in it: the crack is a jagged ink line along the floor with two branches and graphite in it; the shoot is a green stem (C.green) that rises grow x 150 px (0..1, nothing at 0) in a gentle S, with a pair of seed leaves from grow 0.05, then leaves in alternate pairs up the stem as it grows (one pair per 0.25), a bud at its tip from bud > 0 and a flower opening (five yellow petals round a mustard eye) as flower goes 0..1. sway (rad) tips the stem from its root, as in a breeze or under rain; wet darkens the crack's edges and hangs two paper beads on the leaves. opts.s scales it (1 for a wide shot), lw. */
  IB.crackShoot = (ctx, [x, y], o = {}) => {
    const { grow = 0, bud = 0, flower = 0, sway = 0, wet = 0, s = 1, lw = 3, seed = 2600 } = o;
    ctx.save();
    // the crack
    const cr = [[x - 170 * s, y + 2], [x - 120 * s, y - 1], [x - 92 * s, y + 3], [x - 40 * s, y - 2], [x - 10 * s, y + 3], [x + 12 * s, y - 1], [x + 52 * s, y + 4], [x + 96 * s, y], [x + 140 * s, y + 3]];
    IB.ink(ctx, cr, { w: lw * 0.75, seed, smooth: false });
    IB.ink(ctx, [[x - 92 * s, y + 3], [x - 104 * s, y + 9], [x - 126 * s, y + 10]], { w: lw * 0.55, seed: seed + 1, smooth: false });
    IB.ink(ctx, [[x + 52 * s, y + 4], [x + 64 * s, y + 10], [x + 88 * s, y + 12]], { w: lw * 0.55, seed: seed + 2, smooth: false });
    IB.shade(ctx, x - 60 * s, y - 2, 120 * s, 10 * s, { from: 'top', seed: seed + 3, alpha: 0.5 + wet * 0.4 });
    if (wet > 0) IB.shade(ctx, x - 110 * s, y - 1, 220 * s, 12 * s, { from: 'top', seed: seed + 4, alpha: 0.5 * wet });
    if (grow <= 0) { ctx.restore(); return { tip: [x, y] }; }
    const H = 150 * s * grow, sw = (pt) => { const dx = pt[0] - x, dy = pt[1] - y; return [x + dx * Math.cos(sway) - dy * Math.sin(sway), y + dx * Math.sin(sway) + dy * Math.cos(sway)]; };
    const stem = [[x, y + 2], [x + 4 * s, y - H * 0.3], [x - 4 * s, y - H * 0.65], [x + 2 * s, y - H]].map(sw);
    const leaf = (at, side, size, sd) => {   // a leaf from the stem at `at` to one side, tip up and out
      const [ax, ay] = at, L = size, tipx = ax + side * L, tipy = ay - L * 0.55;
      IB.ink(ctx, [[ax, ay], [ax + side * L * 0.35, ay - L * 0.5], [tipx, tipy], [ax + side * L * 0.55, ay + L * 0.05]], { closed: true, fill: C.green, w: lw * 0.7, seed: sd });
      IB.ink(ctx, [[ax + side * 2, ay - 1], [ax + side * L * 0.7, ay - L * 0.38]], { w: lw * 0.4, seed: sd + 1 });
    };
    const pairs = Math.min(4, 1 + Math.floor(grow * 4));
    for (let i = 0; i < pairs; i++) {
      const u = i === 0 ? 0.18 : 0.2 + i * 0.2, p = IB.along(stem, u), size = (i === 0 ? 26 : 34 - i * 2) * s * Math.min(1, grow * 3 + 0.3) * (i === pairs - 1 && grow < 0.95 ? 0.75 : 1);
      leaf(p, i % 2 ? -1 : 1, size, seed + 10 + i * 4);
      leaf([p[0], p[1] - 4 * s], i % 2 ? 1 : -1, size * 0.85, seed + 12 + i * 4);
    }
    IB.ink(ctx, stem, { w: Math.max(2.2, 5 * s), color: C.green, seed: seed + 6 });
    IB.ink(ctx, stem, { w: lw * 0.45, seed: seed + 7, from: 0.02, to: 0.98 });
    const tip = stem[stem.length - 1];
    if (flower > 0) {   // petals open out round the eye: five yellow ovals, then the mustard eye
      const r = (8 + 14 * flower) * s;
      for (let k = 0; k < 5; k++) { const a = -PI / 2 + (k - 2) * (0.5 + 0.5 * flower); IB.oval(ctx, tip[0] + Math.cos(a) * r * 0.9, tip[1] - 8 * s + Math.sin(a) * r * 0.9, r * 0.62, r * 0.42, { fill: C.yellow, w: lw * 0.6, seed: seed + 30 + k, n: 10 }); }
      IB.oval(ctx, tip[0], tip[1] - 8 * s, 7 * s, 6 * s, { fill: C.mustard, w: lw * 0.6, seed: seed + 36, n: 9 });
    } else if (bud > 0) IB.ink(ctx, [[tip[0] - 7 * s * bud, tip[1] + 2], [tip[0] - 5 * s * bud, tip[1] - 12 * s * bud], [tip[0], tip[1] - 18 * s * bud], [tip[0] + 5 * s * bud, tip[1] - 12 * s * bud], [tip[0] + 7 * s * bud, tip[1] + 2]], { closed: true, fill: C.green, w: lw * 0.6, seed: seed + 40 });
    if (wet > 0.5) { const p = IB.along(stem, 0.42); IB.oval(ctx, p[0] + 16 * s, p[1] - 4 * s, 3.2 * s, 4 * s, { fill: C.paper, w: lw * 0.4, seed: seed + 50, n: 8 }); IB.oval(ctx, p[0] - 20 * s, p[1] + 2 * s, 2.6 * s, 3.4 * s, { fill: C.paper, w: lw * 0.4, seed: seed + 51, n: 8 }); }
    ctx.restore();
    return { tip };
  };

  /* tinCup(ctx, grip, opts) — a dented tin cup held by its handle at `grip` (the fist), its body ahead of the hand (dir 1 to the right), tipped `tip` rad forward from upright. pour (0..1) runs water from its lip: a thin blue (C.blue) stream falling to the y `to`, with drops that are new every drawing (k). opts.s scales it (1 for a figure of h 340), lw. */
  IB.tinCup = (ctx, [gx, gy], o = {}) => {
    const { tip = 0, dir = 1, s = 1, lw = 3, pour = 0, to = gy + 120, k = 0, seed = 2700 } = o;
    ctx.save(); ctx.translate(gx, gy); ctx.scale(dir * s, s); ctx.rotate(tip);
    IB.ink(ctx, [[2, -8], [-6, -10], [-8, 2], [-4, 12], [4, 10]], { w: lw * 0.8 / s, seed: seed + 1 });   // the handle loop
    IB.ink(ctx, [[4, -20], [40, -20], [37, 18], [7, 18]], { closed: true, smooth: false, fill: STEEL, w: lw / s, seed: seed + 2 });
    IB.ink(ctx, [[4, -20], [40, -20]], { w: lw * 0.6 / s, seed: seed + 3 });
    IB.ink(ctx, [[24, -12], [21, 0], [25, 8]], { w: lw * 0.4 / s, seed: seed + 4, color: DARK });   // a dent
    const lip = [40, -20];
    ctx.restore();
    if (pour > 0) {
      const c = Math.cos(tip), sn = Math.sin(tip), lx = gx + dir * s * (lip[0] * c - lip[1] * sn), ly = gy + s * (lip[0] * sn + lip[1] * c), len = (to - ly) * pour;
      if (len > 4) {
        IB.tube(ctx, [[lx, ly], [lx + dir * 6 * s, ly + len * 0.4], [lx + dir * 8 * s, ly + len]], { w: 5 * s, edge: lw * 0.4, fill: C.blue, smooth: true, seed: seed + 10 });
        for (let i = 0; i < 3; i++) { const r = MG.hash(seed + k * 7, i), dy = len * (0.35 + r * 0.6); IB.oval(ctx, lx + dir * (8 + (i - 1) * 7) * s, ly + dy, 2.4 * s, 3.4 * s, { fill: C.blue, w: lw * 0.4, seed: seed + 20 + k * 3 + i, n: 7 }); }
        if (pour >= 1) IB.splash(ctx, [lx + dir * 8 * s, to], { k: k % 2, seed: seed + 30 + k });
      }
    }
  };

  /* probePole(ctx, grip, ang, opts) — the long pole a checkpoint guard prods a load with: a paper wooden pole through the fist at `grip`, running len px ahead along ang (rad on screen) and back px behind the hand, its far end tipped with a steel ferrule. Returns { tip: [x, y] }. */
  IB.probePole = (ctx, [gx, gy], ang, o = {}) => {
    const { len = 380, back = 70, lw = 3, seed = 2800 } = o, c = Math.cos(ang), s = Math.sin(ang), tip = [gx + c * len, gy + s * len];
    IB.tube(ctx, [[gx - c * back, gy - s * back], tip], { w: 10, edge: lw * 0.6, fill: C.paper, seed });
    IB.tube(ctx, [[gx + c * (len - 22), gy + s * (len - 22)], tip], { w: 11, edge: lw * 0.6, fill: STEEL, seed: seed + 1 });
    return { tip };
  };

  /* ---------- the laundry ---------- */
  /* laundryCart(ctx, at, opts) — the laundry room's canvas bin on a steel frame with four casters (two seen), `at` = [its middle, the floor]: a paper canvas body bowed at its sides with two seams, a grey rim, and a heap of sheets bulging over the rim (heap 0..1: 0 an empty bin) with creases and one sheet hanging over the front. breathe (px) lifts the middle of the heap (someone under it); dent [x, depth] presses a dimple where a pole goes in. cut: true draws the near canvas as an outline only (a cutaway: what is inside shows); layer 'back' (the far canvas and the inside) and 'front' (the near canvas, the rim, the heap) let a figure sit inside. opts.w (260), ht (210: the rim's height), lw. Returns { rim: y, top: y (the heap's highest point), L, R }. */
  IB.laundryCart = (ctx, [x, floor], o = {}) => {
    const { w = 260, ht = 210, heap = 1, breathe = 0, dent = null, cut = false, layer = null, lw = 3, seed = 2900 } = o, L = x - w / 2, R = x + w / 2, rim = floor - ht, bot = floor - 34;
    ctx.save();
    if (layer !== 'front') {
      if (cut) IB.ink(ctx, [[L + 6, rim], [R - 6, rim], [R - 2, bot], [L + 2, bot]], { closed: true, smooth: false, fill: INSIDE, w: 0, seed: seed + 1 });
      for (const cx of [L + 26, R - 26]) { IB.ink(ctx, [[cx, bot], [cx, floor - 18]], { w: lw * 0.8, seed: seed + 2 + cx, smooth: false }); IB.oval(ctx, cx, floor - 10, 10, 10, { fill: C.charcoal, w: lw * 0.7, seed: seed + 4 + cx, n: 9 }); }
      IB.box(ctx, L - 4, bot - 6, w + 8, 10, { fill: STEEL, w: lw * 0.7, seed: seed + 6 });
      IB.shade(ctx, L, floor - 6, w, 10, { from: 'bottom', seed: seed + 7, alpha: 0.4 });
    }
    if (layer === 'back') { ctx.restore(); return { rim, top: rim, L, R }; }
    const body = [[L, rim], [L - 8, (rim + bot) / 2], [L + 4, bot], [R - 4, bot], [R + 8, (rim + bot) / 2], [R, rim]];
    let top = rim;
    if (heap > 0 && !cut) {   // the heap first, so the rim and the hanging sheet sit over its foot
      const hh = 70 * heap, b = breathe, dx = dent ? dent[0] : null;
      const pts = [[L + 4, rim + 6], [L + 10, rim - hh * 0.55], [L + w * 0.22, rim - hh * 0.9], [L + w * 0.4, rim - hh * 0.78 - b * 0.5], [L + w * 0.55, rim - hh - b], [L + w * 0.75, rim - hh * 0.82 - b * 0.4], [R - 8, rim - hh * 0.5], [R - 4, rim + 6]];
      if (dx != null) { const i = pts.reduce((bi, p, j) => (Math.abs(p[0] - dx) < Math.abs(pts[bi][0] - dx) ? j : bi), 1); if (i > 0 && i < pts.length - 1) pts[i] = [pts[i][0], pts[i][1] + dent[1]]; }
      IB.ink(ctx, pts, { closed: true, fill: C.paper, w: lw, seed: seed + 10 });
      IB.ink(ctx, [[L + w * 0.3, rim - hh * 0.55], [L + w * 0.42, rim - hh * 0.4 - b * 0.3], [L + w * 0.5, rim - hh * 0.6 - b * 0.6]], { w: lw * 0.55, seed: seed + 11 });
      IB.ink(ctx, [[L + w * 0.64, rim - hh * 0.4], [L + w * 0.72, rim - hh * 0.56 - b * 0.3]], { w: lw * 0.55, seed: seed + 12 });
      top = rim - hh - b;
    }
    if (cut) IB.ink(ctx, body, { closed: true, w: lw * 0.8, seed: seed + 20 });
    else {
      IB.ink(ctx, body, { closed: true, fill: C.paper, w: lw, seed: seed + 20 });
      for (const u of [0.33, 0.67]) IB.ink(ctx, [[L + w * u, rim + 10], [L + w * u + (u < 0.5 ? -3 : 3), bot - 6]], { w: lw * 0.45, color: DARK, seed: seed + 21 + u * 10 });
      IB.shade(ctx, L + 4, rim + 4, w - 8, 26, { from: 'top', seed: seed + 23, alpha: 0.35 });
      // (the sheet hanging over the front is drawn after the rim, below)
    }
    IB.tube(ctx, [[L - 4, rim], [R + 4, rim]], { w: 12, edge: lw * 0.6, fill: STEEL, seed: seed + 30 });
    if (heap > 0.5 && !cut) {   // a sheet pulled over the front rim: it covers the rim, hangs in two soft folds and one corner drops lower than the rest
      IB.ink(ctx, [[L + w * 0.36, rim - 12], [L + w * 0.37, rim + 24], [L + w * 0.41, rim + 66], [L + w * 0.5, rim + 46], [L + w * 0.62, rim + 54], [L + w * 0.74, rim + 40], [L + w * 0.83, rim + 14], [L + w * 0.84, rim - 12], [L + w * 0.6, rim - 18]], { closed: true, fill: C.paper, w: lw * 0.85, seed: seed + 24 });
      IB.ink(ctx, [[L + w * 0.47, rim - 4], [L + w * 0.45, rim + 40]], { w: lw * 0.45, seed: seed + 25 });
      IB.ink(ctx, [[L + w * 0.64, rim - 2], [L + w * 0.66, rim + 42]], { w: lw * 0.45, seed: seed + 26 });
      IB.shade(ctx, L + w * 0.38, rim + 50, w * 0.42, 16, { from: 'top', seed: seed + 27, alpha: 0.3 });
    }
    ctx.restore();
    return { rim, top, L, R };
  };
  /* heapOver(ctx, at, opts) — the heap of sheets of IB.laundryCart on its own, for a cutaway bin: drawn over a figure curled up inside so only what the scene wants shows. Same at, w, ht, heap, breathe, dent as the cart; opts.under (40) is how far below the rim the heap's underside hangs (less leaves more room for a face under it). */
  IB.heapOver = (ctx, [x, floor], o = {}) => {
    const { w = 260, ht = 210, heap = 1, breathe = 0, dent = null, under = 40, lw = 3, seed = 2950 } = o, L = x - w / 2, R = x + w / 2, rim = floor - ht, hh = 70 * heap, b = breathe, u = under;
    const pts = [[L + 6, rim + u], [L + 10, rim - hh * 0.55], [L + w * 0.22, rim - hh * 0.9], [L + w * 0.4, rim - hh * 0.78 - b * 0.5], [L + w * 0.55, rim - hh - b], [L + w * 0.75, rim - hh * 0.82 - b * 0.4], [R - 8, rim - hh * 0.5], [R - 6, rim + u - 4], [L + w * 0.72, rim + u + 12], [L + w * 0.45, rim + u - 10], [L + w * 0.25, rim + u + 6]];
    if (dent) { const i = pts.slice(1, 7).reduce((bi, p, j) => (Math.abs(p[0] - dent[0]) < Math.abs(pts[bi][0] - dent[0]) ? j + 1 : bi), 1); pts[i] = [pts[i][0], pts[i][1] + dent[1]]; }
    IB.ink(ctx, pts, { closed: true, fill: C.paper, w: lw, seed });
    IB.ink(ctx, [[L + w * 0.3, rim - hh * 0.55], [L + w * 0.42, rim - hh * 0.4 - b * 0.3], [L + w * 0.5, rim - hh * 0.6 - b * 0.6]], { w: lw * 0.55, seed: seed + 1 });
    IB.ink(ctx, [[L + w * 0.62, rim + 8], [L + w * 0.7, rim - hh * 0.3]], { w: lw * 0.55, seed: seed + 2 });
    IB.shade(ctx, L + w * 0.3, rim + u - 14, w * 0.5, 20, { from: 'bottom', seed: seed + 3, alpha: 0.4 });
  };

  /* washer(ctx, at, opts) — an industrial front-loading washer seen straight on, `at` = [its left edge, the floor]: a paper cabinet 240 x 300 with a control strip (three knobs, a dial), a round porthole with a steel ring and, inside, a sheet tumbling: `spin` turns it (a machine: move it on ones). */
  IB.washer = (ctx, [x, floor], o = {}) => {
    const { w = 240, ht = 300, spin = 0, lw = 3, seed = 3000 } = o, top = floor - ht, c = [x + w / 2, top + 170];
    ctx.save();
    IB.box(ctx, x, top, w, ht, { fill: C.paper, w: lw, seed });
    IB.seg(ctx, x + 6, top + 56, x + w - 6, top + 56, { w: lw * 0.6, seed: seed + 1 });
    for (let i = 0; i < 3; i++) IB.oval(ctx, x + 34 + i * 34, top + 28, 9, 9, { fill: C.charcoal, w: lw * 0.5, seed: seed + 2 + i, n: 8 });
    IB.oval(ctx, x + w - 46, top + 28, 18, 14, { fill: INSIDE, w: lw * 0.6, seed: seed + 6, n: 10 });
    IB.oval(ctx, c[0], c[1], 86, 86, { fill: STEEL, w: lw, seed: seed + 7, n: 16 });
    IB.oval(ctx, c[0], c[1], 66, 66, { fill: INSIDE, w: lw * 0.8, seed: seed + 8, n: 14 });
    const pts = [0, 1, 2, 3].map((k) => { const a = spin + k * 0.7; return [c[0] + Math.cos(a) * (26 + k * 8), c[1] + 18 + Math.sin(a) * (20 + k * 6)]; });
    IB.ink(ctx, [...pts, [c[0] + Math.cos(spin + 3) * 20, c[1] + 30]], { closed: true, fill: C.paper, w: lw * 0.6, seed: seed + 9 });
    IB.ink(ctx, [[c[0] - 40, c[1] - 40], [c[0] - 18, c[1] - 52]], { w: 2.2, color: C.paper, seed: seed + 10, grain: 0 });   // a glint on the glass
    IB.shade(ctx, x, floor - 6, w, 10, { from: 'bottom', seed: seed + 11, alpha: 0.4 });
    ctx.restore();
  };

  /* ---------- the truck ---------- */
  /* TRUCK — the laundry truck's measurements in px at s 1: the box from `rear` to `front` of the axle point, its floor (bed) and roof heights off the road, the cab's length, the wheel radius and the axles. */
  IB.TRUCK = { rear: -430, front: 170, bed: 118, roof: 470, cab: 210, r: 46, axles: [-280, 300] };
  /* laundryTruck(ctx, at, state, opts) — a box truck in profile heading right (a laundry service's, designed here: no name, a mustard stripe and a blank panel), `at` = [the box's front end, the road]: the paper box, the paper cab with a windscreen, a side window and a door, a bumper and a lamp, dual rear wheels. state.door (0..1) swings the near rear door open toward the viewer, so it shows edge-on and then as a full panel standing out behind the box (a hinge machine: on ones); state.spin turns the wheels (distance / r); state.pitch tips body and cab about the rear axle's contact (+ nose up). opts.cut draws the box cut away: its near wall an outline only over a pale inside wall with ribs and the bed, so the scene can draw the load between layer 'back' (everything but the near wall's frame) and layer 'front' (the frame and the door). opts.s scales it (lines keep their stage width), lw, fill (the stripe, C.mustard). Returns { bed: y, rear: x, front: x, inside: [x0, x1] } in stage px (pitch ignored). */
  IB.laundryTruck = (ctx, [x, road], st = {}, o = {}) => {
    const { door = 0, spin = 0, pitch = 0 } = st, { cut = false, layer = null, s: S = 1, fill = C.mustard, seed = 3100 } = o, lw = (o.lw || 3.2) / S, T = IB.TRUCK;
    const yb = -T.bed, yt = -T.roof, R0 = T.rear, F0 = T.front, CF = F0 + T.cab, [ra, fa] = T.axles;
    ctx.save(); ctx.translate(x, road); ctx.scale(S, S);
    const tip = () => { ctx.translate(ra, 0); ctx.rotate(-pitch); ctx.translate(-ra, 0); };
    if (layer !== 'front') {
      ctx.save(); tip();
      IB.box(ctx, R0 + 10, yb, CF - R0 - 20, 20, { fill: C.charcoal, w: lw * 0.7, seed: seed + 1 });   // the chassis rail
      // the cab
      IB.ink(ctx, [[F0, yb + 4], [F0, -300], [F0 + 120, -300], [CF - 6, -196], [CF, -150], [CF, yb + 4]], { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 2 });
      IB.ink(ctx, [[F0 + 22, -280], [F0 + 112, -280], [CF - 18, -190], [F0 + 22, -190]], { closed: true, smooth: false, fill: INSIDE, w: lw * 0.75, seed: seed + 3 });   // the side window
      IB.ink(ctx, [[F0 + 14, -170], [F0 + 14, yb + 2]], { w: lw * 0.6, seed: seed + 4, smooth: false });
      IB.ink(ctx, [[CF - 30, -175], [CF - 30, yb + 2]], { w: lw * 0.6, seed: seed + 5, smooth: false });
      IB.box(ctx, F0 + 30, -160, 22, 8, { fill: C.charcoal, w: lw * 0.5, seed: seed + 6 });   // the handle
      IB.box(ctx, CF - 10, yb - 40, 18, 40, { fill: C.charcoal, w: lw * 0.7, seed: seed + 7 });   // the bumper
      IB.oval(ctx, CF - 14, -132, 9, 12, { fill: C.paper, w: lw * 0.6, seed: seed + 8, n: 9 });
      for (const [ax, i] of [[ra, 0], [fa, 1]]) IB.ink(ctx, IB.ellipse(ax, -T.r, T.r + 12, T.r + 12, 12, PI, 2 * PI), { closed: true, smooth: false, fill: C.charcoal, w: lw * 0.7, seed: seed + 9 + i });
      // the box
      if (cut) {
        IB.box(ctx, R0, yt, F0 - R0, yb - yt, { fill: INSIDE, w: 0, seed: seed + 12 });
        for (let k = 1; k < 6; k++) IB.ink(ctx, [[R0 + ((F0 - R0) * k) / 6, yt + 8], [R0 + ((F0 - R0) * k) / 6, yb - 6]], { w: lw * 0.45, color: DARK, seed: seed + 13 + k, smooth: false });
        IB.shade(ctx, R0 + 8, yt + 6, F0 - R0 - 16, 40, { from: 'top', seed: seed + 20, alpha: 0.4 });
        IB.box(ctx, R0, yb - 12, F0 - R0, 12, { fill: STEEL, w: lw * 0.6, seed: seed + 21 });   // the bed
      } else {
        IB.box(ctx, R0, yt, F0 - R0, yb - yt, { fill: C.paper, w: lw, seed: seed + 12 });
        IB.box(ctx, R0 + 6, yt + 190, F0 - R0 - 12, 44, { fill, w: lw * 0.7, seed: seed + 13 });   // the stripe
        IB.box(ctx, R0 + 140, yt + 60, 260, 96, { fill: C.bg, w: lw * 0.6, seed: seed + 14 });   // the blank panel
        IB.ink(ctx, [[R0 + 8, yt + 8], [R0 + 8, yb - 6]], { w: lw * 0.6, seed: seed + 15, smooth: false });   // the rear doors' seam
      }
      ctx.restore();
      for (const [ax, i] of [[ra, 0], [fa, 1]]) {
        IB.oval(ctx, ax, -T.r, T.r, T.r, { fill: C.charcoal, w: lw, seed: seed + 30 + i, n: 16, wob: 0.3 });
        IB.oval(ctx, ax, -T.r, T.r * 0.44, T.r * 0.44, { fill: C.paper, w: lw * 0.65, seed: seed + 32 + i, n: 10, wob: 0.2 });
        const c = Math.cos(spin) * T.r * 0.36, s = Math.sin(spin) * T.r * 0.36;
        IB.seg(ctx, ax - c, -T.r - s, ax + c, -T.r + s, { w: lw * 0.65, seed: seed + 34, wob: 0 });
      }
    }
    if (layer !== 'back') {
      ctx.save(); tip();
      if (cut) {
        IB.ink(ctx, IB.rect(R0, yt, F0 - R0, yb - yt), { closed: true, smooth: false, w: lw * 1.2, seed: seed + 40 });
        IB.ink(ctx, [[R0, yt + 190], [R0 + 30, yt + 190]], { w: lw * 0.6, seed: seed + 41, smooth: false });
      }
      if (door > 0) {   // the near rear door, swung open toward the viewer: its width on screen grows with the sine of its swing
        const dw = 150 * Math.sin(clamp(door) * PI / 2);
        IB.box(ctx, R0 - dw, yt + 6, dw, yb - yt - 10, { fill: C.paper, w: lw, seed: seed + 42 });
        if (dw > 60) { IB.box(ctx, R0 - dw + 14, yt + 196, dw - 22, 38, { fill, w: lw * 0.6, seed: seed + 43 }); IB.box(ctx, R0 - dw + 18, yt + 120, 12, 46, { fill: C.charcoal, w: lw * 0.5, seed: seed + 44 }); }
      }
      ctx.restore();
    }
    ctx.restore();
    return { bed: road - T.bed * S, rear: x + R0 * S, front: x + CF * S, inside: [x + R0 * S, x + F0 * S] };
  };

  /* loadingDock(ctx, at, opts) — the laundry's loading dock seen side-on, `at` = [its right edge, the floor]: a concrete platform `ht` high (118: a truck's bed) and w wide with a bumper block, steps at its left, and a steel plate that bridges `plate` px to the truck when it is down. */
  IB.loadingDock = (ctx, [x, floor], o = {}) => {
    const { w = 640, ht = 118, plate = 0, lw = 3, seed = 3200 } = o, top = floor - ht;
    ctx.save();
    IB.box(ctx, x - w, top, w, ht, { fill: C.paper, w: lw, seed });
    IB.box(ctx, x - 24, top + 18, 20, 60, { fill: C.charcoal, w: lw * 0.7, seed: seed + 1 });
    for (let i = 0; i < 3; i++) IB.box(ctx, x - w - 40 * (i + 1), top + (ht / 3) * (i + 1) - 4, 40 * (i + 1), 8, { fill: C.paper, w: lw * 0.6, seed: seed + 2 + i });
    if (plate > 0) IB.ink(ctx, [[x - 30, top], [x + plate, top + 2], [x + plate, top + 10], [x - 30, top + 8]], { closed: true, smooth: false, fill: STEEL, w: lw * 0.7, seed: seed + 6 });
    IB.shade(ctx, x - w, top, w, 18, { from: 'top', seed: seed + 7, alpha: 0.3 });
    ctx.restore();
  };

  /* ---------- the gate ---------- */
  /* rollingGate(ctx, at, opts) — the prison's rolling vehicle gate in the oblique view (depth up and to the right, as IB.schoolGate), `at` = [the foot of the near post, the floor there]: two concrete posts `span` apart in depth, a ground track between them, a panel of grey steel frame with chain-link mesh, a diagonal brace, two wheels and razor wire along its top that rolls along the track (open 0..1: 1 parks it beyond the far post; a machine, on ones), and the fence that runs on from each post (fenceNear toward the viewer, fenceFar away), mesh and wire alike. layer 'back' draws the far post, the track, the panel and the far fence; 'front' the near post and the near fence (draw what crosses the gate in between). Returns { edge } (the depth of the panel's leading edge). gateLanes: IB.gateLane gives the floor point at a depth. */
  IB.rollingGate = (ctx, [gx, gy], o = {}) => {
    const { open = 0, span = 520, panelH = 420, postH = 500, fenceNear = 260, fenceFar = 900, wire = true, layer = null, lw = 3, seed = 3300 } = o;
    const P = (z, up = 0) => [gx + z * GZ[0], gy + z * GZ[1] - up], edge = span * clamp(open) * 1.04;
    const fence = (z0, z1, sd) => {   // a run of chain-link in depth from z0 to z1
      const lo = Math.min(z0, z1), hi = Math.max(z0, z1);
      meshPanel(ctx, P, lo, hi, 6, panelH, sd);
      IB.tube(ctx, [P(lo, panelH), P(hi, panelH)], { w: 8, edge: lw * 0.5, fill: STEEL, seed: sd + 600 });
      for (let z = z1; z >= lo - 1 && z <= hi + 1; z += (z0 < z1 ? -1 : 1) * 260) IB.tube(ctx, [P(z, 0), P(z, panelH + 30)], { w: 11, edge: lw * 0.55, fill: STEEL, seed: sd + 700 + Math.round(z) });
      if (wire) { const a = P(lo, panelH + 22), b = P(hi, panelH + 22); IB.razorWire(ctx, [a[0], b[0], a[1]], { r: 17, lw, slope: GZ[1] / GZ[0], seed: sd + 800 }); }
    };
    const post = (z, sd) => {
      const [x, y] = P(z), wd = 54, dep = 30;
      IB.ink(ctx, [[x + wd / 2, y], [x + wd / 2 + dep * GZ[0], y + dep * GZ[1]], [x + wd / 2 + dep * GZ[0], y + dep * GZ[1] - postH], [x + wd / 2, y - postH]], { closed: true, smooth: false, fill: C.bg, w: lw, seed: sd });
      IB.box(ctx, x - wd / 2, y - postH, wd, postH, { fill: C.paper, w: lw * 1.05, seed: sd + 1 });
      IB.ink(ctx, [[x - wd / 2 - 6, y - postH], [x - wd / 2 + 4 + dep * GZ[0], y - postH + dep * GZ[1] - 10], [x + wd / 2 + 8 + dep * GZ[0], y - postH + dep * GZ[1] - 10], [x + wd / 2 + 6, y - postH]], { closed: true, smooth: false, fill: C.paper, w: lw, seed: sd + 2 });
      IB.box(ctx, x - 10, y - postH + 60, 20, 30, { fill: C.charcoal, w: lw * 0.6, seed: sd + 3 });   // a lamp box
      IB.shade(ctx, x - wd / 2 - 8, y - 4, wd + 30, 12, { from: 'top', seed: sd + 9, alpha: 0.45 });
    };
    ctx.save();
    if (layer !== 'front') {
      fence(span + 40, span + fenceFar, seed + 1000);
      IB.seg(ctx, ...P(-10), ...P(span * 2.1), { w: lw, seed });   // the track
      post(span, seed + 10);
      const z0 = edge, z1 = edge + span;
      meshPanel(ctx, P, z0, z1, 24, panelH - 10, seed + 100);   // the panel's mesh, then its frame
      for (const up of [22, panelH - 8]) IB.tube(ctx, [P(z0, up), P(z1, up)], { w: 13, edge: lw * 0.6, fill: STEEL, seed: seed + 300 + up });
      IB.tube(ctx, [P(z0, 22), P(z1, panelH - 8)], { w: 9, edge: lw * 0.55, fill: STEEL, seed: seed + 310 });   // the brace
      for (const z of [z0, z1]) IB.tube(ctx, [P(z, 14), P(z, panelH)], { w: 15, edge: lw * 0.6, fill: STEEL, seed: seed + 320 + Math.round(z) });
      for (const z of [z0 + 50, z1 - 50]) { const [x, y] = P(z, 9); IB.oval(ctx, x, y, 11, 11, { fill: C.charcoal, w: lw * 0.8, seed: seed + 340 + Math.round(z), n: 9 }); }
      if (wire) { const a = P(z0, panelH + 14), b = P(z1, panelH + 14); IB.razorWire(ctx, [a[0], b[0], a[1]], { r: 16, lw, slope: GZ[1] / GZ[0], seed: seed + 400 }); }
    }
    if (layer !== 'back') { post(0, seed + 70); if (fenceNear > 0) fence(-fenceNear, -40, seed + 2000); }
    ctx.restore();
    return { edge };
  };
  /* gateBooth(ctx, at, opts) — the checkpoint booth beside the gate, seen side-on, `at` = [its middle, the floor]: a paper hut 200 x 300 with a window band (pale glass, a counter under it), a door (open 0..1: its leaf swings out toward the viewer, narrowing as it opens onto a dark doorway), a flat roof with graphite under its eave, and a small lamp. */
  IB.gateBooth = (ctx, [x, floor], o = {}) => {
    const { w = 200, ht = 300, open = 0, lw = 3, seed = 3400 } = o, L = x - w / 2, top = floor - ht;
    ctx.save();
    IB.box(ctx, L, top + 20, w, ht - 20, { fill: C.paper, w: lw, seed });
    IB.box(ctx, L + 16, top + 50, w - 32, 90, { fill: INSIDE, w: lw * 0.7, seed: seed + 1 });
    IB.box(ctx, L + 10, top + 140, w - 20, 10, { fill: C.paper, w: lw * 0.6, seed: seed + 2 });
    const dx = L + w - 86, dw = 70;
    IB.box(ctx, dx, top + 164, dw, ht - 164, { fill: C.charcoal, w: lw * 0.7, seed: seed + 3 });
    const leaf = dw * Math.cos(clamp(open) * 1.35);
    IB.box(ctx, dx, top + 164, Math.max(4, leaf), ht - 164, { fill: C.paper, w: lw * 0.7, seed: seed + 4 });
    if (leaf > 30) IB.box(ctx, dx + leaf - 16, top + 220, 8, 22, { fill: C.charcoal, w: lw * 0.5, seed: seed + 5 });
    IB.box(ctx, L - 20, top, w + 40, 22, { fill: C.charcoal, w: lw, seed: seed + 6 });
    IB.shade(ctx, L - 10, top + 22, w + 20, 24, { from: 'top', seed: seed + 7, alpha: 0.45 });
    IB.shade(ctx, L, floor - 6, w, 10, { from: 'bottom', seed: seed + 8, alpha: 0.4 });
    ctx.restore();
  };
  /* gateLaneAt(at, z) — IB.gateLane for IB.rollingGate's view (the same depth convention): the floor point at depth z from its near post. */
  IB.gateLaneAt = ([gx, gy], z) => [gx + z * GZ[0], gy + z * GZ[1]];

  /* ---------- the hearing ---------- */
  /* prisonBench(ctx, at, opts) — a plain bench seen side-on, `at` = [its middle, the floor]: a paper seat slab `ht` up (98: a seat for a figure of h 344) on two legs, and with back: true a back rest behind (a chair when w is small). */
  IB.prisonBench = (ctx, [x, floor], o = {}) => {
    const { w = 420, ht = 98, back = false, dir = 1, lw = 3, seed = 3500 } = o, L = x - w / 2, y = floor - ht;
    ctx.save();
    if (back) { const bx = x - dir * (w / 2 - 6); IB.tube(ctx, [[bx, floor], [bx, y - 120]], { w: 10, edge: lw * 0.6, fill: C.paper, seed: seed + 1 }); IB.box(ctx, bx - 8, y - 124, 16, 74, { fill: C.paper, w: lw * 0.8, seed: seed + 2 }); }
    for (const lx of [L + 20, L + w - 20]) IB.tube(ctx, [[lx, y + 6], [lx, floor]], { w: 10, edge: lw * 0.6, fill: STEEL, seed: seed + 3 + lx });
    IB.box(ctx, L, y - 6, w, 14, { fill: C.paper, w: lw, seed: seed + 5 });
    IB.shade(ctx, L, floor - 6, w, 10, { from: 'bottom', seed: seed + 6, alpha: 0.35 });
    ctx.restore();
  };
  /* hearingDoor(ctx, at, opts) — the hearing room's door in its frame, `at` = [the frame's left edge, the floor]: a paper door 180 x 400 with a frosted window (pale with three slant hatches), a lever handle and a blank sign plate beside it. open 0..1 swings the leaf in (narrowing on its hinge side) onto a charcoal doorway. */
  IB.hearingDoor = (ctx, [x, floor], o = {}) => {
    const { w = 180, ht = 400, open = 0, lw = 3, seed = 3600 } = o, top = floor - ht;
    ctx.save();
    IB.box(ctx, x - 14, top - 14, w + 28, ht + 14, { fill: C.paper, w: lw, seed });
    IB.box(ctx, x, top, w, ht, { fill: C.charcoal, w: lw * 0.8, seed: seed + 1 });
    const leaf = w * Math.cos(clamp(open) * 1.3);
    if (leaf > 6) {
      IB.box(ctx, x, top, leaf, ht, { fill: C.paper, w: lw * 0.9, seed: seed + 2 });
      const k = leaf / w;
      IB.box(ctx, x + 30 * k, top + 50, (w - 60) * k, 120, { fill: INSIDE, w: lw * 0.7, seed: seed + 3 });
      for (let i = 0; i < 3; i++) IB.seg(ctx, x + (44 + i * 30) * k, top + 150, x + (70 + i * 30) * k, top + 70, { w: 1.6, color: C.paper, seed: seed + 4 + i, grain: 0 });
      IB.box(ctx, x + leaf - 34 * k, top + 210, 26 * k, 9, { fill: C.charcoal, w: lw * 0.5, seed: seed + 8 });
    }
    IB.box(ctx, x + w + 34, top + 140, 64, 40, { fill: C.paper, w: lw * 0.7, seed: seed + 9 });
    IB.seg(ctx, x + w + 44, top + 156, x + w + 86, top + 156, { w: 3, color: LGREY, seed: seed + 10, grain: 0 });
    IB.seg(ctx, x + w + 44, top + 166, x + w + 74, top + 166, { w: 3, color: LGREY, seed: seed + 11, grain: 0 });
    ctx.restore();
  };
  /* boardSeat(at, i, opts) — where board member i (0 nearest) sits at IB.paroleTable `at`, without drawing: [x, floor] for IB.inmatePose with a seated hip, facing left (dir -1) across the table's width; each seat is `gap` (170) further back in depth. opts.wd as the table's. */
  IB.boardSeat = ([x, floor], i, o = {}) => { const { wd = 150, gap = 170 } = o, z = 80 + i * gap; return [x + wd + 36 + z * GZ[0], floor + z * GZ[1]]; };   // the hip just past the side skirt: the knees go in under the top
  /* paroleTable(ctx, at, opts) — the hearing room's long table seen end-on in the oblique view: its length runs away in depth (up and to the right), `at` = [the near end's left foot, the floor]. layer 'back' draws the board's high-backed chairs (a padded charcoal back seen side-on behind each IB.boardSeat, far to near); layer 'front' the table: a paper top `ht` (150) up, wd (150) wide and len (620) deep with its thickness, a charcoal skirt on the near end and steel legs, and on the top a closed folder and a water jug with a glass; opts.sheet [z, dx] lays the form flat on the top at depth z, dx across. Draw the board between the two layers; a hand that rests on the top is drawn again after it (IB.figure's only: 'near'). */
  IB.paroleTable = (ctx, [x, floor], o = {}) => {
    const { len = 620, wd = 150, ht = 150, seats = 3, gap = 170, layer = null, lw = 3, seed = 3700 } = o;
    const P = (z, dx, up) => [x + dx + z * GZ[0], floor - up + z * GZ[1]];
    ctx.save();
    if (layer !== 'front') {
      for (let i = seats - 1; i >= 0; i--) {
        const [sx, sy] = IB.boardSeat([x, floor], i, { wd, gap }), bx = sx + 44;
        IB.ink(ctx, [[bx - 8, sy - 100], [bx - 14, sy - 300], [bx + 4, sy - 318], [bx + 30, sy - 306], [bx + 28, sy - 100]], { closed: true, fill: C.charcoal, w: lw * 0.8, seed: seed + i });
        IB.tube(ctx, [[bx + 8, sy - 100], [bx + 8, sy]], { w: 9, edge: lw * 0.5, fill: STEEL, seed: seed + 10 + i });
        IB.tube(ctx, [[bx - 60, sy - 98], [bx + 10, sy - 98]], { w: 10, edge: lw * 0.5, fill: C.charcoal, seed: seed + 15 + i });   // the seat's edge
      }
    }
    if (layer !== 'back') {
      for (const [z, dx] of [[len - 30, wd - 14], [len - 30, 14]]) IB.tube(ctx, [P(z, dx, ht - 16), P(z, dx, 0)], { w: 11, edge: lw * 0.55, fill: STEEL, seed: seed + 20 + dx });   // the far legs
      IB.ink(ctx, [P(0, 0, ht), P(len, 0, ht), P(len, wd, ht), P(0, wd, ht)], { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 23 });   // the top
      IB.ink(ctx, [P(0, 0, ht), P(0, wd, ht), P(len, wd, ht), P(len, wd, ht - 16), P(0, wd, ht - 16), P(0, 0, ht - 16)], { closed: true, smooth: false, fill: C.paper, w: lw * 0.9, seed: seed + 24 });   // its thickness on the near end and the right
      IB.box(ctx, x + 6, floor - ht + 16, wd - 12, ht - 70, { fill: C.charcoal, w: lw * 0.8, seed: seed + 25 });   // the skirt on the near end
      IB.ink(ctx, [P(0, wd, ht - 16), P(len, wd, ht - 16), P(len, wd, 18), P(0, wd, 18)], { closed: true, smooth: false, fill: C.charcoal, w: lw * 0.8, seed: seed + 34 });   // the skirt along the side the board sits at: their knees go in behind it (IB.underTable)
      for (const dx of [14, wd - 14]) IB.tube(ctx, [P(0, dx, 56), P(0, dx, 0)], { w: 12, edge: lw * 0.6, fill: STEEL, seed: seed + 26 + dx });
      IB.shade(ctx, x - 10, floor - 6, wd + 40, 10, { from: 'bottom', seed: seed + 28, alpha: 0.35 });
      if (o.sheet != null) { const [sz, sdx] = o.sheet; IB.ink(ctx, [P(sz - 40, sdx - 34, ht), P(sz + 40, sdx - 34, ht), P(sz + 40, sdx + 34, ht), P(sz - 40, sdx + 34, ht)], { closed: true, smooth: false, fill: C.paper, w: lw * 0.6, seed: seed + 33 }); }   // the form, laid in front of a member
      const f = P(len * 0.6, 26, ht); IB.ink(ctx, [[f[0], f[1]], [f[0] + 62, f[1] - 2], [f[0] + 92, f[1] - 14], [f[0] + 30, f[1] - 16]], { closed: true, smooth: false, fill: C.paper, w: lw * 0.6, seed: seed + 29 });
      const j = P(len * 0.88, 40, ht); IB.ink(ctx, [[j[0] - 14, j[1]], [j[0] - 16, j[1] - 52], [j[0] - 6, j[1] - 60], [j[0] + 12, j[1] - 58], [j[0] + 16, j[1]]], { closed: true, fill: INSIDE, w: lw * 0.7, seed: seed + 30 });
      IB.ink(ctx, [[j[0] + 14, j[1] - 46], [j[0] + 26, j[1] - 40], [j[0] + 24, j[1] - 18], [j[0] + 15, j[1] - 14]], { w: lw * 0.6, seed: seed + 31 });
      const gl = P(len * 0.88, 90, ht); IB.ink(ctx, [[gl[0] - 9, gl[1]], [gl[0] - 11, gl[1] - 30], [gl[0] + 11, gl[1] - 30], [gl[0] + 9, gl[1]]], { closed: true, smooth: false, fill: INSIDE, w: lw * 0.6, seed: seed + 32 });
    }
    ctx.restore();
  };
  /* underTable(ctx, at, i, draw, opts) — run draw() for board member i of IB.paroleTable `at` with what is under the table hidden: whatever falls on the part of the table's side skirt that is nearer than that member (the skirt from the near end back to the member's depth, up to the top) is clipped away. In this oblique view a point in under the top projects onto the skirt at a nearer depth, so knees and shins vanish behind it while the lap outside the table, the body and the hands on the top stay. opts as the table's (wd, ht, gap). Returns what draw returns. */
  IB.underTable = (ctx, [x, floor], i, draw, o = {}) => {
    const { wd = 150, ht = 150, gap = 170 } = o, z = 80 + i * gap, P = (zz, up) => [x + wd + zz * GZ[0], floor - up + zz * GZ[1]];
    const q = [P(-20, 0), P(z, 0), P(z, ht - 2), P(-20, ht - 2)];
    ctx.save(); ctx.beginPath(); ctx.rect(-1e5, -1e5, 2e5, 2e5); ctx.moveTo(...q[0]); q.slice(1).forEach((p) => ctx.lineTo(...p)); ctx.closePath(); ctx.clip('evenodd');
    const r = draw();
    ctx.restore();
    return r;
  };
  /* pen(ctx, grip, ang, opts) — a ballpoint pen in a fist at `grip`, its tip ang (rad on screen) away: a thin charcoal barrel with a paper clip line, 0.1 h long for a figure of h 340 (opts.s scales it), lw. */
  IB.pen = (ctx, [gx, gy], ang, o = {}) => {
    const { s = 1, lw = 3, seed = 3850 } = o, c = Math.cos(ang), n = Math.sin(ang), L = 34 * s;
    IB.tube(ctx, [[gx - c * L * 0.45, gy - n * L * 0.45], [gx + c * L * 0.55, gy + n * L * 0.55]], { w: 6 * s, edge: lw * 0.5, fill: C.charcoal, seed });
    IB.ink(ctx, [[gx + c * L * 0.55, gy + n * L * 0.55], [gx + c * L * 0.72, gy + n * L * 0.72]], { w: Math.max(1.4, lw * 0.5), seed: seed + 1, smooth: false });
  };
  /* rubberStamp(ctx, grip, opts) — a rubber stamp held with its neck in a fist at `grip`: a round paper knob above the fist, a short neck, a charcoal mount and the rubber face below it (mint when it has been inked). tip turns it about the grip (rad on screen). opts.s scales it (1 for a figure of h 340: 45 px from knob to face), lw. smear: true draws the one stretched drawing of a fast stroke (the mount pulled out into a band of 3 x its height). Returns { face: [x, y] } (the middle of the rubber face). */
  IB.rubberStamp = (ctx, [gx, gy], o = {}) => {
    const { s = 1, tip = 0, lw = 3, smear = false, inked = true, seed = 3800 } = o, w = lw / s;
    ctx.save(); ctx.translate(gx, gy); ctx.rotate(tip); ctx.scale(s, s);
    IB.tube(ctx, [[0, -12], [0, 10]], { w: 7, edge: w * 0.6, fill: C.paper, seed: seed + 1 });
    IB.oval(ctx, 0, -17, 8, 7, { fill: C.paper, w, seed: seed + 2, n: 10 });
    const mh = smear ? 26 : 8;
    IB.box(ctx, -16, 9, 32, mh, { fill: C.charcoal, w, seed: seed + 3 });
    IB.box(ctx, -14, 9 + mh, 28, 4, { fill: inked ? C.mint : C.paper, w: w * 0.7, seed: seed + 4 });
    ctx.restore();
    const d = 9 + mh + 4;
    return { face: [gx - Math.sin(tip) * d * s, gy + Math.cos(tip) * d * s] };
  };
  /* paroleForm(ctx, at, opts) — the parole form seen from straight above filling an insert, `at` = its middle, w wide (820; A4 proportions): paper with a grey photo box (a placeholder, no face), grey bars for lines of type (no words), a signature line, a paperclip, and the stamp's mark: a mint ring with a tick in it, pressed unevenly (ink missing in a few places), as mark goes 0..1 (0 none; the ring appears whole when the stamp lifts). rot tips the sheet. */
  IB.paroleForm = (ctx, [x, y], o = {}) => {
    const { w = 820, rot = -0.03, mark = 0, lw = 6, seed = 3900 } = o, h = w * 1.41, L = -w / 2, Tp = -h / 2;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    IB.shade(ctx, L + 20, -h / 2 + 30, w, h, { from: 'right', seed: seed + 1, alpha: 0.25 });
    IB.box(ctx, L, Tp, w, h, { fill: C.paper, w: lw, seed: seed + 2 });
    IB.box(ctx, L + 60, Tp + 70, 150, 190, { fill: '#dedede', w: lw * 0.6, seed: seed + 3 });
    for (let i = 0; i < 4; i++) IB.ink(ctx, [[L + 250, Tp + 90 + i * 44], [L + 250 + (i % 2 ? 300 : 420), Tp + 90 + i * 44]], { w: 14, color: '#cfcfcf', grain: 0, seed: seed + 10 + i, taper: false });
    for (let i = 0; i < 9; i++) IB.ink(ctx, [[L + 60, Tp + 330 + i * 52], [L + 60 + [640, 600, 680, 520, 660, 610, 440, 650, 380][i], Tp + 330 + i * 52]], { w: 11, color: '#d6d6d6', grain: 0, seed: seed + 20 + i, taper: false });
    IB.seg(ctx, L + 60, Tp + h - 120, L + 360, Tp + h - 120, { w: lw * 0.5, seed: seed + 30 });
    IB.ink(ctx, [[L + 80, Tp + h - 140], [L + 130, Tp + h - 170], [L + 170, Tp + h - 132], [L + 230, Tp + h - 162], [L + 290, Tp + h - 136]], { w: lw * 0.5, seed: seed + 31 });   // a signature: a scribble, no letters
    IB.ink(ctx, [[L + w - 120, Tp - 26], [L + w - 120, Tp + 80], [L + w - 96, Tp + 96], [L + w - 74, Tp + 80], [L + w - 74, Tp - 10]], { w: lw * 0.55, color: DARK, seed: seed + 32 });   // a paperclip
    if (mark > 0) {
      const c = [L + w * 0.66, Tp + h * 0.72], r = 120;
      ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(-0.18);
      const gaps = [0.12, 0.47, 0.81];
      for (let i = 0; i < 3; i++) IB.ink(ctx, IB.ellipse(0, 0, r, r, 24), { closed: true, w: 16, color: C.mint, grain: 1, seed: seed + 40 + i, from: gaps[i] + 0.02, to: gaps[(i + 1) % 3] + (i === 2 ? 1 : 0) - 0.02 });
      IB.ink(ctx, IB.ellipse(0, 0, r - 26, r - 26, 20), { closed: true, w: 5, color: C.mint, seed: seed + 44, from: 0.05, to: 0.9 });
      IB.ink(ctx, [[-52, 4], [-14, 44], [58, -46]], { w: 20, color: C.mint, seed: seed + 45, smooth: false });
      ctx.restore();
    }
    ctx.restore();
  };

  /* ---------- release ---------- */
  /* paperBag(ctx, grip, opts) — a paper bag of belongings hanging from a fist at `grip` by its rolled top: a paper bag 0.2 h tall with creases and a fold, swung `swing` rad from hanging straight down (it trails a walk). opts.s scales it (1 for h 344), lw. */
  IB.paperBag = (ctx, [gx, gy], o = {}) => {
    const { s = 1, swing = 0, lw = 3, seed = 4000 } = o, w = lw / s;
    ctx.save(); ctx.translate(gx, gy); ctx.rotate(swing); ctx.scale(s, s);
    IB.ink(ctx, [[-20, -4], [20, -6], [24, 6], [-22, 8]], { closed: true, smooth: false, fill: C.paper, w, seed: seed + 1 });   // the rolled top in the fist
    IB.ink(ctx, [[-22, 6], [24, 4], [32, 76], [-30, 78]], { closed: true, smooth: false, fill: C.paper, w, seed: seed + 2 });
    IB.ink(ctx, [[-6, 12], [-10, 70]], { w: w * 0.5, seed: seed + 3 });
    IB.ink(ctx, [[12, 14], [16, 40], [10, 72]], { w: w * 0.5, seed: seed + 4 });
    ctx.restore();
  };
  /* busPassenger(ctx, at, opts) — a child looking out of window i (0 rearmost .. 4) of IB.bus at `at` (the same at and opts.s as the bus), drawn as a small rig figure clipped to the window: head and shoulders over the sill, facing `dir` (-1: looking back), and with wave set, the near hand up and open at the glass, swung between two drawings by wave (0 / 1); glints over the glass say it is behind it. opts look (the figure's look: a child, h 220, headK 1.3), skin, top, s. */
  IB.busPassenger = (ctx, [x, road], o = {}) => {
    const { i = 2, wave = null, dir = -1, s = 1, look = {}, seed = 4100 } = o, B = IB.BUS;
    const yb = -B.r + 6, yt = yb - B.ht, wy = yt + 58, wh = 140, w0 = -B.len / 2 + 40, w1 = B.len / 2 - B.door - B.doorW / 2 - 24, ww = (w1 - w0 - 4 * 18) / 5, wx = w0 + i * (ww + 18);
    const X = (u) => x + u * s, Y = (v) => road + v * s;
    const L = { h: 230 * s, headK: 1.3, dir, skin: C.skin[4], top: C.sky, topKind: 'long', bottom: C.ink, hair: 'curly', seed: seed + 1, lw: 2.6, ...look };
    const cx = X(wx + ww * 0.5), sill = Y(wy + wh), floor = Y(wy + wh * 0.42) + (0.83 + 0.06 * ((L.headK || 1) - 1)) * L.h;   // the head in the middle of the glass
    const p = IB.stand(cx, floor, L);
    p.lean = -0.05; p.nod = -0.08;
    const sh = IB.joints(p, L).sh;
    p.hands = [[cx + dir * 0.08 * L.h, sill + 10], wave == null ? [cx + dir * 0.1 * L.h, sill + 6] : [sh[0] + dir * (wave ? 0.2 : 0.13) * L.h, sh[1] - (wave ? 0.17 : 0.22) * L.h]];
    p.hand = ['relax', wave == null ? 'relax' : 'open'];
    p.face = { eye: 'dot', mouth: wave == null ? 'flat' : 'open' };
    ctx.save(); ctx.beginPath(); ctx.rect(X(wx) + 2, Y(wy) + 2, ww * s - 4, wh * s - 4); ctx.clip();
    IB.figure(ctx, p, L);
    ctx.restore();
    IB.seg(ctx, X(wx + ww * 0.7), Y(wy + 14), X(wx + ww * 0.9), Y(wy + 50), { w: 2.2, color: C.paper, seed: seed + 2, grain: 0 });
    IB.seg(ctx, X(wx + ww * 0.78), Y(wy + 14), X(wx + ww * 0.95), Y(wy + 40), { w: 1.6, color: C.paper, seed: seed + 3, grain: 0 });
  };
  /* kerb(ctx, [x0, x1, y], opts) — the pavement's edge seen side-on: the pavement line at y from x0 to x1 with joints every 140 px, and at x1 the kerb stone stepping down `drop` px (22) to the road, which runs on to x1 + road with a drain grate in the gutter. */
  IB.kerb = (ctx, [x0, x1, y], o = {}) => {
    const { drop = 22, road = 600, lw = 3, seed = 4200 } = o;
    ctx.save();
    IB.ink(ctx, [[x0, y], [x1, y], [x1 + 6, y + 4], [x1 + 8, y + drop], [x1 + road, y + drop]], { w: lw, seed, smooth: false });
    for (let x = x0 + 140, i = 0; x < x1 - 30; x += 140, i++) IB.seg(ctx, x, y, x - 10, y + 12, { w: lw * 0.5, seed: seed + 1 + i });
    IB.box(ctx, x1 - 26, y + 2, 26, drop - 2, { fill: C.paper, w: lw * 0.7, seed: seed + 40 });
    IB.box(ctx, x1 + 40, y + drop - 3, 70, 7, { fill: C.charcoal, w: lw * 0.5, seed: seed + 41 });
    ctx.restore();
  };
  /* streetNoise(ctx, at, opts) — the noise of a street drawn as marks around `at`: n short zigzag strokes pointing out from it, between radius r0 and r1, at angles a0 + i x da, redrawn with a new seed each drawing (k) so they jitter; a horn's blare is the same with fewer, longer zigzags. */
  IB.streetNoise = (ctx, [x, y], o = {}) => {
    const { n = 5, r0 = 60, r1 = 120, a0 = -PI * 0.9, da = 0.35, k = 0, lw = 2.8, seed = 4300 } = o;
    for (let i = 0; i < n; i++) {
      const a = a0 + i * da + (MG.hash(seed + k, i) - 0.5) * 0.12, nx = -Math.sin(a), ny = Math.cos(a), pts = [];
      for (let j = 0; j <= 5; j++) { const r = lerp(r0, r1, j / 5), z = (j % 2 ? 1 : -1) * 7 * (MG.hash(seed + k * 3, i * 7 + j) * 0.5 + 0.75); pts.push([x + Math.cos(a) * r + nx * z, y + Math.sin(a) * r + ny * z]); }
      IB.ink(ctx, pts, { w: lw, seed: seed + k * 13 + i, smooth: false });
    }
  };
})(window);
