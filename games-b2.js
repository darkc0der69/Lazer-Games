/* LAZER Games batch 2 (arcade) — original clean-room code and art, no assets.
   Mount: window.LazerGameModules[id] = function(ctx){ return {destroy}; }
   ctx = {root,setScore,setStatus,gameOver,win,sound,best,reducedMotion} */
(function(){
'use strict';
var LG=window.LG, M=window.LazerGameModules=window.LazerGameModules||{};
var clamp=LG.clamp, rand=LG.rand, randi=LG.randi, pick=LG.pick;
function snd(c,f,d){try{if(c.sound)c.sound(f,d||0.07);}catch(e){}}
function sc(c,n){try{if(c.setScore)c.setScore(n);}catch(e){}}
function st(c,s){try{if(c.setStatus)c.setStatus(s);}catch(e){}}
function over(c,n){sc(c,n);try{if(c.gameOver)c.gameOver(n);}catch(e){}}
function win(c,n){sc(c,n);try{if(c.win)c.win(n);}catch(e){}}
function shell(c,note,W,H,label){var bag=LG.bag();c.root.appendChild(LG.note(note));
  var cv=LG.canvas(c.root,W,H,label);var bar=LG.row();c.root.appendChild(bar);
  return{bag:bag,cv:cv,g:cv.ctx,W:W,H:H,bar:bar};}
function held(bag){var k={};
  bag.on(window,'keydown',function(e){if(e.metaKey||e.ctrlKey||e.altKey||LG.isTyping(e.target))return;var key=e.key.toLowerCase();k[key]=1;
    if(['arrowup','arrowdown','arrowleft','arrowright',' '].indexOf(key)>=0)e.preventDefault();});
  bag.on(window,'keyup',function(e){k[e.key.toLowerCase()]=0;});
  bag.on(window,'blur',function(){Object.keys(k).forEach(function(key){k[key]=0;});});
  bag.on(document,'visibilitychange',function(){if(document.hidden)Object.keys(k).forEach(function(key){k[key]=0;});});
  return k;}
function bg(g,W,H,col){g.fillStyle=col||'#0a0f1e';g.fillRect(0,0,W,H);}
function txt(g,s,x,y,size,col,align){g.fillStyle=col||'#e8f6ff';
  g.font='bold '+(size||16)+'px system-ui,sans-serif';g.textAlign=align||'center';
  g.textBaseline='middle';g.fillText(s,x,y);}
function circ(g,x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill();}
function rect(g,x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h);}
function startBtn(s,fn,label){var b=LG.btn(label||'▶ Start',function(){fn();b.textContent='↻ Restart';});
  s.bar.appendChild(b);return b;}
function holdBtn(s,label,on,off){var b=LG.btn(label);s.bar.appendChild(b);
  s.bag.on(b,'pointerdown',function(e){e.preventDefault();on();});
  s.bag.on(b,'pointerup',off);s.bag.on(b,'pointerleave',off);s.bag.on(b,'pointercancel',off);s.bag.on(b,'lostpointercapture',off);s.bag.on(b,'contextmenu',function(e){e.preventDefault();});return b;}
function d2(ax,ay,bx,by){var dx=ax-bx,dy=ay-by;return dx*dx+dy*dy;}

/* Pure logic, exposed for tests (merged so other batches can add theirs). */
var Logic={
  pongAngle:function(off){return clamp(off,-1,1)*0.75;},
  breakoutLevel:function(level){var out=[],r,c,hp;
    for(r=0;r<5;r++)for(c=0;c<8;c++){hp=1;
      if(level===2&&(r<2||(r+c)%2===0))hp=2;
      if(level>=3)hp=r<2?3:(c%2?2:1);
      out.push({c:c,r:r,hp:hp});}
    return out;},
  rockSplit:function(r){return r>24?2:(r>13?2:0);},
  rockScore:function(r){return r>24?20:(r>13?50:100);},
  froggerRow:function(row){if(row===0)return'goal';if(row>=1&&row<=3)return'river';
    if(row>=5&&row<=8)return'road';return'safe';},
  crossyLane:function(row,prevHard,rng){if(row<3)return'grass';
    if(prevHard>=3)return'grass';var v=(rng||Math.random)();
    return v<0.42?'road':(v<0.66?'river':'grass');},
  doodleBounce:function(){return 640;},
  caveGap:function(dist){return Math.max(128,196-dist*0.012);},
  formationPos:function(i,cols){return{c:i%cols,r:Math.floor(i/cols)};},
  blastHit:function(d,r){return d<=r;},
  whackPoints:function(golden){return golden?5:1;},
  reflexGrade:function(ms){return ms<200?'Lightning':ms<280?'Sharp':ms<380?'Good':ms<500?'Steady':'Sleepy';},
  tankVelocity:function(angleDeg,power,dir){var a=angleDeg*Math.PI/180,sp=power*4.4;
    return{vx:Math.cos(a)*sp*dir,vy:-Math.sin(a)*sp};},
  hockeyGoal:function(x,W){return Math.abs(x-W/2)<55;},
  flipperTip:function(px,py,len,ang){return{x:px+Math.cos(ang)*len,y:py+Math.sin(ang)*len};},
  simonTone:function(i){return[329.63,261.63,392,440][i%4];},
  missileBonus:function(cities){return cities*100;}
};
window.LazerGameLogic=Object.assign(window.LazerGameLogic||{},Logic);

/* ---------------- Pong: 2P W/S vs arrows, touch halves, first to 7 ------- */
M['pong']=function(ctx){
  var s=shell(ctx,'Player 1: W/S keys or drag left half. Player 2: ↑/↓ or drag right half. First to 7.',380,300,'Pong court');
  var k=held(s.bag),state='idle',solo=false,p1=150,p2=150,s1=0,s2=0,ball=null;
  var base=ctx.reducedMotion?190:235;
  function serve(dir){var a=rand(-0.45,0.45);ball={x:s.W/2,y:s.H/2,
    vx:Math.cos(a)*base*dir,vy:Math.sin(a)*base,sp:base};}
  function start(){s1=0;s2=0;p1=p2=150;state='play';serve(pick([-1,1]));
    sc(ctx,0);st(ctx,'P1 0 — 0 P2 · first to 7');}
  startBtn(s,start);
  var soloBtn=LG.btn('2 players',function(){solo=!solo;
    soloBtn.textContent=solo?'Solo vs CPU':'2 players';st(ctx,solo?'Solo vs CPU':'Two players');});
  s.bar.appendChild(soloBtn);
  function pointer(e){var p=LG.pos(s.cv.canvas,e);
    if(solo||p.x<s.W/2)p1=clamp(p.y,34,s.H-34);else p2=clamp(p.y,34,s.H-34);}
  s.bag.on(s.cv.canvas,'pointerdown',function(e){if(state!=='play')start();else pointer(e);});
  s.bag.on(s.cv.canvas,'pointermove',function(e){if(state==='play')pointer(e);});
  LG.keys(s.bag,{' ':function(){if(state!=='play')start();}});
  function goal(who){if(who===1)s1++;else s2++;snd(ctx,who===1?660:220,0.15);
    sc(ctx,s1);st(ctx,'P1 '+s1+' — '+s2+' P2 · first to 7');
    if(s1>=7||s2>=7){state='over';var msg=(solo?(s1>=7?'You win!':'CPU wins'):(s1>=7?'Player 1 wins!':'Player 2 wins!'));
      st(ctx,msg+' '+s1+' — '+s2);if(solo&&s2>=7)over(ctx,s1);else win(ctx,s1);}
    else serve(who===1?1:-1);}
  function paddleHit(px,py,dir){if(Math.abs(ball.x-px)<10&&Math.abs(ball.y-py)<40){
    var a=Logic.pongAngle((ball.y-py)/34);ball.sp=Math.min(540,ball.sp+14);
    ball.vx=Math.cos(a)*ball.sp*dir;ball.vy=Math.sin(a)*ball.sp;
    ball.x=px+dir*10;snd(ctx,440,0.05);}}
  s.bag.raf(function(dt){var g=s.g;bg(g,s.W,s.H);
    g.strokeStyle='#274b73';g.setLineDash([6,8]);g.beginPath();
    g.moveTo(s.W/2,0);g.lineTo(s.W/2,s.H);g.stroke();g.setLineDash([]);
    if(state==='play'){var sp=330*dt;
      if(k.w)p1-=sp;if(k.s)p1+=sp;
      if(solo){var target=ball.vx>0?ball.y:150,err=ctx.reducedMotion?26:16;
        p2+=clamp(target-p2,-(sp*0.82+err*dt),sp*0.82+err*dt);}
      else{if(k.arrowup)p2-=sp;if(k.arrowdown)p2+=sp;}
      p1=clamp(p1,34,s.H-34);p2=clamp(p2,34,s.H-34);
      ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
      if(ball.y<8){ball.y=8;ball.vy=Math.abs(ball.vy);}
      if(ball.y>s.H-8){ball.y=s.H-8;ball.vy=-Math.abs(ball.vy);}
      if(ball.vx<0)paddleHit(24,p1,1);else paddleHit(s.W-24,p2,-1);
      if(ball.x<-10)goal(2);else if(ball.x>s.W+10)goal(1);}
    rect(g,16,p1-34,8,68,'#39ff9a');rect(g,s.W-24,p2-34,8,68,'#ff5d8f');
    if(ball)circ(g,ball.x,ball.y,8,'#ffffff');
    txt(g,s1,s.W/2-42,34,34,'#39ff9a');txt(g,s2,s.W/2+42,34,34,'#ff5d8f');
    if(state!=='play')txt(g,state==='idle'?'Tap Start':'Game over — tap to rematch',s.W/2,s.H-24,16,'#ffd166');});
  st(ctx,'First to 7 wins');sc(ctx,0);
  return{destroy:function(){s.bag.destroy();}};
};

/* ---------------- Breakout: paddle, bricks, 3 levels, lives ------------- */
M['breakout']=function(ctx){
  var s=shell(ctx,'Move: ←/→, mouse or drag. Tap / Space launches. Clear 3 levels; 3 lives.',360,440,'Breakout wall');
  var k=held(s.bag),state='idle',px=180,ball=null,bricks=[],score=0,lives=3,level=1,stuck=true;
  var COLS=['#ff5d8f','#ffb84d','#ffe74d','#39ff9a','#4dc9ff'];
  function loadLevel(){bricks=Logic.breakoutLevel(level).map(function(b){
    return{x:12+b.c*42,y:52+b.r*24,w:38,h:19,hp:b.hp,max:b.hp,r:b.r};});stuck=true;
    ball={x:px,y:398,vx:0,vy:0,sp:(ctx.reducedMotion?210:265)+level*28};}
  function start(){score=0;lives=3;level=1;px=180;state='play';loadLevel();
    sc(ctx,0);st(ctx,'Level 1 · lives 3 · tap to launch');}
  startBtn(s,start);
  function launch(){if(state==='play'&&stuck){stuck=false;
    var a=rand(-0.5,0.5);ball.vx=Math.sin(a)*ball.sp;ball.vy=-Math.cos(a)*ball.sp;snd(ctx,520);}}
  s.bag.on(s.cv.canvas,'pointerdown',function(e){if(state!=='play'){start();return;}
    px=clamp(LG.pos(s.cv.canvas,e).x,38,s.W-38);launch();});
  s.bag.on(s.cv.canvas,'pointermove',function(e){px=clamp(LG.pos(s.cv.canvas,e).x,38,s.W-38);});
  LG.keys(s.bag,{' ':function(){if(state!=='play')start();else launch();}});
  function lose(){lives--;snd(ctx,160,0.2);
    if(lives<=0){state='over';st(ctx,'Out of lives · score '+score);over(ctx,score);}
    else{stuck=true;ball={x:px,y:398,vx:0,vy:0,sp:ball.sp};
      st(ctx,'Level '+level+' · lives '+lives+' · tap to launch');}}
  s.bag.raf(function(dt){var g=s.g;bg(g,s.W,s.H,'#0d1026');
    if(state==='play'){if(k.arrowleft||k.a)px-=380*dt;if(k.arrowright||k.d)px+=380*dt;
      px=clamp(px,38,s.W-38);
      if(ball&&stuck){ball.x=px;ball.y=398;}
      else if(ball){var ox=ball.x,oy=ball.y;ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
        if(ball.x<8){ball.x=8;ball.vx=Math.abs(ball.vx);}
        if(ball.x>s.W-8){ball.x=s.W-8;ball.vx=-Math.abs(ball.vx);}
        if(ball.y<8){ball.y=8;ball.vy=Math.abs(ball.vy);}
        if(ball.vy>0&&ball.y>400&&ball.y<420&&Math.abs(ball.x-px)<44){
          var a=clamp((ball.x-px)/38,-1,1)*1.05;ball.sp=Math.min(460,ball.sp+4);
          ball.vx=Math.sin(a)*ball.sp;ball.vy=-Math.cos(a)*ball.sp;ball.y=400;snd(ctx,440,0.05);}
        for(var i=0;i<bricks.length;i++){var b=bricks[i];if(b.hp<=0)continue;
          if(ball.x>b.x-7&&ball.x<b.x+b.w+7&&ball.y>b.y-7&&ball.y<b.y+b.h+7){
            b.hp--;score+=10;sc(ctx,score);snd(ctx,700-b.r*60,0.05);
            if(ox<=b.x-7||ox>=b.x+b.w+7)ball.vx=-ball.vx;else ball.vy=-ball.vy;
            if(bricks.every(function(x){return x.hp<=0;})){
              if(level>=3){state='over';st(ctx,'Wall cleared! Score '+score);win(ctx,score);}
              else{level++;loadLevel();st(ctx,'Level '+level+' · lives '+lives+' · tap to launch');}}
            break;}}
        if(state==='play'&&ball.y>s.H+12)lose();}}
    bricks.forEach(function(b){if(b.hp<=0)return;
      rect(g,b.x,b.y,b.w,b.h,COLS[Math.floor((b.y-52)/24)%5]);
      if(b.hp<b.max)rect(g,b.x,b.y+b.h-5,b.w*b.hp/b.max,3,'#0d1026');});
    rect(g,px-38,408,76,10,'#e8f6ff');rect(g,px-38,408,76,3,'#39ff9a');
    if(ball)circ(g,ball.x,ball.y,7,'#ffd166');
    txt(g,'Score '+score,10,20,15,'#e8f6ff','left');
    txt(g,'Level '+level+'  ♥'.replace('♥','Lives ')+lives,s.W-10,20,15,'#e8f6ff','right');
    if(state!=='play')txt(g,state==='idle'?'Tap Start':'Tap to play again',s.W/2,300,18,'#ffd166');});
  st(ctx,'Clear 3 levels');sc(ctx,0);
  return{destroy:function(){s.bag.destroy();}};
};

/* ---------------- Asteroids: rotate/thrust/fire, splitting rocks -------- */
M['asteroids']=function(ctx){
  var s=shell(ctx,'←/→ rotate, ↑ thrust, Space fire — or the touch buttons. Clear 3 waves; 3 lives.',360,440,'Asteroid field');
  var k=held(s.bag),touch={l:0,r:0,t:0,f:0},state='idle',ship=null,rocks=[],shots=[];
  var score=0,lives=3,wave=1,cool=0,invuln=0;
  function rock(x,y,r){var a=rand(0,6.28),sp=rand(24,58)+wave*7,pts=[],i;
    for(i=0;i<9;i++)pts.push(rand(0.72,1.12));
    return{x:x,y:y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:r,pts:pts,rot:rand(0,6.28),vr:rand(-0.7,0.7)};}
  function spawnWave(){rocks=[];for(var i=0;i<3+wave;i++){var x,y;
      do{x=rand(0,s.W);y=rand(0,s.H);}while(d2(x,y,180,220)<130*130);
      rocks.push(rock(x,y,34));}
    st(ctx,'Wave '+wave+' · lives '+lives);}
  function resetShip(){ship={x:180,y:220,a:-Math.PI/2,vx:0,vy:0};invuln=2;}
  function start(){score=0;lives=3;wave=1;shots=[];state='play';resetShip();spawnWave();sc(ctx,0);}
  startBtn(s,start);
  holdBtn(s,'◀',function(){touch.l=1;},function(){touch.l=0;});
  holdBtn(s,'▶',function(){touch.r=1;},function(){touch.r=0;});
  holdBtn(s,'▲ Thrust',function(){touch.t=1;},function(){touch.t=0;});
  holdBtn(s,'● Fire',function(){touch.f=1;},function(){touch.f=0;});
  s.bag.on(s.cv.canvas,'pointerdown',function(){if(state!=='play')start();});
  LG.keys(s.bag,{' ':function(){if(state!=='play')start();}});
  function wrap(o){if(o.x<-40)o.x=s.W+40;if(o.x>s.W+40)o.x=-40;
    if(o.y<-40)o.y=s.H+40;if(o.y>s.H+40)o.y=-40;}
  function die(){lives--;snd(ctx,120,0.3);
    if(lives<=0){state='over';st(ctx,'Ship lost · score '+score);over(ctx,score);}
    else{resetShip();st(ctx,'Wave '+wave+' · lives '+lives);}}
  s.bag.raf(function(dt){var g=s.g;bg(g,s.W,s.H,'#05070f');
    for(var i=0;i<40;i++)rect(g,(i*97)%s.W,(i*61)%s.H,2,2,'#33507a');
    if(state==='play'&&ship){cool-=dt;invuln-=dt;
      if(k.arrowleft||k.a||touch.l)ship.a-=3.4*dt;
      if(k.arrowright||k.d||touch.r)ship.a+=3.4*dt;
      if(k.arrowup||k.w||touch.t){ship.vx+=Math.cos(ship.a)*260*dt;ship.vy+=Math.sin(ship.a)*260*dt;}
      ship.vx*=Math.pow(0.35,dt);ship.vy*=Math.pow(0.35,dt);
      ship.x+=ship.vx*dt;ship.y+=ship.vy*dt;wrap(ship);
      if((k[' ']||touch.f)&&cool<=0){cool=0.22;snd(ctx,880,0.05);
        shots.push({x:ship.x+Math.cos(ship.a)*14,y:ship.y+Math.sin(ship.a)*14,
          vx:Math.cos(ship.a)*380+ship.vx,vy:Math.sin(ship.a)*380+ship.vy,life:0.9});}
      shots=shots.filter(function(sh){sh.x+=sh.vx*dt;sh.y+=sh.vy*dt;sh.life-=dt;wrap(sh);return sh.life>0;});
      rocks.forEach(function(r){r.x+=r.vx*dt;r.y+=r.vy*dt;r.rot+=r.vr*dt;wrap(r);});
      for(var si=shots.length-1;si>=0;si--)for(var ri=rocks.length-1;ri>=0;ri--){
        if(d2(shots[si].x,shots[si].y,rocks[ri].x,rocks[ri].y)<rocks[ri].r*rocks[ri].r){
          var hit=rocks.splice(ri,1)[0];shots.splice(si,1);
          score+=Logic.rockScore(hit.r);sc(ctx,score);snd(ctx,300,0.08);
          if(Logic.rockSplit(hit.r)){rocks.push(rock(hit.x,hit.y,hit.r*0.58));
            rocks.push(rock(hit.x,hit.y,hit.r*0.58));}
          break;}}
      if(state==='play'&&rocks.length===0){
        if(wave>=3){state='over';st(ctx,'Field cleared! Score '+score);win(ctx,score);}
        else{wave++;spawnWave();}}
      if(state==='play'&&invuln<=0)for(var j=0;j<rocks.length;j++)
        if(d2(ship.x,ship.y,rocks[j].x,rocks[j].y)<Math.pow(rocks[j].r+10,2)){die();break;}}
    rocks.forEach(function(r){g.strokeStyle='#c9a86a';g.lineWidth=2;g.beginPath();
      r.pts.forEach(function(p,i){var a=r.rot+i/r.pts.length*6.283;
        var x=r.x+Math.cos(a)*r.r*p,y=r.y+Math.sin(a)*r.r*p;
        if(i===0)g.moveTo(x,y);else g.lineTo(x,y);});
      g.closePath();g.stroke();});
    shots.forEach(function(sh){circ(g,sh.x,sh.y,3,'#ffe74d');});
    if(ship&&state==='play'&&!(invuln>0&&Math.floor(invuln*8)%2===0)){
      g.save();g.translate(ship.x,ship.y);g.rotate(ship.a);
      g.fillStyle='#39ff9a';g.beginPath();g.moveTo(15,0);g.lineTo(-11,9);
      g.lineTo(-6,0);g.lineTo(-11,-9);g.closePath();g.fill();
      if(k.arrowup||touch.t){g.fillStyle='#ffb84d';g.beginPath();
        g.moveTo(-8,4);g.lineTo(-19,0);g.lineTo(-8,-4);g.fill();}
      g.restore();}
    txt(g,'Score '+score,10,20,15,'#e8f6ff','left');
    txt(g,'Wave '+wave+' · Lives '+Math.max(0,lives),s.W-10,20,15,'#e8f6ff','right');
    if(state!=='play')txt(g,state==='idle'?'Tap Start':'Tap to fly again',s.W/2,380,18,'#ffd166');});
  st(ctx,'Clear 3 waves');sc(ctx,0);
  return{destroy:function(){s.bag.destroy();}};
};

/* ---------------- Frogger: road + river logs, lives, timer -------------- */
M['frogger']=function(ctx){
  var s=shell(ctx,'Hop with arrows/WASD, swipe or the pad. Ride logs, dodge traffic, reach the top 5 times. 3 lives, 40s each crossing.',360,440,'Frog crossing');
  var CELL=40,COLS=9,ROWS=11,state='idle',frog=null,lanes=[],score=0,lives=3,crossings=0,timeLeft=40;
  function makeLanes(speedMul){lanes=[];
    for(var r=0;r<ROWS;r++){var type=Logic.froggerRow(r);if(type!=='road'&&type!=='river')continue;
      var dir=r%2?1:-1,w=type==='river'?rand(96,132):rand(52,68),items=[],gap=type==='river'?rand(70,110):rand(95,150);
      for(var x=rand(-80,0);x<s.W+160;x+=w+gap)items.push({x:x,w:w});
      lanes.push({row:r,type:type,dir:dir,w:w,items:items,
        speed:(type==='river'?rand(38,62):rand(62,105))*speedMul*(ctx.reducedMotion?0.75:1)});}}
  function resetFrog(){frog={x:4*CELL+20,row:10};timeLeft=40;}
  function start(){score=0;lives=3;crossings=0;state='play';makeLanes(1);resetFrog();
    sc(ctx,0);st(ctx,'Crossing 1 of 5 · lives 3');}
  startBtn(s,start);
  function die(why){lives--;snd(ctx,150,0.25);
    if(lives<=0){state='over';st(ctx,why+' · score '+score);over(ctx,score);}
    else{resetFrog();st(ctx,why+' · lives '+lives+' · crossing '+(crossings+1)+' of 5');}}
  function hop(dir){if(state!=='play')return;
    if(dir==='up')frog.row--;else if(dir==='down')frog.row++;
    else if(dir==='left')frog.x-=CELL;else if(dir==='right')frog.x+=CELL;else return;
    frog.row=clamp(frog.row,0,ROWS-1);frog.x=clamp(frog.x,20,s.W-20);snd(ctx,520,0.04);
    if(frog.row===0){crossings++;var bonus=100+Math.round(timeLeft)*2;score+=bonus;sc(ctx,score);
      snd(ctx,880,0.15);
      if(crossings>=5){state='over';st(ctx,'All 5 crossings done! Score '+score);win(ctx,score);}
      else{makeLanes(1+crossings*0.18);resetFrog();
        st(ctx,'Crossing '+(crossings+1)+' of 5 · lives '+lives);}}}
  LG.swipe(s.bag,s.cv.canvas,function(dir){if(state!=='play'){if(dir==='tap')start();}else hop(dir);});
  LG.keys(s.bag,{arrowup:function(){hop('up');},w:function(){hop('up');},
    arrowdown:function(){hop('down');},s:function(){hop('down');},
    arrowleft:function(){hop('left');},a:function(){hop('left');},
    arrowright:function(){hop('right');},d:function(){hop('right');},
    ' ':function(){if(state!=='play')start();}});
  var pad=LG.dpad(function(dir){hop(dir.replace('-left','').replace('-right',''));});
  s.rootAppendPad=pad;ctx.root.appendChild(pad);
  s.bag.raf(function(dt){var g=s.g,r;
    for(r=0;r<ROWS;r++){var t=Logic.froggerRow(r);
      rect(g,0,r*CELL,s.W,CELL,t==='river'?'#12456e':t==='road'?'#232733':t==='goal'?'#14532d':'#1d3a24');
      if(t==='road'){g.fillStyle='#8a93a6';for(var x=6;x<s.W;x+=34)g.fillRect(x,r*CELL+19,18,3);}}
    if(state==='play'){timeLeft-=dt;if(timeLeft<=0)die('Out of time');
      lanes.forEach(function(L){L.items.forEach(function(it){it.x+=L.dir*L.speed*dt;
        if(L.dir>0&&it.x>s.W+30)it.x=-it.w-rand(20,90);
        if(L.dir<0&&it.x+it.w<-30)it.x=s.W+rand(20,90);});});
      if(state==='play'&&frog){var type=Logic.froggerRow(frog.row);
        var lane=lanes.filter(function(L){return L.row===frog.row;})[0];
        if(lane){var on=null;
          lane.items.forEach(function(it){if(frog.x>it.x+4&&frog.x<it.x+it.w-4)on=it;});
          if(type==='river'){if(on){frog.x+=lane.dir*lane.speed*dt;
              if(frog.x<8||frog.x>s.W-8)die('Swept away');}
            else die('Splash! No log there');}
          else if(type==='road'&&on)die('Squashed by traffic');}}}
    lanes.forEach(function(L){L.items.forEach(function(it){var y=L.row*CELL;
      if(L.type==='river'){rect(g,it.x,y+7,it.w,26,'#7a5230');
        rect(g,it.x+6,y+12,it.w-12,4,'#96683c');}
      else{rect(g,it.x,y+7,it.w,26,L.row%2?'#ff5d8f':'#4dc9ff');
        rect(g,it.x+it.w*0.25,y+12,it.w*0.42,11,'#dff4ff');
        circ(g,it.x+13,y+33,6,'#111');circ(g,it.x+it.w-13,y+33,6,'#111');}});});
    for(var c=0;c<COLS;c++)circ(g,c*CELL+20,20,11,'#39ff9a');
    if(frog){var fy=frog.row*CELL+20;circ(g,frog.x,fy,15,'#39ff9a');
      circ(g,frog.x-6,fy-9,5,'#fff');circ(g,frog.x+6,frog.x?fy-9:fy-9,5,'#fff');
      circ(g,frog.x-6,fy-9,2.4,'#111');circ(g,frog.x+6,fy-9,2.4,'#111');}
    txt(g,'Score '+score,10,s.H-14,14,'#e8f6ff','left');
    txt(g,'⏱ '+Math.max(0,Math.ceil(timeLeft))+'s · Lives '+Math.max(0,lives),s.W-10,s.H-14,14,'#ffd166','right');
    if(state!=='play')txt(g,state==='idle'?'Tap Start':'Tap to hop again',s.W/2,220,19,'#ffd166');});
  st(ctx,'Reach the top 5 times');sc(ctx,0);
  return{destroy:function(){s.bag.destroy();}};
};

/* ---------------- Crossy hopper: endless lanes -------------------------- */
M['crossy-hopper']=function(ctx){
  var s=shell(ctx,'Hop forward for points — swipe, arrows/WASD or the pad. Dodge cars, ride logs, do not fall behind!',360,440,'Endless hopper');
  var CELL=40,COLS=9,state='idle',player=null,cam=0,score=0,lanes={},hardRun=0,scroll=0;
  function lane(row){if(lanes[row])return lanes[row];
    var type=Logic.crossyLane(row,hardRun);hardRun=(type==='grass')?0:hardRun+1;
    var L={type:type,dir:row%2?1:-1,items:[],trees:[],
      speed:rand(55,115)*(ctx.reducedMotion?0.75:1),w:type==='river'?rand(95,130):rand(52,66)};
    if(type==='grass'&&row>1)for(var c=0;c<COLS;c++)if(Math.random()<0.16&&c!==4)L.trees.push(c);
    if(type!=='grass'){var gap=type==='river'?rand(75,115):rand(100,160);
      for(var x=rand(-90,0);x<s.W+170;x+=L.w+gap)L.items.push({x:x,w:L.w});}
    lanes[row]=L;return L;}
  function start(){lanes={};hardRun=0;player={x:4*CELL+20,row:0};cam=-2;score=0;scroll=0;
    state='play';for(var r=0;r<16;r++)lane(r);sc(ctx,0);st(ctx,'Hop forward!');}
  startBtn(s,start);
  function die(why){if(state!=='play')return;state='over';snd(ctx,150,0.3);
    st(ctx,why+' · score '+score+(ctx.best?' · best '+ctx.best:''));over(ctx,score);}
  function hop(dir){if(state!=='play')return;
    var nr=player.row,nx=player.x;
    if(dir==='up')nr++;else if(dir==='down')nr=Math.max(0,nr-1);
    else if(dir==='left')nx-=CELL;else if(dir==='right')nx+=CELL;else return;
    nx=clamp(nx,20,s.W-20);
    var col=Math.round((nx-20)/CELL);
    if(lane(nr).trees.indexOf(col)>=0){snd(ctx,200,0.05);return;}
    player.row=nr;player.x=nx;snd(ctx,540,0.04);
    if(nr>score){score=nr;sc(ctx,score);st(ctx,'Score '+score);}}
  LG.swipe(s.bag,s.cv.canvas,function(dir){if(state!=='play'){if(dir==='tap')start();}else hop(dir);});
  LG.keys(s.bag,{arrowup:function(){hop('up');},w:function(){hop('up');},
    arrowdown:function(){hop('down');},s:function(){hop('down');},
    arrowleft:function(){hop('left');},a:function(){hop('left');},
    arrowright:function(){hop('right');},d:function(){hop('right');},
    ' ':function(){if(state!=='play')start();else hop('up');}});
  ctx.root.appendChild(LG.dpad(function(dir){hop(dir.replace('-left','').replace('-right',''));}) );
  function rowY(row){return s.H-(row-cam)*CELL-CELL;}
  s.bag.raf(function(dt){var g=s.g;bg(g,s.W,s.H,'#1d3a24');
    if(state==='play'){scroll+=dt;cam+=dt*(0.10+Math.min(0.22,score*0.004))*(ctx.reducedMotion?0.6:1);
      if(player.row>cam+4)cam+=(player.row-(cam+4))*Math.min(1,dt*4);
      if(player.row<cam-1.2)die('Left behind!');
      var top=Math.ceil(cam)+13;
      for(var r=Math.max(0,Math.floor(cam)-2);r<top;r++)lane(r);
      Object.keys(lanes).forEach(function(key){var row=+key,L=lanes[row];
        if(row<cam-3){delete lanes[row];return;}
        L.items.forEach(function(it){it.x+=L.dir*L.speed*dt;
          if(L.dir>0&&it.x>s.W+30)it.x=-it.w-rand(20,90);
          if(L.dir<0&&it.x+it.w<-30)it.x=s.W+rand(20,90);});});
      if(state==='play'){var L=lane(player.row),on=null;
        L.items.forEach(function(it){if(player.x>it.x+4&&player.x<it.x+it.w-4)on=it;});
        if(L.type==='river'){if(on){player.x+=L.dir*L.speed*dt;
            if(player.x<6||player.x>s.W-6)die('Swept away');}
          else die('Splash!');}
        else if(L.type==='road'&&on)die('Squashed by traffic');}}
    var r0=Math.max(0,Math.floor(cam)-1),r1=Math.ceil(cam)+12;
    for(var row=r0;row<r1;row++){var y=rowY(row);if(y<-CELL||y>s.H)continue;
      var L2=lane(row);
      rect(g,0,y,s.W,CELL,L2.type==='river'?'#12456e':L2.type==='road'?'#232733':(row%2?'#1d3a24':'#22452b'));
      if(L2.type==='road'){g.fillStyle='#8a93a6';for(var x=6;x<s.W;x+=34)g.fillRect(x,y+19,18,3);}
      L2.trees.forEach(function(c){circ(g,c*CELL+20,y+18,15,'#14532d');
        rect(g,c*CELL+17,y+26,6,10,'#7a5230');});
      L2.items.forEach(function(it){
        if(L2.type==='river'){rect(g,it.x,y+7,it.w,26,'#7a5230');rect(g,it.x+6,y+12,it.w-12,4,'#96683c');}
        else{rect(g,it.x,y+7,it.w,26,row%2?'#ffb84d':'#4dc9ff');
          rect(g,it.x+it.w*0.25,y+12,it.w*0.42,11,'#dff4ff');}});}
    if(player){var py=rowY(player.row)+20;circ(g,player.x,py,15,'#ffe74d');
      circ(g,player.x+5,py-4,3,'#111');
      g.fillStyle='#ff8c42';g.beginPath();g.moveTo(player.x+13,py-2);
      g.lineTo(player.x+22,py+1);g.lineTo(player.x+13,py+5);g.fill();}
    txt(g,'Score '+score,10,20,17,'#ffffff','left');
    if(ctx.best)txt(g,'Best '+ctx.best,s.W-10,20,15,'#ffd166','right');
    if(state!=='play')txt(g,state==='idle'?'Tap Start':'Tap to hop again',s.W/2,220,19,'#ffd166');});
  st(ctx,'Endless — how far can you get?');sc(ctx,0);
  return{destroy:function(){s.bag.destroy();}};
};

/* ---------------- Doodle hopper: bouncing platforms --------------------- */
M['doodle-hopper']=function(ctx){
  var s=shell(ctx,'You bounce automatically — steer with ←/→, A/D, holding a screen half, or dragging. Climb as high as you can!',360,440,'Bouncing climber');
  var k=held(s.bag),state='idle',p=null,plats=[],cam=0,maxY=0,score=0,holdSide=0,dragX=null;
  function addPlat(y){var roll=Math.random();
    plats.push({x:rand(6,s.W-70),y:y,w:64,
      type:maxY>900&&roll<0.16?'break':(maxY>450&&roll<0.36?'move':'normal'),
      dir:pick([-1,1]),gone:false});}
  function start(){p={x:180,y:60,vy:Logic.doodleBounce()};cam=0;maxY=0;score=0;plats=[];
    plats.push({x:148,y:20,w:64,type:'normal',dir:1,gone:false});
    for(var y=95;y<700;y+=rand(58,82))addPlat(y);
    state='play';sc(ctx,0);st(ctx,'Climb!');}
  startBtn(s,start);
  s.bag.on(s.cv.canvas,'pointerdown',function(e){if(state!=='play'){start();return;}
    var pos=LG.pos(s.cv.canvas,e);dragX=pos.x;holdSide=pos.x<s.W/2?-1:1;});
  s.bag.on(s.cv.canvas,'pointermove',function(e){if(dragX!=null)dragX=LG.pos(s.cv.canvas,e).x;});
  function release(){holdSide=0;dragX=null;}
  s.bag.on(s.cv.canvas,'pointerup',release);s.bag.on(s.cv.canvas,'pointercancel',release);
  LG.keys(s.bag,{' ':function(){if(state!=='play')start();}});
  s.bag.raf(function(dt){var g=s.g;bg(g,s.W,s.H,'#10233f');
    for(var i=0;i<26;i++)circ(g,(i*83)%s.W,(i*47+Math.floor(cam/3))%s.H,2,'#33507a');
    if(state==='play'&&p){var vx=0;
      if(k.arrowleft||k.a)vx-=290;if(k.arrowright||k.d)vx+=290;
      if(holdSide)vx+=holdSide*290;
      if(dragX!=null&&!holdSide)vx=clamp((dragX-p.x)*8,-320,320);
      p.x+=vx*dt;if(p.x<-16)p.x=s.W+16;if(p.x>s.W+16)p.x=-16;
      var prevY=p.y;p.vy-=980*dt;p.y+=p.vy*dt;
      plats.forEach(function(pl){if(pl.type==='move'&&!pl.gone){
        pl.x+=pl.dir*55*dt;if(pl.x<4||pl.x+pl.w>s.W-4)pl.dir*=-1;}});
      if(p.vy<0)for(var j=0;j<plats.length;j++){var pl2=plats[j];
        if(pl2.gone)continue;
        if(prevY>=pl2.y&&p.y<=pl2.y+8&&p.x>pl2.x-12&&p.x<pl2.x+pl2.w+12){
          if(pl2.type==='break'){pl2.gone=true;snd(ctx,220,0.08);}
          else{p.y=pl2.y;p.vy=Logic.doodleBounce();snd(ctx,620,0.05);}
          break;}}
      if(p.y>maxY){maxY=p.y;var ns=Math.floor(maxY/10);
        if(ns!==score){score=ns;sc(ctx,score);st(ctx,'Height '+score+'m');}}
      if(p.y-cam>s.H*0.55)cam=p.y-s.H*0.55;
      var top=cam+s.H+80,highest=plats.length?plats[plats.length-1].y:cam;
      while(highest<top){highest+=rand(58,86)-Math.min(18,maxY/220);addPlat(highest);}
      plats=plats.filter(function(pl3){return pl3.y>cam-40;});
      if(p.y<cam-24){state='over';snd(ctx,140,0.3);
        st(ctx,'You fell · height '+score+'m'+(ctx.best?' · best '+ctx.best:''));over(ctx,score);}}
    plats.forEach(function(pl){if(pl.gone)return;var y=s.H-(pl.y-cam);
      rect(g,pl.x,y,pl.w,10,pl.type==='break'?'#b07a45':pl.type==='move'?'#4dc9ff':'#39ff9a');
      rect(g,pl.x,y,pl.w,3,'rgba(255,255,255,0.55)');});
    if(p){var py=s.H-(p.y-cam);circ(g,p.x,py-16,17,'#ffe74d');
      circ(g,p.x-6,py-20,3.4,'#111');circ(g,p.x+6,py-20,3.4,'#111');
      g.strokeStyle='#111';g.lineWidth=2;g.beginPath();g.arc(p.x,py-13,7,0.3,2.8);g.stroke();
      rect(g,p.x-14,py-4,10,5,'#ff8c42');rect(g,p.x+4,py-4,10,5,'#ff8c42');}
    txt(g,score+'m',10,20,18,'#ffffff','left');
    if(ctx.best)txt(g,'Best '+ctx.best+'m',s.W-10,20,15,'#ffd166','right');
    if(state!=='play')txt(g,state==='idle'?'Tap Start':'Tap to bounce again',s.W/2,220,19,'#ffd166');});
  st(ctx,'How high can you bounce?');sc(ctx,0);
  return{destroy:function(){s.bag.destroy();}};
};

/* ---------------- Cave flyer: hold to rise ------------------------------ */
M['cave-flyer']=function(ctx){
  var s=shell(ctx,'Hold Space, press the screen, or hold the button to rise; let go to sink. Thread the cave as far as you can!',360,440,'Cave flyer');
  var k=held(s.bag),state='idle',y=220,vy=0,dist=0,score=0,cols=[],hold=0,offset=0;
  var STEP=24;
  function newCol(x,prev){var gap=Logic.caveGap(dist),centre=prev?prev.centre:220;
    centre=clamp(centre+rand(-46,46),gap/2+26,s.H-gap/2-26);
    return{x:x,centre:centre,gap:gap};}
  function start(){y=220;vy=0;dist=0;score=0;offset=0;cols=[];
    for(var x=0;x<s.W+STEP*2;x+=STEP)cols.push(newCol(x,cols[cols.length-1]));
    state='play';sc(ctx,0);st(ctx,'Fly!');}
  startBtn(s,start);
  holdBtn(s,'▲ Hold to rise',function(){hold=1;if(state!=='play')start();},function(){hold=0;});
  s.bag.on(s.cv.canvas,'pointerdown',function(e){e.preventDefault();
    if(state!=='play')start();else hold=1;});
  s.bag.on(s.cv.canvas,'pointerup',function(){hold=0;});
  s.bag.on(s.cv.canvas,'pointercancel',function(){hold=0;});
  LG.keys(s.bag,{' ':function(){if(state!=='play')start();}});
  s.bag.raf(function(dt){var g=s.g;bg(g,s.W,s.H,'#0b1626');
    if(state==='play'){var speed=(ctx.reducedMotion?115:150)+Math.min(90,dist*0.03);
      dist+=speed*dt/12;var ns=Math.floor(dist);
      if(ns!==score){score=ns;sc(ctx,score);st(ctx,score+'m into the cave');}
      vy+=((k[' ']||hold)?-980:760)*dt;vy=clamp(vy,-300,320);y+=vy*dt;
      offset+=speed*dt;
      cols.forEach(function(c){c.x-=speed*dt;});
      while(cols.length&&cols[0].x<-STEP)cols.shift();
      while(cols.length&&cols[cols.length-1].x<s.W+STEP)
        cols.push(newCol(cols[cols.length-1].x+STEP,cols[cols.length-1]));
      var here=cols.filter(function(c){return Math.abs(c.x-84)<STEP;})[0];
      if(here&&(y-13<here.centre-here.gap/2||y+13>here.centre+here.gap/2)){
        state='over';snd(ctx,130,0.3);
        st(ctx,'Crashed at '+score+'m'+(ctx.best?' · best '+ctx.best:''));over(ctx,score);}}
    g.fillStyle='#3d2c4e';g.beginPath();g.moveTo(0,0);
    cols.forEach(function(c){g.lineTo(c.x,c.centre-c.gap/2);});
    g.lineTo(s.W,0);g.closePath();g.fill();
    g.beginPath();g.moveTo(0,s.H);
    cols.forEach(function(c){g.lineTo(c.x,c.centre+c.gap/2);});
    g.lineTo(s.W,s.H);g.closePath();g.fill();
    g.strokeStyle='#ff5d8f';g.lineWidth=2;g.beginPath();
    cols.forEach(function(c,i){var yy=c.centre-c.gap/2;
      if(i===0)g.moveTo(c.x,yy);else g.lineTo(c.x,yy);});g.stroke();
    g.beginPath();cols.forEach(function(c,i){var yy=c.centre+c.gap/2;
      if(i===0)g.moveTo(c.x,yy);else g.lineTo(c.x,yy);});g.stroke();
    /* little original helicopter */
    g.save();g.translate(84,y);g.rotate(clamp(vy/900,-0.3,0.35));
    g.fillStyle='#ffd166';g.beginPath();g.ellipse(0,0,22,13,0,0,7);g.fill();
    rect(g,8,-8,13,10,'#4dc9ff');rect(g,-38,-3,20,5,'#ffd166');
    circ(g,-40,0,6,'#ff5d8f');rect(g,-24,-19,48,3,'#e8f6ff');
    rect(g,-2,-16,4,6,'#e8f6ff');rect(g,-14,15,28,3,'#e8f6ff');g.restore();
    txt(g,score+'m',10,20,18,'#ffffff','left');
    if(ctx.best)txt(g,'Best '+ctx.best+'m',s.W-10,20,15,'#ffd166','right');
    if(state!=='play')txt(g,state==='idle'?'Tap Start':'Tap to fly again',s.W/2,60,19,'#ffd166');});
  st(ctx,'Thread the cave');sc(ctx,0);
  return{destroy:function(){s.bag.destroy();}};
};

/* ---------------- Formation shooter: diving attackers, waves ------------ */
M['galaga-shooter']=function(ctx){
  var s=shell(ctx,'Move ←/→ or A/D, drag, or buttons; Space / Fire shoots. Diamond drones dive at you — clear 3 waves. 3 lives.',360,440,'Formation shooter');
  var k=held(s.bag),touch={l:0,r:0,f:0},state='idle',px=180,foes=[],shots=[],eshots=[];
  var score=0,lives=3,wave=1,t=0,cool=0,diveTimer=2,invuln=0,dragX=null;
  var COLS=6,ROWS=5,COLOUR=['#ff5d8f','#ffb84d','#ffe74d','#39ff9a','#4dc9ff'];
  function slot(f){var p=Logic.formationPos(f.i,COLS);
    return{x:52+p.c*51+Math.sin(t*1.4)*16,y:56+p.r*38+Math.cos(t*1.1+p.c)*4};}
  function spawnWave(){foes=[];eshots=[];
    for(var i=0;i<COLS*ROWS;i++)foes.push({i:i,alive:true,mode:'form',x:0,y:0,dt2:0,sx:0,sy:0});
    foes.forEach(function(f){var p=slot(f);f.x=p.x;f.y=p.y;});
    diveTimer=2.2;st(ctx,'Wave '+wave+' · lives '+lives);}
  function start(){score=0;lives=3;wave=1;px=180;shots=[];state='play';invuln=1;
    spawnWave();sc(ctx,0);}
  startBtn(s,start);
  holdBtn(s,'◀',function(){touch.l=1;},function(){touch.l=0;});
  holdBtn(s,'▶',function(){touch.r=1;},function(){touch.r=0;});
  holdBtn(s,'● Fire',function(){touch.f=1;},function(){touch.f=0;});
  s.bag.on(s.cv.canvas,'pointerdown',function(e){if(state!=='play'){start();return;}
    dragX=LG.pos(s.cv.canvas,e).x;});
  s.bag.on(s.cv.canvas,'pointermove',function(e){if(dragX!=null)dragX=LG.pos(s.cv.canvas,e).x;});
  s.bag.on(s.cv.canvas,'pointerup',function(){dragX=null;});
  LG.keys(s.bag,{' ':function(){if(state!=='play')start();}});
  function hurt(){lives--;snd(ctx,140,0.3);eshots=[];
    if(lives<=0){state='over';st(ctx,'Ship lost · score '+score);over(ctx,score);}
    else{invuln=2;px=180;st(ctx,'Wave '+wave+' · lives '+lives);}}
  s.bag.raf(function(dt){var g=s.g;bg(g,s.W,s.H,'#05070f');t+=dt;
    for(var i=0;i<44;i++)rect(g,(i*89)%s.W,(i*53+Math.floor(t*22))%s.H,2,2,'#33507a');
    if(state==='play'){cool-=dt;invuln-=dt;
      if(k.arrowleft||k.a||touch.l)px-=300*dt;
      if(k.arrowright||k.d||touch.r)px+=300*dt;
      if(dragX!=null)px+=(dragX-px)*Math.min(1,dt*14);
      px=clamp(px,20,s.W-20);
      if((k[' ']||touch.f||dragX!=null)&&cool<=0){cool=0.24;snd(ctx,920,0.04);
        shots.push({x:px,y:s.H-52,vy:-430});}
      shots=shots.filter(function(sh){sh.y+=sh.vy*dt;return sh.y>-12;});
      eshots=eshots.filter(function(sh){sh.x+=sh.vx*dt;sh.y+=sh.vy*dt;
        return sh.y<s.H+12&&sh.x>-12&&sh.x<s.W+12;});
      diveTimer-=dt;
      if(diveTimer<=0){diveTimer=Math.max(0.9,2.4-wave*0.45)*(ctx.reducedMotion?1.4:1);
        var ready=foes.filter(function(f){return f.alive&&f.mode==='form';});
        if(ready.length){var d=pick(ready);d.mode='dive';d.dt2=0;d.sx=d.x;d.sy=d.y;
          d.tx=px;snd(ctx,480,0.1);}}
      foes.forEach(function(f){if(!f.alive)return;
        if(f.mode==='form'){var p=slot(f);f.x=p.x;f.y=p.y;
          if(Math.random()<dt*0.05*wave)eshots.push({x:f.x,y:f.y+12,vx:0,vy:185+wave*22});}
        else{f.dt2+=dt*(0.42+wave*0.05);
          f.y=f.sy+f.dt2*(s.H+70);
          f.x=f.sx+(f.tx-f.sx)*Math.min(1,f.dt2*1.25)+Math.sin(f.dt2*11)*34;
          if(Math.random()<dt*0.7)eshots.push({x:f.x,y:f.y+12,
            vx:clamp((px-f.x)*0.7,-90,90),vy:205});
          if(f.y>s.H+34){f.mode='form';var p2=slot(f);f.x=p2.x;f.y=-24;}}});
      for(var si=shots.length-1;si>=0;si--)for(var fi=0;fi<foes.length;fi++){
        var f2=foes[fi];if(!f2.alive)continue;
        if(Math.abs(shots[si].x-f2.x)<17&&Math.abs(shots[si].y-f2.y)<15){
          shots.splice(si,1);f2.alive=false;
          score+=(f2.mode==='dive'?150:100)-Logic.formationPos(f2.i,COLS).r*10;
          sc(ctx,score);snd(ctx,660,0.06);break;}}
      if(state==='play'&&foes.every(function(f){return !f.alive;})){
        if(wave>=3){state='over';st(ctx,'Skies cleared! Score '+score);win(ctx,score);}
        else{wave++;spawnWave();}}
      if(state==='play'&&invuln<=0){
        var hit=eshots.some(function(sh){return d2(sh.x,sh.y,px,s.H-38)<15*15;})||
          foes.some(function(f){return f.alive&&d2(f.x,f.y,px,s.H-38)<26*26;});
        if(hit)hurt();}}
    foes.forEach(function(f){if(!f.alive)return;
      var col=COLOUR[Logic.formationPos(f.i,COLS).r];
      g.save();g.translate(f.x,f.y);
      if(f.mode==='dive')g.rotate(Math.sin(t*9+f.i)*0.35);
      g.fillStyle=col;g.beginPath();g.moveTo(0,-14);g.lineTo(13,0);
      g.lineTo(0,14);g.lineTo(-13,0);g.closePath();g.fill();
      circ(g,0,0,4.5,'#0a0f1e');g.restore();});
    shots.forEach(function(sh){rect(g,sh.x-2,sh.y-8,4,12,'#ffe74d');});
    eshots.forEach(function(sh){circ(g,sh.x,sh.y,4,'#ff5d8f');});
    if(state==='play'&&!(invuln>0&&Math.floor(invuln*8)%2===0)){
      g.save();g.translate(px,s.H-38);g.fillStyle='#39ff9a';
      g.beginPath();g.moveTo(0,-18);g.lineTo(16,13);g.lineTo(5,8);
      g.lineTo(-5,8);g.lineTo(-16,13);g.closePath();g.fill();
      circ(g,0,-4,4,'#dff4ff');g.restore();}
    txt(g,'Score '+score,10,20,15,'#e8f6ff','left');
    txt(g,'Wave '+wave+' · Lives '+Math.max(0,lives),s.W-10,20,15,'#e8f6ff','right');
    if(state!=='play')txt(g,state==='idle'?'Tap Start':'Tap to fly again',s.W/2,380,18,'#ffd166');});
  st(ctx,'Clear 3 waves');sc(ctx,0);
  return{destroy:function(){s.bag.destroy();}};
};

/* ---------------- Missile defense: intercept blasts, cities, waves ------ */
M['missile-defense']=function(ctx){
  var s=shell(ctx,'Tap/click the sky (or aim with arrows + Space) to burst interceptors. Protect 6 cities through 5 waves.',360,440,'Missile defense');
  var k=held(s.bag),state='idle',cities=[],incoming=[],rockets=[],blasts=[];
  var score=0,wave=1,toSpawn=0,spawnTimer=0,ammo=0,aim={x:180,y:180};
  var BASES=[34,180,326];
  function startWave(){toSpawn=8+wave*4;spawnTimer=0.6;ammo=14+wave*3;
    st(ctx,'Wave '+wave+' · ammo '+ammo+' · cities '+cities.filter(Boolean).length);}
  function start(){score=0;wave=1;cities=[1,1,1,1,1,1];incoming=[];rockets=[];blasts=[];
    state='play';startWave();sc(ctx,0);}
  startBtn(s,start);
  function fire(tx,ty){if(state!=='play')return;ty=Math.min(ty,s.H-70);
    if(ammo<=0){snd(ctx,180,0.08);st(ctx,'Out of ammo!');return;}
    var base=BASES.reduce(function(a,b){return Math.abs(b-tx)<Math.abs(a-tx)?b:a;});
    ammo--;snd(ctx,540,0.06);
    rockets.push({x:base,y:s.H-46,tx:tx,ty:ty,sx:base,sy:s.H-46,t:0,
      dur:Math.max(0.22,Math.sqrt(d2(base,s.H-46,tx,ty))/560)});
    st(ctx,'Wave '+wave+' · ammo '+ammo+' · cities '+cities.filter(Boolean).length);}
  s.bag.on(s.cv.canvas,'pointerdown',function(e){if(state!=='play'){start();return;}
    var p=LG.pos(s.cv.canvas,e);aim=p;fire(p.x,p.y);});
  s.bag.on(s.cv.canvas,'pointermove',function(e){aim=LG.pos(s.cv.canvas,e);});
  LG.keys(s.bag,{' ':function(){if(state!=='play')start();else fire(aim.x,aim.y);}});
  function spawn(){var sx=rand(10,s.W-10),targets=[];
    cities.forEach(function(alive,i){if(alive)targets.push(52+i*52);});
    BASES.forEach(function(b){targets.push(b);});
    var tx=targets.length?pick(targets):rand(20,s.W-20);
    var sp=(ctx.reducedMotion?52:72)+wave*11+rand(0,26);
    var dx=tx-sx,dy=(s.H-42)-(-8),len=Math.sqrt(dx*dx+dy*dy);
    incoming.push({x:sx,y:-8,sx:sx,sy:-8,vx:dx/len*sp,vy:dy/len*sp,tx:tx,
      split:wave>=2&&Math.random()<0.22,splitY:rand(90,170)});}
  function endWave(){var alive=cities.filter(Boolean).length;
    score+=Logic.missileBonus(alive);sc(ctx,score);
    if(alive===0){state='over';st(ctx,'All cities lost · score '+score);over(ctx,score);return;}
    if(wave>=5){state='over';st(ctx,'Cities saved! Score '+score);win(ctx,score);return;}
    wave++;snd(ctx,880,0.15);startWave();}
  s.bag.raf(function(dt){var g=s.g;bg(g,s.W,s.H,'#0a1230');
    for(var i=0;i<36;i++)rect(g,(i*71)%s.W,(i*43)%300,2,2,'#33507a');
    if(state==='play'){var sp=300*dt;
      if(k.arrowleft)aim.x-=sp;if(k.arrowright)aim.x+=sp;
      if(k.arrowup)aim.y-=sp;if(k.arrowdown)aim.y+=sp;
      aim.x=clamp(aim.x,6,s.W-6);aim.y=clamp(aim.y,10,s.H-70);
      if(toSpawn>0){spawnTimer-=dt;
        if(spawnTimer<=0){spawn();toSpawn--;spawnTimer=Math.max(0.35,1.15-wave*0.13);}}
      rockets=rockets.filter(function(r){r.t+=dt/r.dur;
        r.x=r.sx+(r.tx-r.sx)*r.t;r.y=r.sy+(r.ty-r.sy)*r.t;
        if(r.t>=1){blasts.push({x:r.tx,y:r.ty,r:4,max:44,grow:130});return false;}
        return true;});
      blasts=blasts.filter(function(b){b.r+=b.grow*dt;
        if(b.r>=b.max){b.grow=-95;b.r=b.max;}
        return b.r>2;});
      var chained=[];
      incoming=incoming.filter(function(m){m.x+=m.vx*dt;m.y+=m.vy*dt;
        if(m.split&&m.y>m.splitY){m.split=false;
          chained.push({x:m.x,y:m.y,sx:m.x,sy:m.y,vx:m.vx+rand(-42,42),
            vy:Math.abs(m.vy)*1.05,tx:m.tx,split:false,splitY:999});}
        for(var bi=0;bi<blasts.length;bi++)
          if(Logic.blastHit(Math.sqrt(d2(m.x,m.y,blasts[bi].x,blasts[bi].y)),blasts[bi].r)){
            score+=25;sc(ctx,score);snd(ctx,760,0.05);
            blasts.push({x:m.x,y:m.y,r:4,max:34,grow:130});return false;}
        if(m.y>=s.H-42){blasts.push({x:m.x,y:s.H-46,r:6,max:40,grow:150});
          snd(ctx,110,0.25);
          cities.forEach(function(alive,ci){if(alive&&Math.abs(52+ci*52-m.x)<30)cities[ci]=0;});
          st(ctx,'Hit! Cities left '+cities.filter(Boolean).length);
          return false;}
        return true;});
      incoming=incoming.concat(chained);
      if(state==='play'&&toSpawn===0&&incoming.length===0&&rockets.length===0)endWave();}
    rect(g,0,s.H-42,s.W,42,'#274b2e');
    cities.forEach(function(alive,i){var x=52+i*52;
      if(alive){rect(g,x-16,s.H-66,32,24,'#4dc9ff');rect(g,x-10,s.H-78,20,12,'#dff4ff');
        rect(g,x-4,s.H-56,8,14,'#0a1230');}
      else{rect(g,x-16,s.H-50,32,8,'#555');}});
    BASES.forEach(function(b){g.fillStyle='#ffd166';g.beginPath();
      g.moveTo(b-17,s.H-42);g.lineTo(b,s.H-66);g.lineTo(b+17,s.H-42);g.fill();});
    incoming.forEach(function(m){g.strokeStyle='#ff5d8f';g.lineWidth=2;
      g.beginPath();g.moveTo(m.sx,m.sy);g.lineTo(m.x,m.y);g.stroke();
      circ(g,m.x,m.y,3.5,'#ffffff');});
    rockets.forEach(function(r){g.strokeStyle='#39ff9a';g.lineWidth=2;
      g.beginPath();g.moveTo(r.sx,r.sy);g.lineTo(r.x,r.y);g.stroke();
      circ(g,r.x,r.y,3,'#ffffff');});
    blasts.forEach(function(b){g.globalAlpha=0.75;circ(g,b.x,b.y,b.r,'#ffb84d');
      circ(g,b.x,b.y,b.r*0.55,'#ffe74d');g.globalAlpha=1;});
    g.strokeStyle='#e8f6ff';g.lineWidth=1.5;g.beginPath();
    g.arc(aim.x,aim.y,10,0,7);g.moveTo(aim.x-15,aim.y);g.lineTo(aim.x+15,aim.y);
    g.moveTo(aim.x,aim.y-15);g.lineTo(aim.x,aim.y+15);g.stroke();
    txt(g,'Score '+score,10,20,15,'#e8f6ff','left');
    txt(g,'Wave '+wave+' · Ammo '+ammo,s.W-10,20,15,'#e8f6ff','right');
    if(state!=='play')txt(g,state==='idle'?'Tap Start':'Tap to defend again',s.W/2,200,18,'#ffd166');});
  st(ctx,'Protect the cities');sc(ctx,0);
  return{destroy:function(){s.bag.destroy();}};
};

/* ---------------- Whack-a-mole: timed, golden mole ---------------------- */
M['whack-a-mole']=function(ctx){
  var bag=LG.bag();ctx.root.appendChild(LG.note(
    'Tap the mole when it pops up (keys 1–9 work too). Golden mole ★ = 5 points. 30 seconds — score 25 to win!'));
  var state='idle',score=0,timeLeft=30,mole=-1,golden=false,token=0;
  var board=LG.board(ctx.root,3,3,function(x,y){whack(y*3+x);});
  board.cells.forEach(function(c,i){c.style.minHeight='76px';c.style.fontSize='40px';
    c.textContent='🕳';c.setAttribute('aria-label','Hole '+(i+1));});
  var bar=LG.row();ctx.root.appendChild(bar);
  var startB=LG.btn('▶ Start',function(){start();startB.textContent='↻ Restart';});
  bar.appendChild(startB);
  function paint(){board.cells.forEach(function(c,i){
    if(i===mole){c.textContent=golden?'★':'🐹';c.style.background=golden?'#ffd166':'#8a5a33';}
    else{c.textContent='🕳';c.style.background='';}});}
  function pop(){if(state!=='play')return;
    mole=randi(0,8);golden=Math.random()<0.14;paint();
    var my=++token;
    bag.after(ctx.reducedMotion?1050:rand(620,900),function(){
      if(my===token&&state==='play'){mole=-1;paint();bag.after(rand(120,380),pop);}});}
  function start(){score=0;timeLeft=30;state='play';mole=-1;token++;
    sc(ctx,0);st(ctx,'30s · score 0');paint();bag.after(350,pop);}
  function whack(i){if(state!=='play')return;
    if(i===mole){score+=Logic.whackPoints(golden);snd(ctx,golden?1180:760,0.08);
      mole=-1;token++;paint();bag.after(rand(90,260),pop);}
    else{score=Math.max(0,score-1);snd(ctx,200,0.06);}
    sc(ctx,score);st(ctx,Math.ceil(timeLeft)+'s · score '+score);}
  var keyMap={};for(var n=1;n<=9;n++)(function(n){keyMap[String(n)]=function(){whack(n-1);};})(n);
  keyMap[' ']=function(){if(state!=='play')start();};
  LG.keys(bag,keyMap);
  bag.every(200,function(){if(state!=='play')return;timeLeft-=0.2;
    if(timeLeft<=0){state='over';mole=-1;token++;paint();
      if(score>=25){st(ctx,'Time! Score '+score+' — you win!');win(ctx,score);}
      else{st(ctx,'Time! Score '+score+' — need 25');over(ctx,score);}}
    else st(ctx,Math.ceil(timeLeft)+'s · score '+score);});
  paint();st(ctx,'30 seconds, score 25 to win');sc(ctx,0);
  return{destroy:function(){bag.destroy();}};
};

/* ---------------- Reflex tapper: wait for green ------------------------- */
M['reflex-tapper']=function(ctx){
  var bag=LG.bag();ctx.root.appendChild(LG.note(
    'Wait for green, then tap (or press Space) as fast as you can. Tapping early fails the round. 5 rounds.'));
  var state='idle',round=0,results=[],token=0,greenAt=0;
  var pad=LG.btn('Tap Start',null,'g-reflex');
  pad.style.display='block';pad.style.width='100%';pad.style.minHeight='230px';
  pad.style.fontSize='26px';pad.style.fontWeight='bold';
  ctx.root.appendChild(pad);
  var bar=LG.row();ctx.root.appendChild(bar);
  var startB=LG.btn('▶ Start',function(){start();startB.textContent='↻ Restart';});
  bar.appendChild(startB);
  function show(text,colour){pad.textContent=text;pad.style.background=colour;pad.style.color='#0a0f1e';}
  function nextRound(){round++;state='waiting';var my=++token;
    show('Round '+round+' of 5 — wait for green…','#ffb84d');
    st(ctx,'Round '+round+' of 5'+(results.length?' · last '+results[results.length-1]+'ms':''));
    bag.after(rand(1200,4000),function(){if(my!==token||state!=='waiting')return;
      state='green';greenAt=performance.now();show('TAP!','#39ff9a');snd(ctx,880,0.06);});}
  function finish(){state='over';var ok=results.filter(function(r){return r!=null;});
    var avg=ok.length?Math.round(ok.reduce(function(a,b){return a+b;},0)/ok.length):999;
    var bestMs=ok.length?Math.min.apply(null,ok):0;
    var points=clamp(1000-avg,0,1000);sc(ctx,points);
    var msg='Average '+avg+'ms ('+Logic.reflexGrade(avg)+') · best '+bestMs+'ms · '+ok.length+'/5 clean';
    st(ctx,msg);show(msg+'\nTap to retry',avg<350&&ok.length>=3?'#39ff9a':'#ff8fa3');
    if(avg<350&&ok.length>=3)win(ctx,points);else over(ctx,points);}
  function start(){round=0;results=[];token++;sc(ctx,0);nextRound();}
  function tap(){if(state==='idle'||state==='over'){start();return;}
    if(state==='waiting'){token++;results.push(null);snd(ctx,180,0.15);
      show('Too soon! Round failed.','#ff5d8f');state='between';
      bag.after(900,function(){if(round>=5)finish();else nextRound();});return;}
    if(state==='green'){var ms=Math.round(performance.now()-greenAt);
      results.push(ms);snd(ctx,1040,0.08);state='between';
      show(ms+'ms — '+Logic.reflexGrade(ms),'#4dc9ff');
      st(ctx,'Round '+round+': '+ms+'ms');
      bag.after(900,function(){if(round>=5)finish();else nextRound();});}}
  bag.on(pad,'click',tap);
  LG.keys(bag,{' ':function(e){e.preventDefault();tap();}});
  show('Tap Start','#4dc9ff');st(ctx,'5 rounds · average under 350ms wins');sc(ctx,0);
  return{destroy:function(){bag.destroy();}};
};

/* ---------------- Tank duel: 2P turn-based angle/power/terrain ---------- */
M['tank-duel']=function(ctx){
  var s=shell(ctx,'Two players, taking turns. Set angle + power (sliders, or A/D + W/S, arrows too), then Fire. Wind matters! First to flatten the other tank wins.',360,360,'Tank duel hills');
  var state='idle',ground=[],tanks=[],turn=0,wind=0,shellP=null,boom=null;
  var angle=[45,45],power=[55,55];
  function groundY(x){var i=clamp(Math.round(x/6),0,ground.length-1);return ground[i];}
  function makeGround(){ground=[];var y=rand(240,290);
    for(var x=0;x<=s.W;x+=6){y=clamp(y+rand(-13,13),190,320);ground.push(y);}
    for(var pass=0;pass<3;pass++)for(var i=1;i<ground.length-1;i++)
      ground[i]=(ground[i-1]+ground[i]*2+ground[i+1])/4;}
  function slider(label,min,max,val,fn){var wrap=LG.h('label','g-slider',label+' ');
    var input=LG.h('input');input.type='range';input.min=min;input.max=max;input.value=val;
    var out=LG.h('span',null,String(val));wrap.appendChild(input);wrap.appendChild(out);
    s.bag.on(input,'input',function(){out.textContent=input.value;fn(+input.value);});
    return{wrap:wrap,input:input,out:out};}
  var angS=slider('Angle',5,85,45,function(v){angle[turn]=v;});
  var powS=slider('Power',10,100,55,function(v){power[turn]=v;});
  var fireB=LG.btn('🔥 Fire',function(){fire();});
  function syncSliders(){angS.input.value=angle[turn];angS.out.textContent=angle[turn];
    powS.input.value=power[turn];powS.out.textContent=power[turn];}
  function status(){st(ctx,'Player '+(turn+1)+' to fire · wind '+(wind===0?'calm':(wind>0?'→ ':'← ')+Math.abs(wind))+
    ' · HP '+Math.max(0,Math.round(tanks[0].hp))+' vs '+Math.max(0,Math.round(tanks[1].hp)));}
  function start(){makeGround();
    tanks=[{x:44,hp:100},{x:s.W-44,hp:100}];turn=0;shellP=null;boom=null;
    angle=[45,45];power=[55,55];wind=randi(-6,6);state='play';
    syncSliders();sc(ctx,0);status();}
  startBtn(s,start);s.bar.appendChild(angS.wrap);s.bar.appendChild(powS.wrap);s.bar.appendChild(fireB);
  function fire(){if(state!=='play'||shellP)return;
    var dir=turn===0?1:-1,v=Logic.tankVelocity(angle[turn],power[turn],dir);
    var tx=tanks[turn].x,ty=groundY(tx)-16;
    shellP={x:tx+dir*16,y:ty-8,vx:v.vx,vy:v.vy};snd(ctx,320,0.14);}
  function explode(x,y){boom={x:x,y:y,r:6,t:0.45};snd(ctx,100,0.3);
    for(var gx=0;gx<=s.W;gx+=6){var d=Math.abs(gx-x);
      if(d<38)ground[Math.round(gx/6)]=Math.min(s.H-8,ground[Math.round(gx/6)]+(38-d)*0.55);}
    tanks.forEach(function(tk,i){var d=Math.sqrt(d2(x,y,tk.x,groundY(tk.x)-10));
      if(d<58)tk.hp-=Math.round((58-d)*1.15);});
    sc(ctx,Math.max(0,Math.round(tanks[0].hp)));
    if(tanks[0].hp<=0||tanks[1].hp<=0){state='over';
      var winner=tanks[0].hp>tanks[1].hp?1:2;
      st(ctx,'Player '+winner+' wins the duel!');win(ctx,Math.max(0,Math.round(tanks[winner-1].hp)));}
    else{turn=1-turn;wind=randi(-6,6);syncSliders();status();}}
  function nudge(da,dp){if(state!=='play')return;
    angle[turn]=clamp(angle[turn]+da,5,85);power[turn]=clamp(power[turn]+dp,10,100);syncSliders();}
  LG.keys(s.bag,{a:function(){nudge(2,0);},d:function(){nudge(-2,0);},
    arrowleft:function(){nudge(turn===0?2:-2,0);},arrowright:function(){nudge(turn===0?-2:2,0);},
    w:function(){nudge(0,2);},s:function(){nudge(0,-2);},
    arrowup:function(){nudge(0,2);},arrowdown:function(){nudge(0,-2);},
    ' ':function(){if(state!=='play')start();else fire();},
    enter:function(){fire();}});
  s.bag.on(s.cv.canvas,'pointerdown',function(){if(state!=='play')start();});
  s.bag.raf(function(dt){var g=s.g;bg(g,s.W,s.H,'#16294d');
    circ(g,318,44,20,'#ffe74d');
    if(ground.length){g.fillStyle='#2e5d3a';g.beginPath();g.moveTo(0,s.H);
      ground.forEach(function(y,i){g.lineTo(i*6,y);});
      g.lineTo(s.W,s.H);g.closePath();g.fill();}
    if(state==='play'&&shellP){shellP.vy+=340*dt;shellP.vx+=wind*7*dt;
      shellP.x+=shellP.vx*dt;shellP.y+=shellP.vy*dt;
      var hitTank=tanks.some(function(tk){return d2(shellP.x,shellP.y,tk.x,groundY(tk.x)-10)<20*20;});
      if(hitTank||shellP.y>=groundY(clamp(shellP.x,0,s.W))){
        var ex=clamp(shellP.x,4,s.W-4),ey=Math.min(shellP.y,s.H-6);shellP=null;explode(ex,ey);}
      else if(shellP.x<-30||shellP.x>s.W+30||shellP.y>s.H+40){
        shellP=null;st(ctx,'Missed!');turn=1-turn;wind=randi(-6,6);syncSliders();status();}}
    if(boom){boom.r+=130*dt;boom.t-=dt;g.globalAlpha=0.8;
      circ(g,boom.x,boom.y,boom.r,'#ffb84d');circ(g,boom.x,boom.y,boom.r*0.55,'#ffe74d');
      g.globalAlpha=1;if(boom.t<=0)boom=null;}
    if(shellP)circ(g,shellP.x,shellP.y,4.5,'#ffffff');
    tanks.forEach(function(tk,i){var y=groundY(tk.x),dir=i===0?1:-1;
      var col=i===0?'#39ff9a':'#ff5d8f';
      if(state==='play'&&turn===i&&!shellP){var a=angle[i]*Math.PI/180;
        g.strokeStyle='rgba(255,255,255,0.75)';g.setLineDash([3,6]);g.beginPath();
        g.moveTo(tk.x,y-16);g.lineTo(tk.x+Math.cos(a)*dir*46,y-16-Math.sin(a)*46);
        g.stroke();g.setLineDash([]);}
      rect(g,tk.x-17,y-13,34,11,col);circ(g,tk.x,y-15,9,col);
      var ba=angle[i]*Math.PI/180;g.strokeStyle=col;g.lineWidth=5;g.beginPath();
      g.moveTo(tk.x,y-16);g.lineTo(tk.x+Math.cos(ba)*dir*22,y-16-Math.sin(ba)*22);g.stroke();
      circ(g,tk.x-10,y-2,5,'#222');circ(g,tk.x+10,y-2,5,'#222');
      rect(g,tk.x-18,y-38,36,5,'#333');
      rect(g,tk.x-18,y-38,36*clamp(tk.hp,0,100)/100,5,tk.hp>35?'#39ff9a':'#ff5d5d');
      txt(g,'P'+(i+1),tk.x,y-48,13,col);});
    txt(g,'Wind '+(wind>0?'→':wind<0?'←':'·')+' '+Math.abs(wind),s.W/2,20,15,'#e8f6ff');
    if(state!=='play')txt(g,state==='idle'?'Tap Start':'Tap for a rematch',s.W/2,90,18,'#ffd166');});
  makeGround();tanks=[{x:44,hp:100},{x:s.W-44,hp:100}];
  st(ctx,'Two players, take turns');sc(ctx,0);
  return{destroy:function(){s.bag.destroy();}};
};

/* ---------------- Air hockey: 2P touch halves + mouse, first to 7 ------- */
M['air-hockey']=function(ctx){
  var s=shell(ctx,'Player 1 (bottom) and Player 2 (top): drag your half of the table — two fingers at once works. Mouse steers its half. First to 7.',360,440,'Air hockey table');
  var state='idle',solo=false,s1=0,s2=0,puck=null,pointers={};
  var m1={x:180,y:380,vx:0,vy:0},m2={x:180,y:60,vx:0,vy:0},R=24,PR=13;
  function serve(toward){puck={x:180,y:220,vx:rand(-70,70),vy:190*toward};}
  function start(){s1=0;s2=0;m1.x=180;m1.y=380;m2.x=180;m2.y=60;state='play';
    serve(pick([-1,1]));sc(ctx,0);st(ctx,'P1 0 — 0 P2 · first to 7');}
  startBtn(s,start);
  var soloBtn=LG.btn('2 players',function(){solo=!solo;
    soloBtn.textContent=solo?'Solo vs CPU':'2 players';});
  s.bar.appendChild(soloBtn);
  function moveMallet(m,p,topHalf,dt){var nx=clamp(p.x,R,s.W-R);
    var ny=topHalf?clamp(p.y,R,s.H/2-R):clamp(p.y,s.H/2+R,s.H-R);
    m.vx=(nx-m.x)/Math.max(dt,0.008);m.vy=(ny-m.y)/Math.max(dt,0.008);
    m.x=nx;m.y=ny;}
  function pointer(e,down){if(state!=='play')return;
    var p=LG.pos(s.cv.canvas,e),top=p.y<s.H/2;
    if(down||e.pointerType==='mouse'||pointers[e.pointerId]!=null){
      pointers[e.pointerId]=top;
      if(top&&!solo)moveMallet(m2,p,true,0.016);
      else if(!top)moveMallet(m1,p,false,0.016);
      else if(solo)moveMallet(m1,{x:p.x,y:s.H-p.y},false,0.016);}}
  s.bag.on(s.cv.canvas,'pointerdown',function(e){e.preventDefault();
    if(state!=='play')start();else pointer(e,true);});
  s.bag.on(s.cv.canvas,'pointermove',function(e){pointer(e,false);});
  function release(e){delete pointers[e.pointerId];}
  s.bag.on(s.cv.canvas,'pointerup',release);s.bag.on(s.cv.canvas,'pointercancel',release);
  LG.keys(s.bag,{' ':function(){if(state!=='play')start();},
    arrowleft:function(){m1.x=clamp(m1.x-26,R,s.W-R);},
    arrowright:function(){m1.x=clamp(m1.x+26,R,s.W-R);},
    arrowup:function(){m1.y=clamp(m1.y-26,s.H/2+R,s.H-R);},
    arrowdown:function(){m1.y=clamp(m1.y+26,s.H/2+R,s.H-R);},
    a:function(){m2.x=clamp(m2.x-26,R,s.W-R);},d:function(){m2.x=clamp(m2.x+26,R,s.W-R);},
    w:function(){m2.y=clamp(m2.y-26,R,s.H/2-R);},s:function(){m2.y=clamp(m2.y+26,R,s.H/2-R);}});
  function goal(who){if(who===1)s1++;else s2++;snd(ctx,who===1?720:240,0.16);
    sc(ctx,s1);st(ctx,'P1 '+s1+' — '+s2+' P2 · first to 7');
    if(s1>=7||s2>=7){state='over';
      st(ctx,(solo?(s1>=7?'You win!':'CPU wins'):(s1>=7?'Player 1 wins!':'Player 2 wins!'))+' '+s1+' — '+s2);
      if(solo&&s2>=7)over(ctx,s1);else win(ctx,s1);}
    else serve(who===1?-1:1);}
  function hitMallet(m){var d=Math.sqrt(d2(puck.x,puck.y,m.x,m.y));
    if(d<R+PR&&d>0){var nx=(puck.x-m.x)/d,ny=(puck.y-m.y)/d;
      puck.x=m.x+nx*(R+PR);puck.y=m.y+ny*(R+PR);
      var dot=puck.vx*nx+puck.vy*ny;
      puck.vx+=( -2*dot*nx)+m.vx*0.55;puck.vy+=(-2*dot*ny)+m.vy*0.55;
      var sp=Math.sqrt(puck.vx*puck.vx+puck.vy*puck.vy),max=ctx.reducedMotion?520:680;
      if(sp>max){puck.vx*=max/sp;puck.vy*=max/sp;}
      if(sp<150){puck.vx+=nx*160;puck.vy+=ny*160;}
      snd(ctx,600,0.04);}}
  s.bag.raf(function(dt){var g=s.g;bg(g,s.W,s.H,'#dff4ff');
    rect(g,0,0,s.W,8,'#ff5d8f');rect(g,0,s.H-8,s.W,8,'#39c98a');
    rect(g,s.W/2-55,0,110,10,'#7a1030');rect(g,s.W/2-55,s.H-10,110,10,'#0d5c3a');
    g.strokeStyle='#7fb6d9';g.lineWidth=3;g.beginPath();
    g.moveTo(0,s.H/2);g.lineTo(s.W,s.H/2);g.stroke();
    g.beginPath();g.arc(s.W/2,s.H/2,52,0,7);g.stroke();
    if(state==='play'&&puck){
      if(solo){var tx=puck.vy<0?puck.x:180,ty=puck.vy<0&&puck.y<150?puck.y:62;
        moveMallet(m2,{x:m2.x+clamp(tx-m2.x,-330*dt,330*dt),
          y:m2.y+clamp(ty-m2.y,-330*dt,330*dt)},true,dt);}
      puck.x+=puck.vx*dt;puck.y+=puck.vy*dt;
      puck.vx*=Math.pow(0.55,dt);puck.vy*=Math.pow(0.55,dt);
      if(puck.x<PR){puck.x=PR;puck.vx=Math.abs(puck.vx);}
      if(puck.x>s.W-PR){puck.x=s.W-PR;puck.vx=-Math.abs(puck.vx);}
      hitMallet(m1);hitMallet(m2);
      if(puck.y<PR){if(Logic.hockeyGoal(puck.x,s.W))goal(1);
        else{puck.y=PR;puck.vy=Math.abs(puck.vy);}}
      else if(puck.y>s.H-PR){if(Logic.hockeyGoal(puck.x,s.W))goal(2);
        else{puck.y=s.H-PR;puck.vy=-Math.abs(puck.vy);}}
      m1.vx*=0.6;m1.vy*=0.6;m2.vx*=0.6;m2.vy*=0.6;}
    [[m2,'#ff5d8f'],[m1,'#12a150']].forEach(function(pair){var m=pair[0];
      circ(g,m.x,m.y,R,pair[1]);circ(g,m.x,m.y,R-8,'rgba(255,255,255,0.85)');
      circ(g,m.x,m.y,9,pair[1]);});
    if(puck)circ(g,puck.x,puck.y,PR,'#16294d');
    txt(g,s2,28,34,30,'#ff5d8f');txt(g,s1,28,s.H-34,30,'#12a150');
    if(state!=='play')txt(g,state==='idle'?'Tap Start':'Tap for a rematch',s.W/2,s.H/2,19,'#16294d');});
  st(ctx,'First to 7 goals');sc(ctx,0);
  return{destroy:function(){s.bag.destroy();}};
};

/* ---------------- Pinball mini: flippers, bumpers, lives ---------------- */
M['pinball-mini']=function(ctx){
  var s=shell(ctx,'Left flipper: Z or hold left half. Right flipper: / or hold right half. Space / Launch sends the ball. 3 balls — reach 5,000 to win!',360,480,'Pinball table');
  var state='idle',ball=null,score=0,balls=3,leftOn=0,rightOn=0,leftA=0,rightA=0;
  var bumpers=[{x:110,y:140,r:24},{x:250,y:140,r:24},{x:180,y:225,r:26}];
  var stars=[{x:90,y:66,lit:0},{x:180,y:52,lit:0},{x:270,y:66,lit:0}];
  var FL={x:126,y:438,len:54},FR={x:234,y:438,len:54};
  function newBall(){ball={x:326,y:428,vx:0,vy:0,waiting:true};}
  function start(){score=0;balls=3;state='play';
    stars.forEach(function(star){star.lit=0;});newBall();
    sc(ctx,0);st(ctx,'Ball 1 of 3 · Space to launch');}
  startBtn(s,start);
  var launchB=LG.btn('⬆ Launch',function(){launch();});s.bar.appendChild(launchB);
  function launch(){if(state!=='play'){start();return;}
    if(ball&&ball.waiting){ball.waiting=false;ball.vy=-(ctx.reducedMotion?660:760);
      ball.vx=rand(-24,0);snd(ctx,420,0.1);st(ctx,'Ball '+(4-balls)+' of 3 · score '+score);}}
  s.bag.on(window,'keydown',function(e){var key=e.key.toLowerCase();
    if(key==='z'||key==='arrowleft')leftOn=1;
    if(key==='/'||key==='arrowright')rightOn=1;
    if(key===' '){e.preventDefault();launch();}});
  s.bag.on(window,'keyup',function(e){var key=e.key.toLowerCase();
    if(key==='z'||key==='arrowleft')leftOn=0;
    if(key==='/'||key==='arrowright')rightOn=0;});
  function side(e,on){var p=LG.pos(s.cv.canvas,e);
    if(p.x<s.W/2)leftOn=on;else rightOn=on;}
  s.bag.on(s.cv.canvas,'pointerdown',function(e){e.preventDefault();
    if(state!=='play'){start();return;}
    if(ball&&ball.waiting&&LG.pos(s.cv.canvas,e).x>300)launch();else side(e,1);});
  s.bag.on(s.cv.canvas,'pointerup',function(e){side(e,0);});
  s.bag.on(s.cv.canvas,'pointercancel',function(){leftOn=0;rightOn=0;});
  function addScore(n){score+=n;sc(ctx,score);
    if(score>=5000&&state==='play'){state='over';
      st(ctx,'5,000 reached — pinball wizard!');win(ctx,score);}}
  function segmentHit(piv,ang,active){var tip=Logic.flipperTip(piv.x,piv.y,piv.len,ang);
    var dx=tip.x-piv.x,dy=tip.y-piv.y,len2=dx*dx+dy*dy;
    var t=clamp(((ball.x-piv.x)*dx+(ball.y-piv.y)*dy)/len2,0,1);
    var cx=piv.x+dx*t,cy=piv.y+dy*t;
    var d=Math.sqrt(d2(ball.x,ball.y,cx,cy));
    if(d<17&&d>0){var nx=(ball.x-cx)/d,ny=(ball.y-cy)/d;
      ball.x=cx+nx*17;ball.y=cy+ny*17;
      var dot=ball.vx*nx+ball.vy*ny;
      if(dot<0){ball.vx-=1.65*dot*nx;ball.vy-=1.65*dot*ny;}
      if(active){ball.vy-=430*(0.45+t);ball.vx+=(piv===FL?1:-1)*120*t;
        snd(ctx,520,0.05);}}}
  function wall(x1,y1,x2,y2){var dx=x2-x1,dy=y2-y1,len2=dx*dx+dy*dy;
    var t=clamp(((ball.x-x1)*dx+(ball.y-y1)*dy)/len2,0,1);
    var cx=x1+dx*t,cy=y1+dy*t,d=Math.sqrt(d2(ball.x,ball.y,cx,cy));
    if(d<9&&d>0){var nx=(ball.x-cx)/d,ny=(ball.y-cy)/d;
      ball.x=cx+nx*9;ball.y=cy+ny*9;
      var dot=ball.vx*nx+ball.vy*ny;
      if(dot<0){ball.vx-=1.8*dot*nx;ball.vy-=1.8*dot*ny;}}}
  function drain(){balls--;snd(ctx,150,0.25);
    if(balls<=0){state='over';
      st(ctx,'Out of balls · score '+score);over(ctx,score);}
    else{newBall();st(ctx,'Ball '+(4-balls)+' of 3 · Space to launch');}}
  s.bag.raf(function(dt){var g=s.g;bg(g,s.W,s.H,'#1b1035');
    rect(g,14,14,332,452,'#241547');rect(g,306,14,4,452,'#7a5fd0');
    leftA+= ((leftOn?-0.55:0.5)-leftA)*Math.min(1,dt*22);
    rightA+=((rightOn?Math.PI+0.55:Math.PI-0.5)-rightA)*Math.min(1,dt*22);
    if(state==='play'&&ball&&!ball.waiting){
      var steps=3,sdt=dt/steps;
      for(var step=0;step<steps&&state==='play'&&ball&&!ball.waiting;step++){
        ball.vy+=720*sdt;ball.x+=ball.vx*sdt;ball.y+=ball.vy*sdt;
        if(ball.x<23){ball.x=23;ball.vx=Math.abs(ball.vx)*0.85;}
        if(ball.x>337){ball.x=337;ball.vx=-Math.abs(ball.vx)*0.85;}
        if(ball.y<23){ball.y=23;ball.vy=Math.abs(ball.vy)*0.85;}
        if(ball.x>310&&ball.y>110)wall(310,110,310,466);
        wall(20,356,112,430);wall(302,356,248,430);
        bumpers.forEach(function(b){var d=Math.sqrt(d2(ball.x,ball.y,b.x,b.y));
          if(d<b.r+9&&d>0){var nx=(ball.x-b.x)/d,ny=(ball.y-b.y)/d;
            ball.x=b.x+nx*(b.r+9);ball.y=b.y+ny*(b.r+9);
            ball.vx=nx*330;ball.vy=ny*330;b.flash=0.15;
            addScore(100);snd(ctx,840,0.06);}});
        stars.forEach(function(star){if(!star.lit&&d2(ball.x,ball.y,star.x,star.y)<22*22){
          star.lit=1;addScore(250);snd(ctx,1180,0.09);
          if(stars.every(function(x){return x.lit;})){
            addScore(500);stars.forEach(function(x){x.lit=0;});
            st(ctx,'All stars lit — bonus 500!');}}});
        segmentHit(FL,leftA,leftOn);segmentHit(FR,rightA,rightOn);
        if(ball.y>s.H-6)drain();}}
    bumpers.forEach(function(b){b.flash=Math.max(0,(b.flash||0)-dt);
      circ(g,b.x,b.y,b.r,b.flash>0?'#ffffff':'#ff5d8f');
      circ(g,b.x,b.y,b.r-9,'#ffd166');circ(g,b.x,b.y,5,'#1b1035');});
    stars.forEach(function(star){txt(g,'★',star.x,star.y,30,star.lit?'#ffe74d':'#5a4a8a');});
    g.strokeStyle='#7a5fd0';g.lineWidth=5;g.beginPath();
    g.moveTo(20,356);g.lineTo(112,430);g.moveTo(302,356);g.lineTo(248,430);g.stroke();
    [[FL,leftA],[FR,rightA]].forEach(function(pair){var piv=pair[0];
      var tip=Logic.flipperTip(piv.x,piv.y,piv.len,pair[1]);
      g.strokeStyle='#39ff9a';g.lineWidth=13;g.lineCap='round';g.beginPath();
      g.moveTo(piv.x,piv.y);g.lineTo(tip.x,tip.y);g.stroke();
      circ(g,piv.x,piv.y,7,'#e8f6ff');});
    if(ball)circ(g,ball.x,ball.y,9,'#f4f7ff');
    txt(g,'Score '+score,24,34,16,'#ffffff','left');
    txt(g,'Balls '+Math.max(0,balls),s.W-24,34,16,'#ffd166','right');
    if(state!=='play')txt(g,state==='idle'?'Tap Start':'Tap to play again',160,320,18,'#ffd166');
    else if(ball&&ball.waiting)txt(g,'Space / Launch!',160,320,17,'#ffd166');});
  st(ctx,'Reach 5,000 with 3 balls');sc(ctx,0);
  return{destroy:function(){s.bag.destroy();}};
};

/* ---------------- Simon says: sequence, colours + tones ----------------- */
M['simon-says']=function(ctx){
  var bag=LG.bag();ctx.root.appendChild(LG.note(
    'Watch and listen, then repeat the sequence. Keys 1–4 or arrow keys work too. Reach round 10 to win!'));
  var PADS=[{c:'#1fae5f',shape:'●',key:'1'},{c:'#e64560',shape:'▲',key:'2'},
            {c:'#e8b81e',shape:'■',key:'3'},{c:'#2f7fe0',shape:'◆',key:'4'}];
  var state='idle',seq=[],inputAt=0,token=0,pads=[];
  var grid=LG.h('div','g-simon');
  grid.style.display='grid';grid.style.gridTemplateColumns='1fr 1fr';grid.style.gap='10px';
  PADS.forEach(function(p,i){var b=LG.btn(p.shape+'  '+p.key,function(){press(i);});
    b.style.minHeight='104px';b.style.fontSize='34px';b.style.background=p.c;
    b.style.color='#ffffff';b.style.opacity='0.55';
    b.setAttribute('aria-label','Pad '+(i+1));pads.push(b);grid.appendChild(b);});
  ctx.root.appendChild(grid);
  var bar=LG.row();ctx.root.appendChild(bar);
  var startB=LG.btn('▶ Start',function(){start();startB.textContent='↻ Restart';});
  bar.appendChild(startB);
  function flash(i){var b=pads[i];b.style.opacity='1';b.style.filter='brightness(1.7)';
    snd(ctx,Logic.simonTone(i),0.28);
    bag.after(ctx.reducedMotion?180:300,function(){b.style.opacity='0.55';b.style.filter='';});}
  function playSeq(){state='watch';inputAt=0;var my=++token;
    st(ctx,'Round '+seq.length+' — watch…');
    seq.forEach(function(padIdx,i){
      bag.after(520+i*(ctx.reducedMotion?380:560),function(){
        if(my!==token)return;flash(padIdx);
        if(i===seq.length-1)bag.after(ctx.reducedMotion?300:460,function(){
          if(my!==token)return;state='input';
          st(ctx,'Round '+seq.length+' — your turn');});});});}
  function start(){seq=[randi(0,3)];token++;sc(ctx,0);playSeq();}
  function press(i){if(state==='idle'||state==='over'){start();return;}
    if(state!=='input')return;flash(i);
    if(i!==seq[inputAt]){state='over';token++;snd(ctx,150,0.35);
      var done=seq.length-1;sc(ctx,done);
      st(ctx,'Wrong pad — you reached round '+seq.length);over(ctx,done);return;}
    inputAt++;
    if(inputAt>=seq.length){sc(ctx,seq.length);
      if(seq.length>=10){state='over';st(ctx,'Round 10 complete — perfect memory!');
        win(ctx,10);return;}
      seq.push(randi(0,3));state='between';
      st(ctx,'Correct! Round '+seq.length+' coming up…');
      var my=++token;bag.after(850,function(){if(my===token)playSeq();});}}
  LG.keys(bag,{'1':function(){press(0);},'2':function(){press(1);},
    '3':function(){press(2);},'4':function(){press(3);},
    arrowup:function(){press(0);},arrowright:function(){press(1);},
    arrowdown:function(){press(2);},arrowleft:function(){press(3);},
    ' ':function(){if(state==='idle'||state==='over')start();}});
  st(ctx,'Repeat the sequence to round 10');sc(ctx,0);
  return{destroy:function(){bag.destroy();}};
};
})();
