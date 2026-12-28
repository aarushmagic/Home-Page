'use strict';

const $ = selector => document.querySelector(selector);
const desktop = $('#desktop');
const projects = [
  {id:'lamp', name:'Linked Lamp', group:'Hardware', icon:'💡', tags:'ESP32 · C++ · MQTT', url:'https://www.linkedlamp.com/', text:'Touch one lamp and its partner lights up across the world. I designed the circuit boards, firmware, and a web app for custom colors.'},
  {id:'bambu', name:'BambuControl', group:'Hardware', icon:'🖨️', tags:'Python · MQTT · Google Apps Script', url:'https://github.com/aarushmagic/BambuControl', text:'A system for shared 3D printers at Georgia Tech. It checks each print against training records and stops unauthorized jobs.'},
  {id:'sundial', name:'Sundial Maker', group:'Software', icon:'☀️', tags:'3D printing · Geolocation', url:'https://sundial.aarushmagic.com/make/two/', text:'Generate a 3D-printable sundial with angles calculated for your location.'},
  {id:'font', name:'Font Maker', group:'Software', icon:'✍️', tags:'Typography · Vector graphics', url:'https://fonts.aarushmagic.com/', text:'Turn samples of your handwriting into a font you can install and type with.'},
  {id:'rsa', name:'RSA Encryption', group:'Software', icon:'🔐', tags:'Cryptography · Visualization', url:'https://rsa.aarushmagic.com/preview/', text:'An interactive demonstration of public and private keys and the process of encrypting a message.'},
  {id:'perform', name:'Aarush Magic', group:'Creative', icon:'🎩', tags:'Performance · Sleight of hand', url:'https://www.aarushmagic.com/', text:'My other stage, with illusions, close-up magic, and live performances.'},
  {id:'photos', name:'Photo Carousel', group:'Creative', icon:'📷', tags:'Photography · Gallery', url:'https://photos.aarushmagic.com/', text:'Browse a collection of my photography in a full-screen carousel.'}
];
const apps = {
  welcome:'Welcome', projects:'Projects', resume:'Resume', experience:'Experience',
  github:'GitHub', linkedin:'LinkedIn', contact:'Contact',
  terminal:'Terminal', magic:'Magic Studio', games:'Arcade', edge:'Browser',
  files:'Files',notes:'Notepad',paint:'Paint',calculator:'Calculator',timers:'Clock',settings:'Settings'
};
const links = {
  github: $('#welcome footer a').href, linkedin: $('#welcome footer a:nth-child(2)').href,
  mail: 'mailto:alanjharia@gmail.com',
  ...Object.fromEntries(projects.map(p => [p.id, p.url]))
};
const paths = {
  minimize:'M5 12h14', maximize:'M5 5h14v14H5Z', close:'M5 5l14 14M19 5 5 19',
  restore:'M5 9h10v10H5ZM9 9V5h10v10h-4',
  file:'M6 2h8l5 5v15H5V2Zm7 0v6h6M9 12h6m-6 4h6',
  external:'M6 18 18 6M7 6h11v11', arrow:'M3 12h17m-7-7 7 7-7 7',
  download:'M12 2v13m-5-5 5 5 5-5M4 17v4h16v-4',
  search:'M17 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15.5 15.5l6 6',
  pin:'M12 22s8-8 8-13a8 8 0 1 0-16 0c0 5 8 13 8 13Zm3-13a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  wifi:'M2 8q10-9 20 0M5 12q7-6.5 14 0M8 16q4-4 8 0M11.5 19h1',
  battery:'M2 6h18v12H2Zm21 4v4M5 9v6m3-6v6m3-6v6m3-6v6m3-6v6',
  bell:'M9 20q3 4 6 0M3 17c6-6 0-13 9-14 9 1 3 8 9 14Z'
};
const symbol = key => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[key]}"/></svg>`;
function icon(id) {
  const file = id === 'welcome' ? 'home' : id;
  const extension = ['edge','games','magic'].includes(id) ? 'svg' : 'webp';
  return `<img src="files/icons/${file}.${extension}" alt="">`;
}
const shortcut = id => `<button data-open="${id}">${icon(id)}<span>${apps[id]}</span></button>`;
document.querySelectorAll('[data-icon]').forEach(el => el.outerHTML = symbol(el.dataset.icon));
const shortcuts = ['welcome','projects','resume','experience','github','linkedin','contact','terminal','files','notes','paint'];
$('#shortcuts').innerHTML = shortcuts.map(shortcut).join('');

// A minimized window leaves the stacking order but stays on the taskbar.
const windows = [...document.querySelectorAll('.window')];
const pinned = ['welcome','projects','files','edge','notes','paint','terminal','magic','games','settings'];
const order = [];
const tasks = $('#tasks');
let previous = [];
function addTask(id) {
  if (tasks.querySelector('[data-task="'+id+'"]')) return;
  tasks.lastElementChild.insertAdjacentHTML('beforebegin', `<button data-task="${id}" title="${apps[id]}" aria-label="${apps[id]}">${icon(id)}</button>`);
}
pinned.forEach(addTask);
function syncTasks() {
  for (const task of tasks.querySelectorAll('[data-task]')) {
    const id = task.dataset.task;
    const win = document.getElementById(id);
    if (!pinned.includes(id) && !win.dataset.running) {
      task.remove();
      continue;
    }
    task.classList.toggle('running', !!win.dataset.running);
    task.setAttribute('aria-pressed', win === order.at(-1));
  }
  windows.forEach(win => {
    win.style.zIndex = order.indexOf(win) + 2;
    win.querySelector('.content').inert = win !== order.at(-1);
    win.querySelectorAll('header button').forEach(b => b.tabIndex = win === order.at(-1) ? 0 : -1);
    win.classList.toggle('front', win === order.at(-1));
  });
  fitTasks();
}
function fitTasks() {
  $('#taskbar').style.setProperty('--tray', ($('#tray').offsetWidth + 4)+'px');
  const buttons = [...tasks.querySelectorAll('[data-task]')];
  const gap = parseFloat(getComputedStyle(tasks).gap);
  const size = $('#dock button').offsetWidth + gap;
  tasks.style.width = (size*buttons.length - gap + 6)+'px';
  const slots = Math.max(1, Math.floor((tasks.clientWidth - 6 + gap)/size));
  const extra = buttons.length > slots;
  const priority = b => b.getAttribute('aria-pressed') === 'true' ? 2 : Number(b.classList.contains('running'));
  buttons.sort((a,b) => priority(b)-priority(a));
  buttons.forEach((button,i) => button.hidden = i >= (extra ? slots-1 : slots));
  tasks.lastElementChild.hidden = !extra;
  $('#overflow').innerHTML = buttons.filter(b => b.hidden).map(b => shortcut(b.dataset.task)).join('');
}
function unstack(win) {
  const index = order.indexOf(win);
  if (index !== -1) order.splice(index, 1);
}
function activate(win, focus = true) {
  unstack(win);
  order.push(win);
  win.hidden = false;
  win.dataset.running = 'true';
  addTask(win.id);
  syncTasks();
  keepVisible(win);
  if (win.id === 'welcome' && mobile.matches) $('#home').scrollTop = 0;
  if (focus) (win.id === 'terminal' ? $('#terminal-input') : win).focus({preventScroll:true});
}
function hideWindow(win, close = false) {
  unstack(win);
  win.hidden = true;
  if (close) {
    delete win.dataset.running;
    win.removeAttribute('style');
    maximize(win, false);
    win.querySelector('.content').scrollTop = 0;
    if (win.id === 'terminal') terminal.reset();
    if (win.id === 'games' || win.id === 'magic') resetCollection(win);
    if (win.id === 'edge') browser.reset();
    if (win.id === 'projects') filterProjects('All');
  }
  syncTasks();
  const next = order.at(-1);
  (next?.id === 'terminal' ? $('#terminal-input') : next || $('#dock button')).focus({preventScroll:true});
}
function launch(id) {
  closePopup();
  const project = projects.find(p => p.id === id);
  if (project) {
    activate($('#edge'));
    browser.visit(project.url);
    return;
  }
  if (Object.hasOwn(activities,id)) {
    const win = document.getElementById(id).closest('.window');
    activate(win);
    selectView(win,id);
    return;
  }
  if (Object.hasOwn(links,id)) {
    if (id === 'mail') location.href = links.mail;
    else window.open(links[id], '_blank','noopener,noreferrer');
    return;
  }
  const win = document.getElementById(id);
  if (!windows.includes(win)) return;
  if (id === 'edge') browser.open();

  if (id === 'resume') {
    const preview = $('#resume iframe');
    const useSummary = navigator.pdfViewerEnabled === false || matchMedia('(max-width:700px), (pointer:coarse)').matches;
    preview.hidden = useSummary;
    $('#resume-summary').hidden = !useSummary;
    if (!useSummary && !preview.src) preview.src = 'files/resume.pdf#navpanes=0&view=FitH';
  }
  activate(win);
  win.dispatchEvent(new Event('appopen'));
}
function maximize(win, enabled = !win.classList.contains('max')) {
  delete win.dataset.snap;
  win.classList.toggle('max',enabled);
  const btn = win.querySelector('.maximize');
  btn.title = enabled ? 'Restore' : 'Maximize';
  btn.setAttribute('aria-label',btn.title);
  btn.innerHTML = symbol(enabled ? 'restore' : 'maximize');
  keepVisible(win);
}

const clamp = (n,min,max) => Math.max(min, Math.min(max,n));
const mobile = matchMedia('(max-width: 760px), (max-height: 440px)');
function keepVisible(win) {
  if (!win.style.left || win.hidden || win.classList.contains('max') || mobile.matches) return;
  win.style.left = clamp(parseFloat(win.style.left),0,desktop.clientWidth-win.offsetWidth)+'px';
  win.style.top = clamp(parseFloat(win.style.top),0,desktop.clientHeight-win.offsetHeight)+'px';
}
function fitDesktop() {
  const last = $('#shortcuts').lastElementChild;
  desktop.style.setProperty('--gutter', (last.offsetLeft + last.offsetWidth + 20)+'px');
  windows.forEach(keepVisible);
  fitTasks();
}
new ResizeObserver(fitDesktop).observe(desktop);
new ResizeObserver(fitTasks).observe($('#tray'));
fitDesktop();

function moveOrResize(event,win,edge) {
  if (event.button || mobile.matches || win.classList.contains('max') || event.target.closest('button')) return;
  const target = event.currentTarget;
  target.setPointerCapture(event.pointerId);
  const {left,top,width,height} = win.getBoundingClientRect();
  const right = left + width, bottom = top + height;
  const preview = $('#snap-preview');
  let side;
  target.onpointermove = e => {
    const dx = e.clientX - event.clientX, dy = e.clientY - event.clientY;
    const w = desktop.clientWidth, h = desktop.clientHeight;
    if (win.dataset.snap) {
      delete win.dataset.snap;
      win.style.width = width+'px';
      win.style.height = height+'px';
    }
    if (!edge) {
      side = e.clientY <= 9 ? 'full' : e.clientX <= 12 ? 'left' : e.clientX >= w-12 ? 'right' : '';
      preview.hidden = !side;
      preview.dataset.side = side;
    }
    const x = edge.includes('w') ? clamp(left+dx,0,right-350) : left;
    const y = edge.includes('n') ? clamp(top+dy,0,bottom-220) : top;
    win.style.translate = 'none';
    win.style.left = (edge ? x : clamp(left+dx,0,w-width))+'px';
    win.style.top = (edge ? y : clamp(top+dy,0,h-height))+'px';
    if (edge) {
      win.style.width = (edge.includes('e') ? clamp(width+dx,350,w-left) : right-x)+'px';
      win.style.height = (edge.includes('s') ? clamp(height+dy,220,h-top) : bottom-y)+'px';
    }
  };
  target.onpointerup = () => { if (side) snapWindow(win,side); };
  target.onlostpointercapture = () => {
    preview.hidden = true;
    target.onpointermove = target.onpointerup = null;
  };
}

function snapWindow(win,side) {
  if (mobile.matches) return;
  maximize(win,side === 'full');
  if (side !== 'full') win.dataset.snap = side;
}

for (const win of windows) {
  const title = win.id === 'welcome' ? 'Welcome to AarushOS' : apps[win.id];
  win.tabIndex = -1;
  win.setAttribute('role','dialog');
  win.setAttribute('aria-label', title);
  win.insertAdjacentHTML('afterbegin', `<header>${icon(win.id)}<span>${title}</span>
    <button class="minimize" title="Minimize" aria-label="Minimize">${symbol('minimize')}</button>
    <button class="maximize" title="Maximize" aria-label="Maximize">${symbol('maximize')}</button>
    <button class="close" title="Close" aria-label="Close">${symbol('close')}</button></header>`);
  const header = win.querySelector('header');
  header.querySelector('.minimize').onclick = () => hideWindow(win);
  header.querySelector('.maximize').onclick = () => maximize(win);
  header.querySelector('.close').onclick = () => hideWindow(win,true);
  header.ondblclick = e => { if (!e.target.closest('button')) maximize(win); };
  header.onpointerdown = e => moveOrResize(e,win,'');
  for (const edge of ['n','s','e','w','ne','nw','se','sw']) {
    const handle = document.createElement('div');
    handle.className = 'handle '+edge;
    handle.style.cursor = edge+'-resize';
    handle.onpointerdown = e => moveOrResize(e,win,edge);
    win.append(handle);
  }
}
// Capture presses on the visible parts of inactive windows before their content reacts.
desktop.addEventListener('pointerdown', e => {
  const win = e.target.closest('.window');
  if (win && win !== order.at(-1)) activate(win,false);
});
tasks.onclick = e => {
  const id = e.target.closest('button')?.dataset.task;
  if (!id) return;
  if (order.at(-1)?.id === id) hideWindow(order.at(-1));
  else launch(id);
};
$('#show-desktop').onclick = () => {
  if (order.length) {
    previous = [...order];
    previous.forEach(w => hideWindow(w));
  } else {
    previous.filter(w => w.dataset.running).forEach(w => activate(w));
    if (!order.length) launch('welcome');
  }
};
document.addEventListener('click', e => {
  const opener = e.target.closest('[data-open]');
  if (!opener || (opener.tagName === 'A' && (e.ctrlKey || e.metaKey || e.shiftKey))) return;
  e.preventDefault();
  launch(opener.dataset.open);
});

// Portfolio contents
function filterProjects(group) {
  for (const button of $('#filters').children) button.setAttribute('aria-pressed',button.textContent === group);
  $('#project-list').innerHTML = projects.filter(p => group === 'All' || group === p.group).map(p =>
    `<a class="project" href="${p.url}" data-open="${p.id}">
      <div class="project-art"><img loading="lazy" src="files/art/${p.id}.webp" alt=""></div>
      <h3>${p.name}${symbol('arrow')}</h3><p>${p.text}</p>
      <small>${p.tags.split(' · ').map(t=>'<span>'+t+'</span>').join('')}</small></a>`).join('');
}
for (const group of ['All', ...new Set(projects.map(p => p.group))]) {
  const item = document.createElement('button');
  item.textContent = group;
  item.onclick = () => filterProjects(group);
  $('#filters').append(item);
}
filterProjects('All');
const jobs = [
  ['AI','Celery · Qdrant · PostgreSQL'],['CS','Risk communication · Security'],
  ['3D','540+ prints · 1,000+ users'],['∑','225+ hours · 25+ students'],
  ['♠','30+ founding members'],['⚡','Electronics · PCB design']
];
document.querySelectorAll('.timeline article').forEach((article,i) => {
  const [badge,detail] = jobs[i];
  article.dataset.badge = badge;
  const summary = document.createElement('summary');
  summary.append(article.querySelector('h3'));
  if (article.querySelector('small')) summary.append(article.querySelector('small'));
  const details = document.createElement('details');
  details.open = i === 0;
  details.append(summary,...article.childNodes);
  details.insertAdjacentHTML('beforeend',`<div class="skill">${detail}</div>`);
  article.append(details);
});
$('#copy').onclick = async e => {
  const email = $('.email a');
  try {
    await navigator.clipboard.writeText(email.textContent);
    $('#copy').textContent = 'Copied!';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(email);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    $('#copy').textContent = 'Select & copy';
  }
  setTimeout(() => $('#copy').textContent = 'Copy',2400);
};

// Start, search and system tray
let popup;
let popupButton;
const query = $('#query');
function closePopup(returnFocus = false) {
  if (!popup) return;
  popup.hidden = true;
  popupButton?.setAttribute('aria-expanded','false');
  if (returnFocus) popupButton?.focus();
  popup = null;
}
function showPopup(id) {
  const same = popup?.id === id;
  closePopup();
  if (same) return;
  popup = document.getElementById(id);
  popupButton = $('[data-panel="'+id+'"]');
  popupButton?.setAttribute('aria-expanded','true');
  popup.hidden = false;
  popup.tabIndex = -1;
  popup.focus({preventScroll:true});
  if (id === 'start') {
    query.value = '';
    search();
    if (!mobile.matches) query.focus();
  }
  if (id === 'calendar') { calendarMonth = new Date(); calendar(); }
  if (id === 'updates') updates();
  if (id === 'overview') renderOverview();
}
document.querySelectorAll('[data-panel]').forEach(b => {
  b.setAttribute('aria-expanded','false');
  b.onclick = () => showPopup(b.dataset.panel);
});
document.addEventListener('pointerdown', e => {
  if (!e.target.closest('.popup, [data-panel], #search')) closePopup();
});
function focusSearch() {
  if (popup?.id !== 'start') showPopup('start');
  query.focus();
}
$('#search').onclick = focusSearch;
const keywords = {
  welcome:'about me home aarush', experience:'work intern jobs education teaching skills',
  resume:'cv pdf download', contact:'email mail alanjharia@gmail.com', games:'games play',
  magic:'tricks magician',terminal:'cmd powershell command prompt',edge:'edge browser internet bing web search',
  files:'explorer recycle bin trash library pictures documents',notes:'notes text editor write',
  paint:'sketch drawing canvas',timers:'timer countdown stopwatch alarm',
  settings:'preferences theme dark light wallpaper background personalize sleep'
};
const activities = {
  meadow:['Meadow Sweeper','minesweeper mines flags'],
  prism:['Prism Break','breakout bricks paddle'],
  pairs:['Icon Pairs','memory match'],
  trick:['Pick a card','cards deck'],
  numbers:['Mind reader','number trick numbers'],
  symbols:['Crystal ball','symbols prediction']
};
function search() {
  const q = query.value.trim().toLowerCase();
  const results = $('#results');
  const match = s => q.split(/\s+/).every(word => s.toLowerCase().includes(word));
  const ids = Object.keys(apps).filter(id => match(apps[id]+' '+(keywords[id] || '')));
  const work = projects.filter(p => match([p.name,p.text,p.tags,p.group].join(' ')));
  const play = Object.entries(activities).filter(([id,[name,hints]]) =>
    q && match(name+' '+hints+' '+(document.getElementById(id).closest('#games') ? 'games arcade' : 'magic tricks')));
  results.innerHTML = (ids.length ? `<h3>Apps</h3><div class="app-grid">${ids.map(shortcut).join('')}</div>` : '')
    + (play.length ? '<h3>Games and magic</h3>'+play.map(([id,[name]]) => `<button data-open="${id}">${name}${symbol('arrow')}</button>`).join('') : '')
    + (work.length ? '<h3>Projects</h3>'+work.map(p => `<button data-open="${p.id}">${p.icon} &nbsp; ${p.name}${symbol('arrow')}</button>`).join('') : '');
  if (!results.children.length) results.textContent = 'No matches. Try “resume” or “hardware”.';
  if (q) results.dispatchEvent(new CustomEvent('filesearch',{detail:q}));
  results.scrollTop = 0;
}
query.oninput = search;
query.onkeydown = event => {
  if (event.key === 'Enter' && query.value.trim()) {
    event.preventDefault();
    $('#results button')?.click();
  }
  if (event.key === 'ArrowDown') $('#results button')?.focus();
};
document.addEventListener('keydown', e => {
  if ($('#sleep').open) return;
  if (popup && e.key === 'Tab') {
    const stops = [...popup.querySelectorAll('input, button:not(:disabled), a[href]')].filter(el => el.offsetWidth);
    const boundary = e.shiftKey ? stops[0] : stops.at(-1);
    if (!stops.length || document.activeElement === boundary || (document.activeElement === popup && e.shiftKey)) {
      e.preventDefault();
      if (!stops.length) closePopup(true);
      else (e.shiftKey ? stops.at(-1) : stops[0]).focus();
    }
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    focusSearch();
  }
  if (e.key === 'Escape') {
    if (popup) closePopup(true);
    else if (order.length) hideWindow(order.at(-1));
  }
});
$('#wallpaper').onclick = () => launch('settings');
async function fullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { $('#full').textContent = 'Unavailable'; }
}
$('#full').hidden = !document.fullscreenEnabled;
$('#full').onclick = fullscreen;
document.onfullscreenchange = () => $('#full').textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen';

let calendarMonth = new Date();
function calendar() {
  const today = new Date();
  const y = calendarMonth.getFullYear(), m = calendarMonth.getMonth();
  const current = y === today.getFullYear() && m === today.getMonth();
  const offset = new Date(y,m,1).getDay();
  const length = new Date(y,m+1,0).getDate();
  $('#calendar').innerHTML = `<div class="month"><h3 aria-live="polite">${calendarMonth.toLocaleDateString('en-US',{month:'long',year:'numeric'})}</h3>
    <button aria-label="Previous month" data-step="-1">‹</button><button data-step="0">Today</button><button aria-label="Next month" data-step="1">›</button></div>
    <div class="days">${['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => '<b>'+d+'</b>').join('')}
    ${'<span></span>'.repeat(offset)}${Array.from({length},(_,i) => `<span class="${current && i+1 === today.getDate() ? 'today' : ''}">${i+1}</span>`).join('')}</div>`;
}
$('#calendar').onclick = e => {
  const step = e.target.dataset.step;
  if (step === undefined) return;
  calendarMonth = +step ? new Date(calendarMonth.getFullYear(),calendarMonth.getMonth()+Number(step),1) : new Date();
  calendar();
  $('#calendar [data-step="'+step+'"]').focus();
};
function tick() {
  const now = new Date();
  const changed = $('#clock').title !== now.toDateString();
  $('#clock time').textContent = now.toLocaleTimeString($('#military').checked ? 'en-GB' : 'en-US',{hour:'numeric',minute:'2-digit'});
  $('#clock span').textContent = now.toLocaleDateString('en-US');
  $('#clock').title = now.toDateString();
  if (changed && popup?.id === 'calendar') calendar();
}
tick();
setInterval(tick,10000);
async function updates() {
  const list = $('#commits');
  if (list.childElementCount) return;
  list.textContent = 'Checking for updates…';
  try {
    const response = await fetch('https://api.github.com/repos/aarushmagic/Home-Page/commits?per_page=5',{signal:AbortSignal.timeout(8000)});
    if (!response.ok) throw Error();
    const data = await response.json();
    list.replaceChildren();
    for (const {commit} of data) {
      const p = document.createElement('p');
      p.textContent = new Date(commit.author.date).toLocaleDateString()+' · '+commit.message.split('\n')[0];
      list.append(p);
    }
  } catch { list.textContent = 'Couldn’t load updates. Check GitHub for the latest changes.'; }
}
const terminal = setupTerminal({launch, fullscreen, apps, links, projects, hide:()=>hideWindow($('#terminal'),true)});
activate($('#welcome'),false);
