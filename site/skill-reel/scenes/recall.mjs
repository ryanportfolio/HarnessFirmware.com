import {
  MAT, P, FLOOR, cached, setLod, benchFinal, contactShadow, contactGlow,
  prism, rect, poly, rodH, ball, mix, lerp, seg, lampFalloff, grainOver, softGlow,
} from '../kit.mjs';

const brass = {
  front: ['#dfb879', '#85532c'], top: '#ffdf99', side: '#573819',
  hi: '#ffe6b3', sil: '#a67744', line: '#60431f',
};
const ink = '#1a342a';

function glide(t, a, b) {
  const u = seg(t, a, b);
  return u * u * (3 - 2 * u);
}

function line(c, color, width, ...points) {
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

function dot(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}

function bench(c) {
  benchFinal(c, 960, 420);
  contactShadow(c, 970, FLOOR, 930, 32, .85);
  for (const x of [190, 1570]) prism(c, rect(x, 720, 160, 50), 75, MAT.metal);
  prism(c, rect(152, 680, 1616, 62), 170, MAT.lit);
  rodH(c, 166, 1752, 704, 23, MAT.metal);
  for (let i = 0; i <= 76; i++) {
    const x = 200 + i * 20;
    line(c, '#71947b', 2, [x, 737], [x, i % 5 ? 731 : 722]);
  }
  for (const x of [166, 1754]) ball(c, x, 704, 14, brass);
}

// The filed cards pivot forward into the throat below the two brass loops.
function paper(c, shade, tab) {
  const x = -282 + tab * 107;
  poly(c, [[-304,0],[-304,-432],[x-12,-432],[x,-460],[x+79,-460],
    [x+91,-432],[264,-432],[304,-392],[304,0]]);
  const g = c.createLinearGradient(0, -460, 0, 0);
  g.addColorStop(0, mix('#fffdf1', '#5b665b', shade));
  g.addColorStop(.8, mix('#e6e5d6', '#404e40', shade));
  g.addColorStop(1, mix('#aaa996', '#25352b', shade));
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = '#797e6b';
  c.lineWidth = 3;
  c.stroke();
  line(c, shade ? '#576853' : ink, 7, [x+15,-443], [x+64,-443]);
  line(c, '#9d9e8b', 3, [-275,-376], [273,-376]);
  dot(c, -265, -402, 10, ink);
}

function decision(c) {
  c.translate(0, -298);
  c.scale(1, 1/.82);
  c.translate(0, 298);
  line(c, '#99a197', 21, [-215,-221], [-104,-221], [-13,-161], [144,-161]);
  dot(c, 144, -161, 29, '#99a197');
  dot(c, 144, -161, 16, '#e5e5d8');
  line(c, ink, 26, [-215,-221], [-104,-221], [-13,-298], [138,-298]);
  dot(c, -215, -221, 34, ink);
  dot(c, 144, -298, 67, ink);
  dot(c, 144, -298, 55, P.amber);
  line(c, ink, 17, [117,-299], [138,-279], [174,-318]);
  // Payout guide for the cord that connects the decision to its citation.
  dot(c, 211, -298, 17, ink);
  dot(c, 211, -298, 12, P.amber);
  dot(c, 211, -298, 7, ink);
}

function record(c, i, turn) {
  if (turn >= 1) return;
  const a = turn * Math.PI / 2;
  // The turning leaf shades the next one. Its shadow contracts at the hinge.
  if (turn > 0) {
    c.save();
    const edge = -397 * Math.cos(a);
    c.globalAlpha *= Math.sin(2*a);
    const shadow = c.createLinearGradient(0,edge-65,0,edge);
    shadow.addColorStop(0,'#15251800');
    shadow.addColorStop(1,'#15251866');
    c.fillStyle = shadow;
    c.fillRect(-301,edge-65,602,65);
    c.restore();
  }
  c.save();
  c.transform(1, 0, .36 * Math.sin(a) * Math.cos(a), Math.cos(a), 0, 0);
  paper(c, .43 * turn, i % 5);
  if (i === 5) decision(c);
  else {
    // Distinct file marks let the eye follow the search at card size.
    const x = -242.5 + i * 107;
    line(c, ink, 11, [x-24,-443],[x+24,-443]);
    c.save();
    c.translate(-184,-231);
    c.scale(1,1/.82);
    dot(c, 0, 0, 72, ink);
    dot(c, 0, 0, 59, '#d0ddc7');
    const sides = 3+i;
    poly(c, Array.from({length:sides},(_,j)=>{
      const phi = 2*Math.PI*j/sides;
      return [43*Math.sin(phi),-43*Math.cos(phi)];
    }));
    c.fillStyle = ink;
    c.fill();
    c.restore();
    for (let j = 0; j < 5; j++) {
      line(c, j === i ? ink : '#9da696', 16, [-66,-316+j*47], [234-((i+j*3)%5)*32,-316+j*47]);
    }
    line(c, ink, 13, [-212,-401], [-106,-401]);
  }
  c.restore();
}

function source(c, reveal) {
  paper(c, 0, 4);
  line(c, ink, 15, [-222,-402], [-62,-402]);
  for (let i = 0; i < 6; i++) {
    const y = -345 + i * 47;
    if (i === 1) {
      c.fillStyle = '#efa83c';
      c.fillRect(-304, y-20, 548 * reveal, 40);
    }
    line(c, i === 1 ? ink : '#8e998d', 16, [-227,y], [215-(i*83%142),y]);
    dot(c, -266, y, 7, ink);
  }
}

function binding(c, turn, open) {
  prism(c, rect(-344, 643, 688, 70), 38, MAT.session);
  rodH(c, -354, 354, 669, 46, MAT.lit);
  for (const x of [-186,186]) {
    dot(c, x, 599, 23, ink);
    rodH(c, x-38, x+38, 670, 52, brass);
    for (const [w, color, dx] of [[30,'#372717',0],[22,'#b78346',0],[7,'#ffe0a0',-5]]) {
      c.beginPath();
      c.moveTo(x+dx, 599);
      c.bezierCurveTo(x-30+dx, 532, x-48+dx, 687, x+dx, 684);
      c.strokeStyle = color;
      c.lineWidth = w;
      c.stroke();
    }
  }
  for (const s of [-1,1]) {
    const x = 336*s;
    dot(c, x, 664, 56, '#0b140e');
    dot(c, x, 664, 48, '#68816e');
    dot(c, x, 664, 43, ink);
    for (let i = 0; i < 12; i++) {
      const a = (i+turn)*Math.PI/6 - open*7.05;
      dot(c, x+33*Math.cos(a), 664+33*Math.sin(a), 4, P.amber);
    }
    ball(c, x, 664, 20, brass);
  }
}

export default {
  id: 'recall',
  name: '/recall',
  caption: 'Find a past decision and the evidence behind it',
  period: 10,
  draw(c, t) {
    t = ((t % 10) + 10) % 10;
    setLod(c);
    c.save();
    c.lineCap = c.lineJoin = 'round';
    cached(c, 'recall-index', bench);
    const open = glide(t, 3.88, 5.52) - glide(t, 8, 9.16);
    const lock = glide(t, 5.17, 5.66) - glide(t, 7.94, 8.32);
    const left = 960 - 395 * open;
    const right = 960 + 395 * open;
    const y = 646;
    softGlow(c, 960, 385, 680, P.green, .09 * open);
    c.save();
    c.translate(0, y * .18);
    c.scale(1, .82);
    if (open > 0) {
      c.save();
      prism(c, rect(right-289, 640, 578, 44), 24, MAT.lit);
      rodH(c, right-262, right+262, 685, 16, brass);
      for (const x of [-250,250]) ball(c, right+x, 717, 18, MAT.lit);
      c.translate(right, y);
      c.transform(1, 0, -.095 * Math.sin(open*Math.PI), 1, 0, 0);
      source(c, glide(t,5.36,6.29) - glide(t,7.94,8.32));
      dot(c, -266, -298, 22, ink);
      dot(c, -266, -298, 15, P.amber);
      dot(c, -266, -298, 7, ink);
      c.restore();
    }
    c.save();
    c.translate(left, 0);
    for (let i = 6; i > 0; i--) {
      c.save();
      c.translate(i*6, y-i*7);
      paper(c, .28+i*.07, (i+2)%5);
      c.restore();
    }
    c.save();
    c.translate(0, y);
    // Keep the return stack identical at both ends, including exposed tabs.
    for (let i = 4; i >= 0; i--) record(c, i, 0);
    let turn = 0;
    const starts = [1.06, 1.52, 1.83, 2.11, 2.52, 9.24];
    for (let i = 5; i >= 0; i--) {
      const u = glide(t, starts[i], starts[i]+.59);
      turn += u;
      if (t < 9.24 || i === 5) record(c, i, u);
    }
    c.restore();
    c.translate(0, y);
    c.scale(1, 1/.82);
    c.translate(0, -y);
    binding(c, turn % 1, open);
    c.restore();
    // As the slip clears the stack its eyelet takes up the slack in the pointer.
    const a = left + 211;
    const b = right - 266 + .095 * 298 * Math.sin(open*Math.PI);
    if (b > left + 340) {
      c.save();
      c.globalAlpha = glide(b-left, 340, 395);
      const slack = seg(b-a, 0, 175) * (1-lock);
      const end = y - 298;
      for (const [w, color] of [[23,ink],[14,P.amber],[4,'#ffe6ab']]) {
        c.beginPath();
        c.moveTo(a+6, end);
        c.quadraticCurveTo((a+b)/2, end+158*slack, b, end);
        c.lineWidth = w;
        c.strokeStyle = color;
        c.stroke();
      }
      dot(c, b, end, 22, ink);
      dot(c, b, end, 15, P.amber);
      dot(c, b, end, 7, ink);
      // Trace the citation from the decision to the exact source line.
      const u = glide(t,4.99,5.41);
      if (u>0 && u<1) {
        const x = lerp(a+6,b,u);
        const y = end+316*slack*u*(1-u);
        softGlow(c,x,y,82,P.amber,.74);
        dot(c,x,y,15,'#fff9c8');
      }
      c.restore();
      contactGlow(c, b, end, (t-5.4)/.35, 105, P.amber);
    }
    c.restore();
    lampFalloff(c, 960, 430, 540, 1360, .55);
    grainOver(c, .3);
    c.restore();
  },
};
