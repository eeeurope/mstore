
const INK='#2b1b33',TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs;
const clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,u)=>a+(b-a)*u;
const rnd=s=>{const x=sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x)};
let c; // current ctx
let EYE={ball:'#fff',pup:'#111',hi:'#fff'};
const EYES={white:{ball:'#fff',pup:'#111',hi:'#fff'},black:{ball:'#111',pup:'#fff',hi:null}};
const setCtx=x=>{c=x};
function el(x,y,rx,ry,f,lw=4,rot=0){c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),rot,0,TAU);if(f){c.fillStyle=f;c.fill()}if(lw){c.lineWidth=lw;c.strokeStyle=INK;c.stroke()}}
function poly(p,f,lw=4,close=true){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);if(close)c.closePath();if(f){c.fillStyle=f;c.fill()}if(lw){c.lineWidth=lw;c.strokeStyle=INK;c.stroke()}}
function rr(x,y,w,h,r,f,lw=4){c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill()}if(lw){c.lineWidth=lw;c.strokeStyle=INK;c.stroke()}}
function path(s,f,lw=4,st=INK){const p=new Path2D(s);if(f){c.fillStyle=f;c.fill(p)}if(lw){c.lineWidth=lw;c.strokeStyle=st;c.stroke(p)}}
function ln(p,w,col=INK){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
function noodle(x0,y0,x1,y1,x2,y2,w,col){for(const[a,b]of[[w+7,INK],[w,col]]){c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(x1,y1,x2,y2);c.lineWidth=a;c.strokeStyle=b;c.stroke()}}
function txt(s,x,y,sz,col,font='Fira Sans Black',al='center',out=0){c.font=`${font.includes('Black')?'900':'700'} ${sz}px "${font.replace(' Black','')}"`;c.textAlign=al;c.textBaseline='middle';if(out){c.lineWidth=out;c.strokeStyle=INK;c.strokeText(s,x,y)}c.fillStyle=col;c.fillText(s,x,y)}

// brow angle, brow raise, upper lid, lower lid, mouth curve, pupil
const EMO={neutral:[0,0,.12,0,.35,1],happy:[-.1,5,.02,.22,1,1.1],sad:[-.45,3,.3,0,-.7,1],angry:[.5,-5,.28,.1,-.8,.8],shock:[-.2,13,-.1,0,-.3,.5],
smug:[.15,2,.45,.15,.7,1],sly:[.4,-2,.42,.2,.8,.9],think:[.2,6,.25,.1,-.1,.9],closed:[-.1,2,1,0,.5,1],cry:[-.5,5,.35,.15,-1,1.1],scared:[-.5,9,-.05,0,-1,.55],love:[-.2,7,0,.15,1,1.5],tired:[-.2,0,.55,.1,-.2,1],mad:[0,8,-.1,0,1,.35]};

const P={
 rael:{col:'#2f66e0',lt:'#a9c8ff',h:92,w:64,ear:27,sn:27,hat:'toque',cloth:'coat',cc:'#7b2d5e',c2:'#ffc93c',stache:1,tuft:1,name:'Раэль',sub:'#8db4ff'},
 carl:{col:'#c9743a',lt:'#ffd9a8',h:70,w:84,ear:33,sn:20,hat:'bandana',hc:'#2f9e6e',cloth:'apron',cc:'#3fb27f',c2:'#fff3d6',freck:1,name:'Карл',sub:'#7fe0b0'},
 gail:{col:'#b9a58c',lt:'#f1e4cc',h:112,w:52,ear:36,sn:34,cloth:'vest',cc:'#e2553d',c2:'#fff',bow:'#ffc93c',fold:1,tooth:1,name:'Гейл',sub:'#ffb59e'},
 oscar:{cat:1,col:'#e8b56a',lt:'#fff2d8',h:96,w:122,ear:30,sn:14,cloth:'tie',cc:'#2b5f75',stripe:'#b9793a',mono:1,name:'Оскар',sub:'#ffd58a'},
 matilda:{cat:1,col:'#c7b1dd',lt:'#fbf2ff',h:88,w:100,ear:27,sn:13,hat:'lady',hc:'#d8476f',cloth:'pearls',cc:'#d8476f',lash:1,name:'Матильда',sub:'#eac6ff'},
 arnold:{col:'#8d86a3',lt:'#dcd6ea',h:116,w:58,ear:22,sn:31,cloth:'turtle',cc:'#23304a',brow:'#c2362b',hair:'#c2362b',name:'Арнольд',sub:'#ff8f85'},
 second:{col:'#cfd6d2',lt:'#f7faf7',h:96,w:46,ear:30,sn:29,cloth:'vest',cc:'#1f8a8a',c2:'#e6fffb',glasses:1,hair:'#4a5a5a',name:'Второй',sub:'#8ff0e6'},
 third:{col:'#a58d79',lt:'#e6d3bf',h:92,w:118,ear:23,sn:21,cloth:'tank',cc:'#f0c02c',tooth:1,hair:'#5a4030',name:'Третий',sub:'#ffe275'},
 pip:{col:'#f6f1f4',lt:'#fff',h:56,w:54,ear:42,sn:14,cloth:'tag',cc:'#8fd0ff',tuft:1,name:'Пипетка',sub:'#bfe6ff'},
 garden:{col:'#94806d',lt:'#dfcfb8',h:70,w:88,ear:26,sn:25,hat:'straw',cloth:'shawl',cc:'#c25a86',c2:'#ffd9e6',name:'Огородница',sub:'#ffb8d6'},
 oldm:{col:'#b9b6bd',lt:'#eeecf2',h:58,w:58,ear:34,sn:18,cloth:'tag',cc:'#b6c7a0',glasses:1,stache:2,name:'Старая мышь',sub:'#dbe8c6'},
 labcat:{cat:1,col:'#4c5266',lt:'#8d94aa',h:112,w:138,ear:32,sn:16,cloth:'collar',stripe:'#363b4c',scar:1,name:'Лабораторный кот',sub:'#b6bfdd'},
 critic:{col:'#5b5160',lt:'#c9bccb',h:122,w:46,ear:22,sn:36,hat:'bowler',cloth:'turtle',cc:'#1c1622',mono:1,name:'Критик',sub:'#d9c8df'},
};
const GC=['#d98f6c','#8fb08a','#b28bc4','#e0b04f','#7fa6b8','#c77b8a','#9c8f7a','#d9c2a0'],GCl=['#33658a','#b5446e','#5a9367','#e07a3f','#6b4e9b','#2a9d8f'],GH=[0,0,'straw','bowler','lady',0,'bandana'];
function guestP(seed,mouse){const r=k=>rnd(seed*7.3+k);return{col:mouse?['#f2edf0','#d9d5dc','#c9b8a8','#e8d8c8'][Math.floor(r(1)*4)]:GC[Math.floor(r(1)*8)],lt:'#fbeedd',h:mouse?54+r(2)*10:78+r(2)*34,w:mouse?50+r(3)*8:52+r(3)*46,ear:mouse?36+r(4)*6:22+r(4)*12,sn:mouse?14:20+r(5)*12,
 hat:mouse?0:GH[Math.floor(r(6)*7)],hc:GCl[Math.floor(r(7)*6)],cloth:mouse?'tag':['vest','turtle','dress','tank'][Math.floor(r(8)*4)],cc:GCl[Math.floor(r(9)*6)],c2:'#fff',glasses:!mouse&&r(10)>.75,lash:r(11)>.6,name:mouse?'Мышь':'Гость',sub:mouse?'#e6e0f0':'#f3e6c8'}}

function critter(p,st,t){
 const s=st.s,mv=st.run?1:st.vx,ph=st.run?t*15*(st.run):st.x/(17*s),walk=clamp(mv,0,1),seed=st.seed||1;
 const br=sin(t*2.3+seed*2)*1.6,bob=walk?-abs(sin(ph))*9*walk:br*.4;
 c.save();
 if(!st.nosh){c.globalAlpha*=.22;el(st.x,st.y+st.lift*0+3,(p.w*.72)*s,9*s,'#1a0f22',0);c.globalAlpha=st.a}
 c.translate(st.x,st.y-st.lift);c.rotate(st.rot);c.scale(s*st.f,s);
 if(st.sq){c.scale(1+st.sq*.5,1-st.sq)}
 c.lineJoin=c.lineCap='round';
 const L=p.cat?34:36,H=p.h,W=p.w,top=-L-H+bob;
 // tail
 const tw=sin(t*2.1+seed)*14;
 if(p.cat){for(const[a,b]of[[25,INK],[18,p.col]]){c.beginPath();c.moveTo(-W*.4,-L-14);c.bezierCurveTo(-W*.9,-L+8,-W*.95-tw,-L-60,-W*.75+tw,-L-104);c.lineWidth=a;c.strokeStyle=b;c.stroke()}}
 else for(const[a,b]of[[13,INK],[7,'#eaa0a4']]){c.beginPath();c.moveTo(-W*.36,-L-6);c.bezierCurveTo(-W*.9,-6,-W*1.25,-20+tw,-W*1.35-tw*.4,-62+tw);c.lineWidth=a;c.strokeStyle=b;c.stroke()}
 // arms
 const sh=top+26,al=Math.max(56,H*.62),talk=st.talk;
 const arm=(sd,ang,back)=>{const a=(ang+sin(t*1.9+seed+sd)*3+(walk?sin(ph+(sd>0?0:Math.PI))*38*walk:0))*Math.PI/180;
  const up=st.cover?0:clamp((ang-108)/30,0,1),AL=al*(1+.6*up),sx=sd*W*.38,dx=sin(a)*AL,dy=cos(a)*AL,hx=sx+dx,hy=sh+dy,bx=sx+dx*.5-(cos(a))*sd*-14*(back?1:1),by=sh+dy*.5+abs(dx)*.12;
  const slv=['coat','turtle'].includes(p.cloth)?p.cc:p.col;
  noodle(sx,sh,bx,by,hx,hy,15,slv);
  return[hx,hy]};
 const g=talk?sin(t*7.5+seed)*13+16:0;
 const hand=(h)=>{el(h[0],h[1],11,10.5,p.lt)};
 const hb=arm(-1,-(st.al)-g*.5,1);if(st.hold2){c.save();c.translate(hb[0],hb[1]);item(st.hold2,t,1);c.restore()}hand(hb);
 // legs
 for(const d of[-1,1]){const q=ph+(d>0?0:Math.PI),fx=d*W*.24+(walk?sin(q)*22*walk:0),fy=walk?-Math.max(0,cos(q))*15*walk:0;
  noodle(d*W*.22,-L-4+bob,d*W*.24,-L*.5,fx,fy-7,12,p.col);path(`M${fx-11} ${fy} q0 -14 14 -14 q20 1 20 14 z`,p.cat?p.lt:'#eaa0a4',4)}
 // body
 const bp=new Path2D(`M${-W*.3} ${top+6} C${-W*.62} ${top+H*.35} ${-W*.66} ${-L+8+bob*.3} 0 ${-L+8+bob*.3} C${W*.66} ${-L+8+bob*.3} ${W*.62} ${top+H*.35} ${W*.3} ${top+6} Z`);
 c.fillStyle=p.col;c.fill(bp);c.save();c.clip(bp);
 el(W*.14,-L-H*.3,W*.36,H*.5,p.lt,0);
 const R=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
 switch(p.cloth){
 case'coat':R(-W,top-10,W*2,H*.86,p.cc);path(`M${-W*.1} ${top} L${W*.2} ${top+26} L${W*.46} ${top}`,'#fff',3);for(let i=0;i<3;i++){el(W*.02,top+36+i*17,4,4,p.c2,2);el(W*.32,top+36+i*17,4,4,p.c2,2)}ln([-W,top+H*.86,W,top+H*.86],4);break;
 case'apron':R(-W*.36,top+26,W*.98,H,p.cc);ln([-W*.36,top+26,-W*.36,0],3);ln([-W*.36,top+26,W*.7,top+26],3);rr(-W*.1,top+H*.52,W*.42,H*.26,6,p.c2,3);break;
 case'vest':R(-W,top-10,W*2,H*.8,p.c2||'#fff');path(`M${-W} ${top-5} L${-W*.1} ${top-5} L${W*.16} ${top+H*.5} L${W*.4} ${top-5} L${W} ${top-5} L${W} ${top+H*.8} L${-W} ${top+H*.8} Z`,p.cc,3);el(W*.16,top+H*.6,3.5,3.5,'#ffe39a',2);break;
 case'turtle':R(-W,top-10,W*2,H*.95,p.cc);c.globalAlpha*=.25;for(let i=0;i<6;i++)ln([-W,top+22+i*15,W,top+22+i*15],2,'#fff');c.globalAlpha=st.a;break;
 case'tank':R(-W,top+20,W*2,H*.7,p.cc);ln([-W,top+20,W,top+20],3);ln([-W*.3,top,-W*.3,top+20],11,p.cc);ln([W*.3,top,W*.3,top+20],11,p.cc);break;
 case'dress':R(-W,top-10,W*2,H*1.2,p.cc);for(let i=0;i<9;i++)el(-W*.45+(i%3)*W*.42,top+22+Math.floor(i/3)*24,5,5,'#fff8',0);break;
 case'shawl':R(-W,top-10,W*2,H*.45,p.cc);for(let i=0;i<7;i++)ln([-W*.6+i*W*.2,top+H*.42,-W*.6+i*W*.2,top+H*.56],4,p.c2);break;
 case'x':p.bx(W,H,L,top);c.lineCap='round';break;
 case'pearls':break;
 }
 c.restore();c.lineWidth=4;c.strokeStyle=INK;c.stroke(bp);
 if(p.cat&&p.stripe)for(let i=0;i<3;i++)ln([-W*.5+i*2,top+H*.4+i*20,-W*.28,top+H*.42+i*20],6,p.stripe);
 // head
 const behind=st.ar>126&&!st.cover;let hf;const front=()=>{hf=arm(1,st.ar+g);if(st.hold){c.save();c.translate(hf[0],hf[1]);if(st.f<0&&/menu|poster|ticket|salt/.test(st.hold)){c.scale(-1,1)}item(st.hold,t);c.restore()}hand(hf)};if(behind)front();
 const hx=6+(st.lean||0),hy=top-26+br*.5,E=EMO[st.emo]||EMO.neutral;
 c.save();c.translate(hx,hy);c.rotate((st.hr||0)+sin(t*1.3+seed)*.02+(talk?sin(t*9+seed)*.035:0));
 const hs=p.cat?1.22:1;c.scale(hs,hs);
 // ears
 if(p.cat){path(`M-38 -18 L-${32+p.ear*.2} -${44+p.ear*.6} L-8 -38 Z`,p.col);path(`M10 -40 L${28} -${44+p.ear*.6} L38 -16 Z`,p.col);path(`M17 -38 L27 -${36+p.ear*.5} L33 -22 Z`,'#f3a9a9',0)}
 else{const tk=sin(t*3.1+seed)*.04;for(const[x,y,k]of[[-31,-32,1],[12,-40,.92]]){c.save();c.translate(x,y);c.rotate(tk);el(0,-p.ear*.35,p.ear*k,p.ear*k*1.06,p.col);el(2,-p.ear*.28,p.ear*k*.66,p.ear*k*.72,'#f3a9b4',0);if(p.fold&&x>0)path(`M${-p.ear*.95} ${-p.ear*.6} Q0 ${-p.ear*1.8} ${p.ear*.95} ${-p.ear*.6} Q${p.ear*.4} ${p.ear*.3} ${-p.ear*.95} ${-p.ear*.6}`,p.col);c.restore()}}
 el(0,0,p.cat?46:42,p.cat?39:38,p.col);
 if(p.stripe)for(let i=-1;i<2;i++)ln([i*10,-37,i*8,-25],5,p.stripe);
 if(p.hair&&!p.hat){path(`M-26 -30 q4 -22 18 -16 q2 -14 16 -6 q14 -8 14 10 q-24 -8 -48 12`,p.hair,3.5)}
 if(p.tuft&&!p.hat)path('M-8 -36 q-6 -20 8 -22 q-3 10 4 12 q4 -12 14 -10 q-8 8 -6 20 z',p.col,3.5);
 const mo=talk?clamp(talk,0,1):0;
 // mouth + snout
 const mx=p.cat?22:30,my=p.cat?24:28,cv=E[4];
 const beard=st.beard;
 if(beard>0){const bc=p.hair||'#9a8f8f',bl=beard*70;path(`M-14 22 Q-10 ${40+bl} 18 ${46+bl+sin(t*2)*4} Q44 ${36+bl*.7} 48 20 Q20 34 -14 22`,bc,4)}
 if(mo>.08){const oh=5+mo*13;el(mx-3,my+oh*.5,11+mo*3,oh,'#5b1830',3.5);el(mx-3,my+oh*.95,7,oh*.42,'#f07f8c',0)}
 if(p.cat){el(13,14,16,12,p.lt,0);el(33,14,14,11,p.lt,0);path('M19 3 h12 l-6 8 z','#e5707d',3);ln([25,11,25,18],3)}
 else{el(14,16,28,20,p.lt,0);path(`M10 ${2} Q${26+p.sn*.6} -4 ${34+p.sn} 7 Q${38+p.sn} 16 ${26+p.sn*.6} 24 Q16 32 2 26`,p.lt,3.6);el(33+p.sn,7,8,7,'#e5707d',3.5);el(31+p.sn,5,2.4,1.8,'#fff',0)}
 if(mo<=.08){c.beginPath();c.moveTo(mx-14,my-cv*3);c.quadraticCurveTo(mx-2,my+cv*11,mx+13,my-cv*3-1);c.lineWidth=3.6;c.strokeStyle=INK;c.stroke()}
 if(p.tooth)rr(mx+5,my-2,9,11,2,'#fff',2.5);
 if(p.freck)for(const[a,b]of[[-8,14],[-15,8],[-3,20]])el(a,b,2.4,2.4,'#8a4a20',0);
 // eyes
 const ex=[2,p.cat?31:27],ey=-9,look=st.look||0,lv=st.lookv||0;
 const bl=((t*.37+seed*.61)%1);const blink=bl<.022?1:0;
 ex.forEach((x,i)=>{const rx=i?11:12.5,ry=i?14:15.5;el(x,ey,rx,ry,EYE.ball,3.5);
  c.save();c.beginPath();c.ellipse(x,ey,rx-1.4,ry-1.4,0,0,TAU);c.clip();
  if(st.emo==='dizzy'){}
  const pr=6.4*E[5];el(x+3+look*4,ey+1+lv*5,pr,pr*1.15,EYE.pup,0);if(EYE.hi)el(x+5+look*4,ey-3+lv*5,2.3,2.6,EYE.hi,0);
  const lu=blink?1:Math.max(0,E[2]),lo=E[3];
  if(lu>0){c.fillStyle=p.col;c.fillRect(x-20,ey-ry-3,40,(ry*2+4)*lu+2);ln([x-20,ey-ry-2+(ry*2+4)*lu,x+20,ey-ry-2+(ry*2+4)*lu],3.4)}
  if(lo>0){c.fillStyle=p.col;c.fillRect(x-20,ey+ry-ry*2*lo,40,30);ln([x-20,ey+ry-ry*2*lo,x+20,ey+ry-ry*2*lo],3)}
  c.restore();
  if(p.lash)for(let k=0;k<3;k++)ln([x+(i?6:-6)+k*3*(i?1:-1),ey-ry+3+k*2,x+(i?11:-11)+k*5*(i?1:-1),ey-ry-4+k*3],2.6);
  const ba=E[0]*(i?-1:1),by=ey-ry-6-E[1];c.save();c.translate(x,by);c.rotate(ba);ln([-10,0,10,0],p.brow?8.5:5.5,INK);if(p.brow)ln([-9,0,9,0],4.5,p.brow);c.restore()});
 if(p.glasses){for(const x of ex)el(x,ey,17,17,null,3.6);ln([ex[0]+16,ey-3,ex[1]-16,ey-3],3)}
 if(p.mono){el(ex[1],ey,18,18,null,3.2);c.beginPath();c.moveTo(ex[1]+8,ey+16);c.quadraticCurveTo(ex[1]+18,ey+40,8,ey+62);c.lineWidth=2.4;c.strokeStyle='#caa23c';c.stroke()}
 if(p.scar)ln([-8,-34,-2,14],3.5,'#e6a0a0');
 if(st.emo==='cry'){for(let k=0;k<2;k++){const u=(t*.9+k*.5)%1;c.globalAlpha=st.a*(1-u);el(ex[k]-2,6+u*40,5,7,'#8fd8ff',2)}c.globalAlpha=st.a}
 if(!p.cat||1){c.globalAlpha*=.6;for(const k of[-1,0,1])ln([(p.cat?42:20+p.sn),14+k*4,(p.cat?72:46+p.sn),14+k*11],1.8);c.globalAlpha=st.a}
 if(p.stache===1||st.fake){const y=20,x=p.cat?24:32+p.sn*.3,cc=st.fake?'#6b3a1e':'#17357f';path(`M${x} ${y-3} q-12 -10 -22 1 q-9 8 -17 -3 q3 19 20 14 q12 -2 19 -10 q10 9 21 7 q15 0 15 -16 q-6 9 -14 3 q-10 -7 -22 4`,cc,3)}
 if(p.stache===2)path('M30 20 q-16 4 -20 22 q14 -6 20 -14 q8 8 18 10 q-4 -16 -18 -18','#fff',3);
 // hat
 if(p.hx)p.hx(st,t);if(!st.nohat)switch(p.hat){
 case'toque':c.save();c.rotate(-.2);path('M-27 -30 L-33 -62 Q-56 -74 -40 -94 Q-30 -112 -8 -101 Q10 -118 28 -99 Q48 -86 26 -62 L20 -33 Q-4 -24 -27 -30','#ff9b3d',4);path('M-16 -36 Q-26 -70 -14 -98 M0 -36 Q0 -70 6 -102',0,6,'#fff2d6');path('M-29 -34 Q-4 -25 22 -37 L21 -26 Q-4 -15 -28 -24 Z','#fff2d6',4);c.restore();break;
 case'bandana':path('M-41 -8 Q-40 -44 0 -44 Q36 -44 38 -20 Q0 -36 -41 -8',p.hc,4);path('M-39 -12 q-20 0 -24 14 q14 -2 20 4 q0 -10 6 -14',p.hc,3.5);for(let i=0;i<4;i++)el(-24+i*15,-34+abs(i-1.5)*3,2.6,2.6,'#fff',0);break;
 case'straw':el(0,-28,62,13,'#f0c96a',4);path('M-30 -30 Q-30 -66 0 -66 Q30 -66 30 -30 Q0 -22 -30 -30','#f7d98a',4);path('M-31 -34 Q0 -25 31 -34 L31 -42 Q0 -33 -31 -42 Z',p.hc||'#d8476f',3);break;
 case'bowler':el(0,-28,50,9,'#2a2230',4);path('M-32 -30 Q-32 -70 0 -70 Q32 -70 32 -30 Z','#3a3042',4);ln([-31,-36,31,-36],6,p.hc||'#a33');break;
 case'lady':el(2,-32,52,10,p.hc,4);path('M-26 -34 Q-24 -58 4 -58 Q30 -58 30 -34 Z',p.hc,4);path('M22 -42 q4 -40 34 -36 q-22 12 -20 40 z','#ffe39a',3.5);break}
 if(st.ball){} c.restore();
 // neck things over body
 const ny=top+8;if(p.nx)p.nx(W,ny);
 if(p.bow)path(`M${W*.12} ${ny+6} l-17 -10 v20 z M${W*.12} ${ny+6} l17 -10 v20 z`,p.bow,3.5);
 if(p.cloth==='coat'){path(`M${-W*.3} ${ny-2} Q${W*.1} ${ny+18} ${W*.42} ${ny-2} L${W*.36} ${ny+12} Q${W*.1} ${ny+26} ${-W*.26} ${ny+12} Z`,p.c2,3.5)}
 if(p.cloth==='turtle')rr(-W*.3,ny-10,W*.66,17,8,p.cc,4);
 if(p.cloth==='tie')path(`M${W*.12-9} ${ny+4} h18 l-4 12 l8 34 l-13 14 l-13 -14 l8 -34 z`,p.cc,3.5);
 if(p.cloth==='pearls')for(let i=0;i<8;i++)el(-W*.26+i*W*.08,ny+4+sin(i/7*Math.PI)*17,5.5,5.5,'#fff',2.5);
 if(p.cloth==='collar'){rr(-W*.3,ny-6,W*.68,18,6,'#aab0bd',4);for(let i=0;i<5;i++)poly([-W*.24+i*W*.13,ny-6,-W*.18+i*W*.13,ny-18,-W*.12+i*W*.13,ny-6],'#dfe3ea',3)}
 if(p.cloth==='tag'){rr(W*.0,top+22,26,19,4,p.cc,3);txt(p.tag||(seed===1?'48':String(Math.floor(seed*13)%90+10)),W*.0+13,top+32,13,INK)}
 if(st.napkin)path(`M${-W*.3} ${ny} Q0 ${ny+16} ${W*.4} ${ny} L${W*.3} ${ny+46} L${W*.04} ${ny+60} L${-W*.24} ${ny+46} Z`,'#fff',3.5);
 if(st.tagged){rr(-46,hy-52,30,20,4,'#ffd84d',3);txt('77',-31,hy-42,13,INK)}
 // front arm
 if(!behind)front();
 c.restore();
 if(st.math>0){const q=['∑x²','√π','42','E=mc²','∫','λ/2','sin α','C₈H₁₀','≈','∞'];c.save();c.globalAlpha=st.math;for(let i=0;i<7;i++){const a=t*.6+i/7*TAU;txt(q[(i+Math.floor(seed))%10],st.x+cos(a)*82*s,st.y-(L+H+128)*s+sin(a)*26*s,21*s+4,'#5dffd0','Fira Sans',undefined,5)}c.restore()}
 if(st.zzz){for(let i=0;i<3;i++){const u=(t*.4+i/3)%1;c.globalAlpha=1-u;txt('z',st.x+30*s+u*40,st.y-(L+H+50)*s-u*50,20+u*20,'#fff','Fira Sans Black','center',5)}c.globalAlpha=1}
}
function human(st,t){ // giant scientist
 const s=st.s,ph=st.run?t*9:st.x/60,w=clamp(st.run?1:st.vx,0,1),v=st.seed||1;c.save();c.globalAlpha*=.2;el(st.x,st.y+2,90*s,12*s,'#000',0);c.globalAlpha=st.a;
 c.translate(st.x,st.y-(w?abs(sin(ph))*8:0));c.rotate(st.rot);c.scale(s*st.f,s);c.lineJoin=c.lineCap='round';
 const sk=v%2?'#f2c39b':'#b9805c',hc=v%2?'#7a4a2b':'#2c2430';
 for(const d of[-1,1]){const fx=d*26+sin(ph+(d>0?0:Math.PI))*46*w;noodle(d*22,-190,d*26,-90,fx,-14,30,'#4a5573');path(`M${fx-20} 0 q0 -24 26 -24 q34 4 36 24 z`,'#3a2a3a',5)}
 const A=(sd,a)=>{a=(a+sin(t*2+sd)*3+w*sin(ph+(sd>0?Math.PI:0))*24+(st.talk?sin(t*7)*9:0))*Math.PI/180;const x=sd*58,y=-385,ex=x+sin(a)*140,ey=y+cos(a)*140;noodle(x,y,(x+ex)/2-14*sd,(y+ey)/2+12,ex,ey,30,st.coat||'#fff');el(ex,ey,17,17,sk);return[ex,ey]};
 A(-1,-st.al);
 path('M-60 -410 Q-84 -260 -86 -120 L86 -120 Q84 -260 60 -410 Q0 -436 -60 -410',st.coat||'#f8fbff',5);ln([10,-405,16,-122],4);rr(28,-330,34,30,4,'#e6eef7',3.5);ln([40,-344,40,-318],5,'#e2553d');path('M-14 -420 L10 -386 L36 -420 Z','#7fc7e8',4);
 c.save();c.translate(8,-476);c.rotate((st.hr||0)+(st.talk?sin(t*8)*.03:0));
 el(-40,4,12,15,sk);path('M-44 -20 Q-50 60 6 64 Q56 60 52 -20 Q50 -58 4 -60 Q-42 -58 -44 -20',sk,5);
 if(v%2)path('M-48 -14 Q-62 -72 -6 -78 Q60 -84 56 -26 Q30 -50 -14 -44 Q-36 -36 -34 -2 Z',hc,5);else{path('M-48 -4 q-26 -18 -4 -40 q-4 -34 30 -30 q20 -26 44 -6 q36 -4 32 40 q-40 -30 -84 -4 z',hc,5)}
 const E=EMO[st.emo]||EMO.neutral;for(const x of[8,36]){el(x,-6,17,17,'#dff6ff',4);el(x+3+(st.look||0)*5,-4+(st.lookv||0)*6,5.5*E[5],6*E[5],INK,0);c.save();c.translate(x,-31-E[1]);c.rotate(E[0]*(x>20?-1:1));ln([-11,0,11,0],6);c.restore()}
 path('M22 2 q22 14 2 20',sk,4);if(st.talk>.08)el(20,38,12,4+st.talk*10,'#5b1830',4);else path(`M4 ${38-E[4]*4} q16 ${E[4]*12} 32 0`,0,4);
 c.restore();
 const h=A(1,st.ar);if(st.hold){c.save();c.translate(h[0],h[1]);c.scale(1.7,1.7);item(st.hold,t);c.restore()}
 c.restore()}
EYE=EYES.black;
