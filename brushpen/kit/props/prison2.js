/* props/prison2.js — more of the prison drama's places and things (props/prison.js has the first set), designed for this repository with no prison, agency, film or insignia copied: mail call along a row of cells (a row whose people stand between the cell's inside and its bars, hands that come out through the bars, day marks scratched on a cell wall, numbers written by hand, envelopes, a guard's bundle of mail and the insert of one envelope in his fingers); the barber's corner (a barber chair, the cape over the man in it with the clippings that land on it, clippers on a cord, a straight razor, falling tufts of hair, a mirror on the side wall with a shelf and a jar of combs, and the mirror seen straight on for the reveal); the woodshop (a workbench with a vise and a stool, a board of tools, a whittling knife, curled shavings and their pile, a small wooden boat in four stages from block to rigged) and the visiting room (a counter with a glass partition in the oblique view and a slot under it); the night count (a blanket over a man lying on a bunk, a half-written letter, a guard's torch). Flat fills and ink outlines, as prison.js: steel grey, paper white, and one accent a shot (a yellow envelope, the mint of the comb jar, the boat's yellow sail, a torch's yellow beam drawn with props/noir.js's IB.lightFan). Needs ink.js, figure.js, props/prison.js and cast/inmates.js; adds to the global IB. */
(function (g) {
  const MG = g.MG, IB = g.IB, C = IB.C, PI = Math.PI;
  const { lerp, clamp } = MG;
  const LGREY = '#bdbdbd', GREY = '#8a8a8a', STEEL = '#c9c9c9', GZ = [0.8, -0.3];   // GZ: the oblique view's depth, as props/prison.js

  /* ---------- people with things ---------- */
  /* inmateWith(ctx, pose, look, prop) — IB.inmate with something in the near fist that is not one of IB.inmate's own holds: the far pass, then prop(ctx, { grip, ang, s, lw, d }) at the near fist (IB.holdAt: grip is the middle of the fist, ang the forearm's direction on screen, s = h / 340), then the near pass so the fingers close over it. Without prop it is IB.inmate. Returns what IB.figure returns. */
  IB.inmateWith = (ctx, pose, look, prop) => {
    if (!prop) return IB.inmate(ctx, pose, look);
    IB.inmate(ctx, pose, look, 'far');
    const { grip, ang } = IB.holdAt(pose, look);
    prop(ctx, { grip, ang, s: look.h / 340, lw: look.lw || IB.figLine(look.h), d: look.dir || 1 });
    return IB.inmate(ctx, pose, look, 'near');
  };

  /* overBars(ctx, draw, pts, r) — run draw() again clipped to discs of radius r round each of pts: the hands of someone behind bars, drawn over the bars after them, so the fists close round the bars or come out between them. */
  IB.overBars = (ctx, draw, pts, r = 22) => {
    ctx.save(); ctx.beginPath();
    pts.forEach(([x, y]) => { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, PI * 2); });
    ctx.clip(); draw(); ctx.restore();
  };

  /* ---------- the row of cells ---------- */
  /* cellRow(ctx, at, opts) — one tier of cells seen straight on, `at` = [the row's left edge, the floor], drawn in the order that lets people stand inside: for each cell its inside (IB.cellFront's bunk and shelf, then opts.tally's marks on its back wall), then opts.inside(i) (the person in it), then the bars over them (IB.cellFront without the bunk), then opts.front(i) (hands drawn over the bars, IB.overBars); the paper wall piers between cells last. n (3), cellW (300), ht (430), pier (40), open(i) (each door's slide), bunk (true; false leaves the insides empty: the bars seen from inside a cell, the corridor beyond), tally { i, n, fresh } (IB.cellTally on cell i's wall), lw, seed. Returns { x: [each cell's left edge], w: cellW }. */
  IB.cellRow = (ctx, [x0, floor], o = {}) => {
    const { n = 3, cellW = 300, ht = 430, pier = 40, open = () => 0, bunk = true, tally = null, inside = null, front = null, lw = 3, seed = 4000 } = o, span = cellW + pier, xs = [];
    for (let i = 0; i < n; i++) {
      const x = x0 + pier + i * span, sd = seed + i * 7;
      xs.push(x);
      IB.cellFront(ctx, [x, floor], { w: cellW, ht, open: open(i), lw, seed: sd, bunk });
      if (tally && tally.i === i) IB.cellTally(ctx, [x + 52, floor - ht + 112], tally.n, { fresh: tally.fresh, lw });
      if (inside) inside(i, x);
      IB.cellFront(ctx, [x, floor], { w: cellW, ht, open: open(i), lw, seed: sd, bunk: false });
      if (front) front(i, x);
    }
    for (let i = 0; i <= n; i++) IB.box(ctx, x0 + i * span - 12, floor - ht - 8, pier + 4, ht + 8, { fill: C.paper, w: lw, seed: seed + 60 + i });
    return { x: xs, w: cellW };
  };

  /* cellTally(ctx, at, n, opts) — days scratched on a cell's back wall, `at` = the top left of the first group: n thin charcoal strokes in groups of five (four down, the fifth across them), a group 44 px wide and 38 px tall, groups in rows of four; the last stroke drawn `fresh` (0..1) of its length. Smaller and finer than IB.yardWall's, as they are behind bars. */
  IB.cellTally = (ctx, [x, y], n, o = {}) => {
    const { fresh = 1, lw = 3, color = C.charcoal, seed = 4100 } = o;
    for (let i = 0; i < n; i++) {
      const grp = Math.floor(i / 5), j = i % 5, gx = x + (grp % 4) * 50, gy = y + Math.floor(grp / 4) * 52, u = i === n - 1 ? fresh : 1;
      if (j < 4) IB.ink(ctx, [[gx + j * 8, gy], [gx + j * 8 + 2, gy + 38 * u]], { w: lw * 0.8, color, seed: seed + i, smooth: false, grain: 0 });
      else IB.ink(ctx, [[gx - 6, gy + 28], [gx - 6 + 42 * u, gy + 28 - 20 * u]], { w: lw * 0.8, color, seed: seed + i, smooth: false, grain: 0 });
    }
  };

  /* ---------- writing by hand ---------- */
  /* strokes of the ten digits in a 10 x 16 box (y down), loose like a hurried pen */
  const DIGIT = {
    0: [[[5, 0], [1.5, 3], [0.5, 9], [2.5, 15], [6, 16], [9, 12], [9.5, 5], [7.5, 1], [4.5, 0.4]]],
    1: [[[2, 3.5], [6, 0], [5.6, 16]]],
    2: [[[1, 3.5], [4, 0.2], [8, 1], [9, 4.5], [6.5, 8.5], [0.5, 15.6], [10, 15.4]]],
    3: [[[1, 1.2], [8.5, 0.6], [4, 6.8], [8, 8.4], [9.4, 12.2], [6.5, 15.8], [1, 14.6]]],
    4: [[[7.4, 16], [7.2, 0], [0.2, 11], [10, 10.6]]],
    5: [[[9, 0.4], [2.4, 0.4], [1.4, 7], [5.8, 5.8], [9, 9.4], [8.2, 14.6], [4.2, 16], [0.4, 14.2]]],
    6: [[[8.4, 1], [4.6, 0.6], [1.4, 6.4], [0.8, 12.6], [3.8, 16], [8, 15.2], [9.2, 11], [6.2, 7.8], [1.6, 10]]],
    7: [[[0.4, 0.6], [10, 0.2], [3.6, 16]]],
    8: [[[5, 7], [1.4, 4.2], [3, 0.4], [7, 0.3], [8.8, 3.6], [5, 7], [1, 11], [2.8, 15.8], [7.2, 15.8], [9.2, 11.2], [5, 7]]],
    9: [[[8.6, 4.6], [5.2, 8], [1.2, 6.2], [1.2, 2], [5, 0], [8.6, 2], [8.4, 9], [6, 16]]],
  };
  const SHARP = new Set(['1', '4', '7']);
  /* handDigits(ctx, at, text, opts) — a number written by hand in ink, `at` = the top left of the first digit: each digit is a few loose strokes in a box size x 0.62 wide and size tall (16), slanted `slant` (0.12: the tops lean right), spaced 0.78 size. Anything that is not a digit is skipped as a space. opts.w (size / 9), color, seed. Returns the width written. */
  IB.handDigits = (ctx, [x, y], text, o = {}) => {
    const { size = 16, slant = 0.12, color = C.ink, seed = 4200 } = o, k = size / 16, w = o.w == null ? size / 9 : o.w;
    [...String(text)].forEach((ch, i) => {
      const strokes = DIGIT[ch], ox = x + i * size * 0.78;
      if (!strokes) return;
      strokes.forEach((s, j) => IB.ink(ctx, s.map(([px, py]) => [ox + px * k * 0.62 + (16 - py) * k * slant, y + py * k]), { w, color, seed: seed + i * 5 + j, smooth: !SHARP.has(ch), grain: 0 }));
    });
    return String(text).length * size * 0.78;
  };

  /* ---------- the mail ---------- */
  /* mailEnvelope(ctx, at, opts) — one envelope centred on `at`, 42 x 27 px at s 1 (a figure of h 340 holds it), turned by rot. front (true): the address side, grey bars for the address (no words), a stamp in the top right corner (opts.stamp, a colour; null none) with two wavy postmark lines, and opts.num written large by hand (IB.handDigits) on the left. front false: the back, its V flap, which `flap` (0..1) folds up open over the top edge; `sheet` (0..1) slides a folded letter up out of it, its top edge and two fold lines showing (no words). fill (C.paper; the accent colour for the one that matters), lw (2), seed. */
  IB.mailEnvelope = (ctx, [x, y], o = {}) => {
    const { s = 1, rot = 0, front = true, num = '', stamp = null, flap = 0, sheet = 0, fill = C.paper, lw = 2, seed = 4300 } = o, W = 21, H = 13.5, w = lw / s;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    if (front) {
      IB.ink(ctx, IB.rect(-W, -H, W * 2, H * 2), { closed: true, smooth: false, fill, w, seed });
      if (stamp) { IB.ink(ctx, IB.rect(W - 11, -H + 3, 8, 9.5), { closed: true, smooth: false, fill: stamp, w: w * 0.6, seed: seed + 1 }); [0, 3.2].forEach((dy, i) => IB.ink(ctx, [[W - 17, -H + 5 + dy], [W - 14, -H + 4 + dy], [W - 11, -H + 5.6 + dy], [W - 8, -H + 4 + dy]], { w: w * 0.4, seed: seed + 2 + i, grain: 0 })); }
      [[-2, 2, 15], [-2, 6, 19], [-2, 10, 11]].forEach(([lx, ly, l], i) => IB.seg(ctx, lx, ly, lx + l, ly, { w: w * 0.55, color: GREY, seed: seed + 5 + i, grain: 0 }));
      if (num) IB.handDigits(ctx, [-W + 4, -H + 6], num, { size: 9, w: w * 0.75, seed: seed + 10 });
    } else {
      const top = -H, u = clamp(flap), sh = clamp(sheet);
      if (u > 0.5) IB.ink(ctx, [[-W, top], [0, top - (u - 0.5) * 2 * H * 1.1], [W, top]], { closed: true, smooth: false, fill, w, seed: seed + 20 });   // the flap folded up past upright, behind the letter
      if (sh > 0) {   // the letter, folded in three, sliding up out of the pocket
        const ly = top - sh * H * 1.5 + 2;
        IB.ink(ctx, IB.rect(-W + 3, ly, W * 2 - 6, H * 2 - 3), { closed: true, smooth: false, fill: C.paper, w: w * 0.85, seed: seed + 21 });
        [0.34, 0.67].forEach((f, i) => IB.seg(ctx, -W + 4, ly + (H * 2 - 3) * f, W - 4, ly + (H * 2 - 3) * f, { w: w * 0.4, color: LGREY, seed: seed + 22 + i, grain: 0 }));
      }
      IB.ink(ctx, IB.rect(-W, -H, W * 2, H * 2), { closed: true, smooth: false, fill, w, seed: seed + 23 });
      IB.ink(ctx, [[-W, H], [-3, 1.5], [3, 1.5], [W, H]], { w: w * 0.6, smooth: false, seed: seed + 24 });   // the side flaps' seams
      if (u <= 0.5) IB.ink(ctx, [[-W, top], [0, top + (1 - u * 2) * H * 1.05], [W, top]], { closed: true, smooth: false, fill, w, seed: seed + 25 });   // the flap down, then lifting toward the top edge
    }
    ctx.restore();
  };

  /* mailStack(ctx, at, opts) — a bundle of n envelopes held edge-on by a fist at `at` (IB.inmateWith's grip): stacked a little askew, the near one on top, tipped `rot` (0: flat, as carried), sized like IB.mailEnvelope (s), with one accent envelope at index `accent` (its fill opts.accentFill) so the one that matters can be seen in the bundle. */
  IB.mailStack = (ctx, [x, y], o = {}) => {
    const { n = 5, s = 1, rot = 0, d = 1, accent = -1, accentFill = C.yellow, lw = 2, seed = 4400 } = o;
    for (let i = 0; i < n; i++) {
      const dx = d * (10 + (MG.hash(seed, i) - 0.5) * 3) * s, dy = (-4 - i * 2.4) * s;
      IB.mailEnvelope(ctx, [x + dx, y + dy], { s, rot: rot + (MG.hash(seed + 1, i) - 0.5) * 0.08, front: true, fill: i === accent ? accentFill : C.paper, stamp: null, lw, seed: seed + i * 31 });
    }
  };

  /* mailInsert(ctx, at, opts) — the insert of one envelope in a guard's fingers, filling a 1920 x 1080 frame about `at`: a charcoal sleeve and its cuff from off the right edge, the back of the hand with its fingers behind the envelope (the index tip showing below it) and the thumb over its corner, and the envelope large (IB.mailEnvelope at s 15, turned rot) with opts.num written on it. fill, stamp, skin, lw (8), s scales the whole insert, seed. */
  IB.mailInsert = (ctx, [cx, cy], o = {}) => {
    const { s = 1, rot = -0.06, num = '', fill = C.yellow, stamp = C.paper, skin = C.skin[0], sleeve = C.charcoal, lw = 8, seed = 4500 } = o, w = lw / s;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
    // the sleeve and the back of the hand, from off the right; the fingers are behind the envelope
    IB.ink(ctx, [[1400, 140], [520, 210], [470, 330], [520, 470], [1400, 520]], { closed: true, fill: sleeve, w, seed });
    IB.ink(ctx, [[560, 196], [600, 480]], { w: w * 0.7, seed: seed + 1 });   // the cuff's edge
    IB.ink(ctx, [[540, 220], [300, 200], [120, 190], [100, 300], [240, 360], [480, 420], [540, 400]], { closed: true, fill: skin, w, seed: seed + 2 });
    IB.ink(ctx, [[60, 270], [40, 330], [70, 360], [130, 352], [150, 300]], { closed: true, fill: skin, w, seed: seed + 3 });   // the index finger's tip under the bottom edge
    IB.mailEnvelope(ctx, [-120, -30], { s: 15, rot, front: true, num, stamp, fill, lw: lw * 0.9, seed: seed + 10 });
    // the thumb over the corner, its knuckle and nail
    IB.ink(ctx, [[340, 210], [250, 150], [160, 116], [104, 132], [104, 176], [170, 212], [300, 262]], { closed: true, fill: skin, w, seed: seed + 20 });
    IB.ink(ctx, [[146, 124], [124, 148], [136, 174]], { w: w * 0.6, seed: seed + 21 });
    IB.ink(ctx, [[262, 168], [246, 196]], { w: w * 0.5, seed: seed + 22 });
    ctx.restore();
  };

  /* ---------- the barber's corner ---------- */
  /* barberChair(ctx, at, opts) — a barber chair seen side-on, `at` = [the column's foot, the floor], facing dir (1: right): a round steel foot, a steel column and the housing under the seat, a padded charcoal seat whose top is `seat` px up (128: the hip of a figure of h 334 sits on it at dy 0.143), a raked padded back 110 px tall with a headrest on a stem behind the sitter's head (seat + 124..152; headrest: false leaves it off, so a barber standing beside the chair is not crossed by it), an armrest 40 px over the seat on each side (paper on a steel post) and a footrest bar with its plate ahead, 120 px out and 44 up. layer 'back' draws all but the near armrest (draw the sitter next), 'front' only the near armrest, 'all' both. Returns { hip: [x, y] a sitter's hip, foot: [x, y] the footrest plate's top }. */
  IB.barberChair = (ctx, [x, floor], o = {}) => {
    const { dir = 1, seat = 128, layer = 'all', headrest = true, lw = 3, seed = 4600 } = o, d = dir, S = (px, py) => [x + px * d, floor - py];
    const pts = (a) => a.map(([px, py]) => S(px, py));
    if (layer !== 'front') {
      IB.shade(ctx, x - 80, floor - 8, 160, 10, { from: 'bottom', seed: seed + 1, alpha: 0.4 });
      IB.ink(ctx, pts([[-70, 2], [-64, 10], [64, 10], [70, 2]]), { closed: true, fill: STEEL, w: lw, seed: seed + 2 });   // the foot
      IB.tube(ctx, pts([[0, 10], [0, seat - 30]]), { w: 22, edge: lw * 0.7, fill: STEEL, seed: seed + 3 });
      IB.ink(ctx, pts([[-44, seat - 32], [42, seat - 32], [38, seat - 4], [-40, seat - 4]]), { closed: true, smooth: false, fill: STEEL, w: lw, seed: seed + 4 });
      IB.ink(ctx, pts([[-26, seat - 18], [-60, seat - 24]]), { w: lw * 1.6, seed: seed + 5 });   // the pump lever
      IB.ink(ctx, pts([[-58, seat], [-74, seat + 104], [-46, seat + 110], [-30, seat + 4]]), { closed: true, fill: C.charcoal, w: lw, seed: seed + 6 });   // the back
      if (headrest) {
        IB.tube(ctx, pts([[-66, seat + 106], [-70, seat + 128]]), { w: 9, edge: lw * 0.5, fill: STEEL, seed: seed + 7 });
        IB.ink(ctx, pts([[-88, seat + 124], [-52, seat + 128], [-52, seat + 152], [-86, seat + 150]]), { closed: true, fill: C.charcoal, w: lw, seed: seed + 8 });   // the headrest
      }
      IB.ink(ctx, pts([[-64, seat - 6], [60, seat - 6], [62, seat + 18], [-60, seat + 22]]), { closed: true, fill: C.charcoal, w: lw, seed: seed + 9 });   // the seat cushion
      IB.tube(ctx, pts([[48, seat - 20], [116, 40]]), { w: 10, edge: lw * 0.6, fill: STEEL, seed: seed + 10 });   // the footrest bar
      IB.ink(ctx, pts([[92, 46], [150, 46], [150, 36], [92, 36]]), { closed: true, smooth: false, fill: STEEL, w: lw, seed: seed + 11 });
      arm(-10, seed + 12);
    }
    if (layer !== 'back') arm(0, seed + 20);
    return { hip: S(-6, seat + 12), foot: S(118, 46) };
    function arm(dy, sd) {   // an armrest: a paper pad on a steel post from the seat
      IB.tube(ctx, pts([[34, seat + 10 + dy], [34, seat + 34 + dy]]), { w: 9, edge: lw * 0.5, fill: STEEL, seed: sd });
      IB.ink(ctx, pts([[-40, seat + 34 + dy], [62, seat + 34 + dy], [64, seat + 46 + dy], [-38, seat + 46 + dy]]), { closed: true, fill: C.paper, w: lw, seed: sd + 1 });
    }
  };

  /* hairTuft(ctx, at, rot, opts) — a clump of cut hair about 16 px long (s 1), turned rot: four short curved strands lying together in the hair's colour. Throw a few from the clippers and let them fall on twos (IB.barberCape lays them on the cape). opts.s, color (C.ink), lw, seed. */
  IB.hairTuft = (ctx, [x, y], rot = 0, o = {}) => {
    const { s = 1, color = C.ink, lw = 2, seed = 4700 } = o;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    [[[-8, 1], [-2, -1.5], [5, -1], [9, 1.5]], [[-7, 2.5], [0, 0.5], [7, 2], [10, 4.5]], [[-6, -0.5], [0, -3], [6, -3.5]], [[-5, 3.5], [1, 3], [6, 5]]].forEach((st, i) => IB.ink(ctx, st, { w: (lw * (i < 2 ? 0.55 : 0.4)) / s, color, seed: seed + i, grain: 0 }));
    ctx.restore();
  };

  /* barberCape(ctx, pose, look, opts) — the paper cape tied at the neck of someone sitting in IB.barberChair (pose and look as IB.inmate takes them, drawn over the figure): from a band at the neck over the shoulder and the chest, down the lap to the knees and hanging past them (0.13 h), back under the thighs and up behind the back, with two folds. opts.tufts lays that many clippings (IB.hairTuft) on its top line, the latest nearest the knees; opts.shiver (a drawing number, or null) nudges its hem a pixel or two each drawing (a leg jiggling under it); fill, lw, seed. Returns { neck, lap } (stage points: the band's front, the middle of the lap). */
  IB.barberCape = (ctx, pose, look, o = {}) => {
    const { tufts = 0, shiver = null, fill = C.paper, lw = 3, seed = 4720 } = o, F = IB.FIG, h = look.h, d = look.dir || 1, lean = pose.lean || 0;
    const at = (u, f) => [pose.hip[0] + (Math.sin(lean) * u + Math.cos(lean) * f) * d * h, pose.hip[1] + (-Math.cos(lean) * u + Math.sin(lean) * f) * h];
    const j = IB.joints(pose, look), [knee] = IB.ik(j.roots[1], pose.feet[1], F.thigh * h, F.shin * h, -d), jig = shiver == null ? 0 : (MG.hash(seed + 9, shiver) - 0.5) * 3;
    const k = (fx, fy) => [knee[0] + fx * d * h, knee[1] + fy * h];
    const neckF = at(0.262, 0.03), neckB = at(0.262, -0.032), chest = at(0.16, 0.09), kneeTop = k(0.01, -0.05), lap = [(chest[0] + kneeTop[0]) / 2, (chest[1] + kneeTop[1]) / 2 + 0.02 * h];
    IB.ink(ctx, [neckF, chest, kneeTop, k(0.055, -0.005), [knee[0] + (0.06 * h + jig) * d, knee[1] + 0.13 * h], [pose.hip[0] - 0.02 * d * h, pose.hip[1] + 0.13 * h + jig], at(0.02, -0.09), at(0.2, -0.085), at(0.25, -0.065), neckB], { closed: true, fill, w: lw, seed });
    IB.ink(ctx, [at(0.17, 0.05), k(-0.04, 0.05)], { w: lw * 0.45, seed: seed + 1, color: GREY });   // folds
    IB.ink(ctx, [k(0.03, 0.02), k(0.035, 0.11)], { w: lw * 0.45, seed: seed + 2, color: GREY });
    IB.ink(ctx, [neckB, at(0.275, 0), neckF], { w: lw * 1.2, seed: seed + 3 });   // the band at the neck
    for (let i = 0; i < tufts; i++) {
      const u = 0.08 + 0.84 * MG.hash(seed + 5, i), dn = (0.008 + 0.05 * MG.hash(seed + 7, i)) * h, p = [lerp(chest[0], kneeTop[0], u) - 0.4 * dn * d, lerp(chest[1], kneeTop[1], u) + dn];   // scattered over the lap, not only on its edge
      IB.hairTuft(ctx, p, Math.atan2(kneeTop[1] - chest[1], kneeTop[0] - chest[0]) + (MG.hash(seed + 6, i) - 0.5) * 0.8, { s: h / 340, lw, seed: seed + 20 + i * 3 });
    }
    return { neck: neckF, lap };
  };

  /* hairClippers(ctx, grip, ang, opts) — electric clippers in a fist at `grip`, the blade end ang (rad on screen) ahead: a charcoal body 0.1 h long with a steel blade head and its comb teeth, and a cord from the back end drooping `cord` px (60) down to off the hand. buzz (a drawing number, or null) adds two short zigzags at the blade, new every drawing. opts.s (h / 340), lw, seed. Returns { tip } (the blade's teeth). */
  IB.hairClippers = (ctx, [gx, gy], ang, o = {}) => {
    const { s = 1, buzz = null, cord = 60, lw = 3, seed = 4760 } = o, w = lw / s, c = Math.cos(ang), sn = Math.sin(ang), P = (x, y) => [gx + (x * c - y * sn) * s, gy + (x * sn + y * c) * s];
    const back = P(-17, 0);
    IB.ink(ctx, [back, [back[0] - c * 14 * s, back[1] + 10 * s], [back[0] - c * 18 * s, back[1] + cord * 0.6 * s], [back[0] - c * 10 * s, back[1] + cord * s]], { w: lw * 0.7, seed: seed + 1 });
    ctx.save(); ctx.translate(gx, gy); ctx.rotate(ang); ctx.scale(s, s);
    IB.ink(ctx, [[-18, -5], [12, -7], [18, -6], [18, 6], [12, 7], [-18, 5], [-20, 0]], { closed: true, fill: C.charcoal, w, seed });
    IB.ink(ctx, IB.rect(18, -8, 8, 16), { closed: true, smooth: false, fill: STEEL, w, seed: seed + 2 });
    for (let i = 0; i < 4; i++) IB.ink(ctx, [[26, -6 + i * 4], [30, -6 + i * 4]], { w: w * 0.5, seed: seed + 3 + i, grain: 0 });
    ctx.restore();
    if (buzz != null) [-1, 1].forEach((side, i) => { const flip = MG.hash(seed + 8 + buzz, i) > 0.5 ? 1 : -1; IB.ink(ctx, [0, 1, 2, 3, 4].map((q) => P(8 + q * 6, side * (13 + (q % 2 ? 3 : -3) * flip))), { w: lw * 0.5, smooth: false, seed: seed + 9 + buzz * 2 + i, grain: 0 }); });   // vibration either side of the head
    return { tip: P(29, 0) };
  };

  /* straightRazor(ctx, grip, ang, opts) — a straight razor held at its pivot in a fist at `grip`, its blade ang (rad on screen) ahead: a steel blade 0.09 h long with a paper edge along its cutting side (the +y side of its direction, as drawn: turn ang so that side meets the skin), and the charcoal handle swung back behind the hand. opts.s (h / 340), lw, seed. Returns { edge: [from, to] } (the cutting edge, stage px). */
  IB.straightRazor = (ctx, [gx, gy], ang, o = {}) => {
    const { s = 1, lw = 3, seed = 4790 } = o, w = lw / s, c = Math.cos(ang), sn = Math.sin(ang), P = (x, y) => [gx + (x * c - y * sn) * s, gy + (x * sn + y * c) * s];
    ctx.save(); ctx.translate(gx, gy); ctx.rotate(ang); ctx.scale(s, s);
    ctx.save(); ctx.rotate(-0.75); IB.ink(ctx, [[0, -2.5], [-30, -5], [-34, -1], [-30, 3], [0, 2.5]], { closed: true, fill: C.charcoal, w, seed }); ctx.restore();   // the handle, swung back over the hand
    IB.ink(ctx, [[0, -5], [26, -6], [31, -2], [30, 6], [2, 5]], { closed: true, smooth: false, fill: STEEL, w, seed: seed + 1 });
    IB.ink(ctx, [[4, 3.4], [29, 3.8]], { w: w * 0.7, color: C.paper, seed: seed + 2, grain: 0 });
    ctx.restore();
    return { edge: [P(4, 5), P(30, 6)] };
  };

  /* combJar(ctx, at, opts) — a glass jar of disinfectant on a shelf, `at` = [its middle, the shelf's top]: a paper jar 30 x 46 px (s 1) with the liquid (mint) in its lower two thirds and three charcoal combs standing in it, their teeth ticked. opts.s, fill, lw, seed. */
  IB.combJar = (ctx, [x, y], o = {}) => {
    const { s = 1, fill = C.mint, lw = 2.4, seed = 4810 } = o, w = lw / s;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    [[-7, 0.1], [0, -0.05], [7, -0.18]].forEach(([cx, r], i) => { ctx.save(); ctx.translate(cx, -26); ctx.rotate(r); IB.ink(ctx, IB.rect(-2.5, -38, 5, 40), { closed: true, smooth: false, fill: C.charcoal, w: w * 0.7, seed: seed + 1 + i }); for (let q = 0; q < 4; q++) IB.ink(ctx, [[2.5, -34 + q * 5], [5.5, -34 + q * 5]], { w: w * 0.5, seed: seed + 5 + i * 4 + q, grain: 0 }); ctx.restore(); });
    IB.ink(ctx, [[-15, -46], [-15, -2], [-12, 0], [12, 0], [15, -2], [15, -46]], { closed: true, fill: C.paper, w, seed: seed + 20 });
    IB.ink(ctx, [[-14, -30], [14, -30], [14, -2], [-14, -2]], { closed: true, smooth: false, fill, w: w * 0.5, seed: seed + 21 });
    [[-7, 0.1], [0, -0.05], [7, -0.18]].forEach(([cx], i) => IB.ink(ctx, [[cx, -29], [cx + 0.5, -4]], { w: w * 0.7, color: C.charcoal, seed: seed + 22 + i, grain: 0 }));   // the combs through the liquid
    IB.ink(ctx, [[10, -42], [10, -34]], { w: w * 0.8, color: C.paper, seed: seed + 26, grain: 0 });   // a glint
    ctx.restore();
  };

  /* sideMirror(ctx, at, opts) — the barber's mirror on the side wall the chair faces, in the oblique view (depth up and to the right, as IB.paroleTable): `at` = [where the wall meets the floor at depth 0, the floor]; the glass spans depth z0..z1 (40..230) and from y0 to y1 px up (170..400: a seated man's head in the middle of it), a paper frame round it, pale glints across it, and under it a shelf sticking out 36 px toward the room with IB.combJar on it (jar: true). opts.lw, seed. */
  IB.sideMirror = (ctx, [x, floor], o = {}) => {
    const { z0 = 40, z1 = 230, y0 = 170, y1 = 400, jar = true, lw = 3, seed = 4830 } = o, P = (z, up, out = 0) => [x + z * GZ[0] - out, floor - up + z * GZ[1]];
    IB.ink(ctx, [P(z0 - 14, y0 - 14), P(z1 + 14, y0 - 14), P(z1 + 14, y1 + 14), P(z0 - 14, y1 + 14)], { closed: true, smooth: false, fill: C.paper, w: lw, seed });
    IB.ink(ctx, [P(z0, y0), P(z1, y0), P(z1, y1), P(z0, y1)], { closed: true, smooth: false, fill: '#f7f7f7', w: lw * 0.7, seed: seed + 1 });
    [[0.3, 0.55, 0.05], [0.42, 0.6, 0.02]].forEach(([a, b, k], i) => IB.ink(ctx, [P(lerp(z0, z1, a), lerp(y0, y1, 0.85 - k)), P(lerp(z0, z1, b), lerp(y0, y1, 0.45 - k))], { w: lw * (i ? 0.8 : 1.6), color: LGREY, seed: seed + 2 + i, grain: 0 }));
    const sy = y0 - 40;   // the shelf
    IB.ink(ctx, [P(z0, sy), P(z1, sy), P(z1, sy, 36), P(z0, sy, 36)], { closed: true, smooth: false, fill: C.paper, w: lw * 0.8, seed: seed + 4 });
    IB.ink(ctx, [P(z0, sy - 8, 36), P(z1, sy - 8, 36)], { w: lw * 0.8, seed: seed + 5 });
    if (jar) IB.combJar(ctx, P(lerp(z0, z1, 0.6), sy, 18), { lw: lw * 0.8, seed: seed + 6 });
  };

  /* mirrorInsert(ctx, at, opts, inside) — the mirror seen straight on, filling an insert, `at` = its middle: a paper frame band (40 px) round a glass w x h (1360 x 860), inside() drawn clipped to the glass (the reflection: draw the people facing the other way), then graphite along the glass's top edge and two pale glints across its corner. opts.lw (8), seed. */
  IB.mirrorInsert = (ctx, [cx, cy], o = {}, inside = null) => {
    const { w = 1360, h = 860, lw = 8, seed = 4850 } = o, x = cx - w / 2, y = cy - h / 2;
    IB.ink(ctx, IB.rect(x - 40, y - 40, w + 80, h + 80), { closed: true, smooth: false, fill: C.paper, w: lw, seed });
    IB.ink(ctx, IB.rect(x, y, w, h), { closed: true, smooth: false, fill: '#f7f7f7', w: lw * 0.7, seed: seed + 1 });
    ctx.save(); IB.clipRect(ctx, [x, y, w, h]);
    if (inside) inside();
    IB.shade(ctx, x, y, w, 40, { from: 'top', alpha: 0.14, seed: seed + 2 });
    [[0.7, 0.08, 0.94, 0.42, 1.8], [0.78, 0.05, 0.99, 0.32, 0.8]].forEach(([a, b, c2, e, k], i) => IB.ink(ctx, [[x + w * a, y + h * b], [x + w * c2, y + h * e]], { w: lw * k, color: C.paper, seed: seed + 3 + i, grain: 0 }));
    ctx.restore();
    IB.ink(ctx, IB.rect(x, y, w, h), { closed: true, smooth: false, w: lw * 0.7, seed: seed + 1 });
  };

  /* ---------- the woodshop ---------- */
  /* workbench(ctx, at, opts) — a woodshop bench seen side-on, `at` = [its left end, the floor]: a thick paper top `ht` px up (150: a seated man of h 344 works at it) and w long (420), two splayed paper legs with a stretcher and a shelf plank, a steel vise on the left end with its screw and tommy bar, graphite under the top. Returns { top: y of the top, x0, x1 }. */
  IB.workbench = (ctx, [x, floor], o = {}) => {
    const { w = 420, ht = 150, vise = true, lw = 3, seed = 4900 } = o, top = floor - ht, x1 = x + w;
    IB.shade(ctx, x, floor - 8, w, 10, { from: 'bottom', seed: seed + 1, alpha: 0.35 });
    [[x + 34, x + 24], [x1 - 34, x1 - 24]].forEach(([a, b], i) => IB.ink(ctx, [[a - 9, top + 20], [a + 9, top + 20], [b + (i ? 14 : -4), floor], [b + (i ? -4 : -22), floor]], { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 2 + i }));
    IB.ink(ctx, IB.rect(x + 30, floor - 52, w - 60, 12), { closed: true, smooth: false, fill: C.paper, w: lw * 0.8, seed: seed + 4 });   // the shelf
    IB.ink(ctx, IB.rect(x - 6, top, w + 12, 24), { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 5 });
    IB.ink(ctx, [[x + 20, top + 12], [x1 - 40, top + 13]], { w: lw * 0.4, color: LGREY, seed: seed + 6, grain: 0 });   // grain along the top's edge
    IB.shade(ctx, x + 10, top + 24, w - 20, 22, { from: 'top', seed: seed + 7, alpha: 0.3 });
    if (vise) {
      IB.ink(ctx, IB.rect(x - 30, top - 6, 30, 52), { closed: true, smooth: false, fill: STEEL, w: lw, seed: seed + 8 });
      IB.tube(ctx, [[x - 30, top + 26], [x - 64, top + 26]], { w: 9, edge: lw * 0.5, fill: STEEL, seed: seed + 9 });
      IB.tube(ctx, [[x - 64, top + 8], [x - 64, top + 46]], { w: 7, edge: lw * 0.5, fill: STEEL, seed: seed + 10 });
    }
    return { top, x0: x, x1 };
  };

  /* toolBoard(ctx, at, opts) — the woodshop's tool board on the wall, `at` = its top left: a paper board w x h (360 x 200) with a ruled border, and hung on it the outlines of a handsaw, two chisels, a mallet and a coping saw (steel blades, paper handles); a tool taken off leaves its painted outline (opts.missing: the names gone: 'saw', 'chisel', 'mallet'). lw, seed. */
  IB.toolBoard = (ctx, [x, y], o = {}) => {
    const { w = 360, h = 200, missing = [], lw = 3, seed = 4930 } = o, gone = new Set(missing);
    IB.ink(ctx, IB.rect(x, y, w, h), { closed: true, smooth: false, fill: C.paper, w: lw, seed });
    for (let i = 0; i < 18; i++) IB.oval(ctx, x + 20 + (i % 6) * 64, y + 18 + Math.floor(i / 6) * 74, 1.6, 1.6, { fill: GREY, w: 0, n: 5, seed: seed + 1 + i });   // peg holes
    const ghost = (pts, sd) => IB.ink(ctx, pts, { closed: true, smooth: false, w: lw * 0.4, color: LGREY, seed: sd, grain: 0 });
    // the handsaw
    const saw = [[x + 30, y + 40], [x + 150, y + 52], [x + 150, y + 90], [x + 34, y + 72]];
    if (gone.has('saw')) ghost(saw, seed + 30); else { IB.ink(ctx, saw, { closed: true, smooth: false, fill: STEEL, w: lw * 0.8, seed: seed + 30 }); IB.ink(ctx, [[x + 150, y + 46], [x + 190, y + 44], [x + 194, y + 92], [x + 150, y + 96]], { closed: true, fill: C.paper, w: lw * 0.8, seed: seed + 31 }); for (let i = 0; i < 9; i++) IB.ink(ctx, [[x + 40 + i * 12, y + 74 + i * 1.6], [x + 44 + i * 12, y + 80 + i * 1.6]], { w: lw * 0.4, seed: seed + 32 + i, grain: 0 }); }
    // two chisels
    [0, 1].forEach((i) => { const cx = x + 222 + i * 30, pts = [[cx - 7, y + 26], [cx + 7, y + 26], [cx + 7, y + 86], [cx - 7, y + 86]]; if (gone.has('chisel') && i === 0) ghost(pts, seed + 50 + i); else { IB.ink(ctx, pts, { closed: true, smooth: false, fill: C.paper, w: lw * 0.8, seed: seed + 50 + i }); IB.ink(ctx, [[cx - 4, y + 86], [cx + 4, y + 86], [cx + 4, y + 140 - i * 16], [cx - 4, y + 144 - i * 16]], { closed: true, smooth: false, fill: STEEL, w: lw * 0.7, seed: seed + 52 + i }); } });
    // the mallet
    const mal = [[x + 296, y + 30], [x + 340, y + 30], [x + 340, y + 64], [x + 296, y + 64]];
    if (gone.has('mallet')) ghost(mal, seed + 60); else { IB.ink(ctx, mal, { closed: true, smooth: false, fill: C.paper, w: lw * 0.8, seed: seed + 60 }); IB.tube(ctx, [[x + 318, y + 64], [x + 318, y + 150]], { w: 9, edge: lw * 0.5, fill: C.paper, seed: seed + 61 }); }
    // the coping saw: a steel bow and a paper handle
    IB.ink(ctx, [[x + 40, y + 130], [x + 40, y + 170], [x + 150, y + 170], [x + 150, y + 130]], { w: lw * 0.8, color: C.ink, seed: seed + 70 });
    IB.ink(ctx, [[x + 40, y + 134], [x + 150, y + 134]], { w: lw * 0.4, seed: seed + 71, grain: 0 });
    IB.ink(ctx, IB.rect(x + 150, y + 160, 40, 14), { closed: true, smooth: false, fill: C.paper, w: lw * 0.7, seed: seed + 72 });
  };

  /* whittleKnife(ctx, grip, ang, opts) — a small whittling knife in a fist at `grip`, its blade ang (rad on screen) ahead: a paper wooden handle through the fist and a short steel blade with its edge on the +y side of its direction. opts.s (h / 340), lw, seed. Returns { tip }. */
  IB.whittleKnife = (ctx, [gx, gy], ang, o = {}) => {
    const { s = 1, lw = 3, seed = 4980 } = o, w = lw / s;
    ctx.save(); ctx.translate(gx, gy); ctx.rotate(ang); ctx.scale(s, s);
    IB.ink(ctx, [[-14, -4], [6, -4.5], [8, 0], [6, 4.5], [-14, 4], [-16, 0]], { closed: true, fill: C.paper, w, seed });
    IB.ink(ctx, [[7, -3], [24, -2], [30, 1.5], [7, 3]], { closed: true, smooth: false, fill: STEEL, w, seed: seed + 1 });
    ctx.restore();
    return { tip: [gx + Math.cos(ang) * 29 * s, gy + Math.sin(ang) * 29 * s] };
  };

  /* shaving(ctx, at, rot, opts) — one curled wood shaving about 16 px across (s 1), turned rot: a thin ribbon curling in on itself (a turn and a third), its outer edge in ink and its inner edge in grey. Throw one off the knife each stroke and let it fall on twos; IB.shavingPile heaps the ones that have landed. opts.s, lw, seed. */
  IB.shaving = (ctx, [x, y], rot = 0, o = {}) => {
    const { s = 1, lw = 2.4, seed = 5000 } = o, w = lw / s, pts = [];
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const inner = [];
    for (let i = 0; i <= 14; i++) { const a = -0.6 + i * 0.6, r = 9 - i * 0.42; pts.push([Math.cos(a) * r - 4 + i * 0.6, Math.sin(a) * r * 0.62]); inner.push([Math.cos(a) * (r - 2.2) - 4 + i * 0.6, Math.sin(a) * (r - 2.2) * 0.62]); }
    IB.ink(ctx, pts, { w: w * 0.75, color: C.ink, seed, grain: 0 });   // the ribbon's outer edge, curling in
    IB.ink(ctx, inner.slice(0, 10), { w: w * 0.4, color: GREY, seed: seed + 1, grain: 0 });   // its inner edge
    ctx.restore();
  };

  /* shavingPile(ctx, at, n, opts) — n shavings heaped on a surface, `at` = [the heap's middle, the surface's y]: they spread wider and stack higher as n grows (a heap of 30 is about 90 px wide), so cutting back and forth between days shows time passing. opts.s, lw, seed. */
  IB.shavingPile = (ctx, [x, y], n, o = {}) => {
    const { s = 1, lw = 2.4, seed = 5020 } = o, wd = 18 + Math.sqrt(n) * 14;
    for (let i = 0; i < n; i++) {
      const u = MG.hash(seed, i) * 2 - 1, v = MG.hash(seed + 1, i), px = x + u * wd * s, py = y - (1 - Math.abs(u)) * v * Math.sqrt(n) * 3.2 * s - 5 * s;
      IB.shaving(ctx, [px, py], MG.hash(seed + 2, i) * 6, { s: s * (0.7 + 0.5 * MG.hash(seed + 3, i)), lw, seed: seed + 10 + i * 2 });
    }
  };

  /* woodBoat(ctx, at, opts) — the small wooden boat a man carves over weeks, side-on, `at` = the middle of its keel, about 64 px long at s 1 (bow toward dir). stage 0..3: 0 a sawn block with pencil lines of the hull drawn on it; 1 the hull roughed out, knife facets on its side; 2 smooth, a deck line and a sheer; 3 rigged, a mast and a small sail (opts.sail, yellow) and a pennant. rot tips it; lw, seed. */
  IB.woodBoat = (ctx, [x, y], o = {}) => {
    const { s = 1, stage = 3, dir = 1, rot = 0, sail = C.yellow, lw = 2.4, seed = 5060 } = o, w = lw / s;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * dir, s);
    if (stage < 1) {
      IB.ink(ctx, IB.rect(-32, -22, 64, 22), { closed: true, smooth: false, fill: C.paper, w, seed });
      IB.ink(ctx, [[-28, -18], [22, -18], [30, -14], [24, -4], [-24, -4], [-28, -12]], { w: w * 0.45, color: GREY, seed: seed + 1, grain: 0 });   // the hull pencilled on
      [[-30, -10], [30, -12]].forEach(([gx, gy], i) => IB.ink(ctx, [[gx - 1, gy - 3], [gx + 1, gy + 3]], { w: w * 0.35, color: LGREY, seed: seed + 2 + i, grain: 0 }));
    } else {
      const hull = [[-31, -16], [24, -16], [33, -21], [28, -9], [18, 0], [-24, 0], [-31, -6]];
      IB.ink(ctx, hull, { closed: true, smooth: stage >= 2, fill: C.paper, w, seed: seed + 3 });
      if (stage === 1) [[-20, -15, -16, -1], [-6, -15, -4, -1], [8, -15, 10, -1], [20, -14, 18, -3]].forEach(([a, b, c, d], i) => IB.ink(ctx, [[a, b], [c, d]], { w: w * 0.4, color: GREY, seed: seed + 4 + i, grain: 0 }));   // knife facets
      else IB.ink(ctx, [[-29, -12], [20, -12], [29, -17]], { w: w * 0.5, color: GREY, seed: seed + 8, grain: 0 });   // the sheer
    }
    if (stage >= 3) {
      IB.tube(ctx, [[0, -16], [0, -62]], { w: 4, edge: w * 0.5, fill: C.paper, seed: seed + 9 });
      IB.ink(ctx, [[2, -60], [2, -20], [24, -22]], { closed: true, fill: sail, w: w * 0.8, seed: seed + 10 });
      IB.ink(ctx, [[-2, -58], [-12, -24], [-2, -22]], { closed: true, fill: sail, w: w * 0.8, seed: seed + 11 });
      IB.ink(ctx, [[0, -62], [-10, -66], [0, -68]], { closed: true, smooth: false, fill: C.paper, w: w * 0.6, seed: seed + 12 });   // the pennant
    }
    ctx.restore();
  };

  /* ---------- the visiting room ---------- */
  /* visitCounter(ctx, at, opts) — the visiting room's counter seen side-on with the glass partition across it, `at` = [the partition's foot on the counter's near edge, the floor]: a paper counter top `ht` px up (156) from x0 to x1 on a steel pedestal at each end (open underneath, so the knees of those sitting at it go in under the top), and (layer 'glass', drawn last, over the people) the partition in the oblique view: a steel-framed pane from depth z0 (-40) to z1 (+90) rising `glassH` (190) from the counter, its lower rail stepping up over the slot (depth -22..+22, slotH 56 px high: a small thing passes under the glass there, a hand does not) and pale glints across it. layer 'counter' (draw first) or 'glass'. Returns { top: the counter's y, slot: [x, y] the slot's middle }. */
  IB.visitCounter = (ctx, [x, floor], o = {}) => {
    const { x0 = x - 100, x1 = x + 100, ht = 156, glassH = 190, z0 = -40, z1 = 90, slotH = 56, layer = 'counter', lw = 3, seed = 5100 } = o, top = floor - ht, P = (z, up) => [x + z * GZ[0], top - up + z * GZ[1]];
    if (layer === 'counter') {
      [x0 + 22, x1 - 22].forEach((px, i) => { IB.tube(ctx, [[px, top + 14], [px, floor - 6]], { w: 14, edge: lw * 0.6, fill: STEEL, seed: seed + i }); IB.ink(ctx, IB.rect(px - 24, floor - 8, 48, 8), { closed: true, smooth: false, fill: STEEL, w: lw * 0.7, seed: seed + 3 + i }); });
      IB.ink(ctx, IB.rect(x0, top, x1 - x0, 18), { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 1 });
      IB.shade(ctx, x0 + 6, top + 18, x1 - x0 - 12, 16, { from: 'top', seed: seed + 2, alpha: 0.3 });
    } else {
      const slot = [-22, 22];
      IB.ink(ctx, [P(z0, 0), P(z1, 0), P(z1, glassH), P(z0, glassH)], { closed: true, smooth: false, w: lw * 0.5, color: LGREY, seed: seed + 3 });
      [[0.25, 0.85, 0.55, 0.3], [0.38, 0.9, 0.62, 0.5]].forEach(([za, ua, zb, ub], i) => IB.ink(ctx, [P(lerp(z0, z1, za), glassH * ua), P(lerp(z0, z1, zb), glassH * ub)], { w: lw * (i ? 0.7 : 1.4), color: LGREY, seed: seed + 4 + i, grain: 0 }));
      IB.tube(ctx, [P(z0, glassH), P(z1, glassH)], { w: 10, edge: lw * 0.5, fill: STEEL, seed: seed + 6 });   // the top rail
      [z0, z1].forEach((z, i) => IB.tube(ctx, [P(z, 0), P(z, glassH)], { w: 10, edge: lw * 0.5, fill: STEEL, seed: seed + 7 + i }));   // the posts
      IB.tube(ctx, [P(z0, 12), P(slot[0], 12)], { w: 9, edge: lw * 0.5, fill: STEEL, seed: seed + 9 });   // the lower rail, which steps up over the slot
      IB.tube(ctx, [P(slot[1], 12), P(z1, 12)], { w: 9, edge: lw * 0.5, fill: STEEL, seed: seed + 10 });
      IB.tube(ctx, [P(slot[0], 12), P(slot[0], slotH), P(slot[1], slotH), P(slot[1], 12)], { w: 7, edge: lw * 0.45, fill: STEEL, seed: seed + 11 });   // the slot's frame
    }
    return { top, slot: P(0, 0) };
  };

  /* ---------- the night count ---------- */
  /* bunkBlanket(ctx, at, opts) — a grey blanket over someone lying on a bunk, `at` = [where the blanket's top edge lies across the chest, the bunk's top]: it runs `len` px (250) toward dir (1: the feet to the right) over a body `body` px thick (30), rising over the chest and again over the knees and the feet, its hem hanging 26 px down the bunk's front edge, with a fold line and the top edge turned down (a paper band). cover (0..1) pulls it up from the feet: at 0 it is bunched at the foot end. shiver (a drawing number, or null) nudges the chest rise a pixel (a held breath). lw, seed. */
  IB.bunkBlanket = (ctx, [x, y], o = {}) => {
    const { len = 250, body = 30, dir = 1, cover = 1, shiver = null, fill = LGREY, lw = 3, seed = 5300 } = o, d = dir, u = clamp(cover), x0 = x + d * (1 - u) * len * 0.7, x1 = x + d * len;
    const lift = shiver == null ? 0 : (MG.hash(seed + 9, shiver) - 0.5) * 2;
    const X = (f) => lerp(x0, x1, f), top = [[X(0), y - body * 0.9 - lift], [X(0.12), y - body - 4 - lift], [X(0.3), y - body * 0.85], [X(0.5), y - body * 0.7], [X(0.66), y - body - 2], [X(0.8), y - body * 0.75], [X(0.94), y - body - 6], [X(1), y - body * 0.6]];
    IB.ink(ctx, [...top, [X(1) + d * 6, y + 26], [X(0) - d * 4, y + 26]], { closed: true, fill, w: lw, seed });
    IB.ink(ctx, [[X(0.2), y - body * 0.6], [X(0.48), y + 10], [X(0.52), y + 24]], { w: lw * 0.45, color: GREY, seed: seed + 1 });   // a fold
    if (u > 0.6) IB.ink(ctx, [[X(0) - d * 2, y - body * 0.9 - lift], [X(0.07), y - body - 3 - lift], [X(0.08), y + 26], [X(0) - d * 4, y + 26]], { closed: true, fill: C.paper, w: lw * 0.8, seed: seed + 2 });   // the turned-down top edge
  };

  /* letterSheet(ctx, at, opts) — a sheet of writing paper centred on `at`, w x 1.3 w (w 70), turned rot: paper with `lines` (0..1, 0.5: half written) of the page covered in grey handwriting bars (no words), the last bar part done. opts.lw, seed. */
  IB.letterSheet = (ctx, [x, y], o = {}) => {
    const { w = 70, rot = 0, lines = 0.5, lw = 2.4, seed = 5330 } = o, h = w * 1.3, n = 9, m = Math.round(lines * n * 10) / 10;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    IB.ink(ctx, IB.rect(-w / 2, -h / 2, w, h), { closed: true, smooth: false, fill: C.paper, w: lw, seed });
    for (let i = 0; i < Math.ceil(m); i++) { const part = Math.min(1, m - i), ly = -h / 2 + h * 0.12 + i * h * 0.085, l = (w * 0.78 - (i === 0 ? w * 0.3 : 0)) * part * (0.75 + 0.25 * MG.hash(seed + 1, i)); IB.ink(ctx, [[-w * 0.38, ly], [-w * 0.38 + l * 0.5, ly + (MG.hash(seed + 2, i) - 0.5) * 2], [-w * 0.38 + l, ly]], { w: lw * 0.5, color: GREY, seed: seed + 3 + i, grain: 0 }); }
    ctx.restore();
  };

  /* guardTorch(ctx, grip, ang, opts) — a guard's torch in a fist at `grip`, its lens ang (rad on screen) ahead: a charcoal barrel 0.12 h long (s 1 for h 340) and a flared steel head with a paper lens. Draw its light with IB.lightFan from the returned lens. opts.s, lw, seed. Returns { lens }. */
  IB.guardTorch = (ctx, [gx, gy], ang, o = {}) => {
    const { s = 1, lw = 3, seed = 5360 } = o, w = lw / s;
    ctx.save(); ctx.translate(gx, gy); ctx.rotate(ang); ctx.scale(s, s);
    IB.ink(ctx, IB.rect(-22, -4.5, 34, 9), { closed: true, smooth: false, fill: C.charcoal, w, seed });
    IB.ink(ctx, [[12, -4.5], [22, -8], [26, -8], [26, 8], [22, 8], [12, 4.5]], { closed: true, smooth: false, fill: STEEL, w, seed: seed + 1 });
    IB.ink(ctx, [[26, -6], [27.5, 0], [26, 6]], { w: w * 0.8, color: C.paper, seed: seed + 2, grain: 0 });
    ctx.restore();
    return { lens: [gx + Math.cos(ang) * 27 * s, gy + Math.sin(ang) * 27 * s] };
  };
})(window);
