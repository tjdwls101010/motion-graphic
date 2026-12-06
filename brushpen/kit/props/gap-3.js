/* gap-3.js — the numbers and the explaining pictures of the third chapter of the AI expectations gap lecture (lecture/gap-adoption-barriers), drawn in pencil on paper: of the tasks AI will be able to do, how many each group thinks will really be done with AI by 2030, what US adults think will hold it back at work, and how those who use AI at work regularly rank the two biggest obstacles otherwise. The charts are kit/props/pencil-charts.js; this file holds the numbers, read off the source, and three pictures: a funnel from the tasks AI can do to the tasks it is used for, a waffle of a hundred cells for a share, and the ballot the obstacles were picked on. Needs ink.js and pencil.js. */
(function (g) {
  const MG = g.MG, IB = g.IB;
  const P = () => IB.SHEET.pencil;

  /* GAP_DIFFUSION — of the work tasks AI will be able to do, the share (%) each group expects to be actually done with AI by 2030: US adults 42, Anthropic staff 65 (the source's text, section "Diffusion"; no figure). Keys are IB.GROUPS'. */
  IB.GAP_DIFFUSION = { staff: 65, adults: 42, year: 2030 };

  /* GAP_BARRIERS — the share (%) of US adults naming each obstacle among the three biggest to AI at work in 2030 (pick up to three of nine; staff were not asked), largest first, then 'none of these will be a real obstacle'. Read off the figure "What will hold AI back at work" (4335c54870af6e2b2bb778171b935639_MD5.webp) of Anthropic's "The AI expectations gap" (2026-10-16), whose bars carry their values; the text gives the same ten. Names shortened for a 46 px label: customers prefer dealing with a person, data privacy and security concerns, AI isn't reliable or accurate enough, laws / regulations / liability, workers resisting or refusing to use it, employers reluctant to cut jobs, cost and effort of setting it up, managers and workers don't trust it, government limits / bans / taxes. */
  IB.GAP_BARRIERS = {
    rows: [
      ['고객은 사람을 원한다', 41],
      ['데이터 프라이버시·보안', 37],
      ['AI가 덜 믿을 만하다', 27],
      ['법·규제·법적 책임', 27],
      ['노동자의 저항·거부', 26],
      ['감원을 꺼리는 고용주', 22],
      ['도입 비용과 노력', 21],
      ['관리자·노동자의 불신', 19],
      ['정부의 제한·금지·과세', 16],
    ],
    none: ['장애가 되지 않는다', 6],
    picks: 3,
  };

  /* GAP_BARRIERS_REGULAR — the two biggest obstacles as ranked by US adults who use AI at work regularly against the rest of the US adults (% naming each among their top three): privacy 42 against 37, customers wanting a person 37 against 42 (the source's text, after the figure). */
  IB.GAP_BARRIERS_REGULAR = {
    rows: [['고객은 사람을 원한다', { rest: 42, regular: 37 }], ['프라이버시·보안', { rest: 37, regular: 42 }]],
  };

  /* ---------- a waffle of a hundred cells ---------- */
  /* waffleCells(value, n) — a share of 100 as the cells of an n x n waffle filled row by row from the bottom, left to right: [[row, cells], ...] with row 0 the bottom one, the last row possibly part-filled. The share is rounded to whole cells (each 100 / n² %). Pure; contract: tools/test_pencil.js. */
  IB.waffleCells = (value, n = 10) => {
    let left = Math.round((value / 100) * n * n);
    const out = [];
    for (let r = 0; left > 0 && r < n; r++) { const c = Math.min(n, left); out.push([r, c]); left -= c; }
    return out;
  };

  /* waffle(pg, [x, y, cell], opts) — the empty grid of a waffle chart: an n x n (opts.n, 10) grid of `cell` px squares with its top-left corner at x, y, in three strokes: the outline, then the inner lines across as one quick back-and-forth stroke (its turns run along the outline's sides) and the lines down the same way, lighter (tone 0.45), so each cell stands for 1 % of what the grid is. Fill it with IB.waffleFill. */
  IB.waffle = (pg, [x, y, cell], o = {}) => {
    const { n = 10, seed = 1000 } = o, s = n * cell, across = [], down = [];
    for (let i = 1; i < n; i++) { const a = [x + 2, y + i * cell], b = [x + s - 2, y + i * cell]; across.push(...(i % 2 ? [a, b] : [b, a])); }
    for (let i = 1; i < n; i++) { const a = [x + i * cell, y + 2], b = [x + i * cell, y + s - 2]; down.push(...(i % 2 ? [a, b] : [b, a])); }
    const items = [
      { pts: IB.rect(x, y, s, s), closed: true, smooth: false, w: 3.2, wob: 0.5, seed },
      { pts: across, w: 2, tone: 0.45, wob: 0.5, smooth: false, seed: seed + 1 },
      { pts: down, w: 2, tone: 0.45, wob: 0.5, smooth: false, seed: seed + 2 },
    ];
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* waffleFill(pg, [x, y, cell], value, opts) — hatch `value` % of an IB.waffle with the same corner and cell (opts.n as it), a row at a time from the bottom left (IB.waffleCells), in opts.color (sky) with opts.gap (5.5) and opts.alpha (0.9): the share is seen to fill up the grid. */
  IB.waffleFill = (pg, [x, y, cell], value, o = {}) => {
    const { n = 10, color = P().sky, gap = 5.5, alpha = 0.9, seed = 1040 } = o, s = n * cell;
    const items = IB.waffleCells(value, n).map(([r, c], i) => ({ hatch: IB.rect(x + 3, y + s - (r + 1) * cell + 3, c * cell - 6, cell - 6), color, gap, alpha, w: 4, seed: seed + i, cost: 20 + c * 6 }));
    return items.length ? IB.sketch(pg, items, { seed, lift: 2, ...o }) : 0;
  };

  /* ---------- the funnel from what AI can do to what it is used for ---------- */
  // a small task card: its outline and two lines of make-believe writing
  const card = (x, y, w, h, seed, tilt = 0) => {
    const rot = ([px, py]) => [x + (px - x) * Math.cos(tilt) - (py - y) * Math.sin(tilt), y + (px - x) * Math.sin(tilt) + (py - y) * Math.cos(tilt)];
    return [
      { pts: IB.rect(x - w / 2, y - h / 2, w, h).map(rot), closed: true, smooth: false, w: 3, wob: 0.5, seed, cost: 2 * (w + h) * 0.6 },
      { pts: [[x - w * 0.32, y - h * 0.12], [x + w * 0.3, y - h * 0.14]].map(rot), w: 2.4, tone: 0.7, seed: seed + 1, cost: w * 0.3 },
      { pts: [[x - w * 0.32, y + h * 0.18], [x + w * 0.1, y + h * 0.17]].map(rot), w: 2.4, tone: 0.7, seed: seed + 2, cost: w * 0.2 },
    ];
  };
  /* adoptFunnel(pg, [x, y], opts) — tasks AI can do going through a funnel into the tasks it is used for, lying on its side across about 1340 px from x (y its middle): six task cards heaped on the left, a funnel narrowing from a 300 px mouth (with its rim) to a short spout, an arrow out, and three cards on the right hatched in opts.color (yellow), the ones that came through. opts.words: [under the heap, over the funnel's neck, under the cards that came through] (48 px; leave one out with null). */
  IB.adoptFunnel = (pg, [x, y], o = {}) => {
    const { color = P().yellow, words = ['할 수 있는 과제', '시간과 시행착오', '실제로 쓰인 과제'], seed = 1080 } = o, cw = 110, ch = 72, items = [];
    // the heap: two columns of three, a little askew
    [[0, -98, -0.05], [120, -112, 0.06], [-6, -12, 0.04], [116, -4, -0.05], [4, 76, -0.03], [122, 92, 0.05]].forEach(([dx, dy, a], i) => items.push(...card(x + 60 + dx, y + dy, cw, ch, seed + i * 3, a)));
    // the funnel: its mouth's rim, the two walls narrowing to the neck and on along the spout
    const m = x + 330, n = m + 430, sp = n + 150, R = 160, N = 38;
    items.push(
      { pts: IB.ellipse(m, y, 28, R, 18), closed: true, w: 3.2, wob: 0.5, seed: seed + 30 },
      { pts: [[m, y - R], [m + 150, y - R * 0.62], [m + 300, y - N * 1.5], [n, y - N], [sp, y - N]], w: 3.4, wob: 0.5, seed: seed + 31 },
      { pts: [[m, y + R], [m + 150, y + R * 0.62], [m + 300, y + N * 1.5], [n, y + N], [sp, y + N]], w: 3.4, wob: 0.5, seed: seed + 32 },
      { pts: [[sp + 30, y], [sp + 120, y - 2]], w: 3.4, seed: seed + 33, cost: 60 },
      { pts: [[sp + 98, y - 16], [sp + 122, y - 2], [sp + 98, y + 13]], smooth: false, w: 3.2, seed: seed + 34, cost: 30 },
    );
    // what came through: three cards, hatched
    const out = [[sp + 250, y - 56, 0.04], [sp + 250 + 8, y + 40, -0.05], [sp + 250 + 128, y - 8, 0.05]];
    out.forEach(([cx, cy, a], i) => items.push(...card(cx, cy, cw, ch, seed + 40 + i * 3, a)));
    out.forEach(([cx, cy], i) => items.push({ hatch: IB.rect(cx - cw / 2 + 5, cy - ch / 2 + 5, cw - 10, ch - 10), color, gap: 6, alpha: 0.85, seed: seed + 60 + i, cost: 30 }));
    if (words[0]) items.push({ text: words[0], x: x + 120, y: y + 210, px: 48, align: 'center', seed: seed + 70 });
    if (words[1]) items.push({ text: words[1], x: (m + sp) / 2 + 40, y: y - R + 20, px: 48, align: 'center', seed: seed + 71 });
    if (words[2]) items.push({ text: words[2], x: sp + 314, y: y + 210, px: 48, align: 'center', seed: seed + 72 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* ---------- the ballot ---------- */
  /* ballot(pg, [x, y, w, h], opts) — the card the obstacles were picked on: its outline with a folded top-right corner, a line of make-believe heading, and opts.rows (9) rows of a check box and a line of make-believe writing (each its own length, by the seed). opts.marks: the rows (0-based) ticked, drawn after the card in opts.color (graphite), each tick 0.6 of the window's share; opts.only 'card' or 'marks' draws just that part, so a scene can tick the boxes in a later beat. */
  IB.ballot = (pg, [x, y, w, h], o = {}) => {
    const { rows = 9, marks = [], color = IB.SHEET.lead, only = null, seed = 1120 } = o, f = 44, items = [], box = 34, top = y + 120, pitch = (h - 150) / rows;
    if (only !== 'marks') {
      items.push(
        { pts: [[x, y], [x + w - f, y], [x + w, y + f], [x + w, y + h], [x, y + h]], closed: true, smooth: false, w: 3.2, wob: 0.5, seed },
        { pts: [[x + w - f, y], [x + w - f + 4, y + f - 2], [x + w, y + f]], smooth: false, w: 2.6, seed: seed + 1, cost: 40 },
        { pts: [[x + 40, y + 62], [x + w * 0.62, y + 58]], w: 4, seed: seed + 2, cost: 80 },
      );
      for (let i = 0; i < rows; i++) {
        const by = top + i * pitch, len = (0.42 + 0.36 * MG.hash(seed, i)) * (w - 140);
        items.push({ pts: IB.rect(x + 40, by, box, box), closed: true, smooth: false, w: 2.8, seed: seed + 10 + i, cost: 40 });
        items.push({ pts: [[x + 100, by + box * 0.55], [x + 100 + len, by + box * 0.5]], w: 2.4, tone: 0.7, seed: seed + 30 + i, cost: len * 0.35 });
      }
    }
    if (only !== 'card') marks.forEach((r, i) => { const bx = x + 40, by = top + r * pitch; items.push({ pts: [[bx + 4, by + 16], [bx + 15, by + 31], [bx + 44, by - 14]], smooth: false, w: 4.4, color, seed: seed + 50 + i, cost: 50 }); });
    return IB.sketch(pg, items, { seed, ...o });
  };
})(window);
