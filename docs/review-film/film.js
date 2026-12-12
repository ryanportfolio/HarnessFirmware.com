import { swallow } from './swallow.js';
import { valley } from './valley.js';

export const duration = 42;
export const chapters = [0, 5, 11, 16, 21, 26, 32, 37];
export const captions = [
  [1.8, 5, 'Why did all nine freeze?', 'freeze?'],
  [5.05, 11, 'Harness Firmware asks a second model', 'second'],
  [11, 16, 'One error stopped the loop all nine shared', 'shared'],
  [16, 21, 'Reproduce the bug on resize', 'bug'],
  [21, 26, 'Skip just the failed animation', 'just'],
  [26, 32, 'Repeat the same test', 'same'],
  [32, 37, 'One fresh review checks the fix', 'One'],
  [37.55, 42, 'Review with another model, retest, then review again', null],
].map(([start,end,text,accent]) => ({start,end,text,accent}));
const ink='#0f1210', paper='#f3f3ec', green='#53db76', amber='#efc87e', gray='#b2b5ab';
const display='Lineal', mono='"Departure Mono"', body='"Harness Text"';
const clamp = n => Math.max(0,Math.min(1,n));
const mix = (a,b,v) => a+(b-a)*v;
const ease = x => (x=clamp(x), x<.5 ? 4*x*x*x : 1-4*(1-x)**3);
const step = (t,a,b) => ease((t-a)/(b-a));
const out = n => 1-(1-clamp(n))**3;
const tau = 2*Math.PI;
// Four folds of the original mark, from site/assets/harness-mark.svg.
const mark = ['M47 65 123 21v168l-76-30Z','m232 21 76 44v103l-76-28Z','m47 172 76 30v108l-76-25Z','m134 115 174 64v105l-76 26v-84l-98-32Z'].map(d=>new Path2D(d));

export function createFilm(c) {
  const sky=document.createElement('canvas');
  sky.width=1800; sky.height=880;
  valley(sky.getContext('2d'),sky.width,sky.height);
  const rect=(x,y,w,h,color)=>{ c.fillStyle=color; c.fillRect(x,y,w,h); };
  function layer(alpha,paint) {
    if (alpha<=0) return;
    c.save(); c.globalAlpha*=clamp(alpha); paint(); c.restore();
  }
  function font(face,size) {
    c.font=`${face===display?'781':face===body?'500':face==='Fraunces'?'italic 600':'400'} ${size}px ${face}`;
  }
  function text(str,x,y,size,color=paper,face=mono,align='left') {
    font(face,size); c.fillStyle=color; c.textAlign=align; c.fillText(str,x,y);
  }
  function line(coords,color,width=3) {
    c.beginPath(); c.strokeStyle=color; c.lineWidth=width;
    for (let i=0;i<coords.length;i+=2) c.lineTo(coords[i],coords[i+1]);
    c.stroke();
  }
  function shape(coords,color) {
    c.beginPath(); c.fillStyle=color;
    for (let i=0;i<coords.length;i+=2) c.lineTo(coords[i],coords[i+1]);
    c.closePath();c.fill();
  }
  // Light catches both the drawing board and the ridge of each paper fold.
  const pool=c.createRadialGradient(970,540,120,970,540,1060);
  pool.addColorStop(0,'#1a3024'); pool.addColorStop(1,ink);
  function wash(x,y,w,h,a,b) {
    const g=c.createLinearGradient(x,y,x+w,y+h);
    g.addColorStop(0,a); g.addColorStop(1,b);
    return g;
  }
  function heading(t,cap) {
    const words=cap.text.split(' '), end=cap.end===duration;
    const size=end?55:cap.text.length>36?78:100;
    const type=w=>end?body:w===cap.accent?'Fraunces':display;
    const gap=size*.235;
    const widths=words.map(w=>{font(type(w),size);return c.measureText(w).width});
    const total=widths.reduce((a,b)=>a+b)+gap*(words.length-1);
    let x=end?960-total/2:98;
    words.forEach((word,i)=>{
      const u=out((t-cap.start-i*.065)/.38);
      const v=end?1:1-step(t,cap.end-.28,cap.end);
      layer(u*v,()=>text(word,x,(end?755:139)+24*(1-u),size,type(word)==='Fraunces'?green:paper,type(word)));
      x+=widths[i]+gap;
    });
  }

  const birdWidth=(height,index)=>height*(1.03+.025*Math.sin(index*5));
  const resizedHeight=706;
  // The same motion and the same resize for all three runs. Only the guard changes.
  function flock(local,mode) {
    const repaired=mode==='after', hit=1.72;
    const resize=step(local,.64,hit), broken=local>=hit;
    const w=mix(1720,1390,resize), h=mix(786,resizedHeight,resize);
    const x=100, y=202+(786-h)/2, cw=w/3, ch=h/3;
    const time=broken && !repaired?hit:local;
    c.save();
    // Start close enough to read the creases, then reveal the other windows.
    const pull=mode==='open'?1-step(local,.04,.78):0;
    const lens=1+3.36*pull;
    c.translate(960,595-56*pull); c.scale(lens,lens); c.translate(-960,-595);
    rect(x-3,y-3,w+6,h+6,'#77877a');
    c.drawImage(sky,x,y,w,h);
    for(let i=0;i<9;i++) {
      const col=i%3, row=Math.floor(i/3), fail=i===4 && broken;
      const bx=x+cw*col, by=y+ch*row;
      c.save(); c.beginPath();c.rect(bx,by,cw,ch);c.clip();
      const phase=time*tau*1.22+i*1.03+Math.sin(i*4.7)*.5;
      const bw=birdWidth(ch,i);
      const px=bx+cw*(.5+.072*Math.sin(time*2.7+i*3.4));
      const py=by+ch*(.5+.044*Math.sin(phase-.82));
      if(fail) {
        rect(bx,by,cw,ch,wash(bx,by,cw,ch,'#503e24','#241d13'));
        shape([bx,by,bx+62,by,bx,by+62],amber);
        swallow(c,bx+cw*.5,by+ch*.5,bw,0.6,true);
        c.strokeStyle=amber;c.lineWidth=11;c.strokeRect(bx,by,cw,ch);
      } else swallow(c,px,py,bw,phase);
      c.restore();
    }
    for(let i=1;i<3;i++) {
      line([x+cw*i,y,x+cw*i,y+h],ink,7);
      line([x,y+ch*i,x+w,y+ch*i],ink,7);
    }
    // Draw the grab handle through the same opening lens as the grid.
    const cornerX=x+w, cornerY=y+h;
    const drag=step(local,.41,.78)*(1-step(local,hit+.15,hit+.6));
    layer(drag,()=>{
      // The two ends meet when the drag lands, before the failure.
      const gap=25*(1-step(local,1.33,1.66));
      if(gap) {
        line([cornerX-70,cornerY,cornerX-gap,cornerY],paper,8);
        line([cornerX,cornerY-gap,cornerX,cornerY-70],paper,8);
      } else line([cornerX-70,cornerY,cornerX,cornerY,cornerX,cornerY-70],paper,8);
      const a=cornerX+6,b=cornerY+6;
      c.save();c.translate(a,b);c.rotate(Math.PI/4);
      shape([-42,0,-16,-19,-16,-5,16,-5,16,-19,42,0,16,19,16,5,-16,5,-16,19],paper);c.restore();
    });
    c.restore();
    const color=repaired?green:amber;
    layer(step(local,hit+.15,hit+.6),()=>{
      const cx=1662;
      text(mode==='open'?'RESIZE':repaired?'AFTER':'BEFORE',cx,420,32,color,mono,'center');
      text(repaired?'8 of 9':'0 of 9',cx,615,96,color,display,'center');
      text('moving',cx,692,48,paper,body,'center');
    });
    layer(1-pull,()=>text('PR #24 · REENACTMENT',100,1042,mode==='open'?32:26,gray));
    if(mode==='open') {
      layer(step(local,2.22,2.55),()=>text('Codex caught this in review',1820,1042,37,paper,body,'right'));
      layer(step(local,hit,hit+.38),()=>text('One animation failed',795,1029,44,amber,body,'center'));
    } else {
      layer(step(local,1.11,1.5),()=>text('RESIZE TEST',1820,1042,28,gray,mono,'right'));
      if(repaired) layer(step(local,hit,hit+.45),()=>text('Still image',795,1029,44,amber,body,'center'));
    }
  }

  function sheet(w,h,fill) {
    const x=-w/2,y=-h/2,r=Math.min(66,w*.135);
    const edge=[x,y,-x-r,y,-x,y+r,-x,-y,x,-y];
    c.save();c.translate(10,16);shape(edge,'#060c0859');c.restore();
    shape(edge,fill===paper?wash(x,y,w,h,'#fffef5','#dce5d9'):fill);
    // A dog-ear, with the cast shadow confined to the sheet.
    shape([-x-r,y,-x,y+r,-x-r-12,y+r+16],'#14291c29');
    shape([-x-r,y,-x,y+r,-x-r,y+r],wash(-x-r,y,r,r,'#93ab99','#d6e5d8'));
    rect(x,y,Math.min(9,w*.025),h,'#a5baaa');
  }

  // A change crosses the space without the builder's conversation. The five
  // copies represent independent reading contexts, not five model vendors.
  function handoff(t) {
    const move=step(t,5.66,7.16), focus=step(t,10,11.44);
    const l=460, r=1400;
    layer(step(t,4.97,5.47)*(1-step(t,10,10.76)),()=>{
      text('Claude Opus',l,311,68,paper,display,'center');
      text('CO-AUTHOR',l,369,32,gray,mono,'center');
      text('Codex',r,311,68,green,display,'center');
      text('/codex-fullreview',r,369,36,green,mono,'center');
      line([885,249,885,955],'#39493d',2);
      layer(move,()=>text('Reviewers never see this chat',l,993,40,paper,body,'center'));
      c.save();c.translate(l,683);c.rotate(-.065);sheet(490,420,'#a7b7a7');
      for(let i=0;i<3;i++) {
        const left=i!==1, x=left?-182:-82, y=-142+106*i;
        const fill=left?'#496650':'#ecf4e7';
        rect(x,y,266,74,fill);
        const tip=left?x:x+266;
        shape([tip,y+70,tip,y+92,tip+(left?28:-28),y+70],fill);
        for(let j=0;j<3;j++)rect(x+45+j*38,y+31,14,14,left?paper:ink);
      }
      c.restore();
      line([784,672,963,672],green,4);line([935,651,963,672,935,693],green,4);
      layer(step(t,7.35,7.91),()=>text('5 fresh reviewers',r,993,44,green,body,'center'));
    });
    // Independent reading copies open to different lines. The one that catches
    // the missing scene keeps its place as we move in, without a second sheet.
    for(const j of [0,4,1,3,2]) {
      const center=j===2;
      const spread=step(t,6.78+.06*Math.abs(j-2),7.98+.06*Math.abs(j-2));
      const join=step(t,4.41,5.39);
      const x=mix(mix(795,mix(l,r,move),join)+(j-2)*168*spread,960,focus);
      const y=mix(mix(595,686,join)-88*Math.sin(join*Math.PI)-126*Math.sin(move*Math.PI),600,focus);
      const sw=mix(mix(462,157,spread),1600,focus);
      const sh=mix(mix(235,422,join)-122*spread,666,focus);
      layer(center?step(t,4.44,4.76):spread*(1-step(t,10,10.54)),()=>{
        c.translate(x,y);c.rotate(-.13*Math.sin(join*Math.PI)+.11*Math.sin(move*tau));
        sheet(sw,sh,paper);
        layer(1-step(t,4.64,5.16),()=>swallow(c,0,0,birdWidth(resizedHeight/3,4),.6,true));
        layer(step(t,4.91,5.31)*(1-step(t,10.34,10.84)),()=>{
          const start=-sw/2+sw*.125;
          layer(1-step(t,6.91,7.42),()=>text('cards.mjs',start,-118,36,ink));
          const read=step(t,7.62+j*.097,8.65+j*.097);
          const row=mix(-1,[1,3,2,4,0][j],read);
          const dy=mix(40,43,spread);
          const top=mix(-55,-93,spread);
          const found=center?step(t,8.94,9.34):0;
          layer(read,()=>rect(start-6,top+dy*row-11,sw*.81,34,found>.01?amber:green));
          for(let i=0;i<5;i++)rect(start+i%2*sw*.053,top+i*dy,sw*[.6,.67,.39,.49,.28][i],mix(14,10,spread),i===2&&!read?'#309755':'#324639');
        });
        if(center) {
          // The flagged row lands under the expression that was cleared.
          const trace=step(t,10.25,11.38);
          layer(step(t,10.25,10.53),()=>{
            rect(mix(-65,-304,trace),mix(-18,0,trace),mix(127,295,trace),mix(34,8,trace),trace<.75?amber:'#ae6a18');
          });
          layer(step(t,10.94,11.32),()=>diagnosis(t));
        }
      });
    }
  }

  function diagnosis(t) {
    const reveal=step(t,11.15,11.85), second=step(t,12.15,12.98);

    text('cards.mjs',-709,-235,38,ink);
    text('CODEX FINDING',709,-237,32,'#32533e',mono,'right');
    line([-710,-191,710,-191],'#a4b5a8',2);
    layer(reveal,()=>{
      text('ON FAILURE',-710,-46,29,'#526456');
      text('c.scene = null;',-306,-37,71,ink);
    });
    layer(second,()=>{
      text('NEXT STEP',-710,173,29,'#526456');
      rect(-326,91,335,112,amber);
      text('c.scene.period',-306,173,71,ink);
      const trace=out((t-12.34)/.86);
      c.setLineDash([440,440]); c.lineDashOffset=440*(1-trace);
      line([414,-54,510,-54,510,147,370,147],'#905612',6);
      c.setLineDash([]);
      layer(step(t,12.82,13.18),()=>line([396,128,370,147,396,166],'#905612',6));
    });
  }

  function patch(t,review) {
    const open=review?1:step(t,21.28,22.05), insert=review?1:out((t-21.86)/.8);
    const pass=review?step(t,32.6,33.85):0;
    c.save();c.translate(960+240*pass,601);c.scale(1-.29*pass,1-.29*pass);
    sheet(1650,654,paper);
    text('cards.mjs',-729,-222,38,ink);
    line([-730,-184,730,-184],'#a4b5a8',2);
    text('for (const c of playing) {',-715,-64,57,ink);
    text('c.t = (c.t + dt) % c.scene.period;',-642,42+open*130,55,ink);
    if(insert>0) {
      // Thread the added line through the gap, then fold it behind both edges.
      const end=mix(-861,861,insert);
      c.save(); c.beginPath(); c.rect(-870,-46,870+end,177); c.clip();
      for(const side of [-1,1]) {
        shape([side*825,67,side*861,97,side*825,123],'#218346');
      }
      rect(-825,97,1650,17,wash(0,97,0,17,'#133c2752','#133c2700'));
      rect(-861,-15,1722,112,green);
      rect(-861,-15,1722,4,'#a6f5bb');
      text('+',-751,64,60,ink);text('if (!c.scene) continue;',-642,64,60,ink);
      if(insert<1) shape([end,-15,end-42,97,end,97],'#b9f1c9');
      c.restore();
    }
    c.restore();
    if(!review) return;
    layer(step(t,33.63,33.98),()=>{
      layer(1-step(t,36.28,36.5),()=>swallow(c,320,335,102,.6,true));
      text('/codex-review',316,554,38,green,mono,'center');
      text('No findings at',316,627,39,paper,body,'center');
      text('b5f9099',316,683,36,gray,mono,'center');
      line([558,489,573,489,573,708,558,708],green,6);
      layer(step(t,33.85,34.27),()=>text('You decide whether to merge',960,964,59,paper,body,'center'));
    });
  }
  // Only the eight live birds leave their cells; the poster fades in place.
  // Keep the mark and the text lane clear while the two groups find their places.
  function release(t) {
    for(const [n,i] of [0,1,3,6,2,5,7,8].entries()) {
      const column=n%4, crossing=n<4;
      const delay=crossing ? .049*column : [0,.03,.27,.24][column];
      const u=step(t,36.47+delay,37.86+delay);
      const beat=(t-26)*tau*1.22+i*1.03;
      const dx=(t-39.8)*13;
      const start=320-(i%3-1)*132;
      const landing=crossing ? 1768-column*178 : 748-column*170;
      const x=mix(start,landing+dx,u);
      const y=mix(335+(Math.floor(i/3)-1)*93,(crossing?344:303)-column*54+8*Math.sin(beat-.82),u);
      const arc=(crossing?158:46)*Math.sin(Math.PI*u);
      swallow(c,x,y-arc,mix(102,151,u),beat);
    }
  }
  function slate(t) {
    const v=step(t,36.96,37.82);
    c.save(); c.translate(960,258);c.scale(.76,.76);c.translate(-180,-165);
    for(let j=0;j<4;j++){
      const fold=step(t,36.92+j*.055,37.61+j*.055);
      const dir=j%2?1:-1;
      c.save(); c.translate(180+dir*220*(1-fold),165+255*(1-v));
      c.rotate(dir*.8*(1-fold)); c.scale(.26+.74*fold,1); c.translate(-180,-165);
      c.fillStyle=green;c.fill(mark[j]);
      layer(1-fold,()=>{c.fillStyle=paper;c.fill(mark[j])}); c.restore();
    }
    c.restore();
    layer(step(t,37.55,37.99),()=>text('Harness Firmware',960,535,132,paper,display,'center'));
    layer(step(t,37.68,38.12),()=>text('Skills for Claude Code and Codex',960,622,46,gray,body,'center'));
    layer(step(t,37.93,38.39),()=>text('harnessfirmware.com',960,903,49,green,mono,'center'));
  }
  // A diagonal paper edge replaces each test with its evidence. Clip both
  // surfaces rather than dissolving one block of text through another.
  function turn(t,at,from,to,forward) {
    const u=step(t,at-.41,at+.41);
    if(!u) return from();
    if(u===1) return to();
    const x=forward?mix(-235,2155,u):mix(2155,-235,u);
    const far=forward?-10:1930;
    from();
    c.save();c.beginPath();c.moveTo(far,0);c.lineTo(x+140,0);
    c.lineTo(x-140,1080);c.lineTo(far,1080);c.closePath();c.clip();
    rect(0,0,1920,1080,pool);to();c.restore();
    const k=forward?1:-1;
    shape([x+140,0,x-140,1080,x-140-38*k,1080,x+140-38*k,0],wash(x-140,1080,280,0,'#779786','#eff5dc'));
  }
  return function frame(t) {
    c.save();c.setTransform(1,0,0,1,0,0);rect(0,0,1920,1080,pool);
    const before=()=>flock(t-16,'before');
    const fix=()=>patch(t,false);
    const after=()=>flock(t-26,'after');
    const proof=()=>patch(t,true);
    if(t<5.08) {
      flock(t,'open');
      // Dim the finished composite, not the dozens of translucent wing facets.
      layer(step(t,4.53,5.08),()=>rect(0,0,1920,1080,pool));
    }
    if(t>=4.44 && t<15.59)handoff(t);
    else if(t>=15.59 && t<20)turn(t,16,()=>handoff(t),before,true);
    else if(t>=20 && t<25)turn(t,21,before,fix,false);
    else if(t>=25 && t<31)turn(t,26,fix,after,true);
    else if(t>=31 && t<36.5)turn(t,32,after,proof,false);
    else if(t>=36.5){
      const fold=step(t,36.5,37.04);
      layer(1-fold,()=>{
        c.translate(960,600);c.scale(1-.89*fold,1-.94*fold);c.translate(-960,-600);proof();
      });
      layer(step(t,36.88,37.14),()=>slate(t));
    }
    layer(step(t,33.63,33.98),()=>release(t));
    for(const cap of captions) if(t>=cap.start && t<=cap.end)heading(t,cap);
    c.restore();
  };
}
