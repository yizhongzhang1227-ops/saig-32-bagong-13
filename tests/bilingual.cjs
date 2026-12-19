// Run against an isolated guest instance with the model configured. Synthetic questions only.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
 try{
 const p=await browser.newPage({viewport:{width:1512,height:771}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(20000);
 const shot=async(name)=>{if(process.env.CAPTURE_DIR)await p.screenshot({path:process.env.CAPTURE_DIR+'/'+name+'.png'})};
 await p.goto('http://127.0.0.1:'+(process.env.PORT||19782)+'/');await p.waitForSelector('.ai-toggle');
 const mode=p.locator('header select');
 await mode.selectOption('dark');
 const ask=async(q,expected,name)=>{
  await p.fill('#line',q);
  const res=p.waitForResponse(r=>r.url().endsWith('/ask'));
  const start=Date.now();
  await p.press('#line','Enter');
  await p.waitForSelector('#preview p.answer',{timeout:3000});
  const preview=await p.innerText('#preview');
  for(const w of expected)assert(preview.includes(w),preview);
  console.log('first answer ms',Date.now()-start);
  const d=await (await res).json();
  await p.waitForSelector('#line:enabled');
  const final=await p.locator('.item .answer').last().innerText();
  console.log(name,d.route,d.reason||'',final);
  for(const w of expected)assert(final.includes(w),final);
  await shot(name);
 };
 await ask('我周六上午十点一刻才到，还赶得上早餐吗？没到入住时间，行李能先放这儿吗？',['10:15','10:30','免费','行李'],'13-周六早餐与行李');
 await ask('And if I come down at the same time on a Monday instead, will breakfast still be served?',['Monday','10:00','10:15 is too late'],'14-英文周一追问');
 await p.click('[data-do=mode]');await p.fill('#line','如果改成周一早上九点半呢？');await p.press('#line','Enter');
 await p.waitForSelector('text=赶得上。周一早餐');assert((await p.locator('.item .answer').last().innerText()).includes('09:30'));
 await p.click('[data-do=clear]');await p.fill('#line','那周一呢？');await p.press('#line','Enter');await p.waitForSelector('p.answer');assert(!(await p.innerText('p.answer')).includes('10:15'));
 await p.click('[data-do=clear]');await p.click('[data-do=mode]');
 await p.route('**/api/ask',async r=>{await new Promise(res=>setTimeout(res,700));await r.abort().catch(()=>{})});
 await p.fill('#line','我周日十点一刻赶得上早餐吗？');await p.press('#line','Enter');await p.waitForSelector('#preview p.answer');
 await p.waitForSelector('.item .answer');assert((await p.innerText('.answer')).includes('10:15'));
 assert.deepEqual(errors,[]);console.log('PASS both languages, time change, clear, network interruption');
 }finally{await browser.close()}
})()
