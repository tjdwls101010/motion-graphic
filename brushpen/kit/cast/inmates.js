/* cast/inmates.js — the people of a prison drama, made up for this repository: no character, name, number, line or insignia of any film. Inmates wear one plain uniform in the palette's sky (shirt and trousers) with a white number tag on the chest, and are told apart by build, age, skin, hair and what is on their faces; guards wear charcoal with a peaked cap that carries a blank badge, a belt, keys and a baton; the parole board sit in greys and white. Each is the side-view rig (IB.figure) with these extras worn through its look.wear layers.
     elder    an old man (h 330): bald with a silver fringe, silver stubble, round glasses, lines at the eye, a stoop
     kid      a young man (h 338): a mop of black hair, a short-sleeved shirt
     ox       a big man (h 372): shaved head, a full black beard, short sleeves
     knit     a man (h 334) in a charcoal watch cap and a moustache
     curly    a man (h 318) with curly hair and glasses
     lean     a middle-aged man (h 344): grey crop, grey stubble (the parole scenes); released is the same man in his own clothes, a lavender jacket and charcoal trousers, no number
     guard, guard2, gateman   guards: a moustache; a woman with a bun; a bearded older man in glasses
     chair, judge, member     the parole board: a grey-haired woman in glasses and a grey jacket, a bald old man in glasses in charcoal, a man with a moustache in a white shirt and tie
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
  };

  /* the body frame of a pose: the point u x h up the spine and f x h forward of the hip, as the rig places the torso */
  const frame = (J) => {
    const { h, d, lean, hip } = J, sx = Math.sin(lean) * d, sy = -Math.cos(lean), fx = Math.cos(lean) * d, fy = Math.sin(lean);
    return (u, f) => [hip[0] + sx * u * h + fx * f * h, hip[1] + sy * u * h + fy * f * h];
  };
  const T = 0.235;   // IB.FIG.torso

  /* hair, caps and faces in head units (profile radius 21, facing +x; eye (12, -4), ear (-10, 2), nape (-16, 12)) */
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

  /* inmate(ctx, pose, look) — one of IB.INMATES drawn by IB.figure with its tag, cap, glasses, beard, belt, and with pose.hold in the near hand, drawn between the rig's far and near passes so the near fist closes over it. pose.hold: 'cup' (a tin cup by its handle, tipped holdA rad forward from upright; pour 0..1 and k for the water: IB.tinCup), 'pole' (a long pole through the fist along holdA, rad as the figure faces: 0 forward, PI / 2 down; IB.probePole), 'stamp' (a rubber stamp, handle up through the fist; stampInk), 'bag' (a paper bag hanging from the fist; IB.paperBag). pose.puff blows out a cheek (a held breath), pose.sweat hangs a bead at the temple. Returns what IB.figure returns. */
  IB.inmate = (ctx, pose, look) => {
    const L = { ...look, wear };
    if (!pose.hold) return IB.figure(ctx, pose, L);
    IB.figure(ctx, pose, L, 'far');
    const { grip } = IB.holdAt(pose, look), d = look.dir || 1, h = look.h, lw = look.lw || IB.figLine(h), a = pose.holdA || 0, sd = (look.seed || 1) + 800;
    if (pose.hold === 'cup') IB.tinCup(ctx, grip, { tip: a, dir: d, s: h / 340, lw, pour: pose.pour || 0, to: pose.pourTo, k: pose.k || 0, seed: sd });
    if (pose.hold === 'pole') IB.probePole(ctx, grip, d === 1 ? a : PI - a, { len: (pose.poleLen || 1.1) * h, back: 0.22 * h, lw, seed: sd });
    if (pose.hold === 'stamp') IB.rubberStamp(ctx, grip, { s: h / 340, lw, tip: a * d, smear: !!pose.smear, seed: sd });
    if (pose.hold === 'bag') IB.paperBag(ctx, grip, { s: h / 340, lw, swing: pose.swing || 0, seed: sd });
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

  /* foldedHands(ctx, at, opts) — the insert of two hands clasped between the knees while their owner waits: the far forearm in from the left, the near one from the right, each in its sleeve (opts.sleeve, the uniform's sky), the near hand's four fingers laced down over the far hand's knuckles, the two thumbs on top. opts.rub (0..1) swings the near thumb over the far one (alternate it on twos for the fidget; hold it still for the wait), opts.squeeze (0..1) presses the fingers white at the knuckles (the moment of the stamp), opts.s scales the insert about `at` (the middle of the clasp; 1 fills a 1920 x 1080 frame), lw the outline in stage px (7). */
  IB.foldedHands = (ctx, [cx, cy], o = {}) => {
    const { s = 1, rub = 0, squeeze = 0, sleeve = UNI, skin = C.skin[2], lw = 7, seed = 860 } = o, w = lw / s;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
    // the trouser knees behind, a soft fold between them
    IB.ink(ctx, [[-980, 330], [-520, 250], [-180, 300], [-60, 560], [-980, 560]], { closed: true, fill: sleeve, w, seed: seed + 1 });
    IB.ink(ctx, [[980, 300], [520, 240], [200, 300], [80, 560], [980, 560]], { closed: true, fill: sleeve, w, seed: seed + 2 });
    IB.shade(ctx, -200, 300, 400, 260, { from: 'top', seed: seed + 3, alpha: 0.5 });
    // the far forearm and its cuff, in from the left
    IB.ink(ctx, [[-1000, 160], [-430, 10], [-330, 190], [-1000, 420]], { closed: true, fill: sleeve, w, seed: seed + 4 });
    IB.ink(ctx, [[-430, 10], [-250, -40], [-180, 150], [-330, 190]], { closed: true, fill: skin, w, seed: seed + 5 });
    IB.ink(ctx, [[-432, 6], [-328, 196]], { w: w * 0.8, seed: seed + 6 });   // the cuff's edge
    // the far hand: a fist seen from its knuckle side, the knuckles a row of four bumps along its top
    IB.ink(ctx, [[-280, -60], [-200, -150], [-80, -190], [40, -186], [130, -150], [170, -60], [150, 60], [40, 150], [-120, 170], [-240, 130]], { closed: true, fill: skin, w, seed: seed + 7 });
    [[-150, -168], [-50, -190], [50, -184], [128, -148]].forEach(([x, y], i) => IB.ink(ctx, [[x - 34, y + 10], [x, y - 6], [x + 34, y + 10]], { w: w * 0.6, seed: seed + 10 + i }));
    // the near forearm, in from the right, and its hand: the back of the hand facing us, four fingers laced down over the far fist
    IB.ink(ctx, [[1000, 140], [460, -20], [360, 170], [1000, 420]], { closed: true, fill: sleeve, w, seed: seed + 20 });
    IB.ink(ctx, [[470, -24], [354, 176]], { w: w * 0.8, seed: seed + 21 });
    const pale = squeeze > 0.5 ? '#f1e0cf' : skin;
    IB.ink(ctx, [[462, -22], [300, -80], [130, -100], [-20, -70], [-60, 40], [40, 150], [200, 190], [356, 176]], { closed: true, fill: skin, w, seed: seed + 22 });
    for (let i = 0; i < 4; i++) {   // the fingers, from the knuckle line down and left over the far fist, each a rounded band with its tip tucked
      const x0 = 110 - i * 62 + squeeze * 6, y0 = -92 + i * 26, x1 = x0 - 120 - i * 10, y1 = y0 + 150 - i * 4 + squeeze * 8;
      IB.ink(ctx, [[x0 + 34, y0 - 8], [x0 - 30, y0 - 18], [x1 - 34, y1 - 52], [x1 - 40, y1 - 8], [x1 + 4, y1 + 14], [x0 + 44, y0 + 46]], { closed: true, fill: i === 0 ? pale : skin, w: w * 0.9, seed: seed + 30 + i });
      IB.ink(ctx, [[x0 + 6, y0 + 4], [x0 - 4, y0 - 10]], { w: w * 0.5, seed: seed + 40 + i });   // a knuckle crease
    }
    IB.shade(ctx, -260, 100, 300, 70, { from: 'bottom', seed: seed + 45, alpha: 0.45 });
    // the thumbs on top: the far one lying along the top of the near hand, the near one rubbing over it
    IB.ink(ctx, [[-120, -150], [0, -200], [150, -214], [214, -194], [196, -160], [60, -146], [-60, -110]], { closed: true, fill: skin, w, seed: seed + 50 });
    IB.ink(ctx, [[180, -200], [196, -172]], { w: w * 0.5, seed: seed + 51 });   // its nail
    const a = -0.25 - rub * 0.45, base = [300, -86], tip = [base[0] + Math.cos(PI + a) * 250, base[1] + Math.sin(PI + a) * 250], n = [Math.sin(a) * 46, -Math.cos(a) * 46];
    IB.ink(ctx, [[base[0] + n[0] * 1.3, base[1] + n[1] * 1.3], [tip[0] + n[0] * 0.8, tip[1] + n[1] * 0.8], [tip[0] - Math.cos(PI + a) * -30, tip[1] - Math.sin(PI + a) * -30], [tip[0] - n[0] * 0.8, tip[1] - n[1] * 0.8], [base[0] - n[0], base[1] - n[1]]], { closed: true, fill: skin, w, seed: seed + 52 });
    IB.ink(ctx, [[tip[0] + n[0] * 0.5 - Math.cos(PI + a) * 40, tip[1] + n[1] * 0.5 - Math.sin(PI + a) * 40], [tip[0] - n[0] * 0.1 - Math.cos(PI + a) * 18, tip[1] - n[1] * 0.1 - Math.sin(PI + a) * 18]], { w: w * 0.5, seed: seed + 53 });   // its nail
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
      [0, { hip: [0, SEAT], lean: 0.18, feet: [[0.27, 0, 0], [0.21, 0, 0]], hands: [[0.3, 0.45], [0.33, 0.47]], hand: ['relax', 'relax'] }],
      [2, { hip: [0, SEAT], lean: 0.22, feet: [[0.27, 0, 0], [0.21, 0, 0]], hands: [[0.3, 0.45], [0.31, 0.48]], hand: ['relax', 'grip'], hold: 'stamp' }],
      [4, { hip: [0, SEAT], lean: 0.12, nod: -0.05, feet: [[0.27, 0, 0], [0.21, 0, 0]], hands: [[0.3, 0.45], { a: -0.45, l: 0.24 }], hand: ['relax', 'grip'], hold: 'stamp' }],
      [6, { hip: [-0.01, SEAT], lean: 0.02, nod: -0.12, feet: [[0.27, 0, 0], [0.21, 0, 0]], hands: [[0.3, 0.45], { a: -1.05, l: 0.27 }], hand: ['relax', 'grip'], hold: 'stamp' }],
      [8, { hip: [-0.015, SEAT], lean: -0.02, nod: -0.16, feet: [[0.27, 0, 0], [0.21, 0, 0]], hands: [[0.3, 0.45], { a: -1.22, l: 0.28 }], hand: ['relax', 'grip'], hold: 'stamp' }],
      [10, { hip: [-0.01, SEAT], lean: 0.0, nod: -0.14, feet: [[0.27, 0, 0], [0.21, 0, 0]], hands: [[0.3, 0.45], { a: -1.15, l: 0.28 }], hand: ['relax', 'grip'], hold: 'stamp' }],
    ],
    stampDown: [
      [0, { hip: [-0.01, SEAT], lean: 0.0, nod: -0.14, feet: [[0.27, 0, 0], [0.21, 0, 0]], hands: [[0.3, 0.45], { a: -1.15, l: 0.28 }], hand: ['relax', 'grip'], hold: 'stamp' }],
      [2, { hip: [0.01, SEAT], lean: 0.2, nod: 0.05, feet: [[0.27, 0, 0], [0.21, 0, 0]], hands: [[0.3, 0.45], { a: 0.1, l: 0.24 }], hand: ['relax', 'grip'], hold: 'stamp', smear: true }],
      [4, { hip: [0.02, SEAT], lean: 0.34, nod: 0.12, feet: [[0.27, 0, 0], [0.21, 0, 0]], hands: [[0.3, 0.45], [0.33, 0.5]], hand: ['relax', 'grip'], hold: 'stamp', hit: true }],
      [6, { hip: [0.015, SEAT], lean: 0.27, nod: 0.08, feet: [[0.27, 0, 0], [0.21, 0, 0]], hands: [[0.3, 0.45], [0.33, 0.52]], hand: ['relax', 'grip'], hold: 'stamp' }],
      [8, { hip: [0.02, SEAT], lean: 0.3, nod: 0.1, feet: [[0.27, 0, 0], [0.21, 0, 0]], hands: [[0.3, 0.45], [0.33, 0.5]], hand: ['relax', 'grip'], hold: 'stamp' }],
      [20, { hip: [0.01, SEAT], lean: 0.2, nod: 0.05, feet: [[0.27, 0, 0], [0.21, 0, 0]], hands: [[0.3, 0.45], [0.33, 0.6]], hand: ['relax', 'grip'], hold: 'stamp' }],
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
