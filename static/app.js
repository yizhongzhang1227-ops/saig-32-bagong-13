'use strict';
/* A native select keeps keyboard, screen reader and mobile picker behavior. */
;(() => {
  const root = document.documentElement;
  const key = 'saig.bagong.guest.appearance.v1';
  const scheme = matchMedia('(prefers-color-scheme: dark)');
  const modes = ['system', 'light', 'dark', 'native'];
  const meta = document.querySelector('meta[name="theme-color"]');
  const initial = meta?.content;
  let choice = 'native';
  function read() {
    try { return localStorage.getItem(key); } catch { return choice; }
  }
  function apply(value) {
    choice = modes.includes(value) ? value : 'native';
    const effective = choice === 'system' ? (scheme.matches ? 'dark' : 'light') : choice;
    if (effective === 'native') root.removeAttribute('data-ui');
    else root.dataset.ui = effective;
    if (meta) meta.content = effective === 'native' ? initial : effective === 'dark' ? '#121416' : '#ffffff';
    document.querySelectorAll('ui-appearance select').forEach(el => {
      el.value = choice;
      el.title = el.getAttribute('aria-label') + ' · ' + el.selectedOptions[0].text;
    });
  }
  function populate(host) {
    const en = root.lang.startsWith('en');
    const label = en ? 'Appearance' : '外观';
    const titles = en ? ['System', 'Light', 'Dark', 'Original'] :
      ['跟随系统', '浅色（白）', '深色（黑）', '原生风格'];
    const select = document.createElement('select');
    select.setAttribute('aria-label', label);
    modes.forEach((value, i) => select.add(new Option(titles[i], value)));
    select.value = choice;
    select.title = label + ' · ' + select.selectedOptions[0].text;
    select.addEventListener('change', () => {
      apply(select.value);
      try { localStorage.setItem(key, choice); } catch { /* tab-only */ }
    });
    host.replaceChildren(en ? 'Theme' : label, select);
  }
  apply(read());
  customElements.define('ui-appearance', class extends HTMLElement {
    connectedCallback() { populate(this); }
  });
  new MutationObserver(() => document.querySelectorAll('ui-appearance').forEach(populate))
    .observe(root, {attributes: true, attributeFilter: ['lang']});
  const sync = () => { if (choice === 'system') apply(choice); };
  if (scheme.addEventListener) scheme.addEventListener('change', sync);
  else scheme.addListener(sync);
  addEventListener('storage', e => { if (e.key === key || e.key === null) apply(read()); });
  addEventListener('pageshow', e => { if (e.persisted) apply(read()); });
})();

const $ = (id) => document.getElementById(id);
const paths = {
  book: 'M12 6C9 3 5 3 2 4v15c3-1 7-1 10 1 3-2 7-2 10-1V4c-3-1-7-1-10 2v14',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 0-6 0 3 3 0 0 0 6 0',
  info: 'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M12 11v5M12 7.5v.3',
  headset: 'M3 14v-3a9 9 0 0 1 18 0v5a5 5 0 0 1-5 5h-4M3 12h4v6H5q-2 0-2-2zM21 12h-4v6h2q2 0 2-2z',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  up: 'M12 20V4m-7 7 7-7 7 7',
  back: 'M20 12H4m6-6-6 6 6 6',
  out: 'M5 19 19 5M6 5h13v13',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4M12 15v2',
  sun: 'M2 17h20M5 21h14M6 17a6 6 0 1 1 12 0M12 3v4M4 7l2.5 2.5M20 7l-2.5 2.5M1 12l2 1M23 12l-2 1',
  key: 'M14.5 14.5a6.5 6.5 0 1 0-5-5L2 17v5h5v-3h3v-3h3zM18 7a1 1 0 1 1-2 0 1 1 0 0 1 2 0',
  cup: 'M3 8h14v6a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM17 9h2a3 3 0 0 1 0 6h-2M2 22h17M7 2v3m4-3v3m4-3v3',
  bed: 'M2 8v13m20 0v-8a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v4h20M4 11V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v6M7 11V8h4v3m2 0V8h4v3',
  train:
    'M4 15V6q0-4 8-4t8 4v9q0 3-3 3H7q-3 0-3-3ZM4 6h16M4 12h16M12 6v6M8 15h.3M16 15h.3M8 18l-3 4M16 18l3 4M7 21h10',
  map: 'm2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17',
  arch: 'M2 21h20M4 21V9h16v12M2 9l10-7 10 7M8 21v-6a4 4 0 1 1 8 0v6M12 6v.3',
  close: 'M5 5l14 14M19 5 5 19',
  trash: 'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7M14 10v7',
  call: 'M6 3H3c-1 10 8 19 18 18v-6l-5-1-2 2a16 16 0 0 1-6-6l2-2-1-5z',
  spark: 'm10 4 2.6 7L19 13l-6.4 2.5L10 22l-2.5-6.5L1 13l6.5-2.5L10 4ZM19 2v6m-3-3h6',
};
const ic = (name) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  paths[name] +
  '"/></svg>';
const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
let lang =
    (new URLSearchParams(location.search).get('lang') ||
      sessionStorage.getItem('bg-lang') ||
      localStorage.getItem('bg-lang')) === 'en'
      ? 'en'
      : 'zh',
  cfg,
  token,
  screen = 'home',
  log = [],
  ticket = null,
  busy = false,
  currentAsk = null,
  smart = sessionStorage.getItem('bg-answer') !== 'local',
  pending = '',
  draft = '',
  staffDraft = '',
  seen = '',
  stale = false,
  timer,
  querySeq = 0,
  changing = 0;
const t = (a, b) => (lang === 'en' ? b : a);
const topics = () => cfg?.topics || [];
const topic = (id) => topics().find((x) => x.id === id)?.[lang] || t('综合咨询', 'Guest enquiry');
const open = () => ticket && ['waiting', 'active'].includes(ticket.status);
const last = () => log.at(-1)?.data[lang]?.id || '';
const deskLabel = () => t('转前台', 'Front desk');
const callLink = () =>
  '<a class="link" href="tel:+862759325588">' +
  ic('call') +
  t('拨酒店总机', 'Call hotel') +
  ' · 027 5932 5588</a>';
const sourceLink = (url, label) =>
  '<a rel="noreferrer" target="_blank" class="link" href="' +
  esc(url) +
  '">' +
  esc(label) +
  ic('out') +
  '</a>';
const hotel = 'https://hotels.ctrip.com/hotels/124576571.html';
function toast(msg) {
  $('toast').textContent = msg;
  $('toast').hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => ($('toast').hidden = true), 4100);
}
function invalid(s) {
  let q = s.normalize('NFKC');
  return /@|\d(?:[\s().\/\-–—·_]*\d){5}|[〇零一二三四五六七八九幺两\d]{7,}|\b(?=[A-Z0-9]{7,18}\b)(?:[A-Z]*\d){3}|[PIV]<[A-Z]{3}|(?:passport|id\s*(?:number|no\.?)|证件号?|护照号?|身份证号?)[\s:#是为]*(?=[A-Z\d]*\d)[A-Z\d]{4,}|[\u200B-\u200F\uFEFF]/i.test(
    q,
  );
}
const privateNote = () =>
  t(
    '请删除证件号码、联系方式或长数字后再发送。',
    'Remove ID numbers, contact details and long numbers before sending.',
  );
async function api(route, payload, signal) {
  const options = {
    headers: { 'X-Guest': token || '' },
    cache: 'no-store',
    signal: signal || AbortSignal.timeout(15000),
  };
  if (payload !== undefined) {
    options.method = 'POST';
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(payload);
  }
  const r = await fetch('/api/' + route, options);
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || 'offline');
  return data;
}
function failure(err) {
  const options = {
    private_data: privateNote(),
    not_open: t('会话已结束，请重新转前台。', 'This conversation has ended. Please start a new one.'),
    invalid_text: t('请输入 1–500 字的有效文本。', 'Enter 1–500 characters.'),
    desk_full: t('当前队列已满，请直接联系酒店。', 'The queue is full. Please contact the hotel directly.'),
    message_limit: t('已达本次会话上限，请重新转接。', 'Message limit reached. Please start a new chat.'),
  };
  toast(
    options[err.message] ||
      t('未发送成功，请检查本机服务后重试。', 'Not sent. Check the local server and try again.'),
  );
}
function nav() {
  document.documentElement.lang = t('zh-CN', 'en');
  $('journal-nav').innerHTML = ic('book')+t('酒店动态','Hotel news');
  $('help').innerHTML = ic('info') + t('服务说明', 'About');
  ['zh', 'en'].forEach((l) => {
    const el = document.querySelector('[data-do=' + l + ']');
    el.classList.toggle('on', lang === l);
    el.setAttribute('aria-pressed', lang === l);
  });
  $('front').innerHTML = ic('headset') + (open() ? t('前台会话', 'Desk chat') : deskLabel());
  $('front').classList.toggle(
    'unread',
    screen !== 'staff' &&
      !!ticket &&
      ticket.updated !== seen &&
      ticket.messages.some((m) => m.role === 'staff'),
  );
  $('place').innerHTML = ic('pin') + t('武汉 · 汉口', 'Wuhan · Hankou');
  $('building').textContent = t('巴公房子', 'Bagong House');
  $('address').innerHTML = t('江岸区 · 洞庭街 73 号', '73 Dongting St · Taxi card') + ic('out');
  $('read').innerHTML =
    '<span>' +
    ic('book') +
    t('读老房子的故事', 'House history') +
    '</span><span class="go">' +
    ic('arrow') +
    '</span>';
  $('fine').textContent = t(
    '独立演示 · 非酒店官方服务　 /　含实拍与 AI 插画',
    'Independent demo · Not operated by the hotel · Photos & AI illustrations',
  );
  $('details').textContent = t('资料来源与隐私', 'Sources & privacy');
  $('cross').innerHTML = ic('close');
  $('cross').ariaLabel = t('关闭', 'Close');
  $('stream').ariaLabel = t('住客服务', 'Guest services');
}
const menu = [
  ['key', 'checkin', '入住退房', 'Check-in & out', '时间与行李寄存', 'Times & luggage'],
  ['cup', 'breakfast', '早餐餐饮', 'Breakfast', '时段与用餐', 'Hours & dining'],
  ['bed', 'facilities', '酒店设施', 'Amenities', '网络与健身房', 'Wi-Fi & gym'],
  ['train', 'metro', '交通出行', 'Getting here', '地铁与机场', 'Metro & airport'],
  ['map', 'nearby', '周边漫步', 'Local walks', '老街与江滩', 'Old town & river'],
  ['arch', 'history', '建筑故事', 'The building', '红砖与茶商', 'Brick & tea trade'],
];
function aiOn(){ return Boolean(cfg?.generation && cfg?.mode && smart); }
function home() {
  return (
    '<div><div class="overline">' +
    ic('sun') +
    'GUEST SERVICES</div><h2>' +
    t('您好，欢迎来到巴公房子。', 'Welcome to Bagong House.') +
    '</h2><p class="intro">' +
    (aiOn()?t('我是您的 AI 礼宾。可以直接问我，也可以随时转前台。','Ask your AI concierge, or reach the front desk at any time.'):t('正在使用本地资料库，您也可以随时转前台。','Using local information. You can always reach the front desk.')) +
    '</p></div><div id="bulletin-strip" aria-label="'+ t('酒店动态','Hotel news') +'"></div><div class="grid">' +
    menu
      .map(
        ([icon, id, zh, en, a, b]) =>
          '<button class="tile" data-intent="' +
          id +
          '">' +
          ic(icon) +
          '<b>' +
          t(zh, en) +
          '</b><small>' +
          t(a, b) +
          '</small></button>',
      )
      .join('') +
    '</div><div class="suggest"><span>' +
    t('常用问题', 'Popular') +
    '</span>' +
    [
      ['wifi', '怎么连 Wi-Fi？', 'Wi-Fi access'],
      ['luggage', '行李能寄存吗？', 'Bag storage'],
      ['late', '能晚点退房吗？', 'Late check-out'],
    ]
      .map(([id, z, e]) => '<button class="pill" data-intent="' + id + '">' + t(z, e) + '</button>')
      .join('') +
    '</div>'
  );
}
const msg = (s, mine = true) => '<div class="msg' + (mine ? ' mine' : '') + '">' + esc(s) + '</div>';
function answer({ q, data, selected }, index) {
  const r = data[lang],
    end = index === log.length - 1;
  const ai = data.route === 'ai',
    fallback = data.route === 'fallback';
  let extra = r.demo
    ? '<p class="hint">' + t('演示须知 · 非酒店承诺', 'Sample policy for this demo') + '</p>'
    : '';
  if (fallback)
    extra +=
      '<p class="hint">' +
      (data.reason==='unknown'?t('资料不足，建议转前台。','Please check with reception.'):t('本次使用本地资料，仍可转前台。','Using local information this time. Reception is still available.')) +
      '</p>';
  const links = r.sources.map((s, i) => sourceLink(s.url, '[' + (i + 1) + '] ' + s.title)).join('');
  let options = '';
  if (end) {
    const follow = r.suggestions.map((q) => topics().find((o) => o[lang] === q)?.id).filter(Boolean);
    const related = {
      checkin: ['luggage', 'late', 'early', 'deposit'],
      breakfast: ['dining', 'localfood', 'diet'],
      facilities: ['wifi', 'gym', 'laundry', 'access'],
      metro: ['airport', 'taxi', 'hankou'],
      history: ['architecture', 'tea', 'restoration'],
      nearby: ['river', 'localfood', 'dining'],
    };
    const choices = (related[r.id] || follow).filter((id) => topics().some((x) => x.id === id));
    options +=
      '<div class="next">' +
      choices
        .map((id) => '<button class="quick" data-intent="' + id + '">' + esc(topic(id)) + '</button>')
        .join('') +
      '</div>';
    let taxi = ['taxi', 'airport', 'metro', 'address', 'hankou', 'station', 'transfer'].includes(r.id);
    options +=
      '<div class="row calls">' +
      (taxi
        ? '<button class="flat" data-do="taxi">' + ic('pin') + t('给司机看', 'Taxi card') + '</button>'
        : '') +
      '<button class="flat" data-do="desk">' +
      ic('headset') +
      (open() ? t('查看前台会话', 'Desk chat') : deskLabel()) +
      '</button>';
    if (r.handoff || r.id === 'desk' || r.id === 'unknown') options += callLink();
    options += '</div>';
  }
  return (
    '<article class="item">' +
    msg(selected ? topic(selected) : q) +
    '<div class="byline"><img src="/mark.svg" alt="">' +
    t('巴公礼宾', 'Bagong Concierge') +
    (ai
      ? ' · DeepSeek V4.1 Flash 1214 ' +
        sourceLink('https://api-docs.deepseek.com/api/create-chat-completion/', '[AI]')
      : t(' · 本地资料',' · Local information')) +
    '</div><p class="answer">' +
    esc(r.text) +
    '</p>' +
    extra +
    '<div class="refs">' +
    links +
    '</div>' +
    options +
    '</article>'
  );
}
function staff() {
  if (!ticket)
    return (
      '<p>' +
      t('这次会话已过期。请重新转前台。', 'This request has expired. Please start a new one.') +
      '</p>'
    );
  const status = {
    waiting: t('正在等候前台接单', 'Waiting for reception'),
    active: t('前台已接单', 'Reception has joined'),
    closed: t('前台已结束会话', 'Conversation closed'),
    cancelled: t('您已撤回请求', 'Request cancelled'),
  };
  const hint = stale
    ? t('连接中断，状态可能已过期。', 'Offline. This status may be outdated.')
    : t(
        '本机演示前台，仅转交咨询类别和语言。之前的问答不会发送。',
        'Local demo desk. Only the topic and language were shared. Your previous questions stay private.',
      );
  return (
    '<div class="ticket"><strong>' +
    status[ticket.status] +
    '</strong><div class="hint">#' +
    esc(ticket.id) +
    ' · ' +
    esc(ticket.topic === 'service' ? t('客房服务', 'Room assistance') : topic(ticket.topic)) +
    '</div><p class="hint">' +
    hint +
    '</p><div class="row calls">' +
    callLink() +
    (open()
      ? '<button data-do="cancel" class="flat">' + t('撤回并清空', 'Cancel & erase') + '</button>'
      : '<button data-do="desk" class="flat">' + t('再次转前台', 'Start a new chat') + '</button>') +
    '</div></div>' +
    ticket.messages
      .map(
        (m) =>
          '<div class="hint">' +
          (m.role === 'staff' ? t('值班前台', 'Reception') : t('您', 'You')) +
          ' · ' +
          new Date(m.at * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) +
          '</div>' +
          msg(m.text, m.role === 'guest'),
      )
      .join('')
  );
}
function render(scroll = true) {
  nav();
  const initial = screen === 'home',
    human = screen === 'staff';
  document.body.classList.toggle('talking', !initial);
  $('pane').className = screen;
  $('sub').innerHTML = initial
    ? ''
    : '<div class="subrow"><button data-do="back">' +
      ic('back') +
      (human ? t('返回问答', 'Back') : t('常用服务', 'Services')) +
      '</button><strong>' +
      (human ? t('人工前台 · 演示', 'Demo desk') : t('住客问答', 'Concierge')) +
      '</strong><button data-do="' +
      (human ? 'help' : 'clear') +
      '">' +
      (human ? ic('info') + t('说明', 'Info') : ic('trash') + t('清空', 'Clear')) +
      '</button></div>';
  const el = $('stream');
  const top = el.scrollTop,
    follow = el.scrollHeight - el.clientHeight - top < 65;
  el.innerHTML = initial
    ? home()
    : human
      ? staff()
      : log.map(answer).join('') +
        (pending ? msg(pending) + '<div id="preview"></div><div class="hint">' + (aiOn()?t('AI 正在核对资料，您可随时转前台…','Checking the facts. You can switch to reception at any time…'):t('正在核对…','Checking…')) + '</div>' : '');
  if (initial && window.bgJournal) window.bgJournal.paint();
  if (human && ticket) seen = ticket.updated;
  $('compose').hidden = human && !open();
  $('line').placeholder = human
    ? t('给前台留言…', 'Message reception…')
    : t('用中文或英文提问…', 'Ask in English or Chinese…');
  $('line').ariaLabel = $('line').placeholder;
  $('line').value = human ? staffDraft : draft;
  $('line').disabled = busy;
  const btn = $('ask').querySelector('button');
  btn.innerHTML = ic('up');
  btn.ariaLabel = t('发送', 'Send');
  btn.disabled = busy;
  const toggle=cfg?.generation&&cfg?.mode
    ? '<button class="ai-toggle" data-do="mode" type="button" role="switch" aria-checked="'+aiOn()+'" aria-label="'+t('AI 回答','AI answers')+'">'+ic('spark')+t('AI 回答','AI answers')+'<i aria-hidden="true"></i></button>'
    : '';
  $('note').innerHTML = human
     ? ic('lock')+t('人工会话不经过 AI，请勿发送个人资料。','Staff messages bypass AI. No personal details, please.')
     : toggle + '<span>'+(aiOn()?t('本题将发送至 DeepSeek，请勿输入隐私','Sends this question to DeepSeek. No personal details.'):t('仅本地问答，请勿填写证件信息','Local only. No ID details.'))+'</span>';
  resize();
  if (scroll) {
    if (initial) el.scrollTop = 0;
    else if (human || pending) el.scrollTop = el.scrollHeight;
    else {
      let card = el.lastElementChild;
      if (card) el.scrollTop += card.getBoundingClientRect().top - el.getBoundingClientRect().top - 18;
    }
  } else el.scrollTop = follow ? el.scrollHeight : top;
}
function resize() {
  const el = $('line');
  el.style.height = 'auto';
  el.style.height = Math.min(92, el.scrollHeight + 1) + 'px';
}
function modal(head, html) {
  $('sheet').innerHTML = '<h2 id="heading">' + head + '</h2>' + html;
  if (!$('modal').open) $('modal').showModal();
}
function help() {
  const links = [
    sourceLink(hotel, t('酒店政策 · 携程', 'Hotel listing · Ctrip')),
    sourceLink(
      'https://www.wuhan.gov.cn/sy/whyw/202205/t20220525_1976737.shtml',
      t('武汉市政府 · 巴公房子复活记', 'Wuhan City · History'),
    ),
  ];
  modal(
    t('关于巴公礼宾', 'About this concierge'),
    '<p>' +
      t(
        '这是独立的双语住客服务演示，资料核对于 2026 年 12 月 19 日。住宿政策请以酒店确认为准。',
        'Independent demo reviewed on 19 December 2026. Confirm current policies with the hotel.',
      ) +
      '</p><div class="refs">' +
      links.join('') +
      '</div><p><b>' +
      t('转前台与隐私', 'Reception and privacy') +
      '</b><br>' +
      t(
        '「转前台」连接本机演示工作台，仅分享咨询类别与语言。新留言保存在服务内存中，最长两小时，撤回即清空。请勿发送身份资料。实际入住请拨酒店总机。',
        'Front desk opens a local demo conversation. Only the topic and language are shared initially. New messages stay in server memory for up to two hours. Cancel to erase them. No ID details. Call the hotel for actual requests.',
      ) +
      '</p><div class="row calls">' +
      callLink() +
      '</div><hr><p class="hint">' +
      t(
        '所有回答均以本地双语资料为依据。',
        'Replies are based on curated local notes. ',
      ) +
      (cfg?.mode
        ? t(
            '打开「AI 回答」时，当前问题、上一轮主题编号和资料卡由 DeepSeek V4.1 Flash 1214 [1] 生成中英文回答。星期和时刻只在本页用于相关追问，清空或刷新后重置。不向模型发送上一问原文或人工对话。请勿输入隐私。可在输入框下方关闭。无法核实或超时会回到本地问答。',
            'With AI answers on, DeepSeek V4.1 Flash 1214 [1] uses the current question, previous topic ID and hotel notes to write replies. The day and time of your visit are kept on this page for follow-ups. Clear or refresh to reset. Previous messages and staff chats are not sent to the model. Switch off below the input to stay local. Unverified answers fall back to local notes. ',
          )
        : t('本机未启用可选模型 [1]。', 'Optional model [1] is disabled.')) +
      t(
        '插画由 OpenAI 图像工具 [2] 生成，不作史实依据。',
        'Illustration created with OpenAI image tools [2]. It is not archival evidence.',
      ) +
      '</p><div class="refs">' +
      sourceLink('https://api-docs.deepseek.com/api/create-chat-completion/', '[1] DeepSeek API') +
      sourceLink('https://platform.openai.com/docs/guides/image-generation', '[2] OpenAI') +
      '</div>',
  );
}
async function ask(q, selected = '') {
  if (!cfg || busy || changing || !q.trim()) return;
  if (invalid(q)) {toast(privateNote());return;}
  if (!selected) {
    if (/[一-鿿]/.test(q)) lang = 'zh';
    else if (/[a-z]{2,}/i.test(q) && !/^wi[- ]?fi\??$/i.test(q)) lang = 'en';
  }
  sessionStorage.setItem('bg-lang', lang);
  if (!selected && window.bgJournal && window.bgJournal.matches(q)) {
    draft=''; $('line').value=''; resize(); nav();
    window.bgJournal.open();
    return;
  }
  if (screen === 'home' || screen === 'staff') window.scrollTo(0, 0);
  screen = 'chat';
  pending = q;
  busy = true;
  const previous = last(), prior = draft;
  if (!selected) draft = '';
  const request = new AbortController();
  currentAsk = request;
  const deadline=setTimeout(()=>request.abort(),17000);
  render();
  try {
    // Typed context lives only on this page. Do not send raw previous questions.
    const context=selected ? {} : (log.at(-1)?.data.context || {});
    const payload={text:q, lang, previous, context, intent:selected, ai:aiOn()};
    let data,preview;
    if(payload.ai){
      // Start independently: the preview endpoint cannot reach the model.
      api('preview',{...payload,ai:false},request.signal).then(local=>{
        const el=$('preview');
        if(!el||!local.show||currentAsk!==request)return;
        preview=local;
        const fact=local[lang];
        el.innerHTML='<div class="byline">'+ic('book')+t('本地资料 · 先看结论','Local information · Quick answer')+'</div><p class="answer">'+esc(fact.text)+'</p><div class="refs">'+fact.sources.map((s,i)=>sourceLink(s.url,'['+(i+1)+'] '+s.title)).join('')+'</div>';
        $('live').textContent=fact.text;
        $('stream').scrollTop=$('stream').scrollHeight;
      }).catch(()=>{});
    }
    try { data=await api('ask',payload,request.signal); }
    catch(e) {
      if(request!==currentAsk) return;
      if(!preview && !request.signal.aborted) throw e;
      data=preview || await api('ask',{...payload,ai:false});
      data.route='fallback';
    }
    if(request!==currentAsk)return;
    log.push({ q, data, previous, selected });
    if (log.length > 32) log.shift();
    $('live').textContent = data[lang].text;
  } catch (e) {
    if(request!==currentAsk)return;
    draft = prior;
    failure(e);
    if (!log.length) screen = 'home';
  } finally {
    clearTimeout(deadline);
    if(request===currentAsk){
      currentAsk=null;
      busy = false;
      pending = '';
      render();
    }
  }
}
async function refresh() {
  if (!token || changing) return;
  const current = ++querySeq;
  try {
    const { ticket: r } = await api('ticket');
    if (current !== querySeq || changing) return;
    const update = stale || ticket?.id !== r?.id || ticket?.updated !== r?.updated;
    stale = false;
    ticket = r;
    if (update) {
      if (screen === 'staff') {
        const s = $('stream'),
          bottom = s.scrollHeight - s.scrollTop - s.clientHeight < 55;
        seen = r?.updated || '';
        s.innerHTML = staff();
        $('compose').hidden = !open();
        if (bottom) s.scrollTop = s.scrollHeight;
        $('live').textContent = r?.messages.at(-1)?.text || t('前台状态有更新', 'Reception status updated');
      }
      nav();
    }
  } catch {
    if (!stale && screen === 'staff') {
      stale = true;
      render(false);
    }
  }
}
async function change(route, data) {
  if (changing || busy) return;
  changing++;
  querySeq++;
  $('line').disabled = true;
  try {
    const r = await api(route, data);
    ticket = r.ticket;
    stale = false;
    screen = 'staff';
    staffDraft = '';
    window.scrollTo(0, 0);
    render();
  } catch (e) {
    failure(e);
  } finally {
    changing--;
    $('line').disabled = false;
  }
}
function go(action) {
  if (action === 'dismiss') {
    $('modal').close();
    return;
  }
  if (action==='desk' && busy && currentAsk) {
    // The outgoing guest question must never auto-fill a human message.
    currentAsk.abort();
    currentAsk=null; busy=false;
    draft=draft||pending;
    pending='';
    screen=log.length?'chat':'home';
    render();
  }
  if (busy || changing) return;
  if(action==='mode'){
    smart=!smart;
    sessionStorage.setItem('bg-answer',smart?'ai':'local');
    render(false);
    return;
  }
  if (action === 'help') {
    help();
    return;
  }
  if (action === 'taxi') {
    modal(
      t('给司机看', 'Show your driver'),
      '<p>' +
        t('请送我到', 'Please take me to') +
        '</p><div class="big">武汉风貌巴公邸酒店<br>江岸区洞庭街 73 号</div><p>请在附近允许停车的地方让我下车，谢谢！</p><p class="hint">Hotel Banov Townscape Wuhan<br>73 Dongting Street, Jiang’an District, Wuhan</p><div class="calls row">' +
        sourceLink(hotel, t('地址来源', 'Address source')) +
        '<button class="flat" data-do="copy">' +
        t('复制地址', 'Copy address') +
        '</button></div>',
    );
    return;
  }
  if (action === 'copy') {
    const text = '武汉市江岸区洞庭街73号 武汉风貌巴公邸酒店';
    const done = () => {
      $('modal').close();
      toast(t('地址已复制', 'Copied'));
    };
    if (navigator.clipboard)
      navigator.clipboard
        .writeText(text)
        .then(done, () => modal(t('长按复制', 'Hold to copy'), '<p>' + text + '</p>'));
    else modal(t('长按复制', 'Hold to copy'), '<p>' + text + '</p>');
    return;
  }
  if (action === 'zh' || action === 'en') {
    lang = action;
    sessionStorage.setItem('bg-lang', lang);
    localStorage.setItem('bg-lang', lang);
    render();
    return;
  }
  if (action === 'desk') {
    if (open() || (ticket?.status === 'closed' && ticket.updated !== seen && screen !== 'staff')) {
      screen = 'staff';
      seen = ticket.updated;
      window.scrollTo(0, 0);
      render();
      return;
    }
    change('create', { lang, topic: screen === 'chat' ? last() : 'general' });
    return;
  }
  if (action === 'cancel') {
    change('cancel', {});
    return;
  }
  if (action === 'clear') {
    draft = '';
    log = [];
  }
  screen = action === 'back' && screen === 'staff' && log.length ? 'chat' : 'home';
  window.scrollTo(0, 0);
  render();
}
document.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (btn?.dataset.intent) {
    const id = btn.dataset.intent;
    ask(topic(id), id);
  }
  if (btn?.dataset.do) go(btn.dataset.do);
  if (e.target === $('modal')) $('modal').close();
});
$('line').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.isComposing && !e.shiftKey && e.keyCode !== 229) {
    e.preventDefault();
    $('ask').requestSubmit();
  }
});
$('line').addEventListener('input', () => {
  if (screen === 'staff') staffDraft = $('line').value;
  else draft = $('line').value;
  resize();
});
$('ask').addEventListener('submit', (e) => {
  e.preventDefault();
  const q = $('line').value.trim();
  if (!q || busy || changing) return;
  if (!cfg) {
    toast(t('服务连接中，请稍后重试。', 'Connecting. Please try again.'));
    return;
  }
  if (invalid(q)) {
    toast(privateNote());
    return;
  }
  if (screen === 'staff') change('message', { text: q });
  else ask(q);
});
async function init() {
  try {
    cfg = await api('config');
    token = sessionStorage.getItem('bg-session') || cfg.token;
    sessionStorage.setItem('bg-session', token);
    render();
    await refresh();
    if (open() && !busy && screen === 'home' && !draft) {
      screen = 'staff';
      seen = ticket.updated;
      render();
    }
    setInterval(() => {
      if (!document.hidden) refresh();
    }, 1500);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) refresh();
    });
  } catch (e) {
    failure(e);
    setTimeout(init, 4000);
  }
}
render();
init();
