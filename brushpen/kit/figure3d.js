/* figure3d.js — the rig in three dimensions, for ball games filmed like a broadcast: the same person as figure.js (its proportions, IB.FIG; its flat kit colours from cast/athletes.js; its line width for the size on screen) built as a skeleton in metres, solved with a two-bone IK in 3-D and inked piece by piece far to near, so one player can be seen from the stand, head-on, from behind with the number on the back, from the grass at the boots or from straight above. No WebGL: every piece is a ring or a sphere projected through IB.world (solid.js) and drawn with the brush pen. Needs ink.js, solid.js and figure.js.

   Units and axes are IB.world's: metres, x along the pitch, y down (a head is at y = -1.6), z across (away from a camera at yaw 0). Body-local offsets are [f, u, s]: forward along the heading, up, and outward from the body's midline (+ is away from the middle on either side, so one number serves both feet). Index 0 is the left limb, 1 the right. */
(function (g) {
  const IB = g.IB, C = IB.C, MG = g.MG;
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const len = (a) => Math.hypot(a[0], a[1], a[2]);
  const unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const rot = (v, k, a) => { const c = Math.cos(a), s = Math.sin(a), kv = cross(k, v), d = dot(k, v) * (1 - c); return [v[0] * c + kv[0] * s + k[0] * d, v[1] * c + kv[1] * s + k[1] * d, v[2] * c + kv[2] * s + k[2] * d]; };
  const lerp = (a, b, u) => a + (b - a) * u;

  // proportions not in IB.FIG, as fractions of the height h (floor to crown)
  const P = {
    hipW: 0.05, shW: 0.105,                       // half the spacing of the hip joints / shoulder joints
    thighR: 0.03, kneeR: 0.025, calfR: 0.024, ankleR: 0.019,   // bare leg radii (half figure.js's widths)
    shortsR: 0.05, sockR: 0.026,
    armR: 0.026, elbowR: 0.02, wristR: 0.015, sleeveR: 0.036, cuffR: 0.024,
    neckR: 0.022, headX: 0.056, headY: 0.068, headZ: 0.062,   // head ellipsoid: half width, half height, half depth
    stand: 0.566,                                  // pelvis height standing, knees all but straight
  };

  /* stand3d(tall) — the neutral pose of a player `tall` m high, standing at the origin facing +x: every other pose is this with a few joints moved. Pose fields:
       at [x, z]  where the pelvis is over the ground, m       heading  rad the body faces: 0 is +x, + turns toward +z
       hip        pelvis height above the ground, m (0.566 x tall standing)
       lean       spine tipped forward, rad (back: negative)      side  spine tipped toward the player's left, rad      twist  shoulders turned left of the hips, rad
       head       [yaw, nod]: the head turned left of the shoulders and tipped down, rad
       feet       [[f, u, s, pitch, yaw], ...] each sole relative to the ground under the pelvis (u: height of the sole; pitch + is toe down, yaw + turns the toe out), or { w: [x, y, z] } an ankle at a world point
       hands      [[f, u, s], ...] each wrist relative to its shoulder in the spine's frame (so a lean carries the arms), or { w: [x, y, z] } a wrist at a world point (a ball held, a crossbar hung from)
       knees, elbows  optional [[f, u, s], ...]: the way each joint points (defaults: knees forward and a little out, elbows back, down and out)
       hand       ['relax' | 'fist' | 'open', ...]       face  { eye: 'dot' | 'closed' | 'wide', mouth: 'flat' | 'smile' | 'open' | 'shout' | 'frown', brow: -1..1 }, over look.face */
  IB.stand3d = (tall = 1.8) => ({ at: [0, 0], heading: 0, hip: P.stand * tall, lean: 0, side: 0, twist: 0, head: [0, 0], feet: [[0.01 * tall, 0, 0.045 * tall, 0, 0.1], [0.01 * tall, 0, 0.045 * tall, 0, 0.1]], hands: [[0.012 * tall, -0.282 * tall, 0.035 * tall], [0.012 * tall, -0.282 * tall, 0.035 * tall]] });

  // two-bone IK in 3-D: the middle joint of a limb from A toward T with bones a and b, folding toward `pole`. Returns [joint, end]; T out of reach pulls the end in along the line.
  const ik = (A, T, a, b, pole) => {
    const D = sub(T, A), d0 = len(D) || 1e-9, d = Math.min(a + b - 1e-4, Math.max(Math.abs(a - b) + 1e-3, d0)), u = d0 > 1e-9 ? [D[0] / d0, D[1] / d0, D[2] / d0] : [0, 1, 0];
    let v = sub(pole, [u[0] * dot(pole, u), u[1] * dot(pole, u), u[2] * dot(pole, u)]);
    if (len(v) < 1e-6) v = Math.abs(u[1]) < 0.9 ? cross(u, [0, 1, 0]) : cross(u, [1, 0, 0]);
    v = unit(v);
    const k = (a * a + d * d - b * b) / (2 * d), hgt = Math.sqrt(Math.max(0, a * a - k * k));
    return [add(add(A, u, k), v, hgt), add(A, u, d)];
  };

  /* joints3d(pose, look) — the solved skeleton in world metres without drawing it: { pelvis, chest (between the shoulders), head (centre), hips, knees, ankles, shoulders, elbows, wrists (each [left, right]), frame: { F, U, L } of the hips, spine: { F, U, L } of the shoulders, headFrame, feetFrame: [{ F, U, L }, ...] }. A scene puts a ball at a wrist or a boot, or checks that a planted foot stays put, with this. */
  IB.joints3d = (pose, look = {}) => {
    const F = IB.FIG, h = look.tall || 1.8, hd = pose.heading || 0, at = pose.at || [0, 0];
    const F0 = [Math.cos(hd), 0, Math.sin(hd)], U0 = [0, -1, 0], L0 = [-Math.sin(hd), 0, Math.cos(hd)];
    const tw = pose.twist || 0, ln = pose.lean || 0, sd = pose.side || 0;
    let Ft = rot(F0, U0, tw), Lt = rot(L0, U0, tw), Ut = U0;
    Ut = rot(Ut, Lt, ln); Ft = rot(Ft, Lt, ln);
    Ut = rot(Ut, Ft, -sd); Lt = rot(Lt, Ft, -sd);
    const [hy, hn] = pose.head || [0, 0];
    let Fh = rot(Ft, Ut, hy), Lh = rot(Lt, Ut, hy), Uh = Ut;
    Fh = rot(Fh, Lh, hn); Uh = rot(Uh, Lh, hn);
    const pelvis = [at[0], -(pose.hip == null ? P.stand * h : pose.hip), at[1]];
    const chest = add(pelvis, Ut, (F.torso - 0.012) * h);
    const head = add(add(add(chest, Ut, 0.02 * h), Uh, 0.075 * h), Fh, 0.012 * h);   // the neck leaves the spine and the head rides on it
    const side = (i) => (i ? -1 : 1);
    const hips = [0, 1].map((i) => add(add(pelvis, L0, P.hipW * h * side(i)), Ut, 0.0));
    const shoulders = [0, 1].map((i) => add(chest, Lt, P.shW * h * side(i)));
    const feetFrame = [], ankles = [], knees = [], wrists = [], elbows = [];
    (pose.feet || []).forEach((ft, i) => {
      const o = Array.isArray(ft) ? { f: ft[0], u: ft[1], s: ft[2], pitch: ft[3] || 0, yaw: ft[4] || 0 } : { w: ft.w, pitch: ft.pitch || 0, yaw: ft.yaw || 0 };
      let Ff = rot(F0, U0, o.yaw * side(i)), Lf = rot(L0, U0, o.yaw * side(i)), Uf = U0;
      Uf = rot(Uf, Lf, o.pitch); Ff = rot(Ff, Lf, o.pitch);
      feetFrame.push({ F: Ff, U: Uf, L: Lf });
      const T = o.w || [at[0] + F0[0] * o.f + L0[0] * o.s * side(i), -(o.u + F.ankle * h), at[1] + F0[2] * o.f + L0[2] * o.s * side(i)];
      const kp = pose.knees && pose.knees[i], pole = kp ? add(add(add([0, 0, 0], F0, kp[0]), U0, kp[1]), L0, kp[2] * side(i)) : add(F0, L0, 0.12 * side(i));
      const [k, e] = ik(hips[i], T, F.thigh * h, F.shin * h, pole);
      knees.push(k); ankles.push(e);
    });
    (pose.hands || []).forEach((hw, i) => {
      const T = Array.isArray(hw) ? add(add(add(shoulders[i], Ft, hw[0]), Ut, hw[1]), Lt, hw[2] * side(i)) : hw.w;
      const ep = pose.elbows && pose.elbows[i], e3 = ep || [-1, -0.3, 0.45], pole = add(add(add([0, 0, 0], Ft, e3[0]), Ut, e3[1]), Lt, e3[2] * side(i));
      const [el, w] = ik(shoulders[i], T, F.upper * h, F.fore * h, pole);
      elbows.push(el); wrists.push(w);
    });
    return { pelvis, chest, head, hips, knees, ankles, shoulders, elbows, wrists, frame: { F: F0, U: U0, L: L0 }, spine: { F: Ft, U: Ut, L: Lt }, headFrame: { F: Fh, U: Uh, L: Lh }, feetFrame };
  };

  /* ---------- drawing ---------- */

  // the convex hull of 2-D points (monotone chain), clockwise on screen
  const hull = (pts) => {
    const p = pts.map((q) => [q[0], q[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (p.length < 3) return p;
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    p.forEach((q) => { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); });
    for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  };
  // n points round a circle of radius r about `c`, square to `axis`
  const ring = (c, axis, r, n = 12) => {
    const a = unit(axis), p = unit(Math.abs(a[1]) < 0.9 ? cross(a, [0, 1, 0]) : cross(a, [1, 0, 0])), q = cross(a, p);
    return Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2; return add(add(c, p, Math.cos(t) * r), q, Math.sin(t) * r); });
  };

  /* player3d(ctx, map, pose, look) — one player through the view `map` (IB.world). pose: IB.stand3d's fields; look: a kit from IB.athlete (top, topKind 'tee' | 'long' | 'tank', bottom, shortsLen, socks, sockHi, shoe, gloves, skin, hair, hairColor, face) plus tall (m, 1.8), num (the number on the back), seed, lw (else the width figure.js gives a figure that tall on screen), ground (a colour: a soft shadow on the ground under the player, the pitch's chalk), shade (false: no graphite at the hems).
     Drawn far to near by piece: legs and arms behind the body, the shorts, the shirt, then whatever is in front of it (an arm across the chest, a knee raised at the lens) and the head. Each limb is one outline round the union of its pieces (the billow's trick: every piece stroked at twice the width, then every piece filled over it), so a foreshortened thigh coming at the lens closes up into its knee instead of breaking. A garment's cut edge (a hem, a cuff, the top of a sock, the collar) is the near half of its ring: a curve that shows which way the limb turns. Returns the joints (IB.joints3d) with their stage points: { j, px: { pelvis, head, chest, wrists, ankles, toes, ... } } and the head's radius on screen, hr. */
  IB.player3d = (ctx, map, pose, look = {}) => {
    const F = IB.FIG, h = look.tall || 1.8, J = IB.joints3d(pose, look), seed = look.seed || 1;
    const pr = (p) => map(p), K = (p) => map.U * map.f / (map.f + pr(p)[2]), R = (p, r) => r * h * K(p);
    const centre = pr(J.pelvis);
    if (centre[2] < -map.f * 0.8) return { j: J, px: {}, hr: 0 };
    const tallPx = h * K(J.pelvis), lw = look.lw || Math.max(1, Math.min(9, IB.figLine(tallPx)));
    const skin = look.skin || C.skin[2], top = look.top || C.bg, bottom = look.bottom || C.navy, kind = look.topKind || 'tee';
    const grain = lw >= 2.2 ? 1 : 0, STEP = Math.max(2, Math.min(5, lw * 1.2));
    const proj = (pts) => pts.map(pr);
    const tube = (a, ra, b, rb) => hull(proj(ring(a, sub(b, a), ra * h).concat(ring(b, sub(b, a), rb * h))));
    const ball = (c, r) => { const q = pr(c), rr = R(c, r); return IB.ellipse(q[0], q[1], rr, rr, 14); };
    // one outline round the union of 2-D shapes: stroke them all at twice the width, then fill them all
    const blob = (shapes, fill, sd) => {
      const ok = shapes.filter((s) => s.length > 2);
      ok.forEach((s, i) => IB.ink(ctx, s, { closed: true, w: lw * 2, smooth: true, seed: sd + i, grain, step: STEP, wob: 0.4 }));
      ok.forEach((s, i) => IB.ink(ctx, s, { closed: true, w: 0, fill, smooth: true, seed: sd + i, step: STEP, wob: 0.4 }));
    };
    // the near half of a ring: a hem, a cuff, the top of a sock
    const hem = (c, axis, r, sd, k = 1) => {
      const pts = ring(c, axis, r * h, 16), q = proj(pts), zc = pr(c)[2];
      let best = 0; q.forEach((p, i) => { if (p[2] < q[best][2]) best = i; });
      const arc = []; for (let d = -4; d <= 4; d++) { const p = q[(best + d + 16) % 16]; if (p[2] <= zc + 1e-6 || Math.abs(d) < 4) arc.push([p[0], p[1]]); }
      IB.ink(ctx, arc, { w: lw * 0.8 * k, seed: sd, grain, taper: false, wob: 0.3 });
    };
    // graphite where a limb leaves a garment: densest on the cut, gone a third of the way to the next joint, clipped to the bare limb
    const tone = (clipShape, cut, toward, sd) => {
      if (look.shade === false || lw < 1.6) return;
      const a = pr(cut), b = pr(toward), v = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(v[0], v[1]);
      if (l < 6) return;
      const dir = [-v[1] / l, v[0] / l], w = R(cut, P.shortsR) * 1.4;
      ctx.save(); IB.clip(ctx, clipShape);
      IB.crease(ctx, [a[0] - dir[0] * w, a[1] - dir[1] * w], [a[0] + dir[0] * w, a[1] + dir[1] * w], Math.min(l * 0.45, 46), { alpha: 0.45, seed: sd });
      ctx.restore();
    };
    const pts = { pelvis: centre, chest: pr(J.chest), head: pr(J.head), wrists: J.wrists.map(pr), ankles: J.ankles.map(pr), knees: J.knees.map(pr), elbows: J.elbows.map(pr), shoulders: J.shoulders.map(pr), toes: [] };

    // ---- the pieces ----
    const shortsLen = look.shortsLen || 0.62;
    const legPiece = (i) => {
      const hip = J.hips[i], kn = J.knees[i], an = J.ankles[i], ff = J.feetFrame[i], sd = seed + 100 + i * 40;
      const cut = add(hip, sub(kn, hip), shortsLen);
      const toe = add(add(an, ff.F, 0.125 * h), ff.U, -0.04 * h); pts.toes[i] = pr(toe);
      return () => {
        const thigh = tube(cut, P.thighR, kn, P.kneeR);
        const calf = add(kn, sub(an, kn), 0.3);   // the calf swells just under the knee
        blob([thigh, ball(kn, P.kneeR), tube(kn, P.kneeR, calf, P.calfR * 1.2), tube(calf, P.calfR * 1.2, an, P.ankleR), ball(an, P.ankleR)], skin, sd);
        tone(thigh, cut, kn, sd + 30);
        if (look.socks) {
          const st = add(an, sub(kn, an), look.sockHi || 0.85);
          blob([tube(st, P.sockR, an, P.ankleR * 1.15)], look.socks, sd + 10);
          hem(st, sub(kn, an), P.sockR, sd + 12, 0.9);
        }
        // the boot: a wedge in the foot's frame, heel to toe
        const B = (f, u, s) => add(add(add(an, ff.F, f * h), ff.U, u * h), ff.L, s * h);
        const shoe = [];
        [[-0.045, -0.052, 0.026], [-0.05, 0.01, 0.024], [0.03, 0.0, 0.03], [0.125, -0.052, 0.022], [0.13, -0.03, 0.018], [0.07, -0.052, 0.032]].forEach(([f, u, s]) => { shoe.push(B(f, u, s), B(f, u, -s)); });
        IB.ink(ctx, hull(proj(shoe)), { closed: true, fill: look.shoe || C.ink, w: lw, smooth: true, seed: sd + 20, grain, wob: 0.3 });
      };
    };
    const shortsPiece = () => {
      const S = J.frame, sd = seed + 300, w = 0.085 * h, d = 0.062 * h;
      const band = (c, ww, dd) => Array.from({ length: 14 }, (_, i) => { const t = (i / 14) * Math.PI * 2; return add(add(c, S.L, Math.cos(t) * ww), S.F, Math.sin(t) * dd); });
      const waist = add(J.pelvis, J.spine.U, 0.07 * h), crotch = add(J.pelvis, S.U, -0.045 * h);
      const shapes = [hull(proj(band(waist, w * 0.95, d).concat(band(crotch, w, d * 1.05))))];
      const cuts = [0, 1].map((i) => add(J.hips[i], sub(J.knees[i], J.hips[i]), shortsLen));
      [0, 1].forEach((i) => shapes.push(tube(J.hips[i], P.shortsR * 1.05, cuts[i], P.shortsR)));
      return () => { blob(shapes, bottom, sd); [0, 1].forEach((i) => hem(cuts[i], sub(J.knees[i], J.hips[i]), P.shortsR, sd + 20 + i)); };
    };
    const shirtPiece = () => {
      const S = J.spine, sd = seed + 400, hemU = kind === 'tank' ? -0.015 : -0.03;
      const sec = (u, ww, dd) => Array.from({ length: 16 }, (_, i) => { const t = (i / 16) * Math.PI * 2; return add(add(add(J.pelvis, S.U, u * h), S.L, Math.cos(t) * ww * h), S.F, Math.sin(t) * dd * h); });
      const rings = kind === 'tank' ? [sec(hemU, 0.082, 0.056), sec(0.1, 0.078, 0.052), sec(0.17, 0.09, 0.06), sec(F.torso - 0.03, 0.082, 0.052), sec(F.torso + 0.004, 0.054, 0.04)]   // a vest is cut in from the shoulders
        : [sec(hemU, 0.082, 0.056), sec(0.1, 0.078, 0.052), sec(0.17, 0.094, 0.06), sec(F.torso - 0.012, 0.108, 0.05), sec(F.torso + 0.006, 0.074, 0.04)];   // a shirt covers the shoulder joints, so the sleeve leaves it below the shoulder line
      const outline = hull(proj([].concat(...rings)));
      return () => {
        const neck = tube(add(J.chest, S.U, -0.01 * h), P.neckR, add(J.head, J.headFrame.U, -0.04 * h), P.neckR * 0.9);
        blob(kind === 'tank' ? [neck, tube(J.shoulders[0], P.armR * 0.95, add(J.chest, S.U, 0.006 * h), P.neckR * 1.3), tube(J.shoulders[1], P.armR * 0.95, add(J.chest, S.U, 0.006 * h), P.neckR * 1.3)] : [neck], skin, sd + 5);   // the neck under the collar; a vest shows the slope of the shoulders
        IB.ink(ctx, outline, { closed: true, fill: top, w: lw, seed: sd, grain, wob: 0.4 });
        hem(add(J.pelvis, S.U, hemU * h), S.U, 0.075, sd + 1);   // the hem across the hips
        hem(add(J.chest, S.U, 0.014 * h), S.U, kind === 'tank' ? 0.05 : 0.036, sd + 2, 0.8);   // the collar
        // the number on the back, while the back is toward the lens
        const back = add(add(J.pelvis, S.U, 0.15 * h), S.F, -0.066 * h), bq = pr(back);
        if (look.num != null && pr(add(back, S.F, -0.1))[2] < bq[2] && tallPx > 120) {
          const ax = pr(add(back, S.L, -0.1)), ay = pr(add(back, S.U, -0.1)), k = 10;   // per 0.1 m along the player's right and down
          ctx.save();
          ctx.transform((ax[0] - bq[0]) / k, (ax[1] - bq[1]) / k, (ay[0] - bq[0]) / k, (ay[1] - bq[1]) / k, bq[0], bq[1]);
          ctx.font = `800 ${0.18 * 100}px ${IB.FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillStyle = top === C.ink || top === C.navy || top === C.charcoal ? C.paper : C.ink;
          ctx.fillText(String(look.num), 0, 0);
          ctx.restore();
        }
      };
    };
    const armPiece = (i) => {
      const sh = J.shoulders[i], el = J.elbows[i], wr = J.wrists[i], sd = seed + 500 + i * 40;
      const fore = unit(sub(wr, el)), kindH = (pose.hand && pose.hand[i]) || 'relax', fa = add(el, sub(wr, el), 0.3);   // the forearm is thickest a third of the way down
      return () => {
        if (kind === 'long') blob([ball(sh, P.sleeveR * 0.9), tube(sh, P.sleeveR * 0.9, el, P.sleeveR * 0.8), ball(el, P.sleeveR * 0.8), tube(el, P.sleeveR * 0.8, wr, P.cuffR)], top, sd);
        else if (kind === 'tank') { const bi = add(sh, sub(el, sh), 0.4); blob([ball(sh, P.armR * 1.3), tube(sh, P.armR * 1.2, bi, P.armR * 1.08), tube(bi, P.armR * 1.08, el, P.elbowR), ball(el, P.elbowR), tube(el, P.elbowR, fa, P.elbowR * 1.15), tube(fa, P.elbowR * 1.15, wr, P.wristR)], skin, sd); }
        else {
          // a tee: the sleeve over the bare arm, unless the arm comes out of it at the lens (then the arm is in front of its own sleeve)
          const cut = add(sh, sub(el, sh), 0.5), bare = tube(cut, P.armR, el, P.elbowR);
          const arm = () => { blob([bare, ball(el, P.elbowR), tube(el, P.elbowR, fa, P.elbowR * 1.15), tube(fa, P.elbowR * 1.15, wr, P.wristR)], skin, sd); tone(bare, cut, el, sd + 14); };
          const sleeve = () => { blob([ball(add(sh, sub(el, sh), 0.12), P.sleeveR * 0.9), tube(add(sh, sub(el, sh), 0.12), P.sleeveR * 0.9, cut, P.sleeveR * 0.92)], top, sd + 10); hem(cut, sub(el, sh), P.sleeveR * 0.92, sd + 12); };
          if (pr(el)[2] < pr(cut)[2] - 0.08 * h * map.U) { sleeve(); arm(); } else { arm(); sleeve(); }   // the sleeve's round cap sits just under the shoulder line: one on the joint stood up off the shirt like a pad
        }
        // the hand: a mitten along the forearm, a fist, or a paddle with the fingers spread
        const hc = look.gloves || skin, tip = add(wr, fore, (kindH === 'fist' ? 0.04 : 0.085) * h);
        if (kindH === 'fist') {
          const fc = add(wr, fore, 0.03 * h), q = pr(fc), r = R(fc, 0.026), w2 = pr(wr), a = Math.atan2(w2[1] - q[1], w2[0] - q[0]);
          blob([ball(fc, 0.026)], hc, sd + 20);
          if (r > 14) IB.ink(ctx, Array.from({ length: 6 }, (_, k) => { const t = a + Math.PI * 0.55 + k * 0.22; return [q[0] + Math.cos(t) * r * 0.55, q[1] + Math.sin(t) * r * 0.55]; }), { w: lw * 0.7, seed: sd + 22, grain });   // close up, the thumb laid over the curled fingers (figure.js draws its knuckles from h 400)
        }
        else if (kindH === 'open' && R(wr, 0.02) > 9) {
          // close up, an open hand is a palm with four fingers fanned along the forearm and the thumb well apart (figure.js's 'open' drawing, turned in 3-D): the palm lies in the plane of the forearm and the body's side, so a raised hand shows its flat
          const side = unit(cross(fore, J.spine.U)), sideOK = len(cross(fore, J.spine.U)) > 0.2 ? side : unit(cross(fore, J.spine.F)), sg = i ? -1 : 1;
          const palm = add(wr, fore, 0.04 * h), dir = (a) => add(add([0, 0, 0], fore, Math.cos(a)), sideOK, Math.sin(a) * sg);
          const parts = [tube(wr, 0.017, palm, 0.023), ball(palm, 0.023)];
          [[-0.42, 0.058], [-0.14, 0.066], [0.14, 0.062], [0.42, 0.05]].forEach(([a, l]) => { const root = add(palm, dir(a), 0.014 * h), end = add(root, dir(a * 1.3), l * h); parts.push(tube(root, 0.0085, end, 0.0075), ball(end, 0.0075)); });   // index to little finger, fanned
          const tr = add(add(wr, fore, 0.02 * h), sideOK, -0.016 * h * sg), te = add(tr, dir(-1.25), 0.034 * h);
          parts.push(tube(tr, 0.0095, te, 0.008), ball(te, 0.008));   // the thumb, well apart and shorter
          blob(parts, hc, sd + 20);
        } else blob([tube(wr, 0.017, tip, kindH === 'open' ? 0.03 : 0.02), ball(tip, kindH === 'open' ? 0.03 : 0.02)], hc, sd + 20);
      };
    };
    const headPiece = () => {
      const H = J.headFrame, c = J.head, sd = seed + 700, face = pose.face || look.face || {};
      const at = (f, u, s) => add(add(add(c, H.F, f * P.headZ * h), H.U, u * P.headY * h), H.L, s * P.headX * h);
      const shell = [];
      for (let a = 0; a < 12; a++) for (let b = 1; b < 6; b++) { const th = (a / 12) * Math.PI * 2, ph = (b / 6) * Math.PI; shell.push(at(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th))); }
      shell.push(at(0, 1, 0), at(0, -1, 0), at(0.75, -0.95, 0), at(1.12, -0.12, 0));   // crown, chin, the jaw forward and the tip of the nose
      const hr = R(c, P.headX);
      // which way the face is to the lens: depth falls toward the camera
      const facing = (f, u, s) => { const p = at(f, u, s), q = at(f * 1.2, u * 1.2, s * 1.2); return pr(q)[2] < pr(p)[2]; };
      const side = (s) => { const p = pr(at(0, 0, s)), q = pr(at(0, 0, s * 1.3)); return (q[2] - p[2]) / (0.3 * P.headX * h * map.U); };   // -1 when that side of the head looks straight at the lens, +1 straight away
      const draw = () => {
        const hair = look.hair || 'short', hcol = look.hairColor || C.ink;
        // hair: the part of a slightly larger head beyond a hairline that runs high over the brow and low at the nape, drawn as discs round the visible points of that cap (so the hairline is a soft curve, never a straight chord), clipped to the larger head and outlined where it is the edge
        const sphere = (fn) => { const q = []; for (let a = 0; a < 16; a++) for (let b = 0; b <= 8; b++) { const th = (a / 16) * Math.PI * 2, ph = (b / 8) * Math.PI, d = [Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)]; fn(d, q); } return q; };
        const hairDo = (k, lim, col, sd2) => {
          const outer = hull(proj(sphere((d, q) => q.push(at(d[0] * k, d[1] * k, d[2] * k))))), rr = hr * 0.42;
          const spots = sphere((d, q) => { if (d[1] - 0.8 * d[0] > lim && pr(at(d[0] * 1.3, d[1] * 1.3, d[2] * 1.3))[2] < pr(at(d[0], d[1], d[2]))[2] + 0.05 * P.headX * h * map.U) q.push(pr(at(d[0] * k, d[1] * k, d[2] * k))); });
          if (!spots.length) return;
          ctx.save(); IB.clip(ctx, outer);
          if (hr < 9) { ctx.fillStyle = col; ctx.beginPath(); spots.forEach((p) => { ctx.moveTo(p[0] + rr, p[1]); ctx.arc(p[0], p[1], rr, 0, Math.PI * 2); }); ctx.fill(); }
          else blob(spots.map((p) => IB.ellipse(p[0], p[1], rr, rr, 10)), col, sd2);
          ctx.restore();
          ctx.save(); ctx.beginPath(); spots.forEach((p) => { ctx.moveTo(p[0] + rr, p[1]); ctx.arc(p[0], p[1], rr, 0, Math.PI * 2); }); ctx.clip();
          IB.ink(ctx, outer, { closed: true, w: lw, seed: sd2 + 1, grain, wob: hair === 'curly' ? Math.max(0.6, hr * 0.06) : 0.3 });
          ctx.restore();
        };
        if (hair === 'bun') blob([ball(at(-0.85, 0.75, 0), 0.026)], hcol, sd + 41);
        const ear = (s) => { const e = pr(at(-0.08, -0.05, s * 1.0)), er = hr * 0.17; IB.oval(ctx, e[0], e[1], er * 0.75, er, { fill: skin, w: lw * 0.8, seed: sd + 10 + s, n: 9 }); };
        if (hr >= 5) [1, -1].forEach((s) => { if (side(s) >= -0.5 && side(s) < 0.45) ear(s); });   // seen edge-on, an ear is a bump on the outline: drawn first, the skull covers its inner half
        IB.ink(ctx, hull(proj(shell)), { closed: true, fill: skin, w: lw, seed: sd, grain, wob: 0.3 });
        if (hair === 'curly') hairDo(1.2, -0.1, hcol, sd + 3);
        else if (hair !== 'bald') hairDo(1.06, 0.2, hcol, sd + 3);
        if (hr < 5) return;
        // ears, then the face, each only from the side that shows it
        [1, -1].forEach((s) => { if (side(s) < -0.5) ear(s); });   // turned to the lens, it lies on the side of the head
        if (!facing(1, 0, 0) && !facing(0.8, 0, 0.6) && !facing(0.8, 0, -0.6)) return;
        if (hr >= 40) return closeFace();
        const eyeR = Math.max(1.1, hr * 0.11);
        [1, -1].forEach((s) => {
          if (!facing(0.82, 0.05, 0.42 * s)) return;
          const e = pr(at(0.86, 0.08, 0.4 * s)), b0 = pr(at(0.83, 0.34, 0.6 * s)), b1 = pr(at(0.9, 0.34 - (face.brow || 0) * 0.12, 0.15 * s));
          if (face.eye === 'closed') IB.ink(ctx, [[e[0] - eyeR * 1.6, e[1]], [e[0], e[1] + eyeR * 0.6], [e[0] + eyeR * 1.6, e[1]]], { w: lw * 0.7, seed: sd + 20 + s });
          else if (face.eye === 'wide') { IB.oval(ctx, e[0], e[1], eyeR * 2, eyeR * 2, { fill: C.paper, w: lw * 0.5, seed: sd + 20 + s, n: 8 }); IB.oval(ctx, e[0], e[1], eyeR, eyeR, { fill: C.ink, w: 0, n: 8 }); }
          else IB.oval(ctx, e[0], e[1], eyeR, eyeR * 1.15, { fill: C.ink, w: 0, n: 8 });
          if (face.brow != null && hr > 10) IB.ink(ctx, [[b0[0], b0[1]], [b1[0], b1[1]]], { w: lw * 0.7, smooth: false, seed: sd + 24 + s });
        });
        if (facing(1, 0, 0)) { const n0 = pr(at(1.0, 0.15, 0)), n1 = pr(at(1.12, -0.12, 0)); IB.ink(ctx, [[n0[0], n0[1]], [n1[0], n1[1]]], { w: lw * 0.6, seed: sd + 30 }); }
        const m = face.mouth || 'flat';
        if (facing(0.9, -0.5, 0)) {
          const ml = pr(at(0.86, -0.52, 0.3)), mm = pr(at(0.95, m === 'smile' ? -0.6 : m === 'frown' ? -0.45 : -0.52, 0)), mr = pr(at(0.86, -0.52, -0.3));
          if (m === 'open' || m === 'shout') { const k = m === 'shout' ? 1.7 : 1; IB.oval(ctx, mm[0], mm[1] + hr * 0.04 * k, hr * 0.16 * k, hr * 0.2 * k, { fill: C.ink, w: 0, n: 8 }); }   // a shout opens it 1.7 times as wide, for a close-up
          else IB.ink(ctx, [[ml[0], ml[1]], [mm[0], mm[1]], [mr[0], mr[1]]], { w: lw * 0.7, seed: sd + 31 });
        }
      };
      /* A face the lens is close to (its radius 40 px and up) is drawn the way the reference's close-up inserts draw one (cast/closeup.js): almond eyes with a white, a black iris and a catch-light, the upper lid heavier than the lower, thick brows, a nose that is one line down its lit side ending in the hook of a nostril, a mouth that is a shape when it opens. Every point lies on the head, so the features turn with it. */
      const closeFace = () => {
        const surf = (u, s, k = 1.01) => { const f = Math.sqrt(Math.max(0.02, 1 - u * u - s * s)); return pr(at(f * k, u * k, s * k)); };
        const vis = (u, s) => facing(Math.sqrt(Math.max(0.02, 1 - u * u - s * s)), u, s);
        const xy = (p) => [p[0], p[1]], gaze = face.look || [0, 0], kind = face.eye || 'dot';
        [1, -1].forEach((sg) => {
          const cs = 0.37 * sg, cu = 0.07, W = 0.17;
          if (!vis(cu, cs)) return;
          const brow = face.brow || 0;
          IB.ink(ctx, [0, 0.5, 1].map((t) => xy(surf(0.3 + (t === 0.5 ? 0.05 : 0) - (t === 0 ? brow * 0.09 : -brow * 0.03 * t), sg * (0.14 + 0.44 * t)))), { w: lw * 1.5, seed: sd + 50 + sg });   // the brow: its inner end drops in a frown
          if (kind === 'closed') return IB.ink(ctx, Array.from({ length: 7 }, (_, k) => xy(surf(cu - 0.035 * Math.sin((Math.PI * k) / 6), cs - W + (2 * W * k) / 6))), { w: lw * 1.1, seed: sd + 52 + sg });
          const up = kind === 'wide' ? 0.12 : kind === 'narrow' ? 0.05 : 0.09, dn = kind === 'wide' ? 0.075 : 0.055;
          const top = Array.from({ length: 9 }, (_, k) => { const t = k / 8; return xy(surf(cu + up * Math.sin(Math.PI * t) + 0.012 * (t - 0.5) * sg, cs - W * sg + 2 * W * sg * t)); });
          const bot = Array.from({ length: 9 }, (_, k) => { const t = 1 - k / 8; return xy(surf(cu - dn * Math.sin(Math.PI * t), cs - W * sg + 2 * W * sg * t)); });
          const almond = top.concat(bot);
          IB.ink(ctx, almond, { closed: true, fill: C.paper, w: lw * 0.6, seed: sd + 54 + sg, grain });
          ctx.save(); IB.clip(ctx, almond);
          const iu = cu + gaze[1] * 0.03, is = cs + gaze[0] * 0.06, ir = 0.066;
          IB.ink(ctx, Array.from({ length: 12 }, (_, k) => xy(surf(iu + ir * Math.sin((k / 12) * Math.PI * 2), is + ir * Math.cos((k / 12) * Math.PI * 2)))), { closed: true, fill: C.ink, w: 0, seed: sd + 56 + sg });
          const hl = surf(iu + 0.022, is - 0.018 * sg); ctx.fillStyle = C.paper; ctx.beginPath(); ctx.arc(hl[0], hl[1], Math.max(1.5, hr * 0.03), 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          IB.ink(ctx, top, { w: lw * 1.2, seed: sd + 58 + sg, grain });   // the upper lid
        });
        // the nose down its nearer side, ending in the nostril's hook
        const ns = side(1) < side(-1) ? 1 : -1;
        if (vis(0, 0)) IB.ink(ctx, [xy(surf(0.12, 0.1 * ns)), xy(surf(-0.06, 0.12 * ns)), xy(pr(at(0.98, -0.24, 0.13 * ns))), xy(pr(at(1.04, -0.31, 0.07 * ns))), xy(pr(at(1.06, -0.3, 0)))], { w: lw * 0.9, seed: sd + 60, grain });
        if (!vis(-0.5, 0)) return;
        const m = face.mouth || 'flat', mw = m === 'shout' ? 0.27 : m === 'open' ? 0.2 : 0.24;
        if (m === 'open' || m === 'shout') {
          const deep = m === 'shout' ? 0.32 : 0.17, lip = -0.47;
          const shape = Array.from({ length: 9 }, (_, k) => { const x = -1 + k / 4; return xy(surf(lip + 0.02 * (1 - x * x), x * mw)); }).concat(Array.from({ length: 9 }, (_, k) => { const x = 1 - k / 4; return xy(surf(lip - deep * Math.pow(Math.max(0, 1 - x * x), 0.6), x * mw * 0.92)); }));
          IB.ink(ctx, shape, { closed: true, fill: C.ink, w: lw * 0.7, seed: sd + 62, grain });
          if (m === 'shout') { ctx.save(); IB.clip(ctx, shape); IB.ink(ctx, Array.from({ length: 9 }, (_, k) => { const x = -1 + k / 4; return xy(surf(lip - 0.035, x * mw)); }).concat(Array.from({ length: 9 }, (_, k) => { const x = 1 - k / 4; return xy(surf(lip + 0.05, x * mw)); })), { closed: true, fill: C.paper, w: 0, seed: sd + 63 }); ctx.restore(); }   // the top teeth
        } else {
          const bend = m === 'smile' ? 0.07 : m === 'frown' ? -0.05 : 0.012;
          IB.ink(ctx, Array.from({ length: 7 }, (_, k) => { const x = -1 + k / 3; return xy(surf(-0.5 - bend * (1 - x * x), x * mw)); }), { w: lw * 0.9, seed: sd + 64, grain });
        }
      };
      return draw;
    };

    // ---- order: what is behind the body, the body, what is in front of it ----
    const back = [], front = [], zc = centre[2], zch = pr(J.chest)[2];
    if (look.ground) {
      const gp = [J.pelvis[0], 0, J.pelvis[2]], hi = Math.max(0, -J.pelvis[1] - P.stand * h);   // the shadow shrinks and pales as the body leaves the ground
      const sh = Array.from({ length: 18 }, (_, i) => { const t = (i / 18) * Math.PI * 2; return pr(add(add(gp, J.frame.F, Math.cos(t) * 0.24 * h * (1 - Math.min(0.5, hi))), J.frame.L, Math.sin(t) * 0.15 * h * (1 - Math.min(0.5, hi)))); });
      ctx.save(); ctx.globalAlpha = Math.max(0.25, 0.7 - hi); IB.ink(ctx, sh, { closed: true, fill: look.ground, w: 0, seed: seed + 5 }); ctx.restore();
    }
    [0, 1].forEach((i) => {
      if (!J.knees[i]) return;
      const z = (pr(J.knees[i])[2] + pr(J.ankles[i])[2]) / 2, toLens = pr(J.hips[i])[2] - pr(J.knees[i])[2];
      (toLens > 0.12 * h * map.U ? front : back).push({ z, draw: legPiece(i) });
    });
    [0, 1].forEach((i) => {
      if (!J.wrists[i]) return;
      const z = (pr(J.elbows[i])[2] + pr(J.wrists[i])[2]) / 2;
      (z > zch - 0.06 * h * map.U ? back : front).push({ z, draw: armPiece(i) });   // an arm hanging at the side goes under the shirt, which covers its root
    });
    front.push({ z: pr(J.head)[2], draw: headPiece() });
    if (look.hair === 'pony') {   // a ponytail hangs from the back of the head: behind the shoulders when the face is to the lens, over them when the back is
      const H = J.headFrame, root = add(add(J.head, H.F, -0.8 * P.headZ * h), H.U, 0.4 * P.headY * h), tip = add(add(J.head, H.F, -1.1 * P.headZ * h), H.U, (0.2 * P.headY - 0.14) * h);
      (pr(tip)[2] > zch ? back : front).push({ z: pr(tip)[2], draw: () => { const q = pr(root), r = R(root, 0.02), t = pr(tip), rt = R(tip, 0.012); blob([hull([...IB.ellipse(q[0], q[1], r, r, 10), ...IB.ellipse(t[0], t[1], rt, rt, 10)])], look.hairColor || C.ink, seed + 740); } });
    }
    back.sort((a, b) => b.z - a.z).forEach((p) => p.draw());
    shortsPiece()();
    shirtPiece()();
    front.sort((a, b) => b.z - a.z).forEach((p) => p.draw());
    return { j: J, px: pts, hr: R(J.head, P.headX), lw };
  };

  /* ---------- movement ---------- */

  /* stride3d(ph, opts) — one drawing of a gait for the pose fields hip, lean, feet, hands: ph 0..1 runs through two steps and ph = 0 is the left foot landing (the right foot is half a cycle on). The body carries IB.strideLen(opts) metres a cycle along its heading: move `at` by that x ph and a planted foot stays where it landed. figure.js's walk and run in the same numbers, turned into 3-D (the feet track 0.05 x tall either side of the line in a walk, 0.025 in a run).
       kind   'run' (default: 8 drawings on twos a cycle, 0.67 s: a jog, 4 m/s for 1.8 m) | 'walk' (12 drawings, 1.0 s)
       step   how far ahead of the body a foot lands, x tall (run 0.22, a sprint 0.3); stance the share of the cycle a foot is down (run 0.3, a sprint 0.24)
       stride the walk's step, x tall (0.21)      swing  how far the hands pump, x tall (run 0.14, walk 0.11)      lean  spine forward (run 0.22, walk 0.07)
       tall   m (1.8) */
  IB.stride3d = (ph, o = {}) => {
    const h = o.tall || 1.8, F = IB.FIG, walk = o.kind === 'walk', p = IB.stand3d(h), legL = (F.thigh + F.shin) * h - 0.004;
    ph = ((ph % 1) + 1) % 1;
    let foot, down;
    if (walk) {
      const step = (o.stride == null ? 0.21 : o.stride) * h;
      foot = (u) => {
        if (u < 0.5) { const k = u / 0.5, pitch = k < 0.15 ? -0.35 * (1 - k / 0.15) : k > 0.75 ? (0.6 * (k - 0.75)) / 0.25 : 0; return [step * (1 - 2 * k), IB.footLift(pitch, h), pitch]; }
        const k = (u - 0.5) / 0.5, pitch = lerp(0.6, -0.35, k);
        return [step * (-1 + 2 * k), 0.085 * h * Math.sin(k * Math.PI) + IB.footLift(pitch, h) * (1 - Math.sin(k * Math.PI)), pitch];
      };
      down = 0.014 + 0.014 * Math.cos(ph * 4 * Math.PI);
    } else {
      const step = (o.step == null ? 0.22 : o.step) * h, ST = o.stance == null ? 0.3 : o.stance;
      foot = (u) => {
        if (u < ST) { const k = u / ST, pitch = k < 0.3 ? -0.15 * (1 - k / 0.3) : k > 0.7 ? (0.5 * (k - 0.7)) / 0.3 : 0; return [step * (1 - 2 * k), IB.footLift(pitch, h), pitch]; }
        const k = (u - ST) / (1 - ST);
        const fx = k < 0.4 ? lerp(-step, -0.1 * h, Math.sin(((k / 0.4) * Math.PI) / 2)) : lerp(-0.1 * h, step, (1 - Math.cos(((k - 0.4) / 0.6) * Math.PI)) / 2);
        const fy = k < 0.4 ? 0.28 * h * Math.sin(((k / 0.4) * Math.PI) / 2) : 0.28 * h * (1 - Math.pow((k - 0.4) / 0.6, 1.6)), pitch = k < 0.4 ? lerp(0.5, 1.1, k / 0.4) : lerp(1.1, -0.15, (k - 0.4) / 0.6);
        return [fx, fy + IB.footLift(pitch, h) * (1 - Math.sin(Math.PI * k)), pitch];
      };
      const bump = (u) => (u < ST ? Math.sin((Math.PI * u) / ST) : 0);
      down = ph % 0.5 < ST ? 0.05 + 0.025 * Math.max(bump(ph), bump((ph + 0.5) % 1)) : 0.025;
    }
    const L = foot(ph), Rt = foot((ph + 0.5) % 1), s = (walk ? 0.05 : 0.025) * h;
    p.feet = [[L[0], L[1], s, L[2], 0.05], [Rt[0], Rt[1], s, Rt[2], 0.05]];
    p.hip = P.stand * h - down * h;
    // lower the hips wherever a foot would be out of the leg's reach, so the IK lands each ankle on its mark (figure.js's reach)
    p.feet.forEach(([f, u, ss]) => { const dx = Math.hypot(f, ss - P.hipW * h), dy = p.hip - (u + F.ankle * h); if (Math.abs(dx) < legL && dy > Math.sqrt(legL * legL - dx * dx)) p.hip -= dy - Math.sqrt(legL * legL - dx * dx); });
    p.lean = o.lean == null ? (walk ? 0.07 : 0.22) : o.lean;
    const sw = Math.cos(ph * 2 * Math.PI) * (o.swing == null ? (walk ? 0.11 : 0.14) : o.swing) * h;
    if (walk) p.hands = [[0.01 * h - sw, -0.278 * h + Math.abs(sw) * 0.25, 0.04 * h], [0.01 * h + sw, -0.278 * h + Math.abs(sw) * 0.25, 0.04 * h]];
    else { p.hands = [[0.07 * h - sw, -0.13 * h + Math.max(0, -sw) * 0.5, 0.025 * h], [0.07 * h + sw, -0.13 * h + Math.max(0, sw) * 0.5, 0.025 * h]]; p.hand = ['fist', 'fist']; }
    return p;
  };
  IB.strideLen = (o = {}) => { const h = o.tall || 1.8; return o.kind === 'walk' ? 4 * (o.stride == null ? 0.21 : o.stride) * h : (2 * (o.step == null ? 0.22 : o.step) * h) / (o.stance == null ? 0.3 : o.stance); };

  /* mix3d(a, b, u) — the pose a fraction u of the way from a to b, field by field (numbers and arrays of numbers; a world target { w } too). For the one or two in-betweens of a move; u above 1 overshoots. Fields only one pose has are kept as they are; words (hand, face) come from the nearer pose. */
  IB.mix3d = (a, b, u) => {
    const m = (x, y) => (typeof x === 'number' && typeof y === 'number' ? lerp(x, y, u) : Array.isArray(x) && Array.isArray(y) ? x.map((v, i) => (y[i] == null ? v : m(v, y[i]))) : x && y && x.w && y.w ? { ...(u < 0.5 ? x : y), w: m(x.w, y.w) } : u < 0.5 ? x : y);
    const out = { ...a, ...b };
    Object.keys(out).forEach((k) => { if (k in a && k in b) out[k] = m(a[k], b[k]); });
    return out;
  };
})(window);
