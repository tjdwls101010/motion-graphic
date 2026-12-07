/* musk-11.js — the numbers and the explaining pictures of the eleventh chapter of the "Elon Musk's endgame" lecture (lecture/musk-no-social-contract), drawn in pencil on paper: what Fordism came to mean as four small pictures (bargaining at one table, a climb from one generation to the next, one earner keeping a family, an umbrella over everyone), a social contract signed by two parties, a foundation's assets with the share it must pay out left blank, and a small school house. Each is one IB.sketch: outlines, then coloured pencil, then words. Needs ink.js, time.js and pencil.js. */
(function (g) {
  const MG = g.MG, IB = g.IB;
  const P = () => IB.SHEET.pencil;

  /* MUSK_CONTRACT — the source's section "포드에게는 타협이, 카네기에게는 도서관이 있었지만 머스크가 내놓은 사회계약은 없다": Fordism brought to mind collective bargaining, upward mobility between generations, the model of one earner keeping a family, even the welfare state (fordism, in the source's order); the Musk Foundation is among the ten largest charitable foundations in the US by endowment (rank) and routinely does not spend the 5 % of assets a 501(c)(3) foundation must (payout, law); when it gives, a recent case is Ad Astra, a school beside SpaceX in Texas designed in effect only for the staff of Musk's companies (school). */
  IB.MUSK_CONTRACT = {
    fordism: ['단체교섭', '세대 간 상향 이동', '가장 한 명이 가족 부양', '복지국가'],
    rank: '미국 10위권', law: '501(c)(3)', payout: 0.05, school: '애드 아스트라',
  };

  /* fordGain(pg, [x, y], kind, opts) — one thing Fordism came to mean as a small picture centred on [x, y], about 220 px across at opts.s = 1, hatched in opts.color (mustard): 'bargain' (two doodled heads across a table with a sheet between them), 'climb' (three steps rising to the right, a small head on the lowest and a bigger one on the top, an arrow up beside them), 'earner' (a house with one tall figure at its door and two small ones), 'welfare' (an umbrella over three small heads). Strokes: outlines, then colour. */
  IB.fordGain = (pg, [x, y], kind, o = {}) => {
    const { s = 1, color = P().mustard, seed = 1900 } = o, u = 100 * s, q = (a, b) => [x + a * u, y + b * u];
    const head = (cx, cy, r, k) => ({ pts: IB.ellipse(x + cx * u, y + cy * u, r * u, r * u, 12), closed: true, w: 3, seed: seed + k });
    const body = (cx, cy, r, k) => ({ pts: [q(cx - r * 1.4, cy + r * 3), q(cx - r * 1.2, cy + r * 1.3), q(cx + r * 1.2, cy + r * 1.3), q(cx + r * 1.4, cy + r * 3)], w: 3, seed: seed + k, cost: 40 });
    const items = [];
    if (kind === 'bargain') {
      const top = [q(-0.75, 0.2), q(0.75, 0.2), q(0.75, 0.32), q(-0.75, 0.32)], sheet = [q(-0.2, 0.04), q(0.2, 0.0), q(0.24, 0.2), q(-0.16, 0.22)];
      items.push(head(-0.95, -0.3, 0.2, 0), body(-0.95, -0.3, 0.2, 1), head(0.95, -0.3, 0.2, 2), body(0.95, -0.3, 0.2, 3),
        { pts: top, closed: true, smooth: false, w: 3.2, seed: seed + 4 }, { pts: [q(-0.6, 0.32), q(-0.6, 0.8)], w: 3, smooth: false, seed: seed + 5, cost: 20 }, { pts: [q(0.6, 0.32), q(0.6, 0.8)], w: 3, smooth: false, seed: seed + 6, cost: 20 },
        { pts: sheet, closed: true, smooth: false, w: 2.6, seed: seed + 7 }, { hatch: top, color, gap: 6, seed: seed + 8 });
    } else if (kind === 'climb') {
      const st = [q(-0.9, 0.7), q(-0.9, 0.4), q(-0.3, 0.4), q(-0.3, 0.05), q(0.3, 0.05), q(0.3, -0.3), q(0.9, -0.3), q(0.9, 0.7)];
      items.push({ pts: [...st, q(-0.9, 0.7)], closed: true, smooth: false, w: 3.2, seed }, head(-0.6, -0.02, 0.12, 1), body(-0.6, -0.02, 0.12, 9), head(0.6, -0.84, 0.16, 2), body(0.6, -0.84, 0.16, 3),
        { pts: [q(-1.15, 0.6), q(-1.15, -0.6)], w: 3.4, smooth: false, seed: seed + 4 }, { pts: [q(-1.27, -0.45), q(-1.15, -0.62), q(-1.03, -0.45)], w: 3, smooth: false, seed: seed + 5, cost: 20 },
        { hatch: st, color, gap: 8, alpha: 0.7, seed: seed + 6 });
    } else if (kind === 'earner') {
      const house = [q(-0.75, 0.75), q(-0.75, -0.05), q(-0.05, -0.65), q(0.65, -0.05), q(0.65, 0.75)], door = IB.rect(x - 0.22 * u, y + 0.3 * u, 0.3 * u, 0.45 * u);
      items.push({ pts: house, smooth: false, w: 3.2, seed }, { pts: [q(-0.85, 0.75), q(0.75, 0.75)], w: 3, smooth: false, seed: seed + 1 }, { pts: door, closed: true, smooth: false, w: 2.6, seed: seed + 2 },
        head(0.95, -0.05, 0.16, 3), body(0.95, -0.05, 0.16, 4), { pts: [q(0.95, 0.43), q(0.95, 0.75)], w: 3, smooth: false, seed: seed + 5, cost: 20 },
        head(1.22, 0.4, 0.1, 6), body(1.22, 0.4, 0.1, 9), head(1.5, 0.4, 0.1, 7), body(1.5, 0.4, 0.1, 10), { hatch: house, color, gap: 8, alpha: 0.6, seed: seed + 8 });
    } else if (kind === 'welfare') {
      const canopy = [...IB.ellipse(x, y - 0.1 * u, 0.95 * u, 0.6 * u, 16, Math.PI, Math.PI * 2), q(0.95, -0.1), q(0.63, -0.02), q(0.32, -0.1), q(0, -0.02), q(-0.32, -0.1), q(-0.63, -0.02), q(-0.95, -0.1)];
      items.push({ pts: canopy, closed: true, smooth: false, w: 3.2, seed }, { pts: [q(0, -0.7), q(0, -0.85)], w: 3, smooth: false, seed: seed + 1, cost: 10 }, { pts: [q(0, -0.05), q(0, 0.75), q(0.12, 0.85), q(0.22, 0.75)], w: 3, seed: seed + 2 },
        head(-0.55, 0.3, 0.13, 3), body(-0.55, 0.3, 0.13, 4), head(0.5, 0.3, 0.13, 5), body(0.5, 0.3, 0.13, 6),
        { hatch: canopy, color, gap: 7, seed: seed + 8 });
    }
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* contractSheet(pg, [x, y, w, h], opts) — a signed agreement: a page (top-left x, y) with opts.title written at its head (opts.px 52), four ruled lines of make-believe text, two signature lines side by side near its foot, scrawled on where opts.signed says so ([true, true]), with opts.parties written under them (0.75 of px), and a round seal between them hatched in opts.color (mustard) when both have signed. Strokes: page, title, lines, signatures, seal, colour, names. */
  IB.contractSheet = (pg, [x, y, w, h], o = {}) => {
    const { title = '', parties = ['', ''], signed = [true, true], px = 52, color = P().mustard, seed = 1940 } = o, items = [{ pts: IB.rect(x, y, w, h), closed: true, smooth: false, w: 3.4, seed }];
    if (title) items.push({ text: title, x: x + w / 2, y: y + px * 1.5, px, align: 'center', seed: seed + 1 });
    for (let i = 0; i < 4; i++) { const ly = y + px * 2.3 + i * h * 0.1; items.push({ pts: [[x + w * 0.1, ly], [x + w * (i === 3 ? 0.6 : 0.9), ly]], w: 2, tone: 0.45, smooth: false, seed: seed + 2 + i, cost: 30 }); }
    const sy = y + h * 0.78;
    [0.27, 0.73].forEach((c, k) => {
      const sx = x + w * c;
      if (signed[k]) items.push({ pts: Array.from({ length: 9 }, (_, i) => [sx - w * 0.15 + (w * 0.3 * i) / 8, sy - 10 + Math.sin(i * 1.9 + k) * 12]), w: 2.8, seed: seed + 8 + k, cost: 40 });
      items.push({ pts: [[sx - w * 0.17, sy + 12], [sx + w * 0.17, sy + 12]], w: 2, tone: 0.55, smooth: false, seed: seed + 10 + k, cost: 20 });
    });
    const seal = IB.ellipse(x + w / 2, sy - 6, w * 0.06, w * 0.06, 12);
    if (signed[0] && signed[1]) items.push({ pts: seal, closed: true, w: 2.8, seed: seed + 12 }, { hatch: seal, color, gap: 4, seed: seed + 13 });
    parties.forEach((p, k) => p && items.push({ text: p, x: x + w * (k ? 0.73 : 0.27), y: sy + 12 + px * 0.95, px: px * 0.75, align: 'center', seed: seed + 14 + k }));
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* payoutBar(pg, [x, y, w, h], share, opts) — a foundation's assets as a bar (top-left x, y), hatched in opts.color (yellow) except its last `share` (0.05), which is drawn as a dashed outline and left as paper: what it must pay out and does not; opts.label written over the blank end (opts.px 44, right-aligned to it) and opts.name under the bar's start. Strokes: the bar, its colour, the dashes, the words. */
  IB.payoutBar = (pg, [x, y, w, h], share, o = {}) => {
    const { color = P().yellow, label = '', name = '', px = 44, seed = 1960 } = o, xe = x + w * (1 - share), body = IB.rect(x, y, xe - x, h);
    const items = [{ pts: body, closed: true, smooth: false, w: 3.4, seed }, { hatch: body, color, gap: 8, seed: seed + 1 }];
    const edge = [[xe, y], [x + w, y], [x + w, y + h], [xe, y + h]];
    for (let k = 0; k < 3; k++) { const a = edge[k], b = edge[k + 1]; [0, 0.55].forEach((v, j) => items.push({ pts: [[a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v], [a[0] + (b[0] - a[0]) * (v + 0.35), a[1] + (b[1] - a[1]) * (v + 0.35)]], w: 3, smooth: false, seed: seed + 2 + k * 2 + j, cost: 14 })); }
    if (label) items.push({ text: label, x: x + w + 6, y: y - px * 0.55, px, align: 'right', seed: seed + 10 });
    if (name) items.push({ text: name, x, y: y + h + px * 1.3, px, seed: seed + 11 });
    return IB.sketch(pg, items, { seed, ...o });
  };

  /* schoolHouse(pg, [x, base], opts) — a small school standing on `base`, centred on x, opts.w wide (300): a gabled front with a round window in the gable, a door and two windows, a little bell turret on the ridge and a short fence at one side, the roof hatched in opts.color (mustard). Strokes: the walls, the roof, the openings, the turret, the fence, colour. */
  IB.schoolHouse = (pg, [x, b], o = {}) => {
    const { w = 300, color = P().mustard, seed = 1980 } = o, h = w * 0.55, top = b - h, roof = [[x - w * 0.56, top + 4], [x, top - w * 0.32], [x + w * 0.56, top + 4]];
    const items = [
      { pts: [[x - w / 2, top], [x - w / 2, b], [x + w / 2, b], [x + w / 2, top]], smooth: false, w: 3.4, seed },
      { pts: roof, smooth: false, w: 3.6, seed: seed + 1 },
      { pts: IB.ellipse(x, top - w * 0.12, w * 0.06, w * 0.06, 10), closed: true, w: 2.6, seed: seed + 2, cost: 24 },
      { pts: IB.rect(x - w * 0.08, b - h * 0.55, w * 0.16, h * 0.55), closed: true, smooth: false, w: 2.8, seed: seed + 3 },
      { pts: IB.rect(x - w * 0.38, top + h * 0.25, w * 0.18, h * 0.3), closed: true, smooth: false, w: 2.6, seed: seed + 4 },
      { pts: IB.rect(x + w * 0.2, top + h * 0.25, w * 0.18, h * 0.3), closed: true, smooth: false, w: 2.6, seed: seed + 5 },
      { pts: [[x - w * 0.05, top - w * 0.3], [x - w * 0.05, top - w * 0.44], [x + w * 0.05, top - w * 0.44], [x + w * 0.05, top - w * 0.3]], smooth: false, w: 2.6, seed: seed + 6, cost: 24 },
      { pts: [[x - w * 0.08, top - w * 0.44], [x, top - w * 0.52], [x + w * 0.08, top - w * 0.44]], smooth: false, w: 2.6, seed: seed + 7, cost: 20 },
    ];
    for (let i = 0; i < 4; i++) items.push({ pts: [[x + w * (0.56 + i * 0.1), b], [x + w * (0.56 + i * 0.1), b - h * 0.3]], w: 2.2, smooth: false, seed: seed + 8 + i, cost: 10 });
    items.push({ pts: [[x + w * 0.52, b - h * 0.22], [x + w * 0.9, b - h * 0.22]], w: 2.2, smooth: false, seed: seed + 12, cost: 16 },
      { hatch: [...roof, [x, top + 4]], color, gap: 7, seed: seed + 13 });
    return IB.sketch(pg, items, { seed, ...o });
  };
})(window);
