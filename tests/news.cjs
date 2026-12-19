const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
if (process.env.BAGONG_TEST!=='isolated') throw new Error('Use a disposable test instance and set BAGONG_TEST=isolated');
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
try{
let g=await browser.newPage(),s=await browser.newPage(),errors=[]
for(const [p,port]of[[g,29972],[s,29982]]){
 p.setDefaultTimeout(8500);p.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)})
 await p.setViewportSize({width:1360,height:860})
 await p.goto('http://127.0.0.1:'+port+'/');await p.waitForLoadState('networkidle')
}
const shot=async(p,n)=>{if(!process.env.CAPTURE_DIR)return;await p.mouse.move(1,1);await p.screenshot({path:process.env.CAPTURE_DIR+'/'+n+'.png',fullPage:true})}
const test=async p=>{console.log(await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,document.querySelector('#stream')?.clientHeight,document.querySelector('#stream')?.scrollHeight]));assert(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth))}
await g.waitForSelector('.jn-headline')
await shot(g,'01-首页'); await test(g)
await g.click('.jn-actions [data-journal=list]');await shot(g,'14-酒店动态')
assert.equal(await g.locator('.jn-row').count(),4)
await g.click('[data-filter=event]');assert.equal(await g.locator('.jn-row').count(),1)
await g.click('.jn-row');await g.click('.jn-lang');assert((await g.innerText('#journal-title')).includes('Tea'))
await shot(g,'15-英文活动');await g.click('.jn-lang');await g.click('[data-journal=close]')
await g.click('.jn-headline');await shot(g,'16-小酒馆');
await g.click('.jn-zoom')
await g.waitForSelector('#dinner-view[open]')
await g.keyboard.press('ArrowRight')
assert((await g.getAttribute('#dinner-view img','src')).includes('table'))
await g.click('#dinner-view [data-move="1"]')
await g.waitForFunction(()=>document.querySelector('#dinner-view img')?.naturalWidth>0)
await shot(g,'20-晚餐大图')
await g.click('.jn-exit')
for(const i of [1,2,0]){
 await g.click('[data-photo="'+i+'"]');
 await g.waitForFunction(()=>document.querySelector('.jn-gallery .jn-photo')?.naturalWidth>0);
 if(i===2)await shot(g,'19-甜品实拍');
}
await g.click('[data-info=dining]');await g.waitForSelector('.answer')
assert((await g.innerText('.answer')).includes('小酒馆'))
await g.click('[data-do=clear]')
await s.click('#open-news');await s.waitForSelector('[data-edit=bistro]');await shot(s,'17-前台管理')
await s.click('#news-new')
const fill=async(id,x)=>s.fill('#news-'+id,x)
await fill('zh','酒店中庭 · 阅读角');await fill('en','Reading in the courtyard')
await fill('bodyZh','仅供联调使用，欢迎到店内阅读。');await fill('bodyEn','Test only. Enjoy a quiet moment with a book.')
await s.click('#news-preview');await shot(s,'18-前台预览')
await s.click('#news-save');await s.waitForSelector('#news-overview:not([hidden])')
await g.reload();await g.waitForSelector('.jn-headline');assert(!(await g.innerText('#bulletin-strip')).includes('阅读角'))
const row=s.locator('[data-edit]').first();await row.click();await s.click('#news-publish')
await g.waitForSelector('.jn-headline:has-text("阅读角")')
await s.locator('[data-edit]').first().click();await fill('zh','本店中庭 · 阅读角');await s.click('#news-save')
await g.waitForSelector('.jn-headline:has-text("本店中庭")')
await s.locator('[data-toggle]').first().click()
await g.waitForSelector('.jn-headline:has-text("巴公小酒馆")')
console.log('PASS draft publish edit withdraw')
await s.click('#news-close')
for(const [width,height]of[[1280,720],[390,844],[320,680]]){
 for(const p of [g,s])await p.setViewportSize({width,height})
 await test(g);await test(s);
 if(width===390)await shot(g,'02-手机端')
 await g.click('.jn-actions [data-journal=list]');await test(g);if(width===390)await shot(g,'21-移动端动态');
 await g.click('[data-journal=close]');await s.click('#open-news');await test(s)
 await s.click('#news-close')
}
await g.locator('header select').selectOption('dark');await g.fill('#line','酒店今天有什么活动？');await g.press('#line','Enter');await g.waitForSelector('#journal[open]')
await g.click('[data-read=weekend]');await g.click('[data-connect=breakfast]');await g.waitForSelector('.ticket')
await s.waitForSelector('#accept:visible');await s.click('#accept')
await s.fill('#reply','请查看您的早餐安排。');await s.click('#send')
await g.waitForSelector('.msg:has-text("早餐安排")')
assert.deepEqual(errors,[]);console.log('PASS guest to staff handoff')
}finally{await browser.close()}
})()
