/* LAZER Games shared runtime v1.73.0 — original code, no assets.
   Touch/keyboard/timer safety lives here so every game inherits it. */
(function(){
'use strict';
var LG=window.LG=window.LG||{};
LG.h=function(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;};
LG.btn=function(label,fn,cls){var b=LG.h('button','g-btn '+(cls||''),label);b.type='button';if(fn)b.addEventListener('click',fn);return b;};
LG.row=function(){var r=LG.h('div','g-row');for(var i=0;i<arguments.length;i++)if(arguments[i])r.appendChild(arguments[i]);return r;};
LG.note=function(t){return LG.h('p','g-note',t);};
LG.clamp=function(v,a,b){return Math.max(a,Math.min(b,v));};
LG.rand=function(a,b){return a+Math.random()*(b-a);};
LG.randi=function(a,b){return Math.floor(LG.rand(a,b+1));};
LG.pick=function(a){return a[Math.floor(Math.random()*a.length)];};
LG.shuffle=function(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;};
LG.isTyping=function(target){return !!(target&&(target.isContentEditable||/INPUT|TEXTAREA|SELECT/.test(target.tagName||'')));};
LG.bag=function(){var offs=[],timers=[],rafs=[],dead=false;
 function hidden(){return typeof document!=='undefined'&&document.hidden;}
 return{
  on:function(el,ev,fn,opts){el.addEventListener(ev,fn,opts);offs.push(function(){el.removeEventListener(ev,fn,opts);});},
  // Timed games pause while the tab/app is hidden instead of
  // silently running down (or jumping) in the background.
  every:function(ms,fn){var id=setInterval(function(){if(!dead&&!hidden())fn();},ms);timers.push(id);return id;},
  after:function(ms,fn){var id;var run=function(){if(dead)return;if(hidden()){id=setTimeout(run,250);timers.push(id);return;}fn();};id=setTimeout(run,ms);timers.push(id);return id;},
  raf:function(fn){var last=performance.now(),id;var step=function(t){if(dead)return;var dt=Math.min(50,Math.max(0,t-last));last=t;if(!hidden())fn(dt/1000,t);id=requestAnimationFrame(step);rafs[0]=id;};id=requestAnimationFrame(step);rafs[0]=id;return id;},
  destroy:function(){dead=true;offs.forEach(function(f){try{f();}catch(e){}});timers.forEach(function(id){clearInterval(id);clearTimeout(id);});rafs.forEach(function(id){cancelAnimationFrame(id);});}
 };};
LG.canvas=function(root,w,h,label){var wrap=LG.h('div','g-canvas-wrap');var c=document.createElement('canvas');c.width=w;c.height=h;c.className='g-canvas';c.setAttribute('role','img');c.setAttribute('aria-label',label||'Game board');c.tabIndex=0;c.style.aspectRatio=w+' / '+h;c.style.setProperty('--ar',String(w/h));wrap.style.setProperty('--ar',String(w/h));
 // Capture the active pointer so drags do not stick when a finger
 // or mouse slides off the canvas; long-press must not open a menu.
 c.addEventListener('pointerdown',function(e){try{c.setPointerCapture(e.pointerId);}catch(err){}});
 c.addEventListener('contextmenu',function(e){e.preventDefault();});
 wrap.appendChild(c);root.appendChild(wrap);return{wrap:wrap,canvas:c,ctx:c.getContext('2d'),w:w,h:h};};
LG.pos=function(canvas,ev){var r=canvas.getBoundingClientRect();var x=(ev.clientX-r.left)/r.width*canvas.width;var y=(ev.clientY-r.top)/r.height*canvas.height;return{x:x,y:y};};
LG.swipeDirection=function(dx,dy,ms){var ax=Math.abs(dx),ay=Math.abs(dy);if(Math.max(ax,ay)<24)return ms<=450?'tap':null;if(Math.max(ax,ay)<Math.min(ax,ay)*1.25)return null;return ax>ay?(dx>0?'right':'left'):(dy>0?'down':'up');};
LG.swipe=function(bag,el,fn){var active=null;
 try{el.style.touchAction='none';}catch(e){}
 bag.on(el,'pointerdown',function(e){if(active)return;active={id:e.pointerId,x:e.clientX,y:e.clientY,t:Date.now()};try{el.setPointerCapture(e.pointerId);}catch(err){}});
 bag.on(el,'pointerup',function(e){if(!active||e.pointerId!==active.id)return;var d=LG.swipeDirection(e.clientX-active.x,e.clientY-active.y,Date.now()-active.t);active=null;if(d){e.preventDefault();fn(d,e);}});
 bag.on(el,'pointercancel',function(e){if(active&&e.pointerId===active.id)active=null;});
 bag.on(el,'lostpointercapture',function(){active=null;});};
LG.keys=function(bag,map){bag.on(window,'keydown',function(e){if(e.metaKey||e.ctrlKey||e.altKey||LG.isTyping(e.target))return;var k=e.key;var fn=map[k]||map[k&&k.toLowerCase()];if(fn){if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].indexOf(k)>=0)e.preventDefault();fn(e);}});};
LG.dpad=function(fn){var d=LG.h('div','g-dpad');[['↖','up-left'],['↑','up'],['↗','up-right'],['←','left'],['●','tap'],['→','right'],['↙','down-left'],['↓','down'],['↘','down-right']].forEach(function(p){var b=LG.btn(p[0],function(){fn(p[1]);});b.setAttribute('aria-label',p[1]);d.appendChild(b);});return d;};
LG.board=function(root,cols,rows,onCell,cls){var b=LG.h('div','g-board '+(cls||''));b.dataset.cols=cols;b.dataset.rows=rows;b.style.gridTemplateColumns='repeat('+cols+',minmax(0,1fr))';b.style.aspectRatio=cols+' / '+rows;var cells=[];for(var y=0;y<rows;y++)for(var x=0;x<cols;x++){(function(x,y){var c=LG.h('button','g-cell');c.type='button';c.dataset.x=x;c.dataset.y=y;c.setAttribute('aria-label','Column '+(x+1)+' row '+(y+1));c.addEventListener('click',function(){onCell(x,y,c);});b.appendChild(c);cells.push(c);})(x,y);}root.appendChild(b);return{el:b,cells:cells,at:function(x,y){return cells[y*cols+x];}};};
LG.fmtTime=function(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
LG.seeded=function(seed){var s=seed>>>0||1;return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296;};};
window.LazerGameModules=window.LazerGameModules||{};
})();
