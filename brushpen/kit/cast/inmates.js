/* cast/inmates.js — the people of a prison drama, made up for this repository: no character, name, number, line or insignia of any film. Inmates wear one plain uniform in the palette's sky (shirt and trousers) with a white number tag on the chest, and are told apart by build, age, skin, hair and what is on their faces; guards wear charcoal with a peaked cap that carries a blank badge, a belt, keys and a baton; the parole board sit in greys and white. Each is the side-view rig (IB.figure) with these extras worn through its look.wear layers.
     elder    an old man (h 330): bald with a silver fringe, silver stubble, round glasses, lines at the eye, a stoop
     kid      a young man (h 338): a mop of black hair, a short-sleeved shirt
     ox       a big man (h 372): shaved head, a full black beard, short sleeves
     knit     a man (h 334) in a charcoal watch cap and a moustache
     curly    a man (h 318) with curly hair and glasses
     lean     a middle-aged man (h 344): grey crop, grey stubble (the parole scenes); released is the same man in his own clothes, a lavender jacket and charcoal trousers, no number
     guard, guard2, gateman   guards: a moustache; a woman with a bun; a bearded older man in glasses
     chair, judge, member     the parole board: a grey-haired woman in glasses and a grey jacket, a bald old man in glasses in charcoal, a man with a moustache in a white shirt and tie
     barber   the prison barber, an old man (h 336): bald with a silver fringe, a silver moustache, short sleeves
     daughter, visitor   a parolee's visitors: a girl of about seven (h 220, a big head, a ponytail, a yellow top) and her mother (h 326, a bun, grey)
     fresh    a new arrival (h 334): long shaggy black hair over his brow and nape, dark stubble; look.shorn (0..1) is how much of it the clippers have taken, from the nape forward (1: a buzz cut, IB.INMATES.shorn)
   IB.inmate draws one (with what pose.hold says is in the near hand: a tin cup, a long pole, a rubber stamp, a paper bag); IB.inmatePose builds a pose from a spec in units of h (the look's stoop added); IB.shuffle is the short dragging step of a line; IB.stroll walks someone across a still stage and stops them cleanly; IB.holdAt is where the near fist is; IB.foldedHands is the insert of two hands clasped and waiting, thumbs rubbing. POSE and MOVE hold the acting. New, not measured: the rig's proportions (IB.FIG), sizes set for h 330-370 in a wide shot. Needs ink.js, time.js, figure.js and props/prison.js; adds to the global IB. */
(function (g) {
  const MG = g.MG, IB = g.IB, C = IB.C, PI = Math.PI;
  const { clamp } = MG;
  const SILVER = '#d6d6d6', GREY = '#8a8a8a', LGREY = '#bdbdbd', UNI = C.sky;

  IB.INMATES = {
    elder: { h: 330, skin: C.skin[3], hair: 'bald', hairdo: 'fringe', hairColor: SILVER, stubble: SILVER, glasses: true, lines: true, stoop: 0.1, top: UNI, topKind: 'long', bottom: UNI, shoe: C.ink, num: '0417', seed: 301 },
    kid: { h: 338, skin: C.skin[1], hair: 'bald', hairdo: 'mop', top: UNI, topKind: 'tee', bottom: UNI, shoe: C.paper, num: '2290', seed: 311 },
    ox: { h: 372, skin: C.skin[4], hair: 'bald', beard: C.ink, top: UNI, topKind: 'tee', bottom: UNI, shoe: C.ink, num: '1153', seed: 321 },
    knit: { h: 334, skin: C.skin[0], hair: 'short', hairdo: 'watch', capColor: C.charcoal, stache: C.ink, top: UNI, topKind: 'long', bottom: UNI, shoe: C.ink, num: '3308', seed: 331 },
    curly: { h: 318, skin: C.skin[1], hair: 'curly', glasses: true, top: UNI, topKind: 'long', bottom: UNI, shoe: C.paper, num: '0962', seed: 341 },
    lean: { h: 344, skin: C.skin[2], hair: 'bald', hairdo: 'crop', hairColor: GREY, stubble: GREY, lines: true, top: UNI, topKind: 'long', bottom: UNI, shoe: C.ink, num: '1786', seed: 351 },
    released: { h: 344, skin: C.skin[2], hair: 'bald', hairdo: 'crop', hairColor: GREY, stubble: GREY, lines: true, top: C.lavender, topKind: 'long', bottom: C.charcoal, shoe: C.ink, collar: true, seed: 351 },
    guard: { h: 352, skin: C.skin[0], hair: 'short', hairdo: 'peak', stache: C.ink, top: C.charcoal, topKind: 'long', bottom: C.charcoal, shoe: C.ink, belt: true, seed: 361 },
    guard2: { h: 336, skin: C.skin[4], hair: 'bun', hairdo: 'peak', top: C.charcoal, topKind: 'long', bottom: C.charcoal, shoe: C.ink, belt: true, seed: 371 },
    gateman: { h: 346, skin: C.skin[3], hair: 'short', hairColor: GREY, hairdo: 'peak', beard: GREY, glasses: true, top: C.charcoal, topKind: 'long', bottom: C.charcoal, shoe: C.ink, belt: true, stoop: 0.04, seed: 381 },
    chair: { h: 330, skin: C.skin[0], hair: 'bun', hairColor: GREY, glasses: true, top: LGREY, topKind: 'long', bottom: C.ink, shoe: C.ink, collar: true, seed: 391 },
    judge: { h: 340, skin: C.skin[3], hair: 'bald', hairdo: 'fringe', hairColor: SILVER, glasses: true, lines: true, top: C.charcoal, topKind: 'long', bottom: C.ink, shoe: C.ink, collar: true, seed: 401 },
    member: { h: 336, skin: C.skin[4], hair: 'short', stache: C.ink, top: C.bg, topKind: 'long', bottom: C.ink, shoe: C.ink, tie: C.charcoal, seed: 411 },
    barber: { h: 336, skin: C.skin[4], hair: 'bald', hairdo: 'fringe', hairColor: SILVER, stache: SILVER, lines: true, stoop: 0.06, top: UNI, topKind: 'tee', bottom: UNI, shoe: C.ink, num: '0088', seed: 421 },
    fresh: { h: 334, skin: C.skin[0], hair: 'bald', hairdo: 'shag', hairColor: C.ink, stubble: GREY, top: UNI, topKind: 'long', bottom: UNI, shoe: C.paper, num: '3471', seed: 431 },
    daughter: { h: 220, headK: 1.32, skin: C.skin[2], hair: 'pony', hairColor: C.ink, top: C.yellow, topKind: 'tee', bottom: C.charcoal, shoe: C.paper, seed: 441 },
    visitor: { h: 326, skin: C.skin[2], hair: 'bun', hairColor: C.charcoal, top: LGREY, topKind: 'long', bottom: C.charcoal, shoe: C.ink, seed: 451 },
    shorn: { h: 334, skin: C.skin[0], hair: 'bald', hairdo: 'shag', hairColor: C.ink, shorn: 1, top: UNI, topKind: 'long', bottom: UNI, shoe: C.paper, num: '3471', seed: 431 },
  };

  /* the body frame of a pose: the point u x h up the spine and f x h forward of the hip, as the rig places the torso */
  const frame = (J) => {
    const { h, d, lean, hip } = J, sx = Math.sin(lean) * d, sy = -Math.cos(lean), fx = Math.cos(lean) * d, fy = Math.sin(lean);
    return (u, f) => [hip[0] + sx * u * h + fx * f * h, hip[1] + sy * u * h + fy * f * h];
  };
  const T = 0.235;   // IB.FIG.torso

  /* hair, caps and faces in head units (profile radius 21, facing +x; eye (12, -4), ear (-10, 2), nape (-16, 12)) */
  const BUZZLINE = (x) => (x > 6 ? -14 + (14 - x) * 0.4 : x > -4 ? -10.5 + (6 - x) * 0.5 : x > -11 ? -5.5 + (-4 - x) * 0.86 : 0.5 + (-11 - x) * 1.2);   // a buzz cut's hairline: brow, temple, over the ear, down the nape (head units)
  const HAIRDO = {
    fringe: (ctx, L, w, sd) => IB.ink(ctx, [[-10, -10], [-17, -13], [-23, -5], [-23, 7], [-18, 14], [-14, 9], [-15, 0], [-13, -6]], { closed: true, fill: L.hairColor || SILVER, w, seed: sd }),   // a horseshoe of hair behind the ear, the crown bald
    mop: (ctx, L, w, sd) => IB.ink(ctx, [[17, -12], [11, -14], [13, -21], [4, -29], [-9, -31], [-21, -25], [-27, -12], [-25, 6], [-17, 4], [-13, -5], [-4, -10], [1, -8], [5, -12], [9, -9]], { closed: true, fill: L.hairColor || C.ink, w, seed: sd }),   // thick black hair falling over the brow in two locks
    crop: (ctx, L, w, sd) => IB.ink(ctx, [[11, -16], [1, -23], [-13, -22], [-21, -11], [-21, 6], [-13, 1], [-9, -9], [-1, -13]], { closed: true, fill: L.hairColor || C.ink, w, seed: sd }),
    watch: (ctx, L, w, sd) => {   // a knitted watch cap with a turned-up cuff, pulled down over the ears' tops
      const fill = L.capColor || C.charcoal;
      IB.ink(ctx, [[16, -13], [13, -25], [2, -33], [-11, -33], [-22, -26], [-26, -14], [-24, -6]], { closed: true, fill, w, seed: sd });
      IB.ink(ctx, [[18, -9], [17, -17], [-25, -12], [-26, -2]], { closed: true, fill, w, seed: sd + 1 });
      for (let i = 0; i < 5; i++) { const x = 12 - i * 8.5; IB.ink(ctx, [[x + 0.5, -9 + i * 1.2], [x, -16 + i * 1.1]], { w: w * 0.55, seed: sd + 3 + i, smooth: false, color: C.paper }); }   // ribs of the cuff
    },
    shag: (ctx, L, w, sd) => {   // long shaggy hair: a fringe in points over the brow, locks over the ear, ragged ends past the nape; L.shorn (0..1) clips it away from the back and leaves IB.INMATES' buzz (stubble on the scalp) where it has gone
      const u = clamp(L.shorn || 0), bx = -32 + u * 56, col = L.hairColor || C.ink;
      if (u > 0) {
        ctx.save(); ctx.beginPath(); ctx.rect(-60, -60, bx + 60, 120); ctx.clip();
        for (let i = 0; i < 240; i++) { const x = -22 + MG.hash(sd + 20, i) * 37, y = -22 + MG.hash(sd + 21, i) * 36; if (x * x + y * y < 420 && y < BUZZLINE(x)) IB.oval(ctx, x, y, 0.55, 0.55, { fill: col, w: 0, n: 5, seed: sd + 30 + i }); }   // close stubble over the scalp, down to the hairline
        ctx.restore();
      }
      if (u >= 1) return;
      ctx.save(); ctx.beginPath(); ctx.rect(bx, -60, 120, 120); ctx.clip();
      IB.ink(ctx, [[19, -9], [16, -15], [13, -8], [10, -15], [7, -7], [3, -12], [-2, -9], [-7, -6], [-11, 0], [-12, 8], [-15, 4], [-17, 13], [-21, 8], [-25, 16], [-27, 6], [-30, 9], [-28, -6], [-25, -17], [-16, -27], [-3, -31], [9, -28], [17, -21], [21, -14]], { closed: true, fill: col, w, seed: sd });
      [[[6, -24], [-6, -20], [-14, -12]], [[-2, -28], [-16, -22], [-24, -8]]].forEach((ln, i) => IB.ink(ctx, ln, { w: w * 0.4, color: GREY, seed: sd + 3 + i }));
      ctx.restore();
    },
    peak: (ctx, L, w, sd) => {   // the guards' peaked cap: a charcoal crown, an ink band, a black visor, a blank paper badge
      IB.ink(ctx, [[14, -16], [16, -29], [2, -34], [-15, -32], [-23, -24], [-22, -14]], { closed: true, fill: C.charcoal, w, seed: sd });
      IB.ink(ctx, [[16, -14], [16, -21], [-22, -18], [-22, -11]], { closed: true, smooth: false, fill: C.ink, w: w * 0.8, seed: sd + 1 });
      IB.ink(ctx, [[14, -15], [31, -11], [30, -7], [13, -10]], { closed: true, fill: C.ink, w: w * 0.8, seed: sd + 2 });
      IB.oval(ctx, 6, -26, 3.4, 3.8, { fill: C.paper, w: w * 0.6, seed: sd + 3, n: 8 });
    },
  };
  const face = (ctx, L, P, w, sd) => {
    if (L.stubble) for (let i = 0; i < 26; i++) { const r = MG.hash(sd + 3, i), q = MG.hash(sd + 5, i), x = -6 + r * 24, y = 6 + q * 14; if (y > 6 + (x + 6) * 0.35 && y < 20 - Math.max(0, x - 14) * 0.9) IB.oval(ctx, x, y, 0.75, 0.75, { fill: L.stubble, w: 0, n: 5, seed: sd + 7 + i }); }   // dots along the jaw, below the cheek
    if (L.beard) {
      IB.ink(ctx, [[-8, 2], [-2, 9], [8, 14], [16, 12], [22, 15], [19, 26], [9, 33], [-3, 29], [-10, 17]], { closed: true, fill: L.beard, w, seed: sd + 30 });
      IB.ink(ctx, [[14, 7], [23, 6], [26, 10], [19, 11], [15, 10]], { closed: true, fill: L.beard, w: w * 0.85, seed: sd + 31 });
    }
    if (L.stache && !L.beard) IB.ink(ctx, [[14, 7.5], [22, 6.5], [25, 10.5], [19, 10.5], [15, 10]], { closed: true, fill: L.stache, w: w * 0.85, seed: sd + 32 });
    if (L.lines) { IB.ink(ctx, [[4, -7], [0, -9]], { w: w * 0.5, seed: sd + 40 }); IB.ink(ctx, [[4, -2], [0, -1]], { w: w * 0.5, seed: sd + 41 }); IB.ink(ctx, [[13, 4], [10, 10]], { w: w * 0.5, seed: sd + 42 }); }   // crow's feet and a cheek line
    if (P.puff) IB.oval(ctx, 11, 9, 7.5, 6.5, { fill: L.skin, w: w * 0.8, seed: sd + 50, n: 10 });   // a cheek blown out: the held breath
    if (P.lather) {   // shaving foam over the jaw, the chin and the throat, in puffs; P.shaved (0..1) is how far the razor has cleared it, from the throat up
      const top = 40 - clamp(P.shaved || 0) * 44, pts = [];
      [[0, 3], [8, 4], [15, 9], [21, 13], [20, 20], [15, 25], [9, 33], [-2, 34], [-9, 26], [-11, 15], [-6, 8]].forEach(([x, y], i, a) => { const [nx, ny] = a[(i + 1) % a.length]; pts.push([x, y], [(x + nx) / 2 + (ny - y) * 0.18, (y + ny) / 2 - (nx - x) * 0.18]); });
      ctx.save(); ctx.beginPath(); ctx.rect(-60, -60, 120, top + 60); ctx.clip();
      IB.ink(ctx, pts, { closed: true, fill: C.paper, w: w * 0.7, seed: sd + 55 });
      [[4, 14], [11, 20], [1, 24]].forEach(([x, y], i) => IB.oval(ctx, x, y, 2.2, 1.8, { w: w * 0.35, seed: sd + 56 + i, n: 8, color: GREY }));   // bubbles
      ctx.restore();
    }
    if (L.glasses) { IB.oval(ctx, 13, -4, 6.6, 5.6, { w: w * 0.7, seed: sd + 60, n: 10 }); IB.ink(ctx, [[6.4, -5], [-9, -4]], { w: w * 0.6, seed: sd + 61, smooth: false }); }
    if (P.sweat) IB.ink(ctx, [[1, -19], [-1.6, -13], [1, -11], [3.6, -13]], { closed: true, fill: C.paper, w: w * 0.6, seed: sd + 70 });   // a bead of sweat at the temple
  };
  /* the number tag, the guard's belt, a tie, a collar: on the torso */
  const torsoWear = (ctx, J) => {
    const L = J.look, h = J.h, d = J.d, lw = J.lw, at = frame(J), sd = (L.seed || 1) + 500, ang = J.lean * d;
    if (L.collar) IB.ink(ctx, [at(T + 0.006, 0.05), at(T - 0.03, 0.062), at(T - 0.02, 0.02)], { closed: true, fill: C.paper, w: lw * 0.7, seed: sd + 1 });   // a shirt collar at the neck
    if (L.tie) IB.ink(ctx, [at(T - 0.01, 0.056), at(T - 0.06, 0.07), at(T * 0.42, 0.074), at(T * 0.36, 0.064), at(T - 0.06, 0.055)], { closed: true, fill: L.tie, w: lw * 0.7, seed: sd + 2 });
    if (L.num) {
      const c = at(0.17, 0.035), pw = 0.054 * h, ph = 0.028 * h;
      ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(ang);
      IB.box(ctx, -pw / 2, -ph / 2, pw, ph, { fill: C.paper, w: lw * 0.55, seed: sd + 3 });
      if (h * (ctx.getTransform().a || 1) > 200) { ctx.fillStyle = C.ink; ctx.font = `600 ${0.019 * h}px "JetBrains Mono", monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(L.num, 0, 0.6); }
      ctx.restore();
    }
    if (L.belt) {
      IB.ink(ctx, [at(0.025, -0.078), at(0.025, 0.078)], { w: 0.022 * h, color: C.ink, seed: sd + 4, taper: false, smooth: false });
      const b = at(0.025, 0.066); IB.box(ctx, b[0] - 0.012 * h, b[1] - 0.012 * h, 0.024 * h, 0.024 * h, { fill: C.paper, w: lw * 0.5, seed: sd + 5 });
      const k = at(0.0, -0.02); IB.oval(ctx, k[0], k[1] + 0.02 * h, 0.014 * h, 0.014 * h, { w: lw * 0.55, seed: sd + 6, n: 8 });   // a key ring
      [0, 1].forEach((i) => IB.seg(ctx, k[0] + (i ? 0.004 : -0.006) * h, k[1] + 0.03 * h, k[0] + (i ? 0.01 : -0.004) * h, k[1] + 0.055 * h, { w: lw * 0.7, seed: sd + 7 + i, color: LGREY }));
      const r = at(0.02, -0.05), r2 = at(-0.17, -0.07); IB.tube(ctx, [r, r2], { w: 0.026 * h, edge: lw * 0.6, fill: C.ink, seed: sd + 9 });   // a baton in its ring
    }
  };
  const wear = (ctx, part, i, J) => {
    const L = J.look, P = J.pose, sd = (L.seed || 1) + 360;
    if (part === 'torso') torsoWear(ctx, J);
    if (part !== 'head') return;
    ctx.save(); ctx.translate(J.headAt[0], J.headAt[1]); ctx.rotate(J.headAng); ctx.scale(J.headS * J.d, J.headS);
    const w = J.lw / J.headS;
    face(ctx, L, P, w, sd + 100);
    if (L.hairdo && HAIRDO[L.hairdo]) HAIRDO[L.hairdo](ctx, L, w, sd);
    ctx.restore();
  };

  /* holdAt(pose, look) — where the near fist is in this pose and which way the forearm runs (the rig's own IK, so it matches the drawn arm): { grip, ang }. */
  IB.holdAt = (pose, look) => {
    const F = IB.FIG, h = look.h, d = look.dir || 1, j = IB.joints(pose, look), el = (pose.elbow || [1, 1])[1];
    const [elbow, wrist] = IB.ik(j.sh, pose.hands[1], F.upper * h, F.fore * h, d * el), L = Math.hypot(wrist[0] - elbow[0], wrist[1] - elbow[1]) || 1;
    return { grip: [wrist[0] + ((wrist[0] - elbow[0]) / L) * 0.026 * h, wrist[1] + ((wrist[1] - elbow[1]) / L) * 0.026 * h], ang: Math.atan2(wrist[1] - elbow[1], wrist[0] - elbow[0]) };
  };

  /* inmate(ctx, pose, look) — one of IB.INMATES drawn by IB.figure with its tag, cap, glasses, beard, belt, and with pose.hold in the near hand, drawn between the rig's far and near passes so the near fist closes over it. pose.hold: 'cup' (a tin cup by its handle, tipped holdA rad forward from upright; pour 0..1 and k for the water: IB.tinCup), 'pole' (a long pole through the fist along holdA, rad as the figure faces: 0 forward, PI / 2 down; IB.probePole), 'stamp' (a rubber stamp, handle up through the fist; stampInk), 'bag' (a paper bag hanging from the fist; IB.paperBag), 'pen' (a pen in the writing hand, tipped holdA from its usual slant; IB.pen). pose.puff blows out a cheek (a held breath), pose.sweat hangs a bead at the temple, pose.lather puts shaving foam on the jaw and throat (pose.shaved 0..1 clears it from the throat up). Pass only 'far' or 'near' to draw one of the rig's two passes (a hand resting on a table drawn over the person). Returns what IB.figure returns. */
  IB.inmate = (ctx, pose, look, only) => {
    const L = { ...look, wear };
    if (!pose.hold || only === 'far') return IB.figure(ctx, pose, L, only);
    if (only !== 'near') IB.figure(ctx, pose, L, 'far');
    const { grip } = IB.holdAt(pose, look), d = look.dir || 1, h = look.h, lw = look.lw || IB.figLine(h), a = pose.holdA || 0, sd = (look.seed || 1) + 800;
    if (pose.hold === 'cup') IB.tinCup(ctx, grip, { tip: a, dir: d, s: h / 340, lw, pour: pose.pour || 0, to: pose.pourTo, k: pose.k || 0, seed: sd });
    if (pose.hold === 'pole') IB.probePole(ctx, grip, d === 1 ? a : PI - a, { len: (pose.poleLen || 1.1) * h, back: 0.22 * h, lw, seed: sd });
    if (pose.hold === 'stamp') IB.rubberStamp(ctx, grip, { s: h / 340, lw, tip: a * d, smear: !!pose.smear, seed: sd });
    if (pose.hold === 'bag') IB.paperBag(ctx, grip, { s: h / 340, lw, swing: pose.swing || 0, seed: sd });
    if (pose.hold === 'pen') IB.pen(ctx, grip, d === 1 ? a + 0.9 : PI - a - 0.9, { s: h / 340, lw, seed: sd });
    return IB.figure(ctx, pose, L, 'near');
  };

  /* inmatePose(look, at, spec) — a pose for one of these people standing on `at` = [x, floor], from a spec in units of h, facing look.dir: hip [dx, dy] off the standing hip (dy + is lower), lean, nod, feet and hands far side first. A foot [dx, up, pitch] is planted dx forward of x and `up` above the floor (0 on it); a hand [dx, up] is that point off [x, floor]; a foot { a, l, pitch } or hand { a, l } is reach from the hip root or the shoulder (IB.posed). The look's stoop is added to the lean (and half of it taken off the nod, so an old man still looks ahead). Everything else (hand, face, hold, holdA, pour, k, puff, sweat, knee, elbow) passes through. */
  IB.inmatePose = (look, [x, floor], sp = {}) => {
    const F = IB.FIG, h = look.h, d = look.dir || 1, st = look.stoop || 0, AY = floor - F.ankle * h, HY = floor - (F.ankle + F.shin + F.thigh) * h + 0.004 * h, hp = sp.hip || [0, 0];
    const foot = (f) => (Array.isArray(f) ? [x + f[0] * h * d, AY - f[1] * h, f[2] || 0] : f), hand = (w) => (Array.isArray(w) ? [x + w[0] * h * d, floor - w[1] * h] : w);
    return IB.posed(look, { ...sp, lean: (sp.lean || 0) + st, nod: (sp.nod || 0) - st * 0.5, hip: [x + (hp[0] - st * 0.05) * h * d, HY + (hp[1] + st * 0.06) * h], feet: (sp.feet || [[0.04, 0], [-0.036, 0]]).map(foot), hands: (sp.hands || [[0.03, 0.5], [-0.012, 0.5]]).map(hand) });
  };

  /* shuffle(x, floor, look, ph) — one drawing of the short dragging step of a line of inmates: IB.walk with a third of the stride (0.07 h: a cycle carries the body IB.walkLen(look, 0.07) = 0.28 h), the feet barely off the floor, the arms hardly swinging, the head down. Draw 12 on twos for a cycle (1 s); move x by IB.walkLen(look, 0.07) / 12 a drawing across a still stage so the planted foot stays put. */
  IB.shuffle = (x, floor, look, ph) => {
    const p = IB.walk(x, floor, look, ph, { stride: 0.07, swing: 0.025, lean: 0.12 + (look.stoop || 0) }), ay = floor - IB.FIG.ankle * look.h;
    p.feet = p.feet.map(([fx, fy, pitch]) => [fx, ay - (ay - fy) * 0.35, pitch * 0.4]);   // a dragged foot: a third of the walk's lift, the toe hardly pointing
    p.nod = 0.22;
    return p;
  };

  /* stroll(look, at, f0, n, f, opts) — a walk across a still stage that starts and stops cleanly: standing at `at` = [x, floor] until frame f0, then n drawings of IB.walk (or IB.shuffle with opts.shuffle) one every 2 frames, the body a twelfth of the cycle further each drawing (so a planted foot stays put), then stopped: the planted foot of the last drawing stays where it is and the other comes down beside it under the body, and that pose holds. Pick n so the last drawing has one foot planted under the body (phase 4 or 10 of 12, counting from opts.ph0) and nothing jumps. opts: stride (0.21), shuffle, ph0 (the first drawing's phase, of 12). Returns { pose, x (the body's x), walking, planted (the planted foot's x on the floor) }. */
  IB.stroll = (look, [x0, floor], f0, n, f, o = {}) => {
    const d = look.dir || 1, stride = o.stride == null ? (o.shuffle ? 0.07 : 0.21) : o.stride, sw = IB.walkLen(look, stride) / 12, ph0 = o.ph0 || 0;
    const step = (x, ph) => (o.shuffle ? IB.shuffle(x, floor, look, ph) : IB.walk(x, floor, look, ph, { stride }));
    if (f < f0) return { pose: IB.inmatePose(look, [x0, floor], STAND), x: x0, walking: false, planted: x0 };
    const k = Math.floor((f - f0) / 2);
    if (k < n) { const x = x0 + d * (k + 1) * sw, p = step(x, ((ph0 + k) % 12) / 12); return { pose: p, x, walking: true, planted: p.feet[p.feet[0][1] >= p.feet[1][1] ? 0 : 1][0] }; }
    const xe = x0 + d * n * sw, last = step(xe, ((ph0 + n - 1) % 12) / 12), i = last.feet[0][1] >= last.feet[1][1] ? 0 : 1, AY = floor - IB.FIG.ankle * look.h;
    const st = IB.inmatePose(look, [xe, floor], STAND);
    st.feet[i] = [last.feet[i][0], AY, 0];
    st.feet[1 - i] = [last.feet[i][0] + (i === 0 ? -1 : 1) * d * 0.075 * look.h, AY, 0];
    st.hip = [(st.feet[0][0] + st.feet[1][0]) / 2, st.hip[1]];
    return { pose: st, x: st.hip[0], walking: false, planted: last.feet[i][0] };
  };

  /* foldedHands(ctx, at, opts) — the insert of his hands while he waits, side-on like the rig (facing right): his forearms lie along his thigh in their sleeves (opts.sleeve, the uniform's sky) with the cuff band the rig draws on a long sleeve, and past the knee the near hand closes over the far fist. Both hands are the rig's own fist ('grip' in figure.js: the same outline, the thumb laid over the fingers, the knuckle lines it draws from h 400) enlarged, so the insert stays in the family. opts.rub (0..1) slides the near thumb along the far one (alternate it on twos for the fidget; hold it for the wait), opts.squeeze (0..1) presses the near hand down and pales its knuckles, opts.s scales the insert about `at` (the middle of the clasp; 1 fills a 1920 x 1080 frame), skin, lw (7). */
  const FIST = [[-0.4, -0.85], [0.5, -1.05], [1.35, -0.85], [1.75, -0.2], [1.7, 0.5], [1.2, 1.0], [0.3, 1.0], [-0.4, 0.82]];
  IB.foldedHands = (ctx, [cx, cy], o = {}) => {
    const { s = 1, rub = 0, squeeze = 0, sleeve = UNI, skin = C.skin[2], lw = 7, seed = 860 } = o, w = lw / s;
    const at = (w0, ang, r) => (pts) => pts.map(([x, y]) => [w0[0] + (x * Math.cos(ang) - y * Math.sin(ang)) * r, w0[1] + (x * Math.sin(ang) + y * Math.cos(ang)) * r]);
    const sleeveTo = (from, to, wd, sd) => {   // a long sleeve from off the frame to the wrist, its cuff band across near the end
      const a = Math.atan2(to[1] - from[1], to[0] - from[0]), nx = -Math.sin(a) * wd / 2, ny = Math.cos(a) * wd / 2;
      IB.ink(ctx, [[from[0] + nx, from[1] + ny], [to[0] + nx * 0.85, to[1] + ny * 0.85], [to[0] - nx * 0.85, to[1] - ny * 0.85], [from[0] - nx, from[1] - ny]], { closed: true, fill: sleeve, w, seed: sd });
      const c = [to[0] - Math.cos(a) * 92, to[1] - Math.sin(a) * 92];
      IB.ink(ctx, [[c[0] + nx * 0.88, c[1] + ny * 0.88], [c[0] - nx * 0.88, c[1] - ny * 0.88]], { w: w * 0.75, seed: sd + 1, smooth: false });
    };
    const fist = (k, sd, fill, kn = true) => {
      IB.ink(ctx, k(FIST), { closed: true, fill, w, seed: sd });
      if (kn) [[[1.72, 0.12], [1.3, 0.16]], [[1.6, 0.6], [1.22, 0.6]]].forEach((ln, i) => IB.ink(ctx, k(ln), { w: w * 0.6, seed: sd + 2 + i }));   // knuckles
    };
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
    // the thigh and the knee he leans on, then the shin going down
    IB.ink(ctx, [[-1000, 205], [340, 192], [460, 212], [535, 285], [552, 390], [545, 620], [330, 620], [322, 452], [-1000, 452]], { closed: true, fill: sleeve, w, seed: seed + 1 });
    IB.ink(ctx, [[338, 455], [396, 500]], { w: w * 0.5, seed: seed + 2 });   // a crease behind the knee
    // the far forearm and fist, a little further down the thigh
    const FW = [150, 140], fa = 0.3, fr = 120, kf = at(FW, fa, fr);
    sleeveTo([-1000, 60], FW, 200, seed + 10);
    fist(kf, seed + 20, skin);
    IB.ink(ctx, kf([[0.1, -0.95], [0.85, -0.62], [1.25, -0.12]]), { w: w * 0.8, seed: seed + 26 });   // its thumb along the top
    // the near forearm, and its hand closed over the far fist from above
    const NW = [40 + squeeze * 6, 20 + squeeze * 10], na = 0.42, nr = 132, kn = at(NW, na, nr);
    sleeveTo([-1000, -170], NW, 210, seed + 30);
    fist(kn, seed + 40, squeeze > 0.5 ? '#efdcca' : skin);
    // the near thumb lying along the far one: rub slides it forward and back
    const tb = kn([[0.15, -0.9]])[0], tl = 1.2 + rub * 0.55, tip = kn([[tl, -0.78 + rub * 0.12]])[0];
    const a = Math.atan2(tip[1] - tb[1], tip[0] - tb[0]), wd = 0.62 * nr, nx = -Math.sin(a) * wd / 2, ny = Math.cos(a) * wd / 2, pts = [[tb[0] + nx, tb[1] + ny]];
    for (let i = 0; i <= 6; i++) { const t = a + PI / 2 - (i / 6) * PI; pts.push([tip[0] + Math.cos(t) * wd / 2, tip[1] + Math.sin(t) * wd / 2]); }
    pts.push([tb[0] - nx, tb[1] - ny]);
    IB.ink(ctx, pts, { closed: true, fill: skin, w: w * 0.9, seed: seed + 50 });
    IB.ink(ctx, [[tip[0] - Math.cos(a) * wd * 0.55 + nx * 0.45, tip[1] - Math.sin(a) * wd * 0.55 + ny * 0.45], [tip[0] - Math.cos(a) * wd * 0.55 - nx * 0.35, tip[1] - Math.sin(a) * wd * 0.55 - ny * 0.35]], { w: w * 0.5, seed: seed + 51 });   // its nail
    ctx.restore();
  };

  /* POSE — held specs for IB.inmatePose:
       stand    feet together, arms hanging
       folded   standing with the hands clasped in front at the belt (waiting to be called)
       behind   a guard's hands clasped behind the back
       kneel    down on the far knee, the near foot planted ahead, the near hand reaching to the floor in front (tending)
       sit      on a bench (seat 0.285 h), hands on the knees
       sitWait  on a bench, leaning on the elbows, the hands clasped between the knees
       hunch    standing bent over, hands on the knees (a man in the ring that shields the shoot)
       hide     curled up small, knees to the chest, the near hand over the mouth (in the laundry bin) */
  const STAND = { hip: [0, 0], feet: [[0.04, 0, 0], [-0.036, 0, 0]], hands: [[0.03, 0.5], [-0.012, 0.5]], hand: ['relax', 'relax'] };
  const SEAT = 0.231;   // a hip on a bench of IB.prisonBench's height sits this much (x h) below a standing hip
  IB.inmate.POSE = {
    stand: STAND,
    folded: { ...STAND, hip: [-0.005, 0.004], nod: 0.06, hands: [[0.1, 0.5], [0.11, 0.5]], hand: ['grip', 'relax'] },
    behind: { ...STAND, lean: -0.03, nod: -0.04, feet: [[0.06, 0, 0], [-0.06, 0, 0]], hands: [[-0.08, 0.5], [-0.09, 0.5]], hand: ['grip', 'grip'] },
    kneel: { hip: [0, 0.27], lean: 0.32, nod: 0.25, feet: [[-0.27, 0, 1.35], [0.2, 0, 0]], hands: [[0.16, 0.25], { a: 0.75, l: 0.27 }], hand: ['relax', 'relax'] },
    sit: { hip: [0, SEAT], lean: 0.04, feet: [[0.27, 0, 0], [0.21, 0, 0]], hands: [[0.22, 0.34], [0.2, 0.35]], hand: ['relax', 'relax'] },
    sitWait: { hip: [0, SEAT], lean: 0.42, nod: 0.12, feet: [[0.25, 0, 0], [0.2, 0, 0]], hands: [[0.24, 0.27], [0.25, 0.27]], hand: ['grip', 'grip'] },
    hunch: { hip: [-0.03, 0.05], lean: 0.6, nod: 0.25, feet: [[0.1, 0, 0], [-0.1, 0, 0]], hands: [[0.16, 0.3], [0.14, 0.3]], hand: ['relax', 'relax'] },
    hide: { hip: [0, 0.4], lean: 0.55, nod: 0.15, feet: [[0.14, 0, 0.1], [0.08, 0, 0.3]], hands: [[0.17, 0.3], { a: -0.55, l: 0.2 }], hand: ['relax', 'open'], puff: true, face: { eye: 'wide', mouth: 'flat' } },
  };

  /* MOVE — the acting as [frame, spec] rows from each move's first drawing, on twos (IB.play into the scene's table, read with IB.held, build each row with IB.inmatePose on the scene's anchor; hold the last row as long as the beat needs):
       tend      kneeling at the shoot: the near hand brings the tin cup over it, tips it in two drawings, pours (hold row 8 while the drops fall), tips back past upright, settles
       shelter   from the kneel the body bends over the shoot, the near hand open above it as a roof, and the head ducks (rain)
       wait      on the bench, leaning on the elbows: the head comes up to look at a clock in two drawings, holds, and drops back down a drawing past its mark
       stampUp   seated at the table: the near hand takes the stamp, lifts it in three drawings to over the shoulder, past it, settled up there (hold it)
       stampDown from up there: one stretched smear drawing down, the contact pressed past its mark (the body leaning in), a rebound, pressed and held, lifted off
       stepOut   at a threshold: the weight goes back, the near foot lifts and hovers ahead, comes back down where it was (hesitating), then lifts again and steps out 0.3 h, the body following onto it */
  const KN = IB.inmate.POSE.kneel;
  IB.inmate.MOVE = {
    tend: [
      [0, { ...KN, hold: 'cup', holdA: 0 }],
      [2, { ...KN, lean: 0.38, hands: [[0.16, 0.25], { a: 0.5, l: 0.24 }], hold: 'cup', holdA: 0 }],
      [4, { ...KN, lean: 0.44, nod: 0.32, hands: [[0.16, 0.25], { a: 0.62, l: 0.27 }], hold: 'cup', holdA: 0.5 }],
      [6, { ...KN, lean: 0.46, nod: 0.36, hands: [[0.16, 0.25], { a: 0.6, l: 0.27 }], hold: 'cup', holdA: 1.05, pour: 0.6 }],
      [8, { ...KN, lean: 0.46, nod: 0.36, hands: [[0.16, 0.25], { a: 0.6, l: 0.27 }], hold: 'cup', holdA: 1.25, pour: 1 }],
      [20, { ...KN, lean: 0.44, nod: 0.34, hands: [[0.16, 0.25], { a: 0.58, l: 0.27 }], hold: 'cup', holdA: -0.15 }],
      [22, { ...KN, lean: 0.4, hands: [[0.16, 0.25], { a: 0.55, l: 0.25 }], hold: 'cup', holdA: 0.05 }],
      [24, { ...KN, lean: 0.38, hands: [[0.16, 0.25], { a: 0.6, l: 0.24 }], hold: 'cup', holdA: 0 }],
    ],
    shelter: [
      [0, KN],
      [2, { ...KN, lean: 0.55, nod: 0.25, hands: [[0.16, 0.25], { a: 0.75, l: 0.2 }], hand: ['relax', 'open'] }],
      [4, { ...KN, hip: [0.01, 0.28], lean: 0.8, nod: 0.12, hands: [[0.17, 0.25], { a: 0.95, l: 0.24 }], hand: ['relax', 'open'] }],
      [6, { ...KN, hip: [0.01, 0.28], lean: 0.76, nod: 0.16, hands: [[0.17, 0.25], { a: 0.92, l: 0.24 }], hand: ['relax', 'open'] }],
    ],
    wait: [
      [0, { hip: [0, SEAT], lean: 0.42, nod: 0.12, feet: [[0.25, 0, 0], [0.2, 0, 0]], hands: [[0.24, 0.27], [0.25, 0.27]], hand: ['grip', 'grip'] }],
      [2, { hip: [0, SEAT], lean: 0.36, nod: -0.12, feet: [[0.25, 0, 0], [0.2, 0, 0]], hands: [[0.24, 0.28], [0.25, 0.28]], hand: ['grip', 'grip'] }],
      [4, { hip: [0, SEAT], lean: 0.32, nod: -0.3, feet: [[0.25, 0, 0], [0.2, 0, 0]], hands: [[0.24, 0.28], [0.25, 0.28]], hand: ['grip', 'grip'] }],
      [20, { hip: [0, SEAT], lean: 0.4, nod: 0.05, feet: [[0.25, 0, 0], [0.2, 0, 0]], hands: [[0.24, 0.27], [0.25, 0.27]], hand: ['grip', 'grip'] }],
      [22, { hip: [0, SEAT], lean: 0.44, nod: 0.18, feet: [[0.25, 0, 0], [0.2, 0, 0]], hands: [[0.24, 0.27], [0.25, 0.27]], hand: ['grip', 'grip'] }],
      [24, { hip: [0, SEAT], lean: 0.42, nod: 0.12, feet: [[0.25, 0, 0], [0.2, 0, 0]], hands: [[0.24, 0.27], [0.25, 0.27]], hand: ['grip', 'grip'] }],
    ],
    stampUp: [
      [0, { hip: [0, SEAT], lean: 0.3, nod: 0.18, feet: [[0.27, 0, 0], [0.21, 0, 0]], hands: [[0.2, 0.46], [0.24, 0.47]], hand: ['relax', 'relax'] }],
      [2, { hip: [0, SEAT], lean: 0.3, nod: 0.12, feet: [[0.27, 0, 0], [0.21, 0, 0]], hands: [[0.2, 0.46], [0.3, 0.48]], hand: ['relax', 'grip'], hold: 'stamp' }],
      [4, { hip: [0, SEAT], lean: 0.12, nod: -0.05, feet: [[0.27, 0, 0], [0.21, 0, 0]], hands: [[0.2, 0.46], { a: -0.45, l: 0.24 }], hand: ['relax', 'grip'], hold: 'stamp' }],
      [6, { hip: [-0.01, SEAT], lean: 0.02, nod: -0.12, feet: [[0.27, 0, 0], [0.21, 0, 0]], hands: [[0.2, 0.46], { a: -1.05, l: 0.27 }], hand: ['relax', 'grip'], hold: 'stamp' }],
      [8, { hip: [-0.015, SEAT], lean: -0.02, nod: -0.16, feet: [[0.27, 0, 0], [0.21, 0, 0]], hands: [[0.2, 0.46], { a: -1.22, l: 0.28 }], hand: ['relax', 'grip'], hold: 'stamp' }],
      [10, { hip: [-0.01, SEAT], lean: 0.0, nod: -0.14, feet: [[0.27, 0, 0], [0.21, 0, 0]], hands: [[0.2, 0.46], { a: -1.15, l: 0.28 }], hand: ['relax', 'grip'], hold: 'stamp' }],
    ],
    stampDown: [
      [0, { hip: [-0.01, SEAT], lean: 0.0, nod: -0.14, feet: [[0.27, 0, 0], [0.21, 0, 0]], hands: [[0.2, 0.46], { a: -1.15, l: 0.28 }], hand: ['relax', 'grip'], hold: 'stamp' }],
      [2, { hip: [0.01, SEAT], lean: 0.2, nod: 0.05, feet: [[0.27, 0, 0], [0.21, 0, 0]], hands: [[0.2, 0.46], { a: 0.1, l: 0.24 }], hand: ['relax', 'grip'], hold: 'stamp', smear: true }],
      [4, { hip: [0.02, SEAT], lean: 0.34, nod: 0.12, feet: [[0.27, 0, 0], [0.21, 0, 0]], hands: [[0.2, 0.46], [0.33, 0.5]], hand: ['relax', 'grip'], hold: 'stamp', hit: true }],
      [6, { hip: [0.015, SEAT], lean: 0.27, nod: 0.08, feet: [[0.27, 0, 0], [0.21, 0, 0]], hands: [[0.2, 0.46], [0.33, 0.52]], hand: ['relax', 'grip'], hold: 'stamp' }],
      [8, { hip: [0.02, SEAT], lean: 0.3, nod: 0.1, feet: [[0.27, 0, 0], [0.21, 0, 0]], hands: [[0.2, 0.46], [0.33, 0.5]], hand: ['relax', 'grip'], hold: 'stamp' }],
      [20, { hip: [0.01, SEAT], lean: 0.2, nod: 0.05, feet: [[0.27, 0, 0], [0.21, 0, 0]], hands: [[0.2, 0.46], [0.3, 0.52]], hand: ['relax', 'grip'], hold: 'stamp' }],
    ],
    stepOut: [
      [0, STAND],
      [2, { ...STAND, hip: [-0.02, 0.01], lean: -0.04, nod: 0.08 }],
      [4, { ...STAND, hip: [-0.025, 0.012], lean: -0.03, nod: 0.12, feet: [[0.03, 0.04, 0.3], [-0.04, 0, 0]] }],
      [6, { ...STAND, hip: [0.0, 0.01], lean: 0.02, nod: 0.18, feet: [[0.16, 0.05, -0.1], [-0.04, 0, 0]] }],
      [12, { ...STAND, hip: [-0.01, 0.012], lean: 0.0, nod: 0.16, feet: [[0.12, 0.04, 0.0], [-0.04, 0, 0]] }],
      [14, { ...STAND, hip: [-0.02, 0.008], lean: -0.03, nod: 0.12, feet: [[0.05, 0.0, 0], [-0.04, 0, 0]] }],
      [30, { ...STAND, hip: [-0.01, 0.008], lean: 0.0, nod: 0.05, feet: [[0.05, 0.03, 0.25], [-0.04, 0, 0]] }],
      [32, { ...STAND, hip: [0.06, 0.02], lean: 0.08, nod: 0.0, feet: [[0.3, 0.01, -0.3], [-0.04, 0, 0.1]] }],
      [34, { ...STAND, hip: [0.18, 0.025], lean: 0.08, nod: 0.0, feet: [[0.3, 0, 0], [-0.03, 0.0, 0.5]] }],
      [36, { ...STAND, hip: [0.27, 0.01], lean: 0.05, nod: -0.04, feet: [[0.3, 0, 0], [0.16, 0.05, 0.3]] }],
      [38, { ...STAND, hip: [0.31, 0], lean: 0.02, nod: -0.06, feet: [[0.34, 0, 0], [0.26, 0, 0]], hands: [[0.34, 0.5], [0.3, 0.5]] }],
    ],
  };
})(window);
