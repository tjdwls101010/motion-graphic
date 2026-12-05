/* props/liner2.js — more places aboard the ocean liner of props/liner.js, made up for this repository: the stokehold (a boiler face with its furnace doors, the fire inside them, coal on the plates and on a stoker's shovel, the engine-room telegraph's wall dial, a steam gauge), the engine itself (three cranks and their pistons), lagged steam pipes, sweat flung off a brow; the promenade deck on a sunny day (its posts, rail and lifebuoys under the deck above, a steamer chair that skids, a slatted bench); the wireless room at night (the operator's desk with its receiver, transmitter, spark gap and key, a headset, a cabin lamp, a wall clock without numerals, a steel cabin door, the signal as marks: dots and dashes, the crackle of a faint reply, the message pad, waves off the aerial); the rescue at dawn in pale line-work (a low sun, the rescue ship and her lamps, a rope ladder down her side, a lifeboat's oar). Nothing here is from any film or any real ship. Needs ink.js, marks.js, figure.js and props/liner.js; adds to the global IB. */
(function (g) {
  const MG = g.MG, IB = g.IB, C = IB.C, PI = Math.PI;
  const { lerp, clamp } = MG;
  const GREY = '#8a8a8a', PALE = '#b8b8b8';

  /* ---------- the stokehold ---------- */
  const arch = (cx, cy, w, h, grow = 0) => { const hw = w / 2 + grow, top = cy - h / 2 - grow, bot = cy + h / 2 + grow, rh = Math.min(hw, h * 0.55 + grow); return [[cx - hw, bot]].concat(IB.ellipse(cx, top + rh, hw, rh, 14, PI, 2 * PI), [[cx + hw, bot]]); };   // a furnace mouth: round-headed, flat along the bottom
  /* boilerFace(ctx, at, opts) — the round front of a boiler seen face on, at = [its middle x, the floor plates]: a riveted disc of radius r whose centre stands cy px above the floor (the part under the plates is not drawn), two smokebox doors with dogs across its top, and a furnace ring with a door at each x in `doors` (offsets from the middle), its mouth w x h with its middle `mouth` px above the floor; an ash-pit door with vents under each. open (a list, one per door, 0..1; 1 by default) swings each door leaf about its hinge on the left: a door wide open stands edge-on beside the mouth. layer 'back' draws the face, rims and ash pits (draw the fire into the open mouths next), 'front' only the door leaves, which cover the fire of a door that is not wide open; default both. lw, seed. Returns { mouths: [{ x, y, w, h }] (the openings, middle and size), top: the y of the disc's crown }. */
  IB.boilerFace = (ctx, [x, floor], o = {}) => {
    const { r = 620, cy = 330, doors = [-240, 0, 240], mouth = 240, w = 150, h = 118, layer = 'both', seed = 9200 } = o, lw = o.lw || 3, open = o.open || doors.map(() => 1);
    const cY = floor - cy, mY = floor - mouth, mouths = doors.map((dx) => ({ x: x + dx, y: mY, w, h }));
    if (layer !== 'front') {
      ctx.save(); IB.clipRect(ctx, [x - r - 40, cY - r - 40, 2 * r + 80, floor - (cY - r - 40)]);
      IB.oval(ctx, x, cY, r, r, { fill: C.bg, w: lw * 1.2, n: 48, seed });
      IB.oval(ctx, x, cY, r - 34, r - 34, { w: lw * 0.6, n: 48, seed: seed + 1 });
      [r - 17, r - 50].forEach((rr, j) => { for (let i = 0; i < 64; i++) { const a = (i / 64) * 2 * PI, px = x + Math.cos(a) * rr, py = cY + Math.sin(a) * rr; if (py < floor - 6) IB.oval(ctx, px, py, 2.6, 2.6, { fill: GREY, w: 0, n: 5, seed: seed + 2 + j }); } });
      // the smokebox doors over the tubes, and their dogs
      [-1, 1].forEach((s, i) => {
        const dx = x + s * r * 0.3, top = cY - r * 0.72, bh = r * 0.36, bw = r * 0.46;
        IB.box(ctx, dx - bw / 2, top, bw, bh, { fill: C.bg, w: lw * 0.9, seed: seed + 10 + i });
        IB.box(ctx, dx - bw / 2 + 16, top + 16, bw - 32, bh - 32, { w: lw * 0.5, seed: seed + 12 + i });
        [0.25, 0.75].forEach((u, j) => { const py = top + bh * u; IB.seg(ctx, dx - bw / 2 - 14, py, dx - bw / 2 + 22, py, { w: lw * 1.3, seed: seed + 14 + i * 2 + j }); IB.oval(ctx, dx - bw / 2 - 14, py, 5, 5, { fill: C.charcoal, w: lw * 0.5, n: 6, seed: seed + 18 + j }); });
        IB.oval(ctx, dx + bw * 0.32, top + bh / 2, 9, 9, { fill: C.mustard, w: lw * 0.6, n: 8, seed: seed + 20 + i });   // the handle
      });
      // the furnace rings, the mouths' lips and the ash pits
      mouths.forEach((m, i) => {
        const sd = seed + 30 + i * 10, R = m.w * 0.72;
        IB.oval(ctx, m.x, m.y, R, R * 0.92, { fill: C.bg, w: lw, n: 28, seed: sd });
        for (let j = 0; j < 20; j++) { const a = (j / 20) * 2 * PI; IB.oval(ctx, m.x + Math.cos(a) * (R - 12), m.y + Math.sin(a) * (R * 0.92 - 12), 2.2, 2.2, { fill: GREY, w: 0, n: 5, seed: sd + 1 }); }
        IB.ink(ctx, arch(m.x, m.y, m.w, m.h, 15), { closed: true, smooth: false, fill: C.charcoal, w: lw, seed: sd + 2 });   // the iron lip round the mouth
        IB.ink(ctx, arch(m.x, m.y, m.w, m.h), { closed: true, smooth: false, fill: C.charcoal, w: lw * 0.6, seed: sd + 9 });
        IB.shade(ctx, m.x - R, m.y + R * 0.6, 2 * R, R * 0.4, { from: 'bottom', alpha: 0.25, seed: sd + 3 });
        const ay = floor - 74, aw = m.w * 0.9;   // the ash pit
        IB.box(ctx, m.x - aw / 2, ay, aw, 62, { fill: C.bg, w: lw * 0.9, seed: sd + 4 });
        for (let j = 0; j < 4; j++) IB.box(ctx, m.x - aw / 2 + 16 + j * ((aw - 32) / 4) + 4, ay + 16, (aw - 32) / 4 - 10, 26, { fill: C.charcoal, w: lw * 0.4, seed: sd + 5 + j });
      });
      IB.shade(ctx, x - r, floor - 60, 2 * r, 60, { from: 'bottom', alpha: 0.3, seed: seed + 60 });
      ctx.restore();
    }
    if (layer !== 'back') mouths.forEach((m, i) => {   // the door leaves, hinged on the left of each mouth: shut over it, or swung out edge-on beside it
      const u = clamp(open[i] == null ? 1 : open[i]), sd = seed + 80 + i * 10, hx = m.x - m.w / 2 - 12, side = u > 0.98, ww = side ? 24 : (m.w + 20) * Math.cos(u * PI * 0.5), cx = side ? hx - 16 : hx + ww / 2, rh = m.h / 2 + 10;
      IB.ink(ctx, side ? arch(cx, m.y, ww, m.h + 20) : arch(cx, m.y, ww, m.h + 20).map(([px, py]) => [px, py]), { closed: true, smooth: false, fill: C.paper, w: lw, seed: sd });
      if (!side && ww > 40) {
        IB.ink(ctx, arch(cx, m.y + 4, ww * 0.62, m.h * 0.6), { closed: true, smooth: false, w: lw * 0.5, seed: sd + 1 });   // the baffle plate
        for (let j = 0; j < 3; j++) IB.seg(ctx, cx - ww * 0.2, m.y - 16 + j * 16, cx + ww * 0.2, m.y - 16 + j * 16, { w: lw * 0.8, seed: sd + 2 + j });   // its air slits
        IB.seg(ctx, cx + ww / 2 - 12, m.y, cx + ww / 2 + 18, m.y, { w: lw * 1.6, seed: sd + 6 });   // the latch handle
      } else IB.seg(ctx, cx - 4, m.y, cx - 30, m.y + 4, { w: lw * 1.6, seed: sd + 6 });
      [-1, 1].forEach((v, j) => IB.oval(ctx, hx + 2, m.y + v * (rh - 18), 5, 9, { fill: C.charcoal, w: lw * 0.5, n: 6, seed: sd + 7 + j }));
    });
    return { mouths, top: cY - r };
  };

  /* furnaceFire(ctx, mouth, opts) — the fire seen through an open furnace door, mouth = { x, y, w, h } as IB.boilerFace returns it: a bed of coal glowing along the bottom and yellow and mustard flames standing up from it, re-drawn every drawing (k, on twos) so they lick without boiling in place; roar 0..1 makes them taller and busier. flare: drawings since fresh coal went in (0-3; null for none): the mouth flashes white for two drawings and a tongue rolls out over the lip and up the face, bending toward `out` (1 right, -1 left: the side the stoker stands), with sparks, then dies back. lw, seed. */
  IB.furnaceFire = (ctx, m, o = {}) => {
    const { k = 0, roar = 0.6, flare = null, seed = 9300 } = o, lw = o.lw || 3, r = MG.rng(seed + k * 17);
    const x0 = m.x - m.w / 2, x1 = m.x + m.w / 2, y0 = m.y - m.h / 2, y1 = m.y + m.h / 2, hot = flare === 0 || flare === 1;
    ctx.save(); ctx.beginPath(); arch(m.x, m.y, m.w, m.h).forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath(); ctx.clip();
    IB.box(ctx, x0 - 4, y0 - 4, m.w + 8, m.h + 8, { fill: C.yellow, w: 0, seed });
    const n = 3 + Math.round(roar * 2), bed = y1 - m.h * 0.26;
    const tongue = (cx, tw, th, lean, fill, sd) => IB.ink(ctx, [[cx - tw / 2, bed + 8], [cx - tw * 0.45 + lean * 0.15, bed - th * 0.3], [cx - tw * 0.18 + lean * 0.55, bed - th * 0.62], [cx + lean, bed - th], [cx + tw * 0.12 + lean * 0.45, bed - th * 0.55], [cx + tw * 0.38 + lean * 0.1, bed - th * 0.25], [cx + tw / 2, bed + 8]], { closed: true, fill, w: 0, seed: sd });
    for (let i = 0; i < n; i++) {   // the licks: mustard tongues leaning in the draught, a paper-hot root under some
      const cx = lerp(x0 + 10, x1 - 10, (i + 0.15 + r() * 0.7) / n), tw = (m.w / n) * (1.1 + r() * 0.5), th = m.h * (0.4 + roar * 0.5) * (0.55 + r() * 0.55), lean = (0.15 + r() * 0.5) * tw * (r() < 0.75 ? 1 : -1);
      tongue(cx, tw, th, lean, C.mustard, seed + 10 + i);
      if (r() < 0.6 || hot) tongue(cx + lean * 0.1, tw * 0.45, th * 0.45, lean * 0.4, C.paper, seed + 20 + i);
    }
    if (hot) IB.oval(ctx, m.x, m.y + m.h * 0.05, m.w * 0.28, m.h * 0.22, { fill: C.paper, w: 0, n: 12, seed: seed + 28 });   // the flash of fresh coal catching
    for (let i = 0; i < 9; i++) {   // the coal bed: dark lumps with light between them
      const cx = lerp(x0, x1, (i + r() * 0.5) / 8.5), rr = m.h * (0.1 + r() * 0.05);
      IB.oval(ctx, cx, y1 - rr * 0.5, rr * 1.3, rr, { fill: C.charcoal, w: lw * 0.4, n: 6, seed: seed + 30 + i });
    }
    ctx.restore();
    if (flare != null && flare >= 0 && flare <= 3) {   // tongues licking out over the top of the lip and up the face, shorter each drawing
      const s = [0.8, 1, 0.65, 0.35][flare], lip = y0 + 4, dir = o.out || 1;
      const lick = (bx, bw, th, bend, fill, wl, sd) => {   // a narrow tongue: a broad root on the lip, a wavy body, a tip that hooks over
        const R = MG.rng(sd + flare * 7), pts = [];
        for (let i = 0; i <= 6; i++) { const u = i / 6, wd = bw * (1 - u) * (0.5 + 0.5 * Math.cos(u * 2.2)), wob = (R() - 0.5) * bw * 0.25; pts.push([bx - wd / 2 + bend * u * u + wob, lip - th * u]); }
        pts.push([bx + bend * 1.25, lip - th * 1.08]);
        for (let i = 6; i >= 0; i--) { const u = i / 6, wd = bw * (1 - u) * (0.5 + 0.5 * Math.cos(u * 2.2)), wob = (R() - 0.5) * bw * 0.25; pts.push([bx + wd / 2 + bend * u * u + wob, lip - th * u]); }
        IB.ink(ctx, pts, { closed: true, fill, w: wl, seed: sd });
      };
      [[-0.22, 0.42, 0.75], [0.04, 0.5, 1], [0.27, 0.36, 0.6]].forEach(([ox, bw, hk], i) => {
        if (flare >= 2 && i !== 1) return;
        const th = m.h * 0.85 * s * hk * (0.85 + r() * 0.3), bend = dir * m.w * (0.12 + 0.08 * flare) * (0.6 + r() * 0.6);
        lick(m.x + ox * m.w, m.w * bw, th, bend, C.yellow, lw * 0.8, seed + 40 + i * 3);
        lick(m.x + ox * m.w + bend * 0.05, m.w * bw * 0.45, th * 0.55, bend * 0.5, C.mustard, 0, seed + 41 + i * 3);
      });
      if (flare < 3) for (let i = 0; i < 7; i++) {   // sparks thrown out and up, further each drawing
        const a = -PI / 2 + dir * (0.2 + r() * 1.0) * (r() < 0.8 ? 1 : -1), d0 = m.h * (0.55 + flare * 0.5) + r() * 30, l = 9 + r() * 12, px = m.x + Math.cos(a) * d0, py = y0 + Math.sin(a) * d0 * 0.8;
        IB.seg(ctx, px, py, px + Math.cos(a) * l, py + Math.sin(a) * l, { w: lw * 0.9, color: r() < 0.6 ? C.mustard : C.ink, seed: seed + 60 + i });
      }
    }
  };

  /* coalLumps(ctx, lumps, opts) — lumps of coal [{ x, y, r, rot }]: small charcoal stones of five or six facets with a pale edge where the light catches one face. lw, seed. */
  IB.coalLumps = (ctx, lumps, o = {}) => {
    const lw = o.lw || 2.4, seed = o.seed || 9400;
    lumps.forEach((L, i) => {
      const n = 5 + ((i + seed) % 2), rot = L.rot || 0, pts = [];
      for (let j = 0; j < n; j++) { const a = rot + (j / n) * 2 * PI, rr = L.r * (0.75 + 0.35 * MG.hash(seed + i, j)); pts.push([L.x + Math.cos(a) * rr, L.y + Math.sin(a) * rr * 0.85]); }
      IB.ink(ctx, pts, { closed: true, smooth: false, fill: C.charcoal, w: lw * (L.r < 8 ? 0.5 : 0.8), seed: seed + i });
      if (L.r >= 7) IB.ink(ctx, [pts[n - 1].map((v, c) => lerp(v, c ? L.y : L.x, 0.25)), pts[0].map((v, c) => lerp(v, c ? L.y : L.x, 0.25))], { w: lw * 0.5, color: PALE, seed: seed + 50 + i });
    });
  };

  /* coalHeap(ctx, at, opts) — a heap of coal on the floor plates, at = [its middle x, the floor]: a low ragged mound w wide and h high, filled charcoal, its surface broken into lumps with a few loose ones rolled out at its foot; bite (0..1) scoops a hollow out of its right flank (where a shovel has been digging; flip: true for the left). lw, seed. */
  IB.coalHeap = (ctx, [x, floor], o = {}) => {
    const { w = 300, h = 90, bite = 0, flip = false, seed = 9450 } = o, lw = o.lw || 3, d = flip ? -1 : 1, pts = [];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12, xx = x + (u - 0.5) * w, cut = bite * Math.exp(-Math.pow(((u - 0.5) * d - 0.28) / 0.12, 2));
      pts.push([xx, floor - h * Math.pow(Math.sin(u * PI), 0.8) * (1 - cut * 0.7) * (0.92 + 0.16 * MG.hash(seed, i))]);
    }
    IB.ink(ctx, pts.concat([[x + w / 2, floor + 2], [x - w / 2, floor + 2]]), { closed: true, fill: C.charcoal, w: lw, seed });
    const L = [];
    for (let i = 1; i < 11; i++) { const p = pts[i], q = pts[i + 1]; L.push({ x: lerp(p[0], q[0], 0.5), y: lerp(p[1], q[1], 0.5) + 8, r: h * 0.11, rot: i }); }
    for (let i = 0; i < 6; i++) L.push({ x: x + (MG.hash(seed + 3, i) - 0.5) * w * 0.6, y: floor - h * (0.2 + 0.35 * MG.hash(seed + 4, i)), r: h * 0.1, rot: i * 2 });
    [[-0.62, 0.09], [0.6, 0.08], [0.68, 0.06]].forEach(([u, rr], i) => L.push({ x: x + u * w, y: floor - h * rr, r: h * rr, rot: i }));
    IB.coalLumps(ctx, L, { lw, seed: seed + 10 });
  };

  /* shovel(ctx, grip, guide, opts) — a stoker's coal shovel held in two hands: the D-handle's hand at `grip`, the shaft running through the lower hand at `guide` and on to the blade's socket `shaft` px from the grip, then a broad scoop `blade` px long seen side on, dished up toward dir's top side (dir: the way the holder faces). load 0..1 heaps coal on the blade. from: where the blade's middle was a drawing ago, for three speed lines behind a fast swing. lw, seed. Returns { tip, mid (the middle of the blade, where the coal leaves from), ang (the shaft's direction) }. */
  IB.shovel = (ctx, grip, guide, o = {}) => {
    const { shaft = 150, blade = 70, load = 0, dir = 1, seed = 9500 } = o, lw = o.lw || 3;
    const ang = Math.atan2(guide[1] - grip[1], guide[0] - grip[0]), ux = Math.cos(ang), uy = Math.sin(ang), nx = uy * dir, ny = -ux * dir;
    const P = (a, b) => [grip[0] + ux * a + nx * b, grip[1] + uy * a + ny * b];
    IB.ink(ctx, [P(-24, -9), P(-30, 0), P(-24, 9), P(-4, 7), P(-4, -7)], { closed: true, w: lw * 0.9, seed });   // the D-handle round the fist
    IB.ink(ctx, [P(-4, -4), P(shaft, -4), P(shaft, 4), P(-4, 4)], { closed: true, smooth: false, fill: C.paper, w: lw * 0.8, seed: seed + 1 });
    IB.ink(ctx, [P(shaft - 18, -6), P(shaft + 6, -7), P(shaft + 6, 7), P(shaft - 18, 6)], { closed: true, smooth: false, fill: GREY, w: lw * 0.7, seed: seed + 2 });   // the socket
    const bh = blade * 0.3, bl = [P(shaft - 2, 6), P(shaft + 2, -bh), P(shaft + blade * 0.3, -bh * 0.8), P(shaft + blade, -bh * 0.15), P(shaft + blade + 6, 5), P(shaft + blade * 0.5, 9)];
    IB.ink(ctx, bl, { closed: true, fill: '#dcdcdc', w: lw, seed: seed + 3 });   // the scoop side on: its side wall high at the back, running out to the lip
    IB.ink(ctx, [P(shaft + 6, 2), P(shaft + blade * 0.85, 3)], { w: lw * 0.5, color: GREY, seed: seed + 4 });
    if (o.from) { const tip = P(shaft + blade * 0.6, -blade * 0.1); for (let i = 0; i < 3; i++) { const v = (i - 1) * blade * 0.22, a0 = [o.from[0] + nx * v, o.from[1] + ny * v], a1 = [tip[0] + nx * v - ux * blade * 0.6, tip[1] + ny * v - uy * blade * 0.6]; IB.ink(ctx, [a0, [lerp(a0[0], a1[0], 0.5) + nx * 10, lerp(a0[1], a1[1], 0.5) + ny * 10], a1], { w: lw * 0.7, seed: seed + 30 + i }); } }   // speed lines from where the blade was a drawing ago
    if (load > 0) {
      const L = [];
      for (let i = 0; i < 7; i++) { const u = 0.12 + (i / 6) * 0.75, ht = Math.sin(u * PI) * blade * 0.22 * load, q = P(shaft + blade * u, -blade * 0.18 - ht * (0.5 + 0.5 * MG.hash(seed + 7, i))); L.push({ x: q[0], y: q[1], r: blade * (0.09 + 0.04 * MG.hash(seed + 8, i)), rot: i }); }
      IB.coalLumps(ctx, load > 0.5 ? L : L.filter((_, i) => i % 2), { lw, seed: seed + 10 });
    }
    return { tip: P(shaft + blade + 6, 0), mid: P(shaft + blade * 0.55, -blade * 0.2), ang };
  };

  /* telegraphDial(ctx, at, opts) — the engine-room end of the telegraph, bolted to a bulkhead: a square backing plate on a riveted plate seam, a brass drum of radius r with a paper face ruled into sectors over its top half (no words: the speeds ahead to one side, astern to the other, a heavier mark for stop, full ahead and astern banded), the bridge's order as a long ink pointer at `order` (rad from straight up, + ahead), the engine room's answer as a short brass pointer at `reply`, and a brass gong on an arm beside it with its hammer. ring: drawings since the order came (0-3): the hammer down on the gong, rings off the drum and the gong. lw, seed. */
  IB.telegraphDial = (ctx, [x, y], o = {}) => {
    const { r = 120, order = 0, reply = 0, ring = null, seed = 9600 } = o, lw = o.lw || 3, hit = ring != null && ring >= 0 && ring < 3;
    IB.seg(ctx, x - r * 0.5, y - r * 2.6, x - r * 0.5, y + r * 2.8, { w: lw * 0.6, color: GREY, seed });   // the bulkhead's plate seam
    for (let i = 0; i < 14; i++) IB.oval(ctx, x - r * 0.5 + 14, y - r * 2.5 + i * r * 0.4, 2.6, 2.6, { fill: GREY, w: 0, n: 5, seed: seed + 1 });
    IB.ink(ctx, IB.rect(x - r * 1.18, y - r * 1.18, r * 2.36, r * 2.36), { closed: true, smooth: false, fill: C.bg, w: lw * 0.9, seed: seed + 2 });
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], i) => IB.oval(ctx, x + a * r * 1.02, y + b * r * 1.02, 6, 6, { fill: C.charcoal, w: lw * 0.4, n: 6, seed: seed + 3 + i }));
    // the gong on its arm, the hammer over it
    const gx = x + r * 1.75, gy = y + r * 0.55, gw = r * 0.42;
    IB.ink(ctx, [[x + r * 1.18, gy - 10], [gx, gy - 10], [gx, gy + 2], [x + r * 1.18, gy + 2]], { closed: true, smooth: false, fill: C.mustard, w: lw * 0.7, seed: seed + 8 });
    IB.ink(ctx, [[gx - gw, gy + gw * 0.62], [gx - gw * 0.85, gy + gw * 0.1], [gx - gw * 0.4, gy - gw * 0.12], [gx + gw * 0.4, gy - gw * 0.12], [gx + gw * 0.85, gy + gw * 0.1], [gx + gw, gy + gw * 0.62]], { closed: true, fill: C.mustard, w: lw, seed: seed + 9 });
    IB.oval(ctx, gx, gy + gw * 0.62, gw, gw * 0.16, { fill: C.mustard, w: lw * 0.7, n: 14, seed: seed + 10 });
    IB.oval(ctx, gx, gy - gw * 0.16, 6, 6, { fill: C.ink, w: 0, n: 6, seed: seed + 11 });
    const ha = hit && ring === 0 ? 0.1 : -0.55, hp = [x + r * 1.25, gy - gw * 0.9], he = [hp[0] + Math.cos(ha) * r * 0.62, hp[1] + Math.sin(ha) * r * 0.62];
    IB.ink(ctx, [hp, he], { w: lw * 1.2, seed: seed + 12 });
    IB.oval(ctx, he[0], he[1], 9, 9, { fill: C.charcoal, w: lw * 0.6, n: 8, seed: seed + 13 });
    // the drum and its face
    IB.oval(ctx, x, y, r, r, { fill: C.mustard, w: lw, n: 30, seed: seed + 14 });
    IB.oval(ctx, x, y, r * 0.82, r * 0.82, { fill: C.paper, w: lw * 0.7, n: 30, seed: seed + 15 });
    for (let i = -5; i <= 5; i++) {   // the sector lines; stop (straight up) heavier, the plates between left blank
      const a = -PI / 2 + i * 0.27, c = Math.cos(a), sn = Math.sin(a);
      IB.seg(ctx, x + c * r * 0.3, y + sn * r * 0.3, x + c * r * 0.8, y + sn * r * 0.8, { w: lw * (i === 0 ? 0.9 : 0.45), seed: seed + 20 + i });
    }
    [-1, 1].forEach((sd, i) => IB.ink(ctx, IB.ellipse(x, y, r * 0.62, r * 0.62, 10, -PI / 2 + sd * 0.27 * 3.6, -PI / 2 + sd * 0.27 * 5), { w: lw * 2.2, color: sd > 0 ? C.charcoal : PALE, seed: seed + 30 + i, taper: false }));
    IB.seg(ctx, x - r * 0.8, y + 4, x + r * 0.8, y + 4, { w: lw * 0.5, seed: seed + 32 });
    const ptr = (a, len, wd, fill, sd) => { const c = Math.sin(a), sn = -Math.cos(a); IB.ink(ctx, [[x - sn * wd, y + c * wd], [x + c * len, y + sn * len], [x + sn * wd, y - c * wd], [x - c * len * 0.2, y - sn * len * 0.2]], { closed: true, smooth: false, fill, w: lw * 0.6, seed: sd }); };
    ptr(reply, r * 0.55, 7, C.mustard, seed + 33);
    ptr(order, r * 0.76, 6, C.ink, seed + 34);
    IB.oval(ctx, x, y, 9, 9, { fill: C.ink, w: 0, n: 8, seed: seed + 35 });
    if (hit) {
      IB.burst(ctx, [x, y], { r0: r * 1.3 + ring * 12, r1: r * 1.55 + ring * 18, n: 5, a0: -2.75, da: 0.42, w: lw * 0.8, seed: seed + 40 + ring * 5 });
      [-0.25, PI + 0.25].forEach((a, i) => IB.shake(ctx, gx, gy + gw * 0.3, gw * 1.25 + ring * 9, { a, n: 2, w: lw * 0.7, seed: seed + 50 + ring * 2 + i }));
    }
  };

  /* pressureGauge(ctx, at, opts) — a steam gauge on its siphon pipe: a brass bezel of radius r round a paper face with ticks over three quarters of a turn, a mustard band at `mark` (0..1: the working pressure) and the needle at `value` (0..1). shake (0-3: drawings since it reached the mark) draws trembling arcs on both sides. lw, seed. */
  IB.pressureGauge = (ctx, [x, y], o = {}) => {
    const { r = 90, value = 0, mark = 0.8, shake = null, seed = 9650 } = o, lw = o.lw || 3, A0 = PI * 0.75, SPAN = PI * 1.5, ang = (u) => A0 + u * SPAN;
    IB.box(ctx, x - 7, y + r * 0.9, 14, r * 0.55, { fill: C.paper, w: lw * 0.7, seed });   // the siphon: a stem, a pigtail loop, a stem into its cock
    IB.oval(ctx, x, y + r * 1.62, r * 0.17, r * 0.17, { w: lw * 2.4, n: 12, seed: seed + 4 });
    IB.oval(ctx, x, y + r * 1.62, r * 0.17, r * 0.17, { w: lw * 0.9, color: C.paper, n: 12, seed: seed + 4, grain: 0 });
    IB.box(ctx, x - 7, y + r * 1.79, 14, r * 0.2, { fill: C.paper, w: lw * 0.7, seed: seed + 6 });
    IB.ink(ctx, [[x - 18, y + r * 1.98], [x + 18, y + r * 1.98], [x + 14, y + r * 2.14], [x - 14, y + r * 2.14]], { closed: true, smooth: false, fill: C.charcoal, w: lw * 0.6, seed: seed + 5 });
    IB.oval(ctx, x, y, r, r, { fill: C.mustard, w: lw, n: 26, seed: seed + 1 });
    IB.oval(ctx, x, y, r * 0.84, r * 0.84, { fill: C.paper, w: lw * 0.7, n: 26, seed: seed + 2 });
    IB.ink(ctx, IB.ellipse(x, y, r * 0.66, r * 0.66, 8, ang(mark - 0.06), ang(mark + 0.06)), { w: r * 0.12, color: C.mustard, seed: seed + 3, taper: false, grain: 0 });
    for (let i = 0; i <= 10; i++) { const a = ang(i / 10), r0 = r * (i % 5 ? 0.7 : 0.6); IB.seg(ctx, x + Math.cos(a) * r0, y + Math.sin(a) * r0, x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, { w: lw * (i % 5 ? 0.45 : 0.8), seed: seed + 10 + i }); }
    const a = ang(clamp(value, -0.02, 1.02)), c = Math.cos(a), s = Math.sin(a);
    IB.ink(ctx, [[x - c * r * 0.16 - s * 5, y - s * r * 0.16 + c * 5], [x + c * r * 0.74, y + s * r * 0.74], [x - c * r * 0.16 + s * 5, y - s * r * 0.16 - c * 5]], { closed: true, smooth: false, fill: C.ink, w: lw * 0.4, seed: seed + 30 });
    IB.oval(ctx, x, y, 7, 7, { fill: C.charcoal, w: lw * 0.5, n: 8, seed: seed + 31 });
    if (shake != null && shake >= 0 && shake < 3) [0, PI].forEach((sa, i) => IB.shake(ctx, x, y, r * 1.15 + shake * 6, { a: sa, n: 2, w: lw * 0.8, seed: seed + 40 + shake * 3 + i }));
  };

  /* engine(ctx, opts) — the ship's engine side on, three cylinders in a row: at = [the middle crank's shaft centre x, y]; each crank of radius 105 s turns with ang (rad, the cranks 120 degrees apart; turn it on ones: it is a machine), its connecting rod (330 s) driving a crosshead up and down between two guide bars and the piston rod into a lagged cylinder that runs off the top, with its valve chest and valve rod beside it. A-frame columns stand between the cylinders on a bedplate over the crank pit; the bearings are brass. spin (rad a frame) over 0.3 adds two whirl arcs round each crank, re-placed every drawing (k, on twos: they do not follow the crank on ones). sp (px between cylinders, 330 s), s, lw, seed. Returns the crossheads' points. */
  IB.engine = (ctx, o = {}) => {
    const { at = [960, 820], s = 1, ang = 0, sp = 330 * s, spin = 0, k = 0, seed = 9700 } = o, lw = o.lw || 3, [X, Y] = at, rc = 105 * s, lc = 330 * s, cylB = Y - rc - lc - 150 * s, heads = [];
    IB.box(ctx, X - sp * 1.75, Y + 120 * s, sp * 3.5, 70 * s, { fill: C.bg, w: lw, seed });   // the bedplate
    IB.shade(ctx, X - sp * 1.75, Y + 120 * s, sp * 3.5, 60 * s, { from: 'top', alpha: 0.35, seed: seed + 1 });
    for (let i = 0; i < 4; i++) {   // A-frame columns between the cranks, up to the cylinders
      const cx = X + (i - 1.5) * sp;
      IB.ink(ctx, [[cx - 70 * s, Y + 120 * s], [cx - 20 * s, cylB], [cx + 20 * s, cylB], [cx + 70 * s, Y + 120 * s], [cx + 46 * s, Y + 120 * s], [cx + 4 * s, cylB + 90 * s], [cx - 4 * s, cylB + 90 * s], [cx - 46 * s, Y + 120 * s]], { closed: true, smooth: false, fill: C.bg, w: lw, seed: seed + 2 + i });
      IB.seg(ctx, cx - 50 * s, Y - 60 * s, cx + 50 * s, Y - 60 * s, { w: lw * 0.8, seed: seed + 6 + i });   // a tie across it
    }
    IB.box(ctx, X - sp * 1.7, cylB - 900 * s, sp * 3.4, 900 * s, { fill: C.bg, w: lw * 1.2, seed: seed + 10 });   // the cylinder block, running off the top
    for (let j = 0; j < 4; j++) IB.seg(ctx, X - sp * 1.7, cylB - 90 * s - j * 150 * s, X + sp * 1.7, cylB - 90 * s - j * 150 * s, { w: lw * 0.5, color: GREY, seed: seed + 11 + j });   // the lagging's bands
    for (let i = 0; i < 3; i++) {
      const cx = X + (i - 1) * sp, th = ang + (i * 2 * PI) / 3, sd = seed + 20 + i * 20;
      IB.box(ctx, cx - sp * 0.4, cylB - 600 * s, sp * 0.8, 600 * s, { w: lw * 0.7, seed: sd });   // this cylinder's casing
      for (let j = 0; j < 8; j++) IB.oval(ctx, cx - sp * 0.34 + (j * sp * 0.68) / 7, cylB - 16 * s, 3.5 * s, 3.5 * s, { fill: GREY, w: 0, n: 5, seed: sd + 1 });   // the bottom cover's studs
      const pin = [cx + rc * Math.sin(th), Y - rc * Math.cos(th)], chY = Y - rc * Math.cos(th) - Math.sqrt(lc * lc - Math.pow(rc * Math.sin(th), 2)), ch = [cx, chY];
      heads.push(ch);
      const vy = cylB + 40 * s + (Math.sin(th) + 1) * 30 * s;   // the valve rod, a quarter turn out of step
      IB.box(ctx, cx + sp * 0.3 - 5 * s, cylB, 10 * s, vy - cylB, { fill: C.paper, w: lw * 0.5, seed: sd + 12 });
      IB.box(ctx, cx + sp * 0.3 - 14 * s, vy, 28 * s, 22 * s, { fill: C.paper, w: lw * 0.6, seed: sd + 13 });
      [-1, 1].forEach((sd2, j) => IB.box(ctx, cx + sd2 * 40 * s - 7 * s, cylB + 30 * s, 14 * s, Y - rc - 40 * s - cylB, { fill: C.paper, w: lw * 0.6, seed: sd + 2 + j }));   // the guide bars
      IB.box(ctx, cx - 10 * s, cylB, 20 * s, chY - cylB, { fill: C.paper, w: lw * 0.7, seed: sd + 4 });   // the piston rod
      IB.box(ctx, cx - 22 * s, cylB - 10 * s, 44 * s, 30 * s, { fill: C.mustard, w: lw * 0.6, seed: sd + 5 });   // the gland
      IB.box(ctx, cx - 34 * s, chY - 28 * s, 68 * s, 56 * s, { fill: C.paper, w: lw, seed: sd + 6 });   // the crosshead
      const wb = [Math.cos(th) * 34 * s, Math.sin(th) * 34 * s];   // the crank web from the shaft to the pin
      IB.ink(ctx, [[cx - wb[0], Y - wb[1]], [pin[0] - wb[0] * 0.8, pin[1] - wb[1] * 0.8], [pin[0] + wb[0] * 0.8, pin[1] + wb[1] * 0.8], [cx + wb[0], Y + wb[1]]], { closed: true, smooth: false, fill: C.paper, w: lw, seed: sd + 8 });
      IB.oval(ctx, cx, Y, 40 * s, 40 * s, { fill: C.mustard, w: lw * 0.8, n: 12, seed: sd + 7 });   // the main bearing
      const rx = pin[0] - ch[0], ry = pin[1] - ch[1], rl = Math.hypot(rx, ry), px = -ry / rl, py = rx / rl;
      IB.ink(ctx, [[ch[0] + px * 14 * s, ch[1] + py * 14 * s], [pin[0] + px * 22 * s, pin[1] + py * 22 * s], [pin[0] - px * 22 * s, pin[1] - py * 22 * s], [ch[0] - px * 14 * s, ch[1] - py * 14 * s]], { closed: true, smooth: false, fill: C.paper, w: lw, seed: sd + 9 });   // the connecting rod
      IB.oval(ctx, pin[0], pin[1], 30 * s, 30 * s, { fill: C.mustard, w: lw, n: 12, seed: sd + 10 });   // its big end
      IB.oval(ctx, ch[0], ch[1], 12 * s, 12 * s, { fill: C.mustard, w: lw * 0.7, n: 8, seed: sd + 11 });
      if (spin > 0.3) [0, PI].forEach((a0, j) => IB.ink(ctx, IB.ellipse(cx, Y, rc + 40 * s, rc + 40 * s, 8, a0 + k * 1.1 + i - 0.45, a0 + k * 1.1 + i + 0.45), { w: lw * 0.8, seed: sd + 14 + j + (k % 3) }));   // whirl
    }
    return heads;
  };

  /* steamPipe(ctx, pts, opts) — a lagged steam pipe along pts (straight runs, round bends): a paper band w px thick with ink edges, a flange across it at every bend and both ends, the canvas lagging's seams every 110 px. lw, seed. */
  IB.steamPipe = (ctx, pts, o = {}) => {
    const { w = 40, seed = 9800 } = o, lw = o.lw || 3;
    IB.tube(ctx, pts, { w, edge: lw, fill: C.paper, seed });
    pts.forEach((p, i) => {
      const q = pts[i === pts.length - 1 ? i - 1 : i + 1], a = Math.atan2(q[1] - p[1], q[0] - p[0]), nx = -Math.sin(a), ny = Math.cos(a), hw = w * 0.72, off = i === 0 || i === pts.length - 1 ? 0 : 0;
      IB.ink(ctx, [[p[0] + nx * hw + Math.cos(a) * (off - 7), p[1] + ny * hw + Math.sin(a) * (off - 7)], [p[0] + nx * hw + Math.cos(a) * (off + 7), p[1] + ny * hw + Math.sin(a) * (off + 7)], [p[0] - nx * hw + Math.cos(a) * (off + 7), p[1] - ny * hw + Math.sin(a) * (off + 7)], [p[0] - nx * hw + Math.cos(a) * (off - 7), p[1] - ny * hw + Math.sin(a) * (off - 7)]], { closed: true, smooth: false, fill: C.paper, w: lw * 0.8, seed: seed + 1 + i });
      if (i < pts.length - 1) { const L = Math.hypot(q[0] - p[0], q[1] - p[1]); for (let d = 110; d < L - 40; d += 110) { const c = [p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d]; IB.seg(ctx, c[0] + nx * w * 0.42, c[1] + ny * w * 0.42, c[0] - nx * w * 0.42, c[1] - ny * w * 0.42, { w: lw * 0.45, color: GREY, seed: seed + 20 + i * 9 + (d / 110) }); } }
    });
  };

  /* sweat(ctx, at, opts) — drops of sweat flicked off a brow at `at` (or a wiping forearm's end): three small drops thrown out along dir (1 right, -1 left) and falling, further each drawing (k 0-3, on twos), then gone. s scales them; lw, seed. */
  IB.sweat = (ctx, [x, y], o = {}) => {
    const { k = 0, dir = 1, s = 1, seed = 9750 } = o, lw = o.lw || 2.4;
    if (k < 0 || k > 3) return;
    for (let i = 0; i < 3; i++) {
      const vx = (40 + i * 18) * s * dir, vy = (-30 + i * 14) * s, n = k + 0.6, px = x + vx * n * 0.55, py = y + vy * n * 0.55 + 22 * s * n * n * 0.5, r = (7 - i * 1.2) * s * (k === 3 ? 0.7 : 1), a = Math.atan2(vy + 22 * s * n, vx * 0.55);
      IB.ink(ctx, [[px + Math.cos(a) * r * 1.9, py + Math.sin(a) * r * 1.9]].concat(IB.ellipse(px, py, r, r, 8, a + PI * 0.35, a + PI * 1.65)), { closed: true, fill: C.paper, w: lw * 0.7, seed: seed + i + k * 3 });
    }
  };
  /* ---------- the promenade ---------- */
  /* promenade(ctx, opts) — the covered promenade deck seen across the ship, looking out to sea: the deck above as a beam along `roof` (its underside) with a soffit line, white steel posts every `bay` px from the deck at `floor` up to it with knee brackets, the ship's rail between them (IB.shipRail, h px high, mustard capping), and a lifebuoy hung on every third post (the posts at bay x (buoy + 3n)). end: true makes x0 the deck's open end: a corner post, the deck's edge and the hull's side dropping away below it (the sea beyond). Draw the sea (IB.seaStrokes) first: it shows over and through the rail. x0, x1, h (230), lw, seed. */
  IB.promenade = (ctx, o = {}) => {
    const { x0 = 0, x1 = 1920, floor = 900, roof = 160, bay = 520, h = 230, end = false, buoy = 1, seed = 9850 } = o, lw = o.lw || 3;
    if (end) {   // the deck stops at x0: its edge and the hull's side falling away below it, a corner post at the end
      IB.ink(ctx, [[x0, floor], [x1 + 20, floor], [x1 + 20, floor + 30], [x0 + 4, floor + 30]], { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 90 });
      IB.ink(ctx, [[x0 + 4, floor + 30], [x0 + 40, floor + 900]], { w: lw, seed: seed + 91 });
      IB.box(ctx, x0 - 12, roof, 24, floor - roof, { fill: C.paper, w: lw * 0.9, seed: seed + 92 });
    }
    IB.shipRail(ctx, x0, x1, floor, { h, sp: 130, lw, seed });
    IB.box(ctx, x0 - (end ? 14 : 20), roof - 46, x1 - x0 + (end ? 34 : 40), 46, { fill: C.paper, w: lw, seed: seed + 1 });   // the deck above, its edge and soffit
    IB.seg(ctx, x0 - 20, roof - 30, x1 + 20, roof - 30, { w: lw * 0.5, color: GREY, seed: seed + 2 });
    IB.shade(ctx, x0, roof, x1 - x0, 26, { from: 'top', alpha: 0.22, seed: seed + 3 });
    for (let px = Math.ceil((x0 + (end ? 60 : 0)) / bay) * bay, i = 0; px <= x1; px += bay, i++) {
      const sd = seed + 10 + (((px / bay) % 50) + 50) * 3;
      IB.box(ctx, px - 9, roof, 18, floor - roof, { fill: C.paper, w: lw * 0.8, seed: sd });
      [-1, 1].forEach((d, j) => IB.ink(ctx, [[px + d * 9, roof], [px + d * 9, roof + 52], [px + d * 22, roof + 30], [px + d * 52, roof]], { closed: true, fill: C.paper, w: lw * 0.7, seed: sd + 1 + j }));   // the knee brackets
      if ((((Math.round(px / bay) - buoy) % 3) + 3) % 3 === 0) {   // a lifebuoy on its hook
        const by = floor - h - 150, R = 44;
        IB.seg(ctx, px, by - R - 14, px, by - R + 4, { w: lw * 1.2, seed: sd + 3 });
        IB.oval(ctx, px, by, R, R, { fill: C.paper, w: lw, n: 20, seed: sd + 4 });
        IB.oval(ctx, px, by, R * 0.52, R * 0.52, { fill: C.bg, w: lw * 0.8, n: 16, seed: sd + 5 });
        for (let q = 0; q < 4; q++) { const a = q * PI / 2 + PI / 4, c = Math.cos(a), sn = Math.sin(a), a2 = a + 0.32, c2 = Math.cos(a2), s2 = Math.sin(a2); IB.ink(ctx, [[px + c * R * 0.54, by + sn * R * 0.54], [px + c * R * 0.98, by + sn * R * 0.98], [px + c2 * R * 0.98, by + s2 * R * 0.98], [px + c2 * R * 0.54, by + s2 * R * 0.54]], { closed: true, smooth: false, fill: C.charcoal, w: lw * 0.4, seed: sd + 6 + q }); }
        IB.ink(ctx, [[px - R * 0.8, by - R * 0.5], [px - R * 1.1, by + R * 0.3], [px - R * 0.7, by + R * 0.95]], { w: lw * 0.6, seed: sd + 11 });   // its grab line
      }
    }
  };

  /* deckChair(ctx, at, opts) — a wooden steamer chair side on, at = the floor under its middle: a long reclining back, a cane seat and a leg rest reaching forward toward dir, arms, a mustard frame. rot tips the whole chair about the foot it is skidding on (+ lifts its back end for dir 1); s (1: 380 px long, for a 400 px sitter); lw, seed. Returns { seat: the hips' place for a sitter, rest: where the heels go }. */
  IB.deckChair = (ctx, [x, floor], o = {}) => {
    const { dir = 1, rot = 0, s = 1, seed = 9900 } = o, lw = o.lw || 3, F = C.mustard;
    const P = ([u, v]) => { const px = u * s * dir, py = v * s, c = Math.cos(rot * dir), sn = Math.sin(rot * dir), ox = 180 * s * dir; return [x + ox + (px - ox) * c - py * sn, floor + (px - ox) * sn + py * c]; };   // turned about the leg rest's foot
    const bar = (a, b, wd, sd) => IB.tube(ctx, [P(a), P(b)], { w: wd * s, edge: lw * 0.8, fill: F, seed: seed + sd });
    bar([-150, 0], [-118, -128], 14, 1);   // the back legs
    IB.ink(ctx, [P([-112, -122]), P([-204, -296]), P([-176, -306]), P([-86, -134])], { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 2 });   // the back's cane
    IB.ink(ctx, [P([-100, -128]), P([60, -112]), P([62, -96]), P([-96, -112])], { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 3 });   // the seat
    IB.ink(ctx, [P([60, -112]), P([188, -66]), P([184, -52]), P([58, -96])], { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 4 });   // the leg rest
    for (let i = 1; i < 6; i++) { const u = i / 6; IB.seg(ctx, ...P([MG.lerp(-110, -194, u) + 6, MG.lerp(-128, -298, u)]), ...P([MG.lerp(-90, -178, u) + 4, MG.lerp(-130, -302, u)]), { w: lw * 0.4, color: GREY, seed: seed + 10 + i }); }   // the cane's weave across the back
    bar([-204, -298], [-112, -122], 12, 5); bar([-100, -122], [188, -62], 12, 6);   // the frame rails
    bar([44, -104], [62, 0], 14, 7); bar([176, -60], [186, 0], 12, 8);   // the front legs
    bar([-126, -190], [40, -172], 12, 9); bar([30, -172], [44, -108], 10, 10);   // the arm and its post
    return { seat: P([-40, -118]), rest: P([150, -78]) };
  };

  /* deckBench(ctx, at, opts) — a slatted deck bench without a back, seen side on along its length, at = the floor under its middle: a mustard seat of three slats w px long h px up on two cast-iron ends with scrolled feet. lw, seed. Returns the y of the seat's top. */
  IB.deckBench = (ctx, [x, floor], o = {}) => {
    const { w = 320, h = 112, seed = 9950 } = o, lw = o.lw || 3, top = floor - h;
    [-1, 1].forEach((d, i) => {   // the iron ends
      const ex = x + d * (w / 2 - 40);
      IB.ink(ctx, [[ex - 34, floor], [ex - 26, floor - 10], [ex - 8, top + 30], [ex - 12, top + 10], [ex + 12, top + 10], [ex + 8, top + 30], [ex + 26, floor - 10], [ex + 34, floor], [ex + 16, floor - 4], [ex, top + 50], [ex - 16, floor - 4]], { closed: true, fill: C.charcoal, w: lw * 0.8, seed: seed + i });
    });
    IB.ink(ctx, IB.rect(x - w / 2, top, w, 18), { closed: true, smooth: false, fill: C.mustard, w: lw, seed: seed + 3 });
    IB.seg(ctx, x - w / 2 + 4, top + 7, x + w / 2 - 4, top + 7, { w: lw * 0.5, seed: seed + 4 });
    IB.ink(ctx, IB.rect(x - w / 2 + 6, top + 18, w - 12, 10), { closed: true, smooth: false, fill: C.mustard, w: lw * 0.8, seed: seed + 5 });
    IB.shade(ctx, x - w / 2, floor - 16, w, 16, { from: 'bottom', alpha: 0.3, seed: seed + 6 });
    return top;
  };
  /* ---------- the wireless room (night: line-work, the stage grey for fills, pale yellow only in the lamp and the spark) ---------- */
  /* morseKey(ctx, at, opts) — a telegraph key on its base, at = the base's front edge on the desk: a long brass lever on a pivot post with a round black knob at the front; down (0..1) presses the knob onto its contact. s (1: 150 px long), lw, night, seed. Returns the top of the knob. */
  IB.morseKey = (ctx, [x, y], o = {}) => {
    const { down = 0, s = 1, night = false, seed = 10000 } = o, lw = o.lw || 3, F = night ? C.bg : C.paper;
    IB.ink(ctx, [[x, y], [x, y - 12 * s], [x + 150 * s, y - 12 * s], [x + 150 * s, y]], { closed: true, smooth: false, fill: F, w: lw, seed });   // the base
    IB.box(ctx, x + 86 * s, y - 40 * s, 14 * s, 28 * s, { fill: F, w: lw * 0.8, seed: seed + 1 });   // the pivot post
    IB.box(ctx, x + 24 * s, y - 24 * s, 10 * s, 12 * s, { fill: F, w: lw * 0.7, seed: seed + 2 });   // the contact
    const a = -0.1 * clamp(down), px = x + 93 * s, py = y - 36 * s, kx = x + 18 * s, ky = py + (kx - px) * Math.tan(-a) - 4 * s, bx = x + 140 * s, by = py + (bx - px) * Math.tan(-a);
    IB.ink(ctx, [[bx, by], [kx, ky]], { w: lw * 2.2, seed: seed + 3 });   // the lever
    IB.ink(ctx, [[bx, by], [kx, ky]], { w: lw * 0.9, color: F, seed: seed + 4, grain: 0 });
    IB.ink(ctx, IB.ellipse(kx, ky - 8 * s, 18 * s, 10 * s, 14), { closed: true, fill: C.charcoal, w: lw * 0.8, seed: seed + 5 });   // the knob
    return [kx, ky - 16 * s];
  };

  /* wirelessDesk(ctx, at, opts) — the operator's desk side on, at = the floor under its left end: a top w px long and top px high on a drawer pedestal at the right and a leg at the left, the key (IB.morseKey) nearest the sitter at the left (down presses it), the receiver beyond it (a box with a tuning dial and two knobs, a glass-domed detector on top), the transmitter cabinet at the right end (a dial, a throw switch, an induction coil on top and the spark gap: two balls on posts), a message pad lying at the left edge and, when phones is true, a headset put down on the receiver. spark: the drawing of a spark (0-1: a yellow bolt across the gap and rays; null for none). night, lw, seed. Returns { key (the knob's top), gap (the middle of the spark gap), lead (where the aerial lead leaves the top of the frame), pad, ear (where the headset's cord plugs in) }. */
  IB.wirelessDesk = (ctx, [x, floor], o = {}) => {
    const { w = 760, top = 200, spark = null, down = 0, phones = false, night = false, seed = 10050 } = o, lw = o.lw || 3, F = night ? C.bg : C.paper, ty = floor - top;
    IB.ink(ctx, [[x, ty], [x + w, ty], [x + w, ty + 22], [x, ty + 22]], { closed: true, smooth: false, fill: F, w: lw, seed });   // the top
    IB.box(ctx, x + 14, ty + 22, 26, top - 22, { fill: F, w: lw * 0.9, seed: seed + 1 });   // the left leg
    IB.box(ctx, x + w - 230, ty + 22, 220, top - 22, { fill: F, w: lw, seed: seed + 2 });   // the drawers
    [0.3, 0.62].forEach((u, i) => { const dy = ty + 22 + (top - 22) * u; IB.seg(ctx, x + w - 230, dy, x + w - 10, dy, { w: lw * 0.7, seed: seed + 3 + i }); IB.box(ctx, x + w - 140, dy - (top - 22) * 0.17, 40, 8, { fill: F, w: lw * 0.6, seed: seed + 5 + i }); });
    IB.shade(ctx, x + 40, ty + 22, w - 270, 40, { from: 'top', alpha: 0.3, seed: seed + 7 });
    // the receiver
    const rx = x + w * 0.36, rw = w * 0.26, rh = 120;
    IB.box(ctx, rx, ty - rh, rw, rh, { fill: F, w: lw, seed: seed + 10 });
    IB.ink(ctx, IB.ellipse(rx + rw * 0.36, ty - rh * 0.45, 34, 34, 16, PI, 2 * PI), { closed: true, fill: C.paper, w: lw * 0.7, seed: seed + 11 });   // the tuning dial
    for (let i = 0; i < 5; i++) { const a = PI + (i + 0.5) * (PI / 5); IB.seg(ctx, rx + rw * 0.36 + Math.cos(a) * 24, ty - rh * 0.45 + Math.sin(a) * 24, rx + rw * 0.36 + Math.cos(a) * 32, ty - rh * 0.45 + Math.sin(a) * 32, { w: lw * 0.4, seed: seed + 12 + i }); }
    [0.72, 0.88].forEach((u, i) => IB.oval(ctx, rx + rw * u, ty - rh * 0.4, 12, 12, { fill: C.charcoal, w: lw * 0.6, n: 10, seed: seed + 18 + i }));
    IB.box(ctx, rx + rw * 0.6, ty - rh - 14, 30, 14, { fill: F, w: lw * 0.6, seed: seed + 20 });
    IB.ink(ctx, IB.ellipse(rx + rw * 0.6 + 15, ty - rh - 14, 15, 22, 12, PI, 2 * PI), { w: lw * 0.6, seed: seed + 21 });   // the detector's glass dome
    const ear = [rx + rw * 0.1, ty - rh * 0.3];
    IB.oval(ctx, ear[0], ear[1], 6, 6, { fill: C.charcoal, w: lw * 0.4, n: 6, seed: seed + 22 });
    if (phones) IB.headset(ctx, [rx + rw * 0.4, ty - rh], { lw, night, seed: seed + 23 });
    // the transmitter
    const cx = x + w * 0.64, cw = w * 0.34, ch = 240, ctop = ty - ch;
    IB.box(ctx, cx, ctop, cw, ch, { fill: F, w: lw, seed: seed + 30 });
    IB.box(ctx, cx + 14, ctop + 14, cw - 28, ch - 28, { w: lw * 0.5, seed: seed + 31 });
    IB.oval(ctx, cx + cw * 0.34, ctop + ch * 0.42, 40, 40, { fill: C.paper, w: lw * 0.8, n: 18, seed: seed + 32 });
    IB.seg(ctx, cx + cw * 0.34, ctop + ch * 0.42, cx + cw * 0.34 + 26, ctop + ch * 0.42 - 20, { w: lw * 0.9, seed: seed + 33 });
    IB.box(ctx, cx + cw * 0.66, ctop + ch * 0.3, 40, 70, { fill: F, w: lw * 0.6, seed: seed + 34 });   // the throw switch
    IB.seg(ctx, cx + cw * 0.66 + 20, ctop + ch * 0.3 + 60, cx + cw * 0.66 + 34, ctop + ch * 0.3 + 6, { w: lw * 1.4, seed: seed + 35 });
    IB.box(ctx, cx + cw * 0.5, ctop - 64, cw * 0.4, 64, { fill: F, w: lw * 0.9, seed: seed + 36 });   // the induction coil
    for (let i = 1; i < 8; i++) IB.seg(ctx, cx + cw * 0.5 + (i * cw * 0.4) / 8, ctop - 62, cx + cw * 0.5 + (i * cw * 0.4) / 8 - 6, ctop - 2, { w: lw * 0.4, color: GREY, seed: seed + 37 + i });
    const gy = ctop - 40, g0 = cx + cw * 0.12, g1 = cx + cw * 0.36, gap = [(g0 + g1) / 2 + 2, gy];
    [g0, g1].forEach((gx, i) => { IB.box(ctx, gx - 4, gy, 8, 40, { fill: F, w: lw * 0.6, seed: seed + 46 + i }); IB.oval(ctx, gx + (i ? -10 : 10), gy, 12, 12, { fill: night ? C.bg : C.mustard, w: lw * 0.8, n: 10, seed: seed + 48 + i }); });
    const lead = [cx + cw * 0.7, ctop - 64];
    IB.ink(ctx, [lead, [lead[0] + 10, lead[1] - 260], [lead[0] - 40, -400]], { w: lw * 0.7, seed: seed + 50, taper: false });   // the aerial lead, up through the deck-head
    if (spark != null && spark >= 0 && spark < 2) {
      const a0 = g0 + 22, a1 = g1 - 22, r = MG.rng(seed + 60 + spark * 7), pts = [[a0, gy]];
      for (let i = 1; i < 5; i++) pts.push([lerp(a0, a1, i / 5), gy + (r() - 0.5) * 22]);
      pts.push([a1, gy]);
      IB.ink(ctx, pts, { w: lw * 2.6, color: C.ink, seed: seed + 61, smooth: false });
      IB.ink(ctx, pts, { w: lw * 1.3, color: C.yellow, seed: seed + 62, smooth: false, grain: 0 });
      IB.burst(ctx, gap, { r0: 30 + spark * 10, r1: 52 + spark * 16, n: 6, a0: -2.8, da: 0.5, w: lw * 0.7, color: C.mustard, seed: seed + 63 + spark * 5 });
    }
    // the key in front of the cabinet, the pad at the left
    const key = IB.morseKey(ctx, [x + w * 0.16, ty], { down, s: 0.9, lw, night, seed: seed + 70 });
    IB.ink(ctx, [[x + w * 0.02, ty], [x + w * 0.02 + 6, ty - 8], [x + w * 0.09, ty - 8], [x + w * 0.09, ty]], { closed: true, smooth: false, fill: C.paper, w: lw * 0.7, seed: seed + 80 });
    return { key, gap, lead: [lead[0] - 40, -400], pad: [x + w * 0.055, ty - 8], ear };
  };

  /* headset(ctx, at, opts) — a pair of headphones put down on a desk, at = where they rest: the band arched over two cups seen side on, its cord trailing off. rot, s (1: 80 px across), lw, night, seed. */
  IB.headset = (ctx, [x, y], o = {}) => {
    const { rot = 0, s = 1, night = false, seed = 10150 } = o, lw = o.lw || 3, F = night ? C.bg : C.paper;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    IB.ink(ctx, IB.ellipse(0, -14, 40, 34, 14, PI * 1.05, PI * 1.95), { w: (lw * 2.4) / s, seed });
    IB.ink(ctx, IB.ellipse(0, -14, 40, 34, 14, PI * 1.05, PI * 1.95), { w: (lw * 0.9) / s, color: F, seed: seed + 1, grain: 0 });
    [-1, 1].forEach((d, i) => IB.ink(ctx, IB.ellipse(d * 36, -10, 12, 14, 12), { closed: true, fill: F, w: lw / s, seed: seed + 2 + i }));
    IB.ink(ctx, [[-36, 2], [-60, 10], [-90, 4]], { w: (lw * 0.6) / s, seed: seed + 4 });
    ctx.restore();
  };

  /* cabinLamp(ctx, hook, opts) — a lamp hanging on its flex from the deck-head at `hook`: a conical shade and a bulb under it, lit pale yellow with short rays (IB.lampGlow) that hold still when k does. len (flex, 120), lit, k, lw, night, seed. */
  IB.cabinLamp = (ctx, [x, y], o = {}) => {
    const { len = 120, lit = true, k = 0, night = false, seed = 10200 } = o, lw = o.lw || 3, by = y + len;
    IB.seg(ctx, x, y, x, by, { w: lw * 0.7, seed });
    IB.ink(ctx, [[x - 10, by], [x + 10, by], [x + 46, by + 40], [x - 46, by + 40]], { closed: true, smooth: false, fill: night ? C.bg : C.paper, w: lw, seed: seed + 1 });
    if (lit) IB.lampGlow(ctx, [x, by + 48], { r: 8, len: 22, rays: 7, lw: lw * 0.8, k, seed: seed + 2 });
    else IB.oval(ctx, x, by + 48, 8, 8, { fill: C.paper, w: lw * 0.6, n: 8, seed: seed + 2 });
  };

  /* shipClock(ctx, at, opts) — a ship's clock on the bulkhead at `at`: a bezel of radius r round a face with twelve ticks and no numerals, hour and minute hands, and a thin second hand at `sec` (seconds; step it once a second on the beat, it is a machine). min, hr (decimal), night, lw, seed. */
  IB.shipClock = (ctx, [x, y], o = {}) => {
    const { r = 70, sec = 0, min = 10, hr = 11.2, night = false, seed = 10250 } = o, lw = o.lw || 3;
    IB.oval(ctx, x, y, r, r, { fill: night ? C.bg : C.mustard, w: lw, n: 24, seed });
    IB.oval(ctx, x, y, r * 0.84, r * 0.84, { fill: C.paper, w: lw * 0.7, n: 24, seed: seed + 1 });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI, r0 = r * (i % 3 ? 0.68 : 0.58); IB.seg(ctx, x + Math.cos(a) * r0, y + Math.sin(a) * r0, x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78, { w: lw * (i % 3 ? 0.5 : 0.9), seed: seed + 2 + i }); }
    const hand = (u, len, wd, sd, col = C.ink) => { const a = u * 2 * PI - PI / 2; IB.ink(ctx, [[x - Math.cos(a) * len * 0.15, y - Math.sin(a) * len * 0.15], [x + Math.cos(a) * len, y + Math.sin(a) * len]], { w: wd, color: col, seed: sd }); };
    hand(hr / 12, r * 0.45, lw * 1.6, seed + 20); hand(min / 60, r * 0.66, lw * 1.1, seed + 21); hand(sec / 60, r * 0.72, lw * 0.5, seed + 22, GREY);
    IB.oval(ctx, x, y, 4, 4, { fill: C.ink, w: 0, n: 6, seed: seed + 23 });
  };

  /* cabinDoor(ctx, at, opts) — a steel cabin door in the bulkhead, at = [its left edge, the floor]: a frame with round corners standing on a raised sill, the leaf with a round port in it and a lever handle; open (0..1) swings the leaf on its left hinges into the room until it stands edge-on, the doorway behind left empty but for the corridor's floor line. w (170), h (430), lw, night, seed. */
  IB.cabinDoor = (ctx, [x, floor], o = {}) => {
    const { w = 170, h = 430, open = 0, night = false, seed = 10300 } = o, lw = o.lw || 3, F = night ? C.bg : C.paper, sill = 30, top = floor - sill - h;
    const frame = (g) => [[x - g, floor - sill], [x - g, top + 30 - g], [x + 30 - g, top - g], [x + w - 30 + g, top - g], [x + w + g, top + 30 - g], [x + w + g, floor - sill]];
    IB.ink(ctx, frame(18), { closed: true, smooth: false, fill: F, w: lw, seed });
    IB.ink(ctx, frame(0), { closed: true, smooth: false, fill: C.bg, w: lw * 0.8, seed: seed + 1 });
    if (open > 0) IB.seg(ctx, x, floor - sill - 4, x + w, floor - sill - 40, { w: lw * 0.5, color: GREY, seed: seed + 2 });   // the corridor's floor beyond
    IB.box(ctx, x - 24, floor - sill, w + 48, sill, { fill: F, w: lw, seed: seed + 3 });   // the sill
    const lw2 = w * Math.cos(clamp(open) * PI * 0.5), edge = open > 0.98;
    const leaf = edge ? [[x - 14, top + 6], [x + 8, top + 18], [x + 8, floor - sill - 6], [x - 14, floor - sill]] : [[x + 2, floor - sill], [x + 2, top + 30], [x + 30, top + 2], [x + lw2 - 2, top + 2], [x + lw2 - 2, floor - sill]];
    IB.ink(ctx, leaf, { closed: true, smooth: false, fill: F, w: lw, seed: seed + 4 });
    if (!edge && lw2 > 60) {
      const pr = Math.min(32, lw2 * 0.22);
      IB.ink(ctx, IB.ellipse(x + lw2 * 0.5, top + 110, pr, 32, 14), { closed: true, fill: C.bg, w: lw * 0.9, seed: seed + 5 });
      IB.seg(ctx, x + lw2 - 30, top + h * 0.55, x + lw2 - 30 - Math.min(60, lw2 * 0.4), top + h * 0.55 + 6, { w: lw * 1.6, seed: seed + 6 });
    }
  };

  /* morseMarks(ctx, marks, opts) — the signal as marks, not letters: marks [{ x, y, kind: 'dot' | 'dash', s, faint }]: a dot is a round ink spot, a dash a short thick bar; faint ones are pale and smaller (a reply heard far off). seed. */
  IB.morseMarks = (ctx, marks, o = {}) => {
    const seed = o.seed || 10400;
    marks.forEach((m, i) => {
      const s = (m.s || 1) * (m.faint ? 0.7 : 1), col = m.faint ? PALE : C.ink;
      if (m.kind === 'dash') IB.ink(ctx, [[m.x - 18 * s, m.y], [m.x + 18 * s, m.y]], { w: 10 * s, color: col, seed: seed + i, taper: false });
      else IB.oval(ctx, m.x, m.y, 6.5 * s, 6.5 * s, { fill: col, w: 0, n: 8, seed: seed + i });
    });
  };

  /* crackle(ctx, at, opts) — static: n small zigzags flicking out round `at`, grey, re-rolled every drawing (k, on twos). r (40: how far out), s, lw, seed. */
  IB.crackle = (ctx, [x, y], o = {}) => {
    const { k = 0, r = 40, s = 1, n = 4, seed = 10450 } = o, lw = o.lw || 2.4, R = MG.rng(seed + k * 13);
    for (let i = 0; i < n; i++) {
      const a = R() * 2 * PI, d = r * (0.8 + R() * 0.5), cx = x + Math.cos(a) * d, cy = y + Math.sin(a) * d, L = (10 + R() * 10) * s, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
      IB.ink(ctx, [[cx, cy], [cx + ux * L * 0.33 + nx * 5 * s, cy + uy * L * 0.33 + ny * 5 * s], [cx + ux * L * 0.66 - nx * 5 * s, cy + uy * L * 0.66 - ny * 5 * s], [cx + ux * L, cy + uy * L]], { w: lw, color: GREY, seed: seed + i + k, smooth: false });
    }
  };

  /* messagePad(ctx, at, opts) — the operator's message pad seen from above, at = its top left: a paper block w x h under a charcoal binding strip, the message written on it as rows of morse marks and wavy pencil runs (no letters): written 0..1 is how much of it is down so far, in writing order (the end of the last mark is where the pencil is: returned as `tip`). tear (0-3, drawings since it was torn off): the top sheet lifts away from the binding, curling. loose: the torn sheet alone (rot turns it, for one held in a hand). s, lw, seed. */
  const MSG = [   // [row, kind, x0, x1]: a mark (dot or dash at x0), a wavy run of pencil or a line from x0 to x1, in writing order
    [0, 'dot', 0.08], [0, 'dot', 0.13], [0, 'dash', 0.21], [0, 'dot', 0.3], [0, 'dash', 0.38], [0, 'dash', 0.48], [0, 'dot', 0.57], [0, 'dot', 0.62], [0, 'dash', 0.7], [0, 'dot', 0.79],
    [1, 'run', 0.08, 0.42], [1, 'run', 0.48, 0.86], [2, 'run', 0.08, 0.6], [2, 'dash', 0.68], [2, 'dot', 0.77], [3, 'run', 0.08, 0.34], [3, 'line', 0.4, 0.9],
  ];
  IB.messagePad = (ctx, [x, y], o = {}) => {
    const { w = 420, h = 300, written = 1, tear = null, loose = false, rot = 0, s = 1, seed = 10500 } = o, lw = (o.lw || 3) / s;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    if (!loose) { IB.box(ctx, 6, 8, w, h, { fill: C.paper, w: lw * 0.7, seed }); IB.box(ctx, 0, 0, w, h, { fill: C.paper, w: lw, seed: seed + 1 }); IB.box(ctx, -4, -6, w + 8, 34, { fill: C.charcoal, w: lw, seed: seed + 2 }); }
    const lift = tear == null || loose ? 0 : [0.25, 0.6, 1, 1][Math.min(3, tear)];
    if (lift > 0) { ctx.save(); ctx.translate(w * 0.5, 28); ctx.rotate(-0.25 * lift); ctx.translate(-w * 0.5 + 40 * lift, -28 - 60 * lift); }
    const top = loose ? 0 : 28, H = h - top;
    if (lift > 0 || loose) IB.ink(ctx, [[0, top], [w * 0.2, top + 4], [w * 0.4, top - 3], [w * 0.6, top + 3], [w * 0.8, top - 2], [w, top + 2], [w, h], [0, h]], { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 3 });   // the sheet with its torn top edge
    const n = Math.round(MSG.length * clamp(written));
    let tip = [w * 0.08, top + H * 0.2];
    MSG.slice(0, n).forEach(([row, kind, u0, u1], i) => {
      const ry = top + H * (0.2 + row * 0.2);
      if (kind === 'run') { const pts = []; for (let j = 0; j <= 14; j++) pts.push([lerp(u0, u1, j / 14) * w, ry + Math.sin(j * 2.1 + i) * 9 + (j % 3 === 1 ? -6 : 0)]); IB.ink(ctx, pts, { w: lw * 0.7, color: GREY, seed: seed + 20 + i }); tip = pts[pts.length - 1]; }
      else if (kind === 'line') { IB.ink(ctx, [[u0 * w, ry + 4], [u1 * w, ry + 2]], { w: lw * 0.8, color: GREY, seed: seed + 20 + i }); tip = [u1 * w, ry + 2]; }
      else { IB.morseMarks(ctx, [{ x: u0 * w, y: ry, kind, s: 0.9 }], { seed: seed + 40 + i }); tip = [u0 * w + (kind === 'dash' ? 16 : 0), ry]; }
    });
    if (lift > 0) ctx.restore();
    ctx.restore();
    const c = Math.cos(rot), sn = Math.sin(rot);
    return { tip: [x + (tip[0] * c - tip[1] * sn) * s, y + (tip[0] * sn + tip[1] * c) * s] };
  };

  /* aerialWaves(ctx, at, opts) — a signal going out from an aerial at `at`: a pair of arcs either side born every second drawing (k, on twos), each spreading `step` px a drawing and fading for four drawings; faint: pale (a reply coming in). r0 (16), step (22), lw, seed. */
  IB.aerialWaves = (ctx, [x, y], o = {}) => {
    const { k = 0, r0 = 16, step = 22, faint = false, seed = 10600 } = o, lw = o.lw || 2.4;
    for (let age = k % 2; age < 8; age += 2) {
      const born = k - age;
      if (born < 0) continue;
      const r = r0 + age * step;
      [0, PI].forEach((a0, i) => IB.ink(ctx, IB.ellipse(x, y, r, r * 0.9, 8, a0 - 0.55, a0 + 0.55), { w: lw * (1 - age * 0.09), color: faint ? PALE : C.ink, seed: seed + i + (born % 7) * 3 }));
    }
  };
  /* ---------- the rescue at dawn (pale line-work: no fills at all, pale yellow only in the low sun and the ship's lamps) ---------- */
  /* dawnSun(ctx, at, opts) — the sun at dawn as a pale outline on the horizon, at = [its middle x, the horizon y]: the part of a circle of radius r above the horizon (rise 0..1: how much of it is up), drawn in a thin pale yellow line with short rays round it that stand still (the reference never boils); a second, broken line of its glitter lies on the water under it. lw, seed. */
  IB.dawnSun = (ctx, [x, hy], o = {}) => {
    const { r = 90, rise = 0.5, seed = 10700 } = o, lw = o.lw || 2.6, cy = hy + r - 2 * r * clamp(rise);
    ctx.save(); IB.clipRect(ctx, [x - r * 4, hy - r * 4, r * 8, r * 4]);
    IB.ink(ctx, IB.ellipse(x, cy, r, r, 30), { closed: true, w: lw, color: C.mustard, seed });
    for (let i = 0; i < 11; i++) { const a = PI + ((i + 0.5) / 11) * PI, r0 = r + 14, r1 = r + 30 + (i % 2) * 12; IB.seg(ctx, x + Math.cos(a) * r0, cy + Math.sin(a) * r0, x + Math.cos(a) * r1, cy + Math.sin(a) * r1, { w: lw * 0.8, color: C.yellow, seed: seed + 1 + i }); }
    ctx.restore();
    for (let i = 0; i < 6; i++) { const w = r * (1.2 - i * 0.16), y = hy + 14 + i * 16; IB.seg(ctx, x - w / 2 + (i % 2) * 14, y, x + w / 2 - (i % 3) * 10, y, { w: lw * 0.7, color: C.yellow, seed: seed + 20 + i }); }   // its glitter on the water
  };

  /* rescueShip(ctx, opts) — the ship that comes to the boats: a smaller steamer than the liner, side on and in line-work only: a long low hull with a raised forecastle and a straight stem, a bridge house forward, one tall raked funnel with a band, two masts and their stays. at = the waterline amidships, s (1: 1000 px long), dir (1 bow right). lights 0..1: how many of her lamps are lit, in order (the masthead lamp first, then the bridge, then the ports): pale yellow cores with rays (IB.lampGlow) that turn a little each drawing k; smoke: a thin pale trail from the funnel (k). lw, seed. */
  IB.rescueShip = (ctx, o = {}) => {
    const { at = [960, 700], s = 1, dir = 1, lights = 1, k = 0, smoke = true, seed = 10750 } = o, lw = (o.lw || 2.6) / s, col = GREY;
    ctx.save(); ctx.translate(at[0], at[1]); ctx.scale(s * dir, s);
    const line = (pts, sd, w = 1, closed = false) => IB.ink(ctx, pts, { w: lw * w, color: col, seed: seed + sd, closed, smooth: false });
    line([[-500, -60], [-470, 0], [470, 0], [500, -96], [380, -96], [380, -70], [-500, -60]], 1, 1.1, true);   // the hull, the forecastle raised at the bow
    line([[-470, -8], [470, -8]], 2, 0.5);
    line([[150, -70], [150, -150], [300, -150], [300, -70]], 3);   // the bridge house
    line([[140, -150], [310, -150], [310, -164], [140, -164]], 4, 0.8, true);
    for (let i = 0; i < 4; i++) line([[166 + i * 36, -128], [186 + i * 36, -128], [186 + i * 36, -112], [166 + i * 36, -112]], 5 + i, 0.6, true);
    line([[-60, -66], [-40, -300], [30, -300], [20, -66]], 10);   // the funnel, raked
    line([[-46, -250], [26, -250]], 11, 0.7); line([[-44, -232], [24, -232]], 12, 0.7);
    line([[360, -96], [350, -420]], 13, 0.9); line([[-330, -62], [-340, -390]], 14, 0.9);   // the masts
    line([[350, -420], [500, -96]], 15, 0.4); line([[350, -420], [-340, -390]], 16, 0.4); line([[-340, -390], [-500, -60]], 17, 0.4);
    line([[-420, -62], [-420, -92], [-280, -92], [-280, -64]], 18, 0.6);   // a deckhouse aft
    const L = [[350, -420], [300, -140], [430, -60], ...Array.from({ length: 9 }, (_, i) => [-400 + i * 80, -34])];
    L.slice(0, Math.round(L.length * clamp(lights))).forEach(([px, py], i) => IB.lampGlow(ctx, [px, py], { r: i < 3 ? 9 : 6, rays: i < 3 ? 6 : 4, len: i < 3 ? 22 : 12, lw: lw * 0.8, k, seed: seed + 30 + i }));
    if (smoke) for (let i = 0; i < 5; i++) { const n = i + (k % 2) * 0.5; IB.ink(ctx, [[-10 - n * 70, -310 - n * 18], [-50 - n * 70, -322 - n * 20], [-90 - n * 70, -316 - n * 22]], { w: lw * (0.9 - i * 0.12), color: PALE, seed: seed + 50 + i }); }
    ctx.restore();
  };

  /* ropeLadder(ctx, top, bottom, opts) — a rope ladder hanging from `top` (the middle of its head on the rail) to `bottom`: two side ropes and a wooden rung every `sp` px, w wide; sway (px) bows it out at the bottom. Line-work (night or dawn). lw, seed. Returns rung(i): the middle of rung i counted up from the bottom, and n, the number of rungs. */
  IB.ropeLadder = (ctx, top, bottom, o = {}) => {
    const { w = 60, sp = 50, sway = 0, seed = 10800 } = o, lw = o.lw || 3, n = Math.floor(Math.hypot(bottom[0] - top[0], bottom[1] - top[1]) / sp);
    const at = (u) => [lerp(top[0], bottom[0], u) + sway * u * u, lerp(top[1], bottom[1], u)];
    const rung = (i) => at(1 - (i * sp) / Math.hypot(bottom[0] - top[0], bottom[1] - top[1]));
    [-1, 1].forEach((d, j) => { const pts = []; for (let i = 0; i <= 12; i++) { const p = at(i / 12); pts.push([p[0] + (d * w) / 2, p[1]]); } IB.ink(ctx, pts, { w: lw * 0.9, seed: seed + j }); });
    for (let i = 0; i <= n; i++) { const p = rung(i); IB.ink(ctx, [[p[0] - w / 2 - 6, p[1]], [p[0] + w / 2 + 6, p[1]], [p[0] + w / 2 + 6, p[1] + 9], [p[0] - w / 2 - 6, p[1] + 9]], { closed: true, smooth: false, fill: C.bg, w: lw * 0.8, seed: seed + 3 + (i % 30) }); }
    return { rung, n };
  };

  /* oar(ctx, hands, lock, opts) — a lifeboat's oar seen from the side: from its handle in the rower's fists (`hands`) over the rowlock (`lock`, on the gunwale) and on outboard to the blade, len px in all (inboard: the share from the handle to the lock); the blade dips into the water when it is below `water` (drawn cut by a few ripple strokes there). Line-work. lw, seed. */
  IB.oar = (ctx, hands, lock, o = {}) => {
    const { len = 420, inboard = 0.3, water = null, seed = 10850 } = o, lw = o.lw || 3, ux = lock[0] - hands[0], uy = lock[1] - hands[1], m = Math.hypot(ux, uy) || 1, L = len * (1 - inboard), end = [lock[0] + (ux / m) * L, lock[1] + (uy / m) * L];
    IB.ink(ctx, [hands, end], { w: lw * 2.4, seed });
    IB.ink(ctx, [hands, end], { w: lw * 0.9, color: C.bg, seed: seed + 1, grain: 0 });
    const bw = 16, nx = -uy / m, ny = ux / m, b0 = [end[0] - (ux / m) * 90, end[1] - (uy / m) * 90];
    IB.ink(ctx, [[b0[0] + nx * 5, b0[1] + ny * 5], [end[0] + nx * bw, end[1] + ny * bw], [end[0] - nx * bw, end[1] - ny * bw], [b0[0] - nx * 5, b0[1] - ny * 5]], { closed: true, fill: C.bg, w: lw * 0.9, seed: seed + 2 });   // the blade
    IB.oval(ctx, lock[0], lock[1], 7, 7, { w: lw * 0.8, n: 8, seed: seed + 3 });
    if (water != null && end[1] > water - 4) [-1, 1].forEach((d, i) => IB.ink(ctx, [[end[0] + d * 24, water + 2], [end[0] + d * 44, water - 4], [end[0] + d * 66, water + 2]], { w: lw * 0.7, color: GREY, seed: seed + 4 + i }));
    return { blade: end };
  };
})(window);
