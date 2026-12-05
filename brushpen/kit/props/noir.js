/* props/noir.js — the city of a night crime thriller in the brush-pen look, made up for this repository (no building, vehicle or emblem of any film or comic). Night is drawn without a dark fill over the stage: the stage stays #f0f0f0, a graphite stipple deepens the top of the frame (IB.nightVeil), rain is fine graphite strokes re-drawn on every drawing (IB.noirRain), and light is yellow: lit windows are yellow cells, lamps, headlights and torches throw pale yellow line fans (IB.lightFan), wet ground answers with broken reflection strokes and puddles (IB.wetStreak, IB.rainPuddle). a bright light seen straight on is IB.glow. The set: city roofs with lit windows, a pitched roof of wet tiles, a water tank, a skylight, a fire escape, an alley seen from below and the far skyline (IB.nightRoof, IB.noirWindows, IB.tileSlope, IB.roofTank, IB.skylight, IB.fireEscape, IB.alleyUp, IB.nightSkyline); a street lamp that flickers (IB.noirLamp, IB.lampFlicker); a bank vault door with a dial, a wheel and bolts, its dial in close-up, an alarm beacon and the room (IB.vaultDoor, IB.vaultDial, IB.alarmBeacon, IB.depositWall, IB.vaultRoom); an original getaway sedan from the side and the front, a lorry, a road tunnel in one-point perspective and from the side, its mouth, the wet road beyond it, the smear of something passing the lens and a tyre's spray in a puddle (IB.getawayCar, IB.lorry, IB.roadTunnel, IB.tunnelSide, IB.tunnelMouth, IB.wetRoad, IB.whoosh, IB.puddleSpray); an elevated railway platform, its track and a train (IB.elPlatform, IB.elTrack, IB.elTrain). Colour stays inside the palette: yellow and mustard for light, the car mint, never red. Machines move on ones, rain and light flicker on twos (pass k, the drawing). New, not measured: sizes are set against figures of h 360. Needs ink.js, time.js and marks.js; adds to the global IB. */
(function (g) {
  const MG = g.MG, IB = g.IB, C = IB.C, PI = Math.PI;
  const lerp = (a, b, u) => a + (b - a) * u;
  const GRAPHITE = '#6b6b6b', STEEL = '#bdbdbd', GLASS = '#e4e4e4';

  /* ---------- night ---------- */
  /* nightVeil(ctx, opts) — night overhead without a dark fill: a graphite stipple densest at the top edge of the frame and gone by `h` px (300), in screen px, so draw it right after IB.bg and before the camera's world (the world's white fills cover it, the open sky keeps it). alpha (0.12). opts.box [x, y, w] puts it in the current coordinates instead (a sample cell). */
  IB.nightVeil = (ctx, o = {}) => {
    const { h = 300, alpha = 0.12, seed = 7100, box = null } = o;
    ctx.save(); if (!box) ctx.setTransform(1, 0, 0, 1, 0, 0);
    const [x, y, w] = box || [0, 0, MG.W || 1920];
    IB.shade(ctx, x, y, w, h, { from: 'top', alpha, seed, reach: 2.2 });
    ctx.restore();
  };

  /* noirRain(ctx, [x0, y0, x1, y1], state, opts) — night rain over a box: n fine graphite strokes (w 1.3) slanted by `slant` px across per px down, scattered afresh for every drawing (state.d, the drawing number on twos; the same d is the same rain). Strokes inside a light (opts.lit: [{ from, a, half, len }] fans, as IB.lightFan takes them) turn yellow and a little heavier, so a beam shows the rain in it. opts.floor (a y) adds tiny splash crowns there; opts.roofs ([[x0, x1, y], ...]) keeps the rain off what is under a roof. opts.radial [x, y]: rain seen looking up into it (a low angle), every stroke on the line from that point in the sky, longer the further out. */
  IB.noirRain = (ctx, [x0, y0, x1, y1], st = {}, o = {}) => {
    const { d = 0 } = st, { n = 120, len = 74, slant = 0.14, w = 1.3, color = GRAPHITE, seed = 7200, lit = [], floor = null, hits = 16, roofs = [], radial = null } = o;
    const r = MG.rng(seed + d * 131);
    const inFan = (x, y) => lit.some((f) => { const dx = x - f.from[0], dy = y - f.from[1], dd = Math.hypot(dx, dy); if (dd > (f.len || 900) || dd < 8) return false; let da = Math.atan2(dy, dx) - f.a; da = Math.atan2(Math.sin(da), Math.cos(da)); return Math.abs(da) < (f.half || 0.3); });
    const under = (x, y) => roofs.some(([a, b, ry]) => x > a && x < b && y > ry);
    ctx.save();
    for (let i = 0; i < n; i++) {
      const x = lerp(x0, x1, r()), y = lerp(y0 - len, y1, r()), l = len * (0.6 + 0.8 * r());
      if (radial) { const dx = x - radial[0], dy = y - radial[1], dd = Math.hypot(dx, dy) || 1, L = l * (0.4 + dd / 900); IB.seg(ctx, x, y, x + (dx / dd) * L, y + (dy / dd) * L, { w, color, seed: seed + i, grain: 0, wob: 0.2 }); continue; }
      let ey = y + l;
      if (floor != null) ey = Math.min(ey, floor);
      if (ey - y < 6 || under(x, y)) continue;
      const mid = [x + slant * l * 0.5, y + l * 0.5], hot = lit.length && inFan(mid[0], mid[1]);
      IB.seg(ctx, x, y, x + slant * (ey - y), ey, { w: hot ? w * 1.6 : w, color: hot ? C.yellow : color, seed: seed + i, grain: 0, wob: 0.2 });
    }
    if (floor != null) for (let i = 0; i < hits; i++) {
      const x = lerp(x0, x1, r()), y = floor - 1 + r() * 6;
      if (under(x, floor - 1)) continue;
      IB.seg(ctx, x - 2, y, x - 7, y - 6, { w: 1.1, color, seed: seed + 500 + i, grain: 0 });
      IB.seg(ctx, x + 2, y, x + 7, y - 6, { w: 1.1, color, seed: seed + 520 + i, grain: 0 });
    }
    ctx.restore();
  };

  /* lightFan(ctx, from, a, opts) — a beam of light from a lamp, a headlight or a torch at `from` along angle a (rad): n pale yellow rays fanned ±half (0.22), each broken into two or three dashes along its len (800) and thinning out, over a faint yellow wash (wash: its opacity, 0.12; 0 for lines only). k re-rolls the breaks (for a beam that moves or flickers; a still beam keeps one k). Returns { from, a, half, len } for IB.noirRain's lit. */
  IB.lightFan = (ctx, from, a, o = {}) => {
    const { n = 7, half = 0.22, len = 800, w = 2.2, color = C.yellow, wash = 0.12, k = 0, seed = 7300, start = 0 } = o;
    const r = MG.rng(seed + k * 17);
    ctx.save();
    if (wash > 0) {
      ctx.globalAlpha = wash; ctx.fillStyle = color; ctx.beginPath();
      ctx.moveTo(from[0] + Math.cos(a) * start, from[1] + Math.sin(a) * start);
      for (let i = 0; i <= 8; i++) { const b = a - half + (i / 8) * half * 2; ctx.lineTo(from[0] + Math.cos(b) * len, from[1] + Math.sin(b) * len); }
      ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
    }
    for (let i = 0; i < n; i++) {
      const b = a - half + ((i + 0.5) / n) * half * 2 + (r() - 0.5) * (half / n), L = len * (0.7 + 0.3 * r());
      let u = start / L + r() * 0.06;
      while (u < 1) { const v = Math.min(1, u + 0.18 + r() * 0.32); IB.seg(ctx, from[0] + Math.cos(b) * L * u, from[1] + Math.sin(b) * L * u, from[0] + Math.cos(b) * L * v, from[1] + Math.sin(b) * L * v, { w: w * (1 - u * 0.6), color, seed: seed + i * 7 + Math.round(u * 10), grain: 0, wob: 0.3 }); u = v + 0.05 + r() * 0.12; }
    }
    ctx.restore();
    return { from, a, half, len };
  };

  /* glow(ctx, at, opts) — a bright light seen straight on (a lamp's glass, a headlight toward the lens, a beacon): a paper core in a yellow ring with n short rays round it, re-rolled with k. r the core's radius (10). */
  IB.glow = (ctx, [x, y], o = {}) => {
    const { r = 10, n = 8, k = 0, color = C.yellow, seed = 7350, rays = 1, ray = C.mustard } = o, rr = MG.rng(seed + k * 13);
    IB.oval(ctx, x, y, r * 1.9, r * 1.9, { fill: color, w: 0, n: 12, seed });
    IB.oval(ctx, x, y, r, r, { fill: C.paper, w: 0, n: 10, seed: seed + 1 });
    for (let i = 0; i < n * rays; i++) { const b = (i / n) * 2 * PI + rr() * 0.3, r0 = r * 2.3, r1 = r0 + r * (1.2 + rr() * 1.6); IB.seg(ctx, x + Math.cos(b) * r0, y + Math.sin(b) * r0, x + Math.cos(b) * r1, y + Math.sin(b) * r1, { w: Math.max(1.4, r * 0.18), color: color === C.mustard ? C.yellow : ray, seed: seed + 3 + i, grain: 0 }); }
  };

  /* wetStreak(ctx, [x, y], opts) — a light's reflection on wet ground: a column of short horizontal dashes running down from the ground line y under a light at x, shorter and further apart as they go, len px long (110) and w wide (22); k re-rolls them every drawing in the rain (the puddle shivers). color yellow for a light, graphite for a dark thing. */
  IB.wetStreak = (ctx, [x, y], o = {}) => {
    const { len = 110, w = 22, k = 0, color = C.yellow, seed = 7400, lw = 2.4 } = o, r = MG.rng(seed + k * 29);
    for (let yy = 4, i = 0; yy < len; i++) {
      const u = yy / len, half = (w / 2) * (1 - u * 0.6) * (0.6 + r() * 0.7), off = (r() - 0.5) * w * 0.25;
      IB.seg(ctx, x + off - half, y + yy, x + off + half, y + yy, { w: lw * (1 - u * 0.5), color, seed: seed + i, grain: 0, wob: 0.2 });
      yy += 6 + u * 16 + r() * 6;
    }
  };

  /* rainPuddle(ctx, [cx, y], opts) — a puddle on the ground: a flat ellipse rx x ry (90 x 14) outlined in broken graphite, a few still reflection lines inside, and rain rings (k: the drawing; two rings born and widening each drawing). glint [dx, color] adds a light's reflection in it. */
  IB.rainPuddle = (ctx, [cx, y], o = {}) => {
    const { rx = 90, ry = 14, k = 0, seed = 7450, glint = null, lw = 2 } = o, r = MG.rng(seed + k * 31);
    const rim = IB.ellipse(cx, y, rx, ry, 28);
    IB.ink(ctx, rim, { closed: true, fill: '#e9eef1', w: 0, seed });
    [[0.02, 0.3], [0.38, 0.62], [0.7, 0.92]].forEach(([a, b], i) => IB.ink(ctx, rim, { closed: true, w: lw, from: a, to: b, color: GRAPHITE, seed: seed + 1 + i }));
    [[-0.5, -0.2, -0.3], [0.1, 0.45, 0.2]].forEach(([a, b, v], i) => IB.seg(ctx, cx + a * rx, y + v * ry, cx + b * rx, y + v * ry, { w: lw * 0.8, color: GRAPHITE, seed: seed + 5 + i, grain: 0 }));
    if (glint) IB.wetStreak(ctx, [cx + glint[0], y - ry * 0.6], { len: ry * 1.6, w: rx * 0.4, k, color: glint[1] || C.yellow, seed: seed + 9, lw: lw * 1.1 });
    for (let i = 0; i < 3; i++) { const u = r() * 1.6 - 0.8, v = r() * 1.2 - 0.6, s = 0.25 + r() * 0.5; IB.ink(ctx, IB.ellipse(cx + u * rx * 0.8, y + v * ry * 0.6, rx * 0.16 * s, ry * 0.3 * s, 10), { closed: true, w: 1.2, color: GRAPHITE, seed: seed + 20 + i, grain: 0 }); }
  };

  /* ---------- the roofs ---------- */
  // a grid of windows on a wall face: cols x rows cells from (x, y), each cw x ch with gap; `lit` is the share lit yellow (picked by seed), the rest white with a sill
  const windows = (ctx, x, y, cols, rows, o) => {
    const { cw = 46, ch = 62, gx = 34, gy = 46, lit = 0.3, lw = 2.2, seed = 1 } = o;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const wx = x + i * (cw + gx), wy = y + j * (ch + gy), on = MG.hash(seed + i * 7, j * 13) < lit;
      IB.box(ctx, wx, wy, cw, ch, { fill: on ? C.yellow : C.bg, w: lw, seed: seed + i * 31 + j });
      if (!on) IB.seg(ctx, wx + cw / 2, wy + 3, wx + cw / 2, wy + ch - 3, { w: lw * 0.5, seed: seed + 400 + i * 31 + j });
      else IB.seg(ctx, wx + 6, wy + ch * 0.62, wx + cw - 6, wy + ch * 0.62, { w: lw * 0.5, color: C.mustard, seed: seed + 400 + i * 31 + j, grain: 0 });   // a blind half down
      IB.seg(ctx, wx - 5, wy + ch + 4, wx + cw + 5, wy + ch + 4, { w: lw * 0.9, seed: seed + 800 + i * 31 + j });   // sill
    }
  };
  IB.noirWindows = (ctx, [x, y], cols, rows, o = {}) => windows(ctx, x, y, cols, rows, o);

  /* nightRoof(ctx, [x0, x1], y, opts) — the top of a city block seen from the side: the roof line at y from x0 to x1 with a low parapet (parapet px, 26; 0 for none) and a coping, the two corners of the building running down off the frame (drop px, 900), a cornice band under the roof and rows of windows on the wall (rows, 3; lit share 0.3), so the gap between two blocks is an alley. opts.lw (3), seed. The roof itself is the chalk smear under the feet. Returns { left: [x0, y], right: [x1, y] }. */
  IB.nightRoof = (ctx, [x0, x1], y, o = {}) => {
    const { parapet = 26, drop = 900, rows = 3, lit = 0.3, lw = 3, seed = 7500, win = true } = o;
    IB.ink(ctx, [[x0, y + drop], [x0, y - parapet], [x1, y - parapet], [x1, y + drop]], { closed: true, smooth: false, fill: C.bg, w: lw, seed });
    if (parapet > 0) IB.box(ctx, x0 - 8, y - parapet - 10, x1 - x0 + 16, 12, { fill: C.paper, w: lw, seed: seed + 1 });
    IB.box(ctx, x0 - 4, y + 14, x1 - x0 + 8, 22, { fill: C.bg, w: lw * 0.9, seed: seed + 2 });   // cornice
    IB.seg(ctx, x0, y + 50, x1, y + 50, { w: lw * 0.5, seed: seed + 3 });
    if (win) { const cols = Math.max(1, Math.floor((x1 - x0 - 50) / 80)), pad = (x1 - x0 - (cols * 80 - 34)) / 2; windows(ctx, x0 + pad, y + 86, cols, rows, { lit, seed: seed + 10, lw: lw * 0.75 }); }
    IB.shade(ctx, x0, y + 36, x1 - x0, 30, { from: 'top', alpha: 0.3, seed: seed + 4 });
    return { left: [x0, y], right: [x1, y] };
  };

  /* tileSlope(ctx, [xa, ya], [xb, yb], opts) — a pitched roof of clay tiles seen from the side, from its ridge (or high edge) at a to its eave at b: a band `t` px thick (34) whose top is the slope the feet run on, scalloped tile courses along it, the gutter at the eave, and wet glints (graphite dashes, re-rolled with k in the rain). drop (px, 0 for none) hangs the building's wall under it, its corner at xa running down off the frame, with a row of windows (lit share `lit`). Returns the slope's y at an x: (x) => y. */
  IB.tileSlope = (ctx, [xa, ya], [xb, yb], o = {}) => {
    const { t = 34, k = 0, lw = 3, seed = 7600, fill = C.bg, drop = 0, lit = 0.3 } = o, yAt = (x) => lerp(ya, yb, (x - xa) / (xb - xa)), dx = xb - xa, n = Math.max(4, Math.round(Math.abs(dx) / 34));
    if (drop) { IB.ink(ctx, [[xa, ya + t], [xa, ya + drop], [xb, ya + drop], [xb, yb + t]], { closed: true, smooth: false, fill: C.bg, w: lw, seed: seed + 90 }); const cols = Math.max(1, Math.floor((Math.abs(dx) - 60) / 120)); for (let i = 0; i < cols; i++) { const wx = Math.min(xa, xb) + 50 + i * 120; windows(ctx, wx, Math.max(ya, yb) + t + 90, 1, 3, { lit, seed: seed + 100 + i * 3, lw: lw * 0.75 }); } IB.shade(ctx, Math.min(xa, xb), yAt(Math.min(xa, xb)) + t, Math.abs(dx), 26, { from: 'top', alpha: 0.18, seed: seed + 91 }); }
    IB.ink(ctx, [[xa, ya], [xb, yb], [xb, yb + t], [xa, ya + t]], { closed: true, smooth: false, fill, w: lw, seed });
    for (let row = 1; row < 3; row++) {   // scalloped courses, a row of bumps each
      const pts = [];
      for (let i = 0; i <= n * 2; i++) { const x = xa + (dx * i) / (n * 2), bump = i % 2 ? 5 : 0; pts.push([x, yAt(x) + (row * t) / 3 + bump]); }
      IB.ink(ctx, pts, { w: lw * 0.55, seed: seed + row, smooth: true });
    }
    IB.ink(ctx, [[xb, yb - 2], [xb + Math.sign(dx) * 14, yb - 2], [xb + Math.sign(dx) * 14, yb + 16], [xb, yb + 16]], { closed: true, smooth: false, fill: STEEL, w: lw * 0.8, seed: seed + 5 });   // gutter
    const r = MG.rng(seed + 50 + k * 7);
    for (let i = 0; i < 6; i++) { const u = 0.1 + r() * 0.8, x = xa + dx * u, y = yAt(x) - 3; IB.seg(ctx, x - 14, y - (yb - ya) / dx * 14, x + 14, y + (yb - ya) / dx * 14, { w: 1.8, color: GRAPHITE, seed: seed + 60 + i, grain: 0 }); }
    return yAt;
  };

  /* roofTank(ctx, [x, roof], opts) — a timber water tank on four legs standing on a roof, in night line: braced legs, a stave barrel with three hoops, a cone cap with a vent and a ladder up its side. h its full height (380). White fills, graphite under the barrel. */
  IB.roofTank = (ctx, [x, y], o = {}) => {
    const { h = 380, lw = 2.6, seed = 7700 } = o, k = h / 380, bw = 96 * k, by = y - 150 * k, bt = by - 150 * k;
    for (const s of [-1, 1]) IB.seg(ctx, x + s * bw * 0.85, y, x + s * bw * 0.72, by, { w: lw * 1.2, seed: seed + s });
    IB.seg(ctx, x - bw * 0.82, y - 8, x + bw * 0.74, by + 6, { w: lw * 0.6, seed: seed + 3 });
    IB.seg(ctx, x + bw * 0.82, y - 8, x - bw * 0.74, by + 6, { w: lw * 0.6, seed: seed + 4 });
    IB.box(ctx, x - bw * 0.85, by, bw * 1.7, 10, { fill: C.bg, w: lw, seed: seed + 5 });
    IB.ink(ctx, [[x - bw, by], [x - bw * 0.96, bt], [x + bw * 0.96, bt], [x + bw, by]], { closed: true, smooth: false, fill: C.bg, w: lw, seed: seed + 6 });
    for (let i = 1; i < 7; i++) IB.seg(ctx, x - bw + (i * bw) / 3.5, bt + 6, x - bw + (i * bw) / 3.5, by - 6, { w: lw * 0.35, seed: seed + 10 + i });
    [0.15, 0.5, 0.85].forEach((f, i) => IB.seg(ctx, x - bw - 3, lerp(bt, by, f), x + bw + 3, lerp(bt, by, f), { w: lw * 0.9, seed: seed + 20 + i }));
    IB.ink(ctx, [[x - bw - 10, bt + 2], [x, bt - 80 * k], [x + bw + 10, bt + 2]], { closed: true, smooth: false, fill: C.bg, w: lw, seed: seed + 30 });
    IB.box(ctx, x - 6 * k, bt - 96 * k, 12 * k, 18 * k, { fill: C.bg, w: lw * 0.7, seed: seed + 31 });
    for (const s of [0, 1]) IB.seg(ctx, x + bw + 8 + s * 18, bt - 4, x + bw * 0.86 + 8 + s * 18, y, { w: lw * 0.6, seed: seed + 40 + s });   // ladder rails
    for (let i = 0; i < 10; i++) { const yy = lerp(bt + 6, y - 6, i / 9), xx = lerp(x + bw + 8, x + bw * 0.86 + 8, i / 9); IB.seg(ctx, xx, yy, xx + 18, yy, { w: lw * 0.5, seed: seed + 50 + i }); }
    IB.shade(ctx, x - bw, by - 34 * k, bw * 2, 34 * k, { from: 'bottom', alpha: 0.4, seed: seed + 60 });
  };

  /* skylight(ctx, [x, roof], opts) — a glazed ridge skylight on a flat roof, centred at x: a curb box (w 260, 46 high) under a pitched glass ridge (rise 70) cut by mullions into panes; lit (0..1) fills the panes yellow from the room below, else they are pale glass with rain glints. Returns the ridge's top point (what a vault over it clears). */
  IB.skylight = (ctx, [x, y], o = {}) => {
    const { w = 260, curb = 46, rise = 70, lit = 1, lw = 2.8, seed = 7800 } = o, x0 = x - w / 2, x1 = x + w / 2, cy = y - curb, top = cy - rise;
    IB.box(ctx, x0, cy, w, curb, { fill: C.bg, w: lw, seed });
    IB.shade(ctx, x0, y - 16, w, 16, { from: 'bottom', alpha: 0.35, seed: seed + 1 });
    IB.ink(ctx, [[x0 - 6, cy], [x0 + 24, top], [x1 - 24, top], [x1 + 6, cy]], { closed: true, smooth: false, fill: lit ? C.yellow : GLASS, w: lw, seed: seed + 2 });
    for (let i = 1; i < 6; i++) { const xx = lerp(x0 + 18, x1 - 18, i / 6); IB.seg(ctx, xx - (xx - x) * 0.12, top, xx, cy, { w: lw * 0.7, seed: seed + 10 + i }); }
    IB.seg(ctx, x0 + 10, lerp(cy, top, 0.5), x1 - 10, lerp(cy, top, 0.5), { w: lw * 0.6, seed: seed + 20 });
    IB.seg(ctx, x0 + 24, top - 3, x1 - 24, top - 3, { w: lw * 1.3, seed: seed + 21 });
    return [x, top];
  };

  /* alleyUp(ctx, opts) — an alley seen from the ground looking straight up between two blocks (a low angle for a leap across the gap): the two walls' faces rise from the frame's foot and lean in toward a vanishing point high above (vp, [960, -2200]), their roof edges at heights topL and topR (px) and their inner corners at xl and xr there, so the sky is the narrow band between them. Each face carries rows of windows foreshortened toward the top (some lit), the left one an iron fire escape's landings seen from below, and a washing line with two cloths hangs across the gap (line: 0 for none). bottom is the frame's foot (1200). lw (3). Returns the two roof corners. */
  IB.alleyUp = (ctx, o = {}) => {
    const { vp = [960, -2200], xl = 820, xr = 1120, topL = 260, topR = 300, bottom = 1200, lw = 3, seed = 7950, lit = 0.35, line = 1 } = o;
    const along = (x0, y0, y) => x0 + (vp[0] - x0) * ((y0 - y) / (y0 - vp[1]));   // the x at height y on the line from (x0, y0) toward vp
    const xlB = along(xl, topL, bottom), xrB = along(xr, topR, bottom);
    const face = (xIn, top, side, sd) => {
      const xInB = along(xIn, top, bottom), outT = xIn + side * 900, outB = along(outT, top, bottom);
      IB.ink(ctx, [[xIn, top], [xInB, bottom + 40], [outB, bottom + 40], [outT, top]], { closed: true, smooth: false, fill: C.bg, w: lw, seed: sd });
      IB.ink(ctx, [[xIn, top], [xIn + side * 900, top], [xIn + side * 900, top - 16], [xIn - side * 10, top - 16]], { closed: true, smooth: false, fill: C.paper, w: lw, seed: sd + 1 });   // the coping
      // window rows foreshortened toward the top: each row's height shrinks by 0.78 going up
      let y = bottom - 40, hgt = 150;
      for (let row = 0; row < 7 && y - hgt > top + 30; row++) {
        for (let c = 0; c < 5; c++) {
          const u0 = 0.06 + c * 0.19, u1 = u0 + 0.1, P = (u, yy) => [lerp(along(xIn, top, yy), along(outT, top, yy), u), yy];
          const on = MG.hash(sd + c * 11, row) < lit;
          IB.ink(ctx, [P(u0, y - hgt), P(u1, y - hgt), P(u1, y - hgt * 0.25), P(u0, y - hgt * 0.25)], { closed: true, smooth: false, fill: on ? C.yellow : C.bg, w: lw * (0.5 + 0.4 * (y / bottom)), seed: sd + 10 + row * 7 + c });
        }
        y -= hgt * 1.25; hgt *= 0.78;
      }
      IB.shade(ctx, Math.min(xIn, xInB) - (side < 0 ? 200 : 0), top, 200, 120, { from: 'top', alpha: 0.25, seed: sd + 90 });
      return xInB;
    };
    face(xl, topL, -1, seed);
    face(xr, topR, 1, seed + 200);
    // the fire escape's landings on the left wall, seen from below: slatted slabs jutting into the alley
    for (let i = 0; i < 3; i++) {
      const y = lerp(bottom - 120, topL + 160, i / 2.4), x0 = along(xl, topL, y), d = 110 * (1 - i * 0.22), th = 26 * (1 - i * 0.25);
      IB.ink(ctx, [[x0, y], [x0 + d, y - th * 0.4], [x0 + d, y + th * 0.6], [x0, y + th]], { closed: true, smooth: false, fill: C.paper, w: lw * 0.8, seed: seed + 400 + i });
      for (let j = 1; j < 6; j++) IB.seg(ctx, x0 + (d * j) / 6, y - th * 0.4 * (j / 6), x0 + (d * j) / 6, y + th - th * 0.4 * (j / 6), { w: lw * 0.4, seed: seed + 410 + i * 6 + j });
    }
    if (line) {
      const a = [along(xl, topL, topL + 260), topL + 260], b = [along(xr, topR, topR + 230), topR + 230], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 40];
      IB.ink(ctx, [a, m, b], { w: lw * 0.6, seed: seed + 450 });
      [[0.3, C.bg, 46, 60], [0.62, C.mint, 40, 70]].forEach(([u, fill, w, hh], i) => { const p = [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * PI) * 40]; IB.ink(ctx, [[p[0] - w / 2, p[1] - 4], [p[0] + w / 2, p[1] + 2], [p[0] + w / 2 - 4, p[1] + hh], [p[0] - w / 2 + 3, p[1] + hh - 6]], { closed: true, smooth: false, fill, w: lw * 0.7, seed: seed + 460 + i }); });
    }
    return { left: [xl, topL], right: [xr, topR] };
  };

  /* fireEscape(ctx, [x, top, bottom], opts) — the iron fire escape on a wall face, its left edge at x, from the landing at `top` down to the last landing above `bottom` (one landing every storey px, 210): landings w wide (230) with a railing, a stair zig-zagging between them, and a drop ladder hanging from the lowest. Line only; dir -1 runs the stairs the other way. */
  IB.fireEscape = (ctx, [x, top, bottom], o = {}) => {
    const { w = 230, storey = 210, lw = 2.2, seed = 7900 } = o;
    let i = 0;
    for (let y = top; y <= bottom; y += storey, i++) {
      IB.box(ctx, x, y, w, 10, { fill: C.bg, w: lw, seed: seed + i * 10 });
      IB.seg(ctx, x, y - 70, x + w, y - 70, { w: lw * 0.9, seed: seed + i * 10 + 1 });   // the rail
      for (let j = 0; j <= 6; j++) IB.seg(ctx, x + (w * j) / 6, y, x + (w * j) / 6, y - 70, { w: lw * 0.5, seed: seed + i * 10 + 2 + j });
      if (y + storey <= bottom) {   // the stair to the next landing down
        const s = i % 2 ? 1 : -1, ax = s > 0 ? x + 24 : x + w - 24, bx = s > 0 ? x + w - 50 : x + 50;
        IB.seg(ctx, ax, y + 10, bx, y + storey, { w: lw, seed: seed + i * 10 + 8 });
        IB.seg(ctx, ax, y + 10 - 52, bx, y + storey - 52, { w: lw * 0.7, seed: seed + i * 10 + 9 });
        for (let j = 1; j < 9; j++) { const u = j / 9, sx = lerp(ax, bx, u), sy = lerp(y + 10, y + storey, u); IB.seg(ctx, sx - 8, sy, sx + 8, sy, { w: lw * 0.7, seed: seed + i * 10 + 100 + j }); }
      } else {   // the drop ladder
        for (const s of [0, 1]) IB.seg(ctx, x + w - 60 + s * 30, y + 10, x + w - 60 + s * 30, y + 150, { w: lw * 0.8, seed: seed + 300 + s });
        for (let j = 0; j < 6; j++) IB.seg(ctx, x + w - 60, y + 30 + j * 22, x + w - 30, y + 30 + j * 22, { w: lw * 0.6, seed: seed + 310 + j });
      }
    }
  };

  /* nightSkyline(ctx, [x0, x1], base, opts) — the far city behind the roofs in thin line: towers of n random widths and heights rising from base up to `tall` px (420), each with a few lit windows as small yellow cells and an aerial on some. Draw it first, behind everything. lw (1.5), seed. */
  IB.nightSkyline = (ctx, [x0, x1], base, o = {}) => {
    const { tall = 420, lw = 1.5, seed = 8000, lit = 0.18 } = o, r = MG.rng(seed);
    for (let x = x0; x < x1;) {
      const w = 70 + r() * 120, h = tall * (0.35 + r() * 0.65), top = base - h;
      IB.ink(ctx, [[x, base], [x, top], [x + w, top], [x + w, base]], { smooth: false, fill: C.bg, w: lw, seed: seed + Math.round(x) });
      if (r() < 0.35) IB.seg(ctx, x + w * 0.5, top, x + w * 0.5, top - 30 - r() * 40, { w: lw * 0.8, seed: seed + 3 + Math.round(x) });
      for (let yy = top + 16; yy < base - 14; yy += 24) for (let xx = x + 10; xx < x + w - 14; xx += 18) if (r() < lit) IB.box(ctx, xx, yy, 8, 11, { fill: C.yellow, w: 0, seed: 1 });
      x += w + 6 + r() * 30;
    }
  };

  /* ---------- the street ---------- */
  /* lampFlicker(f, opts) — how lit a failing street lamp is at frame f: 1, 0.4 (a brown-out) or 0, on a fixed stutter (a dropout every period frames on average: two to five frames off or dim in a little burst), so the same frame always gives the same light. opts { period (40), seed, from, to (frames between which it flickers; steady 1 outside) }. */
  IB.lampFlicker = (f, o = {}) => {
    const { period = 40, seed = 8100, from = -Infinity, to = Infinity } = o;
    if (f < from || f >= to) return 1;
    const c = Math.floor(f / period), u = f - c * period, at = Math.floor(MG.hash(seed, c) * (period - 10)), n = 2 + Math.floor(MG.hash(seed + 1, c) * 4);
    if (u < at || u >= at + n) return 1;
    return (u - at) % 2 === 0 ? 0 : 0.4;
  };

  /* noirLamp(ctx, [x, ground], opts) — an old street lamp: a fluted post on a stepped foot rising h px (640), a crossbar and a four-sided lantern with a cap. lit (1, 0.4 or 0: IB.lampFlicker) fills its glass yellow and throws a fan of pale yellow light down to a pool of broken strokes on the ground (pool rx, 170; off: plain glass, no light). k re-rolls the light's breaks. Returns { light: the glass's centre, fan: the fan for IB.noirRain's lit, or null }. */
  IB.noirLamp = (ctx, [x, y], o = {}) => {
    const { h = 640, lit = 1, k = 0, lw = 3, seed = 8200, pool = 170, fan = true } = o, top = y - h, gy = top + 54;
    let beam = null;
    if (lit > 0 && fan) {
      beam = IB.lightFan(ctx, [x, gy + 20], PI / 2, { half: 0.42, len: h - 60, n: 9, wash: 0.1 * lit + 0.04, k, seed: seed + 50, w: 2 * lit + 0.4, start: 30 });
      const ring = IB.ellipse(x, y + 4, pool * lit + 40, 16, 24);
      [[0.04, 0.3], [0.4, 0.62], [0.72, 0.96]].forEach(([a, b], i) => IB.ink(ctx, ring, { closed: true, w: 2.4, color: C.yellow, from: a, to: b, seed: seed + 60 + i, grain: 0 }));
    }
    IB.box(ctx, x - 30, y - 26, 60, 26, { fill: C.bg, w: lw, seed });
    IB.box(ctx, x - 20, y - 70, 40, 46, { fill: C.bg, w: lw, seed: seed + 1 });
    IB.tube(ctx, [[x, y - 70], [x, gy + 50]], { w: 16, edge: lw, fill: C.bg, seed: seed + 2 });
    IB.seg(ctx, x - 3, y - 64, x - 3, gy + 60, { w: lw * 0.4, seed: seed + 3 });
    IB.seg(ctx, x - 36, gy + 64, x + 36, gy + 64, { w: lw, seed: seed + 4 });   // the crossbar a ladder leans on
    IB.ink(ctx, [[x - 14, gy + 50], [x - 26, gy - 6], [x + 26, gy - 6], [x + 14, gy + 50]], { closed: true, smooth: false, fill: lit > 0.7 ? C.yellow : lit > 0 ? '#f3e7b6' : GLASS, w: lw, seed: seed + 5 });
    IB.seg(ctx, x, gy - 6, x, gy + 50, { w: lw * 0.6, seed: seed + 6 });
    IB.ink(ctx, [[x - 36, gy - 6], [x, gy - 34], [x + 36, gy - 6]], { closed: true, smooth: false, fill: C.bg, w: lw, seed: seed + 7 });
    IB.oval(ctx, x, gy - 40, 6, 6, { fill: C.bg, w: lw * 0.7, seed: seed + 8, n: 8 });
    if (lit > 0.7) IB.glow(ctx, [x, gy + 18], { r: 8, n: 7, k, seed: seed + 9 });
    return { light: [x, gy + 20], fan: beam };
  };

  /* ---------- the vault ---------- */
  /* vaultDoor(ctx, [cx, cy], opts) — a round bank vault door seen from the front, its centre at (cx, cy) and radius r (230), set in a thick steel collar in the wall. On its face: a ring, a dial (dial: its turn, rad; dialAt [dx, dy] its place in r from the centre, [0, -0.45] above the wheel by default) and a three-spoke wheel (wheel: its turn), and round its rim n bolts (8) that stand out into the collar when locked and slide into the door (bolts 0..1, 1 drawn back). open (0..1) swings it on its hinge at the right through 100 degrees: the face foreshortens toward the hinge, its thick edge shows, and the vault behind (IB.depositWall) is uncovered. lw (3.4). Returns the dial's and the wheel's centres on screen, knob(i) the end of spoke i (0..2, for the hands that turn it) and the hinge. */
  IB.vaultDoor = (ctx, [cx, cy], o = {}) => {
    const { r = 230, dial = 0, wheel = 0, bolts = 0, open = 0, n = 8, lw = 3.4, seed = 8300, inside = true, dialAt = [0, -0.45] } = o;
    const R = r * 1.22;
    IB.oval(ctx, cx, cy, R, R, { fill: STEEL, w: lw, seed, n: 40 });   // the collar
    IB.oval(ctx, cx, cy, r * 1.04, r * 1.04, { fill: '#d9d9d9', w: lw * 0.8, seed: seed + 1, n: 40 });   // the bore
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; IB.oval(ctx, cx + Math.cos(a) * r * 1.13, cy + Math.sin(a) * r * 1.13, 6, 6, { fill: C.bg, w: lw * 0.5, seed: seed + 2 + i, n: 8 }); }   // rivets
    if (open > 0 && inside) { IB.depositWall(ctx, [cx, cy], r * 1.0, { lw: lw * 0.7, seed: seed + 20 }); IB.shade(ctx, cx - r, cy - r, r * 2, r * 0.5, { from: 'top', alpha: 0.4, seed: seed + 21 }); }
    const th = (open * 100 * PI) / 180, hinge = cx + r * 1.02, sq = Math.cos(th), T = r * 0.32;   // the face squeezes toward the hinge; past 90 degrees it turns its back
    const P = (x, y, z = 0) => [hinge + (x - hinge) * sq - z * Math.sin(th) * 0.9, y - z * Math.sin(th) * 0.12];
    const face = (pts, z = 0) => pts.map(([x, y]) => P(x, y, z));
    const rim = IB.ellipse(cx, cy, r, r, 40);
    // the bolts first, behind the face's rim: out into the collar when locked
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * PI + PI / n, out = r * (0.16 * (1 - bolts)), c = Math.cos(a), s = Math.sin(a), bw = r * 0.06;
      const pts = [[cx + c * (r - 30) - s * bw, cy + s * (r - 30) + c * bw], [cx + c * (r + out) - s * bw, cy + s * (r + out) + c * bw], [cx + c * (r + out) + s * bw, cy + s * (r + out) - c * bw], [cx + c * (r - 30) + s * bw, cy + s * (r - 30) - c * bw]];
      IB.ink(ctx, face(pts), { closed: true, smooth: false, fill: C.paper, w: lw * 0.8, seed: seed + 40 + i });
    }
    if (open > 0) {   // the door's thick edge on the side away from the hinge
      const back = face(rim, T), front = face(rim);
      const ix = front.reduce((m, p, i) => (p[0] < front[m][0] ? i : m), 0);
      IB.ink(ctx, back, { closed: true, fill: '#cfcfcf', w: lw, seed: seed + 60 });
      const band = []; for (let i = -10; i <= 10; i++) band.push(front[(ix + i + 40) % 40]); for (let i = 10; i >= -10; i--) band.push(back[(ix + i + 40) % 40]);
      IB.ink(ctx, band, { closed: true, fill: '#cfcfcf', w: lw, seed: seed + 61 });
      for (let j = 1; j < 4; j++) IB.ink(ctx, face(rim.slice(0, 1).concat(rim), (T * j) / 4).slice(ix - 6 + 40 > 40 ? ix - 6 : ix + 34, ix + 7 > 0 ? ix + 7 : 0), { w: lw * 0.4, seed: seed + 62 + j });
    }
    if (sq > -0.05) {
      IB.ink(ctx, face(rim), { closed: true, fill: '#dedede', w: lw, seed: seed + 70 });
      IB.ink(ctx, face(IB.ellipse(cx, cy, r * 0.8, r * 0.8, 36)), { closed: true, w: lw * 0.7, seed: seed + 71 });
      IB.ink(ctx, face(IB.ellipse(cx, cy, r * 0.74, r * 0.74, 36)), { closed: true, w: lw * 0.4, seed: seed + 72 });
      // the wheel: hub, three spokes with knobs
      const wc = [cx, cy + r * 0.12];
      for (let i = 0; i < 3; i++) { const a = wheel + (i / 3) * 2 * PI - PI / 2, e = [wc[0] + Math.cos(a) * r * 0.42, wc[1] + Math.sin(a) * r * 0.42]; IB.ink(ctx, face([wc, e]), { w: lw * 2.2, seed: seed + 80 + i }); IB.ink(ctx, face([wc, e]), { w: lw * 2.2 - lw * 1.4, color: C.paper, seed: seed + 80 + i, grain: 0 }); IB.ink(ctx, face(IB.ellipse(e[0], e[1], r * 0.055, r * 0.055, 10)), { closed: true, fill: C.paper, w: lw * 0.8, seed: seed + 84 + i }); }
      IB.ink(ctx, face(IB.ellipse(wc[0], wc[1], r * 0.12, r * 0.12, 14)), { closed: true, fill: C.paper, w: lw, seed: seed + 88 });
      // the dial above it
      const dc = [cx + dialAt[0] * r, cy + dialAt[1] * r], dr = r * 0.15;
      IB.ink(ctx, face(IB.ellipse(dc[0], dc[1], dr * 1.15, dr * 1.15, 16)), { closed: true, fill: C.bg, w: lw * 0.8, seed: seed + 90 });
      IB.ink(ctx, face(IB.ellipse(dc[0], dc[1], dr, dr, 16)), { closed: true, fill: C.paper, w: lw * 0.7, seed: seed + 91 });
      for (let i = 0; i < 12; i++) { const a = dial + (i / 12) * 2 * PI; IB.ink(ctx, face([[dc[0] + Math.cos(a) * dr * 0.7, dc[1] + Math.sin(a) * dr * 0.7], [dc[0] + Math.cos(a) * dr * 0.95, dc[1] + Math.sin(a) * dr * 0.95]]), { w: lw * 0.4, seed: seed + 92 + i }); }
      IB.ink(ctx, face([[dc[0], dc[1] - dr * 1.15], [dc[0], dc[1] - dr * 1.45]]), { w: lw * 0.9, color: C.mustard, seed: seed + 105 });   // the index
      IB.ink(ctx, face([[cx - r * 0.95, cy], [cx - r * 0.82, cy]]), { w: lw * 0.6, seed: seed + 106 });
    }
    return { dial: P(cx + dialAt[0] * r, cy + dialAt[1] * r), wheel: P(cx, cy + r * 0.12), knob: (i) => { const a = wheel + (i / 3) * 2 * PI - PI / 2; return P(cx + Math.cos(a) * r * 0.42, cy + r * 0.12 + Math.sin(a) * r * 0.42); }, hinge: [hinge, cy] };
  };

  /* depositWall(ctx, [cx, cy], r, opts) — what a vault shows behind its open door, inside a circle of radius r: rows of deposit boxes, each a small panel with a keyhole, in line, and a shelf of cash bricks at the bottom (mustard bands). */
  IB.depositWall = (ctx, [cx, cy], r, o = {}) => {
    const { lw = 2.4, seed = 8400 } = o;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 2 * PI); ctx.clip();
    IB.box(ctx, cx - r, cy - r, r * 2, r * 2, { fill: '#e6e6e6', w: 0, seed });
    for (let j = 0; j < 7; j++) for (let i = 0; i < 8; i++) { const x = cx - r + 8 + i * (r / 4), y = cy - r + 10 + j * 50; if (y > cy + r * 0.45) continue; IB.box(ctx, x, y, r / 4 - 8, 42, { fill: C.bg, w: lw * 0.7, seed: seed + i + j * 9 }); IB.oval(ctx, x + r / 8 - 4, y + 21, 3, 3, { fill: C.ink, w: 0, n: 6, seed: 1 }); }
    for (let i = 0; i < 6; i++) { const x = cx - r * 0.6 + i * r * 0.2, y = cy + r * 0.58; IB.box(ctx, x, y, r * 0.18, 34, { fill: C.paper, w: lw * 0.8, seed: seed + 100 + i }); IB.box(ctx, x + r * 0.07, y, r * 0.04, 34, { fill: C.mustard, w: 0, seed: 1 }); }
    IB.seg(ctx, cx - r, cy + r * 0.58 + 36, cx + r, cy + r * 0.58 + 36, { w: lw, seed: seed + 120 });
    ctx.restore();
  };

  /* vaultRoom(ctx, [x0, x1], floor, opts) — the bank's vault room in line, no fill: a steel skirting band along the back wall's foot, the wall's riveted panel seams every `panel` px (320), a cornice line at the ceiling (h px above the floor, 820) and a ceiling lamp hanging dark (lamp x, null for none). */
  IB.vaultRoom = (ctx, [x0, x1], y, o = {}) => {
    const { h = 820, panel = 320, lw = 2.6, seed = 8380, lamp = null } = o;
    IB.box(ctx, x0, y - 34, x1 - x0, 34, { fill: STEEL, w: lw, seed });
    IB.seg(ctx, x0, y - h, x1, y - h, { w: lw, seed: seed + 1 });
    IB.seg(ctx, x0, y - h + 26, x1, y - h + 26, { w: lw * 0.5, seed: seed + 2 });
    for (let x = x0 + panel, i = 0; x < x1; x += panel, i++) {
      IB.seg(ctx, x, y - h + 26, x, y - 34, { w: lw * 0.45, color: '#9a9a9a', seed: seed + 10 + i });
      for (let j = 0; j < 5; j++) IB.oval(ctx, x + 10, y - h + 80 + j * 150, 2.5, 2.5, { fill: '#8a8a8a', w: 0, n: 6, seed: 1 });
    }
    if (lamp != null) { IB.seg(ctx, lamp, y - h + 26, lamp, y - h + 150, { w: lw * 0.6, seed: seed + 40 }); IB.ink(ctx, [[lamp - 60, y - h + 200], [lamp - 18, y - h + 150], [lamp + 18, y - h + 150], [lamp + 60, y - h + 200]], { closed: true, smooth: false, fill: C.bg, w: lw, seed: seed + 41 }); }
  };

  /* vaultDial(ctx, [cx, cy], r, ang, opts) — the vault's combination dial in close-up: a knurled rim, a face of 100 ticks (long every 10) turned by ang (rad), the mustard index notch at the top, and the knob in the middle with its grip. click (0 or 1, one drawing) draws two short marks off the index where it just gave. lw (6). */
  IB.vaultDial = (ctx, [cx, cy], r, ang, o = {}) => {
    const { lw = 6, click = 0, seed = 8500 } = o;
    IB.oval(ctx, cx, cy, r * 1.22, r * 1.22, { fill: '#d9d9d9', w: lw, seed, n: 40 });
    for (let i = 0; i < 60; i++) { const a = ang + (i / 60) * 2 * PI; IB.seg(ctx, cx + Math.cos(a) * r * 1.08, cy + Math.sin(a) * r * 1.08, cx + Math.cos(a) * r * 1.2, cy + Math.sin(a) * r * 1.2, { w: lw * 0.35, seed: seed + 1 + i }); }   // knurling
    IB.oval(ctx, cx, cy, r, r, { fill: C.paper, w: lw * 0.8, seed: seed + 70, n: 40 });
    for (let i = 0; i < 100; i++) { const a = ang + (i / 100) * 2 * PI - PI / 2, L = i % 10 === 0 ? 0.22 : i % 5 === 0 ? 0.14 : 0.08; IB.seg(ctx, cx + Math.cos(a) * r * (0.94 - L), cy + Math.sin(a) * r * (0.94 - L), cx + Math.cos(a) * r * 0.94, cy + Math.sin(a) * r * 0.94, { w: lw * (i % 10 === 0 ? 0.55 : 0.32), seed: seed + 100 + i, grain: 0 }); }
    IB.ink(ctx, [[cx - r * 0.09, cy - r * 1.5], [cx + r * 0.09, cy - r * 1.5], [cx, cy - r * 1.28]], { closed: true, smooth: false, fill: C.mustard, w: lw * 0.6, seed: seed + 210 });
    IB.oval(ctx, cx, cy, r * 0.42, r * 0.42, { fill: '#cfcfcf', w: lw * 0.8, seed: seed + 211, n: 24 });
    const a = ang - PI / 2; IB.ink(ctx, [[cx + Math.cos(a) * r * 0.4, cy + Math.sin(a) * r * 0.4], [cx - Math.cos(a) * r * 0.4, cy - Math.sin(a) * r * 0.4]], { w: lw * 2.4, seed: seed + 212 });
    IB.ink(ctx, [[cx + Math.cos(a) * r * 0.36, cy + Math.sin(a) * r * 0.36], [cx - Math.cos(a) * r * 0.36, cy - Math.sin(a) * r * 0.36]], { w: lw * 1.1, color: '#e6e6e6', seed: seed + 213, grain: 0 });
    if (click) for (const s of [-1, 1]) IB.seg(ctx, cx + s * r * 0.2, cy - r * 1.36, cx + s * r * 0.36, cy - r * 1.5, { w: lw * 0.5, seed: seed + 220 + s });
  };

  /* alarmBeacon(ctx, [x, y], opts) — a rotating alarm beacon on a wall bracket at (x, y): a grey base and a glass dome, off (plain) or on: the dome yellow with a glow, and two opposed beams of pale yellow light sweeping round with `spin` (rad; turn it on ones) as long flat fans across the room, foreshortened to a sweep left and right. No red: the look keeps it out. Returns the fans for IB.noirRain's lit. */
  IB.alarmBeacon = (ctx, [x, y], o = {}) => {
    const { on = 1, spin = 0, s = 1, lw = 2.8, k = 0, seed = 8600, len = 1100 } = o, fans = [];
    if (on) for (const side of [0, PI]) {
      const a = spin + side, c = Math.cos(a), dir = c >= 0 ? 0 : PI, sweep = Math.abs(Math.sin(a));
      if (Math.sin(a) > -0.2) fans.push(IB.lightFan(ctx, [x, y - 26 * s], dir + (c >= 0 ? 1 : -1) * 0.18, { half: 0.05 + 0.3 * sweep, len: len * (0.35 + 0.65 * Math.abs(c)), n: 6, wash: 0.16, k, seed: seed + 10 + side * 3, w: 2.4 }));
    }
    IB.box(ctx, x - 34 * s, y - 8 * s, 68 * s, 18 * s, { fill: STEEL, w: lw, seed });
    IB.ink(ctx, [[x - 26 * s, y - 8 * s], [x - 26 * s, y - 34 * s], [x - 16 * s, y - 50 * s], [x + 16 * s, y - 50 * s], [x + 26 * s, y - 34 * s], [x + 26 * s, y - 8 * s]], { closed: true, fill: on ? C.yellow : GLASS, w: lw, seed: seed + 1 });
    [-0.5, 0, 0.5].forEach((u, i) => IB.seg(ctx, x + u * 40 * s, y - 10 * s, x + u * 32 * s, y - 46 * s, { w: lw * 0.4, seed: seed + 3 + i }));
    if (on) IB.glow(ctx, [x + Math.sin(spin) * 12 * s, y - 28 * s], { r: 9 * s, n: 9, k, seed: seed + 20 });
    return fans;
  };

  /* ---------- the cars ---------- */
  const wheelSide = (ctx, [x, y], R, spin, lw, seed) => {
    IB.oval(ctx, x, y, R, R, { fill: C.charcoal, w: lw, seed, n: 18, wob: 0.3 });
    IB.oval(ctx, x, y, R * 0.62, R * 0.62, { fill: C.paper, w: lw * 0.6, seed: seed + 1, n: 14, wob: 0.2 });   // the white wall
    IB.oval(ctx, x, y, R * 0.36, R * 0.36, { fill: STEEL, w: lw * 0.6, seed: seed + 2, n: 10, wob: 0.2 });
    for (let i = 0; i < 3; i++) { const a = spin + (i * 2 * PI) / 3; IB.seg(ctx, x + Math.cos(a) * R * 0.12, y + Math.sin(a) * R * 0.12, x + Math.cos(a) * R * 0.34, y + Math.sin(a) * R * 0.34, { w: lw * 0.6, seed: seed + 3 + i, wob: 0 }); }
  };
  /* getawayCar(ctx, [x, road], opts) — the getaway sedan, an original design: a long low four-door with a fastback roof, a chrome grille and bumpers, white-wall tyres, in one body colour (mint). view 'side' (heading right, dir -1 left; `at` = its middle x and the road's y, 600 px long at s 1), 'front' or 'rear' (`at` = its middle x and the road; 300 px wide at s 1; from behind its tail lamps glow mustard). roof 'box' is a second model, an upright saloon with a squared roof and no fins (the detective's car, in grey). From the front: wipe (0..1) sweeps the two wipers up from rest (machines: turn it on ones), fist (0..1) brings the driver's fist down onto the steering wheel behind the glass (1 the hit), rain (k) streaks the windscreen, glare (1) scales the lamps' glare. A crew whose skin is not charcoal (no mask) shows two eyes and a brow from the front. spin turns the wheels (the distance / radius), lights (0 / 1) lights the headlamps yellow and throws their beams forward (beam: their length, 700; 0 for none), crew (0..2) puts that many masked heads in the windows. bounce (px) lifts the body off the wheels for a bump, pitch (rad) tips it (nose up +). Returns the headlamps' points and the beams. */
  IB.getawayCar = (ctx, [x, y], o = {}) => {
    const { view = 'side', s = 1, dir = 1, spin = 0, lights = 1, beam = 700, crew = 2, body = C.mint, k = 0, bounce = 0, pitch = 0, lw = 3.2, seed = 8700, skin = C.charcoal, roof = 'fast', hats = false, wipe = null, fist = null, rain = null, glare = 1 } = o, beams = [], box = roof === 'box';
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (view === 'side' ? dir : 1), s);
    const L = lw / s;
    if (view === 'side') {
      const R = 40, wy = -R;
      const lamp = [292, -86 - bounce];
      if (lights && beam) { ctx.save(); ctx.translate(0, -bounce); ctx.rotate(-pitch); beams.push(IB.lightFan(ctx, [lamp[0], lamp[1] + bounce], 0.06, { half: 0.12, len: beam / s, n: 6, wash: 0.14, k, seed: seed + 1, w: 2.2 / s })); ctx.restore(); }
      wheelSide(ctx, [-190, wy], R, spin, L, seed + 10);
      wheelSide(ctx, [196, wy], R, spin, L, seed + 20);
      ctx.save(); ctx.translate(0, -bounce); ctx.rotate(-pitch);
      const shell = box ? [[-300, -70], [-298, -118], [-230, -130], [-170, -136], [-150, -206], [60, -208], [104, -138], [250, -130], [298, -110], [302, -70], [262, -60], [238, -76], [222, -94], [170, -94], [154, -76], [140, -60], [-130, -60], [-148, -76], [-164, -94], [-216, -94], [-232, -76], [-250, -60]] : [[-300, -70], [-296, -112], [-250, -126], [-180, -132], [-120, -200], [40, -204], [110, -136], [250, -128], [298, -108], [302, -70], [262, -60], [238, -76], [222, -94], [170, -94], [154, -76], [140, -60], [-130, -60], [-148, -76], [-164, -94], [-216, -94], [-232, -76], [-250, -60]];
      IB.ink(ctx, shell, { closed: true, smooth: false, fill: body, w: L, seed: seed + 30, wob: 0.5 });
      IB.ink(ctx, box ? [[-140, -138], [-130, -194], [-10, -196], [-10, -138]] : [[-108, -136], [-74, -188], [-10, -190], [-10, -136]], { closed: true, smooth: false, fill: GLASS, w: L * 0.8, seed: seed + 31 });
      IB.ink(ctx, box ? [[4, -138], [4, -196], [56, -196], [92, -138]] : [[4, -136], [4, -190], [36, -190], [92, -136]], { closed: true, smooth: false, fill: GLASS, w: L * 0.8, seed: seed + 32 });
      IB.ink(ctx, [[-300, -98], [302, -96]], { w: L * 0.9, color: C.paper, seed: seed + 33 });   // the chrome line
      IB.ink(ctx, [[-2, -132], [-2, -70]], { w: L * 0.6, seed: seed + 34 });
      IB.ink(ctx, [[-112, -132], [-118, -70]], { w: L * 0.6, seed: seed + 35 });
      IB.ink(ctx, [[96, -132], [104, -76]], { w: L * 0.6, seed: seed + 36 });
      [[-60, -110], [50, -110]].forEach(([hx, hy], i) => IB.seg(ctx, hx, hy, hx + 16, hy, { w: L * 1.2, seed: seed + 37 + i }));   // door handles
      IB.box(ctx, 280, -98, 24, 22, { fill: lights ? C.yellow : C.paper, w: L * 0.8, seed: seed + 40 });
      IB.box(ctx, -306, -104, 14, 20, { fill: C.mustard, w: L * 0.8, seed: seed + 41 });
      IB.box(ctx, 286, -72, 26, 12, { fill: C.paper, w: L * 0.8, seed: seed + 42 });   // bumpers
      IB.box(ctx, -312, -72, 26, 12, { fill: C.paper, w: L * 0.8, seed: seed + 43 });
      for (let i = 0; i < crew; i++) { const hx = i ? -60 : 50, hy = -158; IB.oval(ctx, hx, hy, 15, 18, { fill: skin, w: L * 0.6, seed: seed + 50 + i, n: 10 }); if (hats) IB.ink(ctx, [[hx - 26, hy - 10], [hx + 26, hy - 12], [hx + 14, hy - 16], [hx + 12, hy - 34], [hx - 12, hy - 34], [hx - 14, hy - 14]], { closed: true, fill: C.charcoal, w: L * 0.6, seed: seed + 55 + i }); }
      ctx.restore();
      ctx.restore();
      return { lamps: [[x + dir * lamp[0] * s, y + lamp[1] * s]], beams };
    }
    // from the front or behind: 300 wide, the lamps either side of a chrome grille (front) or the tail lamps either side of the boot lid (rear)
    const rear = view === 'rear', lamps = rear ? [[-122, -100 - bounce], [122, -100 - bounce]] : [[-104, -86 - bounce], [104, -86 - bounce]];
    ctx.save(); ctx.translate(0, -bounce); ctx.rotate(-pitch * 0.3);
    for (const sx of [-1, 1]) { IB.box(ctx, sx * 120 - 28, -50 + bounce, 56, 50 - bounce, { fill: C.charcoal, w: L, seed: seed + 60 + sx }); }
    IB.ink(ctx, box ? [[-150, -40], [-152, -114], [-126, -134], [-110, -206], [110, -206], [126, -134], [152, -114], [150, -40]] : [[-150, -40], [-152, -110], [-120, -132], [-92, -200], [92, -200], [120, -132], [152, -110], [150, -40]], { closed: true, smooth: false, fill: body, w: L, seed: seed + 62 });
    IB.ink(ctx, box ? [[-112, -138], [-100, -198], [100, -198], [112, -138]] : [[-108, -136], [-84, -192], [84, -192], [108, -136]], { closed: true, smooth: false, fill: GLASS, w: L * 0.8, seed: seed + 63 });
    for (let i = 0; i < crew; i++) { const hx = i ? 44 : -44, hy = -158; IB.oval(ctx, hx, hy, 18, 22, { fill: skin, w: L * 0.6, seed: seed + 64 + i, n: 10 }); if (skin !== C.charcoal && !rear) { for (const ex of [-6, 6]) IB.oval(ctx, hx + ex, hy - 2, 1.8, 1.8, { fill: C.ink, w: 0, n: 6, seed: 1 }); IB.seg(ctx, hx - 11, hy - 9, hx + 11, hy - 7, { w: L * 0.7, seed: seed + 70 + i }); }   // a bare face from the front: two eyes under a straight brow
      if (hats) IB.ink(ctx, [[hx - 28, hy - 12], [hx + 28, hy - 12], [hx + 16, hy - 18], [hx + 14, hy - 36], [hx - 14, hy - 36], [hx - 16, hy - 18]], { closed: true, fill: C.charcoal, w: L * 0.6, seed: seed + 68 + i }); }
    if (rear) {
      IB.seg(ctx, -128, -128, 128, -128, { w: L * 0.7, seed: seed + 66 });   // the boot lid's edge
      IB.box(ctx, -40, -100, 80, 26, { fill: C.paper, w: L * 0.7, seed: seed + 67 });   // a blank plate
      IB.box(ctx, -156, -62, 312, 16, { fill: C.paper, w: L * 0.8, seed: seed + 74 });
      IB.box(ctx, 100, -46, 30, 10, { fill: STEEL, w: L * 0.6, seed: seed + 73 });   // the exhaust
      for (const [lx, ly] of lamps) IB.box(ctx, lx - 22, ly + bounce - 16, 44, 32, { fill: lights ? C.mustard : C.paper, w: L * 0.8, seed: seed + 75 + lx });
    } else {
      if (fist != null) {   // the steering wheel's rim behind the glass and the driver's fist coming down on it
        IB.ink(ctx, IB.ellipse(-44, -134, 34, 10, 16, PI, 2 * PI), { w: L * 1.4, color: C.ink, seed: seed + 90 });
        const fy = -176 + fist * 40;
        IB.ink(ctx, [[-62, fy], [-36, fy - 4], [-28, fy + 8], [-32, fy + 22], [-60, fy + 22], [-66, fy + 8]], { closed: true, fill: C.skin[1], w: L * 0.7, seed: seed + 91 });
        for (const dx of [-54, -46, -38]) IB.seg(ctx, dx, fy + 2, dx, fy + 10, { w: L * 0.4, seed: seed + 92 + dx });
        IB.ink(ctx, [[-60, fy + 22], [-70, -128], [-40, -128], [-34, fy + 22]], { closed: true, fill: C.charcoal, w: L * 0.6, seed: seed + 95 });   // the sleeve
      }
      if (rain != null) { const r = MG.rng(seed + rain * 23); for (let i = 0; i < 16; i++) { const x = -96 + r() * 192, y = -194 + r() * 50; IB.seg(ctx, x, y, x + 1, y + 4 + r() * 8, { w: L * 0.7, color: '#8a8a8a', seed: seed + 100 + i, grain: 0 }); } }
      if (wipe != null) for (const [px, sd] of [[-70, 0], [20, 1]]) {   // two wipers pivoting at the windscreen's foot, swept up together
        const a = PI - 0.12 - wipe * PI * 0.62, e = [px + Math.cos(a) * 88, -142 + Math.sin(a) * 88];
        IB.seg(ctx, px, -142, e[0], e[1], { w: L * 1.6, seed: seed + 110 + sd });
        IB.seg(ctx, px + Math.cos(a) * 20, -142 + Math.sin(a) * 20, e[0], e[1], { w: L * 0.6, color: '#8a8a8a', seed: seed + 112 + sd });
      }
      IB.box(ctx, -62, -112, 124, 46, { fill: C.paper, w: L * 0.8, seed: seed + 66 });
      for (let i = 1; i < 6; i++) IB.seg(ctx, -62 + 4, -112 + i * 7.7, 62 - 4, -112 + i * 7.7, { w: L * 0.5, seed: seed + 67 + i });
      IB.box(ctx, -156, -62, 312, 16, { fill: C.paper, w: L * 0.8, seed: seed + 74 });
      for (const [lx, ly] of lamps) IB.oval(ctx, lx, ly + bounce, 24, 24, { fill: lights ? C.yellow : C.paper, w: L * 0.8, seed: seed + 75 + lx, n: 12 });
    }
    ctx.restore();
    ctx.restore();
    const at = lamps.map(([lx, ly]) => [x + lx * s, y + ly * s]);
    if (lights) at.forEach((p, i) => (rear ? IB.glow(ctx, p, { r: 9 * s * glare, n: 7, k, seed: seed + 80 + i, color: C.mustard }) : IB.glow(ctx, p, { r: 16 * s * glare, n: 9, k, seed: seed + 80 + i })));
    return { lamps: at, beams };
  };

  /* lorry(ctx, [x, road], opts) — a box lorry: view 'side' (heading right, dir -1 left; 900 px long at s 1, `at` its middle and the road) with a cab, a tall white box with a ribbed side and two axles; or 'front' (420 px wide): a flat cab face, a big grille, two lamps, a windscreen. lights (1) lights its lamps (with glare toward the lens from the front), spin turns the wheels. */
  IB.lorry = (ctx, [x, y], o = {}) => {
    const { view = 'side', s = 1, dir = 1, spin = 0, lights = 1, k = 0, lw = 3.2, seed = 8800, beam = 600 } = o;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (view === 'side' ? dir : 1), s);
    const L = lw / s;
    if (view === 'side') {
      const R = 46;
      if (lights && beam) IB.lightFan(ctx, [450, -110], 0.05, { half: 0.12, len: beam / s, n: 5, wash: 0.12, k, seed: seed + 1, w: 2.2 / s });
      [[-330, -R], [-200, -R], [330, -R]].forEach(([wx, wy], i) => wheelSide(ctx, [wx, wy], R, spin, L, seed + 10 + i * 5));
      IB.box(ctx, -450, -420, 650, 330, { fill: C.bg, w: L, seed: seed + 30 });
      for (let i = 1; i < 12; i++) IB.seg(ctx, -450 + i * 54, -414, -450 + i * 54, -96, { w: L * 0.4, seed: seed + 31 + i });
      IB.ink(ctx, [[210, -90], [210, -300], [340, -310], [420, -230], [452, -200], [456, -90]], { closed: true, smooth: false, fill: C.bg, w: L, seed: seed + 50 });
      IB.ink(ctx, [[260, -290], [338, -296], [400, -228], [260, -228]], { closed: true, smooth: false, fill: GLASS, w: L * 0.8, seed: seed + 51 });
      IB.box(ctx, -460, -92, 920, 20, { fill: STEEL, w: L * 0.8, seed: seed + 52 });
      IB.box(ctx, 438, -124, 18, 26, { fill: lights ? C.yellow : C.paper, w: L * 0.8, seed: seed + 53 });
      ctx.restore();
      return;
    }
    IB.ink(ctx, [[-210, -60], [-210, -470], [210, -470], [210, -60]], { closed: true, smooth: false, fill: C.bg, w: L, seed: seed + 60 });
    IB.ink(ctx, [[-180, -420], [180, -420], [170, -280], [-170, -280]], { closed: true, smooth: false, fill: GLASS, w: L * 0.8, seed: seed + 61 });
    IB.box(ctx, -120, -250, 240, 120, { fill: C.paper, w: L * 0.8, seed: seed + 62 });
    for (let i = 1; i < 8; i++) IB.seg(ctx, -116, -250 + i * 15, 116, -250 + i * 15, { w: L * 0.5, seed: seed + 63 + i });
    IB.box(ctx, -224, -80, 448, 30, { fill: STEEL, w: L, seed: seed + 72 });
    for (const sx of [-1, 1]) IB.box(ctx, sx * 175 - 30, -50, 60, 50, { fill: C.charcoal, w: L, seed: seed + 74 + sx });
    const lamps = [[-170, -190], [170, -190]];
    for (const [lx, ly] of lamps) IB.box(ctx, lx - 24, ly - 18, 48, 36, { fill: lights ? C.yellow : C.paper, w: L * 0.8, seed: seed + 77 + lx });
    ctx.restore();
    if (lights) lamps.forEach(([lx, ly], i) => IB.glow(ctx, [x + lx * s, y + ly * s], { r: 22 * s, n: 10, k, seed: seed + 80 + i }));
  };

  /* puddleSpray(ctx, [x, ground], opts) — the water a tyre throws as it ploughs into a puddle: two curling sheets (ink arcs) and a scatter of drops (paper with a graphite rim) fanned up and forward (dir 1 to the right), amt (0..1) how hard, s its size (1: a car at s 1), re-rolled every drawing (k). Draw it in front of the wheel. */
  IB.puddleSpray = (ctx, [x, y], o = {}) => {
    const { k = 0, amt = 1, dir = 1, seed = 9450, lw = 2.4, s = 1 } = o, r = MG.rng(seed + k * 19);
    if (amt <= 0) return;
    for (let j = 0; j < 2; j++) { const reach = s * amt * (110 + j * 70) * (0.85 + r() * 0.3), hgt = s * amt * (80 + j * 60); IB.ink(ctx, [[x, y], [x + dir * reach * 0.35, y - hgt * 0.9], [x + dir * reach * 0.8, y - hgt], [x + dir * reach, y - hgt * 0.6]], { w: lw * (1.2 - j * 0.3), color: '#6b6b6b', seed: seed + j }); }
    for (let i = 0; i < Math.round(22 * amt); i++) {
      const a = -PI / 2 + dir * (0.25 + r() * 1.05), d = s * amt * (40 + r() * 200), sz = (3 + r() * 6) * Math.sqrt(s), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.8;
      IB.oval(ctx, px, py, sz, sz * 1.2, { fill: C.paper, w: lw * 0.6, color: '#6b6b6b', seed: seed + 10 + i, n: 8 });
    }
  };

  /* whoosh(ctx, [x0, y0, x1, y1], opts) — something big going past right beside the lens, too close and too fast to draw: a box of long horizontal ink and paper streaks (a white smear with ink edges) re-rolled every drawing (k), heaviest toward the box's outer edge (side -1: the left edge, 1 the right). */
  IB.whoosh = (ctx, [x0, y0, x1, y1], o = {}) => {
    const { k = 0, seed = 8890, side = -1, n = 22 } = o, r = MG.rng(seed + k * 11), w = x1 - x0;
    for (let i = 0; i < n; i++) {
      const y = lerp(y0, y1, r()), u = Math.pow(r(), 1.8), xa = side < 0 ? x0 : x1 - w * (1 - u), xb = side < 0 ? x0 + w * (1 - u) : x1, th = 6 + r() * 34;
      IB.ink(ctx, [[xa, y], [xb, y], [xb, y + th], [xa, y + th]], { closed: true, smooth: false, fill: i % 3 ? C.bg : '#d9d9d9', w: 2.4, seed: seed + i, wob: 0.3 });
    }
  };

  /* ---------- the tunnel ---------- */
  /* roadTunnel(ctx, view, opts) — a road tunnel seen straight down its length from a car in it: arch rings every `gap` m (12) from the lens to the far end, each a round-topped arch (half width `half` 6 m, `crown` 5.2 m), two rows of lamps along the crown every `lamp` m (4) and a row on each wall, lane dashes on the road. run (m travelled; feed it on ones) slides everything toward the lens; each lamp is drawn as the streak it made over the last frame (speed m a frame, so near lamps sweep out past the frame's edge as long yellow streaks and far ones are dots). view: { vp: [x, y] the vanishing point, f (focal px, 900), eye (the lens's height, 1.2 m), side (the lens's offset from the tunnel's centre, m) }. lw (3). Returns the projection (X right, Y up, Z ahead in m) => [x, y], for placing cars in it. */
  IB.roadTunnel = (ctx, v, o = {}) => {
    const { run = 0, gap = 12, n = 14, speed = 1.2, lw = 3, seed = 8900, half = 6, crown = 5.2, near = 1.2, lamp = 4, far = 170 } = o;
    const vp = v.vp || [960, 520], f = v.f || 900, eye = v.eye == null ? 1.2 : v.eye, side = v.side || 0;
    const P = (X, Y, Z) => [vp[0] + ((X - side) * f) / Z, vp[1] + ((eye - Y) * f) / Z];   // X right, Y up (m), Z ahead
    const arch = (Z) => { const pts = [[-half, 0]]; for (let i = 0; i <= 12; i++) { const a = PI - (i / 12) * PI; pts.push([Math.cos(a) * half, 3 + Math.sin(a) * (crown - 3)]); } pts.push([half, 0]); return pts.map(([X, Y]) => P(X, Y, Z)); };
    IB.oval(ctx, vp[0], vp[1] - (crown - eye) * f / far * 0.45, half * f / far, (crown * f) / far * 0.55, { fill: C.paper, w: lw * 0.5, seed: seed + 410, n: 14 });   // the far mouth, a pale hole
    for (const sx of [-1, 1]) { IB.ink(ctx, [P(sx * half, 0, near), P(sx * half, 0, far)], { w: lw, seed: seed + 400 + sx }); IB.ink(ctx, [P(sx * (half - 0.6), 0.3, near), P(sx * (half - 0.6), 0.3, far)], { w: lw * 0.5, seed: seed + 402 + sx }); IB.ink(ctx, [P(sx * half, 3, near), P(sx * half, 3, far)], { w: lw * 0.4, color: '#9a9a9a', seed: seed + 404 + sx }); }
    const z0 = gap - (((run % gap) + gap) % gap);
    for (let i = n; i >= 0; i--) { const Z = z0 + i * gap; if (Z < near || Z > far) continue; IB.ink(ctx, arch(Z), { w: Math.min(lw * 2.2, Math.max(0.7, (lw * 5) / Z)), seed: seed + (i & 31), smooth: true, wob: 0.3 }); }
    const l0 = lamp - (((run % lamp) + lamp) % lamp);
    for (let Z = l0 + Math.ceil(far / lamp) * lamp; Z >= l0; Z -= lamp) {
      if (Z < near * 0.7 || Z > far) continue;
      const Zp = Math.max(0.35, Z - speed), id = Math.round((Z + run) / lamp) & 63, ww = Math.max(1.6, (0.22 * f) / Z);
      for (const dx of [-0.9, 0.9]) IB.ink(ctx, [P(dx, crown - 0.1, Z), P(dx, crown - 0.1, Zp)], { w: ww, color: C.yellow, seed: seed + 100 + id, grain: 0, taper: true });
      for (const sx of [-1, 1]) IB.ink(ctx, [P(sx * (half - 0.05), 3.6, Z), P(sx * (half - 0.05), 3.6, Zp)], { w: ww * 0.7, color: C.mustard, seed: seed + 200 + id + sx, grain: 0, taper: true });   // the wall lamps
      if (id % 2 === 0 && Z > 4) IB.ink(ctx, [P(-0.1, 0, Z), P(-0.1, 0, Z + lamp * 0.5)], { w: Math.max(1.2, (0.08 * f) / Z), color: C.paper, seed: seed + 300 + id, grain: 0 });   // the lane dash (none right under the lens, where it would swing into a bar)
    }
    return P;
  };

  /* wetRoad(ctx, view, opts) — a road at night in the rain seen down its length from a following car (one-point perspective like IB.roadTunnel): the road's edges and kerbs, lane dashes sliding by `run` m, street lamps on posts every `lamp` m (30) along the near side with their pools of yellow broken strokes on the wet road and their reflections, and the sheen of the wet surface as broken graphite strokes. view { vp, f, eye, side }. Returns the projection. */
  IB.wetRoad = (ctx, v, o = {}) => {
    const { run = 0, lamp = 30, half = 5, lw = 3, seed = 9050, far = 400, k = 0 } = o;
    const vp = v.vp || [960, 520], f = v.f || 900, eye = v.eye == null ? 1.2 : v.eye, side = v.side || 0, near = 1.5;
    const P = (X, Y, Z) => [vp[0] + ((X - side) * f) / Z, vp[1] + ((eye - Y) * f) / Z];
    IB.seg(ctx, -400, vp[1], 2400, vp[1], { w: lw * 0.4, color: '#9a9a9a', seed });   // the far flat ground
    for (const sx of [-1, 1]) { IB.ink(ctx, [P(sx * half, 0, near), P(sx * half, 0, far)], { w: lw, seed: seed + 1 + sx }); IB.ink(ctx, [P(sx * (half + 1.5), 0.15, near), P(sx * (half + 1.5), 0.15, far)], { w: lw * 0.5, seed: seed + 4 + sx }); }
    const r = MG.rng(seed + k * 37);
    for (let i = 0; i < 18; i++) { const Z = 6 + r() * 60, X = (r() - 0.5) * half * 1.8, L = 0.3 + r() * 0.9; IB.ink(ctx, [P(X, 0, Z), P(X + L, 0, Z)], { w: Math.max(1, (0.02 * f) / Z), color: '#9a9a9a', seed: seed + 20 + i, grain: 0 }); }   // the sheen: short broken strokes, re-rolled every drawing
    const d0 = 6 - (((run % 6) + 6) % 6);
    for (let Z = d0 + 120; Z >= d0; Z -= 6) { if (Z < near || Math.round((Z + run) / 6) % 2) continue; IB.ink(ctx, [P(0, 0, Z), P(0, 0, Z + 2.5)], { w: Math.max(1.4, (0.14 * f) / Z), color: C.paper, seed: seed + 60 + (Math.round(Z) & 31), grain: 0 }); }
    const l0 = lamp - (((run % lamp) + lamp) % lamp);
    for (let Z = l0 + 5 * lamp; Z >= l0; Z -= lamp) {
      if (Z < 4) continue;
      const base = P(-half - 2, 0, Z), top = P(-half - 2, 7, Z), head = P(-half - 0.6, 7, Z), id = Math.round((Z + run) / lamp) & 15;
      IB.ink(ctx, [base, top, head], { w: Math.max(1, (0.18 * f) / Z), seed: seed + 100 + id });
      const poolC = P(-half + 1.4, 0, Z), rx = (2.4 * f) / Z, ry = Math.max(2, (0.5 * f) / Z) * ((eye * f) / Z / ((2.4 * f) / Z));
      IB.ink(ctx, IB.ellipse(poolC[0], poolC[1], rx, Math.max(3, ry * 6), 20), { closed: true, w: Math.max(1, (0.06 * f) / Z), color: C.yellow, from: 0.05, to: 0.45, seed: seed + 120 + id, grain: 0 });
      IB.glow(ctx, head, { r: Math.max(3, (0.25 * f) / Z), n: 6, k, seed: seed + 140 + id });
      IB.wetStreak(ctx, [head[0], poolC[1]], { len: Math.min(220, (3.5 * f) / Z), w: Math.max(8, (0.6 * f) / Z), k, seed: seed + 160 + id, lw: Math.max(1.2, (0.05 * f) / Z) });
    }
    return P;
  };

  /* tunnelSide(ctx, [x0, x1], [ceil, road], opts) — a tunnel seen side on as a car runs through it: the ceiling line at `ceil`, the far wall's tiled band and its kerb at `road`, and the lamps on the wall every `gap` px (380) at lampY, slid by `run` px (feed it on ones; the frame's motion `speed` px stretches each lamp into a yellow streak that long). lw (3). */
  IB.tunnelSide = (ctx, [x0, x1], [ceil, road], o = {}) => {
    const { run = 0, gap = 380, speed = 0, lw = 3, seed = 9000, lampY = ceil + 70 } = o;
    IB.seg(ctx, x0, ceil, x1, ceil, { w: lw, seed });
    IB.seg(ctx, x0, ceil + 26, x1, ceil + 26, { w: lw * 0.5, seed: seed + 1 });
    IB.seg(ctx, x0, road - 60, x1, road - 60, { w: lw * 0.7, seed: seed + 2 });   // the tile band's foot
    IB.seg(ctx, x0, road - 24, x1, road - 24, { w: lw, seed: seed + 3 });   // the kerb
    const off = ((run % gap) + gap) % gap;
    for (let x = x0 - gap + (gap - off); x < x1 + gap; x += gap) {
      const i = Math.round((x + run) / gap);
      IB.seg(ctx, x, ceil + 26, x, road - 60, { w: lw * 0.4, color: '#9a9a9a', seed: seed + 10 + (i & 63) });   // the wall's panel joints
      const len = Math.max(34, speed * 0.9);
      IB.ink(ctx, [[x, lampY], [x + len, lampY]], { w: 12, color: C.yellow, seed: seed + 100 + (i & 63), grain: 0, taper: speed > 40 });
      if (speed < 40) IB.box(ctx, x - 2, lampY - 8, len + 4, 16, { w: lw * 0.6, seed: seed + 200 + (i & 63) });
    }
  };

  /* tunnelMouth(ctx, [x, road], opts) — the end of a road tunnel seen side on from outside: a thick concrete portal face (w 120) with an arched lip at height h (520), the hill's slope over it in line, and the tunnel's dark-free inside (its ceiling line running back). dir 1: the tunnel is to the left and the road runs out to the right. */
  IB.tunnelMouth = (ctx, [x, y], o = {}) => {
    const { h = 520, w = 120, dir = 1, lw = 3.2, seed = 9100 } = o, X = (u) => x + u * dir;
    IB.seg(ctx, X(-1400), y - h + 30, X(-w / 2), y - h + 30, { w: lw * 0.8, seed });
    IB.ink(ctx, [[X(-w / 2), y], [X(-w / 2), y - h - 40], [X(w / 2), y - h - 60], [X(w / 2), y]], { closed: true, smooth: false, fill: C.bg, w: lw, seed: seed + 1 });
    IB.ink(ctx, [[X(-w / 2 - 30), y - h - 40], [X(w / 2 + 30), y - h - 60], [X(w / 2 + 30), y - h - 86], [X(-w / 2 - 30), y - h - 70]], { closed: true, smooth: false, fill: C.paper, w: lw, seed: seed + 2 });
    IB.ink(ctx, [[X(-w / 2 - 30), y - h - 70], [X(-300), y - h - 170], [X(-900), y - h - 230], [X(-1500), y - h - 250]], { w: lw, seed: seed + 3 });   // the hill over it
    for (let i = 0; i < 9; i++) { const u = 200 + i * 140; IB.seg(ctx, X(-u), y - h - 120 - i * 10, X(-u - 30), y - h - 160 - i * 9, { w: lw * 0.6, seed: seed + 10 + i }); }   // grass ticks
    IB.shade(ctx, Math.min(X(-w / 2), X(-w / 2 - 160)), y - h + 30, 160, h - 30, { from: dir > 0 ? 'right' : 'left', alpha: 0.18, seed: seed + 30 });
  };

  /* ---------- the elevated railway ---------- */
  /* elPlatform(ctx, [x0, x1], y, opts) — an elevated station platform seen side on, its top at y from x0 to x1: a concrete slab 40 px thick with a mustard safety line along its edge, the steel girder under it with its rivets, a railing behind (rail: its height, 0 for none) and a canopy post every post px. The track bed is below the slab's edge. */
  IB.elPlatform = (ctx, [x0, x1], y, o = {}) => {
    const { rail = 110, post = 520, lw = 3, seed = 9200, girder = true, posts = true } = o;
    if (rail > 0) { IB.seg(ctx, x0, y - rail, x1, y - rail, { w: lw * 0.9, seed }); IB.seg(ctx, x0, y - rail * 0.5, x1, y - rail * 0.5, { w: lw * 0.5, seed: seed + 1 }); for (let x = x0 + 40, i = 0; x < x1; x += 130, i++) IB.seg(ctx, x, y - rail, x, y, { w: lw * 0.7, seed: seed + 2 + i }); }
    if (posts) for (let x = x0 + post / 2, i = 0; x < x1; x += post, i++) { IB.tube(ctx, [[x, y], [x, y - 620]], { w: 20, edge: lw, fill: C.bg, seed: seed + 40 + i }); IB.seg(ctx, x - 110, y - 600, x + 110, y - 600, { w: lw * 1.4, seed: seed + 60 + i }); }
    IB.box(ctx, x0, y, x1 - x0, 40, { fill: C.bg, w: lw, seed: seed + 80 });
    IB.box(ctx, x0, y + 2, x1 - x0, 12, { fill: C.mustard, w: 0, seed: seed + 81 });
    if (girder) { IB.box(ctx, x0, y + 40, x1 - x0, 70, { fill: STEEL, w: lw, seed: seed + 82 }); for (let x = x0 + 30, i = 0; x < x1; x += 60, i++) IB.oval(ctx, x, y + 75, 4, 4, { fill: C.bg, w: lw * 0.4, seed: seed + 90 + (i & 31), n: 6 }); }
  };

  /* elTrack(ctx, [x0, x1], y, opts) — the track bed between two elevated platforms seen from the side and a little above: two rails (the far one 26 px up), sleepers between them every 46 px, the ballast's lower edge and graphite in the trough. wet (1) adds broken glints on the rails, re-rolled with k. */
  IB.elTrack = (ctx, [x0, x1], y, o = {}) => {
    const { lw = 2.6, seed = 9250, k = 0, wet = 1 } = o;
    IB.shade(ctx, x0, y - 40, x1 - x0, 60, { from: 'bottom', alpha: 0.22, seed: seed + 1 });
    for (let x = x0 + 10, i = 0; x < x1; x += 46, i++) IB.ink(ctx, [[x, y + 6], [x + 22, y - 30]], { w: lw * 1.6, color: '#8a8a8a', seed: seed + 10 + (i & 31), grain: 0 });
    IB.seg(ctx, x0, y - 26, x1, y - 26, { w: lw, seed: seed + 2 });
    IB.seg(ctx, x0, y, x1, y, { w: lw * 1.2, seed: seed + 3 });
    IB.seg(ctx, x0, y + 24, x1, y + 24, { w: lw * 0.6, seed: seed + 4 });
    if (wet) { const r = MG.rng(seed + k * 13); for (let i = 0; i < 10; i++) { const x = lerp(x0, x1, r()), yy = r() < 0.5 ? y - 26 : y; IB.seg(ctx, x, yy - 3, x + 30 + r() * 50, yy - 3, { w: 1.6, color: C.yellow, seed: seed + 60 + i, grain: 0 }); } }
  };

  /* elTrain(ctx, [x, floor], opts) — an elevated train of `cars` (4) seen side on, heading right (dir -1 left), its front at x (`floor`: the floor of the cars, level with the platform): each car 760 px long and `gap` px (30) from the next, a white body with a lavender band, lit yellow windows (the people inside only shapes), doors, a pantograph-free roof with vents, and the bogies under it. speed (px a frame) draws speed lines off its tail and smears the windows into streaks when fast. lw (3). */
  IB.elTrain = (ctx, [x, y], o = {}) => {
    const { cars = 4, dir = 1, speed = 0, k = 0, lw = 3, seed = 9300, band = C.lavender, gap = 30 } = o, CL = 760, X = (u) => x + u * dir;
    const fast = speed > 30;
    for (let c = 0; c < cars; c++) {
      const a = -c * (CL + gap), b = a - CL, sd = seed + c * 50, lo = Math.min(X(a), X(b)), hi = Math.max(X(a), X(b));
      IB.ink(ctx, c === 0 ? [[X(b), y], [X(b), y - 330], [X(a - 60), y - 330], [X(a), y - 270], [X(a), y]] : [[X(b), y], [X(b), y - 330], [X(a), y - 330], [X(a), y]], { closed: true, smooth: false, fill: C.bg, w: lw, seed: sd });
      IB.box(ctx, lo + 6, y - 80, hi - lo - 12, 26, { fill: band, w: 0, seed: sd + 1 });
      IB.seg(ctx, lo, y - 80, hi, y - 80, { w: lw * 0.6, seed: sd + 2 });
      for (let i = 0; i < 5; i++) {
        const wx = lerp(lo + 60, hi - 160, i / 4), on = MG.hash(sd + i, 3) < 0.85;
        if (fast) IB.ink(ctx, [[wx - 10, y - 220], [wx + 110, y - 220]], { w: 70, color: on ? C.yellow : '#e8e8e8', seed: sd + 10 + i, grain: 0, taper: true });
        else { IB.box(ctx, wx, y - 260, 100, 86, { fill: on ? C.yellow : GLASS, w: lw * 0.8, seed: sd + 10 + i }); if (on && MG.hash(sd + i, 9) < 0.6) IB.oval(ctx, wx + 30 + MG.hash(sd, i) * 40, y - 200, 14, 18, { fill: C.mustard, w: 0, seed: sd + 20 + i, n: 8 }); }
      }
      for (const u of [0.28, 0.72]) { const dx = lerp(lo, hi, u); IB.seg(ctx, dx, y - 300, dx, y - 90, { w: lw * 0.6, seed: sd + 30 + u * 10 }); }
      for (const u of [0.15, 0.85]) { const bx = lerp(lo, hi, u); IB.box(ctx, bx - 70, y, 140, 34, { fill: C.charcoal, w: lw, seed: sd + 40 + u * 10 }); for (const s of [-1, 1]) IB.oval(ctx, bx + s * 40, y + 38, 18, 18, { fill: STEEL, w: lw * 0.8, seed: sd + 44 + s, n: 10 }); }
      IB.box(ctx, lo + 80, y - 350, 120, 20, { fill: C.bg, w: lw * 0.7, seed: sd + 48 });
    }
    if (c0Light(o)) IB.glow(ctx, [X(-40), y - 140], { r: 14, n: 9, k, seed: seed + 900 });
    if (fast) { const r = MG.rng(seed + k * 7), tail = X(-cars * (CL + gap)); for (let i = 0; i < 8; i++) { const yy = y - 20 - r() * 320, L = 200 + r() * 400; IB.seg(ctx, tail - dir * 20, yy, tail - dir * (20 + L), yy, { w: 2, seed: seed + 950 + i, grain: 0 }); } }
  };
  const c0Light = (o) => o.headlight !== false;
})(window);
