#!/usr/bin/env node
/* Contract of IB.jetFrame, IB.flarePath and IB.hoseCurve in brushpen/kit/props/jets.js, which the jet scenes use to put a fighter in the sky and to drop its flares. Run: node tools/test_jets.js (exit 1 on failure).
   jetFrame(pos, att) maps a point of the fighter's own body (metres: x to the nose, y down, z to the right wing) to world metres (IB.world's axes: y down): the body is banked (bank > 0 drops the right wing), then pitched (pitch > 0 raises the nose), then turned to its heading (yaw > 0 swings the nose from +x toward +z), then moved to pos. Expected values are worked by hand from those three turns.
   flarePath(p0, v0, t, opts) is a flare thrown at p0 with velocity v0 (world m/s) under drag that kills its speed relative to the still air with time constant tau and gravity g: v(t) = v0 e^(-t/tau) + g tau (1 - e^(-t/tau)) down, so x(t) = p0 + v0 tau (1 - e^(-t/tau)) + g tau (t - tau (1 - e^(-t/tau))) down.
   hoseCurve(a, b, sag, u) is the refuelling hose from the tanker's drum at a to the basket at b: a quadratic Bezier whose control point is 2 sag below the chord's middle, so the hose's middle (u 0.5) hangs sag metres (y down) under the chord. */
global.window = global;
require('../core/motion.js');
require('../brushpen/kit/ink.js');
require('../brushpen/kit/solid.js');
require('../brushpen/kit/marks.js');
require('../brushpen/kit/props/jets.js');
const IB = global.IB;
let failed = 0;
const near = (name, got, want, tol = 1e-6) => { if (!(Math.abs(got - want) <= tol)) { failed++; console.log(`FAIL ${name}: got ${got}, want ${want}`); } };
const near3 = (name, got, want, tol) => [0, 1, 2].forEach((i) => near(`${name}[${i}]`, got[i], want[i], tol));
const PI = Math.PI;

// level, no heading: the body is the world, moved to pos
near3('level: nose', IB.jetFrame([10, -100, 5], {})([2, 0, 0]), [12, -100, 5]);
// bank 90° right: the right wingtip (0, 0, 6) points straight down (+y)
near3('bank 90: right wingtip', IB.jetFrame([0, 0, 0], { bank: PI / 2 })([0, 0, 6]), [0, 6, 0]);
// bank 90° right: the canopy (0, -1, 0) now faces +z, the inside of a right turn
near3('bank 90: canopy', IB.jetFrame([0, 0, 0], { bank: PI / 2 })([0, -1, 0]), [0, 0, 1]);
// pitch 30° up: the nose 8 m out goes to (8 cos 30, -8 sin 30, 0)
near3('pitch 30: nose', IB.jetFrame([0, 0, 0], { pitch: PI / 6 })([8, 0, 0]), [8 * Math.cos(PI / 6), -4, 0]);
// heading 90°: the nose points along +z
near3('yaw 90: nose', IB.jetFrame([0, 0, 0], { yaw: PI / 2 })([8, 0, 0]), [0, 0, 8]);
// all three in order: bank 90 right sends the right wingtip (0, 0, 6) to (0, 6, 0); pitch 90 up turns that to (6, 0, 0) (x' = x cos + y sin, y' = -x sin + y cos); heading 90 turns it to (0, 0, 6)
near3('bank 90, pitch 90, yaw 90: right wingtip', IB.jetFrame([0, 0, 0], { bank: PI / 2, pitch: PI / 2, yaw: PI / 2 })([0, 0, 6]), [0, 0, 6]);

// a flare dropped from a jet doing 100 m/s along x, tau 0.5 s: after 0.5 s, k = 0.5 (1 - 1/e) = 0.316060; x = 31.6060, y = 9.81 · 0.5 · (0.5 - 0.316060) = 0.902225
near3('flare after 0.5 s', IB.flarePath([0, 0, 0], [100, 0, 0], 0.5, { tau: 0.5 }), [31.6060279, 0.9022250, 0], 1e-5);
// long after, it has stopped dead in the air (x -> v0 tau = 50 m) and falls at g tau = 4.905 m/s: at t = 10 s, y = 4.905 (10 - 0.5 (1 - e^-20)) = 46.5975 m
near3('flare after 10 s', IB.flarePath([0, 0, 0], [100, 0, 0], 10, { tau: 0.5 }), [50, 46.5975, 0], 1e-4);
// thrown sideways and down from p0 with no drag time to act: at t = 0 it is at p0
near3('flare at t = 0', IB.flarePath([3, -200, 7], [80, 20, -15], 0, { tau: 0.6 }), [3, -200, 7]);
// default tau is 0.6 s: a 50 m/s throw goes 50 · 0.6 (1 - e^-1) = 18.9636 m in 0.6 s
near('flare default tau', IB.flarePath([0, 0, 0], [50, 0, 0], 0.6)[0], 18.963617, 1e-5);

// the hose: from the drum at the origin to a basket 20 m back and 6 m down, sagging 2 m: its middle is the chord's middle (-10, 3, 0) plus 2 m down
near3('hose middle', IB.hoseCurve([0, 0, 0], [-20, 6, 0], 2, 0.5), [-10, 5, 0]);
// a quarter of the way: control point (-10, 7, 0); 0.5625 a + 0.375 c + 0.0625 b = (-3.75 - 1.25, 2.625 + 0.375, 0)
near3('hose quarter', IB.hoseCurve([0, 0, 0], [-20, 6, 0], 2, 0.25), [-5, 3, 0]);
// the ends are the drum and the basket, whatever the sag
near3('hose ends: drum', IB.hoseCurve([1, 2, 3], [-20, 6, 4], 5, 0), [1, 2, 3]);
near3('hose ends: basket', IB.hoseCurve([1, 2, 3], [-20, 6, 4], 5, 1), [-20, 6, 4]);

console.log(failed ? `${failed} failed` : 'ok');
process.exit(failed ? 1 : 0);
