/* props/pitch3d.js — a football ground in IB.world metres, for 3-D players (figure3d.js) filmed like a broadcast: a camera placed in the ground and aimed at a point (IB.lens3d), the pitch with its faint mowing stripes and green chalk lines (IB.pitch3d), a goal whose net is a 3-D mesh that bulges where the ball hits it (IB.goal3d), the ball with its pentagons turning with the spin and its shadow on the grass (IB.ball3d, IB.ballShadow3d), the ball's flight with bounces and roll in metres (IB.ballPath, IB.aim3d), the stands as rows of faint fans in perspective (IB.stands3d), the blank hoardings (IB.hoardings3d) and the football broadcast graphics (IB.matchGfx). Needs ink.js, solid.js and props/sports.js.

   Axes are IB.world's: x along the pitch (the goals at x = ±52.5), y down (the grass is y = 0, a head is at y = -1.7), z across (the touchlines at z = ±34). The pitch is 105 x 68 m, the goal 7.32 x 2.44 m, the ball 0.22 m across. Everything is cut at the lens's near plane before it is projected, so a line that runs past the camera ends at the frame instead of folding back across it. No team, league, sponsor or logo is drawn: teams are the palette's colours and a number, the hoardings are blank. */
(function (g) {
  const IB = g.IB, C = IB.C, MG = g.MG;
  const CHALK = '#7fca93', STRIPE = '#e6ede4', MESH = '#a4a4a4', SHADOW = '#d3d3d3', FAINT = '#b4b4b4';
  const PL = 52.5, PW = 34, GW = 3.66, GH = 2.44, BR = 0.11, NEAR = 0.8;
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  const len = (a) => Math.hypot(a[0], a[1], a[2]);
  const unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const rot = (v, k, a) => { const c = Math.cos(a), s = Math.sin(a), kv = cross(k, v), d = dot(k, v) * (1 - c); return [v[0] * c + kv[0] * s + k[0] * d, v[1] * c + kv[1] * s + k[1] * d, v[2] * c + kv[2] * s + k[2] * d]; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // px a metre at a world point (the lens's scale there), and a line width for that scale: the rig's rule (IB.figLine on the height of a 1.8 m player) times k
  const pxm = (map, p) => (map.U * map.f) / (map.f + map(p)[2]);
  const lwAt = (map, p, k = 1) => clamp((1.8 + (1.8 * pxm(map, p)) / 280) * k, 0.7, 9);
  const lim = (map) => -map.f * NEAR;
  // a 3-D polyline projected and cut at the near plane: a list of runs of stage points
  const runs = (map, pts, closed) => {
    const P = closed ? pts.concat([pts[0]]) : pts, q = P.map(map), L = lim(map), out = [];
    let cur = [];
    for (let i = 0; i < P.length; i++) {
      const inn = q[i][2] > L;
      if (i) {
        const was = q[i - 1][2] > L;
        if (was !== inn) { const u = (L + 1e-3 - q[i - 1][2]) / (q[i][2] - q[i - 1][2]), m = map(mix(P[i - 1], P[i], clamp(u, 0, 1))); cur.push(m); if (!inn) { out.push(cur); cur = []; } }
      }
      if (inn) cur.push(q[i]);
    }
    if (cur.length) out.push(cur);
    return out.filter((r) => r.length > 1);
  };
  // a flat 3-D polygon projected and cut at the near plane (Sutherland-Hodgman against one plane)
  const poly = (map, pts) => {
    const q = pts.map(map), L = lim(map), out = [];
    for (let i = 0; i < pts.length; i++) {
      const j = (i + 1) % pts.length, a = q[i][2] > L, b = q[j][2] > L;
      if (a) out.push(q[i]);
      if (a !== b) out.push(map(mix(pts[i], pts[j], clamp((L + 1e-3 - q[i][2]) / (q[j][2] - q[i][2]), 0, 1))));
    }
    return out;
  };
  // a colour taken k of the way to the stage grey: the crowd's team colours, faint behind the players
  const pale = (hex, k) => { const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (240 - v) * k)); return `rgb(${c[0]}, ${c[1]}, ${c[2]})`; };
  const onStage = (pts, m = 200) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; pts.forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }); return x1 > -m && x0 < 1920 + m && y1 > -m && y0 < 1080 + m; };
  const stroke = (ctx, map, pts, o = {}) => runs(map, pts, o.closed).forEach((r, i) => { if (onStage(r)) IB.ink(ctx, r, { taper: false, smooth: o.smooth !== false, wob: 0.4, ...o, closed: false, seed: (o.seed || 1) + i }); });

  /* lens3d({ from, to, F, at, roll }) — a camera standing at world point `from` (m; y is up-negative, so a gantry 18 m up is y = -18) aimed at `to`, with a lens of focal length F px: an IB.world map (with .f and .U) in which `to` lands on the stage point `at` ([960, 540]) and is drawn at F / distance px a metre. A long lens (F 4000-9000) from far away compresses the ground the way a broadcast's main camera does; a short one (F 600-1200) close in stretches it. roll tilts the frame (rad). Returns the map with its camera's place on it (map.eye, map.dist). */
  IB.lens3d = (o = {}) => {
    const C0 = o.from || [0, -18, -60], T = o.to || [0, 0, 0], F = o.F || 3000, d = sub(T, C0), dh = Math.hypot(d[0], d[2]), D = len(d);
    const w = IB.world({ at: o.at || [960, 540], yaw: Math.atan2(d[0], d[2]), pitch: Math.atan2(-d[1], dh), roll: o.roll || 0, f: F, s: F / D / 140, look: 0 });
    const m = (p) => w([p[0] - T[0], p[1] - T[1], p[2] - T[2]]);
    m.f = F; m.U = F / D; m.eye = C0; m.dist = D;
    return m;
  };

  /* pitch3d(ctx, map, opts) — the grass: faint mowing stripes across the pitch (bands 5.25 m wide, every other one a breath darker than the stage) and the markings in green chalk: touchlines and goal lines, the halfway line, the centre circle (9.15 m) and spot, both penalty areas (16.5 x 40.32 m) with their six-yard boxes (5.5 x 18.32 m), spots (11 m) and arcs, and the corner arcs. Lines thin with distance (the rig's width rule). opts: stripes (true), lines (true), seed. Nothing is filled but the stripes, so the pitch stays the stage's grey. */
  IB.pitch3d = (ctx, map, o = {}) => {
    const seed = o.seed || 3100, y = 0;
    if (o.stripes !== false) {
      for (let i = 0; i < 20; i += 2) {
        const x0 = -PL + i * 5.25, x1 = x0 + 5.25, sh = poly(map, [[x0, y, -PW], [x1, y, -PW], [x1, y, PW], [x0, y, PW]]);
        if (sh.length > 2 && onStage(sh, 0)) IB.ink(ctx, sh, { closed: true, smooth: false, fill: STRIPE, w: 0, seed: seed + i });
      }
    }
    if (o.lines === false) return;
    // every marking as a polyline in 2 m pieces, each piece inked at the width its distance gives it
    const L = [];
    const line = (a, b) => { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2)); for (let i = 0; i < n; i++) L.push([[a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n], [a[0] + ((b[0] - a[0]) * (i + 1)) / n, a[1] + ((b[1] - a[1]) * (i + 1)) / n]]); };
    const arc = (cx, cz, r, a0, a1) => { const n = Math.max(2, Math.ceil((Math.abs(a1 - a0) * r) / 1.6)); for (let i = 0; i < n; i++) { const p = (k) => [cx + r * Math.cos(a0 + ((a1 - a0) * k) / n), cz + r * Math.sin(a0 + ((a1 - a0) * k) / n)]; L.push([p(i), p(i + 0.5), p(i + 1)]); } };
    line([-PL, -PW], [PL, -PW]); line([-PL, PW], [PL, PW]); line([-PL, -PW], [-PL, PW]); line([PL, -PW], [PL, PW]); line([0, -PW], [0, PW]);
    arc(0, 0, 9.15, 0, Math.PI * 2);
    [-1, 1].forEach((sd) => {
      const gx = sd * PL, bx = sd * (PL - 16.5), sx = sd * (PL - 5.5);
      line([gx, -20.16], [bx, -20.16]); line([bx, -20.16], [bx, 20.16]); line([bx, 20.16], [gx, 20.16]);
      line([gx, -9.16], [sx, -9.16]); line([sx, -9.16], [sx, 9.16]); line([sx, 9.16], [gx, 9.16]);
      const px = sd * (PL - 11), a = Math.acos(5.5 / 9.15);   // the arc: the part of the 9.15 m circle round the spot outside the box
      arc(px, 0, 9.15, sd > 0 ? Math.PI - a : -a, sd > 0 ? Math.PI + a : a);
      [-1, 1].forEach((sz) => arc(gx, sz * PW, 1, sd > 0 ? (sz > 0 ? Math.PI : Math.PI / 2) : sz > 0 ? -Math.PI / 2 : 0, sd > 0 ? (sz > 0 ? 1.5 * Math.PI : Math.PI) : sz > 0 ? 0 : Math.PI / 2));
    });
    L.forEach((pts, i) => {
      const P = pts.map(([x, z]) => [x, y, z]), w = lwAt(map, P[0], 0.62);
      runs(map, P).forEach((r) => { if (onStage(r, 20)) IB.ink(ctx, r, { w, color: CHALK, taper: false, smooth: P.length > 2, wob: 0.3, seed: seed + 40 + i }); });
    });
    // the spots: a small chalk disc, flat on the grass
    [[0, 0, 0.16], [PL - 11, 0, 0.12], [-(PL - 11), 0, 0.12]].forEach(([x, z, r], i) => {
      const sh = poly(map, Array.from({ length: 12 }, (_, k) => [x + r * Math.cos((k / 12) * Math.PI * 2), y, z + r * Math.sin((k / 12) * Math.PI * 2)]));
      if (sh.length > 2 && onStage(sh, 10)) IB.ink(ctx, sh, { closed: true, fill: CHALK, w: 0, seed: seed + 900 + i });
    });
  };

  /* ---------- the goal ---------- */

  // the faces of a goal at x = gx whose net runs toward dir: { n (outward normal), c (a point on it), grid (u, v) -> point } and its frame
  const goalShape = (gx, dir) => {
    const D = 1.0, Hb = GH * 0.86, Dg = 2.0;   // the roof runs back 1 m and drops a little; the back net meets the grass 2 m behind the line
    const P = (dx, up, z) => [gx + dir * dx, -up, z];
    const quad = (A, B, Cc, Dd) => (u, v) => mix(mix(A, B, u), mix(Dd, Cc, u), v);
    return [
      { name: 'roof', n: unit([dir * 0.14, -1, 0]), c: P(D / 2, (GH + Hb) / 2, 0), grid: quad(P(0, GH, -GW), P(0, GH, GW), P(D, Hb, GW), P(D, Hb, -GW)), nu: 18, nv: 3 },
      { name: 'back', n: unit([dir * Hb, -(Dg - D), 0]), c: P((D + Dg) / 2, Hb / 2, 0), grid: quad(P(D, Hb, -GW), P(D, Hb, GW), P(Dg, 0, GW), P(Dg, 0, -GW)), nu: 18, nv: 6 },
      { name: 'near', n: [0, 0, -1], c: P(D * 0.8, GH / 2, -GW), grid: (u, v) => { const top = mix(P(0, GH, -GW), P(D, Hb, -GW), u), bot = mix(P(0, 0, -GW), P(Dg, 0, -GW), u); return mix(top, bot, v); }, nu: 4, nv: 6, edge: [P(0, GH, -GW), P(D, Hb, -GW), P(Dg, 0, -GW)] },
      { name: 'far', n: [0, 0, 1], c: P(D * 0.8, GH / 2, GW), grid: (u, v) => { const top = mix(P(0, GH, GW), P(D, Hb, GW), u), bot = mix(P(0, 0, GW), P(Dg, 0, GW), u); return mix(top, bot, v); }, nu: 4, nv: 6, edge: [P(0, GH, GW), P(D, Hb, GW), P(Dg, 0, GW)] },
      { name: 'mouth', n: [-dir, 0, 0], c: P(0, GH / 2, 0), frame: true },
    ];
  };

  /* goalParts3d(ctx, map, opts) — a goal on the line x = opts.x (52.5) whose net runs back toward opts.dir (1: +x), as pieces to sort with the players and the ball: two white posts and the crossbar (0.12 m round, an ink edge) and a light grey net in four panels (roof, back, two sides) strung as a 3-D mesh, so it is seen right from the stand, from behind the net or from the grass. Returns [{ z, draw() }]: put them in the scene's far-to-near list with everything else (a keeper in front of the mouth is drawn after the posts from the pitch, before them from behind the net).
     bulge: { at: [x, y, z], k } pushes the net out round the point where the ball hits it and draws the strings round it in toward it (k 1: 0.45 m out at the centre, falling off over 0.75 m; STYLE's six drawings 1, 1.2, 0.8, 0.4, 0.15, 0). about: the ball (a world point): each face is set in front of it when the lens and the ball lie on opposite sides of that face, behind it otherwise, so a ball in the net is behind the back net from a camera behind the goal and behind the posts from the front, whatever the faces' middles say. opts: x, dir, bulge, about, seed. */
  IB.goalParts3d = (ctx, map, o = {}) => {
    const gx = o.x == null ? PL : o.x, dir = o.dir || (gx >= 0 ? 1 : -1), seed = o.seed || 3300, b = o.bulge, faces = goalShape(gx, dir);
    // the bulge: strings near the ball go out with it and are drawn in toward it, so the mesh wraps the ball (seen from behind the goal the pinch is what shows)
    const push = b && b.k ? (p) => { const d = sub(b.at, p), r = len(d), f = b.k * Math.exp(-(r * r) / (2 * 0.75 * 0.75)); return [p[0] + dir * 0.45 * f + d[0] * 0.45 * f, p[1] + 0.05 * f + d[1] * 0.45 * f, p[2] + d[2] * 0.45 * f]; } : (p) => p;
    const about = o.about && b && b.k && len(sub(o.about, b.at)) < 0.8 ? b.at : o.about;   // a ball stretching the net is still inside it
    const zb = o.about ? map(o.about)[2] : null;   // the sort is against where the ball is drawn
    // a face's depth for the sort: its middle's, pushed to the right side of the ball's when the plane test says so
    const depth = (fc, z) => {
      if (zb == null) return z;
      const camOut = map(add(fc.c, fc.n, 0.05))[2] < map(fc.c)[2], ptOut = dot(fc.n, sub(about, fc.c)) > 0;
      return camOut !== ptOut ? Math.min(z, zb - 1e-3) : Math.max(z, zb + 1e-3);
    };
    const parts = [], r = 0.06;
    faces.forEach((fc, k) => {
      if (fc.frame) {
        const lw = lwAt(map, fc.c, 1);
        const rod = (a, c, sd) => () => runs(map, [a, c]).forEach((q) => { if (onStage(q)) IB.tube(ctx, q, { w: Math.max(3, 2 * r * pxm(map, mix(a, c, 0.5)) + lw), edge: lw, fill: C.paper, seed: seed + sd }); });
        [[[gx, 0, -GW], [gx, -GH, -GW], 1], [[gx, 0, GW], [gx, -GH, GW], 2], [[gx, -GH, -GW - r], [gx, -GH, GW + r], 3]].forEach(([a, c, sd]) => parts.push({ z: depth(fc, map(mix(a, c, 0.5))[2]), draw: rod(a, c, sd) }));
        return;
      }
      const lw = Math.max(0.8, lwAt(map, fc.c, 0.42));
      // the mesh is finer the nearer the lens (a string every 22 px, up to 4 times the far count), so a ball in the net is crossed by strings close up and a wide shot is not a grey wash
      const fine = clamp(Math.round((0.4 * pxm(map, fc.c)) / 22), 1, 4), nu = fc.nu * fine, nv = fc.nv * fine, su = Math.max(10, nv * 3), sv = Math.max(19, nu * 2);
      parts.push({ z: depth(fc, map(fc.c)[2]), draw: () => {
        for (let i = 0; i <= nu; i++) stroke(ctx, map, Array.from({ length: su }, (_, j) => push(fc.grid(i / nu, j / (su - 1)))), { w: lw, color: MESH, seed: seed + 50 + k * 200 + i, grain: 0 });
        for (let j = 0; j <= nv; j++) stroke(ctx, map, Array.from({ length: sv }, (_, i) => push(fc.grid(i / (sv - 1), j / nv))), { w: lw, color: MESH, seed: seed + 120 + k * 200 + j, grain: 0 });
        if (fc.edge) stroke(ctx, map, fc.edge, { w: lw * 1.5, color: '#8a8a8a', seed: seed + 40 + k, smooth: false });   // the side frame is two straight bars, not a hoop
      } });
    });
    return parts;
  };

  /* goal3d(ctx, map, opts) — the whole goal at once, its pieces far to near (IB.goalParts3d's opts), for a shot with nothing in or round it. */
  IB.goal3d = (ctx, map, o = {}) => IB.goalParts3d(ctx, map, o).sort((a, c) => c.z - a.z).forEach((p) => p.draw());

  /* cornerFlag3d(ctx, map, opts) — the corner post (1.5 m, white with an ink edge) at opts.at ([x, z], a corner of the pitch by default [52.5, -34]) and its flag (yellow), which flaps between two drawings: pass wave 0 | 1 and swap it on twos while there is wind. Returns { z, draw } so it sorts with the players. */
  IB.cornerFlag3d = (ctx, map, o = {}) => {
    const [x, z] = o.at || [PL, -PW], seed = o.seed || 3400, w = o.wave ? 1 : 0, top = [x, -1.5, z];
    return { z: map([x, -0.75, z])[2], draw: () => {
      const lw = lwAt(map, top, 0.9), q = runs(map, [[x, 0, z], top]);
      q.forEach((s) => IB.tube(ctx, s, { w: Math.max(2.5, 0.05 * pxm(map, top) + lw), edge: lw * 0.8, fill: C.paper, seed }));
      const fl = (w ? [[0, 0, 0], [0.2, 0.04, 0.05], [0.42, -0.02, 0.0], [0.4, 0.28, 0.02], [0.2, 0.32, 0.06], [0, 0.3, 0]] : [[0, 0, 0], [0.2, -0.03, -0.04], [0.42, 0.03, 0.02], [0.41, 0.31, 0.0], [0.2, 0.27, -0.05], [0, 0.3, 0]]).map(([a, d, c]) => [x - a * 0.7, -1.5 + d, z + a * 0.7 + c]);
      const sh = poly(map, fl);
      if (sh.length > 2) IB.ink(ctx, sh, { closed: true, fill: o.fill || C.yellow, w: lw * 0.8, seed: seed + 1 + w });
    } };
  };

  /* ---------- the ball ---------- */

  // a truncated icosahedron: the 12 pentagon centres (the icosahedron's corners), each pentagon's corners a third of the way along its 5 edges, and the 30 seams (the middle thirds)
  const PHI = (1 + Math.sqrt(5)) / 2, ICO = [];
  [1, -1].forEach((s1) => [1, -1].forEach((s2) => { ICO.push(unit([0, s1, s2 * PHI])); ICO.push(unit([s1, s2 * PHI, 0])); ICO.push(unit([s2 * PHI, 0, s1])); }));   // the cyclic permutations of (0, ±1, ±φ)
  const EDGES = [];
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) if (dot(ICO[i], ICO[j]) > 0.4) EDGES.push([i, j]);
  const PENT = ICO.map((v, i) => {
    const nb = EDGES.filter((e) => e[0] === i || e[1] === i).map((e) => ICO[e[0] === i ? e[1] : e[0]]);
    const ax = unit(cross(v, Math.abs(v[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), ay = cross(v, ax);
    return nb.map((n) => unit(add(v, n, 0.5))).sort((p, q) => Math.atan2(dot(p, ay), dot(p, ax)) - Math.atan2(dot(q, ay), dot(q, ax)));
  });

  /* ballShadow3d(ctx, map, p, opts) — the ball's shadow on the grass under its centre p: a flat grey disc that widens and pales as the ball rises (gone at 6 m), so its height reads in a wide shot. */
  IB.ballShadow3d = (ctx, map, p, o = {}) => {
    const hgt = Math.max(0, -p[1] - BR), r = BR * (1.1 + hgt * 0.12), a = clamp(0.75 - hgt * 0.12, 0, 0.75);
    if (a <= 0) return;
    const sh = poly(map, Array.from({ length: 14 }, (_, k) => [p[0] + r * 1.15 * Math.cos((k / 14) * Math.PI * 2), 0, p[2] + r * Math.sin((k / 14) * Math.PI * 2)]));
    if (sh.length < 3) return;
    ctx.save(); ctx.globalAlpha = a; IB.ink(ctx, sh, { closed: true, fill: SHADOW, w: 0, seed: o.seed || 3500 }); ctx.restore();
  };

  /* ball3d(ctx, map, p, opts) — the ball (0.22 m) with its centre at world point p: a white sphere with black pentagons and the seams between them, turned by `spin` rad about `axis` (default [0, 0, 1], a ball rolling toward +x: rolling d metres is spin d / 0.11; IB.rollAxis(v) gives the axis for a ball moving along v), its shadow on the grass (shadow: false to draw it yourself with IB.ballShadow3d first), and speed lines behind it while it moves fast on screen (vel: its velocity, m/s). opts: spin, axis, vel, shadow, lw, seed. Returns { at: stage centre, r: radius px }. */
  IB.ball3d = (ctx, map, p, o = {}) => {
    const q = map(p), seed = o.seed || 3600;
    if (q[2] < lim(map)) return { at: q, r: 0 };
    if (o.shadow !== false) IB.ballShadow3d(ctx, map, p, { seed: seed + 1 });
    const r = BR * pxm(map, p), lw = o.lw || clamp(lwAt(map, p, 1), 1, 7);
    if (o.vel) { const v = o.vel, q2 = map(add(p, v, -0.04)); IB.ballTrail(ctx, [q[0], q[1]], [(q[0] - q2[0]) / 0.04, (q[1] - q2[1]) / 0.04], { r: r + lw, seed: seed + 2 }); }
    if (r < 1.5) { IB.oval(ctx, q[0], q[1], Math.max(1.2, r), Math.max(1.2, r), { fill: C.paper, w: 1, n: 8, seed }); return { at: q, r }; }
    IB.oval(ctx, q[0], q[1], r, r, { fill: C.paper, w: 0, n: 18, seed });
    if (r > 3) {
      const ax = unit(o.axis || [0, 0, 1]), sp = o.spin || 0, turn = (v) => rot(v, ax, sp);
      const facing = (v) => map(add(p, v, BR))[2] - q[2];   // negative: that side of the ball looks at the lens
      ctx.save(); ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, Math.PI * 2); ctx.clip();
      PENT.forEach((pent, i) => {
        if (facing(turn(ICO[i])) > BR * map.U * 0.3) return;   // a patch whose middle has turned past the rim
        IB.ink(ctx, pent.map((v) => map(add(p, turn(v), BR))), { closed: true, smooth: false, fill: C.ink, w: 0, seed: seed + 10 + i });
      });
      if (r > 6) EDGES.forEach(([i, j], k) => {
        const a = turn(ICO[i]), c = turn(ICO[j]);
        const ends = [unit(mix(a, c, 1 / 3)), unit(mix(a, c, 0.5)), unit(mix(a, c, 2 / 3))];
        if (facing(ends[1]) > 0) return;
        IB.ink(ctx, ends.map((v) => map(add(p, v, BR))), { w: Math.max(0.8, lw * 0.4), taper: false, seed: seed + 40 + k, grain: 0, wob: 0.2 });
      });
      ctx.restore();
    }
    IB.oval(ctx, q[0], q[1], r, r, { w: lw, n: 18, seed: seed + 5 });
    return { at: q, r };
  };

  /* rollAxis(v) — the axis a ball turns about when it rolls or flies along v ([vx, vy, vz] or [vx, vz] on the grass): pass it to ball3d's axis, with spin = distance / 0.11. */
  IB.rollAxis = (v) => { const h = v.length === 2 ? [v[0], 0, v[1]] : [v[0], 0, v[2]]; return unit(cross([0, -1, 0], unit(h))); };

  /* ballPath(o, t) — the ball t s after it left o.p ([x, y, z], its centre: y = -0.11 on the grass) with velocity o.v ([vx, vy, vz] m/s, y down: a lofted ball has vy < 0): IB.flight's gravity, bounces and roll worked out in metres along the ball's line over the ground. o.e the share of vertical speed kept at a bounce (0.55 on grass), o.mu of horizontal speed (0.8), o.roll how fast a rolling ball slows (m/s², 1.2 on grass), o.settle the slowest bounce (0.5 m/s: slower and it rolls). Returns { p, v, bounces, rolling, d (metres it has travelled over the ground: spin = d / 0.11) }. */
  IB.ballPath = (o, t) => {
    const [vx, vy, vz] = o.v, vh = Math.hypot(vx, vz), ux = vh ? vx / vh : 1, uz = vh ? vz / vh : 0;
    const f = IB.flight({ p: [0, o.p[1]], v: [vh, vy], g: 9.81, floor: -BR, e: o.e == null ? 0.55 : o.e, mu: o.mu == null ? 0.8 : o.mu, settle: o.settle == null ? 0.5 : o.settle, roll: o.roll == null ? 1.2 : o.roll }, Math.max(0, t));
    return { p: [o.p[0] + ux * f.p[0], f.p[1], o.p[2] + uz * f.p[0]], v: [ux * f.v[0], f.v[1], uz * f.v[0]], bounces: f.bounces, rolling: f.rolling, d: f.p[0] };
  };

  /* aim3d(p0, p1, T) — the launch velocity (m/s) that carries the ball from p0 to p1 in T s under gravity, ignoring bounces: a pass or a shot planned by where and when it arrives. */
  IB.aim3d = (p0, p1, T) => { const [vx, vy] = IB.aim([p0[0], p0[1]], [p1[0], p1[1]], T, 9.81); return [vx, vy, (p1[2] - p0[2]) / T]; };

  /* curl3d(o, t) — a struck ball with spin, t s after it left o.p ([x, y, z]) at o.v (m/s): gravity plus the steady push of its spin, o.a ([ax, ay, az] m/s², the Magnus force over the ball's mass: 4-8 m/s² across the flight bends a curled corner or free kick 1-2 m off its chord; ay > 0 is a topspin dip on top of gravity), so it swerves in the air instead of flying straight over the ground. No bounces: hand it to IB.ballPath where it lands. Returns { p, v }. */
  IB.curl3d = (o, t) => { const a = o.a || [0, 0, 0], A = [a[0], a[1] + 9.81, a[2]]; return { p: [0, 1, 2].map((i) => o.p[i] + o.v[i] * t + (A[i] * t * t) / 2), v: [0, 1, 2].map((i) => o.v[i] + A[i] * t) }; };

  /* aimCurl3d(p0, p1, T, a) — the launch velocity that carries a ball swerving at a (IB.curl3d's) from p0 to p1 in T s: a corner or free kick planned by where it is met and when. */
  IB.aimCurl3d = (p0, p1, T, a = [0, 0, 0]) => [0, 1, 2].map((i) => (p1[i] - p0[i]) / T - (((i === 1 ? 9.81 : 0) + a[i]) * T) / 2);

  /* ---------- around the pitch ---------- */

  // the unit direction on the grass from the line a-b away from the middle of the pitch
  const awayFrom = (a, b) => { const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0], d[1]) || 1; let n = [d[1] / l, -d[0] / l]; const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (n[0] * m[0] + n[1] * m[1] < 0) n = [-n[0], -n[1]]; return n; };

  /* hoardings3d(ctx, map, opts) — the low boards round the pitch: blank panels (no brands) 0.9 m tall and `panel` m wide (6), alternating white and pale grey, standing on the line from `from` to `to` ([x, z] on the grass) and facing the pitch. opts: from, to, h, panel, seed. */
  IB.hoardings3d = (ctx, map, o = {}) => {
    const A = o.from || [-60, 38], B = o.to || [60, 38], h = o.h || 0.9, pw = o.panel || 6, seed = o.seed || 3700, L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.ceil(L / pw);
    const at = (u) => [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u];
    const list = [];
    for (let i = 0; i < n; i++) { const a = at(i / n), c = at((i + 1) / n), pts = [[a[0], 0, a[1]], [c[0], 0, c[1]], [c[0], -h, c[1]], [a[0], -h, a[1]]]; list.push({ pts, z: map([(a[0] + c[0]) / 2, -h / 2, (a[1] + c[1]) / 2])[2], i }); }
    list.sort((p, q) => q.z - p.z).forEach(({ pts, i }) => { const sh = poly(map, pts); if (sh.length > 2 && onStage(sh, 0)) IB.ink(ctx, sh, { closed: true, smooth: false, fill: i % 2 ? '#e4e4e4' : C.paper, w: lwAt(map, pts[0], 0.75), seed: seed + i }); });
  };

  /* stands3d(ctx, map, opts) — a stand of fans in perspective behind the hoarding on the line `from`-`to` ([x, z] on the grass): `rows` tiers (12) rising 0.42 m and stepping back 0.85 m each from a first row 1.2 m up and `back` m (3) behind the line. Quiet, so a player's ink is always the strongest thing in the frame: a seat every `gap` m (0.75) with a third of them empty and the rest set irregularly, every fan a paper-white head and shoulders in light grey outline, `share` of them (0.06) in a team colour from `colors` paled toward the stage grey; once a head is under 3.2 px a row is no longer fans but one scalloped line along their heads, so the far tiers thin out to grey bumps. The structure is drawn too: the parapet along the front, the top of the back tier and, where a stand stops, the rake from front to back. mitre: [start, end] runs the tiers on past either end by their own setback, so two stands at a corner meet on the diagonal as one bowl (IB.bowl3d does this for all four sides).
     cheer: 0 seated, 1 | 2 the two drawings of a cheer (alternate them on twos: half the crowd has its arms up in each), 'up' everyone on their feet, two in three with arms up (a goal), 'stand' everyone on their feet and still (a penalty about to be taken), 'rise' with `k` 0..1 the crowd getting up row by row from the front. opts: from, to, rows, gap, back, mitre, cheer, k, colors, share, seed. */
  IB.stands3d = (ctx, map, o = {}) => {
    const A = o.from || [-60, 40], B = o.to || [60, 40], rows = o.rows || 12, gap = o.gap || 0.75, back = o.back == null ? 3 : o.back, seed = o.seed || 3800, cols = o.colors || [C.navy, C.yellow], share = o.share == null ? 0.06 : o.share, ch = o.cheer || 0, mt = o.mitre || [false, false];
    const n = awayFrom(A, B), L = Math.hypot(B[0] - A[0], B[1] - A[1]), along = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], LINE = '#c6c6c6', RAIL = '#dcdcdc';
    const P = (u, off, y) => [A[0] + along[0] * u + n[0] * off, y, A[1] + along[1] * u + n[1] * off];
    const span = (off) => [mt[0] ? -off : 0, mt[1] ? L + off : L];
    // the structure: parapet top along the front, the top of the back tier, the rakes where the stand ends
    const top = -(1.2 + rows * 0.42 + 0.5), offF = back - 0.45, offB = back + rows * 0.85, sF = span(offF), sB = span(offB);
    stroke(ctx, map, [P(sF[0], offF, -1.0), P(sF[1], offF, -1.0)], { w: lwAt(map, P(L / 2, offF, -1), 0.55), color: LINE, seed: seed + 1, smooth: false });
    stroke(ctx, map, [P(sB[0], offB, top), P(sB[1], offB, top)], { w: lwAt(map, P(L / 2, offB, top), 0.5), color: LINE, seed: seed + 2, smooth: false });
    [0, 1].forEach((e) => { if (!mt[e]) stroke(ctx, map, [P(e ? L : 0, offF, 0), P(e ? L : 0, offF, -1.0), P(e ? L : 0, offB, top)], { w: lwAt(map, P(e ? L : 0, offF, -1), 0.55), color: LINE, seed: seed + 3 + e, smooth: false }); });
    for (let row = rows - 1; row >= 0; row--) {
      const y0 = -(1.2 + row * 0.42), off = back + row * 0.85, r = MG.rng(seed + row * 37), [u0, u1] = span(off);
      stroke(ctx, map, [P(u0, off - 0.4, y0 + 0.02), P(u1, off - 0.4, y0 + 0.02)], { w: lwAt(map, P(L / 2, off, y0), 0.4), color: RAIL, seed: seed + 5 + row, smooth: false, grain: 0 });
      let scallop = [], lastU = -1e9;
      const flush = () => {
        if (scallop.length > 1) { ctx.save(); ctx.lineWidth = Math.max(0.6, Math.min(1.4, lwAt(map, P(L / 2, off, y0), 0.3))); ctx.strokeStyle = LINE; ctx.lineJoin = 'round'; ctx.beginPath(); scallop.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); ctx.restore(); }
        scallop = [];
      };
      for (let u = u0 + (row % 2) * gap * 0.5; u < u1; u += gap * (0.8 + 0.4 * r())) {
        const empty = r() < 0.33, pick = r(), team = pick < share && cols.length, tc = team ? pale(cols[Math.floor(r() * cols.length)], 0.35) : C.paper, odd = r() < 0.5, jit = r() - 0.5, sink = r() * 0.08;
        if (empty) continue;
        const standing = ch === 'up' || ch === 'stand' || (ch === 'rise' && (o.k || 0) * (rows + 3) > row + 3 * r());
        const up = (standing && ch !== 'stand' && (ch !== 'up' || jit < 0.15)) || (ch === 1 && odd) || (ch === 2 && !odd);   // on their feet, two in three throw their arms up
        const uu = u + jit * 0.18, lift = standing ? 0.42 : 0, shY = y0 - 0.55 - lift + sink, head = P(uu, off + jit * 0.1, shY - 0.2), hq = map(head);
        if (hq[2] < lim(map) || hq[0] < -150 || hq[0] > 2070 || hq[1] < -150 || hq[1] > 1300) { flush(); continue; }
        const hr = 0.11 * pxm(map, head);
        if (hr < 0.5) continue;
        if (hr < 3.2) {
          // far: one scalloped line over the heads of the row, broken where seats are empty
          if (uu - lastU > gap * 1.6) flush();
          scallop.push(map(P(uu - 0.2, off, shY)));
          for (let a = 1; a < 6; a++) scallop.push([hq[0] - Math.cos((a / 6) * Math.PI) * hr, hq[1] - Math.sin((a / 6) * Math.PI) * hr]);
          scallop.push(map(P(uu + 0.2, off, shY)));
          lastU = uu;
          continue;
        }
        const sl = P(uu - 0.2, off, shY), sr = P(uu + 0.2, off, shY), w = Math.max(0.6, Math.min(1.8, hr * 0.14)), sd = seed + row * 1000 + Math.round(u * 10);
        const body = [add(sl, [0, 0.4, 0]), sl, sr, add(sr, [0, 0.4, 0])].map(map);
        if (up) [[sl, -1], [sr, 1]].forEach(([s0, sg], i) => { const a = map(s0), c = map(add(s0, [along[0] * 0.12 * sg, -0.52, along[1] * 0.12 * sg])); IB.ink(ctx, [a, c], { w, color: LINE, seed: sd + i, smooth: false, grain: 0 }); });
        IB.ink(ctx, [body[0], body[1], [(body[1][0] + body[2][0]) / 2, (body[1][1] + body[2][1]) / 2 - hr * 0.25], body[2], body[3]], { closed: true, smooth: true, fill: tc, w, color: LINE, seed: sd + 3, grain: 0 });   // rounded over the shoulders
        IB.oval(ctx, hq[0], hq[1], hr, hr, { fill: C.paper, w, color: LINE, n: 10, seed: sd + 4, grain: 0 });
      }
      flush();
    }
  };

  /* bowl3d(ctx, map, opts) — the four stands round the pitch as one bowl: IB.stands3d along both touchlines and behind both goals, their fronts `gap` m (6) past the lines, mitred at the corners, the stands farthest from the lens drawn first. opts: gap, rows (14), cheer, k, colors, share, seed. */
  IB.bowl3d = (ctx, map, o = {}) => {
    const g6 = o.gap == null ? 6 : o.gap, X = PL + g6, Z = PW + g6, seed = o.seed || 3800, base = { rows: o.rows || 14, cheer: o.cheer, k: o.k, colors: o.colors, share: o.share };
    const sides = [[[-X, Z], [X, Z]], [[X, -Z], [-X, -Z]], [[X, Z], [X, -Z]], [[-X, -Z], [-X, Z]]];
    sides.map((ln, i) => ({ ln, i, z: map([(ln[0][0] + ln[1][0]) / 2, -4, (ln[0][1] + ln[1][1]) / 2])[2] })).sort((a, c) => c.z - a.z)
      .forEach(({ ln, i }) => IB.stands3d(ctx, map, { ...base, from: ln[0], to: ln[1], mitre: [true, true], seed: seed + i * 37 }));
  };

  /* dugout3d(ctx, map, opts) — a team's dugout behind the touchline: a row of `n` white seats every 0.6 m under a clear shell (its curved back and roof drawn as faint grey lines, its ribs and its front edge in ink, so the people inside still read through it) on the line from `from` to `to` ([x, z] on the grass), open toward the pitch. Draw it before the people in and round it. Returns the seats' world points (a seated pelvis's ground point and height: [x, 0.46, z]). opts: from, to, n (8), seed. */
  IB.dugout3d = (ctx, map, o = {}) => {
    const A = o.from || [-9, -36.6], B = o.to || [-3, -36.6], seed = o.seed || 3960, L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = o.n || 8;
    const al = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], out = awayFrom(A, B), D = 1.5, H = 2.0;   // depth of the shell, its height
    const P = (u, d, h) => [A[0] + al[0] * u + out[0] * d, -h, A[1] + al[1] * u + out[1] * d];
    // the shell's profile across: the front lip of the roof, the roof curving back and down to the back wall at seat height
    const prof = [[-0.1, H - 0.05], [0.4, H], [0.95, H - 0.12], [1.35, H - 0.55], [D, H - 1.2], [D, 0]];
    const lw = lwAt(map, P(L / 2, D / 2, H / 2), 0.8), faint = lwAt(map, P(L / 2, D / 2, H / 2), 0.45);
    // the far skin first: a line along the shell every 0.4 m of its profile, faint
    prof.forEach(([d, h], i) => stroke(ctx, map, [P(-0.05, d, h), P(L + 0.05, d, h)], { w: faint, color: '#c8c8c8', seed: seed + i, smooth: false, grain: 0 }));
    // the seats: a white block each, seat and back
    const seats = [];
    for (let i = 0; i < n; i++) {
      const u = 0.35 + i * ((L - 0.7) / Math.max(1, n - 1)), seat = poly(map, [P(u - 0.22, 0.75, 0.46), P(u + 0.22, 0.75, 0.46), P(u + 0.22, 1.2, 0.46), P(u - 0.22, 1.2, 0.46)]), back = poly(map, [P(u - 0.22, 1.2, 0.46), P(u + 0.22, 1.2, 0.46), P(u + 0.22, 1.28, 0.95), P(u - 0.22, 1.28, 0.95)]);
      if (back.length > 2 && onStage(back, 0)) IB.ink(ctx, back, { closed: true, smooth: false, fill: C.paper, w: lw * 0.6, seed: seed + 20 + i });
      if (seat.length > 2 && onStage(seat, 0)) IB.ink(ctx, seat, { closed: true, smooth: false, fill: '#e4e4e4', w: lw * 0.6, seed: seed + 40 + i });
      seats.push([A[0] + al[0] * u + out[0] * 0.95, 0.46, A[1] + al[1] * u + out[1] * 0.95]);
    }
    // the ribs at both ends and the middle, the roof's front edge
    [0, L / 2, L].forEach((u, i) => stroke(ctx, map, prof.map(([d, h]) => P(u, d, h)), { w: i === 1 ? faint : lw, color: i === 1 ? '#b0b0b0' : C.ink, seed: seed + 60 + i }));
    stroke(ctx, map, [P(0, -0.1, H - 0.05), P(L, -0.1, H - 0.05)], { w: lw * 1.1, seed: seed + 70, smooth: false });
    return seats;
  };

  /* boardSign3d(ctx, map, opts) — the fourth official's board held up at the touchline: a black panel (0.62 x 0.42 m) on two short handles, its face showing opts.text ('+4': digits and a plus) in lit segments (opts.color, yellow) over the dim ghosts of the unlit ones, the way an LED board looks. at is the middle of the panel ([x, y, z]), heading the way its face looks (rad, IB.world's: 0 faces +x); lit 0..1 brings the segments up from dark (it switches on over a few frames). Returns { z, draw, grips: the two handle ends (world points) for the hands that hold it }. opts: at, heading, text, lit, color, seed. */
  IB.boardSign3d = (ctx, map, o = {}) => {
    const c = o.at || [0, -2.2, -35], hd = o.heading == null ? Math.PI / 2 : o.heading, seed = o.seed || 3970, W2 = 0.31, H2 = 0.21, lit = clamp(o.lit == null ? 1 : o.lit, 0, 1);
    const F = [Math.cos(hd), 0, Math.sin(hd)], R = [-Math.sin(hd), 0, Math.cos(hd)];   // the face's normal and its right as seen by someone facing it
    const at = (x, y, f = 0) => [c[0] + R[0] * x + F[0] * f, c[1] - y, c[2] + R[2] * x + F[2] * f];
    const grips = [at(-W2 - 0.02, -H2 - 0.1, -0.02), at(W2 + 0.02, -H2 - 0.1, -0.02)];
    // seven segments on a 1 x 2 cell: a top, b top right, c bottom right, d bottom, e bottom left, f top left, g middle
    const SEG = { a: [[0.1, 1], [0.9, 1]], b: [[1, 0.92], [1, 0.55]], c: [[1, 0.45], [1, 0.08]], d: [[0.1, 0], [0.9, 0]], e: [[0, 0.08], [0, 0.45]], f: [[0, 0.92], [0, 0.55]], g: [[0.1, 0.5], [0.9, 0.5]] };
    const DIG = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
    return { z: map(c)[2], grips, draw: () => {
      const q = (p) => { const m = map(p); return [m[0], m[1]]; };
      if (map(c)[2] < lim(map)) return;
      const lw = lwAt(map, c, 0.8), px = pxm(map, c);
      // the handles, then the panel and its rim
      grips.forEach((g, i) => IB.ink(ctx, [q(at((i ? 1 : -1) * (W2 - 0.08), -H2, -0.02)), q(g)], { w: Math.max(2, 0.035 * px), color: '#5a5a5a', seed: seed + i, grain: 0 }));
      IB.ink(ctx, [at(-W2, H2), at(W2, H2), at(W2, -H2), at(-W2, -H2)].map(q), { closed: true, smooth: false, fill: '#1d1d1d', w: lw, seed: seed + 3 });
      const text = String(o.text == null ? '+4' : o.text), ch = 0.24, cw = 0.12, gap = 0.07, tw = text.length * cw + (text.length - 1) * gap;
      const sw = Math.max(1.2, 0.028 * px), on = lit > 0.5 ? (o.color || C.yellow) : lit > 0.15 ? '#8a7a3a' : '#3a3a3a';
      [...text].forEach((chr, i) => {
        const x0 = -tw / 2 + i * (cw + gap), y0 = -ch / 2, segs = chr === '+' ? 'gp' : DIG[+chr] || '';
        const P2 = ([u, v]) => q(at(x0 + u * cw, y0 + v * ch, 0.01));
        const all = chr === '+' ? { g: SEG.g, p: [[0.5, 0.82], [0.5, 0.18]] } : SEG;
        Object.keys(all).forEach((s, j) => { const pts = all[s].map(P2); IB.ink(ctx, pts, { w: sw, color: segs.includes(s) ? on : '#282828', taper: false, smooth: false, seed: seed + 10 + i * 10 + j, grain: 0 }); });
      });
    } };
  };

  /* ---------- the broadcast ---------- */

  /* telestrate3d(ctx, map, opts) — the analyst's pen over a replay, laid flat on the grass so it lies in the pitch's perspective and the players stand on it: a run as a broad line along `path` ([[x, z], ...] m) drawn on up to k (0..1 of its length, so it can be drawn while the replay is frozen) with an arrowhead at its tip, dashed: true for the man who should have gone with him; and rings round a player's feet (rings: [{ at: [x, z], r (0.85 m), k (0..1 of the way round) }]). Paper white under an ink edge with the colour inside, so it reads on the stripes from any height. Draw it after the pitch and before the players. opts: path, k, color (C.navy), dashed, w (line width, m: 0.2), rings, seed. */
  IB.telestrate3d = (ctx, map, o = {}) => {
    const seed = o.seed || 3950, col = o.color || C.navy, wm = o.w || 0.2, k = o.k == null ? 1 : clamp(o.k, 0, 1), y = -0.01;
    const P = (q) => [q[0], y, q[1]];
    const band = (pts, sd, pen) => runs(map, pts.map(P)).forEach((r, i) => { if (!onStage(r)) return; const w = clamp(wm * pxm(map, P(pts[0])), 2, 26); IB.ink(ctx, r, { w: w + 2.5 * pen, color: C.ink, taper: false, wob: 0.3, seed: sd + i, grain: 0 }); IB.ink(ctx, r, { w: Math.max(1, w - 1.5), color: col, taper: false, wob: 0.3, seed: sd + 50 + i, grain: 0 }); });
    const path = o.path || [];
    if (path.length > 1 && k > 0) {
      // the line up to k of its length, in pieces of at most 0.5 m so it follows the ground's perspective
      const L = []; let tot = 0;
      for (let i = 1; i < path.length; i++) { const d = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); L.push(d); tot += d; }
      const want = tot * k, pts = [path[0]];
      let s = 0;
      for (let i = 1; i < path.length && s < want; i++) {
        const a = path[i - 1], b = path[i], d = L[i - 1], n = Math.max(1, Math.ceil(d / 0.5));
        for (let j = 1; j <= n; j++) { const u = j / n; if (s + d * u > want) { const v = (want - s) / d; pts.push([a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v]); s = want; break; } pts.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); }
        if (s < want) s += d;
      }
      const tip = pts[pts.length - 1], prev = pts.length > 1 ? pts[pts.length - 2] : path[0], dl = Math.hypot(tip[0] - prev[0], tip[1] - prev[1]) || 1, dir = [(tip[0] - prev[0]) / dl, (tip[1] - prev[1]) / dl], nm = [-dir[1], dir[0]], hl = 0.75, hw = 0.5;
      const body = pts.slice(0, -1).concat([[tip[0] - dir[0] * hl * 0.8, tip[1] - dir[1] * hl * 0.8]]);
      if (o.dashed) {
        // dashes 0.6 m on, 0.4 m off along the drawn line
        let acc = 0, cur = [body[0]];
        for (let i = 1; i < body.length; i++) { const d = Math.hypot(body[i][0] - body[i - 1][0], body[i][1] - body[i - 1][1]); acc += d; if (acc % 1 < 0.6) cur.push(body[i]); else { if (cur.length > 1) band(cur, seed + i, 1); cur = []; } }
        if (cur.length > 1) band(cur, seed + 999, 1);
      } else if (body.length > 1) band(body, seed, 1);
      if (tot * k > hl) {
        const head = poly(map, [[tip[0], y, tip[1]], [tip[0] - dir[0] * hl + nm[0] * hw, y, tip[1] - dir[1] * hl + nm[1] * hw], [tip[0] - dir[0] * hl - nm[0] * hw, y, tip[1] - dir[1] * hl - nm[1] * hw]]);
        if (head.length > 2) IB.ink(ctx, head, { closed: true, smooth: false, fill: col, w: 2.5, seed: seed + 7 });
      }
    }
    (o.rings || []).forEach((rg, i) => {
      const r = rg.r || 0.85, kk = rg.k == null ? 1 : clamp(rg.k, 0, 1), n = Math.max(2, Math.ceil(28 * kk));
      if (kk <= 0) return;
      band(Array.from({ length: n + 1 }, (_, j) => { const a = -Math.PI / 2 + (j / n) * kk * Math.PI * 2; return [rg.at[0] + r * Math.cos(a), rg.at[1] + r * Math.sin(a)]; }), seed + 300 + i * 20, 1);
    });
  };

  /* matchGfx(ctx, opts) — the graphics of a live football match, in screen px, drawn last over every shot (after IB.film, which leaves the transform as it found it; a part sample draws it into a cell): the score bug top left (홈 and 원정 each with its colour chip and score, opts.score [home, away]; hot: 'home' | 'away' lights that score for a goal), the match clock beside it (opts.clock in seconds of play, shown mm:ss: give it the scene's time on ones so it ticks with the frames; opts.half '전반' | '후반'; opts.added the minutes of stoppage time, in a box after the clock once the fourth official's board is up: '+4'; or, with no clock, opts.tag in that box: '승부차기'), a shootout's kicks under the bug (opts.kicks [home, away], each a list of 1 scored, 0 missed, null to come), the bug top right ('생중계', or with replay: true the '다시 보기' tag with its rewind mark) and opts.banner: { title ('골!'), sub ('#9 · 67분'), color } in a box at the bottom left. Korean labels; the digits are typeset, as a broadcast's are. opts.colors [home, away] (navy, yellow), seed. */
  IB.matchGfx = (ctx, o = {}) => {
    const seed = o.seed || 3900, X = 56, Y = 56, H = 56, cols = o.colors || [C.navy, C.yellow], sc = o.score || [0, 0];
    const box = (x, y, w, h, fill, sd, lw = 2.4) => IB.ink(ctx, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { closed: true, smooth: false, fill, w: lw, seed: seed + sd });
    const text = (t, x, y, px, color, align = 'left', weight = 700) => { ctx.font = `${weight} ${px}px ${IB.FONT}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y); };
    ctx.save();
    // the score bug: [chip 홈 | 1 | 1 | 원정 chip] then the clock
    box(X, Y, 420, H, C.ink, 1);
    box(X + 12, Y + 12, 10, H - 24, cols[0], 2, 0); text('홈', X + 36, Y + H / 2 + 1, 26, C.paper, 'left', 600);
    box(X + 398, Y + 12, 10, H - 24, cols[1], 3, 0); text('원정', X + 384, Y + H / 2 + 1, 26, C.paper, 'right', 600);
    [0, 1].forEach((i) => {
      const cx = X + 210 + (i ? 34 : -34), hot = o.hot === (i ? 'away' : 'home');
      box(cx - 28, Y + 6, 56, H - 12, hot ? C.paper : C.charcoal, 4 + i, hot ? 2 : 0);
      text(String(sc[i]), cx, Y + H / 2 + 1, 32, hot ? C.ink : C.paper, 'center', 800);
    });
    if (o.clock != null) {
      const s = Math.max(0, Math.floor(o.clock)), mm = String(Math.floor(s / 60)), ss = String(s % 60).padStart(2, '0');
      box(X + 420, Y, 190, H, C.charcoal, 6);
      text(o.half || '후반', X + 438, Y + H / 2 + 1, 22, '#bdbdbd', 'left', 500);
      text(`${mm}:${ss}`, X + 592, Y + H / 2 + 1, 30, C.paper, 'right', 700);
      if (o.added) { box(X + 610, Y, 78, H, C.ink, 15); text(`+${o.added}`, X + 649, Y + H / 2 + 1, 28, C.yellow, 'center', 800); }   // the stoppage time the board showed
    } else if (o.tag) {
      box(X + 420, Y, 190, H, C.charcoal, 6);
      text(o.tag, X + 515, Y + H / 2 + 1, 26, C.paper, 'center', 700);
    }
    // a shootout's kicks under the bug, one row a side: scored a white disc, missed a dark one struck through, still to come an empty ring
    (o.kicks || []).forEach((row, i) => {
      const y = Y + H + 8 + i * 40;
      box(X, y, 420, 36, '#1b1b1b', 20 + i, 1.6);
      box(X + 12, y + 9, 8, 18, cols[i], 22 + i, 0);
      row.forEach((v, j) => {
        const cx = X + 52 + j * 34, cy = y + 18, sd = seed + 30 + i * 20 + j;
        if (v === 1) IB.oval(ctx, cx, cy, 10, 10, { fill: C.paper, w: 0, n: 10, seed: sd });
        else if (v === 0) { IB.oval(ctx, cx, cy, 10, 10, { fill: '#6b6b6b', w: 0, n: 10, seed: sd }); IB.ink(ctx, [[cx - 7, cy + 7], [cx + 7, cy - 7]], { w: 2.6, color: C.paper, seed: sd + 9, grain: 0 }); }
        else IB.oval(ctx, cx, cy, 9, 9, { w: 1.8, color: '#8a8a8a', n: 10, seed: sd, grain: 0 });
      });
    });
    // top right: live, or the replay tag
    if (o.replay) {
      box(MG.W - 276, 56, 220, 52, C.ink, 7);
      const tx = MG.W - 252, ty = 82;
      [0, 1].forEach((k) => IB.ink(ctx, [[tx + 14 + k * 14, ty - 10], [tx + 14 + k * 14, ty + 10], [tx + k * 14, ty]], { closed: true, smooth: false, fill: C.yellow, w: 0, seed: seed + 8 + k }));
      text('다시 보기', MG.W - 76, 83, 26, C.paper, 'right', 700);
      box(MG.W - 276, 108, 220, 6, C.yellow, 10, 0);
    } else if (o.live !== false) {
      box(MG.W - 236, 56, 180, 52, C.ink, 11);
      IB.oval(ctx, MG.W - 206, 82, 9, 9, { fill: C.yellow, w: 0, n: 8, seed: seed + 12 });
      text('생중계', MG.W - 76, 83, 26, C.paper, 'right', 700);
    }
    if (o.banner) {
      const bn = o.banner, by = MG.H - 170;
      ctx.font = `800 52px ${IB.FONT}`; const tw = ctx.measureText(bn.title || '').width;
      ctx.font = `600 30px ${IB.FONT}`; const sw = bn.sub ? ctx.measureText(bn.sub).width + 40 : 0;
      const w = tw + sw + 76;
      box(X, by, w, 86, C.ink, 13);
      box(X, by, 12, 86, bn.color || C.yellow, 14, 0);
      text(bn.title || '', X + 40, by + 45, 52, C.paper, 'left', 800);
      if (bn.sub) text(bn.sub, X + 40 + tw + 32, by + 46, 30, '#bdbdbd', 'left', 600);
    }
    ctx.restore();
  };
})(window);
