/* gap-10.js — the explaining pictures and the recap board of the tenth and last chapter of the AI expectations gap lecture (lecture/gap-experience-shapes), drawn in pencil on paper: where the two groups split and where they agree (a track with the two groups' dots far apart or together), workplaces where AI does much of the work or not yet, and the whole lecture on one board, each earlier chapter's chart redrawn as a small card with one line. The charts are kit/props/pencil-charts.js; the capability numbers come from IB.GAP_CAPABILITY (props/gap-2.js), the others from the source's text, as noted at IB.gapRecap. Needs ink.js, pencil.js, props/pencil-charts.js, props/gap-2.js and props/gap-9.js. */
(function (g) {
  const MG = g.MG, IB = g.IB;
  const P = () => IB.SHEET.pencil;

  /* gapRecap() — the recap board's cards, one per chapter from the second to the ninth, each { ch, head, line, kind, ... } with the numbers its small chart shows (staff first, then US adults, as in the chapters):
       2 capability: share who think AI can design, run and publish scientific research, today 25 / 24 and by 2027 90 / 38 (IB.GAP_CAPABILITY, read off the source figure)
       3 adoption: share of the tasks AI can do that will actually be done with AI by 2030, 65 / 42
       4 autonomy: share picking "AI alone" or "AI does most, the worker checks" across five tasks, staff 93-99, adults 56-66
       5 time savings: "as long or longer" 5 / 29 and "a quarter of the time or less" 59 / 26 (adults who use AI at work); 85 % of staff expect half the time or less
       6 own job: share of one's own working hours AI could do by 2030, staff 75, US workers 28 (means)
       7 unemployment: US workers who expect AI to do under half of their job expect 7-8 % unemployment in 2030, those at 80 % or more 12.2 %; staff lie on the same line
       8 GDP: the 2030 growth the median answer implies, staff 17.1 %, adults 5.4 %
       9 AI's share of building AI (staff): medians 51 / 80 / 95 %, 10-90th percentiles 28-80 / 51-95 / 80-100 (IB.GAP_AI_SHARE)
     Every number but the capability and AI-share ones is the source's text ("The AI expectations gap", Anthropic, 2026-10-16). Read when called, so gap-2.js and gap-9.js may load in any order. */
  IB.gapRecap = () => {
    const C = IB.GAP_CAPABILITY, sci = C.tasks.indexOf('과학 연구 출판');
    return [
      { ch: 2, head: '능력', line: '속도에서 갈린다', kind: 'pairs', groups: [['오늘', C.staff[0][sci], C.adults[0][sci]], ['2027', C.staff[1][sci], C.adults[1][sci]]] },
      { ch: 3, head: '확산', line: '쓰이는 몫도 갈린다', kind: 'pairs', groups: [['2030', 65, 42]] },
      { ch: 4, head: '자율성', line: '직원: AI가 거의 혼자', kind: 'ranges', staff: [93, 99], adults: [56, 66] },
      { ch: 5, head: '시간 절약', line: '직원 85%: 절반 이하', kind: 'pairs', groups: [['더 걸림', 5, 29], ['1/4 이하', 59, 26]] },
      { ch: 6, head: '내 일', line: '가장 큰 격차', kind: 'pairs', groups: [['', 75, 28]] },
      { ch: 7, head: '실업 전망', line: '같은 노출, 같은 전망', kind: 'lines', low: [7, 8], high: 12.2 },
      { ch: 8, head: '2030 GDP', line: '성장률 17.1 대 5.4', kind: 'dots', staff: 17.1, adults: 5.4 },
      { ch: 9, head: 'AI 개발 속 AI의 몫', line: '51 → 80 → 95%', kind: 'spread' },
    ];
  };

  /* splitTrack(pg, [x0, x1, y], [a, b], opts) — where two groups stand on one question: a graphite track from x0 to x1 at y with a short tick at each end, then a scribbled dot for US adults at share a of its length (sky) and one for staff at share b (mustard), staff drawn second so where they meet the mustard sits on the sky. Far apart: views split; together: they agree. opts.r (13). */
  IB.splitTrack = (pg, [x0, x1, y], [a, b], o = {}) => {
    const { r = 13, seed = 1200 } = o, X = (u) => x0 + (x1 - x0) * u;
    const dot = (x, color, s) => {
      const pts = [];
      for (let j = 0; j <= 18; j++) { const t = (j / 18) * Math.PI * 4 + MG.hash(s, 1) * 6, rr = r * (1 - 0.72 * (j / 18)); pts.push([x + Math.cos(t) * rr, y + Math.sin(t) * rr]); }
      return { pts, w: r * 0.6, wob: 0.25, taper: false, color, seed: s, cost: 34 };
    };
    return IB.sketch(pg, [
      { pts: [[x0, y], [(x0 + x1) / 2, y + 1.5], [x1, y]], w: 3, seed },
      { pts: [[x0, y - 12], [x0, y + 12]], w: 3, smooth: false, seed: seed + 1, cost: 16 },
      { pts: [[x1, y - 12], [x1, y + 12]], w: 3, smooth: false, seed: seed + 2, cost: 16 },
      dot(X(a), IB.groupColor('adults'), seed + 3),
      dot(X(b), IB.groupColor('staff'), seed + 4),
    ], { seed, ...o });
  };

  /* workplaces(pg, [x, base], opts) — a row of opts.n (4) small buildings standing on a ground line at `base`, opts.pitch (150) px apart from x: the first a lab with a model chip (IB.modelChip) in its big window, hatched in opts.color (mustard, the staff's colour: it is their lab; opts.chip 64 px) and opts.names[0] under it, the others plain offices with a question mark in their window and opts.names[1] under the middle of them (44 px): does AI do as much of the work there? About 120 px a building, 190 tall. */
  IB.workplaces = (pg, [x, b], o = {}) => {
    const { n = 4, pitch = 150, chip = 64, names = ['연구소', '다른 일터'], px = 44, seed = 1220 } = o, items = [], w = 112, h = 170;
    items.push({ pts: [[x - 30, b], [x + (n - 1) * pitch + w + 30, b + 2]], w: 3, seed });
    for (let i = 0; i < n; i++) {
      const bx = x + i * pitch, top = b - h + (i ? 30 : 0);
      items.push({ pts: [[bx, b], [bx, top], [bx + w, top], [bx + w, b]], smooth: false, w: 3.2, seed: seed + 1 + i * 6 });
      items.push({ pts: IB.rect(bx + 16, top + 22, w - 32, 70), closed: true, smooth: false, w: 2.6, seed: seed + 2 + i * 6, cost: 40 });
      items.push({ pts: [[bx + w / 2 - 14, b], [bx + w / 2 - 14, b - 40], [bx + w / 2 + 14, b - 40], [bx + w / 2 + 14, b]], smooth: false, w: 2.6, seed: seed + 3 + i * 6, cost: 24 });
      if (i) items.push({ text: '?', x: bx + w / 2, y: top + 80, px: 60, align: 'center', seed: seed + 4 + i * 6 });
    }
    items.push({ text: names[0], x: x + w / 2, y: b + px * 1.2, px, align: 'center', seed: seed + 50 });
    if (n > 1) items.push({ text: names[1], x: x + pitch + ((n - 2) * pitch + w) / 2, y: b + px * 1.2, px, align: 'center', seed: seed + 51 });
    const end = IB.sketch(pg, items, { seed, ...o });
    IB.modelChip(pg, [x + w / 2, b - h + 22 + 35], { size: chip * 0.8, color: o.color || P().mustard, ...(o.at == null ? {} : { at: o.at + (o.dur || 1) * 0.8, dur: (o.dur || 1) * 0.2 }), seed: seed + 60 });
    return end;
  };

  /* recapCard(pg, [x, y, w, h], card, opts) — one chapter as a small card on the recap board: a light graphite frame, card.head written at its top left (44 px), the chapter's chart redrawn small inside it from card's numbers (a card of IB.gapRecap: kind 'pairs' staff and adults bars side by side per group, 'ranges' two range bands, 'lines' the unemployment line, 'dots' two points on a growth axis, 'spread' the three horizons of AI's share), and card.line written at its foot (40 px). Drawn inside opts.at..at+dur: the line is written last at the usual rate (IB.writeTime), and the time before it goes 0.22 to the frame and head, the rest to the chart. Staff mustard, adults sky; numbers 30 px. */
  IB.recapCard = (pg, [x, y, w, h], card, o = {}) => {
    const { seed = 1300 + card.ch * 20 } = o, at = o.at, lineT = IB.writeTime(card.line), body = Math.max(0.8, (o.dur || 2.6) - lineT);
    const win = (a, d) => (at == null ? {} : { at: at + body * a, dur: body * d });
    const ST = IB.groupColor('staff'), AD = IB.groupColor('adults'), NUM = 30;
    IB.sketch(pg, [
      { pts: IB.rect(x, y, w, h), closed: true, smooth: false, w: 2.4, tone: 0.45, seed },
      { text: card.head, x: x + 24, y: y + 56, px: 44, seed: seed + 1 },
    ], { seed, ...win(0, 0.2) });
    const cx0 = x + 34, cx1 = x + w - 34, cy0 = y + 96, cy1 = y + h - 84, cw = win(0.22, 0.78);
    if (card.kind === 'pairs') {
      const base = cy1 - (card.groups.some((gr) => gr[0]) ? 34 : 4), sy = IB.chartScale([0, 100], [base, cy0 + 30]);
      const n = card.groups.length, slot = (cx1 - cx0) / n, items = [];
      IB.chartAxis(pg, IB.chartScale([0, 1], [cx0, cx1]), { cross: base, ticks: [], ext: 0, seed: seed + 2, ...(at == null ? {} : { at: cw.at, dur: cw.dur * 0.15 }) });
      card.groups.forEach(([name, s, a], i) => {
        const c = cx0 + slot * (i + 0.5), lanes = IB.groupLanes(c, 2, 46, 10), sub = (k) => (at == null ? {} : { at: cw.at + cw.dur * (0.15 + (0.85 * (i * 2 + k)) / (n * 2)), dur: (cw.dur * 0.85) / (n * 2) - 0.04 });
        IB.chartBar(pg, sy, [lanes[0], 0, s], { dir: 'v', thick: 46, color: ST, unit: '%', px: NUM, ...sub(0), seed: seed + 4 + i * 4 });
        IB.chartBar(pg, sy, [lanes[1], 0, a], { dir: 'v', thick: 46, color: AD, unit: '%', px: NUM, ...sub(1), seed: seed + 6 + i * 4 });
        if (name) items.push({ text: name, x: c, y: base + 32, px: NUM, align: 'center', seed: seed + 12 + i });
      });
      if (items.length) IB.sketch(pg, items, { seed: seed + 12, ...(at == null ? {} : { at: cw.at + cw.dur * 0.9, dur: cw.dur * 0.1 }) });
    } else if (card.kind === 'ranges') {
      const s = IB.chartScale([0, 100], [cx0 + 30, cx1 - 50]), mid = (cy0 + cy1) / 2 - 24;
      IB.rangeBand(pg, s, [mid - 36, card.staff[0], card.staff[1]], { color: ST, h: 30, labels: true, px: NUM, ...(at == null ? {} : { at: cw.at, dur: cw.dur * 0.4 }), seed: seed + 2 });
      IB.rangeBand(pg, s, [mid + 36, card.adults[0], card.adults[1]], { color: AD, h: 30, labels: true, px: NUM, ...(at == null ? {} : { at: cw.at + cw.dur * 0.42, dur: cw.dur * 0.4 }), seed: seed + 3 });
      IB.chartAxis(pg, s, { cross: cy1 - 34, ticks: [0, 50, 100], unit: '%', px: NUM, ...(at == null ? {} : { at: cw.at + cw.dur * 0.84, dur: cw.dur * 0.16 }), seed: seed + 4 });
    } else if (card.kind === 'lines') {
      // exposure of one's own job (0-100 %) across, expected 2030 unemployment (0-14 %) up: flat at the low answer below half, rising to the high one at 80 % and over; staff's stretch drawn over it
      const sx = IB.chartScale([0, 100], [cx0 + 10, cx1 - 70]), sy = IB.chartScale([0, 14], [cy1 - 26, cy0 + 4]), lo = (card.low[0] + card.low[1]) / 2;
      IB.chartAxis(pg, sx, { cross: cy1 - 26, ticks: [], ext: 10, ...(at == null ? {} : { at: cw.at, dur: cw.dur * 0.15 }), seed: seed + 2 });
      IB.chartAxis(pg, sy, { side: 'y', cross: sx(0), ticks: [], ext: 0, ...(at == null ? {} : { at: cw.at + cw.dur * 0.1, dur: cw.dur * 0.12 }), seed: seed + 3 });
      IB.chartLine(pg, sx, sy, [[4, lo], [50, lo], [88, card.high]], { color: AD, w: 6, dots: true, r: 7, ...(at == null ? {} : { at: cw.at + cw.dur * 0.24, dur: cw.dur * 0.4 }), seed: seed + 4 });
      IB.chartLine(pg, sx, sy, [[58, lo + 0.9], [88, card.high + 0.25]], { color: ST, w: 5, ...(at == null ? {} : { at: cw.at + cw.dur * 0.66, dur: cw.dur * 0.16 }), seed: seed + 5 });
      IB.sketch(pg, [
        { text: `${card.low[0]}–${card.low[1]}%`, x: sx(4), y: sy(lo) - 18, px: NUM, seed: seed + 6 },
        { text: `${card.high}%`, x: sx(88) + 14, y: sy(card.high) + 10, px: NUM, seed: seed + 7 },
        { text: '내 일의 노출 →', x: sx(100) + 20, y: cy1 + 10, px: NUM, align: 'right', seed: seed + 8 },
      ], { seed: seed + 6, ...(at == null ? {} : { at: cw.at + cw.dur * 0.84, dur: cw.dur * 0.16 }) });
    } else if (card.kind === 'dots') {
      const s = IB.chartScale([0, 20], [cx0 + 10, cx1 - 30]), yy = (cy0 + cy1) / 2 + 30;
      IB.chartAxis(pg, s, { cross: yy, ticks: [0, 10, 20], unit: '%', px: NUM, ...(at == null ? {} : { at: cw.at, dur: cw.dur * 0.3 }), seed: seed + 2 });
      IB.chartDots(pg, s, IB.chartScale([0, 1], [yy - 26, yy - 25]), [[card.adults, 0]], { color: AD, r: 13, ...(at == null ? {} : { at: cw.at + cw.dur * 0.34, dur: cw.dur * 0.2 }), seed: seed + 3 });
      IB.chartDots(pg, s, IB.chartScale([0, 1], [yy - 26, yy - 25]), [[card.staff, 0]], { color: ST, r: 13, ...(at == null ? {} : { at: cw.at + cw.dur * 0.56, dur: cw.dur * 0.2 }), seed: seed + 4 });
      IB.sketch(pg, [
        { text: `${card.adults}%`, x: s(card.adults), y: yy - 52, px: NUM, align: 'center', seed: seed + 5 },
        { text: `${card.staff}%`, x: s(card.staff), y: yy - 52, px: NUM, align: 'center', seed: seed + 6 },
      ], { seed: seed + 5, ...(at == null ? {} : { at: cw.at + cw.dur * 0.78, dur: cw.dur * 0.22 }) });
    } else if (card.kind === 'spread') {
      const s = IB.chartScale([0, 100], [cx0 + 10, cx1 - 10]), D = IB.GAP_AI_SHARE, rows = [cy0 + 34, (cy0 + cy1) / 2 + 17, cy1];
      IB.sketch(pg, rows.map((lane, i) => ({ text: ['오늘', '2027', '2030'][i], x: cx0 - 4, y: lane + 10, px: NUM, seed: seed + 40 + i })), { seed: seed + 40, ...(at == null ? {} : { at: cw.at, dur: cw.dur * 0.12 }) });
      rows.forEach((lane, i) => {
        IB.rangeBand(pg, s, [lane, D.p10[i], D.p90[i]], { color: ST, h: 20, alpha: 0.45, ...(at == null ? {} : { at: cw.at + cw.dur * (0.12 + i * 0.29), dur: cw.dur * 0.18 }), seed: seed + 2 + i * 3 });
        IB.sketch(pg, [
          { pts: [[s(D.median[i]), lane - 18], [s(D.median[i]), lane + 18]], w: 5, smooth: false, seed: seed + 3 + i * 3, cost: 20 },
          { text: `${D.median[i]}`, x: s(D.median[i]), y: lane - 24, px: NUM, align: 'center', seed: seed + 4 + i * 3 },
        ], { seed: seed + 3 + i * 3, ...(at == null ? {} : { at: cw.at + cw.dur * (0.31 + i * 0.29), dur: cw.dur * 0.1 }) });
      });
    }
    return IB.write(pg, card.line, x + 24, y + h - 26, { px: 40, seed: seed + 15, ...(at == null ? {} : { at: at + body }) });
  };
})(window);
