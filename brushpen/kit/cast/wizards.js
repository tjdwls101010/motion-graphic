/* cast/wizards.js — the pupils and teachers of a school for young witches and wizards, drawn on the side-view rig (IB.figure) in a newly designed uniform: a plain robe over trousers, its hood and the band down its front and round its hem in the wearer's own palette colour (the only colour a pupil carries), and for a teacher a long robe of one colour and a soft pointed hat that flops back. Nothing here is from any book or film: no house colours, crests, scars or glasses. Also here: classmates of their own heights with hair the rig does not have (a knitted cap, puffs, a ginger bob, a plait, spiky and cropped hair), a bearded second teacher in a brimmed hat, a hat off its head (IB.wizardHat), how a wand sits in a fist, a face blackened by a spell gone off in it, the poses of wand work as numbers (IB.wizardPose), a rider on a broom (IB.rideOn), and their named moves (IB.wizard.MOVE). Needs ink.js, marks.js, figure.js and props/magic.js; adds to the global IB. */
(function (g) {
  const MG = g.MG, IB = g.IB, C = IB.C, PI = Math.PI;

  /* WIZARDS — looks for IB.wizard: the rig's look (IB.figure) plus robe (its colour), trim (front band, hem band and, unless lining says otherwise, the hood's lining), hat ('point' for a teacher), hatFill. Pupils are children: h 0.74 of the teacher beside them with headK 1.25 (STYLE.md "아이"). Use as { ...IB.WIZARDS.hero, h, dir, seed }. */
  IB.WIZARDS = {
    teacher: { skin: C.skin[0], top: C.lavender, topKind: 'long', bottom: C.ink, shoe: C.ink, hair: 'bun', hairColor: '#8a8a8a', robe: C.lavender, trim: C.paper, lining: C.charcoal, robeLen: 1, hat: 'point', hatFill: C.lavender },
    master: { skin: C.skin[3], top: C.sky, topKind: 'long', bottom: C.ink, shoe: C.ink, hair: 'short', hairColor: '#8a8a8a', robe: C.sky, trim: C.paper, lining: C.charcoal, robeLen: 1, hat: 'point', hatFill: C.sky },
    hero: { skin: C.skin[1], top: C.charcoal, topKind: 'long', bottom: C.ink, shoe: C.paper, hair: 'pony', headK: 1.25, robe: C.charcoal, trim: C.yellow },
    friend: { skin: C.skin[4], top: C.charcoal, topKind: 'long', bottom: C.ink, shoe: C.paper, hair: 'curly', headK: 1.25, robe: C.charcoal, trim: C.mint },
    swot: { skin: C.skin[2], top: C.charcoal, topKind: 'long', bottom: C.ink, shoe: C.paper, hair: 'bun', headK: 1.25, robe: C.charcoal, trim: C.sky },
    rival: { skin: C.skin[3], top: C.charcoal, topKind: 'long', bottom: C.ink, shoe: C.paper, hair: 'short', headK: 1.25, robe: C.charcoal, trim: C.lavender },
    /* classmates, each with a hairdo (IB.wizard draws it over the rig's own hair: see HAIRDO below) and a height of their own (tall: x the pupil height a scene uses; IB.wizardLook applies it) */
    beanie: { skin: C.skin[2], top: C.charcoal, topKind: 'long', bottom: C.ink, shoe: C.paper, hair: 'bald', hairdo: 'knit', headK: 1.25, robe: C.charcoal, trim: C.mint, tall: 1.05 },
    puffs: { skin: C.skin[4], top: C.charcoal, topKind: 'long', bottom: C.ink, shoe: C.paper, hair: 'short', hairdo: 'puffs', headK: 1.27, robe: C.charcoal, trim: C.lavender, tall: 0.93 },
    bob: { skin: C.skin[0], top: C.charcoal, topKind: 'long', bottom: C.ink, shoe: C.paper, hair: 'bald', hairdo: 'bob', hairColor: C.mustard, freckles: true, headK: 1.25, robe: C.charcoal, trim: C.sky, tall: 0.97 },
    plait: { skin: C.skin[3], top: C.charcoal, topKind: 'long', bottom: C.ink, shoe: C.paper, hair: 'short', hairdo: 'plait', headK: 1.24, robe: C.charcoal, trim: C.mustard, tall: 1.0 },
    spiky: { skin: C.skin[1], top: C.charcoal, topKind: 'long', bottom: C.ink, shoe: C.paper, hair: 'bald', hairdo: 'spiky', hairColor: C.charcoal, headK: 1.2, robe: C.charcoal, trim: C.lavender, tall: 1.09 },
    crop: { skin: C.skin[4], top: C.charcoal, topKind: 'long', bottom: C.ink, shoe: C.paper, hair: 'bald', hairdo: 'crop', headK: 1.32, robe: C.charcoal, trim: C.sky, tall: 0.9 },
    /* a second teacher who looks nothing like the first: a tall, bald, bearded man in a mint robe and a soft wide-brimmed hat with a dent in its crown */
    warden: { skin: C.skin[4], top: C.mint, topKind: 'long', bottom: C.ink, shoe: C.ink, hair: 'bald', beard: '#8a8a8a', robe: C.mint, trim: C.paper, lining: C.charcoal, robeLen: 1, hat: 'brim', hatFill: C.mint, tall: 1.05 },
  };
  /* wizardLook(name, h, more) — a look from IB.WIZARDS at the scene's height h for its kind (a pupil's or a teacher's), scaled by that person's own `tall`, with `more` (dir, seed, ...) on top. */
  IB.wizardLook = (name, h, more = {}) => { const w = IB.WIZARDS[name]; return { ...w, h: h * (w.tall || 1), ...more }; };
  /* wizardNight(look) — the same pupil or teacher drawn for a night shot, where nothing is filled dark (STYLE.md liner and noir: the night is line-work, graphite and a few pale lights): robe, hood lining, trousers and dark shoes become the stage grey inside their ink outline and the skin paper-white, while the one pale colour each carries stays (a pupil's trim band, a teacher's hat), so a shot still tells them apart by that colour and the hair. */
  IB.wizardNight = (look) => ({ ...look, robe: C.bg, top: C.bg, bottom: C.bg, lining: C.bg, skin: C.paper, shoe: look.shoe === C.ink ? C.bg : look.shoe, hairColor: look.hairColor === C.charcoal ? C.ink : look.hairColor });
  /* wizardAim(spec, at, look, target, l, i) — the spec with its wand arm reaching l x h (0.28) from the shoulder straight at the stage point `target` and the wand pointing the same way, so a wand traces a star or follows something flying: the angle is solved from the shoulder IB.wizardPose gives the spec at `at`. i picks the arm (1 near, the default; 0 far: raised behind the head, so a face turned up toward what it aims at stays clear of the arm), the other keeps the spec's hand. */
  IB.wizardAim = (spec, at, look, target, l = 0.28, i = 1) => {
    const sh = IB.joints(IB.wizardPose(spec, at, look), look).sh, d = look.dir || 1, a = Math.atan2(target[1] - sh[1], (target[0] - sh[0]) * d);
    const hands = (spec.hands || [{ a: 1.42, l: 0.27 }, { a: 1.3, l: 0.27 }]).slice(), hand = (spec.hand || ['relax', 'grip']).slice();
    hands[i] = { a, l };
    hand[i] = 'grip'; if (i === 0) hand[1] = hand[1] === 'grip' ? 'relax' : hand[1];
    return { ...spec, hands, hand, wand: { ...(spec.wand || {}), i, a } };
  };

  /* the body frame of a pose: the point u x h up the spine and f x h forward of the hip */
  const frame = (pose, look) => {
    const h = look.h, d = look.dir || 1, lean = pose.lean || 0, sx = Math.sin(lean) * d, sy = -Math.cos(lean), fx = Math.cos(lean) * d, fy = Math.sin(lean);
    return (u, f) => [pose.hip[0] + sx * u * h + fx * f * h, pose.hip[1] + sy * u * h + fy * f * h];
  };
  /* headAt(pose, look) — the centre of the head IB.figure will draw for this pose, without drawing it: where a spell goes off in a face, where a close-up frames (the same sum as the rig's: up the spine, a larger head riding higher, a nod pushing it forward). */
  IB.headAt = (pose, look) => { const F = IB.FIG; return frame(pose, look)(F.torso + F.neck + ((look.headK || 1) - 1) * F.head * 0.8, 0.016 + (pose.nod || 0) * 0.03); };
  /* run draw() in the head's own units (radius 21, facing +x), turned exactly as IB.figure turns the head of this pose, including the one-drawing lag from pose.prev */
  const inHead = (ctx, j, pose, look, draw) => {
    const F = IB.FIG, h = look.h, d = look.dir || 1, prev = pose.prev, lean = pose.lean || 0;
    const ang = lean * 0.5 + (pose.nod || 0) + (prev ? ((prev.lean || 0) - lean) * 0.5 + ((prev.nod || 0) - (pose.nod || 0)) * 0.5 : 0), s = (F.head * h * (look.headK || 1)) / 21;
    ctx.save(); ctx.translate(j.headAt[0], j.headAt[1]); ctx.rotate(ang * d); ctx.scale(s * d, s);
    draw(s);
    ctx.restore();
  };

  /* wandGrip(pose, look) — where the fist of the hand that holds the wand is (pose.wand.i: 0 far, 1 near) and which way its wand points, solved with the rig's own IK so it matches the drawn arm: { grip, ang }. pose.wand.a is the wand's angle as the figure faces (0 forward, -π/2 up). */
  IB.wandGrip = (pose, look) => {
    const F = IB.FIG, h = look.h, d = look.dir || 1, w = pose.wand, i = w.i == null ? 1 : w.i, j = IB.joints(pose, look), el = (pose.elbow || [1, 1])[i];
    const [elbow, wrist] = IB.ik(j.sh, pose.hands[i], F.upper * h, F.fore * h, d * el), L = Math.hypot(wrist[0] - elbow[0], wrist[1] - elbow[1]) || 1;
    return { grip: [wrist[0] + ((wrist[0] - elbow[0]) / L) * 0.026 * h, wrist[1] + ((wrist[1] - elbow[1]) / L) * 0.026 * h], ang: d === 1 ? w.a : PI - w.a };
  };

  /* robe(ctx, pose, look, j) — the skirt of a robe over the legs IB.figure has just drawn (j: what it returned): from the waist it falls over both knees and hangs straight down from them to robeLen of the way to the ankle (0.6 for a pupil, 1 to the shin for a teacher), so it splits round a lunge and drapes off the knees of a rider; with pose.kneeUp (a leg swung up over a broom) it hangs from the standing leg alone and the raised near leg comes out through the open front, thigh, shin and shoe in front of the cloth; a crease from the fork, a trim band at the hem. blow (px) pushes the hem back in a wind. */
  const robe = (ctx, pose, look, j) => {
    const h = look.h, d = look.dir || 1, at = frame(pose, look), lw = look.lw || IB.figLine(h), hip = pose.hip, sd = (look.seed || 1) + 300;
    const fw = (p) => (p[0] - hip[0]) * d, X = (f) => hip[0] + f * d;
    const ks = (pose.kneeUp ? [j.knees[0], j.knees[0]] : j.knees.slice()).sort((a, b) => fw(a) - fw(b)), kB = ks[0], kF = ks[1], low = Math.max(...j.feet.map((p) => p[1]));
    const len = 0.1 + 0.08 * (look.robeLen == null ? 0.6 : look.robeLen), blow = pose.blow || 0;
    const seated = hip[1] > low - 0.3 * h, hemY = seated ? low - 0.02 * h : Math.min(Math.max(kF[1], kB[1]) + len * h, low - 0.02 * h, hip[1] + 0.62 * h);   // sitting on the ground the skirt falls off the knees to the floor
    const back = Math.min(fw(kB) - 0.06 * h, fw(at(-0.04, -0.09))), front = fw(kF) + 0.085 * h;   // the hem flares a little past the front knee
    // the skirt parts at the hem between the legs: a V whose mouth widens with the stride, so the legs read under the cloth
    const spread = fw(kF) - fw(kB), m = (fw(kB) + fw(kF)) / 2, g = MG.clamp(0.03 * h + 0.25 * spread, 0.03 * h, 0.08 * h), split = Math.min(0.075 * h, (hemY - hip[1]) * 0.3);
    const hx = (f, k) => X(f) - blow * d * k;
    const hemB = [hx(back - 0.02 * h, 1), hemY], gapB = [hx(m - g / 2, 0.6), hemY + 0.008 * h], gapTop = [hx(m, 0.55), hemY - split], hemFY = seated ? hemY : Math.min(hemY, kF[1] + (len - 0.04) * h), gapF = [hx(m + g / 2, 0.5), MG.lerp(hemY, hemFY, 0.5) + 0.008 * h], hemF = [hx(front, 0.3), hemFY];   // a knee lifted high lifts the front of the hem with it, so the shin shows
    const knee = seated ? [X(fw(kF) + 0.045 * h), kF[1] - 0.045 * h] : [X(fw(kF) + 0.055 * h), kF[1]];   // seated, the cloth lies over the top of the raised thighs
    const pts = [at(0.08, -0.079), at(-0.04, -0.092), [X(back), Math.max(kB[1], hip[1] + 0.05 * h)], hemB, gapB, gapTop, gapF, hemF, knee].concat(seated ? [] : [at(-0.04, 0.09)], [at(0.08, 0.081)]);
    IB.ink(ctx, pts, { closed: true, fill: look.robe || look.top, w: 0, seed: sd, wob: 0.6 });
    IB.ink(ctx, pts, { w: lw, seed: sd, wob: 0.6, taper: false });   // outlined down the back, round the hem and up the front only: no seam across the waist, so body and skirt are one robe
    const fold = look.robe === C.charcoal ? '#9a9a9a' : C.ink, fork = at(-0.07, 0.01);
    IB.ink(ctx, [fork, [MG.lerp(fork[0], gapTop[0], 0.5), MG.lerp(fork[1], gapTop[1], 0.5) + 0.01 * h], gapTop], { w: lw * 0.7, seed: sd + 1, color: fold });   // the crease down to the parting
    // a knee raised in front (astride a broom, a leg swung over it) pushes the cloth: a fold from the hip over the thigh to the knee
    const kn = j.knees[1];
    if (!pose.kneeUp && fw(kn) > 0.1 * h && kn[1] < hip[1] + 0.18 * h) IB.ink(ctx, [at(-0.02, 0.03), [MG.lerp(hip[0], kn[0], 0.55), MG.lerp(hip[1], kn[1], 0.55) - 0.025 * h], [kn[0] - 0.01 * h * d, kn[1] - 0.025 * h]], { w: lw * 0.8, seed: sd + 3, color: fold });
    if (look.trim) {   // the hem band, broken by the parting
      const band = (p, q, sd2) => IB.ink(ctx, [[p[0], p[1] - 0.03 * h], [q[0], q[1] - 0.03 * h], [q[0], q[1] - 0.004 * h], [p[0], p[1] - 0.004 * h]], { closed: true, fill: look.trim, w: lw * 0.8, seed: sd2, smooth: false });
      band(hemB, gapB, sd + 2); band(gapF, hemF, sd + 4);
    }
    return (seated ? [] : [at(-0.04, 0.09)]).concat([knee, hemF]);   // the open front edge from the hip down, for the band
  };

  /* the hood lying on the back: a soft cowl of the robe's cloth from the collar down between the shoulder blades, its opening a crescent of the lining (look.lining, else the trim colour) at the top and a crease where it folds; drawn before the figure so the shoulders cover its root */
  const hood = (ctx, pose, look) => {
    const F = IB.FIG, at = frame(pose, look), lw = look.lw || IB.figLine(look.h), T = F.torso, sd = (look.seed || 1) + 310;
    IB.ink(ctx, [at(T + 0.03, -0.01), at(T + 0.035, -0.07), at(T - 0.0, -0.108), at(T - 0.07, -0.104), at(T - 0.15, -0.078), at(T - 0.09, -0.05), at(T - 0.03, -0.03)], { closed: true, fill: look.robe || look.top, w: lw, seed: sd });
    IB.ink(ctx, [at(T + 0.028, -0.035), at(T + 0.022, -0.078), at(T - 0.02, -0.098), at(T - 0.06, -0.094), at(T - 0.03, -0.07), at(T + 0.005, -0.05)], { closed: true, fill: look.lining || look.trim || C.charcoal, w: lw * 0.7, seed: sd + 1 });   // the opening, showing the lining
    IB.ink(ctx, [at(T - 0.05, -0.075), at(T - 0.12, -0.078)], { w: lw * 0.7, seed: sd + 2 });   // the crease where it lies folded
  };

  /* the band along the robe's open front, in the trim colour, one unbroken strip from the collar down the chest, over the hip and down the skirt's front edge to the hem (skirt: what robe returned), with an ink line on its inner side, so it reads as the edge of an open robe and not as a strap */
  const band = (ctx, pose, look, skirt) => {
    const F = IB.FIG, at = frame(pose, look), h = look.h, d = look.dir || 1, lw = look.lw || IB.figLine(h), T = F.torso, sd = (look.seed || 1) + 320;
    const edge = (k) => [at(T + 0.012, 0.02 - k), at(T - 0.03, 0.058 - k), at(T * 0.55, 0.079 - k), at(0.06, 0.08 - k)].concat(skirt.map(([x, y], i) => [x - (k + (i === 0 ? 0 : 0.002)) * h * d, y - (i === skirt.length - 1 ? 0.006 * h : 0)]));
    IB.ink(ctx, edge(0.014), { w: 0.024 * h, color: look.trim || C.paper, grain: 0, taper: false, seed: sd });
    IB.ink(ctx, edge(0.027), { w: lw * 0.6, taper: false, seed: sd + 1 });
  };

  /* HAIRDO — hair the rig does not have, drawn in head units (profile radius 21, facing +x, the eye at (12, -4), the ear at (-10, 2), the nape at (-16, 12)) through the rig's wear hook: the part behind the head (back, drawn after the torso and before the head) and the part over it (front, after the head). look.hairdo picks one; the rig's own hair (look.hair) stays under it, 'bald' where the hairdo is the whole of it. look.beard (a colour) and look.freckles add those. A hairdo that hangs (a plait, puffs) trails the move by one drawing with pose.prev, as the rig's ponytail does.
       knit   a knitted cap in the trim colour pulled down to the brows: a ribbed cuff, a slouched crown, a pom-pom, a tuft at the nape
       puffs  two round puffs of hair high on the back of the head, tied with a band of the trim colour
       bob    a chin-length bob with a straight fringe over the brow, the ear hidden
       plait  one long plait hanging from the nape to between the shoulder blades, tied with the trim colour
       spiky  short hair standing up in tufts
       crop   hair cropped close to the skull */
  const HAIRDO = {
    knit: {
      front: (ctx, look, w, sd) => {
        const col = look.hairColor || C.ink, fill = look.trim || C.mint;
        IB.ink(ctx, [[-25, -4], [-24, 9], [-15, 7], [-13, -2]], { closed: true, fill: col, w: w * 0.8, seed: sd });   // a tuft at the nape
        IB.ink(ctx, [[17, -18], [14, -29], [2, -37], [-12, -39], [-24, -32], [-29, -20], [-25, -11]], { closed: true, fill, w, seed: sd + 1 });   // the crown, slouching back
        IB.ink(ctx, [[18, -9], [19, -19], [-25, -13], [-27, -3]], { closed: true, fill, w, seed: sd + 2 });   // the cuff, pulled down to the brows
        for (let i = 0; i < 5; i++) { const x = 13 - i * 9; IB.ink(ctx, [[x + 0.5, -10 + i * 1.3], [x, -18 + i * 1.2]], { w: w * 0.6, seed: sd + 3 + i, smooth: false }); }   // ribs
        IB.ink(ctx, IB.ellipse(-20, -40, 7, 6.5, 10), { closed: true, fill, w, seed: sd + 9 });   // the pom-pom
      },
    },
    puffs: {
      back: (ctx, look, w, sd) => {
        const col = look.hairColor || C.ink;
        IB.ink(ctx, IB.ellipse(0, -36, 12, 11, 14), { closed: true, fill: col, w, seed: sd });
        IB.ink(ctx, IB.ellipse(-25, -26, 14, 13, 14), { closed: true, fill: col, w, seed: sd + 1 });
        IB.ink(ctx, [[-14, -19], [-11, -24], [-21, -15], [-24, -12]], { closed: true, fill: look.trim || C.lavender, w: w * 0.8, seed: sd + 2 });   // the band at the root of the near puff
      },
      pivot: [-14, -18],
    },
    bob: {
      front: (ctx, look, w, sd) => IB.ink(ctx, [[17, -9], [16, -19], [6, -28], [-8, -30], [-21, -23], [-27, -9], [-27, 8], [-24, 20], [-12, 21], [-11, 8], [-5, -4], [3, -9]], { closed: true, fill: look.hairColor || C.ink, w, seed: sd }),
    },
    plait: {
      back: (ctx, look, w, sd) => {
        const col = look.hairColor || C.ink;
        for (let i = 0; i < 6; i++) IB.ink(ctx, IB.ellipse(-20 + (i % 2 ? 2 : -2) - i * 0.6, 6 + i * 9, 6.5, 6, 10), { closed: true, fill: col, w: w * 0.85, seed: sd + i });
        IB.ink(ctx, [[-26, 57], [-18, 56], [-17, 61], [-25, 62]], { closed: true, smooth: false, fill: look.trim || C.mustard, w: w * 0.8, seed: sd + 8 });   // the tie
        IB.ink(ctx, [[-25, 62], [-27, 72], [-22, 68], [-19, 73], [-18, 62]], { closed: true, fill: col, w: w * 0.8, seed: sd + 9 });   // the tail end
      },
      pivot: [-18, 0],
    },
    spiky: {
      front: (ctx, look, w, sd) => IB.ink(ctx, [[14, -14], [18, -23], [8, -24], [8, -33], [-2, -28], [-5, -38], [-12, -29], [-21, -33], [-21, -23], [-30, -18], [-23, -10], [-24, 8], [-12, 3], [-6, -10]], { closed: true, smooth: false, fill: look.hairColor || C.ink, w, seed: sd }),
    },
    crop: {
      front: (ctx, look, w, sd) => IB.ink(ctx, [[11, -16], [1, -23], [-13, -22], [-21, -11], [-21, 6], [-13, 1], [-9, -9], [-1, -13]], { closed: true, fill: look.hairColor || C.ink, w, seed: sd }),
    },
  };
  /* a beard round the jaw and a moustache over the lip, in head units */
  const beard = (ctx, col, w, sd) => {
    IB.ink(ctx, [[-8, 2], [-2, 9], [8, 15], [16, 13], [22, 16], [19, 27], [9, 35], [-3, 31], [-10, 18]], { closed: true, fill: col, w, seed: sd });
    IB.ink(ctx, [[14, 7], [23, 6], [26, 10], [19, 11], [15, 10]], { closed: true, fill: col, w: w * 0.85, seed: sd + 1 });
  };
  /* the wear hook IB.wizard hands the rig for a hairdo, a beard or freckles: J is what the rig passes (headAt, headAng, headS, d, lw, pose, vel) */
  const hairWear = (look) => (ctx, part, i, J) => {
    const hd = HAIRDO[look.hairdo], sd = (look.seed || 1) + 360;
    if (part !== 'torso' && part !== 'head') return;
    ctx.save(); ctx.translate(J.headAt[0], J.headAt[1]); ctx.rotate(J.headAng); ctx.scale(J.headS * J.d, J.headS);
    const w = J.lw / J.headS;
    if (part === 'torso' && hd && hd.back) {
      const prev = J.pose.prev, swing = prev ? MG.clamp((2.5 * J.vel[0] * J.d) / J.h - 0.8 * ((J.pose.lean || 0) - (prev.lean || 0)), -0.5, 0.5) : 0;
      if (swing) { ctx.translate(hd.pivot[0], hd.pivot[1]); ctx.rotate(swing * 0.7); ctx.translate(-hd.pivot[0], -hd.pivot[1]); }
      hd.back(ctx, look, w, sd);
    }
    if (part === 'head') {
      if (hd && hd.front) hd.front(ctx, look, w, sd + 20);
      if (look.beard) beard(ctx, look.beard, w, sd + 40);
      if (look.freckles) [[6, 4], [9, 6.5], [4, 7], [8, 2]].forEach(([x, y], k) => IB.oval(ctx, x, y, 0.9, 0.9, { fill: C.ink, w: 0, seed: sd + 50 + k, n: 5 }));
    }
    ctx.restore();
  };

  /* a soft pointed hat on the head, in head units: a wide brim tipped back and a cone whose tip flops back; flop (px of head units) swings the tip a little, from pose.prev's trail */
  const hat = (ctx, look, lw, flop, lift = 0) => {
    const fill = look.hatFill || C.lavender, w = lw, sd = (look.seed || 1) + 330;
    ctx.save(); ctx.translate(0, -7);   // it sits high on the crown, so the brows show under the brim
    if (lift) { ctx.translate(-22, -22); ctx.rotate(-lift); ctx.translate(22, 22); }   // tipped back from the nape by a brow going up
    IB.ink(ctx, [[-22, -18], [-14, -44], [-10, -66], [-22 - flop, -88], [-40 - flop * 1.4, -86], [-26 - flop * 0.6, -80], [-1, -62], [8, -40], [14, -22]], { closed: true, fill, w, seed: sd });
    IB.ink(ctx, IB.ellipse(-4, -20, 40, 8.5, 18).map(([x, y]) => [x, y + (x + 4) * 0.12]), { closed: true, fill, w, seed: sd + 1 });
    IB.ink(ctx, [[-20, -24], [12, -26], [11, -32], [-18, -31]], { closed: true, smooth: false, fill: look.trim || C.paper, w: w * 0.8, seed: sd + 2 });
    ctx.restore();
  };
  /* a soft wide-brimmed hat (look.hat 'brim'), in head units: a round crown with a dent down its middle, a band of the trim colour, a brim that droops at both ends */
  const brimHat = (ctx, look, lw, flop, lift = 0) => {
    const fill = look.hatFill || C.mint, w = lw, sd = (look.seed || 1) + 335;
    ctx.save(); ctx.translate(0, -9);
    if (lift) { ctx.translate(-22, -16); ctx.rotate(-lift); ctx.translate(22, 16); }
    IB.ink(ctx, [[-19, -14], [-21, -30], [-14, -40], [-4, -41], [0, -36], [5, -41], [14, -38], [18, -28], [17, -14]], { closed: true, fill, w, seed: sd });
    IB.ink(ctx, [[-1, -36], [0, -27]], { w: w * 0.7, seed: sd + 1 });   // the dent
    IB.ink(ctx, [[-20, -14], [17, -14], [18, -21], [-20, -21]], { closed: true, smooth: false, fill: look.trim || C.paper, w: w * 0.8, seed: sd + 2 });
    IB.ink(ctx, [[-44 - flop, -6], [-30, -15], [-2, -18], [26, -16], [42, -10], [38, -6], [20, -9], [-2, -10], [-28, -8]], { closed: true, fill, w, seed: sd + 3 });   // the brim, its back end swinging with flop
    ctx.restore();
  };
  const HATS = { point: hat, brim: brimHat };
  /* wizardHat(ctx, at, look, opts) — a teacher's hat (look.hat 'point' or 'brim') on its own, off the head: summoned, blown away, held out. at is where the middle of its brim sits, rot turns it, s scales it (1 = the size it is on a figure of look.h). opts: rot, s, lw, flop. */
  IB.wizardHat = (ctx, [x, y], look, o = {}) => {
    const { rot = 0, s = 1, flop = 0 } = o, hs = ((IB.FIG.head * look.h * (look.headK || 1)) / 21) * s, lw = o.lw || look.lw || IB.figLine(look.h);
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(hs, hs); ctx.translate(0, look.hat === 'brim' ? 22 : 27);
    (HATS[look.hat] || hat)(ctx, look, lw / hs, flop);
    ctx.restore();
  };

  /* the top of the crown of the hat IB.wizard has just drawn, in stage px: the same sums as inHead and the hat's own tip about the nape, applied to the crown's point in head units */
  const hatTop = (j, pose, look, tip) => {
    const F = IB.FIG, d = look.dir || 1, prev = pose.prev, lean = pose.lean || 0, brim = look.hat === 'brim';
    const ang = (lean * 0.5 + (pose.nod || 0) + (prev ? ((prev.lean || 0) - lean) * 0.5 + ((prev.nod || 0) - (pose.nod || 0)) * 0.5 : 0)) * d, s = (F.head * look.h * (look.headK || 1)) / 21;
    const pv = brim ? [-22, -16] : [-22, -22], p = brim ? [0, -40] : [-6, -62], c = Math.cos(-tip), sn = Math.sin(-tip);
    const q = [pv[0] + c * (p[0] - pv[0]) - sn * (p[1] - pv[1]), pv[1] + sn * (p[0] - pv[0]) + c * (p[1] - pv[1]) + (brim ? -9 : -7)];
    const lx = q[0] * s * d, ly = q[1] * s, ca = Math.cos(ang), sa = Math.sin(ang);
    return [j.headAt[0] + ca * lx - sa * ly, j.headAt[1] + sa * lx + ca * ly];
  };

  /* wizard(ctx, pose, look) — draw one robed pupil or teacher: hood, the far arm, legs, body and head (IB.figure's far pass), the robe's skirt over the legs, the front band, the hat, then the wand and the near arm, so the near fist closes over the wand. pose is a rig pose (IB.wizardPose or IB.rideOn build one); its face may also say arch (true or 0..1), one brow arched up off the forehead into the air in front of it, tipping a pointed hat back from the nape (leave the rig's brow out). It may carry wand: { i (hand, 1 near), a (angle as the figure faces), len }, broom: { at, ang, len, flutter } (drawn behind everything: the rider's legs and robe cover it), blow (px the hem trails in a wind). between(j), if given, is called with the far pass's joints just before the near arm is drawn: draw there whatever the near fist holds (a ladle, a vial), so the fist closes over it. pose.hatTip (rad) tips a teacher's hat forward over the eyes (a knock on the crown). Returns IB.figure's joints plus tip (the wand's tip, or null), broom (what IB.broom returned) and, for a figure in a hat, hatTop (the top of its crown in stage px: where snow lands on it). */
  IB.wizard = (ctx, pose, look, between) => {
    const h = look.h, lw = look.lw || IB.figLine(h), lk = { ...look, face: pose.face || look.face, wear: look.hairdo || look.beard || look.freckles ? hairWear(look) : look.wear }, out = { tip: null, broom: null };
    if (pose.broom) out.broom = IB.broom(ctx, pose.broom.at, { ang: pose.broom.ang, len: pose.broom.len || 0.78 * h, bristle: 0.3 * h, spread: h / 300, flutter: pose.broom.flutter || 0, lw: lw * 0.9, seed: (look.seed || 1) + 400 });
    const wg = pose.wand ? IB.wandGrip(pose, look) : null, wl = pose.wand && pose.wand.len ? pose.wand.len : 0.26 * h;
    const drawWand = () => { out.tip = IB.wand(ctx, wg.grip, wg.ang, { len: wl, w: Math.max(3.5, 0.02 * h), lw: lw * 0.75, seed: (look.seed || 1) + 340 }); };
    if (wg && (pose.wand.i === 0)) drawWand();
    hood(ctx, pose, look);
    const j = IB.figure(ctx, pose, lk, 'far');
    band(ctx, pose, look, robe(ctx, pose, look, j));
    const arch = lk.face && lk.face.arch ? (lk.face.arch === true ? 1 : lk.face.arch) : 0;
    const tip = arch * 0.26 - (pose.hatTip || 0);
    if (HATS[look.hat]) { inHead(ctx, j, pose, look, (s) => HATS[look.hat](ctx, look, lw / s, pose.prev ? MG.clamp(((pose.prev.lean || 0) - (pose.lean || 0)) * 40, -8, 8) : 0, tip)); out.hatTop = hatTop(j, pose, look, tip); }
    if (arch) {   // one brow arched high over the eye, up off the forehead as a cartoon brow goes: a teacher's doubt. arch 0..1 (true = 1) so it can go up in two drawings. It needs a plain background behind the head to read
      const a = arch, flat = [[7, -9.5], [10.5, -10.5], [14, -10.5], [17, -10]], high = [[9, -13], [13.5, -20.5], [19, -21.5], [24, -16.5]];   // at full height it rises clear of the forehead into the air in front of it, under the brim the brow has tipped back
      inHead(ctx, j, pose, look, (s) => IB.ink(ctx, flat.map((p, i) => [MG.lerp(p[0], high[i][0], a), MG.lerp(p[1], high[i][1], a)]), { w: (lw / s) * (1 + 0.6 * a), seed: (look.seed || 1) + 350 }));
    }
    if (wg && pose.wand.i !== 0) drawWand();
    if (between) between(j);
    IB.figure(ctx, pose, lk, 'near');
    return { ...j, ...out };
  };

  /* soot(ctx, j, pose, look, opts) — a face a spell has just gone off in: graphite stippled thick over the face from the front, the eye a paper ring round its dot, the hair standing up in spikes, and (k 0-5, on twos) two wisps of smoke climbing off the crown. Draw it right after IB.wizard with what it returned. opts: k, eye ('closed' for a blink or a grin; the soot covers the rig's own eye), mouth ('grin': a paper grin that shows in the black), seed. */
  IB.soot = (ctx, j, pose, look, o = {}) => {
    const { k = 99, seed = 2300 } = o, lw = look.lw || IB.figLine(look.h);
    inHead(ctx, j, pose, look, (s) => {
      const w = lw / s, col = look.hairColor || C.ink;
      for (let i = 0; i < 7; i++) { const a = -2.6 + i * 0.32, r0 = 22, r1 = 33 + (i % 2) * 7; IB.ink(ctx, [[-4 + Math.cos(a) * r0, -6 + Math.sin(a) * r0], [-4 + Math.cos(a + 0.12) * r1, -6 + Math.sin(a + 0.12) * r1], [-4 + Math.cos(a + 0.2) * (r0 + 1), -6 + Math.sin(a + 0.2) * (r0 + 1)]], { closed: true, smooth: false, fill: col, w: w * 0.8, seed: seed + i }); }
      ctx.save(); ctx.beginPath(); [[-2, -21], [14, -15], [19, -3], [27, 3], [19, 7], [16, 17], [2, 22], [-6, 20]].forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.clip();
      IB.shade(ctx, -6, -24, 36, 48, { from: 'right', alpha: 0.95, reach: 0.9, seed: seed + 20 });
      IB.shade(ctx, -6, -24, 36, 48, { from: 'right', alpha: 0.7, reach: 1.4, seed: seed + 21 });
      ctx.restore();
      IB.oval(ctx, 12, -4, 4.8, 4.4, { fill: C.paper, w: 0, seed: seed + 30, n: 8 });
      if (o.eye === 'closed') IB.ink(ctx, [[8, -4], [12, -2], [16, -4]], { w: w * 0.8, seed: seed + 32 });
      else IB.oval(ctx, 12.6, -4, 2.1, 2.1, { fill: C.ink, w: 0, seed: seed + 31, n: 6 });
      if (o.mouth === 'grin') IB.ink(ctx, [[8, 8], [13, 10.5], [19, 8], [17, 13.5], [12, 15]], { closed: true, fill: C.paper, w: w * 0.7, seed: seed + 33 });   // a white grin in a black face
      if (k >= 0 && k <= 5) for (let i = 0; i < 2; i++) IB.smoke(ctx, [-8 + i * 14, -30], { k, seed: seed + 40 + i * 9 + k * 3 });
    });
  };

  /* wizardPose(spec, at, look) — a standing pose from a spec in body units, so the same numbers stand anyone anywhere: at = [x, floor]; spec { hip: [dx, dy] (x h from a standing hip over x, + forward and down), lean, nod, feet: [[dx, lift, pitch], [dx, lift, pitch]] (x h from x on the floor, far first; a planted foot keeps its dx while the hip moves), hands: [{ a, l }, { a, l }] (reach from the shoulder as IB.posed takes it), hand, face, wand: { i, a, len }, elbow, knee, clutch (true: the far fist grips the wand hand's wrist, whatever hands[0] says) }. */
  IB.wizardPose = (spec, [x, floor], look) => {
    const F = IB.FIG, h = look.h, d = look.dir || 1, s = IB.stand(x, floor, look), hp = spec.hip || [0, 0];
    const feet = (spec.feet || [[0.04, 0, 0], [-0.036, 0, 0]]).map(([dx, lift = 0, pitch = 0]) => [x + dx * h * d, floor - F.ankle * h - lift * h - IB.footLift(pitch, h), pitch]);
    let hands = spec.hands || [{ a: 1.45, l: 0.27 }, { a: 1.3, l: 0.27 }], broom = null;
    if (spec.broom) {   // a broom held in both fists: the handle's binding at [dx, dy] (x h from x and up from the floor), its handle at a as the figure faces; the fists close on it 0.36 h and 0.28 h ahead of the binding
      const [bx, by, a] = spec.broom, A = d === 1 ? a : PI - a, at = [x + bx * h * d, floor - by * h];
      broom = { at, ang: A, flutter: 0 };
      hands = [IB.polar(at, A, 0.36 * h), IB.polar(at, A, 0.28 * h)];
    }
    const p = IB.posed(look, { ...spec, hip: [s.hip[0] + hp[0] * h * d, s.hip[1] + hp[1] * h], feet, hands });
    if (broom) p.broom = broom;
    if (spec.clutch) {   // the far fist clamped round the wrist of the wand hand, just behind its fist along the forearm: both arms on the wand, the strain of holding a spell
      const sh = IB.joints(p, look).sh, w = p.hands[1], L = Math.hypot(w[0] - sh[0], w[1] - sh[1]) || 1;
      p.hands = [[w[0] - ((w[0] - sh[0]) / L) * 0.05 * h, w[1] - ((w[1] - sh[1]) / L) * 0.05 * h + 0.008 * h], w];
      p.hand = ['grip', (p.hand || [])[1] || 'grip'];
    }
    return p;
  };

  /* rideOn(look, seat, ang, state) — a rider astride a broom whose handle passes under the hips at `seat` and runs forward at ang (as the figure faces: 0 level, negative nose up): the hip just above the handle, the body bent over it (lean 0.4 plus the broom's own tilt), both fists on the handle 0.2 h and 0.27 h ahead, the shins tucked back under (legs 'tuck'), hanging (legs 'dangle') or kicked out in front (legs 'kick', a wobble). state { lean (more), nod, legs, grip: false (let go: hands thrown up), face, flutter, len }. The broom's binding sits 0.14 h behind the seat. Returns a rig pose with its broom, ready for IB.wizard. */
  IB.rideOn = (look, seat, ang, st = {}) => {
    const h = look.h, d = look.dir || 1, A = d === 1 ? ang : PI - ang, c = Math.cos(A), s = Math.sin(A);
    const on = (u, n) => [seat[0] + c * u * h - s * n * h * d, seat[1] + s * u * h + c * n * h * d];
    const lean = 0.4 + ang + (st.lean || 0), hip = on(0, -0.035);
    const legs = st.legs || 'tuck', feetA = legs === 'kick' ? [[0.3, 0.46], [0.85, 0.45]] : legs === 'dangle' ? [[1.15, 0.46], [1.35, 0.46]] : [[1.75, 0.42], [2.05, 0.4]];
    const hands = st.grip === false ? [{ a: -1.9, l: 0.27 }, { a: -1.5, l: 0.27 }] : [on(0.27, 0), on(0.2, 0)];
    const pose = IB.posed(look, { hip, lean, nod: st.nod || 0, feet: feetA.map(([a, l]) => ({ a: a + ang, l, pitch: legs === 'tuck' ? 0.5 : 0.2 })), hands, hand: st.grip === false ? ['open', 'open'] : ['grip', 'grip'], face: st.face, knee: legs === 'tuck' ? [1, 1] : [1, 1] });
    pose.broom = { at: on(-0.14, 0), ang: A, len: (st.len || 0.78) * h, flutter: st.flutter || 0 };
    pose.blow = st.blow == null ? 0.05 * h : st.blow * h;
    return pose;
  };

  /* POSE and MOVE: wand work as specs for IB.wizardPose (frames on twos from each move's first drawing, for a figure of any size facing either way). The far hand hangs unless the move uses it. */
  const hang = { a: 1.42, l: 0.27 }, W = (a, i = 1) => ({ i, a });
  const P = {
    stand: { hip: [0, 0], lean: 0, feet: [[0.04, 0, 0], [-0.036, 0, 0]], hands: [hang, { a: 1.2, l: 0.27 }], hand: ['relax', 'grip'], wand: W(1.0) },
    ready: { hip: [0.005, 0.004], lean: 0.04, feet: [[0.07, 0, 0], [-0.06, 0, 0]], hands: [hang, { a: 0.35, l: 0.2 }], hand: ['relax', 'grip'], wand: W(-0.55) },
    wind: { hip: [-0.012, 0.004], lean: -0.06, nod: -0.04, feet: [[0.07, 0, 0], [-0.06, 0, 0]], hands: [{ a: 1.3, l: 0.25 }, { a: -1.35, l: 0.25 }], hand: ['relax', 'grip'], wand: W(-2.3) },
    loop: { hip: [0, 0.004], lean: 0.0, nod: -0.02, feet: [[0.07, 0, 0], [-0.06, 0, 0]], hands: [{ a: 1.35, l: 0.26 }, { a: -0.7, l: 0.27 }], hand: ['relax', 'grip'], wand: W(-1.3) },
    swish: { hip: [0.012, 0.008], lean: 0.08, nod: 0.04, feet: [[0.07, 0, 0], [-0.06, 0, 0]], hands: [{ a: 1.5, l: 0.26 }, { a: 0.15, l: 0.285 }], hand: ['relax', 'grip'], wand: W(0.35) },
    flick: { hip: [0.016, 0.006], lean: 0.1, nod: 0.02, feet: [[0.07, 0, 0], [-0.06, 0, 0]], hands: [{ a: 1.55, l: 0.26 }, { a: -0.3, l: 0.285 }], hand: ['relax', 'grip'], wand: W(-0.85) },
    flickPast: { hip: [0.02, 0.006], lean: 0.12, nod: 0.0, feet: [[0.07, 0, 0], [-0.06, 0, 0]], hands: [{ a: 1.55, l: 0.26 }, { a: -0.42, l: 0.285 }], hand: ['relax', 'grip'], wand: W(-1.1) },
    point: { hip: [0.014, 0.006], lean: 0.08, nod: 0.02, feet: [[0.07, 0, 0], [-0.06, 0, 0]], hands: [{ a: 1.5, l: 0.26 }, { a: -0.25, l: 0.28 }], hand: ['relax', 'grip'], wand: W(-0.6) },
    coil: { hip: [-0.035, 0.03], lean: -0.1, nod: -0.04, feet: [[0.16, 0.03, 0.2], [-0.11, 0, 0]], hands: [{ a: 0.6, l: 0.22 }, { a: -1.9, l: 0.24 }], hand: ['open', 'grip'], wand: W(-2.5) },
    lunge: { hip: [0.08, 0.05], lean: 0.24, nod: -0.06, feet: [[0.26, 0, 0], [-0.11, 0, 0.35]], hands: [{ a: 2.7, l: 0.25 }, { a: -0.06, l: 0.285 }], hand: ['open', 'grip'], wand: W(-0.06) },
    lungePast: { hip: [0.095, 0.058], lean: 0.29, nod: -0.04, feet: [[0.26, 0, 0], [-0.11, 0, 0.4]], hands: [{ a: 2.85, l: 0.25 }, { a: 0.02, l: 0.285 }], hand: ['open', 'grip'], wand: W(0.02) },
    braced: { hip: [0.075, 0.05], lean: 0.18, nod: -0.04, feet: [[0.26, 0, 0], [-0.11, 0, 0.35]], hands: [{ a: 2.5, l: 0.24 }, { a: -0.1, l: 0.285 }], hand: ['grip', 'grip'], wand: W(-0.1), clutch: true },
    shock: { hip: [-0.03, 0.01], lean: -0.22, nod: -0.12, feet: [[0.07, 0, 0], [-0.06, 0, 0]], hands: [{ a: -1.6, l: 0.25 }, { a: -1.2, l: 0.27 }], hand: ['open', 'grip'], wand: W(-2.6), face: { eye: 'wide', mouth: 'open', brow: -1 } },
    stagger: { hip: [-0.09, 0.02], lean: -0.26, nod: -0.06, feet: [[0.07, 0.0, -0.3], [-0.2, 0.06, 0]], hands: [{ a: -2.1, l: 0.25 }, { a: -1.7, l: 0.27 }], hand: ['open', 'open'], wand: W(-2.9), face: { eye: 'wide', mouth: 'open', brow: -1 } },
    caught: { hip: [-0.13, 0.04], lean: -0.14, nod: 0.02, feet: [[0.0, 0, 0], [-0.22, 0, 0]], hands: [{ a: 2.0, l: 0.26 }, { a: 0.9, l: 0.26 }], hand: ['open', 'open'], wand: W(-2.9), face: { eye: 'wide', mouth: 'flat', brow: -1 } },
    caughtPast: { hip: [-0.145, 0.05], lean: -0.2, nod: 0.04, feet: [[0.0, 0, 0], [-0.22, 0, 0]], hands: [{ a: 2.2, l: 0.26 }, { a: 1.0, l: 0.26 }], hand: ['open', 'open'], wand: W(-2.9), face: { eye: 'wide', mouth: 'flat', brow: -1 } },
    steady: { hip: [-0.12, 0.035], lean: -0.04, nod: 0.06, feet: [[0.0, 0, 0], [-0.22, 0, 0]], hands: [{ a: 1.5, l: 0.27 }, { a: 1.2, l: 0.27 }], hand: ['relax', 'open'], wand: W(-2.9), face: { eye: 'dot', mouth: 'flat', brow: 0.3 } },
  };
  /* a sneeze with a wand in hand, after school/chalk-dust-sneeze's three held drawings back and the one forward: the nose wrinkling (eyes shut, brows down), the head going back with the mouth open, furthest back with the hips 0.025 h back, then forward in one drawing (lean 0.42, nod 0.3, hips 0.03 h forward and 0.02 h down) with the wand hand jerking out, a rebound and the bent hold. The wand hand drifts up as the head goes back. */
  const SN = { feet: [[0.07, 0, 0], [-0.06, 0, 0]], hand: ['relax', 'grip'] };
  Object.assign(P, {
    ah1: { ...SN, hip: [0, 0.004], lean: -0.02, nod: -0.1, hands: [hang, { a: 0.2, l: 0.21 }], wand: W(-0.75), face: { eye: 'closed', mouth: 'flat', brow: 0.8 } },
    ah2: { ...SN, hip: [-0.01, 0.004], lean: -0.1, nod: -0.2, hands: [{ a: 1.3, l: 0.25 }, { a: -0.05, l: 0.22 }], wand: W(-1.0), face: { eye: 'closed', mouth: 'open', brow: 0.8 } },
    ah3: { ...SN, hip: [-0.025, 0.006], lean: -0.19, nod: -0.32, hands: [{ a: 1.15, l: 0.25 }, { a: -0.3, l: 0.23 }], wand: W(-1.25), face: { eye: 'closed', mouth: 'open', brow: 1 } },
    choo: { ...SN, hip: [0.03, 0.02], lean: 0.42, nod: 0.3, hands: [{ a: 1.7, l: 0.26 }, { a: 0.35, l: 0.285 }], wand: W(0.25), face: { eye: 'closed', mouth: 'open', brow: 1 } },
    chooBack: { ...SN, hip: [0.02, 0.016], lean: 0.3, nod: 0.2, hands: [{ a: 1.6, l: 0.26 }, { a: 0.5, l: 0.27 }], wand: W(0.5), face: { eye: 'closed', mouth: 'flat', brow: 1 } },
    chooHold: { ...SN, hip: [0.024, 0.018], lean: 0.34, nod: 0.24, hands: [{ a: 1.62, l: 0.26 }, { a: 0.45, l: 0.275 }], wand: W(0.42), face: { eye: 'closed', mouth: 'flat', brow: 1 } },
    /* ducking under something flying overhead: knees bent, bent over, both arms over the head, eyes screwed shut */
    duck: { hip: [-0.01, 0.1], lean: 0.5, nod: 0.3, feet: [[0.1, 0, 0], [-0.08, 0, 0.3]], hands: [{ a: -2.3, l: 0.16 }, { a: -1.9, l: 0.18 }], hand: ['open', 'grip'], wand: W(-2.6), face: { eye: 'closed', mouth: 'flat', brow: 1 } },
    /* looking straight up, mouth open, the wand hand half up */
    lookUp: { hip: [-0.008, 0.004], lean: -0.1, nod: -0.4, feet: [[0.07, 0, 0], [-0.06, 0, 0]], hands: [hang, { a: 0.3, l: 0.22 }], hand: ['relax', 'grip'], wand: W(-0.6), face: { eye: 'wide', mouth: 'open', brow: -1 } },
    /* conducting: the free hand up and open as a cue, the wand beating a bar of four: high, down in front, out and across, up again */
    beatUp: { hip: [0, 0.004], lean: -0.04, nod: -0.12, feet: [[0.07, 0, 0], [-0.06, 0, 0]], hands: [{ a: -0.9, l: 0.25 }, { a: -1.35, l: 0.27 }], hand: ['open', 'grip'], wand: W(-1.6) },
    beatDown: { hip: [0.012, 0.012], lean: 0.1, nod: 0.02, feet: [[0.07, 0, 0], [-0.06, 0, 0]], hands: [{ a: -0.7, l: 0.24 }, { a: 0.35, l: 0.26 }], hand: ['open', 'grip'], wand: W(0.3) },
    beatOut: { hip: [0.016, 0.008], lean: 0.08, nod: -0.04, feet: [[0.07, 0, 0], [-0.06, 0, 0]], hands: [{ a: -0.8, l: 0.24 }, { a: -0.3, l: 0.285 }], hand: ['open', 'grip'], wand: W(-0.55) },
    beatIn: { hip: [0.004, 0.006], lean: 0.0, nod: -0.08, feet: [[0.07, 0, 0], [-0.06, 0, 0]], hands: [{ a: -0.95, l: 0.25 }, { a: -0.85, l: 0.24 }], hand: ['open', 'grip'], wand: W(-1.2) },
  });
  IB.wizard.POSE = P;
  const mix = (a, b, u) => ({ ...(u < 0.5 ? a : b), hip: [MG.lerp(a.hip[0], b.hip[0], u), MG.lerp(a.hip[1], b.hip[1], u)], lean: MG.lerp(a.lean || 0, b.lean || 0, u), nod: MG.lerp(a.nod || 0, b.nod || 0, u), hands: a.hands.map((p, i) => ({ a: MG.lerp(p.a, b.hands[i].a, u), l: MG.lerp(p.l, b.hands[i].l, u) })), wand: { ...b.wand, a: MG.lerp(a.wand.a, b.wand.a, u) } });
  /* MOVE (frames from each move's first drawing, on twos):
       flick   ready → wind the wand back over the shoulder → loop it over → swish down → flick the tip up → past it → point (held). 14 frames.
       cast    ready → coil (front foot up, wand cocked behind the head) → lunge (front foot planted 0.26 h ahead, wand thrust level, the free arm flung back) → past it → the free fist swinging down past the hip → braced, the free fist clamped on the wand wrist (held while a beam pours out). 12 frames.
       recoil  braced or ready → shock (thrown back upright, hands up) → stagger (the back foot steps back off the floor) → caught (planted, arms out) → past it → steady. 14 frames.
       Also here: sneeze (with the wand jerking out on it) and conduct (a bar of four beats with the free hand cueing), and the poses duck and lookUp.
     The specs carry the wand angle: the wand turns through the same drawings as the arm. */
  IB.wizard.MOVE = {
    flick: [[0, P.ready], [2, mix(P.ready, P.wind, 0.6)], [4, P.wind], [6, P.loop], [8, P.swish], [10, P.flick], [12, P.flickPast], [14, P.point]],
    cast: [[0, P.ready], [2, P.coil], [4, mix(P.coil, P.lunge, 0.7)], [6, P.lunge], [8, P.lungePast], [10, { ...P.braced, clutch: false, hands: [{ a: 1.3, l: 0.2 }, P.braced.hands[1]], hand: ['grip', 'grip'] }], [12, P.braced]],
    recoil: [[0, P.shock], [2, P.stagger], [4, P.caught], [6, P.caughtPast], [8, mix(P.caughtPast, P.steady, 0.5)], [10, P.steady]],
    /* sneeze: three held drawings back (8, 8, 12 frames), the sneeze in one drawing at 28, a rebound, the bent hold from 32. Draw IB.burst at the mouth on 28-31. */
    sneeze: [[0, P.ah1], [8, P.ah2], [16, P.ah3], [28, P.choo], [30, P.chooBack], [32, P.chooHold]],
    /* conduct: one bar of four beats, 8 frames a beat: on each beat a held drawing and, two frames before the next, an in-between, so the wand lands on the beat and hangs there. Loop it from a multiple of 32. */
    conduct: [[0, P.beatUp], [6, mix(P.beatUp, P.beatDown, 0.5)], [8, P.beatDown], [14, mix(P.beatDown, P.beatOut, 0.5)], [16, P.beatOut], [22, mix(P.beatOut, P.beatIn, 0.5)], [24, P.beatIn], [30, mix(P.beatIn, P.beatUp, 0.5)]],
    /* wobble: a rider on IB.rideOn losing the broom's line, as ride states { tilt (added to the broom's angle), lean, legs, grip, face }: nose up, nose down, kicking out, clutching, steady. */
    wobble: [[0, { tilt: 0, legs: 'tuck', face: { mouth: 'flat', brow: 0.5 } }], [2, { tilt: -0.28, lean: -0.22, legs: 'dangle', face: { eye: 'wide', mouth: 'open', brow: -1 } }], [4, { tilt: 0.22, lean: 0.12, legs: 'kick', face: { eye: 'wide', mouth: 'open', brow: -1 } }], [6, { tilt: -0.16, lean: -0.1, legs: 'kick', face: { eye: 'wide', mouth: 'flat', brow: -1 } }], [8, { tilt: 0.1, lean: 0.06, legs: 'dangle', face: { eye: 'wide', mouth: 'flat', brow: -0.5 } }], [10, { tilt: 0, legs: 'tuck', face: { mouth: 'flat', brow: 0.5 } }]],
    /* mount: standing over a broom held at the hip (broom: [dx, dy, a] of its binding in body units, as the figure faces): hold it out, swing the near leg up over the handle (the knee high in front, pushing the robe), astride, crouch, push off on the toes. */
    mount: [[0, { hip: [0, 0], feet: [[0.04, 0, 0], [-0.036, 0, 0]], hands: [{ a: 0.9, l: 0.24 }, { a: 0.75, l: 0.26 }], hand: ['grip', 'grip'], broom: [-0.18, 0.46, -0.05] }], [2, { hip: [-0.015, 0.02], lean: 0.08, feet: [[0.05, 0, 0], [0.2, 0.3, 0.35]], hand: ['grip', 'grip'], knee: [1, 1], kneeUp: true, broom: [-0.2, 0.4, -0.12] }], [4, { hip: [0, 0.03], lean: 0.12, feet: [[0.08, 0, 0], [-0.09, 0, 0]], hands: [{ a: 0.95, l: 0.24 }, { a: 0.8, l: 0.26 }], hand: ['grip', 'grip'], broom: [-0.16, 0.43, -0.08] }], [6, { hip: [0.01, 0.09], lean: 0.3, nod: 0.05, feet: [[0.08, 0, 0], [-0.09, 0, 0]], hands: [{ a: 0.75, l: 0.22 }, { a: 0.6, l: 0.24 }], hand: ['grip', 'grip'], broom: [-0.15, 0.37, -0.08] }], [8, { hip: [0.02, -0.02], lean: 0.22, feet: [[0.08, 0.03, 0.7], [-0.09, 0.04, 0.8]], hands: [{ a: 0.9, l: 0.23 }, { a: 0.75, l: 0.25 }], hand: ['grip', 'grip'], broom: [-0.15, 0.47, -0.12] }]],
  };
})(window);
