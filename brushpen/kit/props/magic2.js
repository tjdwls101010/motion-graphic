/* props/magic2.js — more of the school for young witches and wizards (props/magic.js has the wand, its light and the first lessons), all newly designed for this repository: the flat roof of a night astronomy lesson (a pale star to join up, a line of wand light drawn from star to star, a dragon a pupil's wandering line turns into once a teacher adds three strokes, a telescope on its tripod, a chimney stack); a snowy courtyard (a snowball, its burst, a lump of snow left on a hat, drifts along the floor, snow on a wall's coping); a corridor of books (a pile of shut books, a high wall shelf); a practical exam (the examiners' table under a cloth, a sand glass, an inkwell and quill, a plinth, a flower pot whose bud opens petal by petal, the fizzle of a spell that does not take). Light is never a glow: flat palette colour inside an ink outline, re-seeded with the drawing number k while it moves and held still once it is done. Needs ink.js, marks.js and props/magic.js; adds to the global IB. */
(function (g) {
  const MG = g.MG, IB = g.IB, C = IB.C;
  const TAU = Math.PI * 2;

  /* ---------- the night roof ---------- */
  /* skyStar(ctx, at, opts) — one of the bright stars a lesson joins up, among the sky's ink points: a small four-pointed pale yellow star with an ink outline, r px (8). blink (0 open, 1 half shut, 2 shut) is for a star that has become an eye: a squashed lens, then an ink lid line. opts: r, blink, color (yellow), lw (2), seed. */
  IB.skyStar = (ctx, [x, y], o = {}) => {
    const { r = 8, blink = 0, color = C.yellow, lw = 2, seed = 3100 } = o;
    if (blink === 2) { IB.ink(ctx, [[x - r * 1.2, y - r * 0.2], [x, y + r * 0.35], [x + r * 1.2, y - r * 0.2]], { w: lw * 1.2, seed }); return; }
    const sy = blink === 1 ? 0.38 : 1, pts = [];
    for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i / 8) * TAU, rr = i % 2 ? r * 0.42 : r; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * sy]); }
    IB.ink(ctx, pts, { closed: true, smooth: false, fill: color, w: lw, seed });
  };

  /* lightLine(ctx, pts, opts) — a line of wand light drawn across the sky through pts: an ink band with a flat palette core, drawn on from its start to the fraction `to` of its length (grow it on twos). live: true re-seeds its wobble with every drawing k while it is being drawn (it crackles); false holds it still. straight: true keeps the corners (star to star), false curves through the points (a hand that wanders). Returns the point at `to`, where the pen of light (IB.spark) rides. opts: to (1), k, live, straight (true), color (yellow), w (6: the coloured core), lw (2.2: the ink each side), seed. */
  IB.lightLine = (ctx, pts, o = {}) => {
    const { to = 1, k = 0, live = false, straight = true, color = C.yellow, w = 6, lw = 2.2, seed = 3150 } = o;
    if (pts.length < 2 || to <= 0) return pts[0];
    const sd = seed + (live ? k * 7 : 0), opt = { smooth: !straight, to: Math.min(1, to), taper: false, wob: live ? 1.4 : 0.8 };
    IB.ink(ctx, pts, { ...opt, w: w + lw * 2, seed: sd });
    IB.ink(ctx, pts, { ...opt, w, color, grain: 0, seed: sd });
    return pointAt(pts, to, !straight);
  };
  /* the point a fraction u of the way along pts by length (through the same curve IB.ink draws when smooth) */
  const pointAt = (pts, u, smooth) => {
    const p = smooth ? curve(pts) : pts, L = [0];
    for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const want = MG.clamp(u) * L[L.length - 1];
    let i = 1;
    while (i < p.length - 1 && L[i] < want) i++;
    const v = (want - L[i - 1]) / (L[i] - L[i - 1] || 1);
    return [MG.lerp(p[i - 1][0], p[i][0], v), MG.lerp(p[i - 1][1], p[i][1], v)];
  };
  const curve = (cp) => {   // Catmull-Rom, as IB.ink samples it
    const n = cp.length, out = [], at = (i) => cp[Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < n - 1; i++) {
      const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
      for (let k = 0; k < 8; k++) { const u = k / 8, u2 = u * u, u3 = u2 * u; out.push([0, 1].map((d) => 0.5 * (2 * p1[d] + (-p0[d] + p2[d]) * u + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * u2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * u3))); }
    }
    out.push(cp[n - 1]);
    return out;
  };
  IB.lightAt = pointAt;   // lightAt(pts, u, smooth) — where IB.lightLine's pen is at `to` = u, without drawing: for a camera or a wand that follows it

  /* STARDRAGON — the doodle that becomes a dragon, in px about its middle at s 1 (about 700 x 350, facing left): wander is the line a pupil meant to run from star to star and did not (a tail with a loop, a lumpy belly with two dips, a snout and back round to where it began: a potato with legs; IB.starDragon adds the hand's tremble to it), strokes are the three a teacher adds (spikes along the back, a bat wing, two horns), stars are the bright stars it was meant to join, eye the star the head ends up round. */
  IB.STARDRAGON = {
    wander: [[400, -60], [384, -14], [346, 10], [300, -8], [290, -48], [330, -62], [346, -24], [304, 18], [244, 30], [212, 50], [216, 96], [188, 102], [172, 60], [100, 62], [20, 58], [-36, 62], [-44, 102], [-72, 104], [-84, 52], [-122, 12], [-160, -46], [-228, -66], [-298, -82], [-286, -114], [-222, -132], [-172, -122], [-138, -82], [-60, -52], [60, -50], [176, -36], [250, -18]],
    strokes: [
      [[-132, -80], [-116, -116], [-98, -66], [-82, -100], [-66, -56], [-48, -90], [-30, -51], [-12, -86], [6, -51], [26, -84], [46, -50], [66, -80], [86, -47], [106, -74], [126, -43], [146, -68], [166, -38], [186, -60], [206, -30], [224, -48], [246, -19]],
      [[-20, -56], [-6, -178], [74, -226], [186, -250], [150, -176], [214, -160], [160, -110], [190, -78], [120, -52]],
      [[-196, -128], [-168, -196], [-212, -134], [-206, -204], [-236, -132]],
    ],
    stars: [[384, -14], [216, 96], [20, 58], [-160, -46], [-286, -114]],
    eye: [-232, -106],
  };
  /* starDragon(ctx, at, state, opts) — the dragon of IB.STARDRAGON drawn in the sky at `at` (its middle) scaled by s: its stars (IB.skyStar), the pupil's wandering line drawn on to state.wander (0..1, a yellow IB.lightLine curving through the trembling points), the teacher's strokes drawn on to state.strokes [u, u, u] (in `stroke` colour), and the eye star, which blinks with state.blink. state.k re-seeds whichever line is still being drawn (state.live: 'wander' or 0-2). Returns { pen: where the line being drawn has got to (or null), eye }. opts: s (1), color (yellow), stroke (lavender), w (6), seed. */
  IB.starDragon = (ctx, [x, y], st = {}, o = {}) => {
    const { wander = 0, strokes = [0, 0, 0], k = 0, live = null, blink = 0 } = st, { s = 1, color = C.yellow, stroke = C.lavender, w = 6, seed = 3200 } = o, D = IB.STARDRAGON;
    const P = (p) => [x + p[0] * s, y + p[1] * s];
    D.stars.forEach((p, i) => IB.skyStar(ctx, P(p), { r: 8 * Math.sqrt(s), seed: seed + i }));
    let pen = null;
    const shaky = D.wander.map((p, i) => { const j = i % 2 ? 1 : -1, e = i === 0 || i === D.wander.length - 1 ? 0 : 6 + (i % 3) * 3; return P([p[0] + j * e * 0.6, p[1] + j * e]); });   // the hand's tremble
    if (wander > 0) { const q = IB.lightLine(ctx, shaky, { to: wander, k, live: live === 'wander', straight: false, color, w: w * Math.sqrt(s), lw: 2.2 * Math.sqrt(s), seed: seed + 20 }); if (live === 'wander') pen = q; }
    D.strokes.forEach((pts, i) => { if (strokes[i] > 0) { const q = IB.lightLine(ctx, pts.map(P), { to: strokes[i], k, live: live === i, straight: true, color: stroke, w: w * Math.sqrt(s), lw: 2.2 * Math.sqrt(s), seed: seed + 40 + i * 9 }); if (live === i) pen = q; } });
    const eye = P(D.eye);
    IB.skyStar(ctx, eye, { r: 10 * Math.sqrt(s), blink, seed: seed + 9 });
    return { pen, eye };
  };

  /* telescope(ctx, at, opts) — a brass-free telescope on a wooden tripod, `at` = the floor under the tripod's head: three paper legs splayed to the floor, a head with a knob, and a paper tube len px long tipped up by ang (rad, 0 = level pointing +x, negative = up) with two ink bands, a wider dew cap at the front and a short eyepiece at the back. dir -1 mirrors it. opts: h (tripod height, 230), len (300), ang (-0.5), dir, lw (3), seed. */
  IB.telescope = (ctx, [x, floor], o = {}) => {
    const { h = 230, len = 300, ang = -0.5, dir = 1, lw = 3, seed = 3300 } = o, top = [x, floor - h];
    [[-0.32, 0], [0.3, 1], [0.04, 2]].forEach(([dx, i]) => IB.ink(ctx, [[top[0] - 5, top[1]], [top[0] + dx * h - 6, floor], [top[0] + dx * h + 6, floor], [top[0] + 5, top[1]]], { closed: true, smooth: false, fill: C.paper, w: lw * 0.85, seed: seed + i }));
    const c = Math.cos(ang), s = Math.sin(ang), at = (u, v) => [top[0] + (c * u - s * v) * dir, top[1] - 14 + s * u + c * v], r = 0.075 * len;
    IB.ink(ctx, [at(-0.38 * len, -r * 0.8), at(0.62 * len, -r), at(0.62 * len, r), at(-0.38 * len, r * 0.8)], { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 5 });
    IB.ink(ctx, [at(0.5 * len, -r * 1.25), at(0.66 * len, -r * 1.25), at(0.66 * len, r * 1.25), at(0.5 * len, r * 1.25)], { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 6 });   // the dew cap
    IB.ink(ctx, [at(-0.38 * len, -r * 0.4), at(-0.5 * len, -r * 0.4), at(-0.5 * len, r * 0.4), at(-0.38 * len, r * 0.4)], { closed: true, smooth: false, fill: C.paper, w: lw * 0.9, seed: seed + 7 });   // the eyepiece
    for (const u of [-0.1, 0.3]) IB.ink(ctx, [at(u * len, -r * 0.95), at(u * len, r * 0.95)], { w: lw * 0.8, smooth: false, seed: seed + 8 + u * 10 });
    IB.oval(ctx, top[0], top[1] - 6, 11, 11, { fill: C.paper, w: lw, seed: seed + 9, n: 10 });
  };

  /* chimneyStack(ctx, at, opts) — a squat brick chimney stack on a flat roof, `at` = [its centre x, the roof]: paper brickwork w x h with a coping slab and two pots on it, graphite under the coping. opts: w (150), h (190), lw (3), seed. */
  IB.chimneyStack = (ctx, [x, floor], o = {}) => {
    const { w = 150, h = 190, lw = 3, seed = 3350 } = o, top = floor - h;
    for (const dx of [-0.24, 0.22]) IB.ink(ctx, [[x + dx * w - 17, top - 8], [x + dx * w - 14, top - 52], [x + dx * w - 20, top - 58], [x + dx * w + 20, top - 58], [x + dx * w + 14, top - 52], [x + dx * w + 17, top - 8]], { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + dx * 10 });
    IB.ink(ctx, IB.rect(x - w / 2, top, w, h), { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 1 });
    IB.ink(ctx, IB.rect(x - w / 2 - 10, top - 12, w + 20, 14), { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 2 });
    IB.shade(ctx, x - w / 2 + 3, top + 3, w - 6, 26, { from: 'top', alpha: 0.4, seed: seed + 3 });
    for (let r = 1; r * 30 < h; r++) { const y = top + r * 30; IB.ink(ctx, [[x - w / 2, y], [x + w / 2, y]], { w: lw * 0.5, seed: seed + 10 + r }); for (let i = 0; i < 3; i++) { const bx = x - w / 2 + ((i + (r % 2) * 0.5 + 0.25) / 3) * w; IB.ink(ctx, [[bx, y], [bx, y + Math.min(30, floor - y)]], { w: lw * 0.5, seed: seed + 30 + r * 4 + i }); } }
  };

  /* ---------- the snowy courtyard ---------- */
  /* snowball(ctx, at, opts) — a packed snowball centred on `at`, r px (14): a paper ball with a lumpy ink outline, graphite under it and two creases where it was pressed; stretch (1..2) draws it drawn out along ang (rad, its flight) for a fast drawing. opts: r, stretch (1), ang (0), lw (2.4), seed. */
  IB.snowball = (ctx, [x, y], o = {}) => {
    const { r = 14, stretch = 1, ang = 0, lw = 2.4, seed = 3400 } = o, rnd = MG.rng(seed), pts = [];
    for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU, b = r * (0.9 + rnd() * 0.18); pts.push([Math.cos(a) * b * stretch, Math.sin(a) * b / Math.sqrt(stretch)]); }
    const c = Math.cos(ang), sn = Math.sin(ang), P = ([u, v]) => [x + c * u - sn * v, y + sn * u + c * v];
    IB.ink(ctx, pts.map(P), { closed: true, fill: C.paper, w: lw, seed });
    ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, r * 0.95, r * 0.95, 0, 0, TAU); ctx.clip(); IB.shade(ctx, x - r, y + r * 0.1, r * 2, r * 0.9, { from: 'bottom', alpha: 0.4, seed: seed + 1 }); ctx.restore();
    if (r >= 10) for (const [u, v, l] of [[-0.3, -0.2, 0.4], [0.25, 0.25, 0.3]]) IB.ink(ctx, [P([u * r, v * r]), P([(u + l) * r, (v - 0.12) * r])], { w: lw * 0.55, seed: seed + 2 + u * 10 });
  };

  /* snowBurst(ctx, at, opts) — a snowball bursting on something at `at`, on twos: k 0 a flat ragged splat with burst lines, k 1-4 the chunks flying out and dropping (dir: the side they fly to, 0 all round, 1 to +x, -1 to -x), smaller each drawing; past 4 nothing. opts: k, r (30: the splat), dir, lw (2.4), seed. */
  IB.snowBurst = (ctx, [x, y], o = {}) => {
    const { k = 0, r = 30, dir = 0, lw = 2.4, seed = 3420 } = o;
    if (k < 0 || k > 4) return;
    const rnd = MG.rng(seed);
    if (k === 0) {
      const pts = [];
      for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, b = r * (i % 2 ? 0.55 : 1) * (0.8 + rnd() * 0.4); pts.push([x + Math.cos(a) * b, y + Math.sin(a) * b * 0.7]); }
      IB.ink(ctx, pts, { closed: true, smooth: false, fill: C.paper, w: lw, seed });
      IB.burst(ctx, [x, y], { n: 7, a0: 0.3, da: TAU / 7, r0: r * 1.15, r1: r * 1.7, w: lw * 0.9, sy: 0.8, seed: seed + 3 });
      return;
    }
    for (let i = 0; i < 7; i++) {
      const a = dir ? (dir > 0 ? -0.9 : Math.PI + 0.9) + (rnd() - 0.5) * 1.6 * -dir : rnd() * TAU, sp = r * (0.5 + rnd() * 0.5), cr = r * (0.22 + rnd() * 0.16) * (1 - k * 0.15);
      const cx = x + Math.cos(a) * sp * k * 0.9, cy = y + Math.sin(a) * sp * k * 0.6 + 4 * k * k;
      IB.snowball(ctx, [cx, cy], { r: cr, seed: seed + 10 + i, lw: lw * 0.8 });
    }
  };

  /* snowLump(ctx, at, opts) — a lump of snow sitting on something (a hat's crown, a head, a shoulder), `at` = the middle of its base: a soft paper mound w x h with a bumpy top and two drips over its edges; rot tips it with what it sits on. opts: w (60), h (30), rot, lw (2.4), seed. */
  IB.snowLump = (ctx, [x, y], o = {}) => {
    const { w = 60, h = 30, rot = 0, lw = 2.4, seed = 3440 } = o, c = Math.cos(rot), sn = Math.sin(rot), P = ([u, v]) => [x + c * u - sn * v, y + sn * u + c * v];
    const pts = [[-w * 0.56, h * 0.15], [-w * 0.5, -h * 0.35], [-w * 0.3, -h * 0.8], [-w * 0.05, -h], [w * 0.15, -h * 0.82], [w * 0.36, -h * 0.9], [w * 0.52, -h * 0.4], [w * 0.58, h * 0.15], [w * 0.42, h * 0.5], [w * 0.36, h * 0.12], [-w * 0.3, h * 0.12], [-w * 0.38, h * 0.6], [-w * 0.48, h * 0.2]];
    IB.ink(ctx, pts.map(P), { closed: true, fill: C.paper, w: lw, seed });
  };

  /* snowDrift(ctx, x0, x1, floor, opts) — snow lying along the foot of the stage from x0 to x1: a low paper mound up to h px (40) with a rolling top, inked along the top only so it melts into the floor, and a little graphite in the hollows. opts: h, lw (3), seed. */
  IB.snowDrift = (ctx, x0, x1, floor, o = {}) => {
    const { h = 40, lw = 3, seed = 3460 } = o, rnd = MG.rng(seed), top = [];
    const n = Math.max(3, Math.round((x1 - x0) / 120));
    for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, e = Math.sin(Math.PI * u); top.push([x, floor - h * e * (0.55 + rnd() * 0.45) - 2]); }
    IB.ink(ctx, [[x0, floor + 2]].concat(top, [[x1, floor + 2]]), { closed: true, fill: C.paper, w: 0, seed });
    IB.ink(ctx, top, { w: lw, seed: seed + 1, taper: true });
    for (let i = 1; i < n; i += 2) IB.shade(ctx, top[i][0] - 30, top[i][1] + 4, 60, Math.max(8, floor - top[i][1] - 4), { from: 'top', alpha: 0.22, seed: seed + 5 + i });
  };

  /* snowCap(ctx, pts, opts) — snow lying h px (18) thick along the top of something, pts its top edge left to right (a wall's coping, a roof's slope): a paper band with a lumpy top that rounds over both ends and hangs a few short drips down the front. opts: h, lw (2.6), seed. */
  IB.snowCap = (ctx, pts, o = {}) => {
    const { h = 18, lw = 2.6, seed = 3480 } = o, rnd = MG.rng(seed), top = [], bot = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1], n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 40));
      for (let j = 0; j < n; j++) { const u = j / n, px = MG.lerp(ax, bx, u), py = MG.lerp(ay, by, u); top.push([px, py - h * (0.7 + rnd() * 0.5)]); bot.push([px, py + (rnd() < 0.18 ? h * 0.9 : 2)]); }
    }
    const L = pts[pts.length - 1];
    top.push([L[0], L[1] - h * 0.8]);
    bot.push([L[0], L[1] + 2]);
    const shape = [[pts[0][0] - h * 0.4, pts[0][1] + 2]].concat(top, [[L[0] + h * 0.4, L[1] + 2]], bot.reverse());
    IB.ink(ctx, shape, { closed: true, fill: C.paper, w: lw, seed });
  };

  /* ---------- the corridor of books ---------- */
  /* bookStack(ctx, at, opts) — shut books piled on the floor, `at` = [the middle of the pile, the floor]: n books (IB.closedBook) lying flat, each a little off the one under it and a length and thickness of its own, cover colours from fills, graphite where the pile meets the floor. less leaves the top `less` books off (one that has been knocked off is drawn by the scene). Returns the books [{ at, len, thick, fill, rot }] bottom first, the same with or without less, so a scene can draw one of them falling from where it lay. opts: n (6), fills ([mint, paper, charcoal]), less (0), lw (2.6), seed. */
  IB.bookStack = (ctx, [x, floor], o = {}) => {
    const { n = 6, fills = [C.mint, C.paper, C.charcoal], less = 0, lw = 2.6, seed = 3500 } = o, rnd = MG.rng(seed), books = [];
    let y = floor;
    for (let i = 0; i < n; i++) {
      const len = 92 + rnd() * 34, thick = 16 + rnd() * 10, dx = (rnd() - 0.5) * 22, rot = (rnd() - 0.5) * 0.05, fill = fills[Math.floor(rnd() * fills.length)];
      books.push({ at: [x - len / 2 + dx, y - thick / 2], len, thick, fill, rot });
      y -= thick;
    }
    IB.shade(ctx, x - 70, floor - 10, 140, 14, { from: 'bottom', alpha: 0.4, seed: seed + 1 });
    books.slice(0, n - less).forEach((b, i) => IB.closedBook(ctx, b.at, { len: b.len, thick: b.thick, fill: b.fill, rot: b.rot, lw, seed: seed + 10 + i }));
    return books;
  };

  /* wallShelf(ctx, x0, x1, y, opts) — a high plank shelf on the wall from x0 to x1, its top at y: a paper board 16 px thick on two bracket triangles, graphite under it, three books standing at its left end and a squat jar at its right. Returns y (where something sits on it). opts: lw (3), seed. */
  IB.wallShelf = (ctx, x0, x1, y, o = {}) => {
    const { lw = 3, seed = 3550 } = o;
    for (const bx of [x0 + 36, x1 - 36]) IB.ink(ctx, [[bx - 6, y + 14], [bx + 6, y + 14], [bx + 6, y + 70], [bx - 6, y + 60]], { closed: true, smooth: false, fill: C.paper, w: lw * 0.85, seed: seed + bx });
    IB.shade(ctx, x0 + 4, y + 16, x1 - x0 - 8, 40, { from: 'top', alpha: 0.35, seed: seed + 1 });
    [[0, 76, 22, C.mint], [24, 70, 18, C.paper], [44, 82, 24, C.charcoal]].forEach(([dx, h, t, fill], i) => IB.closedBook(ctx, [x0 + 18 + dx + t / 2, y], { len: h, thick: t, fill, rot: -Math.PI / 2, lw: lw * 0.8, seed: seed + 10 + i }));
    IB.ink(ctx, [[x1 - 70, y], [x1 - 74, y - 34], [x1 - 64, y - 44], [x1 - 36, y - 44], [x1 - 26, y - 34], [x1 - 30, y]], { closed: true, fill: C.paper, w: lw * 0.85, seed: seed + 20 });
    IB.ink(ctx, IB.rect(x1 - 70, y - 54, 40, 10), { closed: true, smooth: false, fill: C.paper, w: lw * 0.8, seed: seed + 21 });   // the jar's lid
    IB.ink(ctx, IB.rect(x0, y, x1 - x0, 16), { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 2 });
    return y;
  };

  /* ---------- the practical exam ---------- */
  /* examTable(ctx, x0, x1, top, floor, opts) — the examiners' long table seen from the side, x0 to x1 with its top at `top`: a paper cloth over it that hangs to just above the floor in a few soft folds with a hem line, and on it a sheet of paper in front of each place (papers: their x) lying flat with ruled lines. The people behind it are drawn first: the cloth hides their legs. opts: papers ([]), lw (3), seed. */
  IB.examTable = (ctx, x0, x1, top, floor, o = {}) => {
    const { papers = [], lw = 3, seed = 3600 } = o, hem = floor - 14;
    const cloth = [[x0 - 14, top], [x1 + 14, top], [x1 + 18, hem - 4], [x1 - 40, hem + 2], [MG.lerp(x0, x1, 0.5), hem - 2], [x0 + 40, hem + 2], [x0 - 18, hem - 4]];
    IB.ink(ctx, cloth, { closed: true, smooth: false, fill: C.paper, w: lw, seed });
    for (let i = 1; i < 5; i++) { const x = MG.lerp(x0, x1, i / 5) + (i % 2 ? 14 : -10); IB.ink(ctx, [[x, top + 40], [x + 6, (top + hem) / 2], [x - 4, hem - 8]], { w: lw * 0.6, seed: seed + i }); }
    IB.ink(ctx, [[x0 - 16, top + 26], [x1 + 16, top + 26]], { w: lw * 0.7, seed: seed + 8 });   // the edge of the table top under the cloth
    IB.shade(ctx, x0 - 10, top + 28, x1 - x0 + 20, 26, { from: 'top', alpha: 0.3, seed: seed + 9 });
    IB.ink(ctx, [[x0 - 14, top], [x1 + 14, top]], { w: lw * 1.2, seed: seed + 10, taper: false });
    papers.forEach((px, i) => { IB.ink(ctx, [[px - 52, top - 2], [px + 52, top - 2], [px + 58, top - 9], [px - 46, top - 9]], { closed: true, smooth: false, fill: C.paper, w: lw * 0.7, seed: seed + 20 + i }); });
  };

  /* hourglass(ctx, at, opts) — a sand glass standing on a table, `at` = the middle of its foot: two paper bulbs in a wooden frame (two discs and three posts) h px (90) tall, the sand (mustard) filling sand (0..1) of the upper bulb and the rest heaped in the lower, a thread of it falling between while 0 < sand < 1; rot turns the whole glass about its middle (a flip is two drawings: rot 1.6, then upright with the sand back on top). opts: h, sand (0.8), fill (the sand's colour, mustard), rot, lw (2.4), seed. */
  IB.hourglass = (ctx, [x, y], o = {}) => {
    const { h = 90, sand = 0.8, fill = C.mustard, rot = 0, lw = 2.4, seed = 3620 } = o, w = h * 0.5, my = y - h / 2;
    ctx.save(); ctx.translate(x, my); ctx.rotate(rot);
    const bulb = (sgn) => [[-w * 0.38, sgn * h * 0.42], [-w * 0.36, sgn * h * 0.22], [-w * 0.06, sgn * h * 0.04], [w * 0.06, sgn * h * 0.04], [w * 0.36, sgn * h * 0.22], [w * 0.38, sgn * h * 0.42]];
    for (const sgn of [-1, 1]) IB.ink(ctx, bulb(sgn), { closed: true, fill: C.paper, w: lw * 0.85, seed: seed + sgn });
    const up = MG.clamp(sand), lo = 1 - up;
    if (up > 0.02) IB.ink(ctx, [[-w * 0.3 * Math.sqrt(up), -h * 0.06 - h * 0.34 * up], [w * 0.3 * Math.sqrt(up), -h * 0.06 - h * 0.34 * up], [w * 0.05, -h * 0.05], [-w * 0.05, -h * 0.05]], { closed: true, fill, w: lw * 0.6, seed: seed + 3 });
    if (lo > 0.02) IB.ink(ctx, [[-w * 0.36, h * 0.41], [w * 0.36, h * 0.41], [w * 0.2 * Math.sqrt(lo), h * 0.41 - h * 0.3 * lo], [0, h * 0.41 - h * 0.36 * lo], [-w * 0.2 * Math.sqrt(lo), h * 0.41 - h * 0.3 * lo]], { closed: true, fill, w: lw * 0.6, seed: seed + 4 });
    if (up > 0.02 && lo > 0.0 && rot === 0) IB.ink(ctx, [[0, -h * 0.04], [0, h * 0.41 - h * 0.36 * lo]], { w: lw * 0.5, color: fill, seed: seed + 5, grain: 0 });
    for (const sgn of [-1, 1]) IB.ink(ctx, IB.rect(-w * 0.55, sgn > 0 ? h * 0.42 : -h * 0.5, w * 1.1, h * 0.08), { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 6 + sgn });
    for (const px of [-w * 0.5, w * 0.5]) IB.ink(ctx, [[px, -h * 0.42], [px, h * 0.42]], { w: lw * 1.1, seed: seed + 9 + px });
    ctx.restore();
  };

  /* inkwell(ctx, at, opts) — a squat ink bottle on a table with a quill standing in it, `at` = the middle of its foot: a charcoal bottle 30 px across with a paper label band and a white quill (IB.feather) leaning back out of its neck. opts: s (1), lw (2.4), seed. */
  IB.inkwell = (ctx, [x, y], o = {}) => {
    const { s = 1, lw = 2.4, seed = 3640 } = o;
    IB.feather(ctx, [x - 20 * s, y - 60 * s], { rot: -1.0, s: 0.7 * s, lw, seed: seed + 1 });
    IB.ink(ctx, [[x - 17 * s, y], [x - 18 * s, y - 20 * s], [x - 8 * s, y - 26 * s], [x - 7 * s, y - 32 * s], [x + 7 * s, y - 32 * s], [x + 8 * s, y - 26 * s], [x + 18 * s, y - 20 * s], [x + 17 * s, y]], { closed: true, fill: C.charcoal, w: lw, seed });
    IB.ink(ctx, IB.rect(x - 15 * s, y - 15 * s, 30 * s, 7 * s), { closed: true, smooth: false, fill: C.paper, w: lw * 0.7, seed: seed + 2 });
  };

  /* plinth(ctx, at, opts) — a small stone pedestal for one thing to be shown on, `at` = [its centre x, the floor]: a square base, a column w wide and h tall with two incised lines, and a top slab. Returns the y of its top. opts: h (300), w (90), lw (3), seed. */
  IB.plinth = (ctx, [x, floor], o = {}) => {
    const { h = 300, w = 90, lw = 3, seed = 3660 } = o, top = floor - h;
    IB.ink(ctx, IB.rect(x - w * 0.75, floor - 26, w * 1.5, 26), { closed: true, smooth: false, fill: C.paper, w: lw, seed });
    IB.ink(ctx, IB.rect(x - w / 2, top + 22, w, h - 48), { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 1 });
    for (const v of [0.16, 0.84]) IB.ink(ctx, [[x - w / 2, MG.lerp(top + 22, floor - 26, v)], [x + w / 2, MG.lerp(top + 22, floor - 26, v)]], { w: lw * 0.6, seed: seed + 2 + v * 10 });
    IB.shade(ctx, x - w / 2 + 3, top + 24, w - 6, 30, { from: 'top', alpha: 0.35, seed: seed + 4 });
    IB.ink(ctx, IB.rect(x - w * 0.7, top, w * 1.4, 22), { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 5 });
    return top;
  };

  /* flowerPot(ctx, at, opts) — a potted flower for a growing spell, `at` = the middle of the pot's foot: a paper pot (r px wide at its rim, a rim band), a mint stem with two leaves, and at its top a bud that opens petal by petal: open (0..petals, may be fractional) is how many of its `petals` yellow petals have unfolded round a mustard heart, the newest one partly; the closed bud is a mint teardrop with sepal lines, shrinking as the petals leave it. droop (0..1) bends the stem and hangs the bud (a spell that fizzled). Returns the bud's centre. opts: r (70), stem (150), open (0), petals (8), droop (0), color (yellow), lw (2.6), seed. */
  IB.flowerPot = (ctx, [x, y], o = {}) => {
    const { r = 70, stem = 150, open = 0, petals = 8, droop = 0, color = C.yellow, lw = 2.6, seed = 3680 } = o, pot = r * 0.95;
    const top = y - pot, head = [x + droop * stem * 0.28, top - stem * (1 - 0.12 * droop)], mid = [x - droop * 8 + 6, top - stem * 0.5];
    IB.ink(ctx, [[x - 3, top], mid, head], { w: 9, seed: seed + 1, taper: false });
    IB.ink(ctx, [[x - 3, top], mid, head], { w: 4.5, color: C.mint, seed: seed + 1, taper: false, grain: 0 });
    for (const [u, sgn] of [[0.32, -1], [0.55, 1]]) { const b = [MG.lerp(x, mid[0], u * 1.6), top - stem * u], l = stem * 0.32; IB.ink(ctx, [b, [b[0] + sgn * l * 0.5, b[1] - l * 0.38], [b[0] + sgn * l, b[1] - l * 0.2 + droop * 14], [b[0] + sgn * l * 0.55, b[1] + 2]], { closed: true, fill: C.mint, w: lw * 0.85, seed: seed + 3 + sgn }); }
    // the pot
    IB.ink(ctx, [[x - r * 0.5, y], [x - r * 0.62, top + r * 0.18], [x + r * 0.62, top + r * 0.18], [x + r * 0.5, y]], { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 5 });
    IB.ink(ctx, IB.rect(x - r * 0.7, top, r * 1.4, r * 0.2), { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 6 });
    IB.shade(ctx, x - r * 0.6, top + r * 0.2, r * 1.2, r * 0.22, { from: 'top', alpha: 0.35, seed: seed + 7 });
    // petals round the heart, from the top clockwise
    const n = MG.clamp(open, 0, petals), [hx, hy] = head, L = 46;
    for (let i = 0; i < petals; i++) {
      const u = MG.clamp(n - i), a = -Math.PI / 2 + (i / petals) * Math.PI * 2 + 0.2;
      if (u <= 0) continue;
      const len = L * (0.35 + 0.65 * u), wid = 15 * (0.5 + 0.5 * u), c = Math.cos(a), sn = Math.sin(a), P = (p, q) => [hx + c * p - sn * q, hy + (sn * p + c * q) * 0.82];
      IB.ink(ctx, [P(4, -wid * 0.4), P(len * 0.55, -wid), P(len, -wid * 0.3), P(len * 1.02, wid * 0.2), P(len * 0.6, wid), P(4, wid * 0.4)], { closed: true, fill: color, w: lw * 0.9, seed: seed + 20 + i });
    }
    if (n >= 1) IB.ink(ctx, IB.ellipse(hx, hy, 15, 13, 12), { closed: true, fill: C.mustard, w: lw, seed: seed + 10 });
    const bud = 1 - n / petals;
    if (bud > 0.05) {   // what is still shut: a teardrop of the petal colour held in mint sepals
      const bs = 0.45 + 0.55 * bud, bh = 44 * bs, bw = 21 * bs, tilt = droop * 1.1, c = Math.cos(tilt), sn = Math.sin(tilt), Q = (p, q) => [hx + c * p - sn * q, hy + sn * p + c * q];
      IB.ink(ctx, [Q(0, -bh), Q(bw * 0.7, -bh * 0.5), Q(bw, 0), Q(bw * 0.6, bh * 0.3), Q(-bw * 0.6, bh * 0.3), Q(-bw, 0), Q(-bw * 0.7, -bh * 0.5)], { closed: true, fill: color, w: lw, seed: seed + 11 });
      IB.ink(ctx, [Q(-bw * 1.02, -bh * 0.1), Q(-bw * 0.5, -bh * 0.7), Q(-bw * 0.1, -bh * 0.1), Q(bw * 0.35, -bh * 0.75), Q(bw * 1.02, -bh * 0.1), Q(bw * 0.6, bh * 0.32), Q(-bw * 0.6, bh * 0.32)], { closed: true, fill: C.mint, w: lw, seed: seed + 12 });
    }
    return head;
  };

  /* fizzle(ctx, at, opts) — a spell that does not take, at a wand's tip, on twos: k 0 a small spark (yellow), k 1 smaller and drooping with two specks falling, k 2 a last speck, k 3-7 a little grey puff of smoke (IB.billow) that rises and frays; past 7 nothing. opts: k, r (14: the first spark), color, lw (2.4), seed. */
  IB.fizzle = (ctx, [x, y], o = {}) => {
    const { k = 0, r = 14, color = C.yellow, lw = 2.4, seed = 3700 } = o;
    if (k < 0 || k > 7) return;
    if (k <= 2) {
      const rr = r * [1, 0.6, 0.3][k];
      IB.spark(ctx, [x, y + k * 6], { r: rr, k, color, lw, specks: 0, seed: seed + k });
      for (let i = 0; i < k + 1; i++) IB.ink(ctx, IB.ellipse(x + (i - 0.5) * 12, y + 14 + k * 14 + i * 8, 2.2, 2.2, 6), { closed: true, fill: color, w: lw * 0.5, seed: seed + 10 + i + k });
      return;
    }
    const j = k - 3;
    IB.billow(ctx, [{ x: x + j * 3, y: y - 10 - j * 9, r: r * (0.9 + j * 0.25), age: Math.min(0.95, 0.15 + j * 0.2) }, { x: x + 12 + j * 4, y: y - 4 - j * 7, r: r * (0.6 + j * 0.18), age: Math.min(0.95, 0.25 + j * 0.2) }], { lw: lw * 0.9, seed: seed + 20 });
  };
})(window);
