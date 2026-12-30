// A binding press. Reviewers inspect the exposed edges. Only the green shuttle
// can set a repair or insert a cover. The press binds the clean stack in place.
import {
  D, P, FLOOR, MAT, seg, lerp, springStep, cached, setLod, lw, prism, rect,
  rodH, rodV, ball, poly, contactShadow, contactGlow, dust, benchFinal, grainOver,
  lampFalloff, softGlow,
} from '../kit.mjs';

const T = 10, OPENER = 6.9, KEY_X = 169;
const STEEL = { front: ['#6a6f67', '#353933'], top: '#b4b8ad', side: '#22261f', sil: '#b2b5ab', hi: '#f1f3ea', line: '#4b5049' };
const TAG = { front: ['#f6d9a0', '#cfa65c'], top: '#fde9bd', side: '#8f7136', sil: '#efc87e', hi: '#fff3d6', line: '#a8843f' };
function makerPlate(ctx, text, x, y, alpha) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = '400 28px "Departure Mono", "Departure Mono fallback", monospace';
  const w = Math.ceil(ctx.measureText(text).width) + 46, h = 44;
  const x0 = Math.round(x - w / 2), y0 = Math.round(y - h / 2);
  ctx.fillStyle = 'rgba(2,4,3,0.6)';
  ctx.fillRect(x0 + 3, y0 + 5, w, h);
  const g = ctx.createLinearGradient(0, y0, 0, y0 + h);
  g.addColorStop(0, '#30352f');
  g.addColorStop(1, '#191c18');
  ctx.fillStyle = g;
  ctx.fillRect(x0, y0, w, h);
  ctx.strokeStyle = STEEL.sil;
  ctx.lineWidth = 2;
  ctx.strokeRect(x0 + 1, y0 + 1, w - 2, h - 2);
  ctx.fillStyle = 'rgba(241,243,234,0.35)';
  ctx.fillRect(x0 + 2, y0 + 2, w - 4, 1.5);
  ctx.fillStyle = '#868b81';
  for (const [sx, sy] of [[x0 + 8, y0 + 8], [x0 + w - 8, y0 + 8], [x0 + 8, y0 + h - 8], [x0 + w - 8, y0 + h - 8]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#060806';
  ctx.fillText(text, x + 1, y + 2.5);
  ctx.fillStyle = '#dfe2d8';
  ctx.fillText(text, x, y + 1.5);
  ctx.restore();
}
const CAP_W = 160, CAP_H = 56, CAP_UP = FLOOR - 119, KEY_TRAVEL = 55, SLEEVE_TOP = FLOOR - 60;
function roundRectPts(x0, y0, x1, y1, r, inset = 0) {
  const pts = [];
  const corners = [[x1 - r - inset, y0 + r, -Math.PI / 2], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, Math.PI / 2], [x0 + r + inset, y0 + r, Math.PI]];
  for (const [cx, cy, a0] of corners) for (let k = 0; k <= 4; k++) { const a = a0 + (k / 4) * (Math.PI / 2); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  return pts;
}
function keyDraw(ctx, press, latch, legend = true) {
  const dy = press * KEY_TRAVEL;
  const cb = CAP_UP + dy, ct = cb - CAP_H;
  const x0 = KEY_X - CAP_W / 2, x1 = KEY_X + CAP_W / 2;
  // stem out of the guide sleeve
  rodV(ctx, KEY_X + D.x * 22, cb - 8, SLEEVE_TOP + 4, 22, MAT.fresh);
  prism(ctx, rect(KEY_X - 26, SLEEVE_TOP, 52, FLOOR - 40 - SLEEVE_TOP), 44, MAT.lit, { sil: 2.6 });
  contactShadow(ctx, KEY_X + 20, SLEEVE_TOP - 2, 50, 8, 0.2 + 0.35 * press);
  // bezel, then the sculpted ivory cap set in it (slightly narrower at the top)
  prism(ctx, roundRectPts(x0 - 7, ct - 6, x1 + 7, cb + 5, 14, 4), 46, MAT.lit, { sil: 2.8 });
  const pts = roundRectPts(x0, ct, x1, cb, 11, 5);
  prism(ctx, pts, 40, MAT.ivory, { noLines: true });
  ctx.save();
  const g = ctx.createRadialGradient(KEY_X - 30, ct + 10, 6, KEY_X, (ct + cb) / 2, CAP_W * 0.62);
  g.addColorStop(0, '#fbfbf5');
  g.addColorStop(0.6, '#ebebe1');
  g.addColorStop(1, '#cfd0c4');
  poly(ctx, pts);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = 'rgba(112,116,104,0.75)';
  ctx.lineWidth = lw(1.6);
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,250,0.95)';
  ctx.lineWidth = lw(2);
  ctx.beginPath();
  ctx.moveTo(x0 + 18, ct + 1.5);
  ctx.lineTo(x1 - 18, ct + 1.5);
  ctx.stroke();
  ctx.restore();
  if (legend) keyLegend(ctx, press);
  // latch pawl on a post right of the key; latched, its hook sits on the cap's shoulder
  const PXp = x1 + 36, PYp = CAP_UP + KEY_TRAVEL - CAP_H - 20;
  const ang = lerp(-1.25, 0, latch);
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const R = (u, v) => [PXp - u * ca - v * sa, PYp - u * sa + v * ca];
  const pawl = [R(-8, -7), R(48, -7), R(54, 0), R(54, 22), R(42, 22), R(42, 7), R(-8, 7)];
  prism(ctx, pawl, 16, MAT.lit, { sil: 2.4 });
  ball(ctx, PXp, PYp, 7, MAT.lit);
}
// The person's words, set live (never baked into a cached bitmap, so a late font load cannot stick).
function keyLegend(ctx, press) {
  const cb = CAP_UP + press * KEY_TRAVEL, ct = cb - CAP_H;
  ctx.save();
  ctx.font = 'italic 600 34px "Fraunces", "Fraunces fallback", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#171c18';
  ctx.fillText('/merge', KEY_X - 2, (ct + cb) / 2 + 2);
  ctx.restore();
}

const base = 728, left = 585, right = 1235, pitch = 116, thick = 52;
const row = i => base - thick / 2 - pitch * i;
function ease(t, a, b) {
  const u = seg(t, a, b);
  return u * u * (3 - 2 * u);
}
const move = (t, a, b, c, d) => ease(t, a, b) - ease(t, c, d);

function disk(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}

function block(c, x, y, w, h, depth, mat = MAT.lit) {
  prism(c, rect(x, y, w, h), depth, mat, { sil: 2.6, hatch: mat === MAT.session });
}

function screw(c, x, y, r = 7) {
  disk(c, x, y, r + 2, P.ink);
  ball(c, x, y, r, MAT.lit);
  c.fillStyle = P.ink;
  c.fillRect(x - r * .65, y - 1, r * 1.3, 2);
}

function machine(c) {
  benchFinal(c, 940, 525);
  contactShadow(c, 990, FLOOR, 900, 45, .8);
  block(c, 345, base, 1330, FLOOR - base, 200);
  block(c, 77, FLOOR - 40, 250, 40, 80, MAT.metal);
  rodV(c, KEY_X + 116, CAP_UP + KEY_TRAVEL - CAP_H - 20, FLOOR - 40, 12, MAT.lit);
  for (const x of [376, 498, 640, 1190, 1420, 1614]) {
    screw(c, x, 750);
    if (x === 376) continue;
    rodV(c, x, 265, base, x === 1614 ? 52 : 29, MAT.metal);
    block(c, x - 26, 695, 52, 33, 23, MAT.metal);
    for (let i = 0; i < 27; i++) {
      c.fillStyle = P.dim;
      c.fillRect(x - 12, 287 + 15 * i, i % 4 ? 7 : 16, 2);
    }
  }
  block(c, 340, 241, 1325, 38, 56, MAT.metal);
  for (let x = 364; x < 1660; x += 116) screw(c, x, 260);
  block(c, 355, 308, 115, 398, 44, MAT.metal);
  block(c, 1572, 305, 87, 408, 32, MAT.metal);
  rodV(c, 1615, 315, 701, 32, MAT.lit);
  for (let i = 0; i < 4; i++) {
    const y = row(i);
    block(c, 370, y - 24, 86, 48, 12);
    screw(c, 388, y);
    if (i < 3) {
      rodH(c, 1330, 1430, y, 14, MAT.lit);
      screw(c, 1342, y, 10);
    }
  }
}

function support(c, bottom, reach) {
  if (reach <= 0) return;
  c.save();
  c.globalAlpha *= seg(reach, 0, .15);
  const y = bottom - 2, x = 1420 - reach * 240;
  rodH(c, x, 1420, y, 16, STEEL);
  block(c, 1398, y - 14, 44, 28, 12);
  screw(c, 1420, y);
  block(c, x - 25, y, 57, 12, 14, MAT.lit);
  c.restore();
}

// A punched register and asymmetric printed rules distinguish the leaves.
function leaf(c, i, x, bottom, h, patch, clean = 0) {
  const y = bottom - h;
  c.save();
  c.translate(x, y);
  const w = right - left;
  prism(c, [[0, 0], [w - 17, 0], [w, 17], [w, h], [0, h]], 130, MAT.ivory);
  c.scale(1, h / thick);
  disk(c, 40, 26, 15, '#adac9d');
  disk(c, 40, 28, 12, P.ink);
  if (clean) {
    softGlow(c, 40, 26, 56, P.green, clean * .85);
    disk(c, 40, 27, 11 * clean, P.bright);
  }
  c.fillStyle = i === 3 ? '#25894d' : '#314735';
  c.fillRect(84, 0, 20, thick);
  c.fillRect(112, 0, 6, thick);
  for (let j = 0; j < 3; j++) {
    c.fillStyle = j ? '#a9aea1' : '#738174';
    c.fillRect(160, 11 + 12 * j, 74 + ((i * 113 + j * 167) % 243), 5);
  }
  c.fillStyle = '#4e6652';
  for (let j = 0; j <= i; j++) c.fillRect(494 + j * 14, 14, 7, 24);
  if (patch) {
    c.globalAlpha *= patch;
    block(c, 568, 4, 51, 44, 5, MAT.fresh);
    disk(c, 593, 26, 10, P.bright);
  }
  c.restore();
}

function bound(c, x) {
  c.save();
  c.translate(x, base - 117);
  block(c, 0, 0, 650, 117, 130, MAT.ivory);
  for (const dx of [0, 563]) {
    if (dx) block(c, dx, 0, 87, 117, 130, MAT.fresh);
    else {
      poly(c, [[0, 0], [55, -34], [142, -34], [87, 0]]);
      c.fillStyle = MAT.fresh.top;
      c.fill();
      block(c, 0, 0, 87, 117, 1, MAT.fresh);
    }
    for (const u of [12, 68]) {
      block(c, dx + u, 0, 7, 117, 3, TAG);
      poly(c, [[dx + u, 0], [dx + u + 7, 0], [dx + u + 62, -34], [dx + u + 55, -34]]);
      c.fillStyle = P.amber;
      c.fill();
    }
    for (const y of [18, 99]) screw(c, dx + 44, y);
  }
  for (const j of [0, 1]) {
    c.fillStyle = '#9a884e';
    c.fillRect(105, 13 + 88 * j, 440, 3);
  }
  // Debossed branch join runs along the full spine.
  c.strokeStyle = '#193c29';
  c.lineCap = 'round';
  c.lineWidth = 13;
  c.beginPath();
  c.moveTo(175, 39);
  c.lineTo(250, 39);
  c.bezierCurveTo(300, 39, 285, 80, 350, 80);
  c.moveTo(175, 80);
  c.lineTo(471, 80);
  c.stroke();
  for (const [u, v] of [[175, 39], [175, 80], [471, 80]]) {
    disk(c, u, v, 18, '#193c29');
    disk(c, u, v, 9, u === 471 ? P.green : P.paper);
  }
  c.restore();
}

function jaw(c, y) {
  for (const x of [719, 1100]) {
    rodV(c, x, 254, y - 17, 66, STEEL);
    block(c, x - 57, 244, 114, 37, 26);
    screw(c, x - 39, 261);
    screw(c, x + 39, 261);
  }
  block(c, 553, y - 50, 712, 44, 84);
  block(c, 569, y - 6, 680, 6, 12, TAG);
  for (let u = 580; u < 1250; u += 55) {
    c.fillStyle = '#50715a';
    poly(c, [[u, y - 42], [u + 22, y - 42], [u + 9, y - 15], [u - 13, y - 15]]);
    c.fill();
  }
}

function probe(c, y, reach, i) {
  const x = 470 + reach * 115;
  rodH(c, 422, x - 15, y, 22, STEEL);
  block(c, x - 53, y - 21, 32, 42, 14, STEEL);
  const r = 5 + 4 * i;
  prism(c, [[x - 21, y - 17], [x, y - r], [x, y + r], [x - 21, y + 17]], 0, STEEL);
  disk(c, x - 38, y, 7, reach > .95 ? P.paper : P.ink);
}

function flag(c, t, i, start, clear) {
  if (t <= start || t > clear + .5) return;
  const u = t - start, v = seg(t, clear, clear + (i === 2 ? .48 : .23));
  c.save();
  c.globalAlpha *= ease(u, 0, .06) * (1 - v * v);
  c.translate(1342 + (i === 2 ? 408 * v : 0), row(i) + (i === 2 ? 490 * v * v - 430 * v : 0));
  c.rotate(-1.36 * (1 - springStep(u, .47, 20)) + (i === 2 ? -3 : 1.45) * v);
  prism(c, [[-22, 0], [0, -32], [104, -32], [104, 32], [0, 32]], 9, TAG);
  disk(c, 7, 0, 10, '#55452b');
  disk(c, 7, 0, 5, P.ink);
  c.fillStyle = '#593f1b';
  c.fillRect(56, -23, 12, 27);
  disk(c, 62, 16, 6, '#593f1b');
  c.restore();
}

function shuttle(c, y, x, active) {
  const mat = active ? MAT.session : MAT.metal;
  block(c, 1555, y - 43, 115, 86, 38, mat);
  rodH(c, x + 22, 1615, y, 25, mat);
  block(c, x + 27, y - 30, 93, 60, 22, mat);
  block(c, x, y - 14, 34, 28, 12, active ? MAT.fresh : MAT.lit);
  screw(c, x + 94, y, 12);
  screw(c, 1638, y, 14);
}


function frame(c, t, op = null) {
  setLod(c);
  cached(c, 'merge-bind', machine);
  const open = op !== null;
  const press = open ? ease(op, 4.65, 4.87) : 1;
  const latch = open && op < 6 ? springStep(op - 4.82, .58, 24) : 1;


  // An incoming stack pushes the previous volume out. Both stop at the seam.
  const exchange = ease(t, 9.35, 9.95);
  const feed = open ? ease(op, .03, .97) : t >= 9.35 ? exchange : 1;
  // Parked tips share the housing's depth as paper enters the press.
  if (feed < 1) {
    for (let i = 0; i < 4; i++) probe(c, row(i), 0, i);
  }
  const x = left - 1360 * (1 - feed);
  const down = seg(t, 6.54, 7.17);
  const lift = ease(t, 7.34, 7.98);
  const hit = t - 7.17;
  const kick = hit > 0 && hit < .55 ? 8 * Math.sin(hit * 51) * Math.exp(-hit * 14) : 0;
  const py = 289 + 322 * (down * down - lift) + kick;
  const height = Math.min(thick, (base - py) / 4);
  const cover = ease(t, 4.55, 5.4);
  const stage = move(t, 7.39, 7.81, 9.32, 9.62);
  const stageY = base - stage * 126;
  if (stage) {
    for (const x of [755, 1065]) rodV(c, x, stageY, base, 50, MAT.lit);
    softGlow(c, 927, 530, 398, P.bright, stage * .17);
  }
  block(c, 604, stageY, 613, 25, 53, MAT.metal);
  for (const x of [630, 1191]) screw(c, x, stageY + 12);
  const coverX = left + 1370 * (1 - cover);
  const reveal = ease(t, 7.17, 7.32);
  contactShadow(c, 938, base, 440, 27, .57);
  if (reveal) {
    c.save();
    c.translate(0, stageY - base);
    bound(c, left + 1390 * exchange);
    c.restore();
  }
  if (t < 7.32 || t >= 9.35) {
    c.save();
    if (reveal && t < 9.35) {
      const half = 390 * (1 - reveal);
      c.beginPath();
      c.rect(936 - half, 530, 2 * half, 210);
      c.clip();
    }
    // The side forks lift the leaves by their edges. As the platen
    // closes each gap, the corresponding fork slides clear.
    for (let i = 0; i < 3; i++) {
      const spread = t >= 9.35 ? 0 : ease(t, .05 + (2 - i) * .12, .82 + (2 - i) * .12);
      const bottom = Math.max(base - i * lerp(62, pitch, spread), py + (4 - i) * height);
      if (i) {
        const release = 7.05 - (i - 1) * .08;
        support(c, bottom, move(t, .01, .26, release - .15, release));
      }
      leaf(c, i, x, bottom, height, i === 2 || t >= 9.35 ? 0 : ease(t, 4.09 - i * .77, 4.2 - i * .77));
    }
    if (cover && t < 7.32) {
      const bottom = Math.max(base - 3 * pitch, py + height);
      support(c, bottom, move(t, 4.64, 4.97, 6.76, 6.89));
      leaf(c, 3, coverX, bottom, height, 0, move(t, 6.08, 6.24, 6.94, 7.13));
    }
    c.restore();
  }
  jaw(c, py);
  for (const side of [-1, 1]) {
    const edge = side === 1 ? right : left;
    contactGlow(c, edge, 637, hit / .24, 135, P.amber);
    dust(c, edge, 647, hit, 71 + side, { ang: side > 0 ? -.38 : 3.52, n: 24, spread: 1.48 });
  }

  const gang = open ? move(op, 3.85, 4.42, 5.94, 6.51) : 0;
  const solo = open ? move(op, 1.09, 1.65, 3.28, 3.77) : move(t, 5.54, 5.95, 6.24, 6.51);
  for (let i = 0; i < 3; i++) {
    const touch = 1.15 + (2 - i) * .27;
    const reach = open ? gang * (.12 + .76 * ease(op, 4.89, 5.27)) : move(t, touch - .34, touch, 1.93, 2.27);
    if (feed === 1) probe(c, row(i), reach, i);
    if (!open) {
      const read = 4.09 - i * .77;
      flag(c, t, i, touch + .02, i === 2 ? 2.63 : read + .05);
      contactGlow(c, left, row(i), (t - touch) / .2, 60, P.paper);
      contactGlow(c, right + 120, row(i), (t - touch - .02) / .28, 84, P.amber);
      if (i !== 2) {
        contactGlow(c, right - 30, row(i), (t - read) / .25, 98, P.bright);
        dust(c, right, row(i), t - read, 311 + i, { ang: -.3, n: 15 });
      }
    }
  }
  // The automatic probe meets the compact stack before the key is pressed.
  const soloY = open ? lerp(row(3), row(0) - 124, solo) : row(3);
  if (open && solo) rodV(c, 410, row(3), soloY, 28, STEEL);
  if (feed === 1) probe(c, soloY, solo, 3);
  contactGlow(c, left, soloY, (open ? op - 1.65 : t - 5.95) / .32, 105, P.paper);
  const wristY = row(3) + pitch * (move(t, 2.04, 2.41, 4.25, 4.79)
    + move(t, 2.7, 2.98, 4.25, 4.79) + move(t, 3.47, 3.78, 4.25, 4.79));
  const read = move(t, 2.21, 2.49, 4.19, 4.53);
  const fix = move(t, 3.1, 3.32, 3.4, 3.61) + move(t, 3.87, 4.09, 4.17, 4.38);
  const wristX = 1535 - 90 * read - 225 * fix - Math.max(0, 1535 - (coverX + 650)) * (1 - ease(t, 5.47, 5.76));
  shuttle(c, wristY, wristX, t > 2.04 && t < 5.76);
  if (open) softGlow(c, KEY_X, 665, 220, P.bright, .45 * move(op, 4.29, 4.66, 5.11, 5.66));
  keyDraw(c, press, latch);
  if (open) contactGlow(c, KEY_X + 82, 659, (op - 4.84) / .35, 95, P.bright);
  lampFalloff(c, 935, 540, 420, 1170, .51);
  if (open) {
    makerPlate(c, '/codex-review', 392, 454, move(op, 1.09, 1.52, 3.27, 3.79));
    makerPlate(c, '/codex-fullreview', 364, 411, gang);
    makerPlate(c, 'Latest Sol', 410, 262, gang);
  }
  grainOver(c, .3, 'soft-light');
}

const CAPTION = 'Every PR goes through the Codex loop and merges when clean';

export default {
  id: 'merge',
  name: '/merge',
  caption: CAPTION,
  period: T,
  draw(ctx, t) {
    t = ((t % T) + T) % T;
    frame(ctx, t);
  },
  opener: {
    duration: OPENER,
    draw(ctx, t) {
      frame(ctx, 0, Math.min(Math.max(t, 0), OPENER));
    },
    // [from, to] is the time each line stays fully readable; the reel fades it in before and out after
    captions: [
      { from: 0.45, to: 4.1, name: '', line: 'Every PR from Claude Code gets a Codex review' },
      { from: 4.5, to: OPENER, name: '/merge', line: CAPTION },
    ],
  },
};
