/* cast/hoops3d.js — basketball moves for the 3-D rig (IB.player3d): poses and pose functions built on IB.stand3d and IB.mix3d, each returning an ordinary pose plus `ball`, the world point of the ball's centre while the player has it (null once it is gone), so a scene draws the player and the ball from one call: the dribble with the ball's bounce (IB.dribble3d), the crossover (IB.crossover3d), holding the ball (IB.holdBall3d), the defender's stance (IB.guard3d), a reach for a steal (IB.poke3d), the jump shot's dip, rise, release and follow-through (IB.jumpShot3d), the dunk's gather, leap, slam and hang on the rim (IB.dunk3d), a block (IB.block3d), a layup (IB.layup3d), the chase-down block that pins the ball on the glass (IB.chaseBlock3d), snatching a loose ball out of the air (IB.rebound3d), the jump ball (the referee's look IB.hoopsRef, his toss IB.toss3d and a centre's leap and tap IB.jumpBall3d), the pick and roll (a ball screen IB.screen3d, a one-hand push pass that can look away from where it goes IB.pass3d), the bench up on its feet at a play (IB.react3d), a defender's ankles going and him sitting down (IB.fall3d), the roar after a basket (IB.roar3d), a player sitting on the bench (IB.sit3d) and jumping with his arms up (IB.cheer3d). Numbers are real ones (rim 3.05 m, ball 0.24 m, gravity 9.81 m/s²) for players 1.9-2.1 m tall; times are seconds, so a scene samples them on twos (IB.twos) and a slow-motion replay at a quarter of that. Needs figure3d.js (and through it ink.js, solid.js, figure.js).

   Axes are IB.world's: metres, y down, a pose's at [x, z] and heading (0 faces +x). Index 0 is the left limb, 1 the right. */
(function (g) {
  const IB = g.IB;
  const R = 0.12, GR = 9.81, TAU = Math.PI * 2;
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const lerp = (a, b, u) => a + (b - a) * u;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
  // the body's ground frame: forward and left unit vectors for a heading
  const frame = (hd) => ({ F: [Math.cos(hd), 0, Math.sin(hd)], Lf: [-Math.sin(hd), 0, Math.cos(hd)] });
  const ground = (p, f, s) => { const { F, Lf } = frame(p.heading || 0), a = p.at || [0, 0]; return [a[0] + F[0] * f + Lf[0] * s, 0, a[1] + F[2] * f + Lf[2] * s]; };
  const side = (i) => (i ? -1 : 1);

  /* holdBall3d(pose, ball, opts) — both hands on the ball at the world point `ball`, palms on its sides (across the body's left-right), the fingers spread. opts: tall, high (the hands a little over the ball's equator, m: 0.02). Returns the pose with hands, hand and ball set. */
  IB.holdBall3d = (pose, ball, o = {}) => {
    const J = IB.joints3d(pose, { tall: o.tall || 2 }), L = J.spine.L, F = J.spine.F, up = o.high == null ? 0.02 : o.high;
    const hands = [0, 1].map((i) => ({ w: add(add(add(ball, L, side(i) * (R + 0.02)), F, -0.07), [0, -1, 0], up) }));
    return { ...pose, hands, hand: ['open', 'open'], elbows: [[-0.4, -0.5, 0.9], [-0.4, -0.5, 0.9]], ball };
  };

  /* dribble3d(pose, ph, opts) — a dribble added to a pose (a run from IB.stride3d, a stance from IB.guard3d): ph 0..1 is one bounce, starting with the ball at the top in the hand. The hand rides the ball down (a push, to ph 0.12), the ball hits the floor at ph 0.45 beside and ahead of the feet and comes back up into the palm, which waits low and rides it up to the top. One bounce is 0.4-0.5 s, so a scene advances ph by about 2.2 a second. opts:
       hand   1 the right (default) | 0 the left        tall (m, 2)
       top    the ball's centre at the top, m (0.95 x tall / 2 for a run, about hip high)
       ahead  m ahead of the pelvis (0.42)         out  m out to the dribbling side (0.3)
     Returns the pose with that hand on the ball and `ball` its centre. */
  IB.dribble3d = (pose, ph, o = {}) => {
    const h = o.tall || 2, i = o.hand == null ? 1 : o.hand, top = o.top || 0.475 * h, ahead = o.ahead == null ? 0.42 : o.ahead, out = o.out == null ? 0.3 : o.out;
    ph = ((ph % 1) + 1) % 1;
    const bh = ph < 0.45 ? top - (top - R) * Math.pow(ph / 0.45, 1.25) : R + (top - R) * (1 - Math.pow(1 - (ph - 0.45) / 0.55, 2));
    const g0 = ground(pose, ahead, side(i) * out), ball = [g0[0], -bh, g0[2]];
    const { F } = frame(pose.heading || 0);
    const low = top - 0.2, handH = ph < 0.5 ? Math.max(bh + R + 0.05, low) : Math.max(bh + R + 0.05, lerp(low, top - 0.06, (ph - 0.5) / 0.5));
    const wrist = [ball[0] - F[0] * 0.06, -handH, ball[2] - F[2] * 0.06];
    const hands = pose.hands.slice(), hand = (pose.hand || ['relax', 'relax']).slice();
    hands[i] = { w: wrist }; hand[i] = 'open';
    return { ...pose, hands, hand, elbows: i ? [pose.elbows ? pose.elbows[0] : [-1, -0.3, 0.45], [-0.6, 0.1, 1]] : [[-0.6, 0.1, 1], pose.elbows ? pose.elbows[1] : [-1, -0.3, 0.45]], ball };
  };

  /* crossover3d(pose, u, opts) — the ball crossed from the right hand to the left (from: 1) or back (from: 0) in front of the body: u 0..1 (0.3-0.35 s in a game), the ball pushed down and across, bouncing once between the feet at u 0.5 low and fast, caught by the other hand at u 1 out on that side. opts: from, tall, top (m: the ball's height at either hand, 0.75), ahead (0.35), out (0.42). Returns the pose and `ball`. */
  IB.crossover3d = (pose, u, o = {}) => {
    const h = o.tall || 2, i = o.from == null ? 1 : o.from, j = 1 - i, top = o.top || 0.375 * h, ahead = o.ahead == null ? 0.35 : o.ahead, out = o.out == null ? 0.42 : o.out;
    u = clamp(u);
    const s = side(i) * out * (1 - 2 * smooth(u)), f = ahead + 0.12 * Math.sin(Math.PI * u), bh = u < 0.5 ? lerp(top, R, Math.pow(u / 0.5, 1.2)) : lerp(R, top, 1 - Math.pow(1 - (u - 0.5) / 0.5, 2));
    const g0 = ground(pose, f, s), ball = [g0[0], -bh, g0[2]], { F } = frame(pose.heading || 0);
    const hands = pose.hands.slice(), hand = (pose.hand || ['relax', 'relax']).slice();
    const at = (k) => [ball[0] - F[0] * 0.05, -(bh + R + 0.05), ball[2] - F[2] * 0.05];
    if (u < 0.3) { hands[i] = { w: at() }; hand[i] = 'open'; }   // still pushing it across
    if (u > 0.7) { hands[j] = { w: at() }; hand[j] = 'open'; }   // the other hand has it
    return { ...pose, hands, hand, ball };
  };

  /* guard3d(opts) — a stance: feet wide and turned out, knees bent, hips low, the back straight and tipped forward, the hands out. opts: tall (2), low (how far the hips drop, x tall: 0.09), wide (feet half-apart, x tall: 0.17), arms 'wide' (a defender: one hand high, one low and out) | 'ball' (a ball handler: the off hand up in front, guarding the ball), at, heading. */
  IB.guard3d = (o = {}) => {
    const h = o.tall || 2, low = (o.low == null ? 0.09 : o.low) * h, wide = (o.wide == null ? 0.17 : o.wide) * h, p = IB.stand3d(h);
    p.at = o.at || [0, 0]; p.heading = o.heading || 0;
    p.hip -= low; p.lean = 0.32; p.feet = [[0.02 * h, 0, wide, 0, 0.35], [-0.04 * h, 0, wide, 0, 0.35]];
    p.knees = [[1, 0, 0.5], [1, 0, 0.5]];
    p.hands = o.arms === 'ball' ? [[0.17 * h, -0.08 * h, 0.06 * h], [0.06 * h, -0.2 * h, 0.12 * h]] : [[0.1 * h, 0.05 * h, 0.2 * h], [0.12 * h, -0.17 * h, 0.17 * h]];
    p.hand = ['open', 'open']; p.head = [0, -0.25]; p.face = { eye: 'dot', mouth: 'flat', brow: 0.6 };
    return p;
  };

  /* poke3d(pose, target, u, opts) — a reach for the ball: the hand nearest it (opts.hand, 0 left by default) shoots out to the world point `target` over u 0..1 (one or two drawings) while the body dips toward it and the other arm swings back for balance. Returns the pose. */
  IB.poke3d = (pose, target, u, o = {}) => {
    const i = o.hand == null ? 0 : o.hand, h = o.tall || 2, J = IB.joints3d(pose, { tall: h });
    const hands = pose.hands.slice(), hand = (pose.hand || ['relax', 'relax']).slice(), k = smooth(u);
    const from = J.wrists[i], w = [lerp(from[0], target[0], k), lerp(from[1], target[1], k), lerp(from[2], target[2], k)];
    hands[i] = { w }; hand[i] = 'open'; hands[1 - i] = [-0.12 * h, -0.2 * h, 0.08 * h];
    return { ...pose, hands, hand, lean: (pose.lean || 0) + 0.25 * k, hip: pose.hip - 0.05 * h * k, head: [0, -0.3] };
  };

  /* jumpShot3d(t, opts) — a jump shot, t seconds from the start of the dip: the dip (0-0.22 s: knees bend, the ball comes to the chest), the rise (to 0.36 s: legs drive, the ball goes up past the face to the set point over the forehead), the flight (a gravity arc `jump` m high: 0.45, about 0.6 s in the air), the release at the top (the shooting arm straight, the guide hand off the side), the follow-through held (the wrist flopped over, the arm up) through the landing and after. A step-back (back: m) or a fade drifts the body back during the jump. opts: tall (2), at, heading (toward the rim), jump (0.45), back (0), hand (1: right-handed). Returns the pose, `ball` (null after the release), `release` (the time of the release, s), `releaseAt` (where the ball leaves the hand: the world point of its centre then), `air` (the pelvis's height over standing). */
  IB.jumpShot3d = (t, o = {}) => {
    const h = o.tall || 2, i = o.hand == null ? 1 : o.hand, j = 1 - i, J0 = o.jump == null ? 0.45 : o.jump, v0 = Math.sqrt(2 * GR * J0), T0 = 0.36, TA = (2 * v0) / GR, REL = T0 + v0 / GR - 0.04;
    const base = IB.stand3d(h), hip0 = base.hip, { F, Lf } = frame(o.heading || 0), at0 = o.at || [0, 0];
    const p = { ...base, heading: o.heading || 0 };
    const dipD = 0.1 * h;
    let air = 0, hip = hip0, lean = 0.05, knee = 0;
    if (t < 0.22) { const k = smooth(t / 0.22); hip = hip0 - dipD * k; lean = 0.05 + 0.2 * k; }
    else if (t < T0) { const k = smooth((t - 0.22) / (T0 - 0.22)); hip = hip0 - dipD * (1 - k); lean = 0.25 - 0.27 * k; }
    else if (t < T0 + TA) { const s = t - T0; air = v0 * s - (GR * s * s) / 2; hip = hip0 + air; lean = -0.02 - 0.06 * (o.back ? 1 : 0); }
    else { const k = smooth((t - T0 - TA) / 0.2); hip = hip0 - 0.07 * h * Math.sin(Math.PI * Math.min(1, k)) * (1 - 0.6 * k); lean = 0.08 * (1 - k); }
    const drift = o.back ? -o.back * smooth((t - 0.15) / (T0 + TA - 0.15)) : 0;
    p.at = [at0[0] + F[0] * drift, at0[1] + F[2] * drift]; p.hip = hip; p.lean = lean;
    // the legs: bent in the dip, straight and the toes pointed in the air, bent again landing
    const inAir = t >= T0 && t < T0 + TA, toe = inAir ? 0.55 : 0;
    p.feet = [[0.03 * h, inAir ? air - 0.02 : 0, 0.06 * h, toe, 0.15], [-0.01 * h, inAir ? air - 0.04 : 0, 0.06 * h, toe + 0.1, 0.15]].map((f) => (inAir ? f : [f[0], 0, f[2], 0, f[4]]));
    if (inAir) p.feet = p.feet.map((f, k) => [f[0] - 0.02, Math.max(0, hip - hip0 - 0.03 - k * 0.03), f[2], f[3], f[4]]);
    // the arms: ball at the chest, up past the face to the set point, released at the top
    const J = IB.joints3d(p, { tall: h }), sh = J.shoulders[i], up = [0, -1, 0];
    const chest = add(add(J.chest, J.spine.F, 0.24), up, -0.05), set = add(add(add(sh, up, 0.42), J.spine.F, 0.1), J.spine.L, side(i) * -0.06);
    const relP = add(add(sh, up, 0.6), J.spine.F, 0.2);
    let ball = null, hands, hand = ['open', 'open'];
    if (t < 0.22) { const k = smooth(t / 0.22); ball = add(add(J.chest, J.spine.F, lerp(0.3, 0.24, k)), up, lerp(-0.18, -0.05, k)); }
    else if (t < REL - 0.12) { const k = smooth((t - 0.22) / (REL - 0.12 - 0.22)); ball = [lerp(chest[0], set[0], k), lerp(chest[1], set[1], k), lerp(chest[2], set[2], k)]; }
    else if (t < REL) { const k = smooth((t - (REL - 0.12)) / 0.12); ball = [lerp(set[0], relP[0], k), lerp(set[1], relP[1], k), lerp(set[2], relP[2], k)]; }
    if (ball) {
      hands = [];
      hands[i] = { w: add(add(ball, J.spine.F, -0.1), up, -0.06) };   // the shooting hand under and behind the ball
      hands[j] = { w: add(add(ball, J.spine.L, side(j) * (R + 0.02)), J.spine.F, -0.05) };   // the guide hand on its side
    } else {
      hands = [];
      hands[i] = { w: add(add(sh, up, 0.54), J.spine.F, 0.26) };   // the follow-through: arm up and out, the wrist flopped
      hands[j] = { w: add(add(add(J.shoulders[j], up, 0.42), J.spine.F, 0.2), J.spine.L, side(j) * 0.08) };
      hand = i ? ['open', 'relax'] : ['relax', 'open'];
      if (t > T0 + TA + 0.5) { const k = smooth((t - T0 - TA - 0.5) / 0.3); hands = hands.map((w, n) => ({ w: add(w.w, up, -0.4 * k) })); }
    }
    return { ...p, hands, hand, elbows: [[0.2, -1, 0.5], [0.2, -1, 0.5]], head: [0, -0.15], ball, release: REL, releaseAt: relP, air };
  };

  /* dunk3d(t, opts) — a two-handed dunk off one foot, t seconds from take-off: the gather (from -0.36 s: a long last step, the ball brought to the chest in both hands), the plant (from -0.16 s: low, the ball at the hip, the arms coiled), the leap (a gravity arc `jump` m high whose top, at `apex` s, puts the ball over the rim: on the way up the free knee drives and the ball goes back behind the head), the slam (the arms come over the rim and the ball is pushed down through it), the hang (both hands on the rim's front, the body swinging under it like a pendulum, 3 drawings), the drop and the landing in a crouch. opts:
       rim    [x, y, z] the rim's centre (an end's rim: [±12.425, -3.05, 0])     dir  +1 toward +x (default) | -1
       tall   (2.05)   jump  m the pelvis rises (1.0)   vx  m/s toward the rim in the air (2.6)   bend  m the rim is pulled down while he hangs (0.06)
       hang   s on the rim (0.5)
     Returns the pose, `ball` (null from the slam on: the scene drops it through the net), `phase` ('gather' | 'plant' | 'rise' | 'slam' | 'hang' | 'drop' | 'land'), and times: apex (the slam), let (he lets go), land. */
  IB.dunk3d = (t, o = {}) => {
    const h = o.tall || 2.05, e = o.dir || 1, rim = o.rim || [e * 12.425, -3.05, 0], J0 = o.jump || 1.0, vx = o.vx || 2.6, bend = o.bend == null ? 0.06 : o.bend, hang = o.hang == null ? 0.5 : o.hang;
    const v0 = Math.sqrt(2 * GR * J0), apex = v0 / GR, base = IB.stand3d(h), hip0 = base.hip, hd = e > 0 ? 0 : Math.PI, up = [0, -1, 0], Fw = [e, 0, 0];
    // where the pelvis is at the slam: the ball over the rim's centre, the shoulders an arm back and below it
    const slamBall = [rim[0] - e * 0.05, rim[1] - 0.2, rim[2]];
    const xA = rim[0] - e * 0.66, zA = rim[2] + 0.06, hipA = hip0 + J0;
    const air = (s) => ({ x: xA - e * vx * (apex - s), y: hip0 + v0 * s - (GR * s * s) / 2 });
    const xT = air(0).x;
    const p = { ...base, heading: hd, at: [xT, zA], face: { eye: 'dot', mouth: 'flat', brow: 0.8 } };
    const tall = { tall: h };
    let phase, ball = null, out;
    if (t < -0.16) {
      // the gather: a long low step onto the right foot, the ball pulled in to the chest
      phase = 'gather'; const k = smooth((t + 0.36) / 0.2);
      const x = xT - e * (1.2 - 0.75 * k);
      Object.assign(p, { at: [x, zA], hip: hip0 - 0.07 * h, lean: 0.3, feet: [[-0.22 * h, 0.12 * h * (1 - k), 0.05 * h, 0.6, 0.05], [0.12 * h, 0, 0.05 * h, -0.1, 0.05]] });
      const J = IB.joints3d(p, tall); ball = add(add(J.chest, J.spine.F, 0.28), up, -0.12);
      out = IB.holdBall3d(p, ball, tall);
    } else if (t < 0) {
      // the plant: the left foot down ahead, the body low and back, the ball at the right hip
      phase = 'plant'; const k = smooth((t + 0.16) / 0.16);
      Object.assign(p, { at: [xT - e * 0.08 * (1 - k), zA], hip: hip0 - 0.1 * h + 0.06 * h * k, lean: 0.12 + 0.12 * (1 - k), feet: [[0.2 * h, 0, 0.05 * h, -0.2, 0.05], [-0.18 * h, 0.04 * h, 0.05 * h, 0.7, 0.05]], face: { eye: 'wide', mouth: 'flat', brow: 1 } });
      const J = IB.joints3d(p, tall); ball = add(add(add(J.pelvis, J.spine.F, 0.3), J.spine.L, -0.18), up, 0.25 + 0.15 * k);
      out = IB.holdBall3d(p, ball, tall);
    } else if (t < apex) {
      // the leap: the pelvis on its arc, the right knee driving, the ball up and back behind the head
      phase = 'rise'; const a = air(t), k = t / apex;
      Object.assign(p, { at: [a.x, zA], hip: a.y, lean: lerp(0.1, -0.12, k), feet: [[-0.12 * h, a.y - hip0 + 0.02 - 0.06 * h * k, 0.05 * h, 0.9, 0.05], [0.16 * h, a.y - hip0 + 0.2 * h, 0.05 * h, 0.7, 0.05]], knees: [[1, -0.2, 0.2], [1, 0.4, 0.2]], face: { eye: 'wide', mouth: 'open', brow: 1 } });
      const J = IB.joints3d(p, tall), top = add(J.head, up, 0.18);
      ball = k < 0.55 ? add(add(J.chest, J.spine.F, lerp(0.3, 0.1, k / 0.55)), up, lerp(0.05, 0.42, k / 0.55)) : add(add(top, J.spine.F, lerp(0.02, -0.16, (k - 0.55) / 0.45)), up, lerp(0.0, 0.08, (k - 0.55) / 0.45));
      out = IB.holdBall3d(p, ball, { ...tall, high: 0.0 });
    } else if (t < apex + 1 / 12) {
      // the slam: the arms over the rim, the ball through its top
      phase = 'slam';
      Object.assign(p, { at: [xA, zA], hip: hipA, lean: 0.12, feet: [[-0.1 * h, hipA - hip0 - 0.1, 0.05 * h, 0.8, 0.05], [0.04 * h, hipA - hip0 - 0.02, 0.05 * h, 0.7, 0.05]], head: [0, 0.2], face: { eye: 'closed', mouth: 'open', brow: 1 } });
      ball = slamBall;
      out = { ...IB.holdBall3d(p, ball, { ...tall, high: 0.06 }), ball: null, slamBall };
    } else if (t < apex + hang) {
      // the hang: hands on the front of the rim; the body swings under it and back (a pendulum), the legs trailing
      phase = 'hang'; const s = t - apex, k = s / hang, th = 0.38 * Math.exp(-s / 0.3) * Math.cos(s * 9) - 0.06;
      const grip = [rim[0] - e * 0.2, rim[1] + bend, rim[2]], dn = 0.56, shC = [grip[0] + e * Math.sin(th) * dn, grip[1] + Math.cos(th) * dn, grip[2]];
      const tor = (IB.FIG.torso - 0.012) * h, lean = -th, Ut = [Math.sin(lean) * e, -Math.cos(lean), 0];
      const pel = sub(shC, [Ut[0] * tor, Ut[1] * tor, 0]);
      Object.assign(p, { at: [pel[0], zA], hip: -pel[1], lean, feet: [[0.06 * h, -pel[1] - hip0 + 0.02 - 0.1 * k, 0.05 * h, 0.6, 0.05], [0.1 * h, -pel[1] - hip0 + 0.08, 0.05 * h, 0.5, 0.05]], head: [0, -0.35], face: { eye: 'closed', mouth: 'open', brow: 1 } });
      out = { ...p, hands: [{ w: [grip[0], grip[1] - 0.03, grip[2] + 0.13] }, { w: [grip[0], grip[1] - 0.03, grip[2] - 0.13] }], hand: ['fist', 'fist'], elbows: [[-0.5, 0, 1], [-0.5, 0, 1]], ball: null };
    } else {
      // he lets go, drops and lands in a crouch, then comes up
      const s = t - apex - hang, h0 = -(rim[1] + bend) - 0.56 - (IB.FIG.torso - 0.012) * h * Math.cos(0.06), fall = h0 - (GR * s * s) / 2, landH = hip0 - 0.12 * h, sLand = Math.sqrt(Math.max(0, (2 * (h0 - landH)) / GR));
      const x0 = rim[0] - e * 0.2 - e * 0.05;
      if (s < sLand) { phase = 'drop'; Object.assign(p, { at: [x0 - e * 0.6 * s, zA], hip: fall, lean: 0.05, feet: [[0.05 * h, fall - hip0 + 0.02, 0.05 * h, 0.5, 0.1], [0.12 * h, fall - hip0 + 0.05, 0.05 * h, 0.4, 0.1]], hands: [[lerp(0.08, 0.14, smooth(s / sLand)) * h, lerp(0.27, -0.05, smooth(s / sLand)) * h, 0.08 * h], [lerp(0.1, 0.15, smooth(s / sLand)) * h, lerp(0.27, -0.02, smooth(s / sLand)) * h, 0.08 * h]], elbows: [[0, -0.3, 1], [0, -0.3, 1]], hand: ['open', 'open'], face: { eye: 'closed', mouth: 'open', brow: 1 } }); }
      else {
        phase = 'land'; const k = smooth((s - sLand) / 0.35), xl = x0 - e * 0.6 * sLand;
        Object.assign(p, { at: [xl, zA], hip: landH + 0.07 * h * k, lean: 0.35 - 0.25 * k, feet: [[0.04 * h, 0, 0.09 * h, 0, 0.3], [-0.06 * h, 0, 0.09 * h, 0, 0.3]], hands: [[0.12 * h, -0.12 * h, 0.1 * h], [0.12 * h, -0.12 * h, 0.1 * h]], hand: ['fist', 'fist'], face: { eye: 'closed', mouth: 'open', brow: 1 } });
      }
      out = { ...p, ball: null };
    }
    return { ...out, phase, apex, let: apex + hang, land: apex + hang + Math.sqrt(Math.max(0, (2 * (-(rim[1] + bend) - 0.56 - (IB.FIG.torso - 0.012) * h * Math.cos(0.06) - (hip0 - 0.12 * h))) / GR)) };
  };

  /* block3d(t, opts) — a shot-blocker's jump, t seconds from take-off (two feet, from a crouch 0.15 s before): straight up `jump` m (0.75) with the blocking hand (hand: 1 right) reaching to the world point `at3` at the top, the other arm up beside the head; down again and the knees take it. opts: tall, at, heading, jump, hand, reach ([x, y, z]: where the hand goes at the top). Returns the pose and `top` (the time of the top). */
  IB.block3d = (t, o = {}) => {
    const h = o.tall || 2.05, i = o.hand == null ? 1 : o.hand, J0 = o.jump || 0.75, v0 = Math.sqrt(2 * GR * J0), TA = (2 * v0) / GR, p = IB.stand3d(h);
    p.at = o.at || [0, 0]; p.heading = o.heading || 0;
    let air = 0;
    if (t < 0) { const k = smooth((t + 0.15) / 0.15); p.hip -= 0.09 * h * Math.sin(Math.PI * Math.min(1, k * 0.999 + 0.001) / 1); p.lean = 0.25; }
    else if (t < TA) { air = v0 * t - (GR * t * t) / 2; p.hip += air; p.lean = -0.05; p.feet = p.feet.map((f, k) => [f[0] - 0.02, Math.max(0, air - 0.04 - 0.03 * k), f[2], 0.6, f[4]]); }
    else { const k = smooth((t - TA) / 0.3); p.hip -= 0.08 * h * Math.sin(Math.PI * k); p.lean = 0.2 * Math.sin(Math.PI * k); }
    const J = IB.joints3d(p, { tall: h }), up = [0, -1, 0], reach = o.reach || add(add(J.shoulders[i], up, 0.6), J.spine.F, 0.15);
    const k = smooth(t / (TA / 2));
    p.hands = [0, 1].map((n) => (n === i ? { w: [lerp(J.shoulders[n][0], reach[0], k), lerp(J.shoulders[n][1] + 0.3, reach[1], k), lerp(J.shoulders[n][2], reach[2], k)] } : { w: add(add(J.shoulders[n], up, 0.5 * k + 0.05), J.spine.F, 0.1) }));
    p.hand = ['open', 'open']; p.head = [0, -0.4]; p.face = { eye: 'wide', mouth: 'open', brow: 1 };
    return { ...p, top: v0 / GR };
  };

  /* fall3d(u, opts) — a defender whose ankles give: u 0..1 over about 0.6 s, from a stance (IB.guard3d; opts.hands replaces its hands) lunging the wrong way with the arms flung out, the planted foot sliding out, the knees buckling and him sitting down on the floor, the hands behind him to catch himself, then (u 1) sitting, looking up. opts: tall, at, heading, way (+1: he lunged to his left, -1 to his right), hands (the stance's, as the scene had them). Returns the pose. */
  IB.fall3d = (u, o = {}) => {
    const h = o.tall || 2, w = o.way || 1, g0 = IB.guard3d({ tall: h, at: o.at, heading: o.heading }), base = o.hands ? { ...g0, hands: o.hands } : g0, sit = IB.stand3d(h), { F, Lf } = frame(o.heading || 0), at0 = o.at || [0, 0];
    // the lunge: weight thrown over the left (way +1) foot, which then slides out
    const lunge = { ...base, at: [at0[0] + Lf[0] * w * 0.25, at0[1] + Lf[2] * w * 0.25], side: 0.35 * w, lean: 0.4, hip: base.hip - 0.05 * h, feet: [[0.04 * h, 0, w > 0 ? 0.3 * h : 0.06 * h, 0, 0.5], [-0.04 * h, 0, w > 0 ? 0.06 * h : 0.3 * h, 0, 0.5]], hands: [[0.02 * h, -0.04 * h, 0.3 * h], [0.0, -0.12 * h, 0.27 * h]], face: { eye: 'wide', mouth: 'open', brow: -0.5 } };
    const buckle = { ...lunge, at: [at0[0] + Lf[0] * w * 0.2 - F[0] * 0.15, at0[1] + Lf[2] * w * 0.2 - F[2] * 0.15], side: 0.15 * w, lean: -0.25, hip: 0.3 * h, feet: [[0.2 * h, 0.02, 0.12 * h, -0.4, 0.3], [0.24 * h, 0.04, 0.1 * h, -0.4, 0.3]], knees: [[1, 0.6, 0.6], [1, 0.6, 0.6]], hands: [[-0.08 * h, -0.08 * h, 0.16 * h], [-0.06 * h, -0.05 * h, 0.16 * h]], face: { eye: 'wide', mouth: 'open', brow: -0.5 } };
    const down = { ...sit, at: [at0[0] + Lf[0] * w * 0.15 - F[0] * 0.3, at0[1] + Lf[2] * w * 0.15 - F[2] * 0.3], heading: o.heading || 0, side: 0, lean: -0.42, hip: 0.13 * h, feet: [[0.36 * h, 0, 0.1 * h, -0.5, 0.25], [0.3 * h, 0.02, 0.12 * h, -0.4, 0.4]], knees: [[1, 0.8, 0.5], [1, 0.8, 0.5]], hands: [[-0.16 * h, -0.2 * h, 0.12 * h], [-0.15 * h, -0.2 * h, 0.12 * h]], hand: ['open', 'open'], head: [0, -0.3], face: { eye: 'dot', mouth: 'open', brow: -0.6 } };
    if (u < 0.3) return IB.mix3d(base, lunge, smooth(u / 0.3));
    if (u < 0.65) return IB.mix3d(lunge, buckle, smooth((u - 0.3) / 0.35));
    return IB.mix3d(buckle, down, smooth((u - 0.65) / 0.35));
  };

  /* layup3d(t, opts) — a layup off one foot, t seconds from take-off: the gather (from -0.36 s: a long step onto the foot of the layup hand's side, the ball pulled to the chest), the plant (from -0.16 s: the other foot down, low), the rise (a gravity arc `jump` m high carried `vx` m/s along the heading: the knee on the layup hand's side drives up, the ball goes up in that hand, the other hand guiding it off its side, to `reach` at the top), the release at the top (the arm up and the hand open after it), the drop and the landing in a crouch. A reverse layup is the same move with `reach` behind the head on the far side of the rim: the arm goes up and back. opts:
       at     [x, z] the take-off point (the pelvis over it)      heading  the way he runs      tall (1.95)      hand  1 right (default: off the left foot) | 0 left
       jump   m the pelvis rises (0.7)      vx  m/s along the heading in the air (2.0)      reach  [x, y, z] the ball's centre at the release (default: up and ahead of the layup shoulder, about 0.6 m)
     Returns the pose, `ball` (null after the release), `phase` ('gather' | 'plant' | 'rise' | 'drop' | 'land'), and times: release (s from take-off), land; `releaseAt` the ball's centre at the release. */
  IB.layup3d = (t, o = {}) => {
    const h = o.tall || 1.95, i = o.hand == null ? 1 : o.hand, j = 1 - i, hd = o.heading || 0, { F } = frame(hd), J0 = o.jump == null ? 0.7 : o.jump, vx = o.vx == null ? 2.0 : o.vx, at0 = o.at || [0, 0], up = [0, -1, 0];
    const v0 = Math.sqrt(2 * GR * J0), apex = v0 / GR, TA = 2 * apex, REL = apex - 0.02, base = IB.stand3d(h), hip0 = base.hip, tall = { tall: h };
    const pos = (s) => [at0[0] + F[0] * vx * s, at0[1] + F[2] * vx * s];
    const feet = (drive, take) => { const f = []; f[i] = drive; f[j] = take; return f; };   // the drive foot is on the layup hand's side
    const p = { ...base, heading: hd, at: at0, face: { eye: 'dot', mouth: 'flat', brow: 0.8 } };
    const relPose = (s) => ({ ...p, at: pos(s), hip: hip0 + v0 * s - (GR * s * s) / 2, lean: -0.04 });
    const Jtop = IB.joints3d(relPose(REL), tall), reach = o.reach || add(add(Jtop.shoulders[i], up, 0.62), F, 0.2);
    let phase, ball = null, out;
    if (t < -0.16) {
      phase = 'gather'; const k = smooth((t + 0.36) / 0.2);
      p.at = [at0[0] - F[0] * (1.15 - 0.72 * k), at0[1] - F[2] * (1.15 - 0.72 * k)];
      Object.assign(p, { hip: hip0 - 0.07 * h, lean: 0.3, feet: feet([0.12 * h, 0, 0.05 * h, -0.1, 0.05], [-0.22 * h, 0.12 * h * (1 - k), 0.05 * h, 0.6, 0.05]) });
      const J = IB.joints3d(p, tall); ball = add(add(J.chest, J.spine.F, 0.27), up, -0.12);
      out = IB.holdBall3d(p, ball, tall);
    } else if (t < 0) {
      phase = 'plant'; const k = smooth((t + 0.16) / 0.16);
      p.at = [at0[0] - F[0] * 0.43 * (1 - k), at0[1] - F[2] * 0.43 * (1 - k)];
      Object.assign(p, { hip: hip0 - 0.09 * h + 0.05 * h * k, lean: 0.22 - 0.1 * k, feet: feet([-0.17 * h, 0.04 * h, 0.05 * h, 0.7, 0.05], [0.18 * h, 0, 0.05 * h, -0.2, 0.05]), face: { eye: 'wide', mouth: 'flat', brow: 1 } });
      const J = IB.joints3d(p, tall); ball = add(add(add(J.chest, J.spine.F, 0.27), up, -0.08 + 0.06 * k), J.spine.L, side(i) * -0.08);
      out = IB.holdBall3d(p, ball, tall);
    } else if (t < TA) {
      const s = t, a = relPose(s), k = Math.min(1, s / apex);
      Object.assign(p, a, { lean: lerp(0.12, -0.04, k), feet: feet([0.16 * h, a.hip - hip0 + 0.2 * h, 0.05 * h, 0.7, 0.05], [-0.12 * h, a.hip - hip0 + 0.02 - 0.05 * h * k, 0.05 * h, 0.9, 0.05]), knees: feet([1, 0.4, 0.2], [1, -0.2, 0.2]), head: [0, -0.35], face: { eye: 'wide', mouth: 'flat', brow: 1 } });
      if (s >= apex) p.feet = feet([0.12 * h, Math.max(0, a.hip - hip0 + 0.1 * h * (1 - (s - apex) / apex)), 0.05 * h, 0.5, 0.05], [-0.04 * h, Math.max(0, a.hip - hip0 - 0.02), 0.05 * h, 0.6, 0.05]);
      const J = IB.joints3d(p, tall);
      if (s < REL) {
        phase = 'rise'; const u = smooth(s / REL), c0 = add(add(J.chest, J.spine.F, 0.27), up, -0.02);
        ball = [lerp(c0[0], reach[0], u), lerp(c0[1], reach[1], u), lerp(c0[2], reach[2], u)];
        const dir = sub(ball, J.shoulders[i]), dl = Math.hypot(dir[0], dir[1], dir[2]) || 1;
        const hands = []; hands[i] = { w: add(ball, [dir[0] / dl, dir[1] / dl, dir[2] / dl], -0.13) };   // the palm under and behind it
        hands[j] = u < 0.7 ? { w: add(add(ball, J.spine.L, side(j) * (R + 0.02)), J.spine.F, -0.04) } : [0.1 * h, -0.05 * h, 0.12 * h];
        out = { ...p, hands, hand: ['open', 'open'], elbows: feet([-0.3, -1, 0.5], [-0.6, -0.4, 1]), ball };
      } else {
        phase = 'drop'; const u = smooth((s - REL) / (TA - REL)), dir = sub(reach, Jtop.shoulders[i]), hands = [];
        hands[i] = { w: add(add(J.shoulders[i], dir, 0.78 * (1 - 0.55 * u)), up, -0.15 * u) };
        hands[j] = [0.12 * h, lerp(-0.05, -0.18, u) * h, 0.12 * h];
        out = { ...p, hands, hand: ['open', 'open'], ball: null };
      }
    } else {
      phase = 'land'; const s = t - TA, k = smooth(s / 0.4), x = pos(TA);
      p.at = [x[0] + F[0] * 0.35 * smooth(s / 0.3), x[1] + F[2] * 0.35 * smooth(s / 0.3)];
      Object.assign(p, { hip: hip0 - 0.1 * h * Math.sin(Math.PI * Math.min(1, k * 0.7 + 0.3)) * (1 - 0.5 * k), lean: 0.25 * (1 - k), feet: [[0.05 * h, 0, 0.08 * h, 0, 0.25], [-0.04 * h, 0, 0.08 * h, 0, 0.25]], hands: [[0.12 * h, -0.17 * h, 0.1 * h], [0.12 * h, -0.17 * h, 0.1 * h]], hand: ['open', 'open'] });
      out = { ...p, ball: null };
    }
    return { ...out, phase, release: REL, releaseAt: reach, apex, land: TA };
  };

  /* chaseBlock3d(t, opts) — the chase-down block: a defender sprinting in from behind leaps off one foot (the left, for the right hand), t seconds from take-off, and swats the ball against the glass at the top. The plant (from -0.16 s: a long last step, low, both arms swung back), the rise (a gravity arc carried `vx` m/s along the heading: the free knee drives, the blocking arm sweeps up from behind to the world point `pin`, where the wrist is at the top), the pin (`hold` s with the hand on the ball against the board; pushing off it slows him to `vxAfter`), the drop with the arm coming down, the landing a step on in a crouch. The jump is whatever height puts the wrist at `pin` with the arm straight up and forward; `takeoff` [x, z] is where the scene's sprint has to arrive at t 0. opts:
       pin    [x, y, z] the wrist at the top (the hand reaches 0.15 m past it onto the ball)      heading  the way he runs      tall (2.05)      hand  1 (default) | 0
       vx     m/s along the heading in the air (3.2)      vxAfter  after the pin (2.2)      hold  s on the glass (0.08)
     Returns the pose, `phase` ('plant' | 'rise' | 'pin' | 'drop' | 'land'), the times apex (the pin) and land, `jump` (m) and `takeoff`. */
  IB.chaseBlock3d = (t, o = {}) => {
    const h = o.tall || 2.05, i = o.hand == null ? 1 : o.hand, j = 1 - i, hd = o.heading || 0, { F } = frame(hd), vx = o.vx == null ? 3.2 : o.vx, va = o.vxAfter == null ? 2.2 : o.vxAfter, hold = o.hold == null ? 0.08 : o.hold, tall = { tall: h };
    const base = IB.stand3d(h), hip0 = base.hip;
    const limbs = (a, b) => { const f = []; f[i] = a; f[j] = b; return f; };   // [blocking side, take-off side]
    // the top: the arm straight up and forward, the body stretched; slid so the wrist is on the pin
    const top = { ...base, heading: hd, hip: hip0 + 1.0, lean: -0.08, side: side(i) * -0.12, hands: limbs([0.11 * h, 0.255 * h, 0.03 * h], [-0.05 * h, -0.05 * h, 0.16 * h]), hand: ['open', 'open'], head: [0, -0.4], face: { eye: 'wide', mouth: 'open', brow: 1 } };
    const W0 = IB.joints3d(top, tall).wrists[i], pin = o.pin || W0, off = sub(pin, W0);
    const atTop = [top.at[0] + off[0], top.at[1] + off[2]], hipTop = top.hip - off[1], J0 = Math.max(0.2, hipTop - hip0);
    const v0 = Math.sqrt(2 * GR * J0), apex = v0 / GR, takeoff = [atTop[0] - F[0] * vx * apex, atTop[1] - F[2] * vx * apex];
    // after the pin he falls from the top at the slower speed; the feet reach the floor when the pelvis is a little under standing height
    const fallT = Math.sqrt((2 * (hipTop - hip0 + 0.05 * h)) / GR), land = apex + hold + fallT;
    const p = { ...top }, ret = (phase) => ({ ...p, phase, apex, land, jump: J0, takeoff });
    if (t < 0) {
      const k = smooth((t + 0.16) / 0.16), back = 0.5 * (1 - k);
      Object.assign(p, { at: [takeoff[0] - F[0] * back, takeoff[1] - F[2] * back], hip: hip0 - 0.1 * h + 0.04 * h * k, lean: 0.3 - 0.1 * k, side: 0, feet: limbs([-0.2 * h, 0.05 * h, 0.05 * h, 0.7, 0.05], [0.2 * h, 0, 0.05 * h, -0.25, 0.05]), hands: limbs([-0.14 * h, -0.17 * h, 0.08 * h], [-0.12 * h, -0.18 * h, 0.08 * h]), head: [0, -0.1], face: { eye: 'wide', mouth: 'flat', brow: 1 } });
      return ret('plant');
    }
    if (t < apex) {
      const k = smooth(t / apex), y = hip0 + v0 * t - (GR * t * t) / 2;
      Object.assign(p, { at: [takeoff[0] + F[0] * vx * t, takeoff[1] + F[2] * vx * t], hip: y, lean: lerp(0.2, top.lean, k), side: top.side * k, feet: limbs([lerp(0.18, 0.12, k) * h, y - hip0 + 0.18 * h, 0.05 * h, 0.7, 0.05], [-0.14 * h, y - hip0 + 0.02 - 0.04 * h * k, 0.05 * h, 0.9, 0.05]), knees: limbs([1, 0.4, 0.2], [1, -0.2, 0.2]) });
      p.hands = limbs([lerp(-0.14, 0.11, k) * h, lerp(-0.17, 0.255, Math.pow(k, 0.8)) * h, lerp(0.08, 0.03, k) * h], [lerp(-0.12, -0.05, k) * h, lerp(-0.18, -0.05, k) * h, lerp(0.08, 0.16, k) * h]);
      return ret('rise');
    }
    if (t < apex + hold) {
      Object.assign(p, { at: atTop, hip: hipTop, feet: limbs([0.1 * h, hipTop - hip0 + 0.12 * h, 0.05 * h, 0.6, 0.05], [-0.06 * h, hipTop - hip0 - 0.01, 0.05 * h, 0.7, 0.05]), knees: limbs([1, 0.4, 0.2], [1, -0.2, 0.2]) });
      p.hands = limbs({ w: pin }, top.hands[j]);
      return ret('pin');
    }
    const s = t - apex - hold;
    if (t < land) {
      const k = smooth(s / fallT), y = hipTop - (GR * s * s) / 2;
      Object.assign(p, { at: [atTop[0] + F[0] * va * s, atTop[1] + F[2] * va * s], hip: y, lean: lerp(top.lean, 0.15, k), side: top.side * (1 - k), feet: limbs([0.12 * h, Math.max(0, y - hip0 + 0.06 * h * (1 - k)), 0.06 * h, lerp(0.6, 0.1, k), 0.1], [0.02 * h, Math.max(0, y - hip0 - 0.01), 0.06 * h, lerp(0.7, 0.2, k), 0.1]), knees: limbs([1, 0.3, 0.2], [1, 0.1, 0.2]) });
      p.hands = limbs([lerp(0.11, 0.14, k) * h, lerp(0.255, 0.02, k) * h, lerp(0.03, 0.1, k) * h], [lerp(-0.05, 0.1, k) * h, lerp(-0.05, -0.1, k) * h, 0.14 * h]);
      return ret('drop');
    }
    const u = t - land, k = smooth(u / 0.45), xl = fallT * va + 0.55 * smooth(u / 0.4);
    Object.assign(p, { at: [atTop[0] + F[0] * xl, atTop[1] + F[2] * xl], hip: hip0 - 0.12 * h * Math.sin(Math.PI * Math.min(1, 0.3 + 0.7 * k)) * (1 - 0.4 * k), lean: 0.35 * (1 - k) + 0.05, side: 0, feet: [[0.08 * h, 0, 0.09 * h, 0, 0.3], [-0.06 * h, 0, 0.09 * h, 0, 0.3]], hands: [[0.14 * h, -0.12 * h, 0.12 * h], [0.12 * h, -0.14 * h, 0.12 * h]], head: [0, -0.1] });
    delete p.knees;
    return ret('land');
  };

  /* rebound3d(t, opts) — snatching a loose ball out of the air: t seconds from a two-foot take-off (a dip 0.15 s before), straight up `jump` m with both arms up to the world point `catchAt` (the ball's centre at the top, when he catches it), then the ball pulled down to the chin with the elbows out (chinning it) as he comes down and lands. opts: tall (2), at, heading, jump (0.4). Returns the pose, `ball` (null before the catch: the scene draws it loose until then) and `apex` (the catch). */
  IB.rebound3d = (t, o = {}) => {
    const h = o.tall || 2, J0 = o.jump == null ? 0.4 : o.jump, v0 = Math.sqrt(2 * GR * J0), apex = v0 / GR, TA = 2 * apex, p = IB.stand3d(h), up = [0, -1, 0], tall = { tall: h };
    p.at = o.at || [0, 0]; p.heading = o.heading || 0;
    if (t < 0) { const k = smooth((t + 0.15) / 0.15); p.hip -= 0.08 * h * Math.sin(Math.PI * Math.min(1, 0.5 + k * 0.5)); p.lean = 0.25; }
    else if (t < TA) { const air = v0 * t - (GR * t * t) / 2; p.hip += air; p.lean = -0.05; p.feet = p.feet.map((f, k) => [f[0] - 0.02, Math.max(0, air - 0.03 - 0.03 * k), f[2], 0.6, f[4]]); p.knees = [[1, 0.1, 0.3], [1, 0.1, 0.3]]; }
    else { const k = smooth((t - TA) / 0.35); p.hip -= 0.09 * h * Math.sin(Math.PI * Math.min(1, k * 0.8 + 0.2)) * (1 - 0.5 * k); p.lean = 0.25 * (1 - 0.6 * k); p.feet = [[0.03 * h, 0, 0.08 * h, 0, 0.3], [-0.02 * h, 0, 0.08 * h, 0, 0.3]]; }
    p.face = { eye: 'wide', mouth: 'flat', brow: 1 }; p.head = [0, -0.3];
    const J = IB.joints3d(p, tall), c = o.catchAt || add(add(J.chest, up, 0.75), J.spine.F, 0.25);
    if (t < apex) {
      const k = smooth((t + 0.15) / (apex + 0.15)), sh = J.shoulders;
      const hands = [0, 1].map((n) => ({ w: [lerp(sh[n][0], c[0], k) + J.spine.L[0] * side(n) * (R + 0.02), lerp(sh[n][1] + 0.3, c[1] + 0.02, k), lerp(sh[n][2], c[2], k) + J.spine.L[2] * side(n) * (R + 0.02)] }));
      return { ...p, hands, hand: ['open', 'open'], ball: null, apex };
    }
    const k = smooth((t - apex) / 0.3), chin = add(add(J.chest, J.spine.F, 0.24), up, 0.1);
    const ball = [lerp(c[0], chin[0], k), lerp(c[1], chin[1], k), lerp(c[2], chin[2], k)];
    return { ...IB.holdBall3d(p, ball, tall), elbows: [[0, 0.1, 1], [0, 0.1, 1]], ball, apex };
  };

  /* hoopsRef(more) — the referee's look for IB.player3d: a grey (charcoal) short-sleeved shirt with no stripes and no marks, black trousers (the shorts cut at the knee over socks pulled up to it) and black shoes, a little shorter than the players (1.82 m). `more` is laid over it (skin, hair, tall, seed ...). */
  IB.hoopsRef = (more = {}) => ({ skin: IB.C.skin[1], hair: 'short', top: IB.C.charcoal, topKind: 'tee', bottom: IB.C.ink, bottomKind: 'shorts', shortsLen: 1.0, socks: IB.C.ink, sockHi: 1.0, shoe: IB.C.ink, tall: 1.82, ...more });

  /* toss3d(t, opts) — the referee's toss at a jump ball, t seconds from the release: standing with the ball on his right palm and the left hand on it (from -0.9 s), the dip (-0.45 to -0.15 s: knees bend, the ball comes down to the waist, eyes on it), the toss (the arm goes straight up in front of him and lets the ball go over the point `over` at the top), the arm held up a beat, then two steps back out of the jumpers' way (backpedalling 1.1 m from 0.25 s, 0.7 s). The ball goes up from `releaseAt` at `vy` m/s (up is negative), which tops out `peak` m over the floor: the scene flies it with IB.ballFlight3d. opts: over ([x, z] where the ball goes up: the circle's centre), heading (he faces it), tall (1.82), peak (3.7). Returns the pose, `ball` (null after the release), releaseAt, vy, at (where he stands: 0.4 m short of `over`). */
  IB.toss3d = (t, o = {}) => {
    const h = o.tall || 1.82, hd = o.heading || 0, { F } = frame(hd), ov = o.over || [0, 0], peak = o.peak || 3.7, up = [0, -1, 0], tall = { tall: h };
    const at0 = [ov[0] - F[0] * 0.4, ov[1] - F[2] * 0.4], base = { ...IB.stand3d(h), at: at0, heading: hd, face: { eye: 'dot', mouth: 'flat', brow: 0.3 } };
    const J0 = IB.joints3d(base, tall), relY = J0.shoulders[1][1] - 0.5, releaseAt = [ov[0], relY, ov[1]], vy = -Math.sqrt(2 * GR * Math.max(0.1, peak + relY));
    const palm = (ball) => ({ w: add(ball, up, -0.135) });
    if (t < 0) {
      const dip = t < -0.45 ? 0 : t < -0.15 ? smooth((t + 0.45) / 0.3) : 1 - smooth((t + 0.15) / 0.15);
      const p = { ...base, hip: base.hip - 0.07 * h * dip, lean: 0.12 * dip, head: [0, 0.35 * dip - 0.1 * (t > -0.15 ? 1 : 0)] };
      const J = IB.joints3d(p, tall), low = add(add(J.chest, J.spine.F, 0.3), up, -0.25 * dip - 0.05);
      const k = t < -0.15 ? 0 : smooth((t + 0.15) / 0.15), ball = [lerp(low[0], releaseAt[0], k), lerp(low[1], releaseAt[1], k), lerp(low[2], releaseAt[2], k)];
      const hands = [k < 0.4 ? { w: add(add(ball, J.spine.L, R + 0.02), up, -0.02) } : [0.05 * h, -0.2 * h, 0.06 * h], palm(ball)];
      return { ...p, hands, hand: ['open', 'open'], ball, releaseAt, vy, at: at0 };
    }
    const J = IB.joints3d(base, tall), held = t < 0.25, back = held ? 0 : 1.1 * smooth((t - 0.25) / 0.7);
    const WALK = { kind: 'walk', tall: h }, gait = held || back >= 1.1 - 1e-6 ? IB.stand3d(h) : IB.stride3d(-back / IB.strideLen(WALK), WALK);
    const p = { ...base, ...gait, at: [at0[0] - F[0] * back, at0[1] - F[2] * back], heading: hd, face: { eye: 'dot', mouth: 'flat', brow: 0.3 }, head: [0, -0.3 * (1 - smooth(t / 0.9))] };
    const lift = held ? 1 : 1 - smooth((t - 0.25) / 0.35);
    p.hands = [gait.hands[0], lift > 0.05 ? { w: add(releaseAt, up, -0.135 - 0.6 * (1 - lift)) } : gait.hands[1]];
    p.hand = ['relax', 'open'];
    return { ...p, ball: null, releaseAt, vy, at: p.at };
  };

  /* jumpBall3d(t, opts) — a centre at the jump ball, t seconds from take-off: the set (before -0.35 s: crouched a little, feet staggered, arms low, head up at the ref's hand), the dip (-0.35 to 0: lower, the arms swung back), the leap straight up off both feet with the tapping arm (hand: 1 right) reaching up to the world point `tip`, where the wrist is at the top, the other arm up beside the head, the tap (the wrist flicks `flick` m toward `tap` over 0.08 s), then down and the landing. As with IB.chaseBlock3d the jump is whatever height puts the wrist on `tip`, and `at` is where he has to stand (the take-off is straight up). opts: tip ([x, y, z]), tap ([x, z]: the way he taps it, default ahead), tall (2.05), heading, hand, flick (0.12). Returns the pose, `phase` ('set' | 'dip' | 'rise' | 'tap' | 'drop' | 'land'), apex, land, jump, at. */
  IB.jumpBall3d = (t, o = {}) => {
    const h = o.tall || 2.05, i = o.hand == null ? 1 : o.hand, j = 1 - i, hd = o.heading || 0, { F } = frame(hd), up = [0, -1, 0], tall = { tall: h }, base = IB.stand3d(h), hip0 = base.hip;
    const limbs = (a, b) => { const f = []; f[i] = a; f[j] = b; return f; };
    const top = { ...base, heading: hd, hip: hip0 + 0.85, lean: -0.05, side: side(i) * -0.08, hands: limbs([0.19 * h, 0.2 * h, 0.02 * h], [0.02 * h, 0.12 * h, 0.12 * h]), hand: ['open', 'open'], head: [0, -0.45], face: { eye: 'wide', mouth: 'flat', brow: 1, look: [0, 1] } };
    const W0 = IB.joints3d(top, tall).wrists[i], tip = o.tip || W0, off = sub(tip, W0), at = [top.at[0] + off[0], top.at[1] + off[2]], hipTop = top.hip - off[1], J0 = Math.max(0.2, hipTop - hip0);
    const v0 = Math.sqrt(2 * GR * J0), apex = v0 / GR, TA = 2 * apex, flick = o.flick == null ? 0.12 : o.flick;
    const tap = o.tap ? (() => { const l = Math.hypot(o.tap[0], o.tap[1]) || 1; return [o.tap[0] / l, -0.3, o.tap[1] / l]; })() : [F[0], -0.3, F[2]];
    const p = { ...top, at }, ret = (phase) => ({ ...p, phase, apex, land: TA, jump: J0, at });
    if (t < -0.35) {
      Object.assign(p, { hip: hip0 - 0.06 * h, lean: 0.1, side: 0, feet: [[0.05 * h, 0, 0.07 * h, 0, 0.15], [-0.05 * h, 0, 0.07 * h, 0, 0.15]], hands: [[0.12 * h, -0.27 * h, 0.07 * h], [0.12 * h, -0.27 * h, 0.07 * h]], elbows: [[-0.3, -0.3, 1], [-0.3, -0.3, 1]], head: [0, -0.45], face: { eye: 'dot', mouth: 'flat', brow: 0.9, look: [0, 1] } });   // hands on the knees
      return ret('set');
    }
    if (t < 0) {
      const k = smooth((t + 0.35) / 0.35);
      Object.assign(p, { hip: hip0 - (0.06 + 0.06 * k) * h, lean: 0.1 + 0.2 * k, side: 0, feet: [[0.06 * h, 0, 0.08 * h, 0, 0.2], [-0.05 * h, 0, 0.08 * h, 0, 0.2]], hands: [[lerp(0.12, -0.1, k) * h, lerp(-0.27, -0.2, k) * h, lerp(0.07, 0.08, k) * h], [lerp(0.12, -0.1, k) * h, lerp(-0.27, -0.2, k) * h, lerp(0.07, 0.08, k) * h]], elbows: [[-0.3, -0.3, 1], [-0.3, -0.3, 1]], head: [0, -0.45], face: { eye: 'wide', mouth: 'flat', brow: 1, look: [0, 1] } });
      return ret('dip');
    }
    const y = t < TA ? hip0 + v0 * t - (GR * t * t) / 2 : hip0;
    if (t < apex) {
      const k = smooth(t / apex);
      Object.assign(p, { hip: y, lean: lerp(0.3, top.lean, k), side: top.side * k, feet: [[0.02 * h, Math.max(0, y - hip0 - 0.02), 0.06 * h, 0.7, 0.1], [-0.02 * h, Math.max(0, y - hip0 - 0.05), 0.06 * h, 0.8, 0.1]] });
      p.hands = limbs([lerp(-0.1, 0.19, k) * h, lerp(-0.2, 0.2, Math.pow(k, 0.7)) * h, lerp(0.08, 0.02, k) * h], [lerp(-0.1, 0.02, k) * h, lerp(-0.2, 0.12, k) * h, lerp(0.08, 0.12, k) * h]);
      return ret('rise');
    }
    if (t < apex + 0.08) {
      const k = smooth((t - apex) / 0.08);
      Object.assign(p, { hip: y, feet: [[0.02 * h, Math.max(0, y - hip0 - 0.02), 0.06 * h, 0.7, 0.1], [-0.02 * h, Math.max(0, y - hip0 - 0.05), 0.06 * h, 0.8, 0.1]] });
      p.hands = limbs({ w: add(tip, tap, flick * k) }, top.hands[j]);
      return ret('tap');
    }
    if (t < TA) {
      const k = smooth((t - apex - 0.08) / (TA - apex - 0.08));
      Object.assign(p, { hip: y, lean: lerp(top.lean, 0.15, k), side: top.side * (1 - k), feet: [[0.03 * h, Math.max(0, y - hip0 - 0.01), 0.07 * h, lerp(0.7, 0.1, k), 0.15], [-0.02 * h, Math.max(0, y - hip0 - 0.02), 0.07 * h, lerp(0.8, 0.2, k), 0.15]], head: [0, lerp(-0.45, -0.1, k)] });
      p.hands = limbs([lerp(0.12, 0.12, k) * h, lerp(0.22, -0.12, k) * h, lerp(0.04, 0.1, k) * h], [lerp(0.02, 0.1, k) * h, lerp(0.12, -0.14, k) * h, lerp(0.12, 0.12, k) * h]);
      return ret('drop');
    }
    const k = smooth((t - TA) / 0.4);
    Object.assign(p, { hip: hip0 - 0.1 * h * Math.sin(Math.PI * Math.min(1, 0.3 + 0.7 * k)) * (1 - 0.5 * k), lean: 0.3 * (1 - k) + 0.05, side: 0, feet: [[0.03 * h, 0, 0.09 * h, 0, 0.3], [-0.03 * h, 0, 0.09 * h, 0, 0.3]], hands: [[0.12 * h, -0.14 * h, 0.12 * h], [0.12 * h, -0.14 * h, 0.12 * h]], head: [0, -0.1], face: { eye: 'dot', mouth: 'flat', brow: 0.6 } });
    return ret('land');
  };

  /* screen3d(k, opts) — a ball screen: the big man planted wide (feet 0.19 x tall apart, turned out), knees bent, upright, the arms crossed over his chest (each hand at the other shoulder) so he takes the hit legally; k 0..1 is the hit (one or two drawings): he gives 0.04 m and rocks back. opts: tall (2.08), at, heading (he faces the defender he screens). */
  IB.screen3d = (k = 0, o = {}) => {
    const h = o.tall || 2.08, p = IB.stand3d(h), u = clamp(k);
    p.at = o.at || [0, 0]; p.heading = o.heading || 0;
    const { F } = frame(p.heading);
    p.at = [p.at[0] - F[0] * 0.04 * u, p.at[1] - F[2] * 0.04 * u];
    p.hip -= 0.05 * h; p.lean = 0.06 - 0.1 * u;
    p.feet = [[0.01 * h, 0, 0.095 * h, 0, 0.3], [0.01 * h, 0, 0.095 * h, 0, 0.3]];
    p.knees = [[1, 0, 0.6], [1, 0, 0.6]];
    p.hands = [[0.1 * h, -0.07 * h, -0.09 * h], [0.11 * h, -0.05 * h, -0.09 * h]]; p.elbows = [[0, -1, 0.9], [0, -1, 0.9]];
    p.hand = ['fist', 'fist']; p.head = [0, 0.05]; p.face = { eye: u > 0.5 ? 'narrow' : 'dot', mouth: 'flat', brow: 0.8 };
    return p;
  };

  /* pass3d(t, opts) — a one-hand push pass off the dribble, t seconds from the release: the ball gathered at the chest in both hands (before -0.22 s), the passing hand (hand: 1 right) pushing it out toward the world point `target` while the other drops (-0.22 to 0), let go 0.38 m out from the chest, then the arm left out toward the target, the wrist flicked, for 0.35 s. The head turns to the world point `look` the whole time (as far as the neck goes, 1.3 rad; the eyes do the rest), so a no-look pass is `look` one way and `target` the other. opts: tall (1.9), at, heading, target, look (default the target), hand. Returns the pose, `ball` (null after the release) and releaseAt. */
  IB.pass3d = (t, o = {}) => {
    const h = o.tall || 1.9, i = o.hand == null ? 1 : o.hand, j = 1 - i, up = [0, -1, 0], tall = { tall: h };
    const p = { ...IB.stand3d(h), at: o.at || [0, 0], heading: o.heading || 0, lean: 0.14, hip: IB.stand3d(h).hip - 0.04 * h };
    p.feet = [[0.06 * h, 0, 0.07 * h, 0, 0.2], [-0.04 * h, 0, 0.07 * h, 0, 0.2]];
    const J = IB.joints3d(p, tall), tgt = o.target || add(J.chest, J.spine.F, 3), lk = o.look || tgt;
    // the head turned toward `look`, the eyes taking what the neck cannot
    const ang = Math.atan2(lk[2] - J.head[2], lk[0] - J.head[0]) - (p.heading || 0), rel = Math.atan2(Math.sin(ang), Math.cos(ang)), yaw = clamp(rel, -1.3, 1.3);
    p.head = [yaw, 0.05]; p.face = { eye: 'dot', mouth: 'flat', brow: 0.6, look: [clamp((rel - yaw) * 2 + Math.sign(rel) * 0.5, -1, 1), 0] };
    const c0 = add(add(J.chest, J.spine.F, 0.26), up, -0.12), d = sub(tgt, c0), dl = Math.hypot(d[0], d[1], d[2]) || 1, dir = [d[0] / dl, d[1] / dl, d[2] / dl];
    const releaseAt = add(c0, dir, 0.38);
    if (t < -0.22) return { ...IB.holdBall3d(p, c0, tall), head: p.head, face: p.face, releaseAt };
    if (t < 0) {
      const k = smooth((t + 0.22) / 0.22), ball = [lerp(c0[0], releaseAt[0], k), lerp(c0[1], releaseAt[1], k), lerp(c0[2], releaseAt[2], k)];
      const hands = []; hands[i] = { w: add(ball, dir, -0.13) }; hands[j] = k < 0.4 ? { w: add(add(ball, J.spine.L, side(j) * (R + 0.02)), dir, -0.03) } : [0.08 * h, -0.2 * h, 0.08 * h];
      return { ...p, hands, hand: ['open', 'open'], ball, releaseAt };
    }
    const k = smooth((t - 0.35) / 0.3), hands = [];
    hands[i] = k < 1 ? { w: add(add(c0, dir, 0.42 * (1 - 0.5 * k)), up, -0.15 * k) } : [0.06 * h, -0.22 * h, 0.06 * h]; hands[j] = [0.08 * h, -0.2 * h, 0.08 * h];
    return { ...p, hands, hand: ['open', 'relax'], ball: null, releaseAt };
  };

  /* react3d(kind, k, opts) — a player up off the bench reacting to a play, k 0..1 building it (two or three drawings): 'head' both hands on top of his head (he cannot believe it), 'mouth' both hands over his mouth, 'point' the right arm out at the play and the left fist down, 'arms' both arms flung up wide. The mouth opens, the brows go up. opts: tall, at, heading, kind as the first argument. Mix it in from IB.sit3d to get him up. */
  IB.react3d = (kind, k, o = {}) => {
    const h = o.tall || 2, p = IB.stand3d(h), u = smooth(k);
    p.at = o.at || [0, 0]; p.heading = o.heading || 0;
    p.lean = kind === 'mouth' ? 0.12 : kind === 'point' ? 0.1 : -0.06 * u; p.hip -= 0.02 * h;
    p.feet = [[0.03 * h, 0, 0.07 * h, 0, 0.25], [-0.02 * h, 0, 0.07 * h, 0, 0.25]];
    const H = {
      head: [[0.03 * h, 0.2 * h, -0.02 * h], [0.03 * h, 0.2 * h, -0.02 * h]], mouth: [[0.13 * h, 0.12 * h, -0.075 * h], [0.13 * h, 0.12 * h, -0.075 * h]],
      point: [[0.03 * h, -0.24 * h, 0.06 * h], [0.27 * h, 0.06 * h, 0.03 * h]], arms: [[0.05 * h, 0.25 * h, 0.13 * h], [0.05 * h, 0.25 * h, 0.13 * h]],
    }[kind] || [[0.01 * h, -0.28 * h, 0.035 * h], [0.01 * h, -0.28 * h, 0.035 * h]];
    const rest = p.hands;
    p.hands = [0, 1].map((n) => [lerp(rest[n][0], H[n][0], u), lerp(rest[n][1], H[n][1], u), lerp(rest[n][2], H[n][2], u)]);
    if (kind === 'head') p.elbows = [[0, 0.3, 1], [0, 0.3, 1]]; else if (kind === 'mouth') p.elbows = [[0, -1, 0.4], [0, -1, 0.4]];
    p.hand = kind === 'point' ? ['fist', 'open'] : kind === 'arms' ? ['open', 'open'] : ['open', 'open'];
    p.head = [0, kind === 'arms' ? -0.25 * u : kind === 'mouth' ? 0.1 * u : -0.05];
    p.face = { eye: 'wide', mouth: kind === 'mouth' ? 'flat' : u > 0.4 ? (kind === 'arms' ? 'shout' : 'open') : 'flat', brow: 1 };
    return p;
  };

  /* sit3d(opts) — a player on the bench: the pelvis on a seat 0.46 m up (the world point `seat`), thighs level, shins down, hands on the knees, facing the court (heading). opts: tall, seat ([x, y, z]), heading, lean (0.15), hands ('knees' | 'clap' together in front of the chest). */
  IB.sit3d = (o = {}) => {
    const h = o.tall || 2, s = o.seat || [0, -0.46, 0], p = IB.stand3d(h), { F } = frame(o.heading || 0);
    p.heading = o.heading || 0; p.at = [s[0] + F[0] * 0.05, s[2] + F[2] * 0.05]; p.hip = -s[1] + 0.07; p.lean = o.lean == null ? 0.15 : o.lean;
    p.feet = [[0.5 * h * 0.52, 0, 0.07 * h, 0, 0.1], [0.5 * h * 0.5, 0, 0.08 * h, 0, 0.2]];
    p.knees = [[0.3, 1, 0.2], [0.3, 1, 0.2]];
    p.hands = o.hands === 'clap' ? [[0.2 * h, -0.08 * h, -0.01 * h], [0.2 * h, -0.08 * h, -0.01 * h]] : [[0.18 * h, -0.2 * h, 0.03 * h], [0.18 * h, -0.2 * h, 0.03 * h]];
    p.face = { eye: 'dot', mouth: 'flat' };
    return p;
  };

  /* roar3d(k, opts) — the roar after a big basket: k 0..1 builds it (two or three drawings): the chest out and the back arched, the head thrown up, both fists clenched and pulled up by the shoulders, the elbows down and out (a flex), the mouth wide open. opts: tall, at, heading, stride (true: one foot forward, as he lands out of the move). */
  IB.roar3d = (k, o = {}) => {
    const h = o.tall || 2, p = IB.stand3d(h), u = smooth(k);
    p.at = o.at || [0, 0]; p.heading = o.heading || 0;
    p.hip -= 0.05 * h * u; p.lean = lerp(0.2, -0.16, u);
    p.feet = [[(o.stride ? 0.1 : 0.02) * h, 0, 0.09 * h, 0, 0.3], [(o.stride ? -0.08 : 0.0) * h, 0, 0.09 * h, 0, 0.3]];
    p.hands = [[lerp(0.1, 0.06, u) * h, lerp(-0.15, 0.0, u) * h, lerp(0.04, 0.13, u) * h], [lerp(0.1, 0.06, u) * h, lerp(-0.15, 0.0, u) * h, lerp(0.04, 0.13, u) * h]];   // the fists come up by the shoulders
    p.elbows = [[-0.2, -1, 0.8], [-0.2, -1, 0.8]];   // the elbows down and out: a flex
    p.hand = ['fist', 'fist']; p.head = [0, lerp(0.1, -0.4, u)]; p.face = { eye: u > 0.5 ? 'closed' : 'wide', mouth: 'open', brow: 1 };
    return p;
  };

  /* cheer3d(ph, opts) — jumping for joy: ph 0..1 is one hop (about 0.5 s), off both feet `jump` m (0.25) with both arms up and the fists shaking, the mouth open. opts: tall, at, heading, jump, arms ('up' | 'one': one fist pumping). */
  IB.cheer3d = (ph, o = {}) => {
    const h = o.tall || 2, J0 = o.jump == null ? 0.25 : o.jump, p = IB.stand3d(h), up = Math.max(0, Math.sin(Math.PI * (((ph % 1) + 1) % 1)));
    p.at = o.at || [0, 0]; p.heading = o.heading || 0;
    const air = J0 * up;
    p.hip += air - 0.05 * h * (1 - up); p.lean = -0.08;
    p.feet = p.feet.map((f, k) => [f[0], Math.max(0, air - 0.03 - 0.02 * k), f[2], 0.5 * up, f[4]]);
    const shake = Math.sin(ph * TAU * 2) * 0.04 * h;
    p.hands = o.arms === 'one' ? [[0.06 * h, -0.25 * h, 0.04 * h], [0.04 * h, 0.27 * h + shake, 0.06 * h]] : [[0.04 * h, 0.27 * h + shake, 0.1 * h], [0.04 * h, 0.27 * h - shake, 0.1 * h]];
    p.hand = ['fist', 'fist']; p.head = [0, -0.35]; p.face = { eye: 'closed', mouth: 'open', brow: 1 };
    return p;
  };
})(window);
