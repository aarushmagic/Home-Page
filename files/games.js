'use strict';

// Dealing into three columns and collecting the chosen one in the middle
// narrows the possible positions from 21 to 7 to 3 to 1.
let deck, round;
function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random()*(i+1));
    [items[i],items[j]] = [items[j],items[i]];
  }
  return items;
}
function dealCards() {
  deck = shuffle(['♥','♣','♦','♠'].flatMap(suit =>
    'A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ').map(rank => rank+suit))).slice(0,21);
  round = 0;
  showCards();
}
function showCards() {
  const area = document.getElementById('cards');
  const instructions = document.getElementById('instructions');
  const card = value => `<span class="card ${/[♥♦]/.test(value) ? 'red' : ''}">${value}</span>`;
  area.replaceChildren();
  if (round === 3) {
    instructions.textContent = 'My prediction is…';
    area.innerHTML = card(deck[10]);
    document.getElementById('deal').focus({preventScroll:true});
    return;
  }
  instructions.innerHTML = [
    '<b>1 of 3 · Choose one of the cards below</b>Remember its value and suit. Tap the column it’s in, then find that same card twice more after I shuffle.',
    '<b>2 of 3 · I’ve moved the cards</b>Find your original card by its value and suit. Tap the column it’s in now.',
    '<b>3 of 3 · One final shuffle</b>Find that same card again. Tap its column to see my prediction.'
  ][round];
  const columns = [0,1,2].map(i => deck.filter((_,j) => j%3 === i));
  columns.forEach((col,i) => {
    const button = document.createElement('button');
    button.innerHTML = col.map(card).join('') + ['Left','Middle','Right'][i];
    button.onclick = () => {
      const [first,last] = columns.filter(c => c !== col);
      deck = [...first,...col,...last];
      round++;
      showCards();
    };
    area.append(button);
  });
  if (round) area.firstChild.focus({preventScroll:true});
}

const board = document.getElementById('board');
const flag = document.getElementById('flag');
const timer = document.getElementById('timer');
const score = document.getElementById('score');
const side = 9, mines = 10;
const squares = Array.from({length:side**2},(_,i) => i);
const nearby = squares.map(i => squares.filter(j => i !== j &&
  Math.abs(i%side-j%side) <= 1 && Math.abs(Math.floor(i/side)-Math.floor(j/side)) <= 1));
let hazards, marked, cleared, finished, started, ticker;
function seconds() {
  return Math.floor((Date.now()-started)/1000);
}
function resetGame() {
  clearInterval(ticker);
  hazards = null;
  marked = new Set();
  cleared = new Set();
  finished = false;
  timer.textContent = '0s';
  score.textContent = 'Your first move is safe.';
  flag.setAttribute('aria-pressed','false');
  board.replaceChildren();
  for (const i of squares) {
    const tile = document.createElement('button');
    tile.tabIndex = i === 0 ? 0 : -1;
    tile.onfocus = () => {
      board.querySelector('[tabindex="0"]').tabIndex = -1;
      tile.tabIndex = 0;
    };
    tile.onkeydown = e => {
      if (e.key.toLowerCase() === 'f') return mark(i);
      const step = {ArrowLeft:-1,ArrowRight:1,ArrowDown:side,ArrowUp:-side}[e.key];
      if (!step) return;
      e.preventDefault();
      if (nearby[i].includes(i+step)) board.children[i+step].focus();
    };
    tile.onclick = () => flag.getAttribute('aria-pressed') === 'true' ? mark(i) : reveal(i);
    tile.oncontextmenu = e => { e.preventDefault(); mark(i); };
    board.append(tile);
    label(i);
  }
  countFlags();
}
function countFlags() {
  document.getElementById('remaining').textContent = (mines-marked.size)+' flags left';
}
function label(i) {
  const tile = board.children[i];
  tile.setAttribute('aria-label',`Row ${Math.floor(i/side)+1}, column ${i%side+1}, ${tile.textContent || (cleared.has(i) ? 'clear' : 'covered')}`);
}
function mark(i) {
  if (finished || cleared.has(i)) return;
  if (marked.has(i)) marked.delete(i);
  else if (marked.size < mines) marked.add(i);
  board.children[i].textContent = marked.has(i) ? '🚩' : '';
  label(i);
  countFlags();
}
function reveal(i) {
  if (finished || marked.has(i) || cleared.has(i)) return;
  if (!hazards) {
    hazards = new Set(shuffle(squares.filter(j => j !== i && !nearby[i].includes(j))).slice(0,mines));
    started = Date.now();
    ticker = setInterval(() => timer.textContent = seconds()+'s',1000);
    score.textContent = '';
  }
  const lost = hazards.has(i);
  if (!lost) {
    const pending = [i];
    while (pending.length) {
      const n = pending.pop();
      if (cleared.has(n) || marked.has(n)) continue;
      cleared.add(n);
      const count = nearby[n].filter(j => hazards.has(j)).length;
      const tile = board.children[n];
      tile.classList.add('open');
      tile.dataset.count = count;
      tile.textContent = count || '';
      label(n);
      if (!count) pending.push(...nearby[n]);
    }
  }
  if (!lost && cleared.size !== squares.length-mines) return;
  finished = true;
  clearInterval(ticker);
  timer.textContent = seconds()+'s';
  for (const n of hazards) {
    board.children[n].textContent = lost ? '💣' : '🌼';
    label(n);
  }
  if (lost) {
    score.textContent = 'You hit a mine. Try a new meadow!';
    return;
  }
  score.textContent = 'Meadow cleared in '+timer.textContent+'!';
  try {
    const record = Number(localStorage.getItem('aarushOS.meadowBest')) || Infinity;
    const elapsed = seconds();
    if (elapsed < record) {
      localStorage.setItem('aarushOS.meadowBest',String(elapsed));
      score.textContent += ' New personal best!';
    } else score.textContent += ' Best time · '+record+'s';
  } catch { /* The game also works without browser storage. */ }
}
flag.onclick = () => flag.setAttribute('aria-pressed',flag.getAttribute('aria-pressed') !== 'true');
document.getElementById('reset').onclick = resetGame;
document.getElementById('deal').onclick = dealCards;
dealCards();
resetGame();

// A set of five yes/no answers encodes a number from 1 to 31.
function numberTrick() {
  const view = document.getElementById('numbers');
  let step = 0, total = 0;
  const choices = shuffle([1,2,4,8,16]);
  function next() {
    const mask = choices[step];
    const values = Array.from({length:31},(_,i) => i+1).filter(n => n & mask);
    view.innerHTML = `<h2>Mind reader</h2>
      <p role="status"><b>${step+1} of 5</b> · Think of a number from 1 to 31. Keep it secret and use the same number for all five lists.</p>
      <div class="number-grid">${values.map(n=>'<span>'+n+'</span>').join('')}</div>
      <p>Is your number in this list?</p>
      <div class="toolbar"><button class="btn primary">Yes, it’s here</button><button class="btn">No, it’s missing</button></div>`;
    view.querySelectorAll('button').forEach((b,i) => b.onclick = () => {
      if (i === 0) total += mask;
      if (++step < 5) return next();
      view.innerHTML = `<h2>${total ? 'Your number is…' : 'No number matched'}</h2>
        <div class="reveal" role="status">${total || '?'}</div><button class="btn primary">Try again</button>`;
      view.querySelector('button').onclick = numberTrick;
    });
  }
  next();
}

// Subtracting both digits from a two-digit number leaves a multiple of nine.
function symbolTrick() {
  const view = document.getElementById('symbols');
  const shapes = shuffle(['♠','◆','♥','●','☀','★','♫','✿','☂','♣','☾','▲']);
  const cells = Array.from({length:81},(_,i) => {
    const n = i+1, shape = n%9 === 0 ? shapes[0] : shapes[Math.floor(Math.random()*shapes.length)];
    return `<span><small>${n}</small>${shape}</span>`;
  });
  view.innerHTML = `<h2>Crystal ball</h2>
    <p>Pick a two-digit number. Subtract both digits from it. For example, 42 − 4 − 2 = 36.</p>
    <p>Find your answer below. Memorize the symbol beside it, then tap Reveal.</p>
    <div class="symbol-grid">${cells.join('')}</div><button class="btn primary">Reveal my symbol</button>`;
  view.querySelector('button').onclick = () => {
    view.innerHTML = `<h2>You’re thinking of…</h2><div class="reveal" role="status">${shapes[0]}</div>
      <button class="btn primary">Play again</button>`;
    view.querySelector('button').onclick = symbolTrick;
  };
}

function selectView(win,id) {
  win.querySelectorAll('[data-view]').forEach(button => {
    const selected = button.dataset.view === id;
    button.setAttribute('aria-pressed',selected);
    document.getElementById(button.dataset.view).hidden = !selected;
  });
  win.querySelector('.content').scrollTop = 0;
  if (id !== 'prism' && win.id === 'games') prism.pause();
}
function resetCollection(win) {
  if (win.id === 'games') {
    resetGame();
    resetPairs();
    prism.reset();
  } else {
    dealCards();
    numberTrick();
    symbolTrick();
  }
  selectView(win,win.querySelector('[data-view]').dataset.view);
}
document.querySelectorAll('[data-view]').forEach(button => {
  button.onclick = () => selectView(button.closest('.window'),button.dataset.view);
});
numberTrick();
symbolTrick();
