'use strict';

// All preferences and visitor files stay in this browser.
function preference(key, fallback) {
  try { return localStorage.getItem('aarushOS.'+key) ?? fallback; }
  catch { return fallback; }
}
function remember(key,value) {
  try { localStorage.setItem('aarushOS.'+key,value); }
  catch { notify('Settings will last until you leave this page.'); }
}
let toastTimeout;
function notify(message, action) {
  const toast = $('#toast');
  clearTimeout(toastTimeout);
  toast.textContent = message;
  toast.hidden = false;
  toast.onclick = () => {
    toast.hidden = true;
    action?.();
  };
  toastTimeout = setTimeout(()=>toast.hidden = true,5500);
}

const wallpapers = {bloom:'Bloom',aurora:'Aurora',meadow:'Meadow'};
function applyWallpaper(id) {
  if (!Object.hasOwn(wallpapers,id)) id = 'bloom';
  document.body.style.setProperty('--wallpaper','url("'+new URL('files/'+id+'.webp',document.baseURI).href+'")');
  for (const item of $('#backgrounds').children) item.setAttribute('aria-pressed',item.dataset.wall === id);
}
for (const [id,label] of Object.entries(wallpapers)) {
  const button = document.createElement('button');
  button.dataset.wall = id;
  button.innerHTML = `<img src="files/${id}.webp" loading="lazy" alt="">${label}`;
  button.onclick = () => {
    applyWallpaper(id);
    remember('wallpaper',id);
  };
  $('#backgrounds').append(button);
}
applyWallpaper(preference('wallpaper','bloom'));

const themePicker = $('#theme');
themePicker.value = themeMode;
themePicker.onchange = () => {
  themeMode = themePicker.value;
  applyTheme();
  remember('dark', {system:'system',light:'0',dark:'1'}[themeMode]);
};

const preferences = {
  military: tick,
  icons(value) {
    $('#shortcuts').hidden = !value;
    $('#context-icons').textContent = value ? 'Hide desktop shortcuts' : 'Show desktop shortcuts';
    fitDesktop();
  },
  motion: value => document.body.classList.toggle('still',value)
};
for (const [id,apply] of Object.entries(preferences)) {
  const box = document.getElementById(id);
  box.checked = preference(id,id === 'icons' ? '1' : '0') === '1';
  apply(box.checked);
  box.onchange = () => {
    apply(box.checked);
    remember(id,box.checked ? '1' : '0');
  };
}

// Only override the context menu on unused desktop space.
desktop.addEventListener('contextmenu',e => {
  if (!e.target.matches('#desktop,#home,#shortcuts')) return;
  e.preventDefault();
  closePopup();
  showPopup('context');
  popup.style.left = clamp(e.clientX,6,desktop.clientWidth-popup.offsetWidth-6)+'px';
  popup.style.top = clamp(e.clientY,6,desktop.clientHeight-popup.offsetHeight-6)+'px';
});
$('#context-icons').onclick = () => {
  $('#icons').click();
  closePopup();
};
function renderOverview() {
  const panel = $('#overview');
  const running = [...order].reverse().concat(windows.filter(win => win.hidden && win.dataset.running));
  panel.innerHTML = '<h2>Task View</h2>';
  if (!running.length) panel.insertAdjacentHTML('beforeend','<p>No apps open.</p>');
  for (const win of running) {
    const row = document.createElement('div');
    row.className = 'task-row';
    row.innerHTML = `<button data-open="${win.id}">${icon(win.id)}<span>${apps[win.id]}<small>${win.hidden ? 'Minimized' : win === order.at(-1) ? 'Active' : 'Open'}</small></span></button>
      <button data-side="left" title="Snap left" aria-label="Snap ${apps[win.id]} left">◧</button>
      <button data-side="right" title="Snap right" aria-label="Snap ${apps[win.id]} right">◨</button>
      <button title="Close" aria-label="Close ${apps[win.id]}" class="stop-task">${symbol('close')}</button>`;
    row.querySelector('.stop-task').onclick = () => {
      hideWindow(win,true);
      renderOverview();
      panel.focus({preventScroll:true});
    };
    row.querySelectorAll('[data-side]').forEach(b => b.onclick = () => {
      activate(win);
      snapWindow(win,b.dataset.side);
      renderOverview();
      panel.focus({preventScroll:true});
    });
    panel.append(row);
  }
  panel.insertAdjacentHTML('beforeend','<div class="toolbar"><button class="btn" id="overview-desktop">Show desktop</button><button class="btn primary" id="overview-done">Done</button></div>');
  $('#overview-desktop').onclick = () => {
    closePopup();
    if (order.length) $('#show-desktop').click();
  };
  $('#overview-done').onclick = () => closePopup(true);
}
window.addEventListener('resize',() => {
  if (popup?.id === 'context') closePopup();
});
const saver = $('#sleep');
function updateSaver() {
  const now = new Date();
  $('#wake time').textContent = now.toLocaleTimeString($('#military').checked ? 'en-GB' : 'en-US',{hour:'numeric',minute:'2-digit'});
  $('#wake span').textContent = now.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
}
let saverTimer;
document.querySelectorAll('[data-sleep]').forEach(button => button.onclick = () => {
  closePopup();
  prism.pause();
  updateSaver();
  saver.showModal();
  saverTimer = setInterval(updateSaver,1000);
});
$('#wake').onclick = () => saver.close();
saver.onkeydown = e => {
  if (e.key === 'Tab' || e.repeat) return;
  e.preventDefault();
  e.stopPropagation();
  saver.close();
};
saver.onclose = () => clearInterval(saverTimer);
