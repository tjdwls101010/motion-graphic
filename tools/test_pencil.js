#!/usr/bin/env node
/* Contract of the timing and geometry of brushpen/kit/pencil.js, the lecture family's pencil-on-paper look. Run: node tools/test_pencil.js (exit 1 on failure).
   A lecture scene is a table of what is drawn when, so the numbers that turn that table into drawings must hold: a stroke speeds up briefly, runs evenly and slows at its end; a drawing's strokes share its time by length with a lift of a few frames between them and every boundary on the 2-frame grid; handwriting goes at a set number of characters a second on twos; a written line is given (characters / 7) s to be read. The expected values are worked by hand from those rules. */
global.window = global;
require('../core/motion.js');
require('../brushpen/kit/ink.js');
require('../brushpen/kit/time.js');
require('../brushpen/kit/pencil.js');
require('../brushpen/kit/props/lecture-5.js');
require('../brushpen/kit/props/pencil-charts.js');
require('../brushpen/kit/props/gap-3.js');
require('../brushpen/kit/props/gap-8.js');
require('../brushpen/kit/collage.js');
const IB = global.IB;
let failed = 0;
const round = (v) => (Array.isArray(v) ? v.map(round) : typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, round(x)])) : v);
const check = (name, got, want) => {
  if (JSON.stringify(round(got)) !== JSON.stringify(round(want))) { failed++; console.log(`FAIL ${name}: got ${JSON.stringify(round(got))}, want ${JSON.stringify(round(want))}`); }
};

// strokeEase(u, a, d): a trapezoid of speed, rising over the first a of the stroke and falling over the last d. With a = d = 0.2 the top speed is 1 / (1 - 0.1 - 0.1) = 1.25, so the first 0.2 covers 0.5 * 1.25 * 0.2 = 0.125
check('strokeEase at its start', IB.strokeEase(0, 0.2, 0.2), 0);
check('strokeEase inside the speed-up', IB.strokeEase(0.1, 0.2, 0.2), 0.03125);
check('strokeEase at the end of the speed-up', IB.strokeEase(0.2, 0.2, 0.2), 0.125);
check('strokeEase halfway, symmetric', IB.strokeEase(0.5, 0.2, 0.2), 0.5);
check('strokeEase inside the slow-down', IB.strokeEase(0.9, 0.2, 0.2), 0.96875);
check('strokeEase at its end', IB.strokeEase(1, 0.2, 0.2), 1);
check('strokeEase clamps before and after', [IB.strokeEase(-1, 0.2, 0.2), IB.strokeEase(1.5, 0.2, 0.2)], [0, 1]);
// a short speed-up and a longer slow-down (a = 0.1, d = 0.3): top speed 1 / (1 - 0.05 - 0.15) = 1.25
check('strokeEase, short start: end of the speed-up', IB.strokeEase(0.1, 0.1, 0.3), 0.0625);
check('strokeEase, short start: in the even run', IB.strokeEase(0.5, 0.1, 0.3), 0.5625);
check('strokeEase, short start: in the slow-down', IB.strokeEase(0.85, 0.1, 0.3), 0.953125);

// pathLength: the polyline's length, closed adds the way back
check('pathLength open', IB.pathLength([[0, 0], [3, 4], [3, 10]]), 11);
check('pathLength closed square', IB.pathLength([[0, 0], [10, 0], [10, 10], [0, 10]], true), 40);

// strokeClock(lens, at, dur, { lift }): 2 s = 48 frames, one 4-frame lift leaves 44 for drawing, 100 : 300 gives 11 and 33 frames; the first stroke's end is put on the 2-frame grid (11 -> 12), the lift follows, the last stroke ends exactly at at + dur
check('strokeClock splits by length with a lift between', IB.strokeClock([100, 300], 0, 2, { lift: 4 }), [[0, 12 / 24], [16 / 24, 2]]);
check('strokeClock starts at at', IB.strokeClock([100, 300], 1, 2, { lift: 4 }), [[1, 1 + 12 / 24], [1 + 16 / 24, 3]]);
// a stroke too short for its share still gets one drawing (2 frames)
check('strokeClock gives a short stroke one drawing', IB.strokeClock([10, 990], 0, 1, { lift: 2 }), [[0, 2 / 24], [4 / 24, 1]]);
check('strokeClock of one stroke is the whole window', IB.strokeClock([50], 0.5, 1), [[0.5, 1.5]]);
// the default lifts are 2, 4 or 6 frames, on the 2-frame grid
const six = IB.strokeClock([100, 100, 100, 100, 100, 100], 0, 6);
check('strokeClock default lifts are 2-6 frames', six.length === 6 && six.slice(1).every(([s], i) => [2, 4, 6].includes(Math.round(s * 24) - Math.round(six[i][1] * 24))), true);
// a crowded window (nine strokes in 2 s, the signpost) never lets the lifts eat it: lifts over 0.35 of it come down to 2 frames each (here 8 x 6 = 48 frames, the whole window, become 16), and the strokes share the 32 frames left as 16 whole drawings by length, each at least one, the remainder going to the largest fractions (867 px: 3.775 -> 4; the two 396 px: 1.724 -> 2), so every stroke is inside the window in order and the last ends at at + dur. Boundaries count from at, which need not sit on the grid
const crowd = IB.strokeClock([867, 601, 601, 252, 82, 396, 396, 270, 210], 0.2, 2, { lift: 6 });
check('strokeClock crowded: lifts shrink, drawings by length', crowd, [[0, 8], [10, 14], [16, 20], [22, 24], [26, 28], [30, 34], [36, 40], [42, 44], [46, 48]].map(([s, e]) => [0.2 + s / 24, 0.2 + e / 24]));

// strokeAt(t, [s, e], a, d): how much of a stroke shows, read on twos: a stroke from 0 to 1 s is 12 drawings; at 0.5 s it is halfway, and it holds that drawing until the next one at 7 / 12 s
check('strokeAt before its start', IB.strokeAt(-0.1, [0, 1], 0.2, 0.2), 0);
check('strokeAt halfway', IB.strokeAt(0.5, [0, 1], 0.2, 0.2), 0.5);
check('strokeAt holds the drawing for two frames', IB.strokeAt(0.54, [0, 1], 0.2, 0.2), 0.5);
check('strokeAt the next drawing', IB.strokeAt(7 / 12, [0, 1], 0.2, 0.2), 0.125 + 1.25 * (7 / 12 - 0.2));
check('strokeAt after its end', IB.strokeAt(3, [0, 1], 0.2, 0.2), 1);

// writeTime(text, rate): a character is one unit, a space half; '가나 다' is 3.5 units, 0.35 s at 10 a second
check('writeTime', IB.writeTime('가나 다', 10), 0.35);
// written(text, t, at, rate): how many characters show (a fraction is the part of the next one wiped on), on twos. At 0.25 s, 2.5 units: 가, 나 and the space are done
check('written at the start', IB.written('가나 다', 0, 0, 10), 0);
check('written through a space', IB.written('가나 다', 0.25, 0, 10), 3);
check('written holds on twos', IB.written('가나 다', 0.3, 0, 10), 3);
check('written partway into a character', IB.written('가나 다', 4 / 12, 0, 10), 3 + (10 / 3 - 2.5));
check('written whole after its time', IB.written('가나 다', 2, 0, 10), 4);

// readTime(text): (characters, not counting spaces) / 7 s
check('readTime', IB.readTime('정답 없는 질문'), 6 / 7);

// timeline(rows): [name, start, dur]; a start is seconds, '+g' (g s after the row above ends) or 'name+g' (after that row ends); starts land on the 2-frame grid
const T = IB.timeline([['a', 1, 2], ['b', '+0.5', 1], ['c', 'a+0.25', 0.5], ['d', 5.03, 1]]);
check('timeline absolute', T.a, { at: 1, dur: 2, end: 3 });
check('timeline after the row above', T.b, { at: 3.5, dur: 1, end: 4.5 });
check('timeline after a named row', T.c, { at: 3.25, dur: 0.5, end: 3.75 });
check('timeline puts a start on the grid', T.d, { at: 5, dur: 1, end: 6 });

// hatchSpans(poly, angle, gap): the pieces of parallel lines inside a polygon, the first gap / 2 in. Horizontal lines 4 apart through a 10 x 10 square sit at y = 2 and 6
check('hatchSpans in a square', IB.hatchSpans([[0, 0], [10, 0], [10, 10], [0, 10]], 0, 4), [[[0, 2], [10, 2]], [[0, 6], [10, 6]]]);
// a U shape open at the top: the line at y = 3 crosses both arms, the one at y = 9 the base
check('hatchSpans in a concave shape', IB.hatchSpans([[0, 0], [3, 0], [3, 6], [7, 6], [7, 0], [10, 0], [10, 10], [0, 10]], 0, 6), [[[0, 3], [3, 3]], [[7, 3], [10, 3]], [[0, 9], [10, 9]]]);

// swarm(xs, d): the level each dot of a dot plot stacks to, in the order given: the lowest level where no dot already placed is closer than d across. With d = 10: 0 sits at 0; 5 is too near it, so 1; 30 is clear, 0; 2 is too near 0 and 5, so 2; 100 is clear, 0
check('swarm stacks dots that would touch', IB.swarm([0, 5, 30, 2, 100], 10), [0, 1, 0, 2, 0]);
// exactly d apart is clear; a dot finds the first free level even under a taller stack beside it
check('swarm: d apart is clear, gaps fill', IB.swarm([0, 0, 0, 10, 4], 10), [0, 1, 2, 0, 3]);

// chartScale([d0, d1], [p0, p1]): data to px along one axis, straight. 0..100 % onto 460..1360 px is 9 px a percent: 50 -> 910, 86 -> 1234; a y scale runs up the page (p0 > p1): 0..20 onto 900..500 is 20 px a unit, 5 -> 800; values past the domain are not clamped (a bar to 110 % still has a place)
const sx = IB.chartScale([0, 100], [460, 1360]), sy = IB.chartScale([0, 20], [900, 500]);
check('chartScale maps a value', [sx(0), sx(50), sx(86), sx(100)], [460, 910, 1234, 1360]);
check('chartScale runs up the page', [sy(0), sy(5), sy(20)], [900, 800, 500]);
check('chartScale does not clamp', sx(110), 1450);
check('chartScale keeps its domain and range', [sx.d, sx.p], [[0, 100], [460, 1360]]);

// niceTicks([lo, hi], n): about n steps of 1, 2 or 5 x 10^k from the first multiple at or above lo to hi. 0..100 in 4: raw step 25, 25 / 10 = 2.5 is nearer 2 than 5 on the log scale (2.5 < sqrt(10) = 3.16), so 20; 0..20 in 4: raw 5 -> 5; 0..17.1 in 5: raw 3.42 > 3.16 -> 5, so 0, 5, 10, 15; 2.4..15.4 in 4: raw 3.25 -> 5, from 5
check('niceTicks 0..100', IB.niceTicks([0, 100], 4), [0, 20, 40, 60, 80, 100]);
check('niceTicks 0..20', IB.niceTicks([0, 20], 4), [0, 5, 10, 15, 20]);
check('niceTicks stops at hi', IB.niceTicks([0, 17.1], 5), [0, 5, 10, 15]);
check('niceTicks starts at the first multiple', IB.niceTicks([2.4, 15.4], 4), [5, 10, 15]);
// 0..1 in 4: raw 0.25 -> 10^-1 x 2.5 -> 0.2; steps are counted, not added, so 0.6 is 0.6 and not 0.6000000000000001
check('niceTicks below 1', IB.niceTicks([0, 1], 4), [0, 0.2, 0.4, 0.6, 0.8, 1]);

// stackSpans(values): each segment of a stacked bar from where the one before ends: 41, 37, 27 -> [0, 41], [41, 78], [78, 105]; a zero segment is empty, not dropped
check('stackSpans', IB.stackSpans([41, 37, 27]), [[0, 41], [41, 78], [78, 105]]);
check('stackSpans keeps a zero', IB.stackSpans([86, 14, 0]), [[0, 86], [86, 100], [100, 100]]);
// shareSpans(values, total): the same, scaled so the whole bar is total (100): 1, 1, 2 -> 25, 25, 50; 30, 50, 20 already make 100
check('shareSpans scales to 100', IB.shareSpans([1, 1, 2]), [[0, 25], [25, 50], [50, 100]]);
check('shareSpans of a whole', IB.shareSpans([30, 50, 20]), [[0, 30], [30, 80], [80, 100]]);
check('shareSpans to another total', IB.shareSpans([3, 1], 1), [[0, 0.75], [0.75, 1]]);

// groupLanes(centre, n, thick, gap): the centres of n bars side by side about a category's centre, each thick px with gap px between: two 32 px bars 6 apart about 500 sit 38 apart, at 481 and 519; three about 0 at -38, 0, 38; one sits on the centre
check('groupLanes of two', IB.groupLanes(500, 2, 32, 6), [481, 519]);
check('groupLanes of three', IB.groupLanes(0, 3, 32, 6), [-38, 0, 38]);
check('groupLanes of one', IB.groupLanes(200, 1, 40, 10), [200]);

// waffleCells(value, n): a share of 100 as the cells of an n x n waffle filled row by row from the bottom, [row, cells] with row 0 the bottom one: 42 is four whole rows of 10 and 2 cells of the fifth; 65 six rows and 5; a share is rounded to whole cells (37.6 -> 38); nothing for 0, every row for 100
check('waffleCells of 42', IB.waffleCells(42), [[0, 10], [1, 10], [2, 10], [3, 10], [4, 2]]);
check('waffleCells of 65 ends with half a row', IB.waffleCells(65).slice(-2), [[5, 10], [6, 5]]);
check('waffleCells rounds to whole cells', IB.waffleCells(37.6).slice(-1), [[3, 8]]);
check('waffleCells of 0 and 100', [IB.waffleCells(0).length, IB.waffleCells(100).length], [0, 10]);
check('waffleCells of a 5 x 5 waffle (a cell is 4 %)', IB.waffleCells(42, 5), [[0, 5], [1, 5], [2, 1]]);

// doublingYears(rate): years for something growing rate % a year to double, ln 2 / ln(1 + rate / 100): 17.1 % -> 0.693147 / 0.157858 = 4.390951 (the source's 'roughly every four and a half years'); 100 % doubles in a year; 0 never doubles
check('doublingYears at 17.1 %', IB.doublingYears(17.1), 4.390951);
check('doublingYears at 100 % is one year', IB.doublingYears(100), 1);
check('doublingYears at 0 % is never', IB.doublingYears(0), Infinity);

// dropEase(u): a clipping coming down onto the sheet, an ease out (1 - (1 - v)^2, v = u / 0.66) scaled to 1.06, then back to 1 over the last 0.34 by a smoothstep: halfway down (u 0.33, v 0.5) it has come 1.06 * 0.75 = 0.795; at 0.66 it is 6 % past; halfway back (u 0.83) 1.06 - 0.06 * 0.5 = 1.03; it lands on 1
check('dropEase at its start', IB.dropEase(0), 0);
check('dropEase halfway down', IB.dropEase(0.33), 0.795);
check('dropEase at its overshoot', IB.dropEase(0.66), 1.06);
check('dropEase halfway back', IB.dropEase(0.83), 1.03);
check('dropEase lands on 1 and clamps', [IB.dropEase(1), IB.dropEase(-1), IB.dropEase(2)], [1, 0, 1]);

console.log(failed ? `${failed} failed` : 'ok');
process.exit(failed ? 1 : 0);
