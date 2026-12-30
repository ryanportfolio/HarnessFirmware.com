// A watchmaker's comparator. The fixed master stays bolted to the bed.
// Only the hatched tool can replace the broken tooth.
import {
  P, MAT, FLOOR, LOD, setLod, cached, benchFinal, contactShadow, lampFalloff,
  grainOver, softGlow, contactGlow, dust, rodH, rect, prism, ball, poly,
  seg, easeInOut, indexEase, rgba, lw,
} from '../kit.mjs';

const T = 9, X = 960, Y = 536, TAU = Math.PI * 2;
const step = (t, a, b) => easeInOut(seg(t, a, b));
const smooth = (u) => u * u * (3 - 2 * u);
const MEDIA_TOP = 412;
const brass = '#c9b68b';

function ring(c, x, y, radius, fill, stroke, width = 2) {
  c.beginPath();
  c.arc(x, y, radius, 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
}

function edge(c, points, color, width) {
  c.beginPath();
  for (const p of points) c.lineTo(...p);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

function finish(c, r, colors) {
  const g = c.createLinearGradient(-r * .55, -r, r * .55, r);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}

function ticks(c, radius, n, tint, major) {
  c.save();
  c.beginPath();
  for (let i = 0; i < n; i++) {
    c.moveTo(0, -radius);
    c.lineTo(0, -radius + (i % major ? 5 : 13));
    c.rotate(TAU / n);
  }
  c.strokeStyle = tint;
  c.lineWidth = lw(1.7);
  c.stroke();
  c.restore();
}

function bed(c) {
  benchFinal(c, X, Y);
  contactShadow(c, X, FLOOR, 800, 28, .7);
  for (const x of [190, 724, 1110, 1660]) {
    prism(c, rect(x, 702, 78, FLOOR - 702), 58, MAT.metal);
    ball(c, x + 39, 750, 7, MAT.lit);
  }
  prism(c, rect(120, 696, 1680, 38), 44, MAT.lit);
  for (const y of [MEDIA_TOP, 658]) rodH(c, -5, 1925, y, 18, MAT.metal);
  c.save();
  c.translate(X, Y);
  ring(c, 12, -7, 251, '#0a110d', '#364e3c', 6);
  ring(c, 0, 0, 251, finish(c, 248, ['#364b3b', '#0b130f', '#28392c']), '#617b65', 4);
  ticks(c, 246, LOD.card ? 60 : 120, '#819480', 5);
  ring(c, 0, 0, 213, '#0b140f', '#405d4a', 3);
  // The sealed template and two stop screws are independent of wheel rotation.
  edge(c, [[-58,-188],[-37,-188],[-24,-240],[24,-240],[37,-188],[58,-188]], brass, 8);
  for (const s of [-1,1]) {
    ring(c, s * 62, -244, 13, '#423d2f', brass, 3);
    edge(c, [[s*62-6,-250],[s*62+6,-238]], brass, 3);
  }
  c.restore();
}


const breakLine = [[-31,-184],[-18,-174],[-5,-188],[7,-169],[22,-181],[31,-184]];
const crown = [[-31,-184],[-20,-231],[20,-231],[31,-184]];

function gearPath(small, broken) {
  const n = small ? 6 : 12, r = small ? 81 : 184;
  const path = new Path2D();
  for (let i = 0; i < n; i++) {
    const angle = TAU * i / n;
    const points = broken && !i ? breakLine : small ? [[-25,-81],[-12,-125],[12,-125],[25,-81]] : crown;
    for (const [x,y] of points) {
      path.lineTo(x * Math.cos(angle) - y * Math.sin(angle), y * Math.cos(angle) + x * Math.sin(angle));
    }
  }
  path.closePath();
  // Pierced, radiused spoke windows.
  for (let i = 0; i < 6; i++) {
    const a = TAU * i / 6;
    const cut = new Path2D();
    const outer = small ? 65 : 149, inner = small ? 39 : 69;
    cut.arc(0,0,outer,a+.11,a+.94);
    cut.arc(0,0,inner,a+.82,a+.23,true);
    cut.closePath();
    path.addPath(cut);
  }
  return path;
}

const wheels = [];
function wheel(c, x, angle, broken, small = false) {
  const i = small ? 2 : +broken;
  const profile = wheels[i] ??= gearPath(small, broken);
  c.save();
  c.translate(x, Y);
  c.lineJoin = 'round';
  for (let k = 6; k >= 0; k -= 3) {
    c.save();
    c.translate(k, -.62*k);
    const g = small ? ['#cfddbb','#839982','#415748'] : ['#fffff9','#ebece1','#c3c6b8'];
    c.fillStyle = k ? (small ? '#344734' : '#898f80') : finish(c, 200, g);
    c.rotate(angle);
    c.fill(profile, 'evenodd');
    if (!k) {
      c.strokeStyle = small ? '#d0e0ba' : P.paper;
      c.lineWidth = 2;
      c.stroke(profile);
      if (!small) {
        ring(c,0,0,159,null,'#929985',2);
        ring(c,0,0,164,null,'#fffff9',3);
        for (let j = 0; j < 12; j++) {
          ring(c,0,-172,4,'#4f594c','#fffffd');
          c.rotate(TAU/12);
        }
        if (!broken) edge(c, breakLine, '#778c75', 3);
      }
    }
    c.restore();
  }
  c.rotate(angle);
  const r = small ? 31 : 56;
  ring(c,0,0,r,'#16241b','#fcf6dc',4);
  ring(c,0,0,r*.77,finish(c,r,['#e6d8af','#736343','#dacda8']),'#363526',3);
  ring(c,0,0,r*.45,'#1b2920','#ede8cc',2);
  edge(c,[[-r*.27,0],[r*.27,0]],brass,5);
  c.restore();
}

function proof(c, gauge, clean, u) {
  const tone = clean ? P.bright : P.amber;
  c.save();
  c.beginPath();
  c.arc(0,0,157,0,TAU);
  c.clip();
  c.globalAlpha *= u;
  // Same fracture as the wheel, enlarged optically at left and traced at right.
  c.translate(gauge ? -29 : 0, gauge ? 617 : 590);
  c.scale(3,3);
  const pts = clean ? crown : breakLine;
  poly(c,[[-64,-150],[-64,-184],...pts,[64,-184],[64,-150]]);
  c.fillStyle = P.paper;
  c.fill();
  edge(c,pts,gauge ? tone : '#b1bea8',gauge ? 3 : 1);
  c.restore();
  c.save();
  c.globalAlpha *= u;
  if (gauge) {
    const target = [[-122,65],[-89,-76],[31,-76],[64,65]];
    if (!clean) {
      poly(c,[...target,...breakLine.slice(1,-1).reverse().map(([x,y]) => [x*3-29,y*3+617])]);
      c.fillStyle = rgba(P.amber,.24);
      c.fill();
    }
    edge(c,target,P.ink,19);
    edge(c,target,clean ? P.bright : P.amber,11);
    if (!clean) edge(c,breakLine.map(([x,y]) => [x*3-29,y*3+617]),'#ffad49',10);
    for (let i=0;i<11;i++) edge(c,[[121,-76+i*14],[i%5?115:109,-76+i*14]],brass,3);
    const h = clean ? -76 : 65;
    const y = -120 + (120+h)*smooth(u);
    edge(c,[[99,-150],[99,y],[52,y]],tone,8);
    ring(c,99,y,14,tone);
    if (!clean) {
      edge(c,[[55,-76],[118,-76]],brass,4);
      edge(c,[[82,-64],[82,51]],tone,5);
    }
  } else {
    for (const d of [-1,1]) {
      edge(c,[[d*129,10],[d*97,10]],tone,6);
      edge(c,[[0,10+d*129],[0,10+d*97]],tone,6);
    }
    c.strokeStyle = tone;
    c.lineWidth = 10;
    c.beginPath();
    c.arc(0,10,116,-1.57,-1.57+TAU*u);
    c.stroke();
  }
  c.restore();
}

function scope(c, t, side, clean) {
  const q = t - (clean ? 4.56 : .68) - (side > 0 ? .12 : 0);
  const release = clean ? 1.69 : 1.97;
  const out = clean ? 2.17 : 2.60;
  if (q < 0 || q >= out) return;
  const dock = indexEase(seg(q,0,.82)) - smooth(seg(q,release,out));
  const lift = clean ? 1-indexEase(seg(q,0,.82)) : 0;
  const x = X + side * (540 + 760*(1-dock-lift));
  const y = 515 + 824*lift;
  const u = side > 0 ? smooth(seg(q,.66,1.08)) : smooth(seg(q,.42,.86));
  const beam = u*(1-step(q,release-.18,release));
  if (beam) {
    const tint = clean ? P.green : P.amber;
    poly(c,[[x,y-120],[X-33,342],[X+33,342],[x,y+110]]);
    c.fillStyle = rgba(tint,beam*.14);
    c.fill();
    edge(c,[[x,y],[X,345]],rgba(tint,beam*.88),7);
  }
  c.save();
  c.translate(x,y);
  contactShadow(c,0,239,200,16,.7);
  if (clean) {
    prism(c,rect(-221,-214,442,428),34,{...MAT.fresh,sil:'#40925b'},{sil:6});
    for (const dx of [-191,191]) for (const dy of [-183,183]) {
      ring(c,dx,dy,14,P.ink,P.glow,3);
      edge(c,[[dx-6,dy+6],[dx+6,dy-6]],P.glow,4);
    }
  }
  const mount = side * (clean ? 232 : 194);
  prism(c,rect(mount-32,-58,64,116),20,MAT.lit);
  for (let j=-3;j<=3;j++) rodH(c,mount-24,mount+24,14*j,8,MAT.fresh);
  for (const dy of [MEDIA_TOP-515,658-515]) {
    prism(c,rect(-167,dy-23,334,46),30,MAT.fresh);
  }
  ring(c,13,-7,193,'#101e17','#48915d',4);
  ring(c,0,0,193,finish(c,190,['#83b990','#203629','#0f1d16','#35593f']),P.green,4);
  ticks(c,186,LOD.card ? 36 : 72,'#98c09c',6);
  ring(c,0,0,164,'#060d09','#101711',9);
  ring(c,0,0,157,finish(c,160,['#446f5a','#14281f','#0b140f']),P.glow,3);
  proof(c,side>0,clean,u);
  // A raking reflection follows the last few degrees of the lens seating.
  c.beginPath();
  c.arc(0,0,144,3.49+.35*dock,4.32+.35*dock);
  c.strokeStyle = '#e2fff047';
  c.lineWidth = 12;
  c.stroke();
  for (const a of clean ? [-.12,.12] : [0]) {
    ring(c,178*Math.sin(a),-178*Math.cos(a),clean ? 13 : 9,P.glow,'#16251a',3);
  }
  c.restore();
}

// The axle travels on a saddle. The two stops open before the carriage indexes.
function carriage(c,x,release) {
  c.save();
  c.translate(x,0);
  contactShadow(c,0,766,321,17,.62);
  prism(c,rect(-34,Y,68,176),30,MAT.lit,{sil:4});
  prism(c,rect(-289,694,578,47),40,MAT.lit,{sil:4});
  for (const s of [-1,1]) {
    const dx = s*252;
    ring(c,dx,720,25,P.ink,'#839989',4);
    ring(c,dx,720,11,brass);
    const stop = s*(221+47*release);
    prism(c,rect(stop-17,652,34,48),24,MAT.metal,{sil:4});
    rodH(c,stop-17,stop+17,652,10,MAT.lit);
    ball(c,stop,674,7,MAT.lit);
  }
  c.restore();
}

function builder(c,t) {
  if (t < 2.94 || t >= 5.23) return;
  const x = X - 1100 * (1-smooth(seg(t,2.94,3.61)) + smooth(seg(t,4.62,5.23)));
  const y = 252 + 53*step(t,4.04,4.26);
  c.save();
  c.translate(x,y);
  if (t < 4.26) {
    softGlow(c,0,24,55,P.amber,.32*(1-step(t,4.05,4.23)));
    prism(c,[...crown,...breakLine.slice(1,-1).reverse()].map(([a,b])=>[a,b+231]),19,MAT.ivory);
  }
  if (t >= 4.01 && t < 4.43) {
    const shadow = step(t,4.01,4.16) * (1-step(t,4.26,4.43));
    edge(c,breakLine.map(([a,b]) => [a,b+231]),rgba(P.ink,.91*shadow),7);
  }
  const lift = 53*step(t,4.43,4.65);
  c.translate(0,-lift);

  rodH(c,-1100,-50,-10,16,MAT.fresh);
  prism(c,rect(-172,-20,131,20),15,MAT.session,{hatch:true,sil:4});
  prism(c,rect(-92,-20,184,20),21,MAT.session,{hatch:true,sil:4});
  for (const s of [-1,1]) {
    const dx = s*(39+47*step(t,4.29,4.47));
    prism(c,rect(dx-13,-19,26,37),14,MAT.fresh,{sil:4});
    ball(c,dx,-6,7,MAT.lit);
    edge(c,[[dx-8*s,2],[dx-8*s,15]],P.amber,5);
  }
  c.restore();
}

export default {
  id: 'wow-loop',
  name: '/wow-loop',
  caption: 'Evidence-gated review and repair loop',
  period: T,
  draw(c,t) {
    t = ((t % T)+T)%T;
    setLod(c);
    // Hold the top of the tool below the caption while pushing in on the joint.
    // Draw the bed directly during the move to avoid caching every zoom level.
    const zoom = 1 + 1.21 * (smooth(seg(t,2.83,3.68))-smooth(seg(t,4.49,5.34)));
    c.save();
    c.translate(X,154);
    c.scale(zoom,zoom);
    c.translate(-X,-154);
    if (zoom === 1) cached(c,'wow-watch-bed',bed);
    else bed(c);
    const run = smooth(seg(t,7.21,8.1));
    const a = -TAU/3*(1-indexEase(seg(t,.07,1.12))) + TAU*.5*run;
    const feed = smooth(seg(t,8.34,8.97));
    const mesh = step(t,6.85,7.21)-step(t,8.1,8.34);
    if (mesh) {
      const axle = X+330+850*(1-mesh);
      prism(c,rect(axle-23,Y,46,160),30,MAT.lit,{sil:4});
      prism(c,rect(axle-57,676,114,30),35,MAT.lit,{sil:4});
      for (const s of [-1,1]) ball(c,axle+38*s,691,6,MAT.lit);
      wheel(c,axle,-2*a,false,true);
    }
    const release = step(t,8.09,8.32)-step(t,8.78,8.99);
    carriage(c,X+1290*feed,release);
    if (feed) carriage(c,X-1290*(1-feed),release);
    wheel(c,X+1290*feed,a+feed*4,t<4.26);
    if (feed) wheel(c,X-1290*(1-feed),-TAU/3-4*(1-feed),true);
    for (const clean of [false,true]) {
      for (const side of [-1,1]) scope(c,t,side,clean);
    }
    builder(c,t);
    lampFalloff(c,X,Y,485,1320,.52);
    const hit = t - 4.26;
    if (hit > 0 && t < 4.76) {
      edge(c,breakLine.map(([x,y])=>[x+X,y+Y]),rgba('#219943',Math.sin(Math.PI*seg(t,4.26,4.64))),5);
      contactGlow(c,X,349,seg(t,4.29,4.61),26);
      for (const s of [-1,1]) dust(c,X+s*26,350,t-4.26,138+s,{ang:s<0?3.14:0,n:16});
    }
    c.restore();
    grainOver(c,.3,'soft-light');
  },
};
