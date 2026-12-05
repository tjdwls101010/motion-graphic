/* props/heroics.js — the effects and the set of a superhero team-up in the brush-pen look, for the team in cast/heroes.js: boot thruster flames and the jet trail they leave (IB.thrust, IB.jetTrail), a kite shield that is carried, thrown flat and spinning, and the sparks of its ricochet (IB.kiteShield, IB.ricochet), what a hard landing does to the ground (IB.groundCrack, IB.debris, IB.dustBurst, IB.shockRing, IB.skidMark), the speed lines of a dash or a fall (IB.speedLines), a city rooftop with its parapet edge, water tank and mast (IB.rooftop, IB.waterTower, IB.antenna), a street lamp that bends, a brick wall that chips and a camera drone (IB.streetLamp, IB.brickWall, IB.drone), the flyer's launch pad and suit-up gantry (IB.launchPad, IB.suitGantry), a cane and a shoulder bag for the city's people (IB.walkingCane, IB.toteBag), a giant robot and its heavy walk, a street kiosk and the trail of a run round something (IB.giantRobot, IB.robotPoints, IB.robotWalk, IB.kiosk, IB.whirlTrail), the training room's arm-wrestling table that cracks and splits and a punching bag (IB.armTable, IB.heavyBag), a broken overpass and a bus tipped off it (IB.overpass, IB.tippedBus, IB.busPoint). Effects stay inside the palette: flame and sparks are yellow round a paper core with an ink edge, smoke and dust are white puffs, never red. Effects are drawings: the scene re-rolls them every drawing (k) on twos. New, not measured: sizes are set against a hero of h 340. Needs ink.js, time.js, marks.js and props/traffic.js; adds to the global IB. */
(function (g) {
  const MG = g.MG, IB = g.IB, C = IB.C, PI = Math.PI;
  const GREY = '#d9d9d9', STONE = '#e6e2d6';
  const rot = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  const add = (p, q) => [p[0] + q[0], p[1] + q[1]];

  /* thrust(ctx, at, ang, opts) — a thruster flame from a nozzle at `at` blowing along ang (rad; PI / 2 straight down). opts.len its length and opts.w its width at the nozzle (px), k the drawing (re-roll it every drawing: the tongue's ragged edge and length change, ±14 %), lw the outline. A yellow tongue with a ragged tail in an ink edge round a paper core, and one or two loose licks past its tip. opts.floor (a y) stops a flame that reaches the ground there: it is cut at the floor and what is left of it splashes out both ways along it. len 0 draws nothing. */
  IB.thrust = (ctx, at, ang, o = {}) => {
    const { len = 120, w = 34, k = 0, lw = 2.6, seed = 1500 } = o;
    if (len <= 1) return;
    const r = MG.rng(seed + k * 31), L = len * (0.88 + r() * 0.26), P = (x, y) => add(at, rot([x, y], ang));
    const fl = o.floor, over = fl == null ? 0 : at[1] + Math.sin(ang) * L - fl;
    if (over > 0) {   // a flame on the ground: cut at the floor, the rest splashed sideways
      const sp = Math.min(over, L) * 0.8;
      for (const sd of [-1, 1]) IB.ink(ctx, [[at[0] + sd * w * 0.3, fl - 2], [at[0] + sd * (w * 0.6 + sp * 0.5), fl - w * 0.45], [at[0] + sd * (w * 0.6 + sp), fl - w * 0.12 - (r() * w * 0.2)], [at[0] + sd * (w * 0.5 + sp * 0.7), fl], [at[0], fl]], { closed: true, fill: C.yellow, w: lw, seed: seed + k + 40 + sd });
      ctx.save(); ctx.beginPath(); ctx.rect(at[0] - 2000, fl - 4000, 4000, 4000); ctx.clip();
      IB.thrust(ctx, at, ang, { ...o, floor: null });
      ctx.restore();
      return;
    }
    const jag = () => 0.75 + r() * 0.5;
    const outer = [[0, -w * 0.5], [L * 0.22, -w * 0.62 * jag()], [L * 0.48, -w * 0.42 * jag()], [L * 0.7, -w * 0.26 * jag()], [L * 0.84, -w * 0.12], [L, (r() - 0.5) * w * 0.3], [L * 0.8, w * 0.16], [L * 0.62, w * 0.34 * jag()], [L * 0.38, w * 0.5 * jag()], [L * 0.16, w * 0.6], [0, w * 0.5]];
    IB.ink(ctx, outer.map(([x, y]) => P(x, y)), { closed: true, fill: C.yellow, w: lw, seed: seed + k, wob: 0.6 });
    const core = [[0, -w * 0.3], [L * 0.2, -w * 0.32], [L * 0.42, -w * 0.16], [L * 0.52, 0], [L * 0.4, w * 0.16], [L * 0.18, w * 0.3], [0, w * 0.3]];
    IB.ink(ctx, core.map(([x, y]) => P(x, y)), { closed: true, fill: C.paper, w: 0, seed: seed + k + 5, wob: 0.4 });
    for (let i = 0; i < 1 + (k % 2); i++) {   // licks torn off past the tip
      const x = L * (1.06 + r() * 0.22), y = (r() - 0.5) * w * 0.6, s = w * (0.1 + r() * 0.08);
      IB.ink(ctx, [P(x - s * 1.6, y), P(x, y - s), P(x + s * 1.4, y), P(x, y + s)], { closed: true, fill: C.yellow, w: lw * 0.8, seed: seed + k + 9 + i });
    }
  };

  /* jetTrail(ctx, puffs, opts) — the white exhaust a thruster leaves hanging: puffs [{ x, y, age }] oldest first (age 0 just left the nozzle .. 1 gone), each growing from r0 to 2.4 x r0 as it ages, inked as one cloud with IB.billow. The scene keeps the puffs where they were blown (they do not follow the flyer) and ages them on twos. */
  IB.jetTrail = (ctx, puffs, o = {}) => {
    const { r0 = 16, lw = 2.4, seed = 1600 } = o;
    IB.billow(ctx, puffs.filter((p) => p.age < 1).map((p) => ({ x: p.x, y: p.y, r: r0 * (0.6 + 1.8 * p.age), age: p.age })), { lw, seed });
  };

  /* kiteShield(ctx, at, opts) — the shield-bearer's shield, an original design: a lavender kite (round shoulders, a point at the foot) with a white rim and a white hexagon nut in the middle. `at` is its centre, opts.s its height in px, rot its turn on screen, spin its turn about its own face (a thrown shield spins flat), tilt how much of its face shows (1 face on; 0.25 a shield flying flat seen from the side: the face squashes and the edge shows its thickness under it), lw the outline. whirl > 0 adds two arcs round a spinning shield, re-rolled with k. Returns the screen point of its rim nearest `toward` (when given), where a hand grips it. */
  const KITE = (() => { const p = []; for (let i = 0; i <= 8; i++) { const a = PI + (i / 8) * PI; p.push([Math.cos(a) * 0.42, -0.22 + Math.sin(a) * 0.3]); } p.push([0.36, 0.04], [0.16, 0.3], [0, 0.5], [-0.16, 0.3], [-0.36, 0.04]); return p; })();
  const HEX = Array.from({ length: 6 }, (_, i) => [Math.cos((i / 6) * 2 * PI + PI / 6) * 0.13, -0.06 + Math.sin((i / 6) * 2 * PI + PI / 6) * 0.13]);
  const HEXIN = HEX.map(([x, y]) => [x * 0.45, -0.06 + (y + 0.06) * 0.45]);
  IB.kiteShield = (ctx, at, o = {}) => {
    const { s = 140, rot: R = 0, spin = 0, tilt = 1, lw = 3, whirl = 0, k = 0, seed = 1700, fill = C.lavender } = o;
    const map = (pts, dy = 0) => pts.map((p) => { const q = rot(p, spin); return add(at, rot([q[0] * s, q[1] * s * tilt + dy], R)); });
    const thick = 0.045 * s * (1 - tilt);
    if (thick > 0.5) IB.ink(ctx, map(KITE, thick), { closed: true, fill, w: lw, seed: seed + 1 });   // the edge under a shield seen flat
    IB.ink(ctx, map(KITE), { closed: true, fill: C.paper, w: lw, seed });
    IB.ink(ctx, map(KITE.map(([x, y]) => [x * 0.8, (y - 0.03) * 0.8 + 0.01])), { closed: true, fill, w: lw * 0.7, seed: seed + 2 });
    IB.ink(ctx, map(HEX), { closed: true, fill: C.paper, w: lw * 0.75, seed: seed + 3, smooth: false });
    IB.ink(ctx, map(HEXIN), { closed: true, fill, w: lw * 0.6, seed: seed + 4, smooth: false });
    if (tilt > 0.6) IB.ink(ctx, map([[-0.3, -0.42], [-0.12, -0.49]]), { w: lw * 0.6, color: C.paper, seed: seed + 5 });   // a glint on the shoulder
    if (whirl > 0) for (let i = 0; i < 2; i++) {
      const a0 = spin + i * PI + (k % 3) * 0.4, pts = [];
      for (let j = 0; j <= 6; j++) { const a = a0 + j * 0.16 * whirl; pts.push([Math.cos(a) * 0.62, Math.sin(a) * 0.62]); }
      IB.ink(ctx, pts.map((p) => add(at, rot([p[0] * s, p[1] * s * tilt], R))), { w: lw * 0.8, seed: seed + 10 + i + k * 3 });
    }
    if (o.toward) { const pts = map(KITE); return pts.reduce((b, p) => (Math.hypot(p[0] - o.toward[0], p[1] - o.toward[1]) < Math.hypot(b[0] - o.toward[0], b[1] - o.toward[1]) ? p : b)); }
    return null;
  };

  /* ricochet(ctx, at, opts) — sparks where metal hits metal, at `at`, thrown out round the angle a (rad, the surface's normal: the side the hit came from) within ±spread. k is the drawing since the hit: 0 a paper star flash with yellow streaks, 1 the streaks further out and thinner and the star smaller, 2 a few yellow specks; from 3 nothing. s scales it (1: streaks 70-120 px). */
  IB.ricochet = (ctx, at, o = {}) => {
    const { a = -PI / 2, spread = 1.4, k = 0, s = 1, seed = 1800, lw = 2.6 } = o;
    if (k > 2) return;
    const r = MG.rng(seed);
    if (k < 2) {
      const R = (k ? 26 : 44) * s, star = [];
      for (let i = 0; i < 16; i++) { const t = (i / 16) * 2 * PI + 0.2, rr = i % 2 ? R * 0.36 : R * (0.8 + 0.4 * MG.hash(seed + k, i)); star.push(add(at, [Math.cos(t) * rr, Math.sin(t) * rr])); }
      IB.ink(ctx, star, { closed: true, smooth: false, fill: k ? C.yellow : C.paper, w: lw, seed: seed + 1 + k });
    }
    for (let i = 0; i < 7; i++) {
      const t = a + (r() * 2 - 1) * spread, d0 = (k === 0 ? 40 : k === 1 ? 86 : 150) * s * (0.8 + r() * 0.4), len = (k === 0 ? 70 : k === 1 ? 64 : 10) * s * (0.7 + r() * 0.6);
      const p0 = add(at, [Math.cos(t) * d0, Math.sin(t) * d0]), p1 = add(at, [Math.cos(t) * (d0 + len), Math.sin(t) * (d0 + len) + (k === 2 ? 30 * s : k * 14 * s)]);
      if (k === 2) { if (i % 2) IB.oval(ctx, p1[0], p1[1], 5 * s, 5 * s, { fill: C.yellow, w: lw * 0.6, seed: seed + 20 + i, n: 6 }); continue; }
      IB.tube(ctx, [p0, p1], { w: (k ? 6 : 9) * s, edge: lw * 0.7, fill: C.yellow, seed: seed + 30 + i + k * 9 });
    }
  };

  /* groundCrack(ctx, at, opts) — the floor where something hit it hard, at `at` = [x, the floor line], seen a little from above: a shallow crater (an ink ellipse half w wide, graphite in its back half), jagged cracks running out along the floor and two or three slabs of the floor tipped up round its rim. k (0..1) is how far the cracks have run (0.4, 0.8, 1 on the three drawings after the hit, then hold). Draw it under the feet that made it. */
  IB.groundCrack = (ctx, [x, y], o = {}) => {
    const { w = 150, k = 1, lw = 3, seed = 1900, sy = 0.2, slabs = 3 } = o, r = MG.rng(seed);
    if (k <= 0) return;
    const cr = w * 0.42 * Math.min(1, k * 1.6);
    IB.ink(ctx, IB.ellipse(x, y + 2, cr, cr * sy * 1.3, 18), { closed: true, fill: GREY, w: lw, seed: seed + 1 });
    ctx.save(); ctx.beginPath(); ctx.ellipse(x, y + 2, cr, cr * sy * 1.3, 0, 0, 2 * PI); ctx.clip();
    IB.shade(ctx, x - cr, y + 2 - cr * sy * 1.3, cr * 2, cr * sy * 2, { from: 'top', alpha: 0.7, seed: seed + 2 });
    ctx.restore();
    for (let i = 0; i < 9; i++) {   // cracks: zig-zags out along the floor plane, longer to the sides than toward and away from the lens
      const t = (i / 9) * 2 * PI + r() * 0.4, reach = w * (0.75 + r() * 0.55) * k, pts = [];
      for (let j = 0; j <= 4; j++) { const d = cr * 0.9 + (reach - cr * 0.9) * (j / 4), jt = t + (j ? (r() - 0.5) * 0.35 : 0); pts.push([x + Math.cos(jt) * d, y + 2 + Math.sin(jt) * d * sy]); }
      if (reach > cr) IB.ink(ctx, pts, { w: lw * (0.9 - 0.15 * (i % 3)), smooth: false, seed: seed + 10 + i });
    }
    for (let i = 0; i < slabs; i++) {   // tipped-up slabs on the rim
      const t = (i + 0.5) / slabs * PI + PI + (r() - 0.5) * 0.4, cx = x + Math.cos(t) * cr * 1.05, cy = y + 2 + Math.sin(t) * cr * sy * 1.3, sw = w * (0.16 + r() * 0.08), up = sw * (0.4 + r() * 0.4) * Math.min(1, k * 1.5), tip = Math.cos(t) > 0 ? 1 : -1;
      IB.ink(ctx, [[cx - sw * 0.5, cy], [cx - sw * 0.5 + tip * 4, cy - up * (tip > 0 ? 0.4 : 1)], [cx + sw * 0.5 + tip * 4, cy - up * (tip > 0 ? 1 : 0.4)], [cx + sw * 0.5, cy]], { closed: true, smooth: false, fill: STONE, w: lw * 0.85, seed: seed + 30 + i });
    }
  };

  /* debris(ctx, at, dt, opts) — chunks of floor or wall thrown from `at` dt s ago (pass the drawing time: IB.twos(t) - hit): n stones launched up and out (speed v px/s, within ±spread of straight up, or round opts.a), falling under g px/s² onto the floor line (opts.floor, the y of `at` by default), where they stay; each turns as it flies. Before dt 0 nothing. s scales the stones (1: 10-24 px). */
  IB.debris = (ctx, at, dt, o = {}) => {
    const { n = 9, v = 900, spread = 1.1, a = -PI / 2, g: G = 2600, floor = at[1], s = 1, lw = 2.4, seed = 2000, fill = STONE } = o;
    if (dt < 0) return;
    const r = MG.rng(seed);
    for (let i = 0; i < n; i++) {
      const t = a + (r() * 2 - 1) * spread, sp = v * (0.45 + r() * 0.6), vx = Math.cos(t) * sp, vy = Math.sin(t) * sp, size = (10 + r() * 14) * s, spin = (r() - 0.5) * 14;
      const land = (-vy + Math.sqrt(vy * vy + 2 * G * Math.max(0, floor - at[1] - size * 0.3))) / G, tt = Math.min(dt, land);   // stops where it lands
      const x = at[0] + vx * tt, y = Math.min(floor - size * 0.3, at[1] + vy * tt + 0.5 * G * tt * tt), turn = spin * tt;
      const pts = []; for (let j = 0; j < 5; j++) { const q = (j / 5) * 2 * PI + MG.hash(seed + i, j) * 0.9; pts.push(add([x, y], rot([Math.cos(q) * size * (0.6 + 0.5 * MG.hash(seed + i, j + 9)), Math.sin(q) * size * 0.7], turn))); }
      IB.ink(ctx, pts, { closed: true, smooth: false, fill: i % 3 ? fill : GREY, w: lw, seed: seed + 5 + i });
    }
  };

  /* dustBurst(ctx, at, dt, opts) — a bank of dust rolling out along the floor from `at` = [x, floor] dt s ago (a landing, a lift-off, the end of a skid): on each side (opts.side: 0 both, 1 right, -1 left) one IB.billow cloud whose front runs out to w px on an ease-out, its puffs never further apart than half their radius so the cloud is one outline with graphite under it, the near end (the oldest dust) fraying first and the whole bank gone after life s. r0 is the puff size at the source; puffs grow to 1.8 x and swell toward the front, and a second, smaller row rides on the first so the bank is a mound, not a string. */
  IB.dustBurst = (ctx, [x, y], dt, o = {}) => {
    const { w = 260, life = 0.9, side = 0, r0 = 26, lw = 2.4, seed = 2100 } = o;
    if (dt < 0 || dt >= life) return;
    const u = dt / life, out = 1 - Math.pow(1 - Math.min(1, u * 1.6), 2), front = w * (0.2 + 0.8 * out);
    for (const sd of side ? [side] : [-1, 1]) {
      const puffs = [];
      let d = w * 0.06, i = 0;
      while (d < front && i < 40) {
        const f = d / Math.max(1, front), r = r0 * (0.75 + 0.55 * f) * (1 + 0.8 * u), age = Math.min(0.97, u * (1.15 - 0.55 * f));
        puffs.push({ x: x + sd * d, y: y - r * 0.72 - 4 * u * (1 - f), r, age });
        if (i % 2 === 1 && f > 0.25) puffs.push({ x: x + sd * (d - r * 0.3), y: y - r * 1.35, r: r * 0.62, age: Math.min(0.97, age + 0.1) });   // the top of the mound
        d += r * 0.5; i++;
      }
      IB.billow(ctx, puffs.sort((a, b) => b.age - a.age), { lw, seed: seed + (sd > 0 ? 0 : 50) });
    }
  };

  /* shockRing(ctx, at, opts) — the ring a blow pushes out: an ink ellipse of radius r (squashed by sy: 0.22 for a ring on the floor, 1 in the air), broken into three arcs that turn with k, and short ticks outside it. Draw two or three drawings with r growing (k 0, 1, 2). */
  IB.shockRing = (ctx, [x, y], o = {}) => {
    const { r = 120, sy = 1, k = 0, lw = 3, seed = 2200, color = C.ink } = o;
    for (let i = 0; i < 3; i++) {
      const a0 = (i / 3) * 2 * PI + k * 0.5 + 0.3, a1 = a0 + 2 * PI / 3 - 0.45;
      IB.ink(ctx, IB.ellipse(x, y, r, r * sy, 10, a0, a1), { w: lw * (1 - k * 0.18), seed: seed + i + k * 5, color });
    }
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI + 0.2 + k * 0.3, r1 = r * 1.12, r2 = r * (1.24 + 0.06 * (i % 2)); IB.seg(ctx, x + Math.cos(a) * r1, y + Math.sin(a) * r1 * sy, x + Math.cos(a) * r2, y + Math.sin(a) * r2 * sy, { w: lw * 0.8, seed: seed + 20 + i + k * 9, color }); }
  };

  /* skidMark(ctx, [x0, x1], floor, opts) — what a skid leaves on the floor between x0 and x1: two graphite streaks that thicken toward the end where the feet stopped (x1), and a few flecks. */
  IB.skidMark = (ctx, [x0, x1], y, o = {}) => {
    const { seed = 2300, w = 9 } = o, dir = Math.sign(x1 - x0) || 1;
    for (let i = 0; i < 2; i++) {
      const yy = y - 4 + i * 7, pts = [];
      for (let j = 0; j <= 8; j++) pts.push([x0 + (x1 - x0) * (j / 8), yy + Math.sin(j * 1.7 + i) * 1.2]);
      IB.smudge(ctx, pts, { w: w * (i ? 0.7 : 1), dw: 2, dy: 1.5, seed: seed + i, color: 'rgba(40, 40, 40, 0.22)' });
    }
    const r = MG.rng(seed + 9);
    for (let i = 0; i < 6; i++) { const fx = x1 - dir * r() * Math.abs(x1 - x0) * 0.3, fy = y - 2 + r() * 8; IB.seg(ctx, fx, fy, fx - dir * (8 + r() * 14), fy, { w: 2, seed: seed + 20 + i }); }
  };

  /* speedLines(ctx, at, ang, opts) — n straight lines trailing behind something that moves fast along ang (rad), centred on `at` across a band `spread` px wide, each len px with some longer and shorter; re-roll them with k every drawing. color for lines in a hero's colour; w their width. */
  IB.speedLines = (ctx, at, ang, o = {}) => {
    const { n = 6, len = 220, spread = 160, gap = 30, k = 0, w = 2.6, color = C.ink, seed = 2400 } = o, r = MG.rng(seed + k * 13);
    const back = [-Math.cos(ang), -Math.sin(ang)], side = [-Math.sin(ang), Math.cos(ang)];
    for (let i = 0; i < n; i++) {
      const off = ((i + 0.5) / n - 0.5) * spread + (r() - 0.5) * spread * 0.15, d0 = gap + r() * len * 0.3, L = len * (0.5 + r() * 0.6);
      const p0 = [at[0] + side[0] * off + back[0] * d0, at[1] + side[1] * off + back[1] * d0];
      IB.seg(ctx, p0[0], p0[1], p0[0] + back[0] * L, p0[1] + back[1] * L, { w, color, seed: seed + i + k * 7 });
    }
  };

  /* ---------- the set ---------- */

  /* rooftop(ctx, [x0, edge], floor, opts) — the top of a city block seen from the side, the roof running from x0 to its corner at `edge` (the drop is to the right of it; opts.side -1 puts the drop on the left): under the floor line a cornice band and the tops of a row of windows (pattern on part of the run only, the rest left white), the building's corner running down off the frame, a parapet on the roof at the corner (opts.parapet: its height, 0 for none) and far below and behind the edge the tops of three distant towers in thin line. The roof itself is the chalk smear under the feet. */
  IB.rooftop = (ctx, [x0, edge], y, o = {}) => {
    const { parapet = 96, side = 1, lw = 3, seed = 2500, far = true } = o, d = side, X = (u) => (d > 0 ? u : 2 * edge - u);
    if (far) [[150, -40, 70], [330, 50, 60], [520, -130, 95]].forEach(([dx, top, wd], i) => {   // distant towers behind the drop, in thin line
      const bx = edge + d * dx;
      IB.ink(ctx, [[bx - wd / 2, y + 700], [bx - wd / 2, y + top], [bx + wd / 2, y + top], [bx + wd / 2, y + 700]], { smooth: false, w: 1.6, seed: seed + 60 + i });
      for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) IB.box(ctx, bx - wd / 2 + 12 + c * (wd / 2 - 6), y + top + 18 + r * 34, wd / 2 - 24, 16, { w: 1.2, seed: seed + 70 + i * 10 + r * 2 + c });
    });
    const a = Math.min(x0, X(x0)), b = Math.max(x0, X(x0));
    const L = Math.min(a, edge), R = Math.max(b, edge);
    IB.box(ctx, L, y + 4, R - L, 26, { fill: C.bg, w: lw, seed: seed + 1 });   // cornice
    IB.seg(ctx, L, y + 42, R, y + 42, { w: lw * 0.6, seed: seed + 2 });
    IB.seg(ctx, edge, y + 30, edge, y + 900, { w: lw, seed: seed + 3 });   // the corner, down off the frame
    for (let i = 0; i < 40; i++) {   // the tops of the top floor's windows, on the stretch near the corner
      const wx = edge - d * (90 + i * 150);
      if ((wx - L) * (R - wx) < 0 || i % 5 === 3) continue;
      IB.ink(ctx, [[wx - 38, y + 220], [wx - 38, y + 92], [wx + 38, y + 92], [wx + 38, y + 220]], { smooth: false, w: lw * 0.7, seed: seed + 10 + i });
      IB.seg(ctx, wx, y + 92, wx, y + 200, { w: lw * 0.45, seed: seed + 30 + i });
    }
    if (parapet > 0) {
      const px = edge - d * 22;
      IB.box(ctx, px - 22, y - parapet, 44, parapet, { fill: C.bg, w: lw, seed: seed + 4 });
      IB.box(ctx, px - 30, y - parapet - 14, 60, 16, { fill: C.paper, w: lw, seed: seed + 5 });   // coping
      IB.shade(ctx, px - 22, y - 26, 44, 26, { from: 'bottom', alpha: 0.4, seed: seed + 6 });
    }
    return { top: [edge - d * 22, y - parapet - 14], lip: [edge, y] };
  };

  /* waterTower(ctx, [x, floor], opts) — the timber water tank on a city roof: four steel legs (two seen) with cross braces, a stave barrel with two iron hoops, a cone roof with a finial. opts.h its height (px). White fills, graphite under the barrel. */
  IB.waterTower = (ctx, [x, y], o = {}) => {
    const { h = 520, lw = 3, seed = 2600 } = o, k = h / 520, bw = 120 * k, by = y - 200 * k, bt = by - 210 * k;
    for (const s of [-1, 1]) IB.seg(ctx, x + s * bw * 0.8, y, x + s * bw * 0.7, by, { w: lw * 1.3, seed: seed + s });
    IB.seg(ctx, x - bw * 0.78, y - 10, x + bw * 0.72, by + 8, { w: lw * 0.8, seed: seed + 3 });
    IB.seg(ctx, x + bw * 0.78, y - 10, x - bw * 0.72, by + 8, { w: lw * 0.8, seed: seed + 4 });
    IB.seg(ctx, x - bw * 0.8, by + 4, x + bw * 0.8, by + 4, { w: lw * 1.2, seed: seed + 5 });
    IB.box(ctx, x - bw, bt, bw * 2, by - bt, { fill: C.bg, w: lw, seed: seed + 6 });
    for (let i = 1; i < 6; i++) IB.seg(ctx, x - bw + (i * bw) / 3, bt + 8, x - bw + (i * bw) / 3, by - 8, { w: lw * 0.4, seed: seed + 10 + i });
    for (const f of [0.28, 0.72]) IB.seg(ctx, x - bw - 3, bt + (by - bt) * f, x + bw + 3, bt + (by - bt) * f, { w: lw * 1.1, seed: seed + 20 + f * 10 });
    IB.ink(ctx, [[x - bw - 12, bt + 4], [x, bt - 110 * k], [x + bw + 12, bt + 4]], { closed: true, smooth: false, fill: C.bg, w: lw, seed: seed + 30 });
    IB.oval(ctx, x, bt - 116 * k, 7 * k, 7 * k, { fill: C.bg, w: lw * 0.8, seed: seed + 31, n: 8 });
    IB.shade(ctx, x - bw, by - 40 * k, bw * 2, 40 * k, { from: 'bottom', alpha: 0.45, seed: seed + 32 });
  };

  /* antenna(ctx, [x, floor], opts) — a lattice mast on a box: two rails narrowing up, zig-zag bracing, a small dish, and a light at the top (yellow when opts.blink is 1, white when 0). */
  IB.antenna = (ctx, [x, y], o = {}) => {
    const { h = 560, lw = 2.6, blink = 0, seed = 2700 } = o, top = y - h;
    IB.box(ctx, x - 50, y - 70, 100, 70, { fill: C.bg, w: lw * 1.1, seed: seed + 1 });
    IB.seg(ctx, x - 26, y - 70, x - 4, top, { w: lw, seed: seed + 2 });
    IB.seg(ctx, x + 26, y - 70, x + 4, top, { w: lw, seed: seed + 3 });
    for (let i = 0; i < 9; i++) { const u0 = i / 9, u1 = (i + 1) / 9, w0 = 26 - 22 * u0, w1 = 26 - 22 * u1, y0 = y - 70 - (h - 70) * u0, y1 = y - 70 - (h - 70) * u1, s = i % 2 ? 1 : -1; IB.seg(ctx, x - s * w0, y0, x + s * w1, y1, { w: lw * 0.55, seed: seed + 10 + i }); }
    IB.ink(ctx, [[x + 8, top + 150], [x + 34, top + 128], [x + 40, top + 176]], { closed: true, fill: C.bg, w: lw * 0.9, seed: seed + 20 });
    IB.seg(ctx, x, top, x, top - 34, { w: lw * 0.8, seed: seed + 21 });
    IB.oval(ctx, x, top - 40, 9, 9, { fill: blink ? C.yellow : C.paper, w: lw * 0.8, seed: seed + 22, n: 8 });
    if (blink) IB.burst(ctx, [x, top - 40], { n: 6, a0: 0, da: PI / 3, r0: 16, r1: 28, w: 2, seed: seed + 23 });
  };

  /* streetLamp(ctx, [x, ground], opts) — a plain street lamp: a grey pole on a foot, a curved arm and a flat lamp head. opts.h its height; bend (rad) tips the pole above the dent at hitAt (a height on the pole, 0..1) where something struck it (a crimp is drawn there once bend is not 0); lit 1 lights the lamp yellow; flip -1 points its arm to the left. Returns the pole's point at hitAt height, before the bend. */
  IB.streetLamp = (ctx, [x, y], o = {}) => {
    const { h = 600, bend = 0, hitAt = 0.55, lit = 0, lw = 3, seed = 2800, flip = 1 } = o, F = flip, hy = y - h * hitAt, P = (p) => (bend ? add([x, hy], rot([p[0] - x, p[1] - hy], bend)) : p);
    IB.box(ctx, x - 22, y - 36, 44, 36, { fill: GREY, w: lw, seed: seed + 1 });
    IB.tube(ctx, [[x, y - 34], [x, hy]], { w: 18, edge: lw, fill: GREY, seed: seed + 2 });
    const top = y - h, arm = [[x, hy], [x, top + 30], [x + F * 10, top], [x + F * 50, top - 8], [x + F * 110, top - 4]].map(P);
    IB.tube(ctx, arm, { w: 14, edge: lw, fill: GREY, seed: seed + 3, smooth: true });
    const head = [[x + F * 84, top - 12], [x + F * 168, top - 4], [x + F * 160, top + 14], [x + F * 92, top + 12]].map(P);
    IB.ink(ctx, head, { closed: true, smooth: false, fill: GREY, w: lw, seed: seed + 4 });
    IB.ink(ctx, [[x + F * 98, top + 12], [x + F * 156, top + 14], [x + F * 140, top + 26], [x + F * 108, top + 24]].map(P), { closed: true, smooth: false, fill: lit ? C.yellow : C.paper, w: lw * 0.8, seed: seed + 5 });
    if (bend) { const cs = bend < 0 ? -1 : 1; IB.ink(ctx, [[x - 10 * cs, hy - 8], [x + 4 * cs, hy], [x - 8 * cs, hy + 8]], { w: lw * 0.8, seed: seed + 6 }); }   // the crimp, on the side the pole folds away from
    return [x, hy];
  };

  /* brickWall(ctx, [x0, x1], [top, ground], opts) — a free-standing brick wall: white face, a coping along the top, brick courses drawn on part of the face only (opts.pattern: the fraction of the width, from the left). chip [x, y] knocks a dent into the face there (a grey hole with cracks), chipK (0..1) how far its cracks have run. */
  IB.brickWall = (ctx, [x0, x1], [top, y], o = {}) => {
    const { lw = 3, seed = 2900, pattern = 0.55, chip = null, chipK = 1 } = o;
    IB.box(ctx, x0, top, x1 - x0, y - top, { fill: C.bg, w: lw, seed: seed + 1 });
    IB.box(ctx, x0 - 10, top - 18, x1 - x0 + 20, 20, { fill: C.paper, w: lw, seed: seed + 2 });
    const ch = 30, rows = Math.floor((y - top) / ch), xr = x0 + (x1 - x0) * pattern;
    for (let i = 1; i < rows; i++) {
      const yy = top + i * ch, span = xr - x0 - (i % 3) * 40;
      if (span <= 0) continue;
      IB.seg(ctx, x0 + 4, yy, x0 + span, yy, { w: lw * 0.45, seed: seed + 10 + i });
      for (let bx = x0 + (i % 2 ? 40 : 80); bx < x0 + span - 20; bx += 80) IB.seg(ctx, bx, yy - ch + 2, bx, yy - 2, { w: lw * 0.4, seed: seed + 100 + i * 20 + bx % 17 });
    }
    IB.shade(ctx, x0, y - 30, x1 - x0, 30, { from: 'bottom', alpha: 0.4, seed: seed + 3 });
    if (chip) {
      const [cx, cy] = chip, r = MG.rng(seed + 5);
      IB.ink(ctx, [[cx - 22, cy - 10], [cx - 6, cy - 24], [cx + 18, cy - 16], [cx + 24, cy + 6], [cx + 4, cy + 22], [cx - 18, cy + 14]], { closed: true, smooth: false, fill: GREY, w: lw, seed: seed + 6 });
      IB.shade(ctx, cx - 22, cy - 24, 46, 24, { from: 'top', alpha: 0.6, seed: seed + 7 });
      for (let i = 0; i < 6; i++) { const t = (i / 6) * 2 * PI + r() * 0.5, L = (40 + r() * 50) * chipK; if (L > 4) IB.ink(ctx, [[cx + Math.cos(t) * 22, cy + Math.sin(t) * 20], [cx + Math.cos(t + 0.2) * (22 + L * 0.5), cy + Math.sin(t + 0.2) * (20 + L * 0.5)], [cx + Math.cos(t) * (22 + L), cy + Math.sin(t) * (20 + L)]], { w: lw * 0.7, smooth: false, seed: seed + 20 + i }); }
    }
  };

  /* launchPad(ctx, [x, floor], opts) — the flyer's pad: a low white slab w px wide seen side on with a charcoal lip, three charcoal chevrons pointing up along its face and graphite under its edge. Stand the figure on its top (floor - 22). */
  IB.launchPad = (ctx, [x, y], o = {}) => {
    const { w = 420, lw = 3, seed = 3200 } = o, top = y - 22;
    IB.ink(ctx, [[x - w / 2, y], [x - w / 2 + 18, top], [x + w / 2 - 18, top], [x + w / 2, y]], { closed: true, smooth: false, fill: C.paper, w: lw, seed });
    IB.seg(ctx, x - w / 2 + 18, top + 5, x + w / 2 - 18, top + 5, { w: lw * 1.6, color: C.charcoal, seed: seed + 1 });
    for (const dx of [-0.28, 0, 0.28]) { const cx = x + dx * w; IB.ink(ctx, [[cx - 16, y - 3], [cx, top + 10], [cx + 16, y - 3]], { w: lw * 0.9, smooth: false, color: C.charcoal, seed: seed + 2 + dx * 10 }); }
    IB.shade(ctx, x - w / 2, y - 10, w, 10, { from: 'bottom', alpha: 0.5, seed: seed + 5 });
    return top;
  };

  /* suitGantry(ctx, [x, floor], opts) — the frame the flyer suits up in: two grey pipe posts h px tall either side of x (w apart) joined by a beam, a lamp hanging from the beam's middle and an empty clamp arm folded at each post's top. lit 1 lights the lamp. Draw it behind the figure. */
  IB.suitGantry = (ctx, [x, y], o = {}) => {
    const { h = 560, w = 640, lw = 3, lit = 1, seed = 3250 } = o, top = y - h, P = { w: 16, edge: lw * 0.85, fill: GREY };
    for (const s of [-1, 1]) {
      IB.box(ctx, x + s * w / 2 - 34, y - 26, 68, 26, { fill: GREY, w: lw, seed: seed + s });
      IB.tube(ctx, [[x + s * w / 2, y - 24], [x + s * w / 2, top]], { ...P, seed: seed + 3 + s });
      IB.tube(ctx, [[x + s * w / 2, top + 70], [x + s * (w / 2 - 70), top + 110], [x + s * (w / 2 - 92), top + 150]], { ...P, w: 12, seed: seed + 6 + s });   // a folded clamp arm
      IB.ink(ctx, [[x + s * (w / 2 - 80), top + 146], [x + s * (w / 2 - 104), top + 156], [x + s * (w / 2 - 96), top + 172]], { w: lw, seed: seed + 9 + s });
    }
    IB.tube(ctx, [[x - w / 2 - 20, top], [x + w / 2 + 20, top]], { ...P, w: 22, seed: seed + 12 });
    IB.seg(ctx, x, top + 10, x, top + 60, { w: lw * 0.8, seed: seed + 13 });
    IB.ink(ctx, [[x - 34, top + 84], [x - 18, top + 58], [x + 18, top + 58], [x + 34, top + 84]], { closed: true, smooth: false, fill: GREY, w: lw, seed: seed + 14 });
    IB.ink(ctx, IB.ellipse(x, top + 84, 26, 9, 10), { closed: true, fill: lit ? C.yellow : C.paper, w: lw * 0.8, seed: seed + 15 });
  };

  /* drone(ctx, at, opts) — a small camera drone side on: a white shell with a charcoal band, two arms and the blur of two rotors (they alternate between two drawings with k), a camera ball under it with a yellow lens. rot tips it (rad); hit 1 breaks it: the near rotor gone, the shell cracked and its lens dark. s scales it (1: 150 px across). */
  IB.drone = (ctx, at, o = {}) => {
    const { rot: R = 0, k = 0, hit = 0, s = 1, lw = 2.8, seed = 3000 } = o, P = (x, y) => add(at, rot([x * s, y * s], R));
    for (const sd of [-1, 1]) {
      IB.ink(ctx, [P(sd * 26, -4), P(sd * 70, -12), P(sd * 70, -4), P(sd * 26, 6)], { closed: true, smooth: false, fill: C.charcoal, w: lw * 0.8, seed: seed + sd });   // arm
      IB.seg(ctx, ...P(sd * 70, -12), ...P(sd * 70, -24), { w: lw, seed: seed + 3 + sd });
      if (hit && sd > 0) continue;
      const c = P(sd * 70, -26), rr = (48 + (k % 2) * 6) * s;
      IB.ink(ctx, IB.ellipse(c[0], c[1], rr, rr * 0.13, 12).map((p) => add(c, rot([p[0] - c[0], p[1] - c[1]], R))), { closed: true, fill: 'rgba(253, 253, 253, 0.7)', w: lw * 0.6, seed: seed + 5 + sd + (k % 2) * 7 });
      IB.seg(ctx, ...P(sd * 70 - (k % 2 ? 40 : -40), -26), ...P(sd * 70 + (k % 2 ? 40 : -40), -27), { w: lw * 0.6, seed: seed + 9 + sd + k });
    }
    IB.ink(ctx, [P(-34, -16), P(30, -18), P(40, -2), P(34, 14), P(-30, 14), P(-40, 0)], { closed: true, fill: C.paper, w: lw, seed: seed + 20 });
    IB.ink(ctx, [P(-38, 0), P(40, -2), P(37, 6), P(-36, 8)], { closed: true, fill: C.charcoal, w: 0, seed: seed + 21 });
    IB.oval(ctx, ...P(18, 22), 13 * s, 12 * s, { fill: C.bg, w: lw * 0.9, seed: seed + 22, n: 10 });
    IB.oval(ctx, ...P(23, 23), 5.5 * s, 5.5 * s, { fill: hit ? C.ink : C.yellow, w: lw * 0.6, seed: seed + 23, n: 8 });
    if (hit) { IB.ink(ctx, [P(-6, -17), P(2, -6), P(-4, 2), P(6, 12)], { w: lw * 0.8, smooth: false, seed: seed + 24 }); IB.burst(ctx, P(70, -20), { n: 3, a0: -1.8, da: 0.6, r0: 8 * s, r1: 24 * s, w: lw * 0.8, seed: seed + 25 }); }
  };

  /* ---------- what the city's people carry (cast/heroes.js IB.civilian) ---------- */

  /* walkingCane(ctx, grip, tip, opts) — a plain wooden cane held at `grip` (the wrist) with its foot at `tip`: a crook over the knuckles turned toward opts.d (the way its owner faces), a straight grey shaft and a dark rubber foot. lw is the owner's line. */
  IB.walkingCane = (ctx, grip, tip, o = {}) => {
    const { d = 1, lw = 3, seed = 3500 } = o, dx = tip[0] - grip[0], dy = tip[1] - grip[1], n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n, r = 3.6 * lw;
    const top = [grip[0] - ux * r * 0.6, grip[1] - uy * r * 0.6], nx = -uy * d, ny = ux * d;   // the crook bends forward of the shaft
    IB.tube(ctx, [[top[0] + nx * r * 2.2 + ux * r * 0.9, top[1] + ny * r * 2.2 + uy * r * 0.9], [top[0] + nx * r * 2 - ux * r * 0.6, top[1] + ny * r * 2 - uy * r * 0.6], [top[0] + nx * r * 0.6 - ux * r * 0.9, top[1] + ny * r * 0.6 - uy * r * 0.9], top, tip], { w: lw * 3, edge: lw * 0.8, fill: GREY, smooth: true, seed });
    IB.ink(ctx, [[tip[0] - ux * lw * 4, tip[1] - uy * lw * 4], tip], { w: lw * 2.6, color: C.charcoal, seed: seed + 1, taper: false });
  };

  /* toteBag(ctx, shoulder, at, opts) — a soft shoulder bag: a strap from `shoulder` to a rounded bag whose top middle hangs at `at` (beside the hip), 0.17 h wide and 0.14 h deep for a figure of height h, swinging opts.tip (rad) about its strap. fill is the bag's colour (paper by default), lw the owner's line. Draw it after the torso and before the near arm, which goes over it. */
  IB.toteBag = (ctx, sh, at, o = {}) => {
    const { h = 330, tip = 0, fill = C.paper, lw = 3, seed = 3520 } = o, w = 0.17 * h, dp = 0.14 * h, P = (x, y) => add(at, rot([x, y], tip));
    IB.ink(ctx, [sh, P(-w * 0.3, 0)], { w: lw * 1.3, seed: seed, taper: false });
    IB.ink(ctx, [P(-w * 0.5, 0), P(w * 0.5, 0), P(w * 0.56, dp * 0.7), P(w * 0.4, dp), P(-w * 0.4, dp), P(-w * 0.56, dp * 0.7)], { closed: true, fill, w: lw, seed: seed + 1 });
    IB.ink(ctx, [P(-w * 0.3, 0), P(-w * 0.26, dp * 0.55)], { w: lw * 0.6, seed: seed + 2 });   // a fold
  };

  /* ---------- the plaza: a giant robot, a kiosk ---------- */

  /* giantRobot(ctx, pose, opts) — a lumbering giant robot made up for this repository (no film's or toy's design): a riveted boiler of a body on short piston legs with flat two-toed feet, a squat can of a head sunk between the shoulders with one round lamp for an eye and a beacon on a stalk, long arms ending in two-pronged clamps and a smokestack at its back. White and grey plates with charcoal joints; the eye is the one colour (yellow when lit). Seen side on, facing pose.dir. At opts.s 1 it is 860 px from sole to beacon (2.5 heroes of h 340).
     pose { hip: [x, y] (the pelvis joint, stage px), feet: [[x, y, pitch], [x, y, pitch]] (the ankles, far then near; pitch tips the toe down), tilt (rad, the body's lean forward from the hip), nod (the head's), arms: [[shoulder, elbow], [shoulder, elbow]] (rad, as it faces: 0 forward, PI / 2 straight down; far then near), grip [0..1, 0..1] (the clamps closed 0 .. open 1), eye: 'on' | 'off' | 'dizzy', dir, rot and pivot (the whole robot turned rot rad about the stage point pivot: a fall) }.
     Returns its stage points: { knees, feet, hip, chest (front of the boiler), back (the back of the shoulders, where something can hold it up), chin (under the head's front), head, hands, stack (the smokestack's mouth) }. Knees are where a jammed shield goes; draw the shield after the robot. lw is the line at s 1 (scale it with the shot). pose.k re-rolls the dizzy eye. IB.robotPoints gives the same points without drawing. */
  const RB = { thigh: 178, shin: 174, ankle: 58, sh: [40, -290], upper: 190, fore: 182 };
  const ik2 = (A, T, a, b, bend) => {   // the middle joint of a two-bone limb from A toward T (bend +1 folds it to the left of A -> T)
    const dx = T[0] - A[0], dy = T[1] - A[1], d = Math.min(Math.hypot(dx, dy), a + b - 0.5), base = Math.atan2(dy, dx), c = Math.acos(MG.clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
    return [A[0] + Math.cos(base - bend * c) * a, A[1] + Math.sin(base - bend * c) * a];
  };
  // where every joint of a pose goes, without drawing (IB.giantRobot draws from it, IB.robotPoints hands it to a scene)
  const robotGeo = (p, o = {}) => {
    const { s = 1 } = o, d = p.dir || 1, tilt = p.tilt || 0, nod = p.nod || 0, hip = p.hip;
    const L = (x, y, a = tilt) => { const q = rot([x * s, y * s], a * d); return [hip[0] + q[0] * d, hip[1] + q[1]]; };   // a body point (local, facing +x) turned by the lean about the hip
    const H = (x, y) => { const c = [10, -330], q = rot([x - c[0], y - c[1]], nod); return L(c[0] + q[0], c[1] + q[1]); };   // a head point, nodding about the neck
    const R = (pt) => { if (!p.rot) return pt; const pv = p.pivot || hip, q = rot([pt[0] - pv[0], pt[1] - pv[1]], p.rot); return [pv[0] + q[0], pv[1] + q[1]]; };   // the stage point after the fall's turn
    const legs = [0, 1].map((i) => { const root = L(i ? 14 : -14, 6, 0), f = p.feet[i], ank = [f[0], f[1]]; return { root, ank, knee: ik2(root, ank, RB.thigh * s, RB.shin * s, d) }; });
    const arms = [0, 1].map((i) => {
      const [a1, a2] = p.arms ? p.arms[i] : [PI / 2 - 0.1, PI / 2 - 0.3], sh = L(RB.sh[0] + (i ? 0 : -16), RB.sh[1]);
      const el = [sh[0] + Math.cos(a1) * RB.upper * s * d, sh[1] + Math.sin(a1) * RB.upper * s];
      return { sh, el, wr: [el[0] + Math.cos(a2) * RB.fore * s * d, el[1] + Math.sin(a2) * RB.fore * s], a2 };
    });
    const pts = { knees: legs.map((g) => R(g.knee)), feet: legs.map((g) => R(g.ank)), hands: arms.map((a) => R(a.wr)), hip: R(hip), chest: R(L(160, -200)), back: R(L(-150, -300)), chin: R(H(80, -318)), head: R(H(4, -380)), stack: R(L(-112, -436)) };
    return { s, d, L, H, legs, arms, pts };
  };
  /* robotPoints(pose, opts) — the stage points IB.giantRobot returns for this pose, without drawing it (a scene that places a hero against the robot before drawing either). */
  IB.robotPoints = (p, o = {}) => robotGeo(p, o).pts;
  IB.giantRobot = (ctx, p, o = {}) => {
    const { lw = 3.2, seed = 3600 } = o, G = robotGeo(p, o), { s, d, L, H } = G, hip = p.hip;
    ctx.save();
    if (p.rot) { const pv = p.pivot || hip; ctx.translate(pv[0], pv[1]); ctx.rotate(p.rot); ctx.translate(-pv[0], -pv[1]); }
    const leg = (i) => {
      const { root, knee, ank } = G.legs[i], f = p.feet[i];
      const shade = i ? C.bg : GREY, sd = seed + i * 20;
      IB.tube(ctx, [root, knee], { w: 98 * s, edge: lw, fill: shade, seed: sd });
      IB.tube(ctx, [knee, ank], { w: 86 * s, edge: lw, fill: shade, seed: sd + 1 });
      IB.tube(ctx, [lerp2(knee, ank, 0.28), lerp2(knee, ank, 0.72)], { w: 34 * s, edge: lw * 0.6, fill: GREY, seed: sd + 2 });   // the piston down the shin
      const pt = f[2] || 0, F = (x, y) => { const q = rot([x * s * d, y * s], pt * d); return [ank[0] + q[0], ank[1] + q[1]]; };
      IB.ink(ctx, [F(-84, -18), F(84, -22), F(136, 10), F(136, RB.ankle), F(-88, RB.ankle), F(-92, 12)], { closed: true, smooth: false, fill: shade, w: lw, seed: sd + 3 });   // the foot block
      IB.seg(ctx, ...F(56, 14), ...F(56, RB.ankle - 2), { w: lw * 0.7, seed: sd + 4 });   // the split between its two toes
      IB.oval(ctx, knee[0], knee[1], 42 * s, 42 * s, { fill: C.charcoal, w: lw, seed: sd + 5, n: 12 });
      IB.oval(ctx, knee[0], knee[1], 15 * s, 15 * s, { fill: GREY, w: lw * 0.6, seed: sd + 6, n: 8 });
      IB.oval(ctx, ank[0], ank[1], 28 * s, 28 * s, { fill: C.charcoal, w: lw * 0.8, seed: sd + 7, n: 10 });
    };
    const arm = (i) => {
      const { sh, el, wr, a2 } = G.arms[i];
      const shade = i ? C.bg : GREY, sd = seed + 40 + i * 20, g = p.grip ? p.grip[i] : 0.3;
      IB.tube(ctx, [sh, el], { w: 70 * s, edge: lw, fill: shade, seed: sd });
      IB.tube(ctx, [el, wr], { w: 66 * s, edge: lw, fill: shade, seed: sd + 1 });
      IB.oval(ctx, el[0], el[1], 34 * s, 34 * s, { fill: C.charcoal, w: lw, seed: sd + 2, n: 10 });
      const nx = -Math.sin(a2), ny = Math.cos(a2) * d;
      for (const sgn of [-1, 1]) {   // the clamp: two hooked prongs that open by g
        const sp = (0.25 + 0.45 * g) * sgn;
        const tip = [wr[0] + (Math.cos(a2 + sp) * d) * 84 * s, wr[1] + Math.sin(a2 + sp) * 84 * s], hook = [tip[0] - nx * sgn * 22 * s, tip[1] - ny * sgn * 22 * s];
        IB.tube(ctx, [wr, tip, hook], { w: 24 * s, edge: lw * 0.8, fill: C.charcoal, seed: sd + 3 + sgn });
      }
      IB.oval(ctx, wr[0], wr[1], 28 * s, 28 * s, { fill: shade, w: lw, seed: sd + 6, n: 10 });
      IB.ink(ctx, [L(RB.sh[0] - 66 + (i ? 0 : -16), RB.sh[1] + 30), L(RB.sh[0] - 60 + (i ? 0 : -16), RB.sh[1] - 34), L(RB.sh[0] + (i ? 0 : -16), RB.sh[1] - 58), L(RB.sh[0] + 62 + (i ? 0 : -16), RB.sh[1] - 32), L(RB.sh[0] + 66 + (i ? 0 : -16), RB.sh[1] + 30)], { closed: true, fill: shade, w: lw, seed: sd + 7 });   // the shoulder cap over the arm's root
    };
    arm(0); leg(0);
    IB.ink(ctx, [L(-96, -40), L(96, -40), L(80, 28), L(-80, 28)], { closed: true, smooth: false, fill: GREY, w: lw, seed: seed + 60 });   // the pelvis
    leg(1);
    IB.tube(ctx, [L(-112, -322), L(-112, -420)], { w: 38 * s, edge: lw, fill: GREY, seed: seed + 61 });   // the smokestack
    IB.ink(ctx, [L(-138, -420), L(-86, -420), L(-90, -436), L(-134, -436)], { closed: true, smooth: false, fill: C.charcoal, w: lw, seed: seed + 62 });
    const body = [L(-150, -40), L(-160, -170), L(-150, -310), L(-120, -336), L(120, -336), L(150, -310), L(162, -170), L(150, -40)];
    IB.ink(ctx, body, { closed: true, fill: C.bg, w: lw * 1.1, seed: seed + 63 });
    IB.ink(ctx, [L(-156, -120), L(158, -120), L(160, -150), L(-158, -150)], { closed: true, smooth: false, fill: C.charcoal, w: lw * 0.8, seed: seed + 64 });   // the belly band
    for (let j = 0; j < 4; j++) IB.ink(ctx, [L(96, -196 - j * 26), L(150, -196 - j * 26)], { w: lw * 0.9, seed: seed + 65 + j });   // the grille
    IB.oval(ctx, ...L(-40, -232), 52 * s, 52 * s, { fill: GREY, w: lw, seed: seed + 70, n: 14 });   // the hatch
    for (let j = 0; j < 8; j++) { const a = (j / 8) * 2 * PI, q = L(-40 + Math.cos(a) * 40, -232 + Math.sin(a) * 40); IB.oval(ctx, q[0], q[1], 4 * s, 4 * s, { fill: C.ink, w: 0, n: 6 }); }
    for (let j = 0; j < 6; j++) { const q = L(-130 + j * 52, -60); IB.oval(ctx, q[0], q[1], 4 * s, 4 * s, { fill: C.ink, w: 0, n: 6 }); }   // rivets along the hem
    // the head: a squat can between the shoulders, one round lamp, a beacon on a stalk
    IB.ink(ctx, [H(-96, -318), H(-100, -410), H(-78, -440), H(84, -440), H(108, -410), H(106, -318)], { closed: true, fill: C.bg, w: lw, seed: seed + 80 });
    IB.ink(ctx, [H(-100, -352), H(108, -352)], { w: lw * 0.7, seed: seed + 81 });   // a seam round the can
    IB.seg(ctx, ...H(-30, -440), ...H(-30, -476), { w: lw * 1.2, seed: seed + 82 });
    IB.oval(ctx, ...H(-30, -486), 13 * s, 13 * s, { fill: p.eye === 'on' ? C.yellow : C.paper, w: lw * 0.9, seed: seed + 83, n: 8 });
    const e = H(64, -394);
    IB.oval(ctx, e[0], e[1], 36 * s, 36 * s, { fill: C.charcoal, w: lw, seed: seed + 84, n: 12 });   // the lamp's rim
    if (p.eye === 'on') { IB.oval(ctx, e[0], e[1], 24 * s, 24 * s, { fill: C.yellow, w: lw * 0.6, seed: seed + 85, n: 10 }); IB.seg(ctx, e[0] - 8 * s * d, e[1] - 8 * s, e[0] - 2 * s * d, e[1] - 12 * s, { w: lw * 0.8, color: C.paper, seed: seed + 86 }); }
    else if (p.eye === 'dizzy') { const k = p.k || 0, pts = []; for (let j = 0; j < 14; j++) { const a = j * 0.9 + (k % 2) * 1.6, r = j * 1.4 * s; pts.push([e[0] + Math.cos(a) * r, e[1] + Math.sin(a) * r]); } IB.oval(ctx, e[0], e[1], 24 * s, 24 * s, { fill: C.paper, w: lw * 0.6, seed: seed + 85, n: 10 }); IB.ink(ctx, pts, { w: lw * 0.7, seed: seed + 87 + (k % 2) }); }
    else IB.oval(ctx, e[0], e[1], 24 * s, 24 * s, { fill: C.ink, w: lw * 0.6, seed: seed + 85, n: 10 });
    arm(1);
    ctx.restore();
    return G.pts;
  };
  const lerp2 = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];

  /* robotWalk(start, floor, t, opts) — a pose for IB.giantRobot after t steps of a heavy walk from x `start` (t 1.5 is halfway through the second step), facing opts.dir: each step carries the hip opts.step px (280 at s 1) on a smoothstep, the moving foot (far, near, far, ...) leaves the floor, rises 90 px and stamps down a whole stride ahead with its toe up a little, the hip rides up 24 px in the swing and drops on the stamp, the body leans 0.03 rad more into the push and the arms swing against the legs. The planted foot never slides. opts.s scales it. Returns the pose; add eye, nod, grip or change anything. */
  IB.robotWalk = (start, floor, t, o = {}) => {
    const { s = 1, dir = 1, step = 280 } = o, D = dir, Lst = step * s, i = Math.max(0, Math.floor(t)), u = MG.clamp(t - i, 0, 1), e = u * u * (3 - 2 * u), AY = floor - RB.ankle * s;
    const HY = floor - (RB.ankle + (RB.thigh + RB.shin) * 0.9) * s;
    const fx = (n, side) => start + D * (side ? 0.5 : -0.5) * Lst + D * Math.max(0, Math.ceil((n - side) / 2)) * 2 * Lst;   // where foot `side` stands after n steps (far moves on even steps, near on odd)
    const swing = i % 2, feet = [0, 1].map((sd) => {
      if (sd !== swing || t <= 0) return [fx(i, sd), AY, 0];
      const a = fx(i, sd), b = fx(i + 1, sd), lift = Math.sin(PI * u);
      return [a + (b - a) * e, AY - 90 * s * lift, -0.25 * lift];
    });
    const sw = Math.sin(PI * u) * (swing ? 1 : -1);
    return { hip: [start + D * (i + e) * Lst, HY - 24 * s * Math.sin(PI * u)], feet, tilt: 0.03 + 0.03 * Math.sin(PI * u), nod: -0.02, arms: [[PI / 2 - 0.15 + 0.22 * sw, PI / 2 - 0.45 + 0.15 * sw], [PI / 2 - 0.15 - 0.22 * sw, PI / 2 - 0.45 - 0.15 * sw]], eye: 'on', dir: D };
  };

  /* kiosk(ctx, [x, floor], opts) — a street kiosk 300 px wide and 420 tall: a white booth with a counter window, a scalloped awning in grey and white stripes, a blank sign board on the roof (no lettering), a rack of placeholder magazines (blank covers) on its side and graphite under it. opts.layer 'back' draws the booth and the dark of the window, and calls opts.inside() clipped to the window (draw the vendor there, so only what shows through the window shows), 'front' the counter ledge and the awning over them; without a layer, both. squash (0..1) presses the roof and the awning down (a weight on them). shutter (0..1) is how far the grey roller shutter is pulled down over the window (front layer). Returns { roof: [x, y], counter: y }. */
  IB.kiosk = (ctx, [x, y], o = {}) => {
    const { layer = null, lw = 3, seed = 3700, squash = 0, shutter = 0 } = o, w = 300, top = y - 420 + squash * 40, win = [x - 110, y - 330 + squash * 30, 220, 150];
    if (layer !== 'front') {
      IB.box(ctx, x - w / 2, top, w, y - top, { fill: C.bg, w: lw, seed });
      IB.box(ctx, win[0], win[1], win[2], win[3], { fill: C.charcoal, w: lw, seed: seed + 1 });
      if (o.inside) { ctx.save(); IB.clipRect(ctx, [win[0] + 2, win[1] + 2, win[2] - 4, win[3] - 4]); o.inside(); ctx.restore(); }   // the vendor, seen through the window only
      IB.box(ctx, x - w / 2 - 8, top - 70, w + 16, 60, { fill: C.paper, w: lw, seed: seed + 2 });   // the sign board: blank
      IB.seg(ctx, x - 70, top - 10, x - 70, top, { w: lw, seed: seed + 3 }); IB.seg(ctx, x + 70, top - 10, x + 70, top, { w: lw, seed: seed + 4 });
      for (let j = 0; j < 3; j++) { IB.box(ctx, x + w / 2 + 6, y - 300 + j * 80, 46, 66, { fill: j % 2 ? C.paper : GREY, w: lw * 0.8, seed: seed + 5 + j }); IB.seg(ctx, x + w / 2 + 14, y - 280 + j * 80, x + w / 2 + 40, y - 280 + j * 80, { w: lw * 0.5, seed: seed + 9 + j }); }   // the magazine rack: blank covers
      IB.shade(ctx, x - w / 2, y - 30, w, 30, { from: 'bottom', alpha: 0.4, seed: seed + 12 });
    }
    if (layer !== 'back') {
      if (shutter > 0) {   // the roller shutter pulled down over the window: grey slats
        const sh = win[3] * Math.min(1, shutter);
        IB.box(ctx, win[0] - 4, win[1] - 4, win[2] + 8, sh + 4, { fill: GREY, w: lw, seed: seed + 30 });
        for (let yy = win[1] + 16; yy < win[1] + sh - 6; yy += 20) IB.seg(ctx, win[0] + 4, yy, win[0] + win[2] - 4, yy, { w: lw * 0.5, seed: seed + 31 + yy % 17 });
        IB.box(ctx, x - 16, win[1] + sh - 12, 32, 10, { fill: C.charcoal, w: lw * 0.7, seed: seed + 40 });   // its handle
      }
      IB.box(ctx, win[0] - 16, win[1] + win[3] - 6, win[2] + 32, 22, { fill: C.paper, w: lw, seed: seed + 13 });   // the counter ledge
      const ay = top + 6, n = 6, aw = (w + 40) / n;
      for (let j = 0; j < n; j++) IB.ink(ctx, [[x - w / 2 - 20 + j * aw, ay], [x - w / 2 - 20 + (j + 1) * aw, ay], [x - w / 2 - 20 + (j + 1) * aw, ay + 58], [x - w / 2 - 20 + (j + 0.5) * aw, ay + 74], [x - w / 2 - 20 + j * aw, ay + 58]], { closed: true, smooth: false, fill: j % 2 ? C.paper : GREY, w: lw, seed: seed + 20 + j });
    }
    return { roof: [x, top - 70], counter: win[1] + win[3] };
  };

  /* whirlTrail(ctx, c, rx, ry, a0, a1, opts) — the trail of someone running round something fast, seen side on: a mint ribbon opts.tall px high (the blur of a body, 120 by default) along the ellipse about c (rx wide, ry deep: the near side is lower, +y; put c at the runner's waist) from angle a0 back to a1 (rad, the way the runner came; 0 is +x, PI / 2 the near side), full height at a0 behind the runner and thinning to nothing at a1, with three ink speed strokes along it, re-rolled with k on twos. part 'near' draws only the near half (y >= c), 'far' only the far half, so the ribbon can pass in front of and behind what it circles. */
  IB.whirlTrail = (ctx, [cx, cy], rx, ry, a0, a1, o = {}) => {
    const { k = 0, tall = 120, color = C.mint, lw = 2.6, part = null, seed = 3800 } = o, r = MG.rng(seed + k * 17), N = 32;
    ctx.save();
    if (part) { ctx.beginPath(); if (part === 'near') ctx.rect(cx - 4000, cy, 8000, 4000); else ctx.rect(cx - 4000, cy - 4000, 8000, 4000); ctx.clip(); }
    const P = (a, v) => [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry + v], top = [], bot = [];
    for (let q = 0; q <= N; q++) { const u = q / N, a = a0 + (a1 - a0) * u, hw = tall * 0.5 * Math.pow(1 - u, 0.8) * (0.9 + 0.2 * r()); top.push(P(a, -hw)); bot.unshift(P(a, hw * 0.8)); }
    IB.ink(ctx, top.concat(bot), { closed: true, fill: color, w: lw, seed: seed + k });   // the ribbon, full height behind the runner
    for (let j = 0; j < 3; j++) {   // speed strokes along it
      const v = (j - 1) * tall * 0.24, u0 = 0.06 + r() * 0.12, u1 = u0 + 0.3 + r() * 0.3, pts = [];
      for (let q = 0; q <= 12; q++) { const u = u0 + (u1 - u0) * q / 12; pts.push(P(a0 + (a1 - a0) * u, v * Math.pow(1 - u, 0.8))); }
      IB.ink(ctx, pts, { w: lw * 0.8, seed: seed + 10 + j + k * 3 });
    }
    ctx.restore();
  };

  /* ---------- the team's training room ---------- */

  /* armTable(ctx, [x, floor], opts) — a heavy arm-wrestling table seen side on: a thick slab opts.w wide (420) whose top is opts.top px above the floor (200, chest height for a hero of h 340, who leans on it), two square legs and a crossbar, two elbow pads on the top either side of the middle and a grip peg near each end. crack (0..1) runs a split down from the middle of the top with splinters off it (0.4, 0.8, 1 on three drawings); split (0..1) breaks it in two: each half tips over its leg's inner corner (0.87 rad at 1) while the leg slides out 75 px, so the broken ends come down to the floor at the middle and the halves rest on their legs and their broken ends, each end jagged. Returns { top: the top's y, mid: [x, top] }. */
  IB.armTable = (ctx, [x, y], o = {}) => {
    const { w = 420, top: th = 200, crack = 0, split = 0, lw = 3, seed = 3900 } = o, T = y - th, slab = 40, lx = w / 2 - 46, WOOD = STONE;
    const half = (sd) => {   // one half (sd -1 left, +1 right) about its leg's foot
      const a = -sd * split * 0.87, f0 = [x + sd * (lx - 30), y], pv = [f0[0] + sd * 75 * split, y], P = (px, py) => add(pv, rot([px - f0[0], py - f0[1]], a)), end = split > 0 ? x + sd * 6 : x;   // it tips over the leg's inner corner, which slides out 75 px as the broken end comes down to the floor at the middle
      const jag = split > 0 ? [[end, T + 4], [end - sd * 12, T + 14], [end + sd * 4, T + 24], [end - sd * 10, T + slab]] : [[end, T], [end, T + slab]];
      IB.ink(ctx, [P(x + sd * lx - 30, y), P(x + sd * lx - 30, T + slab), P(x + sd * lx + 30, T + slab), P(x + sd * lx + 30, y)].map((q, i) => (i === 0 || i === 3 ? q : q)), { closed: true, smooth: false, fill: GREY, w: lw, seed: seed + 10 + sd });   // the leg
      if (split <= 0) IB.ink(ctx, [P(x + sd * lx, y - 70), P(end, y - 70)], { w: lw * 2.4, color: C.charcoal, seed: seed + 12 + sd, taper: false });   // the crossbar (gone with the split)
      const outer = [P(x + sd * (w / 2), T), ...jag.map((q) => P(q[0], q[1])), P(x + sd * (w / 2), T + slab)];
      IB.ink(ctx, [outer[0], ...jag.map((q) => P(q[0], q[1])), outer[outer.length - 1]], { closed: true, smooth: false, fill: WOOD, w: lw, seed: seed + 14 + sd });   // the slab
      IB.ink(ctx, [P(x + sd * (w / 2) - sd * 8, T + slab * 0.5), P(x + sd * 40, T + slab * 0.5)], { w: lw * 0.5, seed: seed + 16 + sd });   // the grain
      IB.ink(ctx, [P(x + sd * 22, T - 6), P(x + sd * 74, T - 6), P(x + sd * 74, T), P(x + sd * 22, T)], { closed: true, smooth: false, fill: C.charcoal, w: lw * 0.8, seed: seed + 18 + sd });   // the elbow pad
      IB.tube(ctx, [P(x + sd * (w / 2 - 34), T), P(x + sd * (w / 2 - 34), T - 50)], { w: 14, edge: lw * 0.8, fill: GREY, seed: seed + 20 + sd });   // the grip peg
    };
    half(-1); half(1);
    if (crack > 0 && split <= 0) {   // the split running down from the middle, splinters off it
      const pts = [[x, T - 1]], n = 4;
      for (let i = 1; i <= n; i++) pts.push([x + (i % 2 ? 7 : -6), T + (slab + 6) * crack * (i / n)]);
      IB.ink(ctx, pts, { w: lw * 1.1, smooth: false, seed: seed + 30 });
      for (let i = 0; i < 4; i++) { const r0 = T + 4 + i * 8 * crack, sd = i % 2 ? 1 : -1, L = (18 + i * 6) * crack; IB.ink(ctx, [[x + sd * 3, r0], [x + sd * L, r0 + 6 + i * 2]], { w: lw * 0.7, smooth: false, seed: seed + 31 + i }); }
    }
    return { top: T, mid: [x, T] };
  };

  /* heavyBag(ctx, [x, y], opts) — a punching bag hung on a chain from a hook at [x, y] (above the frame): the chain opts.chain px (220), then a white canvas bag 96 px wide and opts.len tall (280) with charcoal bands at its top and bottom, a seam down its side and graphite under it, turned by swing (rad) about the hook. */
  IB.heavyBag = (ctx, [x, y], o = {}) => {
    const { chain = 220, len = 280, swing = 0, lw = 3, seed = 3950 } = o, P = (px, py) => add([x, y], rot([px, py], swing)), bw = 48;
    for (let i = 0; i < 7; i++) IB.oval(ctx, ...P(0, i * chain / 7 + 14), 6, 12, { w: lw * 0.7, seed: seed + i, n: 8 });   // the chain's links
    IB.ink(ctx, [P(-bw, chain), P(bw, chain), P(bw + 4, chain + len * 0.5), P(bw, chain + len), P(-bw, chain + len), P(-bw - 4, chain + len * 0.5)], { closed: true, fill: C.paper, w: lw, seed: seed + 10 });
    for (const yy of [chain + 18, chain + len - 18]) IB.ink(ctx, [P(-bw - 2, yy - 12), P(bw + 2, yy - 12), P(bw + 2, yy + 12), P(-bw - 2, yy + 12)], { closed: true, smooth: false, fill: C.charcoal, w: lw * 0.8, seed: seed + 11 + yy % 7 });
    IB.ink(ctx, [P(bw * 0.4, chain + 34), P(bw * 0.42, chain + len - 34)], { w: lw * 0.5, seed: seed + 14 });
  };

  /* overpass(ctx, [x0, x1], deck, opts) — a concrete road bridge seen side on: a deck slab from x0 to x1 whose road surface is at y `deck` (opts.thick deep), a guard rail of posts and two rails along its top, square piers at opts.piers (x list) down to opts.ground, graphite under the slab. opts.broken: the end at x1 is snapped (a jagged face with bent rebar, the rail torn and hanging down over the edge). */
  IB.overpass = (ctx, [x0, x1], deck, o = {}) => {
    const { thick = 70, piers = [], ground = 900, broken = true, lw = 3, seed = 3100 } = o;
    piers.forEach((px, i) => { IB.box(ctx, px - 45, deck + thick, 90, ground - deck - thick, { fill: C.bg, w: lw, seed: seed + 1 + i }); IB.shade(ctx, px - 45, deck + thick, 90, 50, { from: 'top', alpha: 0.5, seed: seed + 4 + i }); });
    const end = broken ? [[x1, deck], [x1 + 14, deck + 18], [x1 - 6, deck + 32], [x1 + 10, deck + 50], [x1 - 4, deck + thick]] : [[x1, deck], [x1, deck + thick]];
    IB.ink(ctx, [[x0, deck], ...end, [x0, deck + thick]], { closed: true, smooth: false, fill: C.bg, w: lw, seed: seed + 10 });
    IB.seg(ctx, x0, deck + 16, broken ? x1 + 4 : x1, deck + 16, { w: lw * 0.6, seed: seed + 11 });
    IB.shade(ctx, x0, deck + thick - 22, x1 - x0, 22, { from: 'bottom', alpha: 0.45, seed: seed + 12 });
    if (broken) for (let i = 0; i < 3; i++) IB.ink(ctx, [[x1 + 4, deck + 20 + i * 16], [x1 + 30 + i * 6, deck + 26 + i * 18], [x1 + 44 + i * 4, deck + 50 + i * 20]], { w: lw * 0.8, seed: seed + 13 + i });   // rebar
    const railEnd = broken ? x1 - 60 : x1;
    for (let px = x0 + 30; px < railEnd; px += 110) IB.seg(ctx, px, deck, px, deck - 64, { w: lw * 1.2, seed: seed + 20 + px % 13 });
    for (const ry of [deck - 60, deck - 34]) IB.tube(ctx, [[x0, ry], [railEnd, ry]], { w: 12, edge: lw * 0.8, fill: GREY, seed: seed + 30 + ry % 7 });
    if (broken) IB.tube(ctx, [[railEnd, deck - 60], [railEnd + 46, deck - 20], [railEnd + 66, deck + 40], [railEnd + 60, deck + 110]], { w: 12, edge: lw * 0.8, fill: GREY, smooth: true, seed: seed + 40 });   // the torn rail hanging over the break
  };

  /* busPoint(c, ang, [u, v], opts) — the stage point of a bus drawn by IB.tippedBus at centre c turned by ang: u px along the body from its centre (+ toward the nose), v px from its centre line (+ toward the wheels), both at the bus's own size (IB.BUS, times opts.s), mirrored by opts.dir. */
  IB.busPoint = (c, ang, [u, v], o = {}) => { const { s = 1, dir = 1 } = o; return add(c, rot([u * s * dir, v * s], ang)); };

  /* tippedBus(ctx, c, ang, opts) — the city bus of props/traffic.js (IB.bus, opts.fill its colour, yellow by default) with its body's centre at c, turned by ang about it (+ tips the nose down for a bus heading right), mirrored by opts.dir -1 and scaled by opts.s. state spin turns the wheels. Returns { nose, tail, noseTop, tailTop, under }: the bottom and top corners of its two ends and the middle of its underside, in stage px. */
  IB.tippedBus = (ctx, c, ang, o = {}) => {
    const { s = 1, dir = 1, fill = C.yellow, spin = 0, seed = 980 } = o, B = IB.BUS, mid = B.r - 6 + B.ht / 2;
    ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(ang); ctx.scale(dir, 1);
    IB.bus(ctx, [0, mid * s], { spin }, { fill, s, seed });
    ctx.restore();
    const P = (u, v) => IB.busPoint(c, ang, [u, v], { s, dir });
    return { nose: P(B.len / 2, B.ht / 2), tail: P(-B.len / 2, B.ht / 2), noseTop: P(B.len / 2, -B.ht / 2), tailTop: P(-B.len / 2, -B.ht / 2), under: P(0, B.ht / 2 + B.r) };
  };
})(window);
