/* cast/soccer3d.js — football moves for the 3-D rig (figure3d.js): each one a function of k (0..1 through the move, read on the drawing grid) that returns an IB.stand3d pose, built from a few key poses with IB.mix3d between them, so a scene times a move by choosing which k each drawing shows. A strike (IB.kick3d: run in, plant, swing, contact, follow-through, land) is placed by the ball it meets, a jump (IB.header3d, IB.bicycle3d, a keeper's IB.dive3d and IB.catch3d) gets its height from the scene's own gravity through IB.lift3d, the ball in the hands or at the boot is placed by the joints (IB.throw3d, IB.trap3d), and the rest are held poses or cycles (IB.keeperSet3d, IB.celebrate3d, IB.slide3d, IB.jostle3d); IB.tug3d draws the one piece of cloth a move needs that the rig has not got, a shirt pulled out by a fist. Needs ink.js, figure.js and figure3d.js.

   Axes are IB.world's (x along the pitch, y down, z across), a pose's body frame figure3d's: heading 0 faces +x and the left side is +z. Moves are drawn for a right-footed player; foot: 0 mirrors one for the left foot (or a keeper diving the other way: dir). Numbers are for a 1.8 m player and scale with tall. */
(function (g) {
  const IB = g.IB;
  const lerp = (a, b, u) => a + (b - a) * u;
  const ease = (u) => u * u * (3 - 2 * u);
  const ANK = 0.05;   // the ankle's height over the sole, x tall (figure.js)

  // the key pose in force round k: keys [[k, pose], ...] ascending, mixed with a smoothstep between neighbours
  const along = (keys, k) => {
    if (k <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (k <= keys[i][0]) return IB.mix3d(keys[i - 1][1], keys[i][1], ease((k - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])));
    return keys[keys.length - 1][1];
  };
  // a move drawn for the right foot, turned into the left: limbs swap sides, and everything that leans or turns to one side turns to the other
  const mirror = (p) => {
    const q = { ...p, side: -(p.side || 0), twist: -(p.twist || 0) };
    if (p.head) q.head = [-p.head[0], p.head[1]];
    ['feet', 'hands', 'knees', 'elbows', 'hand'].forEach((f) => { if (p[f]) q[f] = [p[f][1], p[f][0]]; });
    return q;
  };

  /* lift3d(pose, m) — the pose raised m metres off the grass (a jump: the scene works m out from gravity, on twos): the hips and every foot given relative to the ground go up together. */
  IB.lift3d = (p, m) => ({ ...p, hip: (p.hip == null ? 1.02 : p.hip) + m, feet: p.feet.map((f) => (Array.isArray(f) ? [f[0], f[1] + m, ...f.slice(2)] : f)) });

  /* kick3d(k, opts) — a strike at a ball on the grass at opts.ball ([x, z]), the player running in along `heading`: k 0 the last stride in, 0.3 the plant (the standing foot lands beside the ball, the kicking leg cocked behind, heel up), 0.5 contact (the laces on the back of the ball: the ankle 0.16 m behind its centre and 0.15 m up with the toe pointed 1.1 rad down, the knee over it, the arms wide), 0.75 the follow-through (the leg swung through to hip height, the body leaning back), 1 landing on the kicking foot. The whole body moves on 1.75 m through the move while the standing foot stays where it planted. Returns the pose (with its `at`) and pose.ball: where the ball's centre must be at contact. opts: ball, heading, foot (1 right, 0 left), power (1 a shot; 0.5 a pass: less back-lift and follow-through), style ('instep' | 'side': the inside of the foot, toe turned out, for a pass), tall. */
  IB.kick3d = (k, o = {}) => {
    const h = o.tall || 1.8, sc = h / 1.8, hd = o.heading || 0, pw = o.power == null ? 1 : o.power, side = o.style === 'side', ball = o.ball || [0, 0];
    const F = [Math.cos(hd), Math.sin(hd)], R = [Math.sin(hd), -Math.cos(hd)];   // forward and the kicker's right on the grass
    const right = o.foot !== 0, rs = right ? 1 : -1;
    // each key: pelvis [fwd, right] of the ball and its height, the spine, the standing (left) foot and the kicking (right) foot as [fwd, right, sole height, pitch, yaw] of the ball, the hands, the kicking knee's pole
    const K = [
      [0, { pv: [-1.05, -0.17], hip: 0.97, lean: 0.24, side: 0.02, twist: 0.12, head: [0, 0.3], st: [-0.45, -0.27, 0.12, -0.3, 0.05], kf: [-1.42, -0.06, 0.04, 0.7, 0.05], hands: [[0.16, -0.14, 0.05], [-0.2, -0.16, 0.06]], kn: null }],
      [0.3, { pv: [-0.42, -0.15], hip: 0.92, lean: 0.18, side: 0.22, twist: 0.28, head: [0.1, 0.35], st: [-0.06, -0.27, 0, 0, 0.12], kf: [-0.74 - 0.1 * pw, 0.0, 0.3 + 0.34 * pw, 1.45, 0.1], hands: [[0.2, -0.22, 0.42], [-0.26, -0.38, 0.18]], kn: [1, -0.6, 0.15] }],
      [0.5, { pv: [-0.3, -0.12], hip: 0.9, lean: 0.32, side: 0.26, twist: -0.02, head: [0.05, 0.45], st: [-0.06, -0.27, 0, 0, 0.12], kf: side ? [-0.13, 0.03, 0.03, 0.05, 1.25] : [-0.16, 0.0, 0.065, 1.1, 0.06], hands: [[0.12, -0.14, 0.48], [-0.24, -0.36, 0.22]], kn: [1, 0.2, 0.05] }],
      [0.75, { pv: [0.2, -0.08], hip: 0.98, lean: -0.08 * pw, side: 0.12, twist: -0.38, head: [0, 0.25], st: [-0.06, -0.27, 0.02 * pw, 0.45 * pw, 0.12], kf: [0.4 + 0.42 * pw, -0.08, 0.12 + 0.58 * pw, 0.55, 0.0], hands: [[-0.12, -0.14, 0.36], [0.26, -0.1, 0.16]], kn: [1, 0.6, 0] }],
      [1, { pv: [0.72, -0.1], hip: 0.97, lean: 0.16, side: 0.02, twist: -0.12, head: [0, 0.15], st: [0.22, -0.28, 0.16, 0.9, 0.05], kf: [0.98, -0.04, 0, -0.15, 0.05], hands: [[-0.12, -0.15, 0.06], [0.18, -0.14, 0.06]], kn: null }],
    ];
    // the key fields between two keys, number by number
    let a = K[0][1], b = K[0][1], u = 0;
    for (let i = 1; i < K.length; i++) if (k <= K[i][0] || i === K.length - 1) { a = K[i - 1][1]; b = K[i][1]; u = ease(Math.max(0, Math.min(1, (k - K[i - 1][0]) / (K[i][0] - K[i - 1][0])))); break; }
    const m = (x, y) => (Array.isArray(x) ? x.map((v, j) => m(v, y[j])) : lerp(x, y, u));
    const c = {}; Object.keys(a).forEach((f) => { c[f] = a[f] && b[f] ? m(a[f], b[f]) : u < 0.5 ? a[f] : b[f]; });
    const at = [ball[0] + (F[0] * c.pv[0] + R[0] * c.pv[1] * rs) * sc, ball[1] + (F[1] * c.pv[0] + R[1] * c.pv[1] * rs) * sc];
    // a foot given against the ball, put back relative to the pelvis in the body frame ([fwd, up, outward from the midline])
    const foot = (q, out) => { const wx = ball[0] + (F[0] * q[0] + R[0] * q[1] * rs) * sc - at[0], wz = ball[1] + (F[1] * q[0] + R[1] * q[1] * rs) * sc - at[1]; return [wx * F[0] + wz * F[1], q[2] * sc, (wx * R[0] + wz * R[1]) * rs * out, q[3], q[4]]; };
    let p = { ...IB.stand3d(h), at, heading: hd, hip: c.hip * sc, lean: c.lean, side: c.side, twist: c.twist, head: c.head, feet: [foot(c.st, -1), foot(c.kf, 1)], hands: c.hands.map((x) => x.map((v) => v * sc)), hand: ['open', 'fist'] };
    if (c.kn) p.knees = [null, c.kn];
    p.elbows = [[-0.3, -1, 0.4], [-0.6, -0.7, 0.4]];   // the balancing arms hang their elbows down, not back
    if (!right) p = mirror(p);
    p.at = at;
    p.ball = [ball[0], -0.11, ball[1]];
    return p;
  };

  /* run3d(path, tau, opts) — a player running along a path [[tau, x, z], ...] (s and metres, tau ascending): at time tau the pose of IB.stride3d placed on the path and turned along it, its phase counted from the distance covered so a planted boot stays put. The gait follows the speed of each leg of the path: standing under 0.4 m/s, a walk under 2.2, a run whose step lengthens and stance shortens toward a sprint at 8.5 m/s (step 0.3, stance 0.24: STYLE's sprint). The heading turns over 0.12 s round each waypoint instead of snapping. Returns the pose with ph (the phase) and v (m/s). opts: tall, lean (a sprint's 0.3 by default above 6 m/s). */
  IB.run3d = (path, tau, o = {}) => {
    const h = o.tall || 1.8, gait = (v) => (v < 0.4 ? null : v < 2.2 ? { kind: 'walk', tall: h } : { kind: 'run', tall: h, step: Math.min(0.3, 0.22 + Math.max(0, v - 4) * 0.0178), stance: Math.max(0.24, 0.3 - Math.max(0, v - 4) * 0.0133), lean: v > 6 ? 0.3 : 0.22 });
    const legs = path.slice(1).map((b, i) => { const a = path[i], d = Math.hypot(b[1] - a[1], b[2] - a[2]), dt = Math.max(1e-6, b[0] - a[0]); return { a, b, d, v: d / dt, hd: Math.atan2(b[2] - a[2], b[1] - a[1]) }; });
    let ph = 0, cur = legs[legs.length - 1], u = 1;
    for (const L of legs) {
      const g0 = gait(L.v), sl = g0 ? IB.strideLen(g0) : 1;
      if (tau <= L.b[0]) { cur = L; u = Math.max(0, (tau - L.a[0]) / (L.b[0] - L.a[0])); if (g0) ph += (L.d * u) / sl; break; }
      if (g0) ph += L.d / sl;
    }
    const at = [cur.a[1] + (cur.b[1] - cur.a[1]) * u, cur.a[2] + (cur.b[2] - cur.a[2]) * u];
    // the heading: this leg's, eased into the next leg's (or out of the last one's) within 0.12 s of a waypoint; a standing leg keeps the heading it arrived with
    const ang = (L) => { let i = legs.indexOf(L); while (i > 0 && legs[i].v < 0.4) i--; return legs[i].hd; };
    const turn = (a, b, w) => a + ((((b - a + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) - Math.PI) * w;
    const i = legs.indexOf(cur), W = 0.12;
    let hd = ang(cur);
    if (i + 1 < legs.length && cur.b[0] - tau < W) hd = turn(hd, ang(legs[i + 1]), 0.5 * (1 - (cur.b[0] - tau) / W));
    if (i > 0 && tau - cur.a[0] < W) hd = turn(ang(legs[i - 1]), hd, 0.5 + 0.5 * ((tau - cur.a[0]) / W));
    const g0 = gait(cur.v), base = g0 ? IB.stride3d(ph, { ...g0, ...(o.lean != null ? { lean: o.lean } : {}) }) : IB.stand3d(h);
    return { ...base, at, heading: hd, ph, v: cur.v };
  };

  /* header3d(k, opts) — a standing jump to head the ball: k 0 the crouch (arms back), 0.25 the take-off (arms thrown up), 0.55 the top, arched back with the head drawn back and the arms out, 0.7 the contact (the head snaps forward through the ball), 1 the landing crouch. The pose stays on the grass: raise it with IB.lift3d by the jump's height. opts: tall. */
  IB.header3d = (k, o = {}) => {
    const h = o.tall || 1.8, s = h / 1.8, st = IB.stand3d(h);
    const P = (hip, lean, head, feet, hands, extra = {}) => ({ ...st, hip: hip * s, lean, head, feet: feet.map((f) => [f[0] * s, f[1] * s, f[2] * s, f[3], f[4] || 0.1]), hands: hands.map((x) => x.map((v) => v * s)), ...extra });
    return along([
      [0, P(0.78, 0.38, [0, 0.1], [[0.08, 0, 0.13, 0], [-0.06, 0, 0.13, 0]], [[-0.24, -0.1, 0.08], [-0.24, -0.1, 0.08]])],
      [0.25, P(1.0, 0.08, [0, -0.1], [[0.02, 0, 0.1, 0.9], [-0.04, 0, 0.1, 0.9]], [[0.22, 0.22, 0.12], [0.22, 0.22, 0.12]])],
      [0.55, P(1.0, -0.28, [0, -0.35], [[0.0, 0.1, 0.1, 0.7], [-0.14, 0.18, 0.1, 0.9]], [[0.02, 0.06, 0.4], [0.02, 0.06, 0.4]], { elbows: [[-0.4, 0.5, 0.6], [-0.4, 0.5, 0.6]] })],
      [0.7, P(1.0, 0.32, [0, 0.55], [[0.08, 0.1, 0.1, 0.6], [-0.08, 0.14, 0.1, 0.8]], [[-0.12, -0.02, 0.34], [-0.12, -0.02, 0.34]], { face: { eye: 'closed', mouth: 'flat', brow: 0.6 } })],
      [1, P(0.84, 0.3, [0, 0.2], [[0.1, 0, 0.14, 0], [-0.1, 0, 0.14, 0]], [[0.12, -0.12, 0.14], [0.12, -0.12, 0.14]])],
    ], k);
  };

  /* keeperSet3d(opts) — the keeper set for a shot: low on bent knees, feet wide and on the toes, the body forward, both hands open in front at the knees. opts: tall, bounce (0..1: a little hop on the toes, for a keeper waiting). */
  IB.keeperSet3d = (o = {}) => {
    const h = o.tall || 1.8, s = h / 1.8, b = o.bounce || 0;
    return { ...IB.stand3d(h), hip: (0.8 + 0.04 * b) * s, lean: 0.34, head: [0, -0.22], feet: [[0.04 * s, 0.02 * b * s, 0.24 * s, 0.25, 0.25], [0.04 * s, 0.02 * b * s, 0.24 * s, 0.25, 0.25]], knees: [[1, 0, 0.5], [1, 0, 0.5]], hands: [[0.27 * s, -0.12 * s, 0.13 * s], [0.27 * s, -0.12 * s, 0.13 * s]], elbows: [[-0.5, -0.5, 0.8], [-0.5, -0.5, 0.8]], hand: ['open', 'open'], face: { eye: 'dot', mouth: 'flat', brow: 0.7 } };
  };

  // the feet of a body tipped `tip` rad toward its left (a dive): both legs run down the spine from the hips, `spread` m apart at the ankles, the knees bent by `bend` (0 straight); hip is the pelvis height
  const tippedFeet = (h, hip, tip, spread, bend = 0, pitch = 0.6) => {
    const L = (0.52 - 0.04 * bend) * h, down = L * Math.cos(tip), lat = -L * Math.sin(tip);   // lat: toward the body's left (+) or right (-)
    return [0, 1].map((i) => { const out = i ? -1 : 1, s = (lat + out * spread / 2 + out * 0.05 * h * Math.cos(tip)) * out; return [bend * 0.18 * h, Math.max(0, hip - down - ANK * h), s, pitch, 0.1]; });
  };

  /* dive3d(k, opts) — a keeper's dive to one side: k 0 the set, 0.2 the step toward the ball (the near leg loads), 0.45 the launch (the far leg pushes, the arms go up toward the ball), 0.65 full stretch (body nearly flat in the air, arms straight up past the head, fingers spread), 1 down on the grass on the side. The scene lifts the pose (IB.lift3d) along its jump, moves `at` sideways with the dive and turns `heading` to face the shot. opts: dir (1 toward the keeper's left, -1 his right), high (0 a low dive along the grass .. 1 the top corner: the body tips less and the arms reach higher), tall. */
  IB.dive3d = (k, o = {}) => {
    const h = o.tall || 1.8, s = h / 1.8, hi = o.high == null ? 0.5 : o.high, set = IB.keeperSet3d(o);
    const tipF = 1.45 - 0.35 * hi, armUp = [0.04 * s, 0.5 * s, 0.03 * s];
    const keys = [
      [0, set],
      [0.2, { ...set, hip: 0.74 * s, side: 0.22, lean: 0.25, head: [0.3, -0.1], feet: [[0.05 * s, 0, 0.42 * s, 0, 0.5], [0.03 * s, 0, 0.12 * s, 0.4, 0.1]], knees: [[0.8, 0, 1], [1, 0, 0.2]], hands: [[0.2 * s, 0.05 * s, 0.25 * s], [0.25 * s, 0, 0.05 * s]] }],
      [0.45, { ...set, hip: 0.9 * s, side: 0.75, lean: 0.12, head: [0.15, -0.2], feet: tippedFeet(h, 0.9 * s, 0.75, 0.22, 0.5, 0.5), knees: [[1, 0, 0], [1, 0, 0]], hands: [[0.08 * s, 0.42 * s, 0.1 * s], [0.16 * s, 0.36 * s, 0.0]], elbows: [[-0.3, -0.2, 1], [-0.3, -0.2, 1]], face: { eye: 'wide', mouth: 'open', brow: 0.6 } }],
      [0.65, { ...set, hip: 0.95 * s, side: tipF, lean: 0.08, head: [0.1, -0.15], feet: tippedFeet(h, 0.95 * s, tipF, 0.16, 0.12, 0.6), knees: [[1, 0, 0], [1, 0, 0]], hands: [armUp, [0.1 * s, 0.48 * s, -0.03 * s]], elbows: [[-0.3, -0.1, 1], [-0.3, -0.1, 1]], face: { eye: 'wide', mouth: 'open', brow: 0.6 } }],
      [1, { ...set, hip: 0.22 * s, side: 1.52, lean: 0.12, head: [0.1, 0.1], feet: tippedFeet(h, 0.22 * s, 1.52, 0.28, 0.7, 0.4), knees: [[1, 0, 0], [1, 0, 0]], hands: [[0.12 * s, 0.42 * s, 0.1 * s], [0.25 * s, 0.32 * s, -0.08 * s]], elbows: [[-0.3, -0.1, 1], [-0.3, -0.1, 1]], face: { eye: 'closed', mouth: 'flat', brow: 0.5 } }],
    ];
    const p = along(keys, k);
    return (o.dir || 1) > 0 ? p : mirror(p);
  };

  /* bicycle3d(k, opts) — the overhead kick, for a right-footed striker with his back to the goal: k 0 the take-off (the left knee driven up), 0.3 falling back as the left leg swings high, 0.55 contact (the body flat in the air on its back, the right foot over the head and the left scissored down), 0.8 the legs past each other, the arms reaching for the grass, 1 down on the back. Raise it with IB.lift3d along the jump. opts: foot (1 right, 0 left), tall. */
  IB.bicycle3d = (k, o = {}) => {
    const h = o.tall || 1.8, s = h / 1.8, st = IB.stand3d(h);
    const P = (hip, lean, head, feet, hands, extra = {}) => ({ ...st, hip: hip * s, lean, head, feet: feet.map((f) => [f[0] * s, f[1] * s, f[2] * s, f[3], f[4] || 0.1]), hands: hands.map((x) => x.map((v) => v * s)), hand: ['open', 'open'], ...extra });
    const p = along([
      [0, P(0.98, -0.1, [0, -0.1], [[0.42, 0.42, 0.12, 0.5], [-0.12, 0, 0.12, 0.6]], [[0.2, 0.05, 0.25], [-0.15, -0.05, 0.3]], { knees: [[1, 0.6, 0], null] })],
      [0.3, P(1.05, -0.75, [0, -0.25], [[0.62, 1.05, 0.12, 0.6], [0.05, 0.12, 0.12, 0.8]], [[0.0, -0.05, 0.42], [0.0, -0.05, 0.42]], { knees: [[1, 0.3, 0], [1, -0.2, 0]] })],
      [0.55, P(1.05, -1.45, [0, 0.55], [[0.62, 0.62, 0.12, 0.6], [-0.18, 1.85, 0.08, 0.9]], [[-0.05, -0.12, 0.42], [-0.05, -0.12, 0.42]], { knees: [[1, 0.5, 0], [0.2, 1, 0]], face: { eye: 'dot', mouth: 'flat', brow: 0.6 } })],
      [0.8, P(0.85, -1.5, [0, 0.4], [[0.3, 1.5, 0.12, 0.6], [0.55, 0.8, 0.12, 0.8]], [[-0.3, -0.28, 0.3], [-0.3, -0.28, 0.3]], { knees: [[1, 0.6, 0], [1, 0.6, 0]] })],
      [1, P(0.16, -1.52, [0, 0.45], [[0.75, 0.38, 0.14, 0.4], [0.82, 0.22, 0.14, 0.4]], [[-0.25, -0.25, 0.35], [-0.25, -0.25, 0.35]], { knees: [[0.4, 1, 0], [0.4, 1, 0]] })],
    ], k);
    return o.foot === 0 ? mirror(p) : p;
  };

  /* celebrate3d(k, opts) — after a goal. kind 'wings': running with both arms spread like wings (k is the run's phase, IB.stride3d's ph: move `at` by IB.strideLen x ph), the mouth open; 'fists': both fists pumped above the head, shouting (k 0..1 brings them up, then hold); 'point': one finger to the sky. opts: kind, tall, run (IB.stride3d opts for 'wings'), base (a running pose to spread the arms on instead, e.g. IB.run3d's: then k is not read). */
  IB.celebrate3d = (k, o = {}) => {
    const h = o.tall || 1.8, s = h / 1.8, kind = o.kind || 'wings', shout = { eye: 'closed', mouth: 'shout', brow: -0.4 };
    if (kind === 'wings') { const p = o.base || IB.stride3d(k, { tall: h, lean: 0.12, ...(o.run || {}) }); return { ...p, hands: [[-0.17 * s, -0.2 * s, 0.44 * s], [-0.17 * s, -0.2 * s, 0.44 * s]], elbows: [[-0.4, -1, 0.2], [-0.4, -1, 0.2]], hand: ['open', 'open'], head: [0, -0.25], face: shout }; }
    const st = { ...IB.stand3d(h), feet: [[0.02 * s, 0, 0.12 * s, 0, 0.15], [0.02 * s, 0, 0.12 * s, 0, 0.15]], head: [0, -0.3], face: shout };
    if (kind === 'point') return IB.mix3d(st, { ...st, hands: [[0.1 * s, 0.5 * s, 0.08 * s], [0.08 * s, -0.27 * s, 0.05 * s]], hand: ['open', 'relax'], head: [0, -0.5], face: { eye: 'dot', mouth: 'smile' } }, ease(Math.min(1, k * 2)));
    return IB.mix3d({ ...st, hands: [[0.1 * s, -0.2 * s, 0.1 * s], [0.1 * s, -0.2 * s, 0.1 * s]], hand: ['fist', 'fist'] }, { ...st, lean: -0.15, hands: [[0.05 * s, 0.42 * s, 0.14 * s], [0.05 * s, 0.42 * s, 0.14 * s]], hand: ['fist', 'fist'], elbows: [[-0.5, 0, 1], [-0.5, 0, 1]] }, ease(Math.min(1, k * 2)));
  };

  /* despair3d(k, opts) — a player who has just missed: k 0..1 brings both hands up onto the head and folds the body; kind 'stand' (bent at the waist, looking at the grass) or 'crouch' (squatting on the heels). opts: kind, tall. */
  IB.despair3d = (k, o = {}) => {
    const h = o.tall || 1.8, s = h / 1.8, st = { ...IB.stand3d(h), feet: [[0.02 * s, 0, 0.12 * s, 0, 0.2], [0.02 * s, 0, 0.12 * s, 0, 0.2]] };
    const head = { hands: [[0.12 * s, 0.24 * s, 0.02 * s], [0.12 * s, 0.24 * s, 0.02 * s]], elbows: [[0.3, 0.2, 1], [0.3, 0.2, 1]], hand: ['open', 'open'], face: { eye: 'closed', mouth: 'frown', brow: 0.9 } };
    const end = o.kind === 'crouch'
      ? { ...st, ...head, hip: 0.48 * s, lean: 0.55, head: [0, 0.5], feet: [[0.12 * s, 0, 0.16 * s, -0.1, 0.3], [0.12 * s, 0, 0.16 * s, -0.1, 0.3]], knees: [[1, 0.2, 0.5], [1, 0.2, 0.5]] }
      : { ...st, ...head, hip: 0.97 * s, lean: 0.45, head: [0, 0.55] };
    return IB.mix3d(st, end, ease(Math.min(1, k)));
  };

  /* catch3d(k, opts) — a keeper coming for a cross and taking it at the top of his jump: k 0 the last step in, low, 0.25 the take-off off the left foot with the right knee driven up (the knee that keeps a striker off him) and both arms rising, 0.5 the catch, both arms straight up and a little forward with the hands open behind the ball and the eyes on it, 0.75 the ball pulled down into the chest, the elbows in, 1 landing with it hugged there. The pose stays on the grass: lift it with IB.lift3d (the top of the jump on the catch). Put the ball between the wrists, a little in front (IB.joints3d), from k 0.5. opts: tall. */
  IB.catch3d = (k, o = {}) => {
    const h = o.tall || 1.8, s = h / 1.8, st = IB.stand3d(h);
    const P = (hip, lean, head, feet, hands, extra = {}) => ({ ...st, hip: hip * s, lean, head, feet: feet.map((f) => [f[0] * s, f[1] * s, f[2] * s, f[3], f[4] || 0.1]), hands: hands.map((x) => x.map((v) => v * s)), hand: ['open', 'open'], ...extra });
    const chest = [[0.24, -0.16, -0.02], [0.24, -0.16, -0.02]], elIn = [[-0.4, -1, 0.2], [-0.4, -1, 0.2]];
    return along([
      [0, P(0.84, 0.3, [0, -0.2], [[0.12, 0, 0.12, 0], [-0.3, 0.06, 0.12, 0.7]], [[-0.18, -0.22, 0.12], [-0.18, -0.22, 0.12]], { face: { eye: 'dot', mouth: 'flat', brow: 0.7 } })],
      [0.25, P(1.0, 0.04, [0, -0.35], [[0.02, 0.05, 0.12, 0.9], [0.28, 0.42, 0.12, 0.4]], [[0.2, 0.3, 0.12], [0.2, 0.3, 0.12]], { knees: [null, [1, 0.4, 0]], face: { eye: 'wide', mouth: 'flat', brow: 0.5 } })],
      [0.5, P(1.02, -0.06, [0, -0.6], [[-0.04, 0.08, 0.12, 0.8], [0.26, 0.4, 0.12, 0.4]], [[0.14, 0.58, 0.04], [0.14, 0.58, 0.04]], { knees: [null, [1, 0.4, 0]], elbows: [[-0.3, 0, 1], [-0.3, 0, 1]], face: { eye: 'wide', mouth: 'open', brow: 0.5 } })],
      [0.75, P(1.0, 0.12, [0, -0.1], [[0.0, 0.08, 0.12, 0.6], [0.18, 0.25, 0.12, 0.4]], chest, { knees: [null, [1, 0.2, 0]], elbows: elIn, face: { eye: 'dot', mouth: 'flat', brow: 0.6 } })],
      [1, P(0.86, 0.28, [0, 0.1], [[0.08, 0, 0.14, 0], [-0.08, 0, 0.14, 0]], chest, { elbows: elIn, face: { eye: 'dot', mouth: 'flat', brow: 0.6 } })],
    ], k);
  };

  /* throw3d(k, opts) — a keeper's overarm throw (the javelin action that sends a ball 40 m), right-handed: k 0 the last stride with the ball drawn back low in the right hand and the left arm out ahead, 0.3 the plant (left foot down in front, the body leaning back and the shoulders turned away, the ball cocked behind the head), 0.55 the release (the arm straight up and forward over the shoulder, the shoulders whipped round, the body tipping onto the front foot), 0.8 the follow-through (the arm swept down across the body, the back foot coming through), 1 standing on both feet watching it go. The ball is in the right hand (IB.joints3d's wrists[1]) until k 0.55. The pose travels 0.9 m forward through the move: move `at` with pose.step x tall / 1.8. opts: tall. */
  IB.throw3d = (k, o = {}) => {
    const h = o.tall || 1.8, s = h / 1.8, st = IB.stand3d(h);
    const P = (hip, lean, twist, head, feet, hands, extra = {}) => ({ ...st, hip: hip * s, lean, twist, head, feet: feet.map((f) => [f[0] * s, f[1] * s, f[2] * s, f[3], f[4] || 0.1]), hands: hands.map((x) => x.map((v) => v * s)), hand: ['open', 'relax'], ...extra });
    const p = along([
      [0, P(0.95, 0.1, -0.35, [0.3, 0], [[0.3, 0.12, 0.1, 0.4], [-0.25, 0, 0.12, 0.3]], [[0.38, 0.0, 0.12], [-0.34, -0.2, 0.14]], { face: { eye: 'narrow', mouth: 'flat', brow: 0.7 } })],
      [0.3, P(0.92, -0.18, -0.75, [0.6, -0.05], [[0.45, 0, 0.13, 0, 0.1], [-0.45, 0.03, 0.13, 0.7, 0.3]], [[0.42, 0.2, 0.06], [-0.32, 0.32, 0.18]], { elbows: [null, [-0.6, 0.2, 1]], face: { eye: 'narrow', mouth: 'flat', brow: 0.8 } })],
      [0.55, P(0.93, 0.22, 0.25, [0, -0.1], [[0.45, 0, 0.13, 0, 0.1], [-0.38, 0.06, 0.13, 1.1, 0.3]], [[-0.05, -0.38, 0.2], [0.32, 0.46, 0.04]], { elbows: [null, [-0.3, 0.5, 0.6]], hand: ['fist', 'open'], face: { eye: 'narrow', mouth: 'open', brow: 0.4 } })],
      [0.8, P(0.92, 0.5, 0.55, [-0.2, 0.15], [[0.45, 0, 0.13, 0, 0.1], [0.0, 0.3, 0.12, 0.8, 0.1]], [[-0.25, -0.3, 0.2], [0.35, -0.38, -0.12]], { hand: ['open', 'open'], face: { eye: 'dot', mouth: 'flat', brow: 0.5 } })],
      [1, P(0.98, 0.15, 0.1, [-0.15, 0], [[0.06, 0, 0.12, 0, 0.1], [0.06, 0, 0.12, 0, 0.1]], [[0.05, -0.38, 0.06], [0.08, -0.36, 0.06]], { hand: ['relax', 'open'], face: { eye: 'dot', mouth: 'flat', brow: 0.4 } })],
    ], k);
    p.step = 0.9 * ease(Math.min(1, k / 0.9));
    return p;
  };

  /* trap3d(k, opts) — a first touch on a ball dropping out of the sky, taken on the right instep: k 0 standing on the left leg with the eyes on the ball and the right foot lifted to meet it (toes up, turned out so the instep faces it), 0.4 the contact 0.25 m up, 0.7 the foot drawn back down with the ball to kill its pace (the cushion), 1 the foot back on the grass in front with the ball dead beside it. The arms are out for balance throughout. opts: foot (1 right, 0 left), tall. The touch's contact point is the right foot's inside: IB.joints3d's ankles[1] plus the foot's L (inward) x 0.06 and its F x 0.06. */
  IB.trap3d = (k, o = {}) => {
    const h = o.tall || 1.8, s = h / 1.8, st = IB.stand3d(h);
    const P = (hip, lean, head, lf, rf, extra = {}) => ({ ...st, hip: hip * s, lean, side: -0.08, head, feet: [[lf[0] * s, lf[1] * s, lf[2] * s, lf[3], lf[4]], [rf[0] * s, rf[1] * s, rf[2] * s, rf[3], rf[4]]], hands: [[0.05 * s, -0.12 * s, 0.32 * s], [0.08 * s, -0.08 * s, 0.34 * s]], elbows: [[-0.3, -0.8, 0.6], [-0.3, -0.8, 0.6]], hand: ['open', 'open'], ...extra });
    const p = along([
      [0, P(0.95, 0.12, [0, 0.35], [-0.04, 0, 0.12, 0, 0.2], [0.2, 0.3, 0.12, -0.5, 0.9], { knees: [null, [1, 0.3, 0.6]], face: { eye: 'narrow', mouth: 'flat', brow: 0.6, look: [0, 0.6] } })],
      [0.4, P(0.94, 0.16, [0, 0.5], [-0.04, 0, 0.12, 0, 0.2], [0.18, 0.22, 0.12, -0.35, 1.0], { knees: [null, [1, 0.3, 0.6]], face: { eye: 'narrow', mouth: 'flat', brow: 0.6, look: [0, 0.8] } })],
      [0.7, P(0.92, 0.2, [0, 0.55], [-0.04, 0, 0.12, 0, 0.2], [0.08, 0.06, 0.12, -0.1, 0.8], { knees: [null, [1, 0.2, 0.4]], face: { eye: 'narrow', mouth: 'flat', brow: 0.5, look: [0, 0.8] } })],
      [1, P(0.96, 0.18, [0, 0.4], [-0.08, 0, 0.12, 0.3, 0.1], [0.3, 0, 0.12, -0.1, 0.1], { face: { eye: 'dot', mouth: 'flat', brow: 0.4 } })],
    ], k);
    return o.foot === 0 ? mirror(p) : p;
  };

  /* wall3d(k, opts) — a man in a free-kick wall: feet together, shoulder to shoulder, both hands cupped low in front to cover himself, chin down; k 0..1 is the jump as the kick comes (0.2 the dip, 0.35 off the grass with the legs together and the body turned a touch away, 0.8 coming down, 1 landed). Lift it with IB.lift3d (0.3-0.4 m). opts: tall, flinch (0..1: the face screwed up and the head turned away from the ball, for the drawings round the kick). */
  IB.wall3d = (k, o = {}) => {
    const h = o.tall || 1.8, s = h / 1.8, fl = o.flinch || 0;
    const base = { ...IB.stand3d(h), hip: 0.98 * s, lean: 0.06, head: [0.25 * fl, 0.15 - 0.15 * fl], feet: [[0.02 * s, 0, 0.08 * s, 0, 0.1], [0.02 * s, 0, 0.08 * s, 0, 0.1]], hands: [[0.16 * s, -0.4 * s, -0.12 * s], [0.18 * s, -0.42 * s, -0.12 * s]], elbows: [[-0.2, -1, 0.6], [-0.2, -1, 0.6]], hand: ['open', 'open'], face: { eye: fl > 0.5 ? 'closed' : 'narrow', mouth: 'flat', brow: 0.7 } };
    return along([
      [0, base],
      [0.2, { ...base, hip: 0.86 * s, lean: 0.2, knees: [[1, 0, 0.2], [1, 0, 0.2]] }],
      [0.35, { ...base, hip: 1.0 * s, lean: 0.0, twist: 0.25 * fl, feet: [[-0.02 * s, 0.06 * s, 0.08 * s, 0.7, 0.1], [-0.02 * s, 0.06 * s, 0.08 * s, 0.7, 0.1]] }],
      [0.8, { ...base, hip: 0.99 * s, lean: 0.05, twist: 0.2 * fl, feet: [[0.0, 0.03 * s, 0.09 * s, 0.4, 0.1], [0.0, 0.03 * s, 0.09 * s, 0.4, 0.1]] }],
      [1, { ...base, hip: 0.9 * s, lean: 0.15, knees: [[1, 0, 0.2], [1, 0, 0.2]] }],
    ], k);
  };

  /* jostle3d(k, opts) — a player fighting for room in a crowded box before a set piece: knees bent, feet wide, leaning into the man beside him and shuffling his feet (k: the shuffle's cycle, two short steps a cycle; give it a new value on twos), one hand gripping and the other shoving. opts.grip is a world point the right hand holds (a fistful of shirt: see IB.tug3d) and opts.push one the left hand leans on (a shoulder, a back); without them the arms are held out low and wide, feeling for the man. The head looks up the way the ball will come (opts.look, rad of head yaw). opts: tall, grip, push, look. */
  IB.jostle3d = (k, o = {}) => {
    const h = o.tall || 1.8, s = h / 1.8, ph = ((k % 1) + 1) % 1, a = Math.sin(ph * 2 * Math.PI);
    const lift = (u) => 0.07 * s * Math.max(0, Math.sin(u * 4 * Math.PI)) * (u < 0.25 ? 1 : 0);
    return {
      ...IB.stand3d(h), hip: (0.9 + 0.015 * a) * s, lean: 0.24, side: 0.05 * a, twist: 0.12 * a, head: [o.look || 0, -0.12],
      feet: [[0.06 * s + 0.05 * s * a, lift(ph), 0.2 * s, 0, 0.3], [-0.06 * s - 0.05 * s * a, lift((ph + 0.5) % 1), 0.2 * s, 0, 0.3]],
      knees: [[1, 0, 0.4], [1, 0, 0.4]],
      hands: [o.push ? { w: o.push } : [0.24 * s, -0.08 * s, 0.26 * s], o.grip ? { w: o.grip } : [0.24 * s, -0.08 * s, 0.26 * s]],
      elbows: [[-0.3, -0.6, 0.8], [-0.3, -0.6, 0.8]], hand: ['open', o.grip ? 'fist' : 'open'],
      face: { eye: 'dot', mouth: 'flat', brow: 0.75 },
    };
  };

  /* tug3d(ctx, map, opts) — a shirt pulled out from a player's back by a fist: a fold of the shirt's colour from a 0.24 m patch on the back (opts.back, a world point on the shirt) narrowing to the grip (opts.grip, the hand's world point), with two creases running from the grip into the cloth. Returns { z, draw } to sort with the players (z the grip's depth, so it is drawn over the man pulled and under the hand that pulls when the scene draws the puller after it). opts: back, grip, color (the shirt's), w (0.24), seed. */
  IB.tug3d = (ctx, map, o = {}) => {
    const b = o.back, gp = o.grip, w = (o.w || 0.24) / 2, seed = o.seed || 5100;
    const d = [gp[0] - b[0], gp[1] - b[1], gp[2] - b[2]], dl = Math.hypot(d[0], d[2]) || 1, side = [-d[2] / dl, 0, d[0] / dl];
    const P = (q, k, u) => [q[0] + side[0] * k + d[0] * u, q[1] + d[1] * u, q[2] + side[2] * k + d[2] * u];
    return { z: map(gp)[2], draw: () => {
      const q = [P(b, -w, 0), P(b, -w * 0.55, 0.55), P(gp, -0.04, 0), P(gp, 0.04, 0), P(b, w * 0.55, 0.55), P(b, w, 0)].map(map);
      if (q.some((p) => p[2] < -map.f * 0.8)) return;
      const px = (map.U * map.f) / (map.f + map(gp)[2]), lw = Math.max(1, Math.min(9, 1.8 + (1.8 * px) / 280));
      IB.ink(ctx, q.map((p) => [p[0], p[1]]), { closed: true, smooth: true, fill: o.color || IB.C.navy, w: lw, seed });
      [-0.45, 0.45].forEach((k, i) => { const c = [map(P(gp, k * 0.06, -0.12)), map(P(b, k * w * 0.9, 0.15))]; IB.ink(ctx, c.map((p) => [p[0], p[1]]), { w: lw * 0.6, seed: seed + 3 + i, grain: 0 }); });
    } };
  };

  /* slide3d(k, opts) — sliding on the grass, k 0 the drop (the body still running) to 1 the slide's end. kind 'knees': the knee slide of a celebration (on both knees, shins flat behind, the body upright and leaning back, arms flung wide, shouting); 'tackle': a slide tackle (the hips on the grass, the body laid back, the right leg straight out along the grass, the left folded under, a hand down behind). The scene moves `at` along the slide (an even slowing). opts: kind, tall. */
  IB.slide3d = (k, o = {}) => {
    const h = o.tall || 1.8, s = h / 1.8, run = IB.stride3d(0.1, { tall: h, step: 0.3, stance: 0.24 });
    const end = o.kind === 'tackle'
      ? { ...IB.stand3d(h), hip: 0.26 * s, lean: -1.05, side: 0.15, head: [0.1, 0.65], feet: [[0.12 * s, 0.0, 0.2 * s, 0.4, 0.6], [0.9 * s, 0.04 * s, 0.1 * s, -0.35, 0.1]], knees: [[0.3, 1, 1], [1, 0.4, 0]], hands: [[-0.12 * s, -0.42 * s, 0.22 * s], [0.25 * s, 0.05 * s, 0.32 * s]], hand: ['open', 'open'], face: { eye: 'dot', mouth: 'flat', brow: 0.7 } }
      : { ...IB.stand3d(h), hip: 0.52 * s, lean: -0.32, head: [0, -0.4], feet: [[-0.5 * s, 0.0, 0.14 * s, 2.9, 0], [-0.5 * s, 0.0, 0.14 * s, 2.9, 0]], knees: [[1, -0.2, 0.1], [1, -0.2, 0.1]], hands: [[0.12 * s, 0.22 * s, 0.42 * s], [0.12 * s, 0.22 * s, 0.42 * s]], elbows: [[-0.3, -1, 0.3], [-0.3, -1, 0.3]], hand: ['open', 'open'], face: { eye: 'closed', mouth: 'shout', brow: -0.4 } };
    return k <= 0 ? run : IB.mix3d(run, end, ease(Math.min(1, k / 0.35)));
  };
})(window);
