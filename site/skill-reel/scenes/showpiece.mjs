// Field guide. A test fold in a printed moth becomes a working pop-up.
import {
  P, MAT, FLOOR, setLod, cached, benchFinal, grainOver, lampFalloff, seg, lerp,
  mix, poly, prism, rect, ball, contactShadow, softGlow,
} from '../kit.mjs';

const T = 9;
const ink = '#102e24';
const step = (t, a, b) => {
  const u = seg(t, a, b);
  return u * u * (3 - 2 * u);
};

function face(c, pts, color, edge, width = 2) {
  poly(c, pts);
  c.fillStyle = color;
  c.fill();
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = width;
    c.stroke();
  }
}
function line(c, path, color, width) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke(new Path2D(path));
}
function oval(c, x, y, rx, ry, color, tilt = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, tilt, 0, 2 * Math.PI);
  c.fillStyle = color;
  c.fill();
}
function wash(c, w, colors) {
  const g = c.createLinearGradient(0, 0, w, 0);
  colors.forEach(([u, color]) => g.addColorStop(u, color));
  return g;
}

function stand(c) {
  benchFinal(c, 960, 480);
  contactShadow(c, 960, FLOOR, 690, 25, 0.85);
  prism(c, rect(430, FLOOR - 26, 1060, 26), 48, MAT.lit);
  for (const x of [455, 1465]) ball(c, x, FLOOR - 13, 7, MAT.metal);
}

function leaf(c, cover, tug) {
  const h = -484;
  const rise = 32 * tug;
  face(c, [[0, 0], [396, -rise], [396, h + 23 - rise], [373, h - rise], [0, h]],
    cover ? '#21573d' : '#233d30', '#7a9974', 4);
  if (cover) {
    c.strokeStyle = P.amber;
    c.lineWidth = 3;
    c.strokeRect(49, -456, 317, 426);
    c.strokeRect(56, -449, 303, 412);
    c.fillStyle = ink;
    c.fillRect(0, h, 36, -h);
    for (const y of [-433, -409, -76, -52]) {
      c.fillStyle = P.amber;
      c.fillRect(0, y, 36, 8);
    }
    c.translate(205, -242);
    oval(c, 0, 0, 99, 123, P.amber);
    oval(c, 0, 0, 94, 118, ink);
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      face(c, [[0, -14], [70, -54], [45, 0], [0, 14]], P.amber);
      face(c, [[0, 16], [43, 6], [30, 54], [0, 30]], P.amber);
      oval(c, 40, -21, 10, 8, ink);
      line(c, 'M0 -15 Q4 -50 26 -63', P.amber, 4);
      c.restore();
    }
    oval(c, 0, 5, 7, 42, P.amber);
    return;
  }

  c.transform(1, -rise / 396, 0, 1, 0, 0);
  for (let i = 4; i >= 0; --i) {
    c.save();
    c.translate(0, 5 * i);
    c.fillStyle = i ? '#c4bc9d' : wash(c, 380, [
      [0, '#948971'], [0.09, '#d8ceb6'], [0.3, '#fffbea'], [1, '#e5dfc7'],
    ]);
    const page = new Path2D('M0 -446 Q110 -493 380 -462 V-35 Q112 -68 0 -21Z');
    c.fill(page);
    c.strokeStyle = '#887f67';
    c.lineWidth = 1.8;
    c.stroke(page);
    c.restore();
  }
  line(c, 'M35 -425 Q163 -466 354 -441 V-65 Q175 -89 35 -54Z', '#928867', 2);
  for (let i = 0; i < 15; i++) {
    c.fillStyle = '#897e64';
    c.fillRect(340, -350 + i * 15, i % 5 ? 7 : 15, 2);
  }
}

// Each pair of ribs bounds a paper facet. The outer cuts and the inlaid
// scallops move with those same ribs, even while only one wing is testing.
const front = [[18,-38],[200,-138],[412,-205],[641,-227],[606,-136],[555,-57],[487,10],[394,57],[265,68],[16,20]];
const back = [[17,8],[422,10],[390,90],[332,158],[245,192],[173,164],[128,234],[81,153],[14,46]];
function fan(c, outline, amount, rear, test) {
  const pts = outline.map(([x,y], i) => {
    const fold = step(amount, 0.28 * x / 641, 0.69 + 0.31 * x / 641);
    const angle = (1 - fold) * (rear ? -0.12 : 0.19) - test * 0.29 * (x / 641);
    const dx = x * (0.44 + 0.56 * fold), dy = y * (0.56 + 0.44 * fold);
    return [dx * Math.cos(angle) - dy * Math.sin(angle),
      dx * Math.sin(angle) + dy * Math.cos(angle) + (i % 2 ? 1 : -1) * 11 * Math.sin(Math.PI * fold)];
  });
  const on = (i, r) => pts[i].map(v => v * r);
  face(c, pts, ink, '#f2ebcd', 6);
  for (let i = 1; i < pts.length - 2; ++i) {
    const j = i + 1;
    const band = (a,b,d,e,color) => face(c, [on(i,a), on(j,b), on(j,d), on(i,e)], color);
    const light = i % 2;
    const paper = light ? '#fff6d9' : '#c8c7aa';
    const green = light ? '#6dd692' : '#39986b';
    const tone = rear ? green : paper;
    band(0.04,0.04,0.86,0.86, mix('#587863', tone, amount));
    band(0.07,0.07,0.44,0.54, light ? '#286246' : '#184631');
    band(0.46,0.36,0.4,0.5, P.amber);
    band(0.86,0.86,0.98,0.98, ink);
    band(0.965,0.965,0.984,0.984, P.amber);
    face(c, [on(i,0.92), on(j,0.92), on(i,0.87)], paper);
    face(c, [[0,0], on(i,0.96), on(i,0.96).map((v,k) => v + (k ? 4 : 0))], ink);
  }
  const [x,y] = on(rear ? 3 : 4, rear ? 0.64 : 0.69);
  c.save();
  c.translate(x,y);
  c.rotate(Math.atan2(y,x));
  c.scale((rear ? 0.74 : 1) * (0.43 + amount * 0.57), 0.56 + amount * 0.44);
  for (const [r,color] of [[88,ink],[77,P.amber],[52,'#aa6930'],[44,ink],[25,'#326d50']]) {
    oval(c,0,0,r,r * 0.83,color);
  }
  oval(c, -16,-12,15,10,P.paper);
  c.restore();
}

function moth(c, t, spread, open) {
  const proof = step(t,1.7,2.14) - step(t,2.24,2.7);
  const beat = step(t,4.72,5.23) - step(t,5.23,5.88);
  const scale = 0.66 + spread * 0.34;
  for (const side of [-1,1]) {
    c.save();
    c.scale(side * (side < 0 ? open : 1), 1);
    // The trailing pair follows through after the leading edge stops.
    const trail = step(t,4.83,5.35) - step(t,5.35,6.12);
    c.save();
    c.transform(1 - 0.53 * trail, -0.035 * trail, 0, 1, 0, 0);
    fan(c,back,step(spread,0.18,1),true,0);
    c.restore();
    c.transform(1 - 0.53 * beat, -0.012 * beat, 0, 1, 0, 0);
    fan(c,front,spread,false,side > 0 ? proof : 0);
    c.restore();
  }
  c.scale(scale,scale);
  for (const side of [-1,1]) {
    c.save();
    c.scale(side < 0 ? -open : 1,1);
    const antenna = 'M8 -62 Q36 -150 116 -156';
    line(c,antenna,P.paper,9);
    line(c,antenna,ink,5);
    oval(c,112,-155,18,7,P.amber,-0.25);
    c.restore();
  }
  oval(c,0,40,29,112,ink);
  for (let i = 0; i < 6; ++i) oval(c,0,37 + i * 18,24 - i * 2,8,P.amber);
  oval(c,0,-12,37,58,ink);
  oval(c,0,-16,28,47,'#558b63');
  oval(c,0,-67,22,21,ink);
  ball(c,0,-16,17,MAT.lit);
  oval(c,0,-16,8,8,P.amber);
}

export default {
  id: 'showpiece',
  name: '/showpiece',
  caption: 'Push an artifact past what people expect from its kind',
  period: T,
  draw(c,t) {
    t = ((t % T) + T) % T;
    setLod(c);
    cached(c,'showpiece-stand',stand);
    const turn = step(t,0.12,1.44) - step(t,8.13,8.98);
    const hinge = Math.cos(Math.PI * turn);
    const open = Math.max(0,-hinge);
    const spread = step(t,2.78,4.72) - step(t,7.66,8.46);
    const flight = step(t,3.05,4.44) * 0.68 + step(t,5.19,5.94) * 0.32 - step(t,7.64,8.44);
    const tug = step(t,5.39,5.82) - step(t,6,6.46);
    const pitch = 1 - flight * 0.78;
    const y = lerp(-235,-282,flight);
    c.save();
    c.translate(960 - 198 * (1 - turn), FLOOR - 27);
    c.lineJoin = 'round';
    c.save();
    c.scale(1,pitch);
    c.save();
    leaf(c,false,tug);
    c.restore();
    if (open) {
      c.scale(-open,1);
      leaf(c,false,tug);
    }
    c.restore();
    if (flight > 0) {
      softGlow(c,0,-265,530,P.green,0.13 * flight);
      contactShadow(c,0,-50,350,32,0.56 * flight);
      for (const side of [-1,1]) {
        c.save();
        c.scale(side,1);
        contactShadow(c,75,-235*pitch + 2,59,7,0.74 * flight);
        face(c,[[0,y],[119,-235*pitch],[79,-235*pitch]],'#c9bc97',P.paper);
        face(c,[[0,y],[79,-235*pitch],[31,-235*pitch]],'#7c8166');
        c.restore();
      }
    }
    c.save();
    c.beginPath();
    c.rect(-(390 + 450 * spread) * open, -720, 1680, 820);
    c.clip();
    c.translate(0,y);
    moth(c,t,spread,open);
    c.restore();
    if (hinge > 0) {
      c.scale(hinge,1);
      leaf(c,true,0);
    }
    c.restore();
    lampFalloff(c,960,480,420,1140,0.62);
    grainOver(c,0.3,'soft-light');
  },
};
