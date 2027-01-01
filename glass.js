'use strict';
/* Liquid glass for live HTML.
   Chromium: backdrop-filter runs an SVG filter that bends the page behind the element. The bend
   follows a rounded-rectangle distance field: flat in the middle, a circular bevel near the edge,
   and red, green and blue bend by slightly different amounts.
   Other browsers and weak phones get frosted glass from style.css. */
(function(){
var root=document.documentElement,NS='http://www.w3.org/2000/svg',defs=null,made={},count=0;
var chromium=/Chrome\/(\d+)/.exec(navigator.userAgent);
var weak=navigator.deviceMemory&&navigator.deviceMemory<3;
var still=window.matchMedia&&matchMedia('(prefers-reduced-transparency: reduce)').matches;
var live=!!(chromium&&+chromium[1]>=90&&!weak&&!still);
root.classList.add(live?'liquid':still?'opaque':'frost');

/* bevel: width of the bent edge, bend: how far it pulls, blur, split: colour fringe, vivid: saturation */
var KINDS={
  bar:{bevel:22,bend:34,blur:3,split:.035,vivid:1.15},
  field:{bevel:22,bend:34,blur:6,split:.035,vivid:1.15},
  lens:{bevel:18,bend:32,blur:1.2,split:.06,vivid:1.15},
  pick:{bevel:24,bend:20,blur:0,split:.08,vivid:1},
  panel:{bevel:26,bend:50,blur:4,split:.035,vivid:1.3}
};

function chart(w,h,r,k){
  var c=document.createElement('canvas'),g,img,p,x,y;
  c.width=w;c.height=h;g=c.getContext('2d');img=g.createImageData(w,h);p=img.data;
  var hw=w/2,hh=h/2,bevel=Math.min(k.bevel,hw,hh),soft=Math.min(r*1.5,hw,hh);
  for(y=0;y<h;y++) for(x=0;x<w;x++){
    var i=(y*w+x)*4,px=x+.5-hw,py=y+.5-hh,ax=Math.abs(px),ay=Math.abs(py),dx=0,dy=0;
    var qx=ax-hw+r,qy=ay-hh+r;
    var deep=-(Math.hypot(Math.max(qx,0),Math.max(qy,0))-r+Math.min(Math.max(qx,qy),0));
    if(deep<bevel){
      var t=1-Math.max(deep,0)/bevel,pull=1-Math.sqrt(1-t*t);
      var nx=ax-hw+soft,ny=ay-hh+soft;
      if(nx>=0||ny>=0){nx=Math.max(nx,0);ny=Math.max(ny,0)} else if(nx>ny){nx=1;ny=0} else {nx=0;ny=1}
      var len=Math.hypot(nx,ny)||1;
      dx=-(px<0?-1:1)*nx/len*pull;dy=-(py<0?-1:1)*ny/len*pull;
    }
    p[i]=Math.round(128+dx*127);p[i+1]=Math.round(128+dy*127);p[i+2]=128;p[i+3]=255;
  }
  g.putImageData(img,0,0);
  return c.toDataURL();
}
function node(name,attrs,parent){
  var n=document.createElementNS(NS,name);
  for(var a in attrs) n.setAttribute(a,attrs[a]);
  parent.appendChild(n);return n;
}
function build(w,h,r,kind){
  var key=[kind,w,h,r].join('_');
  if(made[key]) return made[key];
  if(!defs){
    var s=node('svg',{width:0,height:0,'aria-hidden':'true',style:'position:absolute'},document.body);
    defs=node('defs',{},s);
  }
  var k=KINDS[kind],id='glass'+(++count),two=k.bend*2;
  var f=node('filter',{id:id,x:0,y:0,width:w,height:h,filterUnits:'userSpaceOnUse',primitiveUnits:'userSpaceOnUse','color-interpolation-filters':'sRGB'},defs);
  node('feImage',{href:chart(w,h,r,k),x:0,y:0,width:w,height:h,preserveAspectRatio:'none',result:'map'},f);
  if(k.blur) node('feGaussianBlur',{'in':'SourceGraphic',stdDeviation:k.blur,result:'src'},f);
  [['r',1+k.split,'1 0 0 0 0 0 0 0 0 0 0 0 0 0 0'],['g',1,'0 0 0 0 0 0 1 0 0 0 0 0 0 0 0'],['b',1-k.split,'0 0 0 0 0 0 0 0 0 0 0 0 1 0 0']].forEach(function(c){
    node('feDisplacementMap',{'in':k.blur?'src':'SourceGraphic',in2:'map',scale:two*c[1],xChannelSelector:'R',yChannelSelector:'G',result:'d'+c[0]},f);
    node('feColorMatrix',{'in':'d'+c[0],type:'matrix',values:c[2]+' 0 0 0 1 0',result:c[0]},f);
  });
  node('feBlend',{'in':'r',in2:'g',mode:'screen',result:'rg'},f);
  node('feBlend',{'in':'rg',in2:'b',mode:'screen',result:'rgb'},f);
  node('feColorMatrix',{'in':'rgb',type:'saturate',values:k.vivid},f);
  return made[key]='url(#'+id+')';
}
function fit(el){
  if(window.glass.hold) return; /* something is in flight: its size is changing every frame */
  var w=el.offsetWidth,h=el.offsetHeight;
  if(!w||!h) return;
  var r=Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius)||0,w/2,h/2);
  var url=build(w,h,Math.round(r),el.getAttribute('data-glass'));
  if(el.glass!==url){el.glass=url;el.style.setProperty('--bend',url)}
}
var watch=live&&window.ResizeObserver?new ResizeObserver(function(l){l.forEach(function(e){fit(e.target)})}):null;
window.glass=function(scope){
  if(!live) return;
  [].forEach.call((scope||document).querySelectorAll('[data-glass]'),function(el){fit(el);if(watch)watch.observe(el)});
};
})();
