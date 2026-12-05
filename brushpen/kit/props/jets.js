/* props/jets.js — naval fighter flying in the brush-pen look. Needs ink.js, solid.js and marks.js. The fighter (IB.fighter) is an original twin-engine, twin-tail carrier jet built as a small 3-D model in metres and projected through any world lens (IB.world, or IB.lens3d from props/pitch3d.js), so one jet banks, rolls and pitches and is seen from any side; it is still inked like everything else: the fuselage is one brush outline round the union of its sections, the plates (wings, tails, stabilators) are flat fills, and parts that hang off the fuselage are drawn behind or in front of it by which way they face the lens. Effects belong to the model and are redrawn every drawing (pass k, the drawing number): the afterburner, the vapour over the wings in a hard pull, the vapour cone, the wingtip vortices. Around it: the horizon and an undercast far below (IB.skyFloor), shreds of vapour fixed in the air that a moving lens passes (IB.airWisps), flares (IB.flares on IB.flarePath), vapour trails along a flown path (IB.contrail), the carrier (IB.carrier: hull, deck, catapult track and shuttle, the jet blast deflector, the arresting wires, the island), catapult steam (IB.steam), an original glide-slope light (IB.glideLight), cloud banks (IB.cloudBank) and a canyon (IB.canyon).
   Axes are IB.world's: metres, y down. The jet's own body: x to the nose, y down, z to the right wing; IB.jetFrame puts it in the world. No real aircraft, insignia, squadron badge or ship number is drawn: a jet is the palette's colours and a two-digit side number. */
(function (window) {
  const IB = window.IB, C = IB.C, MG = window.MG;
  const DARK = '#2a2a2a', TYRE = '#262626', STEEL = '#8f9397', BODY = '#cfd3d7';

  /* ---------- the body in the world ---------- */

  /* jetFrame(pos, att) — body metres to world metres: bank (rad, + drops the right wing), then pitch (+ raises the nose), then yaw (the heading: + swings the nose from +x toward +z), then moved to pos [x, y, z]. Contract: tools/test_jets.js. */
  IB.jetFrame = (pos = [0, 0, 0], att = {}) => {
    const { yaw = 0, pitch = 0, bank = 0 } = att, cb = Math.cos(bank), sb = Math.sin(bank), cp = Math.cos(pitch), sp = Math.sin(pitch), cy = Math.cos(yaw), sy = Math.sin(yaw);
    return ([x, y, z]) => {
      const y1 = y * cb + z * sb, z1 = -y * sb + z * cb;
      const x2 = x * cp + y1 * sp, y2 = -x * sp + y1 * cp;
      return [pos[0] + x2 * cy - z1 * sy, pos[1] + y2, pos[2] + x2 * sy + z1 * cy];
    };
  };

  /* flarePath(p0, v0, t, opts) — where a flare thrown at p0 (world m) with velocity v0 (m/s) is t s later: drag kills its speed against the still air with time constant tau (0.6 s) and gravity g (9.81) pulls it down to a fall of g x tau. A flare thrown off a jet at 150 m/s stops dead in the air about 90 m on and falls, so the jet pulls away from its own flares. Contract: tools/test_jets.js. */
  IB.flarePath = (p0, v0, t, o = {}) => {
    const tau = o.tau == null ? 0.6 : o.tau, g = o.g == null ? 9.81 : o.g, k = tau * (1 - Math.exp(-Math.max(0, t) / tau));
    return [p0[0] + v0[0] * k, p0[1] + v0[1] * k + g * tau * (Math.max(0, t) - k), p0[2] + v0[2] * k];
  };

  /* hoseCurve(a, b, sag, u) — the point u (0 at the drum, 1 at the basket) along a refuelling hose from a to b (world m): a quadratic Bezier whose control point hangs 2 sag below the chord's middle, so the hose's middle droops sag metres (y down). A fighter pushing the basket forward gives the hose slack: add it to sag, and take it away as the drum reels in. Contract: tools/test_jets.js. */
  IB.hoseCurve = (a, b, sag, u) => {
    const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2 * sag, (a[2] + b[2]) / 2], v = 1 - u;
    return [0, 1, 2].map((i) => v * v * a[i] + 2 * u * v * c[i] + u * u * b[i]);
  };

  /* ---------- drawing helpers ---------- */

  // 2-D convex hull of stage points (monotone chain)
  const hull = (pts) => {
    const p = pts.map((q) => [q[0], q[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (p.length < 3) return p;
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
    for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    lo.pop(); up.pop();
    return lo.concat(up);
  };
  // one brush outline round the union of hulls: every hull outlined at twice the width, then every hull filled over it (IB.billow's way)
  const mass = (ctx, H, o) => {
    const opt = { closed: true, step: 3, wob: o.wob == null ? 0.4 : o.wob };
    H.forEach((h, i) => h.length > 2 && IB.ink(ctx, h, { ...opt, fill: null, w: o.lw * 2, color: o.line || C.ink, seed: o.seed + i, smooth: o.smooth !== false }));
    if (o.fill) H.forEach((h, i) => h.length > 2 && IB.ink(ctx, h, { ...opt, fill: o.fill, w: 0, seed: o.seed + i, smooth: o.smooth !== false }));
  };
  // a light at night: a dot of colour with eight short rays round it in the same colour, so it reads as burning against the paper sky
  const glow = (ctx, q, r, fill, seed, w = 1) => {
    IB.oval(ctx, q[0], q[1], r, r, { fill, w: Math.max(0.8, w), n: 8, seed });
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * Math.PI + 0.2; IB.seg(ctx, q[0] + Math.cos(a) * r * 1.7, q[1] + Math.sin(a) * r * 1.7, q[0] + Math.cos(a) * r * (i % 2 ? 2.4 : 3), q[1] + Math.sin(a) * r * (i % 2 ? 2.4 : 3), { w: Math.max(1, r * 0.3), color: fill === C.paper ? '#9a9a9a' : fill, wob: 0, seed: seed + 1 + i }); }
  };
  // the near plane of a lens: 1.2 m in front of it (depth is in px at the lens's target, U px a metre there); anything nearer is cut or dropped
  const nearZ = (map) => -(map.f || 1500) + 1.2 * (map.U || 140);
  // a flat polygon (world points) cut where it passes behind the lens (Sutherland-Hodgman on the depth the lens gives, which is affine in the world), projected: { pts, front (clockwise on screen as authored), z }
  const nearCast = (map, pts) => {
    const L = nearZ(map), D = pts.map(map), out = [];
    for (let i = 0; i < pts.length; i++) {
      const j = (i + 1) % pts.length, A = D[i], B = D[j], ina = A[2] > L, inb = B[2] > L;
      if (ina) out.push(A);
      if (ina !== inb) { const u = (L - A[2]) / (B[2] - A[2]); out.push(map(pts[i].map((v, c) => v + (pts[j][c] - v) * u))); }
    }
    let a = 0;
    out.forEach((p, i) => { const n = out[(i + 1) % out.length]; a += p[0] * n[1] - n[0] * p[1]; });
    return { pts: out, front: a > 0, z: out.length ? out.reduce((s2, p) => s2 + p[2], 0) / out.length : 0 };
  };
  const clipTo = (ctx, H) => { ctx.beginPath(); H.forEach((h) => h.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))); ctx.clip(); };
  // a superellipse cross-section [x, half width, half height, centre y, exponent] as n body points
  const ring = ([x, a, b, yc, e = 2.4], n = 14, upper = false) => {
    const out = [];
    for (let i = 0; i < n; i++) {
      const t = upper ? Math.PI + (i / (n - 1)) * Math.PI : (i / n) * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t);
      out.push([x, yc + Math.sign(s) * Math.pow(Math.abs(s), 2 / e) * b, Math.sign(c) * Math.pow(Math.abs(c), 2 / e) * a]);
    }
    return out;
  };
  // stroke digits for the side number, in a 0.6 x 1 box (x right, y down)
  const DIGITS = {
    0: [[[0, 0], [0.6, 0], [0.6, 1], [0, 1], [0, 0]]], 1: [[[0.12, 0.2], [0.34, 0], [0.34, 1]]], 2: [[[0, 0], [0.6, 0], [0.6, 0.5], [0, 0.5], [0, 1], [0.6, 1]]],
    3: [[[0, 0], [0.6, 0], [0.6, 1], [0, 1]], [[0.12, 0.5], [0.6, 0.5]]], 4: [[[0, 0], [0, 0.6], [0.6, 0.6]], [[0.45, 0.25], [0.45, 1]]], 5: [[[0.6, 0], [0, 0], [0, 0.48], [0.6, 0.48], [0.6, 1], [0, 1]]],
    6: [[[0.6, 0], [0, 0], [0, 1], [0.6, 1], [0.6, 0.5], [0, 0.5]]], 7: [[[0, 0], [0.6, 0], [0.24, 1]]], 8: [[[0, 0], [0.6, 0], [0.6, 1], [0, 1], [0, 0]], [[0, 0.5], [0.6, 0.5]]],
    9: [[[0.6, 0.5], [0, 0.5], [0, 0], [0.6, 0], [0.6, 1], [0, 1]]],
  };

  /* ---------- the fighter ---------- */

  // fuselage stations [x, half width, half height, centre y, exponent], nose (+x) to tail; the intakes widen it from x 2.6
  const BODYS = [[8.75, 0.03, 0.03, -0.04, 2], [8.2, 0.2, 0.2, -0.06, 2], [7.4, 0.38, 0.4, -0.1, 2.1], [6.3, 0.55, 0.58, -0.15, 2.2], [4.8, 0.66, 0.7, -0.17, 2.4], [3.4, 0.82, 0.74, -0.12, 2.6], [2.4, 1.3, 0.76, -0.02, 3], [0.4, 1.46, 0.76, 0.02, 3.2], [-2.6, 1.48, 0.72, 0.04, 3.2], [-5.6, 1.32, 0.62, 0.06, 3], [-7.45, 1.1, 0.52, 0.08, 2.8]];
  const NOZ = [[-7.3, 0.52], [-8.75, 0.44]];   // each engine's nozzle: x and radius, at z ±0.58, y 0.1
  const CANOPY = [[6.6, 0.06, 0.03], [5.7, 0.4, 0.42], [4.6, 0.46, 0.6], [3.4, 0.42, 0.5], [2.3, 0.1, 0.12]];   // [x, half width, height over the spine]
  const topAt = (x) => { for (let i = 0; i < BODYS.length - 1; i++) { const a = BODYS[i], b = BODYS[i + 1]; if (x <= a[0] && x >= b[0]) { const u = (a[0] - x) / (a[0] - b[0]); return { y: MG.lerp(a[3] - a[2], b[3] - b[2], u), w: MG.lerp(a[1], b[1], u) }; } } return { y: 0, w: 0 }; };
  const WING = [[5.8, 0.1, 0.5], [2.6, 0.12, 1.32], [0.7, 0.14, 1.75], [-2.3, 0.14, 6.0], [-3.75, 0.14, 6.0], [-4.05, 0.14, 1.4]];   // LEX and wing as one plate [x, y, z], right side
  const STAB = [[-5.1, 0.2, 1.25], [-7.35, 0.2, 3.55], [-8.55, 0.2, 3.55], [-8.65, 0.2, 1.3]];
  const FIN = [[-3.4, -0.52, 0.95], [-6.55, -3.0, 1.85], [-7.95, -3.0, 1.85], [-7.75, -0.52, 0.95]];   // root LE, tip LE, tip TE, root TE (canted out 20°)

  /* FIGHTER — the model's numbers a scene stands on: its length and span, the height of the fuselage's axis over the deck when it sits on its wheels (wheel), the seat (the helmet's centre), the hook's pivot and length, the nozzles' x. */
  IB.FIGHTER = { len: 17.5, span: 12, wheel: 2.4, seat: [4.5, -1.08, 0], hookPivot: [-6.3, 0.55, 0], hookLen: 2.9, nozzle: -8.75, probe: [9.45, -0.78, 0.8] };   // probe: the refuelling probe's tip, out of the right side of the nose

  /* fighter(ctx, opts) — the jet. Lens: map (a world lens: IB.world or IB.lens3d, metres to stage [X, Y, depth], carrying .f and .U) or the view opts of IB.world (at, yaw, pitch, roll, f, look, s). Where: pos [x, y, z] world metres (the fuselage's axis at the wing), att { yaw, pitch, bank } (IB.jetFrame).
     Look: color (BODY grey), accent (fins, nose band, number; navy), num ('21'), helmet (the pilot's helmet), lw (outline; by default it grows with the jet's size on screen, 1.6 px plus 1 px a 500 px of length), seed.
     Moving parts: gear (0 up .. 1 down: the struts swing aft into the belly), bar (the launch bar: 0 raised along the strut .. 1 down on the shuttle), hook (0 stowed .. 1 down: 0.68 rad below the belly) or hookA (its angle, rad), stab (stabilators, rad: + trailing edges up, a pull), flap (0..1 the trailing edges down).
     Night and tanking: probe (true: the refuelling probe extended from the right side of the nose, its tip at IB.FIGHTER.probe), lights (true: the navigation lights, a mustard dot on the left wingtip and a mint one on the right, and a paper one on each fin's top; no red in this palette).
     Effects (redrawn every drawing k): burner (0 off, 0.35 military power: a glow in the nozzles, 1 full afterburner: yellow flames 4-6 m long with mustard shock diamonds), vapour (0..1 the sheets over the wings and the vortices off the LEX in a hard pull), cone (0..1 the vapour cone round the aft fuselage near the speed of sound), trails (0..1 wingtip vortices, metres behind = 40 x trails), k.
     cockpit(ctx, seat) draws your own pilot inside the canopy instead of the helmet: seat is { at (stage), U (px a metre there), dir (1 when the nose points right on screen) }, and the canopy's glass is laid over it.
     Returns { map (body -> stage), world (body -> world), U (px a metre at the jet), nose, probe (the probe tip's world point), nozzles, tips (wingtips), seat, hook (the hook's tip), hookW (its world point), wheels (contact points: nose, left, right) } in stage px. */
  IB.fighter = (ctx, o = {}) => {
    const lens = o.map || IB.world(o), f = lens.f || 1500, seed = o.seed || 5100;
    const toW = IB.jetFrame(o.pos || [0, 0, 0], o.att || {}), map = (p) => lens(toW(p));
    const cg = map([0, 0, 0]), U = (lens.U * f) / (f + cg[2]);
    const lw = o.lw || Math.min(8, Math.max(1.4, 1.6 + (17.5 * U) / 500));
    const color = o.color || BODY, accent = o.accent || C.navy, k = o.k || 0;
    const NZ0 = nearZ(lens), ok = (q) => q.every((p) => p[2] > NZ0);
    const facing = (a, n) => { const p = map(a), q = map([a[0] + n[0] * 0.5, a[1] + n[1] * 0.5, a[2] + n[2] * 0.5]); return p[2] - q[2]; };   // > 0: the normal n at a points toward the lens
    const back = [], front = [];
    const part = (anchor, n, draw, bias = 0, z) => { (facing(anchor, n) > bias ? front : back).push({ z: z == null ? map(anchor)[2] : z, draw }); };
    const plate = (pts, fill, sd, w = lw) => { const q = pts.map(map); if (ok(q)) IB.ink(ctx, q, { closed: true, smooth: false, fill, w, seed: sd, wob: 0.4 }); return q; };
    const line = (pts, sd, w = lw * 0.55, color2 = C.ink) => { const q = pts.map(map); if (ok(q)) IB.ink(ctx, q, { w, color: color2, seed: sd, smooth: pts.length > 2, taper: false, wob: 0.3 }); };
    const rear = facing([IB.FIGHTER.nozzle, 0.1, 0], [-1, 0, 0]) > 0;   // the tail faces the lens: flames and trails come toward it

    // --- plates: wings with their LEX, stabilators, fins; the side they hang on decides behind or in front of the fuselage
    [-1, 1].forEach((sd) => {
      const sideP = (p) => [p[0], p[1], p[2] * sd];
      const flap = (o.flap || 0) * 0.5;
      const wing = WING.map(sideP);
      part([-1.2, 0.14, 3.6 * sd], [0, 0.18, sd], () => {
        plate(wing, color, seed + 10 + sd);
        // the flap and aileron hinge lines, and the flap itself drooped when landing
        const fl = [[-3.3, 0.14, 1.6], [-3.45, 0.14, 4.2], [-3.55, 0.14, 5.9]].map(sideP);
        if (flap) plate([[-3.3, 0.14, 1.55], [-3.45, 0.14, 4.2], [-3.45 - 0.55 * Math.cos(flap), 0.14 + 0.55 * Math.sin(flap), 4.2], [-3.9 - 0.4 * Math.cos(flap), 0.14 + 0.55 * Math.sin(flap), 1.45]].map(sideP), color, seed + 14 + sd, lw * 0.8);
        else line(fl, seed + 12 + sd);
        line([[-2.45, 0.14, 5.92], [-0.3, 0.14, 2.4]].map(sideP), seed + 16 + sd, lw * 0.4, '#8a8a8a');   // the leading-edge flap's hinge, faint
      });
      const st = o.stab || 0, pivot = -7.2, rot = ([x, y, z]) => { const dx = x - pivot; return [pivot + dx * Math.cos(st), y + dx * Math.sin(st) * 1, z]; };
      part([-7.4, 0.2, 2.4 * sd], [0, 0.1, sd], () => plate(STAB.map(rot).map(sideP), color, seed + 20 + sd));
      // fins: canted out, outer normal up and out
      const fin = FIN.map(sideP), fv = (u, a, b) => [MG.lerp(FIN[a][0], FIN[b][0], u), MG.lerp(FIN[a][1], FIN[b][1], u), MG.lerp(FIN[a][2], FIN[b][2], u) * sd];
      part([-6.2, -1.8, 1.4 * sd], [0, -0.34, 0.94 * sd], () => {
        plate(fin, color, seed + 30 + sd);
        line([FIN[0], FIN[1], FIN[2], FIN[3]].map((p) => [p[0], p[1], p[2] * sd]), seed + 37 + sd, lw * 1.25);   // the fin's edges again, thicker: it has a thickness, so it never vanishes into a hairline seen from behind
        plate([fv(0.56, 0, 1), FIN[1].map((v, i) => (i === 2 ? v * sd : v)), FIN[2].map((v, i) => (i === 2 ? v * sd : v)), fv(0.56, 3, 2)], accent, seed + 32 + sd, lw * 0.7);   // the top of the fin in the accent
        plate([fv(0.36, 0, 1), fv(0.46, 0, 1), fv(0.46, 3, 2), fv(0.36, 3, 2)], accent, seed + 34 + sd, lw * 0.5);                                                                    // and a band under it
        line([fv(0.08, 3, 2).map((v, i) => (i === 0 ? v + 0.25 : v)), fv(0.52, 3, 2).map((v, i) => (i === 0 ? v + 0.25 : v))], seed + 36 + sd, lw * 0.45);                             // the rudder's hinge
      }, 0, map([-6.2, -1.8, 1.4 * sd])[2]);
      // the intake mouth, a dark rectangle facing forward under the LEX
      part([2.5, 0.2, 1.05 * sd], [1, 0.1, 0.3 * sd], () => { if (facing([2.5, 0.2, 1.05 * sd], [1, 0, 0]) > 0) plate([[2.55, -0.08, 0.78], [2.55, -0.08, 1.36], [2.55, 0.55, 1.36], [2.55, 0.55, 0.78]].map(sideP), DARK, seed + 40 + sd, lw * 0.7); });
    });

    // --- belly: landing gear, launch bar, hook
    const gear = o.gear == null ? 0 : o.gear, sw = (1 - gear) * 1.45;
    const swing = (top, bot) => { const dx = bot[0] - top[0], dy = bot[1] - top[1]; return [top[0] + dx * Math.cos(sw) - dy * Math.sin(sw), top[1] + dx * Math.sin(sw) + dy * Math.cos(sw), bot[2]]; };
    const wheelPts = [];
    const wheel = (c, r, wd, sd2) => {
      const ringW = (zz) => Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * 2 * Math.PI; return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, zz]; });
      const out = ringW(c[2] - wd / 2).map(map), inn = ringW(c[2] + wd / 2).map(map);
      if (!ok(out) || !ok(inn)) return;
      IB.ink(ctx, hull([...out, ...inn]), { closed: true, fill: TYRE, w: lw * 0.8, seed: sd2 });
      const face = out[0][2] < inn[0][2] ? -1 : 1, hub = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 2 * Math.PI; return map([c[0] + Math.cos(a) * r * 0.5, c[1] + Math.sin(a) * r * 0.5, c[2] + (face * wd) / 2]); });
      IB.ink(ctx, hub, { closed: true, fill: '#7a7a7a', w: lw * 0.5, seed: sd2 + 1 });
    };
    if (gear > 0.02) {
      [[5.9, 0.55, 0, 2.05, 0.34, [-0.17, 0.17]], [-0.9, 0.7, 1.2, 1.95, 0.45, null], [-0.9, 0.7, -1.2, 1.95, 0.45, null]].forEach(([x, top, z, cy, r, pair], i) => {
        const T = [x, top, z], B = swing(T, [x, cy, z * 1.3]);
        part([x, 0.6, z], [0, 1, z ? 0.3 * Math.sign(z) : 0], () => {
          line([T, B], seed + 50 + i, lw * 1.3, '#6a6a6a');
          if (pair) pair.forEach((dz, j) => wheel([B[0], B[1], dz], r, 0.18, seed + 54 + i * 4 + j));
          else wheel(B, r, 0.3, seed + 54 + i * 4);
          if (i === 0 && o.bar && gear > 0.9) { const u = Math.min(1, +o.bar), a = MG.lerp(-0.9, 0.51, u); line([[x + 0.05, cy - 0.2, 0], [x + 0.05 + Math.cos(a) * 1.07, cy - 0.2 + Math.sin(a) * 1.07, 0]], seed + 60, lw * 1.1, DARK); }   // the launch bar: raised (bar 0) or down on the shuttle (1)
        }, -0.2);
        wheelPts.push(map([B[0], B[1] + r, B[2]]));
      });
    }
    const hA = o.hookA != null ? o.hookA : MG.lerp(-0.04, 0.68, o.hook || 0), HP = IB.FIGHTER.hookPivot, HL = IB.FIGHTER.hookLen;
    const hookB = [HP[0] - Math.cos(hA) * HL, HP[1] + Math.sin(hA) * HL, 0];
    if ((o.hook || o.hookA != null) && hA > 0.02) part([HP[0], 0.6, 0], [0, 1, 0], () => {   // the hook: a shank as thick as it really is (0.15 m) wherever the lens is, banded yellow, and its point
      const a = map(HP), b = map(hookB), wd = Math.max(lw * 1.2, (0.15 * lens.U * f) / (f + (a[2] + b[2]) / 2));
      if (!ok([a, b])) return;
      IB.tube(ctx, [a, b], { w: wd, edge: Math.max(1.2, lw * 0.7), fill: DARK, seed: seed + 62 });
      [0.45, 0.62, 0.79].forEach((u, i) => { const p0 = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], p1 = [a[0] + (b[0] - a[0]) * (u + 0.07), a[1] + (b[1] - a[1]) * (u + 0.07)]; IB.ink(ctx, [p0, p1], { w: wd * 0.8, color: C.yellow, smooth: false, taper: false, seed: seed + 64 + i }); });
      const tip = map([hookB[0] - 0.16, hookB[1] + 0.1, 0]), back = map([hookB[0] + 0.12, hookB[1] + 0.12, 0]);
      IB.ink(ctx, [back, b, tip], { w: wd * 1.2, color: DARK, seed: seed + 63, taper: false });
    }, -0.2);

    // --- the refuelling probe: a tube out of the right side of the nose, as thick as it is (0.16 m) wherever the lens is, with the nozzle's collar at its tip
    if (o.probe) part([6.2, -0.62, 0.72], [0, -0.35, 1], () => {
      const P = IB.FIGHTER.probe, a = map([4.6, -0.55, 0.6]), b = map([P[0] - 0.25, P[1], P[2]]), c = map(P);
      if (!ok([a, b, c])) return;
      const wd = Math.max(lw * 1.1, (0.16 * lens.U * f) / (f + (a[2] + c[2]) / 2));
      IB.tube(ctx, [a, b], { w: wd, edge: Math.max(1, lw * 0.6), fill: STEEL, seed: seed + 64 });
      IB.tube(ctx, [b, c], { w: wd * 1.35, edge: Math.max(1, lw * 0.6), fill: DARK, seed: seed + 65 });
    }, -0.3);
    // --- navigation lights
    if (o.lights) {
      const dot = (p, fill, sd) => { const q = map(p); if (q[2] > NZ0) glow(ctx, q, Math.max(2.5, (0.22 * lens.U * f) / (f + q[2])), fill, sd, lw * 0.4); };
      [-1, 1].forEach((sd) => part([-3.0, 0.14, 6.0 * sd], [0, -0.2, sd], () => dot([-3.0, 0.1, 6.05 * sd], sd > 0 ? C.mint : C.mustard, seed + 66 + sd), -0.6));
      [-1, 1].forEach((sd) => part([-7.9, -3.0, 1.85 * sd], [0, -0.3, sd], () => dot([-7.95, -3.05, 1.86 * sd], C.paper, seed + 68 + sd), -0.6));
    }

    // --- canopy and pilot: on the spine, facing up
    const canopy = CANOPY.map(([x, a, h]) => { const t = topAt(x); return ring([x, Math.min(a, t.w * 0.9), h, t.y + 0.04, 2.2], 9, true); });
    const drawCanopy = () => {
      const R = canopy.map((r) => r.map(map));
      if (!R.every(ok)) return;
      const H = R.slice(0, -1).map((r, i) => hull([...r, ...R[i + 1]]));
      mass(ctx, H, { lw: lw * 0.9, seed: seed + 70 });
      ctx.save(); clipTo(ctx, H);
      H.forEach((h, i) => IB.ink(ctx, h, { closed: true, fill: C.sky, w: 0, seed: seed + 70 + i, step: 3, wob: 0.4 }));
      const seat = map(IB.FIGHTER.seat), head = map([4.5, -1.25, 0]), hr = Math.hypot(head[0] - seat[0], head[1] - seat[1]);
      line([[3.6, -0.75, 0], [3.75, -1.38, 0]], seed + 74, lw * 2.2, C.charcoal);   // the seat's headbox behind the pilot
      if (o.cockpit) o.cockpit(ctx, { at: seat, U, dir: map([1, 0, 0])[0] > cg[0] ? 1 : -1 });
      else {
        IB.oval(ctx, seat[0], seat[1], hr * 1.05, hr * 1.05, { fill: o.helmet || C.paper, w: lw * 0.7, seed: seed + 75, n: 12 });
        const v = map([4.66, -1.1, 0]);
        if (facing([4.6, -1.1, 0], [1, 0, 0]) > -0.25) IB.oval(ctx, MG.lerp(seat[0], v[0], 0.8), MG.lerp(seat[1], v[1], 0.8), hr * 0.62, hr * 0.42, { fill: C.charcoal, w: 0, seed: seed + 76, n: 10 });   // the visor
      }
      ctx.globalAlpha = 0.32;
      H.forEach((h, i) => IB.ink(ctx, h, { closed: true, fill: C.sky, w: 0, seed: seed + 70 + i, step: 3, wob: 0.4 }));
      ctx.globalAlpha = 1;
      ctx.restore();
      line([[5.62, topAt(5.62).y + 0.04, -0.4], [5.62, topAt(5.62).y - 0.38, 0], [5.62, topAt(5.62).y + 0.04, 0.4]], seed + 77, lw * 0.8);   // the windscreen's frame
      line([[5.2, -0.98, -0.25], [4.2, -1.12, -0.28]], seed + 78, lw * 0.9, C.paper);   // a glint
    };
    part([4.5, -0.8, 0], [0, -1, 0], drawCanopy, -0.25);

    // --- nozzles: the exits and the flame, facing back
    const NZ = [-0.58, 0.58].map((z) => ({ z, c: map([NOZ[1][0], 0.1, z]) }));
    const burner = o.burner || 0;
    const drawExits = () => NZ.forEach(({ z }, i) => {
      const ringN = (r, x = NOZ[1][0]) => Array.from({ length: 14 }, (_, j) => { const a = (j / 14) * 2 * Math.PI; return map([x, 0.1 + Math.sin(a) * r, z + Math.cos(a) * r]); });
      if (!ok(ringN(0.44))) return;
      IB.ink(ctx, ringN(0.44), { closed: true, fill: '#6b6b6b', w: lw * 0.8, seed: seed + 80 + i });
      IB.ink(ctx, ringN(0.33, NOZ[1][0] + 0.15), { closed: true, fill: burner > 0.5 ? C.yellow : burner > 0.2 ? C.mustard : DARK, w: lw * 0.5, seed: seed + 82 + i });
    });
    const drawFlames = () => {
      if (burner < 0.5) return;
      NZ.forEach(({ z }, i) => {
        const r = MG.rng(seed + 300 + k * 7 + i * 3), L = (2.2 + 2.6 * burner) * (0.86 + r() * 0.28), x0 = NOZ[1][0];
        const st = [0, 0.15, 0.35, 0.55, 0.78, 1].map((u, j) => [x0 - u * L, 0.4 * (1 + 0.35 * Math.sin(Math.min(1, u * 2.2) * Math.PI)) * Math.pow(1 - u, 0.75) * (j ? 0.85 + r() * 0.3 : 1) + 0.02]);   // it swells past the nozzle, then burns to a point
        const rings = st.map(([x, rr]) => Array.from({ length: 10 }, (_, j) => { const a = (j / 10) * 2 * Math.PI; return map([x, 0.1 + Math.sin(a) * rr, z + Math.cos(a) * rr]); }));
        if (!rings.every(ok)) return;
        mass(ctx, rings.slice(0, -1).map((q, j) => hull([...q, ...rings[j + 1]])), { lw: lw * 0.7, fill: C.yellow, line: C.mustard, seed: seed + 310 + i * 10 + k });
        const core = st.slice(0, 3).map(([x, rr]) => Array.from({ length: 10 }, (_, j) => { const a = (j / 10) * 2 * Math.PI; return map([x, 0.1 + Math.sin(a) * rr * 0.55, z + Math.cos(a) * rr * 0.55]); }));
        mass(ctx, core.slice(0, -1).map((q, j) => hull([...q, ...core[j + 1]])), { lw: 0.01, fill: C.paper, line: C.paper, seed: seed + 330 + i });
        for (let d = 1; d <= 3; d++) {   // shock diamonds down the axis
          const dx = x0 - (0.22 + 0.2 * d) * L, dr = 0.13 * (1 - d * 0.18), q = [[dx + dr * 1.6, 0.1, z], [dx, 0.1 - dr, z], [dx - dr * 1.6, 0.1, z], [dx, 0.1 + dr, z]].map(map), q2 = [[dx, 0.1, z + dr], [dx, 0.1, z - dr]].map(map);
          IB.ink(ctx, hull([...q, ...q2]), { closed: true, fill: C.mustard, w: 0, seed: seed + 340 + d });
        }
      });
    };
    const drawTrails = () => {
      const tr = o.trails || 0;
      if (tr <= 0) return;
      [-1, 1].forEach((sd) => {
        const L = 40 * tr, pts = [];
        for (let i = 0; i <= 24; i++) { const u = i / 24, a = u * 9 + k * 0.9 + sd; pts.push([-3.75 - u * L, 0.14 + Math.sin(a) * 0.18 * (0.3 + u), 6.05 * sd + Math.cos(a) * 0.18 * (0.3 + u)]); }
        line(pts, seed + 400 + sd + k, lw * 0.55, '#a9a9a9');
      });
    };
    (rear ? front : back).push({ z: map([IB.FIGHTER.nozzle - 2, 0.1, 0])[2], draw: () => { drawTrails(); drawFlames(); } });
    if (rear) front.push({ z: NZ[0].c[2] + 0.001, draw: drawExits });

    // --- vapour over the wings and off the LEX: on top, so with the canopy's rule
    const vap = o.vapour || 0;
    if (vap > 0) [-1, 1].forEach((sd) => part([-0.5, 0, 2.5 * sd], [0, -1, 0], () => {
      const r = MG.rng(seed + 500 + k * 5 + sd), sheet = [[0.7, 0.02, 1.75], [-2.25, 0.02, 5.7]], tail = [];
      for (let i = 0; i <= 6; i++) { const u = i / 6, chord = MG.lerp(1.45, 4.75, u); tail.push([MG.lerp(-2.25, 0.7, u) - chord * (0.22 + 0.33 * vap) * (0.7 + r() * 0.6), 0.0, MG.lerp(5.7, 1.75, u)]); }   // the sheet reaches a quarter to a half of the chord back, ragged on twos
      const q = [...sheet, ...tail].map(([x, y, z]) => map([x, y - 0.02, z * sd]));
      if (!ok(q)) return;
      ctx.save(); ctx.globalAlpha = 0.9 * Math.min(1, vap * 1.4);
      IB.ink(ctx, q, { closed: true, smooth: true, fill: C.paper, w: 0, seed: seed + 510 + sd });
      ctx.restore();
      IB.ink(ctx, tail.map(([x, y, z]) => map([x, y, z * sd])), { w: lw * 0.45, color: '#b5b5b5', seed: seed + 520 + sd + k, taper: true });
      // the LEX vortex: a twisting tube of vapour from the LEX back over the spine
      const tube = [];
      for (let i = 0; i <= 6; i++) { const u = i / 6, rr = 0.12 + 0.5 * u * vap * (0.85 + r() * 0.3); tube.push(ring([MG.lerp(3.2, -5.5, u), rr, rr, MG.lerp(-0.35, -1.0, u), 2], 8).map(([x, y, z]) => map([x, y, z + MG.lerp(1.15, 1.3, u) * sd]))); }
      ctx.save(); ctx.globalAlpha = 0.78;
      mass(ctx, tube.slice(0, -1).map((a, i) => hull([...a, ...tube[i + 1]])), { lw: lw * 0.35, fill: C.paper, line: '#b5b5b5', seed: seed + 530 + sd });
      ctx.restore();
    }, -0.3));

    // --- draw: behind, the fuselage (one outline round all its sections and the two nozzles), the side number, in front
    back.sort((a, b) => b.z - a.z).forEach((p) => p.draw());
    if (!rear) drawExits();
    const R = BODYS.map((s) => ring(s, 14).map(map));
    const H = R.slice(0, -1).map((r, i) => hull([...r, ...R[i + 1]]));
    [-0.58, 0.58].forEach((z) => { const a = NOZ.map(([x, rr]) => Array.from({ length: 12 }, (_, j) => { const t = (j / 12) * 2 * Math.PI; return map([x, 0.1 + Math.sin(t) * rr, z + Math.cos(t) * rr]); })); H.push(hull([...a[0], ...a[1]])); });
    if (R.every(ok)) {
      mass(ctx, H, { lw, fill: color, seed: seed + 100 });
      // radome seam: the near half of the ring at x 7.4
      const seam = ring(BODYS[2], 16).filter((p) => facing(p, [0, p[1] - BODYS[2][3], p[2]]) > 0);
      if (seam.length > 2) line(seam.sort((a, b) => Math.atan2(a[1] - BODYS[2][3], a[2]) - Math.atan2(b[1] - BODYS[2][3], b[2])), seed + 110, lw * 0.5, '#7d7d7d');
      // the side number on the nose, under the canopy, on each side that faces the lens; it reads left to right from either side
      const num = String(o.num == null ? '21' : o.num);
      [-1, 1].forEach((sd) => {
        if (facing([6.9, 0.0, 0.5 * sd], [0, 0, sd]) <= 0.02) return;
        const hgt = 0.42, wd = hgt * 0.6, gap = hgt * 0.28, tot = num.length * wd + (num.length - 1) * gap, xc = 6.85, yc = -0.02;
        [...num].forEach((ch, ci) => (DIGITS[ch] || []).forEach((pl, pi) => {
          const pts = pl.map(([u, v]) => { const along = ci * (wd + gap) + u * hgt - tot / 2, x = xc + (sd < 0 ? along : -along), w0 = topAt(x).w; return [x, yc - hgt / 2 + v * hgt, (w0 * 0.98 + 0.01) * sd]; });
          line(pts, seed + 120 + ci * 5 + pi, Math.max(1, hgt * 0.16 * U), accent);
        }));
      });
    }
    front.sort((a, b) => b.z - a.z).forEach((p) => p.draw());

    // --- the vapour cone round the aft fuselage, over everything
    if (o.cone > 0) {   // a bell of vapour flaring aft from the wing's thickest part: crisp at its front rim, streaked and fading behind
      const r = MG.rng(seed + 600 + k * 3), prof = [[-0.4, 1.45], [-1.4, 2.9], [-2.6, 3.9], [-3.8, 4.4]], wob = prof.map(() => 0.93 + r() * 0.14);
      const cr = prof.map(([x, rr], i) => ring([x, rr * o.cone * wob[i], rr * o.cone * wob[i], 0.05, 2], 18).map(map));
      if (cr.every(ok)) {
        ctx.save(); ctx.globalAlpha = 0.42;
        cr.slice(0, -1).forEach((q, i) => IB.ink(ctx, hull([...q, ...cr[i + 1]]), { closed: true, fill: C.paper, w: 0, seed: seed + 610 + i }));
        ctx.globalAlpha = 0.85;
        IB.ink(ctx, cr[0], { closed: true, w: lw * 0.6, color: '#9c9c9c', seed: seed + 620 + k });
        for (let j = 0; j < 9; j++) { const n = Math.floor(r() * 18), len = 1 + Math.floor(r() * 2.5); IB.ink(ctx, cr.slice(0, len + 1).map((q) => q[n]), { w: lw * 0.4, color: '#bdbdbd', seed: seed + 630 + j + k, taper: true }); }
        ctx.restore();
      }
    }

    const tipPts = [-1, 1].map((sd) => map([-3.0, 0.14, 6.0 * sd]));
    return { map, world: toW, U, lw, nose: map([8.75, -0.04, 0]), probe: toW(IB.FIGHTER.probe), nozzles: NZ.map((n) => n.c), tips: tipPts, seat: map(IB.FIGHTER.seat), hook: map(hookB), hookW: toW(hookB), wheels: wheelPts, cg };
  };

  /* ---------- around the jet ---------- */

  /* flares(ctx, map, list, opts) — decoy flares and their smoke: each { p0, v0, t, seed } (world m, m/s, seconds since it was thrown: give it on twos) is a burning star at IB.flarePath(p0, v0, t) — a yellow star with a paper core and short rays re-rolled every drawing, burning out after `burn` s (1.4) — and the curl of grey smoke it has left along its path, thickening as it spreads and fading after 3 s. */
  IB.flares = (ctx, map, list, o = {}) => {
    const burn = o.burn || 1.4, f = map.f || 1500;
    list.forEach((fl, n) => {
      if (!(fl.t > 0)) return;
      const sd = fl.seed || 5700 + n * 31, pts = [];
      for (let i = 0; i <= 14; i++) { const tt = (fl.t * i) / 14, p = IB.flarePath(fl.p0, fl.v0, tt, o); pts.push(map(p)); }
      if (!pts.every((p) => p[2] > nearZ(map))) return;
      const head = pts[pts.length - 1], U = (map.U * f) / (f + head[2]);
      const smoke = pts.slice(0, -1).filter((_, i) => fl.t * (1 - i / 14) < 3);
      if (smoke.length > 1) IB.ink(ctx, smoke, { w: MG.clamp(0.9 * U, 1.2, 26), color: '#b9b9b9', seed: sd, taper: true, wob: 1.4 });
      if (fl.t < burn) {
        const r = MG.rng(sd + Math.round(fl.t * 12)), R = MG.clamp(0.7 * U, 4, 34) * (1 - 0.35 * (fl.t / burn));
        for (let i = 0; i < 6; i++) { const a = r() * Math.PI * 2, l = R * (1.5 + r() * 0.9); IB.seg(ctx, head[0] + Math.cos(a) * R * 0.6, head[1] + Math.sin(a) * R * 0.6, head[0] + Math.cos(a) * l, head[1] + Math.sin(a) * l, { w: Math.max(1, R * 0.22), color: C.mustard, wob: 0, seed: sd + 10 + i }); }
        IB.oval(ctx, head[0], head[1], R, R, { fill: C.yellow, w: Math.max(1, R * 0.18), color: C.mustard, n: 10, seed: sd + 20 });
        IB.oval(ctx, head[0], head[1], R * 0.45, R * 0.45, { fill: C.paper, w: 0, n: 8, seed: sd + 21 });
      }
    });
  };

  /* contrail(ctx, map, pts, opts) — the white vapour trail a jet draws along its path in a hard turn: pts are world points from the oldest to the jet's tail; it is a paper band with grey edges, thicker where it is older and has spread (w, 0.6 m at the jet .. 2.2 m), cut where it passes behind the lens. */
  IB.contrail = (ctx, map, pts, o = {}) => {
    const f = map.f || 1500, q = pts.map(map), seed = o.seed || 5800, segs = [];
    let cur = [];
    q.forEach((p, i) => { if (p[2] > nearZ(map)) cur.push([p, i]); else { if (cur.length > 1) segs.push(cur); cur = []; } });
    if (cur.length > 1) segs.push(cur);
    segs.forEach((sg, si) => {
      const P = sg.map(([p]) => p), U = (map.U * f) / (f + P[P.length - 1][2]);
      const w = Math.max(2, (o.w || 1.4) * U);
      IB.ink(ctx, P, { w: w + 2.4, color: '#b3b3b3', seed: seed + si, taper: true, wob: 0.8 });
      IB.ink(ctx, P, { w: Math.max(1, w - 1), color: C.paper, seed: seed + si + 9, taper: true, wob: 0.8, grain: 0 });
    });
  };

  /* steam(ctx, map, puffs, opts) — catapult steam: each puff { p (world m, where it left the slot), age (s), seed } swells fast (0.5 m to 3 m, time constant 0.35 s), rises 1.4 m/s and drifts with the wind (opts.wind [x, z] m/s), and is gone after `life` s (2.4); all drawn as one mass with IB.billow (marks.js), so give them on twos. */
  IB.steam = (ctx, map, puffs, o = {}) => {
    const life = o.life || 2.4, wind = o.wind || [-6, 0], f = map.f || 1500, P = [];
    puffs.forEach((pf, i) => {
      if (pf.wisp) {   // a thread of steam leaking from the slot before a shot: a curl rising 1.6 m in its 1.2 s
        if (pf.age < 0 || pf.age >= 1.2) return;
        const r = MG.rng(pf.seed || 5900 + i * 13), a = pf.age, pts = [];
        const ph = r() * 6;
        for (let j = 0; j <= 5; j++) { const v = j / 5; pts.push(map([pf.p[0] + wind[0] * a * 0.15 * v + Math.sin(ph + v * 2.6 + a * 3) * 0.14 * v, pf.p[1] - (0.2 + 1.4 * a) * v - 0.1, pf.p[2]])); }
        if (pts.every((q) => q[2] > nearZ(map))) IB.ink(ctx, pts, { w: Math.max(1, (0.07 * map.U * f) / (f + pts[0][2])), color: '#b4b4b4', seed: (pf.seed || 5900) + 1, taper: true });
        return;
      }
      if (pf.age < 0 || pf.age >= life) return;
      const r = MG.rng(pf.seed || 5900 + i * 13), a = pf.age, sz = pf.s || 1, rad = (0.5 + 2.5 * (1 - Math.exp(-a / 0.35))) * (0.8 + r() * 0.4) * sz, up = (0.3 + 1.4 * a) * Math.sqrt(sz);
      const w = map([pf.p[0] + wind[0] * a + (r() - 0.5) * 0.8, pf.p[1] - up - rad * 0.5, pf.p[2] + wind[1] * a + (r() - 0.5) * 0.8]);
      if (w[2] < nearZ(map) + rad * map.U) return;
      P.push({ x: w[0], y: w[1], r: (rad * map.U * f) / (f + w[2]), age: a / life });
    });
    IB.billow(ctx, P.sort((a, b) => b.age - a.age), { lw: o.lw || 2.4, seed: o.seed || 5950 });
  };

  /* skyFloor(ctx, map, opts) — where the air is when nothing else is in it: the horizon far below as one grey line (points 60 km out round the lens's x, z: opts.at, on the sea opts.sea m below the world's y = 0, 3000 by default), and over it a faint undercast, flat discs of cloud 1-2.4 km across, a third of the places left open, on a deck opts.deck m below (1500), drawn far to near with a paper fill and a pale outline, so perspective lays them out toward the horizon and a banked lens tips the whole floor of the sky. Draw it first. */
  IB.skyFloor = (ctx, map, o = {}) => {
    const at = o.at || [0, 0, 0], sea = o.sea == null ? 3000 : o.sea, deck = o.deck == null ? 1500 : o.deck, seed = o.seed || 6500, NZ0 = nearZ(map) + 0.05 * (map.f || 1500);
    const sane = (p) => p[2] > NZ0 && Math.abs(p[0]) < 12000 && Math.abs(p[1]) < 12000;   // a point grazing the lens projects to millions of px, and inking that ruins the canvas for the rest of the frame
    let cur = [];
    const flush = () => { if (cur.length > 1) IB.ink(ctx, cur, { w: o.lw || 2.2, color: '#a3a3a3', seed: seed + cur.length, taper: false, wob: 0.6 }); cur = []; };
    for (let i = 0; i <= 96; i++) { const a = (i / 96) * 2 * Math.PI, p = map([at[0] + 60000 * Math.cos(a), sea, at[2] + 60000 * Math.sin(a)]); if (sane(p) && p[2] > 0) cur.push(p); else flush(); }
    flush();
    if (deck === false) return;
    const S = 2400, ci = Math.floor(at[0] / S), cj = Math.floor(at[2] / S), D = [];
    for (let i = ci - 6; i <= ci + 6; i++) for (let j = cj - 6; j <= cj + 6; j++) {
      const h = (k) => MG.hash(seed + i * 131 + k, j * 7919 + k), x = (i + h(1)) * S, z = (j + h(2)) * S, r = 500 + 700 * h(3);
      if (h(6) < 0.35) continue;
      const ring = Array.from({ length: 14 }, (_, k) => { const a = (k / 14) * 2 * Math.PI; return map([x + Math.cos(a) * r * (1 + 0.25 * Math.sin(3 * a + h(4) * 6)), deck, z + Math.sin(a) * r * 0.8]); });
      if (ring.every(sane)) D.push({ ring, z: ring.reduce((a2, p) => a2 + p[2], 0) / 14, sd: seed + 100 + i * 31 + j });
    }
    D.sort((a, b) => b.z - a.z).forEach((d) => IB.ink(ctx, d.ring, { closed: true, fill: '#f6f6f6', w: 1.4, color: '#c4c4c4', seed: d.sd, wob: 0.5 }));
  };

  /* airWisps(ctx, map, opts) — shreds of vapour fixed in the air round a point (opts.at), one in each cell of a 3-D grid opts.cell m wide (90) out to opts.reach cells (2), each a short grey streak lying along the airflow opts.dir (a world unit vector, the way the jets fly) and len m long (16). They stay where they are, so a lens flying with the jets passes them on ones: near ones whip across the frame and thicken, far ones crawl. zmin / zmax keep only those in that band of the lens's depth, to draw the far ones before a jet and the near ones after it. */
  IB.airWisps = (ctx, map, o = {}) => {
    const at = o.at || [0, 0, 0], cell = o.cell || 90, n = o.reach || 2, dir = o.dir || [1, 0, 0], len = o.len || 16, seed = o.seed || 6600, f = map.f || 1500, NZ0 = nearZ(map), W = [];
    const c = at.map((v) => Math.floor(v / cell));
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (let k = -n; k <= n; k++) {
      const I = c[0] + i, J = c[1] + j, K = c[2] + k, h = (q) => MG.hash(seed + I * 131 + J * 17 + q, K * 7919 + q);
      if (h(5) < 0.35) continue;
      const p = [(I + h(1)) * cell, (J + h(2)) * cell, (K + h(3)) * cell], L = len * (0.6 + h(4) * 0.8), a = map(p), b = map([p[0] + dir[0] * L, p[1] + dir[1] * L, p[2] + dir[2] * L]);
      if (a[2] > NZ0 && b[2] > NZ0 && a[2] >= (o.zmin == null ? -Infinity : o.zmin) && a[2] < (o.zmax == null ? Infinity : o.zmax)) W.push({ a, b, z: a[2], sd: seed + I * 7 + J * 3 + K });
    }
    W.sort((x, y) => y.z - x.z).forEach((w) => { const U = (map.U * f) / (f + w.z); IB.ink(ctx, [w.a, w.b], { w: MG.clamp(0.25 * U, 1, 9), color: '#c6c6c6', seed: w.sd, smooth: false, taper: true }); });
  };

  /* cloudBank(ctx, map, opts) — a cumulus in the world: a flat grey-shaded base and a heap of puffs above it, drawn with IB.billow as one outline, the graphite under a puff paler the larger it is on screen. at [x, y, z] is the middle of its base (m), size its width (m, 120), seed. Puffs nearer than the lens are left out, so a jet climbing through it sees the cloud open round it. */
  IB.cloudBank = (ctx, map, o = {}) => {
    const at = o.at || [0, -800, 0], size = o.size || 120, seed = o.seed || 6000, r = MG.rng(seed), f = map.f || 1500, P = [];
    for (let i = 0; i < 11; i++) {
      const u = (i / 10 - 0.5) * 2, rad = size * (0.16 + 0.12 * (1 - u * u)) * (0.8 + r() * 0.4);
      const p = map([at[0] + u * size * 0.42 + (r() - 0.5) * size * 0.08, at[1] - rad * (0.6 + (1 - u * u) * 0.9) + (i % 3) * size * 0.04, at[2] + (r() - 0.5) * size * 0.4]);
      if ((p[2] + f) / map.U < rad * 1.15) continue;   // the lens is inside this puff
      const pr = (rad * map.U * f) / (f + p[2]);
      P.push({ x: p[0], y: p[1], r: pr, age: 0.12 + 0.24 * MG.clamp((pr - 50) / 250, 0, 1) });   // a near puff's graphite underside is a broad band: it is paled (billow's tone falls with age) so a near cloud does not go dark
    }
    IB.billow(ctx, P, { lw: o.lw || 3, seed, fill: o.fill });
  };

  /* tanker(ctx, opts) — an original twin-engine tanker (not any real type's silhouette): a long round fuselage with a blunt nose and a row of windows, a low swept wing with a big engine under each half, a tall fin and a low tailplane, and a refuelling pod on a short pylon under the rear fuselage that trails the hose (IB.drogue). In body metres like IB.fighter (x to the nose, y down, z to the right wing; IB.FIGHTER's frame), placed by pos and att through IB.jetFrame, drawn through map (a world lens). Look: color (#e4e5e7), accent (a cheatline along the windows; navy), lights (true: the navigation lights, mustard left, mint right, and the pod's two signal lights), pod ('ready' lights the pod's mustard light, 'go' its mint one, null both dark), lw, seed. Parts that face away are drawn behind the fuselage, as in IB.fighter. Returns { hdu (the world point where the hose leaves the pod), map, U }. */
  const TK = { body: [[24, 0.15], [23.2, 1.3], [21.5, 2.1], [18.5, 2.45], [-9, 2.45], [-15, 2.0], [-19.5, 1.2], [-22.5, 0.45]], hdu: [-9.6, 3.55, 0] };
  IB.TANKER = { len: 46.5, span: 44, hdu: TK.hdu };
  IB.tanker = (ctx, o = {}) => {
    const lens = o.map, f = lens.f || 1500, seed = o.seed || 6800, toW = IB.jetFrame(o.pos || [0, 0, 0], o.att || {}), map = (p) => lens(toW(p));
    const cg = map([0, 0, 0]), U = (lens.U * f) / (f + cg[2]), lw = o.lw || Math.min(7, Math.max(1.4, 1.4 + (46 * U) / 900)), color = o.color || '#e4e5e7', accent = o.accent || C.navy;
    const NZ0 = nearZ(lens), ok = (q) => q.every((p) => p[2] > NZ0);
    const facing = (a, n) => { const p = map(a), q = map([a[0] + n[0] * 0.5, a[1] + n[1] * 0.5, a[2] + n[2] * 0.5]); return p[2] - q[2]; };
    const back = [], front = [];
    const part = (anchor, n, draw, bias = 0) => { (facing(anchor, n) > bias ? front : back).push({ z: map(anchor)[2], draw }); };
    const plate = (pts, fill, sd, w = lw) => { const q = pts.map(map); if (ok(q)) IB.ink(ctx, q, { closed: true, smooth: false, fill, w, seed: sd, wob: 0.4 }); };
    const line = (pts, sd, w = lw * 0.55, col = C.ink) => { const q = pts.map(map); if (ok(q)) IB.ink(ctx, q, { w, color: col, seed: sd, smooth: false, taper: false, wob: 0.3 }); };
    const pod = (x0, x1, r, c, sd, fill = color) => {   // a round body of revolution from x0 to x1 about c: one outline round its sections
      const R = [[x0, r * 0.35], [x0 - (x0 - x1) * 0.15, r], [x1 + (x0 - x1) * 0.12, r], [x1, r * 0.7]].map(([x, rr]) => ring([x, rr, rr, 0, 2], 12).map((p) => map([p[0], p[1] + c[1], p[2] + c[2]])));
      if (!R.every(ok)) return;
      mass(ctx, R.slice(0, -1).map((r0, i) => hull([...r0, ...R[i + 1]])), { lw, seed: sd, fill });
    };
    [-1, 1].forEach((sd) => {
      const S = (p) => [p[0], p[1], p[2] * sd];
      // the wing: root 9.5 m chord, swept 28°, the tip 22 m out
      const wing = [[3.5, 1.5, 2.2], [-6.2, 1.5, 2.2], [-15.6, 0.7, 22], [-12.6, 0.7, 22]].map(S);
      const eng = () => { line([[-2.2, 1.3, 8.2], [-3.6, 2.2, 8.2]].map(S), seed + 6 + sd, lw * 1.3, '#9a9a9a'); pod(1.6, -5.4, 1.35, [0, 2.9, 8.2 * sd], seed + 8 + sd); const ex = map([-5.4, 2.9, 8.2 * sd]); if (ok([ex])) { const r = (0.75 * lens.U * f) / (f + ex[2]); if (facing([-5.4, 2.9, 8.2 * sd], [-1, 0, 0]) > 0) IB.oval(ctx, ex[0], ex[1], r * 0.8, r, { fill: DARK, w: lw * 0.6, n: 12, seed: seed + 10 + sd }); } };
      part([-6, 1.1, 10 * sd], [0, 1, 0.05 * sd], () => {   // the wing seen from below: the engine hangs in front of it
        plate(wing, color, seed + 12 + sd);
        line([[-5.2, 1.5, 3], [-13.4, 0.75, 19.5]].map(S), seed + 14 + sd, lw * 0.45, '#8a8a8a');   // flap line
        eng();
      }, 0);
      part([-6, 1.0, 10 * sd], [0, -1, 0.05 * sd], () => { eng(); plate(wing, color, seed + 12 + sd); line([[-5.2, 1.45, 3], [-13.4, 0.7, 19.5]].map(S), seed + 14 + sd, lw * 0.45, '#8a8a8a'); }, 0);
      if (o.lights) part([-14, 0.7, 22 * sd], [0, 0, sd], () => { const q = map([-14.1, 0.65, 22.1 * sd]); if (q[2] > NZ0) glow(ctx, q, Math.max(3, (0.35 * lens.U * f) / (f + q[2])), sd > 0 ? C.mint : C.mustard, seed + 16 + sd, lw * 0.4); }, -0.8);
      part([-19.5, -0.6, 4 * sd], [0, -0.3 * sd, sd], () => plate([[-17.3, -0.5, 1.5], [-21, -0.5, 1.5], [-23.4, -0.7, 8.4], [-21.6, -0.7, 8.4]].map(S), color, seed + 18 + sd));   // the tailplane
    });
    part([-18.5, -6, 0.2], [0, 0, 1], () => { plate([[-14.5, -2.0, 0], [-19.8, -10.6, 0], [-22.6, -10.6, 0], [-22.4, -1.4, 0]], color, seed + 20); plate([[-18.7, -8.9, 0], [-19.8, -10.6, 0], [-22.6, -10.6, 0], [-22.5, -8.9, 0]], accent, seed + 21, lw * 0.6); }, -2);   // the fin, its top in the accent: drawn over the body unless the lens is below it
    const below = facing([0, 2.45, 0], [0, 1, 0]) > 0;
    // the pod on its pylon under the rear fuselage, and its lights
    const drawPod = () => {
      line([[-7.2, 2.3, 0], [-8.2, 3.1, 0]], seed + 30, lw * 2.4, '#9a9a9a');
      pod(-6.4, -9.6, 0.55, [0, 3.55, 0], seed + 31);
      const hole = map(TK.hdu); if (ok([hole])) { const r = (0.38 * lens.U * f) / (f + hole[2]); IB.oval(ctx, hole[0], hole[1], r, r, { fill: DARK, w: lw * 0.5, n: 10, seed: seed + 33 }); }
      if (o.lights) [['ready', C.mustard, -7.3], ['go', C.mint, -7.9]].forEach(([nm, col, x], i) => { const q = map([x, 3.6, 0.56]); if (q[2] > NZ0 && facing([x, 3.6, 0.56], [0, 0.2, 1]) > -0.3) { const r = Math.max(2.5, (0.16 * lens.U * f) / (f + q[2])); if (o.pod === nm) glow(ctx, q, r, col, seed + 34 + i * 10, lw * 0.4); else IB.oval(ctx, q[0], q[1], r, r, { fill: '#5a5a5a', w: Math.max(0.8, lw * 0.4), n: 8, seed: seed + 34 + i }); } });
    };
    if (below) front.push({ z: map([-8, 3.55, 0])[2], draw: drawPod });   // seen from below the pod hangs nearer than the body: it sorts in with the wings
    back.sort((a, b) => b.z - a.z).forEach((p) => p.draw());
    if (!below) drawPod();
    // the fuselage: one outline round its sections
    const R = TK.body.map(([x, r]) => ring([x, r, r, 0, 2], 16).map(map));
    if (R.every(ok)) {
      const H = R.slice(0, -1).map((r0, i) => hull([...r0, ...R[i + 1]]));
      mass(ctx, H, { lw, seed: seed + 40, fill: color });
      // the cheatline and windows on the side toward the lens, the cockpit glass at the nose
      const sd = facing([0, 0, 2.45], [0, 0, 1]) > 0 ? 1 : -1;
      if (Math.abs(facing([0, 0, 2.45 * sd], [0, 0, sd])) > 0.02) {
        line([[20.5, -0.15, 2.4 * sd], [-14, -0.15, 2.36 * sd]], seed + 42, lw * 1.6, accent);
        for (let x = 17; x > -12; x -= 2.1) line([[x, -0.75, 2.38 * sd], [x - 0.5, -0.75, 2.38 * sd]], seed + 44 + Math.round(x), lw * 1.4, '#6a6a6a');
        plate([[22.6, -0.9, 0.9 * sd], [21.2, -1.3, 1.6 * sd], [21.1, -0.75, 1.95 * sd], [22.4, -0.5, 1.2 * sd]], DARK, seed + 46, lw * 0.6);
      }
    }
    front.sort((a, b) => b.z - a.z).forEach((p) => p.draw());
    return { hdu: toW(TK.hdu), map, U };
  };

  /* drogue(ctx, map, opts) — the refuelling hose and its basket. from: the drum's exit (world m, IB.tanker's hdu); at: the basket's coupling (world m), where the probe locks in; axis: the way the basket's mouth faces (a world unit vector, back along the flight: [-1, 0, 0]); sag (m): how far the hose's middle hangs (IB.hoseCurve), slack added when a fighter pushes it forward. The hose is a dark tube 0.14 m thick with a pale line along it; the basket a ring of 12 ribs from a 0.2 m collar to a 0.65 m canopy ring 0.9 m back, its fabric paper, with lights: a mint dot on every third rib's tip at night (lit: true). k (the drawing) shivers the canopy's ribs on twos (flutter, 0..1). seed. */
  IB.drogue = (ctx, map, o = {}) => {
    const f = map.f || 1500, seed = o.seed || 6900, A = o.from, B = o.at, ax = o.axis || [-1, 0, 0], sag = o.sag == null ? 1.5 : o.sag, k = o.k || 0, NZ0 = nearZ(map);
    const px = (p) => (map.U * f) / (f + map(p)[2]);
    // the hose
    const H = []; for (let i = 0; i <= 24; i++) H.push(IB.hoseCurve(A, B, sag, i / 24));
    const Q = H.map(map);
    if (Q.every((q) => q[2] > NZ0)) {
      const w0 = Math.max(2, 0.14 * px(A)), w1 = Math.max(2, 0.14 * px(B));
      IB.ink(ctx, Q, { w: (w0 + w1) / 2 + 1.4, color: C.ink, seed, taper: false, wob: 0.3 });
      IB.ink(ctx, Q, { w: Math.max(1, (w0 + w1) / 2 - 1.2), color: '#4a4d52', seed: seed + 1, taper: false, wob: 0.3 });
      IB.ink(ctx, Q, { w: Math.max(0.8, (w0 + w1) / 9), color: '#9a9ea4', seed: seed + 2, taper: false, wob: 0.3 });
    }
    // the basket: an orthonormal frame round its axis
    const up = Math.abs(ax[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nz = (v) => { const l = Math.hypot(...v); return v.map((c) => c / l); };
    const e1 = nz(cr(ax, up)), e2 = nz(cr(ax, e1)), P = (s, r, a) => [B[0] + ax[0] * s + (e1[0] * Math.cos(a) + e2[0] * Math.sin(a)) * r, B[1] + ax[1] * s + (e1[1] * Math.cos(a) + e2[1] * Math.sin(a)) * r, B[2] + ax[2] * s + (e1[2] * Math.cos(a) + e2[2] * Math.sin(a)) * r];
    const N = 12, fl = (o.flutter == null ? 0.5 : o.flutter) * 0.05, rim = Array.from({ length: N }, (_, i) => { const a = (i / N) * 2 * Math.PI, r = MG.rng(seed + 10 + i + k * 13)(); return P(0.9 + fl * (r - 0.5) * 4, 0.65 * (1 + fl * (r - 0.5)), a); });
    const collar = Array.from({ length: N }, (_, i) => P(0, 0.2, (i / N) * 2 * Math.PI)), coll2 = Array.from({ length: N }, (_, i) => P(-0.35, 0.16, (i / N) * 2 * Math.PI));
    const all = [...rim, ...collar, ...coll2].map(map);
    if (!all.every((q) => q[2] > NZ0)) return;
    const mouth = map(P(0.9, 0, 0)), base = map(B), open = mouth[2] < base[2];   // the mouth faces the lens: its inside shows
    const lw = Math.max(1.2, Math.min(4, 0.05 * px(B)));
    const R = rim.map(map), Cq = collar.map(map);
    IB.ink(ctx, hull([...R, ...Cq]), { closed: true, fill: C.paper, w: lw, seed: seed + 30, wob: 0.4 });   // the canopy's outline
    IB.ink(ctx, hull([...Cq, ...coll2.map(map)]), { closed: true, fill: '#6a6d72', w: lw, seed: seed + 31, smooth: false });   // the collar
    if (open) IB.ink(ctx, R, { closed: true, fill: '#f6f6f6', w: lw * 0.8, seed: seed + 32, wob: 0.4 });   // the rim, the inside of the cone within it
    R.forEach((q, i) => { const c = Cq[i]; if (open || (q[2] + c[2]) / 2 < base[2] + 1e9) IB.ink(ctx, [c, q], { w: lw * 0.6, color: '#7a7a7a', seed: seed + 40 + i, taper: false, smooth: false }); });   // the ribs
    if (open) IB.ink(ctx, Cq, { closed: true, fill: DARK, w: lw * 0.6, seed: seed + 33 });   // looking into the mouth: the coupling, dark
    if (o.lit) R.forEach((q, i) => { if (i % 3 === 0) glow(ctx, q, Math.max(2, 0.07 * px(rim[i])), C.mint, seed + 50 + i * 10, lw * 0.4); });
  };

  /* nightSky(ctx, map, opts) — night in line and graphite only, no dark fill: stars fixed at infinity (the lens's turn moves them, its flight does not) as small ink points and a few four-pointed glints, a thin crescent moon in outline (moon: a world direction, false for none), the horizon far below as a faint line (sea m under the world's y = 0, 3000), and a graphite stipple deepening the sky toward the top of the frame (vignette 0..1, 0.6); lights on the jets burn with short rays (a glow). Draw it first. n stars (160), seed. */
  IB.nightSky = (ctx, map, o = {}) => {
    const seed = o.seed || 6950, n = o.n || 160, r = MG.rng(seed), f = map.f || 1500, eye = map.eye || [0, 0, 0], NZ0 = nearZ(map);
    for (let i = 0; i < n; i++) {
      const az = r() * 2 * Math.PI, el = Math.asin(0.05 + r() * 0.95) * (r() < 0.85 ? 1 : -0.3), big = r(), d = [Math.cos(el) * Math.cos(az), -Math.sin(el), Math.cos(el) * Math.sin(az)];
      const q = map([eye[0] + d[0] * 50000, eye[1] + d[1] * 50000, eye[2] + d[2] * 50000]);
      if (!(q[2] > NZ0) || q[0] < -20 || q[0] > 1940 || q[1] < -20 || q[1] > 1100) continue;
      if (big > 0.9) { const s = 6 + (big - 0.9) * 110; IB.seg(ctx, q[0] - s, q[1], q[0] + s, q[1], { w: 2, seed: seed + i }); IB.seg(ctx, q[0], q[1] - s, q[0], q[1] + s, { w: 2, seed: seed + i + 1 }); IB.seg(ctx, q[0] - s * 0.4, q[1] - s * 0.4, q[0] + s * 0.4, q[1] + s * 0.4, { w: 1.2, seed: seed + i + 2 }); IB.seg(ctx, q[0] - s * 0.4, q[1] + s * 0.4, q[0] + s * 0.4, q[1] - s * 0.4, { w: 1.2, seed: seed + i + 3 }); }
      else IB.oval(ctx, q[0], q[1], 1.6 + big * 2.2, 1.6 + big * 2.2, { fill: C.ink, w: 0, n: 6, seed: seed + i });
    }
    if (o.moon !== false) {
      const m = o.moon || [0.5, -0.55, 0.65], l = Math.hypot(...m), q = map([eye[0] + (m[0] / l) * 50000, eye[1] + (m[1] / l) * 50000, eye[2] + (m[2] / l) * 50000]);
      if (q[2] > NZ0 && q[0] > -100 && q[0] < 2020 && q[1] > -100 && q[1] < 1180) {
        const R = o.moonR || 46, outer = IB.ellipse(q[0], q[1], R, R, 28).slice(5, 20), inner = IB.ellipse(q[0] + R * 0.42, q[1] - R * 0.12, R * 0.86, R * 0.92, 28).slice(5, 20).reverse();
        IB.ink(ctx, [...outer, ...inner], { closed: true, fill: C.paper, w: 2.2, seed: seed + 900 });
      }
    }
    if (o.sea !== false) IB.skyFloor(ctx, map, { at: eye, sea: o.sea || 3000, deck: false, seed: seed + 950, lw: 1.6 });
    const v = o.vignette == null ? 0.6 : o.vignette;
    if (v > 0) IB.shade(ctx, 0, 0, 1920, 260, { from: 'top', alpha: 0.14 * v, seed: seed + 960, reach: 2.2 });   // the sky deepening overhead
  };

  /* glideLight(ctx, [x, y], opts) — an original glide-slope light for the pilot on approach (not any real system's design): a dark housing with a column of five lenses, the lit one (ball, -2 high .. 2 low, fractions light two) yellow, and a row of mint datum lights on each side; the lowest lens burns mustard. waveOff: true flashes the lavender lights over it on twos (k). s scales it (300 px tall at 1). */
  IB.glideLight = (ctx, [x, y], o = {}) => {
    const s = o.s || 1, seed = o.seed || 6100, ball = o.ball || 0, lw = 3 * s;
    IB.ink(ctx, [[x - 60 * s, y - 160 * s], [x + 60 * s, y - 160 * s], [x + 60 * s, y + 160 * s], [x - 60 * s, y + 160 * s]], { closed: true, smooth: false, fill: C.charcoal, w: lw, seed });
    for (let i = -2; i <= 2; i++) {
      const on = Math.max(0, 1 - Math.abs(i - ball)), cy = y + i * 56 * s;
      IB.oval(ctx, x, cy, 24 * s, 24 * s, { fill: on > 0.35 ? (i === 2 ? C.mustard : C.yellow) : '#4a4a4a', w: lw * 0.7, n: 12, seed: seed + 3 + i });
      if (on > 0.35) IB.oval(ctx, x - 6 * s, cy - 6 * s, 7 * s, 7 * s, { fill: C.paper, w: 0, n: 8, seed: seed + 9 + i });
    }
    [-1, 1].forEach((sd) => {
      IB.ink(ctx, [[x + sd * 70 * s, y - 14 * s], [x + sd * 330 * s, y - 14 * s], [x + sd * 330 * s, y + 14 * s], [x + sd * 70 * s, y + 14 * s]], { closed: true, smooth: false, fill: C.charcoal, w: lw, seed: seed + 20 + sd });
      for (let j = 0; j < 4; j++) IB.oval(ctx, x + sd * (110 + j * 62) * s, y, 13 * s, 13 * s, { fill: o.datum === false ? '#4a4a4a' : C.mint, w: lw * 0.6, n: 10, seed: seed + 30 + j + sd * 5 });
      if (o.waveOff) IB.oval(ctx, x + sd * 34 * s, y - 196 * s, 18 * s, 18 * s, { fill: (o.k || 0) % 2 ? C.lavender : '#4a4a4a', w: lw * 0.7, n: 10, seed: seed + 40 + sd });
    });
  };

  /* carrier(ctx, map, opts) — the ship in IB.world metres: the flight deck is y = 0, x runs to the bow (stern at -160, bow at +168), z to starboard. The hull falls 18 m to the waterline, where short blue strokes stand in for the sea (wake: the two arms of the wake behind the stern). On deck, in grey and ink only: the angled landing area's edges and centre line (axis LAND: from the ramp at x -152, z -4, 9° to port), the arresting wires across it (wires: their distances from the ramp, 4 by default; caught: { i, hook: [x, z] } pulls wire i into a V to the hook's point, wireW its width on screen for a close-up), the bow catapult (cat: { z, x0, x1, shuttle }: the slot, and the shuttle where the jet's bar sits), the jet blast deflector behind it (jbd 0..1 raised, at jbdX), and the island on the starboard side with its mast. lw scales the outline (3 near; give less for a far ship). Faces that turn away are dropped; whatever lies behind the lens is cut. Returns { land (deck point at distance s along the landing axis, and offset), wire (the ends of wire i) }. */
  const DECK = [[-160, -20], [-160, 30], [40, 38], [150, 30], [168, 12], [168, -10], [120, -26], [30, -32], [-60, -42], [-150, -28]];
  const LAND = { x: -152, z: -4, a: -9 * (Math.PI / 180) };
  const landAt = (s, off = 0) => [LAND.x + s * Math.cos(LAND.a) - off * Math.sin(LAND.a), 0, LAND.z + s * Math.sin(LAND.a) + off * Math.cos(LAND.a)];
  IB.carrierLand = landAt;
  IB.carrier = (ctx, map, o = {}) => {
    const f = map.f || 1500, lw = o.lw || 3, seed = o.seed || 6200, NZ0 = nearZ(map), ok = (q) => q.every((p) => p[2] > NZ0);
    const seg = (a, b, w, color, sd) => {   // a line in the world, clipped at the lens
      const n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2], b[1] - a[1]) / 6)), pts = [];
      for (let i = 0; i <= n; i++) pts.push(map([MG.lerp(a[0], b[0], i / n), MG.lerp(a[1], b[1], i / n), MG.lerp(a[2], b[2], i / n)]));
      let cur = [];
      const flush = () => { if (cur.length > 1) IB.ink(ctx, cur, { w, color, seed: sd + cur.length, taper: false, smooth: false, wob: 0.4 }); cur = []; };
      pts.forEach((p) => (p[2] > NZ0 ? cur.push(p) : flush()));
      flush();
    };
    const dash = (a, b, len, gap, w, color, sd) => { const L = Math.hypot(b[0] - a[0], b[2] - a[2]); for (let s0 = 0, i = 0; s0 < L; s0 += len + gap, i++) { const u0 = s0 / L, u1 = Math.min(1, (s0 + len) / L); seg([MG.lerp(a[0], b[0], u0), a[1], MG.lerp(a[2], b[2], u0)], [MG.lerp(a[0], b[0], u1), a[1], MG.lerp(a[2], b[2], u1)], w, color, sd + i); } };
    const face = (pts, fill, sd, w = lw) => { const c = nearCast(map, pts); if (c.pts.length > 2 && c.front) IB.ink(ctx, c.pts, { closed: true, smooth: false, fill, w, seed: sd, wob: 0.4 }); return c; };
    // hull sides and stern: the deck outline dropped 18 m and drawn in a little; faces turned away are skipped (the hull is convex)
    const top = DECK.map(([x, z]) => [x, 0, z]), bot = DECK.map(([x, z]) => [x * 0.96 + 4, 18, z * 0.82]);
    const seen = DECK.map((_, i) => { const j = (i + 1) % DECK.length; return face([top[i], bot[i], bot[j], top[j]], C.bg, seed + i).front; });
    // the sea at the waterline and the wake
    if (o.sea !== false) {
      const r = MG.rng(seed + 90 + (o.k || 0));
      for (let i = 0; i < DECK.length; i++) { const j = (i + 1) % DECK.length; if (!seen[i]) continue; for (let s0 = 0; s0 < 1; s0 += 0.12) { const p = [MG.lerp(bot[i][0], bot[j][0], s0 + r() * 0.06), 18.2, MG.lerp(bot[i][2], bot[j][2], s0 + r() * 0.06)]; const dir = [bot[j][0] - bot[i][0], bot[j][2] - bot[i][2]], L = Math.hypot(...dir) || 1; seg(p, [p[0] + (dir[0] / L) * 7, 18.2, p[2] + (dir[1] / L) * 7], lw * 0.8, C.blue, seed + 100 + i * 10 + Math.round(s0 * 10)); } }
      if (o.wake !== false) [-1, 1].forEach((sd) => { for (let i = 0; i < 9; i++) { const x = -175 - i * 26 - r() * 10, z = sd * (16 + i * 7) + 4; seg([x, 18.2, z], [x - 12, 18.2, z + sd * 3], lw * 0.8, C.blue, seed + 200 + i + sd * 20); } });
    }
    // the deck itself, its edge and markings
    // on each side that shows: the catwalk under the deck edge and a row of openings along the hangar deck
    DECK.forEach((_, i) => {
      if (!seen[i]) return;
      const j = (i + 1) % DECK.length, at = (u, y, inset = 0) => [MG.lerp(top[i][0], top[j][0], u) * (1 - inset) + MG.lerp(bot[i][0], bot[j][0], u) * inset, y, MG.lerp(top[i][2], top[j][2], u) * (1 - inset) + MG.lerp(bot[i][2], bot[j][2], u) * inset];
      seg(at(0, 1.6, 0.09), at(1, 1.6, 0.09), lw * 0.7, C.ink, seed + 60 + i);
      const L = Math.hypot(top[j][0] - top[i][0], top[j][2] - top[i][2]);
      for (let s0 = 14; s0 < L - 10; s0 += 26) { const u0 = s0 / L, u1 = (s0 + 9) / L; const c = nearCast(map, [at(u0, 6, 0.33), at(u1, 6, 0.33), at(u1, 9.5, 0.53), at(u0, 9.5, 0.53)]); if (c.pts.length > 2 && c.front) IB.ink(ctx, c.pts, { closed: true, smooth: false, fill: C.charcoal, w: lw * 0.6, seed: seed + 70 + i * 20 + s0 }); }
    });
    if (map([0, -1, 0])[2] < map([0, 0, 0])[2]) { const c = nearCast(map, top); if (c.pts.length > 2) IB.ink(ctx, c.pts, { closed: true, smooth: false, fill: C.bg, w: lw, seed: seed + 40, wob: 0.4 }); }   // the deck, seen from above
    const L0 = landAt(0), L1 = landAt(230);
    [-11, 11].forEach((off, i) => dash(landAt(0, off), landAt(215, off), 6, 4, lw * 0.6, '#9a9a9a', seed + 300 + i * 40));
    dash(L0, L1, 9, 6, lw * 0.7, '#9a9a9a', seed + 400);
    // the wires: steel across the landing area on small supports; a caught one runs from its two sheaves to the hook
    (o.wires || [42, 54, 66, 78]).forEach((s, i) => {
      const a = landAt(s, -15), b = landAt(s, 15);
      if (o.caught && o.caught.i === i) { const h = [o.caught.hook[0], -0.05, o.caught.hook[1]], ww = o.wireW || lw * 1.1; seg(a, h, ww, DARK, seed + 500 + i); seg(h, b, ww, DARK, seed + 510 + i); }   // a wire under load, drawn heavier
      else { seg([a[0], -0.12, a[2]], [b[0], -0.12, b[2]], lw * 0.7, DARK, seed + 500 + i); [-10, 0, 10].forEach((dz, j) => { const p = landAt(s, dz); seg([p[0] - 0.4, 0, p[2]], [p[0], -0.14, p[2]], lw * 0.6, DARK, seed + 520 + i * 3 + j); }); }
      [a, b].forEach((p, j) => seg([p[0] - 1, 0, p[2]], [p[0] + 1, 0, p[2]], lw * 1.4, DARK, seed + 540 + i * 2 + j));   // the sheaves at each end
    });
    // the bow catapult: the slot (two lines), the shuttle, and the jet blast deflector behind
    const cat = o.cat || { z: 8, x0: 60, x1: 160, shuttle: 64 };
    [-0.18, 0.18].forEach((dz, i) => seg([cat.x0, 0, cat.z + dz], [cat.x1, 0, cat.z + dz], lw * 0.55, DARK, seed + 600 + i));
    const sx = cat.shuttle;
    face([[sx - 0.7, -0.25, cat.z - 0.3], [sx + 0.7, -0.25, cat.z - 0.3], [sx + 0.7, -0.25, cat.z + 0.3], [sx - 0.7, -0.25, cat.z + 0.3]], DARK, seed + 610, lw * 0.6);
    seg([sx - 0.7, -0.25, cat.z - 0.3], [sx - 0.7, 0, cat.z - 0.3], lw * 0.6, DARK, seed + 612);
    const jx = o.jbdX == null ? cat.x0 - 16 : o.jbdX, ja = (o.jbd || 0) * 0.95, jh = 4.2;
    if (ja > 0.01) {
      const tp = (z) => [jx - Math.cos(ja) * jh, -Math.sin(ja) * jh, z];
      for (let p = 0; p < 3; p++) { const z0 = cat.z - 6 + p * 4, z1 = z0 + 4; const c = IB.cast(map, [[jx, 0, z0], tp(z0), tp(z1), [jx, 0, z1]]); if (ok(c.pts)) { IB.ink(ctx, c.pts, { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 620 + p, wob: 0.4 }); for (let g = 1; g < 4; g++) seg([jx - (Math.cos(ja) * jh * g) / 4, (-Math.sin(ja) * jh * g) / 4, z0], [jx - (Math.cos(ja) * jh * g) / 4, (-Math.sin(ja) * jh * g) / 4, z1], lw * 0.4, '#8a8a8a', seed + 630 + p * 4 + g); } }
      seg([jx - 3.2, 0, cat.z - 2], tp(cat.z - 2).map((v, i) => (i === 1 ? v * 0.6 : i === 0 ? jx - Math.cos(ja) * jh * 0.6 : v)), lw * 0.9, DARK, seed + 640);
    } else seg([jx, 0, cat.z - 6], [jx, 0, cat.z + 6], lw * 0.5, '#9a9a9a', seed + 641);
    // the island: two blocks, the bridge's dark windows, a mast and a radar bar
    if (o.island !== false) {
      const box = (x0, x1, z0, z1, y0, y1, fill, sd, rows = 0) => {
        const P = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
        const F = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [3, 7, 6, 2], [0, 4, 7, 3], [1, 2, 6, 5]];
        const shade = [fill, fill, fill, fill === C.bg ? '#e6e6e6' : fill, fill === C.bg ? '#dadada' : fill, fill === C.bg ? '#dadada' : fill];   // the ends a shade darker, so the block has a side
        F.map((fc, i) => ({ c: IB.cast(map, fc.map((j) => P[j])), i })).filter((e) => e.c.front && ok(e.c.pts)).sort((a, b) => b.c.z - a.c.z).forEach((e) => {
          IB.ink(ctx, e.c.pts, { closed: true, smooth: false, fill: shade[e.i], w: lw, seed: sd + e.i, wob: 0.4 });
          if (rows && e.i < 2) for (let r = 0; r < rows; r++) {   // a deck line and a row of small windows on each level of the long sides
            const zz = e.i ? z1 : z0, yy = y0 + ((y1 - y0) * (r + 1)) / (rows + 1);
            seg([x0, yy + 1.2, zz], [x1, yy + 1.2, zz], lw * 0.5, '#8a8a8a', sd + 20 + r);
            for (let w = x0 + 2; w < x1 - 2; w += 3.2) { const c = IB.cast(map, [[w, yy - 0.5, zz], [w + 1.4, yy - 0.5, zz], [w + 1.4, yy + 0.4, zz], [w, yy + 0.4, zz]]); if (ok(c.pts)) IB.ink(ctx, c.pts, { closed: true, smooth: false, fill: C.charcoal, w: 0, seed: sd + 30 + r * 40 + Math.round(w) }); }
          }
        });
      };
      // stepped tiers, far parts first: the exhaust stack aft, the base with its decks of windows, a narrower tier with a radar panel, the bridge overhanging both sides with its dark band of glass, the flight-control box on top, then the mast
      box(-1, 7, 31, 37, -12, -27, '#dadada', seed + 740);   // the stack, a shade darker than the island
      box(0, 34, 30, 38, 0, -14, C.bg, seed + 700, 2);
      box(3, 29, 30.6, 37.4, -14, -20, C.bg, seed + 705, 1);
      const panel = nearCast(map, [[13, -15, 30.55], [20, -15, 30.55], [20, -19.2, 30.55], [13, -19.2, 30.55]]);   // a flat radar face on the port side of that tier
      if (panel.pts.length > 2 && !panel.front) IB.ink(ctx, panel.pts, { closed: true, smooth: false, fill: '#5a5a5a', w: lw * 0.7, seed: seed + 745 });
      seg([3, -14.2, 30.1], [29, -14.2, 30.1], lw * 0.8, DARK, seed + 746);   // the rail of the walkway round the tier's foot
      box(6, 26, 29.6, 38.4, -20, -25, C.bg, seed + 710);
      box(6.3, 25.7, 29.4, 38.6, -21.8, -24.2, C.charcoal, seed + 720);   // the bridge's band of glass
      box(11, 21, 31.5, 36.5, -25, -28, C.bg, seed + 750);   // flight control on the roof
      // the mast: a tripod to 44 m, two yardarms, a radar bar and a dome on a stalk
      [[13, 32], [19, 32], [16, 36.5]].forEach(([mx, mz], i) => seg([mx, -28, mz], [16, -44, 33.6], lw * 1.1, DARK, seed + 760 + i));
      seg([11.5, -36, 33.6], [20.5, -36, 33.6], lw * 1.0, DARK, seed + 765);
      seg([12.5, -40.5, 33.6], [19.5, -40.5, 33.6], lw * 0.9, DARK, seed + 766);
      seg([14, -44.6, 33.6], [18, -44.6, 33.6], lw * 1.8, C.charcoal, seed + 767);
      seg([16, -44, 33.6], [16, -47, 33.6], lw * 0.8, DARK, seed + 768);
      const dome = map([16, -48.2, 33.6]), dr = (1.3 * map.U * f) / (f + dome[2]);
      if (dome[2] > NZ0 && dr > 1) IB.oval(ctx, dome[0], dome[1], dr, dr, { fill: C.paper, w: lw * 0.8, n: 12, seed: seed + 769 });
    }
    // the deck edge again on top, so markings never cross it
    return { land: landAt, wire: (i) => { const s = (o.wires || [42, 54, 66, 78])[i]; return [landAt(s, -15), landAt(s, 15)]; } };
  };

  /* canyon(ctx, map, opts) — a canyon running along +x in world metres, its floor y = 0: two rock walls at z = ±half(x) rising to height(x), each a paper face with a ragged rim, a few strata lines and cracks, graphite at its foot, and stones scattered on the floor so the ground rushes past a low jet. from..to is the stretch to draw (start it just ahead of the lens); half, height and mid (the centre line's z, for a canyon that winds) are functions of x (m: 60, 140 and 0 by default); walls: [-1, 1] picks the sides. */
  IB.canyon = (ctx, map, o = {}) => {
    const f = map.f || 1500, seed = o.seed || 6300, from = o.from == null ? 0 : o.from, to = o.to == null ? 1500 : o.to;
    const half = o.half || (() => 60), height = o.height || (() => 140), mid = o.mid || (() => 0), lw = o.lw || 3;
    const N = (s, x) => MG.hash(s, Math.floor(x)) * (1 - (x % 1)) + MG.hash(s, Math.floor(x) + 1) * (x % 1);   // smooth value noise in [0, 1]
    const rim = (x, sd) => -height(x) * (0.86 + 0.14 * N(seed + sd, x / 22)) - 10 * N(seed + sd + 3, x / 5);
    const xs = [];
    for (let x = from; x <= to; x += Math.max(2, (x - from) * 0.06 + 2)) xs.push(x);
    const NZ0 = nearZ(map), okP = (p) => p[2] > NZ0;
    // stones on the floor first
    const r0 = Math.floor(from / 9);
    for (let i = r0; i * 9 < to; i++) {
      const x = i * 9 + MG.hash(seed + 7, i) * 9, z = mid(x) + (MG.hash(seed + 8, i) - 0.5) * 1.7 * half(x), p = map([x, 0, z]), q = map([x + 2.5, 0, z]);
      if (!okP(p) || !okP(q)) continue;
      IB.seg(ctx, p[0], p[1], q[0], q[1], { w: Math.max(1, lw * 0.5), color: '#9a9a9a', seed: seed + 900 + i, wob: 0 });
    }
    (o.walls || [-1, 1]).forEach((sd) => {
      const z = (x) => mid(x) + sd * half(x), foot = xs.map((x) => map([x, 0, z(x)])), top = xs.map((x) => map([x, rim(x, sd * 11), z(x)]));
      const keep = xs.map((_, i) => okP(foot[i]) && okP(top[i]));
      const F = foot.filter((_, i) => keep[i]), T = top.filter((_, i) => keep[i]), X = xs.filter((_, i) => keep[i]);
      if (F.length < 2) return;
      IB.ink(ctx, [...F, ...T.slice().reverse()], { closed: true, smooth: false, fill: C.paper, w: 0, seed: seed + 10 + sd });
      // graphite at the foot of the wall
      for (let i = 0; i < F.length - 1; i++) { const a = F[i], b = F[i + 1], c = T[i]; const hgt = Math.min(90, Math.abs(c[1] - a[1]) * 0.1); if (hgt < 4) continue; ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); IB.shade(ctx, 0, -hgt, Math.hypot(b[0] - a[0], b[1] - a[1]), hgt, { from: 'bottom', alpha: 0.16, seed: seed + 30 + i }); ctx.restore(); }
      // strata: lines at fixed heights along the face
      [0.22, 0.4, 0.55, 0.72].forEach((v, j) => {
        let cur = [];
        const flush = () => { if (cur.length > 1) IB.ink(ctx, cur, { w: Math.max(1, lw * 0.45), color: '#8a8a8a', seed: seed + 50 + j * 7 + sd, taper: true, wob: 0.6 }); cur = []; };
        X.forEach((x, i) => { const on = N(seed + 60 + j, x / 30) > 0.35 && Math.abs(T[i][1] - F[i][1]) > 60, y = rim(x, sd * 11) * (v + 0.04 * (N(seed + 70 + j, x / 9) - 0.5)); if (on) cur.push(map([x, y, z(x) - sd * 0.5])); else flush(); void i; });
        flush();
      });
      // cracks
      for (let i = Math.floor(from / 53); i * 53 < to; i++) {
        const x = i * 53 + MG.hash(seed + 80 + sd, i) * 40, h0 = rim(x, sd * 11), a = map([x, h0 * 0.96, z(x) - sd * 0.5]), b = map([x + 2, h0 * 0.8, z(x) - sd * 0.5]);
        if (okP(a) && okP(b) && Math.abs(b[1] - a[1]) > 25) IB.ink(ctx, [a, b], { w: Math.max(1, lw * 0.5), color: '#7a7a7a', seed: seed + 100 + i, smooth: false });
      }
      IB.ink(ctx, T, { w: lw, seed: seed + 20 + sd, taper: false, smooth: false, wob: 0.5 });
      IB.ink(ctx, F, { w: lw * 0.7, seed: seed + 22 + sd, taper: false, smooth: false, wob: 0.5 });
    });
  };
})(window);
