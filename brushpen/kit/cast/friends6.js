/* cast/friends6.js — six friends in their twenties for an ensemble city sitcom (the sitcom family), made up for this repository and like no actor or character of any show. Each is the side-view rig (IB.figure) in neutral trousers and one top in their own palette colour, told apart first by height and hair, so six can share a wide and still read: what tells them apart is worn through the rig's look.wear layers (a quiff and square glasses, bangs over a bun, an ash bob, hoop earrings, a beard). One supporting part: the neighbour across the hall. IB.friend draws one; IB.friendPose builds a pose from a spec in units of h (as IB.folkPose does), seated on a seat `seat` x h high when the spec says so; IB.friendHeadAt and IB.friendFace say where the head and a point of the face will be (to frame a close-up, to hang a cup on the mouth); IB.friendEye draws only the eye, for a dark room where nothing else shows, and IB.friendSilhouette turns a look to solid ink for one backlit in a doorway; IB.highFive and IB.groupHug build the poses of two and of a row of friends. POSE and MOVE hold the acting (see IB.friendPose). Besides the rig's face, a pose may carry: side (-1..1, the pupil to the back or the front of the eye: a glance), lid (0..1, the upper lid down over it: a suspicious squint), cheeks (true: puffed full, a mouthful held in) and spray (0, 1, 2: the drawing of a spit-take leaving the mouth). New, not measured: proportions are the rig's, heights 304-385 px for a wide on a 1920 stage. Needs ink.js, time.js and figure.js; adds to the global IB. */
(function (g) {
  const MG = g.MG, IB = g.IB, C = IB.C, PI = Math.PI;
  const GREY = '#bdbdbd', ASH = '#cbc5b8', BROWN = '#3a302a';

  /* FRIENDS — looks for IB.friend. h, dir and seed are the scene's to override. One palette colour each, on the top only, so a wide of all six holds six small patches of colour (the ensemble exception, like the heroes' team shot) and a single or a two-shot holds one or two.
       curls    h 322, the schemer: a mass of dark curls to the shoulders, hoop earrings, a yellow tee, ink jeans, the deepest skin
       lanky    h 385, the tallest, a little awkward: a dark quiff, square glasses, a sky long-sleeved shirt, grey trousers
       bun      h 316, the shortest woman: a dark bun with straight bangs, a lavender cardigan, charcoal trousers, the lightest skin
       cap      h 304, the shortest and the clumsy one: a charcoal cap worn backwards, a green tee, ink jeans
       bob      h 334, the calm one who cooks: an ash bob to the jaw, a mustard sweater, ink trousers
       beard    h 360, the easy host: short dark hair, a dark beard, a navy sweater, grey trousers
       neighbour h 345, not one of the six: an older man from across the hall, bald on top with a grey fringe and a grey moustache, a charcoal cardigan, grey trousers, paper slippers, a stoop of 0.06 */
  IB.FRIENDS = {
    curls: { h: 322, skin: C.skin[4], hair: 'curly', hairColor: C.ink, hoops: true, top: C.yellow, topKind: 'tee', bottom: C.ink, shoe: C.paper, seed: 601 },
    lanky: { h: 385, skin: C.skin[1], hair: 'short', hairColor: C.charcoal, quiff: true, specs: true, top: C.sky, topKind: 'long', bottom: GREY, shoe: C.ink, seed: 613 },
    bun: { h: 316, skin: C.skin[0], hair: 'bun', hairColor: BROWN, bangs: true, top: C.lavender, topKind: 'long', bottom: C.charcoal, shoe: C.paper, seed: 627 },
    cap: { h: 304, skin: C.skin[2], hair: 'cap', brim: 'back', hat: C.charcoal, hairColor: C.ink, top: C.green, topKind: 'tee', bottom: C.ink, shoe: C.paper, seed: 641 },
    bob: { h: 334, skin: C.skin[2], hair: 'short', hairColor: ASH, bob: true, top: C.mustard, topKind: 'long', bottom: C.ink, shoe: C.ink, seed: 653 },
    beard: { h: 360, skin: C.skin[3], hair: 'short', hairColor: C.ink, beard: C.ink, top: C.navy, topKind: 'long', bottom: GREY, shoe: C.paper, seed: 667 },
    neighbour: { h: 345, skin: C.skin[1], hair: 'bald', fringe: GREY, stache: GREY, top: C.charcoal, topKind: 'long', bottom: GREY, shoe: C.paper, stoop: 0.06, seed: 681 },
  };
  /* SIX — the six friends' names in the order a group shot puts them left to right by default. */
  IB.FRIENDS.SIX = ['curls', 'lanky', 'bun', 'cap', 'bob', 'beard'];

  // the head's frame as the rig draws it (head units: the profile's radius is 21, facing +x; eye (12, -4), mouth (14, 11), ear (-10, 2), crown (-2, -21))
  const headFrame = (ctx, J) => { ctx.translate(J.headAt[0], J.headAt[1]); ctx.rotate(J.headAng); ctx.scale(J.headS * J.d, J.headS); };
  /* the head's centre, turn on screen and scale for a pose, by the rig's own sums (IB.figure): what the wear layers get as J, computed without drawing */
  const headOf = (pose, look) => {
    const F = IB.FIG, h = look.h, d = look.dir || 1, lean = pose.lean || 0, nod = pose.nod || 0, p = pose.prev;
    const turn = lean * 0.5 + nod + (p ? ((p.lean || 0) - lean) * 0.5 + ((p.nod || 0) - nod) * 0.5 : 0);
    return { at: IB.friendHeadAt(pose, look), ang: turn * d, s: (F.head * h * (look.headK || 1)) / 21, d };
  };
  const toWorld = (H, [u, v]) => { const c = Math.cos(H.ang), s = Math.sin(H.ang), x = u * H.s * H.d, y = v * H.s; return [H.at[0] + c * x - s * y, H.at[1] + s * x + c * y]; };

  /* the eye drawn over the rig's: a white with the pupil shifted (side) and the upper lid down (lid). Head units. */
  const eyeOver = (ctx, pose, look, w, sd) => {
    const side = pose.side || 0, lid = pose.lid || 0;
    IB.oval(ctx, 12, -4, 4.8, 4.4, { fill: C.paper, w: w * 0.6, n: 10, seed: sd });
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(12 + side * 2.4, -3.6 + lid * 1.2, 2.2, 0, 7); ctx.fill();
    if (lid > 0) {   // the lid: skin over the top of the eye down to its edge, and that edge inked
      const y = -8.4 + lid * 6.2;
      IB.ink(ctx, [[6.6, -9.4], [17.4, -9.4], [17.4, y], [6.6, y + 0.6]], { closed: true, smooth: false, fill: look.skin, w: 0, seed: sd + 1 });
      IB.ink(ctx, [[6.4, y + 0.8], [12, y - 0.4], [17.6, y + 0.4]], { w: w * 0.9, seed: sd + 2 });
    }
  };

  /* the wear hook IB.friend hands the rig: hoops and a bob's back behind the head; over the head the quiff, the bangs, the bob, the beard and moustache, the glasses, the fringe; then the eye and the cheeks the pose asks for. */
  const wear = (ctx, part, i, J) => {
    const L = J.look, P = J.pose, sd = (L.seed || 1) + 400, w = J.lw / J.headS;
    if (part !== 'head') return;
    ctx.save(); headFrame(ctx, J);
    if (L.quiff) {   // swept up and forward off the brow, flat at the back
      IB.ink(ctx, [[14, -15], [22, -26], [17, -35], [4, -36], [-10, -31], [-21, -22], [-24, -8], [-22, 9], [-12, 3], [-6, -9], [4, -15]], { closed: true, fill: L.hairColor || C.ink, w, seed: sd });
      IB.ink(ctx, [[-14, -22], [0, -30], [14, -31]], { w: w * 0.6, color: C.bg, seed: sd + 9 });   // the comb lines
    }
    if (L.bangs) IB.ink(ctx, [[18, -9], [15, -19], [4, -26], [-8, -24], [-2, -16], [8, -11]], { closed: true, fill: L.hairColor || C.ink, w, seed: sd + 1 });
    if (L.bob) {   // to the jaw all round the back, a fringe to the brow, the ends turned under
      IB.ink(ctx, [[17, -9], [15, -19], [4, -26], [-11, -26], [-22, -18], [-26, -3], [-26, 13], [-21, 21], [-11, 22], [-6, 18], [-8, 8], [-5, -6], [4, -11]], { closed: true, fill: L.hairColor || C.ink, w, seed: sd + 2 });
      IB.ink(ctx, [[-17, -15], [-20, 2], [-16, 17]], { w: w * 0.6, seed: sd + 3 });   // two strand lines
      IB.ink(ctx, [[-2, -21], [-12, -12], [-13, 4]], { w: w * 0.6, seed: sd + 19 });
    }
    if (L.fringe) IB.ink(ctx, [[-4, -14], [-16, -14], [-24, -4], [-23, 9], [-14, 6], [-11, -4]], { closed: true, fill: L.fringe, w, seed: sd + 4 });
    if (L.hoops) IB.oval(ctx, -9, 12, 3.6, 4.4, { w: w * 0.7, n: 10, seed: sd + 5 });
    if (L.beard) {
      IB.ink(ctx, [[-8, 1], [-2, 9], [7, 14], [15, 13], [20, 16], [17, 24], [7, 27], [-3, 23], [-10, 13]], { closed: true, fill: L.beard, w, seed: sd + 6 });
      IB.ink(ctx, [[14, 6.5], [22, 5.5], [25, 9], [18, 10], [14, 9.5]], { closed: true, fill: L.beard, w: w * 0.85, seed: sd + 7 });
    }
    if (L.stache) IB.ink(ctx, [[15, 5.5], [21, 4], [25.5, 6], [23, 8.5], [17, 8.5], [14, 7.5]], { closed: true, fill: L.stache, w: w * 0.85, seed: sd + 8 });
    const face = P.face || L.face || {}, open = face.eye !== 'closed';
    if (open && (P.side != null || P.lid)) eyeOver(ctx, P, L, w, sd + 10);
    if (L.specs) {   // square frames over the eye, an arm back to the ear
      IB.ink(ctx, [[5.5, -10], [19.5, -10], [19.5, 1.5], [5.5, 1.5]], { closed: true, smooth: false, w: w * 0.85, seed: sd + 14 });
      IB.ink(ctx, [[5.5, -6], [-8, -3]], { w: w * 0.75, seed: sd + 15 });
    }
    if (P.cheeks) {   // a mouthful held in: the cheek bulged out over the jaw, the lips pursed
      IB.oval(ctx, 14, 8, 10.5, 9, { fill: L.skin, w: 0, n: 12, seed: sd + 16 });
      IB.ink(ctx, IB.ellipse(14, 8, 10.5, 9, 12, -0.7, 2.2), { w, seed: sd + 17 });
      IB.ink(ctx, [[24, 6], [26.5, 9], [24, 12]], { w: w * 0.9, seed: sd + 18 });
    }
    ctx.restore();
  };

  /* friend(ctx, pose, look, only) — one of IB.FRIENDS (or a look built from one) drawn by IB.figure with what it wears, and a spit-take's spray when pose.spray is set. only as IB.figure ('far' | 'near'). Returns what IB.figure returns. */
  IB.friend = (ctx, pose, look, only) => {
    const j = IB.figure(ctx, pose, { ...look, wear }, only);
    if (pose.spray != null && only !== 'far') IB.spitSpray(ctx, IB.friendFace(pose, look, [24, 12]), look.dir || 1, { k: pose.spray, s: look.h / 340, seed: (look.seed || 1) + 900 });
    return j;
  };

  /* friendPose(look, at, spec) — a pose for a person on `at` = [x, floor] from a spec in units of h, facing look.dir. hip [dx, dy] off the standing hip (+dy lower); with spec.seat (the seat's top, h units above the floor) the hip sits on that seat instead and dy moves it from there. lean, nod, feet and hands far side first. A foot [dx, up, pitch] is planted dx forward of x and `up` above the floor; a hand [dx, up] is that point off [x, floor]; a foot { a, l, pitch } or a hand { a, l } is reach from the hip root or shoulder (IB.posed). The look's stoop is added to the lean, half of it taken off the nod. Everything else (hand, face, knee, elbow, side, lid, cheeks, spray) passes through. */
  IB.friendPose = (look, [x, floor], sp = {}) => {
    const F = IB.FIG, h = look.h, d = look.dir || 1, st = look.stoop || 0, AY = floor - F.ankle * h, hp = sp.hip || [0, 0];
    const HY = sp.seat != null ? floor - (sp.seat + 0.05) * h : floor - (F.ankle + F.shin + F.thigh) * h + 0.004 * h;
    const foot = (f) => (Array.isArray(f) ? [x + f[0] * h * d, AY - f[1] * h, f[2] || 0] : f), hand = (w) => (Array.isArray(w) ? [x + w[0] * h * d, floor - w[1] * h] : w);
    return IB.posed(look, { ...sp, lean: (sp.lean || 0) + st, nod: (sp.nod || 0) - st * 0.5, hip: [x + hp[0] * h * d, HY + hp[1] * h], feet: (sp.feet || [[0.04, 0], [-0.036, 0]]).map(foot), hands: (sp.hands || [[0.03, 0.5], [-0.012, 0.5]]).map(hand) });
  };
  /* friendHeadAt(pose, look) — where IB.friend will draw the head's centre for this pose (the rig's own sum), to frame a close-up on it. */
  IB.friendHeadAt = (pose, look) => {
    const F = IB.FIG, h = look.h, d = look.dir || 1, lean = pose.lean || 0, u = F.torso + F.neck + ((look.headK || 1) - 1) * F.head * 0.8, f = 0.016 + (pose.nod || 0) * 0.03;
    return [pose.hip[0] + Math.sin(lean) * d * u * h + Math.cos(lean) * d * f * h, pose.hip[1] - Math.cos(lean) * u * h + Math.sin(lean) * f * h];
  };
  /* friendFace(pose, look, pt) — a point of the face in stage px: pt in head units (the profile's radius is 21, facing forward: eye [12, -4], mouth [16, 11], chin [14, 19], brow [14, -12]), turned with the head as the rig turns it (prev included). For a cup at the lips, a hand on the brow, a spray from the mouth. */
  IB.friendFace = (pose, look, pt) => toWorld(headOf(pose, look), pt);
  /* friendEye(ctx, pose, look, opts) — the eye alone where IB.friend would draw it: a white with an ink pupil (pose.side shifts it) and a paper glint, for a dark room where only eyes show (draw it after the darkness). opts.r scales it (1.25: a little larger than the rig's, so it carries in the dark); a closed eye (pose.face.eye 'closed') draws nothing. */
  IB.friendEye = (ctx, pose, look, o = {}) => {
    const { r = 1.25 } = o, face = pose.face || look.face || {};
    if (face.eye === 'closed') return;
    const H = headOf(pose, look), side = pose.side || 0, wide = face.eye === 'wide' ? 1.25 : 1, lw = IB.figLine(look.h);
    ctx.save(); ctx.translate(...toWorld(H, [12, -4])); ctx.rotate(H.ang); ctx.scale(H.s * H.d, H.s);
    IB.oval(ctx, 0, 0, 4.8 * r * wide, 4.2 * r * wide, { fill: C.paper, w: lw / H.s * 0.4, color: C.paper, n: 10, seed: (look.seed || 1) + 950 });
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(side * 2.4 * r, 0.3, 2.2 * r, 0, 7); ctx.fill();
    ctx.restore();
  };
  /* friendSilhouette(look) — the same look in solid ink, every fill and the face gone: a figure backlit in a lit doorway of a dark room (draw it after IB.roomDark so it shows only against the light). */
  IB.friendSilhouette = (look) => ({ ...look, skin: C.ink, top: C.ink, bottom: C.ink, shoe: C.ink, hairColor: C.ink, hat: C.ink, fringe: look.fringe && C.ink, stache: look.stache && C.ink, beard: look.beard && C.ink, specs: false, hoops: false, face: { eye: 'closed', mouth: 'flat' } });
  /* spitSpray(ctx, mouth, dir, opts) — a spit-take leaving the mouth at `mouth` toward dir: k 0 a tight jet of drops just off the lips, 1 a fan thrown out and down 1.8 times as far, 2 the fan breaking up into separate drops and falling; drawn on twos, a new seed each drawing. fill is the drink (default sky: water; charcoal for coffee), s scales it (1 for h 340). */
  IB.spitSpray = (ctx, [x, y], dir = 1, o = {}) => {
    const { k = 0, s = 1, fill = C.sky, seed = 1500 } = o, r = MG.rng(seed + k * 31), reach = [70, 130, 175][Math.min(2, k)] * s, spread = [0.18, 0.42, 0.55][Math.min(2, k)], fall = [0, 18, 60][Math.min(2, k)] * s;
    ctx.save();
    const n = [6, 10, 9][Math.min(2, k)];
    for (let i = 0; i < n; i++) {
      const a = (r() - 0.35) * spread * 2 + 0.12, d = reach * (0.35 + 0.65 * r()), px = x + Math.cos(a) * d * dir, py = y + Math.sin(a) * d + fall * (d / reach) * (d / reach), rr = (k === 2 ? 5 : 4 + r() * 4) * s;
      IB.oval(ctx, px, py, rr * 1.15, rr, { fill, w: 2 * Math.sqrt(s), n: 8, seed: seed + k * 31 + i });
    }
    if (k < 2) for (let i = 0; i < 3; i++) { const a = (i - 1) * spread * 0.7 + 0.1, d0 = 14 * s, d1 = reach * (k ? 0.95 : 0.8); IB.ink(ctx, [[x + Math.cos(a) * d0 * dir, y + Math.sin(a) * d0], [x + Math.cos(a) * d1 * dir, y + Math.sin(a) * d1 + fall * 0.6]], { w: 2.4 * Math.sqrt(s), seed: seed + 60 + k * 7 + i }); }   // the jet's streaks
    ctx.restore();
  };

  /* ---------- poses ---------- */
  /* POSE — held specs for IB.friendPose. Seated ones carry `seat` (h units: 0.25 a deep sofa or an armchair, 0.31 a dining chair, 0.47 a bar stool); a scene can give its own seat height in their place.
       stand      feet together, arms hanging
       sofa       sunk in a deep seat, the knees up, the feet out ahead, the hands on the thighs
       sofaMug    the same with a mug held at the chest in both hands (hang the cup on the near hand)
       stool      perched on a bar stool, the near foot up on its rail, the far one down, the hands on the knees
       chair      upright on a dining chair, the hands forward on the table's edge
       gossip     leaning in from the hips, the near hand cupped beside the mouth, the eyes to the side
       listen     leaning in the other way, the ear first, the eyes wide
       reach      sat forward with the near arm out low and level to a table, the hand open (the scene aims it with hands[1])
       crouch     squatting low behind something, hands on the knees, eyes up
       cheer      jumped-out arms up in a V, the hands open, the mouth open (the landing of MOVE.surprise)
       hideHands  stood very straight, both hands behind the back, a fixed smile: nothing to see here
       fanUp / fanDown  on tiptoe fanning something overhead with a tray in the near hand (alternate them on twos)
       heave      both hands up on a window sash, pushing up, the body under it
       stir       at a hob, the near hand stirring low in front, the far one on the pan's handle
       floorSit   sat on the floor, the knees drawn up, the hands on them
       armsFolded stood with the forearms folded across the chest, a level look
       teapot     a party mime of a teapot: the far hand on the hip (the handle), the near arm crooked out in front with the hand up (the spout), the knees a little bent, a proud grin
       teapotPour the same mime tipped over the spout to pour: the body down past level, the back leg up for balance, the eyes shut and the mouth open on the glug
       shout      a guess flung at a mimer: leaning in from the hips, the near hand thrown out open, the mouth wide
       slump      the air gone out: the shoulders and the head down, the arms hanging, a frown
       laughBack  a laugh that throws the head back: leaning back, the eyes shut, the mouth wide, the near hand on the belly
       perch      sat up on something high (a washer's top: give the scene's seat), the legs dangling, the hands on its edge either side
       carry      stood holding a basket at the belly in both hands (hang the basket 0.09 h below the hands)
       shieldHead hunched against sudden rain, both hands flat on top of the head, the eyes screwed shut
       lounge     sat on the floor leaning back on both hands behind, the legs out long, the face up to the sun */
  const STAND = { hip: [0, 0], feet: [[0.04, 0], [-0.036, 0]], hands: [[0.03, 0.5], [-0.012, 0.5]] };
  const SOFA_FEET = [[0.33, 0, -0.1], [0.27, 0, -0.1]];
  IB.friend.POSE = {
    stand: STAND,
    sofa: { seat: 0.25, hip: [0, 0], lean: -0.1, nod: 0.06, feet: SOFA_FEET, hands: [[0.2, 0.34], [0.17, 0.35]], hand: ['relax', 'relax'] },
    sofaMug: { seat: 0.25, hip: [0, 0], lean: -0.04, nod: 0.06, feet: SOFA_FEET, hands: [[0.15, 0.47], [0.13, 0.46]], hand: ['grip', 'grip'] },
    stool: { seat: 0.47, hip: [0, 0], lean: 0.08, feet: [[0.17, 0, 0], [0.1, 0.17, 0.2]], hands: [[0.18, 0.53], [0.15, 0.54]], hand: ['relax', 'relax'] },
    chair: { seat: 0.31, hip: [0, 0], lean: 0.1, feet: [[0.25, 0, 0], [0.2, 0, 0]], hands: [[0.24, 0.47], [0.22, 0.47]], hand: ['relax', 'relax'] },
    gossip: { hip: [0.02, 0.01], lean: 0.3, nod: -0.1, feet: [[0.07, 0], [-0.06, 0, 0.15]], hands: [[0.05, 0.47], { a: -0.5, l: 0.1 }], hand: ['relax', 'open'], side: 0.8, face: { eye: 'dot', mouth: 'smile', brow: 0.6 } },
    listen: { hip: [0.02, 0.01], lean: 0.22, nod: 0.18, feet: [[0.07, 0], [-0.06, 0, 0.15]], hands: [[0.05, 0.48], [0.02, 0.49]], side: 1, face: { eye: 'wide', mouth: 'open', brow: 0.8 } },
    reach: { seat: 0.25, hip: [0.03, -0.01], lean: 0.42, nod: 0.12, feet: SOFA_FEET, hands: [[0.2, 0.36], { a: 0.32, l: 0.285 }], hand: ['relax', 'open'], face: { eye: 'dot', mouth: 'flat', brow: -0.8 } },
    crouch: { hip: [-0.04, 0.24], lean: 0.42, nod: -0.3, feet: [[0.1, 0, 0], [-0.04, 0.02, 0.5]], hands: [[0.16, 0.32], [0.14, 0.3]], hand: ['relax', 'relax'], side: 0.7, face: { eye: 'wide', mouth: 'smile', brow: 0.4 } },
    cheer: { hip: [0, -0.01], lean: -0.1, nod: -0.12, feet: [[0.08, 0], [-0.07, 0]], hands: [{ a: -1.95, l: 0.27 }, { a: -1.25, l: 0.27 }], hand: ['open', 'open'], face: { eye: 'wide', mouth: 'open', brow: 1 } },
    hideHands: { hip: [0, -0.004], lean: -0.04, nod: -0.04, feet: [[0.03, 0], [-0.03, 0]], hands: [[-0.08, 0.47], [-0.1, 0.46]], hand: ['relax', 'relax'], face: { eye: 'dot', mouth: 'smile', brow: 1 } },
    fanUp: { hip: [0, -0.03], lean: -0.06, nod: -0.4, feet: [[0.06, 0.03, 0.55], [-0.05, 0.03, 0.55]], hands: [[0.06, 0.52], { a: -1.75, l: 0.285 }], hand: ['relax', 'grip'], face: { eye: 'closed', mouth: 'open', brow: -1 } },
    fanDown: { hip: [0, -0.03], lean: -0.02, nod: -0.36, feet: [[0.06, 0.03, 0.55], [-0.05, 0.03, 0.55]], hands: [[0.06, 0.52], { a: -1.15, l: 0.285 }], hand: ['relax', 'grip'], face: { eye: 'closed', mouth: 'open', brow: -1 } },
    heave: { hip: [0.0, 0.02], lean: 0.04, nod: -0.3, feet: [[0.08, 0], [-0.08, 0, 0.3]], hands: [{ a: -1.35, l: 0.27 }, { a: -1.2, l: 0.27 }], hand: ['grip', 'grip'], face: { eye: 'closed', mouth: 'frown', brow: -1 } },
    stir: { hip: [0, 0], lean: 0.1, nod: 0.3, feet: [[0.05, 0], [-0.05, 0]], hands: [{ a: 0.55, l: 0.27 }, { a: 0.75, l: 0.22 }], hand: ['grip', 'grip'], face: { eye: 'dot', mouth: 'smile' } },
    floorSit: { seat: 0.03, hip: [0, 0], lean: 0.14, nod: 0.06, feet: [[0.3, 0, -0.15], [0.25, 0, -0.15]], hands: [[0.2, 0.3], [0.18, 0.29]], hand: ['relax', 'relax'] },
    armsFolded: { hip: [0, 0], lean: -0.03, nod: 0.02, feet: [[0.05, 0], [-0.04, 0]], hands: [[0.11, 0.62], [0.12, 0.6]], hand: ['relax', 'relax'], face: { eye: 'dot', mouth: 'flat', brow: 0 } },
    teapot: { hip: [0, 0.02], lean: 0.04, nod: -0.08, feet: [[0.08, 0], [-0.07, 0]], hands: [[0.2, 0.75], [-0.07, 0.6]], hand: ['relax', 'relax'], face: { eye: 'dot', mouth: 'smile', brow: 1 } },
    teapotPour: { hip: [-0.05, 0.03], lean: 0.95, nod: 0.15, feet: [[0.07, 0], [-0.26, 0.2, 1.2]], hands: [{ a: 1.15, l: 0.24 }, [-0.16, 0.6]], hand: ['relax', 'relax'], face: { eye: 'closed', mouth: 'open', brow: 0.6 } },
    shout: { hip: [0.02, 0.01], lean: 0.26, nod: -0.12, feet: [[0.08, 0], [-0.07, 0, 0.3]], hands: [[0.04, 0.48], { a: -0.45, l: 0.27 }], hand: ['relax', 'open'], face: { eye: 'wide', mouth: 'open', brow: 1 } },
    slump: { hip: [0, 0.012], lean: 0.16, nod: 0.36, feet: [[0.04, 0], [-0.036, 0]], hands: [[0.05, 0.44], [0.03, 0.45]], hand: ['relax', 'relax'], face: { eye: 'dot', mouth: 'frown', brow: -0.6 } },
    laughBack: { hip: [0.01, 0], lean: -0.12, nod: -0.34, feet: [[0.06, 0], [-0.05, 0]], hands: [[0.03, 0.5], [0.1, 0.5]], hand: ['relax', 'open'], face: { eye: 'closed', mouth: 'open', brow: 0.8 } },
    perch: { seat: 0.66, hip: [0, 0], lean: 0.02, feet: [[0.14, 0.17, 0.5], [0.1, 0.2, 0.6]], hands: [[-0.02, 0.66], [0.06, 0.66]], hand: ['relax', 'relax'] },
    carry: { hip: [0, 0], lean: -0.04, nod: 0.06, feet: [[0.04, 0], [-0.036, 0]], hands: [[0.13, 0.5], [0.12, 0.49]], hand: ['grip', 'grip'] },
    shieldHead: { hip: [0, 0.03], lean: 0.32, nod: 0.3, feet: [[0.07, 0], [-0.06, 0, 0.2]], hands: [{ a: -1.2, l: 0.2 }, { a: -1.55, l: 0.19 }], hand: ['open', 'open'], face: { eye: 'closed', mouth: 'frown', brow: -1 } },
    lounge: { seat: 0.03, hip: [0, 0], lean: -0.42, nod: -0.06, feet: [[0.44, 0, -0.5], [0.4, 0.02, -0.5]], hands: [[-0.16, 0.03], [-0.14, 0.03]], hand: ['relax', 'relax'], face: { eye: 'closed', mouth: 'smile', brow: 0.4 } },
  };
  const P = IB.friend.POSE, face = (s, f) => ({ ...s, face: f });
  /* MOVE — acting as [frame, spec] tables from each move's first drawing (on twos), placed with IB.play and read with IB.held. Moves done standing start from STAND; a scene can spread its own seat or feet over each row.
       doubleTake  a look with nothing (neutral), back to what he was doing (nod down), then the head thrown back up past where it settles with the eyes wide and the brows up (frame 10), settling a drawing later, held.
       spitTake    a sip with the head tipped back (the cup at the lips: hang IB's cup on the near hand), the eyes go wide over the cup and the cheeks fill (6), held four frames, then the head and body jerk forward and the spray leaves on three drawings (12, 14, 16: spray 0, 1, 2), then the cough: bent, the far hand to the chest.
       slowClap    hands apart at the chest, together, apart: three claps on threes-and-a-hold (the claps land on frames 6, 18, 30), a flat face.
       facepalm    the near hand up in two drawings to the brow; the head drops into it on the hit (6) past where it rests (nod 0.42), settles, held; the eyes shut.
       surprise    crouched low behind cover (0), up off the floor in one stretched drawing (4), the top of the jump past the cheer with the arms flung wide (6), landed into the cheer (8), held.
       highFive    one side of a high five: the near hand drawn back (0), up (2), the slap (4: open, past the meeting point) and the bounce back (6). Use IB.highFive for the two poses that meet.
       boil        a party mime of a kettle coming to the boil, one hop of a cycle: squatted with both hands fluttering over the head (0), up off the floor stretched (2), the top with the knees tucked and the fingers spread the other way (4), landed into the squat (6); the mouth open on a whistle throughout. Place it every 8 frames for a run of hops. */
  IB.friend.MOVE = {
    doubleTake: [
      [0, face({ ...STAND, nod: 0.05 }, { eye: 'dot', mouth: 'smile' })],
      [4, face({ ...STAND, nod: 0.38, lean: 0.03 }, { eye: 'dot', mouth: 'smile' })],
      [8, face({ ...STAND, nod: 0.2, lean: 0.02 }, { eye: 'wide', mouth: 'flat', brow: 0.6 })],
      [10, face({ ...STAND, nod: -0.24, lean: -0.1, hands: [[0.03, 0.5], [0.0, 0.53]] }, { eye: 'wide', mouth: 'open', brow: 1 })],
      [12, face({ ...STAND, nod: -0.14, lean: -0.06, hands: [[0.03, 0.5], [0.0, 0.52]] }, { eye: 'wide', mouth: 'open', brow: 1 })],
    ],
    spitTake: [
      [0, face({ ...STAND, nod: -0.12, lean: -0.06, hands: [[0.03, 0.5], { a: -0.4, l: 0.17 }], hand: ['relax', 'grip'] }, { eye: 'closed', mouth: 'flat' })],
      [4, face({ ...STAND, nod: -0.22, lean: -0.08, hands: [[0.03, 0.5], { a: -0.55, l: 0.16 }], hand: ['relax', 'grip'] }, { eye: 'closed', mouth: 'flat' })],
      [6, { ...face({ ...STAND, nod: -0.2, lean: -0.08, hands: [[0.03, 0.5], { a: -0.55, l: 0.16 }], hand: ['relax', 'grip'] }, { eye: 'wide', mouth: 'flat', brow: 1 }), cheeks: true }],
      [12, { ...face({ ...STAND, hip: [0.01, 0.01], nod: 0.12, lean: 0.24, hands: [[0.03, 0.5], { a: 0.3, l: 0.2 }], hand: ['relax', 'grip'] }, { eye: 'closed', mouth: 'open', brow: -1 }), spray: 0 }],
      [14, { ...face({ ...STAND, hip: [0.02, 0.015], nod: 0.18, lean: 0.32, hands: [[0.03, 0.5], { a: 0.45, l: 0.2 }], hand: ['relax', 'grip'] }, { eye: 'closed', mouth: 'open', brow: -1 }), spray: 1 }],
      [16, { ...face({ ...STAND, hip: [0.02, 0.015], nod: 0.14, lean: 0.3, hands: [[0.03, 0.5], { a: 0.5, l: 0.2 }], hand: ['relax', 'grip'] }, { eye: 'wide', mouth: 'open', brow: -1 }), spray: 2 }],
      [18, face({ ...STAND, hip: [0.02, 0.02], nod: 0.24, lean: 0.36, hands: [{ a: -0.2, l: 0.12 }, { a: 0.6, l: 0.2 }], hand: ['open', 'grip'] }, { eye: 'closed', mouth: 'open', brow: -1 })],
      [24, face({ ...STAND, hip: [0.02, 0.016], nod: 0.16, lean: 0.3, hands: [{ a: -0.2, l: 0.12 }, { a: 0.6, l: 0.2 }], hand: ['open', 'grip'] }, { eye: 'closed', mouth: 'frown', brow: -1 })],
    ],
    slowClap: [
      [0, face({ ...STAND, hands: [{ a: 0.0, l: 0.2 }, { a: -0.5, l: 0.2 }], hand: ['open', 'open'] }, { eye: 'dot', mouth: 'flat', brow: -0.4 })],
      [6, face({ ...STAND, hands: [{ a: -0.25, l: 0.2 }, { a: -0.25, l: 0.2 }], hand: ['open', 'open'] }, { eye: 'dot', mouth: 'flat', brow: -0.4 })],
      [9, face({ ...STAND, hands: [{ a: 0.0, l: 0.2 }, { a: -0.5, l: 0.2 }], hand: ['open', 'open'] }, { eye: 'dot', mouth: 'flat', brow: -0.4 })],
      [18, face({ ...STAND, hands: [{ a: -0.25, l: 0.2 }, { a: -0.25, l: 0.2 }], hand: ['open', 'open'] }, { eye: 'dot', mouth: 'flat', brow: -0.4 })],
      [21, face({ ...STAND, hands: [{ a: 0.0, l: 0.2 }, { a: -0.5, l: 0.2 }], hand: ['open', 'open'] }, { eye: 'dot', mouth: 'flat', brow: -0.4 })],
      [30, face({ ...STAND, hands: [{ a: -0.25, l: 0.2 }, { a: -0.25, l: 0.2 }], hand: ['open', 'open'] }, { eye: 'dot', mouth: 'flat', brow: -0.4 })],
      [33, face({ ...STAND, hands: [{ a: 0.0, l: 0.2 }, { a: -0.5, l: 0.2 }], hand: ['open', 'open'] }, { eye: 'dot', mouth: 'flat', brow: -0.4 })],
    ],
    facepalm: [
      [0, face({ ...STAND }, { eye: 'dot', mouth: 'flat' })],
      [2, face({ ...STAND, hands: [[0.03, 0.5], { a: -0.2, l: 0.17 }], hand: ['relax', 'open'] }, { eye: 'dot', mouth: 'flat', brow: -0.5 })],
      [4, face({ ...STAND, nod: 0.08, hands: [[0.03, 0.5], { a: -1.05, l: 0.15 }], hand: ['relax', 'open'] }, { eye: 'closed', mouth: 'flat', brow: -0.8 })],
      [6, face({ ...STAND, nod: 0.42, lean: 0.06, hands: [[0.03, 0.5], { a: -0.78, l: 0.155 }], hand: ['relax', 'open'] }, { eye: 'closed', mouth: 'frown', brow: -1 })],
      [8, face({ ...STAND, nod: 0.34, lean: 0.05, hands: [[0.03, 0.5], { a: -0.85, l: 0.155 }], hand: ['relax', 'open'] }, { eye: 'closed', mouth: 'frown', brow: -1 })],
    ],
    surprise: [
      [0, P.crouch],
      [4, face({ hip: [0, -0.12], lean: -0.06, nod: -0.1, feet: [[0.05, 0.1, 0.6], [-0.05, 0.08, 0.7]], hands: [{ a: -1.4, l: 0.25 }, { a: -1.0, l: 0.25 }], hand: ['open', 'open'] }, { eye: 'wide', mouth: 'open', brow: 1 })],
      [6, face({ hip: [0, -0.16], lean: -0.16, nod: -0.2, feet: [[0.1, 0.1, 0.3], [-0.09, 0.12, 0.4]], hands: [{ a: -2.25, l: 0.285 }, { a: -0.95, l: 0.285 }], hand: ['open', 'open'] }, { eye: 'wide', mouth: 'open', brow: 1 })],
      [8, { ...P.cheer, hip: [0, 0.03], lean: -0.06 }],
      [10, P.cheer],
    ],
    highFive: [
      [0, face({ ...STAND, lean: -0.04, feet: [[0.06, 0], [-0.06, 0]], hands: [[0.03, 0.5], { a: -2.2, l: 0.2 }], hand: ['relax', 'open'] }, { eye: 'dot', mouth: 'smile', brow: 0.6 })],
      [2, face({ ...STAND, lean: 0.04, feet: [[0.06, 0], [-0.06, 0]], hands: [[0.03, 0.5], { a: -1.6, l: 0.27 }], hand: ['relax', 'open'] }, { eye: 'dot', mouth: 'open', brow: 0.8 })],
      [4, face({ ...STAND, lean: 0.12, feet: [[0.06, 0], [-0.06, 0]], hands: [[0.03, 0.5], { a: -1.15, l: 0.285 }], hand: ['relax', 'open'] }, { eye: 'closed', mouth: 'open', brow: 1 })],
      [6, face({ ...STAND, lean: 0.06, feet: [[0.06, 0], [-0.06, 0]], hands: [[0.03, 0.5], { a: -1.4, l: 0.27 }], hand: ['relax', 'open'] }, { eye: 'closed', mouth: 'smile', brow: 0.8 })],
    ],
    boil: [
      [0, face({ hip: [0, 0.08], lean: 0.14, nod: -0.06, feet: [[0.07, 0], [-0.07, 0]], hands: [{ a: -1.3, l: 0.26 }, { a: -2.05, l: 0.25 }], hand: ['open', 'open'] }, { eye: 'closed', mouth: 'open', brow: 1 })],
      [2, face({ hip: [0, -0.07], lean: -0.04, nod: -0.16, feet: [[0.04, 0.07, 0.9], [-0.05, 0.09, 1.0]], hands: [{ a: -1.3, l: 0.285 }, { a: -2.0, l: 0.285 }], hand: ['open', 'open'] }, { eye: 'wide', mouth: 'open', brow: 1 })],
      [4, face({ hip: [0, -0.1], lean: 0.02, nod: -0.1, feet: [[0.08, 0.14, 0.4], [-0.04, 0.16, 0.5]], hands: [{ a: -1.15, l: 0.26 }, { a: -2.2, l: 0.25 }], hand: ['open', 'open'] }, { eye: 'wide', mouth: 'open', brow: 1 })],
      [6, face({ hip: [0, 0.06], lean: 0.12, nod: -0.04, feet: [[0.07, 0], [-0.07, 0]], hands: [{ a: -1.4, l: 0.26 }, { a: -2.05, l: 0.25 }], hand: ['open', 'open'] }, { eye: 'closed', mouth: 'open', brow: 1 })],
    ],
  };

  /* highFive(la, lb, at, k) — the two poses of a high five between look a (facing right, on the left) and look b (facing left), centred on `at` = [x, floor], their hips `gap` x (ha + hb) / 2 apart (0.5). Both near hands meet open at a point above the middle at the shorter one's reach: k 'wind' (hands back over the shoulders), 'meet' (palms together: the drawing for the burst), 'past' (a drawing after the hit, the hands driven a little through and the bodies leaning in), 'down' (hands coming down, smiling). Returns [poseA, poseB, meet], meet being where the palms touch, for IB.burst. */
  IB.highFive = (la, lb, [x, floor], k = 'meet', o = {}) => {
    const { gap = 0.5 } = o, A = { ...la, dir: 1 }, B = { ...lb, dir: -1 }, sep = (gap * (la.h + lb.h)) / 2, xa = x - sep / 2, xb = x + sep / 2;
    const lean = { wind: -0.08, meet: 0.08, past: 0.14, down: 0.02 }[k] || 0.08;
    const base = (look, xs) => IB.friendPose(look, [xs, floor], { lean, feet: [[0.07, 0], [-0.07, 0, k === 'past' ? 0.3 : 0]], hands: [[0.03, 0.5], [0, 0.5]], hand: ['relax', 'open'], face: k === 'wind' ? { eye: 'dot', mouth: 'smile', brow: 0.6 } : { eye: 'closed', mouth: 'open', brow: 1 } });
    const pa = base(A, xa), pb = base(B, xb), ja = IB.joints(pa, A), jb = IB.joints(pb, B), up = Math.min(ja.arm, jb.arm) * 0.96;
    const meet = [x, Math.max(ja.sh[1], jb.sh[1]) - Math.sqrt(Math.max(0, up * up - (sep / 2) * (sep / 2)))];
    const aim = (p, j, d, q) => { const dx = q[0] - j.sh[0], dy = q[1] - j.sh[1], L = Math.hypot(dx, dy) || 1, l = Math.min(L, j.arm * 0.97); return [j.sh[0] + (dx / L) * l, j.sh[1] + (dy / L) * l]; };
    if (k === 'wind') { pa.hands[1] = IB.polar(ja.sh, -PI / 2 - 0.65, 0.2 * A.h); pb.hands[1] = IB.polar(jb.sh, -PI / 2 + 0.65, 0.2 * B.h); }
    else if (k === 'down') { pa.hands[1] = IB.polar(ja.sh, -0.3, 0.2 * A.h); pb.hands[1] = IB.polar(jb.sh, PI + 0.3, 0.2 * B.h); pa.face = pb.face = { eye: 'closed', mouth: 'smile', brow: 0.6 }; }
    else { const through = k === 'past' ? 10 : 0; pa.hands[1] = aim(pa, ja, 1, [meet[0] + through, meet[1] + through * 0.4]); pb.hands[1] = aim(pb, jb, -1, [meet[0] - through, meet[1] + through * 0.4]); }
    return [pa, pb, meet];
  };

  /* groupHug(looks, at, k) — a row of friends folding into one hug, centred on `at` = [x, floor]: the left half face right and the right half face left (an odd middle one faces right), hips `gap` x h apart (0.3), every one leaning in toward the middle, each near hand on the back of the next one in, the far hand on the shoulder of the next one out (the outermost keep theirs at their sides). k: 'open' (arms out, not yet touching), 'squeeze' (the lean past its rest: the overshoot drawing), 'hold'. Returns [{ pose, look }] in draw order: outside in from both ends, so the middle ones are drawn last and each near arm lies over the one it holds. Draw each with IB.friend. */
  IB.groupHug = (looks, [x, floor], k = 'hold', o = {}) => {
    const { gap = 0.3 } = o, n = looks.length, mid = (n - 1) / 2, hAvg = looks.reduce((s, l) => s + l.h, 0) / n;
    const lean = { open: 0.12, squeeze: 0.34, hold: 0.28 }[k] || 0.28;
    const placed = looks.map((l, i) => { const dir = i < mid || (n % 2 && i === mid) ? 1 : -1, look = { ...l, dir }, xs = x + (i - mid) * gap * hAvg; return { look, xs, i, dir }; });
    placed.forEach((q) => { q.pose = IB.friendPose(q.look, [q.xs, floor], { lean: q.i === mid ? 0.1 : lean, nod: 0.2, feet: [[0.05, 0], [-0.08, 0, 0.2]], hands: [[0.03, 0.5], [0, 0.5]], hand: ['open', 'open'], face: k === 'open' ? { eye: 'dot', mouth: 'open', brow: 0.8 } : { eye: 'closed', mouth: 'smile', brow: 0.6 } }); });
    placed.forEach((q) => {
      const j = IB.joints(q.pose, q.look), inner = placed[q.i + q.dir], outer = placed[q.i - q.dir];
      const to = (pt, kk) => { const dx = pt[0] - j.sh[0], dy = pt[1] - j.sh[1], L = Math.hypot(dx, dy) || 1, l = Math.min(L * kk, j.arm * 0.96); return [j.sh[0] + (dx / L) * l, j.sh[1] + (dy / L) * l]; };
      const reachK = k === 'open' ? 0.75 : 1;
      if (inner) { const ij = IB.joints(inner.pose, inner.look); q.pose.hands[1] = to([ij.sh[0] + q.dir * 0.05 * inner.look.h, ij.sh[1] + 0.08 * inner.look.h], reachK); }
      if (outer) { const oj = IB.joints(outer.pose, outer.look); q.pose.hands[0] = to([oj.sh[0] - q.dir * 0.02 * outer.look.h, oj.sh[1] + 0.03 * outer.look.h], reachK); }
    });
    const order = placed.slice().sort((a, b) => Math.abs(b.i - mid) - Math.abs(a.i - mid));
    return order.map((q) => ({ pose: q.pose, look: q.look }));
  };
})(window);
