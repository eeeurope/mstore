'use strict';
(function(){
function sum(b,h,t){return b==null?Math.max(h||0,t||0):Math.max(0,(h||0)+(t||0)-(b||0))}
function both(a,b){return Array.from(new Set((a||[]).concat(b||[])))}
/* the side that changed wins, the one in hand if both did */
function pick(b,h,t){return b!=null&&JSON.stringify(b)===JSON.stringify(h)?t:h}
function most(a,b){var o={};Object.keys(Object.assign({},a,b)).forEach(function(k){o[k]=Math.max((a||{})[k]||0,(b||{})[k]||0)});return o}
Moon.start({
  id:'catcatch',title:'CatCatch Arena',key:KEY,
  lang:function(){return 'ru'},
  load:function(s){idApply(s);if(!$('full').hidden)closeFull()},
  busy:function(){return !!G||!$('open').hidden||!$('rev').hidden},
  blank:function(s){return !(s.st&&s.st.g)&&!Object.keys(s.br||{}).some(function(k){return s.br[k].tr})&&(s.sk||[]).length===0},
  merge:function(b,h,t){
    b=b||null;var B=b||{},o=Object.assign({},h);
    ['coins','gems'].forEach(function(k){o[k]=sum(b&&B[k],h[k],t[k])});
    o.st={};['g','w','k'].forEach(function(k){o.st[k]=sum(b&&(B.st||{})[k],(h.st||{})[k],(t.st||{})[k])});
    o.box=[0,1,2,3,4,5].map(function(i){return sum(b&&(B.box||[])[i],(h.box||[])[i],(t.box||[])[i])});
    o.br={};Object.keys(Object.assign({},h.br,t.br)).forEach(function(k){
      var x=(h.br||{})[k],y=(t.br||{})[k],z=(B.br||{})[k];if(!x||!y){o.br[k]=x||y;return}
      var n=Object.assign({},x);['sk','pv','gd','st'].forEach(function(f){var v=pick(z&&z[f],x[f],y[f]);if(v!==undefined)n[f]=v});
      n.u=Math.max(x.u||0,y.u||0);n.lv=Math.max(x.lv||1,y.lv||1);n.tr=sum(z&&z.tr,x.tr,y.tr);o.br[k]=n;
    });
    o.sk=both(h.sk,t.sk);o.pv=most(h.pv,t.pv);
    if(h.sea===t.sea){o.tok=sum(b&&B.sea===h.sea?B.tok:null,h.tok,t.tok);o.pf=both(h.pf,t.pf);o.pp=both(h.pp,t.pp);o.plus=Math.max(h.plus||0,t.plus||0)}
    else if(t.sea>h.sea)['sea','tok','pf','pp','plus'].forEach(function(k){o[k]=t[k]});
    var d=h.day||{},e=t.day||{};o.day=d.k===e.k?{k:d.k,b:both(d.b,e.b)}:(d.k||0)>(e.k||0)?d:e;
    var x=h.ny||{},y=t.ny||{};o.ny={c:Math.max(x.c||0,y.c||0),d:Math.max(x.d||0,y.d||0),r:sum(b&&(B.ny||{}).r,x.r,y.r)};
    ['nick','sel','mode','q'].forEach(function(k){o[k]=pick(B[k],h[k],t[k])});
    o.first=Math.min(h.first||0,t.first||0);
    return o;
  },
  back:function(){
    if(!$('mid').hidden){idClose();return true}
    if(!$('sheet').hidden){if(!$('game').hidden)$('sheet').hidden=true;else closeSh();return true}
    if(!$('rev').hidden||!$('open').hidden) return true;
    if(!$('game').hidden){$('quit').click();return true}
    if(!$('full').hidden){$('full').querySelector('.fh .sq').click();return true}
    return false;
  }
});
addEventListener('visibilitychange',function(){try{if(AC)document.hidden?AC.suspend():AC.resume()}catch(e){}});
})();
