/* cast/aviators.js — the people of the carrier and the cockpit. Needs ink.js, figure.js and marks.js. The deck crew stand on the side-view rig (IB.figure) in jerseys of one palette colour each, the way a flight deck sorts its crews by colour, with a cranial helmet, goggles and ear defenders drawn over the rig's head (IB.crew), and the signals they give a jet as named drawings (IB.deckSignal: the director's beckon and hold, handing the jet over, the shooter's run-up circle and the launch crouch-and-point, the crouch against the blast). The pilot is a head-on close-up in the cockpit (IB.pilotFace): helmet, visor up or down, oxygen mask and hose, harness, and the face's acting under g (head sunk into the shoulders, brows knotted, eyes squeezed), a turn of the head to check behind, and a gloved salute. No real service's markings, ranks or names: colours and a helmet stripe only. */
(function (g) {
  const MG = g.MG, IB = g.IB, C = IB.C;
  const MASK = '#4a4d52', RIM = '#7c8086', GLOVE = '#b59674', VISOR = '#34373d';

  /* AVIATORS — looks for IB.figure: a jersey (top) over dark trousers; jersey is also the cranial's colour. h, dir and seed are the scene's. director (yellow: moves jets on deck), shooter (yellow, launches them), hookup (mint: catapult and wires), safety (white), captain (mustard: the jet's plane captain), pilot (a mint flight suit, out of the cockpit). */
  const crewLook = (jersey, skin, more = {}) => ({ skin, top: jersey, topKind: 'long', bottom: C.charcoal, shoe: C.ink, hair: 'short', tuck: true, jersey, face: { eye: 'dot', mouth: 'flat' }, ...more });
  IB.AVIATORS = {
    director: crewLook(C.yellow, C.skin[3]),
    shooter: crewLook(C.yellow, C.skin[1], { stripe: C.ink }),
    hookup: crewLook(C.mint, C.skin[4]),
    safety: crewLook(C.bg, C.skin[2]),
    captain: crewLook(C.mustard, C.skin[0]),
    pilot: { skin: C.skin[2], top: C.mint, topKind: 'long', bottom: C.mint, shoe: C.ink, hair: 'short', face: { eye: 'dot', mouth: 'flat' } },
  };

  /* crew(ctx, pose, look) — a deck crewman: IB.figure, then over its head the cranial (a hard shell in the jersey's colour), the goggles (up on the shell, or down over the eyes with pose.goggles), the ear defender, and the float vest's reflective band across the chest. Returns what IB.figure returns. */
  IB.crew = (ctx, pose, look) => {
    const J = IB.figure(ctx, pose, look), h = look.h, d = look.dir || 1, F = IB.FIG, lw = look.lw || IB.figLine(h);
    const lean = pose.lean || 0, prev = pose.prev, ang = lean * 0.5 + (pose.nod || 0) + (prev ? ((prev.lean || 0) - lean) * 0.5 + ((prev.nod || 0) - (pose.nod || 0)) * 0.5 : 0);
    // the vest's band, across the torso a third of the way down
    const sx = Math.sin(lean) * d, sy = -Math.cos(lean), fx = Math.cos(lean) * d, fy = Math.sin(lean), at = (u, f) => [J.hip[0] + sx * u * h + fx * f * h, J.hip[1] + sy * u * h + fy * f * h];
    IB.ink(ctx, [at(0.155, -0.074), at(0.155, 0.08), at(0.135, 0.08), at(0.135, -0.074)], { closed: true, smooth: false, fill: look.stripe || C.paper, w: lw * 0.6, seed: (look.seed || 1) + 80 });
    // the head's own frame (as figure.js draws it): head units, radius 21, facing +x
    const s = (F.head * h) / 21;
    ctx.save();
    ctx.translate(J.headAt[0], J.headAt[1]); ctx.rotate(ang * d); ctx.scale(s * d, s);
    const w = lw / s, sd = (look.seed || 1) + 90;
    IB.ink(ctx, IB.ellipse(-2, -6, 24.5, 21, 12, Math.PI * 0.94, Math.PI * 1.97).concat([[21, -11], [8, -12], [-14, 2], [-22, 8]]), { closed: true, fill: look.jersey || C.yellow, w, seed: sd });   // the cranial shell, down over the back of the skull
    IB.oval(ctx, -8, 3, 8.5, 10.5, { fill: C.charcoal, w: w * 0.8, seed: sd + 1, n: 10 });   // the ear defender
    if (pose.goggles) IB.ink(ctx, [[5, -9], [20, -8], [20, -1], [14, 1], [6, 0]], { closed: true, fill: C.charcoal, w: w * 0.6, seed: sd + 2 });
    else IB.ink(ctx, [[2, -20], [16, -18], [17, -13], [3, -14]], { closed: true, fill: C.charcoal, w: w * 0.6, seed: sd + 2 });   // goggles pushed up on the shell
    ctx.restore();
    return J;
  };

  /* deckSignal(look, x, floor, name, opts) — a crewman's signal as one drawing of the side-view rig at x on the floor line (facing look.dir). Names:
       stand         at ease, arms down
       beckon0/1     the director's come-ahead: both arms up over the head, forearms waving back and forth between the two drawings
       hold          stop: fists crossed over the head
       pass          hands the jet over: both arms out flat, pointing at the next man (toward look.dir)
       turn          one arm points down at the wheel to turn on, the other still beckons
       circle0..3    the shooter's run-up: one hand up over the head, two fingers circling (four drawings)
       watch         head up after something leaving, a hand shading the eyes
       salute        returning the pilot's salute
       crouch        the launch, first: dropping onto the near knee, looking down the deck
       touch         the hand touches the deck
       point         the lunge: the far arm thrust out low and flat toward the bow (look.dir), the body down behind it
       brace0/1      crouched with the back to the blast, a hand on the deck and the other over the cranial; two drawings shaken by the blast
     opts.goggles pulls the goggles down. The feet stay where `stand` puts them unless the name moves them (crouch, touch, point step the near foot forward). */
  IB.deckSignal = (look, x, floor, name, o = {}) => {
    const h = look.h, PI = Math.PI, st = IB.stand(x, floor, look), ay = floor - IB.FIG.ankle * h, d = look.dir || 1;
    const P = (pose) => ({ ...IB.posed(look, pose), goggles: o.goggles });
    const feet = st.feet, hip = st.hip;
    const wide = [[x + 0.09 * h * d, ay, 0], [x - 0.08 * h * d, ay, 0]];
    const stance = (more) => P({ hip: [hip[0], hip[1] + 0.006 * h], feet: wide, ...more });
    switch (name) {
      case 'beckon0': return stance({ lean: -0.04, nod: -0.1, hands: [{ a: -1.38, l: 0.27 }, { a: -1.5, l: 0.27 }], hand: ['open', 'open'], elbow: [-1, -1], face: { eye: 'dot', mouth: 'flat' } });
      case 'beckon1': return stance({ lean: -0.02, nod: -0.06, hands: [{ a: -1.85, l: 0.245 }, { a: -2.0, l: 0.245 }], hand: ['open', 'open'], elbow: [-1, -1], face: { eye: 'dot', mouth: 'flat' } });
      case 'hold': return stance({ lean: -0.03, nod: -0.08, hands: [{ a: -1.42, l: 0.25 }, { a: -1.72, l: 0.25 }], hand: ['grip', 'grip'], face: { eye: 'dot', mouth: 'flat' } });
      case 'pass': return stance({ lean: 0.04, hands: [{ a: -0.08, l: 0.285 }, { a: 0.06, l: 0.285 }], hand: ['point', 'point'], face: { eye: 'dot', mouth: 'flat' } });
      case 'turn': return stance({ lean: 0.1, nod: 0.12, hands: [{ a: 1.05, l: 0.285 }, { a: -2.0, l: 0.24 }], hand: ['point', 'open'], face: { eye: 'dot', mouth: 'flat' } });
      case 'circle0': case 'circle1': case 'circle2': case 'circle3': {
        const i = +name.slice(-1), a = -1.62 + Math.cos((i * PI) / 2) * 0.16, l = 0.27 + Math.sin((i * PI) / 2) * 0.012;
        return stance({ lean: -0.02, nod: -0.12, hands: [{ a: 1.35, l: 0.26 }, { a, l }], hand: ['relax', 'open'], face: { eye: 'dot', mouth: 'flat' } });
      }
      case 'watch': return P({ ...st, nod: -0.3, lean: -0.06, hands: [{ a: 1.5, l: 0.27 }, { a: -1.1, l: 0.16 }], hand: ['relax', 'open'], elbow: [1, -1], face: { eye: 'dot', mouth: 'flat' } });
      case 'salute': return stance({ nod: -0.05, hands: [{ a: 1.4, l: 0.26 }, { a: -0.7, l: 0.17 }], hand: ['relax', 'open'], elbow: [1, -1], face: { eye: 'dot', mouth: 'flat' } });
      case 'crouch': return P({ hip: [x + 0.04 * h * d, floor - 0.36 * h], lean: 0.35, nod: 0.25, feet: [[x + 0.17 * h * d, ay, 0], [x - 0.16 * h * d, ay - IB.footLift(0.9, h), 0.9]], hands: [{ a: 0.9, l: 0.24 }, { a: 1.2, l: 0.24 }], tuck: true, face: { eye: 'dot', mouth: 'flat' } });
      case 'touch': return P({ hip: [x + 0.05 * h * d, floor - 0.33 * h], lean: 0.62, nod: 0.2, feet: [[x + 0.19 * h * d, ay, 0], [x - 0.16 * h * d, ay - IB.footLift(1.0, h), 1.0]], hands: [{ a: 1.25, l: 0.25 }, { a: 1.55, l: 0.285 }], hand: ['relax', 'open'], face: { eye: 'dot', mouth: 'flat' } });
      case 'point': return P({ hip: [x + 0.1 * h * d, floor - 0.34 * h], lean: 0.78, nod: -0.35, feet: [[x + 0.3 * h * d, ay, 0], [x - 0.16 * h * d, ay - IB.footLift(1.1, h), 1.1]], hands: [{ a: 0.18, l: 0.285 }, { a: 2.75, l: 0.25 }], hand: ['point', 'relax'], face: { eye: 'dot', mouth: 'flat' } });
      case 'brace0': case 'brace1': {
        const j = name === 'brace1' ? 1 : 0;
        return P({ hip: [x, floor - 0.3 * h], lean: 1.0 + j * 0.03, nod: 0.45, feet: [[x + 0.16 * h * d, ay, 0], [x - 0.13 * h * d, ay - IB.footLift(0.9, h), 0.9]], hands: [{ a: 1.15, l: 0.285 }, { a: -0.55 - j * 0.05, l: 0.13 }], hand: ['open', 'open'], elbow: [1, -1], face: { eye: 'closed', mouth: 'flat' } });
      }
      default: return P({ ...st, hands: [{ a: 1.47, l: 0.27 }, { a: 1.62, l: 0.27 }] });
    }
  };
  /* The signals as drawing lists from their first drawing (IB.play into a scene's table): beckon (the come-ahead, a swing every 4 frames), circle (the run-up, two turns), launch (the shooter's crouch, touch and point, then held), brace (crouch and shake). */
  IB.deckSignal.MOVE = {
    beckon: [[0, 'beckon0'], [4, 'beckon1'], [8, 'beckon0'], [12, 'beckon1'], [16, 'beckon0'], [20, 'beckon1']],
    circle: [[0, 'circle0'], [2, 'circle1'], [4, 'circle2'], [6, 'circle3'], [8, 'circle0'], [10, 'circle1'], [12, 'circle2'], [14, 'circle3']],
    launch: [[0, 'crouch'], [6, 'touch'], [14, 'point']],
    brace: [[0, 'crouch'], [2, 'brace0'], [4, 'brace1'], [6, 'brace0'], [8, 'brace1'], [10, 'brace0']],
  };

  /* pilotFace(ctx, [x, y], opts) — the pilot head-on in the cockpit, filling a close-up: [x, y] is the middle of the eye line; s scales it (the helmet 520 px wide at 1). Back to front: the seat's headbox, the flight suit's shoulders and harness, the mask's hose, the helmet (paper, an accent stripe over the crown), the face in its opening, the visor (visor: true pulls it down over the eyes) and the oxygen mask with its straps, then a gloved hand.
     eyes: 'calm' | 'tense' | 'wide' | 'shut' | 'squint'; look: [x, y] the eyes' glance (-1..1); g (0..1): the strain of a hard pull, the head sunk into the shoulders, brows knotted down, the eyes squeezed, sweat and shake marks; turn (-1..1) turns the head (+ to screen right) to check behind; roll tips it; breath (drawing number or null) puffs from the mask's valve.
     hand { kind: 'salute' | 'away', u: 0..1 }: the right glove rising to touch the visor's edge (salute, u from 0 out of frame to 1 at the brow) or snapped away forward (away). frame: true draws the windscreen's frame round the shot. glint: a sky reflection in the visor. accent: the helmet stripe. k: the drawing, for anything that is redrawn (sweat, shake). */
  IB.pilotFace = (ctx, [x, y], o = {}) => {
    const s = o.s || 1, seed = o.seed || 7100, accent = o.accent || C.navy, gg = o.g || 0, turn = o.turn || 0, k = o.k || 0, lw = 4.2;
    const dx = turn * 78, fs = 1 - 0.22 * Math.abs(turn), sink = 34 * gg;
    const F = ([px, py]) => [dx + px * fs, py];   // a feature on the face turns with the head
    ctx.save();
    ctx.translate(x, y); ctx.scale(s, s);
    // the seat's headbox and the shoulders do not turn
    IB.ink(ctx, [[-255, -430], [255, -430], [280, 330], [-280, 330]], { closed: true, smooth: false, fill: C.charcoal, w: lw, seed });
    [-1, 1].forEach((sd) => IB.ink(ctx, [[sd * 240, -420], [sd * 262, 120]], { w: 10, color: C.mustard, seed: seed + 1 + sd, taper: false }));
    const sh = -22 * gg;
    IB.ink(ctx, [[-470, 640], [-420, 270 + sh], [-215, 205 + sh], [215, 205 + sh], [420, 270 + sh], [470, 640]], { closed: true, fill: C.mint, w: lw, seed: seed + 3 });
    [-1, 1].forEach((sd) => { IB.ink(ctx, [[sd * 250, 220 + sh], [sd * 120, 640]], { w: 64, color: C.charcoal, seed: seed + 4 + sd, taper: false }); IB.ink(ctx, [[sd * 205, 210 + sh], [sd * 85, 640]], { w: 3, color: '#6a6a6a', seed: seed + 6 + sd, taper: false }); IB.ink(ctx, IB.rect(sd * 170 - 34, 430, 68, 54), { closed: true, smooth: false, fill: '#8a8a8a', w: lw * 0.8, seed: seed + 8 + sd }); });
    ctx.save();
    ctx.translate(0, sink); ctx.rotate(o.roll || 0);
    // the hose: from the mask's valve down to the chest, ribbed
    const mv = F([0, 168]), hose = [mv, [mv[0] - 40 - dx * 0.3, 300], [-150 - dx * 0.2, 430], [-200, 640]];
    IB.tube(ctx, hose, { w: 78, edge: lw, fill: MASK, smooth: true, seed: seed + 10 });
    for (let i = 1; i < 9; i++) { const u = i / 9, p = IB.along(hose, u), q = IB.along(hose, Math.min(1, u + 0.02)), a = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2; IB.seg(ctx, p[0] - Math.cos(a) * 34, p[1] - Math.sin(a) * 34, p[0] + Math.cos(a) * 34, p[1] + Math.sin(a) * 34, { w: 2.6, color: RIM, seed: seed + 12 + i }); }
    // the helmet
    IB.ink(ctx, IB.ellipse(0, -70, 262, 296, 30), { closed: true, fill: C.paper, w: lw, seed: seed + 20 });
    IB.ink(ctx, [[-235, -230], [-120, -335], [0, -366], [120, -335], [235, -230]].map(([px, py]) => [px + dx * 0.35, py]), { w: 30, color: accent, seed: seed + 21, taper: false });
    IB.ink(ctx, [[-246, -196], [-120, -300], [0, -330], [120, -300], [246, -196]].map(([px, py]) => [px + dx * 0.35, py]), { w: 8, color: accent, seed: seed + 22, taper: false });
    // the face in its opening
    const open = [[-176, -128], [176, -128], [182, 60], [150, 190], [-150, 190], [-182, 60]].map(F);
    IB.ink(ctx, open, { closed: true, fill: o.skin || C.skin[2], w: lw, seed: seed + 23 });
    const mood = o.eyes || 'calm', lk = o.look || [0, 0];
    if (!o.visor) {
      [-1, 1].forEach((sd) => {
        const far = turn * sd < 0 ? 1 - 0.3 * Math.abs(turn) : 1, c = F([sd * 84, -20]);
        let op = { calm: 24, tense: 16, wide: 32, shut: 0, squint: 9 }[mood];
        op *= 1 - 0.55 * gg;
        if (op < 3) IB.ink(ctx, [[c[0] - 40 * far, c[1] + 2], [c[0], c[1] + 8], [c[0] + 40 * far, c[1] + 2]], { w: lw * 1.2, seed: seed + 30 + sd });
        else {
          const alm = IB.ellipse(c[0], c[1], 42 * far, op, 16);
          IB.ink(ctx, alm, { closed: true, fill: C.paper, w: lw * 0.7, seed: seed + 32 + sd });
          ctx.save(); ctx.beginPath(); alm.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath(); ctx.clip();
          const ir = [c[0] + lk[0] * 20 * far, c[1] + lk[1] * 9 + 2];
          IB.oval(ctx, ir[0], ir[1], 14, 14, { fill: C.ink, w: 0, n: 12, seed: seed + 34 + sd });
          IB.oval(ctx, ir[0] - 4, ir[1] - 5, 3.5, 3.5, { fill: '#d5d5d5', w: 0, n: 8 });
          ctx.restore();
          IB.ink(ctx, alm.slice(8, 16).concat([alm[0]]), { w: lw * 1.15, seed: seed + 36 + sd, taper: false });   // the upper lid, heavier
        }
        const knot = ({ tense: 12, squint: 16 }[mood] || 0) + 26 * gg, raise = mood === 'wide' ? -14 : 0;
        IB.ink(ctx, [F([sd * 132, -64 + raise]), F([sd * 84, -74 + raise]), F([sd * 38, -62 + raise + knot])], { w: 11 * (0.9 + 0.2 * far), seed: seed + 38 + sd });   // brows: the inner ends pull down
      });
      if (gg > 0.4) [-1, 1].forEach((sd) => IB.ink(ctx, [F([sd * 30, -50]), F([sd * 22, -34])], { w: 3, seed: seed + 40 + sd }));   // the furrow between them
    }
    // the visor's housing over the opening, and the visor itself when it is down
    IB.ink(ctx, [[-196, -180], [196, -180], [190, -118], [-190, -118]].map(F), { closed: true, smooth: false, fill: '#d6d8db', w: lw, seed: seed + 44 });
    IB.oval(ctx, ...F([0, -150]), 13, 13, { fill: C.charcoal, w: lw * 0.6, n: 10, seed: seed + 45 });
    if (o.visor) {
      IB.ink(ctx, [[-190, -122], [190, -122], [184, 38], [100, 62], [-100, 62], [-184, 38]].map(F), { closed: true, fill: VISOR, w: lw, seed: seed + 46 });
      if (o.glint !== false) { IB.ink(ctx, [F([-130, -60]), F([-40, -88]), F([60, -70])], { w: 9, color: '#8b9099', seed: seed + 47 }); IB.ink(ctx, [F([-150, 8]), F([150, -4])], { w: 3, color: C.sky, seed: seed + 48, taper: false }); }
    }
    // the mask and its straps
    [-1, 1].forEach((sd) => { IB.ink(ctx, [F([sd * 116, 50]), F([sd * 206, 6])], { w: 20, color: MASK, seed: seed + 50 + sd, taper: false }); IB.ink(ctx, IB.rect(...F([sd * 206 - 16, -8]), 32, 30), { closed: true, smooth: false, fill: '#8a8a8a', w: lw * 0.7, seed: seed + 52 + sd }); });
    const mask = [[-118, -10], [-40, -38], [40, -38], [118, -10], [134, 84], [62, 182], [-62, 182], [-134, 84]].map(F);
    IB.ink(ctx, mask, { closed: true, fill: MASK, w: lw, seed: seed + 54 });
    IB.ink(ctx, [[-104, -2], [-38, -24], [38, -24], [104, -2]].map(F), { w: 5, color: RIM, seed: seed + 55 });
    IB.oval(ctx, ...F([0, 116]), 32 * fs, 32, { fill: '#6b6f75', w: lw * 0.8, n: 12, seed: seed + 56 });
    if (o.breath != null) { const b = o.breath % 3; [-1, 0, 1].forEach((i) => IB.ink(ctx, [F([i * 26, 176 + b * 22]), F([i * 40, 210 + b * 30])], { w: 3.4, color: '#9a9a9a', seed: seed + 60 + i + b * 3 })); }
    // strain: sweat at the temple and the shake of the effort
    if (gg > 0.3) {
      IB.drop(ctx, F([168, -78 + (k % 3) * 16]), { fill: C.sky, seed: seed + 70 + k });
      IB.shake(ctx, 0, -80, 330, { a: -Math.PI / 2 - 0.7, n: 3, w: 4, gap: 14, seed: seed + 72 + k });
      IB.shake(ctx, 0, -80, 330, { a: -Math.PI / 2 + 0.7, n: 3, w: 4, gap: 14, seed: seed + 76 + k });
    }
    ctx.restore();
    // the glove
    const hd = o.hand;
    if (hd && hd.u > 0) {
      const u = Math.min(1, hd.u), away = hd.kind === 'away';
      const wr = away ? [-560, 260] : [MG.lerp(-520, -318, u), MG.lerp(700, -40 + sink, u)], tip = away ? [-470, 40] : [MG.lerp(-420, -212, u), MG.lerp(560, -166 + sink, u)];
      IB.tube(ctx, [[-640, 760], [wr[0] - 60, wr[1] + 140], wr], { w: 130, edge: lw, fill: C.mint, seed: seed + 80 });
      const a = Math.atan2(tip[1] - wr[1], tip[0] - wr[0]), L = Math.hypot(tip[0] - wr[0], tip[1] - wr[1]);
      ctx.save(); ctx.translate(wr[0], wr[1]); ctx.rotate(a); ctx.scale(L / 180, away ? 1.2 : 1);
      IB.ink(ctx, [[-10, -52], [120, -50], [170, -36], [182, -12], [178, 22], [150, 40], [-10, 46]], { closed: true, fill: GLOVE, w: lw, seed: seed + 82 });
      [-18, 2, 22].forEach((fy, i) => IB.ink(ctx, [[96, fy], [170, fy + 2]], { w: 3, seed: seed + 84 + i }));
      IB.ink(ctx, [[30, -50], [90, -78], [118, -64], [80, -40]], { closed: true, fill: GLOVE, w: lw, seed: seed + 88 });   // the thumb along the edge
      IB.ink(ctx, [[-6, -54], [-6, 48]], { w: lw * 1.2, seed: seed + 89 });   // the cuff
      ctx.restore();
    }
    // the windscreen's frame, nearest of all
    if (o.frame) {
      IB.ink(ctx, [[-980, 720], [-700, -620]], { w: 70, color: C.charcoal, seed: seed + 90, taper: false });
      IB.ink(ctx, [[980, 720], [700, -620]], { w: 70, color: C.charcoal, seed: seed + 91, taper: false });
      IB.ink(ctx, [[-760, -560], [-300, -640], [300, -640], [760, -560]], { w: 60, color: C.charcoal, seed: seed + 92, taper: false });
    }
    ctx.restore();
  };
})(window);
