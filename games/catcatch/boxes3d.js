// Cat crates in 3D: one body and one hinged lid per rarity, plus the opening scene.
const BXM=[];let BX=null;
function boxModel(r){if(BXM[r])return BXM[r];const q=RAR[r],u=r===5,B=new Mesh3(),L=new Mesh3(),gold='#ffc93c',tr=['#e9dcc0','#dfe8f2','#ffd9f4','#ffcf5a','#fff0b0','#7df0ff'][r],met=r>=3?gold:r?'#c3cddc':'#a8754a',sp=(v,p)=>Math.sign(v)*Math.pow(Math.abs(v),p);
 // body
 B.add(SH.box(1.62,.78,1.14,.12),q.d,Tm(0,.45,0));B.add(SH.box(1.7,.16,1.22,.06),met,Tm(0,.14,0));B.add(SH.box(1.7,.13,1.22,.05),met,Tm(0,.8,0));for(const s of[-1,1]){B.add(SH.box(.19,.72,1.21,.05),tr,Tm(s*.5,.46,0));B.add(SH.ball(.2,.13,.24,12,8),q.c,Tm(s*.56,.07,.5));for(const k of[-1,0,1])B.add(SH.ball(.045,.05,.05,8,6),'#fff',Tm(s*.56+k*.09,.06,.72))}
 B.add(SH.box(1.42,.03,.94,.01),'#fff2a8',Tm(0,.86,0),1);
 if(r>=1)for(const s of[-1,1])B.add(SH.torus(.13,.035,TAU,16,6),met,X(Tm(s*.85,.5,0),M4.rz(Math.PI/2)));
 if(r>=2)B.add(SH.tube([[0,.3,-.55],[.35,.25,-.85],[.8,.4,-.85],[1.05,.8,-.7],[.92,1.12,-.65]],v=>.1+.03*v,10),q.c);
 // lid, hinge at the origin: y up, z forward
 const Z=.57,dome=(k,y=1)=>SH.blob(d=>[sp(d[0],.62)*.84*k,Math.max(0,sp(d[1],.72))*.66*y,sp(d[2],.62)*.6*k],26,16);L.add(dome(1),q.c,Tm(0,.04,Z));L.add(SH.box(1.7,.13,1.22,.05),met,Tm(0,.05,Z));L.add(SH.box(1.46,.03,1,.01),q.d,Tm(0,-.02,Z));
 for(const s of[-1,1]){L.add(SH.surf((a,v)=>{const t=.07+(1-a)*(Math.PI-.14),w=(v-.5)*.19;return[s*.5+w,Math.pow(sin(t),.72)*.67+.05,-cos(t)*.0+Math.sign(cos(t))*Math.pow(Math.abs(cos(t)),.62)*.615+Z]},22,2),tr);
  // ears
  const e=X(Tm(s*.54,.52,Z-.02),M4.rz(-s*.3));L.add(SH.surf((a,v)=>{const t=a*TAU,k=1-v;return[sin(t)*.26*k,v*.5-.08,cos(t)*.14*k]},16,5),q.c,e);L.add(SH.ext([[-.13,0],[.13,0],[0,.3]],.03),u?'#ffd0f0':'#ffb0bd',X(e,Tm(0,.02,.1),M4.rx(-.22)));
  // eyes, whiskers
  L.add(SH.ball(.17,.2,.08,16,10),'#0d0a12',Tm(s*.27,.33,Z+.54));L.add(SH.ball(.075,.095,.05,12,8),'#fff',Tm(s*.25,.35,Z+.6),.9);for(const k of[-1,1])L.add(SH.cap(.012,.3,5),'#fff',X(Tm(s*.6,.17+k*.05,Z+.55),M4.rz(-s*(1.57-k*.16))))}
 L.add(SH.ball(.06,.04,.05,10,7),'#ff7f98',Tm(0,.21,Z+.62));L.add(SH.box(.32,.34,.12,.05),r>=3?'#fff0a8':gold,Tm(0,-.09,Z+.62));L.add(SH.ball(.05,.05,.03,10,7),'#241228',Tm(0,-.05,Z+.68));L.add(SH.box(.045,.12,.03,.01),'#241228',Tm(0,-.13,Z+.675));
 // rarity ornaments
 if(r===2)L.add(SH.star(.2,.09,.08),gold,X(Tm(0,.74,Z+.1),M4.rx(-.5)),.2);
 if(r===3)for(const[x,h1]of[[-.2,.2],[0,.32],[.2,.2]])L.add(SH.surf((a,v)=>{const t=a*TAU,k=1-v;return[sin(t)*.09*k+x*.3*v,v*h1*1.4,cos(t)*.09*k]},10,4),'#ffcf5a',Tm(x,.62,Z),.15);
 if(r>=4){L.add(SH.cyl(.27,.29,.13,20),gold,Tm(0,.64,Z),.2);L.add(SH.torus(.285,.035,TAU,24,6),'#ffe58a',Tm(0,.66,Z),.2);L.add(SH.ball(.24,.13,.24,14,8),u?'#8a4fe0':'#c2303a',Tm(0,.74,Z));for(let i=0;i<10;i++){const t=i*TAU/10+.314;L.add(SH.surf((a,v)=>{const z=a*TAU,k=1-v;return[sin(z)*.085*k,v*.24,cos(z)*.05*k]},10,4),gold,X(Tm(sin(t)*.25,.75,Z+cos(t)*.25),M4.ry(t),M4.rx(.12)),.2)}for(let i=0;i<5;i++){const t=i*TAU/5;L.add(SH.oct(.055,.07),u?['#ff6b6b','#ffe04a','#5dff9f','#5ac8ff','#c98bff'][i]:'#ff5a6e',Tm(sin(t)*.31,.72,Z+cos(t)*.31),.5)}}
 if(u)for(let i=0;i<5;i++)B.add(SH.oct(.1,.14),['#ff6b6b','#ffd23a','#4fe08a','#5ac8ff','#b98bff'][i],Tm(-.24+i*.12,.45,.6),.5);
 return BXM[r]={B,L}}
function addBox(G1,r,M,open=0,o={ink:1}){const m=boxModel(r);G1.add(m.B,M,o);G1.add(m.L,X(M,Tm(0,.86,-.57),M4.rx(-open*1.95)),o)}
const boxShot=r=>PORT['box'+r]||(PORT['box'+r]=shotGP(G1=>addBox(G1,r,M4.ry(-.38)),gpCam([.09,.84,0],.2,6.2)));
const BOXT=1.25;
function box3(t){const r=BX.r,C=RVC[r],u=BX.tap?t-BX.tap:-1,it=t-BX.t0,port=VW<VH,px=port?Math.min(VW*.92,VH*.5):VH*.76,f=.42;if(u>=BOXT){const f1=BX.done;f1();return}
 const k=u<0?0:clamp(u/.62,0,1),op=u<.62?0:Math.min(1,(u-.62)/.22),oz=1-Math.pow(1-op,3),dr=Math.min(1,it/.45),drop=(1-dr*dr)*3.4,sq0=it>.45&&it<.75?sin((it-.45)/.3*Math.PI)*.16:0,hop=u<0&&it>.9?Math.pow(Math.max(0,sin(it*3.1)),6):0,q=u<0?hop*.05+(-sq0):op?.12*(1-oz)-.02:-.17*k*k;
 const sh=k*k*(op?0:1),wob=sin(t*52)*.09*sh+(u<0?sin(it*6.2)*.05*hop:0);setCam([(R()-.5)*.05*sh,.86,0],.17,2.75*VH/px/(2*Math.tan(f/2))*(1-.1*k),f,0,port?.02:.2);
 const M=X(Tm(0,drop+hop*.22+(op?sin(oz*Math.PI)*.35:0),0),M4.ry(-.3+sin(it*.9)*.22*(1-k)),M4.rz(wob),Sm(1-q*.6,1+q,1-q*.6));addBox(GL,r,M,oz+sh*.03*Math.abs(sin(t*40)));GL.add(ST3.disc,X(Tm(0,-.02,0),Sm(1.25-drop*.2,1,.85)),{c:[.05,.02,.1],a:.32,e:1,ns:1});
 const pc=i=>r===5?hue((i/7+t*.3)%1):i%2?rgb(C.a):[1,1,1];
 for(let i=0;i<4+r*2;i++){const a=t*(.5+r*.07)+i*TAU/(4+r*2),w=1.75+rnd(i)*.5;GL.add(ST3[C.p],X(Tm(cos(a)*w,.9+sin(a*2+i)*.55,sin(a)*w*.55-.5),M4.ry(t*1.5+i),Sm(.13+rnd(i+.5)*.1)),{c:C.p==='gem'?W1:pc(i),e:.4})}
 if(op){for(let i=0;i<14+r*7;i++){const a=i*2.399,v=u-.62,s=2.2+rnd(i)*3.2;GL.add(ST3[i%3?'star5':C.p],X(Tm(cos(a)*v*s,.9+v*(3.4+rnd(i+.4)*3)-v*v*3,sin(a)*v*s*.6),M4.rz(t*5+i),M4.ry(t*4+i),Sm(.1+rnd(i+.2)*.14)),{c:pc(i),e:.7})}for(let i=0;i<7;i++)GL.add(ST3.cube1,X(M,Tm((i-3)*.15,.86,0),M4.rz((3-i)*.16*oz),Tm(0,1.6*oz,0),Sm(.12,3.2*oz,.05)),{c:pc(i),a:.42*oz,e:1,ns:1})}
 const fl=clamp((u-.92)*3.4,0,1),A=r===5?hue(t*.2%1,.35):rgb(C.a),B=r===5?hue((t*.2+.38)%1,.85,.8):rgb(C.b);GL.render({...CV,span:3.4,sky:{a:A.map(v=>lerp(v,1,fl)),b:B.map(v=>lerp(v*.9,1,fl)),c:[0,port?.02:.2],t:t*(1+k*6),ray:C.ray*(.6+k)},ink:.013,shadow:QL<3})}
function boxSnd(r){for(let i=0;i<7;i++){hiss(i*.085,.05,.12+.02*i,1500+i*200,700);nt(52+r+i*2,i*.085,.09,.08,'square',{lp:1500})}hiss(.6,.5,.3,900,7000);nt(43,.62,.35,.4,'sine',{from:2.2});[72,76,79,84,88,91].slice(0,3+Math.ceil(r/2)).forEach((m,i)=>nt(m+(r===3?-1:0),.64+i*.06,.5,.12,'triangle'))}
