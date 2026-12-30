// Split chronograph. Angles run clockwise from twelve o'clock. Each trace
// measures the same press stroke. Only a reviewed trace can move up a lane.
import {
  P, MAT, FLOOR, lerp, seg, mix, setLod, cached, benchFinal, grainOver, lampFalloff,
  contactShadow, contactGlow, softGlow, prism, rect, poly, rodH, rodV,
} from '../kit.mjs';

const X = 960, Y = 708, start = -1.32, slow = .86, fast = -.13;
const smooth = u => u * u * (3 - 2 * u);
const step = (t,a,b) => smooth(seg(t,a,b));
const windowAt = (t,a,b,c,d) => step(t,a,b) - step(t,c,d);
const point = (a,r) => [X + Math.sin(a)*r, Y - Math.cos(a)*r];
const steel = '#91a99a', brass = '#c89a54', dark = '#0c1712', jade = '#087348';

function circle(c,x,y,r,fill) {
  c.beginPath();
  c.arc(x,y,r,0,2*Math.PI);
  c.fillStyle = fill;
  c.fill();
}
function line(c,points,color,width) {
  c.beginPath();
  for (const p of points) c.lineTo(...p);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}
function arc(c,r,a,b,color,width) {
  if (b <= a) return;
  c.beginPath();
  c.arc(X,Y,r,a-Math.PI/2,b-Math.PI/2);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}
function metal(c,x,y,r,warm=false) {
  const g = c.createLinearGradient(x-r,y-r,x+r,y+r);
  const colors = warm ? ['#916537','#ffe6a5','#d3a159','#744527','#f5c87d']
    : ['#668173','#e7eee0','#7f9b88','#334c40','#afc9af'];
  colors.forEach((v,i) => g.addColorStop(i/4,v));
  circle(c,x,y,r+3,dark);
  circle(c,x,y,r,g);
}
function bolt(c,x,y,r=9) {
  metal(c,x,y,r);
  line(c,[[x-r*.6,y+r*.43],[x+r*.6,y-r*.43]],dark,r*.32);
}
function housing(c) {
  benchFinal(c,960,540);
  contactShadow(c,980,FLOOR,800,30,.85);
  prism(c,rect(220,711,1480,61),65,MAT.lit,{sil:4});
  rodH(c,224,1694,749,12,MAT.metal);
  for (const side of [-1,1]) {
    const x = X+side*619;
    prism(c,rect(x-118,497,236,215),46,MAT.metal,{sil:4});
    prism(c,rect(x-128,480,256,26),52,MAT.lit,{sil:3});
    for (const k of [-1,1]) {
      rodV(c,x+106*k,506,706,12,MAT.lit);
      bolt(c,x+k*105,492,6);
      bolt(c,x+k*105,736);
    }
  }
  // Recessed enamel arc and a milled brass chapter ring.
  for (const [dx,dy,col] of [[32,-17,'#405949'],[14,-9,'#1a281e'],[0,0,dark]]) {
    c.save();
    c.translate(dx,dy);
    arc(c,240,-Math.PI/2,Math.PI/2,col,480);
    c.restore();
  }
  for (const [r,w,col] of [[463,26,'#40584c'],[471,3,steel],[446,8,brass],
    [437,4,'#ffdea1'],[295,274,'#e8e6d5'],[164,14,brass],[152,6,'#644823']])
    arc(c,r,-Math.PI/2,Math.PI/2,col,w);
  for (let i=-30;i<=30;i++) {
    const a=i*.044;
    line(c,[point(a,426),point(a,i%5?409:391)],'#34463b',i%5?2.5:6);
    if (!(i%5)) line(c,[point(a,211),point(a,384)],'#b8beab',2);
    if (!(i%10)) bolt(c,...point(a,462),8);
  }
  for (const r of [354,261]) arc(c,r,start,1.32,'#c2c8b8',48);
  line(c,[point(start,215),point(start,426)],dark,9);
  for (let i=-12;i<=12;i++) line(c,[point(i*.11,111),point(i*.11,138)],brass,4);
  for (const x of [543,1377]) bolt(c,x,740,12);
}
function gear(c,x,y,r,angle,col) {
  c.save();
  c.translate(x,y);
  c.rotate(angle);
  const teeth=[];
  for(let i=0;i<16;i++) for(const k of [0,.12,.58,.7]) {
    const a=(i+k)*Math.PI/8, d=(k===0||k===.7)?.83*r:r;
    teeth.push([Math.sin(a)*d,Math.cos(a)*d]);
  }
  poly(c,teeth);
  c.fillStyle=col;
  c.fill();
  circle(c,0,0,r*.68,dark);
  for(let i=0;i<3;i++) {
    c.rotate(Math.PI/3);
    line(c,[[-r*.7,0],[r*.7,0]],col,r*.14);
  }
  metal(c,0,0,r*.34,true);
  bolt(c,0,0,r*.17);
  c.restore();
}
function ticket(c,x,y) {
  prism(c,[[x-38,y-59],[x+15,y-59],[x+38,y-36],[x+38,y+59],[x-38,y+59]],12,MAT.ivory);
  circle(c,x-20,y-40,7,dark);
  for(let i=0;i<4;i++) line(c,[[x-24,y+i*10],[x+22-i%2*11,y+i*10]],'#607368',4);
}
function trace(c,r,end,col,ink,alpha,progress) {
  if (alpha<=0 || end<=start) return;
  c.save();
  c.globalAlpha*=alpha;
  arc(c,r,start,end,col,30);
  arc(c,r+9,start,end,ink,3);
  c.globalAlpha*=seg(progress,.85,1);
  for(const da of [-.086,0,.086]) {
    const p=point(end+da,r);
    circle(c,...p,15,dark);
    circle(c,...p,10,ink);
  }
  c.restore();
}
function hand(c,a,r,color) {
  c.save();
  c.translate(X,Y);
  c.rotate(a);
  const shape=[[-24,0],[-10,-r+45],[0,-r],[10,-r+45],[24,0]];
  c.save();
  c.translate(8,9);
  poly(c,shape);
  c.fillStyle='rgba(10,23,17,.25)';
  c.fill();
  c.restore();
  poly(c,shape);
  c.lineWidth=7;
  c.strokeStyle=dark;
  c.stroke();
  c.fillStyle=color;
  c.fill();
  line(c,[[0,-88],[0,-r+58]],'#ffffdc',3);
  c.restore();
}
function review(c,side,x,y,u,result,uncertain=false) {
  if(u<=0) return;
  const bx=side<0?110:1810, by=723;
  const cx=lerp(bx+side*290,x,u), cy=lerp(570,y,u)-92*Math.sin(Math.PI*u);
  const elbow=[lerp(bx+side*300*(1-u),cx,.4),cy+132];
  const col=uncertain?P.amber:P.bright;
  const chain=[[bx+side*300*(1-u),by],elbow,[cx,cy]];
  const a=Math.atan2(elbow[1]-cy,elbow[0]-cx);
  chain[2]=[cx+100*Math.cos(a),cy+100*Math.sin(a)];
  for(const [w,v] of [[45,dark],[36,P.green],[28,'#214333']]) line(c,chain,v,w);
  for(const p of chain.slice(0,2)) {
    circle(c,...p,34,dark);
    circle(c,...p,30,P.green);
    bolt(c,...p,21);
  }
  c.save();
  c.beginPath();
  c.arc(cx,cy,111,0,2*Math.PI);
  c.arc(cx,cy,81,0,2*Math.PI,true);
  c.clip();
  metal(c,cx,cy,107);
  circle(c,cx,cy,101,P.green);
  circle(c,cx,cy,94,'#133022');
  c.restore();
  circle(c,cx,cy,82,'rgba(10,35,23,'+(.46+.49*result)+')');
  c.beginPath();
  c.arc(cx,cy,73,3.62,4.6);
  c.strokeStyle='#f4ffdf';
  c.lineWidth=5;
  c.stroke();
  softGlow(c,cx,cy,146,col,.18+.13*result);
  c.save();
  c.translate(cx,cy);
  c.globalAlpha*=1-result;
  for(const s of [-1,1]) {
    const dx=s*(49-22*u);
    const bracket=[[dx+s*18,-26],[dx,-26],[dx,26],[dx+s*18,26]];
    line(c,bracket,dark,17);
    line(c,bracket,P.paper,10);
  }
  c.globalAlpha=result;
  c.lineCap='round';
  c.lineJoin='round';
  if(uncertain) {
    for(const k of [-15,15]) line(c,[[-40,k],[40,k]],col,14);
  } else line(c,[[-43,1],[-12,32],[48,-34]],col,18);
  c.restore();
}
export default {
  id: 'perf-loop',
  name: '/perf-loop',
  caption: 'Run measured optimization rounds with independent review',
  period: 10,
  draw(c,t) {
    t=((t%10)+10)%10;
    setLod(c);
    cached(c,'perf-chrono',housing);
    c.save();
    c.lineJoin='round';
    // Each completed run indexes the drive by a third.
    const base=step(t,.14,1.36), first=step(t,1.72,2.39);
    const promote=step(t,4.45,5.08), next=step(t,5.61,6.29);
    const amber=step(t,7.2,7.46), reject=step(t,8.38,8.94);
    const rewind=step(t,9.14,9.91);
    const drive=base+first+next;
    const trial=windowAt(t,1.43,1.71,4.45,5.08)+windowAt(t,5.23,5.6,8.38,8.94);
    c.save();
    c.beginPath();
    c.rect(240,511,204,175);
    c.clip();
    ticket(c,290,611);
    ticket(c,383,611+150*(1-trial));
    c.restore();
    prism(c,rect(224,679,233,32),16,MAT.lit,{sil:3});
    const winner=mix(steel,P.green,promote-rewind);
    const insertion=step(t,1.43,1.71);
    const slide=t<5.1?insertion:trial;
    gear(c,1579,599,86,drive*Math.PI*2/3,winner);
    c.save();
    c.globalAlpha=seg(slide,0,.42)*(t<5.1?1-promote:1);
    if(c.globalAlpha>0) gear(c,1579+326*(1-slide),599,86,drive*Math.PI*2/3,
      t<5.1?P.green:mix(P.green,P.amber,amber));
    c.restore();
    const old=lerp(start,slow,base);
    const gain=lerp(start,fast,first-rewind);
    const test=lerp(start,fast+.032,next-reject);
    trace(c,354,old,'#55655f',P.paper,1-promote,base);
    trace(c,261+93*promote,gain,jade,P.bright,1,first-rewind);
    trace(c,261,test,mix(jade,'#b0782f',amber),mix(P.bright,P.amber,amber),1,next-reject);
    const inspect=windowAt(t,2.34,2.83,4.35,4.65);
    if(inspect>0) {
      c.save();
      c.globalAlpha=inspect;
      arc(c,310,fast,slow,brass,10);
      for(const a of [fast,slow]) line(c,[point(a,286),point(a,332)],'#88511e',9);
      c.restore();
    }
    hand(c,lerp(old,gain,promote),327,mix('#e3ad5b',P.green,promote-rewind));
    if(trial>0) {
      c.save();
      c.globalAlpha=trial;
      hand(c,t<5.1?gain:test,236,t<5.1?P.green:mix(P.green,P.amber,amber));
      c.restore();
    }
    gear(c,X,Y,79,drive*Math.PI*2/3,brass);
    review(c,1,1120,506,windowAt(t,2.4,2.98,3.72,4.35),step(t,3.02,3.24));
    review(c,-1,344,598,windowAt(t,3.22,3.76,4.46,4.98),step(t,3.87,4.07));
    review(c,1,917+12*Math.sin(26*t)*windowAt(t,7,7.19,7.45,7.63),533,
      windowAt(t,6.32,6.98,8.06,8.71),step(t,7.2,7.44),true);
    contactGlow(c,X,Y,(t-5.08)/.25,130);
    c.restore();
    lampFalloff(c,X,540,460,1260,.52);
    grainOver(c,.3,'soft-light');
  },
};
