// A folded paper swallow, solved as a small 3D model and painted facet by facet
// Model axes: X toward the beak, Y up, Z toward the viewer, one unit = full length
// phase 0 = wings at the top, 0..PI = downstroke, PI..2PI = upstroke

const { sin, cos, hypot, min, max } = Math;
const DEG = Math.PI / 180;
const STEPS = 64;

function ramp(...stops) {
  const rgb = stops.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
  return Array.from({ length: STEPS }, (_, i) => {
    const p = i / (STEPS - 1) * (rgb.length - 1);
    const k = min(rgb.length - 2, p | 0);
    return `rgb(${rgb[k].map((v, c) => Math.round(v + (rgb[k + 1][c] - v) * (p - k))).join()})`;
  });
}

// Each sheet has a pale face, a coloured reverse and a crease highlight
const PAPER = {
  face: ramp('#5f8a74', '#a3bfa9', '#dde4d0', '#fffdf2'),
  back: ramp('#1f7a4b', '#3bb266', '#62e085', '#b4f7c6'),
  crease: '#fffef6',
};
const FAULT = {
  face: ramp('#8a5518', '#c98d3a', '#efc87e', '#ffe9bb'),
  back: ramp('#75430f', '#a5671e', '#cf8f39', '#efc27a'),
  crease: '#fff0cc',
};

// Wing pattern as [chord, span, lift], lift raises a ridge out of the flat sheet
const WING = [
  [0.165, 0.000, 0.000], // 0 root, leading
  [-0.105, 0.000, 0.000], // 1 root, trailing
  [0.215, 0.150, 0.000], // 2 wrist, leading
  [0.085, 0.145, 0.044], // 3 wrist, ridge
  [-0.095, 0.140, -0.008], // 4 elbow, trailing
  [0.085, 0.310, 0.000], // 5 hand, leading
  [-0.010, 0.275, 0.030], // 6 hand, ridge
  [-0.120, 0.260, -0.008], // 7 hand, trailing
  [-0.270, 0.465, 0.000], // 8 tip
  [-0.180, 0.070, -0.016], // 9 inner feather point
  [-0.200, 0.205, -0.016], // 10 outer feather point
];
const WING_FACETS = [
  [1, 9, 4], [4, 10, 7],
  [0, 2, 3], [0, 3, 1], [1, 3, 4],
  [2, 5, 6], [2, 6, 3], [3, 6, 4], [4, 6, 7],
  [5, 8, 6], [6, 8, 7],
];

// Body points as [x, y, z]
const BODY = [
  [0.500, 0.004, 0.000], // 0 beak
  [0.385, 0.066, 0.000], // 1 crown
  [0.375, 0.006, 0.046], // 2 cheek, near
  [0.350, -0.050, 0.000], // 3 throat
  [0.275, 0.044, 0.000], // 4 nape
  [0.090, 0.082, 0.000], // 5 back ridge
  [0.170, 0.004, 0.070], // 6 shoulder, near
  [0.150, -0.080, 0.000], // 7 breast
  [-0.110, 0.004, 0.050], // 8 hip, near
  [-0.170, 0.040, 0.000], // 9 rump ridge
  [-0.150, -0.034, 0.000], // 10 vent
  [-0.265, 0.004, 0.000], // 11 tail root
  [0.375, 0.006, -0.046], // 12 cheek, far
  [0.170, 0.004, -0.070], // 13 shoulder, far
  [-0.110, 0.004, -0.050], // 14 hip, far
  [0.432, 0.030, 0.000], // 15 bill fold, top
  [0.424, -0.014, 0.018], // 16 bill fold, near
];
// Last entry picks the sheet side: 0 pale, 1 coloured
const BODY_FACETS = [
  [1, 12, 4, 0], [4, 13, 5, 0], [4, 12, 13, 0], [5, 13, 14, 0], [5, 14, 9, 0], [9, 14, 11, 0],
  [3, 6, 7, 1], [7, 6, 8, 1], [7, 8, 10, 1], [10, 8, 11, 1],
  [2, 6, 3, 1], [4, 5, 6, 0], [5, 8, 6, 0], [5, 9, 8, 0], [9, 11, 8, 0],
  [1, 4, 2, 0], [4, 6, 2, 0], [2, 3, 16, 1], [1, 2, 16, 0], [1, 16, 15, 0],
  [0, 15, 16, 1], [0, 16, 3, 1],
];

const YAW = 17 * DEG, LIFT = 23 * DEG, CLIMB = 15 * DEG;
const SIZE = 0.955, SHIFT_X = 0.058, SHIFT_Y = -0.039;
const LIGHT = [0.38, 0.80, 0.46];

// Camera space: x right, y up, z toward the viewer
function view(x, y, z) {
  const a = x * cos(CLIMB) - y * sin(CLIMB), b = x * sin(CLIMB) + y * cos(CLIMB);
  const u = a * cos(YAW) - z * sin(YAW), w = a * sin(YAW) + z * cos(YAW);
  return [(u + SHIFT_X) * SIZE, (b * cos(LIFT) - w * sin(LIFT) + SHIFT_Y) * SIZE, b * sin(LIFT) + w * cos(LIFT)];
}

function bend(p, px, py, angle) {
  const x = p[0] - px, y = p[1] - py;
  return [px + x * cos(angle) - y * sin(angle), py + x * sin(angle) + y * cos(angle), p[2]];
}

export function swallow(ctx, x, y, width, phase, failed = false) {
  const fade = ctx.globalAlpha;
  const sheet = failed ? FAULT : PAPER;
  // The downstroke snaps through, the upstroke gathers
  const beat = phase + 0.22 * sin(phase);
  const bob = -0.014 * cos(beat - 1.25);

  function facet(a, b, c, side) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const flip = nz < 0 ? -1 : 1, n = flip / (hypot(nx, ny, nz) || 1);
    nx *= n; ny *= n; nz *= n;
    const sun = nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2];
    const lit = side ? 0.42 + 0.52 * sun : 0.13 + 0.86 * sun;
    const tones = side ? sheet.back : sheet.face;
    const tone = d => tones[max(0, min(STEPS - 1, (lit + d) * STEPS | 0))];
    const g = ctx.createLinearGradient(a[0], -a[1], (b[0] + c[0]) / 2, -(b[1] + c[1]) / 2);
    g.addColorStop(0, tone(0.07));
    g.addColorStop(1, tone(-0.07));
    ctx.fillStyle = ctx.strokeStyle = g;
    ctx.beginPath();
    ctx.moveTo(a[0], -a[1]);
    ctx.lineTo(b[0], -b[1]);
    ctx.lineTo(c[0], -c[1]);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  function crease(alpha, ...points) {
    ctx.globalAlpha = fade * alpha;
    ctx.strokeStyle = sheet.crease;
    ctx.beginPath();
    for (const p of points) ctx.lineTo(p[0], -p[1]);
    ctx.stroke();
    ctx.globalAlpha = fade;
  }

  // Arm, hand and tip follow one another, so the stroke rolls outward
  const arm = (15 + 41 * cos(beat)) * DEG;
  const hand = (13 + 55 * cos(beat - 0.48)) * DEG;
  const tip = (12 + 62 * cos(beat - 0.92)) * DEG;
  const tuck = max(0, -sin(beat - 0.25)) ** 2;
  const twist = 0.20 * sin(beat - 0.3);

  function wing(z) {
    const points = WING.map(([chord, span, lift]) => {
      const s1 = min(span, 0.15), s2 = max(0, min(span - 0.15, 0.13)), s3 = max(0, span - 0.28);
      const a = span > 0.28 ? tip : span > 0.15 ? hand : arm;
      // The wing closes a little on the way up and pitches through the stroke
      const reach = 1 - 0.13 * tuck;
      const sweep = -tuck * (0.35 * s2 + 0.42 * s3);
      const up = lift + twist * (chord - 0.17) * min(1, span / 0.15);
      const py = (s1 * sin(arm) + s2 * sin(hand) + s3 * sin(tip)) * reach + up * cos(a);
      const pz = (s1 * cos(arm) + s2 * cos(hand) + s3 * cos(tip)) * reach - up * sin(a);
      return view(chord + sweep, 0.040 + py + bob, z * (0.030 + pz));
    });
    const order = WING_FACETS.map(f => [f, points[f[0]][2] + points[f[1]][2] + points[f[2]][2]]);
    order.sort((a, b) => a[1] - b[1]);
    for (const [[i, j, k]] of order) {
      const a = points[i], b = points[j], c = points[k];
      const turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      facet(a, b, c, turn * z > 0 ? 1 : 0);
    }
    crease(0.75, points[0], points[2], points[5], points[8]);
    crease(0.3, points[0], points[3], points[6], points[8]);
  }

  const wag = (5 * sin(beat - 1.5)) * DEG;
  const spread = 1 + 0.22 * cos(beat - 1.9);
  function tail(z) {
    const at = (px, py, pz) => {
      const p = bend([px, py, pz], -0.17, 0, wag * (1 + 2 * max(0, -0.25 - px)));
      return view(p[0], p[1] + bob, p[2]);
    };
    const root = at(-0.150, 0.022, 0), notch = at(-0.275, 0.000, 0.010 * z);
    const edge = at(-0.265, -0.004, 0.100 * z * spread);
    const ridge = at(-0.360, 0.024, 0.098 * z * spread);
    const end = at(-0.580, -0.010, 0.180 * z * spread);
    facet(root, notch, ridge, 1);
    facet(root, ridge, edge, 0);
    facet(notch, end, ridge, 1);
    facet(ridge, end, edge, 0);
    crease(0.55, root, ridge, end);
  }

  const nod = (-4.5 * sin(beat - 0.9) - 2) * DEG;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(width, width);
  ctx.lineWidth = 0.0028;
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.setLineDash([]);

  wing(-1);
  tail(-1);
  tail(1);
  const body = BODY.map((p, i) => {
    const head = i < 4 || i === 12 || i > 14;
    const q = head ? bend(p, 0.25, 0.01, nod) : p;
    return view(q[0], q[1] + bob, q[2]);
  });
  for (const [a, b, c, side] of BODY_FACETS) facet(body[a], body[b], body[c], side);
  crease(0.6, body[15], body[1], body[4], body[5], body[9]);
  wing(1);

  ctx.restore();
}
