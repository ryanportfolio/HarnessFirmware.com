import { swallow } from './swallow.js';
import { valley } from './valley.js';

export const duration = 42;
export const chapters = [0, 5, 11, 16, 21, 26, 32, 37];
export const captions = [
  [1.8, 5, 'Why did all nine freeze?', 'freeze?'],
  [5.05, 11, 'A different model reviews the code', 'different'],
  [11, 16, 'One error stopped the loop all nine shared', 'shared'],
  [16, 21, 'Force the same failure on resize', 'failure'],
  [21, 26, 'Skip just the failed animation', 'just'],
  [26, 32, 'Repeat the same test', 'same'],
  [32, 37, 'One reviewer rechecked the fix', 'One'],
  [37.55, 42, 'Independent code review for Claude Code and Codex', 'independent'],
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
  function heading(t,cap) {
    const words=cap.text.split(' '), end=cap.end===duration;
    const size=end?52:cap.text.length>36?78:100;
    const type=w=>end?body:w===cap.accent?'Fraunces':display;
    const gap=size*.235;
    const widths=words.map(w=>{font(type(w),size);return c.measureText(w).width});
    const total=widths.reduce((a,b)=>a+b)+gap*(words.length-1);
    let x=end?960-total/2:98;
    words.forEach((word,i)=>{
      const u=out((t-cap.start-i*.065)/.38);
      const v=end?1:1-step(t,cap.end-.28,cap.end);
      layer(u*v,()=>text(word,x,(end?723:139)+24*(1-u),size,type(word)==='Fraunces'?green:paper,type(word)));
      x+=widths[i]+gap;
    });
  }

  // The same motion and the same resize for all three runs. Only the guard changes.
  function flock(local,mode) {
    const repaired=mode==='after', hit=1.72;
    const resize=step(local,.64,hit), broken=local>=hit;
    const w=mix(1720,1390,resize), h=mix(786,706,resize);
    const x=100, y=202+(786-h)/2, cw=w/3, ch=h/3;
    const time=broken && !repaired?hit:local;
    rect(x-3,y-3,w+6,h+6,'#77877a');
    c.drawImage(sky,x,y,w,h);
    for(let i=0;i<9;i++) {
      const col=i%3, row=Math.floor(i/3), fail=i===4 && broken;
      const bx=x+cw*col, by=y+ch*row;
      c.save(); c.beginPath();c.rect(bx,by,cw,ch);c.clip();
      const phase=time*tau*1.22+i*1.03+Math.sin(i*4.7)*.5;
      const bw=ch*(1.03+.025*Math.sin(i*5));
      const px=bx+cw*(.5+.072*Math.sin(time*2.7+i*3.4));
      const py=by+ch*(.5+.044*Math.sin(phase-.82));
      if(fail) {
        rect(bx,by,cw,ch,'#372f21');
        swallow(c,bx+cw*.5,by+ch*.5,bw,0.6,true);
        c.strokeStyle=amber;c.lineWidth=11;c.strokeRect(bx,by,cw,ch);
      } else swallow(c,px,py,bw,phase);
      c.restore();
    }
    for(let i=1;i<3;i++) {
      line([x+cw*i,y,x+cw*i,y+h],ink,7);
      line([x,y+ch*i,x+w,y+ch*i],ink,7);
    }
    const cornerX=x+w, cornerY=y+h;
    const drag=step(local,0,.55)*(1-step(local,hit+.15,hit+.6));
    layer(drag,()=>{
      line([cornerX-70,cornerY,cornerX,cornerY,cornerX,cornerY-70],paper,8);
      const a=cornerX+6,b=cornerY+6;
      c.save();c.translate(a,b);c.rotate(Math.PI/4);
      shape([-42,0,-16,-19,-16,-5,16,-5,16,-19,42,0,16,19,16,5,-16,5,-16,19],paper);c.restore();
    });
    const color=repaired?green:amber;
    layer(step(local,hit+.15,hit+.6),()=>{
      const cx=1662;
      text(mode==='open'?'RESIZE':repaired?'AFTER':'BEFORE',cx,420,32,color,mono,'center');
      text(repaired?'8 of 9':'0 of 9',cx,615,96,color,display,'center');
      text('moving',cx,692,48,paper,body,'center');
    });
    text('PR #24 · REENACTMENT',100,1042,26,gray);
    if(mode==='open') {
      text('Codex caught this in review',1820,1042,34,paper,body,'right');
      layer(step(local,hit,hit+.38),()=>text('One animation failed',795,1009,37,amber,body,'center'));
    } else {
      text('RESIZE TEST · PR #24',1820,1042,28,gray,mono,'right');
      if(repaired) layer(step(local,hit,hit+.45),()=>text('Still image',795,1009,37,amber,body,'center'));
    }
  }

  function sheet(w,h,fill) {
    const x=-w/2,y=-h/2,r=55;
    rect(x+12,y+18,w,h,'#060c0855');
    shape([x,y,-x-r,y,-x,y+r,-x,-y,x,-y],fill);
    shape([-x-r,y,-x,y+r,-x-r,y+r],'#9ab2a1');
    rect(x,y,9,h,'#a5baaa');
  }
  // A change crosses the space without the builder's conversation. The five
  // copies represent independent reading contexts, not five model vendors.
  function handoff(t) {
    const move=step(t,5.66,7.16), spread=step(t,6.6,7.94), focus=step(t,10.15,11.26);
    const l=460, r=1400;
    layer(1-focus,()=>{
      text('Claude Opus',l,311,68,paper,display,'center');
      text('CO-AUTHOR',l,369,32,gray,mono,'center');
      text('Codex',r,311,68,green,display,'center');
      text('INDEPENDENT REVIEW',r,369,32,green,mono,'center');
      line([930,249,930,955],'#39493d',2);
      layer(move,()=>text('Chat stays here',l,993,42,gray,body,'center'));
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
      line([784,672,1068,672],green,4);line([1040,651,1068,672,1040,693],green,4);
      layer(spread,()=>text('5 fresh reviewers',r,993,42,green,body,'center'));
    });
    for(let j=4;j>=0;j--) {
      if(j && spread<=0) continue;
      layer(j?spread*(1-focus):1,()=>{
        c.translate(mix(mix(l,r,move)+(j-2)*80*spread,960,focus),mix(686-127*Math.sin(move*Math.PI)+Math.abs(j-2)*8*spread,600,focus));
        c.rotate((.085*(j-2)*spread+.09*Math.sin(move*tau))*(1-focus));
        const k=mix(1,1.48,focus);c.scale(k*(1+.45*focus),k);
        sheet(462,422,j?['','#ccdace','#aac8b3','#92b59c','#70997d'][j]:paper);
        if(!j){
          text('cards.mjs',-175,-118,36,ink);
          for(let i=0;i<5;i++)rect(-172+i%2*24,-55+i*40,[278,310,180,225,130][i],14,i===2?'#309755':'#324639');
        }
      });
    }
  }

  function diagnosis(t) {
    const reveal=step(t,11.45,12.21), second=step(t,12.15,12.98);
    const grow=step(t,10.86,11.65);
    c.save();c.translate(960,600);c.scale(.5+.5*grow,1);sheet(1600,666,paper);
    text('cards.mjs',-709,-235,38,ink);
    text('CODEX FINDING',709,-237,32,'#32533e',mono,'right');
    line([-710,-191,710,-191],'#a4b5a8',2);
    layer(reveal,()=>{
      text('ON FAILURE',-710,-46,29,'#526456');
      text('c.scene = null;',-306,-37,71,ink);
      rect(-304,0,295,8,'#ae6a18');
    });
    layer(second,()=>{
      text('NEXT STEP',-710,173,29,'#526456');
      rect(-326,91,335,112,amber);
      text('c.scene.period',-306,173,71,ink);
      line([414,-54,510,-54,510,147,370,147],'#ad701f',5);
      line([396,128,370,147,396,166],'#ad701f',5);
    });
    c.restore();
  }

  function patch(t,review) {
    const open=review?1:step(t,21.28,22.05), insert=review?1:out((t-21.86)/.8);
    const pass=review?step(t,32.6,33.85):0;
    c.save();c.translate(960-240*pass,601);c.scale(1-.29*pass,1-.29*pass);
    sheet(1650,654,paper);
    text('cards.mjs',-729,-222,38,ink);
    line([-730,-184,730,-184],'#a4b5a8',2);
    text('for (const c of playing) {',-715,-64,57,ink);
    text('c.t = (c.t + dt) % c.scene.period;',-642,42+open*130,55,ink);
    layer(insert,()=>{
      const dx=-140*(1-insert);
      rect(-814+dx,-15,1639,112,green);
      text('+',-751+dx,64,60,ink);text('if (!c.scene) continue;',-642+dx,64,60,ink);
    });
    c.restore();
    layer(pass,()=>{
      for(let i=0;i<9;i++) {
        const x=1600+(i%3-1)*132, y=335+(Math.floor(i/3)-1)*93;
        swallow(c,x,y,102,i===4 ? .6 : (t-26)*tau*1.22+i*1.03,i===4);
      }
      text('Codex',1604,561,70,green,display,'center');
      text('No findings at',1604,627,39,paper,body,'center');
      text('b5f9099',1604,683,36,gray,mono,'center');
      line([1346,489,1319,489,1319,708,1346,708],green,6);
      layer(step(t,33.85,34.27),()=>text('You decide whether to merge',960,964,59,paper,body,'center'));
    });
  }
  function slate(t) {
    const v=step(t,36.78,37.65);
    c.save(); c.translate(960,337);c.scale(.84,.84);c.translate(-180,-165);
    for(let j=0;j<4;j++){
      c.save();c.translate((j%2?1:-1)*160*(1-v),(j<2?-1:1)*130*(1-v));
      c.fillStyle=green;c.fill(mark[j]);c.restore();
    }
    c.restore();
    layer(step(t,37,37.63),()=>text('Harness Firmware',960,614,132,paper,display,'center'));
    layer(step(t,37.6,38.08),()=>text('harnessfirmware.com',960,867,46,green,mono,'center'));
  }
  return function frame(t) {
    c.save();c.setTransform(1,0,0,1,0,0);rect(0,0,1920,1080,ink);
    const cut=(a,b,fn)=>layer((a===0?1:step(t,a-.18,a+.18))*(b===duration?1:1-step(t,b-.18,b+.18)),fn);
    cut(0,5,()=>flock(t,'open'));
    // Lift the failed cell out of the grid into the builder's sheet.
    if(t>=4.42 && t<5.45){
      const u=step(t,4.42,5.33);
      layer(step(t,4.42,4.74)*(1-step(t,5.02,5.45)),()=>{
        c.translate(mix(795,460,u),mix(595,702,u)-92*Math.sin(u*Math.PI));
        c.rotate(-.17*Math.sin(u*Math.PI));
        sheet(462,mix(234,422,u),paper);
        layer(1-u,()=>swallow(c,0,0,240,0.6,true));
      });
    }
    cut(5,11,()=>handoff(t));
    cut(11,16,()=>diagnosis(t));
    cut(16,21,()=>flock(t-16,'before'));
    cut(21,26,()=>patch(t,false));
    cut(26,32,()=>flock(t-26,'after'));
    cut(32,37,()=>patch(t,true));
    cut(37,42,()=>slate(t));
    for(const cap of captions) if(t>=cap.start && t<=cap.end)heading(t,cap);
    c.restore();
  };
}
