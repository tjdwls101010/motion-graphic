/* sets/hangout2.js — more of the sitcom family's world (sets/hangout.js has the café and the flat), designed for this repository and like no show's set or props: the things of a game night in the flat (a sand timer, a deck of picture cards, a teapot), a corner laundromat and a flat roof for a picnic. Same rules as hangout.js: walls are never filled, only where they meet; big pieces come in layers so people stand between them; paper-white and grey in a brush-pen outline, graphite where things meet, colour in one or two small places. Sizes are set for friends 304-385 px tall (cast/friends6.js). New, not measured. Needs ink.js; adds to the global IB. */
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
})(window);
