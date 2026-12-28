'use strict';

// Keep a history of pages opened from the address bar and project shortcuts.
// The contents of a third-party frame belong to the site inside it.
const browser = (() => {
  const body = $('#browser-body');
  const address = $('#address');
  let history = [''], index = 0;

  function render() {
    const url = history[index];
    const project = projects.find(item => item.url === url);
    $('#edge header span').textContent = project ? project.name+' · Browser' : 'Browser';
    $('#back').disabled = index === 0;
    $('#forward').disabled = index === history.length-1;
    $('#outside').hidden = !url;
    $('#outside').href = url;
    address.value = url;
    body.replaceChildren();
    body.scrollTop = 0;
    if (!url) {
      body.innerHTML = `<div class="browser-start">
        ${icon('edge')}<h2>Search the web</h2>
        <form><input type="search" aria-label="Search Bing" placeholder="Search Bing" required><button class="btn primary">Search</button></form>
        <h3>Project shortcuts</h3><div class="bookmarks">${projects.map(p =>
          `<button data-open="${p.id}"><img src="files/art/${p.id}.webp" alt="">${p.name}</button>`).join('')}</div>
        </div>`;
      body.querySelector('form').onsubmit = event => {
        event.preventDefault();
        navigate(body.querySelector('input').value);
      };
      return;
    }
    if (project && ['bambu','perform'].includes(project.id)) {
      const magic = project.id === 'perform';
      body.innerHTML = `<div class="browser-detail"><img src="files/art/${project.id}.webp" alt="">
        <div><small>${project.tags}</small><h2>${project.name}</h2><p>${project.text}</p>
        <p>${magic ? 'I founded Magicians at Georgia Tech. You can try three of my interactive tricks right here.' :
          'I built BambuControl for the Honors Program makerspace. It checks printer messages against approved users and catches small differences in how people enter their names.'}</p>
        <div class="actions">${magic ? '<button class="btn primary" data-open="magic">Try a trick</button>' : ''}
        <a class="btn${magic ? '' : ' primary'}" href="${url}" target="_blank" rel="noopener noreferrer">${magic ? 'Visit site' : 'GitHub'} ↗</a></div>
        <small>This site opens separately because it blocks embedded views.</small></div></div>`;
      return;
    }
    const frame = document.createElement('iframe');
    frame.title = project?.name || 'Web page';
    frame.referrerPolicy = 'no-referrer';
    frame.sandbox = 'allow-forms allow-scripts allow-popups allow-downloads allow-modals' + (project || new URL(url).hostname === 'www.bing.com' ? ' allow-same-origin' : '');
    if (project?.id === 'sundial') frame.allow = 'geolocation';
    frame.src = url;
    body.append(frame);
    const hint = document.createElement('div');
    hint.className = 'browser-hint';
    hint.innerHTML = 'Page not loading? <a target="_blank" rel="noopener noreferrer">Open in a new tab ↗</a>';
    hint.querySelector('a').href = url;
    body.append(hint);
  }

  function visit(url) {
    if (history[index] !== url) {
      history.splice(++index,history.length,url);
    }
    render();
  }
  function navigate(input) {
    const value = input.trim();
    if (!value) return visit('');
    if (/^(?:https?:\/\/|[\w-]+(?:\.[\w-]+)+\b)/i.test(value) && !/\s/.test(value)) {
      try {
        const target = new URL(value.includes('://') ? value : 'https://'+value);
        if (target.protocol === 'https:' && target.origin !== location.origin && !target.username && !target.password) {
          return visit(target.href);
        }
      } catch { /* Fall through to a text search. */ }
    }
    visit('https://www.bing.com/search?q='+encodeURIComponent(value));
  }
  $('#navigation').onsubmit = e => { e.preventDefault(); navigate(address.value); };
  address.onfocus = () => address.select();
  $('#back').onclick = () => { if (index) { index--; render(); } };
  $('#forward').onclick = () => { if (index < history.length-1) { index++; render(); } };
  $('#browser-home').onclick = () => visit('');
  function reset() {
    history = [''];
    index = 0;
    body.replaceChildren();
    $('#edge header span').textContent = 'Browser';
    address.value = '';
    $('#outside').removeAttribute('href');
  }
  return {visit,navigate,reset,open:()=>{ if (!body.firstChild) render(); }};
})();
