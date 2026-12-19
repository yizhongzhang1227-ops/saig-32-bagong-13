const { chromium } = require('playwright'),
  assert = require('assert'),
  fs = require('fs');
(async () => {
  const b = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  });
  try {
    const base = process.env.PORT || 19432;
    const where = process.env.CAPTURE_DIR;
    if (where) fs.mkdirSync(where, { recursive: true });
    const p = await b.newPage(),
      s = await b.newPage(),
      errs = [];
    const shot = async (n, page = p) => {
      if (where) await page.screenshot({ path: where + '/' + n + '.png', fullPage: true });
    };
    for (const [page, port] of [
      [p, base],
      [s, +base + 10],
    ]) {
      page.setDefaultTimeout(5000);
      page.on('pageerror', (e) => {
        console.error('err', e);
        errs.push(e.message);
      });
      page.on('console', (e) => {
        if (e.type() === 'error') console.error(e.text());
      });
      await page.setViewportSize({ width: 1360, height: 880 });
      await page.goto('http://127.0.0.1:' + port + '/');
      await page.waitForLoadState('networkidle');
    }
    const click = (a) => p.click('[data-do="' + a + '"]');
    const ask = async (q) => {
      const r = p.waitForResponse((u) => u.url().endsWith('/ask'));
      await p.fill('#line', q);
      await p.press('#line', 'Enter');
      const x = await (await r).json();
      await p.waitForSelector('#line:enabled');
      return x;
    };
    const size = async (w, h) => {
      await p.setViewportSize({ width: w, height: h });
      await p.waitForTimeout(100);
      console.log(
        w,
        h,
        await p.evaluate(() => {
          let x = document.querySelector('#stream');
          return [
            document.body.scrollWidth,
            document.documentElement.scrollHeight,
            x.clientHeight,
            x.scrollHeight,
          ];
        }),
      );
    };
    await shot('01-首页');
    await size(390, 844);
    await shot('02-手机端');
    await click('en');
    await shot('mobile-en');
    await size(320, 620);
    await shot('small');
    await size(1280, 720);
    await shot('en720');
    await size(1360, 880);
    await click('zh');
    await p.click('.tile[data-intent="history"]');
    await p.waitForSelector('.refs a');
    await shot('03-史料出处');
    await click('en');
    assert((await p.innerText('.answer')).includes('1910'));
    await click('taxi');
    await shot('04-司机地址卡');
    await click('dismiss');
    await click('clear');
    assert.equal(
      (await ask("What's the easiest way to get here from Tianhe Airport with two suitcases?")).en.id,
      'airport',
    );
    await shot('05-英文交通');
    await click('clear');
    await click('zh');
    await ask('早餐几点供应？');
    assert.equal((await ask('那周日呢？')).zh.id, 'breakfast');
    await shot('06-早餐追问');
    await click('clear');
    let posts = 0;
    p.on('request', (r) => {
      if (r.method() === 'POST') posts++;
    });
    await p.fill('#line', '护照 E00000000');
    await p.press('#line', 'Enter');
    await p.waitForSelector('#toast');
    assert.equal(posts, 0);
    await p.fill('#line', '');
    await shot('07-隐私拦截');
    await p.reload();
    await p.waitForLoadState('networkidle');
    const x = await ask('Could I have some fresh towels?');
    console.log('towels', x.en.id);
    await click('desk');
    await p.waitForSelector('.ticket');
    await s.waitForSelector('#accept:visible');
    await s.click('#accept');
    await s.waitForSelector('#reply:visible');
    await p.fill('#line', 'Could I pick up two towels at the front desk?');
    await p.press('#line', 'Enter');
    await s.waitForSelector('#messages .bubble');
    await s.fill('#reply', 'Of course. I’ll check with housekeeping and let you know here.');
    await s.click('#send');
    await p.waitForSelector('text=Of course.', { timeout: 5000 });
    await shot('08-前台工作台', s);
    await shot('09-住客收到回复');
    await p.reload();
    await p.waitForSelector('text=Desk chat');
    await click('desk');
    await p.waitForSelector('text=Of course.');
    await s.click('#close');
    await p.waitForSelector('text=Conversation closed');
    await click('desk');
    await p.waitForSelector('text=Waiting for reception');
    await click('cancel');
    await p.waitForSelector('text=Request cancelled');
    assert(!errs.length);
    console.log('OK double client, automatic language, history, privacy, refresh, staff');
  } finally {
    await b.close();
  }
})();
