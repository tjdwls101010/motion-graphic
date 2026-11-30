#!/usr/bin/env node
/* Contract of the basketball's physics in 3-D (brushpen/kit/props/court3d.js: IB.ballAim3d, IB.ballFlight3d) and of the dribble that puts it in a hand and on the floor (brushpen/kit/cast/hoops3d.js: IB.dribble3d). Run: node tools/test_court3d.js (exit 1 on failure).
   Expected values are worked by hand: metres, y down, gravity 9.81 m/s², the ball's centre 0.12 m up when it touches the floor. */
global.window = global;
require('../core/motion.js');
require('../brushpen/kit/ink.js');
require('../brushpen/kit/time.js');
require('../brushpen/kit/solid.js');
require('../brushpen/kit/figure.js');
require('../brushpen/kit/figure3d.js');
require('../brushpen/kit/props/sports.js');
require('../brushpen/kit/props/court3d.js');
require('../brushpen/kit/cast/hoops3d.js');
const IB = global.IB;
let failed = 0;
const near = (name, got, want, tol = 1e-6) => { if (!(Math.abs(got - want) <= tol)) { failed++; console.log(`FAIL ${name}: got ${got}, want ${want}`); } };

// aim: from [0, -1, 0] to [3, -3, 4] in 1 s: vx 3, vz 4, vy = -2 - 9.81 / 2 = -6.905 (up)
const v = IB.ballAim3d([0, -1, 0], [3, -3, 4], 1);
near('aim vx', v[0], 3); near('aim vy', v[1], -6.905); near('aim vz', v[2], 4);
// and the flight it starts lands where it was aimed, when it was aimed
const at1 = IB.ballFlight3d({ p: [0, -1, 0], v }, 1).p;
near('aimed flight: x at T', at1[0], 3, 1e-9); near('aimed flight: y at T', at1[1], -3, 1e-9); near('aimed flight: z at T', at1[2], 4, 1e-9);

// no floor: 0.5 s from [0, -2, 0] at [3, 0, 4] m/s: 2.5 m across the floor along (0.6, 0.8), and down 9.81 x 0.125 = 1.22625
const f = IB.ballFlight3d({ p: [0, -2, 0], v: [3, 0, 4] }, 0.5);
near('flight x', f.p[0], 1.5); near('flight z', f.p[2], 2.0); near('flight y', f.p[1], -2 + 1.22625);
near('flight vy', f.v[1], 4.905); near('flight vx kept', f.v[0], 3);

// dropped from 1 m over its landing height (centre at y -1.12), e 0.5: lands at sqrt(2 / 9.81) = 0.45152 s at 4.4294 m/s, leaves at 2.2147 m/s, tops out 0.25 m up 0.22576 s later
const tTop = Math.sqrt(2 / 9.81) + (0.5 * Math.sqrt(2 * 9.81)) / 9.81;
const b = IB.ballFlight3d({ p: [0, -1.12, 0], v: [0, 0, 0], floor: true, e: 0.5 }, tTop);
near('bounce: top of the rebound is 0.25 m over the floor contact', b.p[1], -0.12 - 0.25, 1e-9); near('bounce: one bounce', b.bounces, 1); near('bounce: still at the top', b.v[1], 0, 1e-9);
const land = IB.ballFlight3d({ p: [0, -1.12, 0], v: [0, 0, 0], floor: true, e: 0.5 }, Math.sqrt(2 / 9.81) + 1e-9);
near('bounce: on the floor the centre is 0.12 m up', land.p[1], -0.12, 1e-6);

// the dribble: a player at the origin facing +x, right hand; ball 0.42 m ahead and 0.3 m out to his right (-z)
const pose = IB.stand3d(2);
const d0 = IB.dribble3d(pose, 0, { tall: 2, top: 0.95 }), dF = IB.dribble3d(pose, 0.45, { tall: 2, top: 0.95 });
near('dribble: ball ahead', d0.ball[0], 0.42); near('dribble: ball on the right (-z)', d0.ball[2], -0.3);
near('dribble: at ph 0 the ball is at the top', d0.ball[1], -0.95);
near('dribble: at ph 0.45 it touches the floor', dF.ball[1], -0.12, 1e-9);
near('dribble: at ph 0 the right wrist is 0.17 m over the ball (palm on top)', d0.hands[1].w[1] - d0.ball[1], -0.17, 1e-9);
near('dribble: the left hand is the pose\'s own', d0.hands[0][1], pose.hands[0][1]);
const dEnd = IB.dribble3d(pose, 0.999999, { tall: 2, top: 0.95 });
near('dribble: one bounce brings it back to the top', dEnd.ball[1], -0.95, 1e-4);

console.log(failed ? `${failed} failed` : 'ok');
process.exit(failed ? 1 : 0);
