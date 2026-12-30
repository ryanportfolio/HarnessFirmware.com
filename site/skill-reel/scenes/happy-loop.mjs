// Paper high jump. The judges ride separate lifts behind the score box.
import {
  P, MAT, FLOOR, setLod, cached, benchFinal, contactShadow, lampFalloff,
  grainOver, softGlow, dust, rodH, rodV, rect, prism, ball, poly,
  seg, indexEase, rgba,
} from '../kit.mjs';

const tau = Math.PI*2, ground = 733;
const brass = {
  front: ['#ffe7a7', '#bf7f39'], top: '#fff0c4', side: '#805226',
  sil: '#9f6b35', hi: '#fff8d1', line: '#a4642c',
};
function move(t,a,b) {
  const u = seg(t,a,b);
  return u*u*(3-2*u);
}
const snap = (t,a,b) => indexEase(seg(t,a,b));

function circle(c,x,y,r,fill,stroke,width=3) {
  c.beginPath();
  c.arc(x,y,r,0,tau);
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.lineWidth = width;
    c.strokeStyle = stroke;
    c.stroke();
  }
}

function line(c,points,color,w) {
  c.beginPath();
  for (const p of points) c.lineTo(...p);
  c.lineWidth = w;
  c.strokeStyle = color;
  c.stroke();
}


function fold(c,color,...pts) {
  poly(c,pts);
  c.fillStyle = color;
  c.fill();
  c.lineWidth = 2;
  c.strokeStyle = '#fffde53b';
  c.stroke();
}

function bed(c) {
  benchFinal(c,930,492);
  c.translate(0,-28);
  contactShadow(c,960,FLOOR+13,975,78,.85);
  prism(c,rect(112,748,1660,43),155,MAT.lit);
  rodH(c,128,1750,770,9,MAT.metal);
  for (const x of [370,1220]) {
    prism(c,rect(x-206,735,380,14),105,MAT.fresh);
    for (let i=-3;i<=3;i++) {
      line(c,[[x+i*46,737],[x+i*46+14,728]],P.glow,4);
    }
  }
  for (const x of [139,649,950,1410,1745]) ball(c,x,770,8,brass);
  prism(c,rect(1450,324,297,376),61,MAT.metal);
  for (const x of [1479,1719]) rodV(c,x,340,690,17,MAT.lit);
  prism(c,rect(1427,643,349,156),81,MAT.lit);
  for (const x of [1441,1762]) for (const y of [658,784]) ball(c,x,y,6,brass);
}

function hurdle(c,t) {
  const rise = snap(t,5.64,6.09)+snap(t,6.09,6.57)-2*move(t,9.13,9.87);
  const hit = move(t,1.54,1.64)-snap(t,1.64,2.16);
  const y = 667-59*rise;
  for (const [x,h] of [[918,-44],[740,0]]) {
    const base = 756+h;
    prism(c,rect(x-59,base-26,118,33),45,MAT.lit);
    rodV(c,x,y+h-15,base-27,44,MAT.lit);
    for (let i=0;i<3;i++) {
      const v = 667+h-i*59;
      if (v<y+h-5) continue;
      circle(c,x,v,11,P.ink,'#78937c');
      if (rise>=i) circle(c,x,v,7,P.amber);
    }
  }
  c.save();
  c.translate(740,y);
  c.rotate(hit*.14);
  line(c,[[0,0],[178,-44]],'#794521',47);
  line(c,[[0,-6],[178,-50]],P.amber,39);
  for (let i=1;i<8;i+=2) {
    line(c,[[22*i,-6-i*5.5],[22*i+22,-11.5-i*5.5]],'#553621',39);
  }
  line(c,[[0,-22],[178,-66]],'#fff6c1a6',5);
  for (const [x,h] of [[178,-49],[0,-5]]) {
    circle(c,x,h,35,'#614321','#ffe7a7',5);
    ball(c,x,h,26,brass);
    line(c,[[x-11,h+6],[x+11,h-6]],'#58351e',6);
  }
  c.restore();
  const cue = move(t,5.42,5.58)-move(t,6.55,6.77);
  if (cue > 0) {
    c.save();
    c.globalAlpha *= cue;
    const tip = y-124-19*rise;
    line(c,[[779,tip+45],[824,tip],[869,tip+45]],P.amber,18);
    c.restore();
  }
}

function eye(c,x,y,r,dx,dy,blink,lids=false) {
  c.save();
  c.translate(x,y);
  if (blink && lids) {
    circle(c,0,0,r,'#82e88c',P.ink,5);
    c.beginPath();
    c.ellipse(0,0,r,r*(1-.96*blink),0,0,tau);
    c.clip();
  } else c.scale(1,1-.94*blink);
  circle(c,0,0,r,P.paper,P.ink,5);
  circle(c,dx,dy,r*.59,P.ink);
  circle(c,dx-r*.19,dy-r*.23,r*.16,'white');
  c.restore();
}

// A pleated kick folds out of the trailing sheet after the first miss.
function frog(c,t) {
  const out = seg(t,3.57,4.84), back = seg(t,6.83,8.36);
  const leap = out-back;
  const run = seg(t,1.15,1.55), bounce = seg(t,1.55,2.11);
  const x = 370+850*leap+202*(run-bounce);
  const lift = 4*(61*run*(1-run)+93*bounce*(1-bounce)
    +245*out*(1-out)+357*back*(1-back));
  const bend = (a,b,d)=>move(t,a,b)-move(t,b,d);
  const squash = bend(.87,1.09,1.19)+bend(2.08,2.17,2.42)+bend(3.24,3.52,3.61)
    +bend(4.8,4.91,5.18)+bend(6.33,6.77,6.88)+bend(8.32,8.44,8.74);
  const turn = move(t,5.19,5.49)-move(t,9.16,9.53);
  const kick = bend(3.53,3.71,4.08)+bend(6.79,7,7.4);
  const pleat = snap(t,2.46,3.17)-move(t,9.56,9.93);
  const blink = bend(1.51,1.59,1.92);
  contactShadow(c,x,ground,182-lift*.21,24,.8-lift*.0014);
  c.save();
  c.translate(x,ground-lift);
  const tuck = .16*Math.sin(Math.PI*leap);
  c.scale(1-tuck,1-tuck);
  c.scale(1+.12*squash,1-.33*squash);
  const side = Math.cos(turn*Math.PI);
  const front = 1-side*side;
  if (front>0) {
    // The folded chest and far foot swing into view through the turn.
    c.save();
    c.translate(28*side,0);
    c.scale(Math.sqrt(front),1);
    for (const s of [-1,1]) {
      c.save();
      c.scale(s,1);
      fold(c,'#49b95a',[0,-146],[117,-1],[-1,-1]);
      fold(c,'#c8ff91',[78,-72],[129,0],[51,0]);
      fold(c,'#efffcf',[-1,-91],[104,-94],[-1,-12]);
      fold(c,'#6cef85',[-1,-170],[79,-158],[109,-91],[-1,-86]);
      fold(c,'#b9ffab',[-1,-170],[79,-158],[109,-91]);
      line(c,[[-1,-86],[97,-94]],P.ink,6);
      circle(c,18,-117,5,P.ink);

      c.restore();
    }
    c.restore();
  }
  c.save();
  c.scale(side,1);
  c.rotate(-.18*Math.sin(tau*run)-.32*Math.sin(Math.PI*bounce)
    -.31*Math.sin(tau*out)-.34*Math.sin(tau*back));
  const heel = [-151-104*kick,0];
  fold(c,'#267749',[-98,-71],heel,[71,-14]);
  fold(c,'#cefbb1',[-120,-53],[35,-151],[132,-83],[64,-8]);
  fold(c,'#4dc975',[-143,-45],[-8,-164],[66,-114],[-21,-28]);
  fold(c,'#a8ffb3',[-143,-45],[-8,-164],[-57,-68]);
  fold(c,'#27814d',[31,-86],[98,-18],[156,-2],[59,-2]);
  fold(c,'#81ee84',[31,-86],[59,-2],[5,-2]);
  fold(c,'#ceffa8',[59,-2],[94,-24],[156,-2]);
  fold(c,'#398952',[-135,-9],[-45,-108],[0,-32]);
  fold(c,'#a1fc86',heel,[-45,-108],[-25,-48]);
  fold(c,'#49b95a',heel,[-25,-48],[4,0]);
  for (let i=0;i<3;i++) {
    const p = pleat*move(t,2.42+i*.15,2.82+i*.15);
    const a = [heel[0]+(i*42+15)*(1+.67*kick),0];
    const b = [a[0]+(42+28*kick),0];
    const tip = [a[0]+(36+17*kick)*p,-(60+19*i+28*kick)*p];
    fold(c,'#1a653c',a,tip,b);
    fold(c,'#c8ff91',a,tip,[a[0]+21+14*kick,0]);
    // Catch the light on each new crease as the spring leg unfolds.
    const shine = seg(t,2.49+i*.15,3.04+i*.15);
    if (shine>0 && shine<1) {
      const strength = Math.sin(Math.PI*shine);
      line(c,[a,tip,b],rgba(P.amber,strength),10);
      softGlow(c,...tip,76,P.amber,.65*strength);
    }
  }

  fold(c,'#6cef85',[-18,-117],[22,-178],[117,-155],[167,-98],[70,-71]);
  fold(c,'#b9ffab',[22,-178],[117,-155],[167,-98]);
  fold(c,'#319e5b',[-18,-117],[70,-71],[31,-65]);
  fold(c,'#efffcf',[37,-80],[167,-98],[102,-48]);
  line(c,[[61,-88],[98,-82],[164,-99]],P.ink,6);
  circle(c,133,-121,5,P.ink);
  circle(c,20,-107,13,'#ffb26c');
  c.restore();
  const near = side>=0 ? 1 : -1;
  eye(c,109*side+58*(near-side),-159-2*front,32+6*front,9*side,-2,blink,true);
  eye(c,41*side-58*(near-side),-163+2*front,43-5*front,12*side,-4,blink,true);
  c.restore();
  for (const a of [1.55,2.11,3.57,4.84,6.83,8.36]) {
    dust(c,a===1.55?731:a===4.84||a===6.83?1220:370,a===1.55?667:ground,t-a,71,
      {ang:-Math.PI/2,spread:3.4,n:17});
  }
}

function judge(c,t,i) {
  const enter = [0,2.75,6.32][i], result = [1.77,4.93,8.45][i];
  const up = (i ? snap(t,enter,enter+(i===2 ? .46 : .58)) : 1+snap(t,9.46,9.96))
    -move(t,[2.32,5.43,9.1][i],[2.74,5.76,9.46][i]);
  if (up<=0) return;
  const nod = snap(t,result,result+.28)-snap(t,result+.21,result+.59);
  const progress = seg(t,[1.13,3.57,6.83][i],result);
  const gaze = Math.sin(Math.PI*progress);
  const look = i===0 ? -15 : i===1 ? -17+11*progress : -6-11*progress;
  const blink = move(t,result,result+.06)-move(t,result+.06,result+.18);
  c.save();
  c.beginPath();
  c.rect(1300,0,600,644);
  c.clip();
  c.translate(1597,463+425*(1-up)+26*nod);
  // The owl shakes its head. The next judges follow the jump and nod.
  const shake = i===0 ? Math.sin(tau*seg(t,1.81,2.29)) : 0;
  c.rotate(-.08+.16*gaze+.16*shake);
  const coat = ['#b78047','#ee843b','#6f8899'][i];
  const light = ['#f4c377','#ffc46c','#bacdda'][i];
  fold(c,coat,[-132,206],[-77,24],[75,24],[140,206]);
  for (const s of [-1,1]) {
    c.save();
    c.scale(s,1);
    if (i===2) {
      circle(c,106,-99,50,light,P.ink,5);
      circle(c,106,-99,30,P.ink);
    } else {
      const top = [160,i===1?-217:-157];
      fold(c,coat,[37,-84],top,[142,8]);
      fold(c,'#653f29',[78,-85],[145,top[1]+45],[127,-30]);
    }
    fold(c,coat,[0,-112],[117,-94],[164,14],[0,124]);
    fold(c,light,[0,-112],[117,-94],[0,4]);
    fold(c,P.paper,[0,37],[164,14],[88,88],[0,124]);
    if (i===2) fold(c,'#253034',[26,-75],[114,-44],[129,60],[52,34]);
    if (!i) circle(c,69,-9,78,P.paper,'#70492c',4);
    eye(c,68,-10,i===0?53:38,s*look,12-(i===0?7:24)*gaze,blink);
    if (!i && s===-1) {
      circle(c,68,-10,64,'#ffea9211','#764922',12);
      circle(c,68,-10,64,'transparent','#ffdc88',6);
      line(c,[[125,23],[155,97],[153,156]],P.amber,5);
    }
    if (i) fold(c,P.ink,[27,-52],[112,-77],[108,-59],[34,-42]);
    c.restore();
  }
  if (!i) fold(c,P.amber,[-28,29],[28,29],[0,75]);
  else fold(c,P.ink,[-38,62],[38,62],[16,91],[-12,91]);
  for (const s of [-1,1]) {
    circle(c,s*104,174,38,light,P.ink,4);
    for (const j of [-1,1]) line(c,[[s*104+j*10,177],[s*104+j*10,203]],coat,5);
  }
  c.restore();
}

function score(c,t) {
  c.lineCap = c.lineJoin = 'round';
  for (const [i,x] of [1519,1681].entries()) {
    const fail = !i && t<3;
    const a = fail ? move(t,1.77,1.9)-move(t,2.55,2.93)
      : move(t,i?8.45:4.93,i?8.58:5.06)-move(t,9.21,9.62);
    const color = fail?P.amber:P.bright;
    circle(c,x,721,64,P.ink,'#728871',4);
    if (!a) continue;
    softGlow(c,x,721,157,color,.32*a);
    circle(c,x,721,58,rgba(color,a));
    if (fail) {
      for (const s of [-1,1]) line(c,[[x-23,721+s*23],[x+23,721-s*23]],P.ink,16);
    } else line(c,[[x-30,720],[x-9,744],[x+34,696]],P.ink,16);
  }
}

export default {
  id:'happy-loop', name:'/happy-loop', period:10,
  caption:'A fresh critic each round, a tougher test after the first yes',
  draw(c,t) {
    t = ((t%10)+10)%10;
    setLod(c);
    cached(c,'happy-paper-bed',bed);
    c.save();
    c.translate(0,-28);
    hurdle(c,t);
    frog(c,t);
    for (let i=0;i<3;i++) judge(c,t,i);
    score(c,t);
    c.restore();
    lampFalloff(c,960,508,635,1430,.48);
    grainOver(c,.29);
  },
};
