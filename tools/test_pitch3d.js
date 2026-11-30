#!/usr/bin/env node
/* Contract of the 3-D football ground in brushpen/kit/props/pitch3d.js that the 3-D soccer scenes stand on: IB.lens3d puts a camera at a point and aims it, IB.aim3d and IB.ballPath fly the ball in metres under 9.81 m/s² with its bounces, IB.rollAxis turns it the way it rolls. Run: node tools/test_pitch3d.js (exit 1 on failure).
   The expected values are worked by hand: the lens from the camera's own frame (depth along the line of sight, screen offsets across it, scaled by F / depth), the ball from y = y0 + vy t + g t²/2 (y down) and the bounce rule v' = -e v. */
global.window = global;
require('../core/motion.js');
require('../brushpen/kit/ink.js');
require('../brushpen/kit/solid.js');
require('../brushpen/kit/props/sports.js');
require('../brushpen/kit/props/pitch3d.js');
const IB = global.IB;
let failed = 0;
const near = (name, got, want, tol = 1e-6) => {
  const ok = Array.isArray(want) ? Array.isArray(got) && want.every((w, i) => Math.abs(got[i] - w) <= tol) : Math.abs(got - want) <= tol;
  if (!ok) { failed++; console.log(`FAIL ${name}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`); }
};

// a camera 10 m up and 10 m back (z -10) aimed at the origin with F 1000: the distance is 14.142 m, so 70.71 px a metre there
const m = IB.lens3d({ from: [0, -10, -10], to: [0, 0, 0], F: 1000, at: [960, 540] });
near('the aim point lands on `at`', m([0, 0, 0]).slice(0, 2), [960, 540]);
near('scale at the aim point: F / distance', m.U, 1000 / Math.sqrt(200));
// a point 1 m to the right (+x, square to the line of sight): 70.71 px right
near('1 m across the line of sight', m([1, 0, 0])[0] - 960, 1000 / Math.sqrt(200), 1e-6);
// a point 1 m up: from the camera it is (0, 9, 10); along the sight line (0, .7071, .7071) that is 13.435 m deep and -0.7071 m on the screen's down axis (0, .7071, -.7071): 1000 x -0.7071 / 13.435 = -52.63 px
near('1 m up, seen from above', m([0, -1, 0])[1] - 540, (1000 * (9 - 10) * Math.SQRT1_2) / ((9 + 10) * Math.SQRT1_2), 1e-6);
// the camera looks down at the grass: a point beyond the aim point is higher on the screen and smaller
if (!(m([0, 0, 5])[1] < 540)) { failed++; console.log('FAIL a point farther along the grass is higher on the screen'); }
// a camera aimed along +x (yaw PI/2): with y down, +z is on the left of the frame
const side = IB.lens3d({ from: [-20, -1, 0], to: [0, -1, 0], F: 1000 });
near('aimed along +x: the aim point is centred', side([0, -1, 0]).slice(0, 2), [960, 540]);
if (!(side([0, -1, 1])[0] < 960)) { failed++; console.log('FAIL looking along +x, +z is on the left of the frame'); }

// aim3d: 20 m along x in 2 s from the grass to the grass: vx 10, vy = -g T / 2 = -9.81 (up), vz 0
near('aim3d level', IB.aim3d([0, -0.11, 0], [20, -0.11, 0], 2), [10, -9.81, 0]);
near('aim3d across', IB.aim3d([0, -0.11, 0], [0, -0.11, 6], 2)[2], 3);
// ballPath along that aim: at 1 s it is at the apex, 10 m on and 4.905 m up
const lob = { p: [0, -0.11, 0], v: [10, -9.81, 0], e: 0.5, mu: 1, roll: 0 };
near('ballPath apex at 1 s', IB.ballPath(lob, 1).p, [10, -0.11 - 4.905, 0]);
near('ballPath lands at 2 s', IB.ballPath(lob, 2).p, [20, -0.11, 0]);
// after landing at 9.81 m/s it rebounds at e x 9.81 = 4.905 m/s: 0.25 s later it has risen 4.905 x .25 - 9.81 x .0625 / 2 = 0.9197 m
near('ballPath rebound', IB.ballPath(lob, 2.25).p[1], -0.11 - (4.905 * 0.25 - (9.81 * 0.0625) / 2), 1e-9);
near('ballPath counts the bounce', IB.ballPath(lob, 2.25).bounces, 1);
// along a diagonal: 3-4-5, so 5 m over the ground puts it at x 3, z 4
const diag = { p: [0, -0.11, 0], v: [3, 0, 4], e: 0.5, mu: 1, roll: 0 };
near('ballPath rolls along its line', IB.ballPath(diag, 1).p, [3, -0.11, 4]);
near('ballPath reports the ground distance', IB.ballPath(diag, 1).d, 5);
// a rolling ball slowing at 1 m/s² from 4 m/s stops after 4 s, 8 m on
const roll = { p: [0, -0.11, 0], v: [4, 0, 0], roll: 1 };
near('ballPath rolls to a stop', IB.ballPath(roll, 10).p[0], 8);

// rollAxis: a ball rolling toward +x turns about +z (its top moves +x), toward +z about -x
near('rollAxis +x', IB.rollAxis([1, 0, 0]), [0, 0, 1]);
near('rollAxis +z', IB.rollAxis([0, 1]), [-1, 0, 0]);

// aimCurl3d + curl3d: 20 m along x and 10 m across in 2 s, level, the spin pushing 4 m/s² toward -z: vx 10, vy -g T / 2 = -9.81, vz = 10 / 2 + 4 x 2 / 2 = 9
const swerve = IB.aimCurl3d([0, 0, 0], [20, 0, 10], 2, [0, 0, -4]);
near('aimCurl3d', swerve, [10, -9.81, 9]);
// at 1 s: z = 9 - 4 / 2 = 7 (2 m off the 5 m of the straight chord), y = -9.81 + 9.81 / 2 = -4.905, its sideways speed down to 9 - 4 = 5
near('curl3d halfway', IB.curl3d({ p: [0, 0, 0], v: swerve, a: [0, 0, -4] }, 1).p, [10, -4.905, 7]);
near('curl3d speed halfway', IB.curl3d({ p: [0, 0, 0], v: swerve, a: [0, 0, -4] }, 1).v, [10, 0, 5]);
near('curl3d arrives', IB.curl3d({ p: [0, 0, 0], v: swerve, a: [0, 0, -4] }, 2).p, [20, 0, 10]);
// with no spin it is aim3d's flight
near('aimCurl3d without spin is aim3d', IB.aimCurl3d([0, -0.11, 0], [20, -0.11, 6], 2), IB.aim3d([0, -0.11, 0], [20, -0.11, 6], 2));

if (failed) { console.log(`${failed} failed`); process.exit(1); }
console.log('ok');
