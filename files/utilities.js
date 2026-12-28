'use strict';

(() => {
  const display = $('#answer'), expression = $('#expression');
  let value = '0', operator, left, replace = false;
  function clear() {
    value = '0';
    operator = null;
    replace = false;
    expression.textContent = '';
  }
  function result(n) {
    value = Number.isFinite(n) ? String(Number(n.toPrecision(12))) : 'Error';
    replace = true;
  }
  function press(key) {
    if (value === 'Error') clear();
    if (/^[0-9.]$/.test(key)) {
      if (replace) {
        value = '0';
        replace = false;
        if (!operator) expression.textContent = '';
      }
      if (key === '.' && !value.includes('.')) value += '.';
      if (key !== '.' && value.length < 15) value = value === '0' ? key : value+key;
    } else if (key === 'C') clear();
    else if (key === '⌫') {
      if (!replace) value = value.slice(0,-1).replace(/^-$|^$/,'0');
    } else if (key === '±') {
      if (Number(value)) value = value.startsWith('-') ? value.slice(1) : '-'+value;
    } else if (key === '%') result(Number(value)*(['+','−'].includes(operator) ? left : 1)/100);
    else if (key === '√') result(Math.sqrt(Number(value)));
    else {
      const right = Number(value);
      if (operator && (!replace || key === '=' || ['%','√'].includes(lastKey))) {
        expression.textContent = left+' '+operator+' '+value+' =';
        result(operator === '+' ? left+right : operator === '−' ? left-right : operator === '×' ? left*right : left/right);
      }
      operator = key === '=' || value === 'Error' ? null : key;
      if (operator) {
        left = Number(value);
        expression.textContent = value+' '+key;
        replace = true;
      }
    }
    lastKey = key;
    display.textContent = value;
  }
  let lastKey;
  for (const key of 'C √ % ⌫ 7 8 9 ÷ 4 5 6 × 1 2 3 − ± 0 . + ='.split(' ')) {
    const b = document.createElement('button');
    b.textContent = key;
    b.onclick = () => press(key);
    $('#keypad').append(b);
  }
  $('#calculator').onkeydown = e => {
    if (e.metaKey || e.altKey || e.ctrlKey || (e.key === 'Enter' && e.target.closest('header'))) return;
    const keys = {Enter:'=',Backspace:'⌫',Delete:'C',c:'C','/':'÷','*':'×','-':'−'};
    const key = keys[e.key] || e.key;
    if (/^[0-9+−×÷.%=C⌫]$/.test(key)) {
      e.preventDefault();
      press(key);
    }
  };
})();

(() => {
  const start = $('#count-start'), watch = $('#watch-start');
  const pad = n => String(n).padStart(2,'0');
  const format = n => pad(Math.floor(n/60))+':'+pad(n%60);
  let remaining = 300000, end = 0, duration = remaining, interval;
  let elapsed = 0, since = 0, watchInterval;
  function update() {
    if (end) remaining = Math.max(0,end-Date.now());
    $('#remaining-time').textContent = format(Math.ceil(remaining/1000));
    $('#dial').style.setProperty('--angle',(duration ? remaining/duration*360 : 0)+'deg');
    if (end && !remaining) {
      stop();
      $('#timer-state').textContent = 'Time’s up!';
      notify('Time’s up! Open Clock',() => { launch('timers'); $('[data-mode=countdown]').click(); });
    }
  }
  function stop() {
    clearInterval(interval);
    end = 0;
    start.textContent = remaining && remaining < duration ? 'Resume' : 'Start';
    $('#minutes').disabled = $('#seconds').disabled = false;
  }
  function reset() {
    stop();
    remaining = duration = (clamp(Math.floor(+$('#minutes').value),0,999)*60+clamp(Math.floor(+$('#seconds').value),0,59))*1000;
    start.textContent = 'Start';
    $('#timer-state').textContent = 'Keep this tab open to see the timer finish.';
    update();
  }
  $('#count-reset').onclick = reset;
  $('#minutes').oninput = $('#seconds').oninput = reset;
  start.onclick = () => {
    if (end) { update(); stop(); return; }
    if (!remaining) reset();
    if (!remaining || !$('#minutes').reportValidity() || !$('#seconds').reportValidity()) {
      $('#timer-state').textContent = 'Set a valid duration of at least one second.';
      return;
    }
    end = Date.now()+remaining;
    start.textContent = 'Pause';
    $('#timer-state').textContent = 'Timer running · You can minimize this window.';
    $('#minutes').disabled = $('#seconds').disabled = true;
    interval = setInterval(update,200);
  };
  function showTime() {
    const ms = elapsed+(since ? performance.now()-since : 0);
    $('#elapsed').textContent = format(Math.floor(ms/1000))+'.'+pad(Math.floor(ms/10)%100);
  }
  function pauseWatch() {
    clearInterval(watchInterval);
    if (since) elapsed += performance.now()-since;
    since = 0;
    watch.textContent = elapsed ? 'Resume' : 'Start';
    showTime();
  }
  watch.onclick = () => {
    if (since) return pauseWatch();
    since = performance.now();
    watch.textContent = 'Pause';
    watchInterval = setInterval(showTime,40);
  };
  $('#lap').onclick = () => {
    if (!since) return;
    const li = document.createElement('li');
    li.textContent = $('#elapsed').textContent;
    $('#laps').append(li);
  };
  $('#watch-reset').onclick = () => {
    pauseWatch(); elapsed = 0;
    watch.textContent = 'Start';
    $('#laps').replaceChildren();
    showTime();
  };
  document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => {
    for (const button of document.querySelectorAll('[data-mode]')) {
      button.setAttribute('aria-pressed',b === button);
      document.getElementById(button.dataset.mode).hidden = b !== button;
    }
  });
})();
