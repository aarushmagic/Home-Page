'use strict';

const library = (() => {
  const prefix = 'aarushOS.file.';
  const files = new Map();
  let persistent = true;
  try {
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(prefix)) continue;
      try {
        const item = JSON.parse(localStorage.getItem(key));
        if (key === prefix+item.id && ['note','art'].includes(item.type) &&
            typeof item.name === 'string' && typeof item.data === 'string' &&
            (item.type === 'note' || item.data.startsWith('data:image/png;base64,'))) {
          files.set(item.id,item);
        }
      } catch { /* Skip an unreadable entry without affecting other documents. */ }
    }
  } catch { persistent = false; }
  const folders = {welcome:'Portfolio',files:'My folders',notes:'All notes',pictures:'Pictures',bin:'Recycle Bin'};
  let folder = 'welcome';
  let directory = '';
  let note, art;
  const title = item => (item.name.trim() || 'Untitled')+(item.type === 'note' ? item.extension ?? '.txt' : '.png');
  function blank(type) {
    return {type,id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),name:'',data:''};
  }
  const unsaved = new Set();
  function storeItem(item) {
    item.modified = Date.now();
    files.set(item.id,item);
    try {
      localStorage.setItem(prefix+item.id,JSON.stringify(item));
      unsaved.delete(item.id);
    } catch {
      unsaved.add(item.id);
    }
    if (!$('#files').hidden) listFiles();
    return unsaved.has(item.id) ? 'Not saved to disk. Download a copy before leaving.' : 'Saved in this browser';
  }
  function download(item) {
    const text = item.type === 'note';
    const link = document.createElement('a');
    link.download = title(item);
    link.href = text ? URL.createObjectURL(new Blob([item.data],{type:'text/plain;charset=utf-8'})) : item.data;
    link.click();
    if (text) setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  }
  function openItem(item) {
    if (!item || item.deleted) return;
    if (item.type === 'note') openNote(item);
    else openDrawing(item);
  }
  function trash(item) {
    item.deleted = !item.deleted;
    if (item.deleted) {
      if (item === note) loadNote(blank('note'));
      if (item === art) loadDrawing(blank('art'));
    }
    const status = storeItem(item);
    notify(unsaved.has(item.id) ? status : item.deleted ? 'Moved to Recycle Bin' : 'Restored '+title(item));
  }
  function remove(item) {
    if (!confirm('Permanently delete '+title(item)+' from this browser?')) return;
    try { localStorage.removeItem(prefix+item.id); }
    catch { if (!unsaved.has(item.id)) return notify('This browser prevented deletion.'); }
    files.delete(item.id);
    unsaved.delete(item.id);
    listFiles();
  }
  function selectFolder(id,dir='') {
    folder = id;
    directory = dir;
    $('#folder-form').hidden = true;
    $('#file-query').value = '';
    $('.listing').scrollTop = 0;
    listFiles();
  }
  for (const [id,label] of Object.entries(folders)) {
    const b = document.createElement('button');
    b.dataset.folder = id;
    b.innerHTML = icon(id)+label;
    b.onclick = () => selectFolder(id);
    $('#folders').append(b);
  }
  function fileRow(item,label) {
    const row = document.createElement('div');
    row.className = 'file-row';
    const file = document.createElement('button');
    file.innerHTML = icon(item.type === 'note' ? 'notes' : 'pictures');
    if (item.type === 'art' && item.data) file.firstChild.src = item.data;
    const name = document.createElement('span');
    name.textContent = label || (item.dir && item.dir !== 'Documents' ? item.dir+' / ' : '')+title(item);
    file.append(name);
    file.title = title(item);
    file.onclick = () => openItem(item);
    file.disabled = !!item.deleted;
    row.append(file);
    function action(label,fn) {
      const button = document.createElement('button');
      button.textContent = label;
      button.onclick = () => fn(item);
      row.append(button);
    }
    if (item.deleted) {
      action('Restore',trash);
      action('Delete forever',remove);
    } else {
      action('Download',download);
      action('Trash',trash);
    }
    return row;
  }
  function currentDirectory(drive) {
    const node = drive.find(drive.home,directory);
    if (drive.writable(node)) return node;
    directory = '';
    return drive.home;
  }
  function listDirectory(list,matches) {
    const drive = terminal.drive();
    const node = currentDirectory(drive);
    $('#folder-up').hidden = !directory;
    $('#folder-name').textContent = 'Aarush'+(directory ? ' / '+directory.split('/').join(' / ') : '');
    for (const child of node.children.values()) {
      if (!drive.writable(child) || !matches(child.name)) continue;
      const row = document.createElement('div');
      row.className = 'file-row';
      const button = document.createElement('button');
      button.innerHTML = icon('files');
      button.append(child.name);
      button.onclick = () => selectFolder('files',drive.dirOf(child));
      row.append(button);
      list.append(row);
    }
    for (const child of node.children.values()) {
      if (child.item && matches(child.name)) list.append(fileRow(child.item,child.name));
    }
  }
  $('#folder-up').onclick = () => selectFolder('files',directory.split('/').slice(0,-1).join('/'));
  const form = $('#folder-form');
  const folderName = form.querySelector('input');
  $('#new-folder').onclick = () => {
    form.hidden = false;
    folderName.value = '';
    folderName.focus();
  };
  form.querySelector('[type=button]').onclick = () => form.hidden = true;
  form.onsubmit = e => {
    e.preventDefault();
    const drive = terminal.drive();
    try {
      if (/[\\/]/.test(folderName.value)) throw Error('Enter a single folder name.');
      const node = drive.mkdir(currentDirectory(drive),folderName.value);
      selectFolder('files',drive.dirOf(node));
    } catch (error) { notify(error.message); }
  };
  $('#files').addEventListener('folderschange',() => {
    if (folder === 'files' && !$('#files').hidden) listFiles();
  });
  function listFiles() {
    const list = $('#file-list');
    const q = $('#file-query').value.trim().toLowerCase();
    const matches = s => s.toLowerCase().includes(q);
    $('#folder-name').textContent = folders[folder];
    $('#new-folder').hidden = folder !== 'files';
    $('#folder-up').hidden = true;
    for (const button of $('#folders').children) button.setAttribute('aria-pressed',button.dataset.folder === folder);
    list.replaceChildren();
    if (folder === 'files') listDirectory(list,matches);
    else if (folder === 'welcome') {
      const ids = ['welcome','resume','experience','projects','contact'];
      for (const id of ids.filter(id => matches(apps[id]))) list.insertAdjacentHTML('beforeend',shortcut(id));
      for (const project of projects.filter(p => matches(p.name))) {
        list.insertAdjacentHTML('beforeend',`<button data-open="${project.id}"><img src="files/art/${project.id}.webp" alt="">${project.name}</button>`);
      }
    } else {
      const entries = [...files.values()].filter(item => matches(title(item)) &&
        (item.deleted ? folder === 'bin' : folder === (item.type === 'note' ? 'notes' : 'pictures')));
      for (const item of entries.sort((a,b)=>b.modified-a.modified)) list.append(fileRow(item));
    }
    const count = list.children.length;
    if (!count) list.textContent = q ? 'No matching files.' : folder === 'bin' ? 'The Recycle Bin is empty.' :
      folder === 'pictures' ? 'Choose + Drawing to create a picture.' : 'Choose + Note to start a document.';
    const info = persistent && !unsaved.size ? 'Visitor files are saved in this browser only.' : 'Storage unavailable or full. Download unsaved files.';
    $('#file-status').textContent = count+' items · '+info;
  }
  $('#file-query').oninput = listFiles;
  $('#files').addEventListener('appopen',listFiles);
  $('#results').addEventListener('filesearch',e => {
    const query = e.detail;
    const matching = [...files.values()].filter(f=>!f.deleted && title(f).toLowerCase().includes(query));
    if (!matching.length) return;
    if (!e.target.children.length) e.target.replaceChildren();
    e.target.insertAdjacentHTML('beforeend','<h3>Local files</h3>');
    for (const item of matching) {
      const b = document.createElement('button');
      b.textContent = title(item);
      b.onclick = () => openItem(item);
      e.target.append(b);
    }
  });

  const name = $('#note-name'), text = $('#note-text');
  function loadNote(item) {
    note = item;
    name.value = item.name;
    text.value = item.data;
    $('#note-status').textContent = unsaved.has(item.id) ? 'Unsaved · Download a copy' : 'Autosave · Files / All notes';
  }
  function openNote(item=blank('note')) {
    loadNote(item);
    launch('notes');
  }
  function saveNote() {
    note.name = name.value;
    note.data = text.value;
    $('#note-status').textContent = text.value.length+' characters · '+storeItem(note);
  }
  name.oninput = text.oninput = saveNote;
  $('#new-note').onclick = () => openNote({...blank('note'),dir:folder === 'files' ? directory : 'Documents'});
  for (const id of ['#note-new','#context-note']) $(id).onclick = () => openNote();
  $('#notes').addEventListener('appopen',()=>text.focus());
  $('#note-export').onclick = () => download(note);
  $('#note-import').onclick = () => $('#note-file').click();
  $('#note-file').onchange = async e => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = '';
    if (file.size > 1000000) return notify('Choose a text file smaller than 1 MB.');
    try {
      const data = await file.text();
      openNote({...blank('note'),name:file.name.replace(/\.txt$/i,''),data});
      saveNote();
    } catch { notify('Could not open this text file.'); }
  };
  loadNote(blank('note'));

  const canvas = $('#paper'), ctx = canvas.getContext('2d',{alpha:false});
  const ink = $('#ink'), eraser = $('#erase');
  let undo = [], redo = [], activePointer = null, previous;
  function white() {
    ctx.fillStyle = 'white';
    ctx.fillRect(0,0,canvas.width,canvas.height);
  }
  function updateTools() {
    $('#undo').disabled = !undo.length;
    $('#redo').disabled = !redo.length;
  }
  function loadDrawing(item) {
    art = item;
    $('#art-name').value = item.name;
    activePointer = null;
    undo = []; redo = [];
    updateTools();
    white();
    $('#art-status').textContent = unsaved.has(art.id) ? 'Unsaved · Download a copy' : 'Autosave · Files / Pictures';
    canvas.inert = false;
    if (item.data) {
      const img = new Image();
      canvas.inert = true;
      img.onload = () => {
        if (art !== item) return;
        ctx.drawImage(img,0,0);
        canvas.inert = false;
      };
      img.onerror = () => { if (art === item) notify('Could not read this drawing.'); };
      img.src = item.data;
    }
  }
  function openDrawing(item=blank('art')) {
    loadDrawing(item);
    launch('paint');
  }
  function saveArt() {
    art.name = $('#art-name').value;
    if (!canvas.inert) art.data = canvas.toDataURL('image/png');
    $('#art-status').textContent = '960 × 600 · '+storeItem(art);
    updateTools();
  }
  const snapshot = () => ctx.getImageData(0,0,canvas.width,canvas.height);
  function rememberCanvas() {
    undo.push(snapshot());
    if (undo.length > 16) undo.shift();
    redo = [];
  }
  function restore(from,to) {
    if (!from.length || activePointer !== null) return;
    to.push(snapshot());
    ctx.putImageData(from.pop(),0,0);
    saveArt();
  }
  $('#undo').onclick = () => restore(undo,redo);
  $('#redo').onclick = () => restore(redo,undo);
  $('#clear-art').onclick = () => { if (!canvas.inert) { rememberCanvas(); white(); saveArt(); } };
  $('#art-name').oninput = () => {
    art.name = $('#art-name').value;
    if (!art.data) saveArt();
    else $('#art-status').textContent = storeItem(art);
  };
  for (const id of ['#art-new','#new-art','#context-art']) $(id).onclick = () => openDrawing();
  $('#art-export').onclick = () => download({...art,data:art.data || canvas.toDataURL()});
  for (const color of ['#111827','#135be1','#08a995','#ffbc13','#f34949','#a340dc']) {
    const b = document.createElement('button');
    b.style.background = color;
    b.setAttribute('aria-label','Use '+color);
    b.onclick = () => { ink.value = color; eraser.setAttribute('aria-pressed','false'); };
    $('#colors').append(b);
  }
  ink.oninput = () => eraser.setAttribute('aria-pressed','false');
  eraser.onclick = () => eraser.setAttribute('aria-pressed',eraser.getAttribute('aria-pressed') !== 'true');
  function draw(e) {
    if (activePointer !== e.pointerId) return;
    const box = canvas.getBoundingClientRect();
    const x = (e.clientX-box.left)*canvas.width/box.width;
    const y = (e.clientY-box.top)*canvas.height/box.height;
    ctx.strokeStyle = eraser.getAttribute('aria-pressed') === 'true' ? 'white' : ink.value;
    ctx.lineWidth = Number($('#weight').value);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(...(previous || [x-.01,y]));
    ctx.lineTo(x,y);
    ctx.stroke();
    previous = [x,y];
  }
  canvas.onpointerdown = e => {
    if (activePointer !== null || e.button !== 0) return;
    rememberCanvas();
    activePointer = e.pointerId;
    canvas.setPointerCapture(e.pointerId);
    previous = null;
    draw(e);
  };
  canvas.onpointermove = draw;
  canvas.onlostpointercapture = e => {
    if (e.pointerId !== activePointer) return;
    activePointer = null;
    saveArt();
  };
  loadDrawing(blank('art'));
  for (const [editor,folderId] of [['#notes','notes'],['#paint','pictures']]) {
    $(editor+' [data-open="files"]').addEventListener('click',()=>selectFolder(folderId));
    $(editor).addEventListener('keydown',e => {
      if (!e.ctrlKey && !e.metaKey) return;
      if (e.key.toLowerCase() === 's') {
        e.preventDefault();
        $(editor === '#notes' ? '#note-export' : '#art-export').click();
      }
      if (editor === '#paint' && e.target.tagName !== 'INPUT' && ['z','y'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        $(e.shiftKey || e.key === 'y' ? '#redo' : '#undo').click();
      }
    });
  }
  // The terminal and the graphical editors operate on the same file records.
  return {
    entries: () => [...files.values()],
    title, trash, openItem, download,
    write(item,filename,dir,data) {
      const target = item || blank('note');
      target.extension = filename.endsWith('.txt') ? '.txt' : '';
      target.name = target.extension ? filename.slice(0,-4) : filename;
      target.data = data;
      target.dir = dir;
      const message = storeItem(target);
      if (target === note) loadNote(target);
      if (unsaved.has(target.id)) notify(message);
      return target;
    },
    browse(node,drive) {
      if (drive.writable(node)) selectFolder('files',drive.dirOf(node));
      else if (node === drive.bin) selectFolder('bin');
      else if (node.parent === drive.home && node.name === 'Pictures') selectFolder('pictures');
      else if (node.parent === drive.home && node.name === 'Projects') return launch(node.name.toLowerCase());
      else selectFolder('welcome');
      launch('files');
    }
  };
})();
