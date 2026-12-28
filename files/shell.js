'use strict';

// Build a case-insensitive drive from the portfolio and the current Files
// collection. Folder names are persisted separately from document contents.
let sessionFolders;
function createDrive(base) {
  const root = {name:'C:',children:new Map(),path:'C:'};
  const fold = name => name.toLowerCase();
  function add(parent,name,data={}) {
    const node = {parent,name,path:parent.path+'\\'+name,...data};
    parent.children.set(fold(name),node);
    return node;
  }
  const folder = (parent,name) => add(parent,name,{children:new Map()});
  const home = folder(folder(root,'Users'),'Aarush');
  const docs = folder(home,'Documents');
  const pictures = folder(home,'Pictures');
  const bin = folder(home,'RecycleBin');
  const desktopNode = folder(home,'Desktop');
  for (const id of shortcuts) add(desktopNode,apps[id]+'.lnk',{text:'Shortcut to '+apps[id],app:id});
  function mount(parent,entries) {
    for (const [name,entry] of Object.entries(entries)) {
      if (typeof entry === 'string') add(parent,name,{text:entry});
      else mount(folder(parent,name),entry);
    }
  }
  mount(home,base);
  const dirs = new Set();
  function mountFolder(dir) {
    let node = home;
    for (const part of dir.split('/').filter(Boolean)) {
      const existing = node.children.get(fold(part));
      if (existing && !existing.children) return docs;
      node = existing || folder(node,part);
      // A note restored after its parent was removed recreates that path.
      if (!existing) dirs.add(dirOf(node));
    }
    return node;
  }
  let saved;
  try { saved = sessionFolders || JSON.parse(preference('folders','[]')); } catch {}
  if (Array.isArray(saved)) for (const path of saved) {
    if (typeof path !== 'string') continue;
    mountFolder(path);
  }
  for (const item of library.entries()) {
    const parent = item.deleted ? bin : item.type === 'art' ? pictures : mountFolder(item.dir ?? 'Documents');
    const original = library.title(item).replace(/[\\/:*?"<>|]/g,'_');
    let name = original;
    for (let i=2;parent.children.has(fold(name));i++) name = i+'-'+original;
    add(parent,name,{item,text:item.type === 'note' ? item.data : '[PNG drawing · use start to open in Paint]'});
  }
  function find(cwd,raw='.') {
    let node = cwd;
    let input = raw;
    if (/^c:|^[\\/]/i.test(input)) { node = root; input = input.replace(/^c:/i,''); }
    if (/^~([\\/]|$)/.test(input)) { node = home; input = input.slice(1); }
    for (const part of input.split(/[\\/]+/)) {
      if (!part || part === '.') continue;
      if (part === '..') { node = node.parent || node; continue; }
      if (!node.children) return null;
      node = node.children.get(fold(part)) || [...node.children.values()].find(n => fold(n.name).replaceAll('_','')===fold(part));
      if (!node) return null;
    }
    return node;
  }
  function get(cwd,name) {
    const node = find(cwd,name);
    if (!node) throw Error('Path not found: '+name);
    return node;
  }
  function read(node) {
    if (node.children) throw Error(node.name+' is a directory.');
    return node.text;
  }
  function dirOf(node) { return node.path.slice(home.path.length+1).replaceAll('\\','/'); }
  function writable(node) {
    return !!node?.children && (node === home || node === docs || dirs.has(dirOf(node)));
  }
  function saveFolders() {
    sessionFolders = [...dirs];
    remember('folders',JSON.stringify(sessionFolders));
    document.getElementById('files').dispatchEvent(new Event('folderschange'));
  }
  function target(cwd,path) {
    if (!path) throw Error('Supply a destination name.');
    const i = Math.max(path.lastIndexOf('\\'),path.lastIndexOf('/'));
    const name = path.slice(i+1);
    const parent = i < 0 ? cwd : get(cwd,path.slice(0,i+1));
    if (!writable(parent)) {
      throw Error('Read-only location. Use your home folder or Documents.');
    }
    if (!name.trim() || name.length>100 || /[\\/:*?"<>|]|[. ]$/.test(name) || name!==name.trim()) throw Error('Invalid file name.');
    return {parent,name,existing:parent.children.get(fold(name))};
  }
  function mkdir(cwd,path) {
    const {parent,name,existing} = target(cwd,path);
    if (existing) throw Error('Name already exists.');
    const node = folder(parent,name);
    dirs.add(dirOf(node));
    saveFolders();
    return node;
  }
  function rmdir(cwd,path) {
    const node = get(cwd,path);
    if (!dirs.has(dirOf(node)) || !node.children || node.children.size || node===cwd) throw Error('Only empty user folders outside the current directory can be removed.');
    node.parent.children.delete(fold(node.name));
    dirs.delete(dirOf(node));
    saveFolders();
  }
  function write(cwd,path,data,mode='replace',source=null) {
    const {parent,name,existing} = target(cwd,path);
    if (existing && (mode==='new' || source || existing.item?.type !== 'note')) throw Error('Name in use or read-only: '+name);
    if (mode === 'append' && existing) data = existing.text+data;
    if (data.length > 1000000) throw Error('Maximum document size is 1 million characters.');
    const item = library.write(source?.item || existing?.item,name,dirOf(parent),data);
    if (source) source.parent.children.delete(fold(source.name));
    return add(parent,name,{item,text:data});
  }
  function copy(cwd,from,to,move,rename) {
    const src = get(cwd,from);
    if (src.children || src.item?.deleted || src.item?.type === 'art' || (move && !src.item)) throw Error('Select an editable text file.');
    if (rename) cwd = src.parent;
    if (find(cwd,to)?.children) to += '\\'+src.name;
    write(cwd,to,read(src),'new',move ? src : null);
  }
  function trash(node,restore) {
    if (!node.item || !!node.item.deleted !== restore) throw Error(restore ? 'Select a file in RecycleBin.' : 'Only your own files can be moved to RecycleBin.');
    library.trash(node.item);
  }
  function tree(node,indent='') {
    if (!node.children) return node.name;
    const items = [...node.children.values()];
    return items.map((n,i) => {
      const last = i===items.length-1;
      const nested = n.children?.size ? '\n'+tree(n,indent+(last ? '   ' : '│  ')) : '';
      return indent+(last?'└─ ':'├─ ')+n.name+nested;
    }).join('\n');
  }
  return {home,bin,find,get,read,write,mkdir,rmdir,copy,trash,tree,writable,dirOf};
}

// Quotes group paths and protect operators. Backslashes are path separators.
function tokenize(line) {
  const tokens = [];
  let word = '', quote = '', started = false;
  function flush() {
    if (started) tokens.push({word});
    started = false;
    word = '';
  }
  for (let i=0;i<line.length;i++) {
    const c = line[i];
    if (quote) {
      if (c === quote) quote = '';
      else word += c;
    } else if (c === '"' || c === "'") {
      started = true; quote = c;
    } else if (/\s/.test(c)) flush();
    else if (c === '|' || c === '>') {
      flush();
      const append = c === '>' && line[i+1] === '>';
      if (append) i++;
      tokens.push({op:append ? '>>' : c});
    } else {
      started = true;
      word += c;
    }
  }
  if (quote) throw Error('Unclosed quote.');
  flush();
  return tokens;
}
