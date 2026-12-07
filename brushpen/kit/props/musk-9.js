/* musk-9.js — the explaining pictures of the ninth chapter of the "Elon Musk's endgame" lecture (lecture/musk-mind-virus), drawn in pencil on paper: a tank rolling toward its flag, sand poured onto its tracks from a scoop, the risk-factor page of a prospectus with its first item ringed, two layers of ground (the law on top, what people believe underneath), a computer monitor with a virus on its screen, a head with a thought bubble, a network of people and machines with viruses travelling its links, a grain silo sealed shut, a stack of pound coins, a slider that turns something up or down, a post on a social feed, a brick wall and a newspaper page. The virus itself is musk-8's IB.muskVirus. No logos. Needs ink.js, time.js, pencil.js, props/lecture-1.js, props/musk-1.js and props/musk-8.js. */
(function (g) {
  const MG = g.MG, IB = g.IB;
  const P = () => IB.SHEET.pencil;
  const arc = (cx, cy, rx, ry, a0, a1, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
  const sub = (o, a, b) => (o.at == null ? {} : { at: o.at + o.dur * a, dur: o.dur * (b - a) });

  /* muskTank(pg, [x, base], opts) — a tank seen from the side, its tracks standing on `base` and centred on x, about 460 x 240 px at opts.s = 1, facing right: the track loop with five road wheels in it, the hull over it, the turret with its gun pointing ahead, a hatch; the hull and turret hatched in opts.color (mustard, light). Strokes: tracks, wheels, hull, turret, gun, colour. */
  IB.muskTank = (pg, [x, base], o = {}) => {
    const { s = 1, color = P().mustard, seed = 2300 } = o, u = 100 * s, q = (a, b) => [x + a * u, base + b * u];
    const track = [q(-1.67, -0.6), q(1.67, -0.6), ...arc(x + 1.67 * u, base - 0.3 * u, 0.3 * u, 0.3 * u, -Math.PI / 2, Math.PI / 2, 6).slice(1), q(-1.67, 0), ...arc(x - 1.67 * u, base - 0.3 * u, 0.3 * u, 0.3 * u, Math.PI / 2, Math.PI * 1.5, 6).slice(1, -1)];
    const hull = [q(-2.05, -0.62), q(-1.85, -1.0), q(1.7, -1.0), q(2.1, -0.62)];
    const turret = [q(-0.9, -1.0), q(-0.75, -1.5), q(0.55, -1.5), q(0.8, -1.0)];
    const items = [{ pts: [...track], closed: true, w: 3.6, seed }];
    for (let i = 0; i < 5; i++) items.push({ pts: IB.ellipse(x + (-1.35 + i * 0.68) * u, base - 0.3 * u, 0.2 * u, 0.2 * u, 10), closed: true, w: 2.8, seed: seed + 1 + i, cost: 30 });
    items.push({ pts: hull, closed: true, smooth: false, w: 3.6, seed: seed + 6 }, { pts: turret, closed: true, smooth: false, w: 3.4, seed: seed + 7 },
      { pts: [q(0.7, -1.3), q(2.3, -1.38)], w: 5, seed: seed + 8 }, { pts: [q(-0.4, -1.5), q(-0.35, -1.62), q(0.05, -1.62), q(0.1, -1.5)], w: 2.8, seed: seed + 9, cost: 16 },
      { hatch: hull, color, gap: 8, alpha: 0.55, seed: seed + 10 }, { hatch: turret, color, gap: 8, alpha: 0.55, seed: seed + 11 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskSand(pg, [x, y], opts) — sand poured from a scoop held up at [x, y] (its lip), tipped toward the lower right: the scoop's outline and handle, the scoop hatched in opts.color (yellow), then three thin wavering streaks falling opts.fall px (180) and widening, and the small heap they make, outlined and hatched in the same colour. */
  IB.muskSand = (pg, [x, y], o = {}) => {
    const { fall = 180, color = P().yellow, seed = 2340 } = o;
    const scoop = [[x - 120, y - 70], [x - 10, y - 20], [x + 6, y + 4], [x - 40, y + 30], [x - 140, y - 30]];
    const items = [{ pts: scoop, closed: true, smooth: false, w: 3.2, seed }, { pts: [[x - 140, y - 30], [x - 220, y - 70]], w: 4, seed: seed + 1, cost: 20 }, { hatch: scoop, color, gap: 6, seed: seed + 2 }];
    [-1, 0, 1].forEach((k, i) => items.push({ pts: Array.from({ length: 7 }, (_, j) => { const v = j / 6; return [x + 10 + v * 20 + k * (4 + v * 16) + Math.sin(j * 2.1 + k) * 3, y + 8 + v * fall]; }), w: 1.8, tone: 0.75, seed: seed + 3 + i, cost: fall * 0.4 }));
    const heap = [[x - 50, y + fall + 30], ...arc(x + 30, y + fall + 30, 80, 36, Math.PI, Math.PI * 2, 8).slice(1, -1), [x + 110, y + fall + 30]];
    items.push({ pts: heap, closed: true, w: 2.8, seed: seed + 8 }, { hatch: heap, color, gap: 5, seed: seed + 9 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskProspectus(pg, [x, y, w, h], opts) — a page of a prospectus, its top-left at [x, y]: the sheet with a folded top-right corner, opts.title written across its head (opts.px 44), then opts.items numbered lines ('1. ...', written at 0.8 px) for the first and scribbled lines for the rest (opts.rows, 5), the first line ringed in opts.ring (mustard). */
  IB.muskProspectus = (pg, [x, y, w, h], o = {}) => {
    const { title = '', first = '', rows = 5, px = 44, ring = P().mustard, seed = 2380 } = o, c = w * 0.14;
    const items = [
      { pts: [[x, y], [x + w - c, y], [x + w, y + c], [x + w, y + h], [x, y + h]], closed: true, smooth: false, w: 3.4, seed },
      { pts: [[x + w - c, y], [x + w - c, y + c], [x + w, y + c]], w: 2.4, smooth: false, seed: seed + 1, cost: 20 },
    ];
    if (title) items.push({ text: title, x: x + w * 0.08, y: y + px * 1.5, px, seed: seed + 2 });
    const y0 = y + px * 2.9, pitch = (h - px * 3.4) / rows;
    if (first) items.push({ text: first, x: x + w * 0.08, y: y0, px: px * 0.8, seed: seed + 3 });
    for (let i = first ? 1 : 0; i < rows; i++) {
      const ly = y0 + i * pitch - px * 0.2, l1 = x + w * (0.08 + 0.12), l2 = x + w * (i % 2 ? 0.74 : 0.86), q = [];
      for (let k = 0; k <= 8; k++) q.push([l1 + ((l2 - l1) * k) / 8, ly + (k % 2 ? -4 : 3)]);
      items.push({ text: `${i + 1}.`, x: x + w * 0.08, y: ly + px * 0.25, px: px * 0.8, seed: seed + 10 + i }, { pts: q, w: 2.4, seed: seed + 20 + i, cost: 30 });
    }
    if (first && ring) items.push({ pts: arc(x + w * 0.46, y0 - px * 0.28, w * 0.46, px * 0.62, Math.PI * 1.08, Math.PI * 3.2, 18), w: 5, color: ring, seed: seed + 40, cost: 60 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskStrata(pg, [x, y, w, h], opts) — the ground cut open: two layers in a box w x h, its top-left at [x, y], the upper opts.split (0.42) of it the surface layer (its top a gently rolling line), the lower the deeper layer, the boundary a wavy line, the upper hatched in opts.top (yellow), the lower in opts.bottom (lavender? mint by default), with small stones in the lower. Strokes: surface, boundary, sides and floor, stones, colour. */
  IB.muskStrata = (pg, [x, y, w, h], o = {}) => {
    const { split = 0.42, top = P().yellow, bottom = P().mint, seed = 2420 } = o, n = 12;
    const wave = (yy, amp, k) => Array.from({ length: n + 1 }, (_, i) => [x + (w * i) / n, yy + Math.sin(i * 0.9 + k) * amp]);
    const surf = wave(y, 6, seed), mid = wave(y + h * split, 10, seed + 2);
    const items = [{ pts: surf, w: 3.6, seed }, { pts: mid, w: 3.2, seed: seed + 1 }, { pts: [[x, y], [x, y + h], [x + w, y + h], [x + w, y]], w: 3, smooth: false, seed: seed + 2 }];
    for (let i = 0; i < 6; i++) { const sx = x + w * (0.1 + 0.15 * i + MG.hash(seed, i) * 0.06), sy = y + h * (split + 0.2 + MG.hash(seed + 1, i) * 0.6); items.push({ pts: IB.ellipse(sx, sy, 12 + MG.hash(seed + 2, i) * 8, 8, 8), closed: true, w: 2.4, seed: seed + 10 + i, cost: 10 }); }
    items.push({ hatch: [...surf, ...mid.slice().reverse()], color: top, gap: 8, alpha: 0.6, seed: seed + 20 }, { hatch: [...mid, [x + w, y + h], [x, y + h]], color: bottom, gap: 9, alpha: 0.5, seed: seed + 21 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskMonitor(pg, [x, y], opts) — an old desktop computer, its screen centred on [x, y], about 300 x 290 px at opts.s = 1: the screen's bezel, the stand and the keyboard, and on the screen a virus (IB.muskVirus's drawing, hatched in opts.color, mint) with a warning triangle by it. */
  IB.muskMonitor = (pg, [x, y], o = {}) => {
    const { s = 1, color = P().mint, seed = 2460 } = o, u = 100 * s;
    const bez = IB.rect(x - 1.5 * u, y - 1.05 * u, 3 * u, 2.1 * u), scr = IB.rect(x - 1.3 * u, y - 0.88 * u, 2.6 * u, 1.72 * u);
    const items = [{ pts: bez, closed: true, smooth: false, w: 3.6, seed }, { pts: scr, closed: true, smooth: false, w: 2.6, seed: seed + 1 },
      { pts: [[x - 0.3 * u, y + 1.05 * u], [x - 0.4 * u, y + 1.4 * u], [x + 0.4 * u, y + 1.4 * u], [x + 0.3 * u, y + 1.05 * u]], w: 3, smooth: false, seed: seed + 2, cost: 30 },
      { pts: IB.rect(x - 1.4 * u, y + 1.5 * u, 2.8 * u, 0.34 * u), closed: true, smooth: false, w: 3, seed: seed + 3 }];
    for (let i = 0; i < 9; i++) items.push({ pts: [[x - 1.25 * u + i * 0.31 * u, y + 1.62 * u], [x - 1.1 * u + i * 0.31 * u, y + 1.62 * u]], w: 3, seed: seed + 4 + i, cost: 4 });
    const tri = [[x + 0.75 * u, y - 0.55 * u], [x + 1.08 * u, y + 0.05 * u], [x + 0.42 * u, y + 0.05 * u]];
    items.push({ pts: tri, closed: true, smooth: false, w: 3, seed: seed + 20, cost: 20 }, { pts: [[x + 0.75 * u, y - 0.38 * u], [x + 0.75 * u, y - 0.14 * u]], w: 3.4, seed: seed + 21, cost: 8 }, { pts: IB.ellipse(x + 0.75 * u, y - 0.05 * u, 2.5, 2.5, 5), closed: true, w: 3.4, seed: seed + 22, cost: 4 });
    IB.sketch(pg, items, { seed, ...sub(o, 0, 0.62) });
    return IB.muskVirus(pg, [x - 0.35 * u, y], { r: 0.42 * u, color, seed: seed + 30, ...sub(o, 0.62, 1) });
  };

  /* muskThinker(pg, [x, y], opts) — a doodled head and shoulders (IB.doodleFace, `y` the head's centre, opts.r 50) with a thought bubble rising from it to the upper right (three small circles, then a cloud about 4 r across) and, in the cloud, a virus (hatched in opts.color, mint) — a belief caught like an infection. opts.shirt hatches the shirt. */
  IB.muskThinker = (pg, [x, y], o = {}) => {
    const { r = 50, color = P().mint, shirt = null, seed = 2500 } = o, dur = o.dur || 2, w = { ...o, dur };
    IB.doodleFace(pg, [x, y], { r, mood: 'calm', look: 0.5, shirt, seed, ...sub(w, 0, 0.45) });
    const cx = x + r * 2.6, cy = y - r * 2.3, cloud = Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2, k = 1 + 0.12 * Math.abs(Math.sin(a * 4)); return [cx + Math.cos(a) * r * 2 * k, cy + Math.sin(a) * r * 1.3 * k]; });
    const items = [[x + r * 0.9, y - r * 1.05, 0.12], [x + r * 1.25, y - r * 1.45, 0.17]].map(([a, b, k], i) => ({ pts: IB.ellipse(a, b, r * k, r * k, 8), closed: true, w: 2.6, seed: seed + 10 + i, cost: 10 }));
    items.push({ pts: cloud, closed: true, w: 3, seed: seed + 12 });
    IB.sketch(pg, items, { seed: seed + 10, ...sub(w, 0.45, 0.75) });
    return IB.muskVirus(pg, [cx, cy], { r: r * 0.6, color, seed: seed + 20, ...sub(w, 0.75, 1) });
  };

  /* muskNetwork(pg, nodes, links, opts) — a network of people and machines: nodes = [[x, y, kind], ...] with kind 'person' (a small doodled head on shoulders, r 26) or 'machine' (a small chip with pins, 56 across); links = [[i, j], ...] drawn as graphite lines between node edges. opts.viruses = [[link, share], ...] puts a small virus (r 14, hatched in opts.color, mint) on that link at that share of its length, drawn last. Strokes: the links, then the nodes, then the viruses. */
  IB.muskNetwork = (pg, nodes, links, o = {}) => {
    const { viruses = [], color = P().mint, seed = 2540 } = o, items = [];
    links.forEach(([i, j], k) => { const [ax, ay] = nodes[i], [bx, by] = nodes[j], d = Math.hypot(bx - ax, by - ay), m = 34 / d; items.push({ pts: [[ax + (bx - ax) * m, ay + (by - ay) * m], [bx - (bx - ax) * m, by - (by - ay) * m]], w: 2.4, tone: 0.8, smooth: false, seed: seed + k, cost: d * 0.4 }); });
    nodes.forEach(([nx, ny, kind], k) => {
      const sd = seed + 100 + k * 6;
      if (kind === 'machine') {
        const h = 26, c = 8, body = [[nx - h + c, ny - h], [nx + h - c, ny - h], [nx + h, ny - h + c], [nx + h, ny + h - c], [nx + h - c, ny + h], [nx - h + c, ny + h], [nx - h, ny + h - c], [nx - h, ny - h + c]];
        items.push({ pts: body, closed: true, smooth: false, w: 3, seed: sd, cost: 50 }, { pts: [[nx - h, ny - 8], [nx - h - 9, ny - 8], [nx - h - 9, ny + 8], [nx - h, ny + 8]], smooth: false, w: 2.4, seed: sd + 1, cost: 10 }, { pts: [[nx + h, ny - 8], [nx + h + 9, ny - 8], [nx + h + 9, ny + 8], [nx + h, ny + 8]], smooth: false, w: 2.4, seed: sd + 2, cost: 10 }, { hatch: body, color: IB.SHEET.lead, alpha: 0.35, gap: 6, seed: sd + 3, cost: 20 });
      } else {
        items.push({ pts: IB.ellipse(nx, ny - 8, 17, 18, 10), closed: true, w: 3, seed: sd, cost: 40 }, { pts: [[nx - 28, ny + 30], [nx - 22, ny + 16], [nx - 8, ny + 12], [nx + 8, ny + 12], [nx + 22, ny + 16], [nx + 28, ny + 30]], w: 3, seed: sd + 1, cost: 30 });
      }
    });
    const share = viruses.length ? 0.8 : 1, w = { ...o, dur: o.dur || IB.sketchTime(items) / share };
    IB.sketch(pg, items, { seed, ...sub(w, 0, share) });
    viruses.forEach(([k, at], i) => { const [i0, j0] = links[k], [ax, ay] = nodes[i0], [bx, by] = nodes[j0], d = (1 - share) / viruses.length; IB.muskVirus(pg, [ax + (bx - ax) * at, ay + (by - ay) * at], { r: 14, color, seed: seed + 300 + i * 50, ...sub(w, share + i * d, share + (i + 1) * d) }); });
    return o.at == null ? 0 : o.at + w.dur;
  };

  /* muskSilo(pg, [x, base], opts) — a grain silo standing on `base`, centred on x, opts.w (220) wide and opts.h (420) tall: the cylinder with a domed cap and a few hoops, and with opts.sealed a padlock hung on a hasp at its door and the door's outline; hatched in opts.color (none). */
  IB.muskSilo = (pg, [x, base], o = {}) => {
    const { w = 220, h = 420, sealed = true, color = null, seed = 2600 } = o, r = w / 2, top = base - h;
    const body = [[x - r, base], [x - r, top + r * 0.6], ...arc(x, top + r * 0.6, r, r * 0.6, Math.PI, Math.PI * 2, 10).slice(1), [x + r, base]];
    const items = [{ pts: body, w: 3.6, smooth: false, seed }, { pts: [[x - r - 10, base], [x + r + 10, base]], w: 3, seed: seed + 1, cost: 20 }];
    [0.3, 0.5, 0.7].forEach((v, i) => items.push({ pts: arc(x, top + h * v, r, 12, 0, Math.PI, 8), w: 2.2, tone: 0.7, seed: seed + 2 + i, cost: 30 }));
    if (sealed) {
      const dx = x - r * 0.3, dy = base - h * 0.24;
      items.push({ pts: IB.rect(dx - 34, dy - 70, 68, 120), closed: true, smooth: false, w: 3, seed: seed + 6 },
        { pts: arc(dx + 34, dy - 8, 12, 15, Math.PI, Math.PI * 2, 6), w: 3, seed: seed + 7, cost: 10 }, { pts: IB.rect(dx + 22, dy - 8, 26, 22), closed: true, smooth: false, w: 3, seed: seed + 8, cost: 12 },
        { hatch: IB.rect(dx + 22, dy - 8, 26, 22), color: IB.SHEET.lead, alpha: 0.7, gap: 4, seed: seed + 9, cost: 10 });
    }
    if (color) items.push({ hatch: [...body], color, gap: 9, alpha: 0.45, seed: seed + 12 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskCoins(pg, [x, base], opts) — a short stack of coins standing on `base`, centred on x, opts.n (4) of them, each an ellipse 120 x 36 with its rim, the top one stamped with opts.mark ('£'); hatched in opts.color (mustard). */
  IB.muskCoins = (pg, [x, base], o = {}) => {
    const { n = 4, mark = '£', color = P().mustard, seed = 2640 } = o, items = [];
    for (let i = 0; i < n; i++) {
      const cy = base - 18 - i * 22, dx = (MG.hash(seed, i) - 0.5) * 12;
      const rim = [...arc(x + dx, cy, 60, 18, 0, Math.PI, 8), ...arc(x + dx, cy + 14, 60, 18, Math.PI, 0, 8)];
      items.push({ pts: rim, closed: true, w: 2.8, seed: seed + i * 3, cost: 50 }, { hatch: rim, color, gap: 5, seed: seed + i * 3 + 1, cost: 15 });
    }
    const ty = base - 18 - (n - 1) * 22, tx = x + (MG.hash(seed, n - 1) - 0.5) * 12;
    items.push({ pts: IB.ellipse(tx, ty, 60, 18, 16), closed: true, w: 3, seed: seed + 60, cost: 40 }, { text: mark, x: tx, y: ty + 10, px: 30, align: 'center', seed: seed + 61 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskSlider(pg, [x0, x1, y], value, opts) — a control that turns something up or down: a groove from x0 to x1 at y with '−' written under its left end and '+' under its right (opts.px 44), and a knob (a rounded block hatched in opts.color, mustard) at the share `value` (0..1) of it. */
  IB.muskSlider = (pg, [x0, x1, y], value, o = {}) => {
    const { px = 44, color = P().mustard, seed = 2680 } = o, kx = x0 + (x1 - x0) * value, knob = IB.rect(kx - 22, y - 34, 44, 68);
    const items = [{ pts: [[x0, y - 6], [x1, y - 6], [x1, y + 6], [x0, y + 6]], closed: true, smooth: false, w: 3, seed },
      { text: '−', x: x0, y: y + px * 1.5, px, align: 'center', seed: seed + 1 }, { text: '+', x: x1, y: y + px * 1.5, px, align: 'center', seed: seed + 2 },
      { pts: knob, closed: true, smooth: false, w: 3.4, seed: seed + 3 }, { hatch: knob, color, gap: 5, seed: seed + 4 }];
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskSocialPost(pg, [x, y, w, h], opts) — a post on a social feed, its top-left at [x, y]: a rounded card, a round avatar at its upper left with opts.name written beside it (opts.px 40), then opts.text (a list of lines, written at opts.px) or opts.lines scribbled lines, and a small heart and a repost mark along its foot; the card hatched lightly in opts.color (none). No logo. */
  IB.muskSocialPost = (pg, [x, y, w, h], o = {}) => {
    const { name = '', text = null, lines = 2, px = 40, color = null, seed = 2720 } = o, k = 18;
    const card = [[x + k, y], [x + w - k, y], [x + w, y + k], [x + w, y + h - k], [x + w - k, y + h], [x + k, y + h], [x, y + h - k], [x, y + k]];
    const items = [{ pts: card, closed: true, smooth: false, w: 3.2, seed }, { pts: IB.ellipse(x + 44, y + 44, 22, 22, 10), closed: true, w: 2.8, seed: seed + 1, cost: 20 }];
    if (name) items.push({ text: name, x: x + 80, y: y + 44 + px * 0.34, px, seed: seed + 2 });
    if (text) text.forEach((t, i) => items.push({ text: t, x: x + 30, y: y + 96 + px * 0.5 + i * px * 1.3, px, seed: seed + 3 + i }));
    else for (let i = 0; i < lines; i++) { const ly = y + 100 + i * 34, l1 = x + w * (i === lines - 1 ? 0.6 : 0.88), q = []; for (let j = 0; j <= 8; j++) q.push([x + 30 + ((l1 - x - 30) * j) / 8, ly + (j % 2 ? -4 : 3)]); items.push({ pts: q, w: 2.4, seed: seed + 3 + i, cost: 30 }); }
    const fy = y + h - 26, hx = x + 46;
    items.push({ pts: [[hx, fy + 9], [hx - 12, fy - 2], [hx - 8, fy - 9], [hx, fy - 4], [hx + 8, fy - 9], [hx + 12, fy - 2], [hx, fy + 9]], w: 2.4, smooth: false, seed: seed + 20, cost: 12 },
      { pts: [[hx + 60, fy + 4], [hx + 60, fy - 6], [hx + 84, fy - 6]], w: 2.4, smooth: false, seed: seed + 21, cost: 10 }, { pts: [[hx + 96, fy - 4], [hx + 96, fy + 6], [hx + 72, fy + 6]], w: 2.4, smooth: false, seed: seed + 22, cost: 10 });
    if (color) items.push({ hatch: card, color, gap: 9, alpha: 0.35, seed: seed + 30 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskWall(pg, [x, base, w, h], opts) — a wall of bricks standing on `base` from x, w x h: its outline, the courses (rows 60 px tall) and the joints offset every other course, hatched in opts.color (mustard, light). Something that stands in the way. */
  IB.muskWall = (pg, [x, base, w, h], o = {}) => {
    const { color = P().mustard, seed = 2760 } = o, top = base - h, rows = Math.max(2, Math.round(h / 60)), rh = h / rows, items = [{ pts: IB.rect(x, top, w, h), closed: true, smooth: false, w: 3.4, seed }];
    for (let r = 1; r < rows; r++) items.push({ pts: [[x, top + r * rh], [x + w, top + r * rh + 1]], w: 2.4, smooth: false, seed: seed + r, cost: w * 0.25 });
    for (let r = 0; r < rows; r++) for (let c = (r % 2 ? 60 : 120); c < w - 20; c += 120) items.push({ pts: [[x + c, top + r * rh + 3], [x + c, top + (r + 1) * rh - 3]], w: 2.2, smooth: false, seed: seed + 20 + r * 10 + c, cost: 4 });
    items.push({ hatch: IB.rect(x, top, w, h), color, gap: 9, alpha: 0.45, seed: seed + 90 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* muskPaper(pg, [x, y, w, h], opts) — a newspaper page, its top-left at [x, y]: the page, a thick rule under the masthead, opts.head written as the headline (a list of lines, opts.px 40), then three columns of scribbled text under it, the first with a small picture box. No masthead name. */
  IB.muskPaper = (pg, [x, y, w, h], o = {}) => {
    const { head = [], px = 40, seed = 2800 } = o, items = [{ pts: IB.rect(x, y, w, h), closed: true, smooth: false, w: 3.2, seed }, { pts: [[x + 20, y + 50], [x + w - 20, y + 52]], w: 5, smooth: false, seed: seed + 1, cost: 30 }];
    head.forEach((t, i) => items.push({ text: t, x: x + 24, y: y + 70 + px * 0.9 + i * px * 1.2, px, seed: seed + 2 + i }));
    const cy = y + 90 + head.length * px * 1.2 + 20, cw = (w - 60) / 3;
    items.push({ pts: IB.rect(x + 20, cy, cw - 10, 70), closed: true, smooth: false, w: 2.4, seed: seed + 10, cost: 30 });
    for (let c = 0; c < 3; c++) for (let r = c ? 0 : 3; r < 6 && cy + r * 26 < y + h - 20; r++) { const lx = x + 20 + c * (cw + 10), ly = cy + 8 + r * 26; items.push({ pts: [[lx, ly], [lx + cw - 16 - (r % 3 === 2 ? 30 : 0), ly + 1]], w: 2, tone: 0.6, smooth: false, seed: seed + 20 + c * 10 + r, cost: 8 }); }
    return IB.sketch(pg, items, { seed, ...o });
  };
})(window);
