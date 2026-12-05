/* cast/aviators.js — the people of the carrier and the cockpit. Needs ink.js, figure.js and marks.js. The deck crew stand on the side-view rig (IB.figure) in jerseys of one palette colour each, the way a flight deck sorts its crews by colour, with a cranial helmet, goggles and ear defenders drawn over the rig's head (IB.crew), and the signals they give a jet as named drawings (IB.deckSignal: the director's beckon and hold, handing the jet over, the shooter's run-up circle and the launch crouch-and-point, the crouch against the blast). The pilot is a head-on close-up in the cockpit (IB.pilotFace): helmet, visor up or down, oxygen mask and hose, harness, and the face's acting under g (head sunk into the shoulders, brows knotted, eyes squeezed), a turn of the head to check behind, and a gloved salute. No real service's markings, ranks or names: colours and a helmet stripe only. */
(function (g) {
  const MG = g.MG, IB = g.IB, C = IB.C;
  const MASK = '#4a4d52', RIM = '#7c8086', GLOVE = '#b59674', VISOR = '#34373d', HAIR = '#3a302a';   // HAIR: a moustache's or beard's colour, near-ink brown so it does not read as a second ink line

  /* AVIATORS — looks for IB.figure: a jersey (top) over dark trousers; jersey is also the cranial's colour. h, dir and seed are the scene's. director (yellow: moves jets on deck), shooter (yellow, launches them), hookup (mint: catapult and wires), safety (white), captain (mustard: the jet's plane captain), fuel (lavender), chocks (sky: chocks and chains), director2 (a second yellow director), pilot (a mint flight suit, out of the cockpit). Each crewman has his own face under the cranial: face (the rig's eye, mouth, brow), stache ('bar' | 'droop'), beard ('chin' | 'full'), so a deck of them is not one man repeated. */
  const crewLook = (jersey, skin, more = {}) => ({ skin, top: jersey, topKind: 'long', bottom: C.charcoal, shoe: C.ink, hair: 'short', tuck: true, jersey, face: { eye: 'dot', mouth: 'flat' }, ...more });
  IB.AVIATORS = {
    director: crewLook(C.yellow, C.skin[3], { stache: 'bar', face: { eye: 'dot', mouth: 'flat', brow: 0.4 } }),
    shooter: crewLook(C.yellow, C.skin[1], { stripe: C.ink, beard: 'chin', face: { eye: 'dot', mouth: 'frown', brow: 0.8 } }),
    hookup: crewLook(C.mint, C.skin[4], { face: { eye: 'wide', mouth: 'flat' } }),
    safety: crewLook(C.bg, C.skin[2], { stache: 'droop', face: { eye: 'dot', mouth: 'flat', brow: -0.3 } }),
    captain: crewLook(C.mustard, C.skin[0], { beard: 'full', face: { eye: 'dot', mouth: 'smile' } }),
    fuel: crewLook(C.lavender, C.skin[2], { face: { eye: 'dot', mouth: 'smile', brow: -0.5 } }),
    chocks: crewLook(C.sky, C.skin[4], { stache: 'bar', beard: 'chin', face: { eye: 'dot', mouth: 'flat' } }),
    director2: crewLook(C.yellow, C.skin[0], { face: { eye: 'wide', mouth: 'flat', brow: 0.2 } }),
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
    // the face's own hair: a moustache under the nose, a beard along the jaw (head units, as figure.js draws the profile)
    if (look.beard) IB.ink(ctx, look.beard === 'full' ? [[-8, 6], [-2, 11], [8, 14.5], [17, 13], [18.5, 16], [14, 21.5], [2, 24], [-12, 15]] : [[7, 14], [17, 12.5], [18.5, 16], [13.5, 22], [3, 23.5], [-2, 19.5], [3, 16]], { closed: true, fill: HAIR, w: w * 0.4, seed: sd + 5 });
    if (look.stache) IB.ink(ctx, look.stache === 'droop' ? [[9, 7], [22, 6], [24, 9], [18, 10], [12, 9], [9, 14], [7, 9]] : [[10, 7], [22, 5.5], [24.5, 8.5], [17, 10], [9, 9.5]], { closed: true, fill: HAIR, w: w * 0.4, seed: sd + 6 });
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
       hear          the head cocked up and back toward a sound behind (look.dir is the way he faces), arms down
       lookup        head tipped well back after something high in front, arms down
       pointup       head back, the near arm thrust up and forward at it, the finger pointing
       reachup       the in-between of pointup: the arm forward and a little up, the hand open
       overhead      leaning back, chin up to the zenith, after something passing over him; a hand going to the ear defender
       ears          both hands pressed over the ear defenders, shoulders up, head still back, eyes shut against the roar
     opts.goggles pulls the goggles down. The feet stay where `stand` puts them unless the name moves them (crouch, touch, point step the near foot forward). */
  IB.deckSignal = (look, x, floor, name, o = {}) => {
    const h = look.h, PI = Math.PI, st = IB.stand(x, floor, look), ay = floor - IB.FIG.ankle * h, d = look.dir || 1;
    const P = (pose) => ({ ...IB.posed(look, pose), goggles: o.goggles, face: pose.face && pose.face.eye === 'closed' ? { ...look.face, eye: 'closed' } : look.face });   // the crewman's own face; only the brace's shut eyes override it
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
      case 'hear': return P({ ...st, lean: -0.02, nod: -0.22, hands: [{ a: 1.5, l: 0.27 }, { a: 1.6, l: 0.27 }] });
      case 'lookup': return P({ ...st, lean: -0.07, nod: -0.5, hands: [{ a: 1.55, l: 0.27 }, { a: 1.68, l: 0.27 }] });
      case 'reachup': return stance({ lean: -0.05, nod: -0.42, hands: [{ a: 1.6, l: 0.27 }, { a: -0.45, l: 0.27 }], hand: ['relax', 'open'] });   // the arm on its way up to point (or down from it), forward at shoulder height: the in-between that keeps the hand off the chest
      case 'pointup': return stance({ lean: -0.07, nod: -0.48, hands: [{ a: 1.6, l: 0.27 }, { a: -1.05, l: 0.285 }], hand: ['relax', 'point'] });
      case 'overhead': return P({ ...st, hip: [hip[0] + 0.012 * h * d, hip[1]], lean: -0.17, nod: -0.62, hands: [{ a: 1.85, l: 0.25 }, { a: -2.4, l: 0.125 }], hand: ['relax', 'open'], elbow: [1, -1] });
      case 'ears': return stance({ lean: -0.12, nod: -0.45, hands: [{ a: -2.3, l: 0.125 }, { a: -2.5, l: 0.125 }], hand: ['open', 'open'], elbow: [-1, -1], face: { eye: 'closed' } });
      default: return P({ ...st, hands: [{ a: 1.47, l: 0.27 }, { a: 1.62, l: 0.27 }] });
    }
  };
  /* The signals as drawing lists from their first drawing (IB.play into a scene's table): beckon (the come-ahead, a swing every 4 frames), circle (the run-up, two turns), launch (the shooter's crouch, touch and point, then held), brace (crouch and shake), flyover (hear, look up, point). */
  IB.deckSignal.MOVE = {
    beckon: [[0, 'beckon0'], [4, 'beckon1'], [8, 'beckon0'], [12, 'beckon1'], [16, 'beckon0'], [20, 'beckon1']],
    circle: [[0, 'circle0'], [2, 'circle1'], [4, 'circle2'], [6, 'circle3'], [8, 'circle0'], [10, 'circle1'], [12, 'circle2'], [14, 'circle3']],
    launch: [[0, 'crouch'], [6, 'touch'], [14, 'point']],
    brace: [[0, 'crouch'], [2, 'brace0'], [4, 'brace1'], [6, 'brace0'], [8, 'brace1'], [10, 'brace0']],
    flyover: [[0, 'stand'], [4, 'hear'], [10, 'lookup'], [14, 'reachup'], [16, 'pointup']],   // hearing jets behind, finding them, pointing them out
  };

  /* PILOTS — pilot designs to spread into pilotFace / pilotProfile opts (and helmet into IB.fighter), so the people in the cockpits are different people, not one face told apart by a stripe. All new designs, no real person or service:
       lead      the default (what an empty opts draws): white helmet, a navy arc over the crown, skin 2, almond eyes, level brows, the round-valved mask
       bandit    charcoal helmet with twin lavender stripes front to back, skin 0, narrow eyes under heavy straight brows, an angular slim mask with a square valve
       wingman   sky helmet with a navy band above the visor, skin 4, round eyes and arched brows
       stache    mustard helmet with a charcoal spine stripe, skin 3, hooded eyes, heavy brows; the mask unhooked and hanging off the right strap, showing a moustache
       quiet     lavender helmet with a navy spine stripe, skin 1, almond eyes under thin brows, freckles on the cheeks
     Fields (each also an opt of its own): helmet (fill), accent (stripe colour), stripe 'arc' | 'twin' | 'spine' | 'band' | 'none', skin, eye 'almond' | 'round' | 'narrow' | 'hooded', brow 'level' | 'arch' | 'heavy' | 'thin', mask 'std' | 'slim' | 'off', stache, freckles. */
  IB.PILOTS = {
    lead: {},
    bandit: { helmet: C.charcoal, accent: C.lavender, stripe: 'twin', skin: C.skin[0], eye: 'narrow', brow: 'heavy', mask: 'slim' },
    wingman: { helmet: C.sky, accent: C.navy, stripe: 'band', skin: C.skin[4], eye: 'round', brow: 'arch' },
    stache: { helmet: C.mustard, accent: C.charcoal, stripe: 'spine', skin: C.skin[3], eye: 'hooded', brow: 'heavy', mask: 'off', stache: true },
    quiet: { helmet: C.lavender, accent: C.navy, stripe: 'spine', skin: C.skin[1], eye: 'almond', brow: 'thin', freckles: true },
  };
  // eye shapes: half width and openness relative to the almond, the upper lid's weight, and a fold over a hooded lid; brows: weight and how far the middle lifts
  const EYE = { almond: { rx: 1, k: 1, lid: 1.15 }, round: { rx: 0.86, k: 1.3, lid: 1 }, narrow: { rx: 1.1, k: 0.62, lid: 1.45 }, hooded: { rx: 1, k: 0.78, lid: 1.15, hood: true } };
  const BROW = { level: { w: 11, arch: 0 }, arch: { w: 10, arch: 14 }, heavy: { w: 19, arch: -3 }, thin: { w: 6, arch: 7 } };

  /* pilotFace(ctx, [x, y], opts) — the pilot head-on in the cockpit, filling a close-up: [x, y] is the middle of the eye line; s scales it (the helmet 520 px wide at 1). Back to front: the seat's headbox, the flight suit's shoulders and harness, the mask's hose, the helmet (helmet: its fill, paper by default; stripe: the accent's pattern, see IB.PILOTS), the face in its opening, the visor (visor: true pulls it down over the eyes) and the oxygen mask with its straps, then a gloved hand.
     eyes: 'calm' | 'tense' | 'wide' | 'shut' | 'squint'; look: [x, y] the eyes' glance (-1..1); g (0..1): the strain of a hard pull, the head sunk into the shoulders, brows knotted down, the eyes squeezed, sweat and shake marks; turn (-1..1) turns the head (+ to screen right) to check behind; roll tips it; breath (drawing number or null) puffs from the mask's valve.
     hand { kind: 'salute' | 'away', u: 0..1 }: the right glove rising to touch the visor's edge (salute, u from 0 out of frame to 1 at the brow) or snapped away forward (away). frame: true draws the windscreen's frame round the shot. lw sets the outline on screen (4.2 x s by default): an eyes-only crop at s 2.6 wants about 7. glint: a sky reflection in the visor. accent: the helmet stripe. k: the drawing, for anything that is redrawn (sweat, shake). The face's design (skin, eye, brow, mask, stache, freckles, helmet, stripe, glove) is one of IB.PILOTS spread in. */
  IB.pilotFace = (ctx, [x, y], o = {}) => {
    const s = o.s || 1, seed = o.seed || 7100, accent = o.accent || C.navy, gg = o.g || 0, turn = o.turn || 0, k = o.k || 0, lw = o.lw ? o.lw / s : 4.2;   // lw: the outline on screen, for a tight crop that enlarges the face (by default it thickens with s)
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
    const mv = o.mask === 'off' ? F([320, 210]) : F([0, 196]), hose = [mv, [mv[0] - 40 - dx * 0.3, 300], [-150 - dx * 0.2, 430], [-200, 640]];
    IB.tube(ctx, hose, { w: 78, edge: lw, fill: MASK, smooth: true, seed: seed + 10 });
    for (let i = 1; i < 9; i++) { const u = i / 9, p = IB.along(hose, u), q = IB.along(hose, Math.min(1, u + 0.02)), a = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2; IB.seg(ctx, p[0] - Math.cos(a) * 34, p[1] - Math.sin(a) * 34, p[0] + Math.cos(a) * 34, p[1] + Math.sin(a) * 34, { w: 2.6, color: RIM, seed: seed + 12 + i }); }
    // the helmet
    IB.ink(ctx, IB.ellipse(0, -70, 262, 296, 30), { closed: true, fill: o.helmet || C.paper, w: lw, seed: seed + 20 });
    const sx = ([px, py]) => [px + dx * 0.35, py], stripe = o.stripe || 'arc';
    if (stripe === 'arc') {
      IB.ink(ctx, [[-235, -230], [-120, -335], [0, -366], [120, -335], [235, -230]].map(sx), { w: 30, color: accent, seed: seed + 21, taper: false });
      IB.ink(ctx, [[-246, -196], [-120, -300], [0, -330], [120, -300], [246, -196]].map(sx), { w: 8, color: accent, seed: seed + 22, taper: false });
    } else if (stripe === 'spine' || stripe === 'twin') {   // front to back over the crown: seen from ahead, a band (or two) running down to the visor's housing, narrowing over the top
      (stripe === 'spine' ? [[0, 30]] : [[-74, 18], [74, 18]]).forEach(([cx, hw], i) => IB.ink(ctx, [[cx - hw * 0.6, -362 + Math.abs(cx) * 0.12], [cx + hw * 0.6, -362 + Math.abs(cx) * 0.12], [cx * 1.12 + hw, -184], [cx * 1.12 - hw, -184]].map(sx), { closed: true, smooth: false, fill: accent, w: lw * 0.6, seed: seed + 21 + i }));
    } else if (stripe === 'band') {   // round the helmet just above the visor's housing
      IB.ink(ctx, [[-252, -170], [-150, -236], [0, -256], [150, -236], [252, -170]].map(sx), { w: 40, color: accent, seed: seed + 21, taper: false });
    }
    // the face in its opening
    const open = [[-176, -128], [176, -128], [182, 70], [150, 214], [-150, 214], [-182, 70]].map(F);
    IB.ink(ctx, open, { closed: true, fill: o.skin || C.skin[2], w: lw, seed: seed + 23 });
    const mood = o.eyes || 'calm', lk = o.look || [0, 0];
    if (!o.visor) {
      [-1, 1].forEach((sd) => {
        const far = turn * sd < 0 ? 1 - 0.3 * Math.abs(turn) : 1, c = F([sd * 84, -20]);
        const E = EYE[o.eye] || EYE.almond;
        let op = { calm: 24, tense: 16, wide: 32, shut: 0, squint: 9 }[mood] * E.k;
        op *= 1 - 0.55 * gg;
        if (op < 3) IB.ink(ctx, [[c[0] - 40 * far, c[1] + 2], [c[0], c[1] + 8], [c[0] + 40 * far, c[1] + 2]], { w: lw * 1.2, seed: seed + 30 + sd });
        else {
          const alm = IB.ellipse(c[0], c[1], 42 * E.rx * far, op, 16);
          IB.ink(ctx, alm, { closed: true, fill: C.paper, w: lw * 0.7, seed: seed + 32 + sd });
          ctx.save(); ctx.beginPath(); alm.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath(); ctx.clip();
          const ir = [c[0] + lk[0] * 20 * far, c[1] + lk[1] * 9 + 2];
          IB.oval(ctx, ir[0], ir[1], 14, 14, { fill: C.ink, w: 0, n: 12, seed: seed + 34 + sd });
          IB.oval(ctx, ir[0] - 4, ir[1] - 5, 3.5, 3.5, { fill: '#d5d5d5', w: 0, n: 8 });
          ctx.restore();
          IB.ink(ctx, alm.slice(8, 16).concat([alm[0]]), { w: lw * E.lid, seed: seed + 36 + sd, taper: false });   // the upper lid, heavier
          if (E.hood) IB.ink(ctx, [[c[0] - 38 * far * sd, c[1] - op - 6], [c[0], c[1] - op - 11], [c[0] + 44 * far * sd, c[1] - op + 2]], { w: lw * 0.8, seed: seed + 37 + sd });   // the fold over a hooded lid, drooping at the outer end
        }
        const knot = ({ tense: 12, squint: 16 }[mood] || 0) + 26 * gg, raise = mood === 'wide' ? -14 : 0;
        const B = BROW[o.brow] || BROW.level;
        IB.ink(ctx, [F([sd * 132, -64 + raise]), F([sd * 84, -74 + raise - B.arch]), F([sd * 38, -62 + raise + knot])], { w: B.w * (0.9 + 0.2 * far), seed: seed + 38 + sd });   // brows: the inner ends pull down
        if (o.freckles) [[128, 14], [150, 26], [140, 40], [160, 6], [118, 30]].forEach(([fx, fy], i) => IB.oval(ctx, ...F([sd * fx, fy]), 4, 4, { fill: '#a07a5c', w: 0, n: 6, seed: seed + 64 + i }));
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
    // the mask and its straps (slim: an angular mask with a square valve; off: unhooked, hanging from the right strap, the nose, mouth and moustache bare)
    const mk = o.mask || 'std';
    [-1, 1].forEach((sd) => { if (mk !== 'off' || sd > 0) IB.ink(ctx, [F([sd * (mk === 'slim' ? 100 : 118), 78]), F([sd * 206, 16])], { w: 20, color: MASK, seed: seed + 50 + sd, taper: false }); IB.ink(ctx, IB.rect(...F([sd * 206 - 16, -8]), 32, 30), { closed: true, smooth: false, fill: '#8a8a8a', w: lw * 0.7, seed: seed + 52 + sd }); });
    if (mk === 'off') {
      IB.ink(ctx, [[14, -30], [26, 62], [6, 80], [-16, 70]].map(F), { w: lw, seed: seed + 57 });   // the nose's side and its tip
      if (o.stache) IB.ink(ctx, [[-92, 128], [-64, 100], [0, 92], [64, 100], [92, 128], [46, 118], [0, 110], [-46, 118]].map(F), { closed: true, fill: HAIR, w: lw * 0.6, seed: seed + 58 });
      IB.ink(ctx, [[-44, 146], [0, 152], [44, 146]].map(F), { w: lw * 1.1, seed: seed + 59 });   // the mouth
      ctx.save(); ctx.translate(...F([206, 16])); ctx.rotate(-0.35); ctx.scale(0.78, 0.78);   // the mask hanging off its strap beside the jaw, clear of the face
      IB.ink(ctx, [[-118, 22], [-40, -6], [40, -6], [118, 22], [134, 112], [62, 210], [-62, 210], [-134, 112]].map(([px, py]) => [px + 110, py + 60]), { closed: true, fill: MASK, w: lw, seed: seed + 54 });
      IB.oval(ctx, 110, 204, 32, 32, { fill: '#6b6f75', w: lw * 0.8, n: 12, seed: seed + 56 });
      ctx.restore();
    } else if (mk === 'slim') {
      IB.ink(ctx, [[-100, 30], [-34, 2], [34, 2], [100, 30], [116, 106], [50, 200], [-50, 200], [-116, 106]].map(F), { closed: true, smooth: false, fill: MASK, w: lw, seed: seed + 54 });
      IB.ink(ctx, [[0, 8], [0, 112]].map(F), { w: 4, color: RIM, seed: seed + 55 });   // the ridge down its front
      IB.ink(ctx, IB.rect(...F([-28, 120]), 56 * fs, 46), { closed: true, smooth: false, fill: '#6b6f75', w: lw * 0.8, seed: seed + 56 });
      [-1, 1].forEach((sd) => IB.ink(ctx, [F([sd * 70, 70]), F([sd * 84, 120])], { w: 5, color: RIM, seed: seed + 61 + sd }));   // vents
    } else {
      const mask = [[-118, 22], [-40, -6], [40, -6], [118, 22], [134, 112], [62, 210], [-62, 210], [-134, 112]].map(F);
      IB.ink(ctx, mask, { closed: true, fill: MASK, w: lw, seed: seed + 54 });
      IB.ink(ctx, [[-104, 30], [-38, 8], [38, 8], [104, 30]].map(F), { w: 5, color: RIM, seed: seed + 55 });
      IB.oval(ctx, ...F([0, 144]), 32 * fs, 32, { fill: '#6b6f75', w: lw * 0.8, n: 12, seed: seed + 56 });
    }
    if (o.breath != null) { const b = o.breath % 3, by = mk === 'off' ? 160 : 204; [-1, 0, 1].forEach((i) => IB.ink(ctx, [F([i * 26, by + b * 22]), F([i * 40, by + 34 + b * 30])], { w: 3.4, color: '#9a9a9a', seed: seed + 60 + i + b * 3 })); }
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
      IB.ink(ctx, [[-10, -52], [120, -50], [170, -36], [182, -12], [178, 22], [150, 40], [-10, 46]], { closed: true, fill: o.glove || GLOVE, w: lw, seed: seed + 82 });
      [-18, 2, 22].forEach((fy, i) => IB.ink(ctx, [[96, fy], [170, fy + 2]], { w: 3, seed: seed + 84 + i }));
      IB.ink(ctx, [[30, -50], [90, -78], [118, -64], [80, -40]], { closed: true, fill: o.glove || GLOVE, w: lw, seed: seed + 88 });   // the thumb along the edge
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

  /* pilotProfile(ctx, [x, y], opts) — the pilot side on in the cockpit, facing right (dir -1 for left), filling a close-up: [x, y] is the middle of the ear under the helmet; s scales it (the helmet 400 px across at 1). Back to front: the seat's headbox, the shoulder and harness, the hose, the helmet with its stripe, the face between visor and mask (an eye and its brow), the visor housing (visor: true pulls the visor down over the eye), the oxygen mask's snout, then the cockpit's side across the chest.
     bow (rad): the head pressed forward and down under g (0.4 is chin to chest); g (0..1) sinks it into the shoulders, knots the brow, squeezes the eye and brings sweat and shake marks; lurch (px at s 1): the upper body thrown forward against the straps, which pull taut (a wire catching); look [x, y] moves the eye; eyes 'calm' | 'tense' | 'wide' | 'squint' | 'shut'; accent the stripe; k the drawing, for sweat and shake. The design (helmet, stripe, skin, eye, brow, mask, stache, freckles) is one of IB.PILOTS spread in, as for pilotFace. */
  IB.pilotProfile = (ctx, [x, y], o = {}) => {
    const s = o.s || 1, d = o.dir || 1, seed = o.seed || 7300, gg = o.g || 0, bow = o.bow || 0, lurch = o.lurch || 0, k = o.k || 0, lw = o.lw ? o.lw / s : 4.2, accent = o.accent || C.navy;
    ctx.save();
    ctx.translate(x, y); ctx.scale(s * d, s);
    // the seat behind: it stays put while the body moves
    IB.ink(ctx, [[-520, -330], [-300, -330], [-290, 760], [-540, 760]], { closed: true, smooth: false, fill: C.charcoal, w: lw, seed });
    IB.ink(ctx, [[-300, -310], [-294, 700]], { w: 10, color: C.mustard, seed: seed + 1, taper: false });
    const sink = 30 * gg, taut = lurch > 8;
    ctx.save(); ctx.translate(lurch, sink * 0.4);
    // shoulder, flight suit and the harness
    IB.ink(ctx, [[-330, 780], [-300, 300], [-180, 210], [60, 230], [190, 330], [260, 780]], { closed: true, fill: C.mint, w: lw, seed: seed + 3 });
    IB.ink(ctx, taut ? [[-300 - lurch, 220], [-60, 262], [150, 760]] : [[-300, 230], [-80, 290], [130, 760]], { w: 56, color: C.charcoal, seed: seed + 4, taper: false, smooth: !taut });   // the shoulder strap: taut and straight when the body is thrown against it
    IB.ink(ctx, IB.rect(-10, 400, 70, 58), { closed: true, smooth: false, fill: '#8a8a8a', w: lw * 0.8, seed: seed + 5 });
    // the head: turns about the neck, pressed down by bow, sunk by g
    ctx.save(); ctx.translate(-40, 150 + sink); ctx.rotate(bow); ctx.translate(40, -150);
    const mk = o.mask || 'std', stripe = o.stripe || 'arc';
    IB.tube(ctx, mk === 'off' ? [[170, 300], [140, 350], [80, 400], [-20, 470]] : [[200, 130], [170, 260], [90, 370], [-20, 470]], { w: 74, edge: lw, fill: MASK, smooth: true, seed: seed + 8 });   // the hose
    IB.ink(ctx, IB.ellipse(-20, -40, 200, 210, 26), { closed: true, fill: o.helmet || C.paper, w: lw, seed: seed + 10 });   // the helmet
    const crown = [[-215, -30], [-150, -190], [0, -250], [120, -215]];
    if (stripe === 'arc' || stripe === 'spine') IB.ink(ctx, crown, { w: stripe === 'spine' ? 34 : 26, color: accent, seed: seed + 11, taper: false });
    else if (stripe === 'twin') [1, 0.84].forEach((q, i) => IB.ink(ctx, crown.map(([px, py]) => [-20 + (px + 20) * q, -40 + (py + 40) * q]), { w: 14, color: accent, seed: seed + 11 + i * 50, taper: false }));
    else if (stripe === 'band') IB.ink(ctx, [[46, -184], [-60, -222], [-170, -166], [-214, -60]], { w: 34, color: accent, seed: seed + 11, taper: false });   // round the helmet above the visor
    IB.ink(ctx, mk === 'off' ? [[60, -150], [196, -138], [236, -60], [242, -14], [284, 36], [258, 52], [258, 70], [246, 96], [254, 112], [242, 148], [206, 178], [140, 176], [60, 120]] : [[60, -150], [196, -138], [236, -60], [238, 10], [206, 70], [120, 80], [60, 40]], { closed: true, fill: o.skin || C.skin[2], w: lw, seed: seed + 12 });   // the face in the opening: brow, eye, cheek (and with the mask off, the nose, the moustache's lip and the chin)
    IB.ink(ctx, [[196, -100], [226, -78], [212, -56]], { w: lw, seed: seed + 13 });   // the brow ridge's line
    const E = EYE[o.eye] || EYE.almond, B = BROW[o.brow] || BROW.level;
    const lk = o.look || [0, 0], mood = o.eyes || 'calm', open = { calm: 18, tense: 13, wide: 26, squint: 6, shut: 0 }[mood] * (1 - 0.5 * gg) * E.k;
    if (!o.visor) {
      const ex = 168, ey = -44, rb = 32 * E.rx, rf = 24 * E.rx;
      if (open < 3) IB.ink(ctx, [[ex - 30, ey], [ex + 22, ey + 6]], { w: lw * 1.3, seed: seed + 14 });
      else {
        IB.ink(ctx, [[ex - rb, ey], [ex - 6, ey - open], [ex + rf, ey - 3], [ex - 4, ey + open * 0.75]], { closed: true, fill: C.paper, w: lw * 0.8, seed: seed + 15 });
        IB.oval(ctx, ex + 4 + lk[0] * 12, ey - 1 + lk[1] * 7, Math.min(11, open * 0.7), Math.min(11, open * 0.7), { fill: C.ink, w: 0, n: 10, seed: seed + 16 });
        IB.ink(ctx, [[ex - rb, ey], [ex - 6, ey - open], [ex + rf, ey - 3]], { w: lw * 1.3 * (E.lid / 1.15), seed: seed + 17, taper: false });   // the upper lid
        if (E.hood) IB.ink(ctx, [[ex - rb - 2, ey - open - 7], [ex - 2, ey - open - 11], [ex + rf + 4, ey - open + 1]], { w: lw * 0.8, seed: seed + 19 });   // the fold over a hooded lid
      }
      const knot = 8 + 20 * gg + (mood === 'tense' || mood === 'squint' ? 8 : 0);
      IB.ink(ctx, [[ex - 44, ey - 40], [ex, ey - 52 - B.arch], [ex + 30, ey - 40 + knot * 0.7]], { w: (B.w * 12) / 11, seed: seed + 18 });
      if (o.freckles) [[130, -20], [148, -24], [116, -14]].forEach(([fx, fy], i) => IB.oval(ctx, fx, fy, 3.5, 3.5, { fill: '#a07a5c', w: 0, n: 6, seed: seed + 26 + i }));
    }
    IB.ink(ctx, [[50, -150], [130, -176], [204, -158], [210, -132], [130, -148], [56, -124]], { closed: true, fill: '#d6d8db', w: lw, seed: seed + 20 });   // the visor housing along the helmet's front edge
    if (o.visor) IB.ink(ctx, [[64, -128], [206, -134], [240, -60], [236, -10], [96, -12]], { closed: true, fill: VISOR, w: lw, seed: seed + 21 });
    if (mk === 'off') {   // unhooked: the nostril, a moustache, the mouth; the mask hanging under the jaw from its far strap
      IB.ink(ctx, [[264, 44], [250, 50]], { w: lw, seed: seed + 22 });
      if (o.stache) IB.ink(ctx, [[270, 62], [244, 56], [218, 72], [232, 84], [264, 76]], { closed: true, fill: HAIR, w: lw * 0.6, seed: seed + 23 });
      IB.ink(ctx, [[248, 100], [224, 106]], { w: lw * 1.1, seed: seed + 24 });
      ctx.save(); ctx.translate(150, 250); ctx.rotate(0.7); ctx.scale(0.8, 0.8);
      IB.ink(ctx, [[-100, -86], [0, -98], [90, -40], [96, 16], [20, 80], [-96, 70]], { closed: true, fill: MASK, w: lw, seed: seed + 25 });
      ctx.restore();
      IB.ink(ctx, [[96, 196], [-20, 30]], { w: 18, color: MASK, seed: seed + 27, taper: false });   // the strap up to the helmet
    } else {
      IB.ink(ctx, mk === 'slim' ? [[110, 0], [200, -12], [278, 40], [280, 86], [218, 140], [112, 136]] : [[100, -6], [200, -18], [290, 40], [296, 96], [220, 160], [104, 150]], { closed: true, smooth: mk !== 'slim', fill: MASK, w: lw, seed: seed + 22 });   // the mask's snout
      IB.ink(ctx, [[110, 4], [106, 140]], { w: 5, color: RIM, seed: seed + 23 });
      if (mk === 'slim') IB.ink(ctx, [[204, -6], [270, 46]], { w: 4, color: RIM, seed: seed + 28 });   // its ridge
      IB.ink(ctx, [[104, 50], [-20, 30]], { w: 18, color: MASK, seed: seed + 24, taper: false });   // its strap back to the helmet
    }
    IB.ink(ctx, IB.rect(-36, 16, 30, 30), { closed: true, smooth: false, fill: '#8a8a8a', w: lw * 0.7, seed: seed + 25 });
    if (gg > 0.3) {
      IB.drop(ctx, [70, -20 + (k % 3) * 14], { fill: C.sky, seed: seed + 30 + k });
      IB.shake(ctx, -10, -40, 250, { a: -Math.PI / 2 - 0.3, n: 3, w: 4, gap: 14, seed: seed + 32 + k });
    }
    ctx.restore(); ctx.restore();
    IB.ink(ctx, [[-700, 600], [900, 540], [900, 900], [-700, 900]], { closed: true, smooth: false, fill: C.charcoal, w: lw, seed: seed + 40 });   // the cockpit's side, nearest of all: the pilot sits in it to the chest
    IB.ink(ctx, [[-700, 640], [900, 580]], { w: 6, color: '#6a6a6a', seed: seed + 41, taper: false });
    ctx.restore();
  };

  /* cockpitHands(ctx, opts) — an insert at the pilot's hands, in screen px: s scales it and focus (a point of the 1920 x 1080 drawing, [960, 540] by default) lands in the middle of the frame.
     kind 'stick': seen from the right, the gloved right hand round the stick between the knees, the thigh under it; pull (rad) tips the stick back toward the pilot (the top going left), squeeze stands the knuckles and tendons up, press puts the thumb down on the yellow button on top (the one that throws flares).
     kind 'throttle': seen from the left, the left hand on the twin throttles in the side console; throttle 0 idle .. 0.8 military .. 1 through the detent into the yellow afterburner band.
     k (the drawing) trembles the hand 2 px on twos under load (tremble scales it; 0 for none). */
  IB.cockpitHands = (ctx, o = {}) => {
    const s = o.s || 1, seed = o.seed || 7500, lw = 4.4, k = o.k || 0, tk = o.tremble == null ? 1 : o.tremble, tr = [(((k * 7) % 3) - 1) * 2 * tk, (((k * 5) % 3) - 1) * 2 * tk];
    ctx.save();
    const fc = o.focus || [960, 540]; ctx.translate(960, 540); ctx.scale(s, s); ctx.translate(-fc[0], -fc[1]);   // focus: the point of the drawing put at the middle of the frame
    if ((o.kind || 'stick') === 'stick') {
      IB.ink(ctx, [[-60, 1160], [-60, 700], [500, 640], [1500, 700], [1620, 820], [1600, 1160]], { closed: true, fill: C.mint, w: lw, seed });   // the thigh, the knee to the right
      IB.ink(ctx, [[1140, 690], [1210, 1160]], { w: 3, color: '#8fb98e', seed: seed + 1, taper: false });   // a seam
      IB.ink(ctx, [[-40, 520], [380, 520], [420, 700], [-40, 760]], { closed: true, smooth: false, fill: C.charcoal, w: lw, seed: seed + 2 });   // the side console behind
      [100, 190, 280].forEach((bx, i) => IB.oval(ctx, bx, 590, 22, 22, { fill: '#6b6b6b', w: lw * 0.6, n: 10, seed: seed + 3 + i }));
      const pull = o.pull || 0, base = [900, 860], top = [base[0] - Math.sin(pull) * 520, base[1] - Math.cos(pull) * 520];
      IB.ink(ctx, [[base[0] - 90, 900], [base[0] + 90, 900], [base[0] + 60, 830], [base[0] - 60, 830]], { closed: true, smooth: false, fill: '#2a2a2a', w: lw, seed: seed + 6 });   // the boot round the stick's foot
      IB.tube(ctx, [base, top], { w: 46, edge: lw, fill: '#2a2a2a', seed: seed + 7 });
      ctx.save(); ctx.translate(top[0] + tr[0], top[1] + tr[1]); ctx.rotate(-pull);
      IB.ink(ctx, [[-70, 40], [-80, -110], [-50, -170], [30, -180], [70, -130], [60, 40]], { closed: true, fill: '#2a2a2a', w: lw, seed: seed + 8 });   // the grip
      IB.ink(ctx, [[40, -40], [96, -30], [92, 0], [44, -6]], { closed: true, fill: C.yellow, w: lw * 0.7, seed: seed + 9 });   // the trigger
      IB.oval(ctx, -10, -170 + (o.press ? 6 : 0), 22, 10, { fill: C.yellow, w: lw * 0.7, n: 10, seed: seed + 10 });   // the button on top
      IB.tube(ctx, [[-700, 260], [-330, 120], [-140, 40]], { w: 200, edge: lw, fill: C.mint, smooth: true, seed: seed + 11 });   // the sleeve
      IB.ink(ctx, [[-150, -100], [10, -130], [90, -100], [104, -30], [96, 60], [40, 110], [-150, 110]], { closed: true, fill: GLOVE, w: lw, seed: seed + 13 });   // the fist
      IB.ink(ctx, [[-156, -100], [-156, 112]], { w: lw * 1.3, seed: seed + 12 });   // the cuff
      const kn = o.squeeze ? 1 : 0;
      [-60, -10, 40].forEach((fy, i) => IB.ink(ctx, [[30, fy + i * 4], [96 + kn * 6, fy + 8 + i * 4]], { w: 3.2 + kn, seed: seed + 14 + i }));
      if (kn) [[-40, -70], [-6, -80]].forEach(([qx, qy], i) => IB.ink(ctx, [[qx, qy], [qx + 30, qy + 70]], { w: 3, color: '#8a6d50', seed: seed + 18 + i }));   // the tendons standing up
      IB.ink(ctx, o.press ? [[-120, -110], [-60, -176], [-8, -174]] : [[-120, -110], [-70, -170], [-20, -200]], { w: 40, color: GLOVE, seed: seed + 20, taper: false });   // the thumb
      IB.ink(ctx, o.press ? [[-130, -132], [-66, -198], [-6, -196]] : [[-130, -132], [-76, -192], [-26, -222]], { w: lw, seed: seed + 21 });
      ctx.restore();
    } else {
      IB.ink(ctx, [[-60, 300], [1980, 260], [1980, 1160], [-60, 1160]], { closed: true, smooth: false, fill: C.charcoal, w: lw, seed });   // the side console
      IB.ink(ctx, [[220, 640], [1640, 600]], { w: 30, color: '#2a2a2a', seed: seed + 1, taper: false });   // the slot the levers run in
      IB.ink(ctx, [[1180, 560], [1280, 556], [1290, 680], [1190, 684]], { closed: true, smooth: false, fill: C.yellow, w: lw * 0.6, seed: seed + 2 });   // the afterburner band past the detent
      [[400, 820], [700, 820], [1000, 810]].forEach(([bx, by], i) => IB.ink(ctx, IB.rect(bx, by, 140, 70), { closed: true, smooth: false, fill: '#5a5a5a', w: lw * 0.6, seed: seed + 3 + i }));
      const px = 360 + 900 * MG.clamp(o.throttle == null ? 0.8 : o.throttle, 0, 1.1) + tr[0];
      [0, 1].forEach((i) => IB.tube(ctx, [[px - 40 + i * 70, 640], [px - 10 + i * 70, 440]], { w: 46, edge: lw, fill: '#2a2a2a', seed: seed + 8 + i }));
      IB.ink(ctx, [[px - 120, 470], [px - 60, 330], [px + 130, 320], [px + 170, 430], [px + 110, 480]], { closed: true, fill: '#2a2a2a', w: lw, seed: seed + 10 });   // the twin grip
      IB.tube(ctx, [[-200, 160], [px - 300, 250], [px - 120, 340]], { w: 210, edge: lw, fill: C.mint, smooth: true, seed: seed + 11 });   // the sleeve
      IB.ink(ctx, [[px - 150, 270], [px - 10, 200], [px + 140, 230], [px + 190, 330], [px + 150, 420], [px - 120, 420]], { closed: true, fill: GLOVE, w: lw, seed: seed + 12 });
      [260, 300, 340].forEach((fy, i) => IB.ink(ctx, [[px + 60, fy + i * 10], [px + 170, fy + 30 + i * 10]], { w: 3.2, seed: seed + 13 + i }));
      IB.ink(ctx, [[px - 156, 262], [px - 156, 428]], { w: lw * 1.3, seed: seed + 17 });   // the cuff
    }
    ctx.restore();
  };
})(window);
