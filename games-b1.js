/* LAZER Games batch 1 — original clean-room code, art drawn in code, no assets.
   Snake, Flappy, Maze Muncher, Dino Runner, Space Invaders,
   Noughts & Crosses, Chess, 2048. Registers window.LazerGameModules[id]. */
(function(){
'use strict';
var LG=window.LG;
window.LazerGameModules=window.LazerGameModules||{};
window.LazerGameLogic=window.LazerGameLogic||{};
var M=window.LazerGameModules, L=window.LazerGameLogic;

function snd(ctx,f,d,t){try{if(ctx.sound)ctx.sound(f,d||0.08,t||'square');}catch(e){}}
function btn(bag,label,fn,cls){var b=LG.btn(label,null,cls);bag.on(b,'click',fn);return b;}
function holdBtn(bag,label,on,off){var b=LG.btn(label,null);bag.on(b,'pointerdown',function(e){e.preventDefault();on();});
 bag.on(b,'pointerup',off);bag.on(b,'pointerleave',off);bag.on(b,'pointercancel',off);bag.on(b,'lostpointercapture',off);bag.on(b,'contextmenu',function(e){e.preventDefault();});return b;}
function note(root,t){var n=LG.note(t);root.appendChild(n);return n;}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);
 g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function dirKeys(bag,fn,extra){var map={ArrowUp:function(){fn('up');},ArrowDown:function(){fn('down');},
 ArrowLeft:function(){fn('left');},ArrowRight:function(){fn('right');},
 w:function(){fn('up');},s:function(){fn('down');},a:function(){fn('left');},d:function(){fn('right');}};
 if(extra)for(var k in extra)map[k]=extra[k];LG.keys(bag,map);}
function pad(bag,fn){return LG.row(btn(bag,'◀',function(){fn('left');}),btn(bag,'▲',function(){fn('up');}),
 btn(bag,'▼',function(){fn('down');}),btn(bag,'▶',function(){fn('right');}));}
var DIRS={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
function opp(a,b){return DIRS[a].x===-DIRS[b].x&&DIRS[a].y===-DIRS[b].y;}

/* ================= SNAKE ================= */
var SnakeLogic={
 create:function(w,h,wrap,rng){var s={w:w||20,h:h||20,wrap:!!wrap,score:0,alive:true,dir:'right',pending:'right',
   snake:[{x:9,y:10},{x:8,y:10},{x:7,y:10}],food:null,ate:0};
  SnakeLogic.placeFood(s,rng);return s;},
 placeFood:function(s,rng){rng=rng||Math.random;var free=[];
  for(var y=0;y<s.h;y++)for(var x=0;x<s.w;x++){var hit=false;
   for(var i=0;i<s.snake.length;i++)if(s.snake[i].x===x&&s.snake[i].y===y)hit=true;
   if(!hit)free.push({x:x,y:y});}
  s.food=free.length?free[Math.floor(rng()*free.length)]:null;return s.food;},
 setDir:function(s,d){if(DIRS[d]&&!opp(d,s.dir))s.pending=d;return s;},
 step:function(s,rng){if(!s.alive)return{dead:true};
  if(!opp(s.pending,s.dir))s.dir=s.pending;
  var d=DIRS[s.dir],head={x:s.snake[0].x+d.x,y:s.snake[0].y+d.y};
  if(s.wrap){head.x=(head.x+s.w)%s.w;head.y=(head.y+s.h)%s.h;}
  else if(head.x<0||head.y<0||head.x>=s.w||head.y>=s.h){s.alive=false;return{dead:true,wall:true};}
  var eating=s.food&&head.x===s.food.x&&head.y===s.food.y;
  var body=eating?s.snake:s.snake.slice(0,-1);
  for(var i=0;i<body.length;i++)if(body[i].x===head.x&&body[i].y===head.y){s.alive=false;return{dead:true,self:true};}
  s.snake.unshift(head);
  if(eating){s.score+=10;s.ate++;SnakeLogic.placeFood(s,rng);if(!s.food){s.alive=false;return{won:true,ate:true};}
   return{ate:true};}
  s.snake.pop();return{};}
};
L.snake=SnakeLogic;
M.snake=function(ctx){var bag=LG.bag(),cv=LG.canvas(ctx.root,400,400,'Snake board'),g=cv.ctx;
 var s,paused=false,over=false,acc=0,wrap=false;
 function reset(){s=SnakeLogic.create(20,20,wrap);paused=false;over=false;acc=0;
  ctx.setScore(0);ctx.setStatus('Eat the apples. Walls are deadly'+(wrap?' (wrap on)':'')+'.');draw();}
 function die(won){over=true;if(won){snd(ctx,880,0.2,'triangle');ctx.win(s.score,'You filled the whole board!');}
  else{snd(ctx,140,0.25,'sawtooth');ctx.gameOver(s.score,'Snake down — length '+s.snake.length+'.');}draw();}
 function draw(){var c=20;g.fillStyle='#0b1f14';g.fillRect(0,0,400,400);
  g.fillStyle='rgba(255,255,255,0.045)';
  for(var y=0;y<20;y++)for(var x=0;x<20;x++)if((x+y)%2===0)g.fillRect(x*c,y*c,c,c);
  if(s.food){g.fillStyle='#e63946';g.beginPath();g.arc(s.food.x*c+10,s.food.y*c+11,7,0,7);g.fill();
   g.strokeStyle='#7a4a21';g.lineWidth=2;g.beginPath();g.moveTo(s.food.x*c+10,s.food.y*c+5);g.lineTo(s.food.x*c+12,s.food.y*c+1);g.stroke();
   g.fillStyle='#52b788';g.beginPath();g.ellipse(s.food.x*c+15,s.food.y*c+3,4,2,-0.6,0,7);g.fill();}
  for(var i=s.snake.length-1;i>=0;i--){var p=s.snake[i],t=i/Math.max(1,s.snake.length-1);
   g.fillStyle=i===0?'#b7f04a':'rgb('+Math.round(60+40*(1-t))+','+Math.round(190-70*t)+',80)';
   rr(g,p.x*c+1.5,p.y*c+1.5,c-3,c-3,6);g.fill();}
  var hd=s.snake[0],d=DIRS[s.dir];g.fillStyle='#10240f';
  [[-d.y,d.x],[d.y,-d.x]].forEach(function(o){g.beginPath();
   g.arc(hd.x*c+10+d.x*4+o[0]*4,hd.y*c+10+d.y*4+o[1]*4,2.2,0,7);g.fill();});
  if(paused||over){g.fillStyle='rgba(0,0,0,0.45)';g.fillRect(0,0,400,400);g.fillStyle='#fff';
   g.font='bold 30px system-ui,sans-serif';g.textAlign='center';
   g.fillText(over?'GAME OVER':'PAUSED',200,205);}}
 function turn(d){if(!over){SnakeLogic.setDir(s,d);paused=false;}}
 dirKeys(bag,turn,{' ':function(){paused=!paused;draw();},p:function(){paused=!paused;draw();}});
 LG.swipe(bag,cv.canvas,function(d){if(d!=='tap')turn(d);else{paused=!paused;draw();}});
 var wrapBtn=btn(bag,'Wrap: off',function(){wrap=!wrap;wrapBtn.textContent='Wrap: '+(wrap?'on':'off');reset();});
 ctx.root.appendChild(LG.row(btn(bag,'↻ Restart',reset),
  btn(bag,'⏸ Pause',function(){paused=!paused;draw();}),wrapBtn));
 ctx.root.appendChild(pad(bag,turn));
 note(ctx.root,'Swipe, arrow keys or WASD. Space pauses. Speed rises with every apple.');
 bag.raf(function(dt){if(paused||over)return;acc+=dt;var stepT=Math.max(0.055,0.16-s.ate*0.006);
  while(acc>=stepT){acc-=stepT;var r=SnakeLogic.step(s);ctx.setScore(s.score);
   if(r.ate)snd(ctx,660+s.ate*12,0.06,'triangle');
   if(r.dead||r.won){die(r.won);return;}}draw();});
 reset();return{destroy:function(){bag.destroy();}};};

/* ================= FLAPPY ================= */
var FlappyLogic={
 create:function(rng){return{w:400,h:480,y:230,vy:0,score:0,alive:true,started:false,t:0,
  pipes:[],spawn:1.1,rng:rng||Math.random,gap:132,speed:165};},
 flap:function(s){s.started=true;s.vy=-430;return s;},
 step:function(s,dt){if(!s.alive||!s.started)return s;s.t+=dt;
  s.vy=Math.min(720,s.vy+1500*dt);s.y+=s.vy*dt;
  s.spawn-=dt;
  if(s.spawn<=0){s.spawn=1.55;var top=60+s.rng()*(s.h-120-s.gap);
   s.pipes.push({x:s.w+10,top:top,passed:false});}
  for(var i=s.pipes.length-1;i>=0;i--){var p=s.pipes[i];p.x-=s.speed*dt;
   if(!p.passed&&p.x+64<92){p.passed=true;s.score++;}
   if(p.x<-80)s.pipes.splice(i,1);
   if(92+15>p.x&&92-15<p.x+64&&(s.y-13<p.top||s.y+13>p.top+s.gap))s.alive=false;}
  if(s.y> s.h-44-13){s.y=s.h-44-13;s.alive=false;}
  if(s.y<13){s.y=13;s.vy=Math.max(s.vy,0);}
  return s;}
};
L.flappy=FlappyLogic;
M.flappy=function(ctx){var bag=LG.bag(),cv=LG.canvas(ctx.root,400,480,'Flappy bird'),g=cv.ctx;
 var s,over=false,time=0;
 function reset(){s=FlappyLogic.create();over=false;ctx.setScore(0);
  ctx.setStatus('Tap, click or press Space to flap.');draw();}
 function flap(){if(over)return;FlappyLogic.flap(s);snd(ctx,520,0.05,'triangle');}
 LG.keys(bag,{' ':flap,ArrowUp:flap,w:flap});
 LG.swipe(bag,cv.canvas,function(){flap();});
 ctx.root.appendChild(LG.row(btn(bag,'🪽 Flap',flap),btn(bag,'↻ Restart',reset)));
 note(ctx.root,'Thread the gaps. One point per pipe.');
 function draw(){var grad=g.createLinearGradient(0,0,0,480);
  grad.addColorStop(0,'#7ec8f7');grad.addColorStop(0.65,'#cdeffd');grad.addColorStop(1,'#fef3c7');
  g.fillStyle=grad;g.fillRect(0,0,400,480);
  g.fillStyle='#fff7ae';g.beginPath();g.arc(338,64,30,0,7);g.fill();
  g.fillStyle='rgba(255,255,255,0.9)';
  [[60,70],[210,48],[300,120]].forEach(function(c,i){var x=((c[0]-time*(8+i*4))%460+460)%460-30;
   g.beginPath();g.ellipse(x,c[1],34,14,0,0,7);g.ellipse(x+22,c[1]+4,24,11,0,0,7);g.fill();});
  g.fillStyle='#8fd18b';g.beginPath();g.ellipse(60,452,150,52,0,Math.PI,0);g.fill();
  g.beginPath();g.ellipse(330,458,170,60,0,Math.PI,0);g.fill();
  s.pipes.forEach(function(p){g.fillStyle='#2f9e44';g.strokeStyle='#1b5e20';g.lineWidth=2;
   g.fillRect(p.x,0,64,p.top);g.strokeRect(p.x,0,64,p.top);
   g.fillRect(p.x,p.top+s.gap,64,480-p.top-s.gap);g.strokeRect(p.x,p.top+s.gap,64,480-p.top-s.gap);
   g.fillStyle='#37b24d';g.fillRect(p.x-4,p.top-26,72,26);g.strokeRect(p.x-4,p.top-26,72,26);
   g.fillRect(p.x-4,p.top+s.gap,72,26);g.strokeRect(p.x-4,p.top+s.gap,72,26);
   g.fillStyle='rgba(255,255,255,0.25)';g.fillRect(p.x+8,0,9,p.top);g.fillRect(p.x+8,p.top+s.gap,9,480);});
  g.fillStyle='#e8c872';g.fillRect(0,436,400,44);g.fillStyle='#69a84f';g.fillRect(0,436,400,10);
  g.fillStyle='rgba(120,85,30,0.35)';
  for(var i=0;i<14;i++)g.fillRect(((i*37-time*165)%420+420)%420-10,452+(i%3)*8,16,4);
  /* original round bird */
  var bob=s.started?0:Math.sin(time*4)*5,tilt=LG.clamp(s.vy/900,-0.45,1.0);
  g.save();g.translate(92,s.y+bob);g.rotate(tilt);
  g.fillStyle='#ffd23f';g.beginPath();g.ellipse(0,0,19,15,0,0,7);g.fill();
  g.fillStyle='#fff3b0';g.beginPath();g.ellipse(4,6,11,8,0,0,7);g.fill();
  var wing=Math.sin(time*(s.started?22:8))*0.7;
  g.save();g.translate(-4,2);g.rotate(wing);g.fillStyle='#f59f00';
  g.beginPath();g.ellipse(-8,0,13,7,-0.4,0,7);g.fill();g.restore();
  g.fillStyle='#ff7b54';g.beginPath();g.moveTo(15,-3);g.lineTo(28,1);g.lineTo(15,6);g.closePath();g.fill();
  g.fillStyle='#fff';g.beginPath();g.arc(8,-6,7,0,7);g.fill();
  g.fillStyle='#222';g.beginPath();g.arc(10,-6,3.4,0,7);g.fill();
  g.fillStyle='#fff';g.beginPath();g.arc(11,-7.5,1.2,0,7);g.fill();
  g.fillStyle='#f59f00';g.beginPath();g.moveTo(-17,-2);g.lineTo(-28,-8);g.lineTo(-25,3);g.closePath();g.fill();
  g.restore();
  g.fillStyle='#123';g.font='bold 40px system-ui,sans-serif';g.textAlign='center';
  g.fillText(String(s.score),200,58);
  if(!s.started){g.font='bold 20px system-ui,sans-serif';g.fillText('Tap to start',200,150);}
  if(over){g.fillStyle='rgba(0,0,0,0.4)';g.fillRect(0,0,400,480);g.fillStyle='#fff';
   g.font='bold 32px system-ui,sans-serif';g.fillText('CRASHED',200,225);
   g.font='18px system-ui,sans-serif';g.fillText('Score '+s.score+' — tap Restart',200,258);}}
 bag.raf(function(dt){time+=dt;var before=s.score;FlappyLogic.step(s,dt);
  if(s.score!==before){ctx.setScore(s.score);snd(ctx,880,0.07,'triangle');}
  if(!s.alive&&!over){over=true;snd(ctx,160,0.25,'sawtooth');
   ctx.gameOver(s.score,'Crashed with '+s.score+' pipe'+(s.score===1?'':'s')+' cleared.');}
  draw();});
 reset();return{destroy:function(){bag.destroy();}};};

/* ================= MAZE MUNCHER (original maze & art) ================= */
var MAZE=[
'###############',
'#......#......#',
'#.##...#...##.#',
'#o##.##.##.##o#',
'#.............#',
'#.##.#...#.##.#',
'#....#.#.#....#',
'####.#...#.####',
'#......P......#',
'####.#...#.####',
'#....#.#.#....#',
'#.##.#...#.##.#',
'#.............#',
'#o##.##.##.##o#',
'#.##...#...##.#',
'#......#......#',
'###############'];
var MazeLogic={map:MAZE,w:15,h:17,
 wall:function(x,y){return x<0||y<0||x>=15||y>=17||MAZE[y][x]==='#';},
 neighbours:function(x,y){var out=[];for(var k in DIRS){var nx=x+DIRS[k].x,ny=y+DIRS[k].y;
  if(!MazeLogic.wall(nx,ny))out.push({dir:k,x:nx,y:ny});}return out;},
 /* pick next tile: chase/scatter minimise distance to target, frightened maximises/random */
 ghostNext:function(g,target,mode,rng){var opts=MazeLogic.neighbours(g.x,g.y)
   .filter(function(o){return !g.dir||!opp(o.dir,g.dir);});
  if(!opts.length)opts=MazeLogic.neighbours(g.x,g.y);
  if(!opts.length)return g;
  if(mode==='frightened')return opts[Math.floor((rng||Math.random)()*opts.length)];
  opts.sort(function(a,b){var da=(a.x-target.x)*(a.x-target.x)+(a.y-target.y)*(a.y-target.y);
   var db=(b.x-target.x)*(b.x-target.x)+(b.y-target.y)*(b.y-target.y);return da-db;});
  return opts[0];},
 pellets:function(){var set={},n=0;
  for(var y=0;y<17;y++)for(var x=0;x<15;x++){var c=MAZE[y][x];
   if(c==='.'||c==='o'){set[x+','+y]=c;n++;}}
  return{set:set,count:n};}
};
L['maze-muncher']=MazeLogic;
M['maze-muncher']=function(ctx){var bag=LG.bag(),cv=LG.canvas(ctx.root,450,510,'Maze Muncher maze'),g=cv.ctx;
 var T=30,player,ghosts,pellets,left,score,lives,level,mode,modeT,fright,chain,over,acc,gacc,time=0,started;
 var GHOSTS=[{name:'Ruby',col:'#ef476f',home:{x:7,y:6},corner:{x:13,y:1}},
  {name:'Sky',col:'#4cc9f0',home:{x:7,y:10},corner:{x:1,y:1}},
  {name:'Mint',col:'#06d6a0',home:{x:6,y:8},corner:{x:13,y:15}},
  {name:'Grape',col:'#9b5de5',home:{x:8,y:8},corner:{x:1,y:15}}];
 function resetPositions(){player={x:7,y:8,dir:'left',want:'left'};
  ghosts=GHOSTS.map(function(h,i){return{x:h.home.x,y:h.home.y,dir:i%2?'up':'down',
   name:h.name,col:h.col,home:h.home,corner:h.corner,wait:i*1.2};});}
 function newLevel(){var p=MazeLogic.pellets();pellets=p.set;left=p.count;
  mode='scatter';modeT=7;fright=0;chain=0;resetPositions();}
 function reset(){score=0;lives=3;level=1;over=false;started=false;acc=0;gacc=0;newLevel();
  ctx.setScore(0);status();draw();}
 function status(){ctx.setStatus('Level '+level+' · Lives '+'♥'.repeat(Math.max(0,lives))+
  ' · '+(fright>0?'Ghosts are scared — eat them!':mode==='chase'?'Ghosts are hunting!':'Ghosts are scattering.'));}
 function turn(d){if(DIRS[d]){player.want=d;started=true;}}
 dirKeys(bag,turn);
 LG.swipe(bag,cv.canvas,function(d){turn(d);});
 ctx.root.appendChild(LG.row(btn(bag,'↻ Restart',reset)));
 ctx.root.appendChild(pad(bag,turn));
 note(ctx.root,'Eat every pellet. Big pellets turn the ghosts blue — eat them for bonus points. Swipe or use arrow keys / WASD.');
 function targetFor(gh,i){if(mode==='scatter')return gh.corner;
  if(i===0)return{x:player.x,y:player.y};
  if(i===1){var d=DIRS[player.dir];return{x:player.x+d.x*4,y:player.y+d.y*4};}
  if(i===2)return{x:player.x+(player.x-ghosts[0].x),y:player.y+(player.y-ghosts[0].y)};
  var dist=Math.abs(gh.x-player.x)+Math.abs(gh.y-player.y);
  return dist>6?{x:player.x,y:player.y}:gh.corner;}
 function stepPlayer(){if(!MazeLogic.wall(player.x+DIRS[player.want].x,player.y+DIRS[player.want].y))
   player.dir=player.want;
  var nx=player.x+DIRS[player.dir].x,ny=player.y+DIRS[player.dir].y;
  if(MazeLogic.wall(nx,ny))return;
  player.x=nx;player.y=ny;
  var key=nx+','+ny,p=pellets[key];
  if(p){delete pellets[key];left--;
   if(p==='o'){score+=50;fright=Math.max(2.5,7-level*0.6);chain=0;
    ghosts.forEach(function(gh){if(DIRS[gh.dir])gh.dir={up:'down',down:'up',left:'right',right:'left'}[gh.dir];});
    snd(ctx,220,0.18,'triangle');}
   else{score+=10;snd(ctx,700,0.03,'square');}
   ctx.setScore(score);
   if(left<=0){level++;score+=500;ctx.setScore(score);snd(ctx,990,0.25,'triangle');
    ctx.setStatus('Level cleared! Bonus 500. Level '+level+' — faster ghosts.');
    newLevel();started=false;}}
  collide();}
 function stepGhosts(){ghosts.forEach(function(gh,i){if(gh.wait>0)return;
   var m=fright>0?'frightened':mode;
   var n=MazeLogic.ghostNext(gh,targetFor(gh,i),m);
   gh.x=n.x;gh.y=n.y;gh.dir=n.dir;});collide();}
 function collide(){if(over)return;
  for(var i=0;i<ghosts.length;i++){var gh=ghosts[i];
   if(gh.x===player.x&&gh.y===player.y){
    if(fright>0){chain++;var pts=200*Math.pow(2,chain-1);score+=pts;ctx.setScore(score);
     snd(ctx,300+chain*150,0.15,'triangle');ctx.setStatus('Ate '+gh.name+'! +'+pts);
     gh.x=gh.home.x;gh.y=gh.home.y;gh.wait=2;}
    else{lives--;snd(ctx,130,0.35,'sawtooth');
     if(lives<=0){over=true;ctx.gameOver(score,'Caught by '+gh.name+' on level '+level+'.');}
     else{ctx.setStatus('Caught by '+gh.name+'! '+lives+' '+(lives===1?'life':'lives')+' left.');
      resetPositions();started=false;}
     status();draw();return;}}}}
 function draw(){g.fillStyle='#070b24';g.fillRect(0,0,450,510);
  for(var y=0;y<17;y++)for(var x=0;x<15;x++){
   if(MAZE[y][x]==='#'){g.fillStyle='#1b2a6b';rr(g,x*T+2,y*T+2,T-4,T-4,7);g.fill();
    g.strokeStyle='#3d5bdb';g.lineWidth=1.5;rr(g,x*T+4.5,y*T+4.5,T-9,T-9,5);g.stroke();}
   else{var p=pellets[x+','+y];
    if(p==='.'){g.fillStyle='#ffe8b3';g.beginPath();g.arc(x*T+15,y*T+15,3,0,7);g.fill();}
    else if(p==='o'){var r=8+Math.sin(time*6)*2;g.fillStyle='#fff3bf';
     g.beginPath();g.arc(x*T+15,y*T+15,r,0,7);g.fill();}}}
  /* muncher: original wedge hero */
  var cx=player.x*T+15,cy=player.y*T+15,ang={right:0,down:Math.PI/2,left:Math.PI,up:-Math.PI/2}[player.dir];
  var mouth=0.12+Math.abs(Math.sin(time*10))*0.32;
  g.fillStyle='#ffd23f';g.beginPath();g.moveTo(cx,cy);
  g.arc(cx,cy,13,ang+mouth,ang+Math.PI*2-mouth);g.closePath();g.fill();
  g.fillStyle='#222';g.beginPath();
  g.arc(cx+Math.cos(ang-1.2)*5,cy+Math.sin(ang-1.2)*5,2,0,7);g.fill();
  ghosts.forEach(function(gh){var gx=gh.x*T+15,gy=gh.y*T+15,scared=fright>0;
   var flash=scared&&fright<2&&Math.floor(time*6)%2===0;
   g.fillStyle=scared?(flash?'#f1f3f5':'#3040d8'):gh.col;
   g.beginPath();g.arc(gx,gy-2,12,Math.PI,0);g.lineTo(gx+12,gy+12);
   for(var i=0;i<4;i++){g.lineTo(gx+12-(i*2+1)*3,gy+7);g.lineTo(gx+12-(i*2+2)*3,gy+12);}
   g.closePath();g.fill();
   if(scared){g.fillStyle=flash?'#e03131':'#ffd8a8';
    g.beginPath();g.arc(gx-4.5,gy-3,2.4,0,7);g.arc(gx+4.5,gy-3,2.4,0,7);g.fill();
    g.strokeStyle=g.fillStyle;g.lineWidth=2;g.beginPath();
    g.moveTo(gx-7,gy+5);g.lineTo(gx-3.5,gy+2);g.lineTo(gx,gy+5);g.lineTo(gx+3.5,gy+2);g.lineTo(gx+7,gy+5);g.stroke();}
   else{var d=DIRS[gh.dir]||{x:0,y:0};
    [-5,5].forEach(function(off){g.fillStyle='#fff';g.beginPath();
     g.ellipse(gx+off,gy-4,4,5,0,0,7);g.fill();g.fillStyle='#1b2a6b';g.beginPath();
     g.arc(gx+off+d.x*2,gy-4+d.y*2,2.4,0,7);g.fill();});}});
  if(over||!started){g.fillStyle='rgba(0,0,0,0.45)';g.fillRect(0,0,450,510);
   g.fillStyle='#fff';g.font='bold 30px system-ui,sans-serif';g.textAlign='center';
   g.fillText(over?'GAME OVER':'READY?',225,245);
   g.font='17px system-ui,sans-serif';
   g.fillText(over?'Score '+score+' — tap Restart':'Swipe or press an arrow to move',225,278);}}
 bag.raf(function(dt){time+=dt;
  if(started&&!over){
   if(fright>0){fright-=dt;if(fright<=0){fright=0;status();}}
   else{modeT-=dt;if(modeT<=0){mode=mode==='scatter'?'chase':'scatter';
    modeT=mode==='chase'?20:7;status();}}
   ghosts.forEach(function(gh){if(gh.wait>0)gh.wait-=dt;});
   acc+=dt;gacc+=dt;
   var pStep=0.145,gStep=Math.max(0.085,(fright>0?0.21:0.165)-level*0.008);
   while(acc>=pStep){acc-=pStep;stepPlayer();if(over||!started)break;}
   while(gacc>=gStep){gacc-=gStep;stepGhosts();if(over||!started)break;}}
  draw();});
 reset();return{destroy:function(){bag.destroy();}};};

/* ================= DINO RUNNER (original runner) ================= */
var DinoLogic={
 create:function(rng){return{w:480,h:240,ground:196,y:0,vy:0,duck:false,alive:true,started:false,
  score:0,dist:0,speed:300,obstacles:[],spawn:1.2,rng:rng||Math.random};},
 jump:function(s){if(s.alive&&s.y===0){s.vy=-820;s.duck=false;}s.started=true;return s;},
 step:function(s,dt){if(!s.alive||!s.started)return s;
  s.speed=Math.min(720,300+s.dist*0.012);
  s.dist+=s.speed*dt;s.score=Math.floor(s.dist/18);
  if(s.y<0||s.vy<0){s.vy+=2300*dt;s.y=Math.min(0,s.y+s.vy*dt);if(s.y===0)s.vy=0;}
  s.spawn-=dt;
  if(s.spawn<=0){s.spawn=0.85+s.rng()*0.9;
   var kind=s.rng()<0.28?'bird':'cactus';
   s.obstacles.push({x:s.w+30,kind:kind,h:kind==='bird'?0:34+s.rng()*26,
    w:kind==='bird'?40:20+s.rng()*14,flap:s.rng()*6});}
  var px=64,pw=s.duck&&s.y===0?52:34,ph=s.duck&&s.y===0?26:48,py=s.ground+s.y-ph;
  for(var i=s.obstacles.length-1;i>=0;i--){var o=s.obstacles[i];o.x-=s.speed*dt;
   if(o.x<-60){s.obstacles.splice(i,1);continue;}
   var oy=o.kind==='bird'?s.ground-52: s.ground-o.h,oh=o.kind==='bird'?24:o.h;
   if(px+6<o.x+o.w-4&&px+pw-6>o.x+4&&py+5<oy+oh&&py+ph>oy+4)s.alive=false;}
  return s;}
};
L['dino-runner']=DinoLogic;
M['dino-runner']=function(ctx){var bag=LG.bag(),cv=LG.canvas(ctx.root,480,240,'Dino runner'),g=cv.ctx;
 var s,over=false,time=0,lastMile=0;
 function reset(){s=DinoLogic.create();over=false;lastMile=0;ctx.setScore(0);
  ctx.setStatus('Tap or press Space to jump. ↓ ducks under birds.');draw();}
 function jump(){if(over)return;var was=s.y;DinoLogic.jump(s);
  if(was===0)snd(ctx,480,0.06,'triangle');}
 LG.keys(bag,{' ':jump,ArrowUp:jump,w:jump,
  ArrowDown:function(){s.duck=true;},s:function(){s.duck=true;}});
 bag.on(window,'keyup',function(e){if(e.key==='ArrowDown'||e.key==='s')s.duck=false;});
 LG.swipe(bag,cv.canvas,function(d){if(d==='down'){s.duck=true;bag.after(450,function(){s.duck=false;});}
  else jump();});
 ctx.root.appendChild(LG.row(btn(bag,'⬆ Jump',jump),
  holdBtn(bag,'⬇ Duck',function(){s.duck=true;},function(){s.duck=false;}),
  btn(bag,'↻ Restart',reset)));
 note(ctx.root,'Jump the cacti, duck the birds. It speeds up — and night falls — as you run.');
 function draw(){var cyc=(s.score%600)/600,night=cyc>0.55&&cyc<0.95;
  var grad=g.createLinearGradient(0,0,0,240);
  if(night){grad.addColorStop(0,'#0b1026');grad.addColorStop(1,'#2b3a67');}
  else{grad.addColorStop(0,'#aee3ff');grad.addColorStop(1,'#fff4d6');}
  g.fillStyle=grad;g.fillRect(0,0,480,240);
  if(night){g.fillStyle='#fff';for(var i=0;i<40;i++){
    g.globalAlpha=0.4+((i*37)%10)/16;
    g.fillRect((i*83-time*12%480+480)%480,(i*29)%110+8,2,2);}
   g.globalAlpha=1;g.fillStyle='#f4f1de';g.beginPath();g.arc(420,44,20,0,7);g.fill();
   g.fillStyle='#2b3a67';g.beginPath();g.arc(412,38,17,0,7);g.fill();}
  else{g.fillStyle='#ffd93b';g.beginPath();g.arc(420,46,24,0,7);g.fill();}
  g.fillStyle=night?'rgba(255,255,255,0.16)':'rgba(255,255,255,0.85)';
  [[90,42],[260,66],[390,30]].forEach(function(c,i){
   var x=((c[0]-time*(14+i*6))%540+540)%540-30;
   g.beginPath();g.ellipse(x,c[1],30,11,0,0,7);g.ellipse(x+20,c[1]+3,20,9,0,0,7);g.fill();});
  g.fillStyle=night?'#46548a':'#b7dfa8';
  g.beginPath();g.ellipse(70,206,170,42,0,Math.PI,0);g.fill();
  g.beginPath();g.ellipse(400,210,200,48,0,Math.PI,0);g.fill();
  g.fillStyle=night?'#20294d':'#e8d9a0';g.fillRect(0,196,480,44);
  g.strokeStyle=night?'#8fa3e8':'#8a7a45';g.lineWidth=2;
  g.beginPath();g.moveTo(0,196);g.lineTo(480,196);g.stroke();
  g.fillStyle=night?'rgba(255,255,255,0.35)':'rgba(120,95,40,0.5)';
  for(var j=0;j<16;j++)g.fillRect(((j*41-s.dist)%500+500)%500-10,206+(j%3)*10,14,3);
  s.obstacles.forEach(function(o){
   if(o.kind==='cactus'){g.fillStyle='#2e8b57';
    rr(g,o.x+o.w/2-6,196-o.h,12,o.h,6);g.fill();
    rr(g,o.x-2,196-o.h*0.72,9,o.h*0.4,4);g.fill();
    rr(g,o.x+o.w-7,196-o.h*0.85,9,o.h*0.45,4);g.fill();
    g.fillStyle='#ff8fab';g.beginPath();g.arc(o.x+o.w/2,196-o.h-2,4,0,7);g.fill();}
   else{var by=196-52+Math.sin(time*10+o.flap)*3,fl=Math.sin(time*16+o.flap)*9;
    g.fillStyle=night?'#cdd7ff':'#5b6abf';
    g.beginPath();g.ellipse(o.x+20,by+12,18,9,0,0,7);g.fill();
    g.beginPath();g.moveTo(o.x+14,by+10);g.lineTo(o.x+2,by-4-fl);g.lineTo(o.x+26,by+6);g.closePath();g.fill();
    g.fillStyle='#ffb703';g.beginPath();g.moveTo(o.x,by+10);g.lineTo(o.x-10,by+13);g.lineTo(o.x,by+16);g.closePath();g.fill();
    g.fillStyle='#fff';g.beginPath();g.arc(o.x+7,by+9,3.4,0,7);g.fill();
    g.fillStyle='#222';g.beginPath();g.arc(o.x+6,by+9,1.8,0,7);g.fill();}});
  /* original little runner */
  var duck=s.duck&&s.y===0,run=s.started&&s.y===0?Math.sin(time*18)*7:0;
  var baseY=196+s.y;
  g.save();g.translate(64,baseY);
  g.strokeStyle='#3a7d44';g.lineWidth=6;g.lineCap='round';
  g.beginPath();g.moveTo(4,-(duck?14:24));g.lineTo(-16,-(duck?8:14));g.stroke(); /* tail */
  g.fillStyle='#57a773';
  g.beginPath();g.ellipse(16,-(duck?16:26),duck?27:20,duck?13:19,duck?0.1:-0.25,0,7);g.fill();
  g.fillStyle='#cdeac0';g.beginPath();g.ellipse(20,-(duck?11:19),13,duck?7:11,0,0,7);g.fill();
  var hx=duck?44:32,hy=duck?-24:-46;
  g.fillStyle='#57a773';g.beginPath();g.ellipse(hx,hy,13,10,0,0,7);g.fill();
  g.beginPath();g.ellipse(hx+11,hy+3,8,5.5,0,0,7);g.fill();
  g.fillStyle='#2f6b3c';for(var sp=0;sp<3;sp++){g.beginPath();
   g.moveTo(2+sp*11,-(duck?27:42)+sp*2);g.lineTo(7+sp*11,-(duck?36:52)+sp*2);
   g.lineTo(12+sp*11,-(duck?26:41)+sp*2);g.closePath();g.fill();}
  g.fillStyle='#fff';g.beginPath();g.arc(hx+4,hy-3,4.6,0,7);g.fill();
  g.fillStyle='#1c2b1e';g.beginPath();g.arc(hx+5.5,hy-3,2.4,0,7);g.fill();
  g.strokeStyle='#3a7d44';g.lineWidth=5;
  g.beginPath();g.moveTo(24,-(duck?18:30));g.lineTo(34,-(duck?12:22));g.stroke(); /* arm */
  g.lineWidth=7;
  if(s.y<0){g.beginPath();g.moveTo(8,-12);g.lineTo(2,-2);g.stroke();
   g.beginPath();g.moveTo(22,-12);g.lineTo(30,-4);g.stroke();}
  else{g.beginPath();g.moveTo(8,-12);g.lineTo(8+run,0);g.stroke();
   g.beginPath();g.moveTo(24,-12);g.lineTo(24-run,0);g.stroke();}
  g.restore();
  g.fillStyle=night?'#fff':'#234';g.font='bold 22px system-ui,sans-serif';g.textAlign='right';
  g.fillText(String(s.score).padStart(5,'0'),466,32);g.textAlign='left';
  if(!s.started){g.font='bold 19px system-ui,sans-serif';g.textAlign='center';
   g.fillText('Tap to run',240,90);}
  if(over){g.fillStyle='rgba(0,0,0,0.45)';g.fillRect(0,0,480,240);g.fillStyle='#fff';
   g.font='bold 30px system-ui,sans-serif';g.textAlign='center';g.fillText('TRIPPED!',240,108);
   g.font='17px system-ui,sans-serif';g.fillText('Score '+s.score+' — tap Restart',240,138);}}
 bag.raf(function(dt){time+=dt;DinoLogic.step(s,dt);ctx.setScore(s.score);
  if(s.score>=lastMile+100){lastMile+=100;snd(ctx,1046,0.09,'triangle');
   ctx.setStatus(lastMile+' points — keep going!');}
  if(!s.alive&&!over){over=true;snd(ctx,150,0.25,'sawtooth');
   ctx.gameOver(s.score,'Tripped at '+s.score+' points.');}
  draw();});
 reset();return{destroy:function(){bag.destroy();}};};

/* ================= SPACE INVADERS (original alien shapes) ================= */
var ALIEN_ART=[
['00100000100','00010001000','00111111100','01101110110','11111111111','10111111101','10100000101','00011011000'],
['00001111000','01111111110','11111111111','11100110011','11111111111','00111011100','01100110011','11000000011'],
['00000100000','00001110000','00111111100','01110111011','11111111111','00111111100','01010001010','10100000101']];
var InvadersLogic={
 create:function(wave){var aliens=[];
  for(var r=0;r<5;r++)for(var c=0;c<8;c++)aliens.push({r:r,c:c,alive:true});
  return{wave:wave||1,aliens:aliens,ox:52,oy:64,dir:1,stepT:0,aliveCount:40};},
 points:function(r){return[50,40,30,20,10][r]||10;},
 alienXY:function(s,a){return{x:s.ox+a.c*44,y:s.oy+a.r*36};},
 /* advance formation one tick; returns 'landed' if it reached the shields line */
 stepFormation:function(s){var alive=s.aliens.filter(function(a){return a.alive;});
  if(!alive.length)return'cleared';
  var minC=Math.min.apply(null,alive.map(function(a){return a.c;}));
  var maxC=Math.max.apply(null,alive.map(function(a){return a.c;}));
  var maxR=Math.max.apply(null,alive.map(function(a){return a.r;}));
  var nx=s.ox+s.dir*10;
  if(nx+minC*44<14||nx+maxC*44+34>426){s.dir*=-1;s.oy+=18;}
  else s.ox=nx;
  if(s.oy+maxR*36+26>=356)return'landed';
  return'';}
};
L['space-invaders']=InvadersLogic;
M['space-invaders']=function(ctx){var bag=LG.bag(),cv=LG.canvas(ctx.root,440,480,'Space Invaders'),g=cv.ctx;
 var s,player,bullets,ebullets,shields,score,lives,over,between,time=0,keys={},mother,motherT,cool,invuln,stars=[];
 for(var i=0;i<70;i++)stars.push({x:Math.random()*440,y:Math.random()*480,r:Math.random()*1.6+0.4});
 var COLS=['#ff6b9d','#ffa94d','#ffe066','#8ce99a','#66d9e8'];
 function makeShields(){shields=[];
  [52,152,252,352].forEach(function(sx){var cells=[];
   for(var y=0;y<4;y++)for(var x=0;x<8;x++)
    if(!(y===3&&x>=3&&x<=4)&&!(y===0&&(x===0||x===7)))cells.push({x:sx+x*7,y:382+y*7,hp:2});
   shields.push(cells);});}
 function newWave(){s=InvadersLogic.create(s?s.wave+1:1);bullets=[];ebullets=[];
  mother=null;motherT=9+Math.random()*8;makeShields();
  ctx.setStatus('Wave '+s.wave+' — clear the formation!');}
 function reset(){score=0;lives=3;over=false;between=0;cool=0;invuln=0;
  player={x:204};s=null;newWave();ctx.setScore(0);draw();}
 function status(){ctx.setStatus('Wave '+s.wave+' · Lives '+'▲'.repeat(Math.max(0,lives))+
  ' · Aliens left '+s.aliens.filter(function(a){return a.alive;}).length);}
 function fire(){if(over||between>0||cool>0)return;cool=0.32;
  bullets.push({x:player.x+15,y:428});snd(ctx,920,0.07,'square');}
 LG.keys(bag,{ArrowLeft:function(){keys.left=true;},ArrowRight:function(){keys.right=true;},
  a:function(){keys.left=true;},d:function(){keys.right=true;},' ':fire,ArrowUp:fire});
 bag.on(window,'keyup',function(e){var k=e.key.toLowerCase();
  if(k==='arrowleft'||k==='a')keys.left=false;
  if(k==='arrowright'||k==='d')keys.right=false;});
 LG.swipe(bag,cv.canvas,function(d){if(d==='left')player.x=LG.clamp(player.x-44,8,400);
  else if(d==='right')player.x=LG.clamp(player.x+44,8,400);else fire();});
 ctx.root.appendChild(LG.row(
  holdBtn(bag,'◀',function(){keys.left=true;},function(){keys.left=false;}),
  btn(bag,'● FIRE',fire),
  holdBtn(bag,'▶',function(){keys.right=true;},function(){keys.right=false;}),
  btn(bag,'↻ Restart',reset)));
 note(ctx.root,'Hold ◀ ▶ or arrow keys to move, Space / FIRE to shoot. Watch for the bonus mothership.');
 function hitShield(x,y,w,h){for(var si=0;si<shields.length;si++){var cells=shields[si];
   for(var i=cells.length-1;i>=0;i--){var c=cells[i];
    if(x<c.x+7&&x+w>c.x&&y<c.y+7&&y+h>c.y){c.hp--;if(c.hp<=0)cells.splice(i,1);return true;}}}
  return false;}
 function loseLife(why){lives--;snd(ctx,120,0.4,'sawtooth');ebullets=[];bullets=[];
  if(lives<=0){over=true;ctx.gameOver(score,why+' Final score '+score+'.');}
  else{between=1.4;invuln=2.2;player.x=204;
   ctx.setStatus(why+' '+lives+' '+(lives===1?'life':'lives')+' left.');}}
 function update(dt){if(over)return;
  if(between>0){between-=dt;if(between<=0)status();return;}
  cool-=dt;invuln-=dt;
  if(keys.left)player.x-=280*dt;
  if(keys.right)player.x+=280*dt;
  player.x=LG.clamp(player.x,8,400);
  var alive=s.aliens.filter(function(a){return a.alive;});
  s.stepT-=dt;
  var interval=Math.max(0.07,0.62-alive.length*0.013-(s.wave-1)*0.05);
  if(s.stepT<=0){s.stepT=interval;
   var r=InvadersLogic.stepFormation(s);
   if(r==='landed'){loseLife('The aliens landed!');if(!over){s.oy=64;makeShields();}return;}}
  /* alien fire from a random front-line alien */
  if(alive.length&&Math.random()<dt*(0.7+s.wave*0.25)){
   var cols={};alive.forEach(function(a){if(!cols[a.c]||a.r>cols[a.c].r)cols[a.c]=a;});
   var front=Object.keys(cols).map(function(k){return cols[k];});
   var sh=front[Math.floor(Math.random()*front.length)],p=InvadersLogic.alienXY(s,sh);
   ebullets.push({x:p.x+15,y:p.y+26});}
  motherT-=dt;
  if(!mother&&motherT<=0)mother={x:-56,dir:Math.random()<0.5?1:-1};
  if(mother){mother.x+=mother.dir*120*dt;
   if(mother.x>500||mother.x<-110){mother=null;motherT=12+Math.random()*10;}}
  var i,b;
  for(i=bullets.length-1;i>=0;i--){b=bullets[i];b.y-=460*dt;var dead=b.y<8;
   if(!dead&&hitShield(b.x,b.y,4,12))dead=true;
   if(!dead&&mother&&b.x>mother.x&&b.x<mother.x+52&&b.y>22&&b.y<44){
    var bonus=[50,100,150,300][Math.floor(Math.random()*4)];
    score+=bonus;ctx.setScore(score);snd(ctx,1320,0.18,'triangle');
    ctx.setStatus('Mothership bonus +'+bonus+'!');mother=null;motherT=14;dead=true;}
   if(!dead)for(var ai=0;ai<s.aliens.length;ai++){var a=s.aliens[ai];if(!a.alive)continue;
    var ap=InvadersLogic.alienXY(s,a);
    if(b.x>ap.x&&b.x<ap.x+34&&b.y>ap.y&&b.y<ap.y+26){a.alive=false;dead=true;
     score+=InvadersLogic.points(a.r);ctx.setScore(score);snd(ctx,300+a.r*60,0.08,'square');break;}}
   if(dead)bullets.splice(i,1);}
  for(i=ebullets.length-1;i>=0;i--){b=ebullets[i];b.y+=235*dt;var gone=b.y>472;
   if(!gone&&hitShield(b.x,b.y,4,12))gone=true;
   if(!gone&&invuln<=0&&b.x>player.x&&b.x<player.x+32&&b.y>430&&b.y<456){
    ebullets.splice(i,1);loseLife('Your ship was hit!');return;}
   if(gone)ebullets.splice(i,1);}
  if(!s.aliens.some(function(a){return a.alive;})){score+=250;ctx.setScore(score);
   snd(ctx,990,0.25,'triangle');newWave();status();}}
 function drawAlien(a,p){var art=ALIEN_ART[a.r%3],px=3.1;
  g.fillStyle=COLS[a.r];
  for(var y=0;y<art.length;y++)for(var x=0;x<art[y].length;x++)
   if(art[y][x]==='1')g.fillRect(p.x+x*px,p.y+y*px,px-0.4,px-0.4);}
 function draw(){g.fillStyle='#050816';g.fillRect(0,0,440,480);
  stars.forEach(function(st){g.globalAlpha=0.35+0.65*Math.abs(Math.sin(time+st.x));
   g.fillStyle='#dbe4ff';g.fillRect(st.x,(st.y+time*9)%480,st.r,st.r);});
  g.globalAlpha=1;
  if(mother){g.fillStyle='#e599f7';g.beginPath();
   g.ellipse(mother.x+26,36,27,10,0,0,7);g.fill();
   g.fillStyle='#f3d9fa';g.beginPath();g.ellipse(mother.x+26,29,14,9,0,Math.PI,0);g.fill();
   g.fillStyle='#ffe066';for(var i=0;i<5;i++){g.beginPath();
    g.arc(mother.x+8+i*9,39,2.6,0,7);g.fill();}}
  s.aliens.forEach(function(a){if(a.alive)drawAlien(a,InvadersLogic.alienXY(s,a));});
  shields.forEach(function(cells){cells.forEach(function(c){
   g.fillStyle=c.hp>1?'#51cf66':'#2b8a3e';g.fillRect(c.x,c.y,7,7);});});
  bullets.forEach(function(b){g.fillStyle='#fff3bf';g.fillRect(b.x,b.y,4,12);});
  ebullets.forEach(function(b){g.fillStyle='#ff8787';g.fillRect(b.x,b.y,4,12);
   g.fillStyle='#ffd8d8';g.fillRect(b.x+1,b.y+3,2,5);});
  if(!(invuln>0&&Math.floor(time*10)%2===0)){
   g.fillStyle='#4dabf7';g.beginPath();
   g.moveTo(player.x+16,426);g.lineTo(player.x+22,440);g.lineTo(player.x+32,452);
   g.lineTo(player.x,452);g.lineTo(player.x+10,440);g.closePath();g.fill();
   g.fillStyle='#a5d8ff';g.beginPath();g.arc(player.x+16,441,5,0,7);g.fill();
   g.fillStyle='#ffd43b';g.fillRect(player.x+14,452,4,5+Math.sin(time*30)*2);}
  g.fillStyle='#69db7c';g.fillRect(0,462,440,3);
  g.fillStyle='#fff';g.font='bold 17px system-ui,sans-serif';g.textAlign='left';
  g.fillText('SCORE '+score,12,24);g.textAlign='right';
  g.fillText('LIVES '+'▲'.repeat(Math.max(0,lives)),428,24);g.textAlign='left';
  if(over||between>0){g.fillStyle='rgba(0,0,0,0.5)';g.fillRect(0,0,440,480);
   g.fillStyle='#fff';g.font='bold 30px system-ui,sans-serif';g.textAlign='center';
   g.fillText(over?'GAME OVER':'SHIP LOST',220,230);
   g.font='17px system-ui,sans-serif';
   g.fillText(over?'Score '+score+' — tap Restart':'Get ready…',220,262);}}
 bag.raf(function(dt){time+=dt;update(dt);draw();});
 reset();status();return{destroy:function(){bag.destroy();}};};

/* ================= NOUGHTS & CROSSES ================= */
var LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
var NoughtsLogic={lines:LINES,
 winner:function(b){for(var i=0;i<LINES.length;i++){var l=LINES[i];
   if(b[l[0]]&&b[l[0]]===b[l[1]]&&b[l[1]]===b[l[2]])return{winner:b[l[0]],line:l};}
  if(b.every(function(c){return c;}))return{winner:'draw',line:null};
  return null;}};
L['noughts-crosses']=NoughtsLogic;
M['noughts-crosses']=function(ctx){var bag=LG.bag();
 var board,turn,starter='X',tally={X:0,O:0,draw:0},done=false;
 var tallyEl=LG.h('div','g-panel');ctx.root.appendChild(tallyEl);
 var bd=LG.board(ctx.root,3,3,function(x,y){play(y*3+x);});
 bd.el.style.maxWidth='330px';bd.el.style.margin='0 auto';
 bd.cells.forEach(function(c){c.style.fontSize='44px';c.style.minHeight='96px';c.style.fontWeight='800';});
 function render(winLine){bd.cells.forEach(function(c,i){c.textContent=board[i]||'';
   c.style.color=board[i]==='X'?'#4dabf7':'#ff8787';
   c.style.background=winLine&&winLine.indexOf(i)>=0?'rgba(255,212,59,0.35)':'';
   c.setAttribute('aria-label','Square '+(i+1)+(board[i]?', '+board[i]:', empty'));});
  tallyEl.textContent='✕ X wins: '+tally.X+'   ·   ○ O wins: '+tally.O+'   ·   Draws: '+tally.draw;
  tallyEl.style.textAlign='center';tallyEl.style.fontWeight='700';}
 function newRound(){board=['','','','','','','','',''];turn=starter;done=false;
  render(null);ctx.setStatus(turn+' to play. Two players, pass and play.');}
 function play(i){if(done||board[i])return;board[i]=turn;snd(ctx,turn==='X'?620:440,0.06,'triangle');
  var r=NoughtsLogic.winner(board);
  if(r){done=true;tally[r.winner==='draw'?'draw':r.winner]++;
   ctx.setScore(tally.X*10+tally.O*10+tally.draw);
   starter=starter==='X'?'O':'X'; /* alternate who starts */
   render(r.line);
   if(r.winner==='draw'){snd(ctx,330,0.15,'triangle');
    ctx.setStatus('A draw! '+starter+' starts the next round.');}
   else{snd(ctx,880,0.18,'triangle');
    ctx.setStatus(r.winner+' wins the round! '+starter+' starts next.');}
   return;}
  turn=turn==='X'?'O':'X';render(null);ctx.setStatus(turn+' to play.');}
 ctx.root.appendChild(LG.row(btn(bag,'▶ Next round',newRound),
  btn(bag,'↻ Reset tally',function(){tally={X:0,O:0,draw:0};starter='X';ctx.setScore(0);newRound();})));
 note(ctx.root,'Get three in a row. The starting player alternates each round.');
 ctx.setScore(0);newRound();
 return{destroy:function(){bag.destroy();}};};

/* ================= CHESS (2-player, full legal moves) ================= */
/* Board index 0=a1 … 63=h8. Piece {t:'p|n|b|r|q|k', c:'w|b'}. */
var ChessLogic=(function(){
 var VAL={p:1,n:3,b:3,r:5,q:9,k:0};
 function sq(x,y){return y*8+x;}
 function fx(i){return i%8;} function fy(i){return Math.floor(i/8);}
 function name(i){return 'abcdefgh'[fx(i)]+(fy(i)+1);}
 function parseSq(s){return sq('abcdefgh'.indexOf(s[0]),parseInt(s[1],10)-1);}
 function opp(c){return c==='w'?'b':'w';}
 function clone(s){return{board:s.board.map(function(p){return p?{t:p.t,c:p.c}:null;}),
  turn:s.turn,castling:{K:s.castling.K,Q:s.castling.Q,k:s.castling.k,q:s.castling.q},
  ep:s.ep,half:s.half,full:s.full};}
 function initial(){return fromFEN('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');}
 function fromFEN(fen){var parts=fen.trim().split(/\s+/),rows=parts[0].split('/'),board=new Array(64).fill(null);
  for(var r=0;r<8;r++){var y=7-r,x=0;
   for(var i=0;i<rows[r].length;i++){var ch=rows[r][i];
    if(/\d/.test(ch))x+=parseInt(ch,10);
    else{board[sq(x,y)]={t:ch.toLowerCase(),c:ch===ch.toUpperCase()?'w':'b'};x++;}}}
  var cast=parts[2]||'-';
  return{board:board,turn:parts[1]||'w',
   castling:{K:cast.indexOf('K')>=0,Q:cast.indexOf('Q')>=0,k:cast.indexOf('k')>=0,q:cast.indexOf('q')>=0},
   ep:parts[3]&&parts[3]!=='-'?parseSq(parts[3]):null,
   half:parseInt(parts[4]||'0',10),full:parseInt(parts[5]||'1',10)};}
 function toFEN(s){var out=[];
  for(var y=7;y>=0;y--){var row='',empty=0;
   for(var x=0;x<8;x++){var p=s.board[sq(x,y)];
    if(!p)empty++;else{if(empty)row+=empty,empty=0;row+=p.c==='w'?p.t.toUpperCase():p.t;}}
   if(empty)row+=empty;out.push(row);}
  var cast=(s.castling.K?'K':'')+(s.castling.Q?'Q':'')+(s.castling.k?'k':'')+(s.castling.q?'q':'')||'-';
  return out.join('/')+' '+s.turn+' '+cast+' '+(s.ep==null?'-':name(s.ep))+' '+s.half+' '+s.full;}
 function attacked(board,target,by){var tx=fx(target),ty=fy(target),x,y,p;
  /* pawns */
  var py=by==='w'?ty-1:ty+1;
  [-1,1].forEach(function(dx){x=tx+dx;if(x>=0&&x<8&&py>=0&&py<8){p=board[sq(x,py)];
   if(p&&p.c===by&&p.t==='p')attacked._hit=true;}});
  if(attacked._hit){attacked._hit=false;return true;}
  var jumps=[['n',[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]],
   ['k',[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]]];
  for(var j=0;j<jumps.length;j++)for(var d=0;d<jumps[j][1].length;d++){
   x=tx+jumps[j][1][d][0];y=ty+jumps[j][1][d][1];
   if(x>=0&&x<8&&y>=0&&y<8){p=board[sq(x,y)];
    if(p&&p.c===by&&p.t===jumps[j][0])return true;}}
  var rays=[[[1,0],[-1,0],[0,1],[0,-1],'rq'],[[1,1],[1,-1],[-1,1],[-1,-1],'bq']];
  for(var ri=0;ri<rays.length;ri++)for(var di=0;di<4;di++){
   x=tx;y=ty;
   while(true){x+=rays[ri][di][0];y+=rays[ri][di][1];
    if(x<0||x>7||y<0||y>7)break;p=board[sq(x,y)];
    if(p){if(p.c===by&&rays[ri][4].indexOf(p.t)>=0)return true;break;}}}
  return false;}
 function kingSq(board,c){for(var i=0;i<64;i++){var p=board[i];
  if(p&&p.t==='k'&&p.c===c)return i;}return -1;}
 function inCheck(s,c){return attacked(s.board,kingSq(s.board,c||s.turn),opp(c||s.turn));}
 function pseudo(s){var moves=[],board=s.board,c=s.turn;
  function add(from,to,extra){var m={from:from,to:to,piece:board[from].t,
    capture:board[to]?board[to].t:null};if(extra)for(var k in extra)m[k]=extra[k];moves.push(m);}
  for(var i=0;i<64;i++){var p=board[i];if(!p||p.c!==c)continue;
   var x=fx(i),y=fy(i);
   if(p.t==='p'){var dir=c==='w'?1:-1,startY=c==='w'?1:6,promoY=c==='w'?7:0;
    var one=sq(x,y+dir);
    if(y+dir>=0&&y+dir<8&&!board[one]){
     if(y+dir===promoY)['q','r','b','n'].forEach(function(pr){add(i,one,{promotion:pr});});
     else{add(i,one);
      var two=sq(x,y+2*dir);
      if(y===startY&&!board[two])add(i,two,{double:true});}}
    [-1,1].forEach(function(dx){var nx=x+dx,ny=y+dir;
     if(nx<0||nx>7||ny<0||ny>7)return;var to=sq(nx,ny),t=board[to];
     if(t&&t.c!==c){if(ny===promoY)['q','r','b','n'].forEach(function(pr){add(i,to,{promotion:pr});});
      else add(i,to);}
     else if(!t&&s.ep===to)add(i,to,{ep:true,capture:'p'});});}
   else if(p.t==='n'||p.t==='k'){
    var ds=p.t==='n'?[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]
      :[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
    ds.forEach(function(d){var nx=x+d[0],ny=y+d[1];
     if(nx<0||nx>7||ny<0||ny>7)return;var t=board[sq(nx,ny)];
     if(!t||t.c!==c)add(i,sq(nx,ny));});
    if(p.t==='k'){var home=c==='w'?0:7,enemy=opp(c);
     var rights=c==='w'?['K','Q']:['k','q'];
     if(x===4&&y===home&&!attacked(board,i,enemy)){
      var rookK=board[sq(7,home)],rookQ=board[sq(0,home)];
      if(s.castling[rights[0]]&&rookK&&rookK.t==='r'&&rookK.c===c&&
       !board[sq(5,home)]&&!board[sq(6,home)]&&
       !attacked(board,sq(5,home),enemy)&&!attacked(board,sq(6,home),enemy))
       add(i,sq(6,home),{castle:'K'});
      if(s.castling[rights[1]]&&rookQ&&rookQ.t==='r'&&rookQ.c===c&&
       !board[sq(1,home)]&&!board[sq(2,home)]&&!board[sq(3,home)]&&
       !attacked(board,sq(3,home),enemy)&&!attacked(board,sq(2,home),enemy))
       add(i,sq(2,home),{castle:'Q'});}}}
   else{var dirs2=[];
    if(p.t==='b'||p.t==='q')dirs2=dirs2.concat([[1,1],[1,-1],[-1,1],[-1,-1]]);
    if(p.t==='r'||p.t==='q')dirs2=dirs2.concat([[1,0],[-1,0],[0,1],[0,-1]]);
    dirs2.forEach(function(d){var nx=x,ny=y;
     while(true){nx+=d[0];ny+=d[1];if(nx<0||nx>7||ny<0||ny>7)break;
      var t=board[sq(nx,ny)];
      if(!t)add(i,sq(nx,ny));
      else{if(t.c!==c)add(i,sq(nx,ny));break;}}});}}
  return moves;}
 function apply(s,m){var n=clone(s),p=n.board[m.from];
  n.half=(p.t==='p'||m.capture)?0:n.half+1;
  if(m.ep)n.board[sq(fx(m.to),fy(m.from))]=null;
  n.board[m.to]=m.promotion?{t:m.promotion,c:p.c}:p;
  n.board[m.from]=null;
  if(m.castle){var y=fy(m.from);
   if(m.castle==='K'){n.board[sq(5,y)]=n.board[sq(7,y)];n.board[sq(7,y)]=null;}
   else{n.board[sq(3,y)]=n.board[sq(0,y)];n.board[sq(0,y)]=null;}}
  if(p.t==='k'){if(p.c==='w'){n.castling.K=n.castling.Q=false;}
   else{n.castling.k=n.castling.q=false;}}
  [[0,'Q'],[7,'K'],[56,'q'],[63,'k']].forEach(function(pair){
   if(m.from===pair[0]||m.to===pair[0])n.castling[pair[1]]=false;});
  n.ep=m.double?sq(fx(m.from),(fy(m.from)+fy(m.to))/2):null;
  if(n.turn==='b')n.full++;
  n.turn=opp(n.turn);
  return n;}
 function legalMoves(s){return pseudo(s).filter(function(m){
  var n=apply(s,m);return !attacked(n.board,kingSq(n.board,s.turn),opp(s.turn));});}
 function insufficient(board){var rest=board.filter(function(p){return p&&p.t!=='k';});
  if(!rest.length)return true;
  if(rest.length===1&&(rest[0].t==='b'||rest[0].t==='n'))return true;
  return false;}
 function status(s){var moves=legalMoves(s),check=inCheck(s);
  if(!moves.length)return check?{over:true,result:'checkmate',winner:opp(s.turn),check:true}
   :{over:true,result:'stalemate',winner:null,check:false};
  if(insufficient(s.board))return{over:true,result:'draw-material',winner:null,check:check};
  if(s.half>=100)return{over:true,result:'draw-fifty',winner:null,check:check};
  return{over:false,result:check?'check':'playing',winner:null,check:check,moves:moves.length};}
 function san(s,m){if(m.castle)return m.castle==='K'?'O-O':'O-O-O';
  var out='';
  if(m.piece==='p'){if(m.capture)out+='abcdefgh'[fx(m.from)]+'x';out+=name(m.to);
   if(m.promotion)out+='='+m.promotion.toUpperCase();}
  else{out+=m.piece.toUpperCase();
   var others=legalMoves(s).filter(function(o){return o.piece===m.piece&&o.to===m.to&&o.from!==m.from;});
   if(others.length){var sameFile=others.some(function(o){return fx(o.from)===fx(m.from);});
    out+=sameFile?name(m.from):'abcdefgh'[fx(m.from)];}
   if(m.capture)out+='x';out+=name(m.to);}
  var st=status(apply(s,m));
  if(st.result==='checkmate')out+='#';else if(st.check)out+='+';
  return out;}
 function findMove(s,from,to,promotion){var ms=legalMoves(s).filter(function(m){
   return m.from===from&&m.to===to&&(!promotion||m.promotion===promotion);});
  return ms[0]||null;}
 return{VAL:VAL,initial:initial,fromFEN:fromFEN,toFEN:toFEN,clone:clone,
  legalMoves:legalMoves,apply:apply,status:status,san:san,findMove:findMove,
  inCheck:inCheck,attacked:attacked,name:name,parseSq:parseSq,fx:fx,fy:fy,sq:sq};
})();
L.chess=ChessLogic;
M.chess=function(ctx){var bag=LG.bag(),C=ChessLogic;
 var GLYPH={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
 var state,history,sans,captured,selected,legal,flipped=false,pendingPromo=null,over=false,lastMove=null;
 var capEl=LG.h('div','g-panel');ctx.root.appendChild(capEl);
 var bd=LG.board(ctx.root,8,8,function(x,y){tap(x,y);});
 bd.el.style.maxWidth='min(100%,440px,calc(100dvh - 22rem))';bd.el.style.margin='0 auto';
 var promoEl=LG.h('div','g-panel');promoEl.style.display='none';ctx.root.appendChild(promoEl);
 var listEl=LG.h('div','g-panel');listEl.style.maxHeight='110px';listEl.style.overflowY='auto';
 ctx.root.appendChild(listEl);
 function snapshot(){return{state:C.clone(state),sans:sans.slice(),
  captured:{w:captured.w.slice(),b:captured.b.slice()},last:lastMove};}
 function reset(){state=C.initial();history=[];sans=[];captured={w:[],b:[]};
  selected=null;pendingPromo=null;over=false;lastMove=null;
  legal=C.legalMoves(state);ctx.setScore(0);render();
  ctx.setStatus('White to move. Tap a piece, then a highlighted square.');}
 function displaySq(x,y){return flipped?C.sq(7-x,y):C.sq(x,7-y);}
 function material(){var m=0;state.board.forEach(function(p){
   if(p)m+=(p.c==='w'?1:-1)*C.VAL[p.t];});return m;}
 function render(){var targets={};
  if(selected!=null)legal.filter(function(m){return m.from===selected;})
   .forEach(function(m){targets[m.to]=m;});
  var checkSq=C.inCheck(state)?state.board.findIndex(function(p){
   return p&&p.t==='k'&&p.c===state.turn;}):-1;
  for(var y=0;y<8;y++)for(var x=0;x<8;x++){var i=displaySq(x,y),cell=bd.at(x,y),p=state.board[i];
   var light=(C.fx(i)+C.fy(i))%2===1;
   cell.style.background=i===checkSq?'#e03131'
    :i===selected?'#ffd43b'
    :lastMove&&(i===lastMove.from||i===lastMove.to)?'#ffe08a'
    :light?'#ecdcb9':'#b58863';
   cell.style.lineHeight='1';
   cell.style.color=p?(p.c==='w'?'#ffffff':'#161616'):'inherit';
   cell.style.textShadow=p&&p.c==='w'?'0 0 3px #000,0 1px 2px #000':'none';
   cell.textContent=(p?GLYPH[p.t]:'')+(targets[i]?(p?'◎':'·'):'');
   cell.setAttribute('aria-label',C.name(i)+(p?', '+(p.c==='w'?'white ':'black ')+
    {k:'king',q:'queen',r:'rook',b:'bishop',n:'knight',p:'pawn'}[p.t]:''));}
  function capLine(list,col){return list.slice().sort(function(a,b){return C.VAL[b]-C.VAL[a];})
   .map(function(t){return GLYPH[t];}).join(' ');}
  var m=material();
  capEl.textContent='White captured: '+(capLine(captured.w)||'—')+
   '   ·   Black captured: '+(capLine(captured.b)||'—')+
   (m?'   ·   '+(m>0?'White':'Black')+' +'+Math.abs(m):'');
  capEl.style.fontSize='20px';capEl.style.textAlign='center';
  var lines=[];for(var i=0;i<sans.length;i+=2)
   lines.push((i/2+1)+'. '+sans[i]+(sans[i+1]?'  '+sans[i+1]:''));
  listEl.textContent=lines.length?lines.join('   '):'Moves will appear here.';
  promoEl.style.display=pendingPromo?'':'none';
  if(pendingPromo){promoEl.textContent='';promoEl.appendChild(LG.h('span',null,'Promote to: '));
   ['q','r','b','n'].forEach(function(pr){var b=btn(bag,GLYPH[pr],function(){
     var mv=pendingPromo.filter(function(mm){return mm.promotion===pr;})[0];
     pendingPromo=null;doMove(mv);});
    b.style.fontSize='26px';promoEl.appendChild(b);});}
  listEl.scrollTop=99999;}
 function tap(x,y){if(over||pendingPromo)return;var i=displaySq(x,y),p=state.board[i];
  if(selected!=null){var ms=legal.filter(function(m){return m.from===selected&&m.to===i;});
   if(ms.length>1&&ms[0].promotion){pendingPromo=ms;render();
    ctx.setStatus('Choose a promotion piece.');return;}
   if(ms.length){doMove(ms[0]);return;}}
  if(p&&p.c===state.turn){selected=i;snd(ctx,500,0.04,'triangle');}
  else selected=null;
  render();}
 function doMove(m){history.push(snapshot());
  sans.push(C.san(state,m));
  if(m.capture)captured[state.turn].push(m.capture);
  lastMove={from:m.from,to:m.to};
  state=C.apply(state,m);selected=null;
  legal=C.legalMoves(state);
  ctx.setScore(Math.abs(material()));
  snd(ctx,m.capture?240:520,0.07,m.capture?'sawtooth':'triangle');
  var st=C.status(state);
  var who=state.turn==='w'?'White':'Black';
  if(st.over){over=true;render();
   if(st.result==='checkmate'){var winner=st.winner==='w'?'White':'Black';
    snd(ctx,880,0.25,'triangle');
    ctx.setStatus('Checkmate — '+winner+' wins!');
    ctx.win(Math.abs(material()),'Checkmate — '+winner+' wins in '+Math.ceil(sans.length/2)+' moves.');}
   else{ctx.setStatus(st.result==='stalemate'?'Stalemate — draw.':'Draw ('+st.result.replace('draw-','')+').');
    ctx.gameOver(Math.abs(material()),'Draw by '+st.result.replace('draw-','')+'.');}
   return;}
  render();
  ctx.setStatus(who+' to move'+(st.check?' — check!':'.'));}
 ctx.root.appendChild(LG.row(
  btn(bag,'↩ Undo',function(){if(!history.length)return;var h=history.pop();
   state=h.state;sans=h.sans;captured=h.captured;lastMove=h.last;
   selected=null;pendingPromo=null;over=false;legal=C.legalMoves(state);render();
   ctx.setStatus((state.turn==='w'?'White':'Black')+' to move.');}),
  btn(bag,'⇅ Flip board',function(){flipped=!flipped;render();}),
  btn(bag,'↻ New game',reset)));
 note(ctx.root,'Two players on one device. Full rules: castling, en passant, promotion, check, checkmate and stalemate.');
 reset();return{destroy:function(){bag.destroy();}};};

/* ================= 2048 ================= */
var G2048Logic={
 empty:function(){return[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]];},
 slideRow:function(row){var vals=row.filter(function(v){return v;}),out=[],score=0;
  for(var i=0;i<vals.length;i++){if(vals[i]===vals[i+1]){out.push(vals[i]*2);score+=vals[i]*2;i++;}
   else out.push(vals[i]);}
  while(out.length<4)out.push(0);
  return{row:out,score:score};},
 move:function(board,dir){var b=board.map(function(r){return r.slice();}),score=0,moved=false;
  function lines(){var ls=[];
   for(var i=0;i<4;i++){var line=[];
    for(var j=0;j<4;j++){var v=dir==='left'?b[i][j]:dir==='right'?b[i][3-j]
      :dir==='up'?b[j][i]:b[3-j][i];line.push(v);}
    ls.push(line);}return ls;}
  var ls=lines();
  ls.forEach(function(line,i){var r=G2048Logic.slideRow(line);score+=r.score;
   r.row.forEach(function(v,j){var y,x;
    if(dir==='left'){y=i;x=j;}else if(dir==='right'){y=i;x=3-j;}
    else if(dir==='up'){y=j;x=i;}else{y=3-j;x=i;}
    if(b[y][x]!==v)moved=true;b[y][x]=v;});});
  return{board:b,score:score,moved:moved};},
 addTile:function(board,rng){rng=rng||Math.random;var free=[];
  board.forEach(function(r,y){r.forEach(function(v,x){if(!v)free.push([x,y]);});});
  if(!free.length)return false;
  var c=free[Math.floor(rng()*free.length)];
  board[c[1]][c[0]]=rng()<0.9?2:4;return true;},
 canMove:function(board){for(var y=0;y<4;y++)for(var x=0;x<4;x++){
   if(!board[y][x])return true;
   if(x<3&&board[y][x]===board[y][x+1])return true;
   if(y<3&&board[y][x]===board[y+1][x])return true;}
  return false;},
 maxTile:function(board){return Math.max.apply(null,board.reduce(function(a,r){return a.concat(r);},[0]));}
};
L['game-2048']=G2048Logic;
M['game-2048']=function(ctx){var bag=LG.bag(),board,score,best=ctx.best||0,won,wonShown,over,prev;
 var TILE={0:['','rgba(255,255,255,0.06)'],2:['#eee4da','#776e65'],4:['#ede0c8','#776e65'],
  8:['#f2b179','#fff'],16:['#f59563','#fff'],32:['#f67c5f','#fff'],64:['#f65e3b','#fff'],
  128:['#edcf72','#fff'],256:['#edcc61','#fff'],512:['#edc850','#fff'],1024:['#edc53f','#fff'],
  2048:['#edc22e','#fff']};
 var bd=LG.board(ctx.root,4,4,function(){});
 bd.el.style.maxWidth='380px';bd.el.style.margin='0 auto';
 bd.cells.forEach(function(c){c.style.minHeight='82px';c.style.fontWeight='800';c.style.borderRadius='10px';});
 var bestEl=LG.h('div','g-panel');bestEl.style.textAlign='center';bestEl.style.fontWeight='700';
 ctx.root.appendChild(bestEl);
 function render(){bd.cells.forEach(function(c,i){var v=board[Math.floor(i/4)][i%4];
   var t=TILE[v]||['#3c3a32','#fff'];
   c.textContent=v?String(v):'';c.style.background=t[0]||t[1];
   if(!v)c.style.background='rgba(255,255,255,0.07)';
   c.style.color=t[1];c.style.fontSize=v>=1024?'26px':v>=128?'32px':'38px';
   c.setAttribute('aria-label',v?('Tile '+v):'Empty');});
  best=Math.max(best,score);
  bestEl.textContent='Score '+score+'   ·   Best '+best+'   ·   Biggest tile '+G2048Logic.maxTile(board);}
 function reset(){board=G2048Logic.empty();score=0;won=false;wonShown=false;over=false;prev=null;
  G2048Logic.addTile(board);G2048Logic.addTile(board);
  ctx.setScore(0);render();
  ctx.setStatus('Swipe or use arrow keys. Merge tiles to reach 2048!');}
 function slide(dir){if(over)return;
  var r=G2048Logic.move(board,dir);
  if(!r.moved){snd(ctx,180,0.05,'square');return;}
  prev={board:board.map(function(row){return row.slice();}),score:score};
  board=r.board;score+=r.score;
  G2048Logic.addTile(board);
  ctx.setScore(score);snd(ctx,r.score?740:420,0.06,'triangle');
  render();
  if(!won&&G2048Logic.maxTile(board)>=2048){won=true;wonShown=true;
   snd(ctx,1046,0.3,'triangle');
   ctx.setStatus('🎉 You made 2048! Keep going for a bigger tile.');
   ctx.win(score,'You reached 2048!');return;}
  if(!G2048Logic.canMove(board)){over=true;snd(ctx,150,0.3,'sawtooth');
   ctx.setStatus('No moves left. Biggest tile '+G2048Logic.maxTile(board)+'.');
   ctx.gameOver(score,'No moves left — biggest tile '+G2048Logic.maxTile(board)+'.');}}
 dirKeys(bag,slide);
 bd.cells.forEach(function(c){c.tabIndex=-1;c.setAttribute('data-no-tap','');c.setAttribute('aria-hidden','true');});
 LG.swipe(bag,bd.el,function(d){if(d!=='tap')slide(d);});
 ctx.root.appendChild(pad(bag,slide));
 ctx.root.appendChild(LG.row(btn(bag,'↻ New game',reset),
  btn(bag,'↩ Undo',function(){if(!prev||over)return;board=prev.board;score=prev.score;prev=null;
   ctx.setScore(score);render();ctx.setStatus('Undone.');})));
 note(ctx.root,'Tiles slide together; equal tiles merge and double. Reach 2048, then keep going if you like.');
 reset();return{destroy:function(){bag.destroy();}};};

})();
