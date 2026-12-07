/* pencil.js — the lecture look: the whole frame is one sheet of warm paper, and a lecture is drawn on it with a graphite pencil and coloured pencils, with no hand or pencil in sight. The line keeps IB.ink's character (its drift, swelling width and tapered ends) in grey graphite; colour goes on as diagonal hatching in the brushpen palette; Korean is written in Gaegu one character at a time. Both pencils are drawn onto their own layer and the paper's fixed tooth is knocked out of each, so every line and every overlap shows the same grain, and the layers are multiplied onto the paper. Needs ink.js, time.js and camera.js.

   A scene is a table of what is drawn when (IB.timeline), and every part takes its window from it: { at, dur } in seconds. A drawing's strokes share that window by length with a lift of 2-6 frames between them (IB.strokeClock); each stroke shows on twos, speeding up briefly, running evenly and slowing into its end (IB.strokeEase); writing goes at IB.SHEET.rate characters a second on twos, each character wiped on from the left (IB.written). Leave `at` out and a part is drawn whole. Contract of the timing and geometry: tools/test_pencil.js.

   IB.onPaper(ctx, cam, t, draw) paints one frame: the paper under the camera (cam from IB.shot, or null to draw under ctx's own transform, as the part samples do), then draw(pg) with pg = { t, lead, tint, paste, ... }; the parts draw into pg's layers, and onPaper grains and lays them down when draw returns. Parts never draw on ctx directly. */
(function (g) {
  const MG = g.MG, IB = g.IB, C = IB.C;
  const W = () => MG.W || 1920, H = () => MG.H || 1080;

  /* The sheet's colours and pace. ground: warm off-white paper; lead: graphite grey; pencil: the brushpen palette as coloured pencil, a step stronger than IB.C because hatching leaves paper between its lines (yellow, mustard, sky, mint, lavender; red is not a lecture colour). rate: characters a second (8-12); speed: px a second a drawn line goes when a part is given no dur; ease: [speed-up, slow-down] shares of a stroke. */
  IB.SHEET = {
    ground: '#f6f1e6', back: '#ece5d6', lead: '#38383e',
    pencil: { yellow: '#f4c93c', mustard: '#cf9a0c', sky: '#79bdf0', mint: '#6fc47c', lavender: '#b49ae8', blue: C.blue },
    rate: 10, speed: 640, ease: [0.15, 0.3],
  };

  /* ---------- timing ---------- */
  /* strokeEase(u, a, d) — how much of a stroke shows when u (0..1) of its time has gone: speed rises over the first a, holds, and falls to rest over the last d (a trapezoid of speed, so position is a smooth S that starts and lands softly). */
  IB.strokeEase = (u, a = IB.SHEET.ease[0], d = IB.SHEET.ease[1]) => {
    u = MG.clamp(u);
    const v = 1 / (1 - a / 2 - d / 2);
    if (u < a) return (0.5 * v * u * u) / a;
    if (u <= 1 - d) return 0.5 * v * a + v * (u - a);
    const r = 1 - u;
    return 1 - (0.5 * v * r * r) / d;
  };
  /* pathLength(pts, closed) — a polyline's length in px. */
  IB.pathLength = (pts, closed = false) => {
    let L = 0;
    for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (closed && pts.length > 2) L += Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]);
    return L;
  };
  /* strokeClock(lens, at, dur, opts) — when each of a drawing's strokes is drawn: [[start, end], ...] s. Between strokes the hand lifts for opts.lift frames, or 2, 4 or 6 picked by opts.seed; lifts that would take more than 0.35 of the window come down to 2 frames each, or to none. The time left is dealt to the strokes as whole drawings (2 frames) by length, each stroke at least one, the remainder to the largest fractions (ties to the earlier stroke), so every stroke lies inside the window in order and the last ends exactly at at + dur. Boundaries count from at. */
  IB.strokeClock = (lens, at, dur, o = {}) => {
    const n = lens.length, F = Math.round(dur * 24), seed = o.seed || 1;
    let lifts = lens.slice(1).map((_, i) => (o.lift != null ? o.lift : [2, 4, 6][Math.floor(MG.hash(seed, i) * 3)]));
    const sum = (a) => a.reduce((x, y) => x + y, 0);
    if (sum(lifts) > 0.35 * F) lifts = lifts.map(() => (2 * (n - 1) <= 0.35 * F ? 2 : 0));
    const D = Math.floor((F - sum(lifts)) / 2), total = sum(lens) || 1;
    const raw = lens.map((l) => (l / total) * D), d = raw.map((r) => Math.max(1, Math.floor(r)));
    const order = raw.map((r, i) => [r - d[i], i]).sort((p, q) => q[0] - p[0] || p[1] - q[1]);
    for (let left = D - sum(d), k = 0; left > 0 && order.length; left--, k++) d[order[k % n][1]]++;
    for (let over = sum(d) - D; over > 0; over--) { const big = d.indexOf(Math.max(...d)); if (d[big] <= 1) break; d[big]--; }   // more strokes than drawings: take back from the longest
    const out = [];
    let f = 0;
    d.forEach((k, i) => {
      const end = i === n - 1 ? Math.max(F, f + 1) : f + 2 * k;
      out.push([at + f / 24, at + end / 24]);
      f = end + (lifts[i] || 0);
    });
    return out;
  };
  /* strokeAt(t, [start, end], a, d) — the share of a stroke that shows at t, read on twos. */
  IB.strokeAt = (t, [s, e], a, d) => (e > s ? IB.strokeEase((IB.twos(t) - s) / (e - s), a, d) : t >= s ? 1 : 0);

  const units = (ch) => (/\s/.test(ch) ? 0.5 : 1);
  /* writeTime(text, rate) — seconds to write a line (a space counts half a character), or several lines with IB.SHEET's 0.3 s between them. */
  IB.writeTime = (text, rate = IB.SHEET.rate) => (Array.isArray(text) ? text.reduce((s, l) => s + IB.writeTime(l, rate), 0) + 0.3 * (text.length - 1) : [...text].reduce((s, ch) => s + units(ch), 0) / rate);
  /* written(text, t, at, rate) — how many characters of a line show at t: whole ones plus the wiped-on share of the next, on twos. */
  IB.written = (text, t, at, rate = IB.SHEET.rate) => {
    let k = (IB.twos(t) - at) * rate, n = 0;
    if (k <= 0) return 0;
    for (const ch of text) {
      const w = units(ch);
      if (k < w) return n + k / w;
      k -= w; n++;
    }
    return n;
  };
  /* readTime(text) — the hold a written line needs to be read: (characters, not counting spaces) / 7 s. */
  IB.readTime = (text) => (Array.isArray(text) ? text.join('') : text).replace(/\s/g, '').length / 7;
  /* timeline(rows) — a scene's table of what is drawn when. rows: [name, start, dur]; start is seconds, '+g' / '-g' (g s after / before the row above ends) or 'name+g' (after that row ends). Starts land on the 2-frame grid. Returns { name: { at, dur, end } }: spread a row into a part's options ({ ...T.title }). */
  IB.timeline = (rows) => {
    const out = {};
    let prev = null;
    for (const [name, start, dur] of rows) {
      let at = start;
      if (typeof start === 'string') {
        const m = /^(\w*)([+-][\d.]+)$/.exec(start), ref = m && (m[1] ? out[m[1]] : prev);
        if (!ref) throw new Error(`IB.timeline: row '${name}' starts at '${start}', which names no row above it`);
        at = ref.end + parseFloat(m[2]);
      }
      at = Math.round(at * 12) / 12;
      out[name] = prev = { at, dur, end: at + dur };
    }
    return out;
  };

  /* hatchSpans(poly, angle, gap) — the pieces of parallel lines at `angle` (radians), `gap` px apart, inside a polygon (concave too); the first line is gap / 2 in. [[[x, y], [x, y]], ...], line by line, each piece in the direction of the angle. */
  IB.hatchSpans = (poly, angle, gap) => {
    const dx = Math.cos(angle), dy = Math.sin(angle), nx = -dy, ny = dx, n = poly.length;
    const h = poly.map(([x, y]) => x * nx + y * ny), lo = Math.min(...h), hi = Math.max(...h), out = [];
    for (let k = lo + gap / 2; k < hi; k += gap) {
      const hits = [];
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n, a = h[i], b = h[j];
        if ((a <= k && k < b) || (b <= k && k < a)) {
          const u = (k - a) / (b - a), x = poly[i][0] + (poly[j][0] - poly[i][0]) * u, y = poly[i][1] + (poly[j][1] - poly[i][1]) * u;
          hits.push([x, y, x * dx + y * dy]);
        }
      }
      hits.sort((p, q) => p[2] - q[2]);
      for (let i = 0; i + 1 < hits.length; i += 2) out.push([[hits[i][0], hits[i][1]], [hits[i + 1][0], hits[i + 1][1]]]);
    }
    return out;
  };

  /* ---------- the paper ---------- */
  /* The paper is a 1024 px tile made once per page from seeded value noise (so it is the same on every frame and every load): a soft mottle, a fine anisotropic tooth and a few fibres. GROUND darkens the paper's colour a little in the pits and the mottle; TOOTH is the mask knocked out of the pencil layers, opaque where the paper sinks below the pencil. */
  const N = 1024;
  let TEX = null;
  function lattice(cx, cy, seed) {
    const gx = N / cx, gy = N / cy, L = new Float32Array(gx * gy);
    for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) L[j * gx + i] = MG.hash(seed * 7919 + j, i);
    return (x, y) => {
      const fx = x / cx, fy = y / cy, i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
      const i1 = (i + 1) % gx, j1 = (j + 1) % gy, a = L[j * gx + i], b = L[j * gx + i1], c = L[j1 * gx + i], d = L[j1 * gx + i1];
      return a + (b - a) * su + (c - a) * sv + (a - b - c + d) * su * sv;
    };
  }
  function texture() {
    if (TEX) return TEX;
    const make = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; };
    const ground = make(), tooth = make(), gx = ground.getContext('2d'), tx = tooth.getContext('2d');
    const gi = gx.createImageData(N, N), ti = tx.createImageData(N, N);
    const m1 = lattice(256, 256, 11), m2 = lattice(64, 64, 12), t1 = lattice(1, 1, 13), t2 = lattice(2, 2, 14), t3 = lattice(4, 2, 15), t4 = lattice(16, 8, 16);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const k = (y * N + x) * 4;
      const mottle = 0.6 * m1(x, y) + 0.4 * m2(x, y);
      const th = 0.42 * t1(x, y) + 0.33 * t2(x, y) + 0.25 * t3(x, y);   // 0 = deepest pit: specks of a pixel or two
      const pit = MG.clamp((0.4 - th) / 0.12 + 0.35 * (0.45 - t4(x, y)));   // plus a soft unevenness of pressure a dozen px across
      gi.data[k] = 112; gi.data[k + 1] = 96; gi.data[k + 2] = 72;
      gi.data[k + 3] = Math.round(255 * (0.035 * (1 - mottle) + 0.05 * pit));
      ti.data[k + 3] = Math.round(255 * pit);
    }
    gx.putImageData(gi, 0, 0); tx.putImageData(ti, 0, 0);
    // fibres: short faint curls, drawn again one tile over where they cross an edge so the tile repeats seamlessly
    const r = MG.rng(77);
    gx.lineCap = 'round';
    for (let i = 0; i < 260; i++) {
      const x = r() * N, y = r() * N, a = r() * Math.PI, len = 8 + r() * 26, bend = (r() - 0.5) * 10, dark = r() < 0.7;
      gx.strokeStyle = dark ? 'rgba(120, 104, 80, 0.07)' : 'rgba(255, 255, 250, 0.35)';
      gx.lineWidth = 0.8 + r() * 0.6;
      for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) {
        const x0 = x + ox, y0 = y + oy, x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len;
        if (Math.max(x0, x1) < -2 || Math.min(x0, x1) > N + 2 || Math.max(y0, y1) < -2 || Math.min(y0, y1) > N + 2) continue;
        gx.beginPath(); gx.moveTo(x0, y0); gx.quadraticCurveTo((x0 + x1) / 2 - Math.sin(a) * bend, (y0 + y1) / 2 + Math.cos(a) * bend, x1, y1); gx.stroke();
      }
    }
    return (TEX = { ground, tooth });
  }
  let LAYERS = null;
  function layers() {
    if (LAYERS) return LAYERS;
    const make = () => { const c = document.createElement('canvas'); c.width = W(); c.height = H(); return c.getContext('2d'); };
    return (LAYERS = { lead: make(), tint: make(), paste: make(), page: make() });
  }
  /* the stage rectangle the screen shows under transform m, with a margin */
  const seen = (m) => {
    const inv = m.inverse(), pts = [[0, 0], [W(), 0], [0, H()], [W(), H()]].map(([x, y]) => [inv.a * x + inv.c * y + inv.e, inv.b * x + inv.d * y + inv.f]);
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    return [Math.min(...xs) - 4, Math.min(...ys) - 4, Math.max(...xs) - Math.min(...xs) + 8, Math.max(...ys) - Math.min(...ys) + 8];
  };
  const fillTile = (c, tile, m, alpha = 1) => {
    c.save();
    c.setTransform(m);
    c.globalAlpha = alpha;
    c.fillStyle = c.createPattern(tile, 'repeat');
    c.fillRect(...seen(m));
    c.restore();
  };

  /* onPaper(ctx, cam, t, draw, opts) — one frame on paper: the ground, then draw(pg), then the pencil layers grained by the paper's tooth and multiplied on. pg: { t (scene time), lead (graphite layer), tint (coloured-pencil layer), paste (clippings stuck on the paper, laid under both pencils: collage.js), m (stage-to-screen transform) }. opts.ground: the paper colour. */
  IB.onPaper = (ctx, cam, t, draw, o = {}) => {
    const inner = (c) => {
      const m = c.getTransform(), L = layers(), T = texture();
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = o.ground || IB.SHEET.ground;
      c.fillRect(0, 0, W(), H());
      c.restore();
      fillTile(c, T.ground, m);
      for (const l of [L.lead, L.tint, L.paste]) {
        l.setTransform(1, 0, 0, 1, 0, 0);
        l.globalAlpha = 1; l.globalCompositeOperation = 'source-over';
        l.clearRect(0, 0, W(), H());
        l.setTransform(m);
      }
      draw({ t, lead: L.lead, tint: L.tint, paste: L.paste, m });
      for (const [l, k] of [[L.tint, 0.95], [L.lead, 0.95]]) {
        l.save(); l.globalCompositeOperation = 'destination-out'; fillTile(l, T.tooth, m, k); l.restore();
      }
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(L.paste.canvas, 0, 0);   // clippings lie on the paper, under every pencil mark
      c.globalCompositeOperation = 'multiply';
      c.drawImage(L.tint.canvas, 0, 0);
      c.drawImage(L.lead.canvas, 0, 0);
      c.restore();
    };
    if (cam) IB.film(ctx, cam, inner); else inner(ctx);
  };

  /* ---------- pencils ---------- */
  const layerOf = (pg, o) => (o.layer ? pg[o.layer] : !o.color || o.color === IB.SHEET.lead ? pg.lead : pg.tint);
  /* lead(pg, pts, opts) — one pencil line through pts, drawn on as far as opts.u (0..1). IB.ink's options (w, closed, smooth, wob, seed, taper) shape it; a graphite line is 3-4 px in a wide view. The hand presses harder somewhere along it (a darker, thinner pass over a stretch picked by the seed) and overlapping lines darken. opts.color draws it with a coloured pencil instead (on the tint layer); opts.tone is its opacity. */
  IB.lead = (pg, pts, o = {}) => {
    const { w = 3.4, u = 1, seed = 1, closed = false, smooth = true, wob = 0.9, tone = 0.7, color = IB.SHEET.lead, grain = 0.6 } = o;
    if (u <= 0 || pts.length < 2) return;
    const c = layerOf(pg, o), taper = o.taper == null ? !closed : o.taper;
    c.save();
    c.globalAlpha = tone;
    IB.ink(c, pts, { w, color, closed, smooth, wob, seed, taper, grain, to: u });   // IB.ink's dry-brush dust on the edges is the graphite crumbling off the lead
    // the hand presses harder over a stretch of the line: a darker core there, so the tone moves along it
    const p0 = 0.08 + MG.hash(seed, 41) * 0.3, p1 = p0 + 0.3 + MG.hash(seed, 42) * 0.35;
    if (u > p0) { c.globalAlpha = tone * 0.6; IB.ink(c, pts, { w: w * 0.7, color, closed, smooth, wob, seed, taper: true, grain: 0, from: p0, to: Math.min(u, p1) }); }
    c.restore();
  };

  /* hatch(pg, poly, opts) — coloured pencil inside a polygon: diagonal lines `gap` px apart at `angle` (default rising to the right, as a right hand hatches), each a little bowed with its ends running a few px past or short of the edge, so the fill is lines on paper, not a flat area. opts.u (0..1) shows the first share of the lines, whole: on a drawing they stack up a few at a time. cross: a second, sparser pass across the first for a deeper tone. color, w (line width), alpha, seed. */
  IB.hatch = (pg, poly, o = {}) => {
    const { color = IB.SHEET.pencil.yellow, angle = -1.0, gap = 7, w = 4.2, alpha = 0.85, u = 1, seed = 1, cross = false, over = 3 } = o;
    if (u <= 0) return;
    const c = o.layer ? pg[o.layer] : pg.tint, passes = [[angle, gap]];
    if (cross) passes.push([angle + 1.15, gap * 1.35]);
    const spans = passes.flatMap(([a, gp]) => IB.hatchSpans(poly, a, gp).map((s) => [s, a]));
    const shown = Math.ceil(spans.length * MG.clamp(u));
    c.save();
    c.strokeStyle = color; c.lineCap = 'round';
    for (let i = 0; i < shown; i++) {
      const [[a, b], ang] = spans[i], h = (k) => MG.hash(seed * 13 + i, k) - 0.5;
      // the hand does not hold the angle exactly or reach the edge the same way each time: every line turns a little, runs a few px past or short of the edge, and one in six stops well short
      const an = ang + h(8) * 0.07, dx = Math.cos(an), dy = Math.sin(an), len = Math.hypot(b[0] - a[0], b[1] - a[1]), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      const e0 = len / 2 + over * 2 * h(1) - 1, e1 = len / 2 + over * 2 * h(2) + 1 - (h(6) > 0.33 ? (h(7) + 0.5) * len * 0.3 : 0), bow = h(3) * 3;
      const x0 = mx - dx * e0, y0 = my - dy * e0, x1 = mx + dx * e1, y1 = my + dy * e1, qx = (x0 + x1) / 2 - dy * bow, qy = (y0 + y1) / 2 + dx * bow;
      c.lineWidth = w * (0.8 + 0.35 * (h(5) + 0.5));
      // pressed at the start and lifted toward the end: the whole line light, its first part again
      c.globalAlpha = alpha * (0.55 + 0.25 * (h(4) + 0.5));
      c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(qx, qy, x1, y1); c.stroke();
      c.globalAlpha = alpha * 0.45;
      c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + qx) / 2, (y0 + qy) / 2, (x0 + 2 * qx + x1) / 4, (y0 + 2 * qy + y1) / 4); c.stroke();
    }
    c.restore();
  };

  /* ---------- handwriting ---------- */
  /* write(pg, text, x, y, opts) — a line of Korean (or numbers, English terms) handwritten in Gaegu with graphite on the lead layer, `y` its baseline. Written one character at a time from opts.at at opts.rate (IB.SHEET.rate) characters a second on twos, the character in progress wiped on from its left behind a slanted edge; or set opts.u (0..1) to show that share. Each character sits a little off the line and off upright, fixed by the seed. text may be a list of lines, `pitch` px apart, each begun 0.3 s after the one above is done. px: 56 for body (Gaegu's hangul is about 0.8 of px tall: 56 -> 45 px), 92 for a title with weight 700. align 'left' | 'center' | 'right'. color draws in coloured pencil instead. Returns the line box(es) { x0, x1, y, px, span(i, j) } so a mark can be placed under or round them: span gives the x range of characters i..j-1. */
  IB.write = (pg, text, x, y, o = {}) => {
    if (Array.isArray(text)) {
      const { pitch = (o.px || 56) * 1.32, rate = IB.SHEET.rate } = o;
      let at = o.at;
      return text.map((line, i) => {
        const box = IB.write(pg, line, x, y + i * pitch, { ...o, at, seed: (o.seed || 1) + i * 31 });
        if (at != null) at += IB.writeTime(line, rate) + 0.3;
        return box;
      });
    }
    const { px = 56, weight = 400, at = null, rate = IB.SHEET.rate, align = 'left', seed = 1, tone = 0.9, color = IB.SHEET.lead, jitter = 1, track = 0.9 } = o;
    const c = layerOf(pg, o), chars = [...text];
    c.save();
    c.font = `${weight} ${px}px Gaegu`;
    c.textBaseline = 'alphabetic';
    const at0 = [0];   // where each character starts, from the measured width of the text before it
    for (let i = 1; i <= chars.length; i++) at0.push(c.measureText(chars.slice(0, i).join('')).width * track);
    const total = at0[chars.length], x0 = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
    const box = { x0, x1: x0 + total, y, px, span: (i, j = chars.length) => [x0 + at0[i], x0 + at0[j]] };
    const k = o.u != null ? MG.clamp(o.u) * chars.length : at == null ? chars.length : IB.written(text, pg.t, at, rate);
    c.fillStyle = color;
    c.globalAlpha = tone;
    for (let i = 0; i < chars.length && i < k; i++) {
      const ch = chars[i], cx = x0 + at0[i], cw = c.measureText(ch).width;
      if (/\s/.test(ch)) continue;
      c.save();
      if (k - i < 1) {   // the character being written: wiped on from its left behind an edge slanted like a stroke
        const e = cx + (k - i) * (cw + px * 0.25) - px * 0.1;
        c.beginPath(); c.moveTo(cx - px * 0.2, y - px * 1.1); c.lineTo(e + px * 0.12, y - px * 1.1); c.lineTo(e - px * 0.12, y + px * 0.4); c.lineTo(cx - px * 0.2, y + px * 0.4); c.clip();
      }
      c.translate(cx + cw / 2, y + (MG.hash(seed, i * 2) - 0.5) * 0.05 * px * jitter);
      c.rotate((MG.hash(seed, i * 2 + 1) - 0.5) * 0.06 * jitter);
      c.fillText(ch, -cw / 2, 0);
      c.restore();
    }
    c.restore();
    return box;
  };

  /* ---------- drawings ---------- */
  /* sketch(pg, items, opts) — a drawing made of several strokes, drawn one after another inside the window opts.at..at+dur (whole when at is left out). Items, in the order a hand would draw them (outlines first, colour after, words last):
       { pts, w, closed, smooth, wob, seed, color, tone }    a pencil line (IB.lead)
       { hatch: poly, color, angle, gap, w, cross, seed }   coloured-pencil fill (IB.hatch)
       { text, x, y, px, weight, align, color }              a handwritten word (IB.write)
     The window is shared by each item's cost (a line's length; 12 px a hatch line; 60 px a character; or the item's own `cost`, to make some strokes quicker than others) with lifts between (opts.lift frames, or 2-6 by opts.seed); dur defaults to the cost at IB.SHEET.speed (IB.sketchTime). Returns the end time. */
  const cost = (it) => (it.cost != null ? it.cost : it.text != null ? IB.writeTime(it.text, 1) * 60 : it.hatch ? IB.hatchSpans(it.hatch, it.angle == null ? -1.0 : it.angle, it.gap || 7).length * 12 * (it.cross ? 2 : 1) : IB.pathLength(it.pts, it.closed));
  IB.sketchTime = (items) => { const c = items.map(cost); return c.reduce((a, b) => a + b, 0) / IB.SHEET.speed + (c.length - 1) * (4 / 24); };
  IB.sketch = (pg, items, o = {}) => {
    const costs = items.map(cost), dur = o.dur == null ? IB.sketchTime(items) : o.dur;
    const clock = o.at == null ? null : IB.strokeClock(costs, o.at, dur, { seed: o.seed || 1, lift: o.lift });
    items.forEach((it, i) => {
      const win = clock && clock[i];
      if (win && IB.twos(pg.t) < win[0]) return;
      const lin = win ? MG.clamp((IB.twos(pg.t) - win[0]) / (win[1] - win[0] || 1)) : 1;
      if (it.text != null) IB.write(pg, it.text, it.x, it.y, { ...it, at: null, u: lin });
      else if (it.hatch) IB.hatch(pg, it.hatch, { ...it, u: lin });
      else IB.lead(pg, it.pts, { ...it, u: win ? IB.strokeAt(pg.t, win) : 1 });
    });
    return clock ? clock[clock.length - 1][1] : 0;
  };

  /* ---------- emphasis ---------- */
  /* pressed(pg, text, x, y, opts) — a line written over twice, the second pass a hair to the lower right and lighter, with IB.write's options: a heading or a closing line that reads heavier in graphite without the felt-tip look of Gaegu 700. Both passes run in the same window. Returns the first pass's line box(es). */
  IB.pressed = (pg, text, x, y, o = {}) => {
    const k = (o.px || 56) / 112;
    const box = IB.write(pg, text, x, y, { tone: 0.85, ...o, weight: 400 });
    IB.write(pg, text, x + 2.5 * k, y + 1.5 * k, { ...o, weight: 400, tone: 0.6 });
    return box;
  };

  /* underline(pg, x0, x1, y, opts) — a quick line under a word, rising a hair to the right with a small hook back at its end; opts.double adds a second, shorter one under it. Coloured pencil by default (IB.SHEET.pencil.mustard, w 6). Window opts.at, opts.dur (default 0.42 s). */
  IB.underline = (pg, x0, x1, y, o = {}) => {
    const { color = IB.SHEET.pencil.mustard, w = 6, seed = 5, double = false } = o, len = x1 - x0;
    const one = (yy, a, b, s) => ({ pts: [[a, yy + 2], [a + len * 0.35, yy], [b - len * 0.05, yy - 4], [b, yy - 6], [b - 14, yy - 2]], w, color, seed: s, wob: 1.4 });
    const items = [one(y, x0 - 6, x1 + 10, seed)];
    if (double) items.push(one(y + w * 2.4, x0 + len * 0.12, x1 - len * 0.04, seed + 1));
    return IB.sketch(pg, items, { ...o, dur: o.at == null ? null : o.dur || 0.42 * items.length });
  };
  /* ring(pg, cx, cy, rx, ry, opts) — a loose loop round something: begun at the upper left, carried round a little more than once with its radius drifting, so its end overshoots its start. Coloured pencil by default (sky, w 5). Window opts.at, opts.dur (default 0.6 s). */
  IB.ring = (pg, cx, cy, rx, ry, o = {}) => {
    const { color = IB.SHEET.pencil.sky, w = 5, seed = 7, turns = 1.12, tilt = -0.06 } = o, pts = [];
    const n = 30;
    for (let i = 0; i <= n; i++) {
      const a = -2.3 + (i / n) * turns * Math.PI * 2, grow = 1 + 0.05 * (i / n) + 0.03 * Math.sin(i * 0.9 + seed);
      const x = Math.cos(a) * rx * grow, y = Math.sin(a) * ry * grow;
      pts.push([cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt)]);
    }
    return IB.sketch(pg, [{ pts, w, color, seed, wob: 1.6 }], { ...o, dur: o.at == null ? null : o.dur || 0.6 });
  };
  /* pencilArrow(pg, from, to, opts) — an arrow drawn in three strokes: the shaft (bowed by opts.bend px to its right as it travels; negative bows it left), then the two barbs. Graphite by default (w 3.6); head = barb length. Window opts.at, opts.dur (default by length). */
  IB.pencilArrow = (pg, [x0, y0], [x1, y1], o = {}) => {
    const { bend = 0, head = 26, w = 3.6, color = IB.SHEET.lead, seed = 9 } = o;
    const L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, mx = (x0 + x1) / 2 - uy * bend, my = (y0 + y1) / 2 + ux * bend;
    const shaft = [[x0, y0], [mx, my], [x1, y1]];
    const ex = x1 - mx, ey = y1 - my, el = Math.hypot(ex, ey) || 1, a = Math.atan2(ey, ex);   // the head points along the shaft's last stretch
    const barb = (s) => [[x1 - Math.cos(a + s * 0.5) * head, y1 - Math.sin(a + s * 0.5) * head], [x1 + (ex / el) * 2, y1 + (ey / el) * 2]];
    return IB.sketch(pg, [{ pts: shaft, w, color, seed }, { pts: barb(1), w, color, seed: seed + 1, smooth: false }, { pts: barb(-1), w, color, seed: seed + 2, smooth: false }], o);
  };
  /* brace(pg, x, y0, y1, opts) — a curly brace along x from y0 to y1, its point toward opts.dir ('right': the point sticks out to the right, gathering what is on its left; 'left'). opts.depth: how far the point sticks out (default 24 px). Graphite by default. Window opts.at, opts.dur. */
  IB.brace = (pg, x, y0, y1, o = {}) => {
    const { dir = 'right', depth = 24, w = 3.4, color = IB.SHEET.lead, seed = 11 } = o, s = dir === 'right' ? 1 : -1, ym = (y0 + y1) / 2, q = depth * 0.45;
    const half = (a, b) => [[x, a], [x + s * q, a + (b - a) * 0.08], [x + s * q, b - (b - a) * 0.2], [x + s * depth, b]];
    return IB.sketch(pg, [{ pts: [...half(y0, ym), ...half(y1, ym).reverse().slice(1)], w, color, seed }], o);
  };
  /* highlight(pg, x0, x1, y, opts) — a band of coloured pencil laid behind a written line (y its baseline, opts.px its size), hatched back and forth on the tint layer so the graphite stays on top. Yellow by default. Window opts.at, opts.dur (default 0.5 s). */
  IB.highlight = (pg, x0, x1, y, o = {}) => {
    const { px = 56, color = IB.SHEET.pencil.yellow, seed = 13 } = o, top = y - px * 0.72, bot = y + px * 0.16;
    const poly = [[x0 - 8, top + 4], [x1 + 6, top], [x1 + 10, bot - 2], [x0 - 4, bot + 3]];
    return IB.sketch(pg, [{ hatch: poly, color, angle: -1.25, gap: 6, w: 5, alpha: 0.7, seed, over: 6 }], { ...o, dur: o.at == null ? null : o.dur || 0.5 });
  };

  /* strike(pg, [x, y, w, h], opts) — cross something out: two quick strokes corner to corner over the box, each running a little past it (opts.one: a single stroke through its middle instead). Graphite by default, w 5. Window opts.at, opts.dur (default 0.5 s). */
  IB.strike = (pg, [x, y, w, h], o = {}) => {
    const { color = IB.SHEET.lead, lw = 5, seed = 15, one = false } = o, ox = w * 0.04, oy = h * 0.04;
    const items = one ? [{ pts: [[x - ox, y + h * 0.55], [x + w * 0.5, y + h * 0.48], [x + w + ox, y + h * 0.42]], w: lw, color, seed }]
      : [{ pts: [[x - ox, y - oy], [x + w * 0.52, y + h * 0.47], [x + w + ox, y + h + oy]], w: lw, color, seed }, { pts: [[x + w + ox * 0.5, y - oy], [x + w * 0.48, y + h * 0.53], [x - ox * 0.5, y + h + oy * 0.6]], w: lw, color, seed: seed + 1 }];
    return IB.sketch(pg, items, { ...o, dur: o.at == null ? null : o.dur || 0.5 });
  };

  /* ---------- clearing the page ---------- */
  /* erase(pg, [x, y, w, h], opts) — rub out a region of both pencil layers: an eraser goes up and down across it from left to right on twos over opts.at..at+dur (default 1 s), each pass taking most of the graphite and leaving a faint ghost (opts.keep, 0.05 of it), as a real eraser does. Draw what it rubs out before calling it and what comes after it later; after the window the whole region is rubbed. */
  IB.erase = (pg, [x, y, w, h], o = {}) => {
    const { at = null, dur = 1, keep = 0.05, size = Math.max(40, h / 3.2) } = o;
    const u = at == null ? 1 : MG.clamp((IB.twos(pg.t) - at) / dur);
    if (u <= 0) return;
    const passes = Math.max(2, Math.ceil(w / (size * 0.7))), path = [];
    for (let i = 0; i <= passes; i++) path.push([x + (i / passes) * w, i % 2 ? y + h : y]);
    for (const c of [pg.lead, pg.tint]) {
      c.save();
      c.globalCompositeOperation = 'destination-out';
      c.globalAlpha = 1 - keep;
      c.fillStyle = '#000';
      if (u >= 1) c.fillRect(x - size / 2, y - size / 2, w + size, h + size);
      else {
        // the swept band, as one shape so overlapping passes do not rub twice: the zigzag cut at u, fattened to the eraser's width
        const L = IB.pathLength(path), stop = u * L, pts = [path[0]];
        let gone = 0;
        for (let i = 1; i < path.length && gone < stop; i++) {
          const seg = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]), v = Math.min(1, (stop - gone) / seg);
          pts.push([path[i - 1][0] + (path[i][0] - path[i - 1][0]) * v, path[i - 1][1] + (path[i][1] - path[i - 1][1]) * v]);
          gone += seg;
        }
        c.strokeStyle = '#000'; c.lineWidth = size; c.lineCap = c.lineJoin = 'round';
        c.beginPath(); pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py))); c.stroke();
      }
      c.restore();
    }
  };

  /* turnPage(ctx, u, under, over, opts) — the sheet being turned away to show a fresh one: its bottom-right corner lifts and the fold sweeps up to the left as u goes 0..1 (ease it, on ones, over 0.7-1 s), the turned part showing the sheet's plain back with a soft shade along the fold and a shadow on the page below. under(ctx) and over(ctx) each paint a whole frame (an IB.onPaper call): the new sheet and the one turning away. */
  IB.turnPage = (ctx, u, under, over, o = {}) => {
    if (u <= 0) { over(ctx); return; }
    under(ctx);
    if (u >= 1) return;
    const L = layers(), pc = L.page, Wd = W(), Hd = H();
    pc.setTransform(1, 0, 0, 1, 0, 0); pc.globalAlpha = 1; pc.globalCompositeOperation = 'source-over'; pc.clearRect(0, 0, Wd, Hd);
    over(pc);
    // the fold: perpendicular to the direction from the bottom-right corner up to the left, `s` px from that corner
    const dir = o.dir || [-0.86, -0.51], dl = Math.hypot(dir[0], dir[1]), nx = dir[0] / dl, ny = dir[1] / dl;
    const reach = Math.abs(Wd * nx) + Math.abs(Hd * ny), s = u * reach * 1.1, P = [Wd + nx * s, Hd + ny * s];
    const side = (p) => (p[0] - P[0]) * nx + (p[1] - P[1]) * ny;   // < 0: lifted (the corner's side)
    const rect = [[0, 0], [Wd, 0], [Wd, Hd], [0, Hd]];
    const clip = (poly, keepLifted) => {
      const out = [];
      poly.forEach((a, i) => {
        const b = poly[(i + 1) % poly.length], sa = side(a), sb = side(b), ina = keepLifted ? sa < 0 : sa >= 0, inb = keepLifted ? sb < 0 : sb >= 0;
        if (ina) out.push(a);
        if (ina !== inb) { const v = sa / (sa - sb); out.push([a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v]); }
      });
      return out;
    };
    const path = (c, poly) => { c.beginPath(); poly.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
    const stay = clip(rect, false), flap = clip(rect, true).map((p) => { const d = side(p); return [p[0] - 2 * d * nx, p[1] - 2 * d * ny]; });
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // the old sheet where it still lies flat
    if (stay.length > 2) { ctx.save(); path(ctx, stay); ctx.clip(); ctx.drawImage(pc.canvas, 0, 0); ctx.restore(); }
    if (flap.length > 2) {
      // a soft shadow cast by the flap on what lies under it
      ctx.save(); path(ctx, flap); ctx.shadowColor = 'rgba(60, 48, 30, 0.28)'; ctx.shadowBlur = 26; ctx.shadowOffsetX = nx * 10; ctx.shadowOffsetY = ny * 10; ctx.fillStyle = IB.SHEET.back; ctx.fill(); ctx.restore();
      // the back of the sheet: plain paper, shaded toward the fold where it curls
      ctx.save(); path(ctx, flap); ctx.clip();
      ctx.fillStyle = IB.SHEET.back; ctx.fill();
      const gr = ctx.createLinearGradient(P[0], P[1], P[0] + nx * 240, P[1] + ny * 240);
      gr.addColorStop(0, 'rgba(120, 100, 70, 0.22)'); gr.addColorStop(0.35, 'rgba(255, 255, 255, 0.10)'); gr.addColorStop(1, 'rgba(120, 100, 70, 0.04)');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, Wd, Hd);
      ctx.restore();
    }
    ctx.restore();
  };
})(window);
