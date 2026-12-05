/* cast/noirfolk.js — the people of a night crime thriller, made up for this repository: a weary detective in a trench coat and a fedora, a thief in a plain balaclava with a loot satchel, and a heist crew (an old safecracker with a stethoscope, a big lookout in a knit cap). No character, costume, name or line of any film or comic. Each is the side-view rig (IB.figure) with a costume worn through the rig's look.wear layers:
     detective  a mustard trench coat to below the knee (two panels that part over a stride and trail a move by one drawing), belt and turned-up collar, a charcoal fedora, charcoal trousers
     thief      navy sweater, charcoal trousers, charcoal gloves and a charcoal balaclava with one eye slot, a white canvas satchel on the back
     cracker    lavender cardigan, bald with a grey fringe, round glasses and a stethoscope round the neck (listening: the earpieces in, the chest piece in the far hand)
     lookout    big (h 1.12 of the others), charcoal jacket, navy trousers, a charcoal knit cap
   A shot carries at most three colours: the light (yellow, props/noir.js) and one or two of these (mustard, navy, lavender). New, not measured: sizes are set for h 360.
   IB.noir draws one (pose.spin turns the whole figure about its middle, for a roll or a fall); IB.noirPose builds a pose from a spec in units of h (spec.run starts from a sprint drawing); IB.fedora draws a hat on its own (knocked off); IB.droppedGlove a glove lying on the ground; IB.stethoscope the safecracker's, dropped. POSE and MOVE hold the acting as specs (see IB.noirPose). Needs ink.js, time.js and figure.js; adds to the global IB. */
(function (g) {
  const MG = g.MG, IB = g.IB, C = IB.C, PI = Math.PI;
  const { lerp } = MG;

  const base = { h: 360, dir: 1, topKind: 'long' };
  IB.NOIR = {
    detective: { ...base, skin: C.skin[1], hair: 'short', top: C.mustard, bottom: C.charcoal, shoe: C.ink, coat: C.mustard, hat: C.charcoal, face: { eye: 'dot', mouth: 'flat', brow: 0.6 }, seed: 51 },
    thief: { ...base, h: 350, skin: C.skin[3], hair: 'short', top: C.navy, bottom: C.charcoal, shoe: C.ink, gloves: C.charcoal, mask: C.charcoal, satchel: C.bg, tuck: true, face: { eye: 'dot', mouth: 'flat' }, seed: 63 },
    cracker: { ...base, h: 336, skin: C.skin[0], hair: 'bald', fringe: '#9a9a9a', top: C.lavender, bottom: C.charcoal, shoe: C.ink, glasses: true, scope: 'neck', face: { eye: 'dot', mouth: 'flat', brow: 0.2 }, seed: 77 },
    lookout: { ...base, h: 404, skin: C.skin[4], hair: 'short', top: C.charcoal, bottom: C.navy, shoe: C.ink, beanie: C.charcoal, face: { eye: 'dot', mouth: 'flat', brow: 0.4 }, seed: 89 },
  };

  const T = 0.235;   // IB.FIG.torso
  const frame = (J) => { const { h, d, lean, hip } = J, sx = Math.sin(lean) * d, sy = -Math.cos(lean), fx = Math.cos(lean) * d, fy = Math.sin(lean); return (u, f) => [hip[0] + sx * u * h + fx * f * h, hip[1] + sy * u * h + fy * f * h]; };
  const add = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k];

  /* ---------- the coat ---------- */
  // the skirt of the trench coat: a panel over each thigh from the waist to just past the knee, inked as one outline round both (each drawn at twice the line, then both filled over it), so a stride parts them into a V and a stand closes them into one skirt; the hem trails the hips' move (J.vel) by one drawing
  const coatSkirt = (ctx, J, L) => {
    const { h, d, lw } = J, at = frame(J), fw = [Math.cos(J.lean) * d, Math.sin(J.lean)], seed = (L.seed || 1) + 400;
    const trail = [-J.vel[0] * 0.45, -J.vel[1] * 0.2 + Math.abs(J.vel[0]) * 0.08];
    const panels = J.legs.map((Lg, i) => {
      const ux = Lg.k[0] - Lg.root[0], uy = Lg.k[1] - Lg.root[1], n = Math.hypot(ux, uy) || 1, hz = Math.abs(ux / n), reach = 1.14 - 0.22 * hz, c = [Lg.root[0] + ux * reach, Lg.root[1] + uy * reach], nx = -uy / n, ny = ux / n, w = 0.074 * h;
      let a = [c[0] + nx * w, c[1] + ny * w], b = [c[0] - nx * w, c[1] - ny * w];
      // a thigh held out level (sitting, kneeling, a knee up): the cloth under it hangs down instead of wrapping round it
      if (a[1] > b[1]) a = [a[0] - (ux / n) * w * 0.5 * hz, a[1] + w * 1.5 * hz * hz]; else b = [b[0] - (ux / n) * w * 0.5 * hz, b[1] + w * 1.5 * hz * hz];
      if ((a[0] - b[0]) * fw[0] + (a[1] - b[1]) * fw[1] < 0) [a, b] = [b, a];   // a: the hem's front corner
      const back = add(b, trail, 1), front = add(a, trail, 0.4);
      return [at(0.07, -0.082), at(0.07, 0.086), at(-0.04, 0.094 + i * 0.004), front, back, at(-0.04, -0.09)];
    });
    // thighs close together (standing, sitting, tucked): one skirt round both panels, or the two hems make a heart where they cross
    const ang = (Lg) => Math.atan2(Lg.k[1] - Lg.root[1], Lg.k[0] - Lg.root[0]), da = Math.abs(Math.atan2(Math.sin(ang(J.legs[0]) - ang(J.legs[1])), Math.cos(ang(J.legs[0]) - ang(J.legs[1]))));
    const shapes = da < 0.6 ? [hull(panels[0].concat(panels[1]))] : panels;
    shapes.forEach((p, i) => IB.ink(ctx, p, { closed: true, w: lw * 2, seed: seed + i, wob: 0.4 }));
    shapes.forEach((p, i) => IB.ink(ctx, p, { closed: true, fill: L.coat, w: 0, seed: seed + i, wob: 0.4 }));
    const nr = panels[1];   // the near panel's front edge and a fold down its middle
    IB.ink(ctx, [at(0.06, 0.07), lerp2(nr[3], nr[4], 0.15)], { w: lw * 0.7, seed: seed + 5 });
    IB.ink(ctx, [at(0.02, 0.0), lerp2(nr[3], nr[4], 0.6)], { w: lw * 0.5, seed: seed + 6 });
  };
  // the convex hull of a point list (monotone chain), as an outline
  const hull = (pts) => {
    const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
    for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (const p of P.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  };
  const lerp2 = (p, q, u, sag = 0) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u) + sag];
  const coatTop = (ctx, J, L) => {   // belt with its buckle and loose end, the lapel and the turned-up collar
    const { h, lw } = J, at = frame(J), seed = (L.seed || 1) + 430;
    IB.ink(ctx, [at(0.105, -0.085), at(0.105, 0.088), at(0.06, 0.09), at(0.06, -0.087)], { closed: true, smooth: false, fill: L.coat, w: lw * 0.8, seed });
    IB.ink(ctx, [at(0.1, 0.05), at(0.1, 0.075), at(0.066, 0.075), at(0.066, 0.05)], { closed: true, smooth: false, w: lw * 0.6, seed: seed + 1 });   // buckle
    IB.ink(ctx, [at(0.09, -0.07), at(0.0, -0.1 - J.vel[0] * J.d / h * 0.6), at(-0.05, -0.095 - J.vel[0] * J.d / h * 0.8)], { w: lw * 0.9, seed: seed + 2 });   // the belt's loose end, trailing
    IB.ink(ctx, [at(T + 0.03, 0.02), at(T - 0.02, 0.078), at(T - 0.1, 0.07), at(T - 0.04, 0.03)], { closed: true, fill: L.coat, w: lw * 0.8, seed: seed + 3 });   // lapel
    IB.ink(ctx, [at(T - 0.01, -0.07), at(T + 0.07, -0.05), at(T + 0.062, -0.012), at(T + 0.02, -0.02)], { closed: true, fill: L.coat, w: lw * 0.8, seed: seed + 4 });   // the collar turned up behind the neck
  };

  /* ---------- heads ---------- */
  // head pieces in the rig's head units (the profile's radius is 21, facing +x)
  const MASK = [[-4, -24], [14, -18], [21, -5], [28, 3], [21, 8], [18, 18], [6, 25], [8, 34], [-14, 34], [-18, 22], [-23, 4], [-21, -14]];
  const drawHead = (ctx, J, L, P) => {
    const s = J.headS, w = J.lw / s, sd = (L.seed || 1) + 600, face = P.face || L.face || {};
    ctx.save(); ctx.translate(J.headAt[0], J.headAt[1]); ctx.rotate(J.headAng); ctx.scale(s * J.d, s);
    if (L.mask) {
      IB.ink(ctx, MASK, { closed: true, fill: L.mask, w, seed: sd });
      IB.ink(ctx, [[3, -10], [21, -9.5], [23, 0], [4, 0]], { closed: true, fill: L.skin, w: w * 0.7, seed: sd + 1 });   // the one eye slot
      eye(ctx, face, w, sd + 2);
      IB.ink(ctx, [[-14, 30], [6, 30]], { w: w * 0.6, color: '#5a5a5a', seed: sd + 3 });   // the rolled edge at the neck
    }
    if (L.fringe) IB.ink(ctx, [[-10, -9], [-17, -3], [-18, 8], [-12, 13]], { w: w * 2.2, color: L.fringe, seed: sd + 4 });
    if (L.glasses) { IB.oval(ctx, 13, -4, 6, 5.5, { fill: 'rgba(253,253,253,0.35)', w: w * 0.6, seed: sd + 5, n: 10 }); IB.ink(ctx, [[7, -5], [-8, -3]], { w: w * 0.55, seed: sd + 6 }); }
    if (L.scope === 'ears') IB.ink(ctx, [[-9, 2], [-6, 14], [-2, 30]], { w: w * 0.9, seed: sd + 7 });   // the stethoscope's tube from the ear
    if (L.beanie && P.hat !== false) {
      IB.ink(ctx, [[-22, -8], [-24, -22], [-12, -33], [4, -33], [16, -24], [18, -10]], { closed: true, fill: L.beanie, w, seed: sd + 8 });
      IB.ink(ctx, [[-23, -6], [-24, -15], [18, -16], [19, -7]], { closed: true, smooth: false, fill: L.beanie, w, seed: sd + 9 });
      IB.ink(ctx, [[-20, -11], [16, -12]], { w: w * 0.5, color: '#8a8a8a', seed: sd + 10 });
    }
    if (L.hat && P.hat !== false) hat(ctx, L.hat, w, sd + 20);
    ctx.restore();
  };
  const eye = (ctx, face, w, seed) => {
    if (face.eye === 'closed') IB.ink(ctx, [[8, -4], [12, -2], [16, -4]], { w: w * 0.8, seed });
    else if (face.eye === 'wide') { IB.oval(ctx, 12, -5, 4.4, 4.2, { fill: C.paper, w: w * 0.6, seed, n: 8 }); IB.oval(ctx, 13, -5, 1.9, 1.9, { fill: C.ink, w: 0, n: 6, seed: seed + 1 }); }
    else IB.oval(ctx, 12, -4.5, 2.1, 2.1, { fill: C.ink, w: 0, n: 6, seed });
    if (face.brow != null) IB.ink(ctx, [[6, -10 - face.brow * 1.4], [18, -10 + face.brow * 2.2]], { w: w * 0.8, smooth: false, seed: seed + 2, color: C.ink });
  };
  // the fedora in head units: a pinched crown with a band, a brim snapped down at the front
  const HAT = { crown: [[-21, -13], [-20, -31], [-13, -39], [-2, -35], [8, -39], [17, -31], [18, -13]], brim: [[-33, -12], [-20, -16], [18, -16], [33, -13], [38, -9], [30, -9], [16, -11], [-20, -11]] };
  const hat = (ctx, fill, w, seed) => {
    IB.ink(ctx, HAT.crown, { closed: true, fill, w, seed });
    IB.ink(ctx, [[-20.5, -19], [17.5, -19], [17.5, -14], [-20.5, -14]], { closed: true, smooth: false, fill: C.ink, w: 0, seed: seed + 1 });   // the band
    IB.ink(ctx, HAT.brim, { closed: true, fill, w, seed: seed + 2 });
    IB.ink(ctx, [[-6, -36], [-1, -26]], { w: w * 0.5, color: '#8a8a8a', seed: seed + 3 });   // the crease of the pinch
  };

  /* ---------- the costume layers ---------- */
  const wear = (ctx, part, i, J) => {
    const L = J.look, P = J.pose, { h, d, lw } = J, at = frame(J), sd = (L.seed || 1) + 300;
    if (part === 'back') {
      if (L.satchel && P.satchel !== false) {   // the satchel rides flat on the back from the shoulder blades to the waist, trailing the move by a few px
        const o = [-J.vel[0] * 0.25, -J.vel[1] * 0.15], P2 = (u, f) => add(at(u, f), o);
        const pts = [P2(T - 0.03, -0.07), P2(T - 0.01, -0.12), P2(T - 0.05, -0.165), P2(0.06, -0.17), P2(0.02, -0.15), P2(0.02, -0.075)];
        IB.ink(ctx, pts, { closed: true, fill: L.satchel, w: lw, seed: sd, wob: 0.4 });
        IB.ink(ctx, [P2(T - 0.012, -0.12), P2(T - 0.09, -0.172), P2(T - 0.1, -0.08)], { w: lw * 0.7, seed: sd + 1 });   // the flap
        IB.ink(ctx, [P2(T - 0.09, -0.125), P2(T - 0.075, -0.125)], { w: lw * 1.4, seed: sd + 3 });   // its buckle
        IB.ink(ctx, [P2(0.1, -0.165), P2(0.05, -0.16)], { w: lw * 0.5, color: '#8a8a8a', seed: sd + 2 });
      }
      return;
    }
    if (part === 'torso') {
      if (L.coat) { coatSkirt(ctx, J, L); coatTop(ctx, J, L); }
      if (L.satchel && P.satchel !== false) IB.ink(ctx, [at(T - 0.005, -0.05), at(T * 0.55, 0.03), at(0.06, 0.084)], { w: lw * 1.6, color: C.ink, seed: sd + 5 });   // the strap across the chest
      if (L.scope) {   // the stethoscope: round the neck, or (listening) its tube runs from the ears down to the chest piece in the far hand
        if (L.scope === 'neck') IB.ink(ctx, [at(T + 0.01, -0.03), at(T - 0.03, 0.06), at(T - 0.1, 0.07), at(T - 0.12, 0.065)], { w: lw * 0.9, seed: sd + 6 });
        else { const hd = J.arms[0].e; IB.ink(ctx, [at(T + 0.02, -0.02), at(T - 0.06, 0.05), [lerp(at(T - 0.06, 0.05)[0], hd[0], 0.5), Math.max(at(T - 0.06, 0.05)[1], hd[1]) + 0.04 * h], hd], { w: lw * 0.9, seed: sd + 7 }); IB.oval(ctx, hd[0] + d * 0.012 * h, hd[1], 0.016 * h, 0.016 * h, { fill: '#bdbdbd', w: lw * 0.7, seed: sd + 8, n: 8 }); }
      }
      return;
    }
    if (part === 'head') drawHead(ctx, J, L, P);
  };

  /* noir(ctx, pose, look, only) — one of IB.NOIR (or a look built on one) drawn by IB.figure with its costume. Pose extras: spin (rad, the whole figure turned about pose.pivot or a point 0.1 h above the hips: a forward roll, a fall), hat: false (the fedora or the cap knocked off: draw it with IB.fedora), satchel: false (put down). Returns what IB.figure returns. */
  IB.noir = (ctx, pose, look, only) => {
    if (!pose.spin) return IB.figure(ctx, pose, { ...look, wear }, only);
    const pv = pose.pivot || [pose.hip[0], pose.hip[1] - 0.1 * look.h];
    ctx.save(); ctx.translate(pv[0], pv[1]); ctx.rotate(pose.spin * (look.dir || 1)); ctx.translate(-pv[0], -pv[1]);
    const r = IB.figure(ctx, pose, { ...look, wear }, only);
    ctx.restore();
    return r;
  };

  /* fedora(ctx, at, opts) — the detective's hat on its own, centred at `at`: knocked off and tumbling (rot, rad), or lying on the ground. opts.s its size against a figure of h (360), lw the outline. */
  IB.fedora = (ctx, at, o = {}) => {
    const { h = 360, rot = 0, lw = IB.figLine(h), fill = C.charcoal, seed = 690, dir = 1 } = o, s = (IB.FIG.head * h) / 21;
    ctx.save(); ctx.translate(at[0], at[1]); ctx.rotate(rot); ctx.scale(s * dir, s); ctx.translate(0, 24);
    hat(ctx, fill, lw / s, seed);
    ctx.restore();
  };

  /* stethoscope(ctx, [x, floor], opts) — the safecracker's stethoscope dropped on the floor: two earpieces on a Y of tube, the tube looping out to the chest piece, graphite under it. s scale (1 for a figure h 336), lw. */
  IB.stethoscope = (ctx, [x, y], o = {}) => {
    const { s = 1, lw = 2.4, seed = 740 } = o, k = (px, py) => [x + px * s, y + py * s];
    IB.shade(ctx, x - 50 * s, y - 4 * s, 110 * s, 8 * s, { from: 'bottom', alpha: 0.35, seed: seed + 9 });
    IB.ink(ctx, [k(-40, -10), k(-30, -3), k(-14, -2)], { w: lw * 1.2, seed });
    IB.ink(ctx, [k(-38, -16), k(-26, -7), k(-14, -2)], { w: lw * 1.2, seed: seed + 1 });
    IB.ink(ctx, [k(-14, -2), k(10, -4), k(34, -12), k(50, -4), k(38, 2), k(20, -1)], { w: lw * 1.2, seed: seed + 2 });
    IB.oval(ctx, x + 20 * s, y - 3 * s, 9 * s, 5 * s, { fill: '#bdbdbd', w: lw * 0.8, seed: seed + 3, n: 10 });
    for (const [a, b] of [[-40, -10], [-38, -16]]) IB.oval(ctx, x + a * s, y + b * s, 3 * s, 3 * s, { fill: C.bg, w: lw * 0.6, seed: seed + 4, n: 6 });
  };

  /* droppedGlove(ctx, [x, floor], opts) — a glove lying flat on the ground where it fell: a palm with four fingers fanned and the thumb out, its cuff turned, graphite under its edge. opts.s scale (1 = a glove of a figure h 350), fill (charcoal), lw, flip. */
  IB.droppedGlove = (ctx, [x, y], o = {}) => {
    const { s = 1, fill = C.charcoal, lw = 2.6, seed = 720, flip = 1 } = o, k = (px, py) => [x + px * s * flip, y + py * s];
    IB.shade(ctx, x - 30 * s, y - 4 * s, 64 * s, 10 * s, { from: 'bottom', alpha: 0.45, seed: seed + 9 });
    [[[6, -6], [30, -12]], [[8, -3], [34, -6]], [[8, 0], [33, 0]], [[6, 3], [27, 5]]].forEach(([a, b], i) => IB.ink(ctx, [k(...a), k(...b)], { w: 7.5 * s, color: C.ink, seed: seed + i, taper: false }));
    [[[6, -6], [30, -12]], [[8, -3], [34, -6]], [[8, 0], [33, 0]], [[6, 3], [27, 5]]].forEach(([a, b], i) => IB.ink(ctx, [k(...a), k(...b)], { w: 7.5 * s - lw * 1.4, color: fill, seed: seed + i, taper: false, grain: 0 }));
    IB.ink(ctx, [k(-14, -8), k(4, -10), k(12, -5), k(12, 5), k(2, 7), k(-14, 6)], { closed: true, fill, w: lw, seed: seed + 5 });
    IB.ink(ctx, [k(-2, -8), k(4, -16), k(10, -18)], { w: 6 * s, color: C.ink, seed: seed + 6 });
    IB.ink(ctx, [k(-2, -8), k(4, -16), k(10, -18)], { w: 6 * s - lw * 1.3, color: fill, seed: seed + 6, grain: 0 });   // the thumb
    IB.ink(ctx, [k(-24, -9), k(-12, -10), k(-12, 7), k(-24, 6)], { closed: true, smooth: false, fill, w: lw, seed: seed + 7 });   // the cuff
    IB.ink(ctx, [k(-12, -8), k(-12, 5)], { w: lw * 0.6, color: '#8a8a8a', seed: seed + 8 });
  };

  /* noirPose(look, [x, floor], spec) — a pose from a spec in units of the figure's height h, anchored at x on the floor line (the floor is where the feet stand; a scene moves the anchor to carry the body through a leap or a slide). spec: hip [dx, down] from a stand; feet [dx, up, pitch] from the anchor (up from the ankle's standing height), { a, l, pitch } from the hip root (IB.posed) or { at: [x, y, pitch] } in stage px; hands [dx, up] from the anchor and floor, { a, l } from the shoulder or { at: [x, y] }; lean, nod, hand, face, spin, hat, satchel as IB.figure and IB.noir read them. spec.ball [dx, up] places a tucked pose by the middle of the ball it makes (the pivot its spin turns about) instead of by the hips. spec.run (0..1) starts from that drawing of a run (IB.run with spec.step, default 0.25, and spec.lean, default 0.3: a sprint; spec.at moves it that many h along) and keeps only the spec's face, nod and hand. */
  IB.noirPose = (look, [x, floor], sp = {}) => {
    const F = IB.FIG, h = look.h, d = look.dir || 1, AY = floor - F.ankle * h, HY = floor - (F.ankle + F.shin + F.thigh) * h + 0.004 * h, hp = sp.hip || [0, 0];
    if (sp.run != null) { const p = IB.run(x + (sp.at || 0) * h * d, floor, look, sp.run, { step: sp.step == null ? 0.25 : sp.step, lean: sp.lean == null ? 0.3 : sp.lean }); return { ...p, nod: sp.nod || 0, face: sp.face, hand: sp.hand || p.hand, hat: sp.hat, spin: sp.spin }; }
    const foot = (f) => (Array.isArray(f) ? [x + f[0] * h * d, AY - f[1] * h, f[2] || 0] : f.at ? f.at : f), hand = (w) => (Array.isArray(w) ? [x + w[0] * h * d, floor - w[1] * h] : w.at ? w.at : w);
    if (sp.ball) { const pv = [x + sp.ball[0] * h * d, floor - sp.ball[1] * h]; return { ...IB.posed(look, { ...sp, hip: [pv[0] - 0.09 * h * d, pv[1] + 0.06 * h], feet: sp.feet.map(foot), hands: sp.hands.map(hand) }), pivot: pv }; }
    return IB.posed(look, { ...sp, hip: [x + hp[0] * h * d, HY + hp[1] * h], feet: (sp.feet || [[0.04, 0], [-0.036, 0]]).map(foot), hands: (sp.hands || [[0.03, 0.5], [-0.012, 0.5]]).map(hand) });
  };

  const STAND = { hip: [0, 0], lean: 0.02, feet: [[0.05, 0, 0], [-0.045, 0, 0]], hands: [[0.03, 0.5], [-0.012, 0.5]] };
  const PAT = { a: PI / 2 + 0.25, l: 0.27 };
  IB.noir.POSE = {
    stand: STAND,
    weary: { hip: [0, 0.01], lean: 0.08, nod: 0.12, feet: [[0.06, 0, 0], [-0.05, 0, 0]], hands: [{ a: PI / 2 + 0.05, l: 0.27 }, { a: PI / 2 + 0.15, l: 0.27 }], face: { eye: 'dot', mouth: 'flat', brow: 0.4 } },
    standoff: { hip: [0, 0.035], lean: -0.02, nod: 0.1, feet: [[0.15, 0, 0], [-0.13, 0, 0]], hands: [{ a: PI / 2 - 0.15, l: 0.27 }, { a: 0.55, l: 0.27 }], hand: ['relax', 'open'], face: { eye: 'dot', mouth: 'flat', brow: 1 } },
    ready: { hip: [0, 0.07], lean: 0.28, nod: -0.1, feet: [[0.17, 0, 0], [-0.15, 0, 0.35]], hands: [{ a: 0.9, l: 0.24 }, { a: PI / 2 + 0.6, l: 0.26 }], hand: ['grip', 'grip'], face: { eye: 'dot', mouth: 'flat', brow: 1 } },
    crouch: { hip: [0.02, 0.2], lean: 0.6, nod: -0.25, feet: [[0.14, 0, 0], [-0.12, 0, 0.6]], hands: [{ a: PI / 2 - 0.25, l: 0.26 }, { a: PI / 2 + 0.1, l: 0.25 }], hand: ['open', 'open'] },
    kneel: { hip: [0, 0.27], lean: 0.12, feet: [[0.17, 0, 0], [-0.19, 0.0, 1.35]], hands: [PAT, PAT] },
  };

  /* MOVE — the acting as [frame, spec] rows from each move's first drawing, on twos (place with IB.play, read with IB.held, build each with IB.noirPose on the scene's anchor; hold the last row as long as the scene needs):
       leap      a jump across a gap: the last plant with the arms swung back, the push off the edge (the near leg straight behind, the far knee driven up), stretched out over the gap reaching, the knees tucked under, the legs reaching down for the far roof. The scene carries the anchor along the arc and puts the anchor's floor at the hips' height: rows 4-10 are in the air
       landRoll  the landing roll that keeps a run going: contact with the knees bending, compressed with the hands to the roof, rolled over the near shoulder in three drawings of a tucked ball (spec.ball: its middle 0.27 h off the floor, 0.28 h further each drawing while it turns 1.4 rad, so it rolls without sliding), up into a crouch 1.1 h on and away. Anchor fixed on the landing spot; the move carries the body forward
       crack     the safecracker kneeling at a dial with the stethoscope in: the near hand turns the dial by three drawings (pass the dial's angle to the prop on the same drawings), the head cocked to listen; row 8 the head comes up: it gave
       sprint    the thief's sprint: 8 drawings of a run with a longer step (0.27 h) and the body tipped well forward, 1.62 h a cycle: move the anchor IB.runLen(look, 0.27) / 8 a drawing
       slip      a foot shooting out on wet tiles: the planted foot skids ahead, both feet go up and the arms fly up (the hat leaves the head), flat in the air, down on the seat and both hands, the slide. The anchor stays at the slip spot; the move carries the body
       vault     a speed vault over a low obstacle (a skylight's ridge): the anchor is the obstacle's middle on the floor and its top is 0.33 h up; the last plant before it, both hands on the top with the body flat over it and the knees tucked, the legs swung through past the hands, down on the far side and running on (row 8 is a sprint drawing at 0.75 h past the middle)
       standoff  setting the feet for a face-off: a step out to the side, the weight down, the near hand opened forward, held */
  const K = { eye: 'dot', mouth: 'flat', brow: 1 }, W = { eye: 'wide', mouth: 'open', brow: -0.6 };
  // a ball: the spine tipped forward, chin on the chest, knees drawn up to it and the hands on the shins (spin it about its middle with spec.ball)
  const TUCK = { lean: 0.9, nod: 0.6, feet: [{ a: PI / 2 + 0.2, l: 0.2, pitch: 0.8 }, { a: PI / 2 + 0.35, l: 0.2, pitch: 0.8 }], hands: [{ a: 0.7, l: 0.2 }, { a: 0.9, l: 0.2 }], hand: ['grip', 'grip'], face: { eye: 'closed', mouth: 'flat', brow: 1 } };
  IB.noir.MOVE = {
    leap: [
      [0, { hip: [0.02, 0.09], lean: 0.42, nod: -0.1, feet: [[0.15, 0, -0.1], [-0.2, 0.03, 0.9]], hands: [{ a: PI - 0.2, l: 0.27 }, { a: PI + 0.35, l: 0.27 }], hand: ['grip', 'grip'], face: K }],
      [2, { hip: [0.06, -0.02], lean: 0.36, nod: -0.25, feet: [{ a: PI / 2 + 0.85, l: 0.51, pitch: 1.0 }, { a: PI / 2 - 1.05, l: 0.3, pitch: 0.3 }], hands: [{ a: -0.75, l: 0.28 }, { a: -0.35, l: 0.28 }], hand: ['open', 'open'], face: K }],
      [4, { hip: [0, 0], lean: 0.62, nod: -0.4, feet: [{ a: PI / 2 + 1.05, l: 0.48, pitch: 1.1 }, { a: PI / 2 - 0.95, l: 0.43, pitch: 0.1 }], hands: [{ a: -0.55, l: 0.285 }, { a: -0.2, l: 0.285 }], hand: ['open', 'open'], face: K }],
      [6, { hip: [0, 0], lean: 0.55, nod: -0.35, feet: [{ a: PI / 2 + 0.85, l: 0.44, pitch: 1.0 }, { a: PI / 2 - 1.15, l: 0.4, pitch: 0.1 }], hands: [{ a: -0.4, l: 0.285 }, { a: -0.05, l: 0.285 }], hand: ['open', 'open'], face: K }],
      [8, { hip: [0, 0], lean: 0.25, nod: -0.1, feet: [{ a: PI / 2 - 0.85, l: 0.33, pitch: 0.2 }, { a: PI / 2 - 1.1, l: 0.3, pitch: 0.1 }], hands: [{ a: -0.9, l: 0.27 }, { a: -0.5, l: 0.27 }], hand: ['open', 'open'], face: K }],
      [10, { hip: [0, 0], lean: 0.12, nod: 0.05, feet: [{ a: PI / 2 - 0.45, l: 0.48, pitch: -0.2 }, { a: PI / 2 - 0.3, l: 0.5, pitch: -0.1 }], hands: [{ a: -0.75, l: 0.27 }, { a: -0.15, l: 0.27 }], hand: ['open', 'open'], face: K }],
    ],
    landRoll: [
      [0, { hip: [0.04, 0.17], lean: 0.5, nod: 0.1, feet: [[0.12, 0, -0.1], [0.0, 0, 0.3]], hands: [{ a: 0.5, l: 0.26 }, { a: 0.8, l: 0.26 }], hand: ['open', 'open'], face: K }],
      [2, { hip: [0.12, 0.31], lean: 1.05, nod: 0.35, feet: [[0.12, 0, 0.3], [0.02, 0, 0.9]], hands: [[0.42, 0.02], [0.47, 0.02]], hand: ['open', 'open'], face: { eye: 'closed', mouth: 'flat', brow: 1 } }],
      [4, { ...TUCK, ball: [0.42, 0.27], spin: 1.3 }],
      [6, { ...TUCK, ball: [0.7, 0.27], spin: 2.7 }],
      [8, { ...TUCK, ball: [0.98, 0.27], spin: 4.1, face: K }],
      [10, { hip: [1.12, 0.22], lean: 0.62, nod: -0.1, feet: [[1.22, 0, 0], [1.0, 0.0, 1.0]], hands: [{ a: PI / 2 - 0.2, l: 0.25 }, [1.26, 0.03]], hand: ['grip', 'open'], face: K }],
      [12, { hip: [1.24, 0.08], lean: 0.38, nod: -0.15, feet: [[1.3, 0, 0], [1.04, 0.05, 1.0]], hands: [{ a: PI - 0.4, l: 0.25 }, { a: 0.4, l: 0.24 }], hand: ['grip', 'grip'], face: K }],
    ],
    crack: [
      [0, { ...STANDKNEEL(0.0) }],
      [6, { ...STANDKNEEL(0.012) }],
      [10, { ...STANDKNEEL(0.024) }],
      [16, { ...STANDKNEEL(0.012) }],
      [20, { ...STANDKNEEL(0.024, { nod: -0.12, face: { eye: 'wide', mouth: 'flat', brow: -0.5 } }) }],
    ],
    sprint: Array.from({ length: 8 }, (_, i) => [i * 2, { run: i / 8, step: 0.27, lean: 0.34, hand: ['grip', 'grip'], face: K }]),
    slip: [
      [0, { hip: [0.06, 0.07], lean: 0.12, nod: 0, feet: [[0.26, 0, -0.35], [-0.1, 0.08, 0.8]], hands: [{ a: -0.4, l: 0.26 }, { a: PI + 0.6, l: 0.26 }], hand: ['open', 'open'], face: K }],
      [2, { hip: [0.12, 0.14], lean: -0.5, nod: -0.25, feet: [{ a: -0.1, l: 0.46, pitch: -0.7 }, [0.04, 0.02, 0.4]], hands: [{ a: -PI / 2 - 0.5, l: 0.28 }, { a: -PI / 2 + 0.2, l: 0.28 }], hand: ['open', 'open'], hat: false, face: W }],
      [4, { hip: [0.2, 0.3], lean: -1.15, nod: -0.2, feet: [{ a: -0.35, l: 0.46, pitch: -0.5 }, { a: -0.05, l: 0.42, pitch: -0.4 }], hands: [{ a: -PI / 2 - 1.2, l: 0.27 }, { a: PI + 0.5, l: 0.27 }], hand: ['open', 'open'], hat: false, face: W }],
      [6, { hip: [0.26, 0.45], lean: -0.6, nod: 0.25, feet: [[0.72, 0, -0.5], [0.66, 0.03, -0.3]], hands: [[0.08, 0.0], [0.04, 0.0]], hand: ['open', 'open'], hat: false, face: { eye: 'closed', mouth: 'open', brow: 1 } }],
      [8, { hip: [0.36, 0.46], lean: -0.5, nod: 0.15, feet: [[0.84, 0, -0.5], [0.76, 0.03, -0.3]], hands: [[0.18, 0.0], [0.14, 0.0]], hand: ['open', 'open'], hat: false, face: { eye: 'closed', mouth: 'flat', brow: 1 } }],
      [10, { hip: [0.4, 0.46], lean: -0.42, nod: 0.05, feet: [[0.88, 0, -0.45], [0.8, 0.03, -0.25]], hands: [[0.22, 0.0], [0.18, 0.0]], hand: ['open', 'open'], hat: false, face: { eye: 'dot', mouth: 'flat', brow: 1 } }],
    ],
    vault: [
      [0, { hip: [-0.62, 0.08], lean: 0.45, nod: -0.15, feet: [[-0.5, 0, -0.1], [-0.8, 0.04, 0.9]], hands: [{ a: 0.35, l: 0.27 }, { a: 0.15, l: 0.27 }], hand: ['open', 'open'], face: K }],
      [2, { hip: [-0.18, -0.12], lean: 1.25, nod: -0.5, feet: [{ a: PI / 2 + 0.2, l: 0.24, pitch: 0.9 }, { a: PI / 2 + 0.45, l: 0.26, pitch: 1.0 }], hands: [[-0.02, 0.335], [0.05, 0.335]], hand: ['open', 'open'], face: K }],
      [4, { hip: [0.18, -0.1], lean: 0.45, nod: -0.2, feet: [{ a: 0.4, l: 0.42, pitch: 0.1 }, { a: 0.6, l: 0.44, pitch: 0.2 }], hands: [[0.06, 0.37], { a: PI + 0.5, l: 0.24 }], hand: ['open', 'open'], face: K }],
      [6, { hip: [0.55, 0.12], lean: 0.35, nod: 0.1, feet: [[0.66, 0, -0.1], [0.45, 0.03, 0.5]], hands: [{ a: -0.2, l: 0.26 }, { a: PI + 0.6, l: 0.25 }], hand: ['open', 'open'], face: K }],
      [8, { run: 0.15, at: 0.75, step: 0.27, lean: 0.34, hand: ['grip', 'grip'], face: K }],
    ],
    standoff: [
      [0, STAND],
      [2, { hip: [0.03, 0.02], lean: 0.05, feet: [[0.05, 0.06, 0.4], [-0.045, 0, 0]], hands: [[0.04, 0.5], [0.0, 0.5]], face: K }],
      [4, { hip: [0.01, 0.05], lean: -0.04, nod: 0.12, feet: [[0.15, 0, 0], [-0.13, 0, 0]], hands: [{ a: PI / 2 - 0.1, l: 0.27 }, { a: 0.65, l: 0.27 }], hand: ['relax', 'open'], face: K }],
      [6, { hip: [0, 0.035], lean: -0.02, nod: 0.1, feet: [[0.15, 0, 0], [-0.13, 0, 0]], hands: [{ a: PI / 2 - 0.15, l: 0.27 }, { a: 0.55, l: 0.27 }], hand: ['relax', 'open'], face: K }],
    ],
  };
  // the safecracker's kneel at the dial: the far hand holds the chest piece flat on the door, the near hand's fingers on the dial, turning it by `turn` (h) of its rim
  function STANDKNEEL(turn, more = {}) {
    return { hip: [0, 0.27], lean: 0.2, nod: 0.18, feet: [[0.17, 0, 0], [-0.19, 0.0, 1.35]], hands: [[0.33, 0.62], [0.3 + turn * 0.4, 0.52 + turn]], hand: ['open', 'grip'], face: { eye: 'closed', mouth: 'flat', brow: 0.6 }, ...more };
  }
})(window);
