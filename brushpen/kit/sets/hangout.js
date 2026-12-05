/* sets/hangout.js — the two rooms of an ensemble city sitcom (the sitcom family), designed for this repository and like no show's set: a corner café (a big window, a long counter with an espresso machine and a pastry stand, a mint sofa and armchair round a low table) and a friends' flat (a door to the hall with a light switch and a bell, a grey sofa, a kitchen run with a hob and an oven, a sash window, a dining table and its side-on chairs, a smoke alarm on the ceiling), with the small things on their tables and in their hands (a plate of cookies, mugs, a water glass, a frying pan, a tray, a takeaway bag and boxes, a bag of groceries, a cake, bunting). A sitcom wide is a three-walled stage set seen from the missing fourth wall: IB.stageBox draws only the lines where those walls meet the floor and each other, never the walls themselves, so the stage stays one grey. Big pieces are drawn in layers so actors stand between them: a scene draws the back layer, the people behind, the front layer, the people in front (each part says its layers). Dark rooms are IB.roomDark (flat black over the stage with holes of light cut in it), drawn inside the camera, so it moves with the shot. Paper-white and grey in a brush-pen outline, graphite where things meet; colour in one or two small places. Sizes are set for friends 304-385 px tall (cast/friends6.js). New, not measured. Needs ink.js; adds to the global IB. */
(function (g) {
  const MG = g.MG, IB = g.IB, C = IB.C, PI = Math.PI;
  const { lerp, clamp } = MG;
  const GREY = '#d4d4d4', DARKGREY = '#9a9a9a';

  /* ---------- the stage ---------- */
  /* stageBox(ctx, opts) — the three-walled set's edges, lines only: the back wall meets the floor along y `back` from x0 to x1; from each back corner a side wall's floor line runs down and out to the stage front at y `front` (spread: px out per px down, 1.4), and a corner line rises from each back corner to y `top`. A skirting line `skirt` px above the back line (0 for none). The walls themselves are never filled. lw 2.2, seed. */
  IB.stageBox = (ctx, o = {}) => {
    const { x0 = 120, x1 = 1800, back = 700, front = 1080, top = -200, spread = 1.4, skirt = 16, lw = 2.2, seed = 3000 } = o, dy = front - back;
    ctx.save();
    IB.seg(ctx, x0, back, x1, back, { w: lw, seed });
    if (skirt) IB.seg(ctx, x0, back - skirt, x1, back - skirt, { w: lw * 0.6, seed: seed + 1 });
    IB.seg(ctx, x0, back, x0 - dy * spread, front, { w: lw, seed: seed + 2 });
    IB.seg(ctx, x1, back, x1 + dy * spread, front, { w: lw, seed: seed + 3 });
    IB.seg(ctx, x0, back, x0, top, { w: lw, seed: seed + 4 });
    IB.seg(ctx, x1, back, x1, top, { w: lw, seed: seed + 5 });
    ctx.restore();
  };

  /* roomDark(ctx, opts) — a room with the lights off: one flat black over the whole stage (in stage px, so it moves with the camera), with `holes` of light cut out of it, each a list of points (a lit doorway, the strip of light under a door). Draw everything the light falls on first, the darkness, then what must show in the dark (IB.friendEye). alpha below 1 is the moment the lights come up (use it for one drawing at most). */
  IB.roomDark = (ctx, o = {}) => {
    const { holes = [], color = '#000000', alpha = 1 } = o;
    ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.beginPath(); ctx.rect(-6000, -6000, 14000, 14000);
    holes.forEach((pts) => { ctx.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach((p) => ctx.lineTo(p[0], p[1])); ctx.closePath(); });
    ctx.fill('evenodd');
    ctx.restore();
  };

  /* ringMarks(ctx, at, opts) — the sound of a bell or a beep: `n` arcs (2) on each side of `at`, r px out and gap px apart, each `span` rad long, facing angle a and a + PI (sides: 2; 1 for one side only). k is the drawing: 0 close in, 1 further out and longer; alternate k on twos while it rings and draw nothing between rings. */
  IB.ringMarks = (ctx, [x, y], o = {}) => {
    const { k = 0, r = 50, gap = 14, n = 2, a = 0, span = 0.7, sides = 2, w = 2.6, color = C.ink, seed = 3100 } = o, rr = r + k * 12, sp = span * (1 + k * 0.25);
    ctx.save();
    for (let s = 0; s < sides; s++) for (let i = 0; i < n; i++) { const c = a + s * PI, R = rr + i * gap; IB.ink(ctx, IB.ellipse(x, y, R, R, 7, c - sp / 2, c + sp / 2), { w, color, seed: seed + s * 10 + i + k * 3 }); }
    ctx.restore();
  };

  /* ---------- the café ---------- */
  /* cafeWindow(ctx, at, opts) — a big shop window in the back wall, `at` = [its centre, the floor]: an opening w x h (640 x 440) whose bottom is `sill` px above the floor (300), a paper frame with two mullions and a transom, panes left the stage grey with a glint each, the street outside as a thin line of roofs and a lamp post, and a sill with two potted plants. Lines 3. Returns the opening [x, y, w, h]. */
  IB.cafeWindow = (ctx, [cx, floor], o = {}) => {
    const { w = 640, h = 440, sill = 300, lw = 3, seed = 3200 } = o, x0 = cx - w / 2, y1 = floor - sill, y0 = y1 - h, fr = 16;
    ctx.save();
    // outside, through the glass: roofs and a lamp post, thin and grey
    const roof = [[x0 + fr, y1 - 120], [x0 + 70, y1 - 120], [x0 + 70, y1 - 170], [x0 + 150, y1 - 170], [x0 + 150, y1 - 140], [x0 + 260, y1 - 140], [x0 + 260, y1 - 210], [x0 + 330, y1 - 230], [x0 + 400, y1 - 210], [x0 + 400, y1 - 130], [x0 + 500, y1 - 130], [x0 + 500, y1 - 180], [x0 + w - fr, y1 - 180]];
    IB.ink(ctx, roof, { w: 1.6, color: DARKGREY, smooth: false, seed });
    IB.seg(ctx, x0 + w * 0.72, y1 - fr, x0 + w * 0.72, y0 + h * 0.36, { w: 2.2, color: DARKGREY, seed: seed + 1 });
    IB.ink(ctx, [[x0 + w * 0.72 - 16, y0 + h * 0.36], [x0 + w * 0.72 + 16, y0 + h * 0.36], [x0 + w * 0.72 + 10, y0 + h * 0.36 - 22], [x0 + w * 0.72 - 10, y0 + h * 0.36 - 22]], { closed: true, smooth: false, w: 1.8, color: DARKGREY, seed: seed + 2 });
    // the frame: outer edge, mullions, transom
    const bar = (x, y, bw, bh, s) => IB.box(ctx, x, y, bw, bh, { fill: C.paper, w: lw, seed: seed + s });
    bar(x0 - fr, y0 - fr, w + 2 * fr, fr, 3); bar(x0 - fr, y1, w + 2 * fr, fr, 4);
    bar(x0 - fr, y0, fr, h, 5); bar(x0 + w, y0, fr, h, 6);
    bar(x0 + w / 3 - fr / 2, y0, fr, h, 7); bar(x0 + (2 * w) / 3 - fr / 2, y0, fr, h, 8);
    bar(x0, y0 + h * 0.24, w, fr * 0.8, 9);
    for (let i = 0; i < 3; i++) { const px = x0 + (i * w) / 3 + 22; IB.seg(ctx, px, y0 + h * 0.24 + 60, px + 40, y0 + h * 0.24 + 20, { w: 3, color: C.paper, seed: seed + 10 + i }); IB.seg(ctx, px + 16, y0 + h * 0.24 + 80, px + 46, y0 + h * 0.24 + 50, { w: 2, color: C.paper, seed: seed + 13 + i }); }
    // the sill and its plants
    IB.box(ctx, x0 - fr - 14, y1 + fr, w + 2 * fr + 28, 14, { fill: C.paper, w: lw, seed: seed + 20 });
    IB.shade(ctx, x0 - fr - 10, y1 + fr + 14, w + 2 * fr + 20, 22, { from: 'top', seed: seed + 21, alpha: 0.35 });
    [[x0 + 60, 0], [x0 + w - 90, 1]].forEach(([px, i]) => {
      IB.ink(ctx, [[px - 22, y1], [px + 22, y1], [px + 16, y1 - 34], [px - 16, y1 - 34]].map(([a, b]) => [a, b + fr]), { closed: true, smooth: false, fill: C.paper, w: lw * 0.85, seed: seed + 22 + i });
      const leaves = i ? [[-0.5, 46], [0, 58], [0.55, 44], [1.1, 30], [-1.1, 30]] : [[-0.3, 40], [0.2, 52], [0.7, 36], [-0.9, 28]];
      leaves.forEach(([a, l], k) => { const tip = [px + Math.sin(a) * l, y1 + fr - 34 - Math.cos(a) * l]; IB.ink(ctx, [[px, y1 + fr - 32], [lerp(px, tip[0], 0.5) + 7, lerp(y1 + fr - 32, tip[1], 0.5)], tip, [lerp(px, tip[0], 0.5) - 7, lerp(y1 + fr - 32, tip[1], 0.5)]], { closed: true, fill: C.paper, w: lw * 0.7, seed: seed + 30 + i * 10 + k }); });
    });
    ctx.restore();
    return [x0, y0, w, h];
  };

  /* pendant(ctx, at, opts) — a café pendant lamp: a cord from `top` (y, off the top of the frame) down to a dome shade whose rim is centred on `at`, a paper bulb under it; lit draws a short yellow glow ring under the bulb (the only colour it brings). r 46. */
  IB.pendant = (ctx, [x, y], o = {}) => {
    const { top = -400, r = 46, lit = false, lw = 3, seed = 3300 } = o;
    ctx.save();
    IB.seg(ctx, x, top, x, y - r * 0.9, { w: lw * 0.7, seed });
    if (lit) IB.oval(ctx, x, y + r * 0.18, r * 0.42, r * 0.3, { fill: C.yellow, w: 0, n: 10, seed: seed + 1 });
    IB.oval(ctx, x, y + r * 0.12, r * 0.24, r * 0.22, { fill: C.paper, w: lw * 0.7, n: 9, seed: seed + 2 });
    IB.ink(ctx, IB.ellipse(x, y, r, r * 0.9, 12, PI, 2 * PI).concat([[x + r, y], [x - r, y]]), { closed: true, fill: C.charcoal, w: lw, seed: seed + 3 });
    IB.ink(ctx, IB.ellipse(x, y, r, r * 0.16, 12), { closed: true, fill: C.paper, w: lw * 0.8, seed: seed + 4 });
    ctx.restore();
  };

  /* cafeCounter(ctx, at, opts) — the café's long counter seen from the front, `at` = [its centre, the floor], w x h (780 x 196: the worktop at a 340 px friend's waist), in two layers. layer 'wall' is what hangs on the wall behind it: a menu board of placeholder lines (never words) and a shelf of cups and jars; draw a barista after it. layer 'counter' is the counter: a paper front of vertical boards, a charcoal foot rail, a worktop with a lip, and on it an espresso machine (two group heads, a steam wand, cups warming on top; its centre `machine` px from the counter's left end, 170), a pastry stand under a glass dome (`pastry` px right of the centre, 140), a stack of cups and a tip jar. Without a layer, both. Returns { top } (the worktop's y). */
  IB.cafeCounter = (ctx, [cx, floor], o = {}) => {
    const { w = 780, h = 196, machine = 170, pastry = 140, layer = null, lw = 3, seed = 3400 } = o, x0 = cx - w / 2, top = floor - h, on = (n) => !layer || layer === n;
    ctx.save();
    if (on('wall')) {
      // the menu board: a charcoal frame, scribbled lines in two columns, three small dots for prices
      const bx = cx - 230, by = top - 330, bw = 300, bh = 170;
      IB.box(ctx, bx, by, bw, bh, { fill: C.paper, w: lw, seed });
      IB.box(ctx, bx + 10, by + 10, bw - 20, bh - 20, { w: lw * 0.5, seed: seed + 1 });
      for (let c = 0; c < 2; c++) for (let i = 0; i < 4; i++) { const lx = bx + 28 + c * 140, ly = by + 40 + i * 30; IB.ink(ctx, [[lx, ly], [lx + 40 + ((i * 7 + c * 13) % 30), ly - 2], [lx + 70 + ((i * 11) % 20), ly + 1]], { w: 2, seed: seed + 2 + c * 5 + i }); IB.oval(ctx, lx + 112, ly, 3, 3, { fill: C.ink, w: 0, n: 6, seed: seed + 12 + i }); }
      // a shelf with cups and jars
      const sx = cx + 120, sy = top - 230;
      IB.box(ctx, sx, sy, 260, 12, { fill: C.paper, w: lw, seed: seed + 20 });
      IB.shade(ctx, sx + 6, sy + 12, 248, 18, { from: 'top', seed: seed + 21, alpha: 0.35 });
      [[sx + 30, 34], [sx + 72, 34], [sx + 114, 34]].forEach(([x, cw], i) => IB.mug(ctx, [x, sy], { s: 0.9, dir: 1, seed: seed + 22 + i * 5 }));
      [[sx + 170, 64, 40], [sx + 220, 52, 34]].forEach(([x, jh, jw], i) => {
        IB.ink(ctx, [[x - jw / 2, sy], [x + jw / 2, sy], [x + jw / 2, sy - jh], [x - jw / 2, sy - jh]], { closed: true, smooth: false, fill: C.paper, w: lw * 0.8, seed: seed + 40 + i });
        IB.box(ctx, x - jw / 2 - 3, sy - jh - 10, jw + 6, 10, { fill: C.charcoal, w: lw * 0.7, seed: seed + 42 + i });
        IB.seg(ctx, x - jw / 2 + 4, sy - jh * 0.45, x + jw / 2 - 4, sy - jh * 0.45, { w: 1.6, seed: seed + 44 + i });
      });
    }
    if (on('counter')) {
      // the counter: boards, foot rail, worktop
      IB.box(ctx, x0, top + 14, w, h - 14 - 10, { fill: C.paper, w: lw, seed: seed + 50 });
      for (let x = x0 + 44; x < x0 + w - 20; x += 44) IB.seg(ctx, x, top + 18, x, floor - 14, { w: 1.6, seed: seed + 51 + x });
      IB.shade(ctx, x0 + 4, top + 16, w - 8, 34, { from: 'top', seed: seed + 52, alpha: 0.4 });
      IB.box(ctx, x0 + 6, floor - 10, w - 12, 10, { fill: C.charcoal, w: lw * 0.8, seed: seed + 53 });
      IB.tube(ctx, [[x0 + 20, floor - 52], [x0 + w - 20, floor - 52]], { w: 9, edge: lw * 0.7, fill: C.charcoal, seed: seed + 54 });
      IB.box(ctx, x0 - 14, top, w + 28, 16, { fill: C.paper, w: lw, seed: seed + 55 });
      // the espresso machine, left
      const mx = x0 + machine, mw = 190, mh = 132, my = top - mh;
      IB.box(ctx, mx - mw / 2, my, mw, mh, { fill: GREY, w: lw, seed: seed + 60 });
      IB.box(ctx, mx - mw / 2 - 6, my - 10, mw + 12, 12, { fill: C.paper, w: lw * 0.8, seed: seed + 61 });
      [-1, 1].forEach((s, i) => {
        const gx = mx + s * 44;
        IB.box(ctx, gx - 20, my + 50, 40, 16, { fill: C.charcoal, w: lw * 0.8, seed: seed + 62 + i });
        IB.ink(ctx, [[gx - 8, my + 66], [gx + 8, my + 66], [gx + 6, my + 92], [gx - 6, my + 92]], { closed: true, smooth: false, fill: C.ink, w: lw * 0.6, seed: seed + 64 + i });   // the portafilter's handle, toward us
        IB.ink(ctx, [[gx - 15, top], [gx + 15, top], [gx + 12, top - 26], [gx - 12, top - 26]], { closed: true, smooth: false, fill: C.paper, w: lw * 0.75, seed: seed + 66 + i });   // a cup under it
      });
      IB.oval(ctx, mx, my + 26, 9, 9, { fill: C.paper, w: lw * 0.7, n: 9, seed: seed + 68 });   // the gauge
      IB.ink(ctx, [[mx + mw / 2 - 8, my + 40], [mx + mw / 2 + 18, my + 52], [mx + mw / 2 + 22, my + 100]], { w: lw * 1.2, seed: seed + 69 });   // steam wand
      [mx - 50, mx - 14, mx + 22].forEach((x, i) => IB.ink(ctx, [[x - 13, my - 10], [x + 13, my - 10], [x + 10, my - 32], [x - 10, my - 32]], { closed: true, smooth: false, fill: C.paper, w: lw * 0.7, seed: seed + 70 + i }));
      // the pastry stand under a glass dome, right of centre
      const px = cx + pastry, py = top;
      IB.seg(ctx, px, py, px, py - 34, { w: lw * 1.3, seed: seed + 80 });
      IB.ink(ctx, IB.ellipse(px, py, 40, 6, 10), { closed: true, fill: C.paper, w: lw * 0.8, seed: seed + 81 });
      IB.ink(ctx, IB.ellipse(px, py - 36, 80, 9, 14), { closed: true, fill: C.paper, w: lw * 0.9, seed: seed + 82 });
      [[-44, 0], [-6, 1], [32, 2]].forEach(([dx, i]) => { const bx = px + dx; IB.ink(ctx, [[bx - 18, py - 40], [bx - 12, py - 58], [bx + 2, py - 64], [bx + 16, py - 56], [bx + 20, py - 40]], { closed: true, fill: C.mustard, w: lw * 0.8, seed: seed + 83 + i }); IB.ink(ctx, [[bx - 6, py - 58], [bx - 2, py - 44]], { w: 1.6, seed: seed + 86 + i }); IB.ink(ctx, [[bx + 6, py - 60], [bx + 8, py - 45]], { w: 1.6, seed: seed + 89 + i }); });
      IB.ink(ctx, IB.ellipse(px, py - 40, 76, 92, 16, PI, 2 * PI), { w: lw * 0.8, seed: seed + 92 });
      IB.oval(ctx, px, py - 136, 8, 6, { fill: C.paper, w: lw * 0.7, n: 8, seed: seed + 93 });
      IB.seg(ctx, px - 46, py - 110, px - 60, py - 76, { w: 2.4, color: C.paper, seed: seed + 94 });
      // a stack of cups and the tip jar, far right
      const kx = x0 + w - 110;
      for (let i = 0; i < 4; i++) IB.ink(ctx, [[kx - 22, top - i * 14], [kx + 22, top - i * 14], [kx + 20, top - i * 14 - 16], [kx - 20, top - i * 14 - 16]], { closed: true, smooth: false, fill: C.paper, w: lw * 0.75, seed: seed + 100 + i });
      const jx = x0 + w - 46;
      IB.ink(ctx, [[jx - 20, top], [jx + 20, top], [jx + 22, top - 50], [jx - 22, top - 50]], { closed: true, smooth: false, fill: C.paper, w: lw * 0.8, seed: seed + 106 });
      IB.oval(ctx, jx - 4, top - 12, 8, 4, { fill: C.mustard, w: lw * 0.5, n: 8, seed: seed + 107 }); IB.oval(ctx, jx + 6, top - 18, 8, 4, { fill: C.mustard, w: lw * 0.5, n: 8, seed: seed + 108 });
      IB.shade(ctx, x0 - 10, floor - 18, w + 20, 18, { from: 'bottom', seed: seed + 110, alpha: 0.4 });
    }
    ctx.restore();
    return { top };
  };

  /* sofaFront(ctx, at, opts) — a low upholstered sofa seen from the front, `at` = [its centre, the floor]: w long (520), the seat's top `seat` px off the floor (85: 0.25 of a 340 px friend, as IB.friend.POSE.sofa sits), a back `back` px above the seat (150), two rolled arms, two seat cushions, short tapered legs and graphite under it. fill is its one colour (mint in the café, pale so a sofa filling a medium shot does not drown the friends' tops; a grey in the flat). Friends sit on it side-on at its ends, turned to each other; a friend standing behind it is drawn first and hidden from the hips down. layer 'back' draws the backrest only, 'seat' the rest (to put something on the seat behind a sitter's legs); omit both for the whole sofa. Returns { seat (y of the seat top), inner: [x of the left arm's inside, x of the right arm's inside], backTop (y of the back's top) }. */
  IB.sofaFront = (ctx, [cx, floor], o = {}) => {
    const { w = 520, seat = 85, back = 150, fill = C.mint, layer = null, lw = 3, seed = 3500 } = o, x0 = cx - w / 2, x1 = cx + w / 2, sy = floor - seat, arm = 62, legH = 16, on = (n) => !layer || layer === n;
    const backTop = sy - back;
    ctx.save();
    if (on('back')) {
      IB.ink(ctx, [[x0 + arm - 14, sy + 6], [x0 + arm - 18, backTop + 22], [x0 + arm + 10, backTop], [x1 - arm - 10, backTop], [x1 - arm + 18, backTop + 22], [x1 - arm + 14, sy + 6]], { closed: true, fill, w: lw, seed });
      IB.seg(ctx, cx, backTop + 18, cx, sy - 6, { w: lw * 0.6, seed: seed + 1 });   // the seam between the two back cushions
      IB.shade(ctx, x0 + arm, sy - 30, w - 2 * arm, 30, { from: 'bottom', seed: seed + 2, alpha: 0.4 });
    }
    if (on('seat')) {
      // legs, then the base, the cushions, the arms
      [[x0 + 30, 0], [x1 - 30, 1]].forEach(([x, i]) => IB.ink(ctx, [[x - 7, floor - legH - 2], [x + 7, floor - legH - 2], [x + 4, floor], [x - 4, floor]], { closed: true, smooth: false, fill: C.charcoal, w: lw * 0.7, seed: seed + 3 + i }));
      IB.shade(ctx, x0 + 10, floor - legH - 2, w - 20, legH + 2, { from: 'top', seed: seed + 5, alpha: 0.45 });
      IB.box(ctx, x0 + 8, sy + 20, w - 16, floor - legH - sy - 20, { fill, w: lw, seed: seed + 6 });
      [[x0 + arm, cx], [cx, x1 - arm]].forEach(([a, b], i) => IB.ink(ctx, [[a + 2, sy + 2], [a + 8, sy - 10], [b - 8, sy - 10], [b - 2, sy + 2], [b - 2, sy + 26], [a + 2, sy + 26]], { closed: true, fill, w: lw, seed: seed + 7 + i }));
      [[x0, 0], [x1 - arm, 1]].forEach(([ax, i]) => {
        IB.ink(ctx, [[ax + 4, floor - legH - 2], [ax, sy - 44], [ax + 8, sy - 66], [ax + arm / 2, sy - 74], [ax + arm - 8, sy - 66], [ax + arm, sy - 44], [ax + arm - 4, floor - legH - 2]], { closed: true, fill, w: lw, seed: seed + 9 + i });
        IB.ink(ctx, IB.ellipse(ax + arm / 2, sy - 52, arm / 2 - 8, 14, 10, PI * 1.05, PI * 1.95), { w: lw * 0.6, seed: seed + 11 + i });   // the roll's curl
      });
    }
    ctx.restore();
    return { seat: sy - 8, inner: [x0 + arm, x1 - arm], backTop };
  };

  /* armchairSide(ctx, x, floor, h, dir, opts) — a deep armchair seen from the side for a sitter of height h whose hip is at x facing dir (as IB.friend.POSE.sofa puts it: the seat's top 0.25 h off the floor): a thick back on the side away from dir, a seat cushion, a skirted base on short legs, and a low rolled arm along the near side. layer 'back' draws all but the arm; 'arm' draws the near arm, which covers the sitter's hip (draw it after the sitter); omit for both. fill (mint), lw, seed. */
  IB.armchairSide = (ctx, x, floor, h, dir = 1, o = {}) => {
    const { fill = C.mint, layer = null, seat = 0.25, lw = 3, seed = 3550 } = o, k = (dx) => x + dx * h * dir, sy = floor - seat * h, on = (n) => !layer || layer === n;
    ctx.save();
    if (on('back')) {
      [[k(-0.2), 0], [k(0.2), 1]].forEach(([lx, i]) => IB.ink(ctx, [[lx - 6, floor - 14], [lx + 6, floor - 14], [lx + 3, floor], [lx - 3, floor]], { closed: true, smooth: false, fill: C.charcoal, w: lw * 0.7, seed: seed + i }));
      IB.ink(ctx, [[k(-0.28), sy - 0.01 * h], [k(-0.33), sy - 0.3 * h], [k(-0.3), sy - 0.38 * h], [k(-0.2), sy - 0.37 * h], [k(-0.16), sy - 0.05 * h]], { closed: true, fill, w: lw, seed: seed + 2 });   // the back, leaning back a little
      IB.ink(ctx, [[k(-0.25), floor - 14], [k(-0.27), sy + 0.02 * h], [k(-0.2), sy - 0.03 * h], [k(0.24), sy - 0.03 * h], [k(0.27), sy + 0.01 * h], [k(0.25), floor - 14]], { closed: true, fill, w: lw, seed: seed + 3 });   // seat and base
      IB.seg(ctx, k(-0.2), sy + 0.03 * h, k(0.25), sy + 0.03 * h, { w: lw * 0.6, seed: seed + 4 });   // the cushion's seam
      IB.shade(ctx, k(-0.25) - (dir < 0 ? 0.5 * h : 0), floor - 18, 0.5 * h, 18, { from: 'bottom', seed: seed + 5, alpha: 0.4 });
    }
    if (on('arm')) {
      IB.ink(ctx, [[k(-0.26), sy + 0.06 * h], [k(-0.27), sy - 0.05 * h], [k(-0.21), sy - 0.085 * h], [k(0.14), sy - 0.085 * h], [k(0.19), sy - 0.05 * h], [k(0.18), sy + 0.06 * h]], { closed: true, fill, w: lw, seed: seed + 6 });
      IB.ink(ctx, IB.ellipse(k(0.155), sy - 0.045 * h, 0.028 * h, 0.03 * h, 10, -PI * 0.5, PI * 0.9), { w: lw * 0.6, seed: seed + 7 });   // the roll's curl at the front
    }
    ctx.restore();
  };

  /* pouf(ctx, at, opts) — a round floor cushion seen from the front, `at` = [its centre, the floor], w x h (120 x 0.25 of a 340 friend: 84): a drum with a buttoned top, a piped seam. fill (paper). Returns the y of its top, where a sitter's seat goes. */
  IB.pouf = (ctx, [cx, floor], o = {}) => {
    const { w = 120, h = 84, fill = C.paper, lw = 3, seed = 3580 } = o, top = floor - h;
    ctx.save();
    IB.ink(ctx, [[cx - w / 2, top + 8], [cx - w / 2 + 4, floor - 4], [cx + w / 2 - 4, floor - 4], [cx + w / 2, top + 8]], { closed: true, fill, w: lw, seed });
    IB.ink(ctx, IB.ellipse(cx, top + 8, w / 2, 12, 14), { closed: true, fill, w: lw, seed: seed + 1 });
    IB.oval(ctx, cx, top + 8, 4, 2.5, { fill: C.ink, w: 0, n: 6, seed: seed + 2 });
    IB.seg(ctx, cx - w / 2 + 2, floor - 22, cx + w / 2 - 2, floor - 22, { w: lw * 0.5, seed: seed + 3 });
    IB.shade(ctx, cx - w / 2, floor - 16, w, 16, { from: 'bottom', seed: seed + 4, alpha: 0.45 });
    ctx.restore();
    return top + 2;
  };

  /* lowTable(ctx, at, opts) — a low coffee table seen from the front and a little above, `at` = [its centre, the floor]: a top w wide (300) whose back edge is h px up (118) with a top face `depth` deep (20), a slab front, four legs (the back pair shorter, set in) and a shelf with a folded magazine under it. Returns { top: y where things stand on it (the middle of its top face) }. */
  IB.lowTable = (ctx, [cx, floor], o = {}) => {
    const { w = 300, h = 118, depth = 20, fill = C.paper, lw = 3, seed = 3600 } = o, x0 = cx - w / 2, back = floor - h, front = back + depth;
    ctx.save();
    [[x0 + 26, 0], [x0 + w - 26, 1]].forEach(([x, i]) => IB.box(ctx, x - 5, back + 12, 10, floor - 10 - back - 12, { fill: C.bg, w: lw * 0.7, seed: seed + i }));
    IB.box(ctx, x0 + 14, floor - 46, w - 28, 8, { fill: C.bg, w: lw * 0.7, seed: seed + 2 });
    IB.ink(ctx, [[cx - 50, floor - 46], [cx - 44, floor - 58], [cx + 40, floor - 60], [cx + 52, floor - 46]], { closed: true, smooth: false, fill: C.paper, w: lw * 0.6, seed: seed + 3 });   // a magazine on the shelf
    [[x0 + 8, 2], [x0 + w - 8, 3]].forEach(([x, i]) => IB.ink(ctx, [[x - 7, front + 12], [x + 7, front + 12], [x + 4, floor], [x - 4, floor]], { closed: true, smooth: false, fill, w: lw * 0.8, seed: seed + 4 + i }));
    IB.shade(ctx, x0 + 10, front + 12, w - 20, 22, { from: 'top', seed: seed + 6, alpha: 0.4 });
    IB.ink(ctx, [[x0 + 10, back], [x0 + w - 10, back], [x0 + w, front], [x0, front]], { closed: true, smooth: false, fill, w: lw, seed: seed + 7 });
    IB.box(ctx, x0, front, w, 12, { fill: C.bg, w: lw, seed: seed + 8 });
    IB.shade(ctx, x0 - 6, floor - 12, w + 12, 12, { from: 'bottom', seed: seed + 9, alpha: 0.35 });
    ctx.restore();
    return { top: back + depth * 0.5 };
  };

  /* ---------- small things ---------- */
  /* cookie(ctx, at, opts) — one cookie centred on `at`, r px across its radius (11: a friend's hand is 15 px), mustard with three ink chips. flat: lying on a plate (seen nearly edge-on); otherwise held up face-on, turned by rot. bite: the drawing with a bite out of it. */
  IB.cookie = (ctx, [x, y], o = {}) => {
    const { r = 11, flat = false, rot = 0, bite = false, lw = 2.4, seed = 3700 } = o;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    if (flat) {
      IB.ink(ctx, IB.ellipse(0, 0, r, r * 0.42, 12), { closed: true, fill: C.mustard, w: lw, seed });
      IB.ink(ctx, [[-r, 0], [-r * 0.9, r * 0.32], [r * 0.9, r * 0.32], [r, 0]], { w: lw * 0.7, seed: seed + 1 });
      [[-0.4, -0.1], [0.3, 0.05]].forEach(([a, b], i) => IB.oval(ctx, a * r, b * r, r * 0.13, r * 0.08, { fill: C.ink, w: 0, n: 6, seed: seed + 2 + i }));
    } else {
      const pts = IB.ellipse(0, 0, r, r, 14);
      if (bite) { const out = pts.filter(([px, py]) => Math.hypot(px - r * 0.85, py + r * 0.5) > r * 0.5); IB.ink(ctx, out, { closed: true, fill: C.mustard, w: lw, seed }); }
      else IB.ink(ctx, pts, { closed: true, fill: C.mustard, w: lw, seed });
      [[-0.35, -0.3], [0.25, 0.3], [-0.2, 0.4]].forEach(([a, b], i) => IB.oval(ctx, a * r, b * r, r * 0.13, r * 0.11, { fill: C.ink, w: 0, n: 6, seed: seed + 2 + i }));
    }
    ctx.restore();
  };

  /* cookiePlate(ctx, at, opts) — a small plate standing on `at` (the middle of its foot on a table top) with n cookies (0..3) lying on it; with none, three crumbs. w (70). */
  IB.cookiePlate = (ctx, [x, y], o = {}) => {
    const { n = 1, w = 70, lw = 2.6, seed = 3720 } = o;
    ctx.save();
    IB.ink(ctx, [[x - w * 0.3, y], [x + w * 0.3, y], [x + w * 0.5, y - 8], [x - w * 0.5, y - 8]], { closed: true, fill: C.paper, w: lw, seed });
    IB.ink(ctx, IB.ellipse(x, y - 8, w / 2, 4, 12), { closed: true, fill: C.paper, w: lw * 0.8, seed: seed + 1 });
    for (let i = 0; i < n; i++) IB.cookie(ctx, [x - 8 + i * 12, y - 12 - i * 4], { flat: true, r: 12, seed: seed + 10 + i * 7 });
    if (!n) [[-10, -10], [4, -9], [12, -11]].forEach(([dx, dy], i) => IB.oval(ctx, x + dx, y + dy, 2, 1.5, { fill: C.mustard, w: 1, n: 5, seed: seed + 20 + i }));
    ctx.restore();
  };

  /* mug(ctx, at, opts) — a mug, `at` = the middle of its base, 30 x 36 at s 1 (for a friend about 340 px tall), its handle toward dir; tipped by rot about its base. coffee (true) shows the charcoal surface inside the rim. Held: put `at` 14 s px below and 6 s px ahead of the gripping hand. fill (paper). Returns the middle of its rim. */
  IB.mug = (ctx, [x, y], o = {}) => {
    const { s = 1, dir = 1, rot = 0, coffee = false, fill = C.paper, lw = 2.4, seed = 3740 } = o;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const w = lw / s;
    IB.ink(ctx, IB.ellipse(dir * 17, -19, 9, 10, 10, -PI / 2, PI / 2).map(([px, py]) => [dir > 0 ? px : -px + 0, py]), { w: w * 1.6, seed: seed + 1 });   // handle
    IB.ink(ctx, [[-15, 0], [15, 0], [16, -36], [-16, -36]], { closed: true, smooth: false, fill, w, seed });
    IB.ink(ctx, IB.ellipse(0, -36, 16, 4, 12), { closed: true, fill: coffee ? C.charcoal : fill, w: w * 0.8, seed: seed + 2 });
    ctx.restore();
    const c = Math.cos(rot), sn = Math.sin(rot);
    return [x + sn * 36 * s, y - c * 36 * s];
  };

  /* coffeeSplash(ctx, rim, opts) — something dropped into a full mug whose rim is centred on `rim`: k 0 a crown of four drops thrown up out of the rim, 1 the drops higher and apart, 2 two drops falling back and a ring on the surface; then nothing. Charcoal drops (coffee). s (1). */
  IB.coffeeSplash = (ctx, [x, y], o = {}) => {
    const { k = 0, s = 1, fill = C.charcoal, seed = 3760 } = o;
    ctx.save();
    const H = [14, 34, 22][k] * s, sp = [10, 22, 26][k] * s;
    [-1.5, -0.5, 0.5, 1.5].forEach((u, i) => { if (k === 2 && Math.abs(u) < 1) return; const px = x + u * sp, py = y - H * (1 - Math.abs(u) * 0.25); IB.ink(ctx, [[px, py - 6 * s], [px + 4 * s, py + 2 * s], [px, py + 5 * s], [px - 4 * s, py + 2 * s]], { closed: true, fill, w: 1.8, seed: seed + i + k * 5 }); });
    if (k < 2) IB.ink(ctx, [[x - 14 * s, y], [x - 8 * s, y - 10 * s - k * 6 * s], [x, y - 3 * s], [x + 8 * s, y - 10 * s - k * 6 * s], [x + 14 * s, y]], { w: 2, seed: seed + 20 + k });
    else IB.ink(ctx, IB.ellipse(x, y, 10 * s, 2.5 * s, 10), { closed: true, w: 1.6, seed: seed + 22 });
    ctx.restore();
  };

  /* ---------- the flat ---------- */
  /* flatDoor(ctx, at, opts) — the flat's front door in its frame, `at` = [the opening's left edge (the hinge side), the floor]: an opening w x h (230 x 520), a paper architrave, and a paper door that swings into the room about its left hinge (open 0..1: its far edge comes toward us, so it narrows to cos and tips taller). Through the opening when it is open: the hall, lit (paper) or not, with the door of the flat opposite and a wall lamp. layer 'hall' draws the opening and the hall (draw whoever stands in the doorway after it), 'door' the frame and the door; omit both for the whole door. Doors are pushed by people: move open on twos. Returns { opening: [x, y, w, h], edge: x of the door's free edge, knob: [x, y] }. */
  IB.flatDoor = (ctx, [x, floor], o = {}) => {
    const { open = 0, w = 230, h = 520, lit = true, layer = null, lw = 3, seed = 3800 } = o, y0 = floor - h, on = (n) => !layer || layer === n, fr = 18;
    const th = clamp(open, 0, 1) * 1.35, cw = Math.cos(th) * w, tip = Math.sin(th) * 28, ex = x + cw;
    ctx.save();
    if (on('hall')) {
      IB.box(ctx, x, y0, w, h, { fill: lit ? C.paper : C.bg, w: lw * 0.6, seed });
      if (lit) {
        IB.seg(ctx, x, floor - 46, x + w, floor - 46, { w: 1.8, color: DARKGREY, seed: seed + 1 });   // the hall's far floor line
        IB.box(ctx, x + w * 0.42, y0 + 70, w * 0.44, h - 116, { w: 1.8, color: DARKGREY, seed: seed + 2 });   // the door opposite, far off
        IB.oval(ctx, x + w * 0.78, y0 + 120, 3, 3, { fill: DARKGREY, w: 0, n: 6, seed: seed + 3 });
        IB.ink(ctx, [[x + w * 0.18, y0 + 50], [x + w * 0.3, y0 + 50], [x + w * 0.27, y0 + 70], [x + w * 0.21, y0 + 70]], { closed: true, smooth: false, fill: C.yellow, w: 1.6, seed: seed + 4 });   // a wall lamp in the hall
      }
    }
    if (on('door')) {
      IB.box(ctx, x - fr, y0 - fr, fr, h + fr, { fill: C.paper, w: lw, seed: seed + 10 });
      IB.box(ctx, x + w, y0 - fr, fr, h + fr, { fill: C.paper, w: lw, seed: seed + 11 });
      IB.box(ctx, x, y0 - fr, w, fr, { fill: C.paper, w: lw, seed: seed + 12 });
      if (cw > 4) {
        const P = (u, v) => [x + u * cw, lerp(y0 - tip * u, floor + tip * u, v)];   // u across the door from the hinge, v down it
        IB.ink(ctx, [P(0, 0), P(1, 0), P(1, 1), P(0, 1)], { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 13 });
        [[0.08, 0.06, 0.38], [0.08, 0.5, 0.92]].forEach(([u0, v0, v1], i) => IB.ink(ctx, [P(u0, v0), P(1 - u0, v0), P(1 - u0, v1), P(u0, v1)], { closed: true, smooth: false, w: lw * 0.6, seed: seed + 14 + i }));
        const kn = P(0.86, 0.52);
        IB.oval(ctx, kn[0], kn[1], 9 * Math.max(0.5, Math.cos(th)), 9, { fill: C.mustard, w: lw * 0.7, n: 9, seed: seed + 16 });
        if (open > 0.05) IB.shade(ctx, x, y0, Math.max(4, cw * 0.3), h, { from: 'left', seed: seed + 17, alpha: 0.3 });
      }
      IB.shade(ctx, x - fr - 6, floor - 14, w + 2 * fr + 12, 14, { from: 'bottom', seed: seed + 18, alpha: 0.35 });
    }
    ctx.restore();
    return { opening: [x, y0, w, h], edge: ex, knob: [x + cw * 0.86, lerp(y0 - tip * 0.86, floor + tip * 0.86, 0.52)] };
  };

  /* lightSwitch(ctx, at, opts) — a wall switch plate centred on `at`, 30 x 46, its rocker up when on. */
  IB.lightSwitch = (ctx, [x, y], o = {}) => {
    const { on = false, lw = 2.4, seed = 3850 } = o;
    ctx.save();
    IB.box(ctx, x - 15, y - 23, 30, 46, { fill: C.paper, w: lw, seed });
    IB.box(ctx, x - 6, y + (on ? -14 : -2), 12, 16, { fill: C.bg, w: lw * 0.8, seed: seed + 1 });
    ctx.restore();
  };

  /* doorbell(ctx, at, opts) — a bell push beside a door centred on `at`: a round plate and a button (pressed: pushed in, inked darker). */
  IB.doorbell = (ctx, [x, y], o = {}) => {
    const { pressed = false, lw = 2.4, seed = 3860 } = o;
    ctx.save();
    IB.box(ctx, x - 12, y - 18, 24, 36, { fill: C.paper, w: lw, seed });
    IB.oval(ctx, x, y, 6, 6, { fill: pressed ? C.charcoal : C.mustard, w: lw * 0.8, n: 8, seed: seed + 1 });
    ctx.restore();
  };

  /* floorLamp(ctx, at, opts) — a standing lamp, `at` = [its foot, the floor]: a round base, a thin pole h px (420) and a drum shade; lit adds the yellow glow ring under it. */
  IB.floorLamp = (ctx, [x, floor], o = {}) => {
    const { h = 420, lit = false, lw = 3, seed = 3870 } = o, top = floor - h;
    ctx.save();
    IB.ink(ctx, IB.ellipse(x, floor - 4, 34, 7, 12), { closed: true, fill: C.charcoal, w: lw * 0.8, seed });
    IB.seg(ctx, x, floor - 8, x, top + 30, { w: lw * 1.2, seed: seed + 1 });
    if (lit) IB.oval(ctx, x, top + 84, 40, 12, { fill: C.yellow, w: 0, n: 10, seed: seed + 2 });
    IB.ink(ctx, [[x - 40, top], [x + 40, top], [x + 54, top + 80], [x - 54, top + 80]], { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 3 });
    ctx.restore();
  };

  /* pennants(ctx, from, to, opts) — a string of bunting between two points sagging `sag` px (40), with n triangle flags (9) in turn in `colors` (paper and yellow), each 34 px wide and 44 long. */
  IB.pennants = (ctx, a, b, o = {}) => {
    const { sag = 40, n = 9, colors = [C.paper, C.yellow], lw = 2.4, seed = 3880 } = o;
    const at = (u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + sag * 4 * u * (1 - u)];
    ctx.save();
    IB.ink(ctx, [0, 0.25, 0.5, 0.75, 1].map(at), { w: lw * 0.8, seed });
    for (let i = 0; i < n; i++) { const u0 = (i + 0.2) / n, u1 = (i + 0.8) / n, p = at(u0), q = at(u1), m = at((u0 + u1) / 2); IB.ink(ctx, [p, q, [m[0], m[1] + 44]], { closed: true, smooth: false, fill: colors[i % colors.length], w: lw, seed: seed + 1 + i }); }
    ctx.restore();
  };

  /* birthdayCake(ctx, at, opts) — a small round cake standing on `at` (on a table), 110 wide and 56 tall at s 1: a paper icing drip over a lavender sponge, a cake board, three striped candles (unlit: waiting for someone). */
  IB.birthdayCake = (ctx, [x, y], o = {}) => {
    const { s = 1, lw = 2.6, seed = 3900 } = o;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const w = lw / s;
    IB.ink(ctx, IB.ellipse(0, 0, 66, 8, 14), { closed: true, fill: C.paper, w, seed });
    IB.ink(ctx, [[-55, -2], [-55, -50], [55, -50], [55, -2]], { closed: true, smooth: false, fill: C.lavender, w, seed: seed + 1 });
    IB.ink(ctx, [[-56, -50], [-56, -38], [-44, -30], [-34, -40], [-20, -28], [-6, -38], [10, -30], [24, -40], [38, -30], [50, -38], [56, -34], [56, -50]], { closed: true, fill: C.paper, w, seed: seed + 2 });
    IB.ink(ctx, IB.ellipse(0, -50, 56, 9, 14), { closed: true, fill: C.paper, w, seed: seed + 3 });
    [-24, 0, 24].forEach((cx, i) => { IB.box(ctx, cx - 3.5, -86, 7, 34, { fill: C.paper, w: w * 0.8, seed: seed + 4 + i }); IB.seg(ctx, cx - 3, -76, cx + 3, -80, { w: w * 0.6, seed: seed + 8 + i }); IB.seg(ctx, cx - 3, -64, cx + 3, -68, { w: w * 0.6, seed: seed + 11 + i }); IB.seg(ctx, cx, -86, cx, -92, { w: w * 0.7, seed: seed + 14 + i }); });
    ctx.restore();
  };

  /* kitchenRun(ctx, at, opts) — the flat's kitchen along the back wall, `at` = [its centre, the floor], w x h (720 x 190): base cupboards with handles, a worktop, a backsplash of tiles, a hob of two burners at hobX (px from the left end: 200) with an oven under it, and wall cupboards with a hood over the hob. layer 'wall' draws the tiles, the wall cupboards and the hood; 'base' the cupboards, oven and worktop (draw a cook after the wall layer and before or after the base as their legs need: a cook stands in front, so after); omit for both. oven 0..1 opens the oven door (hinged at its bottom: it folds down toward us). Returns { top (the worktop's y), hob: [x, y] (where a pan sits), oven: [x, y, w, h] (its opening) }. */
  IB.kitchenRun = (ctx, [cx, floor], o = {}) => {
    const { w = 720, h = 190, hobX = 200, oven = 0, layer = null, lw = 3, seed = 3950 } = o, x0 = cx - w / 2, top = floor - h, hx = x0 + hobX, on = (n) => !layer || layer === n;
    const ow = 170, ox = hx - ow / 2, oy = top + 30, oh = h - 56;
    ctx.save();
    if (on('wall')) {
      for (let r = 0; r < 3; r++) IB.seg(ctx, x0, top - 34 - r * 34, x0 + w, top - 34 - r * 34, { w: 1.4, color: DARKGREY, seed: seed + r });
      for (let c = 1; c < w / 48; c++) for (let r = 0; r < 3; r++) { const tx = x0 + c * 48 + (r % 2) * 24; if (tx < x0 + w) IB.seg(ctx, tx, top - r * 34, tx, top - 34 - r * 34, { w: 1.2, color: DARKGREY, seed: seed + 10 + c * 3 + r }); }
      const uy = top - 330, uh = 150;
      [[x0, hx - 110], [hx + 110, x0 + w]].forEach(([a, b], i) => {
        IB.box(ctx, a, uy, b - a, uh, { fill: C.paper, w: lw, seed: seed + 60 + i });
        const n = Math.max(1, Math.round((b - a) / 150));
        for (let k = 1; k < n; k++) IB.seg(ctx, a + ((b - a) * k) / n, uy + 4, a + ((b - a) * k) / n, uy + uh - 4, { w: lw * 0.6, seed: seed + 62 + i * 5 + k });
        for (let k = 0; k < n; k++) IB.seg(ctx, a + ((b - a) * (k + 0.5)) / n - 14, uy + uh - 20, a + ((b - a) * (k + 0.5)) / n + 14, uy + uh - 20, { w: lw * 1.2, seed: seed + 70 + i * 5 + k });
        IB.shade(ctx, a + 4, uy + uh, b - a - 8, 24, { from: 'top', seed: seed + 76 + i, alpha: 0.35 });
      });
      IB.ink(ctx, [[hx - 50, uy], [hx + 50, uy], [hx + 50, uy + 90], [hx + 110, uy + 150], [hx - 110, uy + 150], [hx - 50, uy + 90]], { closed: true, smooth: false, fill: GREY, w: lw, seed: seed + 80 });   // the hood
      IB.box(ctx, hx - 110, uy + 150, 220, 12, { fill: C.paper, w: lw * 0.8, seed: seed + 81 });
    }
    if (on('base')) {
      IB.box(ctx, x0, top + 14, w, h - 24, { fill: C.paper, w: lw, seed: seed + 20 });
      IB.box(ctx, x0 + 8, floor - 10, w - 16, 10, { fill: C.charcoal, w: lw * 0.7, seed: seed + 21 });
      // cupboard doors either side of the oven
      const doors = [];
      for (let x = x0 + 8; x + 120 <= ox - 6; x += 130) doors.push(x);
      for (let x = ox + ow + 14; x + 120 <= x0 + w - 8; x += 130) doors.push(x);
      doors.forEach((x, i) => { IB.box(ctx, x, top + 26, 120, h - 46, { w: lw * 0.6, seed: seed + 22 + i }); IB.seg(ctx, x + 96, top + 46, x + 96, top + 90, { w: lw * 1.3, seed: seed + 30 + i }); });
      // the oven: its opening, and the door folding down from its bottom
      IB.box(ctx, ox, oy, ow, oh, { fill: C.charcoal, w: lw, seed: seed + 40 });
      IB.seg(ctx, ox + 12, oy + oh * 0.55, ox + ow - 12, oy + oh * 0.55, { w: lw * 0.8, color: C.bg, seed: seed + 41 });   // the rack
      const fold = clamp(oven, 0, 1), dh = oh * Math.cos(fold * PI * 0.5), dt = oy + oh - dh;
      if (dh > 3) {
        IB.box(ctx, ox, dt, ow, dh, { fill: GREY, w: lw, seed: seed + 42 });
        if (dh > 30) { IB.box(ctx, ox + 24, dt + dh * 0.3, ow - 48, dh * 0.42, { fill: C.charcoal, w: lw * 0.7, seed: seed + 43 }); IB.tube(ctx, [[ox + 20, dt + 12], [ox + ow - 20, dt + 12]], { w: 7, edge: lw * 0.6, fill: C.paper, seed: seed + 44 }); }
      }
      if (fold > 0.05) { const lip = oh * Math.sin(fold * PI * 0.5) * 0.22; IB.ink(ctx, [[ox, oy + oh], [ox + ow, oy + oh], [ox + ow + 10, oy + oh + lip], [ox - 10, oy + oh + lip]], { closed: true, smooth: false, fill: GREY, w: lw, seed: seed + 45 }); }   // the door folded down toward us
      IB.box(ctx, x0 - 12, top, w + 24, 16, { fill: C.paper, w: lw, seed: seed + 46 });
      [[hx - 44, 0], [hx + 44, 1]].forEach(([bx, i]) => IB.ink(ctx, IB.ellipse(bx, top - 2, 30, 4, 12), { closed: true, fill: C.ink, w: 0, seed: seed + 47 + i }));
      [hx - 50, hx - 20, hx + 20, hx + 50].forEach((kx, i) => IB.oval(ctx, kx, top + 21, 4, 4, { fill: C.ink, w: 0, n: 6, seed: seed + 50 + i }));   // the knobs on the worktop's edge
      IB.shade(ctx, x0 - 10, floor - 18, w + 20, 18, { from: 'bottom', seed: seed + 55, alpha: 0.4 });
    }
    ctx.restore();
    return { top, hob: [hx - 44, top - 4], oven: [ox, oy, ow, oh] };
  };

  /* sashWindow(ctx, at, opts) — a sash window in the back wall, `at` = [its centre, the floor]: an opening w x h (280 x 380) whose bottom is `sill` px up (260); the lower sash slides up over the upper by open x h / 2 (move it on twos: a person heaves it). A paper frame, a sill, a glint on each pane. Returns { rail: [x0, x1, y] (the lower sash's bottom rail, where hands lift it), opening: [x, y, w, h] }. */
  /* sashRail(at, opts) — where IB.sashWindow with the same at and opts puts the lower sash's bottom rail, [x0, x1, y], without drawing: to put a pair of hands on it before the window is drawn. */
  IB.sashRail = ([cx, floor], o = {}) => {
    const { w = 280, h = 380, sill = 260, open = 0 } = o;
    return [cx - w / 2, cx + w / 2, floor - sill - clamp(open, 0, 1) * h * 0.46];
  };
  IB.sashWindow = (ctx, [cx, floor], o = {}) => {
    const { w = 280, h = 380, sill = 260, open = 0, lw = 3, seed = 4050 } = o, x0 = cx - w / 2, y1 = floor - sill, y0 = y1 - h, fr = 16, rise = y1 - IB.sashRail([cx, floor], o)[2];
    ctx.save();
    const sash = (sy, s) => {   // a sash h / 2 tall with its top at sy: a frame of 14 px round a pane
      IB.box(ctx, x0, sy, w, h / 2, { fill: C.paper, w: lw, seed: seed + s });
      IB.box(ctx, x0 + 14, sy + 14, w - 28, h / 2 - 28, { fill: C.bg, w: lw * 0.7, seed: seed + s + 1 });
      IB.seg(ctx, x0 + 40, sy + 70, x0 + 80, sy + 34, { w: 3, color: C.paper, seed: seed + s + 2 });
    };
    sash(y0, 0);
    if (rise > 2) IB.shade(ctx, x0 + 4, y1 - rise, w - 8, 18, { from: 'top', seed: seed + 3, alpha: 0.25 });
    sash(y0 + h / 2 - rise, 4);
    IB.box(ctx, x0 - fr, y0 - fr, w + 2 * fr, fr, { fill: C.paper, w: lw, seed: seed + 8 });
    IB.box(ctx, x0 - fr, y0, fr, h, { fill: C.paper, w: lw, seed: seed + 9 });
    IB.box(ctx, x0 + w, y0, fr, h, { fill: C.paper, w: lw, seed: seed + 10 });
    IB.box(ctx, x0 - fr - 12, y1, w + 2 * fr + 24, 14, { fill: C.paper, w: lw, seed: seed + 11 });
    IB.shade(ctx, x0 - fr - 8, y1 + 14, w + 2 * fr + 16, 20, { from: 'top', seed: seed + 12, alpha: 0.3 });
    ctx.restore();
    return { rail: [x0, x0 + w, y1 - rise], opening: [x0, y0, w, h] };
  };

  /* smokeAlarm(ctx, at, opts) — a smoke alarm on the ceiling: a short ceiling line (the set has no ceiling, so this stands for it, 260 px) and a round alarm hanging under it, `at` = the middle of the ceiling line; 84 wide. beep: its light is lit (yellow); with k it also throws IB.ringMarks either side (k 0 and 1 alternating on twos). s scales it. Returns the middle of its underside. */
  IB.smokeAlarm = (ctx, [x, y], o = {}) => {
    const { beep = false, k = 0, s = 1, lw = 3, seed = 4100 } = o;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const w = lw / s;
    IB.seg(ctx, -130, 0, 130, 0, { w: w * 0.9, seed });
    IB.ink(ctx, [[-42, 0], [42, 0], [38, 22], [-38, 22]], { closed: true, smooth: false, fill: C.paper, w, seed: seed + 1 });
    IB.ink(ctx, IB.ellipse(0, 22, 38, 7, 14), { closed: true, fill: C.paper, w: w * 0.9, seed: seed + 2 });
    [-24, -12, 0, 12, 24].forEach((vx, i) => IB.seg(ctx, vx, 8, vx, 16, { w: w * 0.6, seed: seed + 3 + i }));
    IB.oval(ctx, 26, 22, 5, 2.4, { fill: beep ? C.yellow : C.bg, w: w * 0.6, n: 8, seed: seed + 9 });
    if (beep) IB.ringMarks(ctx, [0, 18], { k, r: 66, gap: 15, span: 0.8, w: w * 0.9, seed: seed + 10 });
    ctx.restore();
    return [x, y + 26 * s];
  };

  /* fryPan(ctx, at, opts) — a frying pan seen from the front and a little above, `at` = the middle of its base (on a burner), 120 across at s 1, its handle out toward dir; tipped by rot about `at`. burnt 0..1 darkens what is in it from a yellow stir-fry to charcoal lumps. Returns the middle of its mouth (where smoke leaves). */
  IB.fryPan = (ctx, [x, y], o = {}) => {
    const { s = 1, dir = 1, rot = 0, burnt = 0, lw = 3, seed = 4150 } = o;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const w = lw / s, food = burnt > 0.6 ? C.charcoal : burnt > 0.25 ? C.mustard : C.yellow;
    IB.tube(ctx, [[dir * 58, -16], [dir * 130, -26]], { w: 12, edge: w, fill: C.ink, seed: seed + 1 });
    IB.ink(ctx, [[-60, -20], [60, -20], [48, 0], [-48, 0]], { closed: true, smooth: false, fill: C.charcoal, w, seed });
    IB.ink(ctx, IB.ellipse(0, -20, 60, 10, 14), { closed: true, fill: C.ink, w, seed: seed + 2 });
    [[-30, -23, 0], [-6, -26, 1], [18, -22, 2], [36, -25, 3], [-18, -19, 4]].forEach(([fx, fy, i]) => IB.oval(ctx, fx, fy, 11, 5.5, { fill: food, w: w * 0.7, n: 8, seed: seed + 4 + i }));
    ctx.restore();
    const c = Math.cos(rot), sn = Math.sin(rot);
    return [x + sn * 24 * s, y - c * 24 * s];
  };

  /* serveTray(ctx, grip, opts) — a round serving tray seen face-on, held by its rim at `grip` (the hand), its centre r px (70) from the grip along angle a (rad; -PI / 2 holds it straight up over the hand). Turn a between drawings to fan with it. A paper disc with a raised rim. */
  IB.serveTray = (ctx, [x, y], o = {}) => {
    const { r = 70, a = -PI / 2, lw = 3, seed = 4200 } = o, c = [x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9];
    ctx.save();
    IB.oval(ctx, c[0], c[1], r, r, { fill: GREY, w: lw, n: 18, seed });
    IB.oval(ctx, c[0], c[1], r - 10, r - 10, { fill: C.paper, w: lw * 0.6, n: 18, seed: seed + 1 });
    ctx.restore();
  };

  /* takeawayBag(ctx, at, opts) — a paper takeaway bag standing on `at` (the middle of its base), 80 x 100 at s 1: folded side gussets, two twisted handles and on its front a round placeholder mark (a bowl with chopsticks, never a name). rot tips it about its base. */
  IB.takeawayBag = (ctx, [x, y], o = {}) => {
    const { s = 1, rot = 0, lw = 2.6, seed = 4250 } = o;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const w = lw / s;
    [[-22, 0], [22, 1]].forEach(([hx, i]) => IB.ink(ctx, IB.ellipse(hx, -100, 12, 18, 9, PI, 2 * PI), { w: w * 1.2, seed: seed + i }));
    IB.ink(ctx, [[-40, 0], [40, 0], [38, -100], [-38, -100]], { closed: true, smooth: false, fill: C.paper, w, seed: seed + 2 });
    IB.seg(ctx, -30, -4, -30, -96, { w: w * 0.5, seed: seed + 3 }); IB.seg(ctx, 30, -4, 30, -96, { w: w * 0.5, seed: seed + 4 });
    IB.oval(ctx, 0, -52, 20, 20, { fill: C.paper, w: w * 0.8, n: 12, seed: seed + 5 });
    IB.ink(ctx, IB.ellipse(0, -52, 12, 9, 10, 0, PI), { w: w * 0.9, seed: seed + 6 });
    IB.seg(ctx, -12, -52, 12, -52, { w: w * 0.9, seed: seed + 7 });
    IB.seg(ctx, 2, -56, 14, -70, { w: w * 0.7, seed: seed + 8 }); IB.seg(ctx, 7, -55, 18, -66, { w: w * 0.7, seed: seed + 9 });
    ctx.restore();
  };

  /* takeawayBox(ctx, at, opts) — a folded paper noodle box standing on `at` (its base's middle), 56 x 58 at s 1, with a wire handle; open: its top flaps up and a heap of yellow noodles in it. rot tips it about its base. */
  IB.takeawayBox = (ctx, [x, y], o = {}) => {
    const { s = 1, rot = 0, open = false, lw = 2.6, seed = 4280 } = o;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const w = lw / s;
    if (!open) IB.ink(ctx, IB.ellipse(0, -58, 20, 18, 8, PI, 2 * PI), { w: w * 0.7, seed });
    if (open) { IB.ink(ctx, [[-26, -58], [-36, -80], [-14, -76]], { closed: true, smooth: false, fill: C.paper, w, seed: seed + 1 }); IB.ink(ctx, [[26, -58], [36, -80], [14, -76]], { closed: true, smooth: false, fill: C.paper, w, seed: seed + 2 }); IB.ink(ctx, [[-22, -56], [-14, -68], [-2, -62], [8, -70], [20, -58]], { closed: true, fill: C.yellow, w: w * 0.8, seed: seed + 3 }); }
    IB.ink(ctx, [[-20, 0], [20, 0], [28, -58], [-28, -58]], { closed: true, smooth: false, fill: C.paper, w, seed: seed + 4 });
    IB.ink(ctx, [[-28, -58], [-16, -50], [0, -58], [16, -50], [28, -58]], { w: w * 0.7, smooth: false, seed: seed + 5 });
    ctx.restore();
  };

  /* dinnerPlate(ctx, at, opts) — a dinner plate standing on `at` on a table, 110 across at s 1, seen from a little above; food 'noodles' (a yellow heap with a few lines), 'greens' (mint leaves), or none. */
  IB.dinnerPlate = (ctx, [x, y], o = {}) => {
    const { s = 1, food = null, lw = 2.6, seed = 4300 } = o;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const w = lw / s;
    IB.ink(ctx, [[-34, 0], [34, 0], [55, -8], [-55, -8]], { closed: true, fill: C.paper, w, seed });
    IB.ink(ctx, IB.ellipse(0, -8, 55, 6, 14), { closed: true, fill: C.paper, w: w * 0.8, seed: seed + 1 });
    if (food === 'noodles') { IB.ink(ctx, [[-34, -9], [-26, -24], [-8, -30], [12, -28], [28, -20], [34, -9]], { closed: true, fill: C.yellow, w, seed: seed + 2 }); [-16, 0, 14].forEach((fx, i) => IB.ink(ctx, [[fx - 8, -14], [fx, -24], [fx + 8, -16]], { w: w * 0.6, seed: seed + 3 + i })); }
    if (food === 'greens') [[-18, 0], [4, 1], [22, 2]].forEach(([fx, i]) => IB.ink(ctx, [[fx - 12, -10], [fx, -22], [fx + 12, -12], [fx, -8]], { closed: true, fill: C.mint, w: w * 0.8, seed: seed + 6 + i }));
    ctx.restore();
  };

  /* diningChairSide(ctx, x, floor, h, dir, opts) — a plain wooden dining chair seen from the side for a sitter of height h whose hip is at x facing dir (IB.friend.POSE.chair: the seat's top 0.31 h up): a seat slab, a straight back with one rail on the side away from dir, two legs and a stretcher. Draw it before the sitter. fill (paper), lw, seed. */
  IB.diningChairSide = (ctx, x, floor, h, dir = 1, o = {}) => {
    const { fill = C.paper, seat = 0.31, lw = 3, seed = 4330 } = o, k = (dx) => x + dx * h * dir, sy = floor - seat * h;
    ctx.save();
    [[-0.12, 0], [0.14, 1]].forEach(([dx, i]) => IB.box(ctx, k(dx) - 4, sy + 8, 8, floor - sy - 8, { fill, w: lw * 0.75, seed: seed + i }));
    IB.seg(ctx, k(-0.12), floor - 0.1 * h, k(0.14), floor - 0.1 * h, { w: lw * 0.7, seed: seed + 2 });
    IB.ink(ctx, [[k(-0.15), sy + 8], [k(-0.16), sy - 0.38 * h], [k(-0.12), sy - 0.38 * h], [k(-0.11), sy + 8]], { closed: true, smooth: false, fill, w: lw * 0.85, seed: seed + 3 });   // the back post
    IB.ink(ctx, [[k(-0.155), sy - 0.34 * h], [k(-0.06), sy - 0.34 * h], [k(-0.06), sy - 0.27 * h], [k(-0.15), sy - 0.27 * h]], { closed: true, smooth: false, fill, w: lw * 0.75, seed: seed + 4 });   // the top rail
    IB.box(ctx, Math.min(k(-0.16), k(0.17)), sy, Math.abs(k(0.17) - k(-0.16)), 9, { fill, w: lw, seed: seed + 5 });
    IB.shade(ctx, Math.min(k(-0.15), k(0.15)), floor - 10, 0.3 * h, 10, { from: 'bottom', seed: seed + 6, alpha: 0.35 });
    ctx.restore();
  };

  /* waterGlass(ctx, at, opts) — a tumbler of water, `at` = the middle of its base, 26 x 38 at s 1, the water `level` (0..1, 0.7) in sky; tipped by rot about its base (held at a lip: put `at` 12 s px below the hand). Returns its rim's middle. */
  IB.waterGlass = (ctx, [x, y], o = {}) => {
    const { s = 1, rot = 0, level = 0.7, lw = 2.2, seed = 4340 } = o;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const w = lw / s, wy = -38 * level;
    if (level > 0) IB.ink(ctx, [[-11, 0], [11, 0], [12.5 + 0 * wy, wy], [-12.5, wy]], { closed: true, smooth: false, fill: C.sky, w: 0, seed });
    IB.ink(ctx, [[-11, 0], [11, 0], [14, -38], [-14, -38]], { closed: true, smooth: false, w, seed: seed + 1 });
    IB.seg(ctx, -6, -30, -5, -10, { w: w * 1.2, color: C.paper, seed: seed + 2 });
    ctx.restore();
    const c = Math.cos(rot), sn = Math.sin(rot);
    return [x + sn * 38 * s, y - c * 38 * s];
  };

  /* diningTable(ctx, at, opts) — a dining table seen from the front, `at` = [its centre, the floor], w long (560) with its top face's back edge h px up (150: a 340 px friend's IB.friend.POSE.chair hands rest on it) and `depth` deep (22), a slab and four legs (the back pair shorter, set in), graphite under. A cloth: a paper runner along its middle. Returns { top: y where things stand }. */
  IB.diningTable = (ctx, [cx, floor], o = {}) => {
    const { w = 560, h = 150, depth = 22, lw = 3, seed = 4350 } = o, x0 = cx - w / 2, back = floor - h, front = back + depth;
    ctx.save();
    [[x0 + 50, 0], [x0 + w - 50, 1]].forEach(([x, i]) => IB.box(ctx, x - 6, back + 16, 12, floor - 12 - back - 16, { fill: C.bg, w: lw * 0.7, seed: seed + i }));
    [[x0 + 22, 2], [x0 + w - 22, 3]].forEach(([x, i]) => IB.box(ctx, x - 8, front + 14, 16, floor - front - 14, { fill: C.paper, w: lw * 0.8, seed: seed + i }));
    IB.shade(ctx, x0 + 12, front + 14, w - 24, 26, { from: 'top', seed: seed + 4, alpha: 0.4 });
    IB.ink(ctx, [[x0 + 14, back], [x0 + w - 14, back], [x0 + w, front], [x0, front]], { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 5 });
    IB.box(ctx, x0, front, w, 14, { fill: C.bg, w: lw, seed: seed + 6 });
    IB.shade(ctx, x0 - 8, floor - 14, w + 16, 14, { from: 'bottom', seed: seed + 7, alpha: 0.35 });
    ctx.restore();
    return { top: back + depth * 0.5 };
  };

  /* groceryBag(ctx, at, opts) — a paper grocery bag held against the body or standing, `at` = the middle of its base, 90 x 120 at s 1, a long loaf and a bunch of leek leaves (mint tips) out of the top; rot tips it about its base; spill true leaves the top empty (what was in it is flying: IB.grocery). fill (paper) and tips (mint) colour it: both C.ink for a silhouette against a lit doorway. */
  IB.groceryBag = (ctx, [x, y], o = {}) => {
    const { s = 1, rot = 0, spill = false, fill = C.paper, tips = C.mint, lw = 2.6, seed = 4400 } = o;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const w = lw / s;
    if (!spill) {
      IB.ink(ctx, [[8, -110], [22, -168], [34, -164], [24, -108]], { closed: true, fill, w, seed });
      [[22, -152], [26, -136], [24, -122]].forEach(([px, py], i) => IB.seg(ctx, px - 4, py, px + 5, py + 4, { w: w * 0.6, seed: seed + 1 + i }));
      [[-0.3, -26], [-0.1, -10], [0.15, -18]].forEach(([a, dx], i) => { const b = [dx, -112], t = [dx + Math.sin(a) * 70, -112 - Math.cos(a) * 70]; IB.ink(ctx, [b, [lerp(b[0], t[0], 0.5) + 6, lerp(b[1], t[1], 0.5)], t, [lerp(b[0], t[0], 0.5) - 5, lerp(b[1], t[1], 0.5)]], { closed: true, fill: tips, w: w * 0.8, seed: seed + 5 + i }); });
    }
    IB.ink(ctx, [[-44, 0], [44, 0], [46, -120], [-46, -120]], { closed: true, smooth: false, fill, w, seed: seed + 10 });
    IB.ink(ctx, [[-46, -120], [-40, -110], [-30, -120], [-20, -110], [-10, -120], [0, -110], [10, -120], [20, -110], [30, -120], [40, -110], [46, -120]], { w: w * 0.6, smooth: false, seed: seed + 11 });
    IB.seg(ctx, -36, -6, -36, -108, { w: w * 0.5, seed: seed + 12 });
    ctx.restore();
  };

  /* grocery(ctx, kind, at, opts) — one thing out of a grocery bag, centred on `at`, turned by rot (for groceries flying out on twos): 'lemon' (yellow), 'apple' (mint), 'loaf' (a long paper loaf with slashes), 'can' (a paper tin with a band), 'eggs' (a half-dozen box). s scales it. */
  IB.grocery = (ctx, kind, [x, y], o = {}) => {
    const { s = 1, rot = 0, lw = 2.6, seed = 4450 } = o;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const w = lw / s;
    if (kind === 'lemon') { IB.ink(ctx, [[-20, 0], [-14, -11], [0, -14], [14, -11], [22, 0], [14, 11], [0, 14], [-14, 11]], { closed: true, fill: C.yellow, w, seed }); }
    else if (kind === 'apple') { IB.ink(ctx, [[0, -12], [12, -16], [20, -4], [16, 12], [0, 16], [-16, 12], [-20, -4], [-12, -16]], { closed: true, fill: C.mint, w, seed }); IB.seg(ctx, 0, -12, 3, -22, { w: w * 0.9, seed: seed + 1 }); }
    else if (kind === 'loaf') { IB.ink(ctx, [[-60, 4], [-56, -10], [0, -14], [56, -10], [62, 2], [56, 10], [0, 12], [-56, 10]], { closed: true, fill: C.paper, w, seed }); [-30, -8, 14, 36].forEach((sx, i) => IB.seg(ctx, sx - 6, 6, sx + 6, -8, { w: w * 0.7, seed: seed + 2 + i })); }
    else if (kind === 'can') { IB.box(ctx, -16, -22, 32, 44, { fill: C.paper, w, seed }); IB.box(ctx, -16, -8, 32, 16, { fill: C.bg, w: w * 0.7, seed: seed + 1 }); }
    else if (kind === 'eggs') { IB.ink(ctx, [[-36, -10], [36, -10], [32, 12], [-32, 12]], { closed: true, smooth: false, fill: C.paper, w, seed }); [-22, 0, 22].forEach((ex, i) => IB.ink(ctx, IB.ellipse(ex, -10, 10, 7, 9, PI, 2 * PI), { w: w * 0.7, seed: seed + 3 + i })); }
    ctx.restore();
  };
})(window);
