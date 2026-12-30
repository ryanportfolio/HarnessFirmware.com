// A paper switchyard. The recommendation is ink. Only an ivory key lays brass.
import {
  P, MAT, FLOOR, seg, easeOut, easeInOut, indexEase, setLod,
  cached, grainOver, prism, rect, rodH, ball, contactShadow, contactGlow,
  softGlow, benchFinal, lampFalloff, rgba, mix,
} from '../kit.mjs';

const answers = [
  { cue: 0.85, hit: 1.65, suggest: -1, pick: -1 },
  { cue: 1.87, hit: 2.65, suggest: -1, pick: 1 },
  { cue: 2.87, hit: 3.65, suggest: 0, pick: 0 },
  { cue: 4, hit: 4.78, suggest: -1, pick: -1 },
];
const X = 340, Y = 400, STEP = 310;
const brass = {
  front: ['#ffdc8d', '#b6752f'], top: '#fff1b4', side: '#72461e',
  sil: '#583a1a', hi: '#fff3bc', line: '#9c662e',
};
const move = (t, a, b) => easeInOut(seg(t, a, b));

function line(c, pts, color, width) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
  c.stroke();
}

function circle(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, 2 * Math.PI);
  c.fill();
}

function instrument(c) {
  c.translate(0, 146);
  c.scale(1, 0.82);
}

function base(c) {
  benchFinal(c, 960, 530);
  c.save();
  instrument(c);
  contactShadow(c, 974, FLOOR, 915, 55, 0.82);
  for (const x of [190, 1610]) {
    prism(c, rect(x, 203, 110, 500), 56, MAT.metal);
    prism(c, rect(x - 18, 718, 146, 54), 62, MAT.lit);
  }
  prism(c, rect(154, 178, 1600, 460), 60, MAT.metal);
  prism(c, rect(172, 196, 1564, 414), 15, MAT.lit);
  for (const y of [205, 598]) rodH(c, 104, 1790, y, 21, MAT.lit);
  prism(c, rect(103, 625, 1696, 122), 75, MAT.lit);
  prism(c, rect(127, 644, 1440, 77), 6, MAT.metal);
  for (const y of [663, 704]) rodH(c, 147, 1544, y, 17, MAT.lit);
  for (let x = 160; x < 1540; x += 31) {
    c.fillStyle = '#75907a';
    c.fillRect(x, 728, 3, (x - 160) % 155 ? 6 : 14);
  }
  for (const x of [120, 1780]) for (const y of [642, 730]) ball(c, x, y, 6, MAT.lit);
  prism(c, rect(1585, 630, 172, 100), 40, MAT.metal);
  c.restore();
}

function key(c, x, choice, press, cue) {
  const go = choice === 'Go', w = go ? 139 : 84;
  const top = 610 + press * 32;
  prism(c, rect(x - w / 2 + 8, 649, w - 16, 57), 31, MAT.lit);
  prism(c, rect(x - w / 2 - 4, top + 7, w + 8, 68), 30, MAT.metal);
  prism(c, rect(x - w / 2, top, w, 63), 29, MAT.ivory);
  if (press > 0) {
    c.fillStyle = rgba('#ffa926', 0.73 * press);
    c.fillRect(x - w / 2, top, w, 63);
    softGlow(c, x, top + 31, 90, P.amber, 0.13 * press);
  }
  if (go) {
    c.font = 'italic 600 59px "Fraunces", "Fraunces fallback", serif';
    c.textAlign = 'center';
    c.fillStyle = P.ink;
    c.fillText('Go', x, top + 51);
  } else {
    const y = top + 32;
    line(c, [[x - 18, y - choice * 11], [x, y + choice * 11], [x + 18, y - choice * 11]], P.ink, 10);
  }

  if (cue > 0) {
    softGlow(c, x, top + 71, 77, P.green, cue * 0.27);
    line(c, [[x - w * 0.38, top + 70], [x + w * 0.38, top + 70]], rgba(P.bright, cue), 9);
  }
}

function controls(c, t) {
  let slide = 0;
  for (let i = 1; i < 4; i++) slide += move(t, answers[i].cue - 0.09, answers[i].cue + 0.22);
  slide *= 1 - move(t, 8.1, 8.92);
  const x = X + (slide + 0.5) * STEP;
  contactShadow(c, x, 742, 198, 26, 0.8);
  prism(c, rect(x - 164, 638, 328, 96), 44, MAT.lit);
  for (const k of [-1, 0, 1]) {
    let cue = 0, press = 0;
    for (const a of answers) {
      if (k === a.suggest) cue += seg(t, a.cue + 0.1, a.cue + 0.17) - seg(t, a.hit - 0.09, a.hit);
      if (k === a.pick) press += move(t, a.hit - 0.33, a.hit - 0.21) - indexEase(seg(t, a.hit, a.hit + 0.2));
    }
    key(c, x + k * 98, k, press, cue);
  }
  key(c, 1668, 'Go', move(t, 5.5, 5.63) - indexEase(seg(t, 5.86, 6.13)), seg(t, 5.01, 5.18) - seg(t, 5.63, 5.8));
}

function fork(c, a, t) {
  const age = t - a.hit;
  const focus = seg(t, a.cue, a.cue + 0.15) - seg(age, 0, 0.18);
  for (const k of [-1, 0, 1]) {
    const y = 111 * k;
    const points = [[0, 0], [106, y], [204, y], [STEP, 0]];
    line(c, points, mix('#c3c4b6', '#829182', focus), 9);
    if (a.suggest === k && focus) {
      c.setLineDash([22, 29]);
      line(c, points, rgba('#138246', focus), 18);
      c.setLineDash([]);
    }
    if (k !== a.pick || age < 0) continue;
    const travel = easeOut(seg(age, 0, 0.29));
    c.setLineDash([(2 * Math.hypot(106, y) + 99) * travel, 2000]);
    line(c, points, '#583918', 38);
    line(c, points, '#d98e31', 28);
    line(c, points, '#ffe097', 11);
    c.setLineDash([]);
  }
  const turn = indexEase(seg(age, -0.22, 0.04));
  if (turn > 0) {
    c.save();
    c.rotate(-Math.PI / 2 + turn * (Math.PI / 2 + Math.atan2(a.pick * 111, 106)));
    const reach = 116 * easeOut(seg(age, -0.22, -0.04));
    rodH(c, 0, reach, 0, 33, brass);
    ball(c, reach, 0, 13, brass);
    c.restore();
  }
  ball(c, 0, 0, 30, age >= 0 ? brass : MAT.lit);
  circle(c, 0, 0, 10, '#30291b');
  contactGlow(c, 106, a.pick * 111, age / 0.19, 86, P.amber);
}

function map(c, t, dx) {
  c.save();
  const lift = indexEase(seg(t, 5.67, 6.42));
  c.translate(X + dx, Y - 22 * lift);
  c.rotate(-0.047 * lift);
  const end = STEP * 4;
  const paper = [[-105,-178],[end + 56,-178],[end + 105,-129],[end + 105,178],[-105,178]];
  contactShadow(c, end / 2, 184, 810, 34, 0.9);
  for (let i = 3; i >= 0; i--) {
    c.save();
    c.translate(-i * 3 * lift, i * 13 * lift);
    prism(c, paper, 12, MAT.ivory);
    c.restore();
    if (!lift) break;
  }
  for (let i = 0; i < 4; i++) {
    c.save();
    c.translate(i * STEP, 0);
    const g = c.createLinearGradient(0, 0, STEP, 0);
    g.addColorStop(0, i % 2 ? '#32372820' : '#ffffff66');
    g.addColorStop(1, i % 2 ? '#ffffff66' : '#32372820');
    c.fillStyle = g;
    c.fillRect(0, -177, STEP, 354);
    for (const y of [-157, 157]) {
      for (let x = 11; x < STEP; x += 24) circle(c, x, y, 5, '#7c8779');
    }
    const open = easeOut(seg(t, i === 3 ? 4 : 0.8, i === 3 ? 4.22 : 1.13));
    if (open) {
      c.globalAlpha = open;
      fork(c, answers[i], t);
    }
    c.restore();
  }
  if (t > 3.82 && t < 4.22) {
    c.save();
    c.globalAlpha *= easeOut(seg(t, 3.82, 4));
    ball(c, 3 * STEP, 0, 30, MAT.lit);
    circle(c, 3 * STEP, 0, 10, '#30291b');
    c.restore();
  }
  // The lower diversion opens a follow-up. Trace its dependency in the margin.
  const tie = seg(t, 3.69, 4.15);
  if (tie) {
    c.save();
    c.setLineDash([tie * 652, 1000]);
    line(c, [[465, 129], [465, 157], [930, 157], [930, 44]], '#267349', 11);
    c.restore();
    circle(c, 465, 157, 11, '#267349');
    contactGlow(c, 930, 0, (t - 4.13) / 0.23, 84);
  }
  circle(c, -59, -132, 19, '#17251c');
  ball(c, end, 0, 31, t > 4.96 ? brass : MAT.lit);
  const stamp = indexEase(seg(t, 5.61, 5.95));
  if (stamp > 0) {
    c.save();
    c.globalAlpha = Math.min(1, stamp);
    c.translate(end, 0);
    c.scale(1.6 - 0.6 * stamp, 1.6 - 0.6 * stamp);
    circle(c, 0, 0, 60, '#123424');
    circle(c, 0, 0, 52, P.green);
    circle(c, 0, 0, 45, '#155133');
    line(c, [[-24, 0], [-7, 17], [25, -19]], P.paper, 14);
    c.restore();
    contactGlow(c, end, 0, (t - 5.75) / 0.22, 108);
  }
  c.restore();
}

export default {
  id: 'deep-plan',
  name: '/deep-plan',
  caption: 'Interview a loose idea into decisions the user made',
  period: 9,
  draw(c, t) {
    t = ((t % 9) + 9) % 9;
    setLod(c);
    cached(c, 'deep-plan-frame', base);
    c.save();
    instrument(c);
    c.lineCap = c.lineJoin = 'round';
    const feed = -206 * (1 - move(t, 0, 0.72));
    const dx = feed + 110 * move(t, 5.95, 6.65) + 20 * move(t, 6.28, 7.15) + 1730 * move(t, 8.1, 8.84);
    if (t < 8.84) map(c, t, dx);
    if (t > 8.33) map(c, 0, -206 - 1550 * (1 - move(t, 8.33, 8.95)));
    // Feed wheels keep the map registered until the handoff.
    for (const x of [203, 1706]) {
      const lift = move(t, 5.54, 5.85) - move(t, 8.58, 8.92);
      const y = 222 - lift * 68;
      prism(c, rect(x - 27, y - 50, 54, 54), 24, MAT.lit);
      ball(c, x, y, 38, MAT.lit);
      c.save();
      c.translate(x, y);
      c.rotate(feed / 38
        + (Math.PI * 2 - 206 / 38) * move(t, 8.33, 8.95));
      for (let j = 0; j < 6; j++) {
        line(c, [[0, 18], [0, 31]], '#90a995', 6);
        c.rotate(Math.PI / 3);
      }
      ball(c, 0, 0, 14, brass);
      c.restore();
    }
    controls(c, t);
    c.restore();
    lampFalloff(c, 960, 490, 610, 1350, 0.46);
    grainOver(c, 0.3, 'soft-light');
  },
};
