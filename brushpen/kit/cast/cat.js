/* cast/cat.js — the cats of the IBM pieces, white with an ink outline, acting with ears, eyes and tail. Needs ink.js; adds to the global IB. Used by spot/dark-eyes-reveal (IB.windowCat) and vignette/balloons-lift-chair (IB.chairCat); IB.sideCat (a cat seen from the side, in drawings from sitting to a gallop, a leap and a yawn) by wizard/familiar-cat-chase. */
(function (g) {
  const IB = g.IB, C = IB.C;

  /* chairCat(ctx, at, state, opts) — a big white cat loafing front-on on a seat (head 92 px wide), its tail over the seat's edge. `at` is the middle of its base on the seat. state: eyes 'shut' (curved lids) or 'wide' (round with a slit pupil); tail 0 or 1, the two drawings of a slow swing (alternate them on threes). Returns the corner of its mouth, for a bubble's tip (vignette/balloons-lift-chair). */
  IB.chairCat = (ctx, [x, by], st = {}, o = {}) => {
    const { eyes = 'shut', tail = 0 } = st, { seed = 300 } = o;
    ctx.save();
    // tail over the seat's edge, the one thing that moves at the end
    IB.tube(ctx, [[x - 46, by - 16], [x - 92, by - 6], [x - 112 + tail * 12, by + 44], [x - 96 + tail * 34, by + 86]], { w: 15, edge: 2.8, fill: C.paper, smooth: true, seed: seed + tail });
    IB.ink(ctx, [[x - 50, by], [x - 56, by - 44], [x - 30, by - 84], [x + 26, by - 86], [x + 54, by - 46], [x + 50, by]], { closed: true, fill: C.paper, w: 3.2, seed: seed + 10 });
    for (const s of [-1, 1]) IB.ink(ctx, [[x + s * 12, by - 2], [x + s * 14, by - 36], [x + s * 30, by - 34], [x + s * 32, by - 2]], { w: 2.4, seed: seed + 12 + s });   // front paws
    const hy = by - 112;
    for (const s of [-1, 1]) IB.ink(ctx, [[x + s * 40, hy - 14], [x + s * 36, hy - 50], [x + s * 10, hy - 30]], { closed: true, smooth: false, fill: C.paper, w: 3, seed: seed + 20 + s });
    IB.oval(ctx, x, hy, 46, 36, { fill: C.paper, w: 3.2, seed: seed + 22, n: 14 });
    for (const s of [-1, 1]) {
      if (eyes === 'wide') { IB.oval(ctx, x + s * 18, hy - 2, 8.5, 9.5, { fill: C.paper, w: 2.4, seed: seed + 30 + s, n: 9 }); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(x + s * 18, hy - 2, 2.6, 7, 0, 0, 7); ctx.fill(); }
      else IB.ink(ctx, [[x + s * 26, hy - 4], [x + s * 18, hy + 2], [x + s * 10, hy - 4]], { w: 2.6, seed: seed + 30 + s });
      for (const dy of [0, 9]) IB.seg(ctx, x + s * 30, hy + 10 + dy, x + s * 62, hy + 6 + dy * 1.6, { w: 1.6, seed: seed + 34 + s + dy });
    }
    IB.ink(ctx, [[x - 5, hy + 8], [x + 5, hy + 8], [x, hy + 14]], { closed: true, fill: C.ink, w: 1.5, seed: seed + 40 });
    ctx.restore();
    return [x + 44, hy - 26];
  };

  /* ---------- the cat at the next window (the reference's sixth spot) ---------- */
  /* Head, in px about its centre. turn slides the face across the skull; a head in profile gets a muzzle bump on that side. */
  function catHead(ctx, x, y, o) {
    const { turn = 0, tilt = 0, ears = [0, 0], face = 'dot', seed = 430 } = o;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    const m = Math.abs(turn) > 0.6 ? Math.sign(turn) : 0;
    IB.ink(ctx, [[-17, -1], [-18.5, -16 + ears[0]], [-10, -9], [0, -10.5], [10, -9], [18.5, -16 + ears[1]], [17, -1], [16 + m * 2.5, 7], [8 + m * 4, 13], [-8 + m * 4, 13], [-16 + m * 2.5, 7]], { closed: true, fill: C.paper, w: 2.2, seed });
    const fx = turn * 7, dot = (dx, dy) => IB.oval(ctx, fx + dx, dy, 1.9, 1.9, { fill: C.ink, w: 0, n: 6 });
    if (face === 'happy') for (const s of [-1, 1]) IB.ink(ctx, [[fx + s * 9, -2], [fx + s * 5, 0.5], [fx + s * 9, 3]], { w: 1.6, smooth: false, seed: seed + 3 + s });
    else if (face === 'up') { for (const s of [-1, 1]) IB.seg(ctx, fx + s * 6 - 2.5, -3 - s, fx + s * 6 + 2.5, -1 - s, { w: 1.8, seed: seed + 3 + s }); }
    else if (m) dot(m * 3, -1);
    else { dot(-6, 0); dot(6, 0); }
    IB.ink(ctx, [[fx - 5 + m * 6, 5.5], [fx - 2.5 + m * 6, 8.5], [fx + m * 6, 5.5], [fx + 2.5 + m * 6, 8.5], [fx + 5 + m * 6, 5.5]], { w: 1.5, seed: seed + 6 });
    ctx.restore();
  }
  /* One barrel of the cat's binoculars: white rim, then black glass, or its own eye in it (yellow with a slit pupil). */
  function catLens(ctx, x, y, r, glass, seed) {
    IB.oval(ctx, x, y, r, r, { fill: C.paper, w: 2, seed, n: 14 });
    IB.oval(ctx, x, y, r * 0.74, r * 0.74, { fill: glass === 'black' ? C.ink : C.yellow, w: 1.6, seed: seed + 1, n: 12 });
    if (glass === 'slit') IB.seg(ctx, x, y - r * 0.45, x, y + r * 0.45, { w: 2, seed: seed + 2, grain: 0 });
  }
  const TAIL = [null, [[1572, 750], [1576, 736], [1586, 726], [1596, 722]], [[1572, 750], [1574, 734], [1578, 722], [1586, 716]], [[1572, 750], [1572, 734], [1568, 722], [1574, 714]]];
  function catTail(ctx, which) {
    if (which) IB.tube(ctx, TAIL[which], { w: 13, edge: 2.1, fill: C.paper, smooth: true, seed: 450 });
  }
  const CX = 1539;   // the cat's centre line once it faces us

  /* windowCat(ctx, pose, opts) — a small white cat (head 37 px) on a window sill, in the reference's coordinates (the sill at y 749, the cat about x 1539): to stage it somewhere else, give opts.at (below).
   pose: kind 'sit': side-on on the sill, head turned by `turn` (-1 profile left ... 1 back over its shoulder) and tipped by `tilt` (rad, - = nose up), ears [left, right] px lowered. 'crouch', 'slink', 'rump', 'tip': leaving. 'none': gone. 'ears', 'peek', 'watch', 'lower', 'rest': front-on behind the sill with its own binoculars; glass 'black' | 'slit' is what shows in them, dip lowers them (px), tail 0-3 is which swish drawing, face 'dot' | 'happy' | 'up' | 'side'.
     opts.at puts its centre on the sill (IB.windowCat.ORIGIN) elsewhere, with opts.s and opts.flip (IB.place). POSE: sit. MOVE, in frames from each one's first drawing: earFlick, lookBack (it looks over its shoulder a beat before the watcher swings: the cat moves first), leave (off the sill in four drawings, then gone), comeBack (ear tips, binoculars on the sill, binoculars at its eyes, the tail swishing), lower (one drawing behind the watcher), followFly. */
  IB.windowCat = (ctx, p, o = {}) => {
    ctx.save();
    IB.place(ctx, IB.windowCat.ORIGIN, o);
    windowCat(ctx, p);
    ctx.restore();
  };
  IB.windowCat.ORIGIN = [CX, 749];   // its centre line on the sill
  function windowCat(ctx, p) {
    const SILL = 749;
    if (p.kind === 'none') return;
    if (p.kind === 'sit' || p.kind === 'crouch') {
      const low = p.kind === 'crouch' ? 7 : 0;
      IB.ink(ctx, [[1525, 697 + low], [1522, 711 + low], [1527, 726 + low * 0.5], [1530, 736], [1524, 747], [1538, 748], [1545, 740], [1550, 736], [1544, 748], [1583, 748], [1585, 737], [1583, 722 + low * 0.4], [1574, 705 + low], [1560, 697 + low], [1548, 688 + low]], { closed: true, fill: C.paper, w: 2.2, seed: 431 });
      IB.shade(ctx, 1528, 724, 20, 24, { from: 'bottom', seed: 432, alpha: 0.22 });
      if (low) catHead(ctx, 1522, 690, { turn: -1, tilt: 0.25, ears: [3, 3] });
      else catHead(ctx, 1533 + p.turn * 2, 680, p);   // low enough to sit on the neck: 6 px higher it floats off the body
      return;
    }
    if (p.kind === 'slink') {   // stretched from the sill down into the room, tail hooked over its back
      IB.ink(ctx, [[1486, 716], [1500, 700], [1524, 692], [1548, 688], [1560, 692], [1564, 720], [1562, 748], [1548, 748], [1546, 728], [1530, 716], [1508, 722], [1494, 740], [1484, 742]], { closed: true, fill: C.paper, w: 2.2, seed: 440 });
      IB.tube(ctx, [[1558, 694], [1566, 676], [1578, 674], [1582, 686], [1576, 694]], { w: 8, edge: 2, fill: C.paper, smooth: true, seed: 441 });
      return;
    }
    if (p.kind === 'rump') {
      IB.ink(ctx, [[1486, 752], [1492, 734], [1508, 728], [1522, 736], [1526, 752]], { closed: true, fill: C.paper, w: 2.2, seed: 442 });
      IB.tube(ctx, [[1510, 732], [1512, 700], [1518, 676], [1530, 668], [1536, 676]], { w: 8, edge: 2, fill: C.paper, smooth: true, seed: 443 });
      return;
    }
    if (p.kind === 'tip') { IB.tube(ctx, [[1494, 756], [1492, 742], [1498, 734]], { w: 8, edge: 2, fill: C.paper, smooth: true, seed: 444 }); return; }
    if (p.kind === 'ears') { for (const s of [-1, 1]) IB.ink(ctx, [[CX + s * 17, SILL + 6], [CX + s * 18, SILL - 8], [CX + s * 9, SILL + 2]], { closed: true, smooth: false, fill: C.paper, w: 2.2, seed: 445 + s }); return; }
    // front-on behind the sill
    catTail(ctx, p.tail);
    if (p.kind === 'peek') {
      catHead(ctx, CX, 716, { ears: [0, 0] });
      for (const s of [-1, 1]) catLens(ctx, CX + s * 13.5, 741, 10.5, 'black', 460 + s);
      return;
    }
    const body = [[1520, 752], [1523, 724], [1528, 711], [1550, 711], [1555, 724], [1558, 752]];
    if (p.kind === 'watch' || p.kind === 'lower') {
      const ly = p.kind === 'watch' ? 702 + p.dip : 722, hy = p.kind === 'watch' ? 688 : 694;
      IB.ink(ctx, body, { closed: true, fill: C.paper, w: 2.2, seed: 446 });
      for (const s of [-1, 1]) IB.ink(ctx, [[CX + s * 14, 724], [CX + s * 32, 722 + (ly - 702) * 0.6], [CX + s * 35, ly - 2], [CX + s * 28, ly - 11], [CX + s * 22, ly - 8], [CX + s * 24, ly + 10], [CX + s * 12, 714]], { closed: true, fill: C.paper, w: 2.2, seed: 447 + s });   // arms up to the barrels
      catHead(ctx, CX, hy, { face: 'dot' });
      for (const s of [-1, 1]) catLens(ctx, CX + s * 14, ly, 12, p.kind === 'watch' ? p.glass : 'black', 462 + s);
      return;
    }
    // 'rest': sitting, binoculars lying at its paws with their glass toward us, the lower half behind the sill
    IB.ink(ctx, [[1518, 752], [1522, 730], [1529, 712], [1549, 712], [1556, 730], [1560, 752]], { closed: true, fill: C.paper, w: 2.2, seed: 448 });
    catHead(ctx, CX + (p.face === 'side' ? 3 : 0), 698, { face: p.face === 'side' ? 'dot' : p.face, turn: p.face === 'side' ? 1 : 0, tilt: p.face === 'up' ? -0.22 : p.face === 'side' ? -0.12 : 0 });
    for (const s of [-1, 1]) catLens(ctx, CX + s * 12.5, p.sat === false ? 740 : 749, 11, 'black', 464 + s);
  }
  const sit = (o) => ({ kind: 'sit', turn: -0.3, tilt: -0.15, ears: [0, 0], ...o });
  const watch = (o) => ({ kind: 'watch', glass: 'slit', tail: 0, dip: 0, ...o });
  const rest = (o) => ({ kind: 'rest', face: 'dot', tail: 0, ...o });
  IB.windowCat.POSE = { sit: sit({}) };
  IB.windowCat.MOVE = {
    // an ear flicks
    earFlick: [
    [0, sit({ ears: [5, 0] })], [2, sit({})],
    ],
    // it looks back over its shoulder a beat before she swings left: in the reference the cat moves first
    lookBack: [
    [0, sit({ turn: 0.2, tilt: 0 })], [2, sit({ turn: 0.8, tilt: 0.05 })],
    [18, sit({ turn: 0.8, tilt: 0.05, ears: [0, 5] })], [20, sit({ turn: 0.8, tilt: 0.05 })],
    [28, sit({ turn: 0, tilt: 0 })], [30, sit({ turn: -1, tilt: -0.3 })],
    [39, sit({ turn: -1, tilt: -0.38, ears: [4, 4] })], [41, sit({ turn: -1, tilt: -0.3 })],
    ],
    // off the sill and away, a drawing every two frames
    leave: [
    [0, { kind: 'crouch' }], [2, { kind: 'slink' }], [4, { kind: 'rump' }], [6, { kind: 'tip' }], [8, { kind: 'none' }],
    ],
    // back, with binoculars
    comeBack: [
    [0, { kind: 'ears' }], [2, { kind: 'peek', tail: 1 }], [4, watch({ glass: 'black', tail: 2 })],
    ...[6, 14].flatMap((f) => [[f, watch({ tail: 1 })], [f + 2, watch({ tail: 2 })], [f + 4, watch({ tail: 3 })], [f + 6, watch({ tail: 2 })]]),
    [22, watch({ tail: 1 })],
    ],
    // lowers them one drawing behind her
    lower: [
    [0, watch({ tail: 2, dip: 5 })], [2, { kind: 'lower', tail: 3 }], [4, rest({ face: 'happy', tail: 2, sat: false })], [6, rest({ face: 'happy', tail: 1 })],
    [9, rest({ tail: 2 })], [13, rest({ tail: 3 })], [17, rest({ tail: 2 })], [21, rest({ tail: 1 })], [25, rest({ tail: 2 })], [29, rest({ tail: 3 })],
    ],
    // something is at the flowers: one look up, then it follows it out
    followFly: [
    [0, rest({ face: 'up', tail: 2 })], [2, rest({ face: 'side', tail: 1 })], [6, rest({ face: 'side', tail: 2 })], [10, rest({ face: 'side', tail: 3 })], [14, rest({ face: 'side', tail: 2 })],
    ],
  };

  /* ---------- a cat seen side-on, that sits, sneaks, gallops, leaps, lies and yawns ---------- */
  /* sideCat(ctx, at, pose, opts) — a white cat with an ink outline seen from the side, `at` = the floor under the middle of its body, facing opts.dir (1 right, -1 left), scaled by opts.s (1: about 150 px nose to rump, a shoulder 62 px high: a cat beside a pupil of h 320). pose is a name from IB.sideCat.POSE or an object of the same fields, in px at s 1 facing right with y up negative: hip, shoulder (the body is one soft shape round those two, arch bowing its back up), head (its centre), tilt (rad, + nose down), legs [far front, near front, far back, near back] each [knee, paw] (a leg leaves the shoulder or hip and bends at its knee; a paw whose y is 0 stands on the floor), tail (points from the rump out), eye ('dot', 'wide', 'closed', 'slit'), mouth ('shut', 'open', 'yawn'), ears ('up', 'back'). opts.collar (a palette colour) puts a collar and a bell on it. Returns { mouth: [x, y], ang } in stage px: where something carried in its teeth sits and which way the head points (draw a wand across it after the cat). */
  IB.sideCat = (ctx, [x, y], pose, o = {}) => {
    const P = typeof pose === 'string' ? IB.sideCat.POSE[pose] : pose, { dir = 1, s = 1, collar = null, lw = 2.6, seed = 470 } = o;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
    const w = lw / s, sd = seed;
    const [hx, hy] = P.hip, [sx, sy] = P.shoulder, L = Math.hypot(sx - hx, sy - hy) || 1, ux = (sx - hx) / L, uy = (sy - hy) / L, nx = uy, ny = -ux, arch = P.arch || 0;
    const at = (u, n) => [hx + ux * u + nx * n, hy + uy * u + ny * n];   // u along the body from the hip, n up off it
    const leg = (root, [knee, paw], i) => {
      IB.tube(ctx, [root, knee, paw], { w: 13, edge: w * 0.9, fill: C.paper, seed: sd + 10 + i });
      IB.ink(ctx, IB.ellipse(paw[0] + 3, paw[1] - 3, 7.5, 5, 9), { closed: true, fill: C.paper, w: w * 0.9, seed: sd + 20 + i });
    };
    const roots = [at(L - 4, -6), at(L - 10, -10), at(10, -4), at(4, -10)];
    // the far legs and the tail behind the body
    leg(roots[0], P.legs[0], 0); leg(roots[2], P.legs[2], 2);
    IB.tube(ctx, [at(-8, 4)].concat(P.tail), { w: 12, edge: w * 0.9, fill: C.paper, smooth: true, seed: sd + 30 });
    // the body: round rump, a back that can arch, a deep chest, a belly
    const body = [at(-28, -2), at(-18, 25), at(L * 0.5, 25 + arch), at(L + 6, 24), at(L + 26, 2), at(L + 16, -22), at(L * 0.5, -24 + arch * 0.4), at(0, -25)];
    IB.ink(ctx, body, { closed: true, fill: C.paper, w, seed: sd });
    IB.ink(ctx, [at(L * 0.62, -16 + arch * 0.4), at(L * 0.4, -18 + arch * 0.4)], { w: w * 0.6, seed: sd + 2 });   // a fold of fur on the flank
    // the near legs over it
    leg(roots[1], P.legs[1], 1); leg(roots[3], P.legs[3], 3);
    // the neck and the collar
    const [cx, cy] = P.head, t = P.tilt || 0, ct = Math.cos(t), st = Math.sin(t), H = (a, b) => [cx + ct * a - st * b, cy + st * a + ct * b];
    IB.ink(ctx, [at(L + 4, 18), H(-10, -10), H(-4, 14), at(L + 18, -10)], { closed: true, fill: C.paper, w: 0, seed: sd + 4 });
    if (collar) {
      const c0 = [MG.lerp(at(L + 6, 16)[0], cx, 0.45), MG.lerp(at(L + 6, 16)[1], cy, 0.45)], c1 = [MG.lerp(at(L + 18, -10)[0], cx, 0.45), MG.lerp(at(L + 18, -10)[1], cy, 0.45)];
      IB.ink(ctx, [c0, c1], { w: 9, color: C.ink, seed: sd + 5, taper: false });
      IB.ink(ctx, [c0, c1], { w: 5, color: collar, seed: sd + 5, taper: false, grain: 0 });
      IB.ink(ctx, IB.ellipse(c1[0] + 2, c1[1] + 6, 5, 5, 8), { closed: true, fill: collar, w: w * 0.8, seed: sd + 6 });
    }
    // the head: ears, skull and muzzle as one shape, eye, nose, mouth, whiskers
    const ears = P.ears === 'back' ? [[-4, -20], [-26, -26], [-14, -8]] : [[2, -19], [-6, -42], [-16, -14]];
    IB.ink(ctx, ears.map(([a, b]) => H(a - 6, b)), { closed: true, smooth: false, fill: C.paper, w, seed: sd + 7 });   // the far ear
    const skull = [[-21, -5], [-16, -17], [-3, -23], [11, -20], [19, -11], [23, -4], [24, 4], [19, 10], [8, 15], [-7, 15], [-18, 8]];
    IB.ink(ctx, skull.map(([a, b]) => H(a, b)), { closed: true, fill: C.paper, w, seed: sd + 8 });
    IB.ink(ctx, ears.map(([a, b]) => H(a + 4, b + 1)), { closed: true, smooth: false, fill: C.paper, w, seed: sd + 9 });   // the near ear
    const E = H(10, -5), eye = P.eye || 'dot';
    if (eye === 'closed') IB.ink(ctx, [H(6, -5), H(11, -2), H(16, -5)], { w: w * 0.9, seed: sd + 11 });
    else if (eye === 'slit') IB.ink(ctx, [H(6, -5), H(16, -5)], { w: w * 0.9, seed: sd + 11 });
    else if (eye === 'wide') { IB.ink(ctx, IB.ellipse(E[0], E[1], 5.5, 6, 10), { closed: true, fill: C.paper, w: w * 0.8, seed: sd + 11 }); IB.ink(ctx, [[E[0] + 1, E[1] - 4], [E[0] + 1, E[1] + 4]], { w: 2.6, seed: sd + 12, grain: 0 }); }
    else IB.ink(ctx, IB.ellipse(E[0], E[1], 3, 3.6, 7), { closed: true, fill: C.ink, w: 0, seed: sd + 11 });
    IB.ink(ctx, [H(21, -1), H(25, 0), H(23, 3)], { closed: true, fill: C.ink, w: w * 0.5, seed: sd + 13 });   // the nose
    const mouth = P.mouth || 'shut';
    if (mouth === 'yawn') {
      IB.ink(ctx, [H(23, 4), H(27, 14), H(20, 26), H(8, 24), H(6, 10)], { closed: true, fill: C.ink, w: w * 0.8, seed: sd + 14 });
      for (const [a, b] of [[24, 6], [14, 22]]) IB.ink(ctx, [H(a - 2, b), H(a, b + (b < 15 ? 5 : -5)), H(a + 2, b)], { closed: true, smooth: false, fill: C.paper, w: 0, seed: sd + 15 + a });   // two fangs
    } else if (mouth === 'open') IB.ink(ctx, [H(23, 5), H(21, 11), H(13, 10), H(12, 6)], { closed: true, fill: C.ink, w: w * 0.6, seed: sd + 14 });
    else IB.ink(ctx, [H(23, 5), H(19, 8), H(14, 6)], { w: w * 0.7, seed: sd + 14 });
    for (const b of [0, 5]) IB.ink(ctx, [H(17, 2 + b), H(38, b * 1.6 - 1)], { w: w * 0.5, seed: sd + 17 + b });
    const m = H(21, 7), out = { mouth: [x + m[0] * s * dir, y + m[1] * s], ang: dir > 0 ? t : Math.PI - t };
    ctx.restore();
    return out;
  };
  /* POSE — the drawings, px at s 1 facing right, the floor at y 0. run1-run4 are a gallop on twos (gather, push off, all four in the air, front paws down), 26 px of ground a frame at s 1 times the length of each step you move it. leap is the stretch of a jump, land its front paws reaching down; crouch is the wiggle before it (crouch2 the other drawing of the wiggle). lie is curled along a shelf, the tail hanging over its edge; lieYawn the same with a yawn. */
  const cp = (o) => ({ hip: [-42, -50], shoulder: [36, -52], head: [62, -84], tilt: 0, legs: [[[42, -24], [44, 0]], [[34, -24], [34, 0]], [[-28, -24], [-36, 0]], [[-38, -24], [-46, 0]]], tail: [[-72, -56], [-96, -72], [-98, -104], [-80, -116]], eye: 'dot', mouth: 'shut', ears: 'up', ...o });
  IB.sideCat.POSE = {
    stand: cp({}),
    sit: cp({ hip: [-30, -32], shoulder: [18, -72], head: [36, -104], arch: -4, legs: [[[26, -36], [30, 0]], [[20, -36], [22, 0]], [[-10, -16], [-6, 0]], [[-16, -18], [-12, 0]]], tail: [[-50, -14], [-60, -4], [-30, 2], [10, 0]] }),
    sneak: cp({ hip: [-45, -46], shoulder: [40, -40], head: [70, -56], tilt: 0.1, arch: 4, legs: [[[50, -16], [58, 0]], [[34, -18], [34, 0]], [[-26, -22], [-36, 0]], [[-46, -24], [-56, 0]]], tail: [[-70, -50], [-96, -52], [-118, -58], [-136, -54]], ears: 'back' }),
    sneak2: cp({ hip: [-45, -46], shoulder: [40, -40], head: [70, -54], tilt: 0.1, arch: 4, legs: [[[38, -18], [38, 0]], [[52, -16], [60, 0]], [[-44, -24], [-54, 0]], [[-28, -22], [-38, 0]]], tail: [[-70, -50], [-96, -54], [-118, -62], [-136, -60]], ears: 'back' }),
    crouch: cp({ hip: [-40, -40], shoulder: [40, -30], head: [68, -46], tilt: 0.05, legs: [[[52, -12], [58, 0]], [[46, -12], [52, 0]], [[-20, -18], [-34, 0]], [[-30, -20], [-44, 0]]], tail: [[-64, -36], [-90, -30], [-112, -34], [-124, -44]], eye: 'wide', ears: 'up' }),
    crouch2: cp({ hip: [-38, -46], shoulder: [40, -30], head: [68, -46], tilt: 0.05, legs: [[[52, -12], [58, 0]], [[46, -12], [52, 0]], [[-18, -20], [-34, 0]], [[-28, -24], [-44, 0]]], tail: [[-62, -42], [-88, -40], [-110, -48], [-118, -62]], eye: 'wide', ears: 'up' }),
    leap: cp({ hip: [-50, -76], shoulder: [44, -90], head: [76, -112], tilt: -0.15, arch: -6, legs: [[[80, -86], [112, -84]], [[72, -80], [104, -76]], [[-84, -64], [-118, -58]], [[-92, -60], [-126, -50]]], tail: [[-76, -80], [-104, -84], [-130, -82], [-150, -74]], ears: 'back', eye: 'wide' }),
    land: cp({ hip: [-40, -84], shoulder: [40, -56], head: [70, -70], tilt: 0.25, arch: 2, legs: [[[52, -26], [60, 0]], [[46, -28], [50, 0]], [[-60, -70], [-88, -58]], [[-68, -64], [-96, -50]]], tail: [[-64, -96], [-80, -118], [-96, -128], [-112, -124]], ears: 'back' }),
    run1: cp({ hip: [-34, -58], shoulder: [30, -60], head: [58, -80], tilt: 0.05, arch: 10, legs: [[[24, -30], [6, -2]], [[18, -28], [0, 0]], [[-10, -36], [-2, -4]], [[-16, -34], [8, -2]]], tail: [[-58, -62], [-84, -66], [-108, -60], [-128, -64]], ears: 'back' }),
    run2: cp({ hip: [-48, -62], shoulder: [44, -70], head: [76, -88], tilt: -0.05, arch: -2, legs: [[[74, -60], [100, -44]], [[64, -54], [90, -36]], [[-70, -36], [-98, -4]], [[-80, -30], [-108, 0]]], tail: [[-72, -66], [-98, -72], [-122, -70], [-142, -76]], ears: 'back' }),
    run3: cp({ hip: [-52, -80], shoulder: [46, -82], head: [78, -100], tilt: -0.08, arch: -4, legs: [[[78, -72], [106, -60]], [[70, -66], [98, -54]], [[-84, -68], [-114, -58]], [[-92, -62], [-120, -50]]], tail: [[-76, -84], [-104, -88], [-128, -84], [-148, -88]], ears: 'back' }),
    run4: cp({ hip: [-42, -72], shoulder: [40, -58], head: [70, -74], tilt: 0.12, arch: 4, legs: [[[52, -28], [56, 0]], [[44, -26], [44, 0]], [[-36, -46], [-20, -24]], [[-46, -44], [-28, -20]]], tail: [[-66, -80], [-92, -88], [-116, -84], [-136, -90]], ears: 'back' }),
    lie: cp({ hip: [-40, -26], shoulder: [38, -24], head: [62, -48], tilt: 0.05, arch: -6, legs: [[[56, -8], [74, -4]], [[48, -6], [66, 0]], [[-14, -10], [10, -4]], [[-20, -8], [4, 0]]], tail: [[-62, -12], [-74, 4], [-76, 40], [-70, 70]] }),
    lieYawn: cp({ hip: [-40, -26], shoulder: [38, -24], head: [60, -54], tilt: -0.3, arch: -6, legs: [[[56, -8], [74, -4]], [[48, -6], [66, 0]], [[-14, -10], [10, -4]], [[-20, -8], [4, 0]]], tail: [[-62, -12], [-74, 4], [-76, 40], [-70, 70]], eye: 'closed', mouth: 'yawn', ears: 'back' }),
  };
  /* mixCat(a, b, u) — the drawing a fraction u of the way from pose a to pose b, point by point (eye, mouth and ears are b's from u 0.5): one in-between for a move that needs two steps (sit to sneak, a head turned down to the edge). */
  IB.mixCat = (a, b, u) => {
    const A = typeof a === 'string' ? IB.sideCat.POSE[a] : a, B = typeof b === 'string' ? IB.sideCat.POSE[b] : b, lp = (p, q) => [MG.lerp(p[0], q[0], u), MG.lerp(p[1], q[1], u)];
    return { ...(u < 0.5 ? A : B), hip: lp(A.hip, B.hip), shoulder: lp(A.shoulder, B.shoulder), head: lp(A.head, B.head), tilt: MG.lerp(A.tilt || 0, B.tilt || 0, u), arch: MG.lerp(A.arch || 0, B.arch || 0, u), legs: A.legs.map((l, i) => [lp(l[0], B.legs[i][0]), lp(l[1], B.legs[i][1])]), tail: A.tail.map((p, i) => lp(p, B.tail[i])) };
  };
})(window);
