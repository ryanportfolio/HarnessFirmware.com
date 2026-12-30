// A single test wheel buckles the span. The session jacks a splice into place,
// locks both pins and withdraws before the very same wheel tries again.
import {
  P,
  MAT,
  FLOOR,
  LOD,
  setLod,
  seg,
  lerp,
  springStep,
  cached,
  grainOver,
  poly,
  prism,
  rect,
  hole,
  rodH,
  ball,
  contactShadow,
  contactGlow,
  softGlow,
  dust,
  benchFinal,
  lampFalloff,
  lightShaft,
  rgba,
} from '../kit.mjs';

const T = 8,
  X = 960,
  Y = 487,
  L = 520,
  R = 123,
  H = 68,
  PIN = 26;
const TAU = 2 * Math.PI;
const smooth = (t, a, b) => {
  const u = seg(t, a, b);
  return u * u * (3 - 2 * u);
};
function discPts(x, y, r, n = 28) {
  return Array.from({ length: n }, (_, i) => {
    const a = (TAU * i) / n;
    return [x + r * Math.cos(a), y + r * Math.sin(a)];
  });
}
function bolt(c, x, y, r, mat = MAT.lit) {
  prism(c, discPts(x, y, r), 7, mat, { sil: 2 });
  ball(c, x, y, r * 0.55, mat);
  c.fillStyle = '#0a170f';
  c.fillRect(x - r * 0.36, y - 1.6, r * 0.72, 3.2);
}

function banks(c) {
  benchFinal(c, X, Y);
  lightShaft(c, 805, 1115, 0, 430, 1490, FLOOR, 0.07);
  contactShadow(c, X, FLOOR, 780, 39, 0.58);
  for (const side of [-1, 1]) {
    const x = X + side * L;
    const start = side < 0 ? -60 : x;
    const end = side < 0 ? x : 1980;
    prism(c, rect(x - 129, FLOOR - 28, 258, 28), 93, MAT.lit);
    prism(
      c,
      [
        [x - 96, FLOOR - 28],
        [x - 50, Y + 38],
        [x + 50, Y + 38],
        [x + 96, FLOOR - 28],
      ],
      70,
      MAT.metal,
    );
    prism(
      c,
      [
        [x - 55, FLOOR - 56],
        [x - 25, Y + 94],
        [x + 25, Y + 94],
        [x + 55, FLOOR - 56],
      ],
      8,
      MAT.slat,
    );
    for (const d of [-1, 1]) {
      bolt(c, x + d * 103, FLOOR - 15, 8);
      ball(c, x + d * 35, FLOOR - 73, 6, MAT.lit);
    }
    prism(c, rect(start, Y, end - start, 51), 68, MAT.lit);
    rodH(c, start, end, Y + 17, 10, MAT.metal);
    for (let i = 1; i <= 15; i++) {
      c.fillStyle = P.dim;
      c.fillRect(x + side * (70 + 24 * i), Y + 29, 3, i % 4 ? 7 : 15);
    }
  }
  prism(c, rect(X - 198, FLOOR - 25, 396, 25), 62, MAT.metal);
  rodH(c, X - 166, X + 166, FLOOR - 15, 10, MAT.lit);
}

function leaf(c, side, angle, stress) {
  const x = X + side * L;
  const cos = Math.cos(angle),
    sin = Math.sin(angle);
  const point = (u, v) => [x - side * (cos * u - sin * (v - PIN)), Y + PIN + sin * u + cos * (v - PIN)];
  const contour = (pts) => pts.map(([u, v]) => point(u, v));
  const end = L - 8;
  prism(
    c,
    contour([
      [0, 0],
      [end, 0],
      [end, H - 21],
      [end - 21, H],
      [0, H],
    ]),
    48,
    MAT.ivory,
  );
  c.fillStyle = '#92998e';
  poly(
    c,
    contour([
      [54, 12],
      [end - 40, 12],
      [end - 40, 15],
      [54, 15],
    ]),
  );
  c.fill();
  for (const u of [105, 399, 462]) hole(c, ...point(u, 39), u === 462 ? 14 : 10, 36, MAT.ivory);
  if (!LOD.card) {
    for (let i = 0; i < 30; i++) {
      const u = 132 + i * 8;
      c.fillStyle = '#969f90';
      poly(
        c,
        contour([
          [u, 53],
          [u + 2, 53],
          [u + 2, i % 5 ? 61 : 65],
          [u, i % 5 ? 61 : 65],
        ]),
      );
      c.fill();
    }
  }
  if (side < 0) {
    // One dog-eared slip, held by a spring clip.
    c.save();
    c.translate(...point(174, 53));
    c.rotate(angle - 0.105);
    prism(
      c,
      [
        [0, 0],
        [117, 0],
        [117, 74],
        [96, 95],
        [0, 95],
      ],
      4,
      MAT.ivory,
    );
    c.fillStyle = '#a4aa9c';
    poly(c, [
      [96, 74],
      [117, 74],
      [96, 95],
    ]);
    c.fill();
    for (let i = 0; i < 3; i++) c.fillRect(16, 34 + i * 13, i === 2 ? 44 : 78, 4);
    prism(c, rect(30, -19, 52, 36), 9, MAT.lit);
    rodH(c, 36, 76, -8, 7, MAT.metal);
    c.restore();
  }
  if (stress > 0) {
    c.fillStyle = rgba('#e9a83f', stress);
    poly(
      c,
      contour([
        [end - 21, 0],
        [end, 0],
        [end, H - 21],
        [end - 21, H],
      ]),
    );
    c.fill();
    softGlow(c, ...point(end, 36), 96, P.amber, stress * 0.31);
  }
  bolt(c, x, Y + PIN, 38);
}

// Opposing scissor links have fixed length. Their feet slide on the floor rail.
function jack(c, top) {
  const bottom = FLOOR - 17;
  const half = Math.sqrt(286 ** 2 - (bottom - top) ** 2) / 2;
  for (const side of [-1, 1]) {
    const a = X + side * half,
      b = X - side * half;
    const dx = (bottom - top) * 0.043,
      dy = (b - a) * 0.043;
    prism(
      c,
      [
        [a - dx, bottom - dy],
        [b - dx, top - dy],
        [b + dx, top + dy],
        [a + dx, bottom + dy],
      ],
      15,
      MAT.session,
      { hatch: true, sil: 3 },
    );
    bolt(c, a, bottom, 13);
  }
  bolt(c, X, (top + bottom) / 2, 15, MAT.fresh);
  prism(c, rect(X - 155, top - 19, 310, 26), 30, MAT.session, { hatch: true });
  for (const d of [-1, 1]) bolt(c, X + half * d, top - 5, 9);
}

function splice(c, y, lock) {
  const mat = { ...MAT.lit, front: ['#88a38b', '#3c5944'], sil: '#a6cbb0' };
  prism(
    c,
    [
      [X - 119, y],
      [X + 119, y],
      [X + 93, y + 38],
      [X - 93, y + 38],
    ],
    30,
    mat,
  );
  for (const side of [-1, 1]) {
    const x = X + side * 58;
    const cy = y + 15 - 44 * lock;
    prism(c, rect(x - 22, cy - 16, 44, y + 30 - cy), 8, mat);
    bolt(c, x, cy, 15, lock > 0.8 ? MAT.fresh : MAT.lit);
  }
}

function wheel(c, x, y, spin) {
  softGlow(c, x, y, 216, P.green, 0.11);
  prism(c, discPts(x, y, R, 72), 42, MAT.fresh, { sil: 6 });
  const circle = (r, color, width, a = 0, b = TAU) => {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    c.arc(x, y, r, a, b);
    c.stroke();
  };
  circle(108, '#0a1a10', 12);
  circle(96, '#6bb887', 3);
  for (let i = 0; i < 6; i++) {
    const a = spin + (i * TAU) / 6;
    const point = (r, ang) => [x + r * Math.cos(ang), y + r * Math.sin(ang)];
    prism(
      c,
      [point(30, a - 0.38), point(92, a - 0.095), point(92, a + 0.095), point(30, a + 0.38)],
      10,
      MAT.fresh,
      { sil: 2 },
    );
    if (!LOD.card) bolt(c, ...point(80, a), 5);
  }
  circle(109, P.glow, 12, spin - 0.29, spin + 0.29);
  bolt(c, x, y, 37, MAT.fresh);
  circle(26, P.green, 3);
}

export default {
  id: 'why',
  name: '/why',
  caption: 'Pressure-test a recommendation with one fresh reviewer',
  period: T,
  draw(c, t) {
    t = ((t % T) + T) % T;
    setLod(c);
    cached(c, 'why-banks', banks);
    const rise = smooth(t, 4, 4.72);
    const buckle = springStep(t - 2.83, 0.58, 15) * (1 - rise);
    const fold = 1 - smooth(t, 0.25, 1.46) + smooth(t, 6.98, 7.86);
    const angle = -0.46 * fold + 0.222 * buckle;
    const lock = smooth(t, 4.72, 4.92) - smooth(t, 6.69, 6.88);
    const stress = smooth(t, 2.82, 3.04) * (1 - rise);
    const seat = Y + H;
    const low = 685;
    const lift = smooth(t, 3.66, 4) - smooth(t, 6.88, 7.36);
    // The underside meets the shoe at the start of each chamfer.
    const pitch = 0.222 * (1 - rise);
    const bearing = Y + PIN + (L - 8 - 21) * Math.sin(pitch) + (H - PIN) * Math.cos(pitch);
    const shoe = lerp(low, bearing, lift);
    const withdraw = smooth(t, 4.94, 5.34) - smooth(t, 6.32, 6.68);
    jack(c, lerp(shoe, low, withdraw) + 57);
    for (const side of [-1, 1]) leaf(c, side, angle, stress);
    splice(c, shoe, lock);

    const run = smooth(t, 1.03, 3.04);
    const back = smooth(t, 3.14, 3.94);
    const pass = smooth(t, 5.04, 6.76);
    const x = -180 + 1110 * run - 330 * back + 1500 * pass;
    const slope = x < X - L ? 0 : angle;
    // Offset the wheel centre by the normal to the tilted running surface.
    const track = Y + PIN + (x - X + L) * Math.tan(slope) - PIN / Math.cos(slope);
    const y = track - R / Math.cos(slope);
    if (x > -158 && x < 2060) {
      contactShadow(c, x - R * Math.sin(slope), y + R * Math.cos(slope) - 7, 89, 11, 0.6);
      wheel(c, x, y, (x - X) / R);
    }
    contactGlow(c, X, Y, (t - 1.46) / 0.16, 46);
    for (const side of [-1, 1]) {
      const px = X + side * 58;
      contactGlow(c, px, seat - 29, (t - 4.92) / 0.17, 55);
      dust(c, px, seat - 29, t - 4.92, side + 50, { ang: side < 0 ? -2.6 : -0.54, n: 7, dur: 0.3 });
    }
    lampFalloff(c, X, Y, 460, 1240, 0.53);
    grainOver(c, 0.3, 'soft-light');
  },
};
