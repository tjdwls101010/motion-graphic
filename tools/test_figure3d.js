#!/usr/bin/env node
/* Contract of the 3-D rig in brushpen/kit/figure3d.js, which every 3-D ball-game scene stands its players on: IB.joints3d solves the skeleton (feet and hands where the pose puts them, bones their length, knees forward), IB.stride3d keeps a planted boot still while the body runs over it, IB.mix3d in-betweens two poses. Run: node tools/test_figure3d.js (exit 1 on failure).
   Expected values are worked by hand from the proportions in figure.js (IB.FIG: ankle 0.05, shin 0.255, thigh 0.265, upper arm 0.15, forearm 0.14 of the height) and the body frame (heading 0 faces +x, the left side is +z, y is down). */
global.window = global;
require('../core/motion.js');
require('../brushpen/kit/ink.js');
require('../brushpen/kit/time.js');
require('../brushpen/kit/solid.js');
require('../brushpen/kit/figure.js');
require('../brushpen/kit/figure3d.js');
const IB = global.IB;
let failed = 0;
const near = (name, got, want, tol = 1e-6) => { if (!(Math.abs(got - want) <= tol)) { failed++; console.log(`FAIL ${name}: got ${got}, want ${want}`); } };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const LOOK = { tall: 1.8 };

// standing 1.8 m: the left sole on the ground 0.018 m ahead and 0.081 m out, so the ankle is 0.09 m up (0.05 x 1.8) on the +z side
const st = IB.joints3d(IB.stand3d(1.8), LOOK);
near('stand: left ankle x', st.ankles[0][0], 0.018); near('stand: left ankle y', st.ankles[0][1], -0.09); near('stand: left ankle z', st.ankles[0][2], 0.081);
near('stand: right ankle z (the other side)', st.ankles[1][2], -0.081);
near('thigh keeps its length (0.265 x 1.8)', dist(st.hips[0], st.knees[0]), 0.477);
near('shin keeps its length (0.255 x 1.8)', dist(st.knees[0], st.ankles[0]), 0.459);
if (!(st.knees[0][0] > Math.max(st.hips[0][0], st.ankles[0][0]))) { failed++; console.log('FAIL a standing knee folds forward (+x), ahead of hip and ankle'); }

// a foot 2 m ahead is out of reach: the ankle stops a whole leg (0.52 x 1.8 = 0.936 m) from the hip, on the line toward it
const far = IB.joints3d({ ...IB.stand3d(1.8), feet: [[2, 0, 0.09], [0, 0, 0.09]] }, LOOK);
near('out of reach: ankle a whole leg from the hip', dist(far.hips[0], far.ankles[0]), 0.936, 1e-3);
near('out of reach: on the line to the target (z stays at the hip\'s)', far.ankles[0][2], 0.09, 1e-6);

// turned to face +z (heading PI/2), hips at 0.9 m so the foot is in reach: forward is +z and the left side is -x
const turned = IB.joints3d({ ...IB.stand3d(1.8), heading: Math.PI / 2, hip: 0.9, feet: [[0.3, 0, 0.1], [0, 0, 0.1]] }, LOOK);
near('heading PI/2: a foot ahead goes to +z', turned.ankles[0][2], 0.3, 1e-9); near('heading PI/2: the left foot is on -x', turned.ankles[0][0], -0.1, 1e-9);

// a hand 0.2 m down from the shoulder in the spine's frame: straight down standing; with the spine tipped 0.5 rad forward it swings back with it
const h0 = IB.joints3d({ ...IB.stand3d(1.8), hands: [[0, -0.2, 0], [0, -0.2, 0]] }, LOOK);
near('hand under the shoulder: dx', h0.wrists[0][0] - h0.shoulders[0][0], 0, 1e-9); near('hand under the shoulder: dy', h0.wrists[0][1] - h0.shoulders[0][1], 0.2, 1e-9);
const h1 = IB.joints3d({ ...IB.stand3d(1.8), lean: 0.5, hands: [[0, -0.2, 0], [0, -0.2, 0]] }, LOOK);
near('leaning 0.5: the hand goes back by 0.2 sin 0.5', h1.wrists[0][0] - h1.shoulders[0][0], -0.2 * Math.sin(0.5), 1e-9);
near('leaning 0.5: and down by 0.2 cos 0.5', h1.wrists[0][1] - h1.shoulders[0][1], 0.2 * Math.cos(0.5), 1e-9);
near('upper arm keeps its length (0.15 x 1.8)', dist(h1.shoulders[0], h1.elbows[0]), 0.27, 1e-9);
// a world target for a hand: the wrist lands on it when it is in reach
const ballAt = [0.35, -1.2, 0.1], held = IB.joints3d({ ...IB.stand3d(1.8), hands: [{ w: ballAt }, { w: ballAt }] }, LOOK);
near('a hand on a world point: x', held.wrists[0][0], 0.35, 1e-9); near('a hand on a world point: y', held.wrists[0][1], -1.2, 1e-9);

// the run: the left boot lands at ph 0 a step ahead (0.22 x 1.8 = 0.396 m) and stays there through its stance (0.3 of the cycle) while `at` carries the body 2.64 m a cycle
const RUN = { kind: 'run', tall: 1.8 };
near('run: 2.64 m a cycle (2 x 0.396 / 0.3)', IB.strideLen(RUN), 2.64, 1e-9);
[0, 0.05, 0.1, 0.15, 0.2, 0.25].forEach((ph) => {
  const p = { ...IB.stride3d(ph, RUN), at: [IB.strideLen(RUN) * ph, 0] }, j = IB.joints3d(p, LOOK);
  near(`run ph ${ph}: the planted boot has not moved`, j.ankles[0][0], 0.396, 1e-6);
});
// a sprint lands its boot further ahead (0.3 x 1.8 = 0.54 m) than the leg reaches from a jog's hips: the hips drop so the boot still lands on its mark and stays there
const SPRINT = { kind: 'run', tall: 1.8, step: 0.3, stance: 0.24 };
[0, 0.06, 0.12, 0.18].forEach((ph) => { const p = { ...IB.stride3d(ph, SPRINT), at: [IB.strideLen(SPRINT) * ph, 0] }; near(`sprint ph ${ph}: the planted boot has not moved`, IB.joints3d(p, LOOK).ankles[0][0], 0.54, 1e-6); });
// the walk's planted boot stays put too: 0.84 x 1.8 = 1.512 m a cycle, half of it on each foot
const WALK = { kind: 'walk', tall: 1.8 };
[0.1, 0.25, 0.4].forEach((ph) => { const p = { ...IB.stride3d(ph, WALK), at: [IB.strideLen(WALK) * ph, 0] }; near(`walk ph ${ph}: the planted boot has not moved`, IB.joints3d(p, LOOK).ankles[0][0], 0.378, 1e-6); });

// mix3d: numbers and arrays halfway, a word from the nearer pose
const a = { ...IB.stand3d(1.8), hand: ['relax', 'relax'] }, b = { ...a, hip: a.hip + 0.2, head: [0.4, 0], hand: ['open', 'open'] };
const m = IB.mix3d(a, b, 0.5);
near('mix: hip halfway', m.hip, a.hip + 0.1, 1e-12); near('mix: head yaw halfway', m.head[0], 0.2, 1e-12);
if (IB.mix3d(a, b, 0.4).hand[0] !== 'relax' || IB.mix3d(a, b, 0.6).hand[0] !== 'open') { failed++; console.log('FAIL mix: the hand drawing comes from the nearer pose'); }

// world: eye lifts the point the lens looks along, so [0, -eye, 0] lands on `at`
const w = IB.world({ at: [500, 400], yaw: 0.3, look: 0.1, s: 2, eye: 1.7 }), q = w([0, -1.7, 0]);
near('world eye: x', q[0], 500, 1e-9); near('world eye: y', q[1], 400, 1e-9);

if (failed) { console.log(`${failed} failed`); process.exit(1); }
console.log('ok');
