// hand items and props, shared with the cartoon

// hand items: origin = hand
function flask(col,t,s=1,label){c.save();c.scale(s,s);c.globalAlpha*=.35;el(0,-14,34+sin((t||0)*4)*3,34+sin((t||0)*4)*3,col,0);c.globalAlpha/=.35;path('M-7 -46 h14 v18 l17 30 q3 8 -6 8 h-36 q-9 0 -6 -8 l17 -30 z','rgba(230,250,255,.85)',4);path('M-15 -10 h30 l7 13 q2 5 -5 5 h-34 q-7 0 -5 -5 z',col,0);for(let i=0;i<3;i++){const u=((t||0)*.8+i/3)%1;el(-6+i*6,2-u*14,2.4,2.4,'#fff',0)}rr(-10,-52,20,8,3,'#b98a5a',3);c.restore()}
function item(k,t,back){switch(k){
 case'spoon':c.save();c.rotate(.35);ln([0,12,0,-46],9);ln([0,12,0,-46],5,'#d79a58');el(0,-56,11,15,'#d79a58');c.restore();break;
 case'saw':c.save();c.rotate(1.2);rr(-5,-6,10,24,4,'#c2553d',3);path('M-5 -6 L5 -6 L4 -56 L-3 -56 z','#cfd6de',3);for(let i=0;i<6;i++)ln([-4,-12-i*7,-9,-15-i*7],2.4);c.restore();break;
 case'cookie':el(0,-10,16,16,'#d99a4e');for(const[a,b]of[[-5,-14],[5,-7],[-3,-4],[6,-16]])el(a,b,2.6,2.6,'#5a2f1a',0);break;
 case'flask':flask('#5dff9f',t);break;case'flaskp':flask('#d86bff',t);break;case'antidote':flask('#3aa0ff',t,1.1);break;
 case'tomato':tomato(0,-12,15);break;
 case'torch':c.save();c.rotate(1.4);rr(-6,-4,12,30,4,'#444a5e',3);rr(-9,-14,18,12,3,'#ffd84d',3);c.restore();c.save();c.globalAlpha*=.22;poly([14,2,460,-90,460,120],'#fff3a0',0);c.restore();break;
 case'menu':rr(-4,-44,44,58,5,'#eafff6',3.5);txt('Ф',18,-26,22,'#12a37c');for(let i=0;i<3;i++)ln([4,-10+i*7,32,-10+i*7],2.5);break;
 case'poster':rr(-6,-58,62,76,3,'#fff0b8',3.5);txt('ДУЭЛЬ',25,-42,14,'#c2362b');el(25,-14,14,14,'#3a3a46',3);ln([36,-4,48,8],6);break;
 case'ticket':rr(-4,-26,50,24,4,'#ffd84d',3);txt('БИЛЕТ',21,-14,13,INK);break;
 case'cube':for(let i=0;i<3;i++)for(let j=0;j<3;j++)rr(-13+i*10,-30+j*10,10,10,1,['#e2553d','#ffd84d','#3fb27f','#2f66e0','#fff'][Math.floor(rnd(i*3+j+Math.floor(t*5))*5)],2);break;
 case'sling':noodle(0,10,0,0,0,-12,6,'#a8703c');noodle(0,-12,-12,-16,-13,-34,5,'#a8703c');noodle(0,-12,12,-16,13,-34,5,'#a8703c');ln([-13,-34,-22,-20,13,-34],3,'#e2553d');el(-22,-20,6,6,'#8ee05a',3);break;
 case'can':path('M-14 -26 h30 l4 32 h-38 z','#4fa3c7',3.5);path('M18 -4 L42 -26',0,9);path('M18 -4 L42 -26',0,4,'#4fa3c7');break;
 case'bucket':bucket(4,14,1);break;
 case'salt':path('M-9 -26 h18 l5 28 h-28 z','#fff',3.5);rr(-9,-36,18,11,5,'#aab',3);txt('СОЛЬ',0,-9,9,INK);break;
 case'bundle':ln([-34,-44,14,10],6,'#a8703c');el(-40,-50,24,20,'#e2553d');for(const q of[-48,-36])el(q,-50,3,3,'#fff',0);break;
 case'basket':path('M-24 -14 h52 l-8 28 h-36 z','#c98f4f',4);tomato(-8,-20,11);tomato(12,-20,11);el(2,-26,8,12,'#7cc25a',3);break;
 case'cloche':cloche(6,0,.55);break;case'pan':el(26,-6,24,8,'#3a3a46');ln([-6,0,6,-4],8);break;
 case'pie':pie(4,-2,.5);break;case'soup':bowl(6,-2,.5,'#ff9b3d');break;case'soupg':bowl(6,-2,.5,'#7dffb0',t);break;
 case'net':ln([0,30,30,-90],8);ln([0,30,30,-90],4,'#d79a58');path('M4 -96 q26 -20 56 0 q-4 60 -30 62 q-24 -10 -26 -62','rgba(255,255,255,.45)',3.5);break;
 case'tablet':rr(-10,-36,40,52,5,'#39445c',3.5);rr(-5,-31,30,40,2,'#a8f0ff',0);for(let i=0;i<4;i++)ln([0,-24+i*8,20,-24+i*8],2);break;
 case'fork':ln([0,16,0,-30],5);for(const q of[-6,0,6])ln([q,-26,q,-44],3.4);ln([-6,-26,6,-26],3.4);break;
 case'crumb':poly([-8,-6,0,-18,10,-8,4,0],'#e8b56a',3);break;
 case'coins':for(let i=0;i<4;i++)el(0,-6-i*5,11,5,'#ffd84d',2.5);break;
 case'flower':flower(0,0);break;
 case'chalk':rr(-3,-22,7,22,2,'#fff',2.5);break;case'mint':path('M0 6 q-4 -20 0 -40',0,4,'#3f9a4a');for(const[a,b,r]of[[-9,-14,.5],[9,-22,-.5],[-8,-32,.5],[3,-42,0]])el(a,b,10,6,'#6fd06a',2.5,r);break;
 case'phone':rr(-10,-34,24,40,4,'#222a3a',3);rr(-7,-30,18,30,2,'#8fe8ff',0);break;
 case'glass':path('M-10 -40 h20 q2 24 -10 26 v18 M-9 6 h18','rgba(255,120,160,.7)',3.5);break;
}}
function tomato(x,y,r){el(x,y,r,r*.92,'#e8402f');path(`M${x} ${y-r*.8} l-7 -5 M${x} ${y-r*.8} l7 -5 M${x} ${y-r*.8} l0 -8`,0,3.5,'#3f9a4a');el(x-r*.35,y-r*.3,r*.2,r*.15,'#fff9',0)}
function cloche(x,y,s){c.save();c.translate(x,y);c.scale(s,s);el(0,-4,80,9,'#c5ccd8');path('M-68 -6 Q-66 -84 0 -84 Q66 -84 68 -6 Z','#dfe5ee',4.5);el(0,-90,9,9,'#ffc93c');path('M-46 -20 Q-44 -62 -12 -70',0,7,'#fff');c.restore()}
function pie(x,y,s){c.save();c.translate(x,y);c.scale(s,s);path('M-60 -18 h120 l-14 24 h-92 z','#c5ccd8');path('M-66 -18 Q-60 -60 0 -62 Q60 -60 66 -18 Q0 -6 -66 -18','#e0a04a',4.5);for(const q of[-30,0,30])ln([q-7,-46+abs(q)*.2,q+7,-32+abs(q)*.2],5,'#9a5a20');c.restore()}
function bowl(x,y,s,col,t){c.save();c.translate(x,y);c.scale(s,s);if(t!==undefined){c.globalAlpha*=.35;el(0,-26,72+sin(t*4)*5,44,col,0);c.globalAlpha/=.35}path('M-50 -26 Q-44 6 -16 8 h32 Q44 6 50 -26 Z','#fff',4);el(0,-27,50,12,'#fff');el(0,-26,42,8.5,col,2.5);if(t!==undefined)for(let i=0;i<4;i++){const u=(t*.6+i*.27)%1;el(-25+i*17,-28-u*40,3+3*(1-u),3+3*(1-u),col,0)}c.restore()}
function bucket(x,y,s,col='#7dffb0'){c.save();c.translate(x,y);c.scale(s,s);path('M-24 -44 h48 l-7 44 h-34 z','#9fb0c4',4);el(0,-44,24,7,col,3.5);path('M-24 -44 Q0 -84 24 -44',0,3.5);c.restore()}
function flower(x,y,g){ln([x,y,x,y-34],4,'#3f9a4a');for(let i=0;i<6;i++)el(x+cos(i*TAU/6)*9,y-40+sin(i*TAU/6)*9,6.5,6.5,g?'#9dffcf':'#ff9ac0',2.5);el(x,y-40,6,6,'#ffd84d',2.5)}
function pot(x,y,s,col='#c2553d',steam,t){c.save();c.translate(x,y);c.scale(s,s);if(steam)for(let i=0;i<4;i++){const u=(t*.45+i/4)%1;c.globalAlpha=(1-u)*.45;el(-24+i*16+sin(t*2+i)*8,-74-u*70,9+u*16,9+u*16,'#fff',0)}c.globalAlpha=1;rr(-54,-64,108,64,14,col,4.5);el(-60,-44,11,7,col);el(60,-44,11,7,col);el(0,-64,56,11,'#3a2a3a',4);el(0,-63,46,7,'#ff9b3d',0);c.restore()}
function sign(x,y,w,h,s,f,col,sz){rr(x-w/2,y-h/2,w,h,12,f,5);txt(s,x,y+2,sz,col)}

// scene props: st has x,y,s,f,a,rot + extra
const PROP={
 table(st,t){rr(-110,-92,220,16,8,st.col||'#fff');path('M-104 -78 L-112 -22 Q-90 -34 -76 -20 Q-56 -34 -38 -20 Q-18 -34 0 -20 Q18 -34 38 -20 Q56 -34 76 -20 Q92 -34 112 -22 L104 -78 Z',st.col||'#fff',4);ln([-70,-22,-74,0],9);ln([70,-22,74,0],9);const o=st.on;if(o)for(const[i,k]of o.split('_').entries()){const n=o.split('_').length,x=(i-(n-1)/2)*70;c.save();c.translate(x,-94);({soup:()=>bowl(0,-6,.7,'#ff9b3d'),soupg:()=>bowl(0,-6,.7,'#7dffb0',t),dull:()=>bowl(0,-6,.7,'#a9a08a'),stew:()=>bowl(0,-6,.8,'#e8702f'),cheese:()=>PROP.cheese(st,t),candle:()=>{rr(-5,-28,10,28,3,'#fff3d6',3);el(0,-36+sin(t*9),4,8,'#ffb52e',2)},flower:()=>{path('M-8 0 l-3 -20 h22 l-3 20 z','#8fd0ff',3);flower(0,-18)},cloche:()=>cloche(0,0,.8),pie:()=>pie(0,-6,.7),plan:()=>{poly([-100,0,-86,-16,96,-16,110,0],'#fff6dc',3);el(-30,-8,18,4,'#e2402f',0);ln([10,-5,60,-12],4,'#e2402f')},glass:()=>{c.translate(0,-8);item('glass',t)}})[k]?.();c.restore()}},
 cheese(){path('M-64 0 L64 0 L64 -34 L-64 -4 Z','#ffc93c');path('M-64 -6 L10 -60 L64 -36 Z','#ffe07a');for(const[a,b,r]of[[-10,-10,7],[24,-16,9],[46,-8,5]])el(a,b,r,r*.9,'#e0a01e',3)},
 cloche(){cloche(0,0,1)},pie(){pie(0,-4,1)},tomato(st,t){c.rotate(st.x/20);tomato(0,0,17)},cookie(){item('cookie')},spoon(){c.rotate(1.3);item('spoon')},
 lid(st,t){c.rotate(st.x/40);c.scale(1,.35+abs(cos(t*5))*.65);el(0,-14,30,30,'#c5ccd8');el(0,-14,7,7,'#3a3a46')},
 pot(st,t){pot(0,0,1,st.col,st.steam,t)},flask(st,t){flask(st.col||'#5dff9f',t,1.2)},antidote(st,t){flask('#3aa0ff',t,1.4);rr(-38,14,76,20,4,'#fff',3);txt('АНТИДОТ',0,24,13,INK)},
 soup(st,t){bowl(0,0,1.1,'#ff9b3d')},soupg(st,t){bowl(0,0,1.2,'#7dffb0',t);if(st.flower)flower(6,-26,1)},
 stove(st,t){rr(-90,-120,180,120,10,st.col||'#d8dee8');rr(-62,-82,124,66,8,'#39324a');c.globalAlpha=.8;el(0,-46,46,22,'#ff8a2e',0);c.globalAlpha=1;for(let i=0;i<4;i++)el(-54+i*36,-102,7,7,'#e2553d',3);for(const x of[-42,42])for(let i=0;i<3;i++)el(x-12+i*12,-124-abs(sin(t*9+i+x))*5,4,9,'#3aa0ff',0);pot(-40,-126,.62,'#2f9e6e',1,t);el(44,-132,34,7,'#3a3a46');ln([76,-134,112,-142],8);if(st.fire)for(let i=0;i<6;i++){const u=(t*1.6+i*.17)%1;el(24+i*8,-136-u*70,10*(1-u)+3,14*(1-u)+3,['#ffb52e','#e2553d','#ffd84d'][i%3],0)}},
 cage(st,t){const w=190,h=210,o=st.open||0;rr(-w/2,-14,w,16,4,'#77809a');rr(-w/2,-h,w,16,6,'#77809a');const N=st.nodoor?6:9;for(let i=0;i<N;i++){const x=-w/2+8+i*(w-16)/(N-1);if(st.bent&&i===3)continue;if(!st.nodoor&&i>1&&i<7)continue;ln([x,-h+14,x,-12],9);ln([x,-h+14,x,-12],4.5,'#b7c0d4')}if(o<1&&!st.nodoor){}rr(-30,-h-30,60,26,5,'#fff',3.5);txt('№ '+(st.n||48),0,-h-16,17,INK)},
 cagedoor(st,t){c.save();c.translate(0,-(st.open||0)*170);for(let i=0;i<5;i++){const x=-56+i*28;ln([x,-180,x,-14],9);ln([x,-180,x,-14],4.5,'#dfe5f2')}rr(-68,-186,136,12,4,'#8a94ae');rr(-68,-20,136,12,4,'#8a94ae');c.restore()},
 button(st,t){rr(-46,-100,92,100,10,'#ffd84d');el(0,-50,34,34,'#8a1c1c');el(0,-54-(st.press?-4:4),32,32,'#f03a2e');el(-10,-68,9,6,'#fff9',0)},
 counter(st,t){rr(-90,-60,180,72,12,'#14202a');txt(st.txt||'15',0,-22,58,'#ff4a3a')},
 scooter(st,t){for(const x of[-88,88]){el(x,-20,21,21,'#39324a');el(x,-20,10,10,'#cfd6de',3);ln([x+cos(t*20)*10,-20+sin(t*20)*10,x-cos(t*20)*10,-20-sin(t*20)*10],3)}rr(-96,-46,176,15,7,'#23d18b');ln([78,-40,58,-210],16);ln([78,-40,58,-210],8,'#e8eef5');ln([28,-206,84,-216],14);el(86,-190,9,9,'#fff3a0')},
 crate(st){rr(-60,-90,120,90,4,'#c98f4f');ln([-60,-60,60,-60],4);ln([-60,-30,60,-30],4);if(st.txt)txt(st.txt,0,-45,22,INK)},
 board(st){rr(-92,-160,184,110,6,st.col||'#fff0b8');ln([-50,-50,-56,0],8);ln([50,-50,56,0],8);const L=(st.txt||'').split('|');L.forEach((q,i)=>txt(q,0,-105+(i-(L.length-1)/2)*36,st.sz||30,i?'#c2362b':INK))},
 sprout(st,t){path('M-34 0 Q0 -20 34 0 Z','#6b4228');const g=st.g===undefined?1:st.g;ln([0,-9,sin(t*2)*2,-9-30*g],5,'#3f9a4a');el(-11*g,-9-28*g,12*g,6*g,'#7cc25a',3,.4);el(11*g,-9-32*g,12*g,6*g,'#7cc25a',3,-.4)},
 plant(st,t){ln([0,0,0,-130],7,'#8a5a30');path(`M0 -6 Q-22 -60 0 -122`,0,7,'#3f9a4a');for(let i=0;i<5;i++)el((i%2?22:-22),-26-i*22,22,12,'#5fae4d',3.5,i%2?-.4:.4);for(const[a,b]of[[-20,-44],[22,-66],[-18,-92],[14,-112]])if(!st.bare)tomato(a,b,12)},
 scarecrow(st,t){ln([0,0,0,-170],11,'#8a5a30');ln([-80,-130+sin(t)*3,80,-130-sin(t)*3],10,'#8a5a30');path('M-46 -142 h92 l8 76 h-108 z','#5a7fb8');el(0,-176,30,30,'#f0dba8');txt('x',-10,-180,20,INK);txt('x',12,-180,20,INK);path('M-12 -164 q12 -9 24 0',0,4);el(0,-200,50,10,'#d9a94a');path('M-26 -202 q0 -36 26 -36 q26 0 26 36 z','#e8bd62')},
 broom(st,t){ln([0,0,0,-150],8,'#c98f4f');path('M-26 0 L-12 -44 h24 L26 0 Z','#f0c96a');for(const q of[-12,0,12])ln([q,-4,q*.5,-36],3)},
 bucket(st){bucket(0,0,1.3)},basket(){c.scale(1.4,1.4);item('basket')},cart(st,t){for(const x of[-50,50]){el(x,-18,18,18,'#8a5a30');el(x,-18,5,5,'#fff')}path('M-90 -76 h180 l-14 44 h-152 z','#c98f4f');for(let i=0;i<6;i++)tomato(-60+i*24,-84,14);el(-30,-98,14,20,'#7cc25a');el(20,-100,16,14,'#f08a2e');el(50,-98,12,18,'#7b4a9b')},
 monster(st,t){const w=sin(t*5)*7;c.globalAlpha*=.3;el(0,-70,110,100,'#7dffb0',0);c.globalAlpha/=.3;path(`M-80 0 Q-94 -${70+w} -52 -${118+w} Q-30 -${156-w} 0 -${136+w} Q34 -${160+w} 56 -${112-w} Q96 -${60+w} 82 0 Q60 -14 40 0 Q20 -14 0 0 Q-20 -14 -40 0 Q-60 -14 -80 0`,'#6fe08f',5);el(-18,-86,15,18,'#111');el(24,-86,15,18,'#111');el(-14,-84+(st.sad?5:0),6,7,'#fff',0);el(28,-84+(st.sad?5:0),6,7,'#fff',0);if(st.sad)path('M-12 -44 q16 -14 32 0',0,5);else el(6,-46,16,10+w*.6,'#1f6b46');el(-44,-30,9,9,'#f08a2e',3);el(50,-36,8,8,'#e8402f',3)},
 cat_toy(){item('mint')},mintcloud(st,t){for(let i=0;i<8;i++){c.globalAlpha=.5*st.a;el(cos(i*2.4+t)*30,sin(i*1.7+t*.7)*20,30+i*2,24,'#9be88a',0)}},
 cabinet(st,t){rr(-90,-210,180,210,8,'#8a94ae');if(st.open){rr(-74,-194,148,178,4,'#1c2438');if(st.full)flaskGlow(t)}else{rr(-78,-198,156,186,4,'#a9b4cf');el(56,-104,8,14,'#ffd84d');txt('СМЕСИ',0,-150,26,INK)}},
 sun(st,t){c.globalAlpha*=.35;el(0,0,120+sin(t)*6,120+sin(t)*6,'#fff0a0',0);c.globalAlpha/=.35;el(0,0,74,74,'#ffd84d',0)},
 rope(st){ln([0,0,0,-(st.len||400)],8);ln([0,0,0,-(st.len||400)],4,'#e8cf9a')},
 stack(st,t){const n=st.n||5,k=st.ring||0;rr(-150,-6,300,14,4,'#8a5a30');for(let i=0;i<n;i++){c.save();c.translate(-110+i*55,-6);c.rotate(sin(t*34+i*2)*.07*(k>i/n?1:0));pot(0,0,.42+rnd(i)*.12,['#c2553d','#5b7fa8','#c9a23c','#7a8a99','#8a5a9b'][i%5]);c.restore()}},
 wall(st){const o=st.hole||0;for(let r=0;r<12;r++)for(let k=0;k<4;k++){const y=-r*46,x=-84+k*46+(r%2)*22;const d=Math.hypot((x)/70,(y+190)/190);if(d<o)continue;rr(x,y-44,44,42,3,['#c9674a','#b85a40','#d67a58'][(r+k*2)%3],3.5)}},
 nailed(st){c.save();c.translate(-60,0);c.rotate(-1.2);c.scale(1.6,1.6);item('saw');c.restore();if(st.lid)cloche(80,30,.9);if(st.sun){el(10,-60,22,22,0,0);path('M0 -76 a18 18 0 1 0 .1 0 M0 -106 v18 M0 -26 v14 M-44 -58 h18 M26 -58 h18 M-30 -88 l12 12 M30 -88 l-12 12 M-30 -28 l12 -12 M30 -28 l-12 -12',0,6,'#ffe37a')}},
 critboard(st,t){rr(-240,-300,480,240,8,'#2f5a48',8);txt('E = мука² + √яйцо',0,-240,36,'#fff','Fira Sans Black');txt('∫ корочка · dt ≈ хруст',0,-184,36,'#fff','Fira Sans Black');txt('= масло?',60,-116,50,'#ffe37a','Fira Sans Black')},
 foot(st,t){path('M-90 0 Q-96 -60 -30 -66 L-34 -420 L50 -420 L46 -60 Q90 -56 92 0 Z','#6aa8d8',6);path('M-96 6 Q-100 -46 -20 -50 Q92 -54 96 6 Z','#e27fa0',6);el(-52,-32,14,14,'#111');el(-24,-36,14,14,'#111');el(-50,-30,5,5,'#fff',0);el(-22,-34,5,5,'#fff',0)},
 crowd(st,t){const n=st.n||7;for(let i=0;i<n;i++){const sd=(st.seed||3)+i*1.7,ch=st.cheer?abs(sin(t*7+i*1.9))*26:0;critter(guestP(sd,st.mice),{x:(i-(n-1)/2)*(st.gap||110),y:(i%2)*-16,s:(st.mice?.62:.72)*(1),f:st.ff||(i<n/2?1:-1),a:1,rot:0,lift:ch,vx:0,talk:st.murmur?Math.max(0,sin(t*11+i*2)):0,emo:st.emo||'neutral',al:st.cheer?150:14,ar:st.cheer?150+sin(t*12+i)*20:14,seed:sd,beard:0,nosh:1},t)}},
 box(st){rr(-80,-100,160,100,4,'#d8b27a');ln([0,-100,0,0],12,'#c08f50');txt(st.txt||'ОПЫТЫ',0,-50,26,'#a33')},
 bigtxt(st,t){txt((st.txt||'').replace(/~/g,' '),0,0,st.sz||60,st.col||'#fff','Fira Sans Black','center',12)},
};
function flaskGlow(t){c.save();c.translate(0,-60);flask('#3aa0ff',t,1.6);c.restore()}
