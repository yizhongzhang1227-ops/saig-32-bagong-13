// Run with Node + Playwright. Launch an isolated offline server, never the live queue.
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const path = require('node:path');
const assert = require('node:assert/strict');

async function check(page, label, selectors) {
  const measurements = await page.evaluate((spec) => {
    function luminance(rgb) {
      const c = rgb.match(/[0-9.]+/g).slice(0, 3).map(x => Number(x) / 255)
        .map(x => x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
      return c[0]*0.2126 + c[1]*0.7152 + c[2]*0.0722;
    }
    const ratios = {};
    for (const item of spec) {
      const [selector, pseudo] = item.split('::');
      const el = document.querySelector(selector);
      if (!el || !el.getClientRects().length) throw new Error('Missing visible element: ' + selector);
      const fg = luminance(getComputedStyle(el, pseudo ? '::' + pseudo : null).color);
      let box = el;
      while (box && getComputedStyle(box).backgroundColor === 'rgba(0, 0, 0, 0)') box = box.parentElement;
      const bg = luminance(getComputedStyle(box).backgroundColor);
      ratios[item] = (Math.max(fg,bg) + 0.05) / (Math.min(fg,bg) + 0.05);
    }
    return ratios;
  }, selectors);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(overflow <= 0, label + ': horizontal overflow ' + overflow);
  for (const [key, value] of Object.entries(measurements)) {
    if (value < 4.5) throw new Error(label + ' ' + key + ' contrast ' + value.toFixed(2));
  }
  return Object.fromEntries(Object.entries(measurements).map(([k,v])=>[k, +v.toFixed(2)]));
}

async function modes(page, label, keys) {
  const select = page.locator('header ui-appearance select');
  const orig = await check(page, label+' native', keys.slice(0,1));
  let dim;
  for (const [mode, scheme] of [['dark','light'],['light','dark'],['system','dark'],['system','light'],['native','dark']]) {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    await select.selectOption(mode);
    const actual = mode === 'native' ? null : (mode === 'system' ? scheme : mode);
    await page.waitForFunction(e => document.documentElement.getAttribute('data-ui') === e, actual);
    await page.evaluate(() => Promise.allSettled(document.getAnimations().map(a => a.finished)));
    const scores = await check(page, label+' '+mode, mode==='native'? keys.slice(0,1):keys);
    if (mode === 'dark') dim = scores;
    if (mode === 'system' && scheme === 'dark') assert.deepEqual(scores,dim);
    if (mode === 'native') assert.deepEqual(scores,orig);
  }
  console.log(label, 'dark', JSON.stringify(dim));
}
async function run() {
  const guestPort = 19632, staffPort = 19642;
  const server=spawn(process.env.PYTHON || 'python3',['-B','server.py','--port',String(guestPort),'--staff',String(staffPort)],{
    cwd:path.resolve(__dirname,'..'),env:{...process.env,BAGONG_OFFLINE:'1'},stdio:['ignore','pipe','inherit'],
  });
  let browser;
  try {
    await new Promise((resolve,reject)=>{
      server.on('error',reject);
      server.once('exit',()=>reject(new Error('Temporary server failed to start')));
      server.stdout.on('data',chunk=>{if (String(chunk).includes(String(staffPort))) resolve();});
    });
    browser=await chromium.launch({executablePath:process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
    const guest=await browser.newPage({reducedMotion:'reduce'}), desk=await browser.newPage({reducedMotion:'reduce'});
    for (const [page,port] of [[guest,guestPort],[desk,staffPort]]) {
      page.setDefaultTimeout(6500);
      await page.goto('http://127.0.0.1:'+port+'/',{waitUntil:'networkidle'});
    }
    for(const width of [1512,390,320]){
      const viewport={width,height:width===1512?771:844};
      await Promise.all([guest.setViewportSize(viewport),desk.setViewportSize(viewport)]);
      await guest.click('.tile[data-intent="breakfast"]');
      await guest.waitForSelector('.answer');
      await modes(guest,'guest '+width,['.answer','.refs a','.flat','.quick','.byline','#line','#line::placeholder','#front','.msg.mine','.note']);
      await guest.click('#front');
      await guest.waitForSelector('.ticket');
      await modes(guest,'human '+width,['.ticket strong','.ticket .hint','.calls .link','.calls .flat','#line']);
      await desk.click('[data-tab=open]');
      await desk.waitForSelector('#accept:visible');
      await modes(desk,'request '+width,['.request .preview','.pill.waiting','#accept','#topic','.event']);
      await desk.click('#accept');
      await guest.fill('#line','可以帮忙查一下吗？'); await guest.press('#line','Enter');
      await desk.waitForSelector('.bubble');
      await desk.fill('#reply','好的，请稍等。'); await desk.click('#send');
      await desk.waitForSelector('.staff .bubble');
      await modes(desk,'desk '+width,['.staff .bubble','.bubble','.preview','.pill.active','#reply','#reply::placeholder','#close','#quick button']);
      await desk.click('#close');
      await guest.waitForSelector('text=前台已结束会话');
      await guest.click('[data-do=back]');
      await guest.click('[data-do=clear]');
    }
  } finally {
    server.kill();
    if (browser) await browser.close();
  }
}
run().catch(error=>{console.error(error);process.exitCode=1;});
