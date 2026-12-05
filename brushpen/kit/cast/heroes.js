/* cast/heroes.js — a superhero team of four, made up for this repository: no costume, emblem, weapon, name or line of any existing franchise. Each is the side-view rig (IB.figure) in a one-colour suit with a costume worn through the rig's look.wear layers, and each is told apart by colour, silhouette and a simple emblem on the chest:
     flyer   white undersuit under navy armour plates (shoulders, forearms, thighs, shins, a chest shell) with mustard trim, a closed navy helmet with a mustard visor slit, an upward mustard chevron, thrusters in the boot heels. No chest light, no red.
     warden  lavender suit, charcoal boots and gloves, a charcoal band mask, two white bars on the chest, and the kite shield (a lavender kite with a white rim and a white hexagon nut, props/heroics.js IB.kiteShield) on the near forearm, in the hand or on the back.
     dash    mint suit and hood with a small white fin over the ear, dark goggles, white sneakers, two ink slashes on a white patch.
     anvil   yellow suit, charcoal gauntlets, belt and boots, a white cape, a ponytail, a white anvil on the chest.
   A team shot carries four colours (navy, lavender, mint, yellow), one more than the look's usual three; the costumes keep everything else white and ink so the four still read. New, not measured: proportions are the rig's (IB.FIG), sizes are set for h 340.
   IB.hero draws one; IB.heroPose builds a pose from a spec in units of h; IB.heroGhost draws an after-image; IB.armourPlate draws one plate in flight (the suit-up); IB.punchSmear the smear of a punch. IB.CIVILIANS, IB.civilian and IB.civilianPose are the city's people the team saves, five builds with what they carry. POSE and MOVE hold the team's acting as specs (see IB.heroPose). Needs ink.js, time.js, figure.js, marks.js and props/heroics.js; adds to the global IB. */
(function (g) {
  const MG = g.MG, IB = g.IB, C = IB.C, PI = Math.PI;
  const { lerp, clamp } = MG;

  const base = { h: 340, dir: 1, topKind: 'long' };
  IB.HEROES = {
    flyer: { ...base, skin: C.skin[3], hair: 'short', top: C.bg, bottom: C.bg, shoe: C.navy, gloves: C.navy, suit: 'flyer', plates: { arm: 1, leg: 1, chest: 1, helmet: 1, visor: 1 }, emblem: 'chevron', seed: 11 },   // plates: arm and leg, or each of fore, upper, thigh, shin as 0 / 1 or [far, near]; chest 0 / 1; helmet 0..1 (closing); visor 0 / 1 (lit)
    warden: { ...base, skin: C.skin[1], hair: 'short', top: C.lavender, bottom: C.lavender, shoe: C.charcoal, gloves: C.charcoal, boots: C.charcoal, mask: 'band', belt: C.paper, emblem: 'bars', shield: 'arm', seed: 23 },
    dash: { ...base, skin: C.skin[0], hair: 'short', top: C.mint, bottom: C.mint, shoe: C.paper, mask: 'cowl', emblem: 'slash', face: { eye: 'shades', mouth: 'flat' }, seed: 37 },
    anvil: { ...base, skin: C.skin[4], hair: 'pony', top: C.yellow, bottom: C.yellow, shoe: C.charcoal, gloves: C.charcoal, boots: C.charcoal, gauntlet: C.charcoal, cape: C.bg, belt: C.charcoal, emblem: 'anvil', seed: 41 },
  };

  const rot = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  const frame = (J) => {   // a point u along the spine (in h) and f forward of it, as the rig places the torso
    const { h, d, lean, hip } = J, sx = Math.sin(lean) * d, sy = -Math.cos(lean), fx = Math.cos(lean) * d, fy = Math.sin(lean);
    return (u, f) => [hip[0] + sx * u * h + fx * f * h, hip[1] + sy * u * h + fy * f * h];
  };
  const T = 0.235;   // IB.FIG.torso

  /* ---------- armour ---------- */
  // a plate along a bone A -> B from u0 to u1 of its length, w0 -> w1 px wide, bulging a little at its middle
  const platePts = (A, B, u0, u1, w0, w1) => {
    const dx = B[0] - A[0], dy = B[1] - A[1], n = Math.hypot(dx, dy) || 1, nx = -dy / n, ny = dx / n, P = (u, v) => [A[0] + dx * u + nx * v, A[1] + dy * u + ny * v], um = (u0 + u1) / 2, wm = (w0 + w1) / 2 * 1.08;
    return { pts: [P(u0, -w0 / 2), P(um, -wm / 2), P(u1, -w1 / 2), P(u1 + 0.025, 0), P(u1, w1 / 2), P(um, wm / 2), P(u0, w0 / 2), P(u0 - 0.025, 0)], ridge: [P(u0 + 0.12 * (u1 - u0), -w0 * 0.08), P(u1 - 0.12 * (u1 - u0), -w1 * 0.08)] };
  };
  const PLATE = {   // kind: [u0, u1, w0, w1] in h along its bone
    upper: [-0.08, 0.55, 0.09, 0.07], fore: [0.12, 0.9, 0.062, 0.05], thigh: [0.12, 0.78, 0.105, 0.085], shin: [0.06, 1.04, 0.084, 0.068],
  };
  const chestPts = (at) => [at(T + 0.018, -0.045), at(T + 0.024, 0.014), at(T - 0.026, 0.068), at(T * 0.55, 0.092), at(0.05, 0.088), at(-0.08, 0.082), at(-0.085, 0.0), at(-0.08, -0.082), at(0.05, -0.086), at(T * 0.7, -0.084), at(T - 0.028, -0.07)];
  // move a list of points by off and turn it about its centre (a plate on its way in)
  const fly = (pts, off = [0, 0], turn = 0) => { const c = pts.reduce((s, p) => [s[0] + p[0] / pts.length, s[1] + p[1] / pts.length], [0, 0]); return pts.map((p) => { const q = rot([p[0] - c[0], p[1] - c[1]], turn); return [c[0] + q[0] + off[0], c[1] + q[1] + off[1]]; }); };

  /* armourPlate(ctx, kind, bone, opts) — one of the flyer's plates: kind 'upper' | 'fore' | 'thigh' | 'shin' on bone [A, B] (shoulder-elbow, elbow-wrist, hip-knee, knee-ankle: what IB.figure returns), or 'chest' on bone { hip, lean, d, h } (the torso). opts.off [dx, dy] and turn (rad) move it off its place: a plate flying in to clamp on is drawn here at its target's bone, offset by what is left of its way. h is the figure's height; lw the outline; ghost a colour to draw it in. */
  IB.armourPlate = (ctx, kind, bone, o = {}) => {
    const { off = [0, 0], turn = 0, h = 340, lw = IB.figLine(h), seed = 3300, ghost = null } = o;
    let shell, ridge;
    if (kind === 'chest') { const at = frame({ h: bone.h || h, d: bone.d || 1, lean: bone.lean || 0, hip: bone.hip }); shell = chestPts(at); ridge = [at(T * 0.9, 0.06), at(T * 0.5, 0.085), at(0.13, 0.08)]; }
    else { const [u0, u1, w0, w1] = PLATE[kind], p = platePts(bone[0], bone[1], u0, u1, w0 * h, w1 * h); shell = p.pts; ridge = p.ridge; }
    IB.ink(ctx, fly(shell, off, turn), { closed: true, fill: ghost || C.navy, w: lw, seed, wob: 0.4 });
    IB.ink(ctx, fly(ridge, off, turn), kind === 'upper' ? { w: lw * 1.1, color: ghost || C.mustard, seed: seed + 1 } : { w: lw * 0.55, color: ghost || C.paper, seed: seed + 1 });   // mustard trim on the shoulders only; a paper glint on the rest
  };

  /* ---------- emblems and heads ---------- */
  const EMBLEM = {
    chevron: { fill: C.mustard, pts: [[-1, 0.55], [0, -0.65], [1, 0.55], [0.5, 0.55], [0, -0.1], [-0.5, 0.55]] },
    bars: { fill: C.paper, pts: [[-0.9, -0.55], [0.9, -0.55], [0.8, -0.12], [-0.8, -0.12]], pts2: [[-0.8, 0.12], [0.8, 0.12], [0.7, 0.55], [-0.7, 0.55]] },
    slash: { fill: C.paper, pts: [[-1, -0.7], [1, -0.7], [1, 0.7], [-1, 0.7]], marks: [[[-0.45, 0.45], [0.05, -0.45]], [[0.1, 0.45], [0.6, -0.45]]] },
    anvil: { fill: C.paper, pts: [[-1.05, -0.55], [0.75, -0.55], [1.05, -0.3], [0.45, -0.1], [0.4, 0.2], [0.65, 0.55], [-0.65, 0.55], [-0.4, 0.2], [-0.45, -0.1], [-0.9, -0.25]] },
  };
  const drawEmblem = (ctx, kind, c, e, a, d, lw, seed, ghost) => {
    const E = EMBLEM[kind]; if (!E) return;
    const P = (pts) => pts.map(([x, y]) => { const q = rot([x * e * d, y * e], a); return [c[0] + q[0], c[1] + q[1]]; });
    IB.ink(ctx, P(E.pts), { closed: true, smooth: false, fill: ghost || E.fill, w: lw * 0.7, seed, wob: 0.3 });
    if (E.pts2) IB.ink(ctx, P(E.pts2), { closed: true, smooth: false, fill: ghost || E.fill, w: lw * 0.7, seed: seed + 1, wob: 0.3 });
    if (E.marks && !ghost) E.marks.forEach((m, i) => IB.ink(ctx, P(m), { w: lw * 0.8, smooth: false, seed: seed + 2 + i }));
  };
  // head pieces in the rig's head units (the profile's radius is 21, facing +x)
  const HELMET = [[-3, -26], [14, -21], [23, -9], [26, 4], [23, 16], [10, 24], [-8, 24], [-19, 14], [-25, -4], [-18, -19]];
  const COWL = [[-4, -25], [12, -21], [19, -10], [12, -7], [7, -11], [-1, -9], [-5, 3], [1, 13], [9, 19], [1, 24], [-16, 17], [-24, -2], [-17, -18]];
  const drawHead = (ctx, J, L, ghost) => {
    const s = J.headS, w = J.lw / s, sd = (L.seed || 1) + 600;
    ctx.save(); ctx.translate(J.headAt[0], J.headAt[1]); ctx.rotate(J.headAng); ctx.scale(s * J.d, s);
    if (L.suit === 'flyer') {
      const k = clamp(L.plates && L.plates.helmet != null ? L.plates.helmet : 1, 0, 1);
      if (k > 0) {
        const face = [[6, -23], [14, -21], [23, -9], [26, 4], [23, 16], [10, 24], [4, 24], [2, 4]];
        // the back shell: a cap over the crown and the back of the skull down to the nape, its front edge one clean seam
        const back = [[6, -23], [-3, -26], [-18, -19], [-25, -4], [-19, 14], [-8, 24], [6, 24], [3, 12], [1, 2], [3, -12]], seam = [[6, -23], [3, -12], [1, 2], [3, 12], [6, 24]];
        const u = 1 - k;
        ctx.save(); ctx.translate(-u * 16, u * 12); ctx.translate(-8, 20); ctx.rotate(-u * 0.55); ctx.translate(8, -20);   // rides up from behind the neck, turning only a little, so it reads as a shell all the way
        IB.ink(ctx, back, { closed: true, fill: ghost || C.navy, w, seed: sd });
        if (u > 0 && !ghost) IB.ink(ctx, seam.map(([x, y]) => [x - 2.2, y]), { w: w * 1.1, color: C.charcoal, seed: sd + 6, taper: false });   // its lining, seen along the open edge
        IB.ink(ctx, [[-20, -14], [-6, -24], [5, -23]], { w: w * 1.2, color: ghost || C.mustard, seed: sd + 1 });   // crest
        ctx.restore();
        if (k > 0.35) {   // the faceplate slides down over the face in the second half
          const dy = -(1 - (k - 0.35) / 0.65) * 34;
          ctx.save(); ctx.translate(0, dy);
          IB.ink(ctx, face, { closed: true, fill: ghost || C.navy, w, seed: sd + 2 });
          const lit = L.plates && L.plates.visor;
          IB.ink(ctx, [[9, -10], [25, -6], [25, 0], [9, -2]], { closed: true, smooth: false, fill: ghost || (lit ? C.mustard : C.charcoal), w: w * 0.8, seed: sd + 3 });
          if (!ghost) IB.ink(ctx, [[8, 24], [12, 12], [25, 6]], { w: w * 0.6, seed: sd + 4 });   // the jaw seam
          ctx.restore();
        }
      }
    } else if (L.mask === 'cowl') {
      IB.ink(ctx, COWL, { closed: true, fill: ghost || L.top, w, seed: sd });
      IB.ink(ctx, [[-4, -7], [-27, -17], [-13, 3]], { closed: true, smooth: false, fill: ghost || C.paper, w: w * 0.8, seed: sd + 1 });   // the fin over the ear
      if (!ghost) { IB.ink(ctx, [[5, -10], [20, -9], [20, -1], [6, -1]], { closed: true, fill: C.ink, w: w * 0.6, seed: sd + 2 }); IB.ink(ctx, [[10, -7], [15, -7]], { w: w * 0.6, color: C.paper, seed: sd + 3 }); }   // goggles and their glint
    } else if (L.mask === 'band') {
      IB.ink(ctx, [[1, -11], [21, -10], [21, -1], [1, 0]], { closed: true, fill: ghost || C.charcoal, w: w * 0.6, seed: sd });
      IB.ink(ctx, [[-17, -9], [-31, -14], [-28, -6], [-33, 1], [-17, -2]], { closed: true, fill: ghost || C.charcoal, w: w * 0.6, seed: sd + 1 });   // the knot's tails
      if (!ghost) { const f = J.pose.face || L.face || {}; IB.ink(ctx, f.eye === 'closed' ? [[9, -5], [13, -4], [17, -5]] : [[9, -5], [13, -8], [17, -5], [13, -3]], { closed: f.eye !== 'closed', fill: f.eye === 'closed' ? null : C.paper, w: w * 0.6, seed: sd + 2 }); }   // the eye through the mask
    }
    if (L.hair === 'pony' && L.belt) IB.ink(ctx, [[-21, -11], [-2, -23], [6, -21], [-19, -5]], { closed: true, fill: ghost || L.belt, w: w * 0.7, seed: sd + 5 });   // a headband
    ctx.restore();
  };

  /* ---------- the cape ---------- */
  // hangs from the back of the neck along the wind: gravity, the hips' move since the last drawing blown back, and pose.wind [x, y] (in h a drawing)
  const drawCape = (ctx, J, L, ghost) => {
    const { h, d } = J, at = frame(J), wind = J.pose.wind || [0, 0];
    const push = 0.12 + 0.9 * Math.max(0, Math.sin(J.lean));   // a cape stands off the back, more when the body bends over it
    const vx = -J.vel[0] / h * 5 + wind[0] - d * push * Math.cos(J.lean), vy = 1 - J.vel[1] / h * 5 + wind[1] - push * Math.sin(J.lean), ang = Math.atan2(vy, vx), len = 0.56 * h, wave = J.pose.wave == null ? 0 : J.pose.wave;
    const top = at(T + 0.002, -0.02), back = at(T - 0.03, -0.075), dirv = [Math.cos(ang), Math.sin(ang)], nrm = [-dirv[1], dirv[0]];
    const side = Math.sign(nrm[0] * -d || 1) || 1;   // the side of the line that is away from the body
    const hemC = [back[0] + dirv[0] * len, back[1] + dirv[1] * len], hw = 0.085 * h;
    const hemA = [hemC[0] - nrm[0] * hw * side * 0.4, hemC[1] - nrm[1] * hw * side * 0.4], hemB = [hemC[0] + nrm[0] * hw * side, hemC[1] + nrm[1] * hw * side];
    const mid = (p, q, b) => [(p[0] + q[0]) / 2 + nrm[0] * b * side, (p[1] + q[1]) / 2 + nrm[1] * b * side];
    const sw = Math.sin(wave) * 0.03 * h, hem = [hemB, [lerp(hemB[0], hemA[0], 0.33) + dirv[0] * (0.03 * h + sw), lerp(hemB[1], hemA[1], 0.33) + dirv[1] * (0.03 * h + sw)], [lerp(hemB[0], hemA[0], 0.66) - dirv[0] * sw, lerp(hemB[1], hemA[1], 0.66) - dirv[1] * sw], hemA];
    const pts = [top, back, mid(back, hemB, 0.035 * h), ...hem, mid(top, hemA, -0.01 * h)];
    IB.ink(ctx, pts, { closed: true, fill: ghost || L.cape, w: J.lw, seed: (L.seed || 1) + 640, wob: 0.6 });
    if (!ghost) {
      IB.ink(ctx, [lerp2(top, back, 0.5), lerp2(hem[1], hem[2], 0.5)], { w: J.lw * 0.6, seed: (L.seed || 1) + 641 });   // a fold
      IB.ink(ctx, [top, [top[0] - d * 0.02 * h, top[1] + 0.01 * h], back], { w: J.lw * 1.1, seed: (L.seed || 1) + 642 });   // the collar
    }
  };
  const lerp2 = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)];

  // is plate `kind` on limb i: plates.fore / upper / thigh / shin (a number, or [far, near]) win over plates.arm / leg
  const on = (plates, kind, i) => { const v = plates[kind] != null ? plates[kind] : plates[kind === 'fore' || kind === 'upper' ? 'arm' : 'leg']; return Array.isArray(v) ? v[i] : v; };
  /* the costume's layers, called by IB.figure through look.wear */
  const wear = (ctx, part, i, J) => {
    const L = J.look, P = J.pose, h = J.h, d = J.d, lw = J.lw, ghost = L.ghost || null, sd = (L.seed || 1) + 500, at = frame(J);
    const plates = L.suit === 'flyer' ? { arm: 1, leg: 1, chest: 1, ...(L.plates || {}) } : null, shield = P.shield !== undefined ? P.shield : L.shield;
    if (part === 'back') {
      if (L.cape) drawCape(ctx, J, L, ghost);
      if (shield === 'back') IB.kiteShield(ctx, at(T * 0.6, -0.11), { s: 0.4 * h, tilt: 0.32, rot: J.lean * d + d * 1.45, lw: lw * 0.9, seed: sd + 1 });
      return;
    }
    if (part === 'leg') {
      const Lg = J.legs[i];
      if (plates && (on(plates, 'thigh', i) || on(plates, 'shin', i))) {
        if (on(plates, 'thigh', i)) IB.armourPlate(ctx, 'thigh', [Lg.root, Lg.k], { h, lw, seed: sd + 10 + i * 4, ghost });
        if (on(plates, 'shin', i)) IB.armourPlate(ctx, 'shin', [Lg.k, Lg.e], { h, lw, seed: sd + 12 + i * 4, ghost });
      } else if (L.boots) { const p = platePts(Lg.k, Lg.e, 0.58, 1.02, 0.074 * h, 0.064 * h); IB.ink(ctx, p.pts, { closed: true, fill: ghost || L.boots, w: lw, seed: sd + 10 + i }); }
      if (L.suit === 'flyer') {
        const ux = Lg.e[0] - Lg.k[0], uy = Lg.e[1] - Lg.k[1], n = Math.hypot(ux, uy) || 1, heel = [Lg.e[0] + (ux / n) * 0.045 * h - d * 0.03 * h, Lg.e[1] + (uy / n) * 0.045 * h];
        IB.ink(ctx, [[heel[0] - 0.022 * h, heel[1] - 0.008 * h], [heel[0] + 0.022 * h, heel[1] - 0.008 * h], [heel[0] + 0.03 * h, heel[1] + 0.02 * h], [heel[0] - 0.03 * h, heel[1] + 0.02 * h]], { closed: true, smooth: false, fill: ghost || C.charcoal, w: lw * 0.8, seed: sd + 20 + i });   // the heel nozzle
        if (P.thrust > 0 && !ghost) IB.thrust(ctx, [heel[0], heel[1] + 0.022 * h], Math.atan2(uy, ux), { len: P.thrust * 0.42 * h, w: 0.07 * h, k: (P.k || 0) + i * 3, lw: lw * 0.85, seed: sd + 30 + i * 50, floor: P.floor });
      }
      return;
    }
    if (part === 'arm') {
      const A = J.arms[i];
      if (plates && on(plates, 'upper', i)) IB.armourPlate(ctx, 'upper', [J.sh, A.el], { h, lw, seed: sd + 40 + i * 4, ghost });
      if (plates && on(plates, 'fore', i)) IB.armourPlate(ctx, 'fore', [A.el, A.e], { h, lw, seed: sd + 42 + i * 4, ghost });
      if (L.gauntlet) {
        const p = platePts(A.el, A.e, 0.3, 1.0, 0.07 * h, 0.082 * h);
        IB.ink(ctx, p.pts, { closed: true, fill: ghost || L.gauntlet, w: lw, seed: sd + 50 + i });
        if (!ghost) IB.ink(ctx, p.ridge, { w: lw * 0.7, color: C.paper, seed: sd + 52 + i });
      }
      if (i === 1 && shield === 'arm') { const c = lerp2(A.el, A.e, 0.55); IB.kiteShield(ctx, [c[0] + d * 0.02 * h, c[1] + 0.02 * h], { s: 0.4 * h, rot: (P.shieldRot || 0) * d, lw: lw * 0.95, seed: sd + 60 }); }
      if (i === 1 && shield === 'hand') { const ux = A.e[0] - A.el[0], uy = A.e[1] - A.el[1], n = Math.hypot(ux, uy) || 1; IB.kiteShield(ctx, [A.e[0] + (ux / n) * 0.15 * h, A.e[1] + (uy / n) * 0.15 * h], { s: 0.4 * h, tilt: 0.42, rot: Math.atan2(uy, ux) + PI / 2, lw: lw * 0.95, seed: sd + 60 }); }
      return;
    }
    if (part === 'torso') {
      if (plates && plates.chest) IB.armourPlate(ctx, 'chest', { hip: J.hip, lean: J.lean, d, h }, { h, lw, seed: sd + 70, ghost });
      const belt = L.belt || (plates && plates.chest ? C.mustard : null);
      if (belt) IB.ink(ctx, [at(0.07, -0.08), at(0.07, 0.082), at(0.028, 0.08), at(0.028, -0.078)], { closed: true, smooth: false, fill: ghost || belt, w: lw * 0.8, seed: sd + 72 });
      if (L.emblem && !ghost && (!plates || plates.chest)) drawEmblem(ctx, L.emblem, at(T * 0.68, 0.028), 0.03 * h, J.lean * d, d, lw, sd + 74);
      return;
    }
    if (part === 'head') drawHead(ctx, J, L, ghost);
  };

  /* hero(ctx, pose, look, only) — one of IB.HEROES (or a look built on one) drawn by IB.figure with its costume. Pose extras the costume reads: thrust (0..1, the flyer's boot flames, 0.42 h at 1), floor (a y the flames splash on), k (the drawing number, so the flames flicker on twos), shield ('arm' | 'hand' | 'back' | null: where the warden's shield is in this drawing; null once it has been thrown), shieldRot, wind ([x, y] blowing the cape, in h a drawing) and wave (the cape hem's ripple). Returns what IB.figure returns. */
  IB.hero = (ctx, pose, look, only) => IB.figure(ctx, pose, { ...look, wear }, only);

  /* heroGhost(ctx, pose, look, opts) — an after-image of a hero: the whole figure, costume and all, in one pale tint. opts.fade 1, 2, 3 is how far back in the trail it is: the fill is the suit colour mixed 55, 70, 82 % toward the stage, the outline a step darker than the fill and thinner each step (0.7, 0.5, 0.32 of the hero's line), so two or three of them read as clean drawings fading out behind him rather than a blob. Without fade, opts.color draws a flat silhouette with no inner lines. Draw the oldest first, behind the hero (and behind anyone the dash passes, so they stay clear in front). */
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), mixC = (a, b, t) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  IB.heroGhost = (ctx, pose, look, o = {}) => {
    const g = o.fade, base = look.top || C.mint;
    const col = g ? mixC(base, C.bg, [0.55, 0.7, 0.82][g - 1]) : o.color || '#dcf3db', edge = g ? mixC(mixC(base, C.ink, 0.3), C.bg, [0.35, 0.55, 0.72][g - 1]) : col, keep = C.ink;
    C.ink = edge;   // the rig's outlines and the face are drawn in C.ink: tint them for this one figure and put the ink back
    try { IB.figure(ctx, { ...pose, prev: undefined, thrust: 0 }, { ...look, lw: g ? IB.figLine(look.h) * [0.7, 0.5, 0.32][g - 1] : look.lw, skin: col, top: col, bottom: col, shoe: col, gloves: col, hairColor: col, hat: col, cape: col, ghost: col, wear }); }
    finally { C.ink = keep; }
  };

  /* punchSmear(ctx, sh, from, to, opts) — the smear drawing of a punch: the fist travels from `from` to `to` in one drawing and leaves a tapered band of the sleeve's colour from the shoulder `sh` past the old fist, split into three strands at its back end, with speed lines along it. Draw it before the hero, whose arm is out at `to`. */
  IB.punchSmear = (ctx, sh, from, to, o = {}) => {
    const { fill = C.yellow, w = 30, lw = 3, seed = 3400 } = o, dx = to[0] - from[0], dy = to[1] - from[1], n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n, nx = -uy, ny = ux;
    for (let i = -1; i <= 1; i++) {
      const off = i * w * 0.42, a = [from[0] - ux * n * 0.35 + nx * off * 1.4, from[1] - uy * n * 0.35 + ny * off * 1.4], b = [to[0] - ux * w * 0.4 + nx * off * 0.5, to[1] - uy * w * 0.4 + ny * off * 0.5];
      IB.ink(ctx, [[a[0], a[1]], [lerp(a[0], b[0], 0.5) + nx * w * 0.18, lerp(a[1], b[1], 0.5) + ny * w * 0.18], [b[0] + nx * w * 0.22, b[1] + ny * w * 0.22], [b[0] - nx * w * 0.22, b[1] - ny * w * 0.22], [lerp(a[0], b[0], 0.5) - nx * w * 0.1, lerp(a[1], b[1], 0.5) - ny * w * 0.1]], { closed: true, fill, w: lw * 0.8, seed: seed + i });
    }
    IB.ink(ctx, [sh, [lerp(sh[0], to[0], 0.5), lerp(sh[1], to[1], 0.5)], to], { w: w * 0.9, color: fill, seed: seed + 5, grain: 0, taper: false });
  };

  /* heroPose(look, at, spec) — a pose for a hero standing on `at` = [x, floor], from a spec in units of the hero's height h, facing look.dir: hip [dx, dy] off the standing hip (dy + is lower), lean, nod, feet and hands far side first. A foot [dx, up, pitch] is planted dx forward of x and `up` above the floor (0 on it); a hand [dx, up] is that point off [x, floor]. A foot { a, l, pitch } or hand { a, l } is reach from the hip root or shoulder (IB.posed). Everything else in the spec (hand, face, thrust, k, shield, wind, knee, elbow) passes through. */
  IB.heroPose = (look, [x, floor], sp = {}) => {
    const F = IB.FIG, h = look.h, d = look.dir || 1, AY = floor - F.ankle * h, HY = floor - (F.ankle + F.shin + F.thigh) * h + 0.004 * h, hp = sp.hip || [0, 0];
    const foot = (f) => (Array.isArray(f) ? [x + f[0] * h * d, AY - f[1] * h, f[2] || 0] : f), hand = (w) => (Array.isArray(w) ? [x + w[0] * h * d, floor - w[1] * h] : w);
    return IB.posed(look, { ...sp, hip: [x + hp[0] * h * d, HY + hp[1] * h], feet: (sp.feet || [[0.04, 0], [-0.036, 0]]).map(foot), hands: (sp.hands || [[0.03, 0.5], [-0.012, 0.5]]).map(hand) });
  };

  /* ---------- the city's people ---------- */
  /* CIVILIANS — the people the team saves and who watch it, made up here, each a different build so a crowd of them never repeats a face: skin from all five IB.C.skin tones, hair from the rig's kinds and greys, heights from a child's to a tall man's, and what they carry (IB.civilian draws it). Their clothes stay white, grey, charcoal and ink so the heroes' suit colours keep the shot: a civilian never wears a hero's colour.
       elder     a short old man (h 296), white hair, a charcoal cardigan, grey trousers, a stoop (0.14 rad) and a cane
       kid       a child (h 212, headK 1.3), curly hair, a white tee, charcoal shorts
       commuter  a woman (h 332) with her hair in a bun, a white shirt, ink trousers and a shoulder bag
       tall      a tall bald man (h 368), a grey jacket, charcoal trousers
       teen      a teenager (h 318), a ponytail, headphones, a charcoal hoodie, grey trousers
     Use one as { ...IB.CIVILIANS.elder, dir: 1 }: h, stoop and carry come with it. */
  const GREYC = '#bdbdbd';
  IB.CIVILIANS = {
    elder: { h: 296, skin: C.skin[0], hair: 'short', hairColor: C.paper, top: C.charcoal, topKind: 'long', bottom: GREYC, shoe: C.ink, stoop: 0.14, carry: 'cane', seed: 81 },
    kid: { h: 212, headK: 1.3, skin: C.skin[4], hair: 'curly', top: C.bg, bottom: C.charcoal, bottomKind: 'shorts', shoe: C.paper, seed: 83 },
    commuter: { h: 332, skin: C.skin[2], hair: 'bun', top: C.bg, topKind: 'long', bottom: C.ink, shoe: C.paper, carry: 'tote', seed: 85 },
    tall: { h: 368, skin: C.skin[3], hair: 'bald', top: GREYC, topKind: 'long', bottom: C.charcoal, shoe: C.ink, seed: 87 },
    teen: { h: 318, skin: C.skin[1], hair: 'pony', phones: true, top: C.charcoal, topKind: 'long', bottom: GREYC, shoe: C.paper, seed: 89 },
  };
  // what they carry, through the rig's wear layers: the bag after the torso (under the near arm), the cane after the near arm
  const civWear = (ctx, part, i, J) => {
    const L = J.look, P = J.pose, h = J.h, d = J.d, lw = J.lw;
    if (part === 'torso' && L.carry === 'tote') { const at = frame(J), hang = at(0.02, -0.05); IB.toteBag(ctx, at(T - 0.02, -0.02), [hang[0] - J.vel[0] * 0.6, hang[1] - J.vel[1] * 0.6], { h, lw, tip: clamp(-J.vel[0] / h * 4, -0.4, 0.4), seed: (L.seed || 1) + 700 }); }
    if (part === 'arm' && i === 1 && L.carry === 'cane') {
      const g = J.arms[1].e, floor = Math.max(J.legs[0].e[1], J.legs[1].e[1]) + IB.FIG.ankle * h;
      const tip = P.cane == null ? [g[0] + d * 0.05 * h, floor] : [g[0] + Math.cos(P.cane) * d * 0.42 * h, g[1] + Math.sin(P.cane) * 0.42 * h];   // planted on the floor, or held out along pose.cane (rad, as the figure faces: 0 forward, -PI / 2 straight up)
      IB.walkingCane(ctx, g, tip, { d, lw, seed: (L.seed || 1) + 720 });
    }
  };
  /* civilian(ctx, pose, look) — one of IB.CIVILIANS drawn by IB.figure with what they carry: a cane in the near hand (planted ahead of the near foot, or along pose.cane, rad as the figure faces, when it is waved) and a shoulder bag that swings against the way the hips moved since pose.prev. Returns what IB.figure returns. */
  IB.civilian = (ctx, pose, look) => IB.figure(ctx, pose, { ...look, wear: civWear });
  /* civilianPose(look, at, spec) — IB.heroPose for a civilian: the same spec in units of h, with the look's stoop added to the lean (and half of it taken off the nod, so the old man's head comes up to look ahead). */
  IB.civilianPose = (look, at, sp = {}) => { const st = look.stoop || 0, hp = sp.hip || [0, 0]; return IB.heroPose(look, at, { ...sp, lean: (sp.lean || 0) + st, nod: (sp.nod || 0) - st * 0.5, hip: [hp[0] - st * 0.05, hp[1] + st * 0.06] }); };

  /* POSE — held specs (IB.heroPose): stand (the team's power stance: feet apart, fists on the hips, chin up), standShield (the warden's: the far fist on the hip, the shield hanging on the near arm), ready (weight forward, fists up; with the shield on the near arm for the warden), crouch3 (the three-point landing held: near foot forward, far knee down, near fist on the floor, far arm back), hover (in the air, legs together and toes down, arms a little out, open hands: the flyer over his flames). */
  const STAND = { hip: [0, 0.008], lean: -0.03, nod: -0.04, feet: [[0.1, 0, 0], [-0.09, 0, 0]], hands: [[0.04, 0.61], [-0.01, 0.6]], hand: ['grip', 'grip'] };
  const CROUCH3 = { hip: [-0.02, 0.27], lean: 0.62, nod: 0.12, feet: [[0.2, 0, 0], [-0.3, 0.03, 1.25]], hands: [{ a: PI - 0.55, l: 0.27 }, [0.24, 0.025]], hand: ['open', 'grip'], knee: [1, 1], face: { eye: 'dot', mouth: 'flat', brow: 1 } };
  IB.hero.POSE = {
    stand: STAND,
    standShield: { ...STAND, hands: [[0.04, 0.61], { a: PI / 2 - 0.12, l: 0.27 }], hand: ['grip', 'grip'], shield: 'arm', shieldRot: 0.05 },
    ready: { hip: [0.02, 0.05], lean: 0.12, feet: [[0.16, 0, 0], [-0.13, 0, 0.3]], hands: [[0.12, 0.74], [0.17, 0.72]], hand: ['grip', 'grip'], face: { eye: 'dot', mouth: 'flat', brow: 1 } },
    crouch3: CROUCH3,
    hover: { hip: [0, 0], lean: 0.02, feet: [{ a: PI / 2 - 0.06, l: 0.5, pitch: 0.75 }, { a: PI / 2 + 0.08, l: 0.49, pitch: 0.65 }], hands: [{ a: PI / 2 - 0.35, l: 0.27 }, { a: PI / 2 + 0.3, l: 0.27 }], hand: ['open', 'open'] },
  };

  /* MOVE — the team's acting as [frame, spec] rows from each move's first drawing, on twos (place them with IB.play, read them with IB.held, build each with IB.heroPose on the scene's own anchor; hold the last row as long as the scene needs):
       land      a hard landing: falling with the knees tucked and the arms up, the contact two drawings later sunk past the three-point pose, then the pose itself (CROUCH3)
       rise      from the three-point landing to the power stance: the knee comes up, the body straightens a little past upright, settles
       throw     the shield throw: ready, the wind-up across the body (hold row 4 as long as the beat needs), the smear of the release (row 14, the shield leaves the hand), the follow-through past its mark, settled
       catch     the shield coming back: the arm out with an open hand, the hit pushes the arm and the body back two drawings, overshoot, and settled with the shield on the arm
       liftoff   the flyer: stand, a crouch with the flames lit, deeper, the push off (flames full), and in the air (hold the last as the scene lifts the anchor)
       skid      the speedster stopping from a dash (the scene slides the anchor, slowing): leaning back on the front heel, the arms thrown back, pitched forward past upright when the feet stop, settled
       punch     a straight punch with the near fist: guard, cocked back, the smear drawing (pass punchSmear), the arm out past its mark, held, pulled back to guard */
  IB.hero.MOVE = {
    land: [
      [0, { hip: [0, -0.02], lean: -0.08, nod: -0.15, feet: [{ a: PI / 2 - 0.55, l: 0.38, pitch: 0.6 }, { a: PI / 2 + 0.25, l: 0.42, pitch: 0.6 }], hands: [{ a: -PI / 2 - 0.5, l: 0.28 }, { a: -PI / 2 + 0.35, l: 0.28 }], hand: ['open', 'open'], face: { eye: 'dot', mouth: 'flat', brow: 1 } }],
      [2, { ...CROUCH3, hip: [-0.02, 0.31], lean: 0.72, nod: 0.2, hands: [{ a: PI - 0.3, l: 0.27 }, [0.25, 0.02]] }],
      [4, CROUCH3],
    ],
    rise: [
      [0, CROUCH3],
      [2, { hip: [0.02, 0.17], lean: 0.42, nod: 0.08, feet: [[0.2, 0, 0], [-0.2, 0.02, 0.9]], hands: [{ a: PI - 0.9, l: 0.26 }, { a: 1.0, l: 0.25 }], hand: ['grip', 'grip'] }],
      [4, { hip: [0.03, -0.012], lean: -0.08, nod: -0.1, feet: [[0.1, 0, 0], [-0.09, 0, 0]], hands: [[0.05, 0.6], [0.0, 0.59]], hand: ['grip', 'grip'] }],
      [6, STAND],
    ],
    throw: [
      [0, { hip: [0, 0.04], lean: 0.08, feet: [[0.14, 0, 0], [-0.12, 0, 0.2]], hands: [[0.12, 0.66], [0.18, 0.72]], hand: ['grip', 'grip'], shield: 'arm' }],
      [2, { hip: [-0.02, 0.05], lean: -0.05, nod: 0.05, feet: [[0.15, 0, 0], [-0.13, 0, 0.2]], hands: [[0.16, 0.7], { a: PI - 0.2, l: 0.2 }], hand: ['open', 'grip'], shield: 'hand', face: { eye: 'dot', mouth: 'flat', brow: 1 } }],
      [4, { hip: [-0.05, 0.07], lean: -0.18, nod: 0.1, feet: [[0.17, 0, 0], [-0.13, 0, 0.2]], hands: [{ a: -0.3, l: 0.27 }, { a: PI + 0.15, l: 0.26 }], hand: ['open', 'grip'], shield: 'hand', face: { eye: 'dot', mouth: 'flat', brow: 1 } }],
      [14, { hip: [0.06, 0.06], lean: 0.32, nod: 0.05, feet: [[0.18, 0, 0], [-0.1, 0.01, 0.6]], hands: [{ a: PI - 0.6, l: 0.25 }, { a: -0.02, l: 0.285 }], hand: ['grip', 'open'], shield: null, face: { eye: 'dot', mouth: 'open', brow: 1 } }],
      [16, { hip: [0.1, 0.07], lean: 0.5, nod: 0.08, feet: [[0.18, 0, 0], [-0.04, 0.04, 1.0]], hands: [{ a: PI - 0.4, l: 0.27 }, { a: 0.35, l: 0.285 }], hand: ['grip', 'open'], shield: null, face: { eye: 'dot', mouth: 'open', brow: 1 } }],
      [18, { hip: [0.11, 0.08], lean: 0.56, nod: 0.1, feet: [[0.18, 0, 0], [-0.02, 0.05, 1.1]], hands: [{ a: PI - 0.3, l: 0.27 }, { a: 0.5, l: 0.285 }], hand: ['grip', 'open'], shield: null }],
      [22, { hip: [0.08, 0.04], lean: 0.2, feet: [[0.18, 0, 0], [-0.06, 0, 0.3]], hands: [{ a: PI / 2 + 0.3, l: 0.26 }, { a: 0.4, l: 0.26 }], hand: ['relax', 'open'], shield: null, face: { eye: 'dot', mouth: 'flat' } }],
    ],
    catch: [
      [0, { hip: [0.02, 0.05], lean: 0.12, feet: [[0.16, 0, 0], [-0.13, 0, 0.2]], hands: [{ a: PI / 2 + 0.2, l: 0.25 }, { a: -0.05, l: 0.285 }], hand: ['grip', 'open'], shield: null, face: { eye: 'dot', mouth: 'flat', brow: 1 } }],
      [2, { hip: [-0.04, 0.06], lean: -0.12, nod: -0.06, feet: [[0.16, 0, 0], [-0.13, 0, 0.2]], hands: [{ a: PI - 0.4, l: 0.26 }, { a: 0.3, l: 0.2 }], hand: ['grip', 'grip'], shield: 'arm', shieldRot: -0.3, face: { eye: 'closed', mouth: 'flat', brow: 1 } }],
      [4, { hip: [-0.06, 0.07], lean: -0.2, nod: -0.1, feet: [[0.16, 0, 0], [-0.13, 0.02, 0.4]], hands: [{ a: PI - 0.3, l: 0.26 }, { a: 0.5, l: 0.18 }], hand: ['grip', 'grip'], shield: 'arm', shieldRot: -0.4, face: { eye: 'closed', mouth: 'flat', brow: 1 } }],
      [6, { hip: [-0.02, 0.05], lean: -0.04, feet: [[0.16, 0, 0], [-0.13, 0, 0.2]], hands: [{ a: PI / 2 + 0.6, l: 0.25 }, { a: 0.2, l: 0.2 }], hand: ['grip', 'grip'], shield: 'arm', shieldRot: -0.1 }],
      [8, { hip: [0, 0.04], lean: 0.04, feet: [[0.16, 0, 0], [-0.13, 0, 0.2]], hands: [[0.06, 0.6], [0.18, 0.72]], hand: ['grip', 'grip'], shield: 'arm', face: { eye: 'dot', mouth: 'smile', brow: 0.5 } }],
    ],
    liftoff: [
      [0, { ...STAND, thrust: 0 }],
      [2, { hip: [0, 0.05], lean: 0.1, nod: 0.06, feet: [[0.08, 0, 0], [-0.07, 0, 0]], hands: [{ a: PI / 2 + 0.45, l: 0.27 }, { a: PI / 2 + 0.25, l: 0.27 }], hand: ['open', 'open'], thrust: 0.25 }],
      [4, { hip: [0, 0.09], lean: 0.18, nod: 0.1, feet: [[0.08, 0, 0], [-0.07, 0, 0]], hands: [{ a: PI / 2 + 0.6, l: 0.27 }, { a: PI / 2 + 0.45, l: 0.27 }], hand: ['open', 'open'], thrust: 0.45 }],
      [8, { hip: [0, -0.03], lean: -0.04, nod: -0.12, feet: [[0.05, 0.02, 0.6], [-0.04, 0.03, 0.7]], hands: [{ a: PI / 2 - 0.3, l: 0.27 }, { a: PI / 2 + 0.2, l: 0.27 }], hand: ['open', 'open'], thrust: 1 }],
      [10, { hip: [0, -0.06], lean: 0.0, nod: -0.15, feet: [{ a: PI / 2 - 0.05, l: 0.5, pitch: 0.8 }, { a: PI / 2 + 0.07, l: 0.49, pitch: 0.7 }], hands: [{ a: PI / 2 - 0.3, l: 0.27 }, { a: PI / 2 + 0.25, l: 0.27 }], hand: ['open', 'open'], thrust: 1 }],
    ],
    skid: [
      [0, { hip: [-0.06, 0.12], lean: -0.32, nod: -0.05, feet: [[0.24, 0, -0.45], [-0.14, 0.03, 0.6]], hands: [{ a: PI + 0.5, l: 0.27 }, { a: PI + 0.1, l: 0.27 }], hand: ['open', 'open'], face: { eye: 'shades', mouth: 'open' } }],
      [2, { hip: [-0.05, 0.13], lean: -0.36, nod: -0.05, feet: [[0.25, 0, -0.5], [-0.12, 0.02, 0.6]], hands: [{ a: PI + 0.7, l: 0.27 }, { a: PI + 0.3, l: 0.27 }], hand: ['open', 'open'], face: { eye: 'shades', mouth: 'open' } }],
      [4, { hip: [0.05, 0.06], lean: 0.3, nod: 0.12, feet: [[0.14, 0, 0], [-0.08, 0, 0.3]], hands: [{ a: 0.6, l: 0.26 }, { a: 0.9, l: 0.26 }], hand: ['open', 'open'], face: { eye: 'shades', mouth: 'flat' } }],
      [6, { hip: [0.02, 0.02], lean: 0.05, feet: [[0.12, 0, 0], [-0.08, 0, 0]], hands: [{ a: PI / 2 - 0.1, l: 0.26 }, { a: PI / 2 + 0.15, l: 0.26 }], hand: ['relax', 'relax'], face: { eye: 'shades', mouth: 'smile' } }],
    ],
    punch: [
      [0, { hip: [0, 0.05], lean: 0.12, feet: [[0.17, 0, 0], [-0.15, 0, 0.3]], hands: [[0.12, 0.76], [0.16, 0.73]], hand: ['grip', 'grip'], face: { eye: 'dot', mouth: 'flat', brow: 1 } }],
      [2, { hip: [-0.04, 0.07], lean: -0.04, nod: 0.06, feet: [[0.17, 0, 0], [-0.15, 0, 0.3]], hands: [[0.14, 0.76], { a: PI - 0.4, l: 0.2 }], hand: ['grip', 'grip'], face: { eye: 'dot', mouth: 'flat', brow: 1 } }],
      [6, { hip: [0.09, 0.07], lean: 0.3, nod: 0.05, feet: [[0.17, 0, 0], [-0.13, 0.02, 0.7]], hands: [{ a: PI / 2 + 0.6, l: 0.22 }, { a: -0.05, l: 0.285 }], hand: ['grip', 'grip'], smear: true, face: { eye: 'dot', mouth: 'open', brow: 1 } }],
      [8, { hip: [0.12, 0.08], lean: 0.36, nod: 0.06, feet: [[0.17, 0, 0], [-0.1, 0.03, 0.9]], hands: [{ a: PI / 2 + 0.8, l: 0.22 }, { a: 0.02, l: 0.285 }], hand: ['grip', 'grip'], face: { eye: 'dot', mouth: 'open', brow: 1 } }],
      [10, { hip: [0.1, 0.07], lean: 0.32, nod: 0.05, feet: [[0.17, 0, 0], [-0.11, 0.02, 0.8]], hands: [{ a: PI / 2 + 0.7, l: 0.22 }, { a: 0.0, l: 0.285 }], hand: ['grip', 'grip'], face: { eye: 'dot', mouth: 'flat', brow: 1 } }],
      [18, { hip: [0.02, 0.05], lean: 0.12, feet: [[0.17, 0, 0], [-0.15, 0, 0.3]], hands: [[0.12, 0.76], [0.16, 0.73]], hand: ['grip', 'grip'], face: { eye: 'dot', mouth: 'smile', brow: 0.5 } }],
    ],
  };
})(window);
