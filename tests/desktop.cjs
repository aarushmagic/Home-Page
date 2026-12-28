// Run with Node and Playwright installed, using "node tests/desktop.cjs".
// The site itself needs no build step or dependencies.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

async function verify(page) {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('https://**/*', route => route.abort());
  await page.route('https://get.geojs.io/**', route => route.fulfill({
    json: {ip:'203.0.113.54',city:'Exampleville',region:'Example County'}
  }));
  await page.route('https://www.linkedlamp.com/**', route => route.fulfill({contentType:'text/html',body:'Linked Lamp'}));
  await page.route('https://www.bing.com/**', route => route.fulfill({contentType:'text/html',body:'Search results'}));
  await page.addInitScript(() => {
    window.testBattery = Object.assign(new EventTarget(),{level:.73,charging:true});
    navigator.getBattery = async () => window.testBattery;
  });
  await page.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href);
  await page.waitForSelector('#welcome.front');
  for (const width of [320,360,390,430,540,600,740,760,768,800,910,1024,1080,1100,1280,1366,1440,1920,2560]) {
    for (const height of [330,440,450,500,600,650,720,768,844,900,1080]) {
      await page.setViewportSize({width,height});
      const problems = await page.evaluate(async () => {
        // Wait for the resize observer and one paint.
        await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
        const rect = selector => document.querySelector(selector).getBoundingClientRect();
        const welcome = rect('#welcome');
        const issues = [];
        const compact = matchMedia('(max-width:760px), (max-height:440px)').matches;
        for (const shortcut of document.querySelectorAll('#shortcuts button')) {
          const b = shortcut.getBoundingClientRect();
          if (compact) {
            if (b.top < welcome.bottom || b.right > innerWidth) issues.push(shortcut.innerText);
          } else if (b.bottom > rect('#taskbar').top || b.right > welcome.left) {
            issues.push(shortcut.innerText);
          }
        }
        if (rect('#dock').right > rect('#tray').left) issues.push('system tray');
        const indicators = Array.from(document.querySelectorAll('#tray .indicator'),b=>b.getBoundingClientRect().left);
        if (indicators[1]-indicators[0] !== indicators[2]-indicators[1]) issues.push('indicator spacing');
        if (!rect('#tasks [aria-pressed=true]').width) issues.push('active task');
        for (const selector of ['#tasks','#welcome .content','#home']) {
          const el = document.querySelector(selector);
          if (el.scrollWidth > el.clientWidth + 1) issues.push(selector);
        }
        return issues;
      });
      assert.deepEqual(problems, [], width+' × '+height+' overlap or clipping');
    }
  }
  await page.setViewportSize({width:1024,height:600});
  await page.hover('#battery');
  assert.match(await page.evaluate(()=>getComputedStyle(document.querySelector('#battery'),'::before').content),/73%/);
  await page.evaluate(()=>{
    window.testBattery.level = .42;
    window.testBattery.dispatchEvent(new Event('levelchange'));
  });
  assert.match(await page.getAttribute('#battery','aria-label'),/42%/);
  await page.click('#network');
  assert.match(await page.innerText('#ip'),/203\.0\.113\.54/);
  await page.click('[data-panel=location]');
  assert.match(await page.innerText('#place'),/Exampleville/);
  await page.click('#clock');
  await page.click('[data-step="1"]');
  assert.equal(await page.locator('.today').count(),0);
  await page.click('[data-step="0"]');
  assert.equal(await page.locator('.today').count(),1);
  await page.keyboard.press('Escape');
  await page.click('.bio [data-open=projects]');
  await page.click('#filters button:text("Hardware")');
  assert.equal(await page.locator('.project').count(),2);
  await page.click('.project[data-open=lamp]');
  assert.equal(await page.frameLocator('#browser-body iframe').locator('body').innerText(),'Linked Lamp');
  await page.click('#back');
  await page.fill('#address','a+b & c');
  await page.press('#address','Enter');
  assert.equal(await page.frameLocator('#browser-body iframe').locator('body').innerText(),'Search results');
  assert.match(await page.getAttribute('#browser-body iframe','src'),/a%2Bb%20%26%20c/);
  await page.click('#edge .close');
  await page.click('.project[data-open=bambu]');
  assert.ok(await page.isVisible('.browser-detail'));
  await page.click('#edge .close');
  await page.click('#projects .minimize');
  assert.ok(await page.isHidden('#projects'));
  await page.click('[data-task=projects]');
  await page.click('#projects .maximize');
  assert.equal((await page.locator('#projects').boundingBox()).width,1024);
  await page.click('#projects .close');
  await page.keyboard.press('Control+k');
  assert.equal(await page.locator('#awards,[data-open=awards]').count(),0);
  await page.fill('#query','awards');
  assert.equal(await page.locator('#results button').count(),0);
  await page.keyboard.press('Escape');
  await page.click('#illustration');
  for (let index = 0; index < 21; index++) {
    await page.click('#deal');
    const card = (await page.locator('#cards .card').allTextContents())[index];
    for (let round = 0; round < 3; round++) {
      const column = (await page.locator('#cards .card').allTextContents()).indexOf(card);
      await page.locator('#cards button').nth(Math.floor(column/7)).click();
    }
    assert.deepEqual(await page.locator('#cards .card').allTextContents(),[card]);
  }
  await page.click('[data-view=numbers]');
  await page.evaluate(() => {
    for (let n=1;n<=31;n++) {
      for (let i=0;i<5;i++) {
        const present = Array.from(document.querySelectorAll('.number-grid span')).some(el=>Number(el.textContent)===n);
        document.querySelectorAll('#numbers .toolbar button')[present ? 0 : 1].click();
      }
      if (Number(document.querySelector('#numbers .reveal').textContent)!==n) throw Error('Prediction failed for '+n);
      document.querySelector('#numbers button').click();
    }
  });
  await page.click('[data-view=symbols]');
  const predicted = await page.locator('.symbol-grid span:nth-child(9n)').evaluateAll(list => list.map(el=>el.lastChild.textContent));
  await page.click('#symbols button');
  assert.deepEqual(predicted,Array(9).fill(await page.innerText('#symbols .reveal')));
  await page.click('#magic .close');
  await page.click('[data-task=games]');
  await page.click('#board button:nth-child(41)');
  assert.ok(await page.locator('#board .open').count() >= 9);
  await page.click('[data-view=prism]');
  await page.click('#play');
  await page.waitForFunction(()=>document.querySelector('#points').textContent !== '0 points');
  await page.click('#games .minimize');
  await page.click('[data-task=games]');
  assert.equal(await page.innerText('#play'),'Resume');
  await page.click('[data-view=pairs]');
  await page.evaluate(()=>{
    const buttons = [...document.querySelectorAll('#tiles button')];
    buttons.sort((a,b)=>a.dataset.name.localeCompare(b.dataset.name)).forEach(b=>b.click());
  });
  assert.match(await page.innerText('#moves'),/All matched in 8 moves/);
  await page.click('#games .close');
  await page.click('[data-task=terminal]');
  await page.fill('#terminal-input','calc sqrt(81) + 2^3');
  await page.press('#terminal-input','Enter');
  assert.equal(await page.innerText('#terminal-output div:last-child'),'17');
  await verifyWorkspace(page);
  assert.deepEqual(errors,[]);
}

async function verifyWorkspace(page) {
  const click = s => page.click(s);
  const command = async line => {
    await page.fill('#terminal-input',line);
    await page.press('#terminal-input','Enter');
  };
  const last = () => page.innerText('#terminal-output div:last-child');
  await command('mkdir lab');
  await command('cd lab');
  await command('echo blue > "Color notes.txt"');
  await command('echo red >> "Color notes.txt"');
  await command('type "Color notes.txt" | sort /r | head -n 1');
  assert.equal(await last(),'red');
  await command('copy "Color notes.txt" draft.txt');
  await command('ren draft.txt final.txt');
  await command('notepad final.txt');
  assert.equal(await page.inputValue('#note-text'),'blue\nred\n');
  await page.fill('#note-text','Green');
  await click('#notes .close');
  await command('type final.txt');
  assert.equal(await last(),'Green');
  await command('tab');
  await command('set COLOR=purple');
  await command('echo %COLOR%');
  assert.equal(await last(),'purple');
  await command('exit');
  assert.match(await page.innerText('#terminal-prompt'),/lab>/);
  await command('del final.txt');
  await command('explorer RecycleBin');
  await click('#file-list button:text("Restore")');
  await click('#files .close');
  await command('cat final.txt');
  assert.equal(await last(),'Green');
  await command('explorer .');
  assert.equal(await page.innerText('#folder-name'),'Aarush / lab');
  await click('#new-folder');
  await page.fill('#folder-form input','Reports');
  await page.press('#folder-form input','Enter');
  await click('#new-note');
  await page.fill('#note-name','memo');
  await page.fill('#note-text','Opened from Files');
  await click('#notes .close');
  await click('#folder-up');
  assert.ok(await page.isVisible('#file-list button:has-text("Reports")'));
  await click('#files .close');
  await command('cat Reports\\memo.txt');
  assert.equal(await last(),'Opened from Files');
  await command('snap left');
  assert.ok((await page.locator('#terminal').boundingBox()).width<=512);
  await click('[data-task=notes]');
  await click('[data-panel=overview]');
  await click('[aria-label="Snap Notepad right"]');
  await click('#overview-done');
  assert.ok((await page.locator('#notes').boundingBox()).x>=512);
  await click('#notes .close');
  await command('exit');
  assert.ok(await page.isHidden('#terminal'));
  assert.equal(await page.getAttribute('#terminal','data-running'),null);
  await page.mouse.click(1015,100,{button:'right'});
  await click('#context-art');
  await page.fill('#art-name','Blue dot');
  await click('#paper');
  await page.waitForSelector('#undo:enabled');
  const pixel = () => page.evaluate(()=>document.querySelector('#paper').getContext('2d').getImageData(480,300,1,1).data[0]);
  assert.ok((await pixel()) < 255);
  await click('#undo');
  assert.equal(await pixel(),255);
  await click('#redo');
  await click('#paint .close');
  await click('[data-task=settings]');
  assert.equal(await page.inputValue('#theme'),'system');
  await page.emulateMedia({colorScheme:'light'});
  await page.waitForSelector('body:not(.dark)');
  await page.emulateMedia({colorScheme:'dark'});
  await page.waitForSelector('body.dark');
  await page.selectOption('#theme','light');
  assert.ok(await page.isVisible('body:not(.dark)'));
  await page.emulateMedia({colorScheme:'light'});
  await page.selectOption('#theme','dark');
  await click('[data-wall=aurora]');
  await click('#settings [data-sleep]');
  await page.keyboard.press('Enter');
  assert.ok(await page.isHidden('#sleep'));
  await page.reload();
  assert.ok(await page.isVisible('body.dark'));
  assert.equal(await page.inputValue('#theme'),'dark');
  await click('[data-task=settings]');
  await page.selectOption('#theme','system');
  await page.waitForSelector('body:not(.dark)');
  await page.emulateMedia({colorScheme:'dark'});
  await page.reload();
  assert.equal(await page.inputValue('#theme'),'system');
  assert.ok(await page.isVisible('body.dark'));
  assert.equal(await page.getAttribute('[data-wall=aurora]','aria-pressed'),'true');
  await click('[data-task=files]');
  await click('[data-folder=pictures]');
  await click('#file-list button[title="Blue dot.png"]');
  await page.waitForFunction(()=>!document.querySelector('#paper').inert);
  assert.ok((await pixel()) < 255);
  await page.keyboard.press('Control+k');
  await page.fill('#query','final.txt');
  await page.press('#query','Enter');
  assert.equal(await page.inputValue('#note-text'),'Green');
  await page.keyboard.press('Control+k');
  await page.fill('#query','calculator');
  await page.press('#query','Enter');
  await page.keyboard.type('7*6');
  await page.keyboard.press('Enter');
  assert.equal(await page.innerText('#answer'),'42');
  await page.keyboard.press('Control+k');
  await page.fill('#query','timer');
  await page.press('#query','Enter');
  await page.fill('#minutes','0');
  await page.fill('#seconds','1');
  await click('#count-start');
  await page.waitForSelector('#toast:visible');
  assert.match(await page.innerText('#toast'),/Time’s up/);
}

(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({reducedMotion:'reduce',colorScheme:'dark'});
    page.setDefaultTimeout(5000);
    await verify(page);
    console.log('Passed 209 layouts, portfolio apps, games, magic, terminal, files, window controls and utilities.');
  } finally {
    await browser.close();
  }
})();
