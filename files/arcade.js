'use strict';

function personalBest(game,value=0) {
  const key = 'aarushOS.'+game;
  try {
    const record = Number(localStorage.getItem(key)) || 0;
    if (value && (!record || (game === 'pairs' ? value < record : value > record))) {
      localStorage.setItem(key,String(value));
      return value;
    }
    return record;
  } catch { return value; }
}

let flipTimer;
function resetPairs() {
  clearTimeout(flipTimer);
  const tiles = document.getElementById('tiles');
  const status = document.getElementById('moves');
  const icons = ['paint','contact','experience','projects','home','terminal','resume','github'];
  const record = document.getElementById('pairs-best');
  let first, locked = false, moves = 0, pairs = 0;
  status.textContent = '0 moves';
  const best = personalBest('pairs');
  record.textContent = best ? 'Best · '+best+' moves' : '';
  tiles.replaceChildren();
  for (const name of shuffle([...icons,...icons])) {
    const button = document.createElement('button');
    const label = 'Tile '+(tiles.childElementCount+1);
    button.innerHTML = `<img alt="" src="files/icons/${name}.webp">`;
    button.dataset.name = name;
    button.setAttribute('aria-label',label);
    button.onclick = () => {
      if (locked || button === first || button.disabled) return;
      button.classList.add('flipped');
      button.setAttribute('aria-label',label+' · '+name);
      if (!first) { first = button; return; }
      status.textContent = ++moves+' moves';
      if (first.dataset.name === name) {
        first.disabled = button.disabled = true;
        first = null;
        if (++pairs === icons.length) {
          status.textContent = 'All matched in '+moves+' moves!';
          record.textContent = 'Best · '+personalBest('pairs',moves)+' moves';
        }
      } else {
        locked = true;
        flipTimer = setTimeout(() => {
          for (const tile of [first,button]) {
            tile.classList.remove('flipped');
            tile.setAttribute('aria-label',tile.getAttribute('aria-label').split(' · ')[0]);
          }
          locked = false;
          first = null;
        },780);
      }
    };
    tiles.append(button);
  }
}
document.getElementById('shuffle').onclick = resetPairs;
resetPairs();

const prism = (() => {
  const canvas = document.getElementById('court');
  const ctx = canvas.getContext('2d');
  const play = document.getElementById('play');
  const win = document.getElementById('games');
  const pane = document.getElementById('prism');
  const colors = ['#ff7eb7','#ffbe65','#9b89ff','#4de6ff','#55f0b3'];
  const keys = new Set();
  const width = 450, height = 400, paddleY = 372, radius = 6;
  let frame, time, paddle, half, points, level, lives, bricks, ball, state, sparks;
  ctx.scale(2,2);

  function stats() {
    document.getElementById('level').textContent = 'Level '+level;
    document.getElementById('points').textContent = points+' points';
    document.getElementById('lives').textContent = lives+' lives';
    document.getElementById('high').textContent = 'Best score · '+personalBest('prism',points);
  }
  function serve() {
    paddle = width/2;
    half = Math.max(32,48-level*2);
    const speed = Math.min(440,240+level*21);
    const angle = (Math.random()>.5 ? 1 : -1)*(.22+Math.random()*.4);
    ball = {x:paddle,y:paddleY-radius-1,dx:speed*Math.sin(angle),dy:-speed*Math.cos(angle),speed};
    sparks = [];
  }
  function rack() {
    bricks = [];
    for (let row=0;row<5;row++) {
      for (let col=0;col<8;col++) {
        if (level%3 === 2 && (row+col)%4 === 1) continue;
        if (level%3 === 0 && (row===1 || row===3) && (col===2 || col===5)) continue;
        bricks.push({x:12+col*54,y:30+row*24,w:48,h:17,color:colors[(level+row-1)%5]});
      }
    }
    serve();
  }
  function panel(x,y,w,h,color,r=5) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x,y,w,h,r);
    ctx.fill();
  }
  function draw() {
    const bg = ctx.createLinearGradient(0,0,0,height);
    bg.addColorStop(0,'#25185b');
    bg.addColorStop(1,'#081331');
    ctx.fillStyle = bg;
    ctx.fillRect(0,0,width,height);
    for (let i=0;i<75;i++) {
      ctx.fillStyle = i%4 === 0 ? '#e5f5ff80' : '#b4c1ff4a';
      ctx.fillRect((i*71)%width,(i*i*31)%height,1.6,1.6);
    }
    for (const b of bricks) {
      panel(b.x,b.y+2,b.w,b.h,b.color+'77');
      panel(b.x,b.y,b.w,b.h,b.color);
      panel(b.x+4,b.y+2,b.w-8,2,'#ffffff70');
    }
    for (const s of sparks) panel(s.x,s.y,4,4,s.color,2);
    ctx.shadowColor = '#5ffaff';
    ctx.shadowBlur = 20;
    panel(paddle-half,paddleY,half*2,10,'#6eefff');
    panel(ball.x-radius,ball.y-radius,2*radius,2*radius,'white',radius);
    ctx.shadowBlur = 0;
    if (state !== 'Playing') {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 28px system-ui';
      ctx.fillText(state,width/2,240);
    }
  }
  function stop(message) {
    cancelAnimationFrame(frame);
    state = message;
    keys.clear();
    play.textContent = state === 'Paused' ? 'Resume' : state === 'Game over' ? 'Play again' : 'Play';
    stats();
    draw();
  }
  function pause() { if (state === 'Playing') stop('Paused'); }
  function reset() {
    level = 1; points = 0; lives = 3;
    rack();
    stop('Prism Break');
  }
  function move(x) { paddle = Math.min(width-half,Math.max(half,x)); }
  function step(dt) {
    if (keys.has('ArrowLeft')) move(paddle-dt*430);
    if (keys.has('ArrowRight')) move(paddle+dt*430);
    for (const s of sparks) { s.x+=s.dx*dt; s.y+=s.dy*dt; s.life-=dt; }
    sparks = sparks.filter(s => s.life>0);
    const prevY = ball.y;
    ball.x += ball.dx*dt;
    ball.y += ball.dy*dt;
    if (ball.x < radius) { ball.x = radius; ball.dx = Math.abs(ball.dx); }
    if (ball.x > width-radius) { ball.x = width-radius; ball.dx = -Math.abs(ball.dx); }
    if (ball.y < radius) { ball.y = radius; ball.dy = Math.abs(ball.dy); }
    if (prevY+radius <= paddleY && ball.y+radius >= paddleY && Math.abs(ball.x-paddle) <= half+radius) {
      const angle = (ball.x-paddle)/(half+radius)*1.2;
      ball.dx = Math.sin(angle)*ball.speed;
      ball.dy = -Math.cos(angle)*ball.speed;
      ball.y = paddleY-radius;
    }
    if (ball.y > height+radius) {
      lives--;
      serve();
      return stop(lives ? 'Try again' : 'Game over');
    }
    for (const [i,b] of bricks.entries()) {
      if (ball.x+radius <= b.x || ball.x-radius >= b.x+b.w || ball.y+radius <= b.y || ball.y-radius >= b.y+b.h) continue;
      if (prevY+radius <= b.y || prevY-radius >= b.y+b.h) ball.dy *= -1;
      else ball.dx *= -1;
      bricks.splice(i,1);
      for (let n=0;n<9;n++) sparks.push({x:ball.x,y:ball.y,dx:Math.random()*200-100,dy:Math.random()*200-100,life:.19,color:b.color});
      points += level*10;
      if (!bricks.length) {
        level++;
        rack();
        return stop('Level '+level);
      }
      stats();
      break;
    }
  }
  function loop(now) {
    if (state !== 'Playing') return;
    let dt = Math.min((now-time)/1000,.05);
    time = now;
    // Short physics steps keep the ball from skipping through a brick.
    while (dt>0 && state === 'Playing') {
      const part = Math.min(dt,1/160);
      step(part);
      dt -= part;
    }
    draw();
    if (state === 'Playing') frame = requestAnimationFrame(loop);
  }
  function toggle() {
    if (state === 'Playing') return pause();
    if (state === 'Game over') reset();
    time = performance.now();
    state = 'Playing';
    play.textContent = 'Pause';
    frame = requestAnimationFrame(loop);
  }
  play.onclick = toggle;
  document.getElementById('restart').onclick = reset;
  function steer(e) {
    const bounds = canvas.getBoundingClientRect();
    move((e.clientX-bounds.left)*width/bounds.width);
  }
  canvas.onpointerdown = e => {
    canvas.setPointerCapture(e.pointerId);
    if (state !== 'Playing') toggle();
    steer(e);
  };
  canvas.onpointermove = e => { if (state === 'Playing') steer(e); };
  document.addEventListener('keydown',e => {
    if (!win.classList.contains('front') || pane.hidden || document.querySelector('.popup:not([hidden])')) return;
    if (['ArrowRight','ArrowLeft'].includes(e.key)) {
      e.preventDefault();
      keys.add(e.key);
    } else if (e.code === 'Space' && (!e.target.closest('button') || e.target === play)) {
      e.preventDefault();
      if (!e.repeat) toggle();
    }
  });
  document.addEventListener('keyup',e => keys.delete(e.key));
  window.addEventListener('blur',pause);
  document.addEventListener('visibilitychange',() => { if (document.hidden) pause(); });
  new MutationObserver(() => {
    if (!win.classList.contains('front') || win.hidden) pause();
  }).observe(win,{attributes:true,attributeFilter:['class','hidden']});
  reset();
  return {pause,reset};
})();
