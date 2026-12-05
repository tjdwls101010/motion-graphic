/* props/prison2.js — more of the prison drama's places and things (props/prison.js has the first set), designed for this repository with no prison, agency, film or insignia copied: mail call along a row of cells (a row whose people stand between the cell's inside and its bars, hands that come out through the bars, day marks scratched on a cell wall, numbers written by hand, envelopes, a guard's bundle of mail and the insert of one envelope in his fingers). Flat fills and ink outlines, as prison.js: steel grey, paper white, and one accent a shot (a yellow envelope). Needs ink.js, figure.js, props/prison.js and cast/inmates.js; adds to the global IB. */
(function (g) {
  const MG = g.MG, IB = g.IB, C = IB.C, PI = Math.PI;
  const { lerp, clamp } = MG;
  const LGREY = '#bdbdbd', GREY = '#8a8a8a';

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
})(window);
