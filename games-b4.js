/* LAZER Games batch 4 — logic puzzles. Original code and generated data only.
   No external assets, datasets or copied puzzle content. */
(function(){
'use strict';
var LG=window.LG, M=window.LazerGameModules=window.LazerGameModules||{};
var PAL=['#e5484d','#3e9b4f','#3b82c4','#e8a13a','#8b5cf6','#14b8a6','#ec4899','#64748b'];
var PALNAME=['Red','Green','Blue','Amber','Purple','Teal','Pink','Grey'];
function R(rng){return rng||Math.random;}
function ri(rng,a,b){return a+Math.floor(R(rng)()*(b-a+1));}
function pick(rng,a){return a[Math.floor(R(rng)()*a.length)];}
function shuf(rng,a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(R(rng)()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;}
function range(n){var a=[];for(var i=0;i<n;i++)a.push(i);return a;}
function key(x,y){return x+','+y;}
function clearEl(el){while(el.firstChild)el.removeChild(el.firstChild);el.textContent='';}
function wrapCtx(ctx){
  ctx=ctx||{};
  return{
    root:ctx.root,
    score:function(n){try{if(typeof ctx.setScore==='function')ctx.setScore(n);}catch(e){}},
    status:function(t){try{if(typeof ctx.setStatus==='function')ctx.setStatus(t);}catch(e){}},
    win:function(t){try{if(typeof ctx.win==='function')ctx.win(t);}catch(e){}},
    over:function(t){try{if(typeof ctx.gameOver==='function')ctx.gameOver(t);}catch(e){}},
    sound:function(n){try{if(typeof ctx.sound==='function')ctx.sound(n);}catch(e){}},
    best:function(n){try{if(typeof ctx.best==='function')ctx.best(n);}catch(e){}}
  };
}
function shell(ctx,title,desc){
  var c=wrapCtx(ctx),bag=LG.bag(),root=c.root;
  root.appendChild(LG.h('h3','g-title',title));
  if(desc)root.appendChild(LG.note(desc));
  var info=LG.h('div','g-info','');root.appendChild(info);
  var won=false;
  var api={c:c,bag:bag,root:root,info:info,
    say:function(t){info.textContent=t;c.status(t);},
    score:function(n){c.score(n);},
    win:function(t,score){if(won)return;won=true;api.say(t);if(score!=null){c.score(score);c.best(score);}c.sound('win');c.win(t);},
    over:function(t,score){api.say(t);if(score!=null)c.score(score);c.sound('lose');c.over(t);},
    resetWin:function(){won=false;},
    isWon:function(){return won;},
    destroy:function(){bag.destroy();}
  };
  return api;
}
function btnRow(){var r=LG.h('div','g-row');for(var i=0;i<arguments.length;i++)if(arguments[i])r.appendChild(arguments[i]);return r;}
function diffRow(labels,cur,fn){
  var r=LG.h('div','g-row g-diff');
  labels.forEach(function(l,i){var b=LG.btn(l,function(){fn(i);});if(i===cur)b.classList.add('g-active');b.setAttribute('aria-pressed',i===cur?'true':'false');r.appendChild(b);});
  return r;
}
function numPad(max,fn,allowZero){
  var r=LG.h('div','g-row g-pad');
  var start=allowZero?0:1;
  for(var n=start;n<=max;n++)(function(n){r.appendChild(LG.btn(String(n),function(){fn(n);}));})(n);
  r.appendChild(LG.btn('⌫ Erase',function(){fn(0,true);}));
  return r;
}
function gridBox(parent,cols,rows,onCell,cls){
  var holder=LG.h('div','g-board-holder');parent.appendChild(holder);
  var b=LG.board(holder,cols,rows,onCell,cls||'');
  b.holder=holder;return b;
}
function styleCell(cell,bg,fg){if(bg)cell.style.background=bg;if(fg)cell.style.color=fg;}

/* ---------------- pure generators / logic (exposed for tests) ---------------- */
var L={};

/* Minesweeper */
L.mines=function(w,h,count,fx,fy,rng){
  var banned={};for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++)banned[key(fx+dx,fy+dy)]=1;
  var spots=[];for(var y=0;y<h;y++)for(var x=0;x<w;x++)if(!banned[key(x,y)])spots.push([x,y]);
  spots=shuf(rng,spots).slice(0,Math.min(count,spots.length));
  var mine={},adj=[];
  spots.forEach(function(p){mine[key(p[0],p[1])]=1;});
  for(var yy=0;yy<h;yy++){adj.push([]);for(var xx=0;xx<w;xx++){var n=0;
    for(var ddy=-1;ddy<=1;ddy++)for(var ddx=-1;ddx<=1;ddx++)if(mine[key(xx+ddx,yy+ddy)])n++;
    adj[yy].push(n);}}
  return{w:w,h:h,mines:spots,mine:mine,adj:adj};
};

/* Sudoku */
function sudokuSolution(rng){
  var base=3,side=9;
  function pattern(r,c){return (base*(r%base)+Math.floor(r/base)+c)%side;}
  var rows=[],cols=[];
  shuf(rng,[0,1,2]).forEach(function(g){shuf(rng,[0,1,2]).forEach(function(r){rows.push(g*3+r);});});
  shuf(rng,[0,1,2]).forEach(function(g){shuf(rng,[0,1,2]).forEach(function(c){cols.push(g*3+c);});});
  var nums=shuf(rng,[1,2,3,4,5,6,7,8,9]);
  return rows.map(function(r){return cols.map(function(c){return nums[pattern(r,c)];});});
}
function sudokuCount(grid,limit){
  var g=grid.map(function(r){return r.slice();}),count=0;
  function ok(x,y,v){for(var i=0;i<9;i++)if(g[y][i]===v||g[i][x]===v)return false;
    var bx=x-x%3,by=y-y%3;for(var j=0;j<3;j++)for(var i2=0;i2<3;i2++)if(g[by+j][bx+i2]===v)return false;return true;}
  (function solve(){
    if(count>=limit)return;
    var best=null,bestOpts=null;
    for(var y=0;y<9;y++)for(var x=0;x<9;x++)if(!g[y][x]){
      var opts=[];for(var v=1;v<=9;v++)if(ok(x,y,v))opts.push(v);
      if(!opts.length)return;
      if(!bestOpts||opts.length<bestOpts.length){best=[x,y];bestOpts=opts;if(opts.length===1)break;}
    }
    if(!best){count++;return;}
    for(var i=0;i<bestOpts.length;i++){g[best[1]][best[0]]=bestOpts[i];solve();g[best[1]][best[0]]=0;if(count>=limit)return;}
  })();
  return count;
}
L.sudoku=function(holes,rng){
  var sol=sudokuSolution(rng),puz=sol.map(function(r){return r.slice();});
  var cells=shuf(rng,range(81)),removed=0;
  for(var i=0;i<cells.length&&removed<holes;i++){
    var x=cells[i]%9,y=Math.floor(cells[i]/9),keep=puz[y][x];
    puz[y][x]=0;
    if(sudokuCount(puz,2)!==1)puz[y][x]=keep;else removed++;
  }
  return{puzzle:puz,solution:sol,removed:removed};
};
L.sudokuCount=sudokuCount;

/* Latin square (KenKen / Futoshiki / Hitori base) */
L.latin=function(n,rng){
  var rows=shuf(rng,range(n)),cols=shuf(rng,range(n)),syms=shuf(rng,range(n).map(function(i){return i+1;}));
  return rows.map(function(r){return cols.map(function(c){return syms[(r+c)%n];});});
};

/* KenKen */
L.kenken=function(n,rng){
  var sol=L.latin(n,rng),owner={},cages=[];
  var cells=shuf(rng,range(n*n));
  cells.forEach(function(idx){
    var x=idx%n,y=Math.floor(idx/n);
    if(owner[key(x,y)]!=null)return;
    var maxSize=n>=6?4:3,size=ri(rng,1,maxSize),cage=[[x,y]];
    owner[key(x,y)]=cages.length;
    while(cage.length<size){
      var frontier=[];
      cage.forEach(function(p){[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){
        var nx=p[0]+d[0],ny=p[1]+d[1];
        if(nx>=0&&ny>=0&&nx<n&&ny<n&&owner[key(nx,ny)]==null)frontier.push([nx,ny]);});});
      if(!frontier.length)break;
      var nxt=pick(rng,frontier);cage.push(nxt);owner[key(nxt[0],nxt[1])]=cages.length;
    }
    cages.push(cage);
  });
  var cageInfo=cages.map(function(cage){
    var vals=cage.map(function(p){return sol[p[1]][p[0]];}),op,clue;
    if(cage.length===1){op='=';clue=vals[0];}
    else if(cage.length===2){
      var a=Math.max(vals[0],vals[1]),b=Math.min(vals[0],vals[1]),opts=['+','×','−'];
      if(a%b===0)opts.push('÷');
      op=pick(rng,opts);
      clue=op==='+'?a+b:op==='×'?a*b:op==='−'?a-b:a/b;
    }else{
      op=pick(rng,['+','×']);
      clue=vals.reduce(function(s,v){return op==='+'?s+v:s*v;},op==='+'?0:1);
    }
    return{cells:cage,op:op,clue:clue};
  });
  return{n:n,solution:sol,cages:cageInfo,owner:owner};
};
L.kenkenCageOk=function(vals,op,clue){
  if(vals.some(function(v){return !v;}))return false;
  if(op==='=')return vals[0]===clue;
  if(op==='+')return vals.reduce(function(a,b){return a+b;},0)===clue;
  if(op==='×')return vals.reduce(function(a,b){return a*b;},1)===clue;
  if(op==='−')return Math.abs(vals[0]-vals[1])===clue;
  if(op==='÷'){var a=Math.max(vals[0],vals[1]),b=Math.min(vals[0],vals[1]);return b!==0&&a/b===clue;}
  return false;
};

/* Nonogram */
L.nonogramClues=function(line){
  var out=[],run=0;
  line.forEach(function(v){if(v)run++;else if(run){out.push(run);run=0;}});
  if(run)out.push(run);
  return out.length?out:[0];
};
L.nonogram=function(n,rng){
  var pic,tries=0;
  do{
    pic=[];var density=0.35+R(rng)()*0.25;
    for(var y=0;y<n;y++){pic.push([]);for(var x=0;x<n;x++)pic[y].push(R(rng)()<density?1:0);}
    tries++;
  }while(tries<60&&pic.some(function(row){var s=row.reduce(function(a,b){return a+b;},0);return s===0||s===n;}));
  var rowClues=pic.map(function(r){return L.nonogramClues(r);});
  var colClues=range(n).map(function(x){return L.nonogramClues(pic.map(function(r){return r[x];}));});
  return{n:n,picture:pic,rowClues:rowClues,colClues:colClues};
};

/* Sliding puzzle: shuffle by legal moves, so always solvable */
L.sliding=function(n,moves,rng){
  var tiles=range(n*n-1).map(function(i){return i+1;});tiles.push(0);
  var blank=n*n-1,last=-1;
  for(var i=0;i<moves;i++){
    var bx=blank%n,by=Math.floor(blank/n),opts=[];
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){
      var nx=bx+d[0],ny=by+d[1];
      if(nx>=0&&ny>=0&&nx<n&&ny<n&&ny*n+nx!==last)opts.push(ny*n+nx);});
    var t=pick(rng,opts);tiles[blank]=tiles[t];tiles[t]=0;last=blank;blank=t;
  }
  if(tiles.every(function(v,i){return v===(i+1)%(n*n);}))return L.sliding(n,moves+7,rng);
  return{n:n,tiles:tiles};
};
L.slidingSolved=function(tiles){return tiles.every(function(v,i){return v===(i+1)%tiles.length;});};

/* Lights Out: generated by random presses from all-off, so solvable */
L.lightsOut=function(n,presses,rng){
  var grid=range(n).map(function(){return range(n).map(function(){return 0;});});
  var sol=[];
  for(var i=0;i<presses;i++){
    var x=ri(rng,0,n-1),y=ri(rng,0,n-1);
    sol.push([x,y]);L.lightsPress(grid,x,y);
  }
  if(grid.every(function(r){return r.every(function(v){return !v;});}))return L.lightsOut(n,presses+3,rng);
  return{n:n,grid:grid,solutionPresses:sol};
};
L.lightsPress=function(grid,x,y){
  [[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){
    var nx=x+d[0],ny=y+d[1];
    if(grid[ny]&&grid[ny][nx]!=null)grid[ny][nx]^=1;});
  return grid;
};

/* Number 24: exact fraction solver, no eval anywhere */
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){var t=a%b;a=b;b=t;}return a||1;}
function frac(n,d){if(d<0){n=-n;d=-d;}var g=gcd(n,d);return[n/g,d/g];}
L.solve24=function(nums){
  var items=nums.map(function(n){return{v:[n,1],e:String(n)};});
  function search(list){
    if(list.length===1)return(list[0].v[0]===24&&list[0].v[1]===1)?list[0].e:null;
    for(var i=0;i<list.length;i++)for(var j=0;j<list.length;j++){
      if(i===j)continue;
      var a=list[i],b=list[j],rest=list.filter(function(_,k){return k!==i&&k!==j;});
      var combos=[
        [frac(a.v[0]*b.v[1]+b.v[0]*a.v[1],a.v[1]*b.v[1]),'('+a.e+'+'+b.e+')'],
        [frac(a.v[0]*b.v[1]-b.v[0]*a.v[1],a.v[1]*b.v[1]),'('+a.e+'-'+b.e+')'],
        [frac(a.v[0]*b.v[0],a.v[1]*b.v[1]),'('+a.e+'*'+b.e+')']
      ];
      if(b.v[0]!==0)combos.push([frac(a.v[0]*b.v[1],a.v[1]*b.v[0]),'('+a.e+'/'+b.e+')']);
      for(var k=0;k<combos.length;k++){
        var found=search(rest.concat([{v:combos[k][0],e:combos[k][1]}]));
        if(found)return found;
      }
    }
    return null;
  }
  return search(items);
};
L.number24=function(rng){
  for(var t=0;t<500;t++){
    var nums=[ri(rng,1,9),ri(rng,1,9),ri(rng,1,9),ri(rng,1,9)];
    var sol=L.solve24(nums);
    if(sol)return{numbers:nums,solution:sol};
  }
  return{numbers:[3,3,8,8],solution:'(8/(3-(8/3)))'};
};
/* Safe arithmetic evaluator: tokenizer + recursive descent. */
L.evalExpr=function(str){
  var s=String(str).replace(/×/g,'*').replace(/÷/g,'/').replace(/\s+/g,''),pos=0,used=[];
  if(!s||/[^0-9+\-*/().]/.test(s))throw new Error('Bad characters');
  function peek(){return s[pos];}
  function expr(){var v=term();while(peek()==='+'||peek()==='-'){var op=s[pos++];var r=term();v=op==='+'?v+r:v-r;}return v;}
  function term(){var v=factor();while(peek()==='*'||peek()==='/'){var op=s[pos++];var r=factor();if(op==='/'&&r===0)throw new Error('Divide by zero');v=op==='*'?v*r:v/r;}return v;}
  function factor(){
    if(peek()==='('){pos++;var v=expr();if(peek()!==')')throw new Error('Missing )');pos++;return v;}
    if(peek()==='-'){pos++;return -factor();}
    var m=/^\d+(\.\d+)?/.exec(s.slice(pos));
    if(!m)throw new Error('Expected a number');
    pos+=m[0].length;used.push(parseFloat(m[0]));return parseFloat(m[0]);
  }
  var value=expr();
  if(pos!==s.length)throw new Error('Trailing characters');
  return{value:value,used:used};
};

/* Kakuro: white block with row/column runs, digits distinct in each run */
L.kakuro=function(n,rng){ /* n = white block size 3 or 4 */
  var sol=null;
  for(var attempt=0;attempt<200&&!sol;attempt++){
    var g=range(n).map(function(){return range(n).map(function(){return 0;});});
    var order=shuf(rng,range(n*n));
    var ok=(function fill(i){
      if(i>=order.length)return true;
      var x=order[i]%n,y=Math.floor(order[i]/n);
      var cand=shuf(rng,[1,2,3,4,5,6,7,8,9]);
      for(var k=0;k<cand.length;k++){
        var v=cand[k],bad=false;
        for(var j=0;j<n;j++)if(g[y][j]===v||g[j][x]===v)bad=true;
        if(bad)continue;
        g[y][x]=v;if(fill(i+1))return true;g[y][x]=0;
      }
      return false;
    })(0);
    if(ok)sol=g;
  }
  var rowSums=sol.map(function(r){return r.reduce(function(a,b){return a+b;},0);});
  var colSums=range(n).map(function(x){return sol.reduce(function(a,r){return a+r[x];},0);});
  return{n:n,solution:sol,rowSums:rowSums,colSums:colSums};
};

/* Slitherlink: boundary of a random polyomino = one loop (checked) */
L.slitherlink=function(n,rng){
  for(var attempt=0;attempt<300;attempt++){
    var inside={},cells=[[ri(rng,0,n-1),ri(rng,0,n-1)]];
    inside[key(cells[0][0],cells[0][1])]=1;
    var target=ri(rng,Math.floor(n*n*0.35),Math.floor(n*n*0.65));
    while(cells.length<target){
      var frontier=[];
      cells.forEach(function(p){[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){
        var nx=p[0]+d[0],ny=p[1]+d[1];
        if(nx>=0&&ny>=0&&nx<n&&ny<n&&!inside[key(nx,ny)])frontier.push([nx,ny]);});});
      if(!frontier.length)break;
      var nxt=pick(rng,frontier);
      if(!inside[key(nxt[0],nxt[1])]){inside[key(nxt[0],nxt[1])]=1;cells.push(nxt);}
    }
    /* edges: h[y][x] top edge of cell row y (y 0..n), v[y][x] left edge (x 0..n) */
    var h=range(n+1).map(function(){return range(n).map(function(){return 0;});});
    var v=range(n).map(function(){return range(n+1).map(function(){return 0;});});
    for(var y=0;y<n;y++)for(var x=0;x<n;x++){
      var inn=!!inside[key(x,y)];
      if(inn!==!!inside[key(x,y-1)])h[y][x]=1;
      if(y===n-1&&inn)h[n][x]=1;
      if(inn!==!!inside[key(x-1,y)])v[y][x]=1;
      if(x===n-1&&inn)v[y][n]=1;
    }
    if(!L.slitherIsLoop(n,h,v))continue;
    var clues=range(n).map(function(cy){return range(n).map(function(cx){
      var c=h[cy][cx]+h[cy+1][cx]+v[cy][cx]+v[cy][cx+1];
      return R(rng)()<0.62?c:-1; /* -1 = hidden */
    });});
    return{n:n,h:h,v:v,clues:clues,inside:inside};
  }
  return null;
};
L.slitherIsLoop=function(n,h,v){
  var deg={},edges=[];
  function add(a,b){deg[a]=(deg[a]||0)+1;deg[b]=(deg[b]||0)+1;edges.push([a,b]);}
  for(var y=0;y<=n;y++)for(var x=0;x<n;x++)if(h[y][x])add(key(x,y),key(x+1,y));
  for(var y2=0;y2<n;y2++)for(var x2=0;x2<=n;x2++)if(v[y2][x2])add(key(x2,y2),key(x2,y2+1));
  if(!edges.length)return false;
  for(var k in deg)if(deg[k]!==2)return false;
  var adj={};edges.forEach(function(e){(adj[e[0]]=adj[e[0]]||[]).push(e[1]);(adj[e[1]]=adj[e[1]]||[]).push(e[0]);});
  var seen={},stack=[edges[0][0]];seen[stack[0]]=1;
  while(stack.length){var cur=stack.pop();(adj[cur]||[]).forEach(function(nx){if(!seen[nx]){seen[nx]=1;stack.push(nx);}});}
  return Object.keys(seen).length===Object.keys(deg).length;
};
L.slitherCluesOk=function(n,h,v,clues){
  for(var y=0;y<n;y++)for(var x=0;x<n;x++){
    if(clues[y][x]<0)continue;
    if(h[y][x]+h[y+1][x]+v[y][x]+v[y][x+1]!==clues[y][x])return false;
  }
  return true;
};

/* Hitori */
L.hitori=function(n,rng){
  var base=L.latin(n,rng),shaded={},order=shuf(rng,range(n*n));
  order.forEach(function(idx){
    var x=idx%n,y=Math.floor(idx/n);
    if(R(rng)()>0.32)return;
    var adj=[[1,0],[-1,0],[0,1],[0,-1]].some(function(d){return shaded[key(x+d[0],y+d[1])];});
    if(adj)return;
    shaded[key(x,y)]=1;
    if(!L.hitoriWhitesConnected(n,shaded))delete shaded[key(x,y)];
  });
  var grid=base.map(function(r){return r.slice();});
  Object.keys(shaded).forEach(function(k){
    var p=k.split(',').map(Number),x=p[0],y=p[1];
    /* copy a white neighbour-row digit so shading is actually needed */
    var donors=[];
    for(var i=0;i<n;i++){if(i!==x&&!shaded[key(i,y)])donors.push(base[y][i]);
      if(i!==y&&!shaded[key(x,i)])donors.push(base[i][x]);}
    if(donors.length)grid[y][x]=pick(rng,donors);
  });
  if(Object.keys(shaded).length<3)return L.hitori(n,rng);
  return{n:n,grid:grid,solutionShaded:shaded};
};
L.hitoriWhitesConnected=function(n,shaded){
  var whites=[];
  for(var y=0;y<n;y++)for(var x=0;x<n;x++)if(!shaded[key(x,y)])whites.push([x,y]);
  if(!whites.length)return false;
  var seen={},stack=[whites[0]];seen[key(whites[0][0],whites[0][1])]=1;
  while(stack.length){var cur=stack.pop();
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){
      var nx=cur[0]+d[0],ny=cur[1]+d[1];
      if(nx>=0&&ny>=0&&nx<n&&ny<n&&!shaded[key(nx,ny)]&&!seen[key(nx,ny)]){seen[key(nx,ny)]=1;stack.push([nx,ny]);}});}
  return Object.keys(seen).length===whites.length;
};
L.hitoriOk=function(n,grid,shaded){
  for(var y=0;y<n;y++)for(var x=0;x<n;x++){
    if(shaded[key(x,y)]&&(shaded[key(x+1,y)]||shaded[key(x,y+1)]))return false;
    if(!shaded[key(x,y)]){
      for(var i=0;i<n;i++){
        if(i!==x&&!shaded[key(i,y)]&&grid[y][i]===grid[y][x])return false;
        if(i!==y&&!shaded[key(x,i)]&&grid[i][x]===grid[y][x])return false;
      }
    }
  }
  return L.hitoriWhitesConnected(n,shaded);
};

/* Futoshiki */
L.futoshiki=function(n,givens,ineqCount,rng){
  var sol=L.latin(n,rng),ineqs=[],seen={};
  var pairs=[];
  for(var y=0;y<n;y++)for(var x=0;x<n;x++){
    if(x+1<n)pairs.push([[x,y],[x+1,y]]);
    if(y+1<n)pairs.push([[x,y],[x,y+1]]);
  }
  shuf(rng,pairs).slice(0,ineqCount).forEach(function(pr){
    var a=pr[0],b=pr[1];
    var big=sol[a[1]][a[0]]>sol[b[1]][b[0]]?a:b,small=big===a?b:a;
    ineqs.push({big:big,small:small});
  });
  var puzzle=range(n).map(function(){return range(n).map(function(){return 0;});});
  shuf(rng,range(n*n)).slice(0,givens).forEach(function(idx){
    puzzle[Math.floor(idx/n)][idx%n]=sol[Math.floor(idx/n)][idx%n];});
  return{n:n,solution:sol,puzzle:puzzle,inequalities:ineqs};
};
L.futoshikiOk=function(n,grid,ineqs){
  for(var y=0;y<n;y++)for(var x=0;x<n;x++){
    var v=grid[y][x];if(v<1||v>n)return false;
    for(var i=0;i<n;i++){if(i!==x&&grid[y][i]===v)return false;if(i!==y&&grid[i][x]===v)return false;}
  }
  return ineqs.every(function(q){return grid[q.big[1]][q.big[0]]>grid[q.small[1]][q.small[0]];});
};

/* Flow Link: snake path split into coloured segments => solvable tiling */
L.flow=function(n,colours,rng){
  var snake=[];
  for(var y=0;y<n;y++){
    var xs=range(n);if(y%2)xs.reverse();
    xs.forEach(function(x){snake.push([x,y]);});
  }
  if(R(rng)()<0.5)snake=snake.map(function(p){return[p[1],p[0]];});
  if(R(rng)()<0.5)snake.reverse();
  var total=n*n,base=Math.floor(total/colours),rem=total%colours,paths=[],pos=0;
  for(var c=0;c<colours;c++){
    var len=base+(c<rem?1:0);
    paths.push(snake.slice(pos,pos+len));pos+=len;
  }
  return{n:n,paths:paths,
    endpoints:paths.map(function(p){return[p[0],p[p.length-1]];})};
};

/* Water Sort: scrambled by reversible moves from solved => solvable */
L.waterPour=function(tubes,from,to){
  var t=tubes.map(function(a){return a.slice();});
  if(from===to||!t[from].length||t[to].length>=4)return null;
  var colour=t[from][t[from].length-1];
  if(t[to].length&&t[to][t[to].length-1]!==colour)return null;
  var run=0;for(var i=t[from].length-1;i>=0&&t[from][i]===colour;i--)run++;
  var move=Math.min(run,4-t[to].length);
  for(var k=0;k<move;k++)t[to].push(t[from].pop());
  return t;
};
L.waterSolved=function(tubes){
  return tubes.every(function(t){return !t.length||(t.length===4&&t.every(function(v){return v===t[0];}));});
};
L.waterSort=function(colours,rng){
  for(var attempt=0;attempt<80;attempt++){
    var tubes=range(colours).map(function(c){return[c,c,c,c];});
    tubes.push([]);tubes.push([]);
    var scramble=[];
    for(var step=0;step<40;step++){
      var opts=[];
      for(var a=0;a<tubes.length;a++)for(var b=0;b<tubes.length;b++){
        if(a===b||!tubes[a].length||tubes[b].length>=4)continue;
        var colour=tubes[a][tubes[a].length-1];
        if(tubes[b].length&&tubes[b][tubes[b].length-1]===colour)continue; /* reverse move: dest top differs */
        var run=0;for(var i=tubes[a].length-1;i>=0&&tubes[a][i]===colour;i--)run++;
        /* reversible iff we move less than the run, or empty the source */
        var maxMove=Math.min(4-tubes[b].length,run);
        for(var m=1;m<=maxMove;m++)if(m<run||m===tubes[a].length)opts.push([a,b,m]);
      }
      if(!opts.length)break;
      var mv=pick(rng,opts);
      for(var k=0;k<mv[2];k++)tubes[mv[1]].push(tubes[mv[0]].pop());
      scramble.push(mv);
    }
    var mixed=tubes.filter(function(t){return t.length&&!t.every(function(v){return v===t[0];});}).length;
    if(mixed>=Math.min(colours,3)&&!L.waterSolved(tubes)){
      return{tubes:tubes,colours:colours,
        solutionMoves:scramble.slice().reverse().map(function(m){return[m[1],m[0]];})};
    }
  }
  return{tubes:[[0,1,0,1],[1,0,1,0],[],[]],colours:2,solutionMoves:[]};
};

/* Block Fill: rectangle partitioned into polyomino pieces */
L.blockFill=function(w,h,rng){
  var owner={},pieces=[];
  for(var y=0;y<h;y++)for(var x=0;x<w;x++){
    if(owner[key(x,y)]!=null)continue;
    var size=ri(rng,2,4),piece=[[x,y]];owner[key(x,y)]=pieces.length;
    while(piece.length<size){
      var frontier=[];
      piece.forEach(function(p){[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){
        var nx=p[0]+d[0],ny=p[1]+d[1];
        if(nx>=0&&ny>=0&&nx<w&&ny<h&&owner[key(nx,ny)]==null)frontier.push([nx,ny]);});});
      if(!frontier.length)break;
      var nxt=pick(rng,frontier);
      if(owner[key(nxt[0],nxt[1])]==null){owner[key(nxt[0],nxt[1])]=pieces.length;piece.push(nxt);}
    }
    var minX=Math.min.apply(null,piece.map(function(p){return p[0];}));
    var minY=Math.min.apply(null,piece.map(function(p){return p[1];}));
    pieces.push(piece.map(function(p){return[p[0]-minX,p[1]-minY];}));
  }
  return{w:w,h:h,pieces:shuf(rng,pieces)};
};
L.rotatePiece=function(piece){
  var r=piece.map(function(p){return[-p[1],p[0]];});
  var minX=Math.min.apply(null,r.map(function(p){return p[0];}));
  var minY=Math.min.apply(null,r.map(function(p){return p[1];}));
  return r.map(function(p){return[p[0]-minX,p[1]-minY];});
};

/* Drop-Block pieces (original colour scheme, standard tetromino shapes) */
L.dropPieces=[
  {cells:[[0,1],[1,1],[2,1],[3,1]],colour:'#22d3ee'},
  {cells:[[0,0],[0,1],[1,1],[2,1]],colour:'#60a5fa'},
  {cells:[[2,0],[0,1],[1,1],[2,1]],colour:'#f59e0b'},
  {cells:[[1,0],[2,0],[1,1],[2,1]],colour:'#facc15'},
  {cells:[[1,0],[2,0],[0,1],[1,1]],colour:'#4ade80'},
  {cells:[[1,0],[0,1],[1,1],[2,1]],colour:'#c084fc'},
  {cells:[[0,0],[1,0],[1,1],[2,1]],colour:'#f87171'}
];
L.dropClear=function(board){
  var kept=board.filter(function(row){return row.some(function(v){return !v;});});
  var cleared=board.length-kept.length;
  while(kept.length<board.length)kept.unshift(range(board[0].length).map(function(){return 0;}));
  return{board:kept,cleared:cleared};
};

/* SameGame / Flood-It boards */
L.colourGrid=function(w,h,colours,rng){
  return range(h).map(function(){return range(w).map(function(){return ri(rng,0,colours-1);});});
};
L.sameCluster=function(grid,x,y){
  var colour=grid[y]&&grid[y][x];
  if(colour==null||colour<0)return[];
  var seen={},stack=[[x,y]],out=[];seen[key(x,y)]=1;
  while(stack.length){var cur=stack.pop();out.push(cur);
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){
      var nx=cur[0]+d[0],ny=cur[1]+d[1];
      if(grid[ny]&&grid[ny][nx]===colour&&!seen[key(nx,ny)]){seen[key(nx,ny)]=1;stack.push([nx,ny]);}});}
  return out;
};
L.floodRegion=function(grid){
  var colour=grid[0][0],seen={},stack=[[0,0]];seen[key(0,0)]=1;
  while(stack.length){var cur=stack.pop();
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){
      var nx=cur[0]+d[0],ny=cur[1]+d[1];
      if(grid[ny]&&grid[ny][nx]===colour&&!seen[key(nx,ny)]){seen[key(nx,ny)]=1;stack.push([nx,ny]);}});}
  return seen;
};

/* Peg solitaire (English board) */
L.pegBoard=function(){
  var b=[];
  for(var y=0;y<7;y++){b.push([]);for(var x=0;x<7;x++){
    var valid=(x>=2&&x<=4)||(y>=2&&y<=4);
    b[y].push(valid?1:-1);
  }}
  b[3][3]=0;return b;
};

/* Mastermind / Bulls & Cows feedback */
L.mastermindScore=function(secret,guess){
  var black=0,sRest=[],gRest=[];
  for(var i=0;i<secret.length;i++){
    if(secret[i]===guess[i])black++;else{sRest.push(secret[i]);gRest.push(guess[i]);}
  }
  var white=0;
  gRest.forEach(function(g){var idx=sRest.indexOf(g);if(idx>=0){white++;sRest.splice(idx,1);}});
  return{black:black,white:white};
};
L.bullsCows=function(rng){
  var digits=shuf(rng,[1,2,3,4,5,6,7,8,9]).slice(0,3);
  var rest=shuf(rng,[0,1,2,3,4,5,6,7,8,9].filter(function(d){return digits.indexOf(d)<0;}));
  return[digits[0],digits[1],digits[2],rest[0]];
};

/* Cryptarithm: AB+CD=EF / AB-CD=EF / ABC+DE=FGH, unique solution searched */
L.cryptarithm=function(rng){
  var letters='ABCDEFGH';
  for(var attempt=0;attempt<10;attempt++){
    var kind=pick(rng,['add2','sub2','add3']),a,b,c,parts;
    if(kind==='add2'){a=ri(rng,12,79);b=ri(rng,12,98-a);c=a+b;parts=[String(a),String(b),String(c)];}
    else if(kind==='sub2'){a=ri(rng,32,98);b=ri(rng,12,a-11);c=a-b;parts=[String(a),String(b),String(c)];}
    else{a=ri(rng,120,820);b=ri(rng,12,98);c=a+b;if(c>999)continue;parts=[String(a),String(b),String(c)];}
    var digitsSeen=[],map={},rev={},next=0,wordParts=[];
    parts.forEach(function(part){
      var w='';
      part.split('').forEach(function(ch){
        if(map[ch]==null){map[ch]=letters[next++];rev[map[ch]]=Number(ch);digitsSeen.push(Number(ch));}
        w+=map[ch];
      });
      wordParts.push(w);
    });
    if(next<4||next>7)continue;
    var op=kind==='sub2'?'-':'+';
    var puzzle={parts:wordParts,op:op,solution:rev,
      leading:wordParts.map(function(w){return w[0];})};
    if(L.cryptCount(puzzle,2)===1)return puzzle;
  }
  return{parts:['AB','CD','EF'],op:'+',solution:{A:1,B:2,C:3,D:5,E:4,F:7},leading:['A','C','E']}; /* 12+35=47 */
};
L.cryptCount=function(puzzle,limit){
  var lettersList=[];
  puzzle.parts.join('').split('').forEach(function(ch){if(lettersList.indexOf(ch)<0)lettersList.push(ch);});
  var assign={},used={},count=0;
  function val(word){return Number(word.split('').map(function(ch){return assign[ch];}).join(''));}
  (function rec(i){
    if(count>=limit)return;
    if(i>=lettersList.length){
      var lhs=puzzle.op==='+'?val(puzzle.parts[0])+val(puzzle.parts[1]):val(puzzle.parts[0])-val(puzzle.parts[1]);
      if(lhs===val(puzzle.parts[2]))count++;
      return;
    }
    var ch=lettersList[i];
    for(var d=0;d<=9;d++){
      if(used[d])continue;
      if(d===0&&puzzle.leading.indexOf(ch)>=0)continue;
      assign[ch]=d;used[d]=1;rec(i+1);delete assign[ch];delete used[d];
      if(count>=limit)return;
    }
  })(0);
  return count;
};

/* Magic square */
L.magicSquare=function(n,rng){
  var g;
  if(n===3)g=[[8,1,6],[3,5,7],[4,9,2]];
  else g=[[16,2,3,13],[5,11,10,8],[9,7,6,12],[4,14,15,1]];
  var transforms=[
    function(a){return a;},
    function(a){return a.slice().reverse();},
    function(a){return a.map(function(r){return r.slice().reverse();});},
    function(a){return range(n).map(function(y){return range(n).map(function(x){return a[x][y];});});},
    function(a){return range(n).map(function(y){return range(n).map(function(x){return a[n-1-x][y];});});}
  ];
  g=pick(rng,transforms)(g);
  if(R(rng)()<0.5)g=g.map(function(r){return r.map(function(v){return n*n+1-v;});});
  return{solution:g,target:n*(n*n+1)/2};
};
L.magicOk=function(grid){
  var n=grid.length,target=n*(n*n+1)/2,seen={};
  for(var y=0;y<n;y++)for(var x=0;x<n;x++){
    var v=grid[y][x];if(v<1||v>n*n||seen[v])return false;seen[v]=1;
  }
  function sum(cells){return cells.reduce(function(s,p){return s+grid[p[1]][p[0]];},0);}
  for(var i=0;i<n;i++){
    if(sum(range(n).map(function(x){return[x,i];}))!==target)return false;
    if(sum(range(n).map(function(y){return[i,y];}))!==target)return false;
  }
  return sum(range(n).map(function(i2){return[i2,i2];}))===target&&
         sum(range(n).map(function(i3){return[n-1-i3,i3];}))===target;
};

/* Primes / factors */
L.isPrime=function(n){
  if(n<2)return false;
  for(var i=2;i*i<=n;i++)if(n%i===0)return false;
  return true;
};
L.factors=function(n){
  var out=[];for(var i=1;i<=n;i++)if(n%i===0)out.push(i);return out;
};

LG.logic=L;
M._logic=L;

/* ---------------- games ---------------- */
function digitGameCommon(s,state,render){
  return numPad(state.max,function(n){
    if(!state.sel){s.say('Tap a cell first, then a number.');return;}
    state.onDigit(state.sel[0],state.sel[1],n);
  });
}

M['minesweeper']=function(ctx){
  var s=shell(ctx,'Minesweeper','Reveal every safe square. Numbers count neighbouring mines. First tap is always safe. Use Flag mode to mark mines.');
  var sizes=[[9,9,10],[12,12,24],[16,16,40]],diff=0,board=null,flagMode=false,started=0,elapsed=0,dead=false;
  var revealed,flagged,w,h,mines;
  var holder=LG.h('div');s.root.appendChild(holder);
  var flagBtn=LG.btn('🚩 Flag mode: off',function(){flagMode=!flagMode;flagBtn.textContent='🚩 Flag mode: '+(flagMode?'ON':'off');});
  function newGame(){
    var cfg=sizes[diff];w=cfg[0];h=cfg[1];mines=cfg[2];
    board=null;dead=false;started=0;elapsed=0;s.resetWin();
    revealed={};flagged={};
    clearEl(holder);
    var b=LG.board(holder,w,h,onCell,'g-mines');
    b.cells.forEach(function(c){c.textContent='·';});
    s.say(mines+' mines. Tap a square to start.');s.score(0);
    newGame.board=b;
  }
  function render(){
    var b=newGame.board,count=0;
    for(var y=0;y<h;y++)for(var x=0;x<w;x++){
      var c=b.at(x,y),k=key(x,y);
      if(revealed[k]){count++;c.textContent=board&&board.mine[k]?'💣':(board.adj[y][x]||'');
        styleCell(c,board&&board.mine[k]?'#e5484d':'#1e293b','#e2e8f0');}
      else if(flagged[k]){c.textContent='🚩';styleCell(c,'#334155','#fff');}
      else{c.textContent='·';styleCell(c,'','');}
    }
    return count;
  }
  function flood(x,y){
    var stack=[[x,y]];
    while(stack.length){
      var p=stack.pop(),k=key(p[0],p[1]);
      if(p[0]<0||p[1]<0||p[0]>=w||p[1]>=h||revealed[k]||flagged[k])continue;
      revealed[k]=1;
      if(board.adj[p[1]][p[0]]===0&&!board.mine[k])
        for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++)stack.push([p[0]+dx,p[1]+dy]);
    }
  }
  function onCell(x,y){
    if(dead||s.isWon())return;
    var k=key(x,y);
    if(flagMode){if(!revealed[k]){flagged[k]=!flagged[k];render();
      s.say(Object.keys(flagged).filter(function(f){return flagged[f];}).length+' / '+mines+' flags placed.');}return;}
    if(flagged[k]||revealed[k])return;
    if(!board){board=L.mines(w,h,mines,x,y);started=Date.now();}
    if(board.mine[k]){
      dead=true;board.mines.forEach(function(p){revealed[key(p[0],p[1])]=1;});
      render();s.over('💥 Boom! That was a mine. Time '+LG.fmtTime(elapsed)+'. New game to retry.',Object.keys(revealed).length);
      return;
    }
    flood(x,y);
    var count=render();s.score(count);s.c.sound('tap');
    if(count>=w*h-mines)s.win('🎉 Cleared in '+LG.fmtTime(elapsed)+'! All '+mines+' mines avoided.',Math.max(100,1000-elapsed*2+mines*10));
    else s.say(count+' / '+(w*h-mines)+' safe squares · ⏱ '+LG.fmtTime(elapsed));
  }
  s.bag.every(1000,function(){if(started&&!dead&&!s.isWon()){elapsed=Math.floor((Date.now()-started)/1000);}});
  s.root.appendChild(btnRow(flagBtn,LG.btn('↻ New game',newGame),
    LG.btn('Hint',function(){
      if(!board){s.say('Tap any square first — the first tap is guaranteed safe.');return;}
      for(var y=0;y<h;y++)for(var x=0;x<w;x++)
        if(!revealed[key(x,y)]&&!board.mine[key(x,y)]&&board.adj[y][x]===0){
          s.say('Hint: row '+(y+1)+', column '+(x+1)+' is safe and empty.');return;}
      s.say('No empty safe square left — use the numbers around the edges.');
    })));
  var diffHolder=LG.h('div');s.root.appendChild(diffHolder);
  function drawDiff(){clearEl(diffHolder);diffHolder.appendChild(diffRow(['Easy 9×9','Medium 12×12','Hard 16×16'],diff,function(i){diff=i;drawDiff();newGame();}));}
  drawDiff();newGame();
  return{destroy:s.destroy};
};

M['sudoku']=function(ctx){
  var s=shell(ctx,'Sudoku','Fill 1–9 so every row, column and 3×3 box contains each digit once. Tap a cell, then a number. Notes mode pencils in candidates.');
  var holes=[36,46,54],diff=0,game,grid,notes,sel=null,noteMode=false,mistakes=0;
  var holder=LG.h('div');s.root.appendChild(holder);
  var noteBtn=LG.btn('✏️ Notes: off',function(){noteMode=!noteMode;noteBtn.textContent='✏️ Notes: '+(noteMode?'ON':'off');});
  function newGame(){
    game=L.sudoku(holes[diff]);grid=game.puzzle.map(function(r){return r.slice();});
    notes={};sel=null;mistakes=0;s.resetWin();render();
    s.say('Mistakes: 0. '+(81-game.removed)+' clues given.');s.score(0);
  }
  function render(){
    clearEl(holder);
    var b=LG.board(holder,9,9,function(x,y){sel=[x,y];render();},'g-sudoku');
    for(var y=0;y<9;y++)for(var x=0;x<9;x++){
      var c=b.at(x,y),given=game.puzzle[y][x]!==0;
      if(grid[y][x])c.textContent=grid[y][x];
      else if(notes[key(x,y)]&&notes[key(x,y)].length)c.textContent=notes[key(x,y)].join('');
      else c.textContent='';
      c.style.fontWeight=given?'700':'400';
      c.style.fontSize=grid[y][x]?'':'0.55em';
      if(sel&&sel[0]===x&&sel[1]===y)styleCell(c,'#2563eb','#fff');
      else if((Math.floor(x/3)+Math.floor(y/3))%2)styleCell(c,'#1e293b','#e2e8f0');
      if(grid[y][x]&&!given&&grid[y][x]!==game.solution[y][x])c.style.color='#f87171';
    }
  }
  function filled(){return grid.flat().filter(Boolean).length;}
  function onDigit(n){
    if(!sel){s.say('Tap a cell first.');return;}
    var x=sel[0],y=sel[1];
    if(game.puzzle[y][x]){s.say('That is a given clue.');return;}
    if(noteMode&&n){
      var k=key(x,y);notes[k]=notes[k]||[];
      var i=notes[k].indexOf(n);
      if(i>=0)notes[k].splice(i,1);else{notes[k].push(n);notes[k].sort();}
      grid[y][x]=0;
    }else{
      grid[y][x]=n;delete notes[key(x,y)];
      if(n&&n!==game.solution[y][x]){mistakes++;s.c.sound('lose');}
      else if(n)s.c.sound('tap');
    }
    render();s.score(filled());
    if(filled()===81&&grid.every(function(r,y2){return r.every(function(v,x2){return v===game.solution[y2][x2];});}))
      s.win('🎉 Sudoku solved with '+mistakes+' mistake'+(mistakes===1?'':'s')+'!',Math.max(100,900-mistakes*50));
    else s.say('Mistakes: '+mistakes+' · '+filled()+'/81 filled.');
  }
  s.root.appendChild(numPad(9,onDigit));
  s.root.appendChild(btnRow(noteBtn,LG.btn('✓ Check',function(){
      var wrong=0,empty=0;
      for(var y=0;y<9;y++)for(var x=0;x<9;x++){
        if(!grid[y][x])empty++;else if(grid[y][x]!==game.solution[y][x])wrong++;}
      s.say(wrong?wrong+' wrong cell'+(wrong===1?'':'s')+' (shown red).':empty?'All filled cells are correct. '+empty+' to go.':'Perfect!');
    }),
    LG.btn('💡 Hint',function(){
      for(var y=0;y<9;y++)for(var x=0;x<9;x++)if(grid[y][x]!==game.solution[y][x]){
        grid[y][x]=game.solution[y][x];sel=[x,y];render();
        s.say('Hint filled row '+(y+1)+', column '+(x+1)+' = '+grid[y][x]+'.');return;}
    }),
    LG.btn('↻ New game',newGame)));
  var diffHolder=LG.h('div');s.root.appendChild(diffHolder);
  function drawDiff(){clearEl(diffHolder);diffHolder.appendChild(diffRow(['Easy','Medium','Hard'],diff,function(i){diff=i;drawDiff();newGame();}));}
  drawDiff();newGame();
  return{destroy:s.destroy};
};

M['kenken']=function(ctx){
  var s=shell(ctx,'KenKen','Fill each row and column with 1–N once. Each cage must make its clue using its operation (+ − × ÷).');
  var sizes=[4,6],diff=0,game,grid,sel=null;
  var holder=LG.h('div');s.root.appendChild(holder);
  var cageColours=['#1e3a5f','#3b2f5f','#14532d','#5f2f1e','#134e4a','#4a1942','#3f3f1e','#1e293b'];
  function newGame(){
    game=L.kenken(sizes[diff]);
    grid=range(game.n).map(function(){return range(game.n).map(function(){return 0;});});
    sel=null;s.resetWin();render();s.say(game.n+'×'+game.n+' — tap a cell, then a number.');s.score(0);
  }
  function clueAt(x,y){
    var cage=game.cages[game.owner[key(x,y)]];
    var first=cage.cells.slice().sort(function(a,b){return a[1]-b[1]||a[0]-b[0];})[0];
    return(first[0]===x&&first[1]===y)?cage.clue+cage.op:'';
  }
  function render(){
    clearEl(holder);
    var b=LG.board(holder,game.n,game.n,function(x,y){sel=[x,y];render();},'g-kenken');
    for(var y=0;y<game.n;y++)for(var x=0;x<game.n;x++){
      var c=b.at(x,y),clue=clueAt(x,y);
      c.textContent=(clue?clue+' ':'')+(grid[y][x]||'');
      c.style.fontSize=clue?'0.7em':'';
      styleCell(c,sel&&sel[0]===x&&sel[1]===y?'#2563eb':cageColours[game.owner[key(x,y)]%cageColours.length],'#e2e8f0');
    }
  }
  function checkAll(announce){
    var n=game.n,full=grid.flat().every(Boolean);
    var latinOk=true;
    for(var y=0;y<n;y++)for(var x=0;x<n;x++){
      if(!grid[y][x])continue;
      for(var i=0;i<n;i++){
        if(i!==x&&grid[y][i]===grid[y][x])latinOk=false;
        if(i!==y&&grid[i][x]===grid[y][x])latinOk=false;
      }
    }
    var cagesOk=game.cages.every(function(cage){
      return L.kenkenCageOk(cage.cells.map(function(p){return grid[p[1]][p[0]];}),cage.op,cage.clue);});
    if(full&&latinOk&&cagesOk){s.win('🎉 KenKen solved!',n*100);return true;}
    if(announce)s.say(!full?'Keep going — '+(n*n-grid.flat().filter(Boolean).length)+' cells empty.'
      :!latinOk?'A digit repeats in a row or column.':'Rows/columns fine, but a cage clue is not met.');
    return false;
  }
  s.root.appendChild(numPad(6,function(n){
    if(!sel){s.say('Tap a cell first.');return;}
    if(n>game.n){s.say('Only 1–'+game.n+' in this size.');return;}
    grid[sel[1]][sel[0]]=n;render();s.score(grid.flat().filter(Boolean).length);checkAll(false);
  }));
  s.root.appendChild(btnRow(
    LG.btn('✓ Check',function(){checkAll(true);}),
    LG.btn('💡 Hint',function(){
      for(var y=0;y<game.n;y++)for(var x=0;x<game.n;x++)if(grid[y][x]!==game.solution[y][x]){
        grid[y][x]=game.solution[y][x];sel=[x,y];render();checkAll(false);
        s.say('Hint: row '+(y+1)+', column '+(x+1)+' = '+grid[y][x]+'.');return;}
    }),
    LG.btn('↻ New game',newGame)));
  var diffHolder=LG.h('div');s.root.appendChild(diffHolder);
  function drawDiff(){clearEl(diffHolder);diffHolder.appendChild(diffRow(['4×4','6×6'],diff,function(i){diff=i;drawDiff();newGame();}));}
  drawDiff();newGame();
  return{destroy:s.destroy};
};

M['nonogram']=function(ctx){
  var s=shell(ctx,'Nonogram','Clues give the lengths of filled runs in each row/column, in order. Tap cycles fill → ✕ (known empty) → blank.');
  var sizes=[5,10],diff=0,game,state;
  var holder=LG.h('div');s.root.appendChild(holder);
  function newGame(){
    game=L.nonogram(sizes[diff]);
    state=range(game.n).map(function(){return range(game.n).map(function(){return 0;});}); /*0 blank 1 fill 2 X*/
    s.resetWin();render();s.say('Reveal the picture! Clues are shown above columns and left of rows.');s.score(0);
  }
  function render(){
    clearEl(holder);
    var n=game.n,wrap=LG.h('div','g-board');
    wrap.style.gridTemplateColumns='repeat('+(n+1)+',1fr)';
    holder.appendChild(wrap);
    wrap.appendChild(LG.h('div','g-cell g-clue',''));
    for(var cx=0;cx<n;cx++)wrap.appendChild(LG.h('div','g-cell g-clue',game.colClues[cx].join(' ')));
    for(var y=0;y<n;y++){
      wrap.appendChild(LG.h('div','g-cell g-clue',game.rowClues[y].join(' ')));
      for(var x=0;x<n;x++)(function(x,y){
        var c=LG.h('button','g-cell');c.type='button';
        c.textContent=state[y][x]===1?'■':state[y][x]===2?'✕':'';
        if(state[y][x]===1)styleCell(c,'#2563eb','#fff');
        c.addEventListener('click',function(){
          state[y][x]=(state[y][x]+1)%3;render();checkWin();
        });
        wrap.appendChild(c);
      })(x,y);
    }
  }
  function cluesMatch(){
    var n=game.n;
    for(var y=0;y<n;y++){
      var rc=L.nonogramClues(state[y].map(function(v){return v===1?1:0;}));
      if(rc.join()!==game.rowClues[y].join())return false;
    }
    for(var x=0;x<n;x++){
      var cc=L.nonogramClues(state.map(function(r){return r[x]===1?1:0;}));
      if(cc.join()!==game.colClues[x].join())return false;
    }
    return true;
  }
  function checkWin(){
    var filled=state.flat().filter(function(v){return v===1;}).length;
    s.score(filled);
    if(cluesMatch())s.win('🎉 Picture complete — every clue satisfied!',game.n*game.n*4);
  }
  s.root.appendChild(btnRow(
    LG.btn('✓ Check',function(){
      var wrong=0;
      for(var y=0;y<game.n;y++)for(var x=0;x<game.n;x++)
        if(state[y][x]===1&&!game.picture[y][x])wrong++;
      s.say(cluesMatch()?'Solved!':wrong?wrong+' filled cell'+(wrong===1?' is':'s are')+' not in the picture.'
        :'No wrong fills so far — keep going.');
    }),
    LG.btn('💡 Hint',function(){
      for(var y=0;y<game.n;y++)for(var x=0;x<game.n;x++){
        var want=game.picture[y][x]?1:2;
        if(state[y][x]!==want){state[y][x]=want;render();checkWin();
          s.say('Hint set row '+(y+1)+', column '+(x+1)+' to '+(want===1?'filled':'✕')+'.');return;}
      }
    }),
    LG.btn('↻ New game',newGame)));
  var diffHolder=LG.h('div');s.root.appendChild(diffHolder);
  function drawDiff(){clearEl(diffHolder);diffHolder.appendChild(diffRow(['5×5','10×10'],diff,function(i){diff=i;drawDiff();newGame();}));}
  drawDiff();newGame();
  return{destroy:s.destroy};
};

M['sliding-15']=function(ctx){
  var s=shell(ctx,'Sliding Puzzle','Tap a tile next to the gap to slide it. Order the numbers left-to-right, top-to-bottom.');
  var sizes=[3,4],diff=0,tiles,n,moves,started,elapsed;
  var holder=LG.h('div');s.root.appendChild(holder);
  function newGame(){
    n=sizes[diff];
    tiles=L.sliding(n,n===3?60:120).tiles;
    moves=0;started=Date.now();elapsed=0;s.resetWin();render();
    s.say('Moves: 0');s.score(0);
  }
  function render(){
    clearEl(holder);
    var b=LG.board(holder,n,n,function(x,y){
      var idx=y*n+x,blank=tiles.indexOf(0);
      var bx=blank%n,by=Math.floor(blank/n);
      if(Math.abs(bx-x)+Math.abs(by-y)!==1)return;
      tiles[blank]=tiles[idx];tiles[idx]=0;moves++;s.c.sound('tap');render();
      s.score(Math.max(0,500-moves*2));
      if(L.slidingSolved(tiles))s.win('🎉 Solved in '+moves+' moves, '+LG.fmtTime(elapsed)+'!',Math.max(100,1000-moves*3-elapsed));
      else s.say('Moves: '+moves+' · ⏱ '+LG.fmtTime(elapsed));
    },'g-sliding');
    tiles.forEach(function(v,i){
      var c=b.cells[i];c.textContent=v||'';
      if(!v)styleCell(c,'#0f172a','');
      else if(v===i+1)styleCell(c,'#14532d','#dcfce7');
    });
  }
  s.bag.every(1000,function(){if(!s.isWon())elapsed=Math.floor((Date.now()-started)/1000);});
  s.root.appendChild(btnRow(
    LG.btn('💡 Hint',function(){
      var blank=tiles.indexOf(0);
      s.say('Gap is at row '+(Math.floor(blank/n)+1)+', column '+(blank%n+1)+'. Solve the top row first, left to right.');
    }),
    LG.btn('↻ Shuffle again',newGame)));
  var diffHolder=LG.h('div');s.root.appendChild(diffHolder);
  function drawDiff(){clearEl(diffHolder);diffHolder.appendChild(diffRow(['3×3 (8 tiles)','4×4 (15 tiles)'],diff,function(i){diff=i;drawDiff();newGame();}));}
  drawDiff();newGame();
  return{destroy:s.destroy};
};

M['lights-out']=function(ctx){
  var s=shell(ctx,'Lights Out','Tap a light to toggle it and its neighbours. Turn every light off.');
  var sizes=[[5,8],[4,5],[6,14]],diff=0,game,grid,moves;
  var holder=LG.h('div');s.root.appendChild(holder);
  function newGame(){
    var cfg=sizes[diff];
    game=L.lightsOut(cfg[0],cfg[1]);
    grid=game.grid.map(function(r){return r.slice();});
    moves=0;s.resetWin();render();s.say('Moves: 0');s.score(0);
  }
  function lit(){return grid.flat().reduce(function(a,b){return a+b;},0);}
  function render(){
    clearEl(holder);
    var b=LG.board(holder,game.n,game.n,function(x,y){
      L.lightsPress(grid,x,y);moves++;s.c.sound('tap');render();
      s.score(Math.max(0,300-moves*5));
      if(!lit())s.win('🎉 All lights out in '+moves+' moves!',Math.max(100,600-moves*10));
      else s.say('Moves: '+moves+' · '+lit()+' still lit');
    },'g-lights');
    for(var y=0;y<game.n;y++)for(var x=0;x<game.n;x++){
      var c=b.at(x,y);c.textContent=grid[y][x]?'●':'○';
      styleCell(c,grid[y][x]?'#e8a13a':'#1e293b',grid[y][x]?'#422006':'#64748b');
    }
  }
  s.root.appendChild(btnRow(
    LG.btn('💡 Hint',function(){
      /* parity of generated presses is a valid solution from the start;
         recompute by replaying: hint = first press of stored solution
         adjusted for moves made is complex, so show a solving press set
         only before any move, else suggest restarting pattern. */
      if(moves===0&&game.solutionPresses.length){
        var p=game.solutionPresses[0];
        s.say('Hint: try pressing row '+(p[1]+1)+', column '+(p[0]+1)+' (part of one solution).');
      }else s.say('Hint: chase lights downward — press under each lit light in the row above, then solve the bottom row pattern.');
    }),
    LG.btn('↻ New game',newGame)));
  var diffHolder=LG.h('div');s.root.appendChild(diffHolder);
  function drawDiff(){clearEl(diffHolder);diffHolder.appendChild(diffRow(['5×5','4×4 easy','6×6 hard'],diff,function(i){diff=i;drawDiff();newGame();}));}
  drawDiff();newGame();
  return{destroy:s.destroy};
};

M['tower-hanoi']=function(ctx){
  var s=shell(ctx,'Tower of Hanoi','Move the whole stack to the right peg. Tap a peg to pick up its top disk, tap another to drop. Never put a bigger disk on a smaller one.');
  var counts=[3,4,5],diff=0,pegs,disks,moves,held=null;
  var holder=LG.h('div');s.root.appendChild(holder);
  function newGame(){
    disks=counts[diff];
    pegs=[range(disks).map(function(i){return disks-i;}),[],[]];
    moves=0;held=null;s.resetWin();render();
    s.say('Optimal is '+(Math.pow(2,disks)-1)+' moves.');s.score(0);
  }
  function render(){
    clearEl(holder);
    var row=LG.h('div','g-row g-hanoi');holder.appendChild(row);
    pegs.forEach(function(peg,pi){
      var col=LG.h('button','g-cell g-peg');col.type='button';
      col.setAttribute('aria-label','Peg '+(pi+1));
      var lines=[];
      for(var i=disks-1;i>=0;i--){
        var d=peg[i];
        lines.push(d?'━'.repeat(d*2-1):'│');
      }
      col.textContent=(held===pi?'▼ ':'')+lines.join('\n')+'\nPeg '+(pi+1);
      col.style.whiteSpace='pre-line';
      if(held===pi)styleCell(col,'#2563eb','#fff');
      col.addEventListener('click',function(){tapPeg(pi);});
      row.appendChild(col);
    });
  }
  function tapPeg(pi){
    if(s.isWon())return;
    if(held===null){
      if(!pegs[pi].length){s.say('That peg is empty.');return;}
      held=pi;render();s.say('Holding disk '+pegs[pi][pegs[pi].length-1]+' — tap a peg to drop it.');
      return;
    }
    if(held===pi){held=null;render();s.say('Put it back down.');return;}
    var disk=pegs[held][pegs[held].length-1],top=pegs[pi][pegs[pi].length-1];
    if(top&&top<disk){s.say('🚫 Disk '+disk+' cannot go on smaller disk '+top+'.');s.c.sound('lose');return;}
    pegs[pi].push(pegs[held].pop());held=null;moves++;s.c.sound('tap');render();
    var optimal=Math.pow(2,disks)-1;
    s.score(Math.max(0,optimal*20-moves*5));
    if(pegs[2].length===disks)
      s.win('🎉 Tower moved in '+moves+' moves'+(moves===optimal?' — perfect, that is optimal!':' (optimal is '+optimal+').'),
        Math.max(100,optimal*30-moves*10));
    else s.say('Moves: '+moves+' / optimal '+optimal);
  }
  s.root.appendChild(btnRow(
    LG.btn('💡 Hint',function(){s.say('Hint: with an odd number of disks, first move the smallest disk to the right peg; with even, to the middle. Then always move the smallest disk the same way round.');}),
    LG.btn('↻ Restart',newGame)));
  var diffHolder=LG.h('div');s.root.appendChild(diffHolder);
  function drawDiff(){clearEl(diffHolder);diffHolder.appendChild(diffRow(['3 disks','4 disks','5 disks'],diff,function(i){diff=i;drawDiff();newGame();}));}
  drawDiff();newGame();
  return{destroy:s.destroy};
};

M['number-24']=function(ctx){
  var s=shell(ctx,'Make 24','Use each of the four numbers exactly once with + − × ÷ and brackets to make 24. Tap numbers and symbols to build an expression.');
  var game,expr='',usedIdx=[],streak=0;
  var numHolder=LG.h('div');s.root.appendChild(numHolder);
  var exprBox=LG.h('div','g-info','');s.root.appendChild(exprBox);
  function newGame(){
    game=L.number24();expr='';usedIdx=[];s.resetWin();render();
    s.say('Make 24 from '+game.numbers.join(', ')+'. Streak: '+streak);
  }
  function render(){
    clearEl(numHolder);
    var row=LG.h('div','g-row');numHolder.appendChild(row);
    game.numbers.forEach(function(n,i){
      var b=LG.btn(String(n),function(){
        if(usedIdx.indexOf(i)>=0)return;
        usedIdx.push(i);expr+=n;render();
      });
      if(usedIdx.indexOf(i)>=0){b.disabled=true;b.classList.add('g-active');}
      row.appendChild(b);
    });
    exprBox.textContent='Expression: '+(expr||'(empty)');
  }
  var ops=LG.h('div','g-row');s.root.appendChild(ops);
  ['+','-','×','÷','(',')'].forEach(function(op){
    ops.appendChild(LG.btn(op,function(){expr+=op;render();}));
  });
  ops.appendChild(LG.btn('⌫',function(){
    /* remove last token; if it was a number, free one matching slot */
    var m=/\d+$/.exec(expr);
    if(m){
      var val=Number(m[0]);
      for(var i=usedIdx.length-1;i>=0;i--)if(game.numbers[usedIdx[i]]===val){usedIdx.splice(i,1);break;}
      expr=expr.slice(0,-m[0].length);
    }else expr=expr.slice(0,-1);
    render();
  }));
  ops.appendChild(LG.btn('Clear',function(){expr='';usedIdx=[];render();}));
  s.root.appendChild(btnRow(
    LG.btn('✓ Check = 24?',function(){
      try{
        var r=L.evalExpr(expr);
        var want=game.numbers.slice().sort(function(a,b){return a-b;}).join();
        var got=r.used.slice().sort(function(a,b){return a-b;}).join();
        if(got!==want){s.say('Use each number exactly once: '+game.numbers.join(', ')+'.');return;}
        if(Math.abs(r.value-24)<1e-9){
          streak++;s.score(streak*100);
          s.win('🎉 '+expr+' = 24! Streak: '+streak,streak*100);
        }else s.say(expr+' = '+(Math.round(r.value*100)/100)+', not 24. Keep trying!');
      }catch(e){s.say('That expression is not complete/valid: '+e.message);}
    }),
    LG.btn('💡 Hint',function(){s.say('One solution: '+game.solution.replace(/\*/g,'×').replace(/\//g,'÷'));streak=0;}),
    LG.btn('⏭ Skip',function(){streak=0;newGame();}),
    LG.btn('↻ New numbers',newGame)));
  newGame();
  return{destroy:s.destroy};
};

M['kakuro']=function(ctx){
  var s=shell(ctx,'Kakuro','Fill the white cells with digits 1–9. Each run must add to its clue (↓ down, → across) with no digit repeated in a run.');
  var sizes=[3,4],diff=0,game,grid,sel=null;
  var holder=LG.h('div');s.root.appendChild(holder);
  function newGame(){
    game=L.kakuro(sizes[diff]);
    grid=range(game.n).map(function(){return range(game.n).map(function(){return 0;});});
    sel=null;s.resetWin();render();
    s.say('Tap a white cell, then a digit.');s.score(0);
  }
  function render(){
    clearEl(holder);
    var n=game.n,wrap=LG.h('div','g-board');
    wrap.style.gridTemplateColumns='repeat('+(n+1)+',1fr)';
    holder.appendChild(wrap);
    wrap.appendChild(LG.h('div','g-cell g-clue','╲'));
    for(var cx=0;cx<n;cx++)wrap.appendChild(LG.h('div','g-cell g-clue','↓'+game.colSums[cx]));
    for(var y=0;y<n;y++){
      wrap.appendChild(LG.h('div','g-cell g-clue','→'+game.rowSums[y]));
      for(var x=0;x<n;x++)(function(x,y){
        var c=LG.h('button','g-cell');c.type='button';
        c.textContent=grid[y][x]||'';
        if(sel&&sel[0]===x&&sel[1]===y)styleCell(c,'#2563eb','#fff');
        c.addEventListener('click',function(){sel=[x,y];render();});
        wrap.appendChild(c);
      })(x,y);
    }
  }
  function checkAll(announce){
    var n=game.n,full=grid.flat().every(Boolean),ok=full;
    for(var y=0;y<n&&ok;y++){
      if(grid[y].reduce(function(a,b){return a+b;},0)!==game.rowSums[y])ok=false;
      if(new Set(grid[y]).size!==n)ok=false;
    }
    for(var x=0;x<n&&ok;x++){
      var col=grid.map(function(r){return r[x];});
      if(col.reduce(function(a,b){return a+b;},0)!==game.colSums[x])ok=false;
      if(new Set(col).size!==n)ok=false;
    }
    if(ok){s.win('🎉 Kakuro complete — all runs add up with no repeats!',n*n*25);return true;}
    if(announce){
      if(!full)s.say((n*n-grid.flat().filter(Boolean).length)+' cells still empty.');
      else{
        var badRows=[],badCols=[];
        for(var yy=0;yy<n;yy++)if(grid[yy].reduce(function(a,b){return a+b;},0)!==game.rowSums[yy]||new Set(grid[yy]).size!==n)badRows.push(yy+1);
        for(var xx=0;xx<n;xx++){var col2=grid.map(function(r){return r[xx];});
          if(col2.reduce(function(a,b){return a+b;},0)!==game.colSums[xx]||new Set(col2).size!==n)badCols.push(xx+1);}
        s.say('Not yet. Check rows '+(badRows.join(', ')||'—')+' and columns '+(badCols.join(', ')||'—')+' (sums and repeats).');
      }
    }
    return false;
  }
  s.root.appendChild(numPad(9,function(n){
    if(!sel){s.say('Tap a white cell first.');return;}
    grid[sel[1]][sel[0]]=n;render();s.score(grid.flat().filter(Boolean).length*10);checkAll(false);
  }));
  s.root.appendChild(btnRow(
    LG.btn('✓ Check',function(){checkAll(true);}),
    LG.btn('💡 Hint',function(){
      for(var y=0;y<game.n;y++)for(var x=0;x<game.n;x++)if(grid[y][x]!==game.solution[y][x]){
        grid[y][x]=game.solution[y][x];sel=[x,y];render();checkAll(false);
        s.say('Hint: row '+(y+1)+', column '+(x+1)+' = '+grid[y][x]+'.');return;}
    }),
    LG.btn('↻ New game',newGame)));
  var diffHolder=LG.h('div');s.root.appendChild(diffHolder);
  function drawDiff(){clearEl(diffHolder);diffHolder.appendChild(diffRow(['3×3 runs','4×4 runs'],diff,function(i){diff=i;drawDiff();newGame();}));}
  drawDiff();newGame();
  return{destroy:s.destroy};
};

M['slitherlink']=function(ctx){
  var s=shell(ctx,'Slitherlink','Tap edges to draw ONE loop. A number tells how many of that cell’s four edges are part of the loop.');
  var sizes=[4,5],diff=0,game,h,v;
  var holder=LG.h('div');s.root.appendChild(holder);
  function newGame(){
    game=L.slitherlink(sizes[diff]);
    h=range(game.n+1).map(function(){return range(game.n).map(function(){return 0;});});
    v=range(game.n).map(function(){return range(game.n+1).map(function(){return 0;});});
    s.resetWin();render();s.say('Tap the thin edges between dots.');s.score(0);
  }
  function render(){
    clearEl(holder);
    var n=game.n,size=2*n+1,wrap=LG.h('div','g-board g-slither');
    wrap.style.gridTemplateColumns='repeat('+size+',1fr)';
    holder.appendChild(wrap);
    for(var gy=0;gy<size;gy++)for(var gx=0;gx<size;gx++)(function(gx,gy){
      var c=LG.h('button','g-cell');c.type='button';
      var xEven=gx%2===0,yEven=gy%2===0;
      if(xEven&&yEven){c.textContent='·';c.disabled=true;}
      else if(yEven){ /* horizontal edge */
        var ex=(gx-1)/2,ey=gy/2;
        c.textContent=h[ey][ex]?'━':'┄';
        if(h[ey][ex])styleCell(c,'#2563eb','#fff');
        c.setAttribute('aria-label','Horizontal edge '+(ex+1)+','+(ey+1));
        c.addEventListener('click',function(){h[ey][ex]^=1;render();checkWin();});
      }else if(xEven){ /* vertical edge */
        var vx=gx/2,vy=(gy-1)/2;
        c.textContent=v[vy][vx]?'┃':'┆';
        if(v[vy][vx])styleCell(c,'#2563eb','#fff');
        c.setAttribute('aria-label','Vertical edge '+(vx+1)+','+(vy+1));
        c.addEventListener('click',function(){v[vy][vx]^=1;render();checkWin();});
      }else{
        var cx=(gx-1)/2,cy=(gy-1)/2,clue=game.clues[cy][cx];
        c.textContent=clue>=0?clue:'';
        c.disabled=true;
      }
      wrap.appendChild(c);
    })(gx,gy);
  }
  function checkWin(){
    var edges=h.flat().concat(v.flat()).reduce(function(a,b){return a+b;},0);
    s.score(edges*10);
    if(L.slitherIsLoop(game.n,h,v)&&L.slitherCluesOk(game.n,h,v,game.clues))
      s.win('🎉 One loop, every clue satisfied!',300+game.n*50);
    return edges;
  }
  s.root.appendChild(btnRow(
    LG.btn('✓ Check',function(){
      var loop=L.slitherIsLoop(game.n,h,v),clues=L.slitherCluesOk(game.n,h,v,game.clues);
      s.say(loop&&clues?'Solved!':loop?'That is a single loop, but some numbered clues are wrong.'
        :clues?'All clues match so far, but the edges do not form one single loop yet.'
        :'Not yet — check clues and make sure edges form one loop with no branches or loose ends.');
    }),
    LG.btn('💡 Hint',function(){
      for(var y=0;y<=game.n;y++)for(var x=0;x<game.n;x++)if(h[y][x]!==game.h[y][x]){
        h[y][x]=game.h[y][x];render();checkWin();
        s.say('Hint '+(h[y][x]?'drew':'removed')+' a horizontal edge near row '+(y+1)+'.');return;}
      for(var y2=0;y2<game.n;y2++)for(var x2=0;x2<=game.n;x2++)if(v[y2][x2]!==game.v[y2][x2]){
        v[y2][x2]=game.v[y2][x2];render();checkWin();
        s.say('Hint '+(v[y2][x2]?'drew':'removed')+' a vertical edge near column '+(x2+1)+'.');return;}
      s.say('Your loop already matches a solution — press Check.');
    }),
    LG.btn('↻ New game',newGame)));
  var diffHolder=LG.h('div');s.root.appendChild(diffHolder);
  function drawDiff(){clearEl(diffHolder);diffHolder.appendChild(diffRow(['4×4','5×5'],diff,function(i){diff=i;drawDiff();newGame();}));}
  drawDiff();newGame();
  return{destroy:s.destroy};
};

M['hitori']=function(ctx){
  var s=shell(ctx,'Hitori','Shade cells so no number repeats unshaded in any row/column, shaded cells never touch side-by-side, and all unshaded cells stay connected. Tap to shade/unshade.');
  var sizes=[5,6],diff=0,game,shaded;
  var holder=LG.h('div');s.root.appendChild(holder);
  function newGame(){
    game=L.hitori(sizes[diff]);shaded={};
    s.resetWin();render();s.say('Find the duplicates and shade one of each pair.');s.score(0);
  }
  function render(){
    clearEl(holder);
    var b=LG.board(holder,game.n,game.n,function(x,y){
      var k=key(x,y);
      if(shaded[k])delete shaded[k];else shaded[k]=1;
      render();checkWin();
    },'g-hitori');
    for(var y=0;y<game.n;y++)for(var x=0;x<game.n;x++){
      var c=b.at(x,y);c.textContent=game.grid[y][x];
      if(shaded[key(x,y)])styleCell(c,'#0f172a','#475569');
    }
  }
  function checkWin(){
    s.score(Object.keys(shaded).length*20);
    if(Object.keys(shaded).length&&L.hitoriOk(game.n,game.grid,shaded))
      s.win('🎉 Hitori solved — no duplicates, no touching shades, whites connected!',game.n*80);
  }
  s.root.appendChild(btnRow(
    LG.btn('✓ Check',function(){
      var n=game.n,problems=[];
      for(var y=0;y<n;y++)for(var x=0;x<n;x++){
        if(shaded[key(x,y)]&&(shaded[key(x+1,y)]||shaded[key(x,y+1)]))problems.push('shaded cells touch');
        if(!shaded[key(x,y)])for(var i=0;i<n;i++){
          if(i!==x&&!shaded[key(i,y)]&&game.grid[y][i]===game.grid[y][x])problems.push('duplicate '+game.grid[y][x]+' in row '+(y+1));
          if(i!==y&&!shaded[key(x,i)]&&game.grid[i][x]===game.grid[y][x])problems.push('duplicate '+game.grid[y][x]+' in column '+(x+1));
        }
      }
      if(!L.hitoriWhitesConnected(n,shaded))problems.push('unshaded cells are split into islands');
      var uniq=[...new Set(problems)];
      s.say(uniq.length?'Not yet: '+uniq.slice(0,3).join('; ')+'.':'All rules satisfied!');
      checkWin();
    }),
    LG.btn('💡 Hint',function(){
      var sol=Object.keys(game.solutionShaded);
      for(var i=0;i<sol.length;i++)if(!shaded[sol[i]]){
        shaded[sol[i]]=1;render();checkWin();
        var p=sol[i].split(',');
        s.say('Hint shaded row '+(Number(p[1])+1)+', column '+(Number(p[0])+1)+'.');return;}
      s.say('All solution shades are placed — check for extra shades.');
    }),
    LG.btn('↻ New game',newGame)));
  var diffHolder=LG.h('div');s.root.appendChild(diffHolder);
  function drawDiff(){clearEl(diffHolder);diffHolder.appendChild(diffRow(['5×5','6×6'],diff,function(i){diff=i;drawDiff();newGame();}));}
  drawDiff();newGame();
  return{destroy:s.destroy};
};

M['futoshiki']=function(ctx){
  var s=shell(ctx,'Futoshiki','Fill 1–N once per row and column, obeying every > sign (the open side faces the bigger number).');
  var cfgs=[[4,5,6],[5,7,9]],diff=0,game,grid,sel=null;
  var holder=LG.h('div');s.root.appendChild(holder);
  function newGame(){
    var cfg=cfgs[diff];
    game=L.futoshiki(cfg[0],cfg[1],cfg[2]);
    grid=game.puzzle.map(function(r){return r.slice();});
    sel=null;s.resetWin();render();s.say('Tap a cell, then a number.');s.score(0);
  }
  function markerBetween(x,y,dx,dy){
    /* sign to show in the gap from (x,y) toward (x+dx,y+dy) */
    for(var i=0;i<game.inequalities.length;i++){
      var q=game.inequalities[i];
      if(q.big[0]===x&&q.big[1]===y&&q.small[0]===x+dx&&q.small[1]===y+dy)
        return dx===1?'>':dy===1?'∨':'';
      if(q.small[0]===x&&q.small[1]===y&&q.big[0]===x+dx&&q.big[1]===y+dy)
        return dx===1?'<':dy===1?'∧':'';
    }
    return '';
  }
  function render(){
    clearEl(holder);
    var n=game.n,size=2*n-1,wrap=LG.h('div','g-board g-futoshiki');
    wrap.style.gridTemplateColumns='repeat('+size+',1fr)';
    holder.appendChild(wrap);
    for(var gy=0;gy<size;gy++)for(var gx=0;gx<size;gx++)(function(gx,gy){
      var c=LG.h('button','g-cell');c.type='button';
      if(gx%2===0&&gy%2===0){
        var x=gx/2,y=gy/2,given=game.puzzle[y][x]!==0;
        c.textContent=grid[y][x]||'';
        c.style.fontWeight=given?'700':'400';
        if(sel&&sel[0]===x&&sel[1]===y)styleCell(c,'#2563eb','#fff');
        c.addEventListener('click',function(){sel=[x,y];render();});
      }else if(gy%2===0){c.textContent=markerBetween((gx-1)/2,gy/2,1,0);c.disabled=true;}
      else if(gx%2===0){c.textContent=markerBetween(gx/2,(gy-1)/2,0,1);c.disabled=true;}
      else{c.textContent='';c.disabled=true;}
      wrap.appendChild(c);
    })(gx,gy);
  }
  function checkAll(announce){
    if(L.futoshikiOk(game.n,grid,game.inequalities)){
      s.win('🎉 Futoshiki solved — rows, columns and every > sign obeyed!',game.n*90);return true;}
    if(announce){
      var empty=grid.flat().filter(function(v){return !v;}).length;
      s.say(empty?empty+' cells empty.':'Full, but a row/column repeat or a > sign is broken.');
    }
    return false;
  }
  s.root.appendChild(numPad(5,function(n){
    if(!sel){s.say('Tap a cell first.');return;}
    if(n>game.n){s.say('Only 1–'+game.n+' here.');return;}
    if(game.puzzle[sel[1]][sel[0]]){s.say('That is a given.');return;}
    grid[sel[1]][sel[0]]=n;render();
    s.score(grid.flat().filter(Boolean).length*10);checkAll(false);
  }));
  s.root.appendChild(btnRow(
    LG.btn('✓ Check',function(){checkAll(true);}),
    LG.btn('💡 Hint',function(){
      for(var y=0;y<game.n;y++)for(var x=0;x<game.n;x++)if(grid[y][x]!==game.solution[y][x]){
        grid[y][x]=game.solution[y][x];sel=[x,y];render();checkAll(false);
        s.say('Hint: row '+(y+1)+', column '+(x+1)+' = '+grid[y][x]+'.');return;}
    }),
    LG.btn('↻ New game',newGame)));
  var diffHolder=LG.h('div');s.root.appendChild(diffHolder);
  function drawDiff(){clearEl(diffHolder);diffHolder.appendChild(diffRow(['4×4','5×5'],diff,function(i){diff=i;drawDiff();newGame();}));}
  drawDiff();newGame();
  return{destroy:s.destroy};
};

M['flow-link']=function(ctx){
  var s=shell(ctx,'Flow Link','Connect each pair of matching colours with a path. Paths cannot cross, and every square must be filled. Tap a coloured dot, then tap neighbouring squares to draw.');
  var cfgs=[[5,4],[6,5],[7,6]],diff=0,game,owner,paths,active=null;
  var holder=LG.h('div');s.root.appendChild(holder);
  function newGame(){
    var cfg=cfgs[diff];
    game=L.flow(cfg[0],cfg[1]);
    owner={};paths=game.endpoints.map(function(){return[];});
    game.endpoints.forEach(function(ep,c){
      owner[key(ep[0][0],ep[0][1])]=c;owner[key(ep[1][0],ep[1][1])]=c;
    });
    active=null;s.resetWin();render();
    s.say('Tap a dot to start its path.');s.score(0);
  }
  function isEndpoint(x,y){
    for(var c=0;c<game.endpoints.length;c++)
      for(var i=0;i<2;i++)if(game.endpoints[c][i][0]===x&&game.endpoints[c][i][1]===y)return c;
    return -1;
  }
  function render(){
    clearEl(holder);
    var b=LG.board(holder,game.n,game.n,onCell,'g-flow');
    for(var y=0;y<game.n;y++)for(var x=0;x<game.n;x++){
      var c=b.at(x,y),ep=isEndpoint(x,y),own=owner[key(x,y)];
      c.textContent=ep>=0?'●':own!=null?'·':'';
      if(own!=null)styleCell(c,PAL[own],'#fff');
      if(active!=null&&own===active)c.style.outline='2px solid #fff';
    }
  }
  function clearColour(c){
    paths[c].forEach(function(p){delete owner[key(p[0],p[1])];});
    paths[c]=[];
    game.endpoints[c].forEach(function(p){owner[key(p[0],p[1])]=c;});
  }
  function onCell(x,y){
    if(s.isWon())return;
    var ep=isEndpoint(x,y);
    if(ep>=0){
      var headNow=active===ep&&paths[ep].length?paths[ep][paths[ep].length-1]:null;
      var finishing=headNow&&paths[ep].length>1&&
        Math.abs(headNow[0]-x)+Math.abs(headNow[1]-y)===1&&
        !(paths[ep][0][0]===x&&paths[ep][0][1]===y);
      if(finishing){paths[ep].push([x,y]);active=null;render();checkWin();return;}
      if(active===ep&&paths[ep].length){clearColour(ep);active=null;}
      else{
        /* starting from the far endpoint after drawing = restart colour */
        if(paths[ep].length&&paths[ep][paths[ep].length-1]&&
           Math.abs(paths[ep][paths[ep].length-1][0]-x)+Math.abs(paths[ep][paths[ep].length-1][1]-y)===1&&active===ep){
          paths[ep].push([x,y]);active=null;render();checkWin();return;
        }
        clearColour(ep);active=ep;paths[ep]=[[x,y]];
      }
      render();return;
    }
    if(active===null){s.say('Tap a coloured dot first.');return;}
    var path=paths[active],head=path[path.length-1];
    var idx=path.findIndex(function(p){return p[0]===x&&p[1]===y;});
    if(idx>=0){ /* truncate back to here */
      path.slice(idx+1).forEach(function(p){if(isEndpoint(p[0],p[1])<0)delete owner[key(p[0],p[1])];});
      paths[active]=path.slice(0,idx+1);render();return;
    }
    if(Math.abs(head[0]-x)+Math.abs(head[1]-y)!==1){s.say('Paths move one square at a time — tap next to the path end.');return;}
    if(owner[key(x,y)]!=null){s.say('That square belongs to another colour. Tap its dot to redraw it.');return;}
    path.push([x,y]);owner[key(x,y)]=active;s.c.sound('tap');render();checkWin();
  }
  function connected(c){
    var p=paths[c];if(p.length<2)return false;
    var a=game.endpoints[c][0],b=game.endpoints[c][1];
    var first=p[0],last=p[p.length-1];
    return((first[0]===a[0]&&first[1]===a[1]&&last[0]===b[0]&&last[1]===b[1])||
           (first[0]===b[0]&&first[1]===b[1]&&last[0]===a[0]&&last[1]===a[1]));
  }
  function checkWin(){
    var filled=Object.keys(owner).length;
    s.score(filled*10);
    var done=game.endpoints.map(function(_,c){return connected(c);});
    if(filled===game.n*game.n&&done.every(Boolean))
      s.win('🎉 All colours connected and the board is full!',game.n*game.n*15);
    else s.say(done.filter(Boolean).length+' / '+done.length+' colours connected · '+filled+'/'+(game.n*game.n)+' squares filled');
  }
  s.root.appendChild(btnRow(
    LG.btn('✓ Check',checkWin),
    LG.btn('💡 Hint',function(){
      s.say('Hint: one solution fills the board in neat bands — try routing each colour along its own row/column band without leaving gaps.');
    }),
    LG.btn('↺ Clear colour',function(){if(active!=null){clearColour(active);active=null;render();}}),
    LG.btn('↻ New game',newGame)));
  var diffHolder=LG.h('div');s.root.appendChild(diffHolder);
  function drawDiff(){clearEl(diffHolder);diffHolder.appendChild(diffRow(['5×5','6×6','7×7'],diff,function(i){diff=i;drawDiff();newGame();}));}
  drawDiff();newGame();
  return{destroy:s.destroy};
};

M['water-sort']=function(ctx){
  var s=shell(ctx,'Water Sort','Pour between tubes until each tube holds one colour (or is empty). You can only pour onto the same colour or into an empty tube. Tap a tube, then a destination.');
  var colourCounts=[3,4,5],diff=0,tubes,selected=null,moves,history;
  var holder=LG.h('div');s.root.appendChild(holder);
  function newGame(){
    tubes=L.waterSort(colourCounts[diff]).tubes;
    selected=null;moves=0;history=[];s.resetWin();render();
    s.say('Moves: 0');s.score(0);
  }
  function render(){
    clearEl(holder);
    var row=LG.h('div','g-row g-tubes');holder.appendChild(row);
    tubes.forEach(function(tube,i){
      var b=LG.h('button','g-cell g-tube');b.type='button';
      b.setAttribute('aria-label','Tube '+(i+1)+': '+(tube.map(function(c){return PALNAME[c];}).join(', ')||'empty'));
      var lines=[];
      for(var lvl=3;lvl>=0;lvl--)lines.push(tube[lvl]!=null?'████':'····');
      b.textContent=lines.join('\n')+'\n'+(i+1);
      b.style.whiteSpace='pre-line';
      var top=tube[tube.length-1];
      if(top!=null)b.style.color=PAL[top];
      if(selected===i)styleCell(b,'#2563eb','#fff');
      b.addEventListener('click',function(){tapTube(i);});
      row.appendChild(b);
      /* colour legend under each tube via title */
      b.title=tube.map(function(c){return PALNAME[c];}).join(' / ')||'Empty';
    });
    var legend=LG.h('p','g-note','Colours bottom→top are in each tube’s label; top colour shown. '+
      tubes.map(function(t,i){return (i+1)+': '+(t.map(function(c){return PALNAME[c][0];}).join('')||'—');}).join('  '));
    holder.appendChild(legend);
  }
  function tapTube(i){
    if(s.isWon())return;
    if(selected===null){
      if(!tubes[i].length){s.say('That tube is empty — pick a tube with liquid.');return;}
      selected=i;render();s.say('Pouring from tube '+(i+1)+' — tap a destination.');return;
    }
    if(selected===i){selected=null;render();return;}
    var next=L.waterPour(tubes,selected,i);
    if(!next){s.say('🚫 Cannot pour there (full, or different colour on top).');s.c.sound('lose');selected=null;render();return;}
    history.push(tubes.map(function(t){return t.slice();}));
    tubes=next;selected=null;moves++;s.c.sound('tap');render();
    s.score(Math.max(0,400-moves*5));
    if(L.waterSolved(tubes))s.win('🎉 All sorted in '+moves+' pours!',Math.max(150,700-moves*8));
    else s.say('Moves: '+moves);
  }
  s.root.appendChild(btnRow(
    LG.btn('↩ Undo',function(){
      if(history.length){tubes=history.pop();moves=Math.max(0,moves-1);selected=null;render();s.say('Undone. Moves: '+moves);}
    }),
    LG.btn('💡 Hint',function(){s.say('Hint: use an empty tube to park a colour, and avoid burying a colour you still need. Undo is free.');}),
    LG.btn('↻ New game',newGame)));
  var diffHolder=LG.h('div');s.root.appendChild(diffHolder);
  function drawDiff(){clearEl(diffHolder);diffHolder.appendChild(diffRow(['3 colours','4 colours','5 colours'],diff,function(i){diff=i;drawDiff();newGame();}));}
  drawDiff();newGame();
  return{destroy:s.destroy};
};

M['block-fill']=function(ctx){
  var s=shell(ctx,'Block Fill','Place every piece to fill the rectangle exactly. Pick a piece, rotate if needed, then tap the square where its top-left corner goes. Tap a placed piece on the board to remove it.');
  var cfgs=[[4,4],[5,4],[6,5]],diff=0,game,placed,selPiece=null,rotations;
  var holder=LG.h('div');s.root.appendChild(holder);
  var tray=LG.h('div');s.root.appendChild(tray);
  function newGame(){
    var cfg=cfgs[diff];
    game=L.blockFill(cfg[0],cfg[1]);
    placed=game.pieces.map(function(){return null;}); /* {x,y,cells} */
    rotations=game.pieces.map(function(){return 0;});
    selPiece=null;s.resetWin();render();
    s.say(game.pieces.length+' pieces to place.');s.score(0);
  }
  function pieceCells(i){
    var cells=game.pieces[i];
    for(var r=0;r<rotations[i]%4;r++)cells=L.rotatePiece(cells);
    return cells;
  }
  function occupancy(){
    var occ={};
    placed.forEach(function(p,i){if(p)p.cells.forEach(function(c){occ[key(p.x+c[0],p.y+c[1])]=i;});});
    return occ;
  }
  function render(){
    clearEl(holder);
    var occ=occupancy();
    var b=LG.board(holder,game.w,game.h,function(x,y){
      var occNow=occupancy();
      if(occNow[key(x,y)]!=null){
        placed[occNow[key(x,y)]]=null;render();checkWin();return;
      }
      if(selPiece===null){s.say('Pick a piece from the tray first.');return;}
      var cells=pieceCells(selPiece);
      var fits=cells.every(function(c){
        var nx=x+c[0],ny=y+c[1];
        return nx<game.w&&ny<game.h&&occNow[key(nx,ny)]==null;});
      if(!fits){s.say('🚫 That piece does not fit there. Try rotating or another spot.');s.c.sound('lose');return;}
      placed[selPiece]={x:x,y:y,cells:cells};
      selPiece=null;s.c.sound('tap');render();checkWin();
    },'g-blockfill');
    for(var y=0;y<game.h;y++)for(var x=0;x<game.w;x++){
      var c=b.at(x,y),own=occ[key(x,y)];
      c.textContent=own!=null?'■':'';
      if(own!=null)styleCell(c,PAL[own%PAL.length],'#fff');
    }
    clearEl(tray);
    var row=LG.h('div','g-row g-tray');tray.appendChild(row);
    game.pieces.forEach(function(_,i){
      if(placed[i])return;
      var cells=pieceCells(i);
      var maxX=Math.max.apply(null,cells.map(function(c){return c[0];}));
      var maxY=Math.max.apply(null,cells.map(function(c){return c[1];}));
      var lines=[];
      for(var yy=0;yy<=maxY;yy++){var line='';
        for(var xx=0;xx<=maxX;xx++)line+=cells.some(function(c){return c[0]===xx&&c[1]===yy;})?'■':'·';
        lines.push(line);}
      var btn=LG.btn(lines.join('\n'),function(){selPiece=i;render();});
      btn.style.whiteSpace='pre-line';btn.style.color=PAL[i%PAL.length];
      if(selPiece===i)btn.classList.add('g-active');
      row.appendChild(btn);
    });
  }
  function checkWin(){
    var done=placed.filter(Boolean).length;
    s.score(done*50);
    if(done===game.pieces.length)s.win('🎉 Rectangle filled exactly — every piece placed!',game.w*game.h*20);
    else s.say(done+' / '+game.pieces.length+' pieces placed.');
  }
  s.root.appendChild(btnRow(
    LG.btn('⟳ Rotate piece',function(){
      if(selPiece===null){s.say('Pick a piece first, then rotate.');return;}
      rotations[selPiece]=(rotations[selPiece]+1)%4;render();
    }),
    LG.btn('💡 Hint',function(){s.say('Hint: place the biggest pieces first and fill corners early; awkward gaps usually mean a piece needs rotating.');}),
    LG.btn('↻ New game',newGame)));
  var diffHolder=LG.h('div');s.root.appendChild(diffHolder);
  function drawDiff(){clearEl(diffHolder);diffHolder.appendChild(diffRow(['4×4','5×4','6×5'],diff,function(i){diff=i;drawDiff();newGame();}));}
  drawDiff();newGame();
  return{destroy:s.destroy};
};

M['drop-block']=function(ctx){
  var s=shell(ctx,'Drop-Block','Falling blocks: move, rotate and drop them to complete full lines. Arrow keys / A,D,S,W, Space to drop — or use the buttons. Speed rises each level.');
  var W=10,H=20,board,piece,px,py,score,lines,level,over,paused=false;
  var cv=LG.canvas(s.root,200,400,'Drop-Block board');
  function emptyBoard(){return range(H).map(function(){return range(W).map(function(){return 0;});});}
  function spawn(){
    var def=pick(null,L.dropPieces);
    piece={cells:def.cells.map(function(c){return c.slice();}),colour:def.colour};
    px=3;py=0;
    if(collides(px,py,piece.cells)){over=true;draw();
      s.over('Game over! Score '+score+', '+lines+' lines, level '+level+'.',score);}
  }
  function collides(ox,oy,cells){
    return cells.some(function(c){
      var x=ox+c[0],y=oy+c[1];
      return x<0||x>=W||y>=H||(y>=0&&board[y][x]);
    });
  }
  function rotate(){
    var cells=piece.cells.map(function(c){return[1-c[1],c[0]];});
    var minX=Math.min.apply(null,cells.map(function(c){return c[0];}));
    var minY=Math.min.apply(null,cells.map(function(c){return c[1];}));
    cells=cells.map(function(c){return[c[0]-minX,c[1]-minY];});
    if(!collides(px,py,cells))piece.cells=cells;
    else if(!collides(px-1,py,cells)){px--;piece.cells=cells;}
    else if(!collides(px+1,py,cells)){px++;piece.cells=cells;}
  }
  function lock(){
    piece.cells.forEach(function(c){
      var x=px+c[0],y=py+c[1];
      if(y>=0)board[y][x]=piece.colour;
    });
    var res=L.dropClear(board);board=res.board;
    if(res.cleared){
      lines+=res.cleared;
      score+=[0,100,300,500,800][res.cleared]*level;
      level=1+Math.floor(lines/10);
      s.c.sound('win');
    }
    score+=10;s.score(score);
    s.say('Score '+score+' · Lines '+lines+' · Level '+level);
    spawn();draw();
  }
  function step(){
    if(over||paused)return;
    if(!collides(px,py+1,piece.cells)){py++;draw();}
    else lock();
  }
  function move(dx){if(!over&&!paused&&!collides(px+dx,py,piece.cells)){px+=dx;draw();}}
  function hardDrop(){
    if(over||paused)return;
    while(!collides(px,py+1,piece.cells)){py++;score+=2;}
    lock();
  }
  function draw(){
    var g=cv.ctx,cell=20;
    g.fillStyle='#0f172a';g.fillRect(0,0,200,400);
    for(var y=0;y<H;y++)for(var x=0;x<W;x++)if(board[y][x]){
      g.fillStyle=board[y][x];g.fillRect(x*cell+1,y*cell+1,cell-2,cell-2);
    }
    if(piece&&!over){
      g.fillStyle=piece.colour;
      piece.cells.forEach(function(c){
        g.fillRect((px+c[0])*cell+1,(py+c[1])*cell+1,cell-2,cell-2);});
    }
    if(over){g.fillStyle='rgba(0,0,0,0.6)';g.fillRect(0,170,200,60);
      g.fillStyle='#fff';g.font='bold 20px sans-serif';g.textAlign='center';
      g.fillText('GAME OVER',100,205);}
  }
  function newGame(){
    board=emptyBoard();score=0;lines=0;level=1;over=false;paused=false;s.resetWin();
    spawn();draw();s.say('Score 0 · Lines 0 · Level 1');s.score(0);
  }
  var acc=0;
  s.bag.raf(function(dt){
    if(over||paused)return;
    acc+=dt;
    var interval=Math.max(0.09,0.8-(level-1)*0.07);
    if(acc>=interval){acc=0;step();}
  });
  LG.keys(s.bag,{
    ArrowLeft:function(){move(-1);},a:function(){move(-1);},
    ArrowRight:function(){move(1);},d:function(){move(1);},
    ArrowDown:function(){step();},s:function(){step();},
    ArrowUp:function(){if(!over&&!paused){rotate();draw();}},
    w:function(){if(!over&&!paused){rotate();draw();}},
    ' ':function(){hardDrop();}
  });
  LG.swipe(s.bag,cv.canvas,function(dir){
    if(dir==='left')move(-1);else if(dir==='right')move(1);
    else if(dir==='down')hardDrop();else if(dir==='up'||dir==='tap'){if(!over&&!paused){rotate();draw();}}
  });
  var pauseBtn=LG.btn('⏸ Pause',function(){paused=!paused;pauseBtn.textContent=paused?'▶ Resume':'⏸ Pause';});
  s.root.appendChild(btnRow(
    LG.btn('◀',function(){move(-1);}),LG.btn('⟳',function(){if(!over&&!paused){rotate();draw();}}),
    LG.btn('▶',function(){move(1);}),LG.btn('▼',function(){step();}),
    LG.btn('⤓ Drop',hardDrop),pauseBtn,LG.btn('↻ New game',newGame)));
  newGame();
  return{destroy:s.destroy};
};

M['samegame']=function(ctx){
  var s=shell(ctx,'SameGame','Tap a group of 2+ touching same-colour blocks to pop them. Blocks fall down and columns slide together. Bigger groups score much more.');
  var cfgs=[[10,8,4],[12,9,5],[8,7,3]],diff=0,grid,w,h,score,moves;
  var holder=LG.h('div');s.root.appendChild(holder);
  function newGame(){
    var cfg=cfgs[diff];w=cfg[0];h=cfg[1];
    grid=L.colourGrid(w,h,cfg[2]);
    score=0;moves=0;s.resetWin();render();
    s.say('Pop groups of 2 or more.');s.score(0);
  }
  function settle(){
    for(var x=0;x<w;x++){
      var col=[];
      for(var y=h-1;y>=0;y--)if(grid[y][x]>=0)col.push(grid[y][x]);
      for(var y2=h-1;y2>=0;y2--)grid[y2][x]=col.length?col.shift():-1;
    }
    var cols=[];
    for(var x2=0;x2<w;x2++)if(grid[h-1][x2]>=0)cols.push(grid.map(function(r){return r[x2];}));
    while(cols.length<w)cols.push(range(h).map(function(){return -1;}));
    for(var y3=0;y3<h;y3++)for(var x3=0;x3<w;x3++)grid[y3][x3]=cols[x3][y3];
  }
  function anyMoves(){
    for(var y=0;y<h;y++)for(var x=0;x<w;x++)
      if(grid[y][x]>=0&&L.sameCluster(grid,x,y).length>=2)return true;
    return false;
  }
  function remaining(){return grid.flat().filter(function(v){return v>=0;}).length;}
  function render(){
    clearEl(holder);
    var b=LG.board(holder,w,h,function(x,y){
      if(grid[y][x]<0)return;
      var cluster=L.sameCluster(grid,x,y);
      if(cluster.length<2){s.say('That block is on its own — groups need 2+.');return;}
      cluster.forEach(function(p){grid[p[1]][p[0]]=-1;});
      var gained=(cluster.length-2)*(cluster.length-2)+cluster.length;
      score+=gained;moves++;settle();s.c.sound('tap');render();s.score(score);
      if(!remaining()){score+=1000;s.win('🎉 Board cleared completely! Score '+score+' (includes 1000 clear bonus).',score);}
      else if(!anyMoves())s.over('No groups left. '+remaining()+' blocks remain. Final score '+score+'.',score);
      else s.say('Popped '+cluster.length+' for +'+gained+' · Score '+score+' · '+remaining()+' blocks left');
    },'g-samegame');
    for(var y=0;y<h;y++)for(var x=0;x<w;x++){
      var c=b.at(x,y),v=grid[y][x];
      c.textContent=v>=0?'■':'';
      if(v>=0)styleCell(c,PAL[v],'#fff');else styleCell(c,'#0f172a','');
    }
  }
  s.root.appendChild(btnRow(
    LG.btn('💡 Hint',function(){
      var best=null;
      for(var y=0;y<h;y++)for(var x=0;x<w;x++)if(grid[y][x]>=0){
        var cl=L.sameCluster(grid,x,y);
        if(cl.length>=2&&(!best||cl.length>best.length))best=cl;
      }
      s.say(best?'Biggest group: '+best.length+' '+PALNAME[grid[best[0][1]][best[0][0]]]+' blocks near row '+(best[0][1]+1)+', column '+(best[0][0]+1)+'.'
        :'No groups of 2+ remain.');
    }),
    LG.btn('↻ New game',newGame)));
  var diffHolder=LG.h('div');s.root.appendChild(diffHolder);
  function drawDiff(){clearEl(diffHolder);diffHolder.appendChild(diffRow(['10×8','12×9 hard','8×7 easy'],diff,function(i){diff=i;drawDiff();newGame();}));}
  drawDiff();newGame();
  return{destroy:s.destroy};
};

M['flood-it']=function(ctx){
  var s=shell(ctx,'Flood-It','Starting from the top-left, flood the board one colour at a time. Cover everything within the move limit.');
  var cfgs=[[10,5,20],[14,6,26],[8,4,15]],diff=0,grid,n,colours,maxMoves,moves;
  var holder=LG.h('div');s.root.appendChild(holder);
  var btnHolder=LG.h('div');s.root.appendChild(btnHolder);
  function newGame(){
    var cfg=cfgs[diff];n=cfg[0];colours=cfg[1];maxMoves=cfg[2];
    grid=L.colourGrid(n,n,colours);
    moves=0;s.resetWin();render();renderBtns();
    s.say('Moves: 0 / '+maxMoves);s.score(0);
  }
  function floodedCount(){return Object.keys(L.floodRegion(grid)).length;}
  function render(){
    clearEl(holder);
    var region=L.floodRegion(grid);
    var b=LG.board(holder,n,n,function(){},'g-flood');
    for(var y=0;y<n;y++)for(var x=0;x<n;x++){
      var c=b.at(x,y);c.textContent=region[key(x,y)]?'●':'';
      styleCell(c,PAL[grid[y][x]],'#fff');c.disabled=true;
    }
  }
  function renderBtns(){
    clearEl(btnHolder);
    var row=LG.h('div','g-row');btnHolder.appendChild(row);
    for(var c=0;c<colours;c++)(function(c){
      var b=LG.btn(PALNAME[c],function(){flood(c);});
      b.style.background=PAL[c];b.style.color='#fff';
      row.appendChild(b);
    })(c);
  }
  function flood(c){
    if(s.isWon()||moves>=maxMoves)return;
    if(grid[0][0]===c){s.say('Already flooding '+PALNAME[c]+' — pick another colour.');return;}
    var region=L.floodRegion(grid);
    Object.keys(region).forEach(function(k){
      var p=k.split(',').map(Number);grid[p[1]][p[0]]=c;});
    moves++;s.c.sound('tap');render();
    var covered=floodedCount();
    s.score(covered);
    if(covered===n*n)s.win('🎉 Whole board flooded in '+moves+' / '+maxMoves+' moves!',Math.max(200,(maxMoves-moves+1)*80));
    else if(moves>=maxMoves)s.over('Out of moves — '+covered+'/'+(n*n)+' squares flooded. Try again!',covered);
    else s.say('Moves: '+moves+' / '+maxMoves+' · '+covered+'/'+(n*n)+' flooded');
  }
  s.root.appendChild(btnRow(
    LG.btn('💡 Hint',function(){
      /* greedy: colour that would grow the region most next */
      var region=L.floodRegion(grid),counts={};
      Object.keys(region).forEach(function(k){
        var p=k.split(',').map(Number);
        [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){
          var nx=p[0]+d[0],ny=p[1]+d[1];
          if(grid[ny]&&grid[ny][nx]!=null&&!region[key(nx,ny)])
            counts[grid[ny][nx]]=(counts[grid[ny][nx]]||0)+1;
        });
      });
      var best=null,bestN=-1;
      Object.keys(counts).forEach(function(c){if(counts[c]>bestN){bestN=counts[c];best=c;}});
      s.say(best!=null?'Hint: '+PALNAME[best]+' touches your flood in the most places right now.':'Board already flooded!');
    }),
    LG.btn('↻ New game',newGame)));
  var diffHolder=LG.h('div');s.root.appendChild(diffHolder);
  function drawDiff(){clearEl(diffHolder);diffHolder.appendChild(diffRow(['10×10','14×14 hard','8×8 easy'],diff,function(i){diff=i;drawDiff();newGame();}));}
  drawDiff();newGame();
  return{destroy:s.destroy};
};

M['peg-solitaire']=function(ctx){
  var s=shell(ctx,'Peg Solitaire','Jump a peg over a neighbour into an empty hole to remove the jumped peg. Leave as few pegs as possible — one is perfect. Tap a peg, then its landing hole.');
  var board,sel=null,moves;
  var holder=LG.h('div');s.root.appendChild(holder);
  function newGame(){
    board=L.pegBoard();sel=null;moves=0;s.resetWin();render();
    s.say('32 pegs. Tap a peg next to the centre hole.');s.score(0);
  }
  function pegs(){return board.flat().filter(function(v){return v===1;}).length;}
  function legalJumps(x,y){
    var out=[];
    [[2,0],[-2,0],[0,2],[0,-2]].forEach(function(d){
      var nx=x+d[0],ny=y+d[1],mx=x+d[0]/2,my=y+d[1]/2;
      if(board[ny]&&board[ny][nx]===0&&board[my][mx]===1)out.push([nx,ny]);
    });
    return out;
  }
  function anyJumps(){
    for(var y=0;y<7;y++)for(var x=0;x<7;x++)
      if(board[y][x]===1&&legalJumps(x,y).length)return true;
    return false;
  }
  function render(){
    clearEl(holder);
    var b=LG.board(holder,7,7,function(x,y){
      if(board[y][x]===-1)return;
      if(sel&&board[y][x]===0){
        var jumps=legalJumps(sel[0],sel[1]);
        var ok=jumps.some(function(p){return p[0]===x&&p[1]===y;});
        if(ok){
          board[sel[1]][sel[0]]=0;
          board[(sel[1]+y)/2][(sel[0]+x)/2]=0;
          board[y][x]=1;sel=null;moves++;s.c.sound('tap');render();
          s.score((32-pegs())*30);
          if(pegs()===1)s.win('🏆 One peg left in '+moves+' jumps — perfect game!',1000);
          else if(!anyJumps())s.over('No jumps left with '+pegs()+' pegs remaining. Score '+(32-pegs())*30+'.',(32-pegs())*30);
          else s.say(pegs()+' pegs left · '+moves+' jumps');
          return;
        }
      }
      if(board[y][x]===1){sel=[x,y];render();
        s.say(legalJumps(x,y).length?'Now tap the hole to land in.':'That peg has no jump — pick another.');}
    },'g-peg');
    for(var y=0;y<7;y++)for(var x=0;x<7;x++){
      var c=b.at(x,y),v=board[y][x];
      c.textContent=v===1?'●':v===0?'○':'';
      if(v===-1){c.disabled=true;styleCell(c,'transparent','');}
      if(sel&&sel[0]===x&&sel[1]===y)styleCell(c,'#2563eb','#fff');
      else if(v===1)styleCell(c,'#334155','#facc15');
    }
  }
  s.root.appendChild(btnRow(
    LG.btn('💡 Hint',function(){
      for(var y=0;y<7;y++)for(var x=0;x<7;x++)
        if(board[y][x]===1&&legalJumps(x,y).length){
          var j=legalJumps(x,y)[0];
          s.say('Hint: jump the peg at row '+(y+1)+', column '+(x+1)+' to row '+(j[1]+1)+', column '+(j[0]+1)+'.');
          return;}
      s.say('No jumps remain.');
    }),
    LG.btn('↻ Restart',newGame)));
  newGame();
  return{destroy:s.destroy};
};

M['mastermind']=function(ctx){
  var s=shell(ctx,'Mastermind','Crack the secret 4-colour code (colours may repeat) in 10 guesses. ● = right colour, right place. ○ = right colour, wrong place.');
  var secret,guess,attempts,history;
  var guessHolder=LG.h('div');s.root.appendChild(guessHolder);
  var histHolder=LG.h('div');s.root.appendChild(histHolder);
  function newGame(){
    secret=range(4).map(function(){return ri(null,0,5);});
    guess=[];attempts=0;history=[];s.resetWin();render();
    s.say('Pick 4 colours, then Guess. 10 attempts.');s.score(0);
  }
  function render(){
    clearEl(guessHolder);
    var row=LG.h('div','g-row');guessHolder.appendChild(row);
    for(var i=0;i<4;i++){
      var slot=LG.h('div','g-cell',guess[i]!=null?'●':'○');
      if(guess[i]!=null)styleCell(slot,PAL[guess[i]],'#fff');
      row.appendChild(slot);
    }
    clearEl(histHolder);
    history.forEach(function(hst,idx){
      var line=LG.h('div','g-row');
      line.appendChild(LG.h('span','g-note','#'+(idx+1)+' '));
      hst.guess.forEach(function(c){
        var dot=LG.h('span','g-cell','●');styleCell(dot,PAL[c],'#fff');line.appendChild(dot);});
      line.appendChild(LG.h('span','g-note',
        ' '+'●'.repeat(hst.black)+'○'.repeat(hst.white)+
        ' ('+hst.black+' exact, '+hst.white+' misplaced)'));
      histHolder.appendChild(line);
    });
  }
  var colourRow=LG.h('div','g-row');s.root.appendChild(colourRow);
  for(var c=0;c<6;c++)(function(c){
    var b=LG.btn(PALNAME[c],function(){
      if(guess.length<4){guess.push(c);render();}
    });
    b.style.background=PAL[c];b.style.color='#fff';
    colourRow.appendChild(b);
  })(c);
  s.root.appendChild(btnRow(
    LG.btn('⌫ Undo colour',function(){guess.pop();render();}),
    LG.btn('✓ Guess',function(){
      if(guess.length<4){s.say('Pick 4 colours first ('+guess.length+'/4).');return;}
      attempts++;
      var res=L.mastermindScore(secret,guess);
      history.push({guess:guess.slice(),black:res.black,white:res.white});
      guess=[];render();
      s.score(Math.max(0,1000-attempts*80));
      if(res.black===4)s.win('🎉 Code cracked in '+attempts+' guess'+(attempts===1?'':'es')+'!',Math.max(200,1100-attempts*90));
      else if(attempts>=10)s.over('Out of guesses! The code was '+secret.map(function(x){return PALNAME[x];}).join(', ')+'.',attempts*10);
      else s.say(res.black+' exact ●, '+res.white+' misplaced ○ · '+(10-attempts)+' guesses left');
    }),
    LG.btn('💡 Hint',function(){s.say('Hint: the code contains '+new Set(secret).size+' different colour'+(new Set(secret).size===1?'':'s')+'.');}),
    LG.btn('↻ New code',newGame)));
  newGame();
  return{destroy:s.destroy};
};

M['bulls-cows']=function(ctx){
  var s=shell(ctx,'Bulls & Cows','Guess the secret 4-digit number (all digits different, first is not zero). Bull = right digit, right place. Cow = right digit, wrong place.');
  var secret,attempts,history;
  var input=LG.h('input','g-input');input.type='text';input.setAttribute('inputmode','numeric');
  input.setAttribute('maxlength','4');input.setAttribute('placeholder','e.g. 1234');
  input.setAttribute('aria-label','Your 4-digit guess');
  s.root.appendChild(input);
  var histHolder=LG.h('div');s.root.appendChild(histHolder);
  function newGame(){
    secret=L.bullsCows();attempts=0;history=[];input.value='';
    s.resetWin();render();s.say('10 attempts. Type 4 different digits.');s.score(0);
  }
  function render(){
    clearEl(histHolder);
    history.forEach(function(hst,idx){
      histHolder.appendChild(LG.h('p','g-note',
        '#'+(idx+1)+'  '+hst.guess.join('')+'  →  '+hst.bulls+' bull'+(hst.bulls===1?'':'s')+', '+hst.cows+' cow'+(hst.cows===1?'':'s')));
    });
  }
  function submit(){
    var raw=String(input.value||'').trim();
    if(!/^\d{4}$/.test(raw)){s.say('Enter exactly 4 digits.');return;}
    var guess=raw.split('').map(Number);
    if(new Set(guess).size!==4){s.say('All 4 digits must be different.');return;}
    if(guess[0]===0){s.say('The first digit cannot be zero.');return;}
    attempts++;
    var res=L.mastermindScore(secret,guess);
    history.push({guess:guess,bulls:res.black,cows:res.white});
    input.value='';render();
    s.score(Math.max(0,1000-attempts*80));
    if(res.black===4)s.win('🎉 '+raw+' — cracked in '+attempts+' guess'+(attempts===1?'':'es')+'!',Math.max(200,1100-attempts*90));
    else if(attempts>=10)s.over('Out of guesses! The number was '+secret.join('')+'.',attempts*10);
    else s.say(res.black+' bulls, '+res.white+' cows · '+(10-attempts)+' guesses left');
  }
  s.bag.on(input,'keydown',function(e){if(e.key==='Enter')submit();});
  s.root.appendChild(btnRow(
    LG.btn('✓ Guess',submit),
    LG.btn('💡 Hint',function(){
      var sum=secret.reduce(function(a,b){return a+b;},0);
      s.say('Hint: the digits add up to '+sum+'.');
    }),
    LG.btn('↻ New number',newGame)));
  newGame();
  return{destroy:s.destroy};
};

M['cryptarithm']=function(ctx){
  var s=shell(ctx,'Cryptarithm','Each letter stands for a different digit, and leading letters are never zero. Tap a letter, then its digit, to solve the sum.');
  var game,assign,sel=null;
  var eqHolder=LG.h('div');s.root.appendChild(eqHolder);
  var letterHolder=LG.h('div');s.root.appendChild(letterHolder);
  function letters(){
    var out=[];
    game.parts.join('').split('').forEach(function(ch){if(out.indexOf(ch)<0)out.push(ch);});
    return out;
  }
  function newGame(){
    game=L.cryptarithm();assign={};sel=null;s.resetWin();render();
    s.say('Solve: '+game.parts[0]+' '+game.op+' '+game.parts[1]+' = '+game.parts[2]);s.score(0);
  }
  function wordVal(word){
    if(word.split('').some(function(ch){return assign[ch]==null;}))return null;
    return Number(word.split('').map(function(ch){return assign[ch];}).join(''));
  }
  function render(){
    clearEl(eqHolder);
    var shown=game.parts.map(function(w){
      return w.split('').map(function(ch){return assign[ch]!=null?assign[ch]:ch;}).join('');
    });
    eqHolder.appendChild(LG.h('p','g-info',
      game.parts[0]+' '+game.op+' '+game.parts[1]+' = '+game.parts[2]+
      '    →    '+shown[0]+' '+game.op+' '+shown[1]+' = '+shown[2]));
    clearEl(letterHolder);
    var row=LG.h('div','g-row');letterHolder.appendChild(row);
    letters().forEach(function(ch){
      var b=LG.btn(ch+(assign[ch]!=null?' = '+assign[ch]:''),function(){sel=ch;render();});
      if(sel===ch)b.classList.add('g-active');
      row.appendChild(b);
    });
  }
  function checkAll(announce){
    var a=wordVal(game.parts[0]),b=wordVal(game.parts[1]),c=wordVal(game.parts[2]);
    if(a!=null&&b!=null&&c!=null&&(game.op==='+'?a+b:a-b)===c){
      s.win('🎉 '+a+' '+game.op+' '+b+' = '+c+' — cryptarithm cracked!',500);return true;}
    if(announce)s.say(a==null||b==null||c==null?'Assign every letter first.':'That gives '+a+' '+game.op+' '+b+' ≠ '+c+'. Keep swapping digits.');
    return false;
  }
  s.root.appendChild(numPad(9,function(n,erase){
    if(!sel){s.say('Tap a letter first.');return;}
    if(erase){delete assign[sel];render();return;}
    if(n===0&&game.leading.indexOf(sel)>=0){s.say(sel+' leads a number, so it cannot be zero.');return;}
    /* digits are unique: clear any other letter holding n */
    Object.keys(assign).forEach(function(ch){if(assign[ch]===n&&n!==0||assign[ch]===n)delete assign[ch];});
    assign[sel]=n;render();
    s.score(Object.keys(assign).length*50);checkAll(false);
  },true));
  s.root.appendChild(btnRow(
    LG.btn('✓ Check',function(){checkAll(true);}),
    LG.btn('💡 Hint',function(){
      var ls=letters();
      for(var i=0;i<ls.length;i++)if(assign[ls[i]]!==game.solution[ls[i]]){
        Object.keys(assign).forEach(function(ch){if(assign[ch]===game.solution[ls[i]])delete assign[ch];});
        assign[ls[i]]=game.solution[ls[i]];sel=ls[i];render();checkAll(false);
        s.say('Hint: '+ls[i]+' = '+game.solution[ls[i]]+'.');return;}
    }),
    LG.btn('↻ New puzzle',newGame)));
  newGame();
  return{destroy:s.destroy};
};

M['magic-square']=function(ctx){
  var s=shell(ctx,'Magic Square','Place each number 1–N² once so every row, column and both diagonals add to the magic total. Live sums are shown around the grid.');
  var sizes=[3,4],diff=0,game,grid,given,sel=null;
  var holder=LG.h('div');s.root.appendChild(holder);
  function newGame(){
    var n=sizes[diff];
    game=L.magicSquare(n);
    grid=range(n).map(function(){return range(n).map(function(){return 0;});});
    given={};
    var givenCount=n===3?4:6;
    shuf(null,range(n*n)).slice(0,givenCount).forEach(function(idx){
      var x=idx%n,y=Math.floor(idx/n);
      grid[y][x]=game.solution[y][x];given[key(x,y)]=1;
    });
    sel=null;s.resetWin();render();
    s.say('Magic total: '+game.target+'. Tap a cell, then a number.');s.score(0);
  }
  function render(){
    clearEl(holder);
    var n=game.solution.length;
    var wrap=LG.h('div','g-board');
    wrap.style.gridTemplateColumns='repeat('+(n+1)+',1fr)';
    holder.appendChild(wrap);
    for(var y=0;y<n;y++){
      for(var x=0;x<n;x++)(function(x,y){
        var c=LG.h('button','g-cell');c.type='button';
        c.textContent=grid[y][x]||'';
        c.style.fontWeight=given[key(x,y)]?'700':'400';
        if(sel&&sel[0]===x&&sel[1]===y)styleCell(c,'#2563eb','#fff');
        c.addEventListener('click',function(){sel=[x,y];render();});
        wrap.appendChild(c);
      })(x,y);
      var rowSum=grid[y].reduce(function(a,b){return a+b;},0);
      var rc=LG.h('div','g-cell g-clue','Σ'+rowSum);
      if(rowSum===game.target)styleCell(rc,'#14532d','#dcfce7');
      wrap.appendChild(rc);
    }
    for(var cx=0;cx<n;cx++){
      var colSum=grid.reduce(function(a,r){return a+r[cx];},0);
      var cc=LG.h('div','g-cell g-clue','Σ'+colSum);
      if(colSum===game.target)styleCell(cc,'#14532d','#dcfce7');
      wrap.appendChild(cc);
    }
    var d1=range(n).reduce(function(a,i){return a+grid[i][i];},0);
    var d2=range(n).reduce(function(a,i){return a+grid[i][n-1-i];},0);
    wrap.appendChild(LG.h('div','g-cell g-clue','╲'+d1+' ╱'+d2));
  }
  function checkAll(announce){
    if(L.magicOk(grid)){s.win('🎉 Magic! Every line adds to '+game.target+'.',game.target*10);return true;}
    if(announce){
      var empty=grid.flat().filter(function(v){return !v;}).length;
      var vals=grid.flat().filter(Boolean);
      s.say(empty?empty+' cells empty. Target '+game.target+' per line.'
        :new Set(vals).size!==vals.length?'A number is used twice — each must appear once.'
        :'Full and unique, but some line does not add to '+game.target+'.');
    }
    return false;
  }
  var padHolder=LG.h('div');s.root.appendChild(padHolder);
  function renderPad(){
    clearEl(padHolder);
    padHolder.appendChild(numPad(sizes[diff]*sizes[diff],function(n){
      if(!sel){s.say('Tap a cell first.');return;}
      if(given[key(sel[0],sel[1])]){s.say('That is a given.');return;}
      grid[sel[1]][sel[0]]=n;render();
      s.score(grid.flat().filter(Boolean).length*20);checkAll(false);
    }));
  }
  s.root.appendChild(btnRow(
    LG.btn('✓ Check',function(){checkAll(true);}),
    LG.btn('💡 Hint',function(){
      var n=game.solution.length;
      for(var y=0;y<n;y++)for(var x=0;x<n;x++)if(grid[y][x]!==game.solution[y][x]){
        grid[y][x]=game.solution[y][x];sel=[x,y];render();checkAll(false);
        s.say('Hint: row '+(y+1)+', column '+(x+1)+' = '+grid[y][x]+'.');return;}
    }),
    LG.btn('↻ New game',function(){newGame();renderPad();})));
  var diffHolder=LG.h('div');s.root.appendChild(diffHolder);
  function drawDiff(){clearEl(diffHolder);diffHolder.appendChild(diffRow(['3×3','4×4'],diff,function(i){diff=i;drawDiff();newGame();renderPad();}));}
  drawDiff();newGame();renderPad();
  return{destroy:s.destroy};
};

M['prime-grid']=function(ctx){
  var s=shell(ctx,'Prime Grid','Beat the clock! Primes mode: tap every prime. Factors mode: tap every factor of the target. Wrong taps cost time.');
  var modes=['Primes','Factors'],mode=0,numbers,targets,found,score,timeLeft,playing,target;
  var holder=LG.h('div');s.root.appendChild(holder);
  function newGame(){
    var pool=shuf(null,range(49).map(function(i){return i+2;})); /* 2..50 */
    numbers=pool.slice(0,36);
    if(mode===0){
      targets=numbers.filter(function(n){return L.isPrime(n);});
      if(targets.length<5)return newGame();
      target=null;
    }else{
      target=pick(null,[24,30,36,40,42,44,45,48]);
      var facs=L.factors(target).filter(function(f){return f>1&&f<=50;});
      /* ensure all factors present, fill rest with non-factors */
      var others=shuf(null,range(49).map(function(i){return i+2;})
        .filter(function(n){return facs.indexOf(n)<0;}));
      numbers=shuf(null,facs.concat(others.slice(0,36-facs.length)));
      targets=facs;
    }
    found={};score=0;timeLeft=60;playing=true;s.resetWin();render();
    s.say((mode===0?'Tap all '+targets.length+' primes!':'Tap all factors of '+target+' (not counting 1).')+' ⏱ 60s');
    s.score(0);
  }
  function render(){
    clearEl(holder);
    var b=LG.board(holder,6,6,function(x,y){
      if(!playing)return;
      var n=numbers[y*6+x];
      if(found[n])return;
      if(targets.indexOf(n)>=0){
        found[n]=1;score+=100;s.c.sound('tap');render();s.score(score);
        if(Object.keys(found).length===targets.length){
          playing=false;
          var bonus=timeLeft*10;score+=bonus;
          s.win('🎉 All '+targets.length+' found with '+timeLeft+'s to spare! Score '+score+'.',score);
        }else s.say('✓ '+n+' · '+Object.keys(found).length+'/'+targets.length+' found · ⏱ '+timeLeft+'s');
      }else{
        timeLeft=Math.max(0,timeLeft-5);score=Math.max(0,score-30);s.c.sound('lose');render();
        s.say('✕ '+n+' is not '+(mode===0?'prime':'a factor of '+target)+'. −5s · ⏱ '+timeLeft+'s');
        if(timeLeft<=0)timeUp();
      }
    },'g-prime');
    numbers.forEach(function(n,i){
      var c=b.cells[i];c.textContent=n;
      if(found[n])styleCell(c,'#14532d','#dcfce7');
    });
  }
  function timeUp(){
    if(!playing)return;
    playing=false;
    var missed=targets.filter(function(n){return !found[n];});
    s.over('⏰ Time up! Found '+Object.keys(found).length+'/'+targets.length+
      '. Missed: '+missed.join(', ')+'. Score '+score+'.',score);
  }
  s.bag.every(1000,function(){
    if(!playing)return;
    timeLeft--;
    if(timeLeft<=0){timeLeft=0;timeUp();}
  });
  s.root.appendChild(btnRow(
    LG.btn('💡 Hint',function(){
      var missed=targets.filter(function(n){return !found[n];});
      s.say(missed.length?'Hint: '+missed[0]+' is one you still need.':'All found!');
    }),
    LG.btn('↻ New game',newGame)));
  var modeHolder=LG.h('div');s.root.appendChild(modeHolder);
  function drawMode(){clearEl(modeHolder);modeHolder.appendChild(diffRow(modes,mode,function(i){mode=i;drawMode();newGame();}));}
  drawMode();newGame();
  return{destroy:s.destroy};
};

})();
