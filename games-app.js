/* LAZER Games hub: registry, search, filters, lazy batch loading, stage.
   Scores/favourites/recent/settings in localStorage only. No tracking. */
(function(){
'use strict';
var VERSION='1.73.0';
var REG=(window.LazerGamesRegistry||[]).filter(function(g){return g.batch<=(window.LazerGamesLiveBatch||6);});
var $=function(s){return document.querySelector(s);};
var store={get:function(k,d){try{var v=localStorage.getItem('lazer-games:'+k);return v?JSON.parse(v):d;}catch(e){return d;}},set:function(k,v){try{localStorage.setItem('lazer-games:'+k,JSON.stringify(v));}catch(e){}}};
// Favourites replaced pins: merge legacy pins into favourites once.
var favourites=[];(store.get('favourites',[]).concat(store.get('pins',[]))).forEach(function(id){if(favourites.indexOf(id)<0)favourites.push(id);});
store.set('favourites',favourites);
var recent=store.get('recent',[]),best=store.get('best',{}),wins=store.get('wins',{});
var muted=store.get('muted',false);
var filter='All',twoOnly=false,favOnly=false,query='',deviceFilter='All';
var loaded={},current=null,currentGame=null,audioCtx=null,mountToken=0,pushedGameState=false,returnFocus=null,focusMode=false;

function fuzzy(q,text){q=q.toLowerCase().trim();if(!q)return true;text=text.toLowerCase();if(text.indexOf(q)>=0)return true;var i=0;for(var j=0;j<text.length&&i<q.length;j++)if(text[j]===q[i])i++;return i===q.length;}
function gameLabels(g){return ['👥 '+g.mode,(g.device==='Phone'?'📱 Phone':g.device==='PC'?'💻 PC':'📱💻 Phone & PC'),'🎮 '+g.input];}
function labelRow(g,cls){var row=el('div',cls||'game-labels');gameLabels(g).forEach(function(x){row.appendChild(el('span','game-label',x));});return row;}
function matches(g){if(favOnly&&favourites.indexOf(g.id)<0)return false;if(filter!=='All'&&g.cat!==filter)return false;if(twoOnly&&g.players!==2)return false;if(deviceFilter!=='All'&&g.device!==deviceFilter&&g.device!=='Phone & PC')return false;return fuzzy(query,g.name+' '+g.cat+' '+g.desc+' '+g.kw+' '+g.controls+' '+g.mode+' '+g.device+' '+g.input);}
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
function card(g){
 var c=el('article','card');
 c.appendChild(el('div','card-icon',g.icon));
 c.appendChild(el('h3',null,g.n+'. '+g.name));
 c.appendChild(el('p','card-meta',g.cat+(best[g.id]?' · Best '+best[g.id]:'')+(wins[g.id]?' · Wins '+wins[g.id]:'')));
 c.appendChild(labelRow(g));
 c.appendChild(el('p',null,g.desc));
 var row=el('div','card-actions');
 var play=el('button','g-btn primary','▶ Play');play.type='button';play.addEventListener('click',function(){openGame(g);});
 var fav=favourites.indexOf(g.id)>=0;
 var pin=el('button','g-btn heart-btn',fav?'❤️':'🤍');pin.type='button';pin.setAttribute('data-heart','');pin.setAttribute('data-fav-id',g.id);
 pin.setAttribute('aria-pressed',fav);pin.setAttribute('aria-label',(fav?'Remove ':'Add ')+g.name+(fav?' from favourites':' to favourites'));
 pin.addEventListener('click',function(){toggleFavourite(g);});
 row.appendChild(play);row.appendChild(pin);c.appendChild(row);return c;
}
function saveFavMeta(g){try{var meta=JSON.parse(localStorage.getItem('vorhand-favourites:meta')||'{}');
 meta['./#play='+g.id]={title:g.name,icon:g.icon,line:'Games · '+g.cat};
 localStorage.setItem('vorhand-favourites:meta',JSON.stringify(meta));}catch(e){}}
function toggleFavourite(g){var i=favourites.indexOf(g.id);
 if(i>=0)favourites.splice(i,1);else{favourites.unshift(g.id);saveFavMeta(g);}
 store.set('favourites',favourites);syncStageHeart();render();
 var btn=document.querySelector('[data-fav-id="'+g.id+'"]');if(btn&&document.activeElement===document.body)btn.focus({preventScroll:true});}
function syncStageHeart(){var b=$('#stage-heart');if(!b||!current)return;
 var fav=favourites.indexOf(current.id)>=0;
 b.textContent=fav?'❤️ Favourited':'🤍 Favourite';b.setAttribute('aria-pressed',fav);}
var CAT_DESC={'Arcade':'Fast reflex and arcade classics, rebuilt clean-room.','Board & 2P':'Board games and pass-and-play for two people.','Logic':'Puzzles, logic and brain training.','Word & Quiz':'Word games and quizzes.','Cards & Toys':'Card games and playful toys.'};
function renderCatHead(list){
 var head=$('#cat-head');if(!head)return;var title=$('#all-title');
 var cats=[];REG.forEach(function(g){if(cats.indexOf(g.cat)<0)cats.push(g.cat);});
 if(filter==='All'&&!favOnly&&!twoOnly&&deviceFilter==='All'){
  head.hidden=false;head.innerHTML='';
  head.appendChild(el('h2',null,'Explore all games'));
  head.appendChild(el('p',null,REG.length+' games in '+cats.length+' categories. Pick a category above to browse it on its own, or search — search works inside the chosen category too.'));
  if(title)title.textContent='All games';return;
 }
 var name=favOnly?'❤️ Your favourites':twoOnly?'👥 2-player games':deviceFilter!=='All'?(deviceFilter==='Phone'?'📱 Phone games':'💻 PC games'):filter;
 var total=favOnly?favourites.length:twoOnly?REG.filter(function(g){return g.players===2;}).length:deviceFilter!=='All'?REG.filter(function(g){return g.device===deviceFilter||g.device==='Phone & PC';}).length:REG.filter(function(g){return g.cat===filter;}).length;
 head.hidden=false;head.innerHTML='';
 head.appendChild(el('h2',null,name));
 head.appendChild(el('p',null,(CAT_DESC[filter]||'Saved on this device.')+' Showing '+list.length+' of '+total+(query?' matching your search in this category':'')+'.'));
 var back=el('button','g-btn','← Explore all categories');back.type='button';
 back.addEventListener('click',function(){filter='All';favOnly=false;twoOnly=false;deviceFilter='All';syncChips();try{var u=new URL(location.href);u.searchParams.delete('cat');history.replaceState(history.state,'',u.pathname+u.search+u.hash);}catch(e){}render();var at=$('#all-title');if(at)at.scrollIntoView();});
 head.appendChild(back);
 if(title)title.textContent=name;
}
function render(){
 var grid=$('#grid');grid.innerHTML='';
 var list=REG.filter(matches);
 list.forEach(function(g){grid.appendChild(card(g));});
 $('#empty').hidden=list.length>0;
 $('#count').textContent=list.length+' of '+REG.length+' games'+(favOnly?' · ❤️ favourites':'')+(twoOnly?' · 2-player only':'')+(deviceFilter!=='All'?' · '+deviceFilter:'')+(filter!=='All'?' · '+filter:'');
 var seen={},pr=[];
 favourites.concat(recent).forEach(function(id){if(!seen[id]){seen[id]=1;var g=REG.filter(function(x){return x.id===id;})[0];if(g)pr.push(g);}});
 var pg=$('#pinned-grid');pg.innerHTML='';pr.slice(0,8).forEach(function(g){pg.appendChild(card(g));});
 $('#pinned-title').textContent='❤️ Your favourites ('+favourites.length+') & recent';
 var pe=$('#pinned-empty');if(pe)pe.hidden=pr.length>0;
 $('#pinned-section').hidden=!!query||filter!=='All'||twoOnly||favOnly||deviceFilter!=='All';
 renderCatHead(list);
}
function syncChips(){document.querySelectorAll('#filters .chip').forEach(function(x){
 x.setAttribute('aria-pressed',x.dataset.two?twoOnly:x.dataset.fav?favOnly:x.dataset.device?deviceFilter===x.dataset.device:x.dataset.cat===filter);});}
function filters(){
 var cats=['All'];REG.forEach(function(g){if(cats.indexOf(g.cat)<0)cats.push(g.cat);});
 var box=$('#filters');
 cats.forEach(function(cat){var b=el('button','chip',cat);b.type='button';b.dataset.cat=cat;b.setAttribute('aria-pressed',cat===filter);
  b.addEventListener('click',function(){filter=cat;syncChips();try{var u=new URL(location.href);if(cat==='All')u.searchParams.delete('cat');else u.searchParams.set('cat',cat);history.replaceState(history.state,'',u.pathname+u.search+u.hash);}catch(e){}render();});box.appendChild(b);});
 var favChip=el('button','chip','❤️ Favourites');favChip.type='button';favChip.dataset.fav='1';favChip.setAttribute('aria-pressed','false');
 favChip.addEventListener('click',function(){favOnly=!favOnly;syncChips();render();});box.appendChild(favChip);
 var two=el('button','chip','👥 2-player');two.type='button';two.dataset.two='1';two.setAttribute('aria-pressed','false');
 two.addEventListener('click',function(){twoOnly=!twoOnly;syncChips();render();});box.appendChild(two);
 [['Phone','📱 Phone'],['PC','💻 PC']].forEach(function(pair){var d=el('button','chip',pair[1]);d.type='button';d.dataset.device=pair[0];d.setAttribute('aria-pressed','false');
  d.addEventListener('click',function(){deviceFilter=deviceFilter===pair[0]?'All':pair[0];syncChips();render();});box.appendChild(d);});
}
function sound(freq,dur,type,vol){
 if(typeof freq==='string'){var map={click:520,move:440,hit:220,good:760,bad:180,win:880,lose:160};freq=map[freq]||440;dur=dur||0.09;type=type||'triangle';}
 if(muted)return;
 try{audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
  if(audioCtx.state==='suspended')audioCtx.resume();
  var o=audioCtx.createOscillator(),g=audioCtx.createGain();
  o.type=type||'square';o.frequency.value=freq||440;
  g.gain.setValueAtTime(vol||0.08,audioCtx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001,audioCtx.currentTime+(dur||0.08));
  o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+(dur||0.08));
 }catch(e){}
}
function loadBatch(n){
 if(loaded[n])return Promise.resolve();
 return new Promise(function(res,rej){
  var s=document.createElement('script');s.src='games-b'+n+'.js?v='+VERSION;
  s.onload=function(){loaded[n]=true;res();};s.onerror=function(){rej(new Error('Could not load game pack '+n));};
  document.head.appendChild(s);
 });
}
function setScore(n){$('#stage-score').textContent=typeof n==='number'?'Score '+n:String(n);
 if(current&&typeof n==='number'&&n>(best[current.id]||0)){best[current.id]=n;store.set('best',best);$('#stage-best').textContent='Best '+n;}}
function openGame(g,opts){
 opts=opts||{};
 if(!current&&document.activeElement&&document.activeElement!==document.body)returnFocus=document.activeElement;
 var switching=!!current&&current.id!==g.id;
 current=g;
 recent=[g.id].concat(recent.filter(function(id){return id!==g.id;})).slice(0,12);store.set('recent',recent);
 var stage=$('#stage');stage.hidden=false;document.body.classList.add('stage-open');
 $('#stage-title').textContent=g.icon+' '+g.name;syncStageHeart();
 var sl=$('#stage-labels');if(sl){sl.innerHTML='';gameLabels(g).forEach(function(x){sl.appendChild(el('span','game-label',x));});}
 $('#stage-best').textContent=best[g.id]?'Best '+best[g.id]:'';
 $('#stage-score').textContent='Score 0';
 $('#stage-status').textContent='Loading…';
 $('#stage-help-text').textContent='Controls: '+g.controls+'. '+g.desc+' Players: '+g.mode+'. Best on: '+g.device+'. Input: '+g.input+'.';
 $('#stage-help-text').hidden=true;$('#stage-help').setAttribute('aria-expanded','false');
 try{
  if(opts.push!==false&&location.hash!=='#play='+g.id){history.pushState({lazerGame:g.id},'','#play='+g.id);pushedGameState=true;}
  else if(switching)history.replaceState({lazerGame:g.id},'','#play='+g.id);
 }catch(e){}
 stage.scrollIntoView({behavior:window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
 var token=++mountToken;
 loadBatch(g.batch).then(function(){if(token===mountToken&&current===g)mount(g,token);})
  .catch(function(e){if(token===mountToken&&current===g)$('#stage-status').textContent=e.message;});
}
function mount(g,token){
 token=token||++mountToken;
 if(currentGame&&currentGame.destroy)try{currentGame.destroy();}catch(e){}
 currentGame=null;
 var stageRoot=$('#stage-root');stageRoot.innerHTML='';var root=document.createElement('div');root.className='stage-game-root';root.dataset.gameId=g.id;stageRoot.appendChild(root);
 var fn=(window.LazerGameModules||{})[g.id];
 if(!fn){$('#stage-status').textContent='This game failed to load — press Restart to retry.';return;}
 $('#stage-status').textContent='';
 var ctx={root:root,best:best[g.id]||0,reducedMotion:window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,
  setScore:function(n){if(current===g)setScore(n);},
  setStatus:function(s){if(current===g)$('#stage-status').textContent=s;},
  gameOver:function(score,msg){if(current!==g)return;if(typeof score==='string'&&!msg){msg=score;score=null;}if(typeof score==='number')setScore(score);$('#stage-status').textContent=msg||'Game over';sound(160,0.25,'sawtooth');render();},
  win:function(score,msg){if(current!==g)return;if(typeof score==='string'&&!msg){msg=score;score=null;}if(typeof score==='number')setScore(score);wins[g.id]=(wins[g.id]||0)+1;store.set('wins',wins);$('#stage-status').textContent=msg||'You win!';sound(880,0.15,'triangle');setTimeout(function(){sound(1320,0.2,'triangle');},140);render();},
  sound:sound,
  channel:function(name){try{return new BroadcastChannel('lazer-games:'+name);}catch(e){return null;}}
 };
 try{currentGame=fn(ctx)||{};}catch(e){$('#stage-status').textContent='Game error: '+e.message;currentGame=null;}
 if(token!==mountToken)return;
 var focusable=root.querySelector('canvas,button,input,select,textarea');if(focusable)try{focusable.focus({preventScroll:true});}catch(e){}
}
function setFocusMode(on){
 focusMode=!!on;
 $('#stage').classList.toggle('stage-focus',focusMode);
 document.body.classList.toggle('stage-focus-open',focusMode);
 syncFullscreenButton();
}
function syncFullscreenButton(){
 var btn=$('#stage-full');if(!btn)return;
 var active=!!document.fullscreenElement||focusMode;
 btn.textContent=active?'⛶ Exit fullscreen':'⛶ Fullscreen';
 btn.setAttribute('aria-pressed',String(active));
}
function exitFullscreen(){
 if(document.fullscreenElement&&document.exitFullscreen)return document.exitFullscreen().catch(function(){});
 setFocusMode(false);return Promise.resolve();
}
function closeGame(opts){
 opts=opts||{};
 mountToken++;
 if(currentGame&&currentGame.destroy)try{currentGame.destroy();}catch(e){}
 currentGame=null;current=null;
 exitFullscreen();
 $('#stage').hidden=true;document.body.classList.remove('stage-open');$('#stage-root').innerHTML='';
 if(!opts.fromPop){try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}}
 pushedGameState=false;
 render();
 if(opts.focus!==false){
  var target=returnFocus&&returnFocus.isConnected?returnFocus:$('#all-title');
  returnFocus=null;
  if(target){target.scrollIntoView({block:'start'});if(target.focus)try{target.focus({preventScroll:true});}catch(e){}}
 }
}
function backFromGame(){
 if(pushedGameState){pushedGameState=false;history.back();}
 else closeGame();
}

document.addEventListener('DOMContentLoaded',function(){
 var catParam=null;try{catParam=new URLSearchParams(location.search).get('cat');}catch(e){}
 if(catParam&&REG.some(function(g){return g.cat===catParam;}))filter=catParam;
 filters();render();
 if(catParam&&filter===catParam){var gt=$('#all-title');if(gt)gt.scrollIntoView();}
 var search=$('#game-search');
 search.addEventListener('input',function(){query=search.value;$('#search-clear').hidden=!query;document.body.classList.toggle('searching',!!query);render();});
 search.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();var first=REG.filter(matches)[0];if(first)openGame(first);}});
 $('#search-clear').addEventListener('click',function(){query='';search.value='';$('#search-clear').hidden=true;render();search.focus();});
 document.addEventListener('keydown',function(e){
  if(e.key==='/'&&document.activeElement!==search&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&!document.activeElement.isContentEditable){e.preventDefault();search.focus();}
  if(e.key==='Escape'&&current&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&!document.activeElement.isContentEditable){if(focusMode)setFocusMode(false);else if(!document.fullscreenElement)backFromGame();}
 });
 var muteBtn=$('#stage-mute');
 function muteLabel(){muteBtn.textContent=muted?'🔇 Muted':'🔊 Sound';muteBtn.setAttribute('aria-pressed',muted);}
 muteLabel();
 muteBtn.addEventListener('click',function(){muted=!muted;store.set('muted',muted);muteLabel();if(!muted)sound(660,0.08,'triangle');});
 $('#stage-restart').addEventListener('click',function(){if(current)mount(current);});
 $('#stage-back').addEventListener('click',backFromGame);
 var heartBtn=$('#stage-heart');if(heartBtn)heartBtn.addEventListener('click',function(){if(current)toggleFavourite(current);});
 $('#stage-help').addEventListener('click',function(){var h=$('#stage-help-text');h.hidden=!h.hidden;this.setAttribute('aria-expanded',!h.hidden);});
 $('#stage-full').addEventListener('click',function(){
  var stage=$('#stage');
  if(document.fullscreenElement||focusMode){exitFullscreen();return;}
  if(stage.requestFullscreen){
   stage.requestFullscreen().then(syncFullscreenButton).catch(function(){setFocusMode(true);});
  }else setFocusMode(true); // iPhone Safari: clean focus mode instead of a dead button
 });
 document.addEventListener('fullscreenchange',syncFullscreenButton);
 window.addEventListener('popstate',function(){
  var m=location.hash.match(/play=([\w-]+)/);
  if(m){var g=REG.filter(function(x){return x.id===m[1];})[0];if(g&&(!current||current.id!==g.id))openGame(g,{push:false});}
  else if(current)closeGame({fromPop:true});
 });
 window.addEventListener('hashchange',function(){
  var m=location.hash.match(/play=([\w-]+)/);
  if(m){var g=REG.filter(function(x){return x.id===m[1];})[0];if(g&&(!current||current.id!==g.id))openGame(g,{push:false});}
 });
 var themeBtn=$('#theme-toggle');
 function themeLabel(){var light=document.documentElement.dataset.theme==='light';$('#theme-toggle-icon').textContent=light?'🌙':'☀';$('#theme-toggle-label').textContent=light?'Dark':'Light';themeBtn.setAttribute('aria-pressed',light);themeBtn.setAttribute('aria-label',light?'Switch to dark theme':'Switch to light theme');var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',light?'#eef5f0':'#050a07');}
 themeLabel();
 themeBtn.addEventListener('click',function(){var next=document.documentElement.dataset.theme==='light'?'dark':'light';document.documentElement.dataset.theme=next;try{localStorage.setItem('vorhand-tools:theme',next);}catch(e){}themeLabel();});
 var m=location.hash.match(/play=([\w-]+)/);
 if(m){var g=REG.filter(function(x){return x.id===m[1];})[0];
  if(g)openGame(g,{push:false});
  else{try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}
   $('#stage').hidden=false;document.body.classList.add('stage-open');
   $('#stage-title').textContent='Game not found';
   $('#stage-status').textContent='That game link was not found — browse or search below.';}}
});
window.LazerGamesHub={registry:REG,version:VERSION,fuzzy:fuzzy,gameLabels:gameLabels};
})();
