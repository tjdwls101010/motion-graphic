/* cast/voyagers.js — the people of an ocean voyage in the early twentieth century, made up for this repository and drawn on the side-view rig (IB.figure): passengers in the clothes of the period (long skirts and wide hats, suits with bowlers and boaters, a child in a sailor collar) and the crew in uniform (an officer in a double-breasted coat and a white-topped cap, a lookout in a pea coat and knitted cap, a deckhand in a navy jersey and flat cap, a waiter in a white jacket). They are told apart by hat, hair and clothes. Nobody here is from any film. Also here: a hat off the head (IB.voyagerHat), a suitcase, a sketchbook, a hand at insert size for the close-ups of hands that reach and catch (IB.handInsert) and one writing with a pencil (IB.pencilHand), the poses as numbers (IB.voyagerPose, which also stands a person plumb on a tilted floor) and the named moves (IB.voyager.MOVE: waving a hat, carrying a tray on a rolling floor, ringing a bell, hauling a rope, reaching across a gap, sketching, catching a plate, shovelling coal, wiping a brow, rowing) and a ladder climb (IB.voyagerClimb), the same people drawn for a night shot (IB.nightLook) and a cold night's breath (IB.seaBreath). Needs ink.js, marks.js and figure.js; adds to the global IB. */
(function (g) {
  const MG = g.MG, IB = g.IB, C = IB.C, PI = Math.PI;
  const GREYC = '#bdbdbd', GREY = '#8a8a8a';

  /* VOYAGERS — looks for IB.voyager: the rig's look plus hat ('flat', 'bowler', 'boater', 'lady', 'officer', 'knit'; hatColor, ribbon), skirt (a colour: an ankle-length skirt over the legs; skirtHem lifts its hem to that share of h off the floor, 0.3 for a child's frock to the knee), jacket ('single', 'double' with its buttons in look.buttons, 'pea', 'jersey'), neck ('bow', 'kerchief', 'scarf', 'sailor'; neckColor), tache / beard (colours), cuffs (a colour: an officer's sleeve rings), waistcoat (a colour, over the shirt), garters (sleeve garters round the upper arms), towel (a waiter's cloth over the far forearm), and tall (x the scene's adult height). Use as IB.voyagerLook(name, h, { dir, seed }).
       deckhand   a young crewman: navy jersey with the sleeves pushed up, charcoal trousers, a charcoal flat cap, a yellow neckerchief
       sketcher   a young passenger who draws: white high-collared blouse, lavender skirt, a paper-white wide hat with a lavender ribbon, hair in a bun
       officer    navy double-breasted coat with mustard buttons and cuff rings, a white-topped cap, a grey moustache
       lookout    charcoal pea coat, grey knitted cap, a mint scarf, a short black beard
       waiter     white jacket, black trousers and bow tie, hair slicked, a cloth over his arm
       gentleman  charcoal suit, black bowler, grey moustache
       lady       sky-blue dress and wide hat with a white ribbon, hair in a bun
       child      sailor collar in navy on white, navy shorts, curls (0.62 of an adult)
       latecomer  light grey suit, yellow straw boater with a navy band, a bow tie
       sailor     navy jersey, charcoal knitted cap, no hair showing under it
       elder      an old woman in charcoal, white hair in a bun, a small charcoal hat, a stoop
       porter     grey jacket and flat cap, white shirt
       stoker     a fireman of the stokehold: a white singlet (bare arms), charcoal trousers, a charcoal flat cap, a grey sweat rag round his neck
       trimmer    the other stoker: a white singlet, charcoal trousers, bald with a black moustache, broader and shorter
       operator   the wireless operator: white shirt with the sleeves held up by garters, charcoal waistcoat and trousers, neat black hair, headphones (look.phones; drop them for a run)
       girl       a girl of about eight: a white frock to the knee (skirtHem) with a navy sailor collar, white socks, a black ponytail, a yellow straw hat with a navy ribbon (0.6 of an adult) */
  IB.VOYAGERS = {
    deckhand: { skin: C.skin[1], top: C.navy, topKind: 'tee', bottom: C.charcoal, shoe: C.ink, hair: 'short', hat: 'flat', hatColor: C.charcoal, neck: 'kerchief', neckColor: C.yellow, jacket: 'jersey' },
    sketcher: { skin: C.skin[0], top: C.bg, topKind: 'long', bottom: C.lavender, skirt: C.lavender, shoe: C.ink, hair: 'bun', hairColor: C.charcoal, hat: 'lady', hatColor: C.paper, ribbon: C.lavender, neck: 'high', tall: 0.95 },
    officer: { skin: C.skin[3], top: C.navy, topKind: 'long', bottom: C.navy, shoe: C.ink, hair: 'short', hairColor: GREY, hat: 'officer', jacket: 'double', buttons: C.mustard, cuffs: C.mustard, tache: GREY, tall: 1.05 },
    lookout: { skin: C.skin[4], top: C.charcoal, topKind: 'long', bottom: C.ink, shoe: C.ink, hair: 'short', hat: 'knit', hatColor: GREY, neck: 'scarf', neckColor: C.mint, beard: C.ink, jacket: 'pea' },
    waiter: { skin: C.skin[2], top: C.bg, topKind: 'long', bottom: C.ink, shoe: C.ink, hair: 'short', neck: 'bow', jacket: 'single', buttons: C.paper, towel: true },
    gentleman: { skin: C.skin[0], top: C.charcoal, topKind: 'long', bottom: C.charcoal, shoe: C.ink, hair: 'short', hairColor: GREY, hat: 'bowler', hatColor: C.ink, tache: GREY, jacket: 'single', neck: 'bow', tall: 1.04 },
    lady: { skin: C.skin[2], top: C.sky, topKind: 'long', bottom: C.sky, skirt: C.sky, shoe: C.ink, hair: 'bun', hat: 'lady', hatColor: C.sky, ribbon: C.paper, neck: 'high', tall: 0.94 },
    child: { skin: C.skin[4], top: C.bg, topKind: 'long', bottom: C.navy, bottomKind: 'shorts', socks: C.paper, shoe: C.ink, hair: 'curly', neck: 'sailor', neckColor: C.navy, headK: 1.3, tall: 0.62 },
    latecomer: { skin: C.skin[3], top: GREYC, topKind: 'long', bottom: GREYC, shoe: C.ink, hair: 'short', hat: 'boater', hatColor: C.yellow, ribbon: C.navy, jacket: 'single', neck: 'bow' },
    sailor: { skin: C.skin[3], top: C.navy, topKind: 'long', bottom: C.ink, shoe: C.ink, hair: 'short', hat: 'knit', hatColor: C.charcoal, jacket: 'jersey', tall: 1.02 },
    elder: { skin: C.skin[1], top: C.charcoal, topKind: 'long', bottom: C.charcoal, skirt: C.charcoal, shoe: C.ink, hair: 'bun', hairColor: C.paper, hat: 'lady', hatColor: C.charcoal, ribbon: GREY, neck: 'high', tall: 0.9, stoop: 0.1, hatK: 0.7 },
    porter: { skin: C.skin[4], top: GREYC, topKind: 'long', bottom: C.charcoal, shoe: C.ink, hair: 'short', hat: 'flat', hatColor: GREYC, jacket: 'single', tall: 0.98 },
    stoker: { skin: C.skin[2], top: C.bg, topKind: 'tank', bottom: C.charcoal, shoe: C.ink, hair: 'short', hat: 'flat', hatColor: C.charcoal, neck: 'kerchief', neckColor: GREYC, tall: 1.02 },
    trimmer: { skin: C.skin[4], top: C.bg, topKind: 'tank', bottom: C.charcoal, shoe: C.ink, hair: 'bald', tache: C.ink, tall: 0.96 },
    operator: { skin: C.skin[0], top: C.bg, topKind: 'long', bottom: C.charcoal, shoe: C.ink, hair: 'short', hairColor: C.ink, waistcoat: C.charcoal, garters: true, phones: true },
    girl: { skin: C.skin[1], top: C.bg, topKind: 'long', bottom: C.bg, bottomKind: 'shorts', shortsLen: 0.4, skirt: C.bg, skirtHem: 0.3, socks: C.paper, sockHi: 0.75, shoe: C.ink, hair: 'pony', hairColor: C.ink, hat: 'lady', hatColor: C.yellow, ribbon: C.navy, hatK: 0.8, neck: 'sailor', neckColor: C.navy, headK: 1.3, tall: 0.6 },
  };
  /* nightLook(look) — the same person drawn for a night shot, where nothing is filled dark (STYLE.md: the night is line-work, graphite and a few pale lights): every garment, hat, ribbon, scarf and shoe becomes the stage grey inside its ink outline, skin paper-white, buttons and cuff rings plain; the hair, beard and moustache keep their colour, so the person still reads by them. */
  IB.nightLook = (look) => ({ ...look, night: true, top: C.bg, bottom: C.bg, skirt: look.skirt ? C.bg : undefined, waistcoat: look.waistcoat ? C.bg : undefined, hatColor: C.bg, ribbon: C.bg, neckColor: C.bg, socks: look.socks ? C.bg : undefined, shoe: C.bg, skin: C.paper, cuffs: look.cuffs ? C.bg : undefined, buttons: C.bg });
  /* seaBreath(ctx, mouth, opts) — a breath on a cold night, out of a mouth at `mouth`: two or three small puffs leaving forward (dir) and swelling as they go, for drawings k 0-3 (on twos), then gone. s scales it; lw, seed. */
  IB.seaBreath = (ctx, [x, y], o = {}) => {
    const { k = 0, dir = 1, s = 1, seed = 9960 } = o, lw = o.lw || 2.4;
    if (k < 0 || k > 3) return;
    const P = [0, 1, 2].filter((i) => i <= k).map((i) => { const n = k - i; return { x: x + dir * (10 + n * 22 + i * 6) * s, y: y + (4 - n * 7) * s, r: (6 + n * 5) * s, age: Math.min(0.95, 0.35 + n * 0.2) }; });
    IB.billow(ctx, P, { lw, seed: seed + k * 3 });
  };

  /* voyagerLook(name, h, more) — a look from IB.VOYAGERS at the scene's adult height h, scaled by that person's `tall`, with `more` (dir, seed, ...) on top. */
  IB.voyagerLook = (name, h, more = {}) => { const v = IB.VOYAGERS[name]; return { ...v, h: h * (v.tall || 1), ...more }; };

  /* the body frame of a pose: the point u x h up the spine and f x h forward of the hip */
  const frame = (pose, look) => {
    const h = look.h, d = look.dir || 1, lean = pose.lean || 0, sx = Math.sin(lean) * d, sy = -Math.cos(lean), fx = Math.cos(lean) * d, fy = Math.sin(lean);
    return (u, f) => [pose.hip[0] + sx * u * h + fx * f * h, pose.hip[1] + sy * u * h + fy * f * h];
  };

  /* ---------- hats, in head units (the profile's radius is 21, facing +x; the eye at (12, -4), the crown at (-2, -26), the nape at (-16, 12)) ---------- */
  const HATS = {
    flat: (ctx, L, w, sd) => {
      const f = L.hatColor || C.charcoal;
      IB.ink(ctx, [[-25, -9], [-25, -20], [-13, -30], [6, -30], [17, -22], [19, -15], [-4, -12]], { closed: true, fill: f, w, seed: sd });
      IB.ink(ctx, [[12, -17], [32, -13], [31, -9], [12, -11]], { closed: true, fill: f, w, seed: sd + 1 });
      IB.oval(ctx, -4, -30, 3, 2, { fill: f, w: w * 0.7, n: 6, seed: sd + 2 });
    },
    bowler: (ctx, L, w, sd) => {
      const f = L.hatColor || C.ink;
      IB.ink(ctx, IB.ellipse(-3, -17, 19, 18, 16, PI, 2 * PI), { closed: true, fill: f, w, seed: sd });
      IB.ink(ctx, [[-29, -13], [-23, -18], [18, -18], [26, -15], [22, -11], [-25, -10]], { closed: true, fill: f, w, seed: sd + 1 });
      IB.ink(ctx, [[-20, -20], [14, -20]], { w: w * 0.6, color: GREY, seed: sd + 2 });
    },
    boater: (ctx, L, w, sd) => {
      const f = L.hatColor || C.yellow;
      IB.ink(ctx, [[-19, -16], [-18, -32], [14, -32], [15, -16]], { closed: true, smooth: false, fill: f, w, seed: sd });
      IB.ink(ctx, [[-19, -16], [-19, -23], [15, -23], [15, -16]], { closed: true, smooth: false, fill: L.ribbon || C.navy, w: w * 0.8, seed: sd + 1 });
      IB.ink(ctx, IB.ellipse(-2, -16, 34, 4.5, 16), { closed: true, fill: f, w, seed: sd + 2 });
    },
    lady: (ctx, L, w, sd, J) => {
      const f = L.hatColor || C.paper, rb = L.ribbon || C.lavender, k = L.hatK || 1, tail = J && J.pose.prev ? MG.clamp(-J.vel[0] * J.d / J.h * 30, -6, 8) : 0;
      ctx.save(); ctx.translate(0, -12); ctx.scale(k, k); ctx.rotate(-0.1);
      IB.ink(ctx, [[-22, -6], [-30, 4 + tail * 0.4], [-36, 16 + tail], [-30, 15 + tail], [-26, 6], [-20, -2]], { closed: true, fill: rb, w: w * 0.8, seed: sd + 3 });   // the ribbon's tail behind
      IB.ink(ctx, [[-19, -4], [-16, -19], [-2, -25], [12, -20], [16, -5]], { closed: true, fill: f, w, seed: sd });
      IB.ink(ctx, [[-19, -4], [-18, -10], [16, -10], [16, -4]], { closed: true, smooth: false, fill: rb, w: w * 0.7, seed: sd + 1 });
      IB.ink(ctx, IB.ellipse(-2, -3, 46, 7, 20), { closed: true, fill: f, w, seed: sd + 2 });
      IB.oval(ctx, 12, -9, 5, 5, { fill: rb, w: w * 0.7, n: 8, seed: sd + 4 });   // a silk flower
      ctx.restore();
    },
    officer: (ctx, L, w, sd) => {
      IB.ink(ctx, [[-21, -18], [-25, -30], [-6, -35], [19, -30], [17, -18]], { closed: true, fill: C.paper, w, seed: sd });
      IB.ink(ctx, [[-21, -11], [-21, -19], [17, -19], [17, -11]], { closed: true, smooth: false, fill: L.night ? C.bg : C.navy, w: w * 0.9, seed: sd + 1 });
      IB.oval(ctx, 11, -15, 3.5, 3, { fill: L.night ? C.bg : C.mustard, w: w * 0.6, n: 7, seed: sd + 2 });
      IB.ink(ctx, [[13, -12], [31, -7], [28, -4], [11, -8]], { closed: true, fill: L.night ? C.bg : C.ink, w: w * 0.8, seed: sd + 3 });
    },
    knit: (ctx, L, w, sd) => {
      const f = L.hatColor || GREY;
      IB.ink(ctx, [[-25, -4], [-24, -20], [-11, -32], [6, -31], [16, -21], [18, -10], [-2, -7]], { closed: true, fill: f, w, seed: sd });
      IB.ink(ctx, [[18, -10], [17, -18], [-25, -13], [-25, -4]], { closed: true, fill: f, w, seed: sd + 1 });
      for (let i = 0; i < 6; i++) { const x = 14 - i * 7.5; IB.ink(ctx, [[x, -11 + i * 0.4], [x - 0.5, -18 + i * 0.7]], { w: w * 0.5, seed: sd + 2 + i, smooth: false }); }
    },
  };
  const FACE_HAIR = {
    tache: (ctx, col, w, sd) => IB.ink(ctx, [[13, 6], [22, 5], [26, 10], [20, 10], [16, 9.5], [12, 9]], { closed: true, fill: col, w: w * 0.8, seed: sd }),
    beard: (ctx, col, w, sd) => IB.ink(ctx, [[-9, 4], [-3, 12], [6, 18], [16, 15], [22, 14], [20, 22], [8, 27], [-3, 23], [-11, 13]], { closed: true, fill: col, w, seed: sd }),
  };

  /* voyagerHat(ctx, at, look, opts) — the look's hat off the head: held by its brim in a waving hand, flying, lying on a deck. at is the middle of the brim; rot turns it; s scales it (1 = its size on a figure of look.h). */
  IB.voyagerHat = (ctx, [x, y], look, o = {}) => {
    const { rot = 0, s = 1 } = o, hs = ((IB.FIG.head * look.h * (look.headK || 1)) / 21) * s, lw = o.lw || look.lw || IB.figLine(look.h);
    if (!HATS[look.hat]) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(hs * (o.dir || look.dir || 1), hs); ctx.translate(0, look.hat === 'lady' ? 15 : 14);
    HATS[look.hat](ctx, look, lw / hs, (look.seed || 1) + 600);
    ctx.restore();
  };

  /* valise(ctx, handle, opts) — a leather suitcase hanging from its handle at `handle` (a fist's position): a squat box w x h with two straps, brass catches and a handle loop; rot swings it about the handle (it trails a run). fill (mustard), lw, seed. */
  IB.valise = (ctx, [x, y], o = {}) => {
    const { w = 120, h = 82, rot = 0, fill = C.mustard, seed = 9800 } = o, lw = o.lw || 3;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    IB.ink(ctx, [[-14, 12], [-12, 0], [12, 0], [14, 12]], { w: lw, seed });
    IB.ink(ctx, [[-w / 2, 12], [w / 2, 12], [w / 2, 12 + h], [-w / 2, 12 + h]], { closed: true, smooth: false, fill, w: lw, seed: seed + 1 });
    IB.seg(ctx, -w / 2, 24, w / 2, 24, { w: lw * 0.6, seed: seed + 2 });
    [-0.3, 0.3].forEach((u, i) => IB.box(ctx, u * w - 5, 12, 10, h, { fill: C.charcoal, w: lw * 0.5, seed: seed + 3 + i }));
    IB.shade(ctx, -w / 2, 12 + h - 16, w, 16, { from: 'bottom', alpha: 0.3, seed: seed + 6 });
    ctx.restore();
  };

  /* sketchbook(ctx, at, opts) — a sketchbook held open at `at` (the middle of its spine's foot), tipped by ang (rad): a charcoal cover and a paper page facing the viewer, with a drawing on it in pencil lines (lines: how many of its strokes are drawn so far, of 13: a waiter balancing a stack of trays with a dome, a pot and two glasses on them, for the gag in the salon; face: 'away' shows only the cover's back; night: the cover in the stage grey). s (1: 150 px wide), lw, seed. */
  IB.sketchbook = (ctx, [x, y], o = {}) => {
    const { ang = 0, s = 1, lines = 13, face = 'page', night = false, seed = 9850 } = o, lw = o.lw || 3, W = 150 * s, H = 110 * s;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    IB.ink(ctx, [[-6 * s, 4 * s], [W + 6 * s, 4 * s], [W + 6 * s, -H - 4 * s], [-6 * s, -H - 4 * s]], { closed: true, smooth: false, fill: night ? C.bg : C.charcoal, w: lw, seed });
    if (night && face !== 'page') IB.ink(ctx, [[W * 0.15, -H * 0.2], [W * 0.85, -H * 0.2]], { w: lw * 0.6, seed: seed + 2 });   // the cover's band, so a night book still reads as a book
    if (face === 'page') {
      IB.ink(ctx, [[0, 0], [W, 0], [W, -H], [0, -H]], { closed: true, smooth: false, fill: C.paper, w: lw * 0.6, seed: seed + 1 });
      const S = [   // a waiter in pencil, a few lines: body, head, legs, arm up, three trays and their cups
        [[0.42, 0.85], [0.45, 0.45]], [[0.48, 0.38], [0.48, 0.38]], [[0.45, 0.6], [0.36, 0.9]], [[0.45, 0.6], [0.55, 0.9]], [[0.46, 0.5], [0.6, 0.35], [0.62, 0.28]],
        [[0.5, 0.26], [0.76, 0.24]], [[0.54, 0.17], [0.78, 0.15]], [[0.56, 0.08], [0.74, 0.06]], [[0.3, 0.6], [0.36, 0.52]],
        [[0.56, 0.25], [0.6, 0.19], [0.68, 0.18], [0.72, 0.24]], [[0.58, 0.15], [0.62, 0.1], [0.7, 0.1], [0.73, 0.14]], [[0.6, 0.06], [0.62, 0.0], [0.64, 0.06]], [[0.69, 0.05], [0.71, -0.01], [0.73, 0.05]],
      ];
      S.slice(0, lines).forEach((pts, i) => { const P = pts.map(([u, v]) => [u * W, -H + v * H]); if (i === 1) IB.oval(ctx, P[0][0], P[0][1] - 4 * s, 7 * s, 7 * s, { w: lw * 0.45, color: GREY, seed: seed + 10 + i }); else IB.ink(ctx, P, { w: lw * 0.45, color: GREY, seed: seed + 10 + i }); });
    }
    ctx.restore();
  };

  /* pencil(ctx, tip, ang, opts) — a pencil whose point is at `tip`, its body running back along ang: yellow with a sharpened point. len (46), lw, seed. */
  const pencil = (ctx, [x, y], ang, o = {}) => {
    const { len = 46, seed = 9870 } = o, lw = o.lw || 2.4, c = Math.cos(ang), s = Math.sin(ang), P = (u, v) => [x + c * u - s * v, y + s * u + c * v];
    IB.ink(ctx, [P(0, 0), P(10, -3), P(len, -3), P(len, 3), P(10, 3)], { closed: true, smooth: false, fill: C.yellow, w: lw * 0.7, seed });
  };

  /* handInsert(ctx, wrist, ang, opts) — a hand at insert size, seen from the thumb side, pointing along ang from its wrist with a sleeve running back off the frame: kind 'reach' (fingers out together, the thumb along the top: a hand stretched across a gap), 'open' (fingers fanned a little apart: the moment fingertips lose each other), 'grip' (fingers curled round under something held: a wrist caught). s (1: palm 120 px long), skin, sleeve (colour), cuff (a band of the sleeve's end, 'white' shows a shirt cuff), dir (-1 for a hand reaching the other way), lw, seed. */
  IB.handInsert = (ctx, [x, y], ang, o = {}) => {
    const { kind = 'reach', s = 1, skin = C.skin[2], sleeve = C.navy, cuff = null, dir = 1, seed = 9900 } = o, lw = (o.lw || 6) / s;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s * dir);
    IB.ink(ctx, [[-700, -58], [-14, -54], [-4, 54], [-700, 60]], { closed: true, smooth: false, fill: sleeve, w: lw, seed });
    if (cuff) IB.ink(ctx, [[-60, -56], [-10, -55], [-2, 55], [-56, 58]], { closed: true, smooth: false, fill: cuff === 'white' ? C.paper : cuff, w: lw, seed: seed + 1 });
    IB.ink(ctx, [[-30, -48], [-20, -50]], { w: lw * 0.6, seed: seed + 2 });
    // the back fingers first (peeking under the near ones), then the palm, the near finger and the thumb
    const finger = (y0, len, curl, sd, wd = 26) => {
      const pts = curl ? [[96, y0 - wd / 2], [130, y0 - wd / 2 + 4], [150, y0 + 12], [140, y0 + 40], [122, y0 + 38], [128, y0 + 14], [104, y0 + wd / 2]] : [[96, y0 - wd / 2], [96 + len * 0.6, y0 - wd / 2 - 3], [96 + len, y0 - 4], [96 + len + 2, y0 + 6], [96 + len * 0.6, y0 + wd / 2], [96, y0 + wd / 2]];
      IB.ink(ctx, pts, { closed: true, fill: skin, w: lw, seed: sd });
    };
    const spread = kind === 'open' ? 1 : 0, curl = kind === 'grip';
    ctx.save(); ctx.rotate(spread * 0.16); finger(30, 88, curl, seed + 10); ctx.restore();
    ctx.save(); ctx.rotate(spread * 0.07); finger(16, 100, curl, seed + 11); ctx.restore();
    IB.ink(ctx, [[-14, -50], [40, -54], [100, -42], [112, -20], [112, 26], [100, 40], [40, 46], [-6, 48]], { closed: true, fill: skin, w: lw, seed: seed + 12 });
    ctx.save(); ctx.rotate(-spread * 0.05); finger(0, 108, curl, seed + 13); ctx.restore();
    ctx.save(); ctx.rotate(-spread * 0.1); finger(-16, 96, curl, seed + 14, 24); ctx.restore();
    const th = kind === 'grip' ? [[40, -40], [86, -70], [118, -66], [124, -56], [92, -48], [60, -28]] : kind === 'open' ? [[40, -40], [80, -84], [104, -98], [112, -90], [92, -60], [64, -26]] : [[40, -40], [92, -62], [132, -60], [134, -50], [96, -40], [62, -24]];
    IB.ink(ctx, th, { closed: true, fill: skin, w: lw, seed: seed + 15 });
    IB.ink(ctx, [[30, 10], [60, 18]], { w: lw * 0.5, seed: seed + 16 });   // a crease of the palm
    ctx.restore();
  };

  /* pencilHand(ctx, tip, ang, opts) — a hand at insert size writing with a pencil, seen from above: the pencil's point at `tip`, its body running back along ang (rad) under a fist (IB.handInsert 'grip') whose sleeve runs off the frame. s (1: a palm 120 px long), skin, sleeve, cuff, lw, seed. */
  IB.pencilHand = (ctx, [x, y], ang, o = {}) => {
    const { s = 1, seed = 9940 } = o, lw = o.lw || 5, c = Math.cos(ang), sn = Math.sin(ang);
    pencil(ctx, [x, y], ang, { len: 230 * s, lw: lw * 1.2, seed });
    IB.handInsert(ctx, [x + c * 230 * s, y + sn * 230 * s], ang + PI + 0.35, { kind: 'grip', s, skin: o.skin, sleeve: o.sleeve, cuff: o.cuff, lw, seed: seed + 5 });
  };

  /* the wear hook: hats, skirts, jacket fronts, neckwear, facial hair and what the hands carry, between the rig's own layers */
  const wear = (look) => (ctx, part, i, J) => {
    const P = J.pose, h = J.h, d = J.d, lw = J.lw, at = frame(P, look), T = IB.FIG.torso, sd = (look.seed || 1) + 500;
    const inHead = (draw) => { ctx.save(); ctx.translate(J.headAt[0], J.headAt[1]); ctx.rotate(J.headAng); ctx.scale(J.headS * d, J.headS); draw(lw / J.headS); ctx.restore(); };
    if (part === 'leg' && i === 1 && look.skirt) skirt(ctx, P, look, J, at);
    if (part === 'torso') {
      if (look.jacket === 'single' || look.jacket === 'double') {
        IB.ink(ctx, [at(T - 0.004, 0.035), at(T * 0.62, 0.078)], { w: lw * 0.7, seed: sd + 1 });   // the lapel's edge
        IB.ink(ctx, [at(T - 0.03, 0.05), at(T * 0.7, 0.05), at(T * 0.62, 0.078)], { w: lw * 0.6, seed: sd + 2 });
        const n = look.jacket === 'double' ? [0.1, 0.06] : [0.075];
        n.forEach((f, c) => [0.03, 0.08, 0.13].forEach((u, k) => { const p = at(u, look.jacket === 'double' ? f - 0.01 : f - 0.006); IB.oval(ctx, p[0], p[1], 0.006 * h, 0.006 * h, { fill: look.buttons || C.ink, w: lw * 0.4, n: 6, seed: sd + 3 + c * 5 + k }); }));
      }
      if (look.jacket === 'pea') { IB.ink(ctx, [at(T + 0.005, 0.03), at(T - 0.02, 0.075), at(T - 0.06, 0.05)], { closed: true, fill: look.top, w: lw * 0.8, seed: sd + 10 }); [0.04, 0.1].forEach((u, k) => { const p = at(u, 0.062); IB.oval(ctx, p[0], p[1], 0.007 * h, 0.007 * h, { fill: C.ink, w: 0, n: 6, seed: sd + 11 + k }); }); }
      if (look.waistcoat) { IB.ink(ctx, [at(T - 0.02, -0.062), at(T + 0.002, -0.01), at(T * 0.55, 0.077), at(0.02, 0.08), at(-0.045, 0.072), at(-0.045, -0.076), at(T * 0.65, -0.073)], { closed: true, fill: look.waistcoat, w: lw * 0.8, seed: sd + 13 }); [0.06, 0.11, 0.16].forEach((u, k) => { const p = at(u, 0.072); IB.oval(ctx, p[0], p[1], 0.005 * h, 0.005 * h, { fill: C.paper, w: 0, n: 6, seed: sd + 14 + k }); }); }   // a waistcoat over the shirt, open in a V at the collar
      if (look.jacket === 'jersey') IB.ink(ctx, [at(0.0, -0.078), at(0.0, 0.079)], { w: lw * 0.6, color: GREY, seed: sd + 12 });   // the ribbed waistband
      if (look.neck === 'bow') { const p = at(T - 0.01, 0.055); IB.ink(ctx, [[p[0] - 0.012 * h * d, p[1] - 0.012 * h], [p[0] + 0.012 * h * d, p[1] + 0.01 * h], [p[0] + 0.012 * h * d, p[1] - 0.012 * h], [p[0] - 0.012 * h * d, p[1] + 0.01 * h]], { closed: true, smooth: false, fill: C.ink, w: lw * 0.5, seed: sd + 20 }); }
      if (look.neck === 'kerchief') IB.ink(ctx, [at(T + 0.01, -0.03), at(T + 0.012, 0.05), at(T - 0.06, 0.07), at(T - 0.01, 0.0)], { closed: true, fill: look.neckColor || C.yellow, w: lw * 0.8, seed: sd + 21 });
      if (look.neck === 'scarf') { const dr = MG.clamp(-J.vel[0] * d / h, -0.04, 0.04); IB.ink(ctx, [at(T + 0.025, -0.045), at(T + 0.03, 0.04), at(T - 0.01, 0.055), at(T - 0.02, -0.05)], { closed: true, fill: look.neckColor || C.mint, w: lw * 0.8, seed: sd + 22 }); IB.ink(ctx, [at(T + 0.0, -0.05), at(T - 0.02, -0.085 - dr), at(T - 0.075, -0.09 - dr * 1.5), at(T - 0.07, -0.07), at(T - 0.02, -0.035)], { closed: true, fill: look.neckColor || C.mint, w: lw * 0.8, seed: sd + 23 }); }
      if (look.neck === 'sailor') { IB.ink(ctx, [at(T + 0.015, -0.02), at(T + 0.02, -0.075), at(T - 0.09, -0.085), at(T - 0.09, -0.04)], { closed: true, smooth: false, fill: look.neckColor || C.navy, w: lw * 0.8, seed: sd + 24 }); IB.ink(ctx, [at(T - 0.075, -0.08), at(T + 0.012, -0.07)], { w: lw * 0.6, color: C.paper, seed: sd + 25, grain: 0 }); IB.ink(ctx, [at(T + 0.01, 0.03), at(T - 0.05, 0.065), at(T - 0.07, 0.06)], { w: lw * 0.8, seed: sd + 26 }); }
      if (look.neck === 'high') IB.ink(ctx, [at(T + 0.035, -0.02), at(T + 0.04, 0.035), at(T + 0.0, 0.05), at(T - 0.005, -0.03)], { closed: true, fill: look.top, w: lw * 0.7, seed: sd + 27 });
    }
    if (part === 'arm') {
      const A = J.arms[i], ex = A.e[0] - A.el[0], ey = A.e[1] - A.el[1], m = Math.hypot(ex, ey) || 1, ux = ex / m, uy = ey / m, nx = -uy, ny = ux;
      if (look.garters) { const g2 = [MG.lerp(J.sh[0], A.el[0], 0.62), MG.lerp(J.sh[1], A.el[1], 0.62)], gx = A.el[0] - J.sh[0], gy = A.el[1] - J.sh[1], gm = Math.hypot(gx, gy) || 1, hw = 0.034 * h; IB.ink(ctx, [[g2[0] - (gy / gm) * hw, g2[1] + (gx / gm) * hw], [g2[0] + (gy / gm) * hw, g2[1] - (gx / gm) * hw]], { w: lw * 1.6, color: C.charcoal, seed: sd + 35 + i, grain: 0 }); }   // a sleeve garter round the upper arm
      if (look.cuffs) [0.05, 0.075].forEach((k, j) => { const c = [A.e[0] - ux * k * h, A.e[1] - uy * k * h], hw = 0.026 * h; IB.ink(ctx, [[c[0] + nx * hw, c[1] + ny * hw], [c[0] - nx * hw, c[1] - ny * hw]], { w: lw * 0.9, color: look.cuffs, seed: sd + 30 + j + i * 3, grain: 0 }); });
      if (look.towel && i === 0) { const c = [(A.el[0] + A.e[0]) / 2, (A.el[1] + A.e[1]) / 2]; IB.ink(ctx, [[c[0] - 0.03 * h, c[1] - 0.01 * h], [c[0] + 0.03 * h, c[1] - 0.012 * h], [c[0] + 0.026 * h, c[1] + 0.07 * h], [c[0] + 0.005 * h, c[1] + 0.08 * h], [c[0] - 0.024 * h, c[1] + 0.06 * h]], { closed: true, fill: C.paper, w: lw * 0.7, seed: sd + 40 }); }
      if (P.hatIn === i) IB.voyagerHat(ctx, [A.e[0] + nx * d * -0.012 * h + ux * 0.02 * h, A.e[1] + ny * d * -0.012 * h + uy * 0.02 * h - 0.02 * h], look, { rot: (P.hatRot || 0) * d, dir: d });
      if (P.case === i) IB.valise(ctx, [A.e[0] + ux * 0.01 * h, A.e[1] + 0.012 * h], { w: 0.2 * h, h: 0.14 * h, rot: P.caseRot || 0, lw, seed: sd + 50 });
      if (P.pencil === i) pencil(ctx, [A.e[0] + ux * 0.04 * h - nx * d * 0.01 * h, A.e[1] + uy * 0.04 * h + 0.012 * h], Math.atan2(-uy, -ux) + 0.6 * d, { len: 0.06 * h, lw: lw * 0.8, seed: sd + 60 });
    }
    if (part === 'head') {
      inHead((w) => {
        if (look.tache) FACE_HAIR.tache(ctx, look.tache, w, sd + 70);
        if (look.beard) FACE_HAIR.beard(ctx, look.beard, w, sd + 71);
        if (HATS[look.hat] && P.hatIn == null && !P.hatOff) HATS[look.hat](ctx, look, w, sd + 80, J);
      });
    }
  };

  /* an ankle-length skirt over the legs the rig has just drawn: from the waist it falls to 0.06 h off the floor (look.skirtHem h for a shorter one, which flares round the knees instead of the feet) and flares past the knees and feet, so a stride pushes it out in front and behind; sitting, it lies over the thighs and drops from the knees. It trails the hips' move by half (drag), a fold or two down it. */
  const skirt = (ctx, P, look, J, at) => {
    const h = J.h, d = J.d, lw = J.lw, hip = P.hip, fw = (p) => (p[0] - hip[0]) * d, X = (f) => hip[0] + f * d, sd = (look.seed || 1) + 540;
    const feet = J.legs.map((l) => l.e), knees = J.legs.map((l) => l.k), floor = Math.max(...feet.map((p) => p[1])) + IB.FIG.ankle * h, drag = -J.vel[0] * d * 0.5;
    const seated = hip[1] > floor - 0.4 * h, fill = look.skirt;
    let pts;
    if (seated) {
      const kF = knees.reduce((a, b) => (fw(a) > fw(b) ? a : b)), hemY = floor - 0.05 * h, front = Math.max(fw(kF) + 0.06 * h, ...feet.map((p) => fw(p) + 0.05 * h));
      pts = [at(0.05, -0.08), [X(-0.1 * h), hip[1] + 0.05 * h], [X(fw(kF) - 0.08 * h), kF[1] + 0.06 * h], [X(fw(kF) - 0.09 * h), hemY], [X(front), hemY + 0.006 * h], [X(fw(kF) + 0.05 * h), kF[1] - 0.04 * h], at(0.05, 0.08)];
    } else {
      const xs = (look.skirtHem ? knees.concat(knees.map((k2) => [MG.lerp(hip[0], k2[0], 1.25), k2[1]])) : feet.concat(knees)).map(fw), hemY = floor - (look.skirtHem || 0.055) * h, back = Math.min(-0.13 * h, Math.min(...xs) - 0.06 * h) + drag * 0.6, front = Math.max(0.14 * h, Math.max(...xs) + 0.06 * h) + drag * 0.3;
      pts = [at(0.05, -0.08), [X(-0.1 * h), hip[1] + 0.12 * h], [X(back), hemY - 0.01 * h], [X(back * 0.4), hemY + 0.008 * h], [X(front * 0.5), hemY + 0.004 * h], [X(front), hemY - 0.008 * h], [X(0.1 * h), hip[1] + 0.12 * h], at(0.05, 0.08)];
    }
    IB.ink(ctx, pts, { closed: true, fill, w: lw, seed: sd });
    const fold = fill === C.charcoal ? GREY : C.ink;
    [0.35, 0.65].forEach((u, k) => { const top = at(0.0, MG.lerp(-0.06, 0.07, u)), bot = [MG.lerp(pts[2][0], pts[5][0], u), MG.lerp(pts[2][1], pts[5][1], u) - 0.02 * h]; IB.ink(ctx, [top, [MG.lerp(top[0], bot[0], 0.6), MG.lerp(top[1], bot[1], 0.6)], bot], { w: lw * 0.55, color: fold, seed: sd + 2 + k }); });
  };

  /* voyager(ctx, pose, look, between, only) — draw one voyager: IB.figure with the look's hat (unless pose.hatIn says a hand holds it: 0 far, 1 near; pose.hatRot turns it; pose.hatOff leaves the head bare), skirt, jacket front, neckwear, facial hair, an officer's cuff rings, a waiter's cloth, and what the hands carry (pose.case: a suitcase in that hand, caseRot swings it; pose.pencil: a pencil). between(j) runs between the far pass and the near arm (a sketchbook held at the chest, a tray on the near palm under the fingers). only: 'far' draws the far pass and between, 'near' the near arm alone, so two people can sit at one table with the cloth over both their knees and both their near hands on top. Returns what IB.figure returns. */
  IB.voyager = (ctx, pose, look, between, only) => {
    const lk = { ...look, wear: wear(look) };
    const j = only === 'near' ? null : IB.figure(ctx, pose, lk, 'far');
    if (between && only !== 'near') between(j);
    if (only !== 'far') IB.figure(ctx, pose, lk, 'near');
    return j;
  };

  /* voyagerWalk(x, floor, look, ph, spec, opts) — a walk (IB.walk's legs at phase ph, opts.stride) carrying a spec: its hands ({ a, l } or [dx, up] as IB.voyagerPose takes them), hand, face, lean and nod added to the walk's, hip [dx, dy] added, and tilt (a tipped floor: the walker stays plumb), plus what passes through (hatIn, case, pencil). A waiter carrying a tray shuffles on it with a short stride (0.08). */
  IB.voyagerWalk = (x, floor, look, ph, spec = {}, o = {}) => {
    const h = look.h, d = look.dir || 1, w = IB.walk(x, floor, look, ph, o), tilt = spec.tilt || 0, hp = spec.hip || [0, 0];
    const hands = spec.hands ? spec.hands.map((v) => (Array.isArray(v) ? [x + v[0] * h * d, floor - v[1] * h] : v.p ? v.p : v)) : w.hands;
    return IB.posed(look, { ...w, ...spec, hip: [w.hip[0] + hp[0] * h * d - Math.sin(tilt) * 0.5 * h, w.hip[1] + hp[1] * h], lean: (w.lean || 0) + (spec.lean || 0) - tilt * d, nod: (w.nod || 0) + (spec.nod || 0), feet: w.feet, hands });
  };

  /* voyagerPose(spec, at, look) — a pose from a spec in body units, so the same numbers stand anyone anywhere: at = [x, floor]; spec { hip: [dx, dy] (x h from a standing hip, + forward and down), lean, nod, feet: [[dx, lift, pitch], ...] (x h from x on the floor, far first) or { p: [x, y] } (a stage point), hands: { a, l } (reach from the shoulder, as IB.posed takes it), [dx, up] (x h from [x, floor]) or { p: [x, y] }, tilt (rad: the floor is tipped by this much in the frame it is drawn in, and the person stands plumb on it: the spine leans by -tilt and the hips move over the feet), and hand, face, knee, elbow, hatIn, hatRot, hatOff, case, caseRot, pencil, which pass through }. The look's stoop adds to the lean. */
  IB.voyagerPose = (spec, [x, floor], look) => {
    const F = IB.FIG, h = look.h, d = look.dir || 1, s = IB.stand(x, floor, look), hp = spec.hip || [0, 0], tilt = spec.tilt || 0, st = look.stoop || 0;
    const feet = (spec.feet || [[0.04, 0, 0], [-0.036, 0, 0]]).map((f) => (Array.isArray(f) ? [x + f[0] * h * d, floor - F.ankle * h - (f[1] || 0) * h - IB.footLift(f[2] || 0, h), f[2] || 0] : f.p));
    const hands = (spec.hands || [{ a: 1.45, l: 0.27 }, { a: 1.3, l: 0.27 }]).map((w) => (Array.isArray(w) ? [x + w[0] * h * d, floor - w[1] * h] : w.p ? w.p : w));
    const hip = [s.hip[0] + hp[0] * h * d - Math.sin(tilt) * 0.5 * h - st * 0.05 * h * d, s.hip[1] + hp[1] * h + st * 0.04 * h];
    return IB.posed(look, { ...spec, hip, lean: (spec.lean || 0) - tilt * d + st, nod: (spec.nod || 0) - st * 0.5, feet, hands });
  };

  /* voyagerClimb(lx, y0, look, n, opts) — climbing a ladder that hangs at x = lx, its bottom rung at y0, facing it (look.dir), on drawing n of the climb: hand and foot of one side go up together while the other side holds, then the sides swap; each half takes four drawings (lift, place, two to settle) and raises the body two rungs (sp px apart, 0.12 h). The body hangs off (0.2 h) behind the ladder. Rungs climbed so far: Math.floor(n / 4) * 2. Returns a pose (IB.posed) with the hands gripping their rungs. */
  IB.voyagerClimb = (lx, y0, look, n, o = {}) => {
    const h = look.h, d = look.dir || 1, sp = o.sp || 0.12 * h, off = o.off || 0.2 * h, F = IB.FIG;
    const half = Math.floor(n / 4), ph = n % 4, lead = half % 2, base = half * 2, R = (r) => y0 - r * sp;
    const go = ph === 0 ? 0 : ph === 1 ? 2 : 4, rise = ph === 0 ? 0 : ph === 1 ? 1 : ph === 2 ? 1.8 : 2;
    const limb = (side) => { const L = side === lead, hr = (L ? base + 6 : base + 8) + (L ? go : 0), fr = (L ? base : base + 2) + (L ? go : 0), air = L && ph === 1; return { hand: air ? [lx - d * 0.07 * h, R(hr) - 0.02 * h] : [lx - d * 0.025 * h, R(hr) + 0.01 * h], foot: air ? [lx - d * 0.16 * h, R(fr) - F.ankle * h - 0.03 * h, 0.5] : [lx - d * 0.09 * h, R(fr) - F.ankle * h, 0.15] }; };
    const A = limb(0), B = limb(1), hiFoot = Math.max(base + 2, base + rise + 1);
    return IB.posed(look, { hip: [lx - d * off, R(hiFoot) - 0.36 * h], lean: 0.12, nod: -0.12, feet: [A.foot, B.foot], hands: [A.hand, B.hand], hand: ['grip', 'grip'], face: { eye: 'dot', mouth: 'flat', brow: 0.8 } });
  };

  /* POSE and MOVE: specs for IB.voyagerPose, frames on twos from each move's first drawing, for anyone of any height facing either way. */
  const hang = { a: 1.45, l: 0.27 }, hang2 = { a: 1.3, l: 0.27 }, FEET = [[0.04, 0, 0], [-0.036, 0, 0]], WIDE = [[0.08, 0, 0], [-0.07, 0, 0]];
  const P = {
    stand: { feet: FEET, hands: [hang, hang2] },
    /* waving a hat: the hand goes up to the brim, lifts it off, and waves it overhead out and in */
    hatReach: { hip: [0, 0.004], lean: -0.02, nod: -0.04, feet: FEET, hands: [hang, { a: -1.55, l: 0.2 }], hand: ['relax', 'grip'] },
    hatLift: { hip: [0, 0.002], lean: -0.05, nod: -0.1, feet: FEET, hands: [hang, { a: -1.7, l: 0.27 }], hand: ['relax', 'grip'], hatIn: 1, hatRot: -0.2, face: { mouth: 'open', brow: -0.4 } },
    waveOut: { hip: [0.005, 0.004], lean: -0.03, nod: -0.12, feet: FEET, hands: [hang, { a: -1.2, l: 0.28 }], hand: ['relax', 'grip'], hatIn: 1, hatRot: 0.35, face: { mouth: 'open', brow: -0.4 } },
    waveIn: { hip: [-0.004, 0.004], lean: -0.07, nod: -0.1, feet: FEET, hands: [hang, { a: -2.05, l: 0.27 }], hand: ['relax', 'grip'], hatIn: 1, hatRot: -0.45, face: { mouth: 'smile', brow: -0.4 } },
    /* a bare-handed wave (a handkerchief can be drawn at the hand) */
    handOut: { hip: [0.004, 0.004], lean: -0.03, nod: -0.1, feet: FEET, hands: [hang, { a: -1.25, l: 0.28 }], hand: ['relax', 'open'], face: { mouth: 'open', brow: -0.4 } },
    handIn: { hip: [-0.004, 0.004], lean: -0.06, nod: -0.1, feet: FEET, hands: [hang, { a: -1.95, l: 0.27 }], hand: ['relax', 'open'], face: { mouth: 'smile', brow: -0.4 } },
    /* carrying a tray on the near palm at the shoulder, the far arm out for balance; tipFwd / tipBack are the two ways a roll throws the carrier, catch is the step that saves it */
    tray: { hip: [0, 0.006], lean: 0.0, nod: 0.02, feet: WIDE, hands: [{ a: 0.9, l: 0.24 }, { a: -0.75, l: 0.17 }], hand: ['relax', 'open'], face: { mouth: 'flat', brow: 0.3 } },
    tipFwd: { hip: [0.03, 0.02], lean: 0.16, nod: 0.06, feet: [[0.16, 0, 0], [-0.06, 0.02, 0.4]], hands: [{ a: 2.6, l: 0.27 }, { a: -0.6, l: 0.2 }], hand: ['open', 'open'], face: { eye: 'wide', mouth: 'flat', brow: -0.8 } },
    tipBack: { hip: [-0.03, 0.02], lean: -0.14, nod: -0.06, feet: [[0.06, 0.02, -0.3], [-0.16, 0, 0]], hands: [{ a: 0.2, l: 0.27 }, { a: -1.0, l: 0.19 }], hand: ['open', 'open'], face: { eye: 'wide', mouth: 'open', brow: -0.8 } },
    catch: { hip: [0, 0.05], lean: 0.06, nod: 0.02, feet: [[0.14, 0, 0], [-0.12, 0, 0.3]], hands: [{ a: 0.4, l: 0.27 }, { a: -0.8, l: 0.18 }], hand: ['open', 'open'], face: { eye: 'dot', mouth: 'flat', brow: 0.6 } },
    /* ringing a bell: the near hand up on the lanyard, pulling it down and letting it ride back */
    bellReach: { hip: [0, 0.004], lean: 0.02, nod: -0.16, feet: FEET, hands: [hang, { a: -1.35, l: 0.27 }], hand: ['relax', 'open'], face: { eye: 'wide', mouth: 'open', brow: -1 } },
    bellGrip: { hip: [0, 0.004], lean: 0.02, nod: -0.14, feet: FEET, hands: [hang, { a: -1.3, l: 0.26 }], hand: ['relax', 'grip'], face: { eye: 'wide', mouth: 'open', brow: -1 } },
    bellPull: { hip: [0.006, 0.02], lean: 0.1, nod: -0.04, feet: FEET, hands: [{ a: 1.1, l: 0.24 }, { a: -0.55, l: 0.22 }], hand: ['grip', 'grip'], face: { eye: 'wide', mouth: 'open', brow: -1 } },
    bellPast: { hip: [0.008, 0.026], lean: 0.14, nod: 0.0, feet: FEET, hands: [{ a: 1.0, l: 0.24 }, { a: -0.3, l: 0.2 }], hand: ['grip', 'grip'], face: { eye: 'closed', mouth: 'open', brow: -1 } },
    /* hauling or paying out a rope hand over hand: both fists on a line that runs up and forward, the body leaning back */
    haulA: { hip: [-0.03, 0.018], lean: -0.14, nod: 0.04, feet: [[0.13, 0, -0.25], [-0.09, 0, 0]], hands: [{ a: -0.55, l: 0.27 }, { a: -0.2, l: 0.16 }], hand: ['grip', 'grip'], face: { mouth: 'flat', brow: 0.8 } },
    haulB: { hip: [-0.045, 0.026], lean: -0.2, nod: 0.06, feet: [[0.13, 0, -0.25], [-0.09, 0, 0]], hands: [{ a: -0.25, l: 0.17 }, { a: -0.6, l: 0.28 }], hand: ['grip', 'grip'], face: { eye: 'closed', mouth: 'flat', brow: 1 } },
    /* reaching a hand across a gap */
    reachOut: { hip: [0.03, 0.02], lean: 0.2, nod: 0.06, feet: [[0.1, 0, 0], [-0.08, 0, 0.2]], hands: [{ a: 2.2, l: 0.26 }, { a: 0.12, l: 0.285 }], hand: ['open', 'open'], face: { eye: 'wide', mouth: 'flat', brow: -0.6 } },
    reachFar: { hip: [0.06, 0.03], lean: 0.32, nod: 0.08, feet: [[0.14, 0, 0], [-0.1, 0.03, 0.6]], hands: [{ a: 2.5, l: 0.26 }, { a: 0.3, l: 0.285 }], hand: ['open', 'open'], face: { eye: 'wide', mouth: 'open', brow: -0.8 } },
    /* seated on a chair of IB.SEAT height (0.335 h): the hips at the seat, the feet forward on the floor, the hands forward at table height; catchPlate slaps the near hand flat on the table 0.27 h ahead */
    seat: { hip: [0, 0.227], lean: 0.04, feet: [[0.26, 0, 0], [0.2, 0, 0]], hands: [{ a: 0.2, l: 0.23 }, { a: 0.3, l: 0.23 }], hand: ['relax', 'relax'] },
    catchPlate: { hip: [0.01, 0.227], lean: 0.22, nod: 0.1, feet: [[0.26, 0, 0], [0.2, 0, 0]], hands: [{ a: 0.5, l: 0.22 }, { a: 0.45, l: 0.285 }], hand: ['relax', 'open'], face: { eye: 'wide', mouth: 'open', brow: -1 } },
    /* sketching: the book held at the chest by the far hand, the pencil hand moving in small strokes */
    sketchA: { hip: [0, 0.004], lean: 0.08, nod: 0.18, feet: FEET, hands: [{ a: 0.5, l: 0.2 }, { a: 0.35, l: 0.2 }], hand: ['grip', 'grip'], pencil: 1, face: { eye: 'dot', mouth: 'flat', brow: 0.2 } },
    sketchB: { hip: [0, 0.004], lean: 0.08, nod: 0.18, feet: FEET, hands: [{ a: 0.5, l: 0.2 }, { a: 0.48, l: 0.21 }], hand: ['grip', 'grip'], pencil: 1, face: { eye: 'dot', mouth: 'flat', brow: 0.2 } },
  };
  /* the stokehold: shovelling coal into a furnace ahead. A stoking spec's hands come from the shovel (IB.shovel): the D-handle in the far fist at [gx, gup] (x h from [x, floor], forward as the stoker faces), the shaft leaving it at `a` (rad below forward) through the near fist `gap` x h further down; load: the blade carries coal. The feet stay planted wide, the far foot forward toward the fire, and the back heel lifts on the throw. */
  const SFEET = [[0.2, 0, 0], [-0.13, 0, 0]], WORK = { eye: 'dot', mouth: 'flat', brow: 0.8 };
  const sh = (hip, lean, nod, gx, gup, a, gap, extra = {}) => ({ hip, lean, nod, feet: SFEET, hands: [[gx, gup], [gx + Math.cos(a) * gap, gup - Math.sin(a) * gap]], hand: ['grip', 'grip'], face: WORK, ...extra });
  Object.assign(P, {
    stokeReady: sh([0, 0.1], 0.4, 0.1, 0.02, 0.45, 0.45, 0.13),
    stokeDig: sh([-0.04, 0.2], 0.7, 0.05, 0.08, 0.36, 0.45, 0.1),
    stokeScoop: sh([0.0, 0.21], 0.72, 0.05, 0.12, 0.32, 0.5, 0.1, { face: { eye: 'closed', mouth: 'flat', brow: 1 } }),
    stokeLift: sh([-0.02, 0.12], 0.4, 0.1, 0.04, 0.42, 0.2, 0.14, { load: 1 }),
    stokeWind: sh([-0.08, 0.08], 0.12, 0.02, -0.2, 0.48, 0.12, 0.15, { load: 1, face: { eye: 'dot', mouth: 'flat', brow: 1 } }),
    stokeThrow: sh([0.12, 0.05], 0.3, 0.12, 0.1, 0.5, -0.05, 0.17, { load: 1, feet: [[0.2, 0, 0], [-0.13, 0, 0.35]], face: { eye: 'dot', mouth: 'open', brow: 1 } }),
    stokeOver: sh([0.17, 0.06], 0.36, 0.14, 0.22, 0.52, -0.12, 0.17, { feet: [[0.2, 0, 0], [-0.13, 0, 0.45]], face: { eye: 'closed', mouth: 'open', brow: 1 } }),
    stokeBack: sh([0.06, 0.08], 0.35, 0.1, 0.12, 0.5, 0.3, 0.14),
    /* wiping the brow with the near forearm, the shovel stood upright on its blade in the far fist */
    wipeRest: { hip: [0, 0.01], lean: 0.05, feet: [[0.06, 0, 0], [-0.05, 0, 0]], hands: [[0.24, 0.53], { a: 1.35, l: 0.27 }], hand: ['grip', 'relax'], face: { eye: 'dot', mouth: 'flat', brow: 0.4 } },
    wipeUp: { hip: [0, 0.008], lean: -0.04, nod: -0.12, feet: [[0.06, 0, 0], [-0.05, 0, 0]], hands: [[0.24, 0.53], [-0.03, 0.9]], hand: ['grip', 'relax'], face: { eye: 'closed', mouth: 'flat', brow: 0.6 } },
    wipeAcross: { hip: [-0.005, 0.008], lean: -0.08, nod: -0.22, feet: [[0.06, 0, 0], [-0.05, 0, 0]], hands: [[0.24, 0.53], [0.035, 0.92]], hand: ['grip', 'relax'], face: { eye: 'closed', mouth: 'open', brow: 0.6 } },
    wipeFlick: { hip: [0.005, 0.012], lean: 0.08, nod: 0.06, feet: [[0.06, 0, 0], [-0.05, 0, 0]], hands: [[0.24, 0.53], [0.2, 0.7]], hand: ['grip', 'open'], face: { eye: 'dot', mouth: 'open', brow: 0.2 } },
  });
  /* rowing a lifeboat's oar, seated on a thwart facing the stern (the boat goes the other way): the fists on the handle as [dx, up] points (x h from [x, the boat's floor]); catch reaches forward over the knees, the drive pulls, the finish lies back with the fists at the chest, the recovery pushes the handle away low. */
  const RF = [[0.3, 0, 0], [0.25, 0, 0]], OAR = (dx, up) => [[dx, up], [dx - 0.03, up + 0.01]];
  Object.assign(P, {
    rowCatch: { hip: [0, 0.227], lean: 0.5, nod: 0.05, feet: RF, hands: OAR(0.44, 0.44), hand: ['grip', 'grip'], face: { eye: 'dot', mouth: 'flat', brow: 0.6 } },
    rowDrive: { hip: [0, 0.227], lean: 0.12, nod: 0, feet: RF, hands: OAR(0.3, 0.47), hand: ['grip', 'grip'], face: { eye: 'closed', mouth: 'flat', brow: 1 } },
    rowFinish: { hip: [0, 0.227], lean: -0.28, nod: -0.05, feet: RF, hands: OAR(0.1, 0.5), hand: ['grip', 'grip'], face: { eye: 'closed', mouth: 'open', brow: 1 } },
    rowRecover: { hip: [0, 0.227], lean: 0.1, nod: 0.02, feet: RF, hands: OAR(0.3, 0.4), hand: ['grip', 'grip'], face: { eye: 'dot', mouth: 'flat', brow: 0.6 } },
  });
  IB.voyager.POSE = P;
  const mix = (a, b, u) => ({ ...(u < 0.5 ? a : b), hip: [MG.lerp((a.hip || [0, 0])[0], (b.hip || [0, 0])[0], u), MG.lerp((a.hip || [0, 0])[1], (b.hip || [0, 0])[1], u)], lean: MG.lerp(a.lean || 0, b.lean || 0, u), nod: MG.lerp(a.nod || 0, b.nod || 0, u), hands: a.hands.map((p, i) => (p.a != null && b.hands[i].a != null ? { a: MG.lerp(p.a, b.hands[i].a, u), l: MG.lerp(p.l, b.hands[i].l, u) } : u < 0.5 ? p : b.hands[i])) });
  IB.voyager.mix = mix;
  /* mixS — mix for specs whose hands are [dx, up] points (the stoking and wiping specs): the points go part of the way too, and the feet with them. */
  const mixS = (a, b, u) => ({ ...mix(a, b, u), hands: a.hands.map((p, i) => (Array.isArray(p) && Array.isArray(b.hands[i]) ? [MG.lerp(p[0], b.hands[i][0], u), MG.lerp(p[1], b.hands[i][1], u)] : mix(a, b, u).hands[i])), feet: (a.feet || FEET).map((f, i) => f.map((v, j) => MG.lerp(v, ((b.feet || FEET)[i] || f)[j], u))) });
  /* MOVE (frames from each move's first drawing, on twos):
       waveHat   the hand up to the brim → the hat lifted off (head bare) → waved out → in → out → in → held up. 14 frames; play waveLoop after it to keep waving (8 frames a wave).
       ringBell  reach up to the lanyard → grip → pull down → past it → let it ride back up (a stroke of the bell is the pull: strike on the 'past' drawing, frame 6). 10 frames; play it three times for three bells.
       haul      hand over hand on a rope: A, an in-between, B, an in-between. 8 frames, loop it.
       reach     stand → lean out with the near hand open → further → past it, up on the back toe → back to the furthest held. 10 frames.
       sketch    two small pencil strokes, 4 frames, loop it.
       trayRoll  carrying through one roll: tray → thrown forward → a step to catch it → thrown back → caught → tray. 22 frames.
       stoke     one shovelful at a working pace: ready → down into the heap → scoop (the blade pushed in) → lift (loaded) → wound back, held a drawing → thrown at the mouth → past it, up on the back toe (the coal leaves here, frame 16) → back. 24 frames, loop it.
       stokeFast the same at full speed: no ready, no held wind-up. 16 frames (the coal leaves on frame 10), loop it.
       wipe      the near forearm up to the brow → drawn across it, held → flicked out and down (sweat flies on frame 12) → rest. 16 frames.
       row       one stroke of an oar: catch (the blade goes in) → drive → finish (lying back, the blade out on frame 6) → held a drawing → recovery → catch. 16 frames, loop it; the boat surges on the drive. */
  IB.voyager.MOVE = {
    waveHat: [[0, P.stand], [2, mix(P.stand, P.hatReach, 0.6)], [4, P.hatReach], [6, P.hatLift], [8, P.waveOut], [10, P.waveIn], [12, P.waveOut], [14, P.waveIn]],
    waveLoop: [[0, P.waveOut], [2, mix(P.waveOut, P.waveIn, 0.5)], [4, P.waveIn], [6, mix(P.waveIn, P.waveOut, 0.5)]],
    ringBell: [[0, P.bellReach], [2, P.bellGrip], [4, P.bellPull], [6, P.bellPast], [8, mix(P.bellPull, P.bellGrip, 0.5)], [10, P.bellGrip]],
    haul: [[0, P.haulA], [2, mix(P.haulA, P.haulB, 0.5)], [4, P.haulB], [6, mix(P.haulB, P.haulA, 0.5)]],
    reach: [[0, P.stand], [2, mix(P.stand, P.reachOut, 0.55)], [4, P.reachOut], [6, P.reachFar], [8, { ...P.reachFar, hip: [0.065, 0.032], lean: 0.35 }], [10, P.reachFar]],
    sketch: [[0, P.sketchA], [2, P.sketchB]],
    stoke: [[0, P.stokeReady], [2, P.stokeDig], [4, P.stokeScoop], [8, P.stokeLift], [10, P.stokeWind], [14, P.stokeThrow], [16, P.stokeOver], [18, mixS(P.stokeOver, P.stokeBack, 0.5)], [20, P.stokeBack]],
    stokeFast: [[0, P.stokeDig], [2, P.stokeScoop], [4, P.stokeLift], [6, P.stokeWind], [8, P.stokeThrow], [10, P.stokeOver], [12, P.stokeBack], [14, mixS(P.stokeBack, P.stokeDig, 0.5)]],
    wipe: [[0, P.wipeRest], [2, mixS(P.wipeRest, P.wipeUp, 0.55)], [4, P.wipeUp], [6, mixS(P.wipeUp, P.wipeAcross, 0.6)], [8, P.wipeAcross], [12, P.wipeFlick], [14, mixS(P.wipeFlick, P.wipeRest, 0.6)], [16, P.wipeRest]],
    row: [[0, P.rowCatch], [2, mixS(P.rowCatch, P.rowDrive, 0.5)], [4, P.rowDrive], [6, P.rowFinish], [10, mixS(P.rowFinish, P.rowRecover, 0.6)], [12, P.rowRecover], [14, mixS(P.rowRecover, P.rowCatch, 0.6)]],
    trayRoll: [[0, P.tray], [4, mix(P.tray, P.tipFwd, 0.5)], [6, P.tipFwd], [8, mix(P.tipFwd, P.catch, 0.6)], [10, P.catch], [14, mix(P.catch, P.tipBack, 0.5)], [16, P.tipBack], [18, mix(P.tipBack, P.tray, 0.6)], [22, P.tray]],
  };
})(window);
