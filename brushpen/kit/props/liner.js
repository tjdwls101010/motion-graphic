/* props/liner.js — an ocean liner of the early twentieth century and the places a voyage on her happens, newly designed for this repository: no real ship's name, livery or silhouette. She has two raked funnels in yellow with one navy band (no black tops), a white hull with a charcoal boot-top at the waterline and a mustard sheer line, a raised forecastle, a wireless aerial strung between two masts and a crow's nest on the foremast. Drawn in the IBM brush-pen look: white fills and ink outlines, a colour or two, graphite only where things meet or fold. At night (opts.night) nothing is filled dark: the hull and the sea are line-work, the sky is graphite stipple and stars, and the only colour is a few pale yellow lights. Also here: the sea as short strokes redrawn on twos, the bow wave and wake, a pier with pilings, bollards, a gas lamp and a steamer trunk, the gangway, paper streamers that stretch and snap, the wheel, the engine telegraph and the wheelhouse windows, the crow's nest and its bell, an iceberg in line-work (side and overhead), the ship from overhead, a close stretch of hull plating that can be scraped, the rail, a dining salon (arched windows with the horizon, a chandelier, a round table, bentwood chairs, tableware and a waiter's tower of trays), lifeboats (side-on and end-on) on davits with their falls, a boat's splash, ice chunks, and the night sky. Needs ink.js, time.js and marks.js; adds to the global IB. */
(function (g) {
  const MG = g.MG, IB = g.IB, C = IB.C, PI = Math.PI;
  const { lerp, clamp } = MG;
  const GREY = '#8a8a8a', PALE = '#b8b8b8';

  /* LINER — the ship's measurements in its own units (1 = 1 px at s 1, facing +x, the origin on the waterline amidships, y up negative): length 1600 (bow at +800, stern at -800), main deck at -150 (rising to -172 at the bow), boat deck at -252, funnels at x 120 and -210 rising to -490, the foremast at 610 with its crow's nest floor at -430, a shell door for the gangway at x -330. At s 1 a metre is about 6 px. */
  const L = (IB.LINER = { len: 1600, deck: -150, boat: -252, funnels: [120, -210], funTop: -490, rake: 26, fore: 610, main: -640, nest: -430, door: -330, boats: [-480, -410, -340, -90, -20, 230, 300] });
  const deckY = (x) => L.deck - 22 * Math.pow(Math.max(0, x) / 800, 2) - 6 * Math.pow(Math.max(0, -x) / 800, 2);
  const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

  /* lampGlow(ctx, at, opts) — a pale yellow light at night: a small yellow core in a thin ink ring and short rays round it (no glow fill: the dark is never painted). r (core radius, 5), rays (6; 0 for none), len (ray length, 2.2 r), lw, k (drawing: the rays turn a little each drawing, on twos), seed. */
  IB.lampGlow = (ctx, [x, y], o = {}) => {
    const { r = 5, rays = 6, lw = 2, k = 0, seed = 7900 } = o, len = o.len || r * 2.2;
    IB.oval(ctx, x, y, r, r, { fill: C.yellow, w: lw * 0.7, n: 10, seed });
    for (let i = 0; i < rays; i++) { const a = (i / rays) * 2 * PI + (k % 3) * 0.17 + MG.hash(seed, i) * 0.3, r0 = r * 1.7, r1 = r0 + len * (0.7 + 0.5 * MG.hash(seed + 1, i + k)); IB.seg(ctx, x + Math.cos(a) * r0, y + Math.sin(a) * r0, x + Math.cos(a) * r1, y + Math.sin(a) * r1, { w: lw * 0.7, color: C.mustard, seed: seed + 3 + i }); }
  };

  /* funnelSmoke(ctx, top, opts) — the smoke out of a funnel as one IB.billow mass: a puff born every 2 drawings at `top`, growing from r0 to r1 as it climbs `rise` px and drifts `wind` px a drawing (negative: aft for a ship facing +x), gone after `life` drawings. k is the drawing number (frame / 2): read it on twos. Draw it in the ship's own coordinates or on the stage. opts: k, wind (-9), rise (5 a drawing), r0 (22), r1 (64), life (16), lw, fill, seed. */
  IB.funnelSmoke = (ctx, [x, y], o = {}) => {
    const { k = 0, wind = -9, rise = 5, r0 = 22, r1 = 64, life = 16, lw = 2.6, seed = 7100 } = o, P = [];
    for (let j = life - 1; j >= 0; j--) {
      const born = 2 * Math.floor(k / 2) - 2 * j, a = (k - born) / life;
      if (a < 0 || a >= 1) continue;
      const n = k - born, wob = (MG.hash(seed, born) - 0.5) * 14;
      P.push({ x: x + wind * n + wob * a, y: y - rise * n * (1 - a * 0.35) - r0 * 0.6, r: lerp(r0, r1, Math.sqrt(a)), age: a * 0.95 });
    }
    if (P.length) IB.billow(ctx, P, { lw, fill: o.fill, seed: seed + 100 * (Math.floor(k / 2) % 2) });
  };

  /* liner(ctx, opts) — the ship side-on. at: [x, y] of the waterline amidships on the stage; s scales it (1 = 1600 px long); dir 1 faces right; roll tips it (rad) about `at`. lw is the outline on screen (3). night: no fills but white superstructure and yellow lit windows (lit: the share of windows lit, 0.6). k: the drawing number for the funnels' smoke (null: no smoke); wind: its drift a drawing in ship units (-9). horn: drawings since the whistle blew (0-7: a jet of steam and sound marks off the forward funnel; null for none). door: true opens the shell door at LINER.door. boats: which of the seven lifeboats still hang in their davits (array of booleans, all by default). Returns { map(p): a ship point in stage px, deck(x), boatDeck(x), nest, door, funnelTops, bow, stern }. */
  IB.liner = (ctx, o = {}) => {
    const { at = [960, 760], s = 0.6, dir = 1, roll = 0, night = false, lit = 0.6, k = null, wind = -9, horn = null, door = false, seed = 7000 } = o;
    const lw = (o.lw || 3) / s, boats = o.boats || L.boats.map(() => true);
    const hull = night ? C.bg : C.paper, sup = night ? C.bg : C.paper, fun = night ? C.bg : C.yellow, lamp = (i) => night && MG.hash(seed + 5, i) < lit;
    ctx.save(); ctx.translate(at[0], at[1]); ctx.rotate(roll); ctx.scale(s * dir, s);
    // masts and rigging behind everything
    const foreTop = [L.fore - 18, -585], mainTop = [L.main - 18, -560];
    IB.ink(ctx, [[L.fore, deckY(L.fore)], foreTop], { w: lw * 1.3, seed: seed + 1 });
    IB.ink(ctx, [[L.main, deckY(L.main)], mainTop], { w: lw * 1.3, seed: seed + 2 });
    IB.seg(ctx, L.fore - 40, -500, L.fore + 18, -500, { w: lw * 0.9, seed: seed + 3 });   // the foremast's yard
    [[foreTop, [800, -176]], [foreTop, [520, deckY(520)]], [mainTop, [-792, -158]], [mainTop, [-560, -205]]].forEach(([a, b], i) => IB.ink(ctx, [a, b], { w: lw * 0.45, seed: seed + 10 + i, taper: false }));
    for (let i = 0; i < 2; i++) IB.ink(ctx, [[foreTop[0], foreTop[1] + 14 + i * 8], [L.fore / 2 + L.main / 2 - 9, -566 + i * 8 + 18], [mainTop[0], mainTop[1] + 14 + i * 8]], { w: lw * 0.4, seed: seed + 15 + i, taper: false });   // the wireless aerial between the mast heads
    IB.ink(ctx, [[L.fore / 2 + L.main / 2 - 9, -548], [-40, -300]], { w: lw * 0.4, seed: seed + 18, taper: false });   // its lead down to the wireless room
    IB.box(ctx, L.fore - 30, L.nest - 28, 26, 28, { fill: sup, w: lw * 0.8, seed: seed + 19 });   // the crow's nest
    // funnels (behind the boat deck's houses)
    const funnelTops = L.funnels.map((fx, i) => {
      const b = -280, t = L.funTop, r = L.rake, sd = seed + 30 + i * 10;
      IB.ink(ctx, [[fx - 37, b], [fx - 35 - r, t], [fx + 35 - r, t], [fx + 37, b]], { closed: true, smooth: false, fill: fun, w: lw, seed: sd });
      const band = (u0, u1, fill) => IB.ink(ctx, [[fx - 37 + 2 - r * u0, b + (t - b) * u0], [fx - 37 + 2 - r * u1, b + (t - b) * u1], [fx + 37 - 2 - r * u1, b + (t - b) * u1], [fx + 37 - 2 - r * u0, b + (t - b) * u0]], { closed: true, smooth: false, fill, w: lw * 0.7, seed: sd + 1 });
      band(0.8, 0.88, night ? C.bg : C.navy);
      IB.ink(ctx, IB.ellipse(fx - r, t, 35, 7, 14), { closed: true, fill: night ? C.bg : C.charcoal, w: lw * 0.8, seed: sd + 2 });   // the open top
      IB.ink(ctx, [[fx + 30, b], [fx + 30 - r * 1.05, t - 12]], { w: lw * 0.6, seed: sd + 3 });   // the steam pipe up its fore side
      if (night && i === 0) IB.ink(ctx, [[fx - 30, b - 30], [fx - 32 - r * 0.6, t + 80]], { w: lw * 0.5, color: GREY, seed: sd + 4 });
      return [fx - r, t];
    });
    // the hull: filled to the waterline, outlined round the sheer, stem and counter, the waterline its own stroke
    const sheer = []; for (let x = -792; x <= 800; x += 64) sheer.push([x, deckY(x)]);
    sheer.push([800, deckY(800)]);
    const stem = [[792, -120], [780, -50], [770, 0]], counter = [[-724, 0], [-766, -40], [-797, -88], [-806, -122], [-800, -146]];
    IB.ink(ctx, sheer.concat(stem, counter), { closed: true, fill: hull, w: 0, seed: seed + 50 });
    if (!night) { ctx.save(); ctx.beginPath(); sheer.concat(stem, counter).forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath(); ctx.clip(); IB.box(ctx, -820, -30, 1640, 40, { fill: C.charcoal, w: 0, seed: seed + 58 }); IB.seg(ctx, -820, -30, 820, -30, { w: lw * 0.7, seed: seed + 59 }); ctx.restore(); }   // the boot-top: charcoal from the waterline up
    IB.ink(ctx, counter.slice().reverse().concat(sheer, stem), { w: lw, seed: seed + 51, taper: false });
    IB.ink(ctx, [[-724, 0], [770, 0]], { w: lw * 0.8, seed: seed + 52, taper: false });
    // the mustard sheer line (a thin line at night) and the hull's ports
    const sl = sheer.map(([x, y]) => [x, y + 12]);
    if (night) IB.ink(ctx, sl.slice(1, -1), { w: lw * 0.5, seed: seed + 53, taper: false });
    else IB.ink(ctx, sl.slice(1, -1), { w: 7, color: C.mustard, seed: seed + 53, taper: false, grain: 0 });
    [[-40, 22, -680, 720], [-78, 22, -720, 740], [-112, 24, -760, 760]].forEach(([y, sp, a, b], row) => {
      for (let x = a, i = 0; x <= b; x += sp, i++) {
        if ((i + row * 3) % 9 === 8) continue;   // ports run in groups, with gaps where the bulkheads are
        if (door && Math.abs(x - L.door) < 34 && y > -90) continue;
        const on = lamp(row * 200 + i);
        IB.oval(ctx, x, y + (x > 0 ? -18 * Math.pow(x / 800, 2) * (row / 2) : 0), 4.6, 4.6, { fill: on ? C.yellow : C.paper, w: lw * 0.5, n: 7, seed: seed + 60 + i });
      }
    });
    if (door) { IB.box(ctx, L.door - 22, -92, 44, 58, { fill: night ? C.yellow : '#dcdcdc', w: lw * 0.8, seed: seed + 55 }); if (!night) IB.shade(ctx, L.door - 20, -90, 40, 54, { from: 'top', alpha: 0.6, seed: seed + 56 }); }
    IB.ink(ctx, [[728, -132], [742, -116], [732, -100]], { w: lw * 0.8, seed: seed + 57 });   // the anchor in its hawse
    // superstructure: two long decks, the bridge, the houses round the funnel bases
    const block = (pts, sd) => IB.ink(ctx, pts, { closed: true, smooth: false, fill: sup, w: lw, seed: sd });
    block([[-560, deckY(-560)], [-560, -205], [480, -205], [480, deckY(480)]], seed + 70);
    for (let x = -540, i = 0; x < 460; x += 30, i++) IB.box(ctx, x, -193, 16, 14, { fill: lamp(400 + i) ? C.yellow : sup, w: lw * 0.55, seed: seed + 80 + i });
    block(rect(-500, -252, 930, 47), seed + 71);
    for (let x = -484, i = 0; x < 410; x += 34, i++) IB.box(ctx, x, -244, 22, 30, { fill: lamp(500 + i) ? C.yellow : sup, w: lw * 0.55, seed: seed + 120 + i });   // the promenade's openings
    block([[380, -252], [380, -298], [482, -298], [482, -290], [470, -290], [470, -252]], seed + 72);   // the bridge and its wing
    for (let i = 0; i < 4; i++) IB.box(ctx, 392 + i * 19, -288, 13, 14, { fill: lamp(600 + i) || night ? (night ? C.yellow : sup) : sup, w: lw * 0.55, seed: seed + 150 + i });
    block(rect(50, -280, 140, 28), seed + 73); block(rect(-280, -280, 140, 28), seed + 74); block(rect(-60, -270, 70, 18), seed + 75);
    block([[-792, -158], [-792, -176], [-700, -176], [-700, deckY(-700)]], seed + 76);   // the poop's house
    // rails along the boat deck, the forecastle and the poop
    const rail = (x0, x1, y0, y1, sd) => { IB.ink(ctx, [[x0, y0 - 12], [x1, y1 - 12]], { w: lw * 0.6, seed: sd, taper: false }); for (let x = x0; x <= x1; x += 20) IB.seg(ctx, x, lerp(y0, y1, (x - x0) / (x1 - x0)) - 12, x, lerp(y0, y1, (x - x0) / (x1 - x0)), { w: lw * 0.4, seed: sd + 1 }); };
    rail(-500, 380, -252, -252, seed + 160); rail(560, 790, deckY(560), deckY(790), seed + 162); rail(-790, -560, deckY(-790), deckY(-560), seed + 164);
    // lifeboats in their davits along the boat deck
    L.boats.forEach((bx, i) => {
      IB.ink(ctx, [[bx - 34, -252], [bx - 36, -294], [bx - 30, -298]], { w: lw * 0.7, seed: seed + 170 + i, taper: false });
      IB.ink(ctx, [[bx + 34, -252], [bx + 36, -294], [bx + 30, -298]], { w: lw * 0.7, seed: seed + 180 + i, taper: false });
      if (!boats[i]) return;
      IB.ink(ctx, [[bx - 36, -284], [bx - 28, -268], [bx + 28, -268], [bx + 36, -284]], { closed: true, fill: sup, w: lw * 0.7, seed: seed + 190 + i });
    });
    // the masthead light at night, the whistle's steam and its sound
    if (night) { ctx.save(); ctx.translate(foreTop[0], foreTop[1] + 10); ctx.scale(1 / s, 1 / s); IB.lampGlow(ctx, [0, 0], { r: 4, lw: 1.6, k: k || 0, seed: seed + 200 }); ctx.restore(); }
    if (horn != null && horn >= 0 && horn < 8) {
      const w0 = [funnelTops[0][0] + 50, L.funTop + 6], n = horn;
      IB.billow(ctx, [0, 1, 2, 3].filter((j) => j <= n).map((j) => ({ x: w0[0] - 4 - (n - j) * 12, y: w0[1] - 26 - (n - j) * 24 - j * 6, r: 18 + (n - j) * 9, age: Math.min(0.9, (n - j) * 0.11) })), { lw, seed: seed + 210 });
      if (n < 4) IB.burst(ctx, [w0[0], w0[1] - 30], { r0: 70 + n * 30, r1: 110 + n * 38, n: 5, a0: -2.5, da: 0.45, w: lw * 1.1, seed: seed + 220 + n * 7 });
    }
    if (k != null) funnelTops.forEach((p, i) => IB.funnelSmoke(ctx, p, { k: k + i * 5, wind, lw, seed: seed + 300 + i * 40, fill: night ? C.bg : undefined }));
    ctx.restore();
    const map = ([x, y]) => { const c = Math.cos(roll), sn = Math.sin(roll), X = x * s * dir, Y = y * s; return [at[0] + X * c - Y * sn, at[1] + X * sn + Y * c]; };
    return { map, deck: (x) => map([x, deckY(x)]), boatDeck: (x) => map([x, L.boat]), nest: map([L.fore - 17, L.nest]), door: map([L.door, -20]), funnelTops: funnelTops.map(map), bow: map([800, deckY(800)]), stern: map([-800, deckY(-800)]) };
  };

  /* linerPlan(ctx, at, opts) — the ship from straight overhead (the bow along ang, 0 = +x): a pointed bow, a round stern, the superstructure's outline, the two funnels as ovals, the boats down both sides, the masts as dots. at is amidships; s (1 = 1600 px long); lw; night (line-work, a few lit skylights); k: the drawing number for the bow wave and the wake (null for neither); speed 0..1 sizes them. */
  IB.linerPlan = (ctx, [x, y], o = {}) => {
    const { ang = 0, s = 0.4, night = false, k = null, speed = 1, seed = 7400 } = o, lw = (o.lw || 3) / s;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
    if (k != null) {   // the wake: two lines spreading from the stern and the bow wave's arms, redrawn on twos
      const r = MG.rng(seed + k * 13);
      for (const sd of [-1, 1]) {
        IB.ink(ctx, [[-790, sd * 50], [-1300 - r() * 40, sd * (130 + r() * 20)], [-1900, sd * (260 + r() * 30)]], { w: lw * 0.7, color: night ? GREY : C.blue, seed: seed + k * 3 + sd });
        IB.ink(ctx, [[760, sd * 40], [500 - r() * 30, sd * (120 + speed * 40)], [100, sd * (190 + speed * 80)]], { w: lw * 0.6, color: night ? GREY : C.blue, seed: seed + k * 5 + sd });
        for (let i = 0; i < 4; i++) { const u = r(); IB.ink(ctx, [[-850 - u * 900, sd * (30 + u * 150) - 18], [-820 - u * 900, sd * (30 + u * 150)], [-850 - u * 900, sd * (30 + u * 150) + 18]], { w: lw * 0.5, color: night ? GREY : C.blue, seed: seed + 40 + i + k }); }
      }
    }
    const hullPts = [[800, 0], [700, -62], [500, -84], [0, -86], [-600, -84], [-760, -70], [-805, -34], [-810, 0], [-805, 34], [-760, 70], [-600, 84], [0, 86], [500, 84], [700, 62]];
    IB.ink(ctx, hullPts, { closed: true, fill: night ? C.bg : C.paper, w: lw, seed });
    IB.ink(ctx, [[-560, -58], [480, -58], [480, 58], [-560, 58]], { closed: true, smooth: false, fill: night ? C.bg : C.paper, w: lw * 0.7, seed: seed + 1 });
    IB.ink(ctx, [[560, -70], [560, 70]], { w: lw * 0.6, seed: seed + 2 });   // the forecastle's break
    L.funnels.forEach((fx, i) => IB.ink(ctx, IB.ellipse(fx - 6, 0, 38, 26, 14), { closed: true, fill: night ? C.bg : C.yellow, w: lw * 0.8, seed: seed + 3 + i }));
    L.boats.forEach((bx, i) => [-1, 1].forEach((sd) => IB.ink(ctx, IB.ellipse(bx, sd * 70, 30, 9, 10), { closed: true, fill: night ? C.bg : C.paper, w: lw * 0.6, seed: seed + 10 + i * 2 + (sd > 0 ? 1 : 0) })));
    [L.fore, L.main].forEach((mx, i) => IB.oval(ctx, mx, 0, 7, 7, { fill: C.ink, w: 0, n: 7, seed: seed + 30 + i }));
    IB.ink(ctx, [[L.fore, 0], [800, 0]], { w: lw * 0.4, seed: seed + 32, taper: false });
    IB.ink(ctx, [[L.fore, 0], [L.main, 0]], { w: lw * 0.35, seed: seed + 33, taper: false });
    if (night) [[-420, -20], [-300, 22], [260, -24], [330, 18], [-40, 0]].forEach(([px, py], i) => IB.box(ctx, px - 10, py - 7, 20, 14, { fill: C.yellow, w: lw * 0.5, seed: seed + 40 + i }));
    IB.box(ctx, 440, -40, 36, 80, { fill: night ? C.bg : C.paper, w: lw * 0.7, seed: seed + 50 });   // the bridge
    ctx.restore();
  };

  /* seaStrokes(ctx, opts) — the sea as short brush strokes: rows from y0 (far, short, close together, thin) to y1 (near, long, thick), each stroke living four drawings of six (a short dash, its full arc, held, a short dash) then reappearing elsewhere, so the water glitters on twos without boiling in place. k: the drawing number; drift: px a drawing the water moves past (+ right; the near rows move faster); color (C.blue by day, GREY or C.ink at night); lw; density; horizon: true inks the far line; seed. */
  IB.seaStrokes = (ctx, o = {}) => {
    const { x0 = 0, x1 = 1920, y0 = 700, y1 = 1080, k = 0, rows = 9, color = C.blue, lw = 2.8, drift = 0, density = 1, horizon = false, seed = 7300 } = o;
    if (horizon) IB.ink(ctx, [[x0, y0], [x1, y0]], { w: lw * 0.55, color, seed, wob: 0.5, taper: false });
    for (let i = 0; i < rows; i++) {
      const u = rows === 1 ? 1 : i / (rows - 1), y = y0 + 6 + (y1 - y0 - 6) * Math.pow(u, 1.45), len = 24 + 84 * u, gap = (len * (2.7 - 0.7 * u)) / density, span = x1 - x0 + 2 * gap, n = Math.ceil(span / gap);
      for (let j = 0; j < n; j++) {
        const id = i * 131 + j, c = k + Math.floor(MG.hash(seed + id, 3) * 6), cyc = Math.floor(c / 6), st = c % 6;
        if (st >= 4) continue;
        const r = MG.rng(seed + id * 31 + cyc * 977);
        const x = x0 - gap + ((((j + r() * 0.7) * gap + drift * k * (0.35 + 0.65 * u)) % span) + span) % span, yy = y + (r() - 0.5) * (y1 - y0) * 0.035;
        const l = len * [0.45, 0.9, 1, 0.55][st] * (0.75 + r() * 0.5), a = l * (0.09 + r() * 0.05);
        const pts = r() < 0.6 ? [[x - l / 2, yy - a * 0.3], [x - l / 6, yy + a * 0.5], [x + l / 6, yy + a * 0.5], [x + l / 2, yy - a * 0.3]] : [[x - l / 2, yy], [x - l / 4, yy - a], [x, yy], [x + l / 4, yy + a * 0.7], [x + l / 2, yy]];
        IB.ink(ctx, pts, { w: lw * (0.4 + 0.75 * u), color, seed: seed + id + cyc * 7 });
      }
    }
  };

  /* bowWave(ctx, at, opts) — the water a moving hull pushes up at `at` (the stem on the waterline): a paper crest climbing the stem and curling away, with three strokes spreading aft from it; redrawn every drawing (k, on twos). dir is the way the hull goes; s sizes it; speed 0..1 (0 draws nothing); color, lw, seed. */
  IB.bowWave = (ctx, [x, y], o = {}) => {
    const { k = 0, dir = 1, s = 1, speed = 1, color = C.blue, seed = 7500 } = o, lw = o.lw || 2.6;
    if (speed <= 0) return;
    const r = MG.rng(seed + k * 17), h = (26 + 10 * r()) * s * speed, d = dir;
    IB.ink(ctx, [[x + 6 * d * s, y + 4], [x + 2 * d * s, y - h], [x - 30 * d * s, y - h * 0.55], [x - 80 * d * s, y - h * 0.2], [x - 130 * d * s, y + 2]], { closed: true, fill: C.paper, w: lw, seed: seed + k });
    IB.ink(ctx, [[x - 10 * d * s, y - h * 0.62], [x - 40 * d * s, y - h * 0.35]], { w: lw * 0.6, color, seed: seed + k + 1 });
    for (let i = 0; i < 3; i++) { const x0 = x - (60 + i * 70 + r() * 20) * d * s, yy = y + (8 + i * 9) * s; IB.ink(ctx, [[x0, yy], [x0 - 30 * d * s, yy + 4 * s], [x0 - 70 * d * s, yy + 2 * s]], { w: lw * 0.8, color, seed: seed + k * 3 + i }); }
  };

  /* sternWake(ctx, at, opts) — the churn behind a moving stern at `at` (the counter on the waterline): curls of white water and strokes trailing `len` px behind it (dir is the way the ship goes), redrawn every drawing (k, on twos). s, speed 0..1, color, lw, seed. */
  IB.sternWake = (ctx, [x, y], o = {}) => {
    const { k = 0, dir = 1, s = 1, speed = 1, len = 400, color = C.blue, seed = 7550 } = o, lw = o.lw || 2.6;
    if (speed <= 0) return;
    const r = MG.rng(seed + k * 19), d = -dir;
    const foam = [[x, y - 6 * s]]; for (let i = 1; i <= 6; i++) foam.push([x + d * (i / 6) * len * 0.5 * speed, y - (10 + r() * 12) * s * (1 - i / 7)]);
    foam.push([x + d * len * 0.55 * speed, y + 6 * s], [x, y + 10 * s]);
    IB.ink(ctx, foam, { closed: true, fill: C.paper, w: lw * 0.9, seed: seed + k });
    for (let i = 0; i < 6; i++) { const u = r(), x0 = x + d * u * len * speed, yy = y + (6 + r() * 26) * s; IB.ink(ctx, [[x0, yy], [x0 + d * 24 * s, yy - 6 * s], [x0 + d * 48 * s, yy]], { w: lw * 0.7, color, seed: seed + k * 3 + i }); }
  };

  /* pier(ctx, opts) — a timber pier seen from the water: its deck edge from x0 to x1 with y the top of the deck (the plank ends ticked along it), the stringer under it, and pilings every `bay` px down to `water` with X braces between them; graphite under the deck. lw, night, seed. */
  IB.pier = (ctx, o = {}) => {
    const { x0 = 0, x1 = 1920, y = 900, water = 1040, bay = 150, night = false, seed = 7600 } = o, lw = o.lw || 3, fill = night ? C.bg : C.paper;
    for (let x = x0 + bay / 2, i = 0; x < x1 + bay; x += bay, i++) {
      IB.box(ctx, x - 12, y + 40, 24, water - y - 30, { fill, w: lw * 0.9, seed: seed + i });
      IB.seg(ctx, x - 12, water - 6, x + 12, water - 10, { w: lw * 0.6, seed: seed + 40 + i });
      if (x + bay < x1 + bay) { IB.seg(ctx, x + 12, y + 50, x + bay - 12, water - 20, { w: lw * 0.6, seed: seed + 60 + i }); IB.seg(ctx, x + bay - 12, y + 50, x + 12, water - 20, { w: lw * 0.6, seed: seed + 80 + i }); }
    }
    IB.shade(ctx, x0, y + 40, x1 - x0, 50, { from: 'top', alpha: 0.5, seed: seed + 100 });
    IB.box(ctx, x0 - 20, y + 22, x1 - x0 + 40, 20, { fill: night ? C.bg : '#d6d6d6', w: lw * 0.8, seed: seed + 101 });   // the stringer
    IB.box(ctx, x0 - 20, y, x1 - x0 + 40, 22, { fill, w: lw, seed: seed + 102 });
    for (let x = x0, i = 0; x < x1; x += 34, i++) IB.seg(ctx, x + 17, y + 3, x + 17 + (i % 2 ? 1 : -1), y + 19, { w: lw * 0.45, color: GREY, seed: seed + 110 + i });
  };

  /* bollard(ctx, at, opts) — an iron mooring bollard standing on the deck at `at`: a squat post with a flared cap, charcoal (line-work at night), with a mooring line's loop round its neck when rope is a point (the line runs off to it, sagging `sag` px). s scales it (54 px tall). lw, night, seed. */
  IB.bollard = (ctx, [x, y], o = {}) => {
    const { s = 1, night = false, rope = null, sag = 30, seed = 7650 } = o, lw = o.lw || 3, f = night ? C.bg : C.charcoal;
    IB.ink(ctx, [[x - 18 * s, y], [x - 14 * s, y - 40 * s], [x - 22 * s, y - 46 * s], [x - 20 * s, y - 54 * s], [x + 20 * s, y - 54 * s], [x + 22 * s, y - 46 * s], [x + 14 * s, y - 40 * s], [x + 18 * s, y]], { closed: true, smooth: false, fill: f, w: lw, seed });
    if (rope) { IB.rope(ctx, [[x - 15 * s, y - 34 * s], [(x + rope[0]) / 2, Math.max(y - 34 * s, rope[1]) + sag], rope], { lw, seed: seed + 1, night }); IB.ink(ctx, IB.ellipse(x, y - 34 * s, 18 * s, 5 * s, 12), { closed: true, w: lw * 1.5, color: night ? C.ink : '#c9b58a', seed: seed + 2 }); }
  };

  /* rope(ctx, pts, opts) — a hemp line through pts (a curve): a band with ink sides and the lay of its strands ticked along it. lw, w (band width, 3.2 lw), night, color (a hemp tan by day), seed. */
  IB.rope = (ctx, pts, o = {}) => {
    const { night = false, seed = 7700 } = o, lw = o.lw || 3, w = o.w || lw * 2.4;
    IB.ink(ctx, pts, { w: w + lw * 0.9, seed, taper: false });
    IB.ink(ctx, pts, { w, color: o.color || (night ? C.bg : '#d9c9a0'), seed: seed + 1, taper: false, grain: 0 });
    const n = Math.max(2, Math.round(pts.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0) / (w * 2.2)));
    for (let i = 1; i < n; i++) { const p = IB.along(pts, i / n), q = IB.along(pts, (i + 0.02) / n), dx = q[0] - p[0], dy = q[1] - p[1], m = Math.hypot(dx, dy) || 1; IB.seg(ctx, p[0] - (dy / m) * w * 0.4 - (dx / m) * w * 0.25, p[1] + (dx / m) * w * 0.4 - (dy / m) * w * 0.25, p[0] + (dy / m) * w * 0.4 + (dx / m) * w * 0.25, p[1] - (dx / m) * w * 0.4 + (dy / m) * w * 0.25, { w: lw * 0.4, seed: seed + 3 + i, grain: 0 }); }
  };

  /* gasLamp(ctx, at, opts) — a cast-iron gas lamp of the period standing on `at`: a fluted post, a crossbar for a ladder, a four-paned lantern with a cap and finial. h (330 px), lit (a yellow flame, with rays at night), lw, night, k, seed. */
  IB.gasLamp = (ctx, [x, y], o = {}) => {
    const { h = 330, lit = false, night = false, k = 0, seed = 7750 } = o, lw = o.lw || 3, f = night ? C.bg : C.charcoal, s = h / 330;
    IB.ink(ctx, [[x - 16 * s, y], [x - 9 * s, y - 40 * s], [x - 5 * s, y - 250 * s], [x + 5 * s, y - 250 * s], [x + 9 * s, y - 40 * s], [x + 16 * s, y]], { closed: true, smooth: false, fill: f, w: lw, seed });
    IB.seg(ctx, x - 26 * s, y - 238 * s, x + 26 * s, y - 238 * s, { w: lw, seed: seed + 1 });
    IB.ink(ctx, [[x - 14 * s, y - 252 * s], [x - 22 * s, y - 300 * s], [x + 22 * s, y - 300 * s], [x + 14 * s, y - 252 * s]], { closed: true, smooth: false, fill: lit ? C.yellow : C.paper, w: lw, seed: seed + 2 });
    IB.seg(ctx, x, y - 252 * s, x, y - 300 * s, { w: lw * 0.6, seed: seed + 3 });
    IB.ink(ctx, [[x - 28 * s, y - 300 * s], [x, y - 318 * s], [x + 28 * s, y - 300 * s]], { closed: true, smooth: false, fill: f, w: lw, seed: seed + 4 });
    IB.seg(ctx, x, y - 318 * s, x, y - 330 * s, { w: lw, seed: seed + 5 });
    if (lit && night) IB.lampGlow(ctx, [x, y - 278 * s], { r: 6 * s, len: 22 * s, lw: lw * 0.8, k, seed: seed + 6 });
  };

  /* steamerTrunk(ctx, at, opts) — a steamer trunk standing on `at` (its foot): a domed lid, two wooden bands and two leather straps, brass corners and a handle. w (130), h (90), fill (mustard), lw, rot (tips it about its foot, for one being carried), seed. */
  IB.steamerTrunk = (ctx, [x, y], o = {}) => {
    const { w = 130, h = 90, fill = C.mustard, rot = 0, seed = 7800 } = o, lw = o.lw || 3;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    IB.ink(ctx, [[-w / 2, 0], [-w / 2, -h * 0.8], [-w * 0.42, -h], [w * 0.42, -h], [w / 2, -h * 0.8], [w / 2, 0]], { closed: true, fill, w: lw, seed });
    IB.seg(ctx, -w / 2, -h * 0.72, w / 2, -h * 0.72, { w: lw * 0.8, seed: seed + 1 });
    [-0.28, 0.28].forEach((u, i) => IB.box(ctx, u * w - 6, -h * 0.98, 12, h * 0.98, { fill: C.charcoal, w: lw * 0.6, seed: seed + 2 + i }));
    [[-1, -1], [1, -1], [-1, 0], [1, 0]].forEach(([sx, sy], i) => IB.box(ctx, sx * w / 2 - (sx > 0 ? 12 : 0), sy ? -h * 0.8 : -12, 12, 12, { fill: C.yellow, w: lw * 0.5, seed: seed + 5 + i }));
    IB.ink(ctx, [[-14, -h - 2], [-10, -h - 10], [10, -h - 10], [14, -h - 2]], { w: lw * 0.8, seed: seed + 9 });
    IB.shade(ctx, -w / 2, -14, w, 14, { from: 'bottom', alpha: 0.4, seed: seed + 10 });
    ctx.restore();
  };

  /* gangway(ctx, top, foot, opts) — the ramp from a ship's door (top) down to the pier (foot): a deck of cleats on a stringer, stanchions standing plumb every 46 px and a hand rope along their tops, a pair of small wheels at the foot. lw, night, seed. Returns the point a fraction u down from the top: at(u). */
  IB.gangway = (ctx, top, foot, o = {}) => {
    const { night = false, seed = 7850 } = o, lw = o.lw || 3, dx = foot[0] - top[0], dy = foot[1] - top[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, nx = uy, ny = -ux;
    const at = (u, off = 0) => [top[0] + dx * u + nx * off, top[1] + dy * u + ny * off];
    const n = Math.max(2, Math.floor(len / 46));
    const rails = [];
    for (let i = 0; i <= n; i++) { const p = at(i / n); rails.push([p[0], p[1] - 56]); IB.seg(ctx, p[0], p[1] - 2, p[0], p[1] - 56, { w: lw * 0.7, seed: seed + i }); }
    IB.ink(ctx, rails, { w: lw * 0.8, seed: seed + 40, taper: false });
    IB.ink(ctx, [at(0, 0), at(1, 0), at(1, -16), at(0, -16)], { closed: true, smooth: false, fill: night ? C.bg : C.paper, w: lw, seed: seed + 41 });
    for (let i = 1; i < n * 2; i++) { const p = at(i / (n * 2), -2), q = at(i / (n * 2), -14); IB.seg(ctx, p[0], p[1], q[0], q[1], { w: lw * 0.4, color: GREY, seed: seed + 50 + i }); }
    const w0 = at(0.97, -22); IB.oval(ctx, w0[0], w0[1], 9, 9, { fill: night ? C.bg : C.charcoal, w: lw * 0.7, n: 9, seed: seed + 70 });
    return { at: (u) => at(u, -16) };
  };

  /* streamerSag(a, b, len) — how far a streamer `len` px long hangs below the chord from a to b (0 once the ends are len apart: taut). From the parabola's arc length, len ≈ d + 8 sag² / 3d. */
  IB.streamerSag = (a, b, len) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return d >= len ? 0 : Math.sqrt((3 * d * (len - d)) / 8); };

  /* streamer(ctx, a, b, opts) — a paper streamer from a hand on the ship (a) to a hand on the pier (b): a ribbon w px wide that twists along its length (it turns edge-on every so often), hanging by IB.streamerSag(a, b, len) below the chord; taut, it stretches straight with a small kink of strain. snap: { u, n } breaks it u of the way from a, n drawings ago (on twos): each piece recoils toward its hand in a curl, swings down over four drawings past plumb and back, and hangs from its hand, its free end fluttering on twos. color, len, w (7), k (drawing, for the twist's flutter), lw, seed. */
  IB.streamer = (ctx, a, b, o = {}) => {
    const { color = C.yellow, len = 400, w = 7, k = 0, snap = null, seed = 7900 } = o, lw = o.lw || 2.2;
    const ribbon = (pts, sd, flick = 0) => {
      const n = pts.length, L = [], R = [];
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[Math.min(n - 1, i + 1)], r0 = pts[Math.max(0, i - 1)], dx = q[0] - r0[0], dy = q[1] - r0[1], m = Math.hypot(dx, dy) || 1;
        const tw = Math.abs(Math.cos(i * 0.55 + sd * 0.7 + flick)) * 0.85 + 0.15, hw = (w / 2) * tw;
        L.push([p[0] - (dy / m) * hw, p[1] + (dx / m) * hw]); R.push([p[0] + (dy / m) * hw, p[1] - (dx / m) * hw]);
      }
      IB.ink(ctx, L.concat(R.reverse()), { closed: true, fill: color, w: lw * 0.55, seed: sd, smooth: false, wob: 0.3 });
    };
    const curve = (p, c, q, N = 22) => Array.from({ length: N + 1 }, (_, i) => { const u = i / N; return [(1 - u) * (1 - u) * p[0] + 2 * u * (1 - u) * c[0] + u * u * q[0], (1 - u) * (1 - u) * p[1] + 2 * u * (1 - u) * c[1] + u * u * q[1]]; });
    if (!snap) {
      const sag = IB.streamerSag(a, b, len), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2 * sag + (sag ? 0 : 3)];
      ribbon(curve(a, m, b), seed, (k % 4) * 0.4);
      return;
    }
    // broken: each piece recoils toward its hand, swings down and hangs from it, its free end fluttering
    const { u = 0.5, n = 0 } = snap;
    [[a, b, u * len], [b, a, (1 - u) * len]].forEach(([p, q, l], side) => {
      const ang0 = Math.atan2(q[1] - p[1], q[0] - p[0]), down = PI / 2, turn = ((down - ang0 + 3 * PI) % (2 * PI)) - PI;
      const sw = [0, 0.3, 0.62, 0.88, 1.05, 0.98, 1][Math.min(6, n)], rl = [0.95, 0.5, 0.62, 0.78, 0.86, 0.88, 0.9][Math.min(6, n)];
      const ang = ang0 + turn * sw + (n >= 6 ? 0.06 * Math.sin(k * 1.7 + side * 2) : 0), l2 = l * rl;
      const e = [p[0] + Math.cos(ang) * l2, p[1] + Math.sin(ang) * l2], curl = [0.05, 0.45, 0.3, 0.2, 0.14, 0.12, 0.1][Math.min(6, n)] * (n >= 6 ? Math.sin(k * 1.3 + side * 2) : 1) * (side ? -1 : 1);
      const c = [(p[0] + e[0]) / 2 + Math.sin(ang) * l2 * curl, (p[1] + e[1]) / 2 - Math.cos(ang) * l2 * curl];
      ribbon(curve(p, c, e, 16), seed + 10 + side, k * 0.6);
    });
  };

  /* shipWheel(ctx, at, opts) — the helm: a wooden wheel of eight spokes whose turned handles stand out past the rim, on a brass hub, seen at a slant (squash: the width it keeps, 1 = face on, 0.35 a three-quarter view). rot turns it (rad). stand: the floor y, to stand it on a pedestal. r (rim radius, 90), lw, night, seed. */
  IB.shipWheel = (ctx, [x, y], o = {}) => {
    const { r = 90, rot = 0, squash = 1, stand = null, night = false, seed = 8000 } = o, lw = o.lw || 3, wood = night ? C.bg : C.mustard, brass = night ? C.bg : C.yellow;
    if (stand != null) IB.ink(ctx, [[x - 30, stand], [x - 18, y + 10], [x + 18, y + 10], [x + 30, stand]], { closed: true, smooth: false, fill: night ? C.bg : C.paper, w: lw, seed: seed + 1 });
    const P = (a, rr) => [x + Math.cos(a) * rr * squash, y + Math.sin(a) * rr];
    const back = [], front = [];
    for (let i = 0; i < 8; i++) { const a = rot + (i * PI) / 4; (Math.cos(a) * squash < -0.01 && squash < 0.9 ? back : front).push(a); }
    const spoke = (a, i) => { const p = P(a, r * 0.18), q = P(a, r * 1.02), e = P(a, r * 1.42); IB.ink(ctx, [p, q], { w: lw * 2.2, color: C.ink, seed: seed + 10 + i, taper: false }); IB.ink(ctx, [p, q], { w: lw * 1.1, color: wood, seed: seed + 20 + i, taper: false, grain: 0 }); IB.ink(ctx, [P(a, r * 1.02), P(a, r * 1.2), e], { w: lw * 2.6, seed: seed + 30 + i }); IB.ink(ctx, [P(a, r * 1.05), P(a, r * 1.3)], { w: lw * 1.2, color: wood, seed: seed + 40 + i, grain: 0 }); };
    back.forEach(spoke);
    const outer = IB.ellipse(x, y, r * squash, r, 28), inner = IB.ellipse(x, y, r * 0.8 * squash, r * 0.8, 28).reverse();
    IB.ink(ctx, outer, { closed: true, fill: wood, w: lw, seed: seed + 2 });
    IB.ink(ctx, inner, { closed: true, fill: night ? C.bg : C.bg, w: lw * 0.8, seed: seed + 3 });
    front.forEach(spoke);
    IB.oval(ctx, x, y, r * 0.2 * Math.max(0.6, squash), r * 0.2, { fill: brass, w: lw, n: 12, seed: seed + 4 });
  };

  /* telegraph(ctx, at, opts) — an engine-room telegraph on the bridge, its foot at `at`: a fluted brass column, a round head with a paper dial ruled in sectors, and a lever with a knob swung to `handle` (rad from straight up, + toward the dial's ahead side). s (1: 300 px tall), ring: n drawings since it was rung (0-3: short marks off the head), lw, night, seed. */
  IB.telegraph = (ctx, [x, y], o = {}) => {
    const { s = 1, handle = 0, ring = null, night = false, seed = 8100 } = o, lw = o.lw || 3, brass = night ? C.bg : C.mustard, cy = y - 230 * s, R = 54 * s;
    IB.ink(ctx, [[x - 34 * s, y], [x - 16 * s, y - 30 * s], [x - 13 * s, cy + R * 0.8], [x + 13 * s, cy + R * 0.8], [x + 16 * s, y - 30 * s], [x + 34 * s, y]], { closed: true, smooth: false, fill: brass, w: lw, seed });
    IB.oval(ctx, x, cy, R, R, { fill: brass, w: lw, n: 20, seed: seed + 1 });
    IB.oval(ctx, x, cy, R * 0.78, R * 0.78, { fill: night ? C.bg : C.paper, w: lw * 0.7, n: 20, seed: seed + 2 });
    for (let i = -3; i <= 3; i++) { const a = -PI / 2 + i * 0.42; IB.seg(ctx, x + Math.cos(a) * R * 0.4, cy + Math.sin(a) * R * 0.4, x + Math.cos(a) * R * 0.76, cy + Math.sin(a) * R * 0.76, { w: lw * 0.45, seed: seed + 10 + i }); }
    IB.seg(ctx, x - R * 0.76, cy, x + R * 0.76, cy, { w: lw * 0.5, seed: seed + 20 });
    const e = [x + Math.sin(handle) * R * 1.25, cy - Math.cos(handle) * R * 1.25];
    IB.ink(ctx, [[x, cy], e], { w: lw * 2.4, seed: seed + 21 });
    IB.ink(ctx, [[x, cy], e], { w: lw * 1.1, color: brass, seed: seed + 22, grain: 0 });
    IB.oval(ctx, e[0], e[1], 9 * s, 9 * s, { fill: C.charcoal, w: lw * 0.7, n: 9, seed: seed + 23 });
    IB.oval(ctx, x, cy, 7 * s, 7 * s, { fill: C.ink, w: 0, n: 8, seed: seed + 24 });
    if (ring != null && ring >= 0 && ring < 3) IB.burst(ctx, [x, cy], { r0: R * 1.35 + ring * 10, r1: R * 1.7 + ring * 16, n: 6, a0: -2.8, da: 0.48, w: lw * 0.8, seed: seed + 30 + ring * 5 });
  };

  /* wheelhouse(ctx, opts) — the front of the wheelhouse seen from inside: a row of tall windows from x0 to x1 between the sill (y1) and the head (y0), their frames and mullions, the sill as a shelf and the bulkhead below as two lines, a deck-head beam and a hanging lamp (lit: a yellow lamp with rays). Through the glass: a horizon line (horizon y; null for none) tipped by tilt. lw, night, k, seed. */
  IB.wheelhouse = (ctx, o = {}) => {
    const { x0 = 200, x1 = 1720, y0 = 160, y1 = 600, panes = 4, horizon = null, tilt = 0, lit = true, night = false, k = 0, seed = 8200 } = o, lw = o.lw || 3, wood = night ? C.bg : C.paper;
    if (horizon != null) { const cx = (x0 + x1) / 2, t = Math.tan(tilt); IB.ink(ctx, [[x0, horizon + (x0 - cx) * t], [x1, horizon + (x1 - cx) * t]], { w: lw * 0.6, color: night ? GREY : C.blue, seed: seed + 1, taper: false }); }
    const pw = (x1 - x0) / panes;
    IB.box(ctx, x0 - 40, y0 - 70, x1 - x0 + 80, 40, { fill: wood, w: lw, seed: seed + 2 });   // the deck-head beam
    for (let i = 0; i <= panes; i++) IB.box(ctx, x0 + i * pw - 14, y0 - 30, 28, y1 - y0 + 30, { fill: wood, w: lw, seed: seed + 10 + i });
    IB.box(ctx, x0 - 40, y1, x1 - x0 + 80, 26, { fill: wood, w: lw, seed: seed + 3 });   // the sill
    IB.shade(ctx, x0 - 36, y1 + 26, x1 - x0 + 72, 30, { from: 'top', alpha: 0.4, seed: seed + 4 });
    IB.seg(ctx, x0 - 40, y1 + 110, x1 + 40, y1 + 110, { w: lw * 0.7, seed: seed + 5 });
    if (lit) { const lx = (x0 + x1) / 2 + pw * 0.5; IB.seg(ctx, lx, y0 - 30, lx, y0 + 20, { w: lw * 0.7, seed: seed + 6 }); IB.ink(ctx, [[lx - 22, y0 + 20], [lx + 22, y0 + 20], [lx + 14, y0 + 44], [lx - 14, y0 + 44]], { closed: true, smooth: false, fill: night ? C.yellow : C.paper, w: lw * 0.8, seed: seed + 7 }); if (night) IB.lampGlow(ctx, [lx, y0 + 52], { r: 6, len: 16, lw: lw * 0.7, k, seed: seed + 8 }); }
  };

  /* crowsNest(ctx, at, opts) — the lookout's barrel on the foremast, at = the centre of its floor: layer 'back' draws the mast above it, the inside of the far wall in graphite and the far half of the rim; layer 'front' the shell with its iron bands, the near half of the rim, the mast below it and the ratlines running down from its sides. Draw the lookout between the two. r (half width, 62), h (height of the rim over the floor, 64), mast: [top, bottom] y, lw, night, seed. */
  IB.crowsNest = (ctx, [x, y], o = {}) => {
    const { r = 62, h = 64, layer = 'front', night = false, seed = 8300 } = o, lw = o.lw || 3, mast = o.mast || [y - 520, y + 700], f = night ? C.bg : C.paper;
    const rimY = y - h;
    if (layer === 'back') {
      IB.ink(ctx, [[x - 8, mast[0]], [x - 12, rimY], [x + 12, rimY], [x + 8, mast[0]]], { closed: true, smooth: false, fill: night ? C.bg : C.paper, w: lw, seed });
      IB.ink(ctx, IB.ellipse(x, rimY, r, r * 0.22, 24, PI, 2 * PI), { w: lw, seed: seed + 1 });
      IB.ink(ctx, IB.ellipse(x, rimY, r, r * 0.22, 24, PI, 2 * PI).concat([[x + r, rimY + 30], [x - r, rimY + 30]]), { closed: true, fill: night ? C.bg : '#e2e2e2', w: 0, seed: seed + 2 });
      IB.shade(ctx, x - r, rimY - r * 0.2, 2 * r, 40, { from: 'top', alpha: 0.35, seed: seed + 3 });
      return;
    }
    IB.ink(ctx, [[x - 12, y + 4], [x - 14, mast[1]], [x + 14, mast[1]], [x + 12, y + 4]], { closed: true, smooth: false, fill: night ? C.bg : C.paper, w: lw, seed: seed + 4 });
    for (const sd of [-1, 1]) { IB.ink(ctx, [[x + sd * r * 0.9, y + 8], [x + sd * r * 2.2, mast[1]]], { w: lw * 0.6, seed: seed + 5 + sd, taper: false }); for (let i = 1; i < 9; i++) { const u = i / 9, yy = lerp(y + 8, mast[1], u); IB.seg(ctx, x + sd * 16, lerp(y + 8, mast[1], u * 0.98), x + sd * lerp(r * 0.9, r * 2.2, u), yy, { w: lw * 0.4, color: GREY, seed: seed + 10 + i + sd * 20 }); } }
    IB.ink(ctx, [[x - r, rimY], [x - r, y - 6], [x - r * 0.92, y + 6], [x + r * 0.92, y + 6], [x + r, y - 6]].concat(IB.ellipse(x, rimY, r, r * 0.22, 24, 0, PI)), { closed: true, fill: f, w: lw, seed: seed + 30 });
    [0.3, 0.75].forEach((u, i) => IB.ink(ctx, IB.ellipse(x, lerp(rimY, y, u), r * 1.0, r * 0.2, 20, 0, PI), { w: lw * 0.8, seed: seed + 31 + i }));
    IB.shade(ctx, x - r, y - 26, 2 * r, 30, { from: 'bottom', alpha: 0.3, seed: seed + 33 });
  };

  /* shipBell(ctx, hang, opts) — a ship's bell hanging from a bracket at `hang` (the bracket runs in from `from`, the mast): a flared brass bell, its clapper inside the lip and a short lanyard down from the clapper (to `lanyard`, a point, when a hand has it). swing turns the bell about the hang (rad); the clapper lags (clap: its own angle, defaults to -0.6 x swing). ring: drawings since it struck (0-2: arcs either side, growing). s (1: 64 px tall), lw, night, seed. Returns { clapper, mouth }. */
  IB.shipBell = (ctx, [x, y], o = {}) => {
    const { s = 1, swing = 0, ring = null, lanyard = null, from = null, night = false, seed = 8400 } = o, lw = o.lw || 3, brass = night ? C.paper : C.mustard;
    if (from) IB.ink(ctx, [from, [from[0], y - 14 * s], [x, y - 14 * s], [x, y]], { w: lw * 1.2, seed: seed + 1, smooth: false });
    const clap = o.clap == null ? -0.6 * swing : o.clap;
    ctx.save(); ctx.translate(x, y); ctx.rotate(swing);
    const B = [[-8, 0], [-10, 8], [-19, 18], [-23, 40], [-30, 58], [-32, 64], [32, 64], [30, 58], [23, 40], [19, 18], [10, 8], [8, 0]].map(([a, b]) => [a * s, b * s]);
    IB.ink(ctx, B, { closed: true, fill: brass, w: lw, seed: seed + 2 });
    IB.ink(ctx, [[-22 * s, 44 * s], [22 * s, 44 * s]], { w: lw * 0.6, seed: seed + 3 });
    IB.ink(ctx, [[-10 * s, 10 * s], [-16 * s, 34 * s]], { w: lw * 0.6, color: night ? GREY : C.paper, seed: seed + 4, grain: 0 });   // the shine
    ctx.restore();
    const ca = swing + clap, cl = [x - Math.sin(ca) * 70 * s, y + Math.cos(ca) * 70 * s];
    IB.ink(ctx, [[x - Math.sin(swing) * 20 * s, y + Math.cos(swing) * 20 * s], cl], { w: lw * 0.7, seed: seed + 5 });
    IB.oval(ctx, cl[0], cl[1], 6 * s, 6 * s, { fill: C.charcoal, w: lw * 0.6, n: 8, seed: seed + 6 });
    const end = lanyard || [cl[0] + 4 * s, cl[1] + 44 * s];
    IB.rope(ctx, [cl, [(cl[0] + end[0]) / 2 + 3, (cl[1] + end[1]) / 2], end], { lw: lw * 0.6, w: 4 * s, night, seed: seed + 7 });
    if (ring != null && ring >= 0 && ring < 3) for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const rr = (52 + ring * 22 + i * 14) * s, a0 = sd > 0 ? -0.55 : PI - 0.55; IB.ink(ctx, IB.ellipse(x, y + 40 * s, rr, rr, 10, a0, a0 + 1.1), { w: lw * (0.9 - i * 0.2), seed: seed + 10 + ring * 7 + i + sd }); }
    return { clapper: cl, mouth: [x - Math.sin(swing) * 64 * s, y + Math.cos(swing) * 64 * s] };
  };

  /* the iceberg's outline in units of its width (peaks up, the waterline at 0), facets and the underwater mass */
  const BERG = [[-0.5, 0], [-0.44, -0.16], [-0.37, -0.2], [-0.31, -0.39], [-0.22, -0.44], [-0.14, -0.7], [-0.05, -0.78], [0.0, -0.64], [0.07, -0.69], [0.16, -0.5], [0.26, -0.45], [0.33, -0.27], [0.42, -0.21], [0.5, 0]];
  const FACETS = [[[-0.05, -0.78], [-0.07, -0.45], [-0.15, -0.12]], [[0.07, -0.69], [0.05, -0.38], [0.11, -0.05]], [[-0.31, -0.39], [-0.26, -0.15]], [[0.26, -0.45], [0.22, -0.2], [0.27, -0.04]], [[-0.14, -0.7], [-0.17, -0.42]]];
  const UNDER = [[-0.55, 0.02], [-0.63, 0.2], [-0.45, 0.42], [-0.05, 0.52], [0.4, 0.4], [0.62, 0.16], [0.56, 0.02]];
  /* iceberg(ctx, at, opts) — an iceberg in line-work, `at` its middle on the waterline: a paper-white mass of jagged peaks with facet lines down its faces and graphite stippled on the faces away from the light (the right), the bulk under the water as a broken line (under: true). w (width, 600), ghost 0..1 (1: only a pale shape out of the dark, its outline grey and its facets not yet seen; 0: fully drawn), haze: true stipples a band of graphite night round it so the pale shape stands out. lw, flip (mirror), seed. */
  IB.iceberg = (ctx, [x, y], o = {}) => {
    const { w = 600, ghost = 0, haze = false, under = false, flip = false, seed = 8500 } = o, lw = o.lw || 3, P = (p) => [x + p[0] * w * (flip ? -1 : 1), y + p[1] * w];
    const pts = BERG.map(P);
    if (haze) [1.15, 0.85, 0.6].forEach((k, i) => { ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, w * k, w * k * 0.55, 0, PI, 2 * PI); ctx.closePath(); ctx.clip(); IB.shade(ctx, x - w * k, y - w * k * 0.55, 2 * w * k, w * k * 0.55, { from: 'bottom', alpha: 0.1, reach: 1.3, seed: seed + 1 + i }); ctx.restore(); });   // three nested half-ovals of stipple, so the haze thickens toward the berg and has no edge
    IB.ink(ctx, pts, { closed: true, fill: C.paper, w: 0, seed: seed + 2, smooth: false });
    const col = ghost > 0.6 ? PALE : ghost > 0.3 ? GREY : C.ink;
    IB.ink(ctx, pts, { w: lw * (1 - 0.4 * ghost), color: col, seed: seed + 3, smooth: false, taper: false });
    if (ghost < 0.5) {
      FACETS.forEach((f, i) => IB.ink(ctx, f.map(P), { w: lw * 0.55, color: ghost > 0.2 ? GREY : C.ink, seed: seed + 10 + i }));
      ctx.save(); ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath(); ctx.clip();
      const sx = flip ? x - w * 0.5 : x + w * 0.02;
      IB.shade(ctx, sx, y - w * 0.7, w * 0.48, w * 0.7, { from: flip ? 'left' : 'right', alpha: 0.32 * (1 - ghost), seed: seed + 20 });
      ctx.restore();
    }
    if (under) UNDER.map(P).forEach((p, i, a) => { if (i === a.length - 1) return; const q = a[i + 1]; for (let t = 0; t < 1; t += 0.25) IB.seg(ctx, lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[0], q[0], t + 0.12), lerp(p[1], q[1], t + 0.12), { w: lw * 0.5, color: GREY, seed: seed + 30 + i * 5 + t * 4 }); });
  };

  /* icebergPlan(ctx, at, opts) — the same iceberg from overhead: an irregular white floe with ridges, graphite on its lee, a ring of broken water round it (k: drawing, on twos). r (220), rot, lw, night, seed. */
  IB.icebergPlan = (ctx, [x, y], o = {}) => {
    const { r = 220, rot = 0, k = 0, night = false, seed = 8550 } = o, lw = o.lw || 3, n = 15, rn = MG.rng(seed);
    const pts = Array.from({ length: n }, (_, i) => { const a = rot + (i / n) * 2 * PI, rr = r * (0.7 + rn() * 0.35) * (i % 3 === 0 ? 1.08 : 1); return [x + Math.cos(a) * rr * 1.25, y + Math.sin(a) * rr * 0.85]; });
    const rk = MG.rng(seed + k * 11);
    for (let i = 0; i < n; i += 2) { const p = pts[i], a = Math.atan2(p[1] - y, p[0] - x), d = 30 + rk() * 25; IB.ink(ctx, [[p[0] + Math.cos(a - 0.2) * d, p[1] + Math.sin(a - 0.2) * d], [p[0] + Math.cos(a) * (d + 6), p[1] + Math.sin(a) * (d + 6)], [p[0] + Math.cos(a + 0.2) * d, p[1] + Math.sin(a + 0.2) * d]], { w: lw * 0.6, color: night ? GREY : C.blue, seed: seed + 40 + i + k }); }
    IB.ink(ctx, pts, { closed: true, fill: C.paper, w: lw, seed: seed + 1, smooth: false });
    for (let i = 0; i < 4; i++) { const a = rot + i * 1.6, p = [x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.5]; IB.ink(ctx, [[x + Math.cos(a) * r * 0.1, y + Math.sin(a) * r * 0.08], [(x + p[0]) / 2 + 8, (y + p[1]) / 2 - 6], p], { w: lw * 0.55, color: GREY, seed: seed + 10 + i }); }
    ctx.save(); ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath(); ctx.clip();
    IB.shade(ctx, x, y - r, r * 1.3, r * 2, { from: 'right', alpha: 0.3, seed: seed + 20 });
    ctx.restore();
  };

  /* iceChunks(ctx, chunks, opts) — broken ice: chunks [{ x, y, r, rot }] as small jagged white blocks with an ink edge and a facet line. lw, seed. */
  IB.iceChunks = (ctx, chunks, o = {}) => {
    const { seed = 8600 } = o, lw = o.lw || 2.6;
    chunks.forEach((c, i) => {
      const rn = MG.rng(seed + i * 7), n = 6, pts = Array.from({ length: n }, (_, j) => { const a = (c.rot || 0) + (j / n) * 2 * PI, rr = c.r * (0.65 + rn() * 0.45); return [c.x + Math.cos(a) * rr, c.y + Math.sin(a) * rr * 0.8]; });
      IB.ink(ctx, pts, { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + i });
      IB.seg(ctx, pts[0][0], pts[0][1], (pts[2][0] + pts[3][0]) / 2, (pts[2][1] + pts[3][1]) / 2, { w: lw * 0.5, color: GREY, seed: seed + 50 + i });
    });
  };

  /* hullSide(ctx, opts) — a close stretch of the hull from x0 to x1 between the deck edge (top) and the waterline (wl): its white plating (line-work at night) in strakes with butt seams and rivet rows, the mustard sheer line, the charcoal boot-top along the waterline by day, two rows of round ports (lit yellow at night by the share lit), and optionally a shell door (door: x on the hull, or { x, w, h, sill } with its size and the y of its sill (default wl - 140): opened as a lit gap). scroll moves the plating past (px, + to the left: the ship going forward to the left). scrape: { x0, x1, k } bends the plates in and scores them along that stretch of the waterline (rivets popping on twos). lw, night, seed. */
  IB.hullSide = (ctx, o = {}) => {
    const { x0 = 0, x1 = 1920, top = 300, wl = 900, scroll = 0, night = false, lit = 0.5, door = null, scrape = null, seed = 8700 } = o, lw = o.lw || 3;
    ctx.save(); IB.clipRect(ctx, [x0, top - 40, x1 - x0, wl - top + 60]);
    IB.box(ctx, x0 - 10, top, x1 - x0 + 20, wl - top, { fill: night ? C.bg : C.paper, w: lw, seed });
    const seam = night ? GREY : PALE, rivet = night ? GREY : PALE;
    if (!night) IB.box(ctx, x0 - 10, wl - 64, x1 - x0 + 20, 64, { fill: C.charcoal, w: lw, seed: seed + 2 });
    if (!night) IB.box(ctx, x0 - 10, top + 18, x1 - x0 + 20, 12, { fill: C.mustard, w: 0, seed: seed + 1 });
    else IB.seg(ctx, x0, top + 24, x1, top + 24, { w: lw * 0.6, seed: seed + 1 });
    const strake = 92, plate = 260;
    for (let y = top + 60, r = 0; y < wl - (night ? 0 : 64); y += strake, r++) {
      IB.seg(ctx, x0, y, x1, y, { w: lw * 0.5, color: seam, seed: seed + 10 + r });
      for (let i = Math.floor((x0 + scroll) / plate) - 1; i * plate - scroll < x1 + plate; i++) {
        const bx = i * plate - scroll + (r % 2) * plate * 0.5;
        IB.seg(ctx, bx, y, bx, Math.min(wl - (night ? 0 : 64), y + strake), { w: lw * 0.5, color: seam, seed: seed + 20 + ((i * 7 + r) & 63) });
        for (let j = 1; j < 10; j++) IB.oval(ctx, bx + (j * plate) / 10, y - 7, 2.2, 2.2, { fill: rivet, w: 0, n: 5, seed: seed + 30 + j });
      }
    }
    // ports: two rows, spaced 60 px in groups of six
    [top + 110, top + 200].forEach((py, row) => {
      for (let i = Math.floor((x0 + scroll) / 60) - 1; i * 60 - scroll < x1 + 60; i++) {
        if (((i % 8) + 8) % 8 >= 6) continue;
        const px = i * 60 - scroll + row * 30;
        if (door != null && Math.abs(px - ((typeof door === 'number' ? door : door.x) - scroll)) < ((typeof door === 'number' ? 120 : door.w || 120) / 2 + 30)) continue;
        const on = night && MG.hash(seed + row, i) < lit;
        IB.oval(ctx, px, py, 15, 15, { fill: night ? (on ? C.yellow : C.bg) : '#d9d9d9', w: lw * 0.8, n: 12, seed: seed + 50 + ((i + row * 9) & 63) });
        IB.oval(ctx, px, py, 10, 10, { fill: on ? C.yellow : night ? C.bg : C.paper, w: lw * 0.4, n: 10, seed: seed + 120 + ((i + row * 9) & 63) });
        if (on) IB.lampGlow(ctx, [px, py], { r: 0.1, rays: 5, len: 9, lw: lw * 0.5, seed: seed + 200 + ((i + row * 9) & 63) });
      }
    });
    if (door != null) { const D = typeof door === 'number' ? { x: door } : door, dw = D.w || 120, dh = D.h || 190, sill = D.sill == null ? wl - 140 : D.sill, dx = D.x - scroll; IB.box(ctx, dx - dw / 2, sill - dh, dw, dh, { fill: night ? C.yellow : '#e0e0e0', w: lw, seed: seed + 300 }); if (!night) IB.shade(ctx, dx - dw / 2 + 2, sill - dh + 2, dw - 4, dh * 0.75, { from: 'top', alpha: 0.5, seed: seed + 301 }); IB.seg(ctx, dx - dw / 2 - 10, sill, dx + dw / 2 + 10, sill, { w: lw * 1.2, seed: seed + 302 }); }
    if (scrape) {
      const { x0: s0, x1: s1, k = 0 } = scrape, sy = wl - 40;
      IB.ink(ctx, [[s0, sy - 10], [lerp(s0, s1, 0.3), sy + 4], [lerp(s0, s1, 0.7), sy - 2], [s1, sy + 8]], { w: lw * 1.6, seed: seed + 400 });   // the bent plate's edge
      for (let i = 0; i < 6; i++) { const u = i / 6, x = lerp(s0, s1, u); IB.ink(ctx, [[x, sy - 30], [x + 60, sy - 18 + (i % 2) * 8]], { w: lw * 0.6, color: night ? GREY : '#b0b0b0', seed: seed + 410 + i }); }
      IB.shade(ctx, s0, sy - 40, s1 - s0, 40, { from: 'bottom', alpha: 0.45, seed: seed + 420 });
      const r = MG.rng(seed + 430 + k * 5);
      for (let i = 0; i < 3; i++) IB.burst(ctx, [lerp(s0, s1, r()), sy - 20 - r() * 40], { r0: 6, r1: 22, n: 5, a0: r() * 6, da: 1.25, w: lw * 0.6, seed: seed + 440 + k * 3 + i });
    }
    ctx.restore();
  };

  /* shipRail(ctx, x0, x1, y, opts) — a ship's rail from x0 to x1 standing on the deck line y: a wooden capping rail h px up (mustard by day), stanchions every `sp` px and two wires between them. tilt (rad) slopes it with a listing deck. lw, night, seed. */
  IB.shipRail = (ctx, x0, x1, y, o = {}) => {
    const { h = 150, sp = 120, tilt = 0, night = false, seed = 8800 } = o, lw = o.lw || 3, t = Math.tan(tilt), Y = (x) => y + (x - x0) * t;
    for (let x = x0, i = 0; x <= x1 + 1; x += sp, i++) IB.box(ctx, x - 5, Y(x) - h, 10, h, { fill: night ? C.bg : C.paper, w: lw * 0.7, seed: seed + i });
    [0.36, 0.68].forEach((u, i) => IB.ink(ctx, [[x0, Y(x0) - h * u], [x1, Y(x1) - h * u]], { w: lw * 0.55, seed: seed + 40 + i, taper: false }));
    IB.ink(ctx, [[x0 - 14, Y(x0) - h - 6], [x1 + 14, Y(x1) - h - 6], [x1 + 14, Y(x1) - h + 10], [x0 - 14, Y(x0) - h + 10]], { closed: true, smooth: false, fill: night ? C.bg : C.mustard, w: lw, seed: seed + 50 });
  };

  /* deckEdge(ctx, at, opts) — the ship's side seen end-on, looking along her (the shot where people at the rail face the sea or a boat): at = the deck's outboard edge; the deck runs inboard (away from `out`, -1: the sea on the left) `deck` px as a planked line, a stanchion stands at the edge with the capping rail in section on top (h px up, mustard by day) and two wires through it, and the hull's side drops `drop` px below the edge, widening as it goes down (white by day, line-work at night, with the mustard sheer band and the ports seen edge-on). tilt lists the deck (rad); gate: true leaves the rail open there (a boarding gap: only a stub of the capping rail inboard and its wires cut). lw, night, seed. Returns the rail's top. */
  IB.deckEdge = (ctx, [x, y], o = {}) => {
    const { out = -1, h = 300, deck = 1400, drop = 900, tilt = 0, night = false, seed = 8850 } = o, lw = o.lw || 3, d = out;
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
    IB.ink(ctx, [[0, 0], [d * 26, drop * 0.3], [d * 60, drop], [-d * 8, drop], [-d * 8, 0]], { closed: true, smooth: false, fill: night ? C.bg : C.paper, w: lw, seed });
    if (!night) IB.ink(ctx, [[d * 2, 22], [d * 6, 34]], { w: 10, color: C.mustard, seed: seed + 1, grain: 0 }); else IB.seg(ctx, 0, 28, d * 6, 30, { w: lw * 0.6, seed: seed + 1 });
    for (let i = 0; i < 4; i++) { const yy = 120 + i * 190, xx = d * (6 + yy * 0.055); IB.ink(ctx, IB.ellipse(xx, yy, 5, 12, 8), { closed: true, fill: night ? (i % 2 ? C.yellow : C.bg) : C.paper, w: lw * 0.5, seed: seed + 2 + i }); }
    IB.ink(ctx, [[-d * 4, 0], [-d * deck, 0]], { w: lw * 1.1, seed: seed + 8, taper: false });
    for (let i = 1; i < deck / 90; i++) IB.seg(ctx, -d * i * 90, 2, -d * (i * 90 - 6), 12, { w: lw * 0.45, color: GREY, seed: seed + 10 + (i & 31) });
    const px = o.gate ? -d * 120 : -d * 14;   // an open gate: the nearest stanchion stands back inboard
    IB.box(ctx, px - 6, -h + 6, 12, h - 6, { fill: night ? C.bg : C.paper, w: lw * 0.8, seed: seed + 50 });
    [0.36, 0.68].forEach((u, i) => IB.oval(ctx, px, -h * u, 4, 4, { fill: C.ink, w: 0, n: 6, seed: seed + 51 + i }));
    IB.ink(ctx, [[px - 24, -h + 8], [px - 26, -h - 8], [px - 16, -h - 18], [px + 16, -h - 18], [px + 26, -h - 8], [px + 24, -h + 8]], { closed: true, fill: night ? C.bg : C.mustard, w: lw, seed: seed + 53 });
    IB.shade(ctx, Math.min(0, -d * 200), 2, 200, 30, { from: 'top', alpha: 0.25, seed: seed + 54 });
    ctx.restore();
    return [x - d * 14 * Math.cos(tilt) + h * Math.sin(tilt), y - h * Math.cos(tilt) - d * 14 * Math.sin(tilt) - 18];
  };

  /* starField(ctx, opts) — the night sky over a 2D shot, drawn first: star points and a few four-pointed glints in [x0, y0, x1, y1] (fixed by seed: they never twinkle, the reference never boils), a thin crescent moon in outline (moon: [x, y, R]; null for none) and graphite stippled down from the top of the box (vignette 0..1). n stars (90). */
  IB.starField = (ctx, o = {}) => {
    const { x0 = 0, y0 = 0, x1 = 1920, y1 = 700, n = 90, moon = null, vignette = 0.6, seed = 8900 } = o, r = MG.rng(seed);
    if (vignette > 0) IB.shade(ctx, x0, y0, x1 - x0, (y1 - y0) * 0.55, { from: 'top', alpha: 0.2 * vignette, reach: 2.2, seed: seed + 1 });
    for (let i = 0; i < n; i++) {
      const x = lerp(x0, x1, r()), y = lerp(y0, y1, Math.pow(r(), 1.4)), big = r();
      if (big > 0.93) { const s = 7 + (big - 0.93) * 120; IB.seg(ctx, x - s, y, x + s, y, { w: 2, seed: seed + i }); IB.seg(ctx, x, y - s, x, y + s, { w: 2, seed: seed + i + 1 }); }
      else IB.oval(ctx, x, y, 1.4 + big * 2.2, 1.4 + big * 2.2, { fill: C.ink, w: 0, n: 6, seed: seed + i });
    }
    if (moon) { const [mx, my, R] = moon, outer = IB.ellipse(mx, my, R, R, 28).slice(5, 20), inner = IB.ellipse(mx + R * 0.42, my - R * 0.12, R * 0.86, R * 0.92, 28).slice(5, 20).reverse(); IB.ink(ctx, [...outer, ...inner], { closed: true, fill: C.paper, w: 2.4, seed: seed + 900 }); }
  };

  /* ---------- the dining salon ---------- */
  /* salonWindow(ctx, at, opts) — a tall round-headed window of the salon, at = the middle of its sill: a moulded frame, glazing bars, and through it the sea: the horizon line (horizon: its height above the sill, px) tipped by tilt (rad, the roll as the room sees it) and a few strokes of water under it (k, on twos). w (150), h (330), lw, night, seed. */
  IB.salonWindow = (ctx, [x, y], o = {}) => {
    const { w = 150, h = 330, horizon = 150, tilt = 0, k = 0, night = false, seed = 9000 } = o, lw = o.lw || 3, top = y - h, arch = IB.ellipse(x, top + w / 2, w / 2, w / 2, 20, PI, 2 * PI);
    const glass = [[x - w / 2, y]].concat(arch, [[x + w / 2, y]]);
    ctx.save(); ctx.beginPath(); glass.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath(); ctx.clip();
    const hy = y - horizon, t = Math.tan(tilt);
    IB.ink(ctx, [[x - w, hy - w * t], [x + w, hy + w * t]], { w: lw * 0.7, color: night ? GREY : C.blue, seed: seed + 1, taper: false });
    IB.seaStrokes(ctx, { x0: x - w, x1: x + w, y0: hy + 4, y1: y, k, rows: 4, lw: lw * 0.7, color: night ? GREY : C.blue, seed: seed + 2, drift: -8 });
    ctx.restore();
    IB.ink(ctx, glass, { closed: true, w: lw * 2.6, color: C.ink, seed: seed + 3, smooth: false });
    IB.ink(ctx, glass, { closed: true, w: lw * 1.1, color: night ? C.bg : C.paper, seed: seed + 4, smooth: false, grain: 0 });
    IB.seg(ctx, x, top + w / 2 - w / 2, x, y, { w: lw * 0.8, seed: seed + 5 });
    [0.42, 0.72].forEach((u, i) => IB.seg(ctx, x - w / 2, lerp(top + w / 2, y, u), x + w / 2, lerp(top + w / 2, y, u), { w: lw * 0.8, seed: seed + 6 + i }));
    IB.box(ctx, x - w / 2 - 14, y, w + 28, 16, { fill: night ? C.bg : C.paper, w: lw, seed: seed + 8 });
  };

  /* chandelier(ctx, hook, opts) — a crystal chandelier hanging `len` px on a chain from `hook` in the deck-head: a ceiling rose, the chain, a brass ring with five curled arms and candle bulbs, two tiers of drops and a finial. swing (rad) turns it about the hook: it hangs plumb while the room rolls round it; the drops lag the swing by one drawing (lag, rad). s (1: 230 px across), lit, lw, night, seed. */
  IB.chandelier = (ctx, [x, y], o = {}) => {
    const { len = 160, swing = 0, lag = 0, s = 1, lit = true, night = false, seed = 9100 } = o, lw = o.lw || 3, brass = night ? C.bg : C.mustard;
    IB.ink(ctx, IB.ellipse(x, y, 34 * s, 10 * s, 14, 0, PI), { closed: true, fill: night ? C.bg : C.paper, w: lw, seed });
    ctx.save(); ctx.translate(x, y); ctx.rotate(swing);
    for (let i = 0; i < len; i += 14 * s) IB.oval(ctx, 0, i + 7 * s, 3.5 * s, 7 * s, { w: lw * 0.6, n: 8, seed: seed + 1 + (i % 7) });
    ctx.translate(0, len);
    for (const sd of [-1, 1]) for (let j = 0; j < 2; j++) { const ax = sd * (60 + j * 46) * s; IB.ink(ctx, [[0, 10 * s], [ax * 0.5, 30 * s], [ax, 6 * s], [ax, -8 * s]], { w: lw * 0.9, seed: seed + 10 + j + (sd > 0 ? 3 : 0) }); IB.box(ctx, ax - 5 * s, -30 * s, 10 * s, 22 * s, { fill: C.paper, w: lw * 0.6, seed: seed + 20 + j + (sd > 0 ? 3 : 0) }); if (lit) IB.oval(ctx, ax, -36 * s, 6 * s, 8 * s, { fill: C.yellow, w: lw * 0.5, n: 8, seed: seed + 30 + j + (sd > 0 ? 3 : 0) }); }
    IB.ink(ctx, IB.ellipse(0, 10 * s, 40 * s, 12 * s, 16), { closed: true, fill: brass, w: lw, seed: seed + 40 });
    ctx.save(); ctx.rotate(lag);
    for (let i = -4; i <= 4; i++) { const dx = i * 11 * s, dl = (34 - Math.abs(i) * 3) * s; IB.seg(ctx, dx, 20 * s, dx, 20 * s + dl, { w: lw * 0.35, color: GREY, seed: seed + 50 + i }); IB.ink(ctx, [[dx, 20 * s + dl], [dx - 4 * s, 26 * s + dl], [dx, 34 * s + dl], [dx + 4 * s, 26 * s + dl]], { closed: true, smooth: false, fill: C.paper, w: lw * 0.5, seed: seed + 60 + i }); }
    IB.ink(ctx, [[-10 * s, 22 * s], [0, 90 * s], [10 * s, 22 * s]], { closed: true, fill: brass, w: lw * 0.8, seed: seed + 70 });
    ctx.restore(); ctx.restore();
  };

  /* salonTable(ctx, at, opts) — a round dining table side-on, at = the floor under its middle: a white cloth over a top r px each side of the middle, falling in three folds to a scalloped hem, and the pedestal's foot under it; graphite under the cloth's edge. Returns the y of the table top. h (table top above the floor, 0.42 of a 330 px figure: 138), lw, night, seed. */
  IB.salonTable = (ctx, [x, y], o = {}) => {
    const { r = 150, h = 138, night = false, seed = 9200 } = o, lw = o.lw || 3, top = y - h;
    IB.ink(ctx, [[x - 50, y], [x - 20, y - 18], [x + 20, y - 18], [x + 50, y]], { closed: true, smooth: false, fill: night ? C.bg : C.charcoal, w: lw, seed });
    IB.box(ctx, x - 9, top + 50, 18, h - 68, { fill: night ? C.bg : C.charcoal, w: lw, seed: seed + 1 });
    const hem = []; for (let i = 0; i <= 8; i++) hem.push([x - r - 6 + (i / 8) * (2 * r + 12), top + 64 + (i % 2) * 7]);
    IB.ink(ctx, [[x - r, top], [x + r, top], [x + r + 6, top + 64]].concat(hem.reverse(), [[x - r - 6, top + 64]]), { closed: true, fill: C.paper, w: lw, seed: seed + 2 });
    [-0.45, 0, 0.45].forEach((u, i) => IB.seg(ctx, x + u * r, top + 14, x + u * r * 1.04, top + 58, { w: lw * 0.5, color: GREY, seed: seed + 3 + i }));
    IB.shade(ctx, x - r, top + 66, 2 * r, 22, { from: 'top', alpha: 0.35, seed: seed + 6 });
    return top;
  };

  /* salonChair(ctx, at, opts) — a bentwood dining chair side-on, at = the floor under its seat's middle, its back on the side away from dir: a curled back hoop, a round seat (0.335 of a 330 px sitter's height: 110), legs splayed, a hoop between them. Draw it before the sitter. lw, night, seed. */
  IB.salonChair = (ctx, [x, y], o = {}) => {
    const { dir = 1, seat = 110, night = false, seed = 9250 } = o, lw = o.lw || 3, d = dir, wood = night ? C.bg : C.charcoal;
    const bx = x - 36 * d;
    IB.ink(ctx, [[bx, y - seat], [bx - 6 * d, y - seat - 90], [bx + 4 * d, y - seat - 150], [bx + 22 * d, y - seat - 140], [bx + 10 * d, y - seat - 80], [bx + 10 * d, y - seat]], { w: lw * 2.4, seed });
    IB.ink(ctx, [[bx, y - seat], [bx - 6 * d, y - seat - 90], [bx + 4 * d, y - seat - 150], [bx + 22 * d, y - seat - 140], [bx + 10 * d, y - seat - 80], [bx + 10 * d, y - seat]], { w: lw * 1.0, color: wood === C.charcoal ? '#6a6a6a' : C.bg, seed: seed + 1, grain: 0 });
    IB.seg(ctx, x - 30, y - seat + 8, x - 44, y, { w: lw * 1.4, seed: seed + 2 }); IB.seg(ctx, x + 30, y - seat + 8, x + 44, y, { w: lw * 1.4, seed: seed + 3 });
    IB.ink(ctx, IB.ellipse(x, y - 46, 38, 6, 14), { closed: true, w: lw * 0.8, seed: seed + 4 });
    IB.ink(ctx, [[x - 42, y - seat - 6], [x + 42, y - seat - 6], [x + 40, y - seat + 8], [x - 40, y - seat + 8]], { closed: true, fill: wood, w: lw, seed: seed + 5 });
  };

  /* tableware(ctx, kind, at, opts) — one thing on a table or a tray, side-on, standing on `at`: 'plate' (a shallow rim; food: true adds a dome of food), 'glass' (a stemmed wine glass, level: 0..1 of mustard wine), 'cup' (a cup on its saucer), 'pot' (a round teapot with spout, lid and handle), 'dome' (a silver cloche), 'vase' (a slim vase with a sprig). rot tips it about its foot (sliding, tumbling); s scales it; lw, night, seed. */
  IB.tableware = (ctx, kind, [x, y], o = {}) => {
    const { rot = 0, s = 1, level = 0.5, food = false, night = false, seed = 9300 } = o, lw = o.lw || 3, fill = night ? C.bg : C.paper;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const w = lw / s;
    if (kind === 'plate') { if (food) IB.ink(ctx, IB.ellipse(0, -10, 22, 12, 12, PI, 2 * PI), { closed: true, fill: night ? C.bg : C.mint, w, seed: seed + 1 }); IB.ink(ctx, [[-38, -8], [-26, 0], [26, 0], [38, -8], [30, -9], [-30, -9]], { closed: true, fill, w, seed }); }
    else if (kind === 'glass') { IB.ink(ctx, [[-14, 0], [14, 0]], { w, seed }); IB.seg(ctx, 0, 0, 0, -26, { w: w * 0.8, seed: seed + 1 }); const bowl = [[-14, -60], [-13, -40], [-6, -28], [6, -28], [13, -40], [14, -60]]; if (level > 0) IB.ink(ctx, [[-13.5, -60 + 30 * (1 - level)], [-13, -40], [-6, -28], [6, -28], [13, -40], [13.5, -60 + 30 * (1 - level)]], { closed: true, fill: night ? C.bg : C.mustard, w: 0, seed: seed + 2 }); IB.ink(ctx, bowl, { w, seed: seed + 3 }); }
    else if (kind === 'cup') { IB.ink(ctx, [[-26, -4], [-18, 0], [18, 0], [26, -4]], { closed: true, fill, w, seed }); IB.ink(ctx, [[-16, -4], [-18, -30], [18, -30], [16, -4]], { closed: true, fill, w, seed: seed + 1 }); IB.ink(ctx, [[18, -25], [28, -24], [28, -14], [17, -11]], { w: w * 0.9, seed: seed + 2 }); }
    else if (kind === 'pot') { IB.ink(ctx, IB.ellipse(0, -34, 36, 32, 18), { closed: true, fill, w, seed }); IB.ink(ctx, [[30, -40], [52, -60], [58, -62], [36, -26]], { closed: true, fill, w, seed: seed + 1 }); IB.ink(ctx, [[-34, -50], [-50, -46], [-50, -24], [-33, -20]], { w, seed: seed + 2 }); IB.ink(ctx, IB.ellipse(0, -66, 16, 5, 10), { closed: true, fill, w, seed: seed + 3 }); IB.oval(ctx, 0, -74, 5, 5, { fill, w, seed: seed + 4 }); IB.seg(ctx, -22, -40, 22, -40, { w: w * 0.5, color: night ? GREY : C.mint, seed: seed + 5 }); }
    else if (kind === 'dome') { IB.ink(ctx, [[-40, 0], [40, 0]], { w, seed }); IB.ink(ctx, IB.ellipse(0, -2, 36, 38, 18, PI, 2 * PI), { closed: true, fill: night ? C.bg : '#dcdcdc', w, seed: seed + 1 }); IB.oval(ctx, 0, -44, 6, 5, { fill: night ? C.bg : '#dcdcdc', w, seed: seed + 2 }); IB.ink(ctx, [[-22, -24], [-14, -32]], { w: w * 0.6, color: C.paper, seed: seed + 3, grain: 0 }); }
    else if (kind === 'vase') { IB.ink(ctx, [[-8, 0], [-11, -20], [-5, -50], [5, -50], [11, -20], [8, 0]], { closed: true, fill: night ? C.bg : C.sky, w, seed }); IB.ink(ctx, [[0, -50], [-6, -84], [-12, -100]], { w: w * 0.7, seed: seed + 1 }); IB.ink(ctx, [[0, -50], [8, -88]], { w: w * 0.7, seed: seed + 2 }); [[-12, -100], [8, -88], [-6, -80]].forEach(([a, b], i) => IB.oval(ctx, a, b, 6, 4, { fill: night ? C.bg : C.mint, w: w * 0.6, seed: seed + 3 + i })); }
    ctx.restore();
  };

  /* trayStack(ctx, at, opts) — a waiter's tower of trays carried on one palm, at = the middle of the bottom tray's underside: levels [{ items: [[kind, dx], ...], dx, rot }] from the bottom up, each a round tray (w px across) with its tableware on it, and each tray resting on the tallest thing on the one below; dx slides a level along the tray under it and rot tips it (both relative to the level under it), so a stack sways from the bottom up. rot tips the whole tower about the palm. lw, night, seed. Returns the top of the stack. */
  const TALL = { plate: 10, glass: 60, cup: 30, pot: 76, dome: 48, vase: 50 };
  IB.trayStack = (ctx, [x, y], o = {}) => {
    const { levels = [], w = 170, rot = 0, night = false, seed = 9400 } = o, lw = o.lw || 3;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    let p = [x, y], ang = rot;
    const go = (dx, dy) => { p = [p[0] + dx * Math.cos(ang) - dy * Math.sin(ang), p[1] + dx * Math.sin(ang) + dy * Math.cos(ang)]; };
    levels.forEach((lv, i) => {
      ctx.translate(lv.dx || 0, 0); ctx.rotate(lv.rot || 0); go(lv.dx || 0, 0); ang += lv.rot || 0;
      IB.ink(ctx, [[-w / 2, -6], [-w / 2 + 6, 0], [w / 2 - 6, 0], [w / 2, -6], [w / 2 - 2, -10], [-w / 2 + 2, -10]], { closed: true, fill: night ? C.bg : '#d6d6d6', w: lw, seed: seed + i * 10 });
      let tall = 0;
      (lv.items || []).forEach(([kind, dx, more], j) => { IB.tableware(ctx, kind, [dx, -10], { lw, night, seed: seed + i * 10 + j + 1, ...(more || {}) }); tall = Math.max(tall, TALL[kind] || 20); });
      ctx.translate(0, -10 - tall); go(0, -10 - tall);
    });
    ctx.restore();
    return { top: p, ang };
  };

  /* ---------- lifeboats ---------- */
  /* lifeboat(ctx, at, opts) — a double-ended wooden lifeboat side-on, at = the middle of its gunwale: a sheer that lifts at both ends, two strakes, a gunwale band (mustard by day), rowlocks, and a lifting ring at each end (returned as hooks). len (260), rot, lw, night, layer: 'back' draws only the far gunwale's inside (for sitters), 'front' the hull (default both), seed. Returns { hooks: [stern, bow] }. */
  IB.lifeboat = (ctx, [x, y], o = {}) => {
    const { len = 260, rot = 0, night = false, layer = 'both', seed = 9500 } = o, lw = o.lw || 3, h = len * 0.25, l = len / 2;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    if (layer !== 'front') { IB.ink(ctx, [[-l * 0.93, -h * 0.28], [-l * 0.5, -h * 0.17], [0, -h * 0.12], [l * 0.5, -h * 0.17], [l * 0.93, -h * 0.28], [l * 0.88, 0], [-l * 0.88, 0]], { closed: true, smooth: false, fill: night ? C.bg : '#e2e2e2', w: lw * 0.6, seed }); IB.shade(ctx, -l * 0.9, -h * 0.25, 2 * l * 0.9, h * 0.3, { from: 'top', alpha: 0.25, seed: seed + 1 }); }   // the inside, straight-sided: a smoothed outline bulged out past the stems
    if (layer !== 'back') {
      const hullPts = [[-l, -h * 0.3], [-l * 0.92, h * 0.2], [-l * 0.7, h * 0.72], [0, h], [l * 0.7, h * 0.72], [l * 0.92, h * 0.2], [l, -h * 0.3], [l * 0.6, -h * 0.02], [0, h * 0.06], [-l * 0.6, -h * 0.02]];
      IB.ink(ctx, hullPts, { closed: true, fill: night ? C.bg : C.paper, w: lw, seed: seed + 2 });
      IB.ink(ctx, [[-l * 0.98, -h * 0.18], [-l * 0.6, h * 0.12], [0, h * 0.18], [l * 0.6, h * 0.12], [l * 0.98, -h * 0.18]], { w: lw * 1.8, color: night ? C.ink : C.mustard, seed: seed + 3, taper: false });
      [0.42, 0.7].forEach((u, i) => IB.ink(ctx, [[-l * (0.95 - u * 0.2), lerp(-h * 0.1, h * 0.6, u)], [-l * 0.5, lerp(h * 0.15, h * 0.85, u)], [l * 0.5, lerp(h * 0.15, h * 0.85, u)], [l * (0.95 - u * 0.2), lerp(-h * 0.1, h * 0.6, u)]], { w: lw * 0.5, color: GREY, seed: seed + 4 + i }));
      [-0.4, 0, 0.4].forEach((u, i) => IB.ink(ctx, [[u * l - 6, -h * 0.02 + Math.abs(u) * h * 0.08 - 10], [u * l - 6, -h * 0.02 + Math.abs(u) * h * 0.08], [u * l + 6, -h * 0.02 + Math.abs(u) * h * 0.08], [u * l + 6, -h * 0.02 + Math.abs(u) * h * 0.08 - 10]], { w: lw * 0.6, seed: seed + 8 + i }));
    }
    [-1, 1].forEach((sd) => IB.oval(ctx, sd * l * 0.8, -h * 0.42, 7, 7, { w: lw * 0.7, n: 8, seed: seed + 12 + sd }));
    ctx.restore();
    const map = ([px, py]) => [x + px * Math.cos(rot) - py * Math.sin(rot), y + px * Math.sin(rot) + py * Math.cos(rot)];
    return { hooks: [map([-l * 0.8, -h * 0.42]), map([l * 0.8, -h * 0.42])] };
  };

  /* lifeboatEnd(ctx, at, opts) — a lifeboat seen from its end (looking along the ship, the shot where people step across into it), at = the middle of the gunwale line: the round-bilged section w px across, its stern post, the gunwale caps, the thwart and the far end's stem rising behind the near one, the boat's length going away inside as two converging lines. layer 'back' draws the inside (sitters go between), 'front' the near end's shell over their legs. rot tips it (a boat swinging on its falls). lw, night, seed. Returns { hook } (the lifting ring at the near end's middle) and the seat height. */
  IB.lifeboatEnd = (ctx, [x, y], o = {}) => {
    const { w = 420, rot = 0, night = false, layer = 'both', seed = 9550 } = o, lw = o.lw || 3, h = w * 0.42, f = night ? C.bg : C.paper;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    if (layer !== 'front') {
      IB.ink(ctx, [[-w * 0.3, 0], [-w * 0.06, -h * 0.4], [w * 0.06, -h * 0.4], [w * 0.3, 0]], { closed: true, fill: f, w: lw * 0.8, seed });   // the far stem rising
      IB.ink(ctx, [[-w / 2, 0], [-w * 0.12, -h * 0.28], [w * 0.12, -h * 0.28], [w / 2, 0], [w * 0.46, h * 0.5], [-w * 0.46, h * 0.5]], { closed: true, fill: night ? C.bg : '#e4e4e4', w: lw * 0.7, seed: seed + 1 });
      IB.shade(ctx, -w * 0.45, -h * 0.1, w * 0.9, h * 0.4, { from: 'top', alpha: 0.3, seed: seed + 2 });
      IB.box(ctx, -w * 0.42, h * 0.08, w * 0.84, 14, { fill: night ? C.bg : C.mustard, w: lw * 0.7, seed: seed + 3 });   // the thwart
    }
    if (layer !== 'back') {
      const shell = [[-w / 2, 0], [-w * 0.49, h * 0.35], [-w * 0.4, h * 0.72], [-w * 0.2, h * 0.94], [0, h], [w * 0.2, h * 0.94], [w * 0.4, h * 0.72], [w * 0.49, h * 0.35], [w / 2, 0], [w * 0.4, h * 0.3], [0, h * 0.42], [-w * 0.4, h * 0.3]];
      IB.ink(ctx, shell, { closed: true, fill: f, w: lw, seed: seed + 4 });
      IB.ink(ctx, [[-w * 0.48, h * 0.04], [-w * 0.3, h * 0.3], [0, h * 0.4], [w * 0.3, h * 0.3], [w * 0.48, h * 0.04]], { w: lw * 0.5, color: GREY, seed: seed + 5 });
      IB.box(ctx, -9, h * 0.38, 18, h * 0.66, { fill: f, w: lw * 0.8, seed: seed + 6 });   // the stern post
      for (const sd of [-1, 1]) IB.ink(ctx, [[sd * w * 0.52, -10], [sd * w * 0.52, 10], [sd * w * 0.44, 10], [sd * w * 0.44, -10]], { closed: true, smooth: false, fill: night ? C.bg : C.mustard, w: lw * 0.8, seed: seed + 7 + sd });   // the gunwale caps, end on
      IB.shade(ctx, -w * 0.4, h * 0.6, w * 0.8, h * 0.4, { from: 'bottom', alpha: 0.25, seed: seed + 9 });
    }
    IB.oval(ctx, 0, -h * 0.5, 9, 9, { w: lw * 0.8, n: 9, seed: seed + 10 });
    ctx.restore();
    const map = ([px, py]) => [x + px * Math.cos(rot) - py * Math.sin(rot), y + px * Math.sin(rot) + py * Math.cos(rot)];
    return { hook: map([0, -h * 0.5]), seat: map([0, h * 0.08]), h };
  };

  /* davit(ctx, foot, opts) — a radial davit seen across the ship: a steel post from the deck at `foot` that rises h px and curves out `reach` px over the side (dir: which way the side is), a sheave block hanging at its head; the boat hangs from that block on its falls. lw, night, seed. Returns the block's lower hook point. */
  IB.davit = (ctx, [x, y], o = {}) => {
    const { h = 520, reach = 260, dir = 1, night = false, seed = 9600 } = o, lw = o.lw || 3, d = dir, f = night ? C.bg : C.paper;
    const pts = [[x, y], [x, y - h * 0.6], [x + d * reach * 0.15, y - h * 0.92], [x + d * reach * 0.55, y - h], [x + d * reach * 0.92, y - h * 0.9], [x + d * reach, y - h * 0.8]];
    IB.ink(ctx, pts, { w: lw * 6, seed, taper: false });
    IB.ink(ctx, pts, { w: lw * 3.6, color: f, seed: seed + 1, taper: false, grain: 0 });
    IB.box(ctx, x - 26, y - 14, 52, 14, { fill: night ? C.bg : C.charcoal, w: lw * 0.8, seed: seed + 2 });
    const b = [x + d * reach, y - h * 0.8 + 30];
    IB.ink(ctx, [[b[0] - 14, b[1] - 30], [b[0] + 14, b[1] - 30], [b[0] + 12, b[1] + 10], [b[0] - 12, b[1] + 10]], { closed: true, fill: night ? C.bg : C.charcoal, w: lw * 0.8, seed: seed + 3 });
    IB.oval(ctx, b[0], b[1] - 10, 8, 8, { fill: f, w: lw * 0.6, n: 8, seed: seed + 4 });
    return [b[0], b[1] + 10];
  };

  /* boatFalls(ctx, block, hook, opts) — the falls a boat hangs by: two parts of rope from the davit's block down to a lower block on the boat's ring (hook), and the hauling part leading away from the block to `lead` (a cleat or a crewman's hands; null for none), sagging `slack` px. lw, night, seed. */
  IB.boatFalls = (ctx, block, hook, o = {}) => {
    const { lead = null, slack = 0, night = false, seed = 9650 } = o, lw = o.lw || 3;
    [-7, 7].forEach((dx, i) => IB.rope(ctx, [[block[0] + dx, block[1]], [(block[0] + hook[0]) / 2 + dx + slack * 0.3 * (i ? 1 : -1), (block[1] + hook[1]) / 2], [hook[0] + dx * 0.6, hook[1] - 24]], { lw: lw * 0.7, w: lw * 1.4, night, seed: seed + i }));
    IB.ink(ctx, [[hook[0] - 12, hook[1] - 34], [hook[0] + 12, hook[1] - 34], [hook[0] + 9, hook[1] - 12], [hook[0] - 9, hook[1] - 12]], { closed: true, fill: night ? C.bg : C.charcoal, w: lw * 0.7, seed: seed + 3 });
    IB.ink(ctx, [[hook[0], hook[1] - 12], [hook[0] + 6, hook[1] - 2], [hook[0], hook[1] + 4]], { w: lw * 0.8, seed: seed + 4 });
    if (lead) IB.rope(ctx, [[block[0] - 10, block[1] - 18], [(block[0] + lead[0]) / 2, Math.max(block[1], lead[1]) - 40 + slack], lead], { lw: lw * 0.7, w: lw * 1.4, night, seed: seed + 5 });
  };

  /* boatSplash(ctx, at, opts) — a boat's keel meeting the water at `at`: sheets of water thrown up and out both sides and drops flying (k 0, 1, 2: rising, spread, falling; then rings on the water for k 3-5), on twos. w (width of the keel's footprint, 260), color, lw, seed. */
  IB.boatSplash = (ctx, [x, y], o = {}) => {
    const { k = 0, w = 260, color = C.blue, seed = 9700 } = o, lw = o.lw || 3;
    if (k < 0 || k > 5) return;
    const r = MG.rng(seed + k * 9);
    if (k < 3) for (const sd of [-1, 1]) {
      const hgt = [60, 90, 50][k], out = [30, 70, 110][k];
      IB.ink(ctx, [[x + sd * w * 0.35, y], [x + sd * (w * 0.5 + out * 0.4), y - hgt * 0.8], [x + sd * (w * 0.5 + out), y - hgt], [x + sd * (w * 0.5 + out * 1.2), y - hgt * 0.6], [x + sd * (w * 0.5 + out * 0.6), y]], { closed: true, fill: C.paper, w: lw, seed: seed + k * 3 + sd });
      for (let i = 0; i < 4; i++) IB.ink(ctx, [[x + sd * (w * 0.5 + out * (0.6 + r() * 0.8)), y - hgt * (1.1 + r() * 0.5) + k * 20], [x + sd * (w * 0.5 + out * (0.6 + r() * 0.8)) + sd * 5, y - hgt * (1.1 + r() * 0.5) + k * 20 + 10]], { w: lw * 1.3, color, seed: seed + 20 + i + k });
    }
    else for (let i = 0; i < 3; i++) { const rr = w * (0.55 + (k - 3) * 0.18 + i * 0.12); IB.ink(ctx, IB.ellipse(x, y + 6 + i * 6, rr, 10 + i * 4, 20, 0.15, PI - 0.15), { w: lw * (0.9 - i * 0.2), color, seed: seed + 40 + i + k * 4 }); }
  };
})(window);
