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

// the chase-down block: whatever the pin, at the top of the leap the solved wrist is on it, and the leap is a gravity arc (apex = sqrt(2 jump / g))
const pin = [-12.51, -3.24, -0.07], blk = IB.chaseBlock3d(0, { tall: 2.06, heading: Math.PI, pin, hand: 0 });
const wTop = IB.joints3d(IB.chaseBlock3d(blk.apex + 0.01, { tall: 2.06, heading: Math.PI, pin, hand: 0 }), { tall: 2.06 }).wrists[0];
near('chase block: wrist x on the pin', wTop[0], pin[0], 1e-6); near('chase block: wrist y on the pin', wTop[1], pin[1], 1e-6); near('chase block: wrist z on the pin', wTop[2], pin[2], 1e-6);
near('chase block: apex is the rise time of its jump', blk.apex, Math.sqrt((2 * blk.jump) / 9.81), 1e-9);
const blk0 = IB.chaseBlock3d(0, { tall: 2.06, heading: Math.PI, pin, hand: 0 });
near('chase block: at take-off the pelvis is over the take-off point', blk0.at[0], blk.takeoff[0], 1e-9);
// the layup lets the ball go where it was aimed; the rebound has the ball where it was caught
const reach = [-11.6, -2.9, -0.4], lay = IB.layup3d(0, { tall: 1.93, at: [-10.7, -0.65], heading: Math.PI, reach });
const layEnd = IB.layup3d(lay.release - 1e-6, { tall: 1.93, at: [-10.7, -0.65], heading: Math.PI, reach }).ball;
near('layup: the ball is at reach at the release', Math.hypot(layEnd[0] - reach[0], layEnd[1] - reach[1], layEnd[2] - reach[2]), 0, 1e-4);
near('layup: gone after the release', IB.layup3d(lay.release + 0.01, { tall: 1.93, at: [-10.7, -0.65], heading: Math.PI, reach }).ball === null ? 1 : 0, 1);
const catchAt = [0.3, -2.55, 0.05], reb = IB.rebound3d(0, { tall: 2, jump: 0.35, catchAt });
near('rebound: apex of a 0.35 m jump', reb.apex, Math.sqrt(0.7 / 9.81), 1e-9);
const caught = IB.rebound3d(reb.apex, { tall: 2, jump: 0.35, catchAt }).ball;
near('rebound: the ball is where it was caught', Math.hypot(caught[0] - catchAt[0], caught[1] - catchAt[1], caught[2] - catchAt[2]), 0, 1e-9);

// the toss tops out at its peak: vy² / 2g over the release; the tap puts the centre's wrist on the tip at the top of his leap
const toss = IB.toss3d(0, { over: [0, 0], heading: -Math.PI / 2, peak: 3.75 });
near('toss: the ball goes up over the circle centre', Math.hypot(toss.releaseAt[0], toss.releaseAt[2]), 0, 1e-9);
near('toss: tops out at the peak', -toss.releaseAt[1] + (toss.vy * toss.vy) / (2 * 9.81), 3.75, 1e-9);
near('toss: the ball is in his hand just before the release', Math.hypot(...[0, 1, 2].map((n) => IB.toss3d(-1e-6, { over: [0, 0], heading: -Math.PI / 2, peak: 3.75 }).ball[n] - toss.releaseAt[n])), 0, 1e-4);
const tipW = [-0.12, -3.1, -0.1], jb = IB.jumpBall3d(0, { tall: 2.08, heading: 0, tip: tipW });
const jbW = IB.joints3d(IB.jumpBall3d(jb.apex - 1e-9, { tall: 2.08, heading: 0, tip: tipW }), { tall: 2.08 }).wrists[1];
near('jump ball: wrist on the tip at the top', Math.hypot(jbW[0] - tipW[0], jbW[1] - tipW[1], jbW[2] - tipW[2]), 0, 0.02);
near('jump ball: straight up, standing where he takes off', IB.jumpBall3d(-1, { tall: 2.08, heading: 0, tip: tipW }).at[0], jb.at[0], 1e-12);

// the pass: the ball goes out along the line to its target and is gone after the release; a look behind his right shoulder turns the head as far as it goes (1.3 rad) and the eyes the rest of the way
const tgt = [2.2, -1.2, 1.2], lookAt = [-1, -1.7, -3], ps = (t) => IB.pass3d(t, { tall: 1.88, heading: 0, target: tgt, look: lookAt });
const bMid = ps(-0.11).ball, rel = ps(0).releaseAt, u1 = [rel[0] - bMid[0], rel[1] - bMid[1], rel[2] - bMid[2]], u2 = [tgt[0] - bMid[0], tgt[1] - bMid[1], tgt[2] - bMid[2]];
near('pass: the ball moves along the line to the target', Math.hypot(u1[1] * u2[2] - u1[2] * u2[1], u1[2] * u2[0] - u1[0] * u2[2], u1[0] * u2[1] - u1[1] * u2[0]), 0, 1e-9);
near('pass: the ball is at releaseAt as it goes', Math.hypot(...[0, 1, 2].map((n) => ps(-1e-7).ball[n] - rel[n])), 0, 1e-5);
near('pass: gone after the release', ps(0.01).ball === null ? 1 : 0, 1);
near('pass: the head turned as far as the neck goes', ps(-0.3).head[0], -1.3, 1e-12);
near('pass: the eyes look the rest of the way (to his right)', ps(-0.3).face.look[0], -1, 1e-12);

console.log(failed ? `${failed} failed` : 'ok');
process.exit(failed ? 1 : 0);
