/* gap-5.js — the numbers and the explaining pictures of the fifth chapter of the AI expectations gap lecture (lecture/gap-time-savings), drawn in pencil on paper: how much faster a task goes with AI (the share answering a quarter of the time or less, half or less, the same or longer), what Anthropic saw inside its own teams after agentic tools came in, and how long a displaced worker takes to find new work. The charts are kit/props/pencil-charts.js; this file holds the numbers, read off the source, and the pictures: a clock with the hour's share of one task hatched, a finished sheet of work, a bracket over part of a bar, a page of code and a signed deal. Needs ink.js and pencil.js. */
(function (g) {
  const MG = g.MG, IB = g.IB;
  const P = () => IB.SHEET.pencil;

  /* GAP_TIME — how long a task suited to today's AI (summarising a document, drafting an email) takes with AI against without it, counting the time to check and fix the AI's work, as shares (%) of each group's answers. quarter: answering a quarter of the time or less ("about a quarter" or "a tenth or less"), read off the figure "How much time AI saves" (cf593481a29e20f0055c1f659d14f949_MD5.webp) of Anthropic's "The AI expectations gap" (2026-10-16), whose bars carry their values: Anthropic staff 59, US adults who use AI at work 26, US adults who do not 21. The rest is the source's text: staff answering half the time or less 85, the typical answer of US adults who use AI at work about half, the same time or longer 29 of those adults and 5 of staff (not given for adults who do not use AI at work). rows: the figure's three groups, top to bottom, with the IB.GROUPS colour each is drawn in. */
  IB.GAP_TIME = {
    rows: [
      { key: 'staff', name: '앤트로픽 직원', pencil: 'staff', quarter: 59, half: 85, same: 5 },
      { key: 'atWork', name: '직장에서 AI 쓰는 성인', pencil: 'regular', quarter: 26, typical: '절반', same: 29 },
      { key: 'notAtWork', name: '직장에서 안 쓰는 성인', pencil: 'adults', quarter: 21 },
    ],
  };
  /* GAP_SOSO — the "so-so" technology of Acemoglu and Restrepo (2019): just good enough to replace a worker, it displaces work without raising GDP much; a technology that does a task in a fraction of the time or cost can raise it meaningfully (the source's text). */
  IB.GAP_SOSO = { cite: '아세모글루·레스트레포(2019)' };
  /* GAP_INHOUSE — productivity inside Anthropic after agentic tools came in, from the source's text citing "How Employment is Changing at Anthropic": lines of code added by engineers tripled in the month after a coding agent was adopted; sales closed more deals with customers after adopting an AI agent; output per person rose in other teams such as legal and hiring. */
  IB.GAP_INHOUSE = { codeTimes: 3, source: '「앤트로픽에서 고용은 어떻게 바뀌고 있나」' };
  /* GAP_REEMPLOY — how long someone who loses their job to AI automation in 2030 and has to change occupation takes to find new work, in months: Anthropic staff's median 12, US adults' median in the 7-12 month bracket (the source's text; the one question where staff are a little more pessimistic). */
  IB.GAP_REEMPLOY = { staffMedian: 12, adultsBracket: [7, 12] };

  /* hourClock(pg, [x, y], opts) — a clock face centred on [x, y] (opts.r, 80): the rim, four hour ticks, the share opts.share (0..1) of the hour from twelve o'clock clockwise hatched in opts.color (yellow) with its edge drawn, and the two hands, the long one at the share's end: how much of an hour one task takes. */
  IB.hourClock = (pg, [x, y], o = {}) => {
    const { r = 80, share = 1, color = P().yellow, seed = 1000 } = o, a0 = -Math.PI / 2, a1 = a0 + share * Math.PI * 2;
    const at = (a, k) => [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k];
    const wedge = share >= 0.999 ? IB.ellipse(x, y, r - 6, r - 6, 28) : [[x, y], ...IB.ellipse(x, y, r - 6, r - 6, Math.max(4, Math.ceil(share * 28)), a0, a1)];
    const items = [{ pts: IB.ellipse(x, y, r, r, 30), closed: true, w: 3.8, seed }];
    for (let i = 0; i < 4; i++) { const a = a0 + (i * Math.PI) / 2; items.push({ pts: [at(a, 0.8), at(a, 0.96)], w: 3.4, smooth: false, seed: seed + 1 + i, cost: 16 }); }
    if (share < 0.999) items.push({ pts: [[x, y], at(a1, 0.94)], w: 2.4, tone: 0.5, smooth: false, seed: seed + 6 });
    items.push(
      { hatch: wedge, color, gap: 6, alpha: 0.75, seed: seed + 7 },
      { pts: [[x, y], at(a1, 0.72)], w: 4.2, smooth: false, seed: seed + 8, cost: 24 },
      { pts: [[x, y], at(a0 + 0.9, 0.42)], w: 4.6, smooth: false, seed: seed + 9, cost: 16 },
    );
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* doneSheet(pg, [x, y], opts) — one finished piece of work: a page centred on [x, y] (opts.w 104 x opts.h 136) with its top-right corner folded, three lines of text that are only lines, and a tick at its foot; the page hatched lightly in opts.color (yellow). */
  IB.doneSheet = (pg, [x, y], o = {}) => {
    const { w = 104, h = 136, color = P().yellow, seed = 1020 } = o, x0 = x - w / 2, y0 = y - h / 2, f = w * 0.24;
    const page = [[x0, y0], [x0 + w - f, y0], [x0 + w, y0 + f], [x0 + w, y0 + h], [x0, y0 + h]];
    const items = [
      { pts: page, closed: true, smooth: false, w: 3.2, seed },
      { pts: [[x0 + w - f, y0], [x0 + w - f, y0 + f], [x0 + w, y0 + f]], smooth: false, w: 2.6, seed: seed + 1, cost: 24 },
    ];
    [0.34, 0.5, 0.66].forEach((k, i) => items.push({ pts: [[x0 + w * 0.16, y0 + h * k], [x0 + w * (i === 2 ? 0.58 : 0.8), y0 + h * k]], w: 2.4, tone: 0.55, seed: seed + 2 + i, cost: 18 }));
    items.push(
      { hatch: page, color, gap: 8, alpha: 0.5, seed: seed + 6, cost: 30 },
      { pts: [[x0 + w * 0.56, y0 + h * 0.8], [x0 + w * 0.66, y0 + h * 0.9], [x0 + w * 0.86, y0 + h * 0.72]], smooth: false, w: 4, seed: seed + 7, cost: 20 },
    );
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* spanMark(pg, s, [y, v0, v1], opts) — a bracket over part of a horizontal bar on scale s: a line at height y from v0 to v1 with an end tick hanging down at each end (opts.drop, 16 px), and opts.label written centred over it (opts.px 40). Graphite by default (opts.color). */
  IB.spanMark = (pg, s, [y, v0, v1], o = {}) => {
    const { drop = 16, label = '', px = 40, color = IB.SHEET.lead, seed = 1040 } = o, a = s(v0), b = s(v1);
    const items = [
      { pts: [[a, y + drop], [a, y]], w: 3, smooth: false, color, seed, cost: 16 },
      { pts: [[a, y], [(a + b) / 2, y - 2], [b, y]], w: 3, color, seed: seed + 1 },
      { pts: [[b, y], [b, y + drop]], w: 3, smooth: false, color, seed: seed + 2, cost: 16 },
    ];
    if (label) items.push({ text: label, x: (a + b) / 2, y: y - 14, px, align: 'center', seed: seed + 3 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* codePage(pg, [x, y], opts) — a page of code, its top-left at [x, y] (opts.w 190 x opts.h 250): the page, '</>' written at its head (36 px), and opts.rows lines of code (3) as short indented strokes, the indents set by the seed so the block reads as code; the page hatched lightly in opts.color (sky). */
  IB.codePage = (pg, [x, y], o = {}) => {
    const { w = 190, h = 250, rows = 3, color = P().sky, seed = 1060 } = o, page = IB.rect(x, y, w, h), items = [{ pts: page, closed: true, smooth: false, w: 3.2, seed }];
    const top = y + 70, pitch = Math.min(22, (h - 90) / Math.max(1, rows));
    for (let i = 0; i < rows; i++) {
      const ind = [0, 1, 1, 2, 1, 0][(i + Math.floor(MG.hash(seed, 3) * 3)) % 6] * 18, len = (0.35 + 0.3 * MG.hash(seed + i, 5)) * (w - 40);
      items.push({ pts: [[x + 20 + ind, top + i * pitch], [x + 20 + ind + len, top + i * pitch]], w: 3, tone: 0.6, seed: seed + 2 + i, cost: 14 });
    }
    items.push({ hatch: page, color, gap: 9, alpha: 0.35, seed: seed + 60, cost: 30 }, { text: '</>', x: x + 20, y: y + 44, px: 36, seed: seed + 61 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* signedDeal(pg, [x, y], opts) — a closed deal: a contract page centred on [x, y] (about 170 x 220) with three lines of text, a signature scrawled on its line near the foot, and a round seal at its corner hatched in opts.color (mustard). */
  IB.signedDeal = (pg, [x, y], o = {}) => {
    const { color = P().mustard, seed = 1080 } = o, w = 170, h = 220, x0 = x - w / 2, y0 = y - h / 2, page = IB.rect(x0, y0, w, h);
    const sign = [[x0 + 24, y0 + h - 44], [x0 + 40, y0 + h - 66], [x0 + 50, y0 + h - 40], [x0 + 64, y0 + h - 70], [x0 + 74, y0 + h - 44], [x0 + 92, y0 + h - 56], [x0 + 112, y0 + h - 48]];
    const seal = IB.ellipse(x0 + w - 28, y0 + h - 34, 30, 30, 16);
    const items = [{ pts: page, closed: true, smooth: false, w: 3.2, seed }];
    [0.18, 0.3, 0.42].forEach((k, i) => items.push({ pts: [[x0 + 22, y0 + h * k], [x0 + w - (i === 2 ? 60 : 22), y0 + h * k]], w: 2.4, tone: 0.55, seed: seed + 1 + i, cost: 16 }));
    items.push(
      { pts: [[x0 + 18, y0 + h - 38], [x0 + w - 70, y0 + h - 38]], w: 2.4, seed: seed + 5, cost: 18 },
      { pts: sign, w: 3, wob: 0.4, seed: seed + 6 },
      { pts: seal, closed: true, w: 3, seed: seed + 7 },
      { hatch: seal, color, gap: 5, cross: true, seed: seed + 8, cost: 30 },
    );
    return IB.sketch(pg, items, { seed, ...o });
  };
})(window);
