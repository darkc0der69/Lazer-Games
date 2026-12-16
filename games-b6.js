/* LAZER Games batch 6 — original code and prompts. Cards are DOM/CSS with text suits; no assets. */
(function () {
'use strict';
var LG = window.LG;
var M = window.LazerGameModules = window.LazerGameModules || {};
var H = LG.h;

function sty(e, o) { for (var k in o) e.style[k] = o[k]; return e; }
function div(cls, text, style) { var e = H('div', cls || '', text == null ? null : text); if (style) sty(e, style); return e; }
function btn(label, fn, style) {
  var b = LG.btn(label, fn);
  sty(b, { minHeight: '44px', padding: '8px 14px', borderRadius: '10px', cursor: 'pointer', touchAction: 'manipulation' });
  if (style) sty(b, style);
  return b;
}
function row() {
  var r = div('', null, { display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', margin: '8px 0' });
  for (var i = 0; i < arguments.length; i++) if (arguments[i]) r.appendChild(arguments[i]);
  return r;
}
function head(root, title, how) {
  root.appendChild(H('h3', 'g-title', title));
  root.appendChild(LG.note(how));
  var stat = div('g-stat', '', { fontWeight: '700', margin: '6px 0', minHeight: '1.2em' });
  root.appendChild(stat);
  return stat;
}
function mount(ctx, build) {
  var bag = LG.bag();
  var api = {
    score: function (v) { try { if (ctx.setScore) ctx.setScore(Math.round(v)); } catch (e) {} },
    status: function (t) { try { if (ctx.setStatus) ctx.setStatus(t); } catch (e) {} },
    over: function (v, t) { try { if (ctx.gameOver) ctx.gameOver(Math.round(v || 0), t || ''); } catch (e) {} },
    win: function (v, t) { try { if (ctx.win) ctx.win(Math.round(v || 0), t || ''); } catch (e) {} },
    sound: function (n) {
      try {
        if (typeof ctx.sound !== 'function') return;
        var tones = { win: [880, 0.16, 'triangle'], lose: [160, 0.22, 'sawtooth'], card: [520, 0.06, 'triangle'],
          chip: [990, 0.07, 'square'], dice: [300, 0.08, 'square'], pop: [720, 0.06, 'sine'],
          gem: [1180, 0.09, 'sine'], bid: [440, 0.09, 'triangle'], drop: [380, 0.07, 'sine'],
          putt: [240, 0.08, 'triangle'], step: [340, 0.04, 'sine'], bump: [140, 0.07, 'square'],
          slide: [460, 0.05, 'triangle'], score: [660, 0.1, 'triangle'], spin: [560, 0.12, 'triangle'],
          move: [420, 0.06, 'triangle'], sand: [900, 0.05, 'sine'], start: [660, 0.12, 'triangle'],
          note0: [262, 0.16, 'sine'], note1: [330, 0.16, 'sine'], note2: [392, 0.16, 'sine'], note3: [523, 0.16, 'sine'] };
        var t = tones[n] || [440, 0.07, 'sine'];
        ctx.sound(t[0], t[1], t[2]);
      } catch (e) {}
    },
    best: function () { try { return typeof ctx.best === 'function' ? ctx.best() : ctx.best; } catch (e) { return null; } }
  };
  ctx.root.innerHTML = '';
  var wrap = div('g-b6', null, { maxWidth: '640px', margin: '0 auto', padding: '4px' });
  ctx.root.appendChild(wrap);
  var cleanup = build(wrap, api, bag) || function () {};
  return { destroy: function () { try { cleanup(); } catch (e) {} bag.destroy(); ctx.root.innerHTML = ''; } };
}
function activeStyle(on) { return on ? { outline: '3px solid #f6c453', fontWeight: '800' } : {}; }
function clone(o) { return JSON.parse(JSON.stringify(o)); }

/* ---------- cards ---------- */
var SUITS = ['♠', '♥', '♦', '♣'];
var RANKS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
function isRed(c) { return c.s === 1 || c.s === 2; }
function deck52() {
  var d = [];
  for (var s = 0; s < 4; s++) for (var r = 1; r <= 13; r++) d.push({ r: r, s: s, up: false });
  return LG.shuffle(d);
}
function cardName(c) { return RANKS[c.r] + SUITS[c.s]; }
function canTableau(card, top) {
  if (!top) return card.r === 13;
  return top.up && card.r === top.r - 1 && isRed(card) !== isRed(top);
}
function canFoundation(card, top) {
  if (!top) return card.r === 1;
  return card.s === top.s && card.r === top.r + 1;
}
function validAltSeq(cards) {
  for (var i = 1; i < cards.length; i++) {
    if (!cards[i].up || cards[i].r !== cards[i - 1].r - 1 || isRed(cards[i]) === isRed(cards[i - 1])) return false;
  }
  return cards.length > 0 && cards[0].up;
}
function cardEl(card, opts) {
  opts = opts || {};
  var b = H('button', 'g-card');
  b.type = 'button';
  var w = opts.w || '52px', hgt = opts.h || '72px';
  sty(b, {
    width: w, height: hgt, minWidth: '0', padding: '2px', borderRadius: '7px', cursor: 'pointer',
    border: '1px solid #888', boxSizing: 'border-box', touchAction: 'manipulation', flexShrink: '0',
    fontSize: opts.font || '15px', lineHeight: '1.15', textAlign: 'center', overflow: 'hidden'
  });
  if (!card) {
    b.textContent = opts.label || '·';
    sty(b, { background: 'transparent', border: '2px dashed #999', color: '#999' });
  } else if (!card.up) {
    b.textContent = '✦';
    sty(b, { background: 'repeating-linear-gradient(45deg,#274690 0 6px,#1b2a4a 6px 12px)', color: '#cfe0ff', fontSize: '20px' });
    b.setAttribute('aria-label', 'Face-down card');
  } else {
    var top = H('span', '', cardName(card));
    var big = H('span', '', SUITS[card.s]);
    sty(top, { display: 'block', fontWeight: '800' });
    sty(big, { display: 'block', fontSize: opts.big || '24px', opacity: '0.85' });
    b.appendChild(top); b.appendChild(big);
    sty(b, { background: '#fffdf5', color: isRed(card) ? '#c0272d' : '#1c2430' });
    b.setAttribute('aria-label', cardName(card));
  }
  if (opts.selected) sty(b, { outline: '3px solid #f6c453', transform: 'translateY(-4px)' });
  if (opts.onClick) b.addEventListener('click', opts.onClick);
  return b;
}
function topOf(pile) { return pile.length ? pile[pile.length - 1] : null; }

/* ---------- pure logic (also used by tests) ---------- */
function handValue(cards) {
  var total = 0, aces = 0;
  cards.forEach(function (c) { if (c.r === 1) { aces++; total += 11; } else total += Math.min(10, c.r); });
  while (total > 21 && aces > 0) { total -= 10; aces--; }
  return total;
}
function scoreDiceCategory(dice, cat) {
  var counts = [0, 0, 0, 0, 0, 0, 0], sum = 0;
  dice.forEach(function (d) { counts[d]++; sum += d; });
  if (cat < 6) return counts[cat + 1] * (cat + 1);
  var has = function (n) { return counts.indexOf(n) >= 0; };
  var uniq = dice.filter(function (d, i) { return dice.indexOf(d) === i; }).sort().join('');
  if (cat === 6) return counts.some(function (c) { return c >= 3; }) ? sum : 0;
  if (cat === 7) return counts.some(function (c) { return c >= 4; }) ? sum : 0;
  if (cat === 8) return (has(3) && has(2)) || has(5) ? 25 : 0;
  if (cat === 9) return /1234|2345|3456/.test(uniq) ? 30 : 0;
  if (cat === 10) return uniq === '12345' || uniq === '23456' ? 40 : 0;
  if (cat === 11) return has(5) ? 50 : 0;
  return sum;
}
function liarsCount(allDice, face) {
  var n = 0;
  allDice.forEach(function (hand) { hand.forEach(function (d) { if (d === face || (face !== 1 && d === 1)) n++; }); });
  return n;
}
function minesMultiplier(picked, total, mines) {
  total = total || 25; mines = mines || 5;
  if (picked <= 0) return 1;
  var m = 0.97;
  for (var i = 0; i < picked; i++) m *= (total - i) / (total - mines - i);
  return m;
}
function genMaze(n, rand) {
  rand = rand || Math.random;
  var cells = [], x, y;
  for (y = 0; y < n; y++) { cells.push([]); for (x = 0; x < n; x++) cells[y].push({ x: x, y: y, walls: [true, true, true, true], seen: false }); }
  var stack = [cells[0][0]]; cells[0][0].seen = true;
  var dirs = [[0, -1, 0, 2], [1, 0, 1, 3], [0, 1, 2, 0], [-1, 0, 3, 1]];
  while (stack.length) {
    var cur = stack[stack.length - 1];
    var opts = dirs.filter(function (d) {
      var nx = cur.x + d[0], ny = cur.y + d[1];
      return nx >= 0 && ny >= 0 && nx < n && ny < n && !cells[ny][nx].seen;
    });
    if (!opts.length) { stack.pop(); continue; }
    var d = opts[Math.floor(rand() * opts.length)];
    var nxt = cells[cur.y + d[1]][cur.x + d[0]];
    cur.walls[d[2]] = false; nxt.walls[d[3]] = false; nxt.seen = true;
    stack.push(nxt);
  }
  return cells;
}
function solveMaze(cells) {
  var n = cells.length, dist = {}, q = [[0, 0]]; dist['0,0'] = 0;
  var dirs = [[0, -1, 0], [1, 0, 1], [0, 1, 2], [-1, 0, 3]];
  while (q.length) {
    var cur = q.shift(), cx = cur[0], cy = cur[1];
    if (cx === n - 1 && cy === n - 1) return dist[cx + ',' + cy];
    dirs.forEach(function (d) {
      if (cells[cy][cx].walls[d[2]]) return;
      var nx = cx + d[0], ny = cy + d[1], k = nx + ',' + ny;
      if (!(k in dist)) { dist[k] = dist[cx + ',' + cy] + 1; q.push([nx, ny]); }
    });
  }
  return -1;
}
function slidingSolvable(tiles, size) {
  var arr = tiles.filter(function (t) { return t !== size * size - 1; }), inv = 0;
  for (var i = 0; i < arr.length; i++) for (var j = i + 1; j < arr.length; j++) if (arr[i] > arr[j]) inv++;
  if (size % 2 === 1) return inv % 2 === 0;
  var blankRowFromBottom = size - Math.floor(tiles.indexOf(size * size - 1) / size);
  return (inv + blankRowFromBottom) % 2 === 1;
}
function colorScore(target, guess) {
  var d = Math.sqrt(Math.pow(target.r - guess.r, 2) + Math.pow(target.g - guess.g, 2) + Math.pow(target.b - guess.b, 2));
  return Math.max(0, Math.round(1000 * (1 - d / 441.7)));
}
function knightMoves(x, y) {
  var out = [];
  [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]].forEach(function (d) {
    var nx = x + d[0], ny = y + d[1];
    if (nx >= 0 && ny >= 0 && nx < 8 && ny < 8) out.push({ x: nx, y: ny });
  });
  return out;
}
function warnsdorffHint(visited, pos) {
  if (!pos) return null;
  var legal = knightMoves(pos.x, pos.y).filter(function (m) { return !visited[m.y * 8 + m.x]; });
  if (!legal.length) return null;
  legal.forEach(function (m) {
    m.degree = knightMoves(m.x, m.y).filter(function (n) { return !visited[n.y * 8 + n.x] && !(n.x === pos.x && n.y === pos.y); }).length;
  });
  legal.sort(function (a, b) { return a.degree - b.degree; });
  return legal[0];
}
function freecellCapacity(freeEmpty, emptyCols) { return (1 + freeEmpty) * Math.pow(2, emptyCols); }
function coinDicePayout(kind, choice, result) {
  if (kind === 'coin') return choice === result ? 2 : 0;
  if (kind === 'exact') return choice === result ? 5 : 0;
  if (kind === 'low') return result <= 3 ? 2 : 0;
  if (kind === 'high') return result >= 4 ? 2 : 0;
  return 0;
}
function sandStep(grid, W, Hh, rand) {
  rand = rand || Math.random;
  for (var y = Hh - 2; y >= 0; y--) {
    var leftFirst = rand() < 0.5;
    for (var xi = 0; xi < W; xi++) {
      var x = leftFirst ? xi : W - 1 - xi;
      var i = y * W + x, v = grid[i];
      if (!v) continue;
      var below = i + W;
      if (!grid[below]) { grid[below] = v; grid[i] = 0; continue; }
      var dir = rand() < 0.5 ? -1 : 1;
      for (var t = 0; t < 2; t++) {
        var nx = x + dir * (t ? -1 : 1);
        if (nx >= 0 && nx < W && !grid[(y + 1) * W + nx] && !grid[y * W + nx]) {
          grid[(y + 1) * W + nx] = v; grid[i] = 0; break;
        }
      }
    }
  }
  return grid;
}
LG.b6Logic = {
  deck52: deck52, canTableau: canTableau, canFoundation: canFoundation, validAltSeq: validAltSeq,
  handValue: handValue, scoreDiceCategory: scoreDiceCategory, liarsCount: liarsCount,
  minesMultiplier: minesMultiplier, genMaze: genMaze, solveMaze: solveMaze,
  slidingSolvable: slidingSolvable, colorScore: colorScore, knightMoves: knightMoves,
  warnsdorffHint: warnsdorffHint, freecellCapacity: freecellCapacity,
  coinDicePayout: coinDicePayout, sandStep: sandStep, cardName: cardName
};

/* ================= 1. Klondike ================= */
M['klondike'] = function (ctx) {
  return mount(ctx, function (root, api) {
    var stat = head(root, 'Klondike', 'Draw 1. Tap a card to select it, tap a pile to move. Tap the selected card again to auto-move. Build foundations A→K by suit; tableau down in alternating colours.');
    var body = div(''); root.appendChild(body);
    var S, sel = null, hist = [], moves = 0;
    function newGame() {
      var d = deck52(); S = { stock: [], waste: [], found: [[], [], [], []], tab: [] };
      for (var i = 0; i < 7; i++) {
        var col = [];
        for (var j = 0; j <= i; j++) { var c = d.pop(); c.up = j === i; col.push(c); }
        S.tab.push(col);
      }
      S.stock = d; sel = null; hist = []; moves = 0; render('New deal. Good luck!');
    }
    function snap() { hist.push(clone({ S: S, moves: moves })); if (hist.length > 120) hist.shift(); }
    function selCards() {
      if (!sel) return [];
      if (sel.kind === 'waste') return S.waste.length ? [topOf(S.waste)] : [];
      if (sel.kind === 'found') return S.found[sel.i].length ? [topOf(S.found[sel.i])] : [];
      return S.tab[sel.i].slice(sel.idx);
    }
    function removeSel() {
      var cards;
      if (sel.kind === 'waste') cards = [S.waste.pop()];
      else if (sel.kind === 'found') cards = [S.found[sel.i].pop()];
      else {
        cards = S.tab[sel.i].splice(sel.idx);
        var t = topOf(S.tab[sel.i]); if (t && !t.up) t.up = true;
      }
      return cards;
    }
    function tryMove(dest) {
      var cards = selCards();
      if (!cards.length) return false;
      if (sel.kind === 'tab' && !validAltSeq(cards)) { render('That run is not a descending alternating sequence.'); return false; }
      var ok = false;
      if (dest.kind === 'found') ok = cards.length === 1 && canFoundation(cards[0], topOf(S.found[dest.i]));
      else if (!(sel.kind === 'tab' && sel.i === dest.i)) ok = canTableau(cards[0], topOf(S.tab[dest.i]));
      if (!ok) return false;
      snap(); var moved = removeSel();
      if (dest.kind === 'found') S.found[dest.i].push(moved[0]);
      else moved.forEach(function (c) { S.tab[dest.i].push(c); });
      moves++; sel = null; api.sound('card'); render(); checkWin();
      return true;
    }
    function autoMove() {
      var cards = selCards(); if (!cards.length) return;
      for (var f = 0; f < 4; f++) if (tryMove({ kind: 'found', i: f })) return;
      for (var t = 0; t < 7; t++) if (tryMove({ kind: 'tab', i: t })) return;
      render('No auto-move for ' + cardName(cards[0]) + '.');
    }
    function autoFoundation() {
      var movedAny = false, guard = 0;
      while (guard++ < 60) {
        var did = false;
        var sources = [];
        if (S.waste.length) sources.push({ kind: 'waste' });
        S.tab.forEach(function (col, i) { if (col.length && topOf(col).up) sources.push({ kind: 'tab', i: i, idx: col.length - 1 }); });
        for (var s = 0; s < sources.length && !did; s++) {
          sel = sources[s];
          for (var f = 0; f < 4; f++) if (tryMove({ kind: 'found', i: f })) { did = true; movedAny = true; break; }
        }
        if (!did) break;
      }
      sel = null; render(movedAny ? 'Sent everything possible to the foundations.' : 'Nothing can go to a foundation yet.');
    }
    function checkWin() {
      var n = S.found.reduce(function (a, p) { return a + p.length; }, 0);
      if (n === 52) { api.win(1000, 'Klondike complete!'); render('🎉 You win — all 52 cards home in ' + moves + ' moves!'); }
    }
    function clickTab(i, idx) {
      var col = S.tab[i];
      if (sel && sel.kind === 'tab' && sel.i === i && sel.idx === idx) { autoMove(); return; }
      if (sel && tryMove({ kind: 'tab', i: i })) return;
      if (col[idx] && col[idx].up) { sel = { kind: 'tab', i: i, idx: idx }; render(); }
      else if (!col.length && sel) { if (!tryMove({ kind: 'tab', i: i })) render('Only a King can fill an empty column.'); }
    }
    function render(msg) {
      var foundCount = S.found.reduce(function (a, p) { return a + p.length; }, 0);
      stat.textContent = 'Moves ' + moves + ' · Foundations ' + foundCount + '/52' + (msg ? ' · ' + msg : '');
      api.status(stat.textContent); api.score(Math.max(0, foundCount * 15 - moves));
      body.innerHTML = '';
      body.appendChild(row(
        btn('↻ New deal', newGame),
        btn('↩ Undo', function () { if (hist.length) { var s = hist.pop(); S = s.S; moves = s.moves; sel = null; render('Undone.'); } }),
        btn('⬆ Auto to foundation', autoFoundation)
      ));
      var top = div('', null, { display: 'flex', gap: '6px', alignItems: 'flex-start', margin: '6px 0' });
      top.appendChild(cardEl(S.stock.length ? { r: 1, s: 0, up: false } : null, {
        label: '↻', onClick: function () {
          snap();
          if (S.stock.length) { var c = S.stock.pop(); c.up = true; S.waste.push(c); }
          else { S.stock = S.waste.reverse().map(function (c) { c.up = false; return c; }); S.waste = []; }
          moves++; sel = null; api.sound('card'); render();
        }
      }));
      top.appendChild(cardEl(topOf(S.waste), {
        label: 'Waste', selected: sel && sel.kind === 'waste',
        onClick: function () {
          if (!S.waste.length) return;
          if (sel && sel.kind === 'waste') autoMove();
          else { sel = { kind: 'waste' }; render(); }
        }
      }));
      top.appendChild(div('', 'Stock ' + S.stock.length, { flex: '1', fontSize: '12px', alignSelf: 'center' }));
      S.found.forEach(function (pile, i) {
        top.appendChild(cardEl(topOf(pile), {
          label: SUITS[i], selected: sel && sel.kind === 'found' && sel.i === i,
          onClick: function () {
            if (sel && !(sel.kind === 'found' && sel.i === i)) { if (!tryMove({ kind: 'found', i: i })) render('That card cannot go on that foundation.'); }
            else if (pile.length) { if (sel) autoMove(); else { sel = { kind: 'found', i: i }; render(); } }
          }
        }));
      });
      body.appendChild(top);
      var tab = div('', null, { display: 'flex', gap: '4px', alignItems: 'flex-start' });
      S.tab.forEach(function (col, i) {
        var colEl = div('', null, { flex: '1', minWidth: '0', display: 'flex', flexDirection: 'column' });
        if (!col.length) {
          colEl.appendChild(cardEl(null, { w: '100%', label: 'K', onClick: function () { clickTab(i, 0); } }));
        }
        col.forEach(function (c, idx) {
          var e = cardEl(c, {
            w: '100%', h: '62px', font: '14px', big: '20px',
            selected: sel && sel.kind === 'tab' && sel.i === i && idx >= sel.idx,
            onClick: function () { clickTab(i, idx); }
          });
          if (idx > 0) e.style.marginTop = c.up ? '-38px' : '-48px';
          colEl.appendChild(e);
        });
        tab.appendChild(colEl);
      });
      body.appendChild(tab);
    }
    newGame();
  });
};

/* ================= 2. FreeCell ================= */
M['freecell'] = function (ctx) {
  return mount(ctx, function (root, api) {
    var stat = head(root, 'FreeCell', 'All cards face up. Tap to select, tap a destination. Four free cells hold one card each; long runs need enough free cells / empty columns. Foundations A→K by suit.');
    var body = div(''); root.appendChild(body);
    var S, sel = null, hist = [], moves = 0;
    function newGame() {
      var d = deck52(); S = { free: [null, null, null, null], found: [[], [], [], []], tab: [[], [], [], [], [], [], [], []] };
      d.forEach(function (c, i) { c.up = true; S.tab[i % 8].push(c); });
      sel = null; hist = []; moves = 0; render('New deal.');
    }
    function snap() { hist.push(clone({ S: S, moves: moves })); if (hist.length > 160) hist.shift(); }
    function selCards() {
      if (!sel) return [];
      if (sel.kind === 'free') return S.free[sel.i] ? [S.free[sel.i]] : [];
      if (sel.kind === 'found') return S.found[sel.i].length ? [topOf(S.found[sel.i])] : [];
      return S.tab[sel.i].slice(sel.idx);
    }
    function removeSel() {
      if (sel.kind === 'free') { var c = S.free[sel.i]; S.free[sel.i] = null; return [c]; }
      if (sel.kind === 'found') return [S.found[sel.i].pop()];
      return S.tab[sel.i].splice(sel.idx);
    }
    function tryMove(dest) {
      var cards = selCards(); if (!cards.length) return false;
      if (sel.kind === 'tab' && !validAltSeq(cards)) { render('Runs must descend in alternating colours.'); return false; }
      var ok = false, why = '';
      if (dest.kind === 'free') { ok = cards.length === 1 && !S.free[dest.i]; why = 'Free cells hold a single card.'; }
      else if (dest.kind === 'found') { ok = cards.length === 1 && canFoundation(cards[0], topOf(S.found[dest.i])); why = 'Foundations build A→K in suit.'; }
      else if (!(sel.kind === 'tab' && sel.i === dest.i)) {
        var freeEmpty = S.free.filter(function (c) { return !c; }).length;
        var emptyCols = S.tab.filter(function (c, i) { return !c.length && i !== dest.i; }).length;
        var cap = freecellCapacity(freeEmpty, emptyCols);
        ok = canTableau(cards[0], topOf(S.tab[dest.i])) && cards.length <= cap;
        why = cards.length > cap ? 'That run needs more free space (max ' + cap + ' now).' : 'Tableau builds down in alternating colours; Kings fill gaps.';
      }
      if (!ok) { if (why) render(why); return false; }
      snap(); var moved = removeSel();
      if (dest.kind === 'free') S.free[dest.i] = moved[0];
      else if (dest.kind === 'found') S.found[dest.i].push(moved[0]);
      else moved.forEach(function (c) { S.tab[dest.i].push(c); });
      moves++; sel = null; api.sound('card'); render();
      var n = S.found.reduce(function (a, p) { return a + p.length; }, 0);
      if (n === 52) { api.win(1000, 'FreeCell complete!'); render('🎉 You win in ' + moves + ' moves!'); }
      return true;
    }
    function autoMove() {
      for (var f = 0; f < 4; f++) if (tryMove({ kind: 'found', i: f })) return;
      for (var t = 0; t < 8; t++) if (tryMove({ kind: 'tab', i: t })) return;
      for (var c = 0; c < 4; c++) if (tryMove({ kind: 'free', i: c })) return;
      render('No auto-move available.');
    }
    function autoFoundation() {
      var any = false, guard = 0;
      while (guard++ < 60) {
        var did = false, sources = [];
        S.free.forEach(function (c, i) { if (c) sources.push({ kind: 'free', i: i }); });
        S.tab.forEach(function (col, i) { if (col.length) sources.push({ kind: 'tab', i: i, idx: col.length - 1 }); });
        for (var s = 0; s < sources.length && !did; s++) {
          sel = sources[s];
          for (var f = 0; f < 4; f++) if (tryMove({ kind: 'found', i: f })) { did = true; any = true; break; }
        }
        if (!did) break;
      }
      sel = null; render(any ? 'Sent everything possible home.' : 'Nothing can go home yet.');
    }
    function render(msg) {
      var n = S.found.reduce(function (a, p) { return a + p.length; }, 0);
      stat.textContent = 'Moves ' + moves + ' · Foundations ' + n + '/52' + (msg ? ' · ' + msg : '');
      api.status(stat.textContent); api.score(Math.max(0, n * 15 - moves));
      body.innerHTML = '';
      body.appendChild(row(
        btn('↻ New deal', newGame),
        btn('↩ Undo', function () { if (hist.length) { var s = hist.pop(); S = s.S; moves = s.moves; sel = null; render('Undone.'); } }),
        btn('⬆ Auto to foundation', autoFoundation)
      ));
      var top = div('', null, { display: 'flex', gap: '5px', margin: '6px 0', flexWrap: 'wrap' });
      S.free.forEach(function (c, i) {
        top.appendChild(cardEl(c, {
          w: '46px', h: '64px', label: 'Free', font: '13px', big: '18px',
          selected: sel && sel.kind === 'free' && sel.i === i,
          onClick: function () {
            if (sel && !(sel.kind === 'free' && sel.i === i)) tryMove({ kind: 'free', i: i });
            else if (c) { if (sel) autoMove(); else { sel = { kind: 'free', i: i }; render(); } }
          }
        }));
      });
      top.appendChild(div('', '', { flex: '1', minWidth: '8px' }));
      S.found.forEach(function (pile, i) {
        top.appendChild(cardEl(topOf(pile), {
          w: '46px', h: '64px', label: SUITS[i], font: '13px', big: '18px',
          selected: sel && sel.kind === 'found' && sel.i === i,
          onClick: function () {
            if (sel && !(sel.kind === 'found' && sel.i === i)) tryMove({ kind: 'found', i: i });
            else if (pile.length) { if (sel) autoMove(); else { sel = { kind: 'found', i: i }; render(); } }
          }
        }));
      });
      body.appendChild(top);
      var tab = div('', null, { display: 'flex', gap: '3px', alignItems: 'flex-start' });
      S.tab.forEach(function (col, i) {
        var colEl = div('', null, { flex: '1', minWidth: '0', display: 'flex', flexDirection: 'column' });
        if (!col.length) colEl.appendChild(cardEl(null, { w: '100%', h: '58px', label: 'K', onClick: function () { if (sel) tryMove({ kind: 'tab', i: i }); } }));
        col.forEach(function (c, idx) {
          var e = cardEl(c, {
            w: '100%', h: '58px', font: '13px', big: '17px',
            selected: sel && sel.kind === 'tab' && sel.i === i && idx >= sel.idx,
            onClick: function () {
              if (sel && sel.kind === 'tab' && sel.i === i && sel.idx === idx) { autoMove(); return; }
              if (sel && tryMove({ kind: 'tab', i: i })) return;
              sel = { kind: 'tab', i: i, idx: idx }; render();
            }
          });
          if (idx > 0) e.style.marginTop = '-36px';
          colEl.appendChild(e);
        });
        tab.appendChild(colEl);
      });
      body.appendChild(tab);
    }
    newGame();
  });
};

/* ================= 3. Spider Solitaire (1 suit) ================= */
M['spider-solitaire'] = function (ctx) {
  return mount(ctx, function (root, api) {
    var stat = head(root, 'Spider Solitaire', 'One suit (♠). Build descending runs K→A to clear them — 8 runs wins. Tap a run, then a column. Deal from stock only when no column is empty.');
    var body = div(''); root.appendChild(body);
    var S, sel = null, hist = [], moves = 0;
    function newGame() {
      var d = [];
      for (var k = 0; k < 8; k++) for (var r = 1; r <= 13; r++) d.push({ r: r, s: 0, up: false });
      d = LG.shuffle(d);
      S = { tab: [], stock: [], done: 0 };
      for (var i = 0; i < 10; i++) {
        var n = i < 4 ? 6 : 5, col = [];
        for (var j = 0; j < n; j++) { var c = d.pop(); c.up = j === n - 1; col.push(c); }
        S.tab.push(col);
      }
      S.stock = d; sel = null; hist = []; moves = 0; render('New game — one suit, nice and friendly.');
    }
    function snap() { hist.push(clone({ S: S, moves: moves })); if (hist.length > 160) hist.shift(); }
    function seqOk(col, idx) {
      if (!col[idx] || !col[idx].up) return false;
      for (var i = idx + 1; i < col.length; i++) if (!col[i].up || col[i].r !== col[i - 1].r - 1) return false;
      return true;
    }
    function collect() {
      var changed = true;
      while (changed) {
        changed = false;
        S.tab.forEach(function (col) {
          if (col.length >= 13) {
            var tail = col.slice(col.length - 13);
            var ok = tail[0].r === 13 && tail.every(function (c, i) { return c.up && c.r === 13 - i; });
            if (ok) {
              col.splice(col.length - 13); S.done++; changed = true;
              var t = topOf(col); if (t) t.up = true;
              api.sound('win');
            }
          }
        });
      }
    }
    function clickTab(i, idx) {
      var col = S.tab[i];
      if (sel && sel.i !== i) {
        var cards = S.tab[sel.i].slice(sel.idx);
        var top = topOf(col);
        if (!top || top.r === cards[0].r + 1) {
          snap();
          var moved = S.tab[sel.i].splice(sel.idx);
          var nt = topOf(S.tab[sel.i]); if (nt) nt.up = true;
          moved.forEach(function (c) { col.push(c); });
          moves++; sel = null; collect(); api.sound('card'); render();
          if (S.done === 8) { api.win(1000, 'Spider complete!'); render('🎉 All 8 runs cleared in ' + moves + ' moves!'); }
          return;
        }
        render('Runs land on a card one rank higher, or in an empty column.');
      }
      if (col[idx] && col[idx].up) {
        if (seqOk(col, idx)) { sel = { i: i, idx: idx }; render(); }
        else render('Only a clean descending run can move together.');
      }
    }
    function render(msg) {
      stat.textContent = 'Runs cleared ' + S.done + '/8 · Moves ' + moves + ' · Stock deals ' + Math.floor(S.stock.length / 10) + (msg ? ' · ' + msg : '');
      api.status(stat.textContent); api.score(S.done * 125);
      body.innerHTML = '';
      body.appendChild(row(
        btn('↻ New game', newGame),
        btn('↩ Undo', function () { if (hist.length) { var s = hist.pop(); S = s.S; moves = s.moves; sel = null; render('Undone.'); } }),
        btn('🂠 Deal row (' + Math.floor(S.stock.length / 10) + ')', function () {
          if (!S.stock.length) { render('Stock is empty.'); return; }
          if (S.tab.some(function (c) { return !c.length; })) { render('Fill every empty column before dealing.'); return; }
          snap();
          S.tab.forEach(function (col) { var c = S.stock.pop(); c.up = true; col.push(c); });
          moves++; sel = null; collect(); api.sound('card'); render();
        }),
        div('', '♠'.repeat(S.done) || 'No runs yet', { fontSize: '18px' })
      ));
      var tab = div('', null, { display: 'flex', gap: '3px', alignItems: 'flex-start' });
      S.tab.forEach(function (col, i) {
        var colEl = div('', null, { flex: '1', minWidth: '0', display: 'flex', flexDirection: 'column' });
        if (!col.length) colEl.appendChild(cardEl(null, { w: '100%', h: '52px', label: '·', onClick: function () { clickTab(i, 0); } }));
        col.forEach(function (c, idx) {
          var e = cardEl(c, {
            w: '100%', h: '52px', font: '12px', big: '15px',
            selected: sel && sel.i === i && idx >= sel.idx,
            onClick: function () { clickTab(i, idx); }
          });
          if (idx > 0) e.style.marginTop = c.up ? '-32px' : '-42px';
          colEl.appendChild(e);
        });
        tab.appendChild(colEl);
      });
      body.appendChild(tab);
    }
    newGame();
  });
};

/* ================= 4. Blackjack ================= */
M['blackjack'] = function (ctx) {
  return mount(ctx, function (root, api) {
    var stat = head(root, 'Blackjack', 'Fake chips only. Dealer stands on all 17s. Blackjack pays 3:2. Pick a chip, deal, then hit, stand or double.');
    var body = div(''); root.appendChild(body);
    var balance = 1000, bet = 25, phase = 'bet', player = [], dealer = [], shoe = [], msg = 'Place your bet.';
    function draw() { if (shoe.length < 15) shoe = deck52(); var c = shoe.pop(); c.up = true; return c; }
    function settle() {
      phase = 'done';
      var pv = handValue(player), dv = handValue(dealer);
      var pBJ = player.length === 2 && pv === 21, dBJ = dealer.length === 2 && dv === 21;
      if (pBJ && !dBJ) { var winAmt = Math.floor(bet * 1.5); balance += bet + winAmt; msg = 'Blackjack! +' + winAmt + ' chips 🎉'; api.sound('win'); }
      else if (pv > 21) msg = 'Bust — dealer takes ' + bet + '.';
      else if (dBJ && !pBJ) msg = 'Dealer blackjack. -' + bet + '.';
      else if (dv > 21) { balance += bet * 2; msg = 'Dealer busts! +' + bet + ' 🎉'; api.sound('win'); }
      else if (pv > dv) { balance += bet * 2; msg = 'You win ' + pv + ' vs ' + dv + '! +' + bet + ' 🎉'; api.sound('win'); }
      else if (pv < dv) msg = 'Dealer wins ' + dv + ' vs ' + pv + '. -' + bet + '.';
      else { balance += bet; msg = 'Push at ' + pv + ' — bet returned.'; }
      render();
    }
    function deal() {
      if (bet > balance) { msg = 'Not enough chips for that bet.'; render(); return; }
      balance -= bet; player = [draw(), draw()]; dealer = [draw(), draw()];
      phase = 'play'; msg = 'Your move.'; api.sound('card');
      if (handValue(player) === 21 || handValue(dealer) === 21) settle(); else render();
    }
    function stand() { while (handValue(dealer) < 17) dealer.push(draw()); settle(); }
    function handRow(label, cards, hideHole) {
      var wrap = div('', null, { margin: '6px 0' });
      var shown = hideHole ? [cards[0]] : cards;
      wrap.appendChild(div('', label + (cards.length ? ' — ' + (hideHole ? handValue(shown) + ' + ?' : handValue(cards)) : ''), { fontWeight: '700' }));
      var r = div('', null, { display: 'flex', gap: '5px', flexWrap: 'wrap', marginTop: '4px' });
      cards.forEach(function (c, i) {
        r.appendChild(cardEl(hideHole && i === 1 ? { r: 1, s: 0, up: false } : c, {}));
      });
      if (!cards.length) r.appendChild(cardEl(null, { label: '·' }));
      wrap.appendChild(r);
      return wrap;
    }
    function render() {
      stat.textContent = 'Balance ' + balance + ' chips · Bet ' + bet + ' · ' + msg;
      api.status(stat.textContent); api.score(balance);
      body.innerHTML = '';
      body.appendChild(handRow('Dealer', dealer, phase === 'play'));
      body.appendChild(handRow('You', player, false));
      var chips = row(div('', 'Chip:', { fontWeight: '700' }));
      [10, 25, 50, 100].forEach(function (v) {
        var b = btn('🪙 ' + v, function () { bet = v; render(); }, activeStyle(bet === v));
        b.disabled = phase === 'play'; chips.appendChild(b);
      });
      body.appendChild(chips);
      var actions = row();
      if (phase !== 'play') {
        if (balance >= 10) actions.appendChild(btn('🃏 Deal (' + bet + ')', deal, { fontWeight: '800' }));
        else actions.appendChild(btn('Refill 1000 fake chips', function () { balance = 1000; msg = 'Fresh stack. Good luck!'; render(); }));
      } else {
        actions.appendChild(btn('Hit', function () {
          player.push(draw()); api.sound('card');
          if (handValue(player) > 21) settle(); else if (handValue(player) === 21) stand(); else render();
        }));
        actions.appendChild(btn('Stand', stand));
        var dbl = btn('Double', function () {
          balance -= bet; bet *= 2; player.push(draw()); api.sound('chip');
          if (handValue(player) > 21) settle(); else stand();
        });
        dbl.disabled = !(player.length === 2 && balance >= bet);
        actions.appendChild(dbl);
      }
      body.appendChild(actions);
    }
    render();
  });
};

/* ================= 5. Poker Dice Scorecard ================= */
M['poker-dice'] = function (ctx) {
  return mount(ctx, function (root, api) {
    var stat = head(root, 'Poker Dice Scorecard', 'Roll up to 3 times per turn, tap dice to hold them, then tap a category to score it. Upper section 63+ earns a 35 bonus. 13 rounds.');
    var body = div(''); root.appendChild(body);
    var CATS = ['Ones', 'Twos', 'Threes', 'Fours', 'Fives', 'Sixes', 'Three of a kind', 'Four of a kind', 'Full house (25)', 'Small straight (30)', 'Large straight (40)', 'Five of a kind (50)', 'Chance'];
    var FACES = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
    var dice = [1, 2, 3, 4, 5], held = [false, false, false, false, false], rollsLeft = 3, rolled = false;
    var scores = CATS.map(function () { return null; }), msg = 'Roll the dice to start.';
    function totals() {
      var upper = 0, total = 0;
      scores.forEach(function (s, i) { if (s != null) { total += s; if (i < 6) upper += s; } });
      var bonus = upper >= 63 ? 35 : 0;
      return { upper: upper, bonus: bonus, total: total + bonus };
    }
    function render() {
      var t = totals(), filled = scores.filter(function (s) { return s != null; }).length;
      stat.textContent = 'Round ' + Math.min(13, filled + 1) + '/13 · Rolls left ' + rollsLeft + ' · Upper ' + t.upper + '/63 · Total ' + t.total + ' · ' + msg;
      api.status(stat.textContent); api.score(t.total);
      body.innerHTML = '';
      var diceRow = div('', null, { display: 'flex', gap: '8px', flexWrap: 'wrap', margin: '8px 0' });
      dice.forEach(function (d, i) {
        var b = btn(FACES[d] + ' ' + d + (held[i] ? '\nHELD' : ''), function () {
          if (rolled && rollsLeft > 0) { held[i] = !held[i]; render(); }
        }, { fontSize: '30px', width: '64px', height: '72px', whiteSpace: 'pre-line', outline: held[i] ? '3px solid #f6c453' : '' });
        b.setAttribute('aria-label', 'Die showing ' + d + (held[i] ? ', held' : ''));
        diceRow.appendChild(b);
      });
      body.appendChild(diceRow);
      body.appendChild(row(
        btn(rolled ? '🎲 Roll again (' + rollsLeft + ' left)' : '🎲 Roll dice', function () {
          if (rollsLeft <= 0) return;
          dice = dice.map(function (d, i) { return held[i] && rolled ? d : LG.randi(1, 6); });
          rolled = true; rollsLeft--; msg = rollsLeft ? 'Hold dice, roll again, or pick a category.' : 'No rolls left — pick a category.';
          api.sound('dice'); render();
        }),
        btn('↻ New game', function () {
          scores = CATS.map(function () { return null; }); dice = [1, 2, 3, 4, 5];
          held = [false, false, false, false, false]; rollsLeft = 3; rolled = false; msg = 'Roll the dice to start.'; render();
        })
      ));
      var grid = div('', null, { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginTop: '8px' });
      CATS.forEach(function (name, i) {
        var locked = scores[i] != null;
        var label = name + ': ' + (locked ? scores[i] : (rolled ? '(' + scoreDiceCategory(dice, i) + ')' : '—'));
        var b = btn(label, function () {
          if (!rolled || locked) return;
          scores[i] = scoreDiceCategory(dice, i);
          msg = name + ' scored ' + scores[i] + '.';
          api.sound('score');
          dice = [1, 2, 3, 4, 5]; held = [false, false, false, false, false]; rollsLeft = 3; rolled = false;
          var done = scores.every(function (s) { return s != null; });
          render();
          if (done) {
            var fin = totals();
            msg = 'Final score ' + fin.total + (fin.bonus ? ' (includes 35 upper bonus)' : '') + '!';
            render();
            if (fin.total >= 200) api.win(fin.total, 'Poker Dice Scorecard: ' + fin.total);
            else api.over(fin.total, 'Poker Dice Scorecard: ' + fin.total);
          }
        }, { textAlign: 'left', opacity: locked ? '0.55' : '1', fontWeight: locked ? '400' : '600' });
        b.disabled = locked || !rolled;
        grid.appendChild(b);
      });
      body.appendChild(grid);
    }
    render();
  });
};

/* ================= 6. Liar's Dice (2 player pass-and-play) ================= */
M['liars-dice'] = function (ctx) {
  return mount(ctx, function (root, api) {
    var stat = head(root, "Liar's Dice", '2 players, pass-and-play. Cups stay hidden — peek at your own dice, then bid how many of a face exist in BOTH cups (ones are wild, unless bidding ones). Raise or challenge. Loser loses a die.');
    var body = div(''); root.appendChild(body);
    var counts = [5, 5], hands = [[], []], turn = 0, bid = null, phase = 'pass', peek = false;
    var bidQ = 1, bidF = 2, msg = '', lastReveal = null;
    function rollHands() {
      hands = counts.map(function (n) {
        var h = []; for (var i = 0; i < n; i++) h.push(LG.randi(1, 6)); return h.sort();
      });
    }
    function startRound(starter) {
      rollHands(); bid = null; turn = starter; phase = 'pass'; peek = false; lastReveal = null;
      bidQ = 1; bidF = 2; render();
    }
    function newGame() { counts = [5, 5]; msg = 'Player 1 starts.'; startRound(0); }
    function bidValid(q, f) {
      if (q < 1 || q > counts[0] + counts[1] || f < 1 || f > 6) return false;
      if (!bid) return true;
      return q > bid.q || (q === bid.q && f > bid.f);
    }
    function render() {
      stat.textContent = 'Player 1: ' + counts[0] + ' dice · Player 2: ' + counts[1] + ' dice' +
        (bid ? ' · Bid: ' + bid.q + ' × ' + bid.f + 's (Player ' + (bid.by + 1) + ')' : ' · No bid yet') +
        (msg ? ' · ' + msg : '');
      api.status(stat.textContent); api.score(counts[0] * 10);
      body.innerHTML = '';
      if (phase === 'over') {
        body.appendChild(div('', '🏆 Player ' + (counts[0] > 0 ? 1 : 2) + ' wins the game!', { fontSize: '22px', fontWeight: '800', margin: '12px 0' }));
        body.appendChild(btn('↻ Play again', newGame));
        return;
      }
      if (lastReveal) {
        body.appendChild(div('', 'Revealed — Player 1: [' + hands[0].join(' ') + '] · Player 2: [' + hands[1].join(' ') + ']', { fontSize: '18px', margin: '8px 0' }));
        body.appendChild(btn('▶ Next round', function () { startRound(lastReveal.loser); }));
        return;
      }
      if (phase === 'pass') {
        body.appendChild(div('', '📱 Pass to Player ' + (turn + 1) + ' — no peeking, other player!', { fontSize: '20px', fontWeight: '700', margin: '14px 0' }));
        body.appendChild(btn("I'm Player " + (turn + 1) + ' — ready', function () { phase = 'act'; peek = false; render(); }));
        return;
      }
      body.appendChild(div('', 'Player ' + (turn + 1) + ', your cup:', { fontWeight: '700' }));
      var cup = div('', null, { display: 'flex', gap: '8px', margin: '8px 0', fontSize: '34px' });
      hands[turn].forEach(function (d) {
        cup.appendChild(div('', peek ? '🎲' + d : '🥤?', { border: '2px solid #999', borderRadius: '10px', padding: '6px 10px', fontSize: '24px' }));
      });
      body.appendChild(cup);
      body.appendChild(row(btn(peek ? '🙈 Hide my dice' : '👀 Peek at my dice', function () { peek = !peek; render(); })));
      var controls = row(
        div('', 'Bid:', { fontWeight: '700' }),
        btn('−', function () { bidQ = Math.max(1, bidQ - 1); render(); }),
        div('', String(bidQ), { fontSize: '20px', fontWeight: '800', minWidth: '28px', textAlign: 'center' }),
        btn('+', function () { bidQ = Math.min(counts[0] + counts[1], bidQ + 1); render(); }),
        div('', '× face', {}),
        btn('−', function () { bidF = Math.max(1, bidF - 1); render(); }),
        div('', '🎲' + bidF, { fontSize: '20px', fontWeight: '800', minWidth: '44px', textAlign: 'center' }),
        btn('+', function () { bidF = Math.min(6, bidF + 1); render(); })
      );
      body.appendChild(controls);
      var actions = row(btn('📣 Bid ' + bidQ + ' × ' + bidF + 's', function () {
        if (!bidValid(bidQ, bidF)) { msg = 'Bid must beat ' + (bid ? bid.q + ' × ' + bid.f + 's' : 'nothing') + '.'; render(); return; }
        bid = { q: bidQ, f: bidF, by: turn };
        msg = 'Player ' + (turn + 1) + ' bids ' + bidQ + ' × ' + bidF + 's.';
        turn = 1 - turn; phase = 'pass'; peek = false;
        bidQ = bid.q; bidF = Math.min(6, bid.f + 1);
        if (bidF === bid.f) bidQ = bid.q + 1;
        api.sound('bid'); render();
      }, { fontWeight: '800' }));
      if (bid) actions.appendChild(btn('🚨 Challenge!', function () {
        var actual = liarsCount(hands, bid.f);
        var challenger = turn, bidder = bid.by;
        var loser = actual >= bid.q ? challenger : bidder;
        counts[loser]--;
        msg = 'There were ' + actual + ' × ' + bid.f + 's (ones wild). Player ' + (loser + 1) + ' loses a die!';
        api.sound(actual >= bid.q ? 'lose' : 'win');
        if (counts[loser] <= 0) {
          phase = 'over'; lastReveal = null;
          api.win(100, "Liar's Dice — Player " + (1 - loser + 1) + ' wins');
        } else lastReveal = { loser: loser };
        render();
      }));
      body.appendChild(actions);
      body.appendChild(row(btn('↻ Restart game', newGame)));
    }
    newGame();
  });
};

/* ================= 7. Higher or Lower ================= */
M['higher-lower'] = function (ctx) {
  return mount(ctx, function (root, api) {
    var stat = head(root, 'Higher or Lower', 'Guess whether the next card is higher or lower (aces low, equal is safe). Build a streak — you have 3 lives. Streak of 10 wins the round.');
    var body = div(''); root.appendChild(body);
    var shoe, current, previous, streak, lives, bestStreak, msg, over;
    function draw() { if (!shoe.length) shoe = deck52(); var c = shoe.pop(); c.up = true; return c; }
    function newGame() {
      shoe = deck52(); current = draw(); previous = null;
      streak = 0; lives = 3; bestStreak = 0; over = false; msg = 'Higher or lower than ' + cardName(current) + '?';
      render();
    }
    function guess(dir) {
      if (over) return;
      var next = draw();
      var correct = next.r === current.r || (dir === 'higher' ? next.r > current.r : next.r < current.r);
      previous = current; current = next;
      if (correct) {
        streak++; bestStreak = Math.max(bestStreak, streak);
        msg = '✅ ' + cardName(next) + ' — streak ' + streak + '!';
        api.sound('win');
        if (streak === 10) { api.win(1000, 'Streak of 10!'); msg += ' 🏆 Streak of 10 — you win the round! Keep going or restart.'; }
      } else {
        lives--; streak = 0;
        msg = '❌ ' + cardName(next) + ' — wrong way. ' + lives + (lives === 1 ? ' life' : ' lives') + ' left.';
        api.sound('lose');
        if (lives <= 0) { over = true; api.over(bestStreak * 10, 'Best streak ' + bestStreak); msg += ' Game over — best streak ' + bestStreak + '.'; }
      }
      render();
    }
    function render() {
      stat.textContent = 'Streak ' + streak + ' · Best ' + bestStreak + ' · Lives ' + '❤️'.repeat(Math.max(0, lives)) + ' · ' + msg;
      api.status(stat.textContent); api.score(streak * 10);
      body.innerHTML = '';
      var r = div('', null, { display: 'flex', gap: '14px', alignItems: 'center', margin: '10px 0' });
      if (previous) r.appendChild(cardEl(previous, { w: '64px', h: '90px', font: '18px', big: '30px' }));
      r.appendChild(div('', '➡', { fontSize: '24px' }));
      r.appendChild(cardEl(current, { w: '84px', h: '118px', font: '22px', big: '40px', selected: true }));
      r.appendChild(div('', 'Next card?', { fontSize: '18px', fontWeight: '700' }));
      body.appendChild(r);
      var actions = row(
        btn('⬆ Higher', function () { guess('higher'); }, { fontSize: '18px', fontWeight: '800' }),
        btn('⬇ Lower', function () { guess('lower'); }, { fontSize: '18px', fontWeight: '800' }),
        btn('↻ New game', newGame)
      );
      if (over) { actions.children[0].disabled = true; actions.children[1].disabled = true; }
      body.appendChild(actions);
    }
    newGame();
  });
};

/* ================= 8. Mines Risk (fake points) ================= */
M['mines-risk'] = function (ctx) {
  return mount(ctx, function (root, api) {
    var stat = head(root, 'Mines Risk', 'Fake points only — no real money, ever. 5 mines hide in 25 tiles. Each safe tile raises your multiplier; cash out before you hit one.');
    var body = div(''); root.appendChild(body);
    var bank = 1000, stake = 50, phase = 'idle', mines = {}, picked = {}, msg = 'Pick a stake and start a round.';
    function pickedCount() { return Object.keys(picked).length; }
    function start() {
      if (bank < stake) { msg = 'Not enough fake points — refill below.'; render(); return; }
      bank -= stake; mines = {}; picked = {}; phase = 'active';
      var spots = LG.shuffle(Array.from({ length: 25 }, function (_, i) { return i; }));
      spots.slice(0, 5).forEach(function (i) { mines[i] = true; });
      msg = 'Pick a tile…'; api.sound('chip'); render();
    }
    function cashOut(auto) {
      var mult = minesMultiplier(pickedCount());
      var payout = Math.floor(stake * mult);
      bank += payout; phase = 'done';
      msg = (auto ? 'Cleared the board! ' : 'Cashed out! ') + '×' + mult.toFixed(2) + ' = +' + payout + ' fake points 🎉';
      api.sound('win'); render();
    }
    function render() {
      var mult = minesMultiplier(pickedCount());
      stat.textContent = 'Bank ' + bank + ' fake points · Stake ' + stake +
        (phase === 'active' ? ' · Safe ' + pickedCount() + ' · Multiplier ×' + mult.toFixed(2) + ' · Cash value ' + Math.floor(stake * mult) : '') +
        ' · ' + msg;
      api.status(stat.textContent); api.score(bank);
      body.innerHTML = '';
      body.appendChild(div('', '⚠️ Fake points only — no real money.', { fontWeight: '700', margin: '4px 0' }));
      var grid = div('', null, { display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: '6px', maxWidth: '360px', margin: '8px 0' });
      for (var i = 0; i < 25; i++) {
        (function (i) {
          var label = '❔', bg = '';
          if (picked[i]) { label = '💎'; bg = '#14532d'; }
          else if (phase === 'done' && mines[i]) { label = '💣'; bg = '#7f1d1d'; }
          else if (phase === 'done') label = '·';
          var b = btn(label, function () {
            if (phase !== 'active' || picked[i]) return;
            if (mines[i]) {
              phase = 'done'; msg = '💥 Boom! Mine — stake of ' + stake + ' fake points gone.';
              api.sound('lose'); render(); return;
            }
            picked[i] = true; api.sound('gem');
            if (pickedCount() >= 20) cashOut(true); else render();
          }, { height: '56px', fontSize: '24px', background: bg });
          b.setAttribute('aria-label', 'Tile ' + (i + 1));
          grid.appendChild(b);
        })(i);
      }
      body.appendChild(grid);
      var controls = row();
      [10, 50, 100].forEach(function (v) {
        var b = btn('Stake ' + v, function () { stake = v; render(); }, activeStyle(stake === v));
        b.disabled = phase === 'active'; controls.appendChild(b);
      });
      if (phase === 'active') controls.appendChild(btn('💰 Cash out ' + Math.floor(stake * mult), function () { cashOut(false); }, { fontWeight: '800' }));
      else if (bank >= 10) controls.appendChild(btn('▶ Start round', start, { fontWeight: '800' }));
      else controls.appendChild(btn('Refill 1000 fake points', function () { bank = 1000; msg = 'Refilled.'; render(); }));
      body.appendChild(controls);
    }
    render();
  });
};

/* ================= 9. Plinko ================= */
M['plinko'] = function (ctx) {
  return mount(ctx, function (root, api, bag) {
    var stat = head(root, 'Plinko', 'Fake points. Tap the board (or Drop) to release a ball for 10 points. Pegs bounce it into a multiplier slot — edges pay ×5!');
    var controls = row(); root.appendChild(controls);
    var cv = LG.canvas(root, 360, 460, 'Plinko board');
    sty(cv.canvas, { touchAction: 'none', maxWidth: '100%' });
    var MULTS = [5, 2, 1.4, 0.6, 0.2, 0.6, 1.4, 2, 5];
    var balance = 1000, balls = [], msg = 'Drop a ball!';
    var pegs = [];
    for (var r = 0; r < 9; r++) {
      var count = r % 2 === 0 ? 8 : 9;
      for (var i = 0; i < count; i++) {
        pegs.push({ x: 180 + (i - (count - 1) / 2) * 38, y: 78 + r * 36 });
      }
    }
    function drop(x) {
      if (balance < 10) { msg = 'Out of points — refill!'; update(); return; }
      balance -= 10;
      balls.push({ x: LG.clamp(x, 20, 340), y: 24, vx: LG.rand(-25, 25), vy: 0 });
      api.sound('drop'); update();
    }
    function update() {
      stat.textContent = 'Balance ' + balance + ' fake points · Balls in play ' + balls.length + ' · ' + msg;
      api.status(stat.textContent); api.score(balance);
      controls.innerHTML = '';
      controls.appendChild(btn('⬇ Drop ball (10)', function () { drop(180 + LG.rand(-50, 50)); }, { fontWeight: '800' }));
      if (balance < 10 && !balls.length) controls.appendChild(btn('Refill 1000', function () { balance = 1000; msg = 'Refilled.'; update(); }));
    }
    bag.on(cv.canvas, 'pointerdown', function (e) { drop(LG.pos(cv.canvas, e).x); });
    function draw() {
      var g = cv.ctx;
      g.fillStyle = '#101828'; g.fillRect(0, 0, 360, 460);
      g.fillStyle = '#f6c453';
      pegs.forEach(function (p) { g.beginPath(); g.arc(p.x, p.y, 4, 0, 7); g.fill(); });
      for (var s = 0; s < 9; s++) {
        var x = s * 40;
        g.fillStyle = MULTS[s] >= 2 ? '#14532d' : MULTS[s] >= 1 ? '#274690' : '#3a3f4a';
        g.fillRect(x + 2, 408, 36, 44);
        g.fillStyle = '#fff'; g.font = 'bold 13px sans-serif'; g.textAlign = 'center';
        g.fillText('×' + MULTS[s], x + 20, 435);
      }
      balls.forEach(function (b) {
        g.fillStyle = '#ef476f'; g.beginPath(); g.arc(b.x, b.y, 9, 0, 7); g.fill();
        g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(b.x - 3, b.y - 3, 3, 0, 7); g.fill();
      });
    }
    bag.raf(function (dt) {
      var settled = false;
      balls = balls.filter(function (b) {
        b.vy += 850 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x < 12) { b.x = 12; b.vx = Math.abs(b.vx) * 0.7; }
        if (b.x > 348) { b.x = 348; b.vx = -Math.abs(b.vx) * 0.7; }
        pegs.forEach(function (p) {
          var dx = b.x - p.x, dy = b.y - p.y, d2 = dx * dx + dy * dy;
          if (d2 < 169 && d2 > 0.01) {
            var d = Math.sqrt(d2), nx = dx / d, ny = dy / d;
            b.x = p.x + nx * 13; b.y = p.y + ny * 13;
            var dot = b.vx * nx + b.vy * ny;
            b.vx = (b.vx - 2 * dot * nx) * 0.55 + LG.rand(-35, 35);
            b.vy = Math.abs(b.vy - 2 * dot * ny) * 0.45 + 40;
          }
        });
        if (b.y >= 404) {
          var slot = LG.clamp(Math.floor(b.x / 40), 0, 8);
          var payout = Math.round(10 * MULTS[slot]);
          balance += payout;
          msg = 'Landed ×' + MULTS[slot] + ' → +' + payout + ' points' + (MULTS[slot] >= 2 ? ' 🎉' : '');
          api.sound(MULTS[slot] >= 1 ? 'win' : 'lose');
          settled = true;
          return false;
        }
        return true;
      });
      if (settled) update();
      draw();
    });
    update(); draw();
  });
};

/* ================= 10. Penalty Shootout ================= */
M['penalty-shootout'] = function (ctx) {
  return mount(ctx, function (root, api) {
    var stat = head(root, 'Penalty Shootout', '5 rounds: shoot, then save, alternating. Tap a corner of the goal to aim your shot — or to dive when saving. 100 points per goal and per save.');
    var body = div(''); root.appendChild(body);
    var ZONES = ['↖', '⬆', '↗', '⬅', '⏺', '➡', '↙', '⬇', '↘'];
    var kick, goals, saves, points, last, msg, done;
    function newGame() { kick = 0; goals = 0; saves = 0; points = 0; last = null; done = false; msg = 'Round 1 — you shoot first.'; render(); }
    function pick(zone) {
      if (done) return;
      var shooting = kick % 2 === 0;
      if (shooting) {
        var keeper = LG.pick([0, 1, 2, 3, 4, 5, 6, 7, 8, 4, 0, 2, 6, 8]);
        var goal = zone !== keeper;
        if (goal) { goals++; points += 100; }
        last = { target: zone, keeper: keeper, shooting: true };
        msg = goal ? '⚽ GOAL! Keeper dived ' + ZONES[keeper] + '.' : '🧤 Saved! Keeper read it ' + ZONES[keeper] + '.';
        api.sound(goal ? 'win' : 'lose');
      } else {
        var miss = Math.random() < 0.12;
        var target = miss ? -1 : LG.randi(0, 8);
        var saved = miss || zone === target;
        if (saved) { saves++; points += 100; }
        last = { target: target, keeper: zone, shooting: false };
        msg = miss ? '😅 They skied it! Save counts.' : saved ? '🧤 SAVED! Great dive ' + ZONES[zone] + '.' : '⚽ They scored ' + ZONES[target] + '.';
        api.sound(saved ? 'win' : 'lose');
      }
      kick++;
      if (kick >= 10) {
        done = true;
        msg += ' Full time: ' + goals + '/5 goals, ' + saves + '/5 saves = ' + points + ' points.';
        if (points >= 600) api.win(points, 'Penalty Shootout ' + points);
        else api.over(points, 'Penalty Shootout ' + points);
      }
      render();
    }
    function render() {
      var round = Math.min(5, Math.floor(kick / 2) + 1);
      var mode = done ? 'Full time' : (kick % 2 === 0 ? '🎯 You shoot — pick a corner' : '🧤 You save — pick your dive');
      stat.textContent = 'Round ' + round + '/5 · ' + mode + ' · Goals ' + goals + ' · Saves ' + saves + ' · Points ' + points + ' · ' + msg;
      api.status(stat.textContent); api.score(points);
      body.innerHTML = '';
      var goal = div('', null, {
        display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '4px', maxWidth: '380px',
        border: '6px solid #e5e7eb', borderBottom: 'none', padding: '6px', margin: '10px auto',
        background: 'repeating-linear-gradient(0deg,#14532d 0 18px,#166534 18px 36px)'
      });
      ZONES.forEach(function (z, i) {
        var label = z, bg = 'rgba(255,255,255,.12)';
        if (last && last.target === i) { label = '⚽'; bg = '#f6c453'; }
        if (last && last.keeper === i) { label = last.target === i ? '🧤⚽' : '🧤'; bg = '#274690'; }
        var b = btn(label, function () { pick(i); }, { height: '64px', fontSize: '26px', background: bg, color: '#fff' });
        b.disabled = done;
        b.setAttribute('aria-label', 'Goal zone ' + (i + 1));
        goal.appendChild(b);
      });
      body.appendChild(goal);
      body.appendChild(div('', '⚽', { textAlign: 'center', fontSize: '30px' }));
      body.appendChild(row(btn('↻ New shootout', newGame)));
    }
    newGame();
  });
};

/* ================= 11. Golf Putt ================= */
M['golf-putt'] = function (ctx) {
  return mount(ctx, function (root, api, bag) {
    var stat = head(root, 'Golf Putt', 'Drag from the ball towards the hole — longer drag, harder putt — then release. 3 holes, mind the bunkers and blocks.');
    var controls = row(); root.appendChild(controls);
    var cv = LG.canvas(root, 360, 420, 'Golf putting green');
    sty(cv.canvas, { touchAction: 'none', maxWidth: '100%' });
    var HOLES = [
      { tee: { x: 60, y: 360 }, hole: { x: 300, y: 60 }, par: 2, blocks: [{ x: 150, y: 180, w: 70, h: 18 }], sand: [{ x: 110, y: 110, r: 34 }] },
      { tee: { x: 180, y: 380 }, hole: { x: 70, y: 60 }, par: 3, blocks: [{ x: 60, y: 200, w: 110, h: 18 }, { x: 220, y: 120, w: 18, h: 110 }], sand: [{ x: 270, y: 300, r: 40 }] },
      { tee: { x: 50, y: 60 }, hole: { x: 310, y: 360 }, par: 3, blocks: [{ x: 165, y: 40, w: 18, h: 150 }, { x: 165, y: 240, w: 18, h: 150 }], sand: [{ x: 180, y: 210, r: 30 }, { x: 90, y: 330, r: 32 }] }
    ];
    var holeIdx = 0, ball, strokes = 0, holeStrokes = 0, drag = null, msg = '', finished = false;
    function setupHole() {
      var h = HOLES[holeIdx];
      ball = { x: h.tee.x, y: h.tee.y, vx: 0, vy: 0 };
      holeStrokes = 0; drag = null;
      msg = 'Hole ' + (holeIdx + 1) + ' · Par ' + h.par + ' — drag to putt.';
      update();
    }
    function newRound() { holeIdx = 0; strokes = 0; finished = false; setupHole(); }
    function update() {
      var parTotal = HOLES.reduce(function (a, h) { return a + h.par; }, 0);
      stat.textContent = 'Hole ' + (holeIdx + 1) + '/3 · Strokes ' + strokes + ' (par ' + parTotal + ' total) · ' + msg;
      api.status(stat.textContent);
      api.score(Math.max(0, 1000 - strokes * 60));
      controls.innerHTML = '';
      controls.appendChild(btn('↻ Restart hole', function () { strokes -= holeStrokes; setupHole(); }));
      controls.appendChild(btn('⛳ New round', newRound));
    }
    bag.on(cv.canvas, 'pointerdown', function (e) {
      if (finished || Math.hypot(ball.vx, ball.vy) > 4) return;
      var p = LG.pos(cv.canvas, e);
      drag = { x: p.x, y: p.y };
    });
    bag.on(cv.canvas, 'pointermove', function (e) {
      if (!drag) return;
      var p = LG.pos(cv.canvas, e); drag.x = p.x; drag.y = p.y;
    });
    bag.on(cv.canvas, 'pointerup', function () {
      if (!drag) return;
      var dx = drag.x - ball.x, dy = drag.y - ball.y, len = Math.hypot(dx, dy);
      drag = null;
      if (len < 14) { msg = 'Drag further for more power.'; update(); return; }
      var power = Math.min(540, len * 3.2);
      ball.vx = dx / len * power; ball.vy = dy / len * power;
      strokes++; holeStrokes++; api.sound('putt'); update();
    });
    function sink() {
      ball.vx = 0; ball.vy = 0;
      var h = HOLES[holeIdx];
      msg = '⛳ Sunk in ' + holeStrokes + ' (par ' + h.par + ')!';
      api.sound('win');
      if (holeIdx < 2) { holeIdx++; var keep = msg; setupHole(); msg = keep + ' ' + msg; update(); }
      else {
        finished = true;
        var parTotal = HOLES.reduce(function (a, x) { return a + x.par; }, 0);
        var diff = strokes - parTotal;
        msg += ' Round complete: ' + strokes + ' strokes (' + (diff === 0 ? 'level par' : diff < 0 ? Math.abs(diff) + ' under par 🏆' : diff + ' over par') + ').';
        var score = Math.max(0, 1000 - strokes * 60);
        if (diff <= 2) api.win(score, 'Golf Putt ' + strokes + ' strokes');
        else api.over(score, 'Golf Putt ' + strokes + ' strokes');
        update();
      }
    }
    function physics(dt) {
      var speed = Math.hypot(ball.vx, ball.vy);
      if (speed < 3) { ball.vx = 0; ball.vy = 0; return; }
      var h = HOLES[holeIdx];
      var inSand = h.sand.some(function (s) { return Math.hypot(ball.x - s.x, ball.y - s.y) < s.r; });
      var friction = inSand ? 2.6 : 0.85;
      var damp = Math.exp(-friction * dt);
      ball.vx *= damp; ball.vy *= damp;
      ball.x += ball.vx * dt; ball.y += ball.vy * dt;
      if (ball.x < 10) { ball.x = 10; ball.vx = Math.abs(ball.vx) * 0.75; }
      if (ball.x > 350) { ball.x = 350; ball.vx = -Math.abs(ball.vx) * 0.75; }
      if (ball.y < 10) { ball.y = 10; ball.vy = Math.abs(ball.vy) * 0.75; }
      if (ball.y > 410) { ball.y = 410; ball.vy = -Math.abs(ball.vy) * 0.75; }
      h.blocks.forEach(function (b) {
        if (ball.x > b.x - 8 && ball.x < b.x + b.w + 8 && ball.y > b.y - 8 && ball.y < b.y + b.h + 8) {
          var left = Math.abs(ball.x - (b.x - 8)), right = Math.abs(ball.x - (b.x + b.w + 8));
          var topD = Math.abs(ball.y - (b.y - 8)), bot = Math.abs(ball.y - (b.y + b.h + 8));
          var m = Math.min(left, right, topD, bot);
          if (m === left) { ball.x = b.x - 8; ball.vx = -Math.abs(ball.vx) * 0.75; }
          else if (m === right) { ball.x = b.x + b.w + 8; ball.vx = Math.abs(ball.vx) * 0.75; }
          else if (m === topD) { ball.y = b.y - 8; ball.vy = -Math.abs(ball.vy) * 0.75; }
          else { ball.y = b.y + b.h + 8; ball.vy = Math.abs(ball.vy) * 0.75; }
        }
      });
      var dh = Math.hypot(ball.x - h.hole.x, ball.y - h.hole.y);
      if (dh < 11 && Math.hypot(ball.vx, ball.vy) < 280) sink();
      else if (dh < 11) { ball.vx *= 0.6; ball.vy *= 0.6; }
    }
    function draw() {
      var g = cv.ctx, h = HOLES[holeIdx];
      for (var i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#1d7a3a' : '#229544'; g.fillRect(0, i * 60, 360, 60); }
      h.sand.forEach(function (s) {
        g.fillStyle = '#e8d29a'; g.beginPath(); g.arc(s.x, s.y, s.r, 0, 7); g.fill();
      });
      g.fillStyle = '#5b4636';
      h.blocks.forEach(function (b) { g.fillRect(b.x, b.y, b.w, b.h); });
      g.fillStyle = '#111'; g.beginPath(); g.arc(h.hole.x, h.hole.y, 10, 0, 7); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(h.hole.x, h.hole.y); g.lineTo(h.hole.x, h.hole.y - 34); g.stroke();
      g.fillStyle = '#ef476f';
      g.beginPath(); g.moveTo(h.hole.x, h.hole.y - 34); g.lineTo(h.hole.x + 20, h.hole.y - 27); g.lineTo(h.hole.x, h.hole.y - 20); g.fill();
      if (drag) {
        g.strokeStyle = '#f6c453'; g.lineWidth = 4;
        g.beginPath(); g.moveTo(ball.x, ball.y); g.lineTo(drag.x, drag.y); g.stroke();
        g.fillStyle = '#f6c453'; g.font = 'bold 14px sans-serif'; g.textAlign = 'center';
        g.fillText('Power ' + Math.round(Math.min(100, Math.hypot(drag.x - ball.x, drag.y - ball.y) / 1.7)) + '%', ball.x, ball.y - 18);
      }
      g.fillStyle = '#fff'; g.beginPath(); g.arc(ball.x, ball.y, 8, 0, 7); g.fill();
      g.strokeStyle = '#999'; g.lineWidth = 1; g.stroke();
    }
    bag.raf(function (dt) { physics(Math.min(dt, 0.033)); draw(); });
    newRound(); draw();
  });
};

/* ================= 12. Maze Runner ================= */
M['maze-runner'] = function (ctx) {
  return mount(ctx, function (root, api, bag) {
    var stat = head(root, 'Maze Runner', 'Reach the ⭐. Arrow keys / WASD, swipe, or the pad. Pick a size — bigger mazes, bigger bragging rights.');
    var controls = row(); root.appendChild(controls);
    var cv = LG.canvas(root, 360, 360, 'Maze');
    sty(cv.canvas, { touchAction: 'none', maxWidth: '100%' });
    var padWrap = div('', null, { display: 'flex', justifyContent: 'center', margin: '8px 0' });
    root.appendChild(padWrap);
    var size = 13, cells, px, py, moves, startedAt, elapsed, running, done, msg = '';
    function newMaze() {
      cells = genMaze(size);
      px = 0; py = 0; moves = 0; elapsed = 0; running = false; done = false;
      msg = 'Maze ' + size + '×' + size + ' — move to start the clock.';
      draw(); update();
    }
    function update() {
      stat.textContent = 'Moves ' + moves + ' · Time ' + LG.fmtTime(elapsed) + ' · ' + msg;
      api.status(stat.textContent);
      controls.innerHTML = '';
      [11, 15, 21].forEach(function (s) {
        controls.appendChild(btn(s + '×' + s, function () { size = s; newMaze(); }, activeStyle(size === s)));
      });
      controls.appendChild(btn('↻ New maze', newMaze));
    }
    function draw() {
      var g = cv.ctx, cell = 360 / size;
      g.fillStyle = '#101828'; g.fillRect(0, 0, 360, 360);
      g.fillStyle = '#f6c453'; g.font = Math.floor(cell * 0.8) + 'px sans-serif'; g.textAlign = 'center';
      g.fillText('⭐', (size - 0.5) * cell, (size - 0.18) * cell);
      g.strokeStyle = '#7dd3fc'; g.lineWidth = Math.max(2, cell / 7);
      g.beginPath();
      for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) {
        var w = cells[y][x].walls, x0 = x * cell, y0 = y * cell;
        if (w[0]) { g.moveTo(x0, y0); g.lineTo(x0 + cell, y0); }
        if (w[1]) { g.moveTo(x0 + cell, y0); g.lineTo(x0 + cell, y0 + cell); }
        if (w[2]) { g.moveTo(x0, y0 + cell); g.lineTo(x0 + cell, y0 + cell); }
        if (w[3]) { g.moveTo(x0, y0); g.lineTo(x0, y0 + cell); }
      }
      g.stroke();
      g.fillStyle = '#ef476f';
      g.beginPath(); g.arc((px + 0.5) * cell, (py + 0.5) * cell, cell * 0.32, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc((px + 0.4) * cell, (py + 0.4) * cell, cell * 0.1, 0, 7); g.fill();
    }
    function move(dir) {
      if (done) return;
      var d = { up: [0, -1, 0], right: [1, 0, 1], down: [0, 1, 2], left: [-1, 0, 3] }[dir];
      if (!d) return;
      if (cells[py][px].walls[d[2]]) { api.sound('bump'); return; }
      if (!running) { running = true; startedAt = Date.now(); }
      px += d[0]; py += d[1]; moves++; api.sound('step');
      if (px === size - 1 && py === size - 1) {
        done = true; running = false;
        elapsed = (Date.now() - startedAt) / 1000;
        var score = Math.max(50, Math.round(size * 60 - elapsed * 5 - moves * 2));
        msg = '🏆 Escaped in ' + LG.fmtTime(elapsed) + ' with ' + moves + ' moves!';
        api.score(score); api.win(score, 'Maze ' + size + '×' + size + ' in ' + LG.fmtTime(elapsed));
      }
      draw(); update();
    }
    LG.keys(bag, {
      ArrowUp: function () { move('up'); }, ArrowDown: function () { move('down'); },
      ArrowLeft: function () { move('left'); }, ArrowRight: function () { move('right'); },
      w: function () { move('up'); }, s: function () { move('down'); },
      a: function () { move('left'); }, d: function () { move('right'); }
    });
    LG.swipe(bag, cv.canvas, function (dir) { move(dir); });
    padWrap.appendChild(LG.dpad(function (dir) {
      move(dir.replace('-left', '').replace('-right', ''));
    }));
    bag.every(250, function () {
      if (running) { elapsed = (Date.now() - startedAt) / 1000; update(); }
    });
    newMaze();
  });
};

/* ================= 13. Sliding Picture ================= */
M['sliding-picture'] = function (ctx) {
  return mount(ctx, function (root, api) {
    var stat = head(root, 'Sliding Picture', 'Tap a tile next to the gap to slide it. Put the picture back in number order (the emoji scene reads left to right, top to bottom).');
    var body = div(''); root.appendChild(body);
    var ART = ['🌈', '☀️', '🌳', '🏠', '🐶', '🌸', '🦋', '🍎', '🚗', '⭐', '🌙', '🐱', '🎈', '🍦', '⚽'];
    var size = 3, tiles, moves, msg, won;
    function solved() { return tiles.every(function (t, i) { return t === i; }); }
    function shuffleTiles() {
      tiles = Array.from({ length: size * size }, function (_, i) { return i; });
      var blank = size * size - 1, prev = -1;
      for (var step = 0; step < size * size * 14; step++) {
        var bx = blank % size, by = Math.floor(blank / size), opts = [];
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
          var nx = bx + d[0], ny = by + d[1];
          if (nx >= 0 && ny >= 0 && nx < size && ny < size && ny * size + nx !== prev) opts.push(ny * size + nx);
        });
        var pickIdx = LG.pick(opts);
        tiles[blank] = tiles[pickIdx]; tiles[pickIdx] = size * size - 1;
        prev = blank; blank = pickIdx;
      }
      if (solved()) shuffleTiles();
    }
    function newGame() { shuffleTiles(); moves = 0; won = false; msg = 'Slide the tiles home.'; render(); }
    function tap(i) {
      if (won) return;
      var blank = tiles.indexOf(size * size - 1);
      var dx = Math.abs((i % size) - (blank % size)), dy = Math.abs(Math.floor(i / size) - Math.floor(blank / size));
      if (dx + dy !== 1) return;
      tiles[blank] = tiles[i]; tiles[i] = size * size - 1;
      moves++; api.sound('slide');
      if (solved()) {
        won = true;
        var score = Math.max(100, 1000 - moves * 8);
        msg = '🎉 Picture complete in ' + moves + ' moves!';
        api.win(score, 'Sliding Picture ' + size + '×' + size);
      }
      render();
    }
    function render() {
      stat.textContent = size + '×' + size + ' · Moves ' + moves + ' · ' + msg;
      api.status(stat.textContent); api.score(Math.max(0, 1000 - moves * 8));
      body.innerHTML = '';
      body.appendChild(row(
        btn('3×3', function () { size = 3; newGame(); }, activeStyle(size === 3)),
        btn('4×4', function () { size = 4; newGame(); }, activeStyle(size === 4)),
        btn('🔀 Shuffle', newGame)
      ));
      body.appendChild(div('', 'Goal: ' + ART.slice(0, size * size - 1).join(' '), { fontSize: '18px', margin: '4px 0' }));
      var grid = div('', null, { display: 'grid', gridTemplateColumns: 'repeat(' + size + ',1fr)', gap: '5px', maxWidth: '360px', margin: '8px auto' });
      tiles.forEach(function (t, i) {
        var isBlank = t === size * size - 1;
        var b = btn(isBlank ? '' : ART[t] + '\n' + (t + 1), function () { tap(i); }, {
          height: size === 3 ? '92px' : '72px', fontSize: '30px', whiteSpace: 'pre-line', lineHeight: '1.1',
          background: isBlank ? '#1f2937' : '', border: isBlank ? '2px dashed #6b7280' : ''
        });
        b.setAttribute('aria-label', isBlank ? 'Empty space' : 'Tile ' + (t + 1));
        grid.appendChild(b);
      });
      body.appendChild(grid);
    }
    newGame();
  });
};

/* ================= 14. Colour Match ================= */
M['color-match'] = function (ctx) {
  return mount(ctx, function (root, api) {
    var stat = head(root, 'Colour Match', 'Match the target colour with the red, green and blue sliders. Closer match, more points. 5 rounds, 1000 points each.');
    var body = div(''); root.appendChild(body);
    var round = 1, total = 0, target, guess, phase, msg;
    function rgb(c) { return 'rgb(' + c.r + ',' + c.g + ',' + c.b + ')'; }
    function newRound() {
      target = { r: LG.randi(15, 240), g: LG.randi(15, 240), b: LG.randi(15, 240) };
      guess = { r: 128, g: 128, b: 128 };
      phase = 'guess'; msg = 'Slide to match the target.';
      render();
    }
    function newGame() { round = 1; total = 0; newRound(); }
    function render() {
      stat.textContent = 'Round ' + round + '/5 · Total ' + total + ' · ' + msg;
      api.status(stat.textContent); api.score(total);
      body.innerHTML = '';
      var swatches = div('', null, { display: 'flex', gap: '10px', margin: '8px 0' });
      var tBox = div('', 'TARGET', { flex: '1', height: '84px', borderRadius: '12px', background: rgb(target), color: '#fff', fontWeight: '800', padding: '8px', textShadow: '0 1px 3px #000' });
      var gBox = div('', 'YOURS', { flex: '1', height: '84px', borderRadius: '12px', background: rgb(guess), color: '#fff', fontWeight: '800', padding: '8px', textShadow: '0 1px 3px #000' });
      swatches.appendChild(tBox); swatches.appendChild(gBox);
      body.appendChild(swatches);
      [['r', 'Red', '#ef4444'], ['g', 'Green', '#22c55e'], ['b', 'Blue', '#3b82f6']].forEach(function (ch) {
        var line = div('', null, { display: 'flex', alignItems: 'center', gap: '10px', margin: '10px 0' });
        line.appendChild(div('', ch[1], { width: '52px', fontWeight: '700', color: ch[2] }));
        var input = H('input', 'g-range');
        input.type = 'range'; input.min = '0'; input.max = '255'; input.value = String(guess[ch[0]]);
        input.setAttribute('aria-label', ch[1] + ' value');
        sty(input, { flex: '1', height: '36px', accentColor: ch[2] });
        var val = div('', String(guess[ch[0]]), { width: '36px', textAlign: 'right', fontWeight: '700' });
        input.addEventListener('input', function () {
          guess[ch[0]] = Number(input.value) || 0;
          val.textContent = String(guess[ch[0]]);
          gBox.style.background = rgb(guess);
        });
        input.disabled = phase !== 'guess';
        line.appendChild(input); line.appendChild(val);
        body.appendChild(line);
      });
      var actions = row();
      if (phase === 'guess') {
        actions.appendChild(btn('🎯 Lock it in', function () {
          var pts = colorScore(target, guess);
          total += pts; phase = 'scored';
          msg = pts >= 950 ? 'Nearly perfect! +' + pts + ' 🎉' : pts >= 800 ? 'Very close! +' + pts : pts >= 550 ? 'In the family. +' + pts : 'Bold guess. +' + pts;
          msg += ' Target was R' + target.r + ' G' + target.g + ' B' + target.b + '.';
          api.sound(pts >= 800 ? 'win' : 'score');
          render();
        }, { fontWeight: '800' }));
      } else if (round < 5) {
        actions.appendChild(btn('▶ Next round', function () { round++; newRound(); }, { fontWeight: '800' }));
      } else {
        actions.appendChild(btn('↻ Play again', newGame, { fontWeight: '800' }));
        msg = 'Final total ' + total + '/5000. ' + msg;
        stat.textContent = 'Round 5/5 · Total ' + total + ' · ' + msg;
        if (!render._reported) {
          render._reported = true;
          if (total >= 3500) api.win(total, 'Colour Match ' + total);
          else api.over(total, 'Colour Match ' + total);
        }
      }
      if (phase === 'guess') render._reported = false;
      body.appendChild(actions);
    }
    newGame();
  });
};

/* ================= 15. Rhythm Tapper ================= */
M['rhythm-tapper'] = function (ctx) {
  return mount(ctx, function (root, api, bag) {
    var stat = head(root, 'Rhythm Tapper', 'Notes fall down 4 lanes. Tap the lane (or press D F J K) as each note crosses the ring. Perfect = 300, good = 150.');
    var controls = row(); root.appendChild(controls);
    var cv = LG.canvas(root, 360, 430, 'Rhythm lanes');
    sty(cv.canvas, { touchAction: 'none', maxWidth: '100%' });
    var KEYS = ['D', 'F', 'J', 'K'];
    var FREQS = [262, 330, 392, 523];
    var COLORS = ['#ef476f', '#f6c453', '#06d6a0', '#4cc9f0'];
    var notes = [], playing = false, startAt = 0, score = 0, combo = 0, bestCombo = 0, judge = 'Press start!', audio = null;
    function makeNotes() {
      notes = [];
      var lane = LG.randi(0, 3);
      for (var i = 0; i < 32; i++) {
        lane = LG.clamp(lane + LG.randi(-2, 2), 0, 3);
        notes.push({ time: 1400 + i * 620, lane: lane, hit: false, missed: false });
      }
    }
    function tone(lane) {
      api.sound('note' + lane);
      try {
        if (!audio && window.AudioContext) audio = new window.AudioContext();
        if (audio) {
          if (audio.resume) audio.resume();
          var osc = audio.createOscillator(), gain = audio.createGain();
          osc.frequency.value = FREQS[lane]; osc.type = 'sine';
          gain.gain.value = 0.16;
          osc.connect(gain); gain.connect(audio.destination);
          osc.start(); osc.stop(audio.currentTime + 0.18);
        }
      } catch (e) {}
    }
    function update() {
      stat.textContent = 'Score ' + score + ' · Combo ' + combo + ' (best ' + bestCombo + ') · ' + judge;
      api.status(stat.textContent); api.score(score);
      controls.innerHTML = '';
      controls.appendChild(btn(playing ? '🎵 Playing…' : '▶ Start song', function () {
        if (playing) return;
        makeNotes(); score = 0; combo = 0; bestCombo = 0; judge = 'Get ready…';
        playing = true; startAt = performance.now();
        tone(0); update();
      }, { fontWeight: '800' }));
      KEYS.forEach(function (k, i) {
        controls.appendChild(btn(k, function () { tapLane(i); }, { background: COLORS[i], color: '#111', fontWeight: '800', width: '52px' }));
      });
    }
    function tapLane(lane) {
      tone(lane);
      if (!playing) return;
      var now = performance.now() - startAt, best = null, bestDiff = 1e9;
      notes.forEach(function (n) {
        if (n.lane === lane && !n.hit && !n.missed) {
          var d = Math.abs(now - n.time);
          if (d < bestDiff) { bestDiff = d; best = n; }
        }
      });
      if (best && bestDiff <= 260) {
        best.hit = true; combo++; bestCombo = Math.max(bestCombo, combo);
        if (bestDiff <= 120) { score += 300; judge = '🌟 PERFECT!'; }
        else { score += 150; judge = '👍 Good'; }
      } else {
        combo = 0; judge = '💨 Too early/late';
      }
      update();
    }
    bag.on(cv.canvas, 'pointerdown', function (e) {
      var p = LG.pos(cv.canvas, e);
      tapLane(LG.clamp(Math.floor(p.x / 90), 0, 3));
    });
    LG.keys(bag, {
      d: function () { tapLane(0); }, f: function () { tapLane(1); },
      j: function () { tapLane(2); }, k: function () { tapLane(3); }
    });
    function draw(now) {
      var g = cv.ctx;
      g.fillStyle = '#101828'; g.fillRect(0, 0, 360, 430);
      for (var l = 0; l < 4; l++) {
        g.fillStyle = l % 2 ? '#16213a' : '#131e33';
        g.fillRect(l * 90, 0, 90, 430);
        g.strokeStyle = COLORS[l]; g.lineWidth = 3;
        g.beginPath(); g.arc(l * 90 + 45, 368, 30, 0, 7); g.stroke();
        g.fillStyle = COLORS[l]; g.font = 'bold 18px sans-serif'; g.textAlign = 'center';
        g.fillText(KEYS[l], l * 90 + 45, 420);
      }
      if (playing || notes.length) {
        notes.forEach(function (n) {
          if (n.hit || n.missed) return;
          var y = 368 - (n.time - now) * 0.34;
          if (y < -30 || y > 440) return;
          g.fillStyle = COLORS[n.lane];
          g.beginPath(); g.arc(n.lane * 90 + 45, y, 24, 0, 7); g.fill();
          g.fillStyle = 'rgba(255,255,255,.75)';
          g.beginPath(); g.arc(n.lane * 90 + 37, y - 8, 7, 0, 7); g.fill();
        });
      } else {
        g.fillStyle = '#fff'; g.font = 'bold 20px sans-serif'; g.textAlign = 'center';
        g.fillText('🎵 Press Start song', 180, 200);
      }
      g.fillStyle = '#fff'; g.font = 'bold 20px sans-serif'; g.textAlign = 'center';
      g.fillText(judge, 180, 34);
    }
    bag.raf(function () {
      var now = playing ? performance.now() - startAt : 0;
      if (playing) {
        var changed = false;
        notes.forEach(function (n) {
          if (!n.hit && !n.missed && now - n.time > 260) {
            n.missed = true; combo = 0; judge = '❌ Miss'; changed = true;
          }
        });
        if (notes.length && now > notes[notes.length - 1].time + 700) {
          playing = false;
          var hits = notes.filter(function (n) { return n.hit; }).length;
          judge = 'Song over — ' + hits + '/32 notes, score ' + score + '!';
          if (score >= 6000) api.win(score, 'Rhythm Tapper ' + score);
          else api.over(score, 'Rhythm Tapper ' + score);
          changed = true;
        }
        if (changed) update();
      }
      draw(now);
    });
    update(); draw(0);
    return function () { try { if (audio && audio.close) audio.close(); } catch (e) {} };
  });
};

/* ================= 16. Bubble Pop ================= */
M['bubble-pop'] = function (ctx) {
  return mount(ctx, function (root, api, bag) {
    var stat = head(root, 'Bubble Pop', 'Pop bubbles for 10 points each in 60 seconds. Avoid the 💣 bombs — they cost 50 points and 3 seconds!');
    var controls = row(); root.appendChild(controls);
    var cv = LG.canvas(root, 360, 440, 'Bubble Pop arena');
    sty(cv.canvas, { touchAction: 'none', maxWidth: '100%' });
    var bubbles = [], score = 0, popped = 0, timeLeft = 60, playing = false, spawnAcc = 0, msg = 'Press start!';
    function update() {
      stat.textContent = 'Score ' + score + ' · Popped ' + popped + ' · Time ' + Math.ceil(Math.max(0, timeLeft)) + 's · ' + msg;
      api.status(stat.textContent); api.score(score);
      controls.innerHTML = '';
      controls.appendChild(btn(playing ? '🫧 Popping…' : '▶ Start (60s)', function () {
        if (playing) return;
        bubbles = []; score = 0; popped = 0; timeLeft = 60; spawnAcc = 0;
        playing = true; msg = 'Pop pop pop!'; api.sound('start'); update();
      }, { fontWeight: '800' }));
    }
    bag.on(cv.canvas, 'pointerdown', function (e) {
      if (!playing) return;
      var p = LG.pos(cv.canvas, e);
      for (var i = bubbles.length - 1; i >= 0; i--) {
        var b = bubbles[i];
        if (Math.hypot(p.x - b.x, p.y - b.y) <= b.r + 8) {
          bubbles.splice(i, 1);
          if (b.bomb) {
            score = Math.max(0, score - 50); timeLeft -= 3;
            msg = '💥 Bomb! -50 points, -3s'; api.sound('lose');
          } else {
            score += 10; popped++; msg = '🫧 Pop! +' + 10; api.sound('pop');
          }
          update();
          return;
        }
      }
    });
    function draw() {
      var g = cv.ctx;
      var grad = g.createLinearGradient ? g.createLinearGradient(0, 0, 0, 440) : null;
      if (grad && grad.addColorStop) { grad.addColorStop(0, '#0b2a4a'); grad.addColorStop(1, '#12618a'); g.fillStyle = grad; }
      else g.fillStyle = '#0b2a4a';
      g.fillRect(0, 0, 360, 440);
      bubbles.forEach(function (b) {
        if (b.bomb) {
          g.fillStyle = '#1f2937'; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill();
          g.font = Math.floor(b.r * 1.3) + 'px sans-serif'; g.textAlign = 'center';
          g.fillText('💣', b.x, b.y + b.r * 0.45);
        } else {
          g.fillStyle = b.color; g.globalAlpha = 0.45;
          g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill();
          g.globalAlpha = 1; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2; g.stroke();
          g.fillStyle = 'rgba(255,255,255,.9)';
          g.beginPath(); g.arc(b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.22, 0, 7); g.fill();
        }
      });
      if (!playing) {
        g.fillStyle = '#fff'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center';
        g.fillText(score ? '⏰ Time! Score ' + score : '🫧 Press Start', 180, 220);
      }
    }
    bag.raf(function (dt) {
      if (playing) {
        timeLeft -= dt;
        spawnAcc += dt;
        var interval = Math.max(0.28, 0.62 - (60 - timeLeft) * 0.005);
        if (spawnAcc >= interval) {
          spawnAcc = 0;
          var bomb = Math.random() < 0.16;
          bubbles.push({
            x: LG.rand(34, 326), y: 470, r: bomb ? LG.rand(20, 27) : LG.rand(18, 34),
            speed: LG.rand(55, 115) + (60 - timeLeft), wobble: LG.rand(0, 6.28), bomb: bomb,
            color: LG.pick(['#7dd3fc', '#f9a8d4', '#a7f3d0', '#fde68a', '#c4b5fd'])
          });
        }
        bubbles.forEach(function (b) {
          b.y -= b.speed * dt;
          b.wobble += dt * 3;
          b.x += Math.sin(b.wobble) * 22 * dt;
        });
        bubbles = bubbles.filter(function (b) { return b.y > -45; });
        if (timeLeft <= 0) {
          timeLeft = 0; playing = false; bubbles = [];
          msg = '⏰ Time! You popped ' + popped + ' bubbles for ' + score + ' points.';
          if (score >= 400) api.win(score, 'Bubble Pop ' + score);
          else api.over(score, 'Bubble Pop ' + score);
          update();
        } else {
          stat.textContent = 'Score ' + score + ' · Popped ' + popped + ' · Time ' + Math.ceil(Math.max(0, timeLeft)) + 's · ' + msg;
        }
      }
      draw();
    });
    update(); draw();
  });
};

/* ================= 17. Coin & Dice Challenge ================= */
M['coin-dice-challenge'] = function (ctx) {
  return mount(ctx, function (root, api) {
    var stat = head(root, 'Coin & Dice Challenge', 'Fake points. Reach 500 to win the challenge. Coin and high/low pay ×2, exact dice number pays ×5. Every 3-win streak earns a 25 bonus.');
    var body = div(''); root.appendChild(body);
    var points = 100, bet = 10, streak = 0, goal = 500, face = '🪙', msg = 'Call it!';
    function play(kind, choice, label) {
      if (points < bet) { msg = 'Not enough points for that bet.'; render(); return; }
      points -= bet;
      var result, resultLabel;
      if (kind === 'coin') {
        result = Math.random() < 0.5 ? 'heads' : 'tails';
        resultLabel = result === 'heads' ? 'Heads 👑' : 'Tails 🦅';
        face = result === 'heads' ? '👑' : '🦅';
      } else {
        result = LG.randi(1, 6);
        resultLabel = 'Rolled ' + result + ' 🎲';
        face = '🎲' + result;
      }
      var mult = coinDicePayout(kind, choice, result);
      if (mult > 0) {
        points += bet * mult; streak++;
        msg = '✅ ' + resultLabel + ' — you called ' + label + ', +' + (bet * (mult - 1)) + ' profit!';
        if (streak % 3 === 0) { points += 25; msg += ' 🔥 Streak bonus +25!'; }
        api.sound('win');
      } else {
        streak = 0;
        msg = '❌ ' + resultLabel + ' — you called ' + label + '. -' + bet + '.';
        api.sound('lose');
      }
      if (points >= goal) {
        msg += ' 🏆 Goal of ' + goal + ' reached!';
        api.win(points, 'Coin & Dice Challenge goal reached');
        goal += 500;
        msg += ' New goal: ' + goal + '.';
      } else if (points <= 0) {
        api.over(0, 'Coin & Dice Challenge — out of points');
        msg += ' Out of points — refill to play again.';
      }
      render();
    }
    function render() {
      stat.textContent = 'Points ' + points + ' · Goal ' + goal + ' · Bet ' + bet + ' · Streak ' + streak + ' · ' + msg;
      api.status(stat.textContent); api.score(points);
      body.innerHTML = '';
      body.appendChild(div('', face, { fontSize: '64px', textAlign: 'center', margin: '8px 0' }));
      var barOuter = div('', null, { height: '16px', borderRadius: '8px', background: '#374151', overflow: 'hidden', margin: '6px 0' });
      barOuter.appendChild(div('', null, {
        height: '100%', borderRadius: '8px', background: '#06d6a0',
        width: LG.clamp(points / goal * 100, 0, 100) + '%'
      }));
      body.appendChild(barOuter);
      var bets = row(div('', 'Bet:', { fontWeight: '700' }));
      [10, 25, 50].forEach(function (v) {
        bets.appendChild(btn(String(v), function () { bet = v; render(); }, activeStyle(bet === v)));
      });
      if (points < 10) bets.appendChild(btn('Refill 100 points', function () { points = 100; streak = 0; msg = 'Refilled. Call it!'; render(); }));
      body.appendChild(bets);
      body.appendChild(div('', '🪙 Coin flip (×2)', { fontWeight: '800', marginTop: '10px' }));
      body.appendChild(row(
        btn('👑 Heads', function () { play('coin', 'heads', 'Heads'); }),
        btn('🦅 Tails', function () { play('coin', 'tails', 'Tails'); })
      ));
      body.appendChild(div('', '🎲 Dice high / low (×2)', { fontWeight: '800', marginTop: '10px' }));
      body.appendChild(row(
        btn('⬇ Low (1–3)', function () { play('low', 'low', 'Low'); }),
        btn('⬆ High (4–6)', function () { play('high', 'high', 'High'); })
      ));
      body.appendChild(div('', '🎯 Exact number (×5)', { fontWeight: '800', marginTop: '10px' }));
      var exact = row();
      [1, 2, 3, 4, 5, 6].forEach(function (n) {
        exact.appendChild(btn('🎲 ' + n, function () { play('exact', n, 'exactly ' + n); }, { width: '56px' }));
      });
      body.appendChild(exact);
    }
    render();
  });
};

/* ================= 18. Truth or Dare Spinner ================= */
var TRUTH_DARE = {
  Family: {
    Truth: [
      'What is the silliest thing you believed as a kid?',
      'Which animal would you swap lives with for a day, and why?',
      'What is your most-used emoji and what does it really mean when you send it?',
      'What food could you happily eat every day for a month?',
      'What is the best compliment you have ever received?',
      'If you could have any superpower for one hour, what would you do first?',
      'What is a song you secretly love singing along to?',
      'What is the funniest thing that has happened to you this year?',
      'Which fictional place would you most like to visit?',
      'What is something you are surprisingly good at?',
      'What would your dream treehouse (or den) have inside?',
      'What is the weirdest dream you can remember?'
    ],
    Dare: [
      'Do your best impression of a penguin walking to the shops.',
      'Speak in a robot voice until your next turn.',
      'Balance a book on your head and walk across the room.',
      'Act out your favourite film scene with no words — others guess.',
      'Make up a 10-second dance and teach it to everyone.',
      'Talk like a sports commentator describing someone making a drink.',
      'Hop on one foot while naming five animals.',
      'Pretend the floor is lava for the next minute.',
      'Sing the alphabet backwards — or as far as you get!',
      'Do five star jumps while counting in a silly voice.',
      'Mime brushing a giant elephant\u2019s teeth.',
      'Freeze like a statue whenever anyone says your name, until your next turn.'
    ]
  },
  Mild: {
    Truth: [
      'What is the most embarrassing song on your playlist?',
      'Have you ever pretended to be busy to avoid someone? Who?',
      'What is the worst haircut you have ever had?',
      'What is something you have Googled that you would not want read aloud?',
      'Who was your first celebrity crush?',
      'What is the pettiest reason you have ever been annoyed with someone?',
      'What is your most irrational fear?',
      'Have you ever eaten food that fell on the floor? What was it?',
      'What is the longest you have gone without washing your hair?',
      'What is a talent you wish you had but definitely do not?',
      'What is the most childish thing you still do?',
      'If your life had a warning label, what would it say?'
    ],
    Dare: [
      'Let the group choose a new hairstyle for you for the next round.',
      'Speak with an accent chosen by the group until your next turn.',
      'Do an impression of the person to your left.',
      'Wear socks on your hands until your next turn.',
      'Text a friend a compliment chosen by the group (keep it kind!).',
      'Try to lick your elbow — really try.',
      'Dance with no music for 30 seconds.',
      'Let someone draw a small doodle on your hand.',
      'Say everything twice until your next turn, say everything twice.',
      'Act like a cat asking for dinner.',
      'Hold an ice cube (or something cold) until it melts or 30 seconds pass.',
      'Give a dramatic acceptance speech for winning "best sitter".'
    ]
  },
  Silly: {
    Truth: [
      'If you were a potato, how would you like to be cooked?',
      'What would you do if you woke up as a goldfish?',
      'Which kitchen appliance best matches your personality?',
      'What is the worst name you could give a pet dragon?',
      'If socks could talk, what would yours complain about?',
      'What would your superhero weakness be?',
      'What flavour would you be as an ice cream?',
      'If you had to rename the moon, what would you call it?',
      'What is the silliest law you would pass for one day?',
      'Which vegetable would win a talent show, and with what act?',
      'What would you put in a time capsule to confuse the future?',
      'If your shoes had a theme song, what would it sound like?'
    ],
    Dare: [
      'Waddle like a duck and quack at everyone once.',
      'Pretend to be a washing machine on spin cycle.',
      'Narrate your next minute like a nature documentary.',
      'Try to say "toy boat" five times fast.',
      'Do your best slow-motion run across the room.',
      'Pretend you are a bowl of jelly being carried.',
      'Make the sound of a doorbell, a kettle and a car alarm.',
      'Walk backwards (carefully!) to the door and back.',
      'Pretend to eat an invisible giant sandwich.',
      'Be a weather presenter forecasting inside this room.',
      'Flap your arms and "fly" around your chair.',
      'Say the next sentence in a whisper-shout.'
    ]
  }
};
M['truth-dare-spinner'] = function (ctx) {
  return mount(ctx, function (root, api, bag) {
    var stat = head(root, 'Truth or Dare Spinner', 'Family-friendly prompts for 2 or more players. Pick a category, spin, answer or act it out — or take a forfeit chosen by the group!');
    var body = div(''); root.appendChild(body);
    var players = 4, turn = 0, category = 'Family', kindChoice = 'Surprise', prompt = 'Press spin!', spinning = false, spins = 0;
    function render() {
      stat.textContent = 'Player ' + (turn + 1) + ' of ' + players + ' · ' + category + ' · ' + kindChoice + ' · Spins ' + spins;
      api.status(stat.textContent); api.score(spins);
      body.innerHTML = '';
      var wheel = div('', spinning ? '🎡 …' : '🎡', { fontSize: '54px', textAlign: 'center', margin: '6px 0' });
      body.appendChild(wheel);
      body.appendChild(div('', prompt, {
        fontSize: '20px', fontWeight: '700', textAlign: 'center', minHeight: '56px',
        border: '2px dashed #f6c453', borderRadius: '14px', padding: '14px', margin: '8px 0'
      }));
      var pRow = row(div('', 'Players:', { fontWeight: '700' }),
        btn('−', function () { players = Math.max(2, players - 1); turn = turn % players; render(); }),
        div('', String(players), { fontSize: '18px', fontWeight: '800', minWidth: '28px', textAlign: 'center' }),
        btn('+', function () { players = Math.min(12, players + 1); render(); }));
      body.appendChild(pRow);
      var cRow = row(div('', 'Category:', { fontWeight: '700' }));
      Object.keys(TRUTH_DARE).forEach(function (c) {
        cRow.appendChild(btn(c, function () { category = c; render(); }, activeStyle(category === c)));
      });
      body.appendChild(cRow);
      var kRow = row(div('', 'Type:', { fontWeight: '700' }));
      ['Truth', 'Dare', 'Surprise'].forEach(function (k) {
        kRow.appendChild(btn(k === 'Truth' ? '💬 Truth' : k === 'Dare' ? '🎭 Dare' : '🎲 Surprise', function () { kindChoice = k; render(); }, activeStyle(kindChoice === k)));
      });
      body.appendChild(kRow);
      body.appendChild(row(
        btn('🎡 Spin for Player ' + (turn + 1), function () {
          if (spinning) return;
          spinning = true; api.sound('spin');
          var ticks = 0;
          var id = bag.every(75, function () {
            ticks++;
            var kinds = ['Truth', 'Dare'];
            prompt = '… ' + LG.pick(TRUTH_DARE[category][LG.pick(kinds)]) + ' …';
            render();
            if (ticks >= 12) {
              clearInterval(id);
              var kind = kindChoice === 'Surprise' ? LG.pick(kinds) : kindChoice;
              prompt = (kind === 'Truth' ? '💬 TRUTH: ' : '🎭 DARE: ') + LG.pick(TRUTH_DARE[category][kind]);
              spinning = false; spins++;
              api.sound('win');
              render();
            }
          });
          render();
        }, { fontWeight: '800', fontSize: '18px' }),
        btn('➡ Next player', function () { turn = (turn + 1) % players; prompt = 'Player ' + (turn + 1) + ', press spin!'; render(); })
      ));
    }
    render();
  });
};
LG.b6Logic.truthDarePrompts = TRUTH_DARE;

/* ================= 19. Knight's Tour ================= */
M['knights-tour'] = function (ctx) {
  return mount(ctx, function (root, api) {
    var stat = head(root, "Knight's Tour", 'Tap any square to place the knight, then visit all 64 squares exactly once using knight moves. Highlighted squares are legal. Stuck? Ask for a hint.');
    var body = div(''); root.appendChild(body);
    var visited, pos, count, hint, msg, reported;
    function newGame() {
      visited = new Array(64).fill(0); pos = null; count = 0; hint = null; reported = false;
      msg = 'Tap a starting square.';
      render();
    }
    function legal() {
      if (!pos) return [];
      return knightMoves(pos.x, pos.y).filter(function (m) { return !visited[m.y * 8 + m.x]; });
    }
    function render() {
      stat.textContent = 'Visited ' + count + '/64' + (pos ? ' · Legal moves ' + legal().length : '') + ' · ' + msg;
      api.status(stat.textContent); api.score(count * 10);
      body.innerHTML = '';
      body.appendChild(row(
        btn('↻ Restart', newGame),
        btn('↩ Undo', function () {
          if (!count) return;
          visited[pos.y * 8 + pos.x] = 0; count--; hint = null;
          pos = null;
          for (var i = 0; i < 64; i++) if (visited[i] === count) pos = { x: i % 8, y: Math.floor(i / 8) };
          if (!count) pos = null;
          msg = count ? 'Undone.' : 'Tap a starting square.';
          render();
        }),
        btn('💡 Hint (Warnsdorff)', function () {
          if (!pos) { msg = 'Place the knight first — corners are tricky, centre is kind.'; render(); return; }
          hint = warnsdorffHint(visited, pos);
          msg = hint ? 'Hint: the ⭐ square leaves the fewest onward moves (' + hint.degree + ').' : 'No moves left — undo or restart.';
          render();
        })
      ));
      var legalSet = {};
      legal().forEach(function (m) { legalSet[m.y * 8 + m.x] = true; });
      var board = div('', null, { display: 'grid', gridTemplateColumns: 'repeat(8,1fr)', gap: '2px', maxWidth: '420px', margin: '8px auto' });
      for (var y = 0; y < 8; y++) for (var x = 0; x < 8; x++) {
        (function (x, y) {
          var i = y * 8 + x;
          var isPos = pos && pos.x === x && pos.y === y;
          var label = isPos ? '♞' : hint && hint.x === x && hint.y === y ? '⭐' : visited[i] ? String(visited[i]) : legalSet[i] ? '●' : '';
          var b = btn(label, function () {
            if (!pos) {
              pos = { x: x, y: y }; count = 1; visited[i] = 1; hint = null;
              msg = 'Knight placed. Follow the ● squares.';
              api.sound('move'); render(); return;
            }
            if (legalSet[i]) {
              pos = { x: x, y: y }; count++; visited[i] = count; hint = null;
              api.sound('move');
              if (count === 64) {
                msg = '🏆 Full tour — all 64 squares!';
                if (!reported) { reported = true; api.win(640, "Knight's Tour complete!"); }
              } else if (!legal().length) {
                msg = 'Stuck on ' + count + '/64 — undo a few moves or restart.';
                if (!reported) { reported = true; api.over(count * 10, "Knight's Tour stuck at " + count); }
              } else msg = 'Nice. ' + (64 - count) + ' to go.';
              render();
            }
          }, {
            height: '46px', padding: '0', fontSize: isPos ? '28px' : '15px', fontWeight: '800',
            background: isPos ? '#f6c453' : legalSet[i] ? '#06d6a0' : (x + y) % 2 ? '#8a6d4b' : '#e8dcc3',
            color: isPos || legalSet[i] ? '#111' : visited[i] ? '#fff' : '#111',
            opacity: visited[i] && !isPos ? '0.75' : '1'
          });
          b.setAttribute('aria-label', 'Square ' + 'abcdefgh'[x] + (8 - y) + (visited[i] ? ', visited ' + visited[i] : ''));
          board.appendChild(b);
        })(x, y);
      }
      body.appendChild(board);
    }
    newGame();
  });
};

/* ================= 20. Zen Sand ================= */
M['zen-sand'] = function (ctx) {
  return mount(ctx, function (root, api, bag) {
    var stat = head(root, 'Zen Sand', 'A calming falling-sand toy. Drag on the canvas to pour coloured sand; it piles, slides and settles. No score to chase — just breathe.');
    var controls = row(); root.appendChild(controls);
    var cv = LG.canvas(root, 360, 268, 'Zen sand canvas');
    sty(cv.canvas, { touchAction: 'none', maxWidth: '100%' });
    var W = 90, Hh = 67, CELL = 4;
    var PALETTE = ['#f6c453', '#ef476f', '#06d6a0', '#4cc9f0', '#9b5de5', '#f8fafc'];
    var grid = new Uint8Array(W * Hh);
    var colour = 1, brush = 2, erasing = false, drawing = false, msg = 'Drag to pour sand.';
    function sprinkle() {
      for (var i = 0; i < 260; i++) {
        var x = LG.randi(4, W - 5), y = LG.randi(0, 12);
        grid[y * W + x] = LG.randi(1, PALETTE.length);
      }
    }
    function countSand() { var n = 0; for (var i = 0; i < grid.length; i++) if (grid[i]) n++; return n; }
    function update() {
      stat.textContent = 'Grains ' + countSand() + ' · Brush ' + (brush * 2 + 1) + (erasing ? ' · Eraser' : '') + ' · ' + msg;
      api.status(stat.textContent);
      controls.innerHTML = '';
      PALETTE.forEach(function (c, i) {
        controls.appendChild(btn('●', function () { colour = i + 1; erasing = false; update(); },
          { background: c, color: c, width: '44px', outline: !erasing && colour === i + 1 ? '3px solid #fff' : '' }));
      });
      controls.appendChild(btn('🧽 Erase', function () { erasing = !erasing; update(); }, activeStyle(erasing)));
      controls.appendChild(btn('Brush: ' + (brush === 1 ? 'S' : brush === 2 ? 'M' : 'L'), function () {
        brush = brush >= 4 ? 1 : brush + 1; if (brush === 3) brush = 4; update();
      }));
      controls.appendChild(btn('✨ Sprinkle', function () { sprinkle(); msg = 'A little rain of sand.'; api.sound('sand'); update(); }));
      controls.appendChild(btn('🧹 Clear', function () { grid.fill(0); msg = 'A clean canvas.'; update(); }));
    }
    function pour(p) {
      var cx = Math.floor(p.x / CELL), cy = Math.floor(p.y / CELL);
      for (var dy = -brush; dy <= brush; dy++) for (var dx = -brush; dx <= brush; dx++) {
        if (dx * dx + dy * dy > brush * brush + 1) continue;
        var x = cx + dx, y = cy + dy;
        if (x < 0 || y < 0 || x >= W || y >= Hh) continue;
        if (erasing) grid[y * W + x] = 0;
        else if (!grid[y * W + x] && Math.random() < 0.75) grid[y * W + x] = colour;
      }
    }
    bag.on(cv.canvas, 'pointerdown', function (e) { drawing = true; pour(LG.pos(cv.canvas, e)); });
    bag.on(cv.canvas, 'pointermove', function (e) { if (drawing) pour(LG.pos(cv.canvas, e)); });
    bag.on(cv.canvas, 'pointerup', function () { drawing = false; api.score(countSand()); update(); });
    bag.on(cv.canvas, 'pointerleave', function () { drawing = false; });
    function draw() {
      var g = cv.ctx;
      g.fillStyle = '#141a26'; g.fillRect(0, 0, 360, 268);
      for (var y = 0; y < Hh; y++) for (var x = 0; x < W; x++) {
        var v = grid[y * W + x];
        if (v) { g.fillStyle = PALETTE[v - 1]; g.fillRect(x * CELL, y * CELL, CELL, CELL); }
      }
    }
    var frame = 0;
    bag.raf(function () {
      sandStep(grid, W, Hh);
      sandStep(grid, W, Hh);
      draw();
      if (++frame % 90 === 0) update();
    });
    sprinkle();
    update(); draw();
  });
};
})();
