// The travelling reader writes a seven-row die. Its return stroke gathers
// the selected lines of the concertina into one packet against that die.
import {
  P, MAT, FLOOR, easeInOut, easeOut, lerp, seg, setLod, cached, benchFinal,
  prism, rect, ball, rodH, rodV, poly, grainOver, contactShadow, softGlow,
  lampFalloff, lightShaft, dust, mix, contactGlow,
} from '../kit.mjs';

const T = 8;
const Y = 327, H = 366, LEFT = 404, PITCH = 176, END = LEFT + 7 * PITCH;
const row = i => Y + 54 + 43 * i;
const move = (t, a, b) => easeInOut(seg(t, a, b));
const brass = { ...MAT.lit, front: ['#ffe6a2', '#c99245'], top: '#fff1c7', side: '#886033', sil: '#553720' };

function box(c, x, y, w, h, depth, m = MAT.metal) {
  prism(c, rect(x, y, w, h), depth, m);
}

function ink(c, color, x, y, w, h) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}

function stage(c) {
  benchFinal(c, 995, 500);
  lightShaft(c, 420, 980, 0, 550, 1590, 780, 0.045);
  contactShadow(c, 972, FLOOR, 858, 59, 0.82);
  box(c, 130, 714, 1620, 56, 120);
  for (const x of [154, 1698]) {
    box(c, x, 258, 38, 452, 62);
    rodV(c, x + 19, 282, 688, 14, MAT.lit);
    box(c, x - 12, 671, 62, 43, 66, MAT.lit);
  }
  box(c, 133, 251, 1626, 35, 55);
  rodH(c, 155, 1736, 278, 16, MAT.lit);
  rodH(c, 151, 1738, 707, 19, MAT.lit);
  for (let i = 0; i <= 96; i++) {
    const x = 232 + i * 14.9;
    ink(c, i % 6 ? '#465c4b' : '#849b82', x, 722, 2, i % 6 ? 8 : 18);
  }
  for (const x of [168, 1719]) for (const y of [267, 692, 742]) ball(c, x, y, 9, MAT.lit);
}

// The same cut and bar length follow a passage from page to die to packet.
function mark(c, i, x, y, color) {
  c.save();
  c.translate(x, y);
  c.fillStyle = color;
  c.beginPath();
  switch ([0, 1, 2, 1, 0, 2, 0][i]) {
    case 0: c.arc(0, 0, 13, 0, 2 * Math.PI); break;
    case 1: poly(c, [[0,-16],[16,0],[0,16],[-16,0]]); break;
    case 2: poly(c, [[0,-16],[16,12],[-16,12]]); break;
  }
  c.fill();
  const w = [58, 35, 49, 62, 42, 32, 59][i];
  if (color === P.ink) {
    // Cut teeth distinguish the die from the lines of the printed copy.
    for (let j = 0; j < w; j += 10) ink(c, color, 23 + j, -9, 6, 18);
  } else {
    ink(c, color, 23, -8, w, 7);
    ink(c, color, 23, 4, w * 0.73, 5);
  }
  c.restore();
}

function page(c, i, x, y, dx, dy, back, read) {
  c.save();
  c.transform(dx / 118, dy / 118, 0, 1, x, y);
  const g = c.createLinearGradient(0, 0, 118, 0);
  g.addColorStop(0, back ? '#898e7d' : '#fffff6');
  g.addColorStop(0.8, back ? '#c0c3b0' : '#e8e6d7');
  g.addColorStop(1, back ? '#d4d5c9' : '#c6c8bb');
  ink(c, g, 0, 0, 118, H);
  ink(c, '#646e60', 0, 0, 2, H);
  for (let j = 0; j < 7; j++) {
    const v = row(j) - Y;
    if (!back && j === i) {
      ink(c, read ? '#255738' : '#313d33', 3, v - 18, 111, 36);
      mark(c, i, 25, v, read ? P.bright : P.amber);
    } else {
      ink(c, back ? '#777f70' : '#939b8e', 14, v - 8, 54 + (j * 17 + i * 7) % 40, 6);
      ink(c, '#a0a497', 14, v + 4, 37 + (i * 13 + j * 11) % 46, 4);
    }
  }
  for (const v of [14, H - 14]) {
    for (let k = 0; k < 6; k++) ink(c, '#596353', 12 + k * 17, v - 3, 7, 7);
  }
  c.restore();
}

function ledger(c, scan, fold, release) {
  // Each pair shares a rear hinge. Project the hinged strip onto the bench.
  const pitch = lerp(PITCH, 19, fold);
  const left = lerp(LEFT, 988, fold);
  const z = Math.sqrt(100 ** 2 - (pitch / 2) ** 2);
  const ridge = pitch / 2 + 0.52 * z;
  for (let i = 6; i >= 0; i--) {
    const x = left + i * pitch;
    if (pitch > ridge) page(c, i, x + ridge, Y - z * 0.4, pitch - ridge, z * 0.4, true);
    page(c, i, x, Y, ridge, -z * 0.4, false, !release && scan > LEFT + i * PITCH + 52);
  }
}

function die(c, x, scan, power, bind, t) {
  box(c, x - 185, Y - 19, 183, H + 27, 20, MAT.session);
  box(c, x - 174, Y - 8, 158, H + 4, 4, MAT.lit);
  for (let i = 0; i < 7; i++) {
    const y = row(i);
    const cut = seg(scan, LEFT + i * PITCH + 42, LEFT + i * PITCH + 110);
    ink(c, P.ink, x - 165, y - 18, 139, 37);
    if (cut > 0) {
      c.save();
      c.globalAlpha = cut;
      const at = t - i * 0.095;
      const stamp = move(at, 4.36, 4.52) - move(at, 4.63, 4.81);
      const u = x - 161 + 20 * bind + 62 * stamp;
      box(c, u, y - 15, 128, 31, 4, brass);
      mark(c, i, u + 27, y, P.ink);
      c.restore();
    }
  }
  for (const y of [Y + 7, Y + H - 15]) for (const dx of [-162, -31]) ball(c, x + dx, y, 5, MAT.lit);
  rodV(c, x, 286, 710, 29, MAT.fresh);
  ink(c, mix('#44714f', P.bright, power), x - 4, 307, 8, 389);
  if (power) softGlow(c, x, 509, 116, P.green, 0.19 * power);
  for (let i = 0; i < 7; i++) {
    const at = t - i * 0.095;
    const reach = move(at, 4.42, 4.52) - move(at, 4.63, 4.72);
    if (reach > 0) box(c, x + 12, row(i) - 11, reach * 42, 22, 4, brass);
    contactGlow(c, x + 55, row(i), (at - 4.49) / 0.14, 31);
  }
  for (const y of [250, 684]) {
    box(c, x - 105, y, 140, 48, 27, MAT.fresh);
    for (const dx of [-84, 15]) ball(c, x + dx, y + 24, 11, MAT.lit);
    for (let k = 0; k < 5; k++) ink(c, '#153321', x - 60 + k * 12, y + 10, 6, 27);
  }
}

function key(c, t) {
  const d = move(t, 0, 0.14) - easeOut(seg(t, 0.22, 0.45));
  const y = 633 + d * 58;
  box(c, 72, 750, 184, 36, 50, MAT.lit);
  rodV(c, 159, y, 750, 31, MAT.fresh);
  box(c, 82, y, 155, 56, 38, MAT.ivory);
  c.strokeStyle = P.ink;
  c.lineWidth = 8;
  c.beginPath();
  c.moveTo(194, y + 12); c.lineTo(194, y + 32); c.lineTo(126, y + 32);
  c.moveTo(144, y + 17); c.lineTo(126, y + 32); c.lineTo(144, y + 47);
  c.stroke();
  contactGlow(c, 159, 750, (t - 0.14) / 0.2, 58);
}

function packet(c, u, t, x) {
  if (!u) return;
  c.save();
  // Swing the packet face out of the foreshortened stack.
  c.translate(x + 22, Y);
  c.transform(u, -0.065 * (1 - u), 0, 1, 0, 0);
  c.translate(-978, -Y);
  for (let i = 5; i >= 0; i--) {
    const x = 978 + i * 8, y = Y - i * 5;
    prism(c, [[x,y],[x+151,y],[x+180,y+29],[x+180,y+H],[x,y+H]], 6, MAT.ivory);
    ink(c, '#777f70', x + 178, y + 29, 2, H - 29);
  }
  for (let i = 0; i < 7; i++) {
    const y = row(i);
    ink(c, '#bdbfae', 992, y - 18, 152, 37);
    const strike = seg(t, 4.49 + i * 0.095, 4.58 + i * 0.095);
    if (strike === 0) continue;
    c.save();
    c.beginPath();
    c.rect(992, y - 18, 152 * strike, 37);
    c.clip();
    ink(c, '#204430', 992, y - 18, 152, 37);
    mark(c, i, 1026, y, P.bright);
    c.restore();
  }
  c.restore();
}

function scraps(c, t) {
  for (let i = 0; i < 7; i++) {
    const d = i % 2 ? -1 : 1;
    const u = (t - 4.29 - i * 0.033) / 0.93;
    if (u <= 0 || u >= 1) continue;
    c.save();
    c.translate(1122 + (340 + (i * 109) % 351) * u, 390 + (i * 89) % 216 - (235 + (i * 143) % 315) * u + 1230 * u * u);
    c.rotate(d * (i + u * 7));
    c.globalAlpha = seg(u, 0, 0.06) * (1 - 0.32 * seg(u, 0.15, 0.34)) * (1 - seg(u, 0.77, 1));
    ink(c, '#cdcdbd', -19, -49, 38, 98);
    for (let j = -38; j < 43; j += 14) ink(c, '#858e80', -13, j, 24, 5);
    c.restore();
  }
}

export default {
  id: 'smart-compact',
  name: '/smart-compact',
  kind: 'mod',
  caption: 'Write custom /compact instructions from this session, then compact with them',
  period: T,
  draw(c, t) {
    t = ((t % T) + T) % T;
    setLod(c);
    cached(c, 'smart-compact-concertina', stage);
    const reset = move(t, 7.02, 7.96);
    const travel = seg(t, 0.36, 2.68);
    // Once written, the die retains its rows on the return to the left stop.
    const scan = lerp(370, END, travel - reset);
    const fold = move(t, 3.51, 4.63) - reset;
    const bind = move(t, 3.35, 3.54) - move(t, 5.25, 5.47);
    const x = lerp(370, END, travel - move(t, 2.84, 3.52)) + (956 - 370) * fold;
    const result = move(t, 4.15, 4.51) - move(t, 7.04, 7.34);
    const power = move(t, 0.14, 0.34) - move(t, 5.25, 5.49);
    scraps(c, t);
    if (result < 1) {
      c.save();
      c.globalAlpha *= 1 - seg(result, .7, 1);
      ledger(c, scan, fold, reset);
      c.restore();
    }
    const jaw = lerp(END + 12, 1206, fold);
    box(c, jaw, Y - 12, 38, H + 15, 23, MAT.lit);
    for (const y of [289, 684]) {
      box(c, jaw - 19, y, 76, 37, 22, MAT.lit);
      ball(c, jaw + 19, y + 18, 10, MAT.metal);
    }
    packet(c, result, t, x);
    die(c, x, scan, power, bind, t);
    key(c, t);

    contactGlow(c, 973, 516, (t - 4.42) / 0.24, 92);
    dust(c, 994, 679, t - 4.42, 719, { n: 9, dur: 0.46 });
    lampFalloff(c, lerp(x, 980, 0.46), 512, 370, 1280, 0.44);
    grainOver(c, 0.26, 'soft-light');
  },
};
