'use strict';

// Each tab owns its history, directory, environment and pending requests.
function setupTerminal(options) {
  const {projects,links} = options;
  const about = 'Aarush Lanjharia • Computer Science at Georgia Tech\nIntelligence and Cybersecurity\nI build connected devices, work with 3D printers and perform sleight-of-hand magic.';
  const skills = 'Python, C/C++, Java, JavaScript, TypeScript, HTML/CSS, SQL\nNumPy, SciPy, Django, ESP32, MQTT, WebSockets, Git, CAD, 3D printing';
  const contact = ['alanjharia@gmail.com',links.github,links.linkedin,links.perform].join('\n');
  const files = {
    Projects:Object.fromEntries(projects.map(p => [p.name.replaceAll(' ','_'),p.name+' • '+p.tags+'\n'+p.text+'\n'+p.url])),
    'Resume.pdf':about+'\nType "start resume" to open the PDF.',
    'About_Me.txt':about, 'Skills.txt':skills, 'Contact.txt':contact
  };
  const sessions = [];
  let current, serial;
  function select(tab) {
    for (const entry of sessions) {
      entry.screen.hidden = entry !== tab;
      entry.switcher.setAttribute('aria-pressed',entry === tab);
      for (const node of [entry.screen,...entry.screen.querySelectorAll('[data-role]')]) {
        if (entry === tab) node.id = 'terminal-'+node.dataset.role;
        else node.removeAttribute('id');
      }
    }
    current = tab;
    if (!$('#terminal').hidden) {
      tab.switcher.scrollIntoView({block:'nearest',inline:'nearest'});
      tab.screen.querySelector('input').focus();
    }
  }
  function close(tab) {
    const index = sessions.indexOf(tab);
    tab.shell.dispose();
    tab.screen.remove();
    tab.row.remove();
    sessions.splice(index,1);
    if (!sessions.length) options.hide();
    else if (current === tab) select(sessions[Math.min(index,sessions.length-1)]);
  }
  function add() {
    const row = document.createElement('div');
    const screen = document.createElement('div');
    const number = ++serial;
    screen.className = 'session';
    screen.dataset.role = 'content';
    screen.innerHTML = '<div data-role="output" role="log"></div><label><span data-role="prompt"></span><input data-role="input" aria-label="Terminal command" autocomplete="off" autocapitalize="off" spellcheck="false"></label>';
    row.innerHTML = '<button>›_ Shell '+number+'</button><button aria-label="Close tab '+number+'">×</button>';
    const tab = {screen,row,switcher:row.firstChild};
    tab.shell = createSession(screen,{...options,files,about,skills,contact,hide:()=>close(tab),newTab:add});
    row.firstChild.onclick = () => select(tab);
    row.lastChild.onclick = () => close(tab);
    $('#sessions').append(row);
    $('#terminal-shell').append(screen);
    sessions.push(tab);
    select(tab);
  }
  function reset() {
    for (const tab of sessions) {
      tab.shell.dispose();
      tab.row.remove();
      tab.screen.remove();
    }
    sessions.length = serial = 0;
    add();
  }
  $('#add-session').onclick = add;
  $('#command-help').onclick = () => {
    current.shell.help();
    current.screen.querySelector('input').focus();
  };
  reset();
  return {reset,drive:()=>createDrive(files)};
}

function createSession(screen,{launch, fullscreen, apps, links, projects, files, about, skills, contact, hide, newTab}) {
  const input = screen.querySelector('input');
  const output = screen.querySelector('[role=log]');
  const prompt = screen.querySelector('span');
  const win = document.getElementById('terminal');
  const aliases = {linkedlamp:'lamp',bambucontrol:'bambu',rsa_encryption:'rsa',sundial_maker:'sundial',
    font_maker:'font',photo_carousel:'photos',aarush_magic:'perform',arcade:'games',clock:'timers',
    email:'mail',image:'photos',minesweeper:'meadow',about:'welcome',bing:'edge',browser:'edge',arcade:'games','resume.pdf':'resume'};
  let buffer = null;
  const history = [];
  const themes = {cmd:['#131623','#e5ecff'],powershell:['#012456','#f2f6ff'],matrix:['#001300','#48ff68'],
    retro:['#20170f','#ffba4d'],cyberpunk:['#180b33','#ff84ea'],light:['#fff','#172138']};
  let path, index, rain, session;
  function print(message,style='') {
    if (buffer) { buffer.push(String(message)); return; }
    const line = document.createElement('div');
    line.className = style;
    line.textContent = message;
    output.append(line);
    screen.scrollTop = screen.scrollHeight;
  }
  function stopRain() {
    clearInterval(rain);
    rain = null;
    screen.querySelector('canvas')?.remove();
  }
  function matrix() {
    if (rain) return stopRain();
    print('Digital rain on. Type matrix or cls to stop.');
    const canvas = document.createElement('canvas');
    screen.append(canvas);
    const ctx = canvas.getContext('2d');
    let drops;
    rain = setInterval(() => {
      if (win.hidden || screen.hidden || document.hidden) return;
      if (!drops || canvas.width !== canvas.clientWidth || canvas.height !== canvas.clientHeight) {
        canvas.width = canvas.clientWidth;
        canvas.height = canvas.clientHeight;
        drops = Array.from({length:Math.ceil(canvas.width/15)},()=>-Math.random()*30);
      }
      ctx.fillStyle = '#0002';
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.font = '15px monospace';
      ctx.fillStyle = '#5bff78';
      drops.forEach((y,i) => {
        ctx.fillText(String.fromCharCode(0x30a0+Math.random()*86),i*15,y*15);
        drops[i] = y*15 > canvas.height && Math.random()<.08 ? 0 : y+1;
      });
    },65);
  }

  function calculate(expression) {
    // Only numbers, arithmetic and named math functions are accepted.
    const tokens = expression.replaceAll('Math.','').match(/\d*\.?\d+|[a-z]+|\*\*|\S/gi) || [];
    const priority = {'+':1,'-':1,'*':2,'/':2,'%':2,'^':3,'**':3};
    let cursor = 0;
    function parse(min) {
      const t = tokens[cursor++];
      let n;
      if (t === '-' || t === '+') n = (t === '-' ? -1 : 1)*parse(3);
      else if (t === 'PI' || t === 'E') n = Math[t];
      else if (t === '(' || ['sqrt','sin','cos','tan','log','abs','exp','round'].includes(t)) {
        if (t !== '(' && tokens[cursor++] !== '(') throw Error();
        n = parse(1);
        if (tokens[cursor++] !== ')') throw Error();
        if (t !== '(') n = Math[t](n);
      } else {
        n = Number(t);
        if (!Number.isFinite(n)) throw Error();
      }
      while (priority[tokens[cursor]] >= min) {
        const op = tokens[cursor++], power = priority[op] === 3;
        const b = parse(priority[op]+(power ? 0 : 1));
        n = op === '+' ? n+b : op === '-' ? n-b : op === '*' ? n*b : op === '/' ? n/b : op === '%' ? n%b : n**b;
      }
      return n;
    }
    const result = parse(1);
    if (cursor !== tokens.length) throw Error();
    return result;
  }

  function webURL(raw) {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : 'https://'+raw);
    if (!['https:','http:'].includes(url.protocol)) throw Error();
    return url.href;
  }
  async function request(args,ping) {
    const current = session;
    const options = {credentials:'omit',method:ping ? 'HEAD' : 'GET',headers:{}};
    let target, save, includeHeaders = false, count = ping ? 4 : 1, timeout = 8000;
    try {
      for (let i=0;i<args.length;i++) {
        const arg = args[i];
        if (arg === '-I') options.method = 'HEAD';
        else if (['-i','-v'].includes(arg)) includeHeaders = true;
        else if (arg === '-X') options.method = args[++i].toUpperCase();
        else if (arg === '-o') save = args[++i];
        else if (arg === '-n' && ping) count = Math.max(1,Math.min(10,+args[++i] || 4));
        else if (arg === '-w') timeout = Math.max(500,Math.min(15000,+args[++i] || 8000));
        else if (arg === '-H') {
          const h = args[++i], at = h.indexOf(':');
          options.headers[h.slice(0,at)] = h.slice(at+1).trim();
        } else if (arg === '-d') {
          options.body = args[++i];
          if (options.method === 'GET') options.method = 'POST';
        } else if (!arg.startsWith('-')) target = arg;
      }
      if (!target) return print(ping ? 'ping [-n count] [-w timeout] host' : 'curl [-I] [-i] [-X method] [-H header] [-d data] [-o file] url');
      const url = webURL(target), dir = cwd.path;
      if (ping) { options.mode = 'no-cors'; options.cache = 'no-store'; }
      for (let i=0;i<count;i++) {
        const start = performance.now();
        const res = await fetch(url,{...options,signal:AbortSignal.any([current.signal,AbortSignal.timeout(timeout)])});
        if (ping) print('HTTP round trip • '+Math.round(performance.now()-start)+' ms');
        else {
          if (includeHeaders || options.method === 'HEAD') print('HTTP '+res.status+'\n'+[...res.headers].map(h=>h.join(': ')).join('\n'));
          if (options.method !== 'HEAD') {
            const body = await res.text();
            if (save) {
              const currentDrive = createDrive(files);
              currentDrive.write(currentDrive.get(currentDrive.home,dir),save,body,'new');
              print('Saved '+save);
            } else print(body.slice(0,4000)+(body.length > 4000 ? '\n[truncated]' : ''));
          }
        }
      }
    } catch { if (!current.signal.aborted) print('Request failed or blocked by the browser.'); }
  }

  const cwdStack = [], environment = new Map([
    ['USERNAME','Aarush'], ['USERPROFILE','C:\\Users\\Aarush'], ['OS','AarushOS'], ['COMPUTERNAME','AARUSH-DESKTOP']
  ]);
  const names = {
    '?':'help',man:'help',ls:'dir',gci:'dir','get-childitem':'dir',chdir:'cd','set-location':'cd',
    cat:'type',view:'type',md:'mkdir',rd:'rmdir',cp:'copy',mv:'move',rename:'ren',rm:'del',erase:'del',
    grep:'findstr',find:'findstr',ps:'tasklist',kill:'taskkill',env:'set',edit:'notepad',clear:'cls',
    explorer:'files',clock:'timers',browser:'edge',arcade:'games',reboot:'restart',theme:'color'
  };
  const sections = {
    'Portfolio':'whoami skills projects contact resume',
    'Navigation':'dir tree cd pwd pushd popd stat',
    'Files':'type mkdir rmdir touch copy move ren del restore notepad download',
    'Text':'echo findstr sort uniq head tail wc set',
    'Desktop':'apps start open openurl files paint clock browser arcade settings calculator tasklist taskkill snap wallpaper sleep fullscreen',
    'System':'hostname systeminfo neofetch ver uptime ipconfig date time calc ping curl',
    'Terminal':'help history color matrix tab cls exit restart'
  };
  const commands = [...new Set([...Object.values(sections).join(' ').split(' '),...Object.keys(names),'neofetch','fastfetch','version','about','gl','ifconfig','fetch','wget','eval','quit','shutdown','magic'])];
  const usage = {
    dir:'dir [/b] [/s] [path or *.txt]   /b names only, /s recursive',
    cd:'cd [path]   cd .. goes up, cd ~ goes home. Quote paths with spaces.',
    tree:'tree [path]    Show the folder hierarchy.',
    copy:'copy <file> <destination>    Copy text into a new file.',
    move:'move <file> <destination>    Move your text file.',
    ren:'ren <file> <new name>    Rename a text document.',
    del:'del <file>    Move a visitor file to RecycleBin. No wildcard deletion.',
    restore:'restore <name>    Recover a file from RecycleBin.',
    mkdir:'mkdir <folder>    Create a folder under your home or Documents.',
    rmdir:'rmdir <folder>    Remove an empty folder you created.',
    touch:'touch <file>    Create a blank document.',
    type:'type <file>    Read a file. Example: type Skills.txt | findstr Python',
    notepad:'notepad [file]    Edit a document or create it in this folder.',
    echo:'echo <text>    Use > to write or >> to append to your own text files.',
    set:'set [NAME=value]    Read with echo %NAME%. Set NAME= to clear.',
    findstr:'findstr [/i] <text> [file]    Filter lines, optionally ignoring case.',
    sort:'sort [/r] [file]    Sort lines. Use /r to reverse.',
    uniq:'uniq [file]    Remove duplicate lines.',
    wc:'wc [file]    Count lines, words and characters.',
    head:'head [-n count] [file]    Show the first lines.',
    tail:'tail [-n count] [file]    Show the last lines.',
    start:'start <app, project, file or URL>    Try start games, start lamp or start pairs.',
    files:'explorer [folder]    Use explorer . to browse the current folder in Files.',
    tab:'tab    Start a new shell with its own history, folder and variables.',
    tasklist:'tasklist    Show running AarushOS apps and process IDs.',
    pushd:'pushd <folder>    Save your current location and change folder.',
    popd:'popd    Return to the last folder saved with pushd.',
    stat:'stat [path]    Display the path and details of a file or folder.',
    taskkill:'taskkill <app or PID>    Close a running AarushOS app.',
    snap:'snap left|right|full|restore    Arrange the terminal on desktop.',
    wallpaper:'wallpaper bloom|aurora|meadow    Change the desktop wallpaper.',
    calc:'calc <expression>    Example: calc 2^8 + sqrt(81)',
    history:'history    Use ↑ and ↓ to navigate, or !! to repeat the last command.',
    color:'color cmd|powershell|matrix|retro|cyberpunk|light',
    download:'download <file>    Save a local file to your device.',
    curl:'curl [-I] [-i] [-o file] <url>    Subject to browser permissions.',
    ping:'ping [-n count] host    Measure HTTP response times.'
  };
  const help = Object.entries(sections).map(([name,list])=>name.padEnd(12)+list).join('\n')+
    '\n\nTry: mkdir demo  →  cd demo  →  echo Hello > hello.txt  →  notepad hello.txt\n'+
    '     explorer . opens this folder in Files.\n'+
    '     dir /b | sort     •     type Skills.txt | findstr /i python\n'+
    'Tab completes names. Ctrl+L clears. Ctrl+C cancels. Use help <command> for details.';
  let drive, cwd, draft = '';
  function refreshDrive() {
    drive = createDrive(files);
    cwd = drive.find(drive.home,path) || drive.home;
    if (!cwd.children) cwd = drive.home;
    path = cwd.path;
  }
  function command(parts,stdin) {
    const requested = parts.shift().toLowerCase().replace(/\.exe$/,'');
    const cmd = Object.hasOwn(names,requested) ? names[requested] : requested;
    const arg = parts.join(' '), key = arg.toLowerCase();
    const file = name => drive.get(cwd,name);
    const argsNeeded = n => {
      if (parts.length < n) throw Error(usage[cmd] || 'Missing argument.');
    };
    if (arg === '/?' || arg === '--help' || cmd === 'help') {
      const topic = cmd === 'help' ? key : cmd;
      const canonical = Object.hasOwn(names,topic) ? names[topic] : topic;
      return print(Object.hasOwn(usage,canonical) ? usage[canonical] : help);
    }
    switch (cmd) {
      case 'cls': stopRain(); return output.replaceChildren();
      case 'pwd': case 'gl': case 'get-location': return print(path);
      case 'tree': {
        const node = file(arg || '.');
        return print(node.path+'\n'+drive.tree(node));
      }
      case 'dir': {
        const flags = parts.map(s=>s.toLowerCase());
        const bare = flags.includes('/b') || requested === 'ls';
        const recursive = flags.includes('/s') || flags.includes('-r');
        const input = parts.filter(s=>!/^([/-][bsr])$/i.test(s)).join(' ') || '.';
        const slash = Math.max(input.lastIndexOf('/'),input.lastIndexOf('\\'));
        const glob = /[*?]/.test(input);
        const folder = file(glob ? input.slice(0,slash+1) || '.' : input);
        if (!folder.children) return print(folder.name);
        const mask = glob ? input.slice(slash+1) : '*';
        const pattern = new RegExp('^'+Array.from(mask,c=>c==='*'?'.*':c==='?'?'.':'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0')).join('')+'$','i');
        const lines = [];
        function list(dir) {
          for (const n of dir.children.values()) {
            if (pattern.test(n.name)) {
              const label = recursive ? n.path : n.name;
              const size = n.children ? '<DIR>' : n.item?.type === 'art' ? '<PNG>' : String(new TextEncoder().encode(n.text).length);
              lines.push(bare ? label : size.padStart(9)+'  '+label);
            }
            if (recursive && n.children) list(n);
          }
        }
        list(folder);
        return print((bare ? '' : ' Directory of '+folder.path+'\n\n') + lines.join('\n'));
      }
      case 'cd': case 'pushd': case 'popd': {
        const dest = cmd === 'popd' ? cwdStack.pop() : arg.replace(/^\/d\s+/i,'') || '~';
        if (!dest) throw Error('The directory stack is empty.');
        const next = file(dest);
        if (!next.children) throw Error('Not a directory.');
        if (cmd === 'pushd') cwdStack.push(path);
        path = next.path;
        cwd = next;
        return;
      }
      case 'stat': {
        const node = file(arg || '.');
        return print(node.path+'\n'+(node.children ? node.children.size+' items' :
          node.item ? 'Last modified '+new Date(node.item.modified).toLocaleString() : 'Read-only portfolio file'));
      }
      case 'mkdir': argsNeeded(1); return drive.mkdir(cwd,arg);
      case 'rmdir': argsNeeded(1); return drive.rmdir(cwd,arg);
      case 'touch': argsNeeded(1); if (!drive.find(cwd,arg)) drive.write(cwd,arg,'','new'); return;
      case 'copy': case 'move': case 'ren':
        argsNeeded(2);
        if (parts.length!==2) throw Error('Quote file names containing spaces.');
        drive.copy(cwd,parts[0],parts[1],cmd!=='copy',cmd==='ren');
        return print('1 file '+(cmd==='copy' ? 'copied.' : 'moved.'));
      case 'del': argsNeeded(1); return drive.trash(file(arg),false);
      case 'restore': argsNeeded(1); return drive.trash(drive.get(drive.bin,arg),true);
      case 'notepad': {
        if (!arg) return launch('notes');
        const node = drive.find(cwd,arg) || drive.write(cwd,arg,'','new');
        if (!node.item || node.item.deleted || node.item.type !== 'note') throw Error('Choose an editable text file.');
        return library.openItem(node.item);
      }
      case 'download': {
        argsNeeded(1);
        const node = file(arg);
        if (node.item && !node.item.deleted) return library.download(node.item);
        if (node.name === 'Resume.pdf') return document.querySelector('#resume [download]').click();
        throw Error('Choose one of your files or Resume.pdf.');
      }
      case 'type': argsNeeded(1); return print(drive.read(file(arg)).replace(/\n$/,''));
      case 'findstr': case 'sort': case 'uniq': case 'head': case 'tail': case 'wc': {
        const flag = (...flags) => {
          const i = parts.findIndex(s=>flags.includes(s.toLowerCase()));
          if (i===-1) return false;
          parts.splice(i,1);
          return true;
        };
        const reverse = cmd==='sort' && flag('/r','-r');
        const insensitive = cmd==='findstr' && (flag('/i','-i') || requested==='find');
        if (cmd==='findstr') argsNeeded(1);
        const needle = cmd==='findstr' ? parts.shift() : '';
        let count = 10;
        if (['head','tail'].includes(cmd) && parts[0]==='-n') {
          parts.shift();
          count = Number(parts.shift());
          if (!Number.isInteger(count) || count<0) throw Error('Invalid line count.');
        }
        const text = parts.length ? drive.read(file(parts.join(' '))) : stdin;
        if (text===undefined) throw Error(usage[cmd]);
        let lines = text ? text.replace(/\r?\n$/,'').split(/\r?\n/) : [];
        if (cmd==='findstr') lines = lines.filter(s=>insensitive ? s.toLowerCase().includes(needle.toLowerCase()) : s.includes(needle));
        if (cmd==='sort') { lines.sort((a,b)=>a.localeCompare(b)); if (reverse) lines.reverse(); }
        if (cmd==='uniq') lines = [...new Set(lines)];
        if (cmd==='head') lines = lines.slice(0,count);
        if (cmd==='tail') lines = count ? lines.slice(-count) : [];
        if (cmd==='wc') return print(lines.length+' lines, '+(text.match(/\S+/g)||[]).length+' words, '+text.length+' characters');
        return print(lines.join('\n'));
      }
      case 'set': {
        const at = arg.indexOf('=');
        if (at<0) return print([...environment].filter(([k])=>k.startsWith(arg.toUpperCase())).map(pair=>pair.join('=')).join('\n'));
        const name = arg.slice(0,at).trim().toUpperCase(), value = arg.slice(at+1);
        if (!/^[A-Z_]\w*$/.test(name)) throw Error('Invalid variable name.');
        if (value) environment.set(name,value); else environment.delete(name);
        return;
      }
      case 'hostname': return print('AARUSH-DESKTOP');
      case 'uptime': return print(Math.floor(performance.now()/1000)+' seconds since page load');
      case 'apps': return print(Object.entries(apps).map(([id,name])=>id.padEnd(13)+name).join('\n'));
      case 'tasklist': return print('  PID  STATUS       APP\n'+windows.filter(w=>w.dataset.running).map(w=>
        String(windows.indexOf(w)+100).padStart(5)+'  '+(w.hidden?'Minimized':w.classList.contains('front')?'Active':'Running').padEnd(13)+w.id+'.exe').join('\n'));
      case 'taskkill': {
        const proc = key.replace(/^\/(pid|im)\s+/,'').replace(/\.exe$/,'');
        const task = windows.find((w,i)=>w.dataset.running && (proc===w.id || proc===String(i+100) || proc===apps[w.id].toLowerCase()));
        if (!task) throw Error('AarushOS task not found.');
        if (task===win) return hideWindow(win,true);
        hideWindow(task,true);
        return print('Closed '+apps[task.id]+'.');
      }
      case 'snap':
        if (mobile.matches) return print('Snapping is available on wider displays.');
        if (key==='restore') return maximize(win,false);
        if (!['left','right','full'].includes(key)) throw Error(usage.snap);
        return snapWindow(win,key);
      case 'wallpaper': {
        const button = [...document.querySelectorAll('[data-wall]')].find(b=>b.dataset.wall===key);
        if (!button) return print(usage.wallpaper);
        return button.click();
      }
      case 'sleep': return document.querySelector('[data-sleep]').click();
      case 'files': {
        if (!arg) return launch('files');
        const node = drive.find(cwd,arg) || drive.get(drive.home,arg);
        if (!node.children) throw Error('Choose a folder.');
        return library.browse(node,drive);
      }
      case 'paint': case 'edge': case 'timers': case 'settings': case 'calculator': return launch(cmd);
      case 'whoami': case 'about': return print(about);
      case 'contact': return print(contact);
      case 'skills': return print(skills);
      case 'projects': return print(projects.map(p => p.name+' • start '+p.id+'\n'+p.text).join('\n\n'));
      case 'resume': case 'games': case 'magic': return launch(cmd);
      case 'openurl': case 'open': case 'start': {
        const node = arg && drive.find(cwd,arg);
        if (node?.children && !Object.hasOwn(apps,key)) return library.browse(node,drive);
        if (node?.item && !node.item.deleted) return library.openItem(node.item);
        if (node?.app) return launch(node.app);
        const app = Object.keys(apps).find(id=>apps[id].toLowerCase()===key);
        const id = Object.hasOwn(aliases,key) ? aliases[key] : app || key;
        if (Object.hasOwn(apps,id) || Object.hasOwn(links,id) || Object.hasOwn(activities,id)) return launch(id);
        if (arg && (cmd === 'openurl' || /^https?:\/\//i.test(arg))) {
          try { launch('edge'); browser.navigate(webURL(arg)); }
          catch { print('Invalid URL.'); }
          return;
        }
        return print('Try start followed by '+[...Object.keys(apps),...Object.keys(links),'trick'].join(', '));
      }
      case 'tab': return newTab();
      case 'ver': case 'version': return print('AarushOS • Portfolio Edition');
      case 'systeminfo': case 'neofetch': case 'fastfetch':
        return print([
          '       ▲        Aarush@AARUSH-DESKTOP',
          '      ▲ ▲       OS        AarushOS',
          '     ▲   ▲      Uptime    '+Math.floor(performance.now()/1000)+'s',
          '    ▲▲▲▲▲▲▲     Display   '+innerWidth+' × '+innerHeight,
          '   ▲       ▲    Apps      '+windows.filter(w=>w.dataset.running).length+' running',
          '  ▲         ▲   Theme     '+(document.body.classList.contains('dark')?'Dark':'Light'),
          '                Locale    '+navigator.language
        ].join('\n'),'system-info');
      case 'ipconfig': case 'ifconfig':
        print(document.getElementById('ip').textContent);
        return print((navigator.onLine ? 'Online' : 'Offline')+' • '+(location.hostname || 'Local desktop')+' • '+(navigator.connection?.effectiveType || navigator.language));
      case 'ping': case 'curl': case 'wget': case 'fetch': return request(parts,cmd === 'ping');
      case 'calc': case 'eval':
        try { print(calculate(arg)); } catch { print('Try calc 2^10 + sqrt(25)'); }
        return;
      case 'matrix': return matrix();
      case 'color': case 'theme': {
        const name = key === 'default' ? 'cmd' : key;
        if (!Object.hasOwn(themes,name)) return print('Themes • '+Object.keys(themes).join(', '));
        screen.style.setProperty('--bg',themes[name][0]);
        screen.style.setProperty('--fg',themes[name][1]);
        return;
      }
      case 'history': return print(history.join('\n'));
      case 'echo': return print(arg);
      case 'date': return print(new Date().toLocaleDateString());
      case 'time': return print(new Date().toLocaleTimeString());
      case 'exit': case 'quit': case 'shutdown': return hide();
      case 'restart': case 'reboot': return location.reload();
      case 'fullscreen': return fullscreen();
      default: print('Unknown command. Type help to explore.');
    }
  }

  function run(line) {
    refreshDrive();
    const tokens = tokenize(line.replace(/^cd(?=\.\.|\\)/i,'cd '));
    const pipeline = [[]];
    let redirect, target;
    for (const token of tokens) {
      if (token.op) {
        if (redirect || !pipeline.at(-1).length) throw Error('Invalid operator placement.');
        if (token.op==='|') pipeline.push([]);
        else redirect = token.op;
        continue;
      }
      const value = token.word.replace(/%(\w+)%/g,(whole,name)=>name.toUpperCase()==='CD' ? path : environment.get(name.toUpperCase()) ?? whole);
      if (redirect) {
        if (target !== undefined) throw Error('Quote destination names with spaces.');
        target = value;
      } else pipeline.at(-1).push(value);
    }
    if (redirect && !target) throw Error('Missing destination.');
    let stdin;
    for (const [i,parts] of pipeline.entries()) {
      if (!parts.length) throw Error('Missing command.');
      const capture = redirect || i<pipeline.length-1;
      if (capture && !/^(dir|ls|tree|pwd|type|cat|view|echo|findstr|find|grep|head|tail|sort|uniq|wc|whoami|skills|contact|projects|tasklist|apps|ps|help|history|date|time|hostname|systeminfo|uptime|stat|calc|ver)$/i.test(parts[0])) {
        throw Error('Use a text-producing command before a pipe or redirect.');
      }
      buffer = capture ? [] : null;
      try {
        command(parts,stdin);
        if (capture) stdin = buffer.join('\n');
      } finally { buffer = null; }
    }
    if (redirect) drive.write(cwd,target,stdin ? stdin+'\n' : '',redirect==='>>' ? 'append' : 'replace');
  }

  function complete(event) {
    refreshDrive();
    const raw = input.value;
    const [,before,frag] = raw.match(/^(.*?\s)?("[^"]*|[^\s"]*)$/) || [];
    if (frag === undefined) return;
    const unquoted = frag.replace(/^"/,'');
    const slash = Math.max(unquoted.lastIndexOf('/'),unquoted.lastIndexOf('\\'));
    const prefix = unquoted.slice(0,slash+1), name = unquoted.slice(slash+1);
    const parent = prefix ? drive.find(cwd,prefix) : cwd;
    const options = before ? [...(parent?.children?.values() || [])].map(n=>n.name) : commands;
    if (before && !prefix && /^(start|open)\s/i.test(before)) options.unshift(...Object.keys(apps),...Object.keys(links),...Object.keys(activities));
    const matches = [...new Set(options.filter(n=>n.toLowerCase().startsWith(name.toLowerCase())))];
    if (!matches.length || (matches.length===1 && name===matches[0])) return;
    event.preventDefault();
    let match = matches[0];
    if (matches.length>1) {
      while (!matches.every(n=>n.toLowerCase().startsWith(match.toLowerCase()))) match = match.slice(0,-1);
      print(matches.join('   '));
    }
    const result = prefix+match;
    input.value = (before || '')+(/\s/.test(result) ? '"'+result+'"' : result);
  }

  function updatePrompt() {
    prompt.textContent = path+'>';
    screen.scrollTop = screen.scrollHeight;
  }
  function reset() {
    session?.abort();
    session = new AbortController();
    stopRain();
    cwdStack.length = 0;
    index = history.length = 0;
    path = 'C:\\Users\\Aarush';
    input.value = draft = '';
    output.replaceChildren();
    screen.removeAttribute('style');
    print('AarushOS Terminal  •  Local workspace\nType help for commands or dir to browse. Try start projects.\n');
    updatePrompt();
  }
  input.onkeydown = event => {
    if (event.isComposing) return;
    if (event.ctrlKey && event.key.toLowerCase()==='l') {
      event.preventDefault();
      output.replaceChildren();
    } else if (event.ctrlKey && event.key.toLowerCase()==='c' && getSelection().isCollapsed && input.selectionStart===input.selectionEnd) {
      event.preventDefault();
      session.abort();
      session = new AbortController();
      stopRain();
      print(prompt.textContent+' '+input.value+'^C');
      input.value = draft = '';
      index = history.length;
    } else if (event.key === 'Enter') {
      // A command can move focus to an editor before the key is released.
      event.preventDefault();
      let line = input.value.trim();
      if (!line) return;
      if (line==='!!' && history.length) line = history.at(-1);
      input.value = draft = '';
      print(prompt.textContent+' '+line,'command-line');
      index = history.push(line);
      try { run(line); } catch (error) { print(error.message,'shell-error'); }
      updatePrompt();
    } else if (['ArrowUp','ArrowDown'].includes(event.key)) {
      event.preventDefault();
      if (index === history.length) draft = input.value;
      index = Math.max(0,Math.min(history.length,index+(event.key === 'ArrowUp' ? -1 : 1)));
      input.value = history[index] ?? draft;
    } else if (event.key === 'Tab' && !event.shiftKey && input.value) complete(event);
  };
  screen.onclick = () => { if (getSelection().isCollapsed) input.focus(); };
  reset();
  return {dispose:()=>{ session.abort(); stopRain(); },help:()=>print(help)};
}
