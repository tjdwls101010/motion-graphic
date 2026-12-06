/* gap-2.js — the numbers and the explaining picture of the second chapter of the AI expectations gap lecture (lecture/gap-capability-pace), drawn in pencil on paper: when the two groups asked think AI will do eight tasks as well as a skilled professional (today, by 2027, by 2030), how many think it never will, and how the answer rises with how often people use AI. The charts are kit/props/pencil-charts.js; this file holds the numbers, read off the source, and a picture of the eight tasks running from a routine email to a Nobel-level discovery. Needs ink.js and pencil.js. */
(function (g) {
  const IB = g.IB;
  const P = () => IB.SHEET.pencil;

  /* GAP_CAPABILITY — the share (%) of each group saying AI can do the task as well as a skilled professional, already today, by 2027 and by 2030; the eight tasks from the easiest to the hardest, in the source's order. Read off the figure "What AI can do today, and by 2027 and 2030" (1b7e465c840797706ae210a5075c9d91_MD5.webp) of Anthropic's "The AI expectations gap" (2026-10-16), whose bars carry their values; the text's 25 / 24 (science today), 90 / 38 (science by 2027) and 91 / 39 (Nobel by 2030) agree with it. Each group's shares only grow from one horizon to the next. */
  IB.GAP_CAPABILITY = {
    tasks: ['이메일', '장부 정리', '세금 신고', '계약서', '소프트웨어', '과학 연구 출판', '온라인 사업', '노벨상급 발견'],
    horizons: ['오늘', '2027', '2030'],
    staff: [[86, 58, 60, 52, 40, 25, 13, 4], [100, 99, 98, 96, 94, 90, 79, 58], [100, 100, 100, 99, 99, 98, 96, 91]],
    adults: [[53, 41, 37, 34, 24, 24, 19, 12], [65, 56, 54, 50, 38, 38, 32, 22], [75, 71, 70, 67, 58, 57, 52, 39]],
  };
  /* GAP_NEVER — the share (%) answering that AI will *never* do a task: US adults 19-40 depending on the task, staff at most 2 (the source's text; the figure does not show it). */
  IB.GAP_NEVER = { adults: [19, 40], staff: 2 };
  /* GAP_USAGE — the share (%) expecting AI to do at least seven of the eight tasks by 2030, by how much they use AI: never used an AI tool 28, all US adults 41, those who use AI at work regularly (about a fifth of respondents) 56, Anthropic staff 96 (the source's text). Keys are IB.GROUPS'. */
  IB.GAP_USAGE = { rows: [['never', 28], ['adults', 41], ['regular', 56], ['staff', 96]], regularShare: '약 1/5' };

  /* taskSpan(pg, [x0, x1, y], opts) — the eight tasks as one span from easy to hard: an envelope at x0 and a medal on its ribbon at x1, a long graphite arrow between them at height y with six small rungs for the tasks in between, and the words opts.ends (['이메일', '노벨상급 발견'], 48 px) under the two pictures and opts.over over the arrow's middle (52 px). The medal is hatched in opts.color (mustard). About 300 px tall. */
  IB.taskSpan = (pg, [x0, x1, y], o = {}) => {
    const { ends = ['이메일', '노벨상급 발견'], over = '', color = P().mustard, seed = 960 } = o;
    // the envelope: a 150 x 100 box centred on x0, its flap folded down to the middle
    const ew = 150, eh = 100, env = IB.rect(x0 - ew / 2, y - eh / 2, ew, eh);
    // the medal: a disc of radius 54 hung from a ribbon V above it
    const mr = 54, my = y + 20, disc = IB.ellipse(x1, my, mr, mr, 18), inner = IB.ellipse(x1, my, mr * 0.62, mr * 0.62, 14);
    const ribbon = [[x1 - 46, y - 110], [x1 - 18, my - mr + 4], [x1 + 18, my - mr + 4], [x1 + 46, y - 110], [x1 + 18, y - 110], [x1, my - mr - 18], [x1 - 18, y - 110]];
    const a0 = x0 + ew / 2 + 40, a1 = x1 - mr - 50;
    const star = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? 9 : 21; return [x1 + Math.cos(a) * rr, my + Math.sin(a) * rr]; });
    const items = [
      { pts: env, closed: true, smooth: false, w: 3.2, seed },
      { pts: [[x0 - ew / 2 + 4, y - eh / 2 + 4], [x0, y + 6], [x0 + ew / 2 - 4, y - eh / 2 + 4]], smooth: false, w: 3, seed: seed + 1 },
      { pts: [[a0, y + 2], [(a0 + a1) / 2, y - 3], [a1, y]], w: 3.4, seed: seed + 2 },
      { pts: [[a1 - 22, y - 14], [a1 + 2, y], [a1 - 22, y + 13]], smooth: false, w: 3.2, seed: seed + 3, cost: 30 },
    ];
    for (let i = 1; i <= 6; i++) { const x = a0 + ((a1 - a0 - 30) * i) / 7; items.push({ pts: [[x, y - 12], [x, y + 12]], w: 3, smooth: false, seed: seed + 10 + i, cost: 20 }); }
    items.push(
      { pts: ribbon, closed: true, smooth: false, w: 3, seed: seed + 20 },
      { pts: disc, closed: true, w: 3.4, seed: seed + 21 },
      { pts: inner, closed: true, w: 2.6, seed: seed + 22 },
      { pts: star, closed: true, smooth: false, w: 2.8, seed: seed + 23, cost: 40 },
      { hatch: disc, color, gap: 6, seed: seed + 24 },
      { hatch: ribbon, color: P().sky, gap: 6, alpha: 0.7, seed: seed + 25, cost: 40 },
    );
    if (ends[0]) items.push({ text: ends[0], x: x0, y: y + eh / 2 + 70, px: 48, align: 'center', seed: seed + 30 });
    if (ends[1]) items.push({ text: ends[1], x: x1, y: my + mr + 70, px: 48, align: 'center', seed: seed + 31 });
    if (over) items.push({ text: over, x: (a0 + a1) / 2, y: y - 40, px: 52, align: 'center', seed: seed + 32 });
    return IB.sketch(pg, items, { seed, ...o });
  };
})(window);
