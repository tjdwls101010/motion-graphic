/* props/court3d.js — a basketball court and everything on and around it in metres, for scenes filmed like a live broadcast from any angle: the camera (IB.courtView: IB.world aimed at a point of the court), the floor with its plank lines and markings (IB.court3d), the basket with a glass board, a rim that bends and a net of cords that swishes and whips (IB.basket3d), the ball with seams that turn with its spin and its shadow (IB.basketball3d, IB.basketballShadow3d), its flight and bounces in 3-D (IB.ballFlight3d, IB.ballAim3d), the arena's stands in perspective with a faint crowd that rises (IB.arena3d), the team bench (IB.bench3d) and the broadcast graphics of a game (IB.hoopsBug, with IB.clockText). No WebGL: every piece is projected through the view and inked with the brush pen, far to near. Needs ink.js, solid.js and props/sports.js.

   World: IB.world's metres with centre court at the origin: x along the court (baselines at x = ±14), y down (the rim is at y = -3.05), z across (sidelines at z = ±7.5). The baskets' boards face the court 1.2 m in from each baseline (x = ±12.8) and the rims' centres are 1.575 m in (x = ±12.425). FIBA sizes: key 4.9 m wide and 5.8 m deep, free-throw circle and centre circle 1.8 m, three-point arc 6.75 m from the point under the rim with straight sides 0.9 m in from the sidelines, ball 0.24 m across. No team, league, sponsor or arena mark is drawn: teams are the palette's colours and a number. */
(function (g) {
  const IB = g.IB, C = IB.C, MG = g.MG;
  const L = 14, W = 7.5, RIM_X = 12.425, BOARD_X = 12.8, RIM_Y = -3.05, RIM_R = 0.225, BALL_R = 0.12, TAU = Math.PI * 2;
  const PLANK = '#e7d9a8', KEY = '#f3e9c6', MESH = '#9a9a9a', CROWD = '#b8b8b8', RAIL = '#d2d2d2', SHADOW = '#dedad0';
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const rot = (v, k, a) => { const c = Math.cos(a), s = Math.sin(a), kv = cross(k, v), d = dot(k, v) * (1 - c); return [v[0] * c + kv[0] * s + k[0] * d, v[1] * c + kv[1] * s + k[1] * d, v[2] * c + kv[2] * s + k[2] * d]; };

  /* courtView(opts) — IB.world aimed at a point of the court: centre [x, z] (m) is the floor point the lens looks at (the origin of IB.world moves there), so a camera that tracks a player passes his position and every part is still drawn in court metres. The other opts are IB.world's: at, yaw (0: from the -z sideline, x to the right; -PI/2: from behind the +x basket, looking down the court; PI/2: from behind the -x basket), pitch (+ tips the top away: a camera on the floor looking up), roll, look (camera height: 0.02 at the floor, 0.3-0.4 the main camera up in the stand), f, s, eye. Returns the map with .f and .U. */
  IB.courtView = (o = {}) => {
    const c = o.centre || [0, 0], m0 = IB.world(o), m = (p) => m0([p[0] - c[0], p[1], p[2] - c[1]]);
    m.f = m0.f; m.U = m0.U;
    return m;
  };

  // the screen scale at a point: px a metre there
  const K = (map, p) => (map.U * map.f) / (map.f + map(p)[2]);
  const ok = (map, q) => q[2] > -map.f * 0.8;
  // a 3-D polyline, projected and cut where it passes behind the lens: a list of on-screen runs
  const runs = (map, pts) => {
    const out = []; let seg = [];
    pts.forEach((p) => { const q = map(p); if (ok(map, q)) seg.push(q); else { if (seg.length > 1) out.push(seg); seg = []; } });
    if (seg.length > 1) out.push(seg);
    return out;
  };
  // a line painted on the floor `w` m wide: inked in pieces, each as wide as the line is at its depth
  const floorLine = (ctx, map, pts, o) => {
    const each = o.each || 6;
    for (let i = 0; i < pts.length - 1; i += each) {
      const piece = pts.slice(i, Math.min(pts.length, i + each + 1));
      const mid = piece[Math.floor(piece.length / 2)], k = K(map, mid);
      runs(map, piece).forEach((r) => IB.ink(ctx, r, { w: MG.clamp(o.w * k, 0.8, o.max || 9), color: o.color || C.ink, seed: o.seed + i, taper: false, wob: 0.3, grain: o.grain == null ? 1 : o.grain, smooth: o.smooth !== false }));
    }
  };
  const arc = (cx, cz, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + Math.cos(a) * r, 0, cz + Math.sin(a) * r]; });
  const lineXZ = (x0, z0, x1, z1, n) => Array.from({ length: n + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / n, 0, z0 + ((z1 - z0) * i) / n]);
  const fillFloor = (ctx, map, pts, fill, seed) => { const q = pts.map(map); if (q.every((p) => ok(map, p))) IB.ink(ctx, q, { closed: true, fill, w: 0, seed, smooth: false, wob: 0.3 }); };

  /* court3d(ctx, map, opts) — the floor: faint mustard plank lines along the court every `plank` m (0.6; they fade where they crowd together in the distance), the key of each end in a pale fill, and the markings in ink 0.04 m wide (at least 0.8 px in the distance, at most 9 px under a low lens), so they foreshorten with the floor. opts: lw (m, 0.04), key (the fill, a pale mustard; false for none), planks (false for none), apron (m of floor beyond the lines, 2), seed. */
  IB.court3d = (ctx, map, o = {}) => {
    const seed = o.seed || 3000, w = o.lw || 0.04, ap = o.apron == null ? 2 : o.apron;
    if (o.planks !== false) {
      const step = o.plank || 0.6;
      for (let z = -W - ap, i = 0; z <= W + ap + 1e-6; z += step, i++) {
        // planks run along x; a line is drawn in 2 m pieces so each can pale where it crowds its neighbour on screen
        for (let x = -L - ap; x < L + ap - 1e-6; x += 2) {
          const a = [x, 0, z], b = [Math.min(L + ap, x + 2), 0, z], m = [(a[0] + b[0]) / 2, 0, z], q0 = map(m), q1 = map([m[0], 0, z + step]);
          if (!ok(map, q0)) continue;
          const gap = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]);
          if (gap < 5) continue;
          const r = runs(map, [a, m, b]);
          ctx.save(); ctx.globalAlpha = MG.clamp((gap - 5) / 20, 0, 1) * 0.9;
          r.forEach((s) => IB.ink(ctx, s, { w: MG.clamp(0.012 * K(map, m), 0.8, 2.2), color: PLANK, seed: seed + 400 + i * 31 + Math.round(x), taper: false, wob: 0.2, grain: 0, smooth: false }));
          ctx.restore();
        }
      }
    }
    // the keys, filled first so the lines go over them
    if (o.key !== false) [-1, 1].forEach((e) => fillFloor(ctx, map, [[e * L, 0, -2.45], [e * (L - 5.8), 0, -2.45], [e * (L - 5.8), 0, 2.45], [e * L, 0, 2.45]], o.key || KEY, seed + 1 + e));
    const ln = (pts, sd, more = {}) => floorLine(ctx, map, pts, { w, seed: seed + sd, ...more });
    // the outline and the halfway line
    ln(lineXZ(-L, -W, L, -W, 28), 10); ln(lineXZ(-L, W, L, W, 28), 20);
    ln(lineXZ(-L, -W, -L, W, 15), 30); ln(lineXZ(L, -W, L, W, 15), 40);
    ln(lineXZ(0, -W, 0, W, 15), 50);
    ln(arc(0, 0, 1.8, 0, TAU, 32), 60, { each: 4 });
    [-1, 1].forEach((e, n) => {
      const sd = 100 + n * 100, fx = e * (L - 5.8), rx = e * RIM_X;
      ln([[e * L, 0, -2.45], [fx, 0, -2.45]], sd + 1, { smooth: false, each: 1 }); ln([[e * L, 0, 2.45], [fx, 0, 2.45]], sd + 2, { smooth: false, each: 1 }); ln(lineXZ(fx, -2.45, fx, 2.45, 4), sd + 3);
      // the free-throw circle: solid on the court side, dashed inside the key
      ln(arc(fx, 0, 1.8, e > 0 ? Math.PI / 2 : -Math.PI / 2, e > 0 ? Math.PI * 1.5 : Math.PI / 2, 16), sd + 4, { each: 4 });
      for (let k = 0; k < 6; k++) { const a0 = (e > 0 ? -Math.PI / 2 : Math.PI / 2) + (k / 6) * Math.PI; ln(arc(fx, 0, 1.8, a0, a0 + Math.PI / 12, 3), sd + 10 + k, { each: 3 }); }
      // the three-point line: straight 0.9 m in from each sideline, then the arc
      const xa = rx - e * Math.sqrt(6.75 * 6.75 - 6.6 * 6.6), a = Math.asin(6.6 / 6.75);
      ln(lineXZ(e * L, -6.6, xa, -6.6, 2), sd + 20); ln(lineXZ(e * L, 6.6, xa, 6.6, 2), sd + 21);
      ln(arc(rx, 0, 6.75, e > 0 ? Math.PI - a : -a, e > 0 ? Math.PI + a : a, 40), sd + 22);
      // the restricted area under the rim
      ln(arc(rx, 0, 1.25, e > 0 ? Math.PI / 2 : -Math.PI / 2, e > 0 ? Math.PI * 1.5 : Math.PI / 2, 12), sd + 30, { each: 4 });
    });
  };

  /* ---------- the basket ---------- */

  // a box in world metres, faces filled and inked far to near
  const box3 = (ctx, map, [x0, x1], [y0, y1], [z0, z1], fill, lw, seed) => {
    const P = (x, y, z) => [x, y, z], faces = [
      [P(x0, y0, z0), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0)], [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)],
      [P(x0, y0, z0), P(x0, y0, z1), P(x0, y1, z1), P(x0, y1, z0)], [P(x1, y0, z0), P(x1, y0, z1), P(x1, y1, z1), P(x1, y1, z0)],
      [P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1)], [P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)],
    ].map((f) => ({ q: f.map(map) })).filter((f) => f.q.every((p) => ok(map, p)));
    faces.forEach((f) => { f.z = f.q.reduce((s, p) => s + p[2], 0) / 4; });
    faces.sort((a, b) => b.z - a.z).forEach((f, i) => IB.ink(ctx, f.q, { closed: true, smooth: false, fill, w: lw, seed: seed + i, wob: 0.4 }));
  };
  // a round bar between world points, as wide as it is at its depth
  const bar = (ctx, map, pts, r, fill, lw, seed) => {
    const q = pts.map(map);
    if (!q.every((p) => ok(map, p))) return;
    const k = pts.reduce((s, p) => s + K(map, p), 0) / pts.length;
    IB.tube(ctx, q, { w: Math.max(lw * 2 + 1, 2 * r * k), edge: lw, fill, seed });
  };

  /* netSwish(dt) — the net's state dt seconds after a ball dropped through it clean: { stretch (its length x), whip (how far its bottom is thrown along the ball's path, m) }. The 2-D hoop's six drawings (props/sports.js) on twos: pulled long by the ball, snapping back short, then settling. dt < 0 or past 0.5 s: at rest. */
  const SW_STRETCH = [1.38, 1.3, 0.86, 1.08, 0.96, 1.0], SW_WHIP = [0.06, 0.16, -0.14, 0.07, -0.03, 0];
  const netSwish = (dt) => { const i = Math.floor(dt * 12 + 1e-6); return dt < 0 || i >= 6 ? { stretch: 1, whip: 0 } : { stretch: SW_STRETCH[i], whip: SW_WHIP[i] }; };

  /* basket3d(ctx, map, opts) — one end's basket: the stanchion behind the baseline (a padded charcoal base, a white column and an arm), the board 1.8 x 1.05 m with its bottom 2.9 m up and the shooter's square over the rim (white from the court side; seen from behind it is glass, so the rim shows through it), the rim 0.45 m across 3.05 m up (ink), and the net: 12 cords from the rim crossing in diamonds down to a ring 0.26 m across 0.42 m below. opts:
       end     +1 the basket at x = +12.8 (default) | -1 the other
       bend    m the front of the rim is pulled down (a dunk: 0.05-0.07), the net's front following it
       shake   s since the board was hit (a dunk): board, rim and net shudder 0.035 m and settle in 0.5 s
       swish   s since the ball dropped through clean (the net stretches and whips back: netSwish), with dir: [x, z] the way the ball was going
       ball    [x, y, z] the ball's centre while it is in the net: the cords bulge round it
       jiggle  s since the ball rattled the rim: the net jiggles 0.3 s
       glass   the board's opacity seen from behind (0.4; a close replay through it: 0.15)
       layer   'back' (stanchion, board when it is behind the rim, the rim's far half, the far cords) | 'front' (the near cords, the rim's near half, a board between the lens and the rim) | both. Draw 'back', then the ball and the players in the rim's depth, then 'front'.
       lw, seed
     Returns { rim: [x, y, z] (the centre, after the shake), rimPx, rimR (px), board: [4 world corners], net: [x, y, z] its bottom }. */
  IB.basket3d = (ctx, map, o = {}) => {
    const e = o.end || 1, seed = o.seed || 3400, lw = o.lw || MG.clamp(K(map, [e * RIM_X, RIM_Y, 0]) * 0.016, 1.4, 6);
    const sk = o.shake == null || o.shake < 0 ? 0 : 0.035 * Math.exp(-o.shake / 0.16) * Math.cos((o.shake * TAU) / 0.17), sy = sk, sx = sk * 0.3 * e;
    const toCourt = [-e, 0, 0], rc = [e * RIM_X + sx, RIM_Y + sy, 0], bendM = o.bend || 0;
    const nearCourt = map(add(rc, toCourt, 1))[2] < map(add(rc, toCourt, -1))[2];   // the lens is on the court side of the board
    const rimC = map(rc)[2];
    const back = [], front = [];
    const put = (z, draw) => ((z > rimC ? back : front).push({ z, draw }));
    // the stanchion: a padded base 1.0-2.6 m behind the baseline, the column and the arm to the board
    const sx0 = e * (L + 1.0), sx1 = e * (L + 2.6), colTop = [e * (L + 1.25), -3.35, 0], armEnd = [e * (BOARD_X + 0.05) + sx, -3.4 + sy, 0];
    const stanchion = () => {
      box3(ctx, map, [Math.min(sx0, sx1), Math.max(sx0, sx1)], [-1.05, 0], [-0.55, 0.55], C.charcoal, lw, seed + 1);
      bar(ctx, map, [[e * (L + 1.5), -1.05, 0], colTop], 0.09, C.paper, lw, seed + 10);
      bar(ctx, map, [colTop, [e * (L + 0.2), -3.45, 0], armEnd], 0.07, C.paper, lw, seed + 11);
    };
    back.push({ z: Infinity, draw: stanchion });
    // the board: face at BOARD_X, 1.8 x 1.05, the shooter's square 0.59 x 0.45 with its bottom at the rim's height
    const bx = e * BOARD_X + sx, B = (z, y) => [bx, y + sy, z];
    const corners = [B(-0.9, -3.95), B(0.9, -3.95), B(0.9, -2.9), B(-0.9, -2.9)];
    const board = () => {
      const q = corners.map(map);
      if (!q.every((p) => ok(map, p))) return;
      const back3 = corners.map((p) => map([p[0] + e * 0.05, p[1], p[2]]));   // the board's thickness: its back face peeks out round the front
      const glass = o.glass == null ? 0.4 : o.glass;
      ctx.save(); if (!nearCourt) ctx.globalAlpha = glass;   // from behind it is glass
      IB.ink(ctx, back3, { closed: true, smooth: false, fill: C.paper, w: 0, seed: seed + 20 });
      ctx.restore();
      IB.ink(ctx, back3, { closed: true, smooth: false, w: lw, seed: seed + 25 });
      ctx.save(); if (!nearCourt) ctx.globalAlpha = glass;
      IB.ink(ctx, q, { closed: true, smooth: false, fill: C.paper, w: 0, seed: seed + 21 });
      ctx.restore();
      IB.ink(ctx, q, { closed: true, smooth: false, w: lw * 1.5, seed: seed + 22 });
      const sq = [B(-0.295, -3.5), B(0.295, -3.5), B(0.295, -3.05), B(-0.295, -3.05)].map(map);
      IB.ink(ctx, sq, { closed: true, smooth: false, w: lw * 1.1, seed: seed + 23 });
      bar(ctx, map, [B(0, -3.0), add(rc, toCourt, -RIM_R + 0.02)], 0.03, C.ink, lw * 0.6, seed + 24);   // the bracket
    };
    const boardZ = map(B(0, -3.4))[2];
    (nearCourt ? back : front).push({ z: nearCourt ? 1e9 - 1 : boardZ, draw: board });
    // the rim: a ring, its front (away from the board) pulled down by bend
    const rimPt = (a) => { const c = Math.cos(a), s = Math.sin(a), fr = Math.max(0, c); return [rc[0] - e * c * RIM_R, rc[1] + bendM * fr * fr, rc[2] + s * RIM_R]; };
    const N = 24, ring = Array.from({ length: N + 1 }, (_, i) => rimPt((i / N) * TAU));
    const kRim = K(map, rc), rimW = Math.max(lw * 1.3, 0.024 * kRim);
    for (let i = 0; i < N; i += 3) {
      const piece = ring.slice(i, i + 4), z = map(piece[1])[2];
      put(z, () => runs(map, piece).forEach((r) => IB.ink(ctx, r, { w: rimW, seed: seed + 40 + i, taper: false, wob: 0.2 })));
    }
    // the net: strands from the rim spiralling both ways down to the bottom ring, so they cross in diamonds
    const sw = o.swish == null ? { stretch: 1, whip: 0 } : netSwish(o.swish), dir = o.dir ? unit([o.dir[0], 0, o.dir[1]]) : [e, 0, 0];
    const jig = o.jiggle == null || o.jiggle < 0 || o.jiggle > 0.33 ? 0 : 0.03 * Math.exp(-o.jiggle / 0.1) * (Math.floor(o.jiggle * 12) % 2 ? -1 : 1);
    const len = 0.42 * sw.stretch, LV = 5, NS = 12;
    const level = (j) => {   // the ring of the net at level j: centre, radius
      const u = j / LV, y = rc[1] + len * u + bendM * 0.4 * u, r = RIM_R + (0.13 - RIM_R) * Math.sin((u * Math.PI) / 2) * (sw.stretch > 1 ? 1.05 : 1);
      let c = add([rc[0], y, rc[2]], dir, (sw.whip + jig) * u * u);
      let rr = r;
      if (o.ball) {   // the ball stretches the ring it is passing through
        const dy = Math.abs(o.ball[1] - y);
        if (dy < BALL_R + 0.03) { const need = Math.sqrt(Math.max(0, (BALL_R + 0.03) ** 2 - dy * dy)) + 0.015; if (need > rr) { const pull = Math.min(1, (need - rr) / 0.08); c = [c[0] + (o.ball[0] - c[0]) * 0.6 * pull, y, c[2] + (o.ball[2] - c[2]) * 0.6 * pull]; rr = need; } }
      }
      return { c, r: rr };
    };
    const levels = Array.from({ length: LV + 1 }, (_, j) => level(j));
    const netPt = (a, j) => { if (j === 0) return rimPt(a); const { c, r } = levels[j], fr = Math.max(0, Math.cos(a)); return [c[0] - e * Math.cos(a) * r, c[1] + bendM * fr * fr * (1 - j / LV), c[2] + Math.sin(a) * r]; };
    const kNet = K(map, levels[2].c), cordW = MG.clamp(0.0055 * kNet, 0.8, 2.6);
    for (let i = 0; i < NS; i++) [1, -1].forEach((sd) => {
      const a0 = (i / NS) * TAU, pts = Array.from({ length: LV + 1 }, (_, j) => netPt(a0 + sd * j * (Math.PI / NS), j));
      // each strand in two halves so its near part can go in front of the ball and its far part behind
      for (let h = 0; h < LV; h += 1) {
        const piece = [pts[h], pts[h + 1]], z = (map(piece[0])[2] + map(piece[1])[2]) / 2, mid = map(add(levels[h].c, sub(levels[h + 1].c, levels[h].c), 0.5))[2], isFront = z <= mid;
        put(z, () => runs(map, piece).forEach((r) => IB.ink(ctx, r, { w: cordW, color: isFront ? C.ink : MESH, seed: seed + 100 + i * 20 + h + (sd > 0 ? 7 : 0), taper: false, wob: 0.15, grain: 0, smooth: false })));
      }
    });
    const bottom = Array.from({ length: 17 }, (_, i) => netPt((i / 16) * TAU, LV));
    for (let i = 0; i < 16; i += 4) { const piece = bottom.slice(i, i + 5), z = map(piece[2])[2]; put(z, () => runs(map, piece).forEach((r) => IB.ink(ctx, r, { w: cordW, color: z <= map(levels[LV].c)[2] ? C.ink : MESH, seed: seed + 90 + i, taper: false, wob: 0.15, grain: 0 }))); }
    if (o.layer !== 'front') back.sort((a, b) => b.z - a.z).forEach((p) => p.draw());
    if (o.layer !== 'back') front.sort((a, b) => b.z - a.z).forEach((p) => p.draw());
    return { rim: rc, rimPx: map(rc), rimR: RIM_R * kRim, board: corners, net: levels[LV].c };
  };

  /* ---------- the ball ---------- */

  /* basketball3d(ctx, map, p, opts) — the ball (0.24 m, mustard: the palette has no orange) centred on the world point p, its eight panels' seams drawn on the sphere and only where they face the lens: two great circles at right angles and a curved seam round each end, so the ball turns in depth. opts: spin (rad turned so far: distance / 0.12 for a ball rolling, or the backspin of a shot, about 2.5 turns a second), axis ([x, y, z] it turns about: [0, 0, 1] is backspin for a ball going -x), tilt (rad: the seams' start), v ([x, y, z] m/s: speed lines behind a fast ball, IB.ballTrail), lw, fill, seed. Returns its stage point and radius in px. */
  IB.basketball3d = (ctx, map, p, o = {}) => {
    const q = map(p);
    if (!ok(map, q)) return { px: q, r: 0 };
    const k = K(map, p), r = BALL_R * k, lw = o.lw || MG.clamp(r * 0.11, 1.2, 7), seed = o.seed || 3700;
    if (o.v) {
      const q2 = map(add(p, o.v, 0.05)), v2 = [(q2[0] - q[0]) / 0.05, (q2[1] - q[1]) / 0.05];
      IB.ballTrail(ctx, [q[0], q[1]], v2, { r, seed: seed + 50 });
    }
    IB.oval(ctx, q[0], q[1], r, r, { fill: o.fill || C.mustard, w: lw, seed, n: 18 });
    if (r < 3) return { px: q, r };
    const ax = unit(o.axis || [0, 0, 1]), sp = o.spin || 0, t0 = o.tilt || 0.6;
    let A = rot(rot([1, 0, 0], [0, 1, 0], t0), [1, 0, 0], 0.5), B = rot(rot([0, 1, 0], [0, 1, 0], t0), [1, 0, 0], 0.5), Cc = cross(A, B);
    A = rot(A, ax, sp); B = rot(B, ax, sp); Cc = rot(Cc, ax, sp);
    const seam = (fn, sd) => {
      const pts = Array.from({ length: 41 }, (_, i) => fn((i / 40) * TAU)), seg = [];
      const flush = () => { if (seg.length > 1) IB.ink(ctx, seg.slice(), { w: lw * 0.75, seed: seed + sd + seg.length, taper: false, wob: 0.2, grain: r > 30 ? 1 : 0 }); seg.length = 0; };
      pts.forEach((d) => { const w = add(p, d, BALL_R * 0.985), s = map(w); if (s[2] < q[2] - BALL_R * k * 0.12) seg.push([s[0], s[1]]); else flush(); });
      flush();
    };
    seam((t) => [B[0] * Math.cos(t) + Cc[0] * Math.sin(t), B[1] * Math.cos(t) + Cc[1] * Math.sin(t), B[2] * Math.cos(t) + Cc[2] * Math.sin(t)], 10);   // the great circle square to A
    seam((t) => [A[0] * Math.cos(t) + Cc[0] * Math.sin(t), A[1] * Math.cos(t) + Cc[1] * Math.sin(t), A[2] * Math.cos(t) + Cc[2] * Math.sin(t)], 20);   // the great circle square to B
    [1, -1].forEach((sd, n) => { const c = Math.cos(0.95), s = Math.sin(0.95); seam((t) => [A[0] * sd * c + (B[0] * Math.cos(t) + Cc[0] * Math.sin(t)) * s, A[1] * sd * c + (B[1] * Math.cos(t) + Cc[1] * Math.sin(t)) * s, A[2] * sd * c + (B[2] * Math.cos(t) + Cc[2] * Math.sin(t)) * s], 30 + n * 10); });   // the curved seams round each end of A
    return { px: q, r };
  };

  /* basketballShadow3d(ctx, map, p, opts) — the ball's shadow on the floor under p: a soft disc that grows a little and pales as the ball rises (gone 3 m up). opts: color, seed. */
  IB.basketballShadow3d = (ctx, map, p, o = {}) => {
    const hgt = Math.max(0, -p[1] - BALL_R), a = MG.clamp(0.85 - hgt / 3.5, 0, 0.85);
    if (a <= 0) return;
    const rr = BALL_R * (0.9 + 0.25 * Math.min(1, hgt)), pts = Array.from({ length: 14 }, (_, i) => { const t = (i / 14) * TAU; return map([p[0] + Math.cos(t) * rr * 1.15, 0, p[2] + Math.sin(t) * rr]); });
    if (!pts.every((q) => ok(map, q))) return;
    ctx.save(); ctx.globalAlpha = a; IB.ink(ctx, pts, { closed: true, fill: o.color || SHADOW, w: 0, seed: o.seed || 3790 }); ctx.restore();
  };

  /* ballFlight3d(o, t) — the ball t seconds after it left o.p ([x, y, z] m, y down) with velocity o.v (m/s): { p, v, bounces, rolling }. The vertical is IB.flight's (gravity o.g, 9.81 by default; bounces off the floor with e (0.75-0.8 on wood) when o.floor is true: the centre lands at y = -0.12), and the ball runs straight across the floor in the direction it was going (mu keeps that share of the horizontal speed at each bounce, roll slows a rolling ball, m/s²). Pure in t. */
  IB.ballFlight3d = (o, t) => {
    const [x, y, z] = o.p, [vx, vy, vz] = o.v, sh = Math.hypot(vx, vz), d = sh > 1e-9 ? [vx / sh, vz / sh] : [1, 0];
    const f = IB.flight({ p: [0, y], v: [sh, vy], g: o.g || 9.81, floor: o.floor ? -BALL_R : undefined, e: o.e == null ? 0.78 : o.e, mu: o.mu, settle: o.settle == null ? 0.3 : o.settle, roll: o.roll }, t);
    return { p: [x + d[0] * f.p[0], f.p[1], z + d[1] * f.p[0]], v: [d[0] * f.v[0], f.v[1], d[1] * f.v[0]], bounces: f.bounces, rolling: f.rolling };
  };

  /* ballAim3d(p0, p1, T, g) — the launch velocity [vx, vy, vz] (m/s, y down) that carries the ball from p0 to p1 in T seconds under gravity g (9.81): a shot is planned by where and when it drops through the rim. */
  IB.ballAim3d = (p0, p1, T, grav = 9.81) => [(p1[0] - p0[0]) / T, (p1[1] - p0[1]) / T - (grav * T) / 2, (p1[2] - p0[2]) / T];

  /* ---------- around the court ---------- */

  /* arena3d(ctx, map, opts) — the stands round the court in perspective, as one continuous bowl (straight along the four sides, rounded at the corners, so a low lens sees one tier and not separate wedges): rows rising from `back` m beyond the lines (0.45 m up and 0.85 m back a row), a low charcoal courtside board at their foot, a faint rail every third row, and a sparse, irregular crowd drawn as the 2-D crowd's `faint` is: light grey outlines of heads and shoulders on paper, a tenth of the fans in a team colour, gaps in every row. Far fans thin to a scalloped line of head tops; fans nearer the lens than the play (drawn 1.8 times the scale at the point it looks at) are left out, so none looms over the players. Fans are drawn in batches, so a thousand cost little. opts:
       sides   which stands: any of 'far' (z +), 'near' (z -), 'left' (x -), 'right' (x +); all four by default (a corner shows when either of its sides does)
       rows    tiers (10)        back  m from the lines to the courtside board (2.4)
       cheer   0 seated | 1 | 2 (two drawings of a cheer: alternate on twos) | 'up' every fan standing, arms up
       rise    0..1 the share of the crowd on its feet (each fan stands at his own point of it): a crowd getting up on twos
       colors  the teams' colours ([C.yellow, C.lavender]), share (0.1), boards (false: no courtside board), seed
       clip    [x0, y0, x1, y1] stage px to draw in (the frame): fans outside it are skipped */
  IB.arena3d = (ctx, map, o = {}) => {
    const sides = o.sides || ['far', 'near', 'left', 'right'], rows = o.rows || 10, back = o.back == null ? 2.4 : o.back, seed = o.seed || 3900;
    const cols = o.colors || [C.yellow, C.lavender], share = o.share == null ? 0.1 : o.share, rise = o.rise || 0, ch = o.cheer || 0;
    const clip = o.clip || [-200, -400, 2120, 1300];
    // the bowl: a rounded rectangle, its straight parts hx and hz from the middle, corners of radius R0 + d at row depth d
    const R0 = 1.5, hx = L + back - R0, hz = W + back - R0;
    const parts = [['far', 2 * hx], ['far|right', Math.PI / 2], ['right', 2 * hz], ['right|near', Math.PI / 2], ['near', 2 * hx], ['near|left', Math.PI / 2], ['left', 2 * hz], ['left|far', Math.PI / 2]];
    const at = (s, d) => {   // the point s m round the bowl's front (from the far side's left end) at depth d behind it, and which side it is on
      const r = R0 + d;
      for (let i = 0; i < 8; i++) {
        const [name, len0] = parts[i], len = i % 2 ? len0 * r : len0;
        if (s <= len || i === 7) {
          const u = s / len;
          if (i === 0) return { p: [-hx + 2 * hx * u, hz + r], name };
          if (i === 2) return { p: [hx + r, hz - 2 * hz * u], name };
          if (i === 4) return { p: [hx - 2 * hx * u, -hz - r], name };
          if (i === 6) return { p: [-hx - r, -hz + 2 * hz * u], name };
          const c = [[hx, hz], null, [hx, -hz], null, [-hx, -hz], null, [-hx, hz]][i - 1], a0 = [Math.PI / 2, 0, -Math.PI / 2, -Math.PI][(i - 1) / 2], a = a0 - (Math.PI / 2) * u;
          return { p: [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)], name };
        }
        s -= len;
      }
    };
    const perim = (d) => 4 * hx + 4 * hz + 2 * Math.PI * (R0 + d);
    const shows = (name) => name.split('|').some((n) => sides.includes(n));
    const lw0 = MG.clamp(K(map, [0, -1, W + back + 4]) * 0.012, 0.6, 1.6);
    // the courtside board and the rails, round the bowl in 2 m pieces
    const ring = (d, y, each, draw) => { const P = perim(d); for (let s = 0, i = 0; s < P - 1e-6; s += each, i++) { const a = at(s, d), b = at(Math.min(P, s + each), d); if (shows(a.name) || shows(b.name)) draw(a.p, b.p, i); } };
    if (o.boards !== false) ring(0.1, 0, 2, (a, b, i) => { const q = [[a[0], -0.8, a[1]], [b[0], -0.8, b[1]], [b[0], 0, b[1]], [a[0], 0, a[1]]].map(map); if (q.every((p) => ok(map, p)) && q.some((p) => p[0] > clip[0] && p[0] < clip[2])) IB.ink(ctx, q, { closed: true, smooth: false, fill: C.charcoal, w: lw0, seed: seed + 500 + i }); });
    for (let row = 2; row < rows; row += 3) {
      const d = 0.9 + row * 0.85 - 0.4, y = -(0.25 + row * 0.45) + 0.05;
      ring(d, y, 2, (a, b, i) => runs(map, [[a[0], y, a[1]], [b[0], y, b[1]]]).forEach((r) => IB.ink(ctx, r, { w: lw0 * 0.8, color: RAIL, seed: seed + 800 + row * 50 + i, taper: false, wob: 0.2, grain: 0, smooth: false })));
    }
    // the fans: irregular spacing and gaps, a tenth in colour
    const drawn = [];
    for (let row = 0; row < rows; row++) {
      const r = MG.rng(seed + row * 37), d = 0.9 + row * 0.85, up0 = 0.25 + row * 0.45, P = perim(d);
      for (let s = r() * 0.6; s < P; s += 0.5 + r() * 0.65) {
        const gap = r(), pick = r(), cr = r(), th = r(), odd = r() < 0.5, dz = (r() - 0.5) * 0.25;
        if (gap < 0.32) continue;
        const a = at(s, d + dz);
        if (!shows(a.name)) continue;
        const stand = ch === 'up' || (rise > 0 && th < rise), arms = ch === 'up' || (stand && ((ch === 1 && odd) || (ch === 2 && !odd)));
        const hip = stand ? 1.05 : 0.55, base = [a.p[0], -up0, a.p[1]], sh = add(base, [0, -hip - 0.42, 0]), head = add(base, [0, -hip - 0.62, 0]);
        const q = map(head);
        if (!ok(map, q) || q[0] < clip[0] || q[0] > clip[2] || q[1] < clip[1] || q[1] > clip[3]) continue;
        const k = K(map, head);
        if (k > 1.8 * map.U) continue;   // nearer the lens than the play: it would loom over the players
        drawn.push({ q, s: map(sh), k, arms, z: q[2], fill: pick < share ? cols[Math.floor(cr * cols.length)] : C.paper });
      }
    }
    drawn.sort((a, b) => b.z - a.z);
    const lwOf = (k) => MG.clamp(k * 0.011, 0.6, 1.8);
    const bust = (d) => { const w = 0.2 * d.k, h = 0.26 * d.k, x = d.s[0], y = d.s[1]; ctx.moveTo(x - w, y + h); ctx.lineTo(x - w * 0.96, y + h * 0.35); ctx.quadraticCurveTo(x - w * 0.9, y - h * 0.08, x, y - h * 0.08); ctx.quadraticCurveTo(x + w * 0.9, y - h * 0.08, x + w * 0.96, y + h * 0.35); ctx.lineTo(x + w, y + h); };
    const headPath = (d) => { const hr = 0.11 * d.k; ctx.moveTo(d.q[0] + hr, d.q[1]); ctx.arc(d.q[0], d.q[1], hr, 0, TAU); };
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = CROWD;
    // batches of neighbours in depth, far to near: arms, shoulders, heads (the far ones only a scallop of head tops)
    for (let i = 0; i < drawn.length; i += 80) {
      const list = drawn.slice(i, i + 80), lw = lwOf(list[0].k);
      const far = list.filter((d) => d.k * 0.11 < 3.2), near = list.filter((d) => d.k * 0.11 >= 3.2);
      ctx.lineWidth = lw;
      if (far.length) { ctx.beginPath(); far.forEach((d) => { const hr = 0.11 * d.k; ctx.moveTo(d.q[0] - hr * 1.4, d.q[1] + hr * 0.9); ctx.arc(d.q[0], d.q[1] + hr * 0.2, hr * 1.1, Math.PI * 1.05, Math.PI * 1.95); }); ctx.stroke(); }
      if (!near.length) continue;
      ctx.beginPath(); near.filter((d) => d.arms).forEach((d) => [-1, 1].forEach((sd) => { ctx.moveTo(d.s[0] + sd * 0.15 * d.k, d.s[1] + 0.06 * d.k); ctx.lineTo(d.s[0] + sd * 0.23 * d.k, d.s[1] - 0.4 * d.k); })); ctx.lineWidth = lw * 1.3; ctx.stroke(); ctx.lineWidth = lw;
      const fills = {}; near.forEach((d) => { (fills[d.fill] = fills[d.fill] || []).push(d); });
      Object.keys(fills).forEach((c) => { ctx.beginPath(); fills[c].forEach(bust); ctx.fillStyle = c; ctx.fill(); });
      ctx.beginPath(); near.forEach(bust); ctx.stroke();
      ctx.beginPath(); near.forEach(headPath); ctx.fillStyle = C.paper; ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  };

  /* bench3d(ctx, map, opts) — the team bench along a sideline: a row of `n` white chairs (seat 0.46 m up) from x0 every 0.62 m, on the sideline's far side `z` m out (beyond the line, backs away from the court). Draw it before the players who sit on it. opts: x0 (-6), n (7), z (9.2: the far side; negative for the near side), seed. Returns the seats' world points. */
  IB.bench3d = (ctx, map, o = {}) => {
    const x0 = o.x0 == null ? -6 : o.x0, n = o.n || 7, z = o.z == null ? 9.2 : o.z, sd = Math.sign(z) || 1, seed = o.seed || 4500, seats = [];
    const lw = MG.clamp(K(map, [x0, -0.5, z]) * 0.014, 1.2, 4);
    const list = Array.from({ length: n }, (_, i) => x0 + i * 0.62).map((x) => ({ x, zz: map([x, -0.5, z])[2] })).sort((a, b) => b.zz - a.zz);
    list.forEach(({ x }, i) => {
      seats.push([x, -0.46, z]);
      box3(ctx, map, [x - 0.24, x + 0.24], [-0.94, -0.46], [z + sd * 0.2, z + sd * 0.25].sort((a, b) => a - b), C.paper, lw, seed + i * 20);   // the back
      box3(ctx, map, [x - 0.24, x + 0.24], [-0.5, -0.44], [z - sd * 0.22, z + sd * 0.22].sort((a, b) => a - b), C.paper, lw, seed + i * 20 + 8);   // the seat
      [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.2], [0.2, 0.2]].forEach(([dx, dz], k) => runs(map, [[x + dx, -0.44, z + sd * dz], [x + dx, 0, z + sd * dz]]).forEach((r) => IB.ink(ctx, r, { w: lw, seed: seed + i * 20 + 12 + k, taper: false })));
    });
    return seats.sort((a, b) => a[0] - b[0]);
  };

  /* ---------- the broadcast graphics ---------- */

  /* clockText(s) — a game clock's reading for s seconds left, as a broadcast shows it: '7:42' from a minute up, '48.6' with tenths under a minute, '0.0' at the buzzer. */
  IB.clockText = (s) => { s = Math.max(0, s); if (s >= 60) { const m = Math.floor(s / 60), r = Math.floor(s - m * 60); return `${m}:${String(r).padStart(2, '0')}`; } const t = Math.floor(s * 10 + 1e-6) / 10; return t.toFixed(1); };

  /* hoopsBug(ctx, opts) — the graphics of a live basketball game, in screen px, drawn last: the score bug at the top left (each team's colour chip, 홈 / 원정 and the score; the quarter; the game clock, which a scene runs on ones; the shot clock in a yellow box), the '생중계' tag top right or, in a replay, '다시 보기' with a rewind mark, and a banner at the bottom left. Digits sit in fixed cells, so a clock running down tenths does not shuffle. opts:
       home, away   scores        colors  the teams' colours ([C.yellow, C.lavender])     flash  'home' | 'away': that chip lit in its colour (a basket just scored)
       quarter      '4쿼터'      clock  seconds left (IB.clockText)      shot  seconds on the shot clock (null: off)      buzzer  true: the clock's box lit yellow, '0.0'
       replay       true: '다시 보기' instead of '생중계' and the bug without its clocks       banner, bannerColor   one line in a box at the bottom left
       bug          false: no score bug (a close-up) */
  IB.hoopsBug = (ctx, o = {}) => {
    const seed = o.seed || 4800, X = 56, Y = 56, H = 64, cols = o.colors || [C.yellow, C.lavender];
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    const text = (t, x, y, px, color, align = 'left', weight = 600) => { ctx.font = `${weight} ${px}px ${IB.FONT}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y); };
    const digits = (t, x, y, px, color, cell, weight = 700) => { ctx.font = `${weight} ${px}px ${IB.FONT}`; ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; let cx = x; String(t).split('').forEach((c) => { const w = c === ':' || c === '.' ? cell * 0.45 : cell; ctx.fillText(c, cx + w / 2, y); cx += w; }); return cx - x; };
    const width = (t, cell) => String(t).split('').reduce((s, c) => s + (c === ':' || c === '.' ? cell * 0.45 : cell), 0);
    const block = (x, w, fill, sd, h = H) => IB.ink(ctx, [[x, Y], [x + w, Y], [x + w, Y + h], [x, Y + h]], { closed: true, smooth: false, fill, w: 2.4, seed: seed + sd });
    if (o.bug !== false) {
      let x = X;
      [['home', '홈', 0], ['away', '원정', 1]].forEach(([k, name, i]) => {
        const lit = o.flash === k, w = 196;
        block(x, w, lit ? cols[i] : '#1b1b1b', 1 + i);
        IB.ink(ctx, [[x + 2, Y + 2], [x + 14, Y + 2], [x + 14, Y + H - 2], [x + 2, Y + H - 2]], { closed: true, smooth: false, fill: cols[i], w: 0, seed: seed + 5 + i });
        text(name, x + 30, Y + H / 2 + 1, 26, lit ? C.ink : '#bdbdbd', 'left', 600);
        const sc = String(o[k] == null ? 0 : o[k]);
        digits(sc, x + w - 18 - width(sc, 26), Y + H / 2 + 1, 40, lit ? C.ink : C.paper, 26);
        x += w;
      });
      if (!o.replay) {
        block(x, 124, C.ink, 10); text(o.quarter || '4쿼터', x + 62, Y + H / 2 + 1, 26, '#bdbdbd', 'center', 600); x += 124;
        const ct = o.buzzer ? '0.0' : IB.clockText(o.clock == null ? 720 : o.clock), cw = 150;
        block(x, cw, o.buzzer ? C.yellow : C.ink, 11);
        digits(ct, x + (cw - width(ct, 24)) / 2, Y + H / 2 + 1, 36, o.buzzer ? C.ink : C.paper, 24);
        x += cw;
        if (o.shot != null) {
          const st = String(Math.max(0, Math.ceil(o.shot - 1e-6)));
          block(x, 72, C.yellow, 12);
          digits(st, x + (72 - width(st, 24)) / 2, Y + H / 2 + 1, 34, C.ink, 24);
        }
      }
    }
    if (o.replay) {
      const w = 240, x = MG.W - 56 - w;
      IB.ink(ctx, [[x, 56], [x + w, 56], [x + w, 112], [x, 112]], { closed: true, smooth: false, fill: C.ink, w: 2.4, seed: seed + 50 });
      [0, 1].forEach((i) => IB.ink(ctx, [[x + 46 + i * 18 - 18, 84], [x + 46 + i * 18, 72], [x + 46 + i * 18, 96]], { closed: true, smooth: false, fill: C.yellow, w: 0, seed: seed + 52 + i }));   // the rewind mark
      text('다시 보기', x + w - 22, 85, 28, C.paper, 'right', 700);
    } else if (o.live !== false) {
      IB.ink(ctx, [[MG.W - 236, 56], [MG.W - 56, 56], [MG.W - 56, 108], [MG.W - 236, 108]], { closed: true, smooth: false, fill: C.ink, w: 2.4, seed: seed + 50 });
      IB.oval(ctx, MG.W - 206, 82, 9, 9, { fill: C.yellow, w: 0, n: 8, seed: seed + 51 });
      text('생중계', MG.W - 76, 83, 26, C.paper, 'right', 700);
    }
    if (o.banner) {
      ctx.font = `700 34px ${IB.FONT}`;
      const w = ctx.measureText(o.banner).width + 64;
      IB.ink(ctx, [[X, MG.H - 150], [X + w, MG.H - 150], [X + w, MG.H - 84], [X, MG.H - 84]], { closed: true, smooth: false, fill: C.ink, w: 2.4, seed: seed + 60 });
      IB.ink(ctx, [[X, MG.H - 150], [X + 10, MG.H - 150], [X + 10, MG.H - 84], [X, MG.H - 84]], { closed: true, smooth: false, fill: o.bannerColor || C.yellow, w: 0, seed: seed + 61 });
      text(o.banner, X + 36, MG.H - 117, 34, C.paper, 'left', 700);
    }
    ctx.restore();
  };
})(window);
