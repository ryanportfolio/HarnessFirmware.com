// A travelling brass hammer cues three hoists, then frees the stuck mainsail.
import {
  MAT, P, seg, lerp, indexEase, setLod, cached, benchFinal, lampFalloff,
  grainOver, poly, prism, rect, rodV, rodH, ball, contactShadow, contactGlow,
  softGlow, dust,
} from '../kit.mjs';

const brass = { front: ['#ffe6a3', '#b07535'], top: '#ffeab8', side: '#784928',
  sil: '#daa65e', hi: '#fff3c8', line: '#a46930' };
const move = (t, a, b) => .5 - .5 * Math.cos(Math.PI * seg(t, a, b));
const snap = (t, a, b) => indexEase(seg(t, a, b));
const starts = [194, 1180, 1460];
const seats = [574, 942, 989];
const heights = [422, 211, 255];
const deck = [610, 285, 351];
const cues = [1.11, 1.85, 2.23];

function face(c, points, fill) {
  poly(c, points);
  c.fillStyle = fill;
  c.fill();
}
function line(c, points, color, width) {
  c.beginPath();
  for (const [x,y] of points) c.lineTo(x,y);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}
function frame(c) {
  c.translate(134,216);
  c.scale(.86,.72);
}

function dock(c) {
  benchFinal(c, 960, 500);
  c.save();
  frame(c);
  for (const x of [110, 1794]) {
    contactShadow(c,x,775,118,24);
    prism(c,rect(x-49,734,98,38),52,MAT.lit);
    prism(c,rect(x-25,117,50,616),36,MAT.metal);
    rodV(c,x,132,728,12,MAT.lit);
    for (const y of [165,690]) ball(c,x,y,10,MAT.lit);
  }
  prism(c,rect(69,93,1766,50),46,MAT.lit);
  rodH(c,80,1830,105,14,MAT.fresh);
  for (let x=100;x<1830;x+=20) line(c,[[x,142],[x,x%100 ? 134 : 126]],P.dim,3);
  // The slipway is also a full-size pattern for the folded pieces.
  c.save();
  c.setLineDash([15,13]);
  line(c,[[518,610],[712,751],[1192,751],[1402,610],[518,610]],'#60896b',4);
  line(c,[[611,591],[953,276],[953,591],[611,591]],'#60896b',4);
  line(c,[[966,591],[966,339],[1288,591],[966,591]],'#60896b',4);
  c.restore();
  for (const x of [530,1390]) {
    line(c,[[x,630],[x,597],[x+(x<960?35:-35),597]],P.green,6);
  }
  c.restore();
}

// Each sheet keeps a fixed grip point while its free edge unfolds.
function hull(c, open) {
  c.save();
  c.translate(-56,0);
  c.scale(.49+.51*open,1);
  const paper = c.createLinearGradient(0,0,0,141);
  paper.addColorStop(0,'#faf8eb');
  paper.addColorStop(1,'#b4b9ab');
  face(c,[[0,0],[884,0],[674,141],[194,141]],paper);
  face(c,[[0,0],[194,141],[422,141]],'#f7f5e9');
  face(c,[[884,0],[674,141],[422,141]],'#e6e5d7');
  const fold=162*(1-open);
  face(c,[[422-fold,0],[422,0],[422,141],[422-fold*.66,141]],'#8b9989');
  face(c,[[422,0],[422+fold,0],[422+fold*.66,141],[422,141]],'#fffef7');
  face(c,[[0,0],[884,0],[849,24],[33,24]],'#58cc7c');
  face(c,[[0,0],[442,0],[422,18],[26,18]],'#9ff2ae');
  line(c,[[193,139],[675,139]],'#787e70',5);
  line(c,[[35,25],[421,141],[849,25]],'#fffcf1',4);
  c.restore();
}
function sail(c, main, open, wind) {
  c.save();
  if (!main) {
    c.translate(-12,0);
    c.scale(-1,1);
  }
  const w = main ? 342 : 322;
  const h = (main ? 306 : 240) * (main ? .59+.41*open : 1);
  const bow = wind * (main ? 54 : -30);
  const g = c.createLinearGradient(-w,h,32,h*.4);
  g.addColorStop(0,'#c4c9b9');
  g.addColorStop(.65,'#fffdf1');
  g.addColorStop(1,'#dddccc');
  c.beginPath();
  c.moveTo(11,-10);
  c.quadraticCurveTo(11+bow,h*.49,11,h);
  c.quadraticCurveTo(-w*.45,h+wind*18,11-w,h);
  c.quadraticCurveTo(-w*.5+bow,h*.45,11,-10);
  c.fillStyle=g;
  c.fill();
  face(c,[[11,-10],[11-w,h],[-w*.36+bow*.4,h*.8]],main?'#fffef6':'#c4cbbd');
  face(c,[[11-w,h],[-w*.36+bow*.4,h*.8],[11,h]],main?'#bfc6b9':'#f9f9f0');
  line(c,[[11,-10],[-w*.36+bow*.4,h*.8],[11,h]],'#fffef3',3);
  if (main) {
    c.translate(-74+bow*.45,h*.57);
    face(c,[[0,-42],[12,-12],[39,0],[12,10],[0,42],[-11,10],[-39,0],[-11,-12]],'#1c633b');
    face(c,[[0,-42],[12,-12],[39,0],[0,0]],P.green);
  }
  c.restore();
}

function hoist(c, x, y, power, jam, release, age) {
  const mat = jam ? brass : power ? MAT.fresh : MAT.lit;
  rodV(c,x,133,y-27,16,MAT.lit);
  line(c,[[x-5,137],[x-5,y-32]],jam ? P.amber : power ? P.green : P.dim,4);
  rodV(c,x,133,146+(y-172)*.47,30,mat);
  prism(c,rect(x-38,100,76,57),16,mat);
  ball(c,x,128,19,MAT.metal);
  const color = jam ? P.amber : P.bright;
  if (power && !jam) softGlow(c,x,128,61,color,.6);
  ball(c,x,128,11,jam ? brass : power ? MAT.fresh : MAT.lit);
  // A pulse runs down the piston from the lead carriage to each jaw.
  if (age >= 0 && age < .42) {
    const u = age / .42, py = lerp(128,y-41,move(u,0,.86));
    softGlow(c,x,py,98,P.bright,.85*Math.sin(Math.PI*u));
    ball(c,x,py,19,MAT.fresh);
    contactGlow(c,x,y-36,(u-.7)/.3,85,P.green);
  }
  if (jam) {
    const pulse = .5+.5*Math.cos(10*(age-.8));
    softGlow(c,x,128,125,P.amber,.18+.2*pulse);
    face(c,[[x,85],[x+43,128],[x,171],[x-43,128]],P.amber);
    line(c,[[x,102],[x,133]],P.ink,11);
    line(c,[[x,141],[x,151]],P.ink,11);
  }
  for (const side of [-1,1]) {
    const jaw=x+side*(12+release*20);
    line(c,[[x,y-32],[jaw,y-15],[jaw,y+10]],'#080e0b',18);
    line(c,[[x,y-32],[jaw,y-15],[jaw,y+10]],power ? color : '#9aaea1',10);
  }
  prism(c,rect(x-27,y-50,54,30),12,mat);
}

function hammer(c,t) {
  const sweep=move(t,.94,2.37);
  const wind=move(t,3.46,4.23);
  const hit=snap(t,4.32,4.55);
  const rebound=move(t,4.51,4.69)-move(t,4.69,5.06);
  const up=move(t,4.53,4.83);
  const home=move(t,6.22,8.25);
  const x=145+1450*sweep-572*wind-878*home;
  c.save();
  c.translate(x,53);
  prism(c,rect(-83,-32,166,65),25,MAT.session,{hatch:true});
  rodH(c,-71,70,33,13,MAT.fresh);
  // Cock the mallet as the carriage brakes, then strike the stalled head.
  c.rotate(.04+.74*wind-.89*hit+.15*up+.31*rebound);
  rodH(c,-98,60,0,25,brass);
  prism(c,rect(-133,-43,73,79),15,brass);
  line(c,[[-129,24],[-64,24]],'#53331d',11);
  ball(c,0,0,26,MAT.lit);
  ball(c,0,0,15,brass);
  c.restore();
}

export default {
  id: 'conductor', name: '/conductor', caption: 'Lead several workers toward one goal', period: 10,
  draw(c,t) {
    t = ((t % 10) + 10) % 10;
    c.save();
    setLod(c);
    cached(c,'conductor-slipway',dock);
    c.save();
    frame(c);
    const reload=move(t,8.08,9.79);
    const launch=seg(t,6.1,8.37);
    const dx=1650*launch*launch;
    const wind=snap(t,5.65,6.46);
    const fall=snap(t,4.57,5.62);
    const jam=t>=2.65 && t<4.54;
    const grips=starts.map((start,i)=>{
      const go=i===1 ? move(t,1.86,2.72) : move(t,1.33+.45*i,3.46+.14*i);
      const lower=i===1 ? fall : move(t,1.14+.52*i,3.04+.34*i);
      const x=lerp(start,seats[i],go-move(t,5.64,7.38));
      const y=lerp(heights[i],deck[i],lower)+(i===1 ? 72*(move(t,1.86,2.65)-fall)-13*Math.sin(Math.PI*seg(t,2.65,2.9)) : 0);
      const reach=heights[i]+(i===2 ? 91 : 0);
      const feed=reach-460*(1-reload);
      const release=move(t,5.29,5.56)-move(feed,181,205);
      const tip=reload ? Math.max(205,feed) : lerp(y+(i===2 ? 91 : 0),205,move(t,5.53,6.52));
      return {x,y,release,tip};
    });
    contactShadow(c,960,764,552,43,.45);
    if (launch>0 && launch<1) {
      c.save();
      for (let i=0;i<13;i++) {
        const phase=((i*127+launch*580)%490)/490;
        c.globalAlpha=Math.sin(launch*Math.PI)*Math.sin(phase*Math.PI);
        const x=660+dx*.5-490*phase;
        const y=723+(i*29)%57;
        line(c,[[x,y],[x+40+(i*31)%180,y]],i%3 ? P.green : P.paper,3+i%4);
      }
      c.restore();
    }
    // Lower a new set from behind the beam as the boat clears the dock.
    c.save();
    c.beginPath();
    c.rect(0,145,2110,780);
    c.clip();
    if (reload) {
      for (let i=0;i<3;i++) {
        c.save();
        c.translate(starts[i],heights[i]-460*(1-reload));
        if (i===1) rodV(c,21,0,178,12,brass);
        if (i===0) hull(c,0);
        else sail(c,i===1,0,0);
        c.restore();
      }
    }
    c.translate(960+dx,751-10*Math.sin(launch*10));
    c.rotate(-.047*Math.sin(Math.PI*launch));
    c.translate(-960,-751);
    for (const i of [2,1,0]) {
      c.save();
      c.translate(t<5.64?grips[i].x:seats[i],grips[i].y);
      if (i===1) rodV(c,21,0,326*fall+178*(1-fall),12,brass);
      if (i===0) hull(c,move(t,2.43,3.41));
      else sail(c,i===1,fall,wind);
      c.restore();
    }
    if (wind) {
      rodV(c,963,283-60*wind,610,12,brass);
      face(c,[[963,283-60*wind],[963-151*wind,305-60*wind+8*Math.sin(launch*14)],[963,332-60*wind]],P.amber);
    }
    c.restore();
    rodH(c,96,1812,145,12,MAT.lit);
    for (const [left,right] of [[129,582],[837,1213],[1424,1776]]) {
      prism(c,rect(left,136,right-left,19),9,MAT.lit);
      line(c,[[left+7,151],[right-7,151]],P.ink,9);
    }
    grips.forEach(({x,tip,release},i)=>{
      const on=t>cues[i] && t<5.54;
      const cue=i===1 && t>=4.54 ? 4.54 : cues[i];
      hoist(c,x+(i===2?101:0),tip,on,i===1 && jam,release,t-cue);
    });
    hammer(c,t);
    contactGlow(c,942,98,(t-4.49)/.25,75,P.amber);
    dust(c,942,98,t-4.49,63,{ang:1.57,n:20});
    contactGlow(c,953,596,(t-4.95)/.36,150);
    dust(c,953,598,t-4.95,93,{ang:-1.57,spread:3,n:24});
    c.restore();
    lampFalloff(c,960,456,540,1420,.46);
    grainOver(c,.3,'soft-light');
    c.restore();
  },
};
