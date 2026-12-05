/* props/lifeprops.js — the small things of a life told in moments (the lifestory family), made up for this repository: a child's bicycle with training wheels and a push handle on its seat post, a training wheel taken off and the spanner that took it off; a diamond kite with a torn sail, its tape and its bowed tail, the line it flies on and the gusts that lift it; a postman's satchel, letters, a mailbox on a post and a picket fence with a gate; a small country station (the platform's edge over the rails, a roofed waiting shelter with no bench, a clock on a bracket, a one-car railcar with sliding doors, a traveller's suitcase); one tree that stands through all four seasons, and the marks the seasons drop past it, all on twos: falling leaves, snow, blossom petals and the shimmer of summer heat and a bead of sweat, with what they leave on the ground. Flat fills in the brush-pen outline of the other props; a palette colour goes on one or two things at most and the rest is paper. Sizes are set for people of h 330-380 and a child of h 240; new, not measured. Needs ink.js and props/vehicles.js (IB.bikeWheel, IB.crankset); adds to the global IB. */
(function (g) {
  const MG = g.MG, IB = g.IB, C = IB.C, PI = Math.PI;
  const lerp = (a, b, u) => a + (b - a) * u;
  const GREY = '#bdbdbd', LIGHT = '#d9d9d9';
  // a point f of the way from a to b
  const at = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

  /* ---------- the child's bicycle ---------- */
  /* KIDBIKE — the bicycle's geometry at s 1, in px about the ground point between its axles (x forward, y down): a 16-inch bike for a child of h 240 (the leg from the pelvis to the lowest pedal is the rig's 0.52 h). R the wheel radius, rx / fx the axles' x, bb the bottom bracket, crank the crank arm, saddle its top, grip the bar end, handle the top of the push handle behind the saddle. */
  const KB = (IB.KIDBIKE = { R: 50, rx: -95, fx: 95, bb: [-18, -56], crank: 21, saddle: [-42, -146], grip: [26, -170], handle: [-104, -206] });
  /* kidBikeFit(at, crank, opts) — where a rider and a helper go on IB.kidBike, without drawing: { hip (the pelvis joint 12 px over the saddle), grips: [far, near] (the bar ends, apart by the steer), pedals: [far, near] at crank angle `crank`, bb, axles, handle (where a hand closes round the push handle), r } in stage px, for the same `at`, opts.s, opts.dir and opts.steer as the bicycle. */
  IB.kidBikeFit = ([x, ground], crank = 0, o = {}) => {
    const { s = 1, dir = 1, steer = 0 } = o, P = (px, py) => [x + px * s * dir, ground + py * s];
    const pedal = (a) => P(KB.bb[0] + KB.crank * Math.cos(a), KB.bb[1] + KB.crank * Math.sin(a)), sw = Math.sin(steer) * 16;
    return { s, dir, hip: P(KB.saddle[0] + 2, KB.saddle[1] - 12), grips: [P(KB.grip[0] - sw, KB.grip[1]), P(KB.grip[0] + sw, KB.grip[1])], pedals: [pedal(crank + PI), pedal(crank)], bb: P(...KB.bb), axles: [P(KB.rx, -KB.R), P(KB.fx, -KB.R)], handle: P(KB.handle[0] + 2, KB.handle[1] + 8), r: KB.R * s };
  };
  /* kidRide(fit, look, opts) — the pose of a child (IB.figure, h 240 at s 1) riding IB.kidBike from what IB.kidBikeFit / IB.kidBike returned: the hip on the saddle, each ankle just above and behind its pedal with the toes down a little, each hand on its own bar end (so a steer moves them apart), the spine nearly upright (opts.lean 0.22: a child sits up on a small bike), opts.nod tips the head. Change the returned pose like any other. */
  IB.kidRide = (fit, look, o = {}) => {
    const h = look.h, d = fit.dir, { lean = 0.22, nod = 0 } = o;
    return { hip: fit.hip.slice(), lean, nod, feet: fit.pedals.map(([px, py]) => [px - 0.02 * h * d, py - 0.034 * h, 0.22]), hands: fit.grips.map(([gx, gy]) => [gx - 4 * d, gy + 2]), hand: ['grip', 'grip'] };
  };
  /* kidBike(ctx, at, state, opts) —a child's step-through bicycle in profile, `at` = [the point between the axles, the ground]. state { crank (rad), alt (0 / 1: the wheels' and cranks' two drawings, as IB.bikeWheel), steer (rad: the front wheel turned out of the picture's plane, so it narrows to an ellipse and the two bar ends part; a wobble is steer swinging ±0.2-0.45 a drawing), flutter (0, 1, 2: the drawing of the streamers on the grips, swapped on twos while it moves; null holds them hanging) }. opts { s (1), dir (1 faces right), frame (the frame's colour, C.sky), tassel (the streamers', C.lavender), training (true: the two little wheels on the rear axle), handle (true: the push handle that rises from the seat post for a helper's hand), lw (2.2), seed }. Draw a rider over it with IB.kidBikeFit's joints. Returns IB.kidBikeFit for the same state. */
  IB.kidBike = (ctx, place, st = {}, o = {}) => {
    const { crank = 0, alt = 0, steer = 0, flutter = null } = st, { s = 1, dir = 1, frame = C.sky, tassel = C.lavender, training = true, handle = true, lw = 2.2, seed = 3100 } = o, R = KB.R;
    ctx.save();
    ctx.translate(place[0], place[1]); ctx.scale(s * dir, s);
    const tube = (pts, sd, fill = frame, w = 10) => IB.tube(ctx, pts, { w, edge: lw, fill, smooth: true, seed: seed + sd });
    const trainer = (dx, dy, sd, far) => {   // a little wheel on an L bracket bolted to the rear axle
      const c = [KB.rx - 26 + dx, -17 + dy];
      IB.tube(ctx, [[KB.rx, -R], [KB.rx - 14 + dx, -R + 8 + dy], c], { w: 6, edge: lw * 0.85, fill: far ? LIGHT : C.paper, seed: seed + sd });
      IB.oval(ctx, c[0], c[1], 17, 17, { fill: far ? LIGHT : C.paper, w: 4.5, seed: seed + sd + 1, n: 14 });
      IB.oval(ctx, c[0], c[1], 3.5, 3.5, { fill: C.ink, w: 0, n: 6 });
    };
    if (training) trainer(7, -3, 10, true);
    // wheels: the rear flat to the picture, the front narrowed by the steer
    IB.bikeWheel(ctx, [KB.rx, -R], { alt, r: R, seed: seed + 20 });
    ctx.save(); ctx.translate(KB.fx, -R); ctx.scale(Math.max(0.3, Math.cos(steer)), 1); IB.bikeWheel(ctx, [0, 0], { alt, r: R, seed: seed + 30 }); ctx.restore();
    // the frame: chain stay, seat stay, seat tube, a low curved down tube for stepping through, head tube and fork
    const seatTop = [-38, -122], head = [[60, -132], [68, -104]], fork = [KB.fx, -R];
    tube([[KB.rx, -R], KB.bb], 40);
    tube([[KB.rx, -R], [-34, -112]], 41);
    tube([KB.bb, seatTop], 42);
    tube([KB.bb, [10, -62], [44, -84], head[1]], 43);
    tube([head[0], head[1]], 44, frame, 12);
    tube([head[1], [80, -78], fork], 45);
    // the chain guard over the chainring and chain
    IB.ink(ctx, [[KB.bb[0] + 14, -74], [KB.bb[0] + 20, -58], [KB.bb[0] + 8, -42], [KB.rx + 18, -44], [KB.rx + 6, -52], [KB.rx + 16, -60]], { closed: true, fill: C.paper, w: lw * 0.9, seed: seed + 46 });
    IB.crankset(ctx, KB.bb, crank, { alt, seed: seed + 50 });
    // seat post, saddle and the helper's push handle behind it
    IB.seg(ctx, seatTop[0], seatTop[1], KB.saddle[0] + 2, KB.saddle[1] + 8, { w: 4.5, color: C.charcoal, seed: seed + 60 });
    if (handle) {
      IB.tube(ctx, [[seatTop[0] - 2, seatTop[1] + 4], [-70, -134], [-96, -168], [KB.handle[0] + 4, KB.handle[1] + 22]], { w: 7, edge: lw * 0.85, fill: C.paper, smooth: true, seed: seed + 61 });
      IB.ink(ctx, [[KB.handle[0] + 6, KB.handle[1] + 26], [KB.handle[0] - 2, KB.handle[1] - 6]], { w: 11, color: C.charcoal, seed: seed + 62, taper: false });   // the foam grip
    }
    IB.ink(ctx, [[KB.saddle[0] - 26, KB.saddle[1] - 2], [KB.saddle[0] - 6, KB.saddle[1] - 7], [KB.saddle[0] + 16, KB.saddle[1] - 4], [KB.saddle[0] + 16, KB.saddle[1] + 3], [KB.saddle[0] - 22, KB.saddle[1] + 6]], { closed: true, fill: C.charcoal, w: lw, seed: seed + 63 });
    // stem and a swept-back bar; the far bar end, the near one, and a streamer on each
    const sw = Math.sin(steer) * 16, stemTop = [58, -154];
    IB.tube(ctx, [head[0], stemTop], { w: 7, edge: lw * 0.85, fill: C.paper, seed: seed + 70 });
    const end = (dx) => [KB.grip[0] + dx, KB.grip[1]];
    const streamer = (gp, sd) => {
      const k = flutter == null ? -1 : flutter, base = [gp[0] - 12, gp[1] + 2];
      for (let i = 0; i < 2; i++) {   // two ribbons, hanging still or streaming back in one of three drawings
        const hang = k < 0 ? [base[0] - 3 + i * 6, base[1] + 28 + i * 4] : [base[0] - 30 - i * 6 - k * 3, base[1] + 2 + i * 12 + [0, 5, -4][k]];
        const mid = at(base, hang, 0.5), bow = k < 0 ? 0 : [4, -4, 1][(k + i) % 3];
        IB.tube(ctx, [base, [mid[0], mid[1] + bow], hang], { w: 5, edge: 1.3, fill: tassel, smooth: true, seed: seed + sd + i * 3 + Math.max(0, k) });
      }
    };
    streamer(end(-sw), 80);
    IB.tube(ctx, [stemTop, [44, -162], end(-sw)], { w: 6, edge: lw * 0.8, fill: LIGHT, smooth: true, seed: seed + 74 });
    IB.ink(ctx, [end(-sw), [end(-sw)[0] - 12, end(-sw)[1] + 2]], { w: 9, color: C.charcoal, seed: seed + 75, taper: false });
    IB.tube(ctx, [stemTop, [44, -162], end(sw)], { w: 6, edge: lw * 0.8, fill: C.paper, smooth: true, seed: seed + 76 });
    IB.ink(ctx, [end(sw), [end(sw)[0] - 12, end(sw)[1] + 2]], { w: 9, color: C.charcoal, seed: seed + 77, taper: false });
    streamer(end(sw), 90);
    // a bell on the bar
    IB.ink(ctx, IB.ellipse(48, -170, 6.5, 6.5, 10, PI, 2 * PI), { closed: true, smooth: false, fill: C.paper, w: lw * 0.8, seed: seed + 78 });
    if (training) trainer(0, 0, 14, false);
    ctx.restore();
    return IB.kidBikeFit(place, crank, { s, dir, steer });
  };
  /* trainingWheel(ctx, at, opts) — a training wheel taken off and laid on the grass: the little wheel and its L bracket, `at` = [the wheel's centre x, the ground], tipped flat (rot, rad) so its rim is an ellipse. opts { s (1), rot (0.6), lw (2.2), seed }. */
  IB.trainingWheel = (ctx, [x, ground], o = {}) => {
    const { s = 1, rot = 0.6, lw = 2.2, seed = 3200 } = o, sq = Math.cos(rot);
    ctx.save(); ctx.translate(x, ground - 17 * s * sq); ctx.scale(s, s);
    IB.tube(ctx, [[4, -6 * sq], [32, -14 * sq], [52, -34 * sq]], { w: 6, edge: lw * 0.85, fill: C.paper, seed });
    IB.oval(ctx, 52, -34 * sq, 4, 4, { fill: C.ink, w: 0, n: 6 });   // the bolt hole
    IB.oval(ctx, 0, 0, 17, 17 * sq, { fill: C.paper, w: 4.5, seed: seed + 1, n: 14 });
    IB.oval(ctx, 0, 0, 3.5, 3.5 * sq, { fill: C.ink, w: 0, n: 6 });
    IB.shade(ctx, -20, 17 * sq - 6, 40, 8, { from: 'bottom', seed: seed + 2, alpha: 0.3 });
    ctx.restore();
  };
  /* spanner(ctx, at, opts) — an open-ended spanner lying on the grass, centred on `at`, turned by rot: a grey bar with a jaw at each end. opts { s (1 = 70 px long), rot, lw (2), seed }. */
  IB.spanner = (ctx, [x, y], o = {}) => {
    const { s = 1, rot = -0.2, lw = 2, seed = 3210 } = o;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    IB.ink(ctx, [[-26, -4], [26, -4], [26, 4], [-26, 4]], { closed: true, smooth: false, fill: GREY, w: lw, seed });
    for (const e of [-1, 1]) IB.ink(ctx, [[e * 24, -8], [e * 36, -10], [e * 40, -4], [e * 33, -3], [e * 33, 3], [e * 40, 4], [e * 36, 10], [e * 24, 8]], { closed: true, smooth: false, fill: GREY, w: lw, seed: seed + 2 + e });
    ctx.restore();
  };

  /* ---------- the kite ---------- */
  /* kite(ctx, at, opts) — a diamond kite seen flat, centred on the crossing of its spars `at`, turned by rot (0 = nose up): the sail in one colour, two spars, and when opts.torn a ragged split from the middle to the right edge with a corner folding forward (torn 1: the flap hangs open; 0.4: pinched shut), and when opts.taped paper strips across the split (true or 2: both; 1: the first). Its bowed tail hangs from the bottom point and streams along `trail` (rad, the direction the tail leaves in, world), waving with drawing k. opts { s (1: 150 px nose to tail point), rot, sail (C.yellow), torn, taped, trail (PI / 2: straight down), k (the drawing), slack (0..1, how much the tail waves: 1 limp, 0.3 streaming), tail (true), len (230: the tail's length at s 1), lw (2.6), seed }. Returns { nose, tail (the bottom point), tow (where the line ties on, the spars' crossing), end (the last point of the tail) }. */
  IB.kite = (ctx, [x, y], o = {}) => {
    const { s = 1, rot = 0, sail = C.yellow, torn = 0, taped = false, trail = PI / 2, k = 0, slack = 0.6, tail = true, len = 230, lw = 2.6, seed = 3300 } = o, strips = taped === true ? 2 : taped || 0;
    const P = ([px, py]) => { const c = Math.cos(rot), n = Math.sin(rot); return [x + (px * c - py * n) * s, y + (px * n + py * c) * s]; };
    const nose = [0, -52], right = [44, 0], bottom = [0, 98], left = [-44, 0];
    // the tail first: it is behind the sail
    const bp = P(bottom);
    let tailEnd = bp;
    if (tail) {
      const n = 14, L = len * s, pts = [];
      for (let i = 0; i <= n; i++) {
        const u = i / n, wave = Math.sin(u * 7 - k * 1.7) * (8 + 22 * u) * s * (0.35 + slack), a = trail + Math.sin(u * 3 - k * 0.9) * 0.12 * slack;
        pts.push([bp[0] + Math.cos(trail) * L * u - Math.sin(a) * wave, bp[1] + Math.sin(trail) * L * u + Math.cos(a) * wave]);
      }
      IB.ink(ctx, pts, { w: 1.8, seed: seed + 1 + (k % 3) });
      [0.25, 0.5, 0.75, 0.97].forEach((u, i) => {   // paper bows tied along it, each a bow tie across the tail
        const p = pts[Math.round(u * n)], q = pts[Math.max(0, Math.round(u * n) - 1)], a = Math.atan2(p[1] - q[1], p[0] - q[0]) + PI / 2 + Math.sin(k * 1.3 + i) * 0.3, r = 11 * s;
        const c = Math.cos(a), sn = Math.sin(a);
        IB.ink(ctx, [[p[0] + c * r, p[1] + sn * r], [p[0] + c * r * 0.3 - sn * 5 * s, p[1] + sn * r * 0.3 + c * 5 * s], [p[0] - c * r * 0.3 + sn * 5 * s, p[1] - sn * r * 0.3 - c * 5 * s], [p[0] - c * r, p[1] - sn * r], [p[0] - c * r * 0.3 - sn * 5 * s, p[1] - sn * r * 0.3 + c * 5 * s], [p[0] + c * r * 0.3 + sn * 5 * s, p[1] + sn * r * 0.3 - c * 5 * s]], { closed: true, smooth: false, fill: C.paper, w: lw * 0.6, seed: seed + 10 + i });
      });
      tailEnd = pts[n];
    }
    // the sail: whole, or split with its lower right corner folded forward
    const tear = [[0, 6], [10, 2], [18, 9], [27, 4], [35, 10], [44, 0]];
    if (torn > 0.05) {
      IB.ink(ctx, [nose, right, ...tear.slice().reverse(), bottom, left].map(P), { closed: true, smooth: false, fill: sail, w: lw, seed: seed + 20 });
      const lo = [right, [36, 28 + 26 * torn], [0, 98]];   // the flap below the split, dropped open by `torn`
      IB.ink(ctx, [...tear, ...lo.slice(1)].map(P), { closed: true, smooth: false, fill: sail, w: lw, seed: seed + 21 });
      if (torn > 0.5) IB.ink(ctx, [[0, 6], [22, 10 + 30 * torn], [36, 28 + 26 * torn], [27, 14]].map(P), { closed: true, smooth: false, fill: C.paper, w: lw * 0.8, seed: seed + 22 });   // the back of the flap showing where it folds forward
    } else IB.ink(ctx, [nose, right, bottom, left].map(P), { closed: true, smooth: false, fill: sail, w: lw, seed: seed + 20 });
    // spars: the spine and the cross spar, a little bowed
    IB.ink(ctx, [nose, [0, 0], bottom].map(P), { w: lw * 0.9, seed: seed + 23 });
    IB.ink(ctx, [left, [0, -6], right].map(P), { w: lw * 0.9, seed: seed + 24 });
    [[[26, -6], [30, 22]], [[6, -8], [8, 20]]].slice(0, strips).forEach(([a, b], i) => {   // strips of tape across the split, the outer one first
      const w = 7;
      IB.ink(ctx, [[a[0] - w, a[1]], [a[0] + w, a[1]], [b[0] + w, b[1]], [b[0] - w, b[1]]].map(P), { closed: true, smooth: false, fill: C.paper, w: lw * 0.6, seed: seed + 30 + i });
      IB.ink(ctx, [[a[0] - w + 3, a[1] + 8], [b[0] - w + 3, b[1] - 8]].map(P), { w: lw * 0.35, color: GREY, seed: seed + 34 + i });
    });
    IB.oval(ctx, ...P([0, 0]), 3.6 * s, 3.6 * s, { fill: C.ink, w: 0, n: 6 });
    return { nose: P(nose), tail: bp, tow: P([0, 0]), end: tailEnd };
  };
  /* kiteLine(ctx, from, to, opts) — the line from a hand to a kite: one thin ink curve that sags by `sag` px at its middle (0 taut) toward `down` (rad, PI / 2 straight down). opts { sag (30), w (1.7), seed }. Returns its middle. */
  IB.kiteLine = (ctx, a, b, o = {}) => {
    const { sag = 30, w = 1.7, seed = 3350, down = PI / 2 } = o, pts = [];
    for (let i = 0; i <= 12; i++) { const u = i / 12, bow = 4 * u * (1 - u) * sag; pts.push([lerp(a[0], b[0], u) + Math.cos(down) * bow, lerp(a[1], b[1], u) + Math.sin(down) * bow]); }
    IB.ink(ctx, pts, { w, seed });
    return pts[6];
  };
  /* gust(ctx, at, opts) — a gust of wind as a cartoon draws it: two or three long lines with a curl at the end, travelling along `a` (rad) with the drawing k (len px a drawing) and gone after five drawings. `at` is where it starts. opts { k, len (60), a (0), n (3), w (2.2), seed }. Draw nothing when k is out of 0-4. */
  IB.gust = (ctx, [x, y], o = {}) => {
    const { k = 0, len = 60, a = 0, n = 3, w = 2.2, seed = 3360 } = o;
    if (k < 0 || k > 4) return;
    const c = Math.cos(a), sn = Math.sin(a), head = k * len, L = [120, 170, 90][0] * (k < 2 ? 0.6 + k * 0.3 : k > 3 ? 0.6 : 1);
    for (let i = 0; i < n; i++) {
      const off = (i - (n - 1) / 2) * 26, lead = head + [0, 40, -30][i % 3], ln = L * [1, 1.25, 0.8][i % 3], pts = [];
      for (let j = 0; j <= 8; j++) { const u = j / 8, along = lead - ln * (1 - u), wob = Math.sin(u * 5 + i) * 4; pts.push([x + c * along - sn * (off + wob), y + sn * along + c * (off + wob)]); }
      if (i !== 1) { const e = pts[pts.length - 1]; for (let j = 1; j <= 5; j++) { const t = (j / 5) * PI * 1.4, r = 11; pts.push([e[0] + c * Math.sin(t) * r - sn * (r - Math.cos(t) * r) * -1, e[1] + sn * Math.sin(t) * r + c * (r - Math.cos(t) * r) * -1]); } }
      IB.ink(ctx, pts, { w, seed: seed + i * 3 + k });
    }
  };
  /* windGrass(ctx, at, opts) — a tuft of tall grass on the ground at `at`, its blades bent downwind by `bend` (0 still .. 1 flattened, + leans right), drawn again on each drawing k while the wind blows so it flickers. opts { bend, k, h (46), n (5), lw (2), seed }. */
  IB.windGrass = (ctx, [x, y], o = {}) => {
    const { bend = 0, k = 0, h = 46, n = 5, lw = 2, seed = 3380 } = o;
    for (let i = 0; i < n; i++) {
      const bx = x + (i - (n - 1) / 2) * 7, hh = h * (0.6 + ((i * 37) % 10) / 22), b = bend + (bend ? Math.sin(k * 1.9 + i * 1.3) * 0.12 : 0), lean = -0.25 + (i / (n - 1)) * 0.5 + b * 1.25;
      IB.ink(ctx, [[bx, y], [bx + Math.sin(lean * 0.5) * hh * 0.5, y - Math.cos(lean * 0.5) * hh * 0.5], [bx + Math.sin(lean) * hh, y - Math.cos(lean) * hh]], { w: lw, seed: seed + i + k * 7 });
    }
  };
  /* hillLine(ctx, x0, x1, y, opts) — the crest of far rolling hills behind a field: one long ink contour that rises and falls by `rise` px over x0..x1 about y, nothing filled. opts { rise (40), waves (2.2), w (2.4), seed }. */
  IB.hillLine = (ctx, x0, x1, y, o = {}) => {
    const { rise = 40, waves = 2.2, w = 2.4, seed = 3390 } = o, pts = [];
    for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push([lerp(x0, x1, u), y - rise * (0.5 + 0.5 * Math.sin(u * waves * PI + seed * 0.37)) * (0.7 + 0.3 * Math.sin(u * 9 + seed))]); }
    IB.ink(ctx, pts, { w, seed });
  };

  /* ---------- the postman's round ---------- */
  /* satchel(ctx, strap, at, opts) — a postman's leather satchel hung on a strap from `strap` (the far shoulder) with its top centre at `at` (on the near hip): a square bag in `fill` with a flap, a buckle and the corners of letters showing at its mouth. tip (rad) swings it about its top (pass a little of IB.figure's drag). opts { s (1: 74 x 60 px), fill (C.mustard), tip, letters (3: how many show), dir (1), lw (2.4), seed }. */
  IB.satchel = (ctx, strap, [x, y], o = {}) => {
    const { s = 1, fill = C.mustard, tip = 0, letters = 3, dir = 1, lw = 2.4, seed = 3400 } = o;
    IB.ink(ctx, [strap, [lerp(strap[0], x, 0.5) - 4 * dir, lerp(strap[1], y, 0.5)], [x - 26 * s * dir, y + 2 * s]], { w: 5.5 * s, color: C.charcoal, seed, taper: false });
    ctx.save(); ctx.translate(x, y); ctx.rotate(tip); ctx.scale(s * dir, s);
    for (let i = 0; i < letters; i++) IB.ink(ctx, [[-28 + i * 17, 6], [-30 + i * 17, -10 - (i % 2) * 6], [-8 + i * 17, -12 - (i % 2) * 6], [-6 + i * 17, 6]], { closed: true, smooth: false, fill: C.paper, w: lw * 0.75, seed: seed + 1 + i });
    IB.ink(ctx, [[-37, 0], [37, 0], [36, 56], [30, 62], [-30, 62], [-36, 56]], { closed: true, smooth: false, fill, w: lw, seed: seed + 5 });
    IB.ink(ctx, [[-38, -3], [38, -3], [37, 26], [26, 32], [-26, 32], [-37, 26]], { closed: true, smooth: false, fill, w: lw, seed: seed + 6 });   // the flap
    IB.ink(ctx, [[-4, 22], [4, 22], [4, 36], [-4, 36]], { closed: true, smooth: false, fill: C.charcoal, w: lw * 0.6, seed: seed + 7 });   // the buckle
    IB.ink(ctx, [[-34, 4], [34, 4]], { w: lw * 0.5, color: C.charcoal, seed: seed + 8 });   // stitching under the flap's fold
    IB.shade(ctx, -36, 46, 72, 16, { from: 'bottom', seed: seed + 9, alpha: 0.28 });
    ctx.restore();
  };
  /* letter(ctx, at, opts) — an envelope centred on `at`, turned by rot: a paper oblong with the back's V flap and a stamp in one corner. opts { s (1: 46 x 30 px), rot, stamp (a colour, C.sky; null for none), back (true: the flap side; false: the address side with three grey lines), lw (2), seed }. */
  IB.letter = (ctx, [x, y], o = {}) => {
    const { s = 1, rot = 0, stamp = C.sky, back = true, lw = 2, seed = 3420 } = o;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    IB.ink(ctx, IB.rect(-23, -15, 46, 30), { closed: true, smooth: false, fill: C.paper, w: lw, seed });
    if (back) IB.ink(ctx, [[-23, -15], [0, 3], [23, -15]], { w: lw * 0.7, smooth: false, seed: seed + 1 });
    else [[-14, -1, 10], [-14, 5, 14], [-14, 11, 8]].forEach(([lx, ly, l], i) => IB.seg(ctx, lx, ly, lx + l, ly, { w: lw * 0.6, color: GREY, seed: seed + 2 + i }));
    if (stamp && !back) IB.ink(ctx, IB.rect(11, -11, 9, 11), { closed: true, smooth: false, fill: stamp, w: lw * 0.6, seed: seed + 6 });
    ctx.restore();
  };
  /* mailbox(ctx, at, opts) — a household mailbox on a wooden post at a gate, `at` = [the post's foot, the floor]: a round-topped box in `fill` facing the street side-on with its door at the front (dir), a flag on the side that is up when there is mail, and a cap of snow in winter. opts { s (1: the box's top 190 px up), fill (C.paper), door (0 shut .. 1 dropped open), flag (true up, false down along the box, null: a box with no flag), snow (false), dir (1: the door faces right), lw (2.4), seed }. Returns the mouth { x, y } a letter goes in at. */
  IB.mailbox = (ctx, [x, floor], o = {}) => {
    const { s = 1, fill = C.paper, door = 0, flag = false, snow = false, dir = 1, lw = 2.4, seed = 3440 } = o;
    ctx.save(); ctx.translate(x, floor); ctx.scale(s * dir, s);
    IB.ink(ctx, IB.rect(-7, -150, 14, 150), { closed: true, smooth: false, fill: C.paper, w: lw, seed });
    IB.seg(ctx, -2, -140, -1, -20, { w: lw * 0.4, color: GREY, seed: seed + 1 });   // the post's grain
    IB.shade(ctx, -22, -10, 44, 10, { from: 'bottom', seed: seed + 2, alpha: 0.35 });
    // the box: a flat floor and a round roof, a seam where the roof meets the sides, a rim round the door end
    const roof = IB.ellipse(0, -176, 52, 28, 16, PI, 2 * PI);
    IB.ink(ctx, [[52, -150], ...roof.slice().reverse().map(([px, py]) => [px, py]), [-52, -150]].reverse(), { closed: true, fill, w: lw, seed: seed + 4 });
    IB.ink(ctx, [[-50, -164], [50, -164]], { w: lw * 0.45, color: GREY, seed: seed + 5 });
    // the door: shut, a rim on the front end; open, dropped forward on its hinge at the bottom, the mouth dark behind it
    const a = door * 1.4;
    if (door > 0.2) IB.ink(ctx, [[49, -152], [49, -170], [45, -194], [43, -198]], { w: lw * 3, color: C.charcoal, seed: seed + 7 });
    ctx.save(); ctx.translate(52, -150); ctx.rotate(a);
    IB.ink(ctx, [[0, 0], [0, -26], [-4, -44], [-8, -50], [-2, -51], [5, -44], [8, -26], [8, 0]], { closed: true, smooth: false, fill, w: lw, seed: seed + 8 });
    ctx.restore();
    // the flag on the near side, hinged at the back: up when there is mail to collect, down along the box when there is not
    if (flag != null) {
      ctx.save(); ctx.translate(-34, -162); ctx.rotate(flag ? 0 : PI / 2);
      IB.ink(ctx, [[-3, 4], [-3, -44], [22, -44], [22, -28], [3, -28], [3, 4]], { closed: true, smooth: false, fill: C.yellow, w: lw * 0.8, seed: seed + 3 });
      IB.oval(ctx, 0, 0, 3, 3, { fill: C.ink, w: 0, n: 6 });
      ctx.restore();
    }
    if (snow) IB.ink(ctx, [[-58, -170], [-50, -194], [-26, -208], [0, -212], [26, -208], [50, -194], [58, -172], [40, -184], [10, -190], [-28, -188]], { closed: true, fill: C.paper, w: lw * 0.9, seed: seed + 9 });
    ctx.restore();
    return { x: x + 50 * s * dir, y: floor - 172 * s };
  };
  /* picketFence(ctx, x0, x1, floor, opts) — a white picket fence in profile from x0 to x1 standing on the floor line: pointed pickets every `gap` px on two rails, with a gate (pickets on a Z brace, hung between two taller posts) over the stretch opts.gate = [gx0, gx1]. opts { h (120), gap (34), gate, snow (false: a line of snow on the rail and caps on the posts), lw (2.2), seed }. */
  IB.picketFence = (ctx, x0, x1, floor, o = {}) => {
    const { h = 120, gap = 34, gate = null, snow = false, lw = 2.2, seed = 3460 } = o;
    const inGate = (x) => gate && x > gate[0] - 6 && x < gate[1] + 6, rails = [floor - h * 0.3, floor - h * 0.72];
    const span = (a, b, sd) => { for (const ry of rails) IB.ink(ctx, IB.rect(a, ry - 5, b - a, 10), { closed: true, smooth: false, fill: C.paper, w: lw * 0.85, seed: sd + ry }); };
    if (gate) { span(x0, gate[0] - 8, seed); span(gate[1] + 8, x1, seed + 3); } else span(x0, x1, seed);
    let i = 0;
    for (let x = x0 + gap / 2; x < x1; x += gap, i++) {
      if (inGate(x) || inGate(x - 10) || inGate(x + 10)) continue;
      IB.ink(ctx, [[x - 9, floor], [x - 9, floor - h + 12], [x, floor - h], [x + 9, floor - h + 12], [x + 9, floor]], { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 10 + i });
    }
    if (gate) {
      const [ga, gb] = gate;
      for (const px of [ga - 8, gb + 8]) { IB.ink(ctx, IB.rect(px - 9, floor - h - 18, 18, h + 18), { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 200 + px }); IB.ink(ctx, IB.rect(px - 13, floor - h - 26, 26, 8), { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 201 + px }); }
      const n = Math.max(2, Math.round((gb - ga) / 30)), w = (gb - ga) / n;
      for (const ry of rails) IB.ink(ctx, IB.rect(ga + 2, ry - 5, gb - ga - 4, 10), { closed: true, smooth: false, fill: C.paper, w: lw * 0.85, seed: seed + 210 + ry });
      IB.ink(ctx, [[ga + 6, rails[0] + 3], [gb - 6, rails[1] - 3]], { w: lw * 2.2, color: C.ink, seed: seed + 215 });   // the brace
      IB.ink(ctx, [[ga + 6, rails[0] + 3], [gb - 6, rails[1] - 3]], { w: lw * 0.9, color: C.paper, seed: seed + 216, grain: 0 });
      for (let j = 0; j < n; j++) { const cx = ga + w * (j + 0.5); IB.ink(ctx, [[cx - 9, floor - 6], [cx - 9, floor - h + 6], [cx, floor - h - 4], [cx + 9, floor - h + 6], [cx + 9, floor - 6]], { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 220 + j }); }
    }
    if (snow) {
      IB.ink(ctx, [[x0, rails[1] - 5], [x0 + 20, rails[1] - 11], [(x0 + x1) / 2, rails[1] - 12], [x1 - 20, rails[1] - 10], [x1, rails[1] - 5]], { w: lw * 0.9, seed: seed + 300 });
      for (let x = x0 + gap / 2, j = 0; x < x1; x += gap, j++) if (!inGate(x) && !inGate(x - 10) && !inGate(x + 10)) IB.ink(ctx, [[x - 11, floor - h + 11], [x - 6, floor - h - 2], [x + 2, floor - h - 7], [x + 9, floor - h - 1], [x + 11, floor - h + 11]], { closed: true, fill: C.paper, w: lw * 0.8, seed: seed + 310 + j });
    }
  };

  /* ---------- the station ---------- */
  /* rails(ctx, x0, x1, y, opts) — the track beyond a platform's edge seen from the platform: the near rail's head as a thick line at y, the far rail 16 px higher and thinner, and the ends of sleepers under them every 60 px. opts { lw (2.4), seed }. */
  IB.rails = (ctx, x0, x1, y, o = {}) => {
    const { lw = 2.4, seed = 3500 } = o;
    for (let x = x0 + 20, i = 0; x < x1; x += 60, i++) IB.ink(ctx, [[x - 26, y + 4], [x + 26, y + 4], [x + 20, y - 18], [x - 20, y - 18]], { closed: true, smooth: false, fill: C.bg, w: lw * 0.5, seed: seed + i, grain: 0 });
    IB.ink(ctx, IB.rect(x0, y - 22, x1 - x0, 5), { closed: true, smooth: false, fill: GREY, w: lw * 0.6, seed: seed + 900 });
    IB.ink(ctx, IB.rect(x0, y - 7, x1 - x0, 8), { closed: true, smooth: false, fill: GREY, w: lw, seed: seed + 901 });
  };
  /* platformEdge(ctx, x0, x1, y, opts) — the far edge of the platform people stand on, seen from it, y being the edge's line: a yellow warning strip just this side of it (from y + 4 to y + 16) and a thin graphite gap beyond it where the platform drops to the rails. A train behind it is drawn first, its lower body hidden behind this edge's line, which is how a platform hides the wheels. opts { strip (C.yellow), lw (2.6), seed }. */
  IB.platformEdge = (ctx, x0, x1, y, o = {}) => {
    const { strip = C.yellow, lw = 2.6, seed = 3520 } = o;
    IB.ink(ctx, IB.rect(x0, y - 2, x1 - x0, 400), { closed: true, smooth: false, fill: IB.C.bg, w: 0, seed: seed + 2 });   // the platform's own floor, over whatever was behind the edge
    IB.shade(ctx, x0, y - 12, x1 - x0, 10, { from: 'bottom', seed: seed + 4, alpha: 0.3 });
    IB.ink(ctx, IB.rect(x0, y + 4, x1 - x0, 12), { closed: true, smooth: false, fill: strip, w: lw * 0.7, seed });
    IB.ink(ctx, [[x0, y], [x1, y]], { w: lw, seed: seed + 1, smooth: false });
  };
  /* shelter(ctx, at, opts) — a small waiting shelter on a country platform, `at` = [its centre, the floor]: two posts under a sloping roof whose eave overhangs the front, a glazed back screen (outline only, so what is behind shows through) and a timetable board on the left post. No bench: people wait standing. opts { w (380), h (330), roof (C.paper), lw (2.6), seed }. Returns { eave: [x, y] (the front end of the roof, where a clock bracket can hang), posts: [xl, xr] }. */
  IB.shelter = (ctx, [x, floor], o = {}) => {
    const { w = 380, h = 330, roof = C.paper, lw = 2.6, seed = 3540 } = o, xl = x - w / 2 + 16, xr = x + w / 2 - 16;
    // the back screen: three panes with a rail, behind the posts
    IB.ink(ctx, IB.rect(xl, floor - h + 30, xr - xl, h - 70), { closed: true, smooth: false, w: lw * 0.6, seed: seed + 1 });
    for (let i = 1; i < 3; i++) IB.seg(ctx, xl + ((xr - xl) * i) / 3, floor - h + 30, xl + ((xr - xl) * i) / 3, floor - 40, { w: lw * 0.6, seed: seed + 2 + i });
    [[0.12, 0.2], [0.45, 0.55]].forEach(([a, b], i) => IB.seg(ctx, xl + (xr - xl) * a, floor - h + 60 + i * 20, xl + (xr - xl) * b, floor - h + 110 + i * 20, { w: lw * 0.4, color: GREY, seed: seed + 6 + i }));   // glints on the glass
    for (const px of [xl, xr]) { IB.ink(ctx, IB.rect(px - 8, floor - h + 10, 16, h - 10), { closed: true, smooth: false, fill: C.charcoal, w: lw * 0.8, seed: seed + 10 + px }); IB.shade(ctx, px - 24, floor - 10, 48, 10, { from: 'bottom', seed: seed + 12 + px, alpha: 0.35 }); }
    // the timetable: a board of grey lines on the left post
    IB.ink(ctx, IB.rect(xl + 12, floor - 200, 64, 84), { closed: true, smooth: false, fill: C.paper, w: lw * 0.8, seed: seed + 20 });
    for (let i = 0; i < 5; i++) IB.seg(ctx, xl + 20, floor - 186 + i * 14, xl + 20 + [44, 30, 40, 26, 36][i], floor - 186 + i * 14, { w: lw * 0.5, color: GREY, seed: seed + 21 + i });
    // the roof: a slab sloping down to the front, its eave beyond the right post
    const eave = [xr + 46, floor - h + 4];
    IB.ink(ctx, [[xl - 40, floor - h - 30], [eave[0], eave[1] - 18], [eave[0], eave[1]], [xl - 40, floor - h - 12]], { closed: true, smooth: false, fill: roof, w: lw, seed: seed + 30 });
    IB.shade(ctx, xl - 20, floor - h - 10, xr - xl + 40, 26, { from: 'top', seed: seed + 31, alpha: 0.3 });
    return { eave, posts: [xl, xr] };
  };
  /* suitcase(ctx, handle, opts) — a traveller's suitcase hanging from (or set down under) its handle at `handle`: a box 110 x 78 px at s 1 in `fill` with rounded corners, a paper strap round it, corner caps, a clasp and the handle. rot tips it about the handle (it swings a little a drawing behind a walk). opts { s (1: for a person of h 340), fill (C.charcoal), rot (0), lw (2.4), seed }. Returns the bottom point of the case (where it meets the floor when set down: put the handle 92 x s above the floor). */
  IB.suitcase = (ctx, [x, y], o = {}) => {
    const { s = 1, fill = C.charcoal, rot = 0, lw = 2.4, seed = 3580 } = o;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const w = lw / s;
    IB.ink(ctx, [[-12, 14], [-12, 2], [-8, -2], [8, -2], [12, 2], [12, 14]], { w: w * 1.6, seed });   // the handle
    IB.ink(ctx, [[-55, 22], [-50, 14], [50, 14], [55, 22], [55, 86], [50, 92], [-50, 92], [-55, 86]], { closed: true, fill, w, seed: seed + 1 });
    for (const sx of [-26, 26]) IB.ink(ctx, IB.rect(sx - 5, 14, 10, 78), { closed: true, smooth: false, fill: C.paper, w: w * 0.6, seed: seed + 2 + sx });   // the straps
    for (const [cx, cy] of [[-50, 19], [50, 19], [-50, 87], [50, 87]]) IB.oval(ctx, cx, cy, 6, 6, { fill: C.paper, w: w * 0.6, n: 8, seed: seed + 6 + cx + cy });
    IB.ink(ctx, IB.rect(-6, 20, 12, 8), { closed: true, smooth: false, fill: C.paper, w: w * 0.6, seed: seed + 9 });   // the clasp
    ctx.restore();
    return [x - Math.sin(rot) * 92 * s, y + Math.cos(rot) * 92 * s];
  };
  /* platformClock(ctx, at, opts) — a round station clock hanging under a bracket, its face centred on `at`: a paper face in a dark rim, twelve ticks, an hour and a minute hand at `time` (hours, 7.75 = a quarter to eight; move it in whole minutes so the minute hand clicks). opts { r (36), time (7.75), bracket (the length of the arm it hangs from above the face, 46; 0 for none), lw (2.4), seed }. */
  IB.platformClock = (ctx, [x, y], o = {}) => {
    const { r = 36, time = 7.75, bracket = 46, lw = 2.4, seed = 3560 } = o;
    if (bracket) { IB.seg(ctx, x, y - r, x, y - r - bracket, { w: lw * 1.6, color: C.charcoal, seed }); IB.seg(ctx, x - 26, y - r - bracket, x + 26, y - r - bracket, { w: lw * 1.6, color: C.charcoal, seed: seed + 1 }); }
    IB.oval(ctx, x, y, r + 5, r + 5, { fill: C.charcoal, w: lw, seed: seed + 2, n: 20 });
    IB.oval(ctx, x, y, r, r, { fill: C.paper, w: lw * 0.6, seed: seed + 3, n: 20 });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI, l = i % 3 ? 0.12 : 0.22; IB.seg(ctx, x + Math.sin(a) * r * (0.86 - l), y - Math.cos(a) * r * (0.86 - l), x + Math.sin(a) * r * 0.86, y - Math.cos(a) * r * 0.86, { w: lw * (i % 3 ? 0.5 : 0.8), seed: seed + 4 + i }); }
    const ha = ((time % 12) / 12) * 2 * PI, ma = (time % 1) * 2 * PI;
    IB.seg(ctx, x, y, x + Math.sin(ha) * r * 0.5, y - Math.cos(ha) * r * 0.5, { w: lw * 1.4, seed: seed + 20 });
    IB.seg(ctx, x, y, x + Math.sin(ma) * r * 0.78, y - Math.cos(ma) * r * 0.78, { w: lw * 0.9, seed: seed + 21 });
    IB.oval(ctx, x, y, 3, 3, { fill: C.ink, w: 0, n: 6 });
  };
  /* railcar(ctx, at, opts) — a one-car country railcar in profile, `at` = [its middle, the rail top]: a paper body with rounded roof edges and a band of `band` below the windows, a cab at each end with a raked windscreen and a headlight, a row of windows, two pairs of sliding doors at `doors` (x about the middle) that open by `door` (0 shut .. 1 the leaves slid fully back) onto a grey vestibule, and two bogies whose wheels turn by `spin` (rad; turn them on ones, it is a machine). opts { len (1100), hgt (300), band (C.mint), doors ([-260, 260]), door (0), spin (0), lit (false: the headlight in yellow), s (1: every size above is at s 1; 2.1 makes its doorway tall enough for a person of h 350, the opening being 256 px at s 1), lw (2.8 on the stage whatever s), seed }. Returns { floor (the sill's y on the stage), doors: [the stage x of each doorway's middle] }. */
  IB.railcar = (ctx, [X, RAIL], o = {}) => {
    const { len = 1100, hgt = 300, band = C.mint, doors = [-260, 260], door = 0, spin = 0, lit = false, s = 1, seed = 3600 } = o, lw = o.lw == null ? 2.8 : o.lw / s, x = 0, rail = 0;   // drawn about its own middle at s 1, then scaled: opts.lw is the line on the stage
    ctx.save(); ctx.translate(X, RAIL); ctx.scale(s, s);
    const x0 = x - len / 2, x1 = x + len / 2, base = rail - 52, top = base - hgt, sill = base - 18, dw = 96;
    // bogies and wheels under the body
    [x0 + 150, x1 - 150].forEach((bx, i) => {
      IB.ink(ctx, IB.rect(bx - 90, base - 6, 180, 26), { closed: true, smooth: false, fill: C.charcoal, w: lw * 0.8, seed: seed + 1 + i });
      for (const wx of [bx - 56, bx + 56]) {
        IB.oval(ctx, wx, rail - 22, 22, 22, { fill: GREY, w: lw, seed: seed + 3 + wx, n: 14 });
        IB.seg(ctx, wx, rail - 22, wx + Math.cos(spin) * 15, rail - 22 + Math.sin(spin) * 15, { w: lw * 0.9, seed: seed + 5 + wx });
        IB.oval(ctx, wx, rail - 22, 4, 4, { fill: C.ink, w: 0, n: 6 });
      }
    });
    // the body: a long box with rounded roof edges and raked cab ends
    IB.ink(ctx, [[x0 + 10, base], [x0, base - 40], [x0 + 6, top + 120], [x0 + 40, top + 18], [x0 + 80, top], [x1 - 80, top], [x1 - 40, top + 18], [x1 - 6, top + 120], [x1, base - 40], [x1 - 10, base]], { closed: true, fill: C.paper, w: lw, seed: seed + 20 });
    IB.ink(ctx, IB.rect(x0 + 2, base - 86, len - 4, 26), { closed: true, smooth: false, fill: band, w: lw * 0.7, seed: seed + 21 });
    IB.seg(ctx, x0 + 60, top + 8, x1 - 60, top + 8, { w: lw * 0.5, color: GREY, seed: seed + 22 });   // the roof's seam
    // cab windscreens and headlights at both ends
    for (const e of [-1, 1]) {
      const ex = e < 0 ? x0 : x1, k = e;
      IB.ink(ctx, [[ex - k * 10, top + 118], [ex - k * 40, top + 30], [ex - k * 86, top + 30], [ex - k * 86, top + 118]], { closed: true, smooth: false, fill: LIGHT, w: lw * 0.8, seed: seed + 30 + e });
      IB.oval(ctx, ex - k * 22, base - 50, 9, 9, { fill: lit ? C.yellow : C.paper, w: lw * 0.8, seed: seed + 33 + e, n: 10 });
    }
    // the windows between the cabs and the doors
    const gaps = doors.map((d) => [x + d - dw / 2 - 12, x + d + dw / 2 + 12]), wins = [];
    for (let wx = x0 + 120; wx + 100 < x1 - 110; wx += 128) if (!gaps.some(([a, b]) => wx + 100 > a && wx < b)) wins.push(wx);
    wins.forEach((wx, i) => { IB.ink(ctx, IB.rect(wx, top + 34, 100, 84), { closed: true, smooth: false, fill: LIGHT, w: lw * 0.8, seed: seed + 40 + i }); IB.seg(ctx, wx + 12, top + 46, wx + 32, top + 70, { w: lw * 0.4, color: C.paper, seed: seed + 60 + i, grain: 0 }); });
    // the doors: the doorway, its vestibule, the two leaves slid back by `door`
    const out = doors.map((d, i) => {
      const cx = x + d, l = cx - dw / 2, r = cx + dw / 2, slide = (dw / 2) * MG.clamp(door);
      IB.ink(ctx, IB.rect(l, top + 26, dw, sill - top - 26), { closed: true, smooth: false, fill: door > 0.02 ? GREY : C.paper, w: lw * 0.8, seed: seed + 70 + i });
      if (door > 0.02) { IB.shade(ctx, l, top + 26, dw, 70, { from: 'top', seed: seed + 72 + i, alpha: 0.35 }); IB.seg(ctx, cx, top + 50, cx, sill - 30, { w: lw * 0.6, color: C.charcoal, seed: seed + 74 + i }); }   // a grab pole inside
      for (const sd of [-1, 1]) {
        const lx = sd < 0 ? l - slide : cx + slide, ww = dw / 2;
        if (door >= 0.98) continue;
        ctx.save(); IB.clipRect(ctx, [l, top, dw, sill - top + 2]);
        IB.ink(ctx, IB.rect(lx, top + 26, ww, sill - top - 26), { closed: true, smooth: false, fill: C.paper, w: lw * 0.8, seed: seed + 76 + i * 2 + sd });
        IB.ink(ctx, IB.rect(lx + 10, top + 42, ww - 20, 70), { closed: true, smooth: false, fill: LIGHT, w: lw * 0.6, seed: seed + 80 + i * 2 + sd });
        ctx.restore();
      }
      IB.ink(ctx, IB.rect(l - 6, sill, dw + 12, 8), { closed: true, smooth: false, fill: C.paper, w: lw * 0.8, seed: seed + 86 + i });   // the step
      return cx;
    });
    IB.shade(ctx, x0 + 20, base - 12, len - 40, 14, { from: 'bottom', seed: seed + 90, alpha: 0.25 });
    ctx.restore();
    return { floor: RAIL + sill * s, doors: out.map((cx) => X + cx * s) };
  };

  /* ---------- the seasons ---------- */
  // a branch skeleton shared by all four seasons: [from, to, thickness] in units of the tree's height about its foot (x right, y up as negative)
  const BOUGHS = [
    [[0, 0], [0.02, -0.46], 0.075], [[0.02, -0.46], [-0.2, -0.74], 0.042], [[0.02, -0.46], [0.22, -0.78], 0.044], [[0.02, -0.46], [0.05, -0.9], 0.04],
    [[-0.2, -0.74], [-0.34, -0.82], 0.02], [[-0.2, -0.74], [-0.18, -0.95], 0.02], [[0.22, -0.78], [0.38, -0.84], 0.02], [[0.22, -0.78], [0.25, -0.98], 0.02], [[0.05, -0.9], [-0.06, -1.02], 0.018], [[0.05, -0.9], [0.13, -1.04], 0.018],
    [[-0.1, -0.6], [-0.3, -0.62], 0.016], [[0.12, -0.64], [0.32, -0.66], 0.016],
  ];
  // where the crown's clumps sit (units of h), shared so the same tree keeps its shape through the year
  const CLUMPS = [[-0.28, -0.78, 0.13], [-0.12, -0.9, 0.14], [0.06, -0.98, 0.14], [0.24, -0.88, 0.13], [0.34, -0.74, 0.1], [-0.36, -0.64, 0.09], [0.0, -0.74, 0.15], [0.18, -0.66, 0.11], [-0.2, -0.6, 0.1]];
  // a scalloped cloud of foliage or blossom round c, rx x ry, its edge `bumps` round bulges: the outline of a clump, not a polygon
  const lobe = ([cx, cy], rx, ry, bumps, rot = 0) => { const pts = []; for (let j = 0; j < bumps * 6; j++) { const a = (j / (bumps * 6)) * 2 * PI + rot, b = 0.86 + 0.14 * Math.sqrt(Math.abs(Math.sin(((a - rot) * bumps) / 2))); pts.push([cx + Math.cos(a) * rx * b, cy + Math.sin(a) * ry * b]); } return pts; };
  /* seasonTree(ctx, at, opts) — one tree by a gate as it stands in each season, `at` = [the foot of its trunk, the floor]. The trunk and boughs are the same every season; what they carry changes:
       autumn  a thinning crown of mustard clumps with bare twigs showing through, a few leaves on the ground
       winter  bare boughs and twigs with snow lying along the tops of the flatter ones and in the fork
       spring  small lavender blossom clouds along the boughs, the twigs still showing
       summer  a full mint crown, graphite under it and a pool of shade on the ground
     opts { season ('summer'), h (520), lw (3), seed, shake (0 / 1 / 2: the crown's drawing when something brushes it; hold 0) }. Returns { crown: [x, y] (its middle), rx, ry }. */
  IB.seasonTree = (ctx, [x, floor], o = {}) => {
    const { season = 'summer', h = 520, lw = 3, seed = 3700, shake = 0 } = o, P = ([u, v]) => [x + u * h, floor + v * h];
    const sh = shake ? (shake === 1 ? 0.012 : -0.008) : 0, tip = (b) => P([b[0] + sh * (1 + b[1]), b[1]]);
    const crownPts = CLUMPS.map(([u, v, r]) => [u + sh * (1 + v), v, r]);
    if (season === 'summer') IB.shade(ctx, x - 0.42 * h, floor - 14, 0.84 * h, 16, { from: 'bottom', seed: seed + 1, alpha: 0.4 });
    // twigs first and the trunk last, so each thicker limb's end covers the roots of the thinner ones it forks into
    BOUGHS.slice().reverse().forEach(([a, b, t], j) => {
      if (season === 'summer' && t < 0.03) return;   // hidden in the full crown
      IB.tube(ctx, [P(a), tip(b)], { w: t * h, edge: lw * (t > 0.03 ? 1 : 0.8), fill: C.paper, seed: seed + 10 + j });
    });
    IB.shade(ctx, x - 0.08 * h, floor - 16, 0.16 * h, 16, { from: 'bottom', seed: seed + 2, alpha: 0.35 });
    if (season === 'winter') {   // snow lying along the tops of the flatter boughs, and a heap in the fork
      BOUGHS.forEach(([a, b, t], i) => {
        const A = P(a), B = tip(b), ang = Math.atan2(B[1] - A[1], B[0] - A[0]), flat = Math.abs(Math.cos(ang));
        if (i === 0 || flat < 0.45) return;
        const up = (t * h) / 2, pts = [];
        for (let k = 0; k <= 6; k++) { const u = 0.12 + (k / 6) * 0.82, m = at(A, B, u); pts.push([m[0], m[1] - up - (2 + 6 * Math.sin(u * PI)) * flat]); }
        for (let k = 6; k >= 0; k--) { const u = 0.12 + (k / 6) * 0.82, m = at(A, B, u); pts.push([m[0], m[1] - up * 0.3]); }
        IB.ink(ctx, pts, { closed: true, fill: C.paper, w: lw * 0.7, seed: seed + 40 + i });
      });
      const fk = P([0.02, -0.46]);
      IB.ink(ctx, lobe([fk[0], fk[1] - 0.014 * h], 0.045 * h, 0.02 * h, 3), { closed: true, fill: C.paper, w: lw * 0.8, seed: seed + 39 });
    }
    if (season === 'summer' || season === 'autumn') {
      const fill = season === 'summer' ? C.mint : C.mustard, keep = season === 'summer' ? crownPts : crownPts.filter((_, i) => i % 3 !== 1);
      keep.forEach(([u, v, r], i) => { const rr = r * h * (season === 'autumn' ? 0.82 : 1); IB.ink(ctx, lobe(P([u, v]), rr, rr * 0.8, 5 + (i % 3), i * 0.7), { closed: true, fill, w: lw, seed: seed + 60 + i }); });
      if (season === 'summer') keep.forEach(([u, v, r], i) => { if (v > -0.72) { const c = P([u, v]); IB.shade(ctx, c[0] - r * h * 0.7, c[1] + r * h * 0.15, r * h * 1.4, r * h * 0.55, { from: 'bottom', seed: seed + 80 + i, alpha: 0.28 }); } });
      if (season === 'autumn') BOUGHS.slice(4).forEach(([a, b, t], i) => IB.ink(ctx, [P(at(a, b, 0.55)), tip(b)], { w: lw * 0.9, seed: seed + 90 + i }));   // bare twigs through the gaps
    }
    if (season === 'spring') {
      crownPts.forEach(([u, v, r], i) => {
        const c = P([u, v]);
        for (let j = 0; j < 3; j++) {   // small blossom clouds along the twigs
          const bx = c[0] + Math.cos(j * 2.1 + i) * r * h * 0.5, by = c[1] + Math.sin(j * 2.1 + i) * r * h * 0.38, br = r * h * 0.34;
          IB.ink(ctx, lobe([bx, by], br, br * 0.82, 4, i + j), { closed: true, fill: C.lavender, w: lw * 0.75, seed: seed + 100 + i * 4 + j });
        }
      });
    }
    return { crown: P([0, -0.8]), rx: 0.42 * h, ry: 0.3 * h };
  };
  // where a falling thing is on drawing d: each one has its own start, speed and sway, and wraps round the box, so every drawing is the next step of the same fall
  const fall = (box, i, d, sp, sway, wind, seed) => {
    const [x0, y0, x1, y1] = box, w = x1 - x0, hh = y1 - y0, r = (k) => MG.hash(seed * 31 + i * 7 + k);
    const v = sp * (0.7 + 0.6 * r(1)), y = y0 + ((r(2) * hh + d * v) % hh), ph = r(3) * 2 * PI;
    const x = x0 + ((((r(4) * w + d * wind + Math.sin(d * 0.45 + ph) * sway) % w) + w) % w);
    return { x, y, ph, r };
  };
  /* leafFall(ctx, box, opts) — autumn leaves falling through the box [x0, y0, x1, y1], n of them, each on its own path: down `speed` px a drawing with a sway and a tumble, drifting with `wind`, wrapping round the box. d is the drawing (the twos frame count / 2): every drawing is the next step of the same fall, so it is a drawn thing on twos, never tweened. opts { d, n (10), speed (14), wind (4), fill (C.mustard), s (1: 22 px), lw (2), seed }. */
  IB.leafFall = (ctx, box, o = {}) => {
    const { d = 0, n = 10, speed = 14, wind = 4, fill = C.mustard, s = 1, lw = 2, seed = 3800 } = o;
    for (let i = 0; i < n; i++) {
      const p = fall(box, i, d, speed, 30, wind, seed), rot = p.ph + d * (0.5 + p.r(5) * 0.5), flip = Math.cos(d * 0.7 + p.ph), sc = s * (0.75 + p.r(6) * 0.5);
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(rot); ctx.scale(sc, sc * Math.max(0.25, Math.abs(flip)));
      IB.ink(ctx, [[-11, 0], [-5, -6], [3, -7], [11, 0], [3, 7], [-5, 6]], { closed: true, fill, w: lw / sc, seed: seed + 50 + i });
      IB.seg(ctx, -11, 0, 8, 0, { w: (lw * 0.6) / sc, seed: seed + 80 + i });
      ctx.restore();
    }
  };
  /* snowfall(ctx, box, opts) — snow falling through the box [x0, y0, x1, y1]: n flakes as small ink stars of three crossed strokes (they read on the grey stage where a white dot would not), each on its own slow path that sways and wraps round the box, the next step every drawing d (on twos). opts { d, n (40), speed (9), wind (2), s (1: 12 px across), lw (1.6), seed }. */
  IB.snowfall = (ctx, box, o = {}) => {
    const { d = 0, n = 40, speed = 9, wind = 2, s = 1, lw = 1.6, seed = 3850 } = o;
    for (let i = 0; i < n; i++) {
      const p = fall(box, i, d, speed, 14, wind, seed), r = 6 * s * (0.6 + p.r(7) * 0.7), a0 = p.ph + d * 0.2;
      for (let j = 0; j < 3; j++) { const a = a0 + (j * PI) / 3; IB.seg(ctx, p.x - Math.cos(a) * r, p.y - Math.sin(a) * r, p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, { w: lw, color: C.charcoal, seed: seed + i * 3 + j, grain: 0 }); }
    }
  };
  /* blossomFall(ctx, box, opts) — spring blossom petals drifting through the box [x0, y0, x1, y1]: n small notched petals in `fill` with an ink edge, turning as they fall slower and wider than leaves, the next step every drawing d (on twos). opts { d, n (14), speed (8), wind (6), fill (C.lavender), s (1: 14 px), lw (1.6), seed }. */
  IB.blossomFall = (ctx, box, o = {}) => {
    const { d = 0, n = 14, speed = 8, wind = 6, fill = C.lavender, s = 1, lw = 1.6, seed = 3900 } = o;
    for (let i = 0; i < n; i++) {
      const p = fall(box, i, d, speed, 40, wind, seed), rot = p.ph + d * 0.6, sc = s * (0.8 + p.r(8) * 0.4), sq = Math.max(0.3, Math.abs(Math.cos(d * 0.5 + p.ph)));
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(rot); ctx.scale(sc, sc * sq);
      IB.ink(ctx, [[-7, 0], [-3, -5], [4, -5], [7, -2], [5, 0], [7, 2], [4, 5], [-3, 5]], { closed: true, fill, w: lw / sc, seed: seed + 50 + i });
      ctx.restore();
    }
  };
  /* heatHaze(ctx, [x0, x1, y], opts) — the shimmer over a hot road: n short wavy graphite lines rising from the ground line y between x0 and x1, a new wave and a little higher every drawing d, each gone after six drawings and born again. opts { d, n (7), h (60: how far they rise), lw (1.8), seed }. */
  IB.heatHaze = (ctx, [x0, x1, y], o = {}) => {
    const { d = 0, n = 7, h = 60, lw = 1.8, seed = 3950 } = o;
    for (let i = 0; i < n; i++) {
      const age = (d + i * 2) % 6, x = x0 + ((i + 0.5) / n) * (x1 - x0) + Math.sin(i * 3.1) * 20, y0 = y - 10 - (age / 6) * h, pts = [];
      for (let j = 0; j <= 6; j++) pts.push([x + Math.sin(j * 1.4 + d * 0.9 + i) * 5, y0 - j * 6]);
      IB.ink(ctx, pts, { w: lw * (1 - age / 8), color: '#8a8a8a', seed: seed + i * 9 + d });
    }
  };
  /* hotSun(ctx, at, opts) — a summer sun high in the corner of a shot: a yellow disc in an ink rim and rays that lengthen and shorten between two drawings (alt 0 / 1). It is the one thing in the sky; the sky itself stays the stage colour. opts { r (46), alt, lw (2.6), seed }. */
  IB.hotSun = (ctx, [x, y], o = {}) => {
    const { r = 46, alt = 0, lw = 2.6, seed = 3970 } = o;
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI + alt * 0.13, l = (i % 2 ? 18 : 30) + alt * 8; IB.seg(ctx, x + Math.cos(a) * (r + 10), y + Math.sin(a) * (r + 10), x + Math.cos(a) * (r + 10 + l), y + Math.sin(a) * (r + 10 + l), { w: lw, seed: seed + i + alt * 20 }); }
    IB.oval(ctx, x, y, r, r, { fill: C.yellow, w: lw, seed: seed + 40, n: 18 });
  };
  /* groundCover(ctx, x0, x1, floor, opts) — what a season leaves on the ground between x0 and x1: 'leaves' (fallen leaves in `fill` lying flat), 'snow' (a drift whose top is an inked line `depth` px over the floor, paper below it), 'petals' (fallen petals). Draw it over the floor's smear and under the feet that walk on it. opts { kind ('leaves'), depth (22), fill, n (14), lw (2), seed }. */
  IB.groundCover = (ctx, x0, x1, floor, o = {}) => {
    const { kind = 'leaves', depth = 22, n = 14, lw = 2, seed = 3980 } = o;
    if (kind === 'snow') {
      const pts = [];
      for (let i = 0; i <= 20; i++) { const u = i / 20; pts.push([lerp(x0, x1, u), floor - depth * (0.75 + 0.25 * Math.sin(u * 11 + seed)) ]); }
      IB.ink(ctx, [...pts, [x1, floor + 6], [x0, floor + 6]], { closed: true, fill: C.paper, w: 0, seed });
      IB.ink(ctx, pts, { w: lw, seed: seed + 1 });
      return;
    }
    const fill = o.fill || (kind === 'petals' ? C.lavender : C.mustard);
    for (let i = 0; i < n; i++) {
      const r = (k) => MG.hash(seed * 17 + i * 5 + k), x = lerp(x0, x1, (i + r(1)) / n), y = floor - 2 - r(2) * 10, rot = (r(3) - 0.5) * 0.8, s = kind === 'petals' ? 0.6 : 0.9 + r(4) * 0.3;
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s * 0.45);
      IB.ink(ctx, kind === 'petals' ? [[-7, 0], [-3, -5], [4, -5], [7, 0], [4, 5], [-3, 5]] : [[-11, 0], [-5, -6], [3, -7], [11, 0], [3, 7], [-5, 6]], { closed: true, fill, w: lw / s, seed: seed + 20 + i });
      ctx.restore();
    }
  };
  /* sweatDrop(ctx, at, opts) — a bead of sweat on a hot day at `at` (the temple, from IB.folkHeadAt or the rig's headAt plus a little back and up), sliding down 7 px a drawing k and stretching, gone after drawing 4 and born again: a small paper drop with an ink edge and a highlight. opts { k, dir (1: the face looks right, the drop sits behind it), s (1: 14 px), lw (1.8), seed }. */
  IB.sweatDrop = (ctx, [x, y], o = {}) => {
    const { k = 0, dir = 1, s = 1, lw = 1.8, seed = 3995 } = o, n = ((k % 5) + 5) % 5, cy = y + n * 7 * s, st = 1 + n * 0.12;
    ctx.save(); ctx.translate(x - dir * 4 * s, cy); ctx.scale(s, s * st);
    IB.ink(ctx, [[0, -9], [4, -2], [5, 3], [2, 7], [-2, 7], [-5, 3], [-4, -2]], { closed: true, fill: C.paper, w: lw / s, seed: seed + n });
    IB.seg(ctx, -2, 0, -2, 3, { w: (lw * 0.7) / s, seed: seed + 6 });
    ctx.restore();
  };
  /* coldBreath(ctx, at, opts) — a puff of breath in the cold leaving a mouth at `at` and going `dir`: a small paper cloud inked round that grows and rises over drawings k 0-3 and is gone from k 4. opts { k, dir (1), s (1), lw (2), seed }. */
  IB.coldBreath = (ctx, [x, y], o = {}) => {
    const { k = 0, dir = 1, s = 1, lw = 2, seed = 3990 } = o;
    if (k < 0 || k > 3) return;
    const r = (8 + k * 5) * s, cx = x + dir * (14 + k * 12) * s, cy = y - k * 5 * s, pts = [];
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI, b = i % 2 ? 1 : 0.8; pts.push([cx + Math.cos(a) * r * b * 1.2, cy + Math.sin(a) * r * b * 0.8]); }
    IB.ink(ctx, pts, { closed: true, fill: C.paper, w: lw * (k === 3 ? 0.6 : 1), seed: seed + k, to: k === 3 ? 0.7 : 1 });
  };
})(window);
