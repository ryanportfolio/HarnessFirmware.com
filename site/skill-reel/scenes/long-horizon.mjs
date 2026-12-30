import {
  P,
  MAT,
  W,
  FLOOR,
  seg,
  easeInOut,
  easeIn,
  indexEase,
  cached,
  setLod,
  grainOver,
  poly,
  rect,
  prism,
  ball,
  rodH,
  rodV,
  contactShadow,
  softGlow,
  dust,
  benchFinal,
  lampFalloff,
} from '../kit.mjs';

const pitch = 640,
  rail = 524;
const brass = {
  front: ['#ffe4a3', '#b47939'],
  top: '#fff2c8',
  side: '#855229',
  sil: '#56381e',
  hi: '#fff4cb',
  line: '#865429',
};

function line(c, pts, color, width) {
  c.beginPath();
  for (const p of pts) c.lineTo(...p);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}
function disc(c, x, y, r, color) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
}
function block(c, x, y, w, h, mat, d = 20) {
  prism(c, rect(x, y, w, h), d, mat, { hatch: mat === MAT.session, sil: 3 });
}

function scenery(c) {
  benchFinal(c, 960, 540);
  // Cut paper ridges behind the model.
  for (const [x, y, w] of [
    [250, 386, 430],
    [1230, 320, 555],
    [1580, 401, 470],
    [930, 447, 455],
    [1870, 355, 355],
  ]) {
    for (const s of [-1, 1]) {
      c.fillStyle = s < 0 ? '#253e33' : '#182d24';
      poly(c, [
        [x, y],
        [x + s * w, 703],
        [x - 62, 703],
        [x + 14, y + 104],
        [x - 12, y + 84],
      ]);
      c.fill();
    }
    c.fillStyle = '#536d5e';
    poly(c, [
      [x, y],
      [x + w * 0.18, y + (703 - y) * 0.18],
      [x + 23, y + 39],
      [x + 12, y + 69],
      [x - 23, y + 43],
      [x - w * 0.23, y + (703 - y) * 0.23],
    ]);
    c.fill();
  }
  for (let i = 0; i < 70; i++) {
    const x = i * 29,
      y = 612 + 44 * Math.cos(i * 0.26) + 20 * Math.sin(i * 7);
    c.fillStyle = '#0c1913';
    poly(c, [
      [x, y],
      [x + 33, 710],
      [x - 33, 710],
    ]);
    c.fill();
  }
  contactShadow(c, 960, FLOOR, 1100, 36, 0.75);
  block(c, -20, 228, W + 40, 26, MAT.metal);
  rodH(c, 630, 1270, 250, 12, MAT.lit);
  for (const x of [746, 1146]) {
    block(c, x - 43, 222, 86, 44, MAT.session);
    for (const dx of [-28, 28]) ball(c, x + dx, 245, 6, brass);
  }
}

function pier(c, x) {
  prism(
    c,
    [
      [x - 39, 554],
      [x + 39, 554],
      [x + 66, 750],
      [x - 66, 750],
    ],
    78,
    MAT.lit,
  );
  block(c, x - 74, 742, 148, 30, MAT.metal, 85);
  block(c, x - 64, 551, 128, 31, MAT.session, 85);
  for (const dx of [-44, 44]) ball(c, x + dx, 566, 6, brass);
  line(
    c,
    [
      [x, 603],
      [x, 719],
    ],
    '#0e1811',
    24,
  );
  line(
    c,
    [
      [x, 603],
      [x, 718],
    ],
    '#455e4b',
    4,
  );
}

function seal(c, x, y, test = 1) {
  disc(c, x, y, 47, '#15231b');
  disc(c, x, y, 41, P.amber);
  disc(c, x, y, 33, '#0e472c');
  if (test < 1) {
    disc(c, x + 25, y - 7, 6, P.bright);
    const a = -2.65 + 2.17 * test;
    line(
      c,
      [
        [x, y],
        [x + 26 * Math.cos(a), y + 26 * Math.sin(a)],
      ],
      P.paper,
      10,
    );
    disc(c, x, y, 6, P.paper);
    return;
  }
  line(
    c,
    [
      [x - 21, y - 2],
      [x - 5, y + 14],
      [x + 22, y - 16],
    ],
    P.paper,
    11,
  );
}

function span(c, x, y, pass) {
  c.save();
  c.translate(x, y);
  const arch = [
    [-294, 17],
    [294, 17],
    [294, 166],
  ];
  for (let i = 0; i <= 32; i++) {
    const a = (i * Math.PI) / 32;
    arch.push([267 * Math.cos(a), 166 - 103 * Math.sin(a)]);
  }
  prism(c, arch, 49, MAT.ivory);
  for (let i = 1; i < 16; i++) {
    const a = (i * Math.PI) / 16;
    line(
      c,
      [
        [268 * Math.cos(a), 165 - 103 * Math.sin(a)],
        [286 * Math.cos(a), 165 - 125 * Math.sin(a)],
      ],
      '#a7ab96',
      3,
    );
  }
  block(c, -318, 0, 636, 25, MAT.lit, 61);
  rodH(c, -318, 318, 1, 10, brass);
  c.fillStyle = P.ink;
  for (let i = -7; i <= 7; i++) c.fillRect(i * 40 - 7, 9, 14, 7);
  if (pass) seal(c, 0, 53);
  c.restore();
}

// Twin lifting shoes open outwards before the hoist rewinds.
function hoist(c, y, open) {
  for (const s of [-1, 1]) {
    const x = 946 + s * 200;
    if (y - 44 > 252) {
      for (const dx of [-13, 13]) rodV(c, x + dx, 252, y - 44, 7, MAT.lit);
    }
    block(c, x - 43, y - 72, 86, 64, MAT.fresh);
    ball(c, x, y - 39, 18, brass);
    for (const side of [-1, 1]) {
      c.save();
      c.translate(x + side * 31, y - 21);
      c.rotate(-side * open * 0.96);
      block(c, -9, 0, 18, 60, MAT.fresh, 10);
      block(c, side < 0 ? -9 : -27, 48, 36, 16, brass, 10);
      c.restore();
    }
  }
}

function engine(c, x, y) {
  c.save();
  c.translate(x, y);
  // Inspection locomotive, its eccentric pins carry one common coupling rod.
  block(c, -167, -92, 334, 39, MAT.fresh, 56);
  c.save();
  c.translate(0, -92);
  c.scale(1, 0.84);
  c.translate(0, 92);
  block(c, -151, -213, 114, 123, MAT.fresh, 64);
  block(c, -167, -224, 145, 18, brass, 70);
  for (const dx of [-134, -88]) block(c, dx, -194, 35, 57, MAT.metal, 4);
  rodH(c, -35, 126, -138, 90, MAT.fresh);
  for (const dx of [-23, 66, 114]) block(c, dx, -184, 12, 90, brass, 8);
  rodV(c, 89, -222, -178, 39, MAT.lit);
  block(c, 57, -235, 64, 19, brass);
  ball(c, 24, -186, 22, brass);
  ball(c, 151, -133, 24, brass);
  softGlow(c, 157, -138, 62, P.amber, 0.58);
  c.restore();
  const a = x / 42,
    dx = 24 * Math.cos(a),
    dy = 24 * Math.sin(a);
  for (const p of [-111, 0, 111]) {
    disc(c, p, -43, 44, '#08110c');
    disc(c, p, -43, 39, P.amber);
    disc(c, p, -43, 32, '#1b3726');
    for (let j = 0; j < 4; j++) {
      const b = a + (j * Math.PI) / 4,
        u = 31 * Math.cos(b),
        v = 31 * Math.sin(b);
      line(
        c,
        [
          [p - u, -43 - v],
          [p + u, -43 + v],
        ],
        '#789278',
        6,
      );
    }
    disc(c, p, -43, 11, P.paper);
  }
  rodH(c, -111 + dx, 111 + dx, -43 + dy, 13, MAT.lit);
  for (const p of [-111, 0, 111]) ball(c, p + dx, -43 + dy, 9, brass);
  c.restore();
}

function signal(c, u, passed) {
  const y = 321 - 78 * u;
  rodV(c, 602, 243, y, 23, MAT.session);
  c.save();
  c.translate(602, y);
  c.scale(0.76, 0.76);
  c.save();

  c.rotate(-0.17 * u);
  block(c, -20, -19, 87, 38, brass);
  block(c, 41, -18, 20, 35, MAT.ivory, 4);
  c.restore();
  disc(c, 0, 0, 49, '#0a100b');
  disc(c, 0, 0, 40, '#58725d');
  disc(c, 0, 0, 32, '#101815');
  const color = passed ? P.bright : P.amber;
  disc(c, 0, 0, 24, color);
  softGlow(c, 0, 0, 80, color, 0.42);
  c.restore();
}

export default {
  id: 'long-horizon',
  name: '/long-horizon',
  caption: 'Run big tasks in audited rounds',
  period: 9,
  draw(c, t) {
    t = ((t % 9) + 9) % 9;
    setLod(c);
    const move = (a, b) => easeInOut(seg(t, a, b));
    // One bay replaces its predecessor. Both sides of the seam are at rest.
    const feed = pitch * indexEase(seg(t, 7.54, 8.84));
    const load = 12 * (indexEase(seg(t, 4.83, 5.42)) - move(6.31, 6.94));
    const drop = rail - 470 * (1 - move(1.15, 2.78));
    const bump = t < 2.78 ? 0 : 9 * Math.sin((t - 2.78) * 36) * Math.exp(-14 * (t - 2.78));
    const train = -221 + 596 * move(0.1, 1.3) + 585 * move(4.08, 5.35) - 22 * move(5.98, 6.38) - 1159 * move(6.1, 7.49);
    cached(c, 'horizon-alps', scenery);
    for (let i = -1; i <= 5; i++) pier(c, i * pitch - feed);
    for (let i = -2; i <= 0; i++) span(c, 320 + i * pitch - feed, rail, true);
    c.save();
    c.beginPath();
    c.rect(0, 254, W, 640);
    c.clip();
    const x = 960 - feed,
      y = drop + bump + load;
    span(c, x, y, t >= 5.81);
    const lift = drop + bump - 420 * easeIn(seg(t, 3.28, 3.99));
    // Let the beam clip the hanging shoes as they enter and leave.
    if (lift > 205) hoist(c, lift, move(2.89, 3.31));
    c.restore();
    for (const side of [-1, 1]) dust(c, 960 + side * 281, rail + 29, t - 2.78, 34 + side, { n: 9, dur: 0.44 });
    signal(c, move(3.81, 4.19) - move(7, 7.4), t >= 5.81 && t < 7.4);
    engine(c, train, rail + load * seg(train, 648, 820) - 5);
    if (t < 5.35) seal(c, train, rail + load - 84, 0.94 * move(4.74, 5.32));

    if (t >= 5.35 && t < 5.81) seal(c, x, y + 53 - 137 * (1 - move(5.35, 5.81)), 0.94 + 0.06 * move(5.68, 5.81));
    if (t >= 5.81) softGlow(c, x, y + 53, 116, P.bright, 0.55 * (1 - seg(t, 5.81, 6.27)));
    lampFalloff(c, 960, 526, 430, 1170, 0.66);
    grainOver(c, 0.3, 'soft-light');
  },
};
