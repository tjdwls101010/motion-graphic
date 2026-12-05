/* cast/lifefolk.js — the people of a life told in small moments (the lifestory family), made up for this repository and like no actor or character: a grandfather and his granddaughter of six, a postman (dressed for each season), two old friends meeting again after decades, a father and his son. Each is the side-view rig (IB.figure) with what tells them apart worn through the rig's look.wear layers: glasses, a moustache or a beard, a bike helmet over two pigtails, a peaked postman's cap, a brimmed hat over a white fringe, a scarf, the postman's satchel. IB.folk draws one; IB.folkPose builds a pose from a spec in units of h (as IB.heroPose does), adding the look's stoop; IB.folkHeadAt says where the head will be (to frame a close-up); IB.folk.DOG is the same dog at four ages with the poses IB.dog lacks (lying down, a puppy's hop); IB.hug builds the two poses of an embrace and IB.hugDraw draws them in the order that puts each near arm over the other's back; IB.kiteRun is a run with the near hand up on a kite's line. POSE and MOVE hold the acting (see IB.folkPose). New, not measured: the proportions are the rig's, children at 0.66-0.68 of the adult beside them with headK 1.3-1.35. Needs ink.js, time.js, figure.js and props/lifeprops.js (IB.satchel); adds to the global IB. */
(function (g) {
  const MG = g.MG, IB = g.IB, C = IB.C, PI = Math.PI;
  const GREY = '#bdbdbd', WHITE_HAIR = '#e6e6e6', DARK = '#3a302a';

  /* FOLK — looks for IB.folk. h, dir and seed are the scene's to override. stoop (rad) is added to every pose's lean by IB.folkPose.
       grandpa     h 360, short white hair, round glasses, a white moustache, a mint cardigan, charcoal trousers, a stoop of 0.08
       girl        h 240 (0.67 of him), headK 1.35, a yellow bike helmet over two dark pigtails, a yellow tee, ink leggings
       postman     h 360, a peaked charcoal cap with a paper badge, a sky shirt, charcoal trousers and the mustard satchel; IB.postmanLook(season) dresses him for the weather
       traveller   h 350, the friend who arrives: a charcoal brimmed hat over a white fringe on a bald head, a white beard, a lavender overcoat, ink trousers
       waiter      h 340, the friend who waits: short grey hair, round glasses, a charcoal coat, ink trousers, a stoop of 0.06
       father      h 370, short dark hair, a dark beard, a navy sweater, ink trousers
       son         h 250 (0.68 of him), headK 1.3, curly hair, a mint tee, charcoal shorts */
  IB.FOLK = {
    grandpa: { h: 360, skin: C.skin[1], hair: 'short', hairColor: WHITE_HAIR, glasses: true, stache: WHITE_HAIR, top: C.mint, topKind: 'long', bottom: C.charcoal, shoe: C.ink, stoop: 0.08, seed: 101 },
    girl: { h: 240, headK: 1.35, skin: C.skin[0], hair: 'short', hairColor: C.ink, cap: 'helmet', capFill: C.yellow, pigtails: C.ink, tie: C.paper, top: C.yellow, bottom: C.ink, shoe: C.paper, seed: 103 },
    postman: { h: 360, skin: C.skin[3], hair: 'short', hairColor: C.ink, cap: 'post', capFill: C.charcoal, top: C.sky, topKind: 'long', bottom: C.charcoal, shoe: C.ink, satchel: C.mustard, seed: 105 },
    traveller: { h: 350, skin: C.skin[2], hair: 'bald', fringe: WHITE_HAIR, beard: WHITE_HAIR, cap: 'brim', capFill: C.charcoal, top: C.lavender, topKind: 'long', coat: true, bottom: C.ink, shoe: C.ink, seed: 107 },
    waiter: { h: 340, skin: C.skin[3], hair: 'short', hairColor: GREY, glasses: true, top: C.charcoal, topKind: 'long', coat: true, bottom: C.ink, shoe: C.ink, stoop: 0.06, seed: 109 },
    father: { h: 370, skin: C.skin[2], hair: 'short', hairColor: C.ink, beard: DARK, top: C.navy, topKind: 'long', bottom: C.ink, shoe: C.paper, seed: 111 },
    son: { h: 250, headK: 1.3, skin: C.skin[2], hair: 'curly', hairColor: C.ink, top: C.mint, bottom: C.charcoal, bottomKind: 'shorts', shoe: C.paper, seed: 113 },
  };
  /* postmanLook(season, more) — the postman dressed for one season: 'autumn' the sky shirt as he is; 'winter' a charcoal coat and a yellow scarf over it; 'spring' the shirt again; 'summer' short sleeves and his cap pushed back. more overrides any field. */
  IB.postmanLook = (season, more = {}) => {
    const base = IB.FOLK.postman;
    const by = { autumn: {}, winter: { top: C.charcoal, coat: true, scarf: C.yellow }, spring: {}, summer: { topKind: 'tee' } };
    return { ...base, ...(by[season] || {}), ...more };
  };

  // the head's own frame (head units: the profile's radius is 21, facing +x; eye (12, -4), ear (-10, 2), nape (-16, 12), crown (-2, -21))
  const headFrame = (ctx, J) => { ctx.translate(J.headAt[0], J.headAt[1]); ctx.rotate(J.headAng); ctx.scale(J.headS * J.d, J.headS); };
  const swingOf = (J) => { const p = J.pose.prev; return p ? MG.clamp((2.5 * J.vel[0] * J.d) / J.h - 0.8 * ((J.pose.lean || 0) - (p.lean || 0)), -0.5, 0.5) : 0; };
  const CAPS = {
    helmet: (ctx, L, w, sd) => {   // a child's bike helmet: a vented dome, a short visor, a strap under the chin
      IB.ink(ctx, [[-6, -6], [-2, 8], [6, 20]], { w: w * 0.7, seed: sd + 3 });
      IB.ink(ctx, [[20, -10], [18, -25], [6, -37], [-12, -38], [-27, -27], [-31, -12], [-27, -4], [-14, -9], [2, -12]], { closed: true, fill: L.capFill || C.yellow, w, seed: sd });
      [[-16, -33, -12, -25], [-4, -36, -2, -27], [8, -32, 6, -24]].forEach(([a, b, c, d], i) => IB.ink(ctx, [[a, b], [c, d]], { w: w * 1.3, color: C.charcoal, seed: sd + 4 + i }));   // vents
      IB.ink(ctx, [[17, -15], [28, -12], [26, -8], [15, -10]], { closed: true, fill: L.capFill || C.yellow, w: w * 0.9, seed: sd + 1 });
    },
    post: (ctx, L, w, sd) => {   // a peaked postman's cap: a flat top, a band, a dark peak, a paper badge
      IB.ink(ctx, [[-23, -12], [-26, -26], [-10, -33], [12, -32], [24, -24], [20, -13]], { closed: true, fill: L.capFill || C.charcoal, w, seed: sd });
      IB.ink(ctx, [[-23, -12], [20, -13], [20, -19], [-24, -18]], { closed: true, fill: C.ink, w: w * 0.6, seed: sd + 1 });
      IB.ink(ctx, [[18, -15], [33, -10], [31, -6], [16, -10]], { closed: true, fill: C.ink, w, seed: sd + 2 });
      IB.oval(ctx, 13, -24, 3.6, 3.2, { fill: C.paper, w: w * 0.6, n: 8, seed: sd + 3 });
    },
    brim: (ctx, L, w, sd) => {   // a soft brimmed hat with a pinched crown and a band
      IB.ink(ctx, [[-20, -14], [-19, -31], [-6, -37], [4, -33], [13, -37], [19, -29], [18, -14]], { closed: true, fill: L.capFill || C.charcoal, w, seed: sd });
      IB.ink(ctx, [[-20, -19], [18, -19], [18, -14], [-20, -14]], { closed: true, smooth: false, fill: C.ink, w: w * 0.5, seed: sd + 1 });
      IB.ink(ctx, IB.ellipse(0, -14, 35, 5.5, 18).map(([x, y]) => [x, y + x * 0.08]), { closed: true, fill: L.capFill || C.charcoal, w, seed: sd + 2 });
    },
  };
  /* the wear hook IB.folk hands the rig: pigtails and a scarf behind the head (after the torso), then the satchel, then over the head a fringe, a beard, a moustache, glasses and the cap. J is what the rig passes (headAt, headAng, headS, d, h, lw, sh, hip, lean, pose, vel). */
  const wear = (ctx, part, i, J) => {
    const L = J.look, sd = (L.seed || 1) + 400, w = J.lw / J.headS;
    if (part === 'torso') {
      if (L.pigtails) {   // two bunches below the helmet's rim, swinging a drawing late
        ctx.save(); headFrame(ctx, J);
        const sw = swingOf(J);
        [[-22, 2, 0.15], [-18, 10, -0.2]].forEach(([px, py, a], k) => {
          ctx.save(); ctx.translate(px, py); ctx.rotate(a + sw * 0.8);
          IB.ink(ctx, [[0, -3], [-10, -2], [-17, 7], [-14, 16], [-8, 9], [2, 5]], { closed: true, fill: L.pigtails, w, seed: sd + k });
          IB.oval(ctx, -1, 1, 3.5, 4.2, { fill: L.tie || C.paper, w: w * 0.7, n: 8, seed: sd + 3 + k });
          ctx.restore();
        });
        ctx.restore();
      }
      if (L.scarf) {   // a scarf wound round the neck, one end down the chest and one blown back by the walk
        const h = J.h, d = J.d, u = (a, f) => [J.hip[0] + Math.sin(J.lean) * d * a * h + Math.cos(J.lean) * d * f * h, J.hip[1] - Math.cos(J.lean) * a * h + Math.sin(J.lean) * f * h];
        const n0 = u(0.245, -0.02), back = u(0.235, -0.06), sw = swingOf(J);
        IB.tube(ctx, [back, [back[0] - d * (0.06 + sw * 0.05) * h, back[1] + (0.06 - sw * 0.03) * h], [back[0] - d * (0.09 + sw * 0.08) * h, back[1] + (0.13 - sw * 0.05) * h]], { w: 0.04 * h, edge: J.lw * 0.8, fill: L.scarf, smooth: true, seed: sd + 10 });
        IB.ink(ctx, IB.ellipse(n0[0], n0[1], 0.045 * h, 0.022 * h, 14), { closed: true, fill: L.scarf, w: J.lw, seed: sd + 11 });
      }
      if (L.satchel) {   // the strap over the far shoulder, the bag on the near hip; it swings a little against the walk
        const h = J.h, d = J.d, top = [J.hip[0] + d * 0.012 * h, J.hip[1] - 0.04 * h], strap = [J.sh[0] - d * 0.03 * h, J.sh[1] - 0.005 * h];
        IB.satchel(ctx, strap, top, { s: h / 400, fill: L.satchel, dir: d, tip: MG.clamp(-J.vel[0] / h * 1.6, -0.25, 0.25), letters: L.letters == null ? 3 : L.letters, lw: J.lw * 0.85, seed: sd + 20 });
      }
      if (L.coat) {   // the skirt of an overcoat below the hip, open at the front
        const h = J.h, d = J.d, hip = J.hip, k1 = J.legs[0].k, k2 = J.legs[1].k, lo = (k1[1] + k2[1]) / 2 + 0.03 * h;
        const fx = Math.max(k1[0] * d, k2[0] * d, (hip[0] + d * 0.06 * h) * d) * d, bx = Math.min(k1[0] * d, k2[0] * d, (hip[0] - d * 0.06 * h) * d) * d;
        const sx = Math.sin(J.lean) * d, sy = -Math.cos(J.lean), top = (f) => [hip[0] + sx * 0.04 * h + d * Math.cos(J.lean) * f * h, hip[1] + sy * 0.04 * h + Math.sin(J.lean) * f * h];
        IB.ink(ctx, [top(0.078), [fx + d * 0.035 * h, lo], [bx - d * 0.045 * h, lo + 0.008 * h], top(-0.08)], { closed: true, smooth: false, fill: L.top, w: J.lw, seed: sd + 30 });
        IB.ink(ctx, [top(0.06), [fx + d * 0.015 * h, lo - 0.004 * h]], { w: J.lw * 0.6, smooth: false, seed: sd + 31 });   // the opening
      }
    }
    if (part === 'head') {
      ctx.save(); headFrame(ctx, J);
      if (L.fringe) IB.ink(ctx, [[-4, -15], [-16, -15], [-24, -5], [-23, 9], [-14, 6], [-11, -4]], { closed: true, fill: L.fringe, w, seed: sd + 40 });
      if (L.beard) {
        IB.ink(ctx, [[-8, 2], [-2, 9], [8, 15], [16, 13], [21, 16], [18, 26], [8, 31], [-3, 28], [-10, 17]], { closed: true, fill: L.beard, w, seed: sd + 41 });
        IB.ink(ctx, [[14, 7], [23, 6], [26, 10], [19, 11], [15, 10]], { closed: true, fill: L.beard, w: w * 0.85, seed: sd + 42 });
      }
      if (L.stache) IB.ink(ctx, [[15, 5.5], [21, 4], [25.5, 6], [23, 8], [17, 8], [14, 7.5]], { closed: true, fill: L.stache, w: w * 0.85, seed: sd + 43 });
      if (L.glasses) {
        IB.oval(ctx, 13, -4.5, 6, 5.2, { w: w * 0.75, n: 12, seed: sd + 44 });
        IB.ink(ctx, [[7, -5], [-9, -3]], { w: w * 0.7, seed: sd + 45 });
      }
      if (L.cap && CAPS[L.cap]) CAPS[L.cap](ctx, L, w, sd + 50);
      ctx.restore();
    }
  };
  /* folk(ctx, pose, look, only) — one of IB.FOLK (or a look built from one) drawn by IB.figure with what it wears. only as IB.figure ('far' | 'near'). Returns what IB.figure returns. */
  IB.folk = (ctx, pose, look, only) => IB.figure(ctx, pose, { ...look, wear }, only);
  /* folkPose(look, at, spec) — a pose for a person standing on `at` = [x, floor] from a spec in units of h, facing look.dir: hip [dx, dy] off the standing hip (+dy lower), lean, nod, feet and hands far side first. A foot [dx, up, pitch] is planted dx forward of x and `up` above the floor; a hand [dx, up] is that point off [x, floor]; a foot { a, l, pitch } or hand { a, l } is reach from the hip root or shoulder (IB.posed). The look's stoop is added to the lean, half of it taken off the nod so the head comes up to look ahead. Everything else (hand, face, knee, elbow) passes through. */
  IB.folkPose = (look, [x, floor], sp = {}) => {
    const F = IB.FIG, h = look.h, d = look.dir || 1, st = look.stoop || 0, AY = floor - F.ankle * h, HY = floor - (F.ankle + F.shin + F.thigh) * h + 0.004 * h, hp = sp.hip || [0, 0];
    const foot = (f) => (Array.isArray(f) ? [x + f[0] * h * d, AY - f[1] * h, f[2] || 0] : f), hand = (w) => (Array.isArray(w) ? [x + w[0] * h * d, floor - w[1] * h] : w);
    return IB.posed(look, { ...sp, lean: (sp.lean || 0) + st, nod: (sp.nod || 0) - st * 0.5, hip: [x + hp[0] * h * d, HY + hp[1] * h], feet: (sp.feet || [[0.04, 0], [-0.036, 0]]).map(foot), hands: (sp.hands || [[0.03, 0.5], [-0.012, 0.5]]).map(hand) });
  };
  /* folkHeadAt(pose, look) — where IB.folk will draw the head's centre for this pose (the rig's own sum), so a scene can frame a close-up on it. */
  IB.folkHeadAt = (pose, look) => {
    const F = IB.FIG, h = look.h, d = look.dir || 1, lean = pose.lean || 0, u = F.torso + F.neck + ((look.headK || 1) - 1) * F.head * 0.8, f = 0.016 + (pose.nod || 0) * 0.03;
    return [pose.hip[0] + Math.sin(lean) * d * u * h + Math.cos(lean) * d * f * h, pose.hip[1] - Math.cos(lean) * u * h + Math.sin(lean) * f * h];
  };

  /* POSE — held specs for IB.folkPose:
       stand      feet together, arms hanging
       handsKnees bent over after running: hips back and down, the spine tipped 0.7, both hands on the knees
       wave       the near hand up and open beside the head, the far one hanging (wave1 is the other drawing: the hand tipped out)
       armsOpen   both arms out in front at chest height, hands open: the moment before an embrace
       kneel      on the far knee in the grass, the near foot planted ahead, the hands together in front at the lap (mending something)
       sitBack    sat on the grass leaning back on both hands, the legs out ahead, the near knee up: watching something high
       holdUp     standing, both hands up over the head as if holding something up to the wind
       watch      looking up and ahead, the near hand shading the eyes */
  const STAND = { hip: [0, 0], feet: [[0.04, 0], [-0.036, 0]], hands: [[0.03, 0.5], [-0.012, 0.5]] };
  IB.folk.POSE = {
    stand: STAND,
    handsKnees: { hip: [-0.07, 0.07], lean: 0.72, nod: -0.35, feet: [[0.06, 0], [-0.09, 0, 0.1]], hands: [[0.12, 0.3], [0.1, 0.29]], hand: ['open', 'open'], knee: [1, 1] },
    wave: { hip: [0, 0], lean: -0.03, feet: [[0.05, 0], [-0.05, 0]], hands: [[0.03, 0.5], { a: -1.75, l: 0.26 }], hand: ['relax', 'open'] },
    wave1: { hip: [0, 0], lean: -0.03, feet: [[0.05, 0], [-0.05, 0]], hands: [[0.03, 0.5], { a: -1.35, l: 0.26 }], hand: ['relax', 'open'] },
    armsOpen: { hip: [0, 0], lean: 0.04, feet: [[0.06, 0], [-0.06, 0]], hands: [{ a: -0.45, l: 0.26 }, { a: -0.25, l: 0.27 }], hand: ['open', 'open'] },
    kneel: { hip: [0.02, 0.24], lean: 0.18, nod: 0.25, feet: [[-0.24, 0.035, -2.9], [0.2, 0]], hands: [[0.17, 0.32], [0.2, 0.33]], hand: ['grip', 'grip'] },
    sitBack: { hip: [0.0, 0.46], lean: -0.55, nod: -0.35, feet: [[0.42, 0, -0.3], [0.3, 0.02, -0.1]], hands: [[-0.2, 0.02], [-0.18, 0.02]], hand: ['open', 'open'] },
    holdUp: { hip: [0, 0], lean: -0.06, nod: -0.25, feet: [[0.06, 0], [-0.06, 0]], hands: [{ a: -1.45, l: 0.27 }, { a: -1.3, l: 0.27 }], hand: ['grip', 'grip'] },
    watch: { hip: [0, 0], lean: -0.08, nod: -0.3, feet: [[0.05, 0], [-0.05, 0]], hands: [[0.03, 0.5], { a: -1.0, l: 0.17 }], hand: ['relax', 'open'] },
  };
  const P = IB.folk.POSE, face = (s, f) => ({ ...s, face: f });
  /* MOVE — acting as [frame, spec] tables from each move's first drawing (on twos), placed with IB.play and read with IB.held:
       letGo       the helper's near hand on a bicycle's push handle opens (grip, then open still on it), stays out a beat in the air as the bicycle leaves it, and comes down to his side over three drawings; the far hand stays where the scene puts it. The scene overrides `hands` while the hand is on the handle.
       waveBye     the near hand comes up in two drawings, waves three times (wave, wave1 on twos), holds, and comes down in two.
       recognize   a slow double-take: eyes down (at a watch, a timetable), a glance up with no change, back down, then the head snaps up past where it settles (nod -0.36, the spine tipped back 0.12) with the eyes wide, the brows up and the near hand flying to the chest, holds dead still a second, and the mouth opens into a smile.
       embraceIn   arms open, a step in, the arms closing round the other (use IB.hug for the two bodies; this is the one-person version for a sample).
       kiteRun     not a table: IB.kiteRun is a run cycle with the line hand up. */
  IB.folk.MOVE = {
    letGo: [
      [0, { ...STAND, hip: [0, 0.03], lean: 0.45, hands: [[0.03, 0.5], { a: 0.25, l: 0.27 }], hand: ['relax', 'grip'] }],
      [2, { ...STAND, hip: [0, 0.03], lean: 0.45, hands: [[0.03, 0.5], { a: 0.25, l: 0.27 }], hand: ['relax', 'open'] }],
      [4, { ...STAND, hip: [0, 0.03], lean: 0.42, hands: [[0.03, 0.5], { a: 0.22, l: 0.275 }], hand: ['relax', 'open'] }],
      [12, { ...STAND, hip: [0, 0.02], lean: 0.36, hands: [[0.03, 0.5], { a: 0.55, l: 0.26 }], hand: ['relax', 'open'] }],
      [14, { ...STAND, hip: [0, 0.01], lean: 0.3, hands: [[0.03, 0.5], { a: 0.95, l: 0.25 }], hand: ['relax', 'relax'] }],
      [16, { ...STAND, hip: [0, 0], lean: 0.26, hands: [[0.03, 0.5], { a: 1.3, l: 0.26 }], hand: ['relax', 'relax'] }],
    ],
    waveBye: [
      [0, P.stand],
      [2, { ...P.wave, hands: [[0.03, 0.5], { a: -0.6, l: 0.24 }] }],
      [4, P.wave], [6, P.wave1], [8, P.wave], [10, P.wave1], [12, P.wave], [14, P.wave1],
      [16, P.wave],
      [28, { ...P.wave, hands: [[0.03, 0.5], { a: -0.4, l: 0.24 }], hand: ['relax', 'relax'] }],
      [30, P.stand],
    ],
    recognize: [
      [0, face({ ...STAND, nod: 0.5 }, { eye: 'dot', mouth: 'flat' })],
      [10, face({ ...STAND, nod: 0.2 }, { eye: 'dot', mouth: 'flat' })],
      [12, face({ ...STAND, nod: -0.04 }, { eye: 'dot', mouth: 'flat' })],
      [18, face({ ...STAND, nod: 0.2 }, { eye: 'dot', mouth: 'flat' })],
      [20, face({ ...STAND, nod: 0.5 }, { eye: 'dot', mouth: 'flat' })],
      [28, face({ ...STAND, nod: 0.25, lean: 0.02 }, { eye: 'dot', mouth: 'flat', brow: 0.4 })],
      [30, face({ ...STAND, nod: -0.36, lean: -0.12, hands: [[0.03, 0.5], [0.08, 0.64]], hand: ['relax', 'open'] }, { eye: 'wide', mouth: 'flat', brow: 1 })],
      [32, face({ ...STAND, nod: -0.26, lean: -0.08, hands: [[0.03, 0.5], [0.07, 0.63]], hand: ['relax', 'open'] }, { eye: 'wide', mouth: 'flat', brow: 1 })],
      [56, face({ ...STAND, nod: -0.26, lean: -0.08, hands: [[0.03, 0.5], [0.07, 0.63]], hand: ['relax', 'open'] }, { eye: 'wide', mouth: 'open', brow: 1 })],
      [60, face({ ...STAND, nod: -0.18, lean: -0.05, hands: [[0.03, 0.5], [0.06, 0.58]], hand: ['relax', 'open'] }, { eye: 'closed', mouth: 'smile', brow: 0.6 })],
    ],
    embraceIn: [
      [0, P.stand],
      [2, { ...P.armsOpen, hands: [{ a: -0.2, l: 0.2 }, { a: 0.1, l: 0.22 }] }],
      [4, P.armsOpen],
      [10, { ...P.armsOpen, hip: [0.04, 0], feet: [[0.12, 0], [-0.04, 0.02, 0.3]] }],
      [12, { ...P.armsOpen, hip: [0.06, 0.01], lean: 0.16, feet: [[0.12, 0], [0.0, 0]], hands: [{ a: -0.1, l: 0.24 }, { a: 0.1, l: 0.24 }], hand: ['relax', 'relax'] }],
      [14, { ...P.armsOpen, hip: [0.06, 0.012], lean: 0.2, feet: [[0.12, 0], [0.0, 0]], hands: [{ a: 0.15, l: 0.2 }, { a: 0.3, l: 0.21 }], hand: ['relax', 'relax'], face: { eye: 'closed', mouth: 'smile' } }],
    ],
  };

  /* DOG — the same dog at four ages for IB.dog (cast/dog.js), as opts and poses. AGES: puppy (s 0.65: small, ears pricked in its poses), young (s 0.8), adult (s 1), old (s 1 with grey ears and a lower tail: IB.dog has no muzzle to grey, so the ears carry it); the collar is charcoal at every age so the shot's colours stay the people's. POSE (IB.dog units): lie (flat on the ground, the front paws out ahead, the hind legs folded under, the head down on the paws), lieUp (the same with the head lifted and the ears up: someone it knows), hop (all four paws off the ground, the body 24 px up: a puppy bouncing on the spot; alternate it with IB.dog.POSE.stand on twos). */
  IB.folk.DOG = {
    AGES: { puppy: { s: 0.65, collar: C.charcoal, seed: 640 }, young: { s: 0.8, collar: C.charcoal, seed: 640 }, adult: { s: 1, collar: C.charcoal, seed: 640 }, old: { s: 1, collar: C.charcoal, ears: '#9a9a9a', seed: 640 } },
    POSE: {
      lie: { body: [0, -31], tilt: 0.02, neck: 0.3, head: 0.3, mouth: 0, ear: 0, eye: 'closed', tail: -0.1, wag: null, sniff: null, fold: [1, -1, 1, -1], feet: [[114, 0], [-2, 0], [106, 0], [-12, 0]] },
      lieUp: { body: [0, -32], tilt: -0.02, neck: 1.0, head: 0.05, mouth: 0.25, ear: 0.4, eye: 'dot', tail: 0.1, wag: null, sniff: null, fold: [1, -1, 1, -1], feet: [[114, 0], [-2, 0], [106, 0], [-12, 0]] },
      hop: { body: [6, -122], tilt: -0.18, neck: 1.2, head: -0.05, mouth: 0.6, ear: 1, eye: 'dot', tail: 1.1, wag: null, sniff: null, feet: [[64, -30], [-40, -24], [56, -26], [-50, -22]] },
    },
  };
  /* hug(a, b, at, k) — the two poses of an embrace between look a (facing right, on the left) and look b (facing left), centred on `at` = [x, floor]. Their hips are `gap` x h apart and both lean in; each near hand lies on the other's back between the shoulder blades and each far hand lower round the other's side. k picks the drawing: 'reach' (arms still closing, hands short of the backs), 'wrap', 'squeeze' (the lean and the hands past wrap: the overshoot drawing), 'hold'. Faces are left to the scene (spread over the result). Returns [poseA, poseB]; draw them with IB.hugDraw. */
  IB.hug = (la, lb, [x, floor], k = 'hold', o = {}) => {
    const { gap = 0.34 } = o, ha = la.h, hb = lb.h, xa = x - (gap * (ha + hb)) / 4, xb = x + (gap * (ha + hb)) / 4;
    const lean = { reach: 0.26, wrap: 0.4, squeeze: 0.46, hold: 0.42 }[k] || 0.42, reachK = { reach: 0.8, wrap: 1, squeeze: 1.05, hold: 1 }[k] || 1;
    const one = (look, xs, other, ox, dir) => {
      const spec = { hip: [0.01, 0.012], lean, nod: k === 'squeeze' ? 0.3 : 0.2, feet: [[0.03, 0], [-0.11, 0, 0.25]], hands: [[0, 0.5], [0, 0.5]], hand: ['open', 'open'] };
      const p = IB.folkPose({ ...look, dir }, [xs, floor], spec), oh = other.h, back = (u) => [ox + dir * 0.03 * oh, floor - u * oh];   // the other's back, seen from this one: the far side of the other's body
      const j = IB.joints(p, { ...look, dir }), lim = j.arm * 0.97;
      const to = (q, kk) => { const dx = q[0] - j.sh[0], dy = q[1] - j.sh[1], L = Math.hypot(dx, dy) || 1, l = Math.min(L * kk, lim); return [j.sh[0] + (dx / L) * l, j.sh[1] + (dy / L) * l]; };
      p.hands = [to(back(0.62), reachK), to(back(0.7), reachK)];
      return p;
    };
    return [one(la, xa, lb, xb, 1), one(lb, xb, la, xa, -1)];
  };
  /* hugDraw(ctx, pa, la, pb, lb) — draw an embrace from IB.hug: both bodies with their far arms (a then b), then a's near arm and b's near arm over them, so each near hand lies on the other's back. la, lb are the looks (their dir is set here). Returns [joints of a, joints of b]. */
  IB.hugDraw = (ctx, pa, la, pb, lb) => {
    const A = { ...la, dir: 1 }, B = { ...lb, dir: -1 };
    const ja = IB.folk(ctx, pa, A, 'far'), jb = IB.folk(ctx, pb, B, 'far');
    IB.folk(ctx, pa, A, 'near'); IB.folk(ctx, pb, B, 'near');
    return [ja, jb];
  };
  /* kiteRun(look, x, floor, ph, opts) — one drawing of a run (IB.run, same phase and stride, so move x by IB.runLen / 8 a drawing) with the near hand held up and back on a kite's line (opts.up: how high, as reach angle above back, default 0.6 rad) and the head turned up toward the kite (nod -0.25). Returns the pose; the line leaves from IB.figure's near hand. */
  IB.kiteRun = (look, x, floor, ph, o = {}) => {
    const { up = 0.6 } = o, p = IB.run(x, floor, look, ph, { lean: 0.16 }), j = IB.joints(p, look), d = look.dir || 1;
    p.hands[1] = IB.polar(j.sh, d === 1 ? PI + up : -up, 0.27 * look.h);
    p.hand = ['grip', 'grip'];
    p.nod = -0.22;
    return p;
  };
})(window);
