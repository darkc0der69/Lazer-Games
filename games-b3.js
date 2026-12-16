/* LAZER Games batch 3 — board & 2-player pass-and-play games. Original code, no assets.
   API: LazerGameModules[id] = function(ctx){ return {destroy}; }
   ctx: root, setScore, setStatus, gameOver, win, sound, best (all guarded).
   Pure rules are exposed on window.LazerGameLogic for tests. */
(function(){
'use strict';
var LG=window.LG;
window.LazerGameModules=window.LazerGameModules||{};
var M=window.LazerGameModules;
var Logic=window.LazerGameLogic=window.LazerGameLogic||{};
function safe(fn){try{if(fn)fn();}catch(e){}}
function other(p){return p===1?2:1;}
function zeros(n){var a=[];for(var i=0;i<n;i++)a.push(0);return a;}
function clone(o){return JSON.parse(JSON.stringify(o));}

/* ---------- shared shell: turn indicator, tally, status/score wiring ---------- */
function shell(ctx,note){
  var bag=LG.bag(),tally=[0,0],draws=0;
  var wrap=LG.h('div','g-game');ctx.root.appendChild(wrap);
  var turn=LG.h('div','g-turn','Player 1 to move');turn.style.fontWeight='700';turn.style.fontSize='1.05em';
  var tallyEl=LG.h('div','g-tally','');
  wrap.appendChild(LG.row(turn,tallyEl));
  if(note)wrap.appendChild(LG.note(note));
  var controls=LG.row();wrap.appendChild(controls);
  var body=LG.h('div','g-body');wrap.appendChild(body);
  var api={bag:bag,wrap:wrap,body:body,controls:controls,turnEl:turn,tally:tally,
    status:function(m){turn.textContent=m;safe(function(){ctx.setStatus&&ctx.setStatus(m);});},
    score:function(){var s='P1 '+tally[0]+' – '+tally[1]+' P2'+(draws?' · draws '+draws:'');
      tallyEl.textContent='🏆 '+s;safe(function(){ctx.setScore&&ctx.setScore(s);});return s;},
    setTurn:function(p,extra){api.status((p===1?'🔴':'🔵')+' Player '+p+' to move'+(extra?' — '+extra:''));},
    sound:function(n){safe(function(){ctx.sound&&ctx.sound(n);});},
    /* p = 1|2 winner, 0 = draw. Updates tally and notifies host once per finished game. */
    finish:function(p,msg,quiet){if(p)tally[p-1]++;else draws++;api.score();
      var m=msg||(p?'Player '+p+' wins!':'Draw!');api.status('🏁 '+m);
      api.sound(p?'win':'lose');
      if(!quiet)safe(function(){if(p&&ctx.win)ctx.win(m);else if(ctx.gameOver)ctx.gameOver(m);});},
    addBtn:function(label,fn){var b=LG.btn(label,fn);controls.appendChild(b);return b;},
    destroy:function(){bag.destroy();}
  };
  api.score();
  return api;
}
/* Undo via JSON snapshots of a small state object. get()/set(state) supplied by game. */
function history(api,get,set){
  var stack=[];
  api.addBtn('↩ Undo',function(){if(!stack.length){api.sound('click');return;}
    set(JSON.parse(stack.pop()));api.sound('click');});
  return{push:function(){stack.push(JSON.stringify(get()));if(stack.length>300)stack.shift();},
         clear:function(){stack.length=0;}};
}
function makeBoard(api,cols,rows,onCell){
  var b=LG.board(api.body,cols,rows,onCell);
  b.cells.forEach(function(c){c.style.aspectRatio='1';c.style.padding='0';
    c.style.fontSize=cols>12?'11px':cols>8?'15px':'22px';c.style.lineHeight='1';});
  return b;
}
function paint(cell,text,bg,color){cell.textContent=text||'';
  if(bg)cell.style.background=bg;if(color)cell.style.color=color;}
var P1C='#e23b3b',P2C='#2b6fe2';

/* ---------- pure logic ---------- */
function lineWinAt(b,cols,rows,x,y,p,k){
  var dirs=[[1,0],[0,1],[1,1],[1,-1]];
  for(var d=0;d<4;d++){var n=1,dx=dirs[d][0],dy=dirs[d][1],s,cx,cy;
    for(s=1;s<k;s++){cx=x+dx*s;cy=y+dy*s;if(cx<0||cy<0||cx>=cols||cy>=rows||b[cy*cols+cx]!==p)break;n++;}
    for(s=1;s<k;s++){cx=x-dx*s;cy=y-dy*s;if(cx<0||cy<0||cx>=cols||cy>=rows||b[cy*cols+cx]!==p)break;n++;}
    if(n>=k)return true;}
  return false;
}
function lineWinScan(b,cols,rows,k){
  for(var y=0;y<rows;y++)for(var x=0;x<cols;x++){var p=b[y*cols+x];
    if(p&&lineWinAt(b,cols,rows,x,y,p,k))return p;}
  return 0;
}
Logic.lineWinAt=lineWinAt;Logic.lineWinScan=lineWinScan;
Logic.gomokuWin=function(b,x,y,p){return lineWinAt(b,15,15,x,y,p,5);};
Logic.noughtsWin=function(b,n,k){return lineWinScan(b,n,n,k);};
Logic.connectFourWin=function(b){return lineWinScan(b,7,6,4);};
Logic.connectFourDrop=function(b,col,p){var nb=b.slice();
  for(var y=5;y>=0;y--)if(!nb[y*7+col]){nb[y*7+col]=p;return{board:nb,row:y};}
  return{board:nb,row:-1};};

function owner(v){return v?((v-1)%2)+1:0;}
Logic.checkersMoves=function(b,p,onlyFrom){
  var caps=[],steps=[];
  for(var i=0;i<64;i++){var v=b[i];if(owner(v)!==p)continue;
    if(onlyFrom!=null&&i!==onlyFrom)continue;
    var x=i%8,y=(i/8)|0,king=v>2;
    var dys=king?[-1,1]:[p===1?-1:1];
    dys.forEach(function(dy){[-1,1].forEach(function(dx){
      var nx=x+dx,ny=y+dy;
      if(nx<0||nx>7||ny<0||ny>7)return;
      var ni=ny*8+nx;
      if(!b[ni])steps.push({from:i,to:ni,capture:-1});
      else if(owner(b[ni])!==p){var jx=x+2*dx,jy=y+2*dy;
        if(jx>=0&&jx<8&&jy>=0&&jy<8&&!b[jy*8+jx])
          caps.push({from:i,to:jy*8+jx,capture:ni});}
    });});}
  return caps.length?caps:steps; /* forced captures */
};

Logic.reversiFlips=function(b,x,y,p){
  if(b[y*8+x])return[];
  var out=[],dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  dirs.forEach(function(d){var line=[],cx=x+d[0],cy=y+d[1];
    while(cx>=0&&cx<8&&cy>=0&&cy<8&&b[cy*8+cx]===other(p)){line.push(cy*8+cx);cx+=d[0];cy+=d[1];}
    if(line.length&&cx>=0&&cx<8&&cy>=0&&cy<8&&b[cy*8+cx]===p)out=out.concat(line);});
  return out;};
Logic.reversiMoves=function(b,p){var m=[];
  for(var y=0;y<8;y++)for(var x=0;x<8;x++)
    if(Logic.reversiFlips(b,x,y,p).length)m.push(y*8+x);
  return m;};

var MORRIS_MILLS=[[0,1,2],[3,4,5],[6,7,8],[9,10,11],[12,13,14],[15,16,17],[18,19,20],[21,22,23],
 [0,9,21],[3,10,18],[6,11,15],[1,4,7],[16,19,22],[8,12,17],[5,13,20],[2,14,23]];
Logic.morrisMills=MORRIS_MILLS;
Logic.morrisAdjacent=function(idx){var out=[];
  MORRIS_MILLS.forEach(function(m){var i=m.indexOf(idx);if(i<0)return;
    if(i>0)out.push(m[i-1]);if(i<2)out.push(m[i+1]);});
  return out;};
Logic.morrisInMill=function(b,idx){var p=b[idx];if(!p)return 0;
  for(var i=0;i<MORRIS_MILLS.length;i++){var m=MORRIS_MILLS[i];
    if(m.indexOf(idx)>=0&&m.every(function(j){return b[j]===p;}))return p;}
  return 0;};

Logic.battleshipCanPlace=function(grid,x,y,len,horiz){
  for(var i=0;i<len;i++){var cx=x+(horiz?i:0),cy=y+(horiz?0:i);
    if(cx<0||cx>9||cy<0||cy>9||grid[cy*10+cx])return false;}
  return true;};
Logic.battleshipShot=function(ships,shots,idx){
  var ns=clone(ships),nsh=shots.slice();
  if(nsh[idx])return{result:'repeat',ships:ns,shots:nsh};
  var hit=null;
  ns.forEach(function(s){if(s.cells.indexOf(idx)>=0)hit=s;});
  if(!hit){nsh[idx]=1;return{result:'miss',ships:ns,shots:nsh};}
  nsh[idx]=2;hit.hits++;
  var sunk=hit.hits>=hit.cells.length;
  var allSunk=ns.every(function(s){return s.hits>=s.cells.length;});
  return{result:allSunk?'win':sunk?'sunk':'hit',ship:hit,ships:ns,shots:nsh};};

/* Kalah: pits 0-5 = P1, 6-11 = P2 (P2 pits run right-to-left on screen). */
Logic.mancalaMove=function(state,pit){
  var s=clone(state),p=s.turn;
  var lo=p===1?0:6;
  if(pit<lo||pit>lo+5||!s.pits[pit])return null;
  var stones=s.pits[pit];s.pits[pit]=0;
  var pos=pit<6?pit:pit+1,extra=false,captured=0,guard=0;
  while(stones>0&&guard++<200){
    pos=(pos+1)%14; /* 0-5 pits, 6 = P1 store slot, 7-12 = P2 pits(6-11), 13 = P2 store */
    if(pos===6&&p!==1)continue;
    if(pos===13&&p!==2)continue;
    stones--;
    if(pos===6){s.stores[0]++;if(!stones)extra=true;}
    else if(pos===13){s.stores[1]++;if(!stones)extra=true;}
    else{var pi=pos<6?pos:pos-1;s.pits[pi]++;
      if(!stones&&s.pits[pi]===1&&pi>=lo&&pi<lo+6){
        var opp=11-pi;
        if(s.pits[opp]>0){captured=s.pits[opp]+1;
          s.stores[p-1]+=captured;s.pits[opp]=0;s.pits[pi]=0;}}}
  }
  var sideEmpty=function(a){return s.pits.slice(a,a+6).every(function(n){return !n;});};
  var over=sideEmpty(0)||sideEmpty(6);
  if(over){for(var i=0;i<6;i++){s.stores[0]+=s.pits[i];s.pits[i]=0;
    s.stores[1]+=s.pits[6+i];s.pits[6+i]=0;}}
  if(!extra)s.turn=other(p);
  return{state:s,extra:extra,over:over,captured:captured};};

Logic.dotsBoxComplete=function(h,v,boxes,bx,by){
  return !!(h[by*boxes+bx]&&h[(by+1)*boxes+bx]&&v[by*(boxes+1)+bx]&&v[by*(boxes+1)+bx+1]);};

Logic.hexWin=function(b,n,p){
  var seen=zeros(n*n),stack=[],i;
  for(i=0;i<n;i++){var s=p===1?i:i*n; /* P1 top row, P2 left column */
    if(b[s]===p){seen[s]=1;stack.push(s);}}
  var dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]];
  while(stack.length){var c=stack.pop(),x=c%n,y=(c/n)|0;
    if(p===1&&y===n-1)return true;
    if(p===2&&x===n-1)return true;
    dirs.forEach(function(d){var nx=x+d[0],ny=y+d[1];
      if(nx<0||ny<0||nx>=n||ny>=n)return;
      var ni=ny*n+nx;
      if(!seen[ni]&&b[ni]===p){seen[ni]=1;stack.push(ni);}});}
  return false;};

Logic.nimApply=function(heaps,i,take){
  if(i<0||i>=heaps.length||take<1||take>heaps[i])return null;
  var h=heaps.slice();h[i]-=take;return h;};
Logic.nimWinner=function(heaps,mover,misere){
  if(heaps.some(function(n){return n>0;}))return 0;
  return misere?other(mover):mover;};

Logic.sosCount=function(b,n,x,y){
  var v=b[y*n+x];if(!v)return 0;
  var count=0,dirs=[[1,0],[0,1],[1,1],[1,-1]];
  function at(cx,cy){return(cx<0||cy<0||cx>=n||cy>=n)?'':b[cy*n+cx];}
  dirs.forEach(function(d){
    if(v==='O'){if(at(x-d[0],y-d[1])==='S'&&at(x+d[0],y+d[1])==='S')count++;}
    else{ /* placed S at either end */
      if(at(x+d[0],y+d[1])==='O'&&at(x+2*d[0],y+2*d[1])==='S')count++;
      if(at(x-d[0],y-d[1])==='O'&&at(x-2*d[0],y-2*d[1])==='S')count++;}});
  return count;};

Logic.halmaMoves=function(b,x,y){
  var out=[];
  for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++){
    if(!dx&&!dy)continue;
    var nx=x+dx,ny=y+dy;
    if(nx<0||nx>7||ny<0||ny>7)continue;
    if(!b[ny*8+nx])out.push({to:ny*8+nx,jump:false});
    else{var jx=x+2*dx,jy=y+2*dy;
      if(jx>=0&&jx<8&&jy>=0&&jy<8&&!b[jy*8+jx])
        out.push({to:jy*8+jx,jump:true});}}
  return out;};

Logic.bikesStep=function(st){
  var board=st.board.slice();
  function nxt(h){return{x:h.x+h.dx,y:h.y+h.dy};}
  var a=nxt(st.p1),c=nxt(st.p2);
  function dead(q,foeNext,foeHead){
    if(q.x<0||q.y<0||q.x>=st.w||q.y>=st.h)return true;
    if(board[q.y*st.w+q.x])return true;
    if(q.x===foeNext.x&&q.y===foeNext.y)return true; /* head-on */
    if(q.x===foeHead.x&&q.y===foeHead.y)return true; /* swapped */
    return false;}
  var d1=dead(a,c,st.p2),d2=dead(c,a,st.p1);
  var p1={x:st.p1.x,y:st.p1.y,dx:st.p1.dx,dy:st.p1.dy};
  var p2={x:st.p2.x,y:st.p2.y,dx:st.p2.dx,dy:st.p2.dy};
  if(!d1){p1.x=a.x;p1.y=a.y;board[a.y*st.w+a.x]=1;}
  if(!d2){p2.x=c.x;p2.y=c.y;board[c.y*st.w+c.x]=2;}
  return{board:board,p1:p1,p2:p2,dead:[d1,d2],
    winner:d1&&d2?0:d1?2:d2?1:-1};};

Logic.archeryScore=function(dist){
  if(dist>1)return 0;
  return Math.max(1,10-Math.floor(dist*10));};
/* angle deg, power 0-100, wind -5..5. 45° at ~74 power, no wind = centre. */
Logic.archeryShot=function(angle,power,wind){
  var range=Math.pow(power/100,2)*Math.sin(2*angle*Math.PI/180);
  var dy=(range-0.55)*2,dx=wind*0.04*(power/100);
  var dist=Math.sqrt(dx*dx+dy*dy);
  return{dx:dx,dy:dy,dist:dist,score:Logic.archeryScore(dist)};};

var RPSLS_BEATS={rock:['scissors','lizard'],paper:['rock','spock'],
  scissors:['paper','lizard'],lizard:['spock','paper'],spock:['scissors','rock']};
Logic.rpslsBeats=RPSLS_BEATS;
Logic.rpslsWinner=function(a,b){
  if(a===b)return 0;
  return RPSLS_BEATS[a].indexOf(b)>=0?1:2;};

Logic.memoryDeck=function(items,rng){
  var deck=items.concat(items);
  if(rng){for(var i=deck.length-1;i>0;i--){var j=Math.floor(rng()*(i+1));
    var t=deck[i];deck[i]=deck[j];deck[j]=t;}return deck;}
  return LG.shuffle(deck);};

var WORD_CATEGORIES={
  Animals:'cat dog fox bear wolf lion tiger zebra horse sheep goat frog snake eagle shark whale panda koala monkey rabbit turtle penguin'.split(' '),
  Food:'apple banana bread cheese pizza pasta salad soup cake rice beans carrot potato onion lemon grape melon peach honey butter'.split(' '),
  Colours:'red blue green yellow purple orange pink brown black white silver gold violet indigo turquoise magenta crimson beige'.split(' '),
  Sports:'tennis golf rugby cricket hockey boxing judo karate rowing cycling running swimming fencing archery bowling surfing'.split(' '),
  Nature:'river mountain forest ocean desert island valley cliff meadow glacier volcano canyon lake beach storm rainbow thunder'.split(' ')
};
Logic.wordCategories=WORD_CATEGORIES;
Logic.wordValid=function(word,category,letter,used){
  var w=String(word||'').trim().toLowerCase();
  var list=WORD_CATEGORIES[category]||[];
  return list.indexOf(w)>=0&&w.charAt(0)===String(letter).toLowerCase()&&
    (used||[]).indexOf(w)<0;};

/* ================= 1. Checkers ================= */
M['checkers']=function(ctx){
  var api=shell(ctx,'Captures are forced. Jump again with the same piece if you can. Reach the far row to be kinged 👑 (kings move both ways).');
  var st;
  function reset(){var b=zeros(64);
    for(var y=0;y<3;y++)for(var x=0;x<8;x++)if((x+y)%2)b[y*8+x]=2;
    for(var y2=5;y2<8;y2++)for(var x2=0;x2<8;x2++)if((x2+y2)%2)b[y2*8+x2]=1;
    st={b:b,turn:1,sel:-1,lock:-1,over:false};hist.clear();render();
    api.setTurn(1,'tap a piece');}
  var hist=history(api,function(){return st;},function(s){st=s;render();api.setTurn(st.turn);});
  api.addBtn('New game',reset);
  function render(){
    api.body.textContent='';
    var moves=st.over?[]:Logic.checkersMoves(st.b,st.turn,st.lock>=0?st.lock:null);
    var targets={};moves.forEach(function(m){if(m.from===st.sel)targets[m.to]=m;});
    var movable={};moves.forEach(function(m){movable[m.from]=1;});
    var bd=makeBoard(api,8,8,function(x,y){tap(y*8+x,moves);});
    for(var i=0;i<64;i++){var x=i%8,y=(i/8)|0,c=bd.cells[i],v=st.b[i];
      paint(c,'',(x+y)%2?'#8a6d4f':'#e8dcc3');
      if(v)paint(c,v>2?'♚':'●',null,owner(v)===1?P1C:P2C);
      if(targets[i])paint(c,'◎','#ffd94d','#333');
      if(i===st.sel)c.style.outline='3px solid #ffd94d';
      else if(movable[i]&&st.sel<0)c.style.outline='2px dashed rgba(255,217,77,.8)';}
  }
  function tap(i,moves){
    if(st.over)return;
    var mine=moves.filter(function(m){return m.from===st.sel&&m.to===i;})[0];
    if(mine){hist.push();api.sound(mine.capture>=0?'hit':'move');
      var v=st.b[st.sel];st.b[st.sel]=0;
      if(mine.capture>=0)st.b[mine.capture]=0;
      var y=(i/8)|0,kinged=false;
      if(v===1&&y===0){v=3;kinged=true;}
      if(v===2&&y===7){v=4;kinged=true;}
      st.b[i]=v;st.sel=-1;
      if(mine.capture>=0&&!kinged){
        var again=Logic.checkersMoves(st.b,st.turn,i)
          .filter(function(m){return m.capture>=0;});
        if(again.length){st.lock=i;st.sel=i;render();
          api.setTurn(st.turn,'multi-jump! Keep jumping');return;}}
      st.lock=-1;st.turn=other(st.turn);
      var next=Logic.checkersMoves(st.b,st.turn);
      var pieces=st.b.filter(function(c){return owner(c)===st.turn;}).length;
      render();
      if(!pieces||!next.length){st.over=true;render();
        api.finish(other(st.turn),'Player '+other(st.turn)+' wins — Player '+st.turn+' has no moves left!');}
      else api.setTurn(st.turn,moves[0]&&moves[0].capture>=0?'':'');
      return;}
    if(owner(st.b[i])===st.turn&&(st.lock<0||st.lock===i)){
      st.sel=st.sel===i&&st.lock<0?-1:i;api.sound('click');render();}
  }
  reset();
  return{destroy:api.destroy};
};

/* ================= 2. Connect Four ================= */
M['connect-four']=function(ctx){
  var api=shell(ctx,'Tap any cell in a column to drop your disc. First to connect four in a row wins.');
  var st;
  function reset(){st={b:zeros(42),turn:1,over:false,last:-1};hist.clear();render();api.setTurn(1);}
  var hist=history(api,function(){return st;},function(s){st=s;render();api.setTurn(st.turn);});
  api.addBtn('New game',reset);
  function render(){api.body.textContent='';
    var bd=makeBoard(api,7,6,function(x){drop(x);});
    for(var i=0;i<42;i++){var c=bd.cells[i];
      paint(c,st.b[i]?'●':'○','#2456a6',st.b[i]===1?P1C:st.b[i]===2?'#ffd94d':'rgba(255,255,255,.35)');
      if(i===st.last)c.style.outline='3px solid #fff';}}
  function drop(col){if(st.over)return;
    var r=Logic.connectFourDrop(st.b,col,st.turn);
    if(r.row<0){api.status('That column is full — pick another.');return;}
    hist.push();st.b=r.board;st.last=r.row*7+col;api.sound('move');
    var w=Logic.connectFourWin(st.b);
    render();
    if(w){st.over=true;render();api.finish(w,'Player '+w+' connects four! 🎉');}
    else if(st.b.every(function(v){return v;})){st.over=true;api.finish(0,'Board full — it\'s a draw!');}
    else{st.turn=other(st.turn);api.setTurn(st.turn);}}
  reset();return{destroy:api.destroy};
};

/* ================= 3. Reversi ================= */
M['reversi']=function(ctx){
  var api=shell(ctx,'Place a disc to sandwich and flip your opponent\'s discs. Dots show legal moves. Most discs at the end wins.');
  var st;
  function reset(){var b=zeros(64);b[27]=2;b[28]=1;b[35]=1;b[36]=2;
    st={b:b,turn:1,over:false};hist.clear();render();api.setTurn(1);}
  var hist=history(api,function(){return st;},function(s){st=s;render();api.setTurn(st.turn);});
  api.addBtn('New game',reset);
  function counts(){var c=[0,0];st.b.forEach(function(v){if(v)c[v-1]++;});return c;}
  function render(){api.body.textContent='';
    var legal={};if(!st.over)Logic.reversiMoves(st.b,st.turn)
      .forEach(function(i){legal[i]=1;});
    var bd=makeBoard(api,8,8,function(x,y){tap(x,y);});
    for(var i=0;i<64;i++){var c=bd.cells[i];
      paint(c,st.b[i]?'●':legal[i]?'·':'','#1e7a46',
        st.b[i]===1?'#151515':st.b[i]===2?'#f7f7f7':'rgba(255,255,255,.75)');
      c.style.fontSize=legal[i]&&!st.b[i]?'30px':'24px';}
    var c2=counts();
    api.body.appendChild(LG.note('⚫ P1: '+c2[0]+' discs · ⚪ P2: '+c2[1]+' discs'));}
  function tap(x,y){if(st.over)return;
    var flips=Logic.reversiFlips(st.b,x,y,st.turn);
    if(!flips.length){api.sound('click');return;}
    hist.push();st.b[y*8+x]=st.turn;
    flips.forEach(function(i){st.b[i]=st.turn;});
    api.sound('hit');
    var next=other(st.turn),note='';
    if(!Logic.reversiMoves(st.b,next).length){
      if(!Logic.reversiMoves(st.b,st.turn).length){
        st.over=true;render();var c=counts();
        if(c[0]===c[1])api.finish(0,'Draw '+c[0]+'–'+c[1]+'!');
        else api.finish(c[0]>c[1]?1:2,'Player '+(c[0]>c[1]?1:2)+' wins '+Math.max(c[0],c[1])+'–'+Math.min(c[0],c[1])+'!');
        return;}
      note='Player '+next+' has no move and passes!';next=st.turn;}
    st.turn=next;render();api.setTurn(st.turn,note);}
  reset();return{destroy:api.destroy};
};

/* ================= 4. Gomoku ================= */
M['gomoku']=function(ctx){
  var api=shell(ctx,'Five in a row on the 15×15 board — across, down or diagonally. No captures, just outsmart each other.');
  var st;
  function reset(){st={b:zeros(225),turn:1,over:false,last:-1,moves:0};
    hist.clear();render();api.setTurn(1);}
  var hist=history(api,function(){return st;},function(s){st=s;render();api.setTurn(st.turn);});
  api.addBtn('New game',reset);
  function render(){api.body.textContent='';
    var bd=makeBoard(api,15,15,function(x,y){tap(x,y);});
    for(var i=0;i<225;i++){var c=bd.cells[i];
      paint(c,st.b[i]===1?'●':st.b[i]===2?'○':'·','#dcb877',
        st.b[i]===1?'#151515':st.b[i]===2?'#fff':'rgba(0,0,0,.25)');
      if(i===st.last)c.style.outline='2px solid '+P1C;}}
  function tap(x,y){var i=y*15+x;if(st.over||st.b[i])return;
    hist.push();st.b[i]=st.turn;st.last=i;st.moves++;api.sound('move');
    render();
    if(Logic.gomokuWin(st.b,x,y,st.turn)){st.over=true;
      api.finish(st.turn,'Player '+st.turn+' gets five in a row! 🎉');}
    else if(st.moves>=225){st.over=true;api.finish(0,'Board full — draw!');}
    else{st.turn=other(st.turn);api.setTurn(st.turn);}}
  reset();return{destroy:api.destroy};
};

/* ================= 5. Nine Men's Morris ================= */
M['nine-mens-morris']=function(ctx){
  var api=shell(ctx,'Simplified rules, played correctly: ① Place 9 pieces each on empty points. ② Then slide a piece along a line to an empty neighbour. ③ With only 3 pieces left you may "fly" to any empty point. Making a row of 3 (a mill) lets you remove an enemy piece (not one in a mill, unless they all are). Lose when you have under 3 pieces or cannot move.');
  var PTS=[[0,0],[3,0],[6,0],[1,1],[3,1],[5,1],[2,2],[3,2],[4,2],[0,3],[1,3],[2,3],
           [4,3],[5,3],[6,3],[2,4],[3,4],[4,4],[1,5],[3,5],[5,5],[0,6],[3,6],[6,6]];
  var st;
  function reset(){st={b:zeros(24),turn:1,placed:[0,0],sel:-1,removing:false,over:false};
    hist.clear();render();api.setTurn(1,'place a piece (9 each)');}
  var hist=history(api,function(){return st;},function(s){st=s;render();api.setTurn(st.turn);});
  api.addBtn('New game',reset);
  function count(p){return st.b.filter(function(v){return v===p;}).length;}
  function phase(p){return st.placed[p-1]<9?'place':count(p)===3?'fly':'move';}
  function removable(i){var foe=other(st.turn);
    if(st.b[i]!==foe)return false;
    if(Logic.morrisInMill(st.b,i)){
      return st.b.every(function(v,j){return v!==foe||Logic.morrisInMill(st.b,j);});}
    return true;}
  function hasMove(p){if(st.placed[p-1]<9)return st.b.some(function(v){return !v;});
    if(count(p)===3)return st.b.some(function(v){return !v;});
    return st.b.some(function(v,i){return v===p&&
      Logic.morrisAdjacent(i).some(function(j){return !st.b[j];});});}
  function render(){api.body.textContent='';
    var at={};PTS.forEach(function(pt,i){at[pt[1]*7+pt[0]]=i;});
    var bd=makeBoard(api,7,7,function(x,y){
      var i=at[y*7+x];if(i!=null)tap(i);});
    for(var i=0;i<49;i++){var c=bd.cells[i],idx=at[i];
      if(idx==null){paint(c,'','#c9a876');c.disabled=true;continue;}
      var v=st.b[idx];
      paint(c,v?'●':'○','#dcb877',v===1?P1C:v===2?P2C:'rgba(0,0,0,.45)');
      if(idx===st.sel)c.style.outline='3px solid #ffd94d';
      if(st.removing&&removable(idx))c.style.outline='3px solid '+P1C;}
    api.body.appendChild(LG.note('P1 pieces: '+count(1)+' (placed '+st.placed[0]+'/9) · P2 pieces: '+count(2)+' (placed '+st.placed[1]+'/9)'));}
  function endTurn(){
    st.sel=-1;st.removing=false;st.turn=other(st.turn);render();
    var p=st.turn;
    if(st.placed[p-1]>=9&&(count(p)<3||!hasMove(p))){st.over=true;render();
      api.finish(other(p),'Player '+other(p)+' wins — Player '+p+
        (count(p)<3?' is down to '+count(p)+' pieces!':' cannot move!'));return;}
    var ph=phase(p);
    api.setTurn(p,ph==='place'?'place a piece ('+(9-st.placed[p-1])+' left)':
      ph==='fly'?'fly any piece to an empty point':'slide a piece along a line');}
  function afterPlaceOrMove(idx){
    if(Logic.morrisInMill(st.b,idx)&&
       st.b.some(function(v,i){return removable(i);})){
      st.removing=true;st.sel=-1;render();
      api.status('🎯 Mill! Player '+st.turn+' — tap an enemy piece to remove it.');
      api.sound('hit');return;}
    endTurn();}
  function tap(i){if(st.over)return;
    if(st.removing){
      if(!removable(i)){api.sound('click');return;}
      hist.push();st.b[i]=0;api.sound('hit');endTurn();return;}
    var ph=phase(st.turn);
    if(ph==='place'){
      if(st.b[i])return;
      hist.push();st.b[i]=st.turn;st.placed[st.turn-1]++;api.sound('move');
      afterPlaceOrMove(i);return;}
    if(st.b[i]===st.turn){st.sel=st.sel===i?-1:i;api.sound('click');render();return;}
    if(st.sel>=0&&!st.b[i]){
      var ok=ph==='fly'||Logic.morrisAdjacent(st.sel).indexOf(i)>=0;
      if(!ok){api.status('Pieces slide along the lines to a neighbouring point.');return;}
      hist.push();st.b[i]=st.turn;st.b[st.sel]=0;st.sel=-1;api.sound('move');
      afterPlaceOrMove(i);}}
  reset();return{destroy:api.destroy};
};

/* ================= 6. Battleship (pass the device) ================= */
M['battleship']=function(ctx){
  var api=shell(ctx,'Pass-and-play: each player secretly places their fleet (5·4·3·3·2), then take turns firing. The hide screen keeps fleets secret — hand the device over when it shows.');
  var FLEET=[5,4,3,3,2],st;
  function freshPlayer(){return{grid:zeros(100),ships:[],shots:zeros(100)};}
  function reset(){st={phase:'place',turn:1,horiz:true,shipIdx:0,over:false,
      players:[freshPlayer(),freshPlayer()],msg:''};
    render();api.status('🔴 Player 1 — place your fleet in secret.');}
  api.addBtn('New game',reset);
  function hideScreen(nextPhase,nextTurn,text){
    st.phase='hide';st.nextPhase=nextPhase;st.nextTurn=nextTurn;
    api.body.textContent='';
    var box=LG.h('div','g-hide');box.style.textAlign='center';box.style.padding='24px 8px';
    box.appendChild(LG.h('div','',text));
    box.appendChild(LG.btn('🙈 I\'m Player '+nextTurn+' — show me',function(){
      st.phase=nextPhase;st.turn=nextTurn;st.shipIdx=0;render();
      if(nextPhase==='place')api.status((nextTurn===1?'🔴':'🔵')+' Player '+nextTurn+' — place your fleet in secret.');
      else api.setTurn(nextTurn,'tap a square to fire! 💥');}));
    api.body.appendChild(box);
    api.status('🙈 Pass the device to Player '+nextTurn+'.');}
  function autoPlace(p){var pl=st.players[p-1];pl.grid=zeros(100);pl.ships=[];
    FLEET.forEach(function(len){var placed=false,guard=0;
      while(!placed&&guard++<500){
        var horiz=Math.random()<0.5,x=LG.randi(0,9),y=LG.randi(0,9);
        if(Logic.battleshipCanPlace(pl.grid,x,y,len,horiz)){
          var cells=[];for(var i=0;i<len;i++){var idx=(y+(horiz?0:i))*10+x+(horiz?i:0);
            pl.grid[idx]=pl.ships.length+1;cells.push(idx);}
          pl.ships.push({len:len,cells:cells,hits:0});placed=true;}}});}
  function render(){api.body.textContent='';
    if(st.phase==='hide')return;
    var me=st.players[st.turn-1],foe=st.players[other(st.turn)-1];
    if(st.phase==='place'){
      var len=FLEET[st.shipIdx];
      var row=LG.row(
        LG.btn(st.horiz?'↔ Horizontal':'↕ Vertical',function(){st.horiz=!st.horiz;render();}),
        LG.btn('🎲 Random fleet',function(){autoPlace(st.turn);st.shipIdx=FLEET.length;render();}),
        LG.btn('↺ Clear',function(){st.players[st.turn-1]=freshPlayer();st.shipIdx=0;render();}));
      api.body.appendChild(row);
      api.body.appendChild(LG.note(st.shipIdx<FLEET.length?
        'Placing ship '+(st.shipIdx+1)+' of 5 — length '+len+'. Tap its starting square.':
        'Fleet placed! Tap "Done" and pass the device.'));
      var bd=makeBoard(api,10,10,function(x,y){placeTap(x,y);});
      for(var i=0;i<100;i++)paint(bd.cells[i],me.grid[i]?'🚢':'·',
        me.grid[i]?'#bcd6f5':'#dceefb',me.grid[i]?'#123':'rgba(0,0,0,.3)');
      if(st.shipIdx>=FLEET.length)
        api.body.appendChild(LG.btn('✅ Done — hide my fleet',function(){
          if(st.turn===1)hideScreen('place',2,'Player 1\'s fleet is hidden. 🤫');
          else hideScreen('battle',1,'Both fleets are hidden. Battle stations! ⚓');}));
      return;}
    /* battle: show my shots at the enemy */
    api.body.appendChild(LG.note('Your shots at Player '+other(st.turn)+
      ' — 💥 hit · 🌊 miss. Enemy ships left: '+
      foe.ships.filter(function(s){return s.hits<s.cells.length;}).length+'/5'));
    var bd2=makeBoard(api,10,10,function(x,y){fire(y*10+x);});
    for(var j=0;j<100;j++){var s=me.shots[j];
      paint(bd2.cells[j],s===2?'💥':s===1?'🌊':'·',
        s===2?'#f6c1c1':s===1?'#cfe4f7':'#dceefb','#123');}}
  function placeTap(x,y){if(st.shipIdx>=FLEET.length)return;
    var me=st.players[st.turn-1],len=FLEET[st.shipIdx];
    if(!Logic.battleshipCanPlace(me.grid,x,y,len,st.horiz)){
      api.status('That ship doesn\'t fit there — try another square or rotate.');return;}
    var cells=[];
    for(var i=0;i<len;i++){var idx=(y+(st.horiz?0:i))*10+x+(st.horiz?i:0);
      me.grid[idx]=me.ships.length+1;cells.push(idx);}
    me.ships.push({len:len,cells:cells,hits:0});st.shipIdx++;
    api.sound('move');render();}
  function fire(idx){if(st.over)return;
    var me=st.players[st.turn-1],foe=st.players[other(st.turn)-1];
    var r=Logic.battleshipShot(foe.ships,me.shots,idx);
    if(r.result==='repeat'){api.status('You already fired there!');return;}
    foe.ships=r.ships;me.shots=r.shots;render();
    if(r.result==='win'){st.over=true;api.sound('win');
      api.finish(st.turn,'Player '+st.turn+' sinks the whole fleet and wins! ⚓🎉');return;}
    api.sound(r.result==='miss'?'click':'hit');
    var msg=r.result==='miss'?'🌊 Miss!':r.result==='sunk'?
      '💥 Hit — and you SANK their length-'+r.ship.len+' ship!':'💥 Hit!';
    api.status(msg+' Pass the device to Player '+other(st.turn)+'.');
    api.body.appendChild(LG.btn('🙈 Hide & pass to Player '+other(st.turn),function(){
      hideScreen('battle',other(st.turn),msg);}));
    /* lock further firing until passed */
    st.over=true;var keep=st.turn;
    api.body.lastChild.addEventListener('click',function(){st.over=false;st.turn=keep;});}
  reset();return{destroy:api.destroy};
};

/* ================= 7. Mancala (Kalah) ================= */
M['mancala']=function(ctx){
  var api=shell(ctx,'Kalah rules: pick up all stones from one of your pits and sow them anti-clockwise. Last stone in your store = another turn. Last stone in your empty pit captures the opposite pit. Most stones in your store wins.');
  var st;
  function reset(){st={pits:[4,4,4,4,4,4,4,4,4,4,4,4],stores:[0,0],turn:1,over:false};
    hist.clear();render();api.setTurn(1,'tap one of your pits');}
  var hist=history(api,function(){return st;},function(s){st=s;render();api.setTurn(st.turn);});
  api.addBtn('New game',reset);
  function pitBtn(i){var mine=(st.turn===1&&i<6)||(st.turn===2&&i>=6);
    var b=LG.btn(String(st.pits[i]),function(){tap(i);});
    b.style.minWidth='44px';b.style.minHeight='52px';b.style.fontSize='20px';
    b.style.background=mine&&st.pits[i]&&!st.over?(st.turn===1?'#f6c1c1':'#bcd6f5'):'';
    b.setAttribute('aria-label','Pit '+(i+1)+' with '+st.pits[i]+' stones');
    return b;}
  function storeBox(p){var d=LG.h('div','g-store','🏺 '+st.stores[p-1]);
    d.style.fontWeight='700';d.style.padding='14px 6px';d.style.textAlign='center';
    d.style.color=p===1?P1C:P2C;return d;}
  function render(){api.body.textContent='';
    var top=LG.row(storeBox(2));
    for(var i=11;i>=6;i--)top.appendChild(pitBtn(i));
    var bottom=LG.row();
    for(var j=0;j<6;j++)bottom.appendChild(pitBtn(j));
    bottom.appendChild(storeBox(1));
    api.body.appendChild(LG.note('🔵 Player 2 pits (store on the left)'));
    api.body.appendChild(top);api.body.appendChild(bottom);
    api.body.appendChild(LG.note('🔴 Player 1 pits (store on the right)'));}
  function tap(i){if(st.over)return;
    var r=Logic.mancalaMove(st,i);
    if(!r){api.status('Pick one of your own pits that has stones.');return;}
    hist.push();var mover=st.turn;st=r.state;st.over=r.over;api.sound('move');
    render();
    if(r.over){
      if(st.stores[0]===st.stores[1])api.finish(0,'Draw '+st.stores[0]+'–'+st.stores[1]+'!');
      else api.finish(st.stores[0]>st.stores[1]?1:2,
        'Player '+(st.stores[0]>st.stores[1]?1:2)+' wins '+st.stores[0]+'–'+st.stores[1]+'! 🏺');
      return;}
    var note=r.captured?'captured '+r.captured+' stones! ':'';
    if(r.extra)api.setTurn(mover,note+'last stone in your store — go again! 🎉');
    else api.setTurn(st.turn,note);}
  reset();return{destroy:api.destroy};
};

/* ================= 8. Dots & Boxes ================= */
M['dots-boxes']=function(ctx){
  var api=shell(ctx,'Tap an edge between two dots. Complete a box to claim it and take another turn. Most boxes (of 16) wins.');
  var B=4,st;
  function reset(){st={h:zeros((B+1)*B),v:zeros(B*(B+1)),owner:zeros(B*B),
      turn:1,score:[0,0],over:false};
    hist.clear();render();api.setTurn(1,'tap an edge');}
  var hist=history(api,function(){return st;},function(s){st=s;render();api.setTurn(st.turn);});
  api.addBtn('New game',reset);
  function render(){api.body.textContent='';
    var bd=makeBoard(api,9,9,function(x,y){tap(x,y);});
    for(var y=0;y<9;y++)for(var x=0;x<9;x++){var c=bd.cells[y*9+x];
      c.style.fontSize='16px';
      if(x%2===0&&y%2===0)paint(c,'•',null,'#888');
      else if(y%2===0){var hi=(y/2)*B+(x-1)/2,v=st.h[hi];
        paint(c,v?'━━':'┄┄',null,v===1?P1C:v===2?P2C:'rgba(128,128,128,.5)');}
      else if(x%2===0){var vi=((y-1)/2)*(B+1)+x/2,v2=st.v[vi];
        paint(c,v2?'┃':'┆',null,v2===1?P1C:v2===2?P2C:'rgba(128,128,128,.5)');}
      else{var o=st.owner[((y-1)/2)*B+(x-1)/2];
        paint(c,o?'P'+o:'',o===1?'#f6c1c1':o===2?'#bcd6f5':'',o===1?P1C:P2C);}}
    api.body.appendChild(LG.note('Boxes — 🔴 P1: '+st.score[0]+' · 🔵 P2: '+st.score[1]));}
  function tap(x,y){if(st.over)return;
    var isH=y%2===0&&x%2===1,isV=x%2===0&&y%2===1;
    if(!isH&&!isV)return;
    var idx=isH?(y/2)*B+(x-1)/2:((y-1)/2)*(B+1)+x/2;
    var arr=isH?st.h:st.v;
    if(arr[idx])return;
    hist.push();arr[idx]=st.turn;api.sound('move');
    var made=0;
    for(var by=0;by<B;by++)for(var bx=0;bx<B;bx++){
      var oi=by*B+bx;
      if(!st.owner[oi]&&Logic.dotsBoxComplete(st.h,st.v,B,bx,by)){
        st.owner[oi]=st.turn;st.score[st.turn-1]++;made++;}}
    render();
    if(st.score[0]+st.score[1]>=B*B){st.over=true;
      if(st.score[0]===st.score[1])api.finish(0,'Draw '+st.score[0]+'–'+st.score[1]+' boxes!');
      else api.finish(st.score[0]>st.score[1]?1:2,
        'Player '+(st.score[0]>st.score[1]?1:2)+' wins '+st.score[0]+'–'+st.score[1]+' boxes! 📦');
      return;}
    if(made)api.setTurn(st.turn,'box claimed — go again! 🎉');
    else{st.turn=other(st.turn);api.setTurn(st.turn);}}
  reset();return{destroy:api.destroy};
};

/* ================= 9. Hex ================= */
M['hex']=function(ctx){
  var api=shell(ctx,'🔴 Player 1 connects top to bottom, 🔵 Player 2 connects left to right. Tap an empty cell. Someone must win — draws are impossible!');
  var N=9,st;
  function reset(){st={b:zeros(N*N),turn:1,over:false,last:-1};
    hist.clear();render();api.setTurn(1,'connect top ↔ bottom');}
  var hist=history(api,function(){return st;},function(s){st=s;render();api.setTurn(st.turn);});
  api.addBtn('New game',reset);
  function render(){api.body.textContent='';
    api.body.appendChild(LG.note('🔴 top edge — Player 1 starts here'));
    var bd=makeBoard(api,N,N,function(x,y){tap(x,y);});
    for(var i=0;i<N*N;i++){var x=i%N,y=(i/N)|0,c=bd.cells[i];
      c.style.transform='translateX('+(y*7)+'px)';
      var edge=(y===0||y===N-1)?'#f6c1c1':(x===0||x===N-1)?'#bcd6f5':'#e8e2d0';
      paint(c,st.b[i]?'●':'⬡',st.b[i]===1?'#f6c1c1':st.b[i]===2?'#bcd6f5':edge,
        st.b[i]===1?P1C:st.b[i]===2?P2C:'rgba(0,0,0,.35)');
      if(i===st.last)c.style.outline='2px solid #333';}
    api.body.appendChild(LG.note('🔴 bottom edge · 🔵 left ↔ right edges'));}
  function tap(x,y){var i=y*N+x;if(st.over||st.b[i])return;
    hist.push();st.b[i]=st.turn;st.last=i;api.sound('move');render();
    if(Logic.hexWin(st.b,N,st.turn)){st.over=true;
      api.finish(st.turn,'Player '+st.turn+' connects their edges and wins! ⬡🎉');}
    else{st.turn=other(st.turn);
      api.setTurn(st.turn,st.turn===1?'connect top ↔ bottom':'connect left ↔ right');}}
  reset();return{destroy:api.destroy};
};

/* ================= 10. Nim ================= */
M['nim']=function(ctx){
  var api=shell(ctx,'Take any number of stones from ONE heap. Normal play: taking the last stone wins. Misère: taking the last stone LOSES.');
  var st;
  function reset(){st={heaps:[3,5,7],turn:1,misere:st?st.misere:false,over:false};
    hist.clear();render();
    api.setTurn(1,st.misere?'misère — avoid the last stone!':'take the last stone to win');}
  var hist=history(api,function(){return st;},function(s){st=s;render();api.setTurn(st.turn);});
  api.addBtn('New game',reset);
  var modeBtn=api.addBtn('Mode: Normal',function(){
    st.misere=!st.misere;modeBtn.textContent='Mode: '+(st.misere?'Misère 😈':'Normal');reset();});
  function render(){api.body.textContent='';
    st.heaps.forEach(function(n,i){
      var row=LG.row(LG.h('span','','Heap '+(i+1)+': '+'🪨'.repeat(n)||'—'));
      row.firstChild.style.minWidth='190px';
      for(var t=1;t<=n;t++)(function(t){
        row.appendChild(LG.btn('Take '+t,function(){tap(i,t);}));})(t);
      api.body.appendChild(row);});
    if(st.heaps.every(function(n){return !n;}))
      api.body.appendChild(LG.note('All heaps empty.'));}
  function tap(i,t){if(st.over)return;
    var h=Logic.nimApply(st.heaps,i,t);if(!h)return;
    hist.push();var mover=st.turn;st.heaps=h;api.sound('move');render();
    var w=Logic.nimWinner(st.heaps,mover,st.misere);
    if(w){st.over=true;
      api.finish(w,'Player '+mover+' took the last stone — Player '+w+' wins'+
        (st.misere?' (misère)! 😈':'! 🎉'));}
    else{st.turn=other(st.turn);api.setTurn(st.turn);}}
  reset();return{destroy:api.destroy};
};

/* ================= 11. SOS Grid ================= */
M['sos-grid']=function(ctx){
  var api=shell(ctx,'Choose S or O, then tap a square. Every S-O-S line you complete scores a point and gives you another turn. Most points when the grid fills wins.');
  var N=5,st;
  function reset(){st={b:new Array(N*N).fill(''),turn:1,letter:'S',
      score:[0,0],over:false,filled:0};
    hist.clear();render();api.setTurn(1,'place an S or O');}
  var hist=history(api,function(){return st;},function(s){st=s;render();api.setTurn(st.turn);});
  api.addBtn('New game',reset);
  function render(){api.body.textContent='';
    var row=LG.row(
      LG.btn('S'+(st.letter==='S'?' ✓':''),function(){st.letter='S';render();}),
      LG.btn('O'+(st.letter==='O'?' ✓':''),function(){st.letter='O';render();}),
      LG.h('span','','Score — 🔴 P1: '+st.score[0]+' · 🔵 P2: '+st.score[1]));
    api.body.appendChild(row);
    var bd=makeBoard(api,N,N,function(x,y){tap(x,y);});
    for(var i=0;i<N*N;i++){var v=st.b[i];
      paint(bd.cells[i],v,v?'#fff3cf':'#f4f1e6',v==='S'?P1C:P2C);
      bd.cells[i].style.fontWeight='700';}}
  function tap(x,y){var i=y*N+x;if(st.over||st.b[i])return;
    hist.push();st.b[i]=st.letter;st.filled++;
    var made=Logic.sosCount(st.b,N,x,y);
    st.score[st.turn-1]+=made;api.sound(made?'hit':'move');render();
    if(st.filled>=N*N){st.over=true;
      if(st.score[0]===st.score[1])api.finish(0,'Draw '+st.score[0]+'–'+st.score[1]+'!');
      else api.finish(st.score[0]>st.score[1]?1:2,
        'Player '+(st.score[0]>st.score[1]?1:2)+' wins '+st.score[0]+'–'+st.score[1]+'! 🆘');
      return;}
    if(made)api.setTurn(st.turn,'S-O-S! +'+made+' point'+(made>1?'s':'')+' — go again 🎉');
    else{st.turn=other(st.turn);api.setTurn(st.turn);}}
  reset();return{destroy:api.destroy};
};

/* ================= 12. Halma (simplified 8×8) ================= */
M['halma']=function(ctx){
  var api=shell(ctx,'Simplified Halma: race all 10 of your pieces into the opposite corner camp. Step to a neighbouring empty square, or jump over any piece into the empty square beyond — jumps can chain in one turn (tap "End turn" to stop). No captures.');
  var st;
  function camp(p,i){var x=i%8,y=(i/8)|0;
    return p===1?(x+y>=11):(x+y<=3);} /* target camp */
  function reset(){var b=zeros(64);
    for(var i=0;i<64;i++){var x=i%8,y=(i/8)|0;
      if(x+y<=3)b[i]=1;else if(x+y>=11)b[i]=2;}
    st={b:b,turn:1,sel:-1,jumping:-1,over:false};
    hist.clear();render();api.setTurn(1,'race to the bottom-right camp');}
  var hist=history(api,function(){return st;},function(s){st=s;render();api.setTurn(st.turn);});
  api.addBtn('New game',reset);
  var endBtn=api.addBtn('End turn',function(){
    if(st.jumping>=0&&!st.over){st.jumping=-1;st.sel=-1;pass();}});
  function pass(){st.turn=other(st.turn);render();
    api.setTurn(st.turn,st.turn===1?'race to the bottom-right camp':'race to the top-left camp');}
  function movesFor(i){var x=i%8,y=(i/8)|0;
    var ms=Logic.halmaMoves(st.b,x,y);
    return st.jumping>=0?ms.filter(function(m){return m.jump;}):ms;}
  function render(){api.body.textContent='';
    endBtn.disabled=st.jumping<0;
    var targets={};
    if(st.sel>=0)movesFor(st.sel).forEach(function(m){targets[m.to]=m;});
    var bd=makeBoard(api,8,8,function(x,y){tap(y*8+x);});
    for(var i=0;i<64;i++){var c=bd.cells[i],v=st.b[i];
      var bg=camp(2,i)?'#f6c1c1':camp(1,i)?'#bcd6f5':'#e8e2d0';
      paint(c,v?'●':targets[i]?'◎':'',targets[i]?'#ffd94d':bg,
        v===1?P1C:v===2?P2C:'#333');
      if(i===st.sel)c.style.outline='3px solid #ffd94d';}
    var inCamp=function(p){return st.b.filter(function(v,i){
      return v===p&&camp(p,i);}).length;};
    api.body.appendChild(LG.note('In target camp — 🔴 P1: '+inCamp(1)+'/10 · 🔵 P2: '+inCamp(2)+'/10'));}
  function tap(i){if(st.over)return;
    if(st.sel>=0){
      var m=movesFor(st.sel).filter(function(mm){return mm.to===i;})[0];
      if(m){
        if(st.jumping<0)hist.push(); /* one undo per whole turn */
        st.b[i]=st.turn;st.b[st.sel]=0;api.sound(m.jump?'hit':'move');
        var won=st.b.every(function(v,j){return v!==st.turn||camp(st.turn,j);});
        if(won){st.over=true;st.sel=-1;st.jumping=-1;render();
          api.finish(st.turn,'Player '+st.turn+' gets every piece home and wins! 🏁🎉');return;}
        if(m.jump&&Logic.halmaMoves(st.b,i%8,(i/8)|0).some(function(mm){return mm.jump;})){
          st.jumping=i;st.sel=i;render();
          api.setTurn(st.turn,'jump again, or tap "End turn"');return;}
        st.jumping=-1;st.sel=-1;pass();return;}}
    if(st.b[i]===st.turn&&st.jumping<0){
      st.sel=st.sel===i?-1:i;api.sound('click');render();}}
  reset();return{destroy:api.destroy};
};

/* ================= 13. Light Bikes ================= */
M['light-bikes']=function(ctx){
  var api=shell(ctx,'Two bikes, one screen! 🔴 Player 1: W A S D (or the touch buttons). 🔵 Player 2: arrow keys. Don\'t hit walls or trails. First to 5 rounds wins the match.');
  var W=40,H=30,st,running=false;
  var cv=LG.canvas(api.body,W*12,H*12,'Light bikes arena');
  function resetRound(){var board=zeros(W*H);
    st={w:W,h:H,board:board,
      p1:{x:8,y:15,dx:1,dy:0},p2:{x:31,y:15,dx:-1,dy:0},over:false};
    board[15*W+8]=1;board[15*W+31]=2;draw();}
  function draw(){var g=cv.ctx;if(!g)return;
    g.fillStyle='#0b1020';g.fillRect(0,0,cv.w,cv.h);
    for(var i=0;i<st.board.length;i++){if(!st.board[i])continue;
      g.fillStyle=st.board[i]===1?P1C:P2C;
      g.fillRect((i%W)*12,((i/W)|0)*12,11,11);}
    g.fillStyle='#fff';
    g.fillRect(st.p1.x*12+2,st.p1.y*12+2,7,7);
    g.fillRect(st.p2.x*12+2,st.p2.y*12+2,7,7);}
  var startBtn=api.addBtn('▶ Start round',function(){
    if(st.over)resetRound();
    running=!running;
    startBtn.textContent=running?'⏸ Pause':'▶ Start round';
    api.status(running?'🏍️ Go! P1: WASD · P2: arrows':'Paused.');});
  api.addBtn('New match',function(){api.tally[0]=0;api.tally[1]=0;api.score();
    running=false;startBtn.textContent='▶ Start round';resetRound();
    api.status('New match — first to 5 rounds. Tap Start!');});
  function steer(p,dx,dy){var h=p===1?st.p1:st.p2;
    if(h.dx===-dx&&h.dy===-dy)return; /* no reversing */
    h.dx=dx;h.dy=dy;}
  LG.keys(api.bag,{
    w:function(){steer(1,0,-1);},s:function(){steer(1,0,1);},
    a:function(){steer(1,-1,0);},d:function(){steer(1,1,0);},
    ArrowUp:function(){steer(2,0,-1);},ArrowDown:function(){steer(2,0,1);},
    ArrowLeft:function(){steer(2,-1,0);},ArrowRight:function(){steer(2,1,0);}});
  /* touch steering for P1 (and P2) */
  function pad(p,label){var row=LG.row(LG.h('span','',label));
    [['←',-1,0],['↑',0,-1],['↓',0,1],['→',1,0]].forEach(function(d){
      row.appendChild(LG.btn(d[0],function(){steer(p,d[1],d[2]);}));});
    api.body.appendChild(row);}
  pad(1,'🔴 P1 touch:');pad(2,'🔵 P2 touch:');
  api.bag.every(95,function(){
    if(!running||st.over)return;
    var r=Logic.bikesStep(st);
    st.board=r.board;st.p1=r.p1;st.p2=r.p2;draw();
    if(r.winner>=0){st.over=true;running=false;
      startBtn.textContent='▶ Next round';api.sound('hit');
      if(r.winner===0){api.finish(0,'Both bikes crashed — round drawn! 💥',true);}
      else{var matchWon=api.tally[r.winner-1]+1>=5;
        api.finish(r.winner,'Player '+r.winner+' wins the round! 💥'+
        (matchWon?' And the MATCH, first to 5! 🏆':''),!matchWon);}}});
  resetRound();
  api.status('Tap ▶ Start round. P1: WASD · P2: arrow keys.');
  return{destroy:function(){running=false;api.destroy();}};
};

/* ================= 14. Archery Duel ================= */
M['archery-duel']=function(ctx){
  var api=shell(ctx,'10 arrows each, alternating. Set angle and power, mind the wind 🌬️ (it pushes your arrow sideways). Hint: 45° at about 74 power hits the centre with no wind. Rings score 10 (centre) down to 1.');
  var st;
  var cv=LG.canvas(api.body,320,320,'Archery target');
  function slider(label,min,max,val){
    var wrap=LG.h('label','g-slider',label+' ');
    var input=LG.h('input');input.type='range';
    input.min=min;input.max=max;input.value=val;
    input.setAttribute('min',min);input.setAttribute('max',max);
    input.setAttribute('value',val);
    var out=LG.h('span','',String(val));
    api.bag.on(input,'input',function(){out.textContent=input.value;});
    wrap.appendChild(input);wrap.appendChild(out);
    api.body.appendChild(wrap);
    return input;}
  var angleIn=slider('🎯 Angle°',10,80,45);
  var powerIn=slider('💪 Power',10,100,74);
  var fireBtn=LG.btn('🏹 Fire!',function(){fire();});
  api.body.appendChild(LG.row(fireBtn));
  var info=LG.note('');api.body.appendChild(info);
  function reset(){st={turn:1,shots:[0,0],score:[0,0],arrows:[],over:false,
      wind:LG.randi(-5,5)};
    draw();update();
    api.setTurn(1,'arrow 1 of 10 · wind '+windText());}
  api.addBtn('New match',reset);
  function windText(){return st.wind===0?'calm':(st.wind>0?'→ ':'← ')+Math.abs(st.wind);}
  function update(){info.textContent='Score — 🔴 P1: '+st.score[0]+
    ' ('+st.shots[0]+'/10 arrows) · 🔵 P2: '+st.score[1]+
    ' ('+st.shots[1]+'/10 arrows) · 🌬️ wind '+windText();}
  function draw(){var g=cv.ctx;if(!g)return;
    var cx=160,cy=160;
    g.fillStyle='#87b7d9';g.fillRect(0,0,320,320);
    var cols=['#f7f7f7','#f7f7f7','#222','#222','#2b6fe2','#2b6fe2',
              P1C,P1C,'#ffd94d','#ffd94d'];
    for(var r=10;r>=1;r--){g.fillStyle=cols[10-r];g.beginPath();
      g.arc(cx,cy,r*14,0,Math.PI*2);g.fill();
      g.strokeStyle='rgba(0,0,0,.35)';g.stroke();}
    st.arrows.forEach(function(a){
      g.fillStyle=a.p===1?P1C:P2C;g.beginPath();
      g.arc(cx+a.dx*140,cy-a.dy*140,5,0,Math.PI*2);g.fill();
      g.strokeStyle='#fff';g.stroke();});}
  function fire(){if(st.over)return;
    var angle=Number(angleIn.value)||45,power=Number(powerIn.value)||74;
    var r=Logic.archeryShot(angle,power,st.wind);
    /* a whisper of human wobble */
    var dx=r.dx+LG.rand(-0.03,0.03),dy=r.dy+LG.rand(-0.03,0.03);
    var score=Logic.archeryScore(Math.sqrt(dx*dx+dy*dy));
    st.arrows.push({p:st.turn,dx:dx,dy:dy});
    st.score[st.turn-1]+=score;st.shots[st.turn-1]++;
    api.sound(score>=8?'win':score?'hit':'click');draw();
    var msg='Player '+st.turn+' scores '+score+(score===10?' — BULLSEYE! 🎯':
      score===0?' — missed the target!':'')+' ('+angle+'°, power '+power+')';
    if(st.shots[0]>=10&&st.shots[1]>=10){st.over=true;update();
      if(st.score[0]===st.score[1])
        api.finish(0,msg+' Final: draw '+st.score[0]+'–'+st.score[1]+'!');
      else api.finish(st.score[0]>st.score[1]?1:2,
        msg+' Player '+(st.score[0]>st.score[1]?1:2)+' wins the duel '+
        st.score[0]+'–'+st.score[1]+'! 🏹🏆');
      return;}
    st.turn=other(st.turn);st.wind=LG.randi(-5,5);update();
    api.status(msg+' · '+(st.turn===1?'🔴':'🔵')+' Player '+st.turn+
      ' — arrow '+(st.shots[st.turn-1]+1)+' of 10 · wind '+windText());}
  reset();return{destroy:api.destroy};
};

/* ================= 15. Rock Paper Scissors Lizard Spock ================= */
M['rpsls']=function(ctx){
  var api=shell(ctx,'Rock crushes scissors & lizard · paper covers rock & disproves Spock · scissors cut paper & decapitate lizard · lizard eats paper & poisons Spock · Spock smashes scissors & vaporises rock.');
  var CHOICES=[['rock','🪨'],['paper','📄'],['scissors','✂️'],['lizard','🦎'],['spock','🖖']];
  var st;
  function reset(){st={mode:st?st.mode:'2p',phase:'p1',p1:null,round:1};
    render();api.status(st.mode==='cpu'?
      '🤖 Pick your throw against the computer!':
      '🔴 Player 1 — pick in secret, then pass the device.');}
  api.addBtn('New match',function(){api.tally[0]=0;api.tally[1]=0;api.score();reset();});
  var modeBtn=api.addBtn('Mode: 2 players',function(){
    st.mode=st.mode==='2p'?'cpu':'2p';
    modeBtn.textContent='Mode: '+(st.mode==='2p'?'2 players':'vs computer 🤖');
    reset();});
  function emoji(c){return CHOICES.filter(function(x){return x[0]===c;})[0][1];}
  function render(){api.body.textContent='';
    if(st.phase==='hide'){
      var box=LG.h('div','g-hide');box.style.textAlign='center';box.style.padding='24px 8px';
      box.appendChild(LG.h('div','','🔴 Player 1 has locked in. 🤫 Pass the device!'));
      box.appendChild(LG.btn('🔵 I\'m Player 2 — my turn',function(){
        st.phase='p2';render();
        api.status('🔵 Player 2 — pick your throw!');}));
      api.body.appendChild(box);return;}
    var row=LG.row();
    CHOICES.forEach(function(c){
      var b=LG.btn(c[1]+' '+c[0],function(){pick(c[0]);});
      b.style.fontSize='17px';b.style.margin='3px';
      row.appendChild(b);});
    api.body.appendChild(row);
    api.body.appendChild(LG.note('Round '+st.round+
      (st.mode==='cpu'?' · you are 🔴 P1, computer is 🔵 P2':'')));}
  function pick(c){api.sound('click');
    if(st.mode==='cpu'){reveal(c,LG.pick(CHOICES)[0]);return;}
    if(st.phase==='p1'){st.p1=c;st.phase='hide';render();
      api.status('🙈 Locked in! Pass the device to Player 2.');}
    else if(st.phase==='p2'){reveal(st.p1,c);}}
  function reveal(a,b){
    var w=Logic.rpslsWinner(a,b);
    st.phase='p1';st.p1=null;st.round++;render();
    var msg='🔴 '+emoji(a)+' '+a+' vs 🔵 '+emoji(b)+' '+b+' — '+
      (w===0?'a draw!':(w===1?'Player 1':'Player 2')+' wins the round!');
    /* tally via finish(), but keep playing rounds */
    if(w===0){api.status('🤝 '+msg+' Pick again!');api.sound('click');}
    else api.finish(w,msg+' Pick again for the next round.',true);}
  reset();return{destroy:api.destroy};
};

/* ================= 16. Memory Match ================= */
M['memory-match']=function(ctx){
  var api=shell(ctx,'Flip two cards. Match a pair to score and go again; miss and the turn passes. Fewest moves / fastest time is the solo challenge — the timer starts on your first flip.');
  var FACES=['🍎','🚀','🐙','🎸','🌵','🦋','🍕','⚽','🎈','🦉','🍩','🚗'];
  var st,timerOn=false;
  function reset(pairs){pairs=pairs||st&&st.pairs||8;
    st={pairs:pairs,deck:Logic.memoryDeck(FACES.slice(0,pairs)),
      open:[],matched:zeros(pairs*2),turn:1,score:[0,0],moves:0,
      seconds:0,started:false,over:false,lock:false};
    timerOn=false;render();
    api.setTurn(1,'flip two cards · '+pairs+' pairs');}
  [6,8,12].forEach(function(p){
    api.addBtn(p*2+' cards',function(){reset(p);});});
  api.addBtn('New game',function(){reset();});
  api.bag.every(1000,function(){
    if(timerOn&&!st.over){st.seconds++;renderInfo();}});
  var info=null;
  function renderInfo(){if(info)info.textContent=
    '⏱️ '+LG.fmtTime(st.seconds)+' · moves: '+st.moves+
    ' · pairs — 🔴 P1: '+st.score[0]+' · 🔵 P2: '+st.score[1];}
  function render(){api.body.textContent='';
    info=LG.note('');api.body.appendChild(info);renderInfo();
    var cols=st.pairs===6?4:st.pairs===8?4:6;
    var bd=makeBoard(api,cols,(st.pairs*2)/cols,function(x,y){flip(y*cols+x);});
    for(var i=0;i<st.deck.length;i++){var c=bd.cells[i];
      var faceUp=st.matched[i]||st.open.indexOf(i)>=0;
      paint(c,faceUp?st.deck[i]:'❓',
        st.matched[i]?'#cdeac0':faceUp?'#fff3cf':'#bcd6f5','#333');
      c.style.fontSize='26px';}}
  function flip(i){if(st.over||st.lock||st.matched[i]||
      st.open.indexOf(i)>=0)return;
    if(!st.started){st.started=true;timerOn=true;}
    st.open.push(i);api.sound('click');render();
    if(st.open.length<2)return;
    st.moves++;var a=st.open[0],b=st.open[1];
    if(st.deck[a]===st.deck[b]){
      st.matched[a]=st.matched[b]=1;st.open=[];
      st.score[st.turn-1]++;api.sound('hit');render();
      if(st.score[0]+st.score[1]>=st.pairs){st.over=true;timerOn=false;
        var tail=' in '+st.moves+' moves, '+LG.fmtTime(st.seconds)+'!';
        if(st.score[0]===st.score[1])
          api.finish(0,'Draw '+st.score[0]+'–'+st.score[1]+' pairs'+tail);
        else api.finish(st.score[0]>st.score[1]?1:2,
          'Player '+(st.score[0]>st.score[1]?1:2)+' wins '+
          st.score[0]+'–'+st.score[1]+' pairs'+tail+' 🧠');
        return;}
      api.setTurn(st.turn,'pair matched — go again! 🎉');renderInfo();
    }else{
      st.lock=true;render();
      api.bag.after(850,function(){
        st.open=[];st.lock=false;st.turn=other(st.turn);
        render();api.setTurn(st.turn,'no match — your flip');});}}
  reset(8);return{destroy:api.destroy};
};

/* ================= 17. Noughts Variants ================= */
M['noughts-variants']=function(ctx){
  var api=shell(ctx,'Bigger noughts & crosses: pick a board size and how many in a row wins. ❌ Player 1 starts.');
  var st;
  function reset(n,k){n=n||st&&st.n||4;k=k||st&&st.k||4;
    st={n:n,k:k,b:zeros(n*n),turn:1,over:false,filled:0};
    hist.clear();render();
    api.setTurn(1,n+'×'+n+' board, '+k+' in a row wins');}
  var hist=history(api,function(){return st;},function(s){st=s;render();api.setTurn(st.turn);});
  [[4,4],[5,4],[5,5]].forEach(function(cfg){
    api.addBtn(cfg[0]+'×'+cfg[0]+' · '+cfg[1]+' in a row',
      function(){reset(cfg[0],cfg[1]);});});
  api.addBtn('New game',function(){reset();});
  function render(){api.body.textContent='';
    var bd=makeBoard(api,st.n,st.n,function(x,y){tap(x,y);});
    for(var i=0;i<st.n*st.n;i++){var v=st.b[i];
      paint(bd.cells[i],v===1?'✕':v===2?'○':'','#f4f1e6',
        v===1?P1C:P2C);
      bd.cells[i].style.fontWeight='700';bd.cells[i].style.fontSize='30px';}}
  function tap(x,y){var i=y*st.n+x;if(st.over||st.b[i])return;
    hist.push();st.b[i]=st.turn;st.filled++;api.sound('move');render();
    var w=Logic.noughtsWin(st.b,st.n,st.k);
    if(w){st.over=true;
      api.finish(w,'Player '+w+' gets '+st.k+' in a row and wins! 🎉');}
    else if(st.filled>=st.n*st.n){st.over=true;
      api.finish(0,'Board full — it\'s a draw!');}
    else{st.turn=other(st.turn);api.setTurn(st.turn);}}
  reset(4,4);return{destroy:api.destroy};
};

/* ================= 18. Word Duel ================= */
M['word-duel']=function(ctx){
  var api=shell(ctx,'You get a category and a starting letter. Type a matching word from that category before the 30-second timer runs out — longer words score more. No repeats! 6 turns each, highest score wins.');
  var CATS=Object.keys(WORD_CATEGORIES),st,running=false;
  var prompt=LG.h('div','g-prompt','');prompt.style.fontWeight='700';
  prompt.style.fontSize='1.1em';api.body.appendChild(prompt);
  var input=LG.h('input');input.type='text';
  input.setAttribute('placeholder','Type your word…');
  input.setAttribute('aria-label','Your word');
  input.style.fontSize='18px';input.style.padding='8px';
  var submitBtn=LG.btn('✔ Submit',function(){submit();});
  api.body.appendChild(LG.row(input,submitBtn));
  var info=LG.note('');api.body.appendChild(info);
  api.bag.on(input,'keydown',function(e){
    if(e.key==='Enter')submit();});
  function pickPrompt(){
    for(var tries=0;tries<60;tries++){
      var cat=LG.pick(CATS),list=WORD_CATEGORIES[cat];
      var letters={};
      list.forEach(function(w){
        if(st.used.indexOf(w)<0)letters[w.charAt(0)]=
          (letters[w.charAt(0)]||0)+1;});
      var good=Object.keys(letters).filter(function(l){return letters[l]>=1;});
      if(good.length)return{cat:cat,letter:LG.pick(good)};}
    return{cat:'Animals',letter:'c'};}
  function reset(){st={turn:1,score:[0,0],used:[],turnsLeft:[6,6],
      time:30,over:false,cat:'',letter:''};
    running=false;nextTurn(true);}
  api.addBtn('New match',reset);
  function show(){
    prompt.textContent=st.over?'🏁 Match over!':
      'Category: '+st.cat+' · starts with "'+st.letter.toUpperCase()+'"';
    info.textContent='⏱️ '+st.time+'s · score — 🔴 P1: '+st.score[0]+
      ' · 🔵 P2: '+st.score[1]+' · turns left: '+st.turnsLeft[0]+
      ' / '+st.turnsLeft[1]+
      (st.used.length?' · used: '+st.used.join(', '):'');}
  function nextTurn(first){
    if(st.turnsLeft[0]<=0&&st.turnsLeft[1]<=0){endMatch();return;}
    var pr=pickPrompt();st.cat=pr.cat;st.letter=pr.letter;st.time=30;
    input.value='';show();running=true;
    api.setTurn(st.turn,st.cat+' starting with "'+st.letter.toUpperCase()+
      '" — 30 seconds!');}
  function endMatch(){st.over=true;running=false;show();
    if(st.score[0]===st.score[1])
      api.finish(0,'Draw '+st.score[0]+'–'+st.score[1]+' points!');
    else api.finish(st.score[0]>st.score[1]?1:2,
      'Player '+(st.score[0]>st.score[1]?1:2)+' wins the word duel '+
      st.score[0]+'–'+st.score[1]+'! 🔤🏆');}
  function passTurn(){st.turnsLeft[st.turn-1]--;
    if(st.turnsLeft[0]<=0&&st.turnsLeft[1]<=0){endMatch();return;}
    st.turn=other(st.turn);
    if(st.turnsLeft[st.turn-1]<=0)st.turn=other(st.turn);
    nextTurn();}
  function submit(){if(st.over||!running)return;
    var w=String(input.value||'').trim().toLowerCase();
    if(!w)return;
    if(Logic.wordValid(w,st.cat,st.letter,st.used)){
      st.used.push(w);st.score[st.turn-1]+=w.length;
      api.sound('hit');
      api.status('✅ "'+w+'" scores '+w.length+' points for Player '+st.turn+'!');
      passTurn();
    }else{
      api.sound('click');
      api.status('❌ "'+w+'" doesn\'t count — it must be a '+st.cat+
        ' word starting with "'+st.letter.toUpperCase()+'" and not used before. Timer still running!');}}
  api.bag.every(1000,function(){
    if(!running||st.over)return;
    st.time--;show();
    if(st.time<=0){api.sound('lose');
      api.status('⏰ Time up, Player '+st.turn+'!');
      passTurn();}});
  reset();
  return{destroy:function(){running=false;api.destroy();}};
};

})();
