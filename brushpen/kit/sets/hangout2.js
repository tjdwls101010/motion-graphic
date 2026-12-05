/* sets/hangout2.js — more of the sitcom family's world (sets/hangout.js has the café and the flat), designed for this repository and like no show's set or props: the things of a game night in the flat (a sand timer, a deck of picture cards, a teapot), a corner laundromat (coin-op washers and dryers whose doors open on their load, the view from inside a drum, a basket, a shirt, a towel, a clock) and a flat roof for a picnic (its parapet with the city beyond and vents, string lights, a blanket, a basket). Same rules as hangout.js: walls are never filled, only where they meet; big pieces come in layers so people stand between them; paper-white and grey in a brush-pen outline, graphite where things meet, colour in one or two small places. Sizes are set for friends 304-385 px tall (cast/friends6.js). New, not measured. Needs ink.js; adds to the global IB. */
(function (g) {
  const MG = g.MG, IB = g.IB, C = IB.C, PI = Math.PI;
  const { lerp, clamp } = MG;
  const GREY = '#d4d4d4', DARKGREY = '#9a9a9a';

  /* ---------- game night ---------- */
  // the half width of a sand timer's glass at |y| px from its waist (s 1): narrow at the waist, round in the bulb, a little in again at the plate
  const GLASS = [[0, 2.5], [3, 3.6], [7, 8], [11, 12], [15, 14], [19, 14.4], [23, 13.4], [27, 11]];
  const glassW = (y) => { const a = Math.min(27, Math.abs(y)); let i = 0; while (i < GLASS.length - 2 && GLASS[i + 1][0] < a) i++; const [y0, w0] = GLASS[i], [y1, w1] = GLASS[i + 1]; return lerp(w0, w1, clamp((a - y0) / (y1 - y0), 0, 1)); };
  /* sandTimer(ctx, at, opts) — a sand timer standing on `at` (the middle of its base on a table), 44 x 66 at s 1 (a game's one-minute timer beside a 330 px friend): a paper plate top and bottom joined by two thin posts, two glass bulbs meeting at a narrow waist with a glint each, and mustard sand. sand 0..1 is the share still in the upper bulb, lying at its bottom with a dip over the waist; the rest is a heap in the lower bulb, peaked under the waist. While 0 < sand < 1 a thread of sand falls from the waist to the heap's top; k (0, 1) is its drawing (alternate on twos: two grains beside it change places). rot turns the whole timer about its middle (a flip: 0 to PI over two drawings on twos, the sand drawn where it was in the timer's own frame); a timer turned to PI is upright again with its bulbs swapped, so pass the sand of the bulb now on top. s scales it; lw. Returns its middle. */
  IB.sandTimer = (ctx, [x, y], o = {}) => {
    const { sand = 1, rot = 0, k = 0, s = 1, lw = 2.4, seed = 4500 } = o, w = lw / s, u = clamp(sand, 0, 1);
    const mid = [x, y - 33 * s];
    ctx.save(); ctx.translate(mid[0], mid[1]); ctx.rotate(rot); ctx.scale(s, s);
    // the glass and the sand in it
    const side = (sg) => { const pts = []; for (let yy = -27; yy <= 27; yy += 3) pts.push([sg * glassW(yy), yy]); return pts; };
    const glass = [...side(-1), ...side(1).reverse()];
    IB.ink(ctx, glass, { closed: true, fill: C.paper, w: 0, seed });
    const top = 3 + 22 * u, heap = 3 + 20 * (1 - u);
    if (u > 0.02) {   // the upper bulb's sand: from its level down into the waist, the surface dipping over the hole
      const pts = [[-glassW(-top), -top]];
      for (let yy = -top + 3; yy <= -1; yy += 3) pts.push([-glassW(yy), yy]);
      pts.push([0, -1]);
      for (let yy = -1; yy >= -top + 3; yy -= 3) pts.push([glassW(yy), yy]);
      pts.push([glassW(-top), -top], [glassW(-top) * 0.4, -top + Math.min(3, top * 0.2)], [-glassW(-top) * 0.4, -top + Math.min(3, top * 0.2)]);
      IB.ink(ctx, pts, { closed: true, smooth: false, fill: C.mustard, w: w * 0.5, seed: seed + 1 });
    }
    if (u < 0.98) {   // the heap: a cone from the bottom plate, peaked under the waist
      const base = 26, foot = base - heap * 0.35, pts = [];
      for (let yy = base; yy >= foot; yy -= 3) pts.push([-glassW(yy), yy]);
      pts.push([-glassW(foot), foot], [0, base - heap], [glassW(foot), foot]);
      for (let yy = foot; yy <= base; yy += 3) pts.push([glassW(yy), yy]);
      IB.ink(ctx, pts, { closed: true, smooth: false, fill: C.mustard, w: w * 0.5, seed: seed + 2 });
      if (u > 0.02) {   // the falling thread and two grains beside it
        IB.seg(ctx, 0, 0, 0, base - heap, { w: w * 0.7, color: C.mustard, seed: seed + 3, grain: 0 });
        [[1.6, 0.3], [-1.4, 0.65]].forEach(([dx, f], i) => IB.oval(ctx, dx * (k ? -1 : 1), (base - heap) * (k ? 1 - f : f), 0.9, 0.9, { fill: C.mustard, w: 0, n: 5, seed: seed + 4 + i }));
      }
    }
    IB.ink(ctx, glass, { closed: true, w: w * 0.8, seed: seed + 5 });
    IB.seg(ctx, -9, -20, -6, -10, { w: w * 0.9, color: C.paper, seed: seed + 6, grain: 0 });   // a glint on each bulb
    IB.seg(ctx, -9, 12, -7, 20, { w: w * 0.9, color: C.paper, seed: seed + 7, grain: 0 });
    // the frame: two posts and the plates
    [-19, 19].forEach((px, i) => IB.seg(ctx, px, -28, px, 28, { w: w * 1.1, seed: seed + 8 + i }));
    [-1, 1].forEach((sg, i) => IB.box(ctx, -22, sg > 0 ? 27 : -33, 44, 6, { fill: C.paper, w: w * 0.9, seed: seed + 10 + i }));
    ctx.restore();
    return mid;
  };

  // a teapot's outline in its own units (base at the origin, spout toward +x, 64 wide x 46 tall at s 1), shared by the teapot and the doodle on a picture card
  const POT = {
    body: [[-22, 0], [22, 0], [28, -10], [27, -24], [18, -34], [0, -37], [-18, -34], [-27, -24], [-28, -10]],
    spout: [[24, -10], [34, -16], [40, -30], [45, -33], [43, -28], [36, -11], [27, -5]],
    handle: IB.ellipse(-30, -20, 9, 12, 10, PI * 0.5, PI * 1.5),
    lid: [[-14, -34], [-10, -40], [10, -40], [14, -34]],
    knob: [0, -43],
  };
  /* charadeCard(ctx, at, opts) — one picture card of a party guessing game, centred on `at`, 46 x 64 at s 1, turned by rot: a paper card with cut corners and an inner border; face 'teapot' has a teapot with three curls of steam drawn in a few ink lines (what the mimer must act out: a picture, never a word), 'back' a ring of short hatch lines round a small ink diamond. lw is the outline width on stage. */
  IB.charadeCard = (ctx, [x, y], o = {}) => {
    const { face = 'back', rot = 0, s = 1, lw = 2.2, seed = 4530 } = o, w = lw / s;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    IB.ink(ctx, [[-19, -32], [19, -32], [23, -28], [23, 28], [19, 32], [-19, 32], [-23, 28], [-23, -28]], { closed: true, smooth: false, fill: C.paper, w, seed });
    IB.ink(ctx, [[-17, -26], [17, -26], [17, 26], [-17, 26]], { closed: true, smooth: false, w: w * 0.45, seed: seed + 1 });
    if (face === 'teapot') {
      ctx.save(); ctx.translate(-2, 14); ctx.scale(0.42, 0.42);
      const ww = w * 1.6;
      IB.ink(ctx, POT.handle, { w: ww, seed: seed + 2 }); IB.ink(ctx, POT.spout, { closed: true, w: ww, seed: seed + 3 }); IB.ink(ctx, POT.body, { closed: true, w: ww, seed: seed + 4 }); IB.ink(ctx, POT.lid, { w: ww, seed: seed + 5 });
      IB.oval(ctx, POT.knob[0], POT.knob[1], 4, 3.5, { w: ww * 0.8, n: 7, seed: seed + 6 });
      [[-14, -52], [0, -60], [14, -52]].forEach(([a, b], i) => IB.ink(ctx, [[a, b], [a + 6, b - 8], [a, b - 16], [a + 6, b - 24]], { w: ww * 0.7, seed: seed + 7 + i }));   // steam over the lid
      ctx.restore();
    } else {
      IB.ink(ctx, [[0, -9], [7, 0], [0, 9], [-7, 0]], { closed: true, smooth: false, fill: C.ink, w: 0, seed: seed + 2 });
      for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2; IB.seg(ctx, Math.cos(a) * 12, Math.sin(a) * 15.6, Math.cos(a) * 17, Math.sin(a) * 22, { w: w * 0.5, seed: seed + 3 + i }); }
    }
    ctx.restore();
  };
  /* cardDeck(ctx, at, opts) — a stack of n picture cards (12) lying on a table, `at` = the middle of its front edge's bottom, seen from a little above: n thin edges stacked into a paper block 50 wide, its top face a parallelogram 12 deep with the back's diamond on it, graphite under the stack. */
  IB.cardDeck = (ctx, [x, y], o = {}) => {
    const { n = 12, lw = 2.2, seed = 4560 } = o, th = Math.max(2, n * 0.6);
    ctx.save();
    IB.ink(ctx, [[x - 25, y], [x + 25, y], [x + 25, y - th], [x - 25, y - th]], { closed: true, smooth: false, fill: C.paper, w: lw * 0.8, seed });
    for (let i = 1; i < 3 && th > 4; i++) IB.seg(ctx, x - 24, y - (th * i) / 3, x + 24, y - (th * i) / 3, { w: lw * 0.35, seed: seed + i });
    IB.ink(ctx, [[x - 25, y - th], [x + 25, y - th], [x + 29, y - th - 12], [x - 21, y - th - 12]], { closed: true, smooth: false, fill: C.paper, w: lw * 0.8, seed: seed + 3 });
    IB.ink(ctx, [[x + 2, y - th - 9.5], [x + 8, y - th - 6], [x + 2, y - th - 2.5], [x - 4, y - th - 6]], { closed: true, smooth: false, fill: C.ink, w: 0, seed: seed + 4 });
    IB.shade(ctx, x - 28, y - 4, 60, 8, { from: 'bottom', seed: seed + 5, alpha: 0.4 });
    ctx.restore();
  };
  // where a hand holds a teapot's handle, in its own units
  const POT_GRIP = [-31, -20];
  /* teapotAt(grip, opts) — where IB.teapot with the same s, dir and rot must stand (its `at`) so its handle is in a hand at `grip`, tipped by rot about that hand: for a teapot carried, lifted or poured. */
  IB.teapotAt = ([gx, gy], o = {}) => {
    const { s = 1, dir = 1, rot = 0 } = o, lx = POT_GRIP[0] * s * dir, ly = POT_GRIP[1] * s, c = Math.cos(rot), sn = Math.sin(rot);
    return [gx - (c * lx - sn * ly), gy - (sn * lx + c * ly)];
  };
  /* teapot(ctx, at, opts) — a round paper teapot standing on `at` (the middle of its base), 64 x 46 at s 1 (for a friend about 330 px tall), spout toward dir and a loop handle on the other side, a lid with a charcoal knob, a band round its belly; rot tips it about its base (to hold or pour it by the handle use IB.teapotAt for `at`). pour [x, y] draws a thin stream of tea (mustard) from the spout's lip falling to that point. Returns the spout's lip. */
  IB.teapot = (ctx, [x, y], o = {}) => {
    const { s = 1, dir = 1, rot = 0, pour = null, lw = 2.4, seed = 4580 } = o, w = lw / s, c = Math.cos(rot), sn = Math.sin(rot);
    const lip = [x + (c * 45 * dir + sn * 33) * s, y + (sn * 45 * dir - c * 33) * s];
    if (pour) IB.tube(ctx, [lip, [lerp(lip[0], pour[0], 0.3) + dir * 4, lerp(lip[1], pour[1], 0.3)], pour], { w: 4.5, edge: 1.4, fill: C.mustard, seed: seed + 20 });
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * dir, s);
    IB.ink(ctx, POT.handle, { w: w * 2.4, seed });
    IB.ink(ctx, POT.spout, { closed: true, fill: C.paper, w, seed: seed + 1 });
    IB.ink(ctx, POT.body, { closed: true, fill: C.paper, w, seed: seed + 2 });
    IB.ink(ctx, [[-27.5, -17], [0, -15], [27.5, -17]], { w: w * 0.6, seed: seed + 3 });   // the band
    IB.ink(ctx, POT.lid.concat([[10, -36], [-10, -36]]), { closed: true, fill: C.paper, w: w * 0.85, seed: seed + 4 });
    IB.oval(ctx, POT.knob[0], POT.knob[1], 4.5, 4, { fill: C.charcoal, w: w * 0.7, n: 7, seed: seed + 5 });
    IB.seg(ctx, -16, -28, -8, -32, { w: w * 1.2, color: C.bg, seed: seed + 6, grain: 0 });   // a glint
    IB.shade(ctx, -22, -8, 44, 8, { from: 'bottom', seed: seed + 7, alpha: 0.3 });
    ctx.restore();
    return lip;
  };

  /* ---------- the laundromat ---------- */
  // a heap of laundry as lumps, one per colour, inside a circle of radius r centred on [x, y]: they lie at the bottom (tumble 0) or are carried round by a turning drum (tumble = the drum's angle; machine time, on ones). Lumps of shirt show a collar tick, a towel a stripe.
  const lumps = (ctx, [x, y], r, colors, o = {}) => {
    const { tumble = null, lw = 2.4, seed = 4700 } = o, n = colors.length;
    colors.forEach((col, i) => {
      const a = tumble == null ? PI / 2 + (i - (n - 1) / 2) * 0.42 : tumble + (i / n) * PI * 1.3 + 0.6 * Math.sin(tumble * 0.7 + i);
      const d = tumble == null ? r * (0.62 - 0.12 * (i % 2)) : r * (0.42 + 0.18 * ((i * 7) % 3) / 2), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d + (tumble == null ? 0 : 0);
      const rx = r * 0.36, ry = r * 0.24, rot = a + PI / 2;
      ctx.save(); ctx.translate(px, py); ctx.rotate(rot);
      IB.ink(ctx, [[-rx, ry * 0.3], [-rx * 0.7, -ry], [-rx * 0.1, -ry * 0.7], [rx * 0.5, -ry * 1.05], [rx, -ry * 0.2], [rx * 0.85, ry * 0.8], [0, ry], [-rx * 0.6, ry * 0.9]], { closed: true, fill: col, w: lw, seed: seed + i * 3 });
      if (i % 2) IB.seg(ctx, -rx * 0.5, -ry * 0.1, rx * 0.5, ry * 0.2, { w: lw * 0.6, seed: seed + i * 3 + 1 });
      else IB.ink(ctx, [[-rx * 0.2, -ry * 0.6], [0, -ry * 0.1], [rx * 0.2, -ry * 0.6]], { w: lw * 0.7, seed: seed + i * 3 + 2 });
      ctx.restore();
    });
  };
  /* laundromatMachine(ctx, at, opts) — a coin-op front-loader seen straight on, `at` = [its centre, the floor]: a paper cabinet w x h (180 x 200; a washer's top at the hip of a 340 px friend, so one can sit on it) on a charcoal plinth, a control strip with a coin slot, a dial and two buttons (never words), and a round door r (52; a dryer's is 66) with a grey ring and glass. kind 'washer' or 'dryer' (the dryer is the taller, squarer unit with a lint flap under the door; stack one on another by standing the upper on the lower's top). door 0..1 swings the door open toward us about its left hinge (it narrows to an edge, then shows its back a little past 0.9: move it on twos, a person pulls it); open, the drum shows inside: grey steel with perforations and the load heaped at its bottom. load is a list of colours, one lump each (a white shirt is C.paper, a lavender towel C.lavender); behind closed glass they lie in a heap, or with tumble (the drum's angle, on ones) are carried round. Returns { door: [x, y, r] (the door's centre and radius), top (y of its top), hinge: x }. */
  IB.laundromatMachine = (ctx, [cx, floor], o = {}) => {
    const { kind = 'washer', w = kind === 'dryer' ? 220 : 180, h = kind === 'dryer' ? 210 : 200, r = kind === 'dryer' ? 66 : 52, door = 0, load = [], tumble = null, lw = 3, seed = 4600 } = o;
    const x0 = cx - w / 2, top = floor - h, dy = top + 34 + r + (kind === 'dryer' ? 10 : 16), hinge = cx - r - 8;
    ctx.save();
    IB.box(ctx, x0 + 6, floor - 12, w - 12, 12, { fill: C.charcoal, w: lw * 0.8, seed });
    IB.box(ctx, x0, top, w, h - 12, { fill: C.paper, w: lw, seed: seed + 1 });
    IB.seg(ctx, x0 + 4, top + 30, x0 + w - 4, top + 30, { w: lw * 0.6, seed: seed + 2 });
    IB.box(ctx, x0 + 16, top + 9, 26, 12, { fill: C.charcoal, w: lw * 0.6, seed: seed + 3 });   // the coin slot
    IB.oval(ctx, x0 + w - 34, top + 15, 9, 9, { fill: GREY, w: lw * 0.6, n: 9, seed: seed + 4 });   // the dial
    IB.seg(ctx, x0 + w - 34, top + 15, x0 + w - 30, top + 9, { w: lw * 0.6, seed: seed + 5 });
    [0, 1].forEach((i) => IB.oval(ctx, x0 + 64 + i * 22, top + 15, 5, 5, { fill: C.bg, w: lw * 0.5, n: 7, seed: seed + 6 + i }));
    if (kind === 'dryer') IB.box(ctx, cx - 30, floor - 40, 60, 14, { w: lw * 0.6, seed: seed + 8 });   // the lint flap
    else { IB.box(ctx, x0 + 14, top + 38, 44, 16, { w: lw * 0.6, seed: seed + 8 }); IB.seg(ctx, x0 + 26, top + 46, x0 + 46, top + 46, { w: lw * 0.6, seed: seed + 9 }); }   // the soap drawer
    // the door's opening: a grey ring set in the cabinet
    IB.oval(ctx, cx, dy, r + 8, r + 8, { fill: GREY, w: lw, n: 18, seed: seed + 10 });
    const u = clamp(door, 0, 1);
    if (u > 0.02) {   // open: the drum inside, its perforations, the load in a heap at its bottom
      IB.oval(ctx, cx, dy, r - 2, r - 2, { fill: DARKGREY, w: lw * 0.8, n: 18, seed: seed + 11 });
      IB.oval(ctx, cx + 4, dy - 4, r * 0.62, r * 0.62, { fill: GREY, w: lw * 0.5, n: 16, seed: seed + 12 });
      for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2; IB.oval(ctx, cx + 4 + Math.cos(a) * r * 0.44, dy - 4 + Math.sin(a) * r * 0.44, 2.2, 2.2, { fill: C.ink, w: 0, n: 5, seed: seed + 13 + i }); }
      if (load.length) lumps(ctx, [cx, dy + r * 0.12], r * 0.95, load, { lw: lw * 0.8, seed: seed + 30 });
      // the door, swung out toward us about its hinge: its face narrows by the cosine; past 0.9 its back shows
      const th = u * PI * 0.55, hw = r * Math.abs(Math.cos(th)) + 4, dx = hinge + r * Math.cos(th) * (Math.cos(th) >= 0 ? 1 : 1);
      IB.ink(ctx, IB.ellipse(dx - 6 * Math.sin(th), dy, hw + 4, r + 10, 16), { closed: true, fill: GREY, w: lw, seed: seed + 14 });
      IB.ink(ctx, IB.ellipse(dx - 6 * Math.sin(th), dy, Math.max(2, hw - 6), r - 2, 16), { closed: true, fill: C.bg, w: lw * 0.7, seed: seed + 15 });
      if (hw > 20) IB.seg(ctx, dx - hw * 0.5, dy - r * 0.5, dx - hw * 0.1, dy - r * 0.75, { w: lw, color: C.paper, seed: seed + 16, grain: 0 });
    } else {   // shut: the load behind the glass, then the glass with a glint
      IB.oval(ctx, cx, dy, r - 2, r - 2, { fill: C.bg, w: lw * 0.8, n: 18, seed: seed + 11 });
      if (load.length) { ctx.save(); IB.clipRect(ctx, [cx - r, dy - r, 2 * r, 2 * r]); lumps(ctx, [cx, dy], r * 0.9, load, { tumble, lw: lw * 0.8, seed: seed + 30 }); ctx.restore(); }
      IB.oval(ctx, cx, dy, r - 2, r - 2, { w: lw * 0.8, n: 18, seed: seed + 17 });
      IB.seg(ctx, cx - r * 0.55, dy - r * 0.2, cx - r * 0.2, dy - r * 0.6, { w: lw * 1.2, color: C.paper, seed: seed + 18, grain: 0 });
      IB.box(ctx, cx + r + 2, dy - 12, 8, 24, { fill: C.charcoal, w: lw * 0.5, seed: seed + 19 });   // the handle
    }
    IB.shade(ctx, x0 - 6, floor - 14, w + 12, 14, { from: 'bottom', seed: seed + 20, alpha: 0.4 });
    ctx.restore();
    return { door: [cx, dy, r], top, hinge };
  };

  /* drumView(ctx, at, r, opts) — the view from inside a front-loader looking out through its door, for a camera put in the drum: everything outside a circle of radius r round `at` (stage px; put the camera's centre there and draw it last) is the drum's grey steel with rows of perforations and a charcoal rubber gasket round the hole, out to `far` px (2200). rot turns the drum (pass minus the camera's tilt and the drum holds still on screen while the room turns). load (colours) lies heaped at the bottom of the hole, in the foreground; with tumble (an angle, on ones) it is carried round instead. glass 0..1 is the door shutting over the hole from its hinge on the left (0 open, 1 shut: the glass a ring with two glints, so the room still shows through). */
  IB.drumView = (ctx, [x, y], r, o = {}) => {
    const { rot = 0, load = [], tumble = null, glass = 0, far = 2200, lw = 3, seed = 4800 } = o;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = GREY; ctx.beginPath(); ctx.rect(-far, -far, 2 * far, 2 * far); ctx.moveTo(r, 0); ctx.arc(0, 0, r, 0, PI * 2, true); ctx.fill('evenodd');
    for (let ring = 0; ring < 4; ring++) { const R = r * (1.45 + ring * 0.42), n = 14 + ring * 5; for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2 + ring * 0.2; IB.oval(ctx, Math.cos(a) * R, Math.sin(a) * R, r * 0.03, r * 0.03, { fill: DARKGREY, w: 0, n: 6, seed: seed + ring * 40 + i }); } }
    IB.ink(ctx, IB.ellipse(0, 0, r * 1.12, r * 1.12, 24), { closed: true, w: r * 0.16, color: C.charcoal, seed: seed + 1 });   // the gasket
    IB.ink(ctx, IB.ellipse(0, 0, r * 1.22, r * 1.22, 24), { closed: true, w: lw, seed: seed + 2 });
    IB.ink(ctx, IB.ellipse(0, 0, r, r, 24), { closed: true, w: lw, seed: seed + 3 });
    if (glass > 0.02) {   // the glass swinging shut from the left
      const gx = -(1 - clamp(glass, 0, 1)) * r * 2.1;
      IB.ink(ctx, IB.ellipse(gx, 0, r * 0.98, r * 0.98, 24), { closed: true, w: r * 0.06, color: DARKGREY, seed: seed + 4 });
      IB.seg(ctx, gx - r * 0.55, -r * 0.1, gx - r * 0.15, -r * 0.6, { w: r * 0.05, color: C.paper, seed: seed + 5, grain: 0 });
      IB.seg(ctx, gx - r * 0.35, r * 0.15, gx + r * 0.05, -r * 0.3, { w: r * 0.025, color: C.paper, seed: seed + 6, grain: 0 });
    }
    if (load.length) lumps(ctx, [0, tumble == null ? r * 0.55 : 0], r * (tumble == null ? 0.9 : 1.1), load, { tumble, lw: lw * 1.2, seed: seed + 20 });
    ctx.restore();
  };

  /* washBasket(ctx, at, opts) — a plastic laundry basket standing on `at` (the middle of its base), 130 x 70 at s 1: a paper tub a little wider at the rim with a row of slots and a handle hole each end, and the laundry heaped in it, one folded piece per colour in `items` (bottom first; the last lies on top, its end hanging over the rim). rot tips it about its base. */
  IB.washBasket = (ctx, [x, y], o = {}) => {
    const { items = [], s = 1, rot = 0, lw = 2.6, seed = 4900 } = o, w = lw / s;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    items.forEach((col, i) => {   // folded pieces stacked, each a little offset
      const yy = -64 - i * 9, dx = ((i * 13) % 17) - 8;
      IB.ink(ctx, [[-50 + dx, yy + 12], [-46 + dx, yy - 2], [44 + dx, yy - 4], [50 + dx, yy + 10]], { closed: true, fill: col, w: w * 0.8, seed: seed + i });
      if (i === items.length - 1) { IB.ink(ctx, [[42 + dx, yy + 6], [62 + dx, yy + 12], [66 + dx, yy + 40], [54 + dx, yy + 42], [48 + dx, yy + 16]], { closed: true, fill: col, w: w * 0.8, seed: seed + 20 }); IB.seg(ctx, 56 + dx, yy + 30, 64 + dx, yy + 30, { w: w * 0.6, seed: seed + 21 }); }   // the top piece's end over the rim, a stripe on it
    });
    IB.ink(ctx, [[-60, -70], [60, -70], [54, 0], [-54, 0]], { closed: true, smooth: false, fill: C.paper, w, seed: seed + 30 });
    IB.box(ctx, -64, -76, 128, 10, { fill: C.paper, w, seed: seed + 31 });
    for (let i = 0; i < 6; i++) IB.box(ctx, -40 + i * 15, -54, 7, 34, { fill: C.bg, w: w * 0.5, seed: seed + 32 + i });
    [-1, 1].forEach((sg, i) => IB.oval(ctx, sg * 47, -60, 7, 4, { fill: C.bg, w: w * 0.6, n: 7, seed: seed + 40 + i }));
    IB.shade(ctx, -56, -8, 112, 8, { from: 'bottom', seed: seed + 42, alpha: 0.35 });
    ctx.restore();
  };

  /* shirt(ctx, at, opts) — a button-up shirt held up by its shoulders, `at` = the middle between the two shoulder seams (hands hold it there: the seams are at x ± 46 s px), 92 wide and 128 long at s 1 (for a 385 px friend): a body, a collar with two points, a placket of buttons down the middle, sleeves hanging from the shoulders, a pocket; dir 1 or -1 swings the hanging sleeves a little that way (the shake that follows a lift). color is the cloth (C.paper a white shirt, C.lavender one dyed). rot tips it about `at`. */
  IB.shirt = (ctx, [x, y], o = {}) => {
    const { color = C.paper, s = 1, rot = 0, swing = 0, lw = 2.6, seed = 4950 } = o, w = lw / s, sw = swing * 10;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    [-1, 1].forEach((sg, i) => IB.ink(ctx, [[sg * 44, -2], [sg * 58 + sw, 30], [sg * 60 + sw * 1.4, 92], [sg * 46 + sw * 1.4, 94], [sg * 40, 34]], { closed: true, fill: color, w, seed: seed + i }));   // the sleeves
    IB.ink(ctx, [[-46, 0], [-16, -4], [0, 6], [16, -4], [46, 0], [44, 128], [-44, 128]], { closed: true, fill: color, w, seed: seed + 2 });
    IB.ink(ctx, [[-16, -6], [-2, 16], [0, 6], [2, 16], [16, -6], [0, -2]], { closed: true, fill: color, w: w * 0.9, seed: seed + 3 });   // the collar
    IB.seg(ctx, 0, 14, 0, 126, { w: w * 0.6, seed: seed + 4 });
    for (let i = 0; i < 5; i++) IB.oval(ctx, 5, 24 + i * 22, 1.8, 1.8, { fill: C.ink, w: 0, n: 5, seed: seed + 5 + i });
    IB.ink(ctx, [[-34, 30], [-14, 30], [-14, 50], [-34, 50]], { closed: true, smooth: false, w: w * 0.55, seed: seed + 11 });   // the pocket
    IB.shade(ctx, -44, 0, 88, 14, { from: 'top', seed: seed + 12, alpha: 0.25 });
    ctx.restore();
  };

  /* towel(ctx, at, opts) — a bath towel, s 1 for a friend about 320 px tall, with two stripes near one end. kind 'hang': held by one corner at `at` and hanging 96 px, 44 wide, a little fringe at its foot; 'folded': lying folded on `at` (its bottom middle), 70 x 16. color (C.lavender). rot tips it about `at`. */
  IB.towel = (ctx, [x, y], o = {}) => {
    const { kind = 'hang', color = C.lavender, s = 1, rot = 0, lw = 2.4, seed = 5000 } = o, w = lw / s;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    if (kind === 'folded') {
      IB.ink(ctx, [[-35, 0], [35, 0], [36, -16], [-34, -16]], { closed: true, fill: color, w, seed });
      IB.seg(ctx, -22, -2, -22, -15, { w: w * 0.6, seed: seed + 1 }); IB.seg(ctx, -16, -2, -16, -15, { w: w * 0.6, seed: seed + 2 });
      IB.ink(ctx, [[36, -16], [40, -8], [35, 0]], { w: w * 0.8, seed: seed + 3 });
    } else {
      IB.ink(ctx, [[-6, -4], [8, -4], [30, 22], [38, 92], [-4, 96], [-10, 30]], { closed: true, fill: color, w, seed });
      IB.ink(ctx, [[-8, 72], [36, 70]], { w: w * 0.6, seed: seed + 1 }); IB.ink(ctx, [[-7, 80], [37, 78]], { w: w * 0.6, seed: seed + 2 });
      for (let i = 0; i < 5; i++) IB.seg(ctx, -2 + i * 9, 95 - i * 0.8, -2 + i * 9, 102 - i * 0.8, { w: w * 0.5, seed: seed + 4 + i });
    }
    ctx.restore();
  };

  /* tickClock(ctx, at, opts) — a round wall clock centred on `at`, radius r (60): a paper face in a charcoal rim, twelve ticks (the quarters longer), an hour and a minute hand set from `minutes` (0..720: minutes past twelve), a centre pin. For time passing in an insert, run minutes on ones. */
  IB.tickClock = (ctx, [x, y], o = {}) => {
    const { r = 60, minutes = 0, lw = 3, seed = 5050 } = o;
    ctx.save();
    IB.oval(ctx, x, y, r + 6, r + 6, { fill: C.charcoal, w: lw, n: 20, seed });
    IB.oval(ctx, x, y, r, r, { fill: C.paper, w: lw * 0.6, n: 20, seed: seed + 1 });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2, l = i % 3 ? 0.1 : 0.18; IB.seg(ctx, x + Math.cos(a) * r * (0.9 - l), y + Math.sin(a) * r * (0.9 - l), x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9, { w: lw * (i % 3 ? 0.6 : 1), seed: seed + 2 + i }); }
    const ma = (minutes / 60) * PI * 2 - PI / 2, ha = (minutes / 720) * PI * 2 - PI / 2;
    IB.seg(ctx, x, y, x + Math.cos(ha) * r * 0.5, y + Math.sin(ha) * r * 0.5, { w: lw * 1.6, seed: seed + 20 });
    IB.seg(ctx, x, y, x + Math.cos(ma) * r * 0.78, y + Math.sin(ma) * r * 0.78, { w: lw, seed: seed + 21 });
    IB.oval(ctx, x, y, r * 0.06, r * 0.06, { fill: C.ink, w: 0, n: 6, seed: seed + 22 });
    ctx.restore();
  };

  /* ---------- the roof ---------- */
  /* roofEdge(ctx, [x0, x1], y, opts) — the back of a flat city roof seen from the front: a low parapet wall along y (the roof's back line) h px tall (70) with a paper coping, and beyond it the city in thin grey line: a row of roofs of uneven height, a water tank on legs, an antenna; on the roof in front of the parapet, a mushroom vent at each x of `vents` (240 px in from x0 by default). The wall's face is never filled, only the coping and the vents. */
  IB.roofEdge = (ctx, [x0, x1], y, o = {}) => {
    const { h = 70, vents = [x0 + 240], lw = 3, seed = 5100 } = o, top = y - h, r = MG.rng(seed);
    ctx.save();
    const city = [[x0, top - 40]];
    let x = x0;
    while (x < x1 - 1) { const xe = Math.min(x1, x + 70 + r() * 110), bh = 40 + r() * 170; city.push([x, top - bh], [xe, top - bh]); x = xe; }
    IB.ink(ctx, city, { w: 1.6, color: DARKGREY, smooth: false, seed: seed + 1 });
    const tx = lerp(x0, x1, 0.7), ty = top - 150;   // a water tank on legs
    IB.ink(ctx, [[tx - 30, ty], [tx + 30, ty], [tx + 30, ty - 56], [tx - 30, ty - 56]], { closed: true, smooth: false, w: 1.6, color: DARKGREY, seed: seed + 2 });
    IB.ink(ctx, [[tx - 36, ty - 56], [tx, ty - 80], [tx + 36, ty - 56]], { w: 1.6, color: DARKGREY, smooth: false, seed: seed + 3 });
    IB.seg(ctx, tx - 22, ty, tx - 26, ty + 40, { w: 1.6, color: DARKGREY, seed: seed + 4 }); IB.seg(ctx, tx + 22, ty, tx + 26, ty + 40, { w: 1.6, color: DARKGREY, seed: seed + 5 });
    const ax = lerp(x0, x1, 0.28);   // an antenna
    IB.seg(ctx, ax, top - 120, ax, top - 230, { w: 1.6, color: DARKGREY, seed: seed + 6 });
    [0, 1, 2].forEach((i) => IB.seg(ctx, ax - 22 + i * 4, top - 210 + i * 26, ax + 22 - i * 4, top - 210 + i * 26, { w: 1.4, color: DARKGREY, seed: seed + 7 + i }));
    // the parapet: its face left the stage grey, a paper coping along its top, joints, the line where it meets the roof
    IB.seg(ctx, x0, y, x1, y, { w: lw, seed: seed + 10 });
    IB.box(ctx, x0 - 10, top - 12, x1 - x0 + 20, 14, { fill: C.paper, w: lw, seed: seed + 11 });
    IB.shade(ctx, x0, top + 2, x1 - x0, 16, { from: 'top', seed: seed + 12, alpha: 0.3 });
    for (let px = x0 + 160; px < x1 - 40; px += 160) IB.seg(ctx, px, top + 2, px, y - 2, { w: lw * 0.4, seed: seed + 13 + px });
    vents.forEach((vx, i) => {
      IB.box(ctx, vx - 12, y - 64, 24, 64, { fill: C.paper, w: lw * 0.9, seed: seed + 30 + i * 4 });
      IB.ink(ctx, [[vx - 34, y - 64], [vx - 26, y - 88], [vx, y - 96], [vx + 26, y - 88], [vx + 34, y - 64]], { closed: true, fill: GREY, w: lw * 0.9, seed: seed + 31 + i * 4 });
      IB.shade(ctx, vx - 30, y - 64, 60, 12, { from: 'top', seed: seed + 32 + i * 4, alpha: 0.4 });
    });
    ctx.restore();
  };

  /* stringLights(ctx, from, to, opts) — a string of party lights between two points sagging `sag` px (50): a thin cord and n paper bulbs (10) hanging from it on short stems; lit gives each bulb a small yellow core. */
  IB.stringLights = (ctx, a, b, o = {}) => {
    const { sag = 50, n = 10, lit = true, lw = 2.2, seed = 5150 } = o, at = (u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + sag * 4 * u * (1 - u)];
    ctx.save();
    IB.ink(ctx, [0, 0.2, 0.4, 0.6, 0.8, 1].map(at), { w: lw * 0.8, seed });
    for (let i = 0; i < n; i++) {
      const p = at((i + 0.5) / n);
      IB.seg(ctx, p[0], p[1], p[0], p[1] + 8, { w: lw * 0.7, seed: seed + 1 + i });
      IB.ink(ctx, [[p[0] - 6, p[1] + 8], [p[0] + 6, p[1] + 8], [p[0] + 8, p[1] + 20], [p[0], p[1] + 28], [p[0] - 8, p[1] + 20]], { closed: true, fill: C.paper, w: lw * 0.8, seed: seed + 20 + i });
      if (lit) IB.oval(ctx, p[0], p[1] + 19, 3, 4, { fill: C.yellow, w: 0, n: 6, seed: seed + 40 + i });
    }
    ctx.restore();
  };

  /* picnicBlanket(ctx, at, opts) — a picnic blanket spread on a roof, seen from the front and a little above, `at` = [its centre, the line of its front edge]: w wide (560) and `depth` deep on screen (60), its back edge set in 20 px each side; a paper cloth with a check of charcoal lines and a turned-up corner. Draw it before whoever sits or stands on it. */
  IB.picnicBlanket = (ctx, [cx, y], o = {}) => {
    const { w = 560, depth = 60, lw = 3, seed = 5200 } = o, x0 = cx - w / 2, x1 = cx + w / 2, by = y - depth;
    ctx.save();
    IB.ink(ctx, [[x0 + 20, by], [x1 - 20, by], [x1, y], [x0 + 26, y], [x0 + 6, y - 14]], { closed: true, smooth: false, fill: C.paper, w: lw, seed });
    for (let i = 1; i < 8; i++) { const u = i / 8; IB.seg(ctx, lerp(x0 + 20, x1 - 20, u), by + 2, lerp(x0, x1, u), y - 2, { w: lw * (i % 2 ? 0.9 : 0.4), color: C.charcoal, seed: seed + i }); }
    for (let j = 1; j < 3; j++) { const v = j / 3; IB.seg(ctx, lerp(x0 + 20, x0 + 6, v) + 4, lerp(by, y, v), lerp(x1 - 20, x1, v) - 4, lerp(by, y, v), { w: lw * (j % 2 ? 0.9 : 0.4), color: C.charcoal, seed: seed + 10 + j }); }
    IB.ink(ctx, [[x0 + 6, y - 14], [x0 + 26, y], [x0 + 30, y - 18]], { closed: true, smooth: false, fill: C.bg, w: lw * 0.8, seed: seed + 20 });   // the turned-up corner
    IB.shade(ctx, x0, y - 4, w, 10, { from: 'bottom', seed: seed + 21, alpha: 0.3 });
    ctx.restore();
  };

  /* picnicBasket(ctx, at, opts) — a wicker picnic basket standing on `at` (the middle of its base), 110 x 70 at s 1: a paper box woven in short alternating strokes, a two-flap lid (open lifts both flaps back), a bent handle. */
  IB.picnicBasket = (ctx, [x, y], o = {}) => {
    const { open = false, s = 1, lw = 2.6, seed = 5250 } = o, w = lw / s;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    IB.ink(ctx, IB.ellipse(0, -70, 40, 34, 12, PI, 2 * PI), { w: w * 1.6, seed });   // the handle
    if (open) { IB.ink(ctx, [[8, -70], [24, -100], [36, -96], [26, -70]], { closed: true, fill: C.paper, w, seed: seed + 1 }); IB.ink(ctx, [[-30, -70], [-40, -88], [-6, -92], [-4, -70]], { closed: true, fill: C.paper, w, seed: seed + 2 }); }
    IB.ink(ctx, [[-55, 0], [55, 0], [58, -70], [-58, -70]], { closed: true, smooth: false, fill: C.paper, w, seed: seed + 3 });
    for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) { const px = -48 + c * 12 + (r % 2) * 6, py = -12 - r * 15; IB.seg(ctx, px, py, px + 6, py - 6, { w: w * 0.5, seed: seed + 10 + r * 9 + c }); }
    if (!open) IB.ink(ctx, [[-62, -70], [62, -70], [56, -80], [-56, -80]], { closed: true, smooth: false, fill: C.paper, w, seed: seed + 4 });
    IB.shade(ctx, -54, -8, 108, 8, { from: 'bottom', seed: seed + 5, alpha: 0.35 });
    ctx.restore();
  };
})(window);
