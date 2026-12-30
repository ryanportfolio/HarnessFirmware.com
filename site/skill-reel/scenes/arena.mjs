// One blank, three dies. The maker plates turn over before the scoring rail engages.
// The session lifts B and unfolds two borrowed ornaments around its star.
import {
  MAT, P, FLOOR, seg, easeInOut, easeIn, lerp, indexEase, setLod, cached,
  benchFinal, lampFalloff, contactShadow, contactGlow, softGlow, dust, grainOver,
  prism, rect, rodH, rodV, ball, poly,
} from '../kit.mjs';

const T = 10;
const gold = { front: ['#ffe6a2', '#c78129'], top: '#fff6cd', side: '#8a4b19',
  sil: '#462c16', hi: '#fff9cc', line: '#b67a36' };
const face = { ...MAT.fresh, front: ['#265a42', '#09251e'], sil: '#081e17' };
const shield = [[-166,-154],[166,-154],[166,-40],[159,17],[138,70],[100,118],
  [53,156],[0,186],[-53,156],[-100,118],[-138,70],[-159,17],[-166,-40]];
const xAt = i => 960 + (i - 1) * 586;
const move = (t, a, b) => easeInOut(seg(t, a, b));
const snap = (t, a, b) => indexEase(seg(t, a, b));
const glide = (t, a, b) => {
  const u = seg(t,a,b);
  return u*u*(3-2*u);
};
const arc = u => 4 * u * (1 - u);

function line(c, color, width, ...pts) {
  c.beginPath();
  for (const p of pts) c.lineTo(...p);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}
function ring(c, x, y, r, color, width, fill) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}
function bench(c) {
  benchFinal(c, 960, 490);
  contactShadow(c, 960, FLOOR, 950, 27, .85);
  for (const y of [358,680]) rodH(c, 98, 1822, y, 22, MAT.metal);
  for (let i = 0; i < 3; i++) {
    const x = xAt(i);
    for (const dx of [-196,196]) {
      rodV(c, x + dx, 280, 748, 18, MAT.metal);
      for (const y of [358,680]) ball(c, x + dx, y, 14, MAT.lit);
    }
    ring(c, x, 534, 208, '#465c4c', 5, '#0c130f');
    ring(c, x, 534, 199, '#283c30', 11);
    ring(c, x, 534, 170, '#1b2921', 3);
    for (let j = 0; j < 72; j++) {
      const a = Math.PI * j / 36, r = j % 6 ? 185 : 174;
      const pt = d => [x + Math.cos(a)*d, 534 + Math.sin(a)*d];
      line(c, '#455c49', j % 6 ? 2 : 5, pt(r), pt(193));
    }
    prism(c, rect(x - 238, 727, 476, 41), 47, MAT.lit);
    for (const dx of [-217,217]) ball(c, x + dx, 747, 7, MAT.lit);
  }
  prism(c, rect(95, 246, 1730, 34), 29, MAT.lit);
  for (let x = 120; x <= 1800; x += 140) ball(c, x, 263, 6, MAT.metal);
}

function blank(c) {
  prism(c, shield, 32, MAT.ivory);
  const inset = s => shield.map(([x,y]) => [x*s,y*s]);
  prism(c, inset(.91), 7, face);
  poly(c, inset(.84));
  c.strokeStyle = '#749f7c';
  c.lineWidth = 3;
  c.stroke();
  for (const x of [-127,127]) ball(c, x, -116, 6, MAT.lit);
  ball(c, 0, 132, 6, MAT.lit);
  // Two enamel facets meet on the ridge.
  c.save();
  poly(c, inset(.83));
  c.clip();
  c.fillStyle = '#acffd911';
  c.fillRect(-160,-146,160,310);
  c.restore();
}

function star(c) {
  ring(c, 0, 0, 99, '#fff4c4', 5, '#10241c');
  ring(c, 0, 0, 90, '#a37536', 3);
  const pts = Array.from({length: 10}, (_, j) => {
    const a = Math.PI * j / 5, r = j % 2 ? 43 : 113;
    return [Math.sin(a)*r, -Math.cos(a)*r];
  });
  prism(c, pts, 14, gold);
  for (let j = 0; j < 10; j++) {
    poly(c, [[0,0],pts[j],pts[(j+1)%10]]);
    c.fillStyle = j % 2 ? '#fff8c0' : '#e39f42';
    c.fill();
  }
}

function crown(c) {
  prism(c, [[-109,-61],[-49,-13],[0,-84],[49,-13],[109,-61],
    [86,42],[-86,42]], 14, gold);
  prism(c, rect(-89,46,178,24), 12, gold);
  for (const x of [-108,0,108]) ball(c, x, x ? -60 : -83, 12, gold);
  for (const x of [-58,0,58]) {
    const r = x ? 10 : 19;
    prism(c, [[x,9-r],[x+r,9],[x,9+r],[x-r,9]], 5, MAT.fresh);
  }
}

function wing(c, side) {
  c.save();
  c.scale(side, 1);
  for (let k = 2; k >= 0; k--) {
    const y = -88 + k*56, w = 180 - k*31;
    prism(c, [[0,y+42],[w,y],[w-18,y+41],[w-46,y+60],[0,y+91]], 11, gold);
    line(c, '#fff0b9', 4, [9,y+50],[w-18,y+11]);
  }
  c.restore();
}

// A press shoe becomes an anonymous nameplate. The score panel has no access
// to the maker side and only rises when all three plates have turned.
function press(c, t, i) {
  const hit = 1.48 + i*.085;
  const drop = easeIn(seg(t, hit-.42, hit)) - move(t, hit+.08, hit+.56);
  const blind = t >= 2.83 && t < 9.25;
  const read = snap(t, 3.34, 3.95) - move(t, 5.15, 5.6);
  const stow = move(t, 5.24, 5.75) - move(t, 9.36, 9.95);
  const x = xAt(i), y = 319 + drop*204 - stow*125;
  c.save();
  c.beginPath();
  c.rect(x-245,280,490,480);
  c.clip();
  for (const dx of [-52,52]) rodV(c, x+dx, 256, y, 19, MAT.lit);
  c.translate(x,y);
  if (read > 0) {
    c.save();
    c.translate(0,-130*(1-read));
    prism(c, rect(-200,-36,400,78), 16, MAT.fresh);
    for (let j = 0; j < 3; j++) {
      const px = j*72-4;
      ring(c,px,3,29,'#47674c',3,'#06110a');
      const u = snap(t,3.8+j*.28,4.07+j*.28);
      if (!u) continue;
      c.save();
      c.translate(px,3);
      c.scale(u,u);
      const pass = i === 1 || i === j;
      if (pass) line(c,P.bright,10,[-16,0],[-5,12],[16,-13]);
      else for (const s of [-1,1]) line(c,P.amber,9,[-12,s*12],[12,-s*12]);
      c.restore();
    }
    c.restore();
  }
  c.translate(-127*read,0);
  prism(c,rect(-81,-38,162,80),18,MAT.fresh);

  prism(c,rect(-65,-31,130,64),5,blind ? MAT.ivory : MAT.metal);
  if (!blind) {
    if (i === 0) ring(c,0,1,19,P.glow,9);
    if (i === 1) line(c,P.glow,9,[-22,17],[0,-19],[22,17],[-22,17]);
    if (i === 2) {
      c.strokeStyle = P.glow;
      c.lineWidth = 9;
      c.strokeRect(-17,-16,34,34);
    }
  } else {
    c.fillStyle = P.ink;
    c.font = '400 62px "Departure Mono", "Departure Mono fallback", monospace';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('ABC'[i],0,2);
  }
  c.restore();
}

export default {
  id: 'arena',
  name: '/arena',
  caption: 'Builds parallel attempts at one task, judges them blind',
  period: T,
  draw(c, t) {
    t = ((t % T) + T) % T;
    setLod(c);
    c.save();
    c.lineJoin = c.lineCap = 'round';
    cached(c,'arena-press',bench);
    const fan = move(t,.18,1.04);
    const take = move(t,5.02,5.8);
    const out = move(t,9,9.94);
    const center = 960 + out*1510;
    const fly = glide(t,5.74,6.64), seat = glide(t,6.35,7.35);
    const lift = 1+.22*take;
    const cy = 536 + 6*take;
    softGlow(c,center,cy,630,P.green,.13*take*(1-out));
    for (const i of [0,2,1]) {
      const side = i-1, hit = 1.48+i*.085;
      const x = side ? lerp(960,xAt(i),fan) : center;
      const y = side ? 536-42*arc(fan)+400*easeIn(seg(t,8.42,9.17)) : cy;
      const k = side ? 1-.18*take : lift;
      c.save();
      if (side) {
        c.beginPath();
        c.rect(0,0,1920,727);
        c.clip();
        if (t > 8.3) {
          const gap = move(t,8.3,8.55)-move(t,9.17,9.49);
          c.fillStyle = P.ink;
          c.fillRect(x-169,727-15*gap,338,15*gap);
        }
      }
      c.translate(x,y+11*(easeIn(seg(t,hit-.08,hit))-snap(t,hit,hit+.29)));
      c.rotate(side*.18*arc(fan));
      c.scale(k,k);
      if (side) c.globalAlpha = seg(t,.18,.32)*(1-.68*take);
      blank(c);
      if (t >= hit && !side) star(c);
      c.restore();
      if (!side && take) {
        for (const sign of [-1,1]) {
          const dx = center + sign*128;
          const py = 770-54*take;
          c.save();
          c.globalAlpha = seg(t,5.02,5.26);
          prism(c,rect(dx-47,py,94,770-py),25,MAT.session,{hatch:true});
          c.restore();
        }
      }
      if (t > 2.25) press(c,t,i);
      contactGlow(c,x,536,(t-hit)/.23,139);
      dust(c,x,535,t-hit,234+i,{ang:-1.57,spread:3,n:16});
    }

    // Both wings lock behind the shield rim.
    if (t >= 1.48) for (const s of [-1,1]) {
      const u = fly;
      const x = lerp(xAt(0)+s*8,center+s*174,u);
      const y = lerp(536,cy,u)-(s>0 ? 149 : 66)*arc(u);
      c.save();
      if (u > 0) {
        c.beginPath();
        c.rect(0,0,1920,1080);
        c.moveTo(center+shield[0][0]*lift,cy+shield[0][1]*lift);
        for (const [dx,dy] of shield) c.lineTo(center+dx*lift,cy+dy*lift);
        c.closePath();
        c.clip('evenodd');
      }
      c.translate(x,y);
      c.rotate(-s*.42*arc(u));
      const k = lerp(.7,1.55,u*u);
      c.scale(k,k);
      wing(c,s);
      c.restore();
      if (u > .95) {
        c.save();
        c.globalAlpha = seg(t,6.53,6.64);
        const pin = center+s*187;
        prism(c,rect(pin-27,cy-28,54,56),10,MAT.session,{hatch:true});
        ball(c,pin,cy,14,gold);
        c.restore();
      }
      contactGlow(c,x,cy,(t-6.64)/.21,86);
      dust(c,x,cy,t-6.64,15+s,{ang:s>0 ? 0 : Math.PI,n:14});
    }
    if (t >= 1.65) {
      c.save();
      const up = glide(t,6.16,6.63);
      const fall = easeIn(seg(t,6.73,7.35));
      c.translate(lerp(xAt(2),center,seat),536-232*up+56*fall+
        11*(fall-snap(t,7.35,7.64)));
      c.rotate(.16*arc(seat));
      const k = 1+.26*seat-.12*arc(seat);
      c.scale(k,k);
      crown(c);
      c.restore();
      contactGlow(c,center,430,(t-7.35)/.23,124);
      dust(c,center,428,t-7.35,71,{ang:-1.57,spread:3,n:21});
    }
    if (t <= 2.25) for (let i = 0; i < 3; i++) press(c,t,i);
    // A single slatted blind covers every signature before any letter appears.
    const blind = snap(t,2.43,2.84) - move(t,2.94,3.26);
    if (blind > 0) {
      c.save();
      c.beginPath();
      c.rect(96,279,1744,100);
      c.clip();
      c.translate(0,94*(blind-1));
      for (const y of [276,305,334]) prism(c,rect(98,y,1724,28),12,MAT.lit);
      rodH(c,98,1822,362,10,MAT.fresh);
      c.restore();
    }
    if (out) {
      c.save();
      c.translate(960-1400*(1-out),536);
      blank(c);
      c.restore();
    }
    lampFalloff(c,960,534,504,1360,.56);
    grainOver(c,.3,'soft-light');
    c.restore();
  },
};
