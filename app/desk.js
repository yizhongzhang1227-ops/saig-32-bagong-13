'use strict';
/* A native select keeps keyboard, screen reader and mobile picker behavior. */
;(() => {
  const root = document.documentElement;
  const key = 'saig.bagong.desk.appearance.v1';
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

const $ = (selector) => document.querySelector(selector);
const labels = { waiting: '待接单', active: '服务中', closed: '已结单', cancelled: '已撤回' };
const common = [
  ['问候', '您好，我是前台工作人员。请问有什么可以帮您？', 'Hello, this is the front desk. How can I help?'],
  [
    '稍候',
    '请稍等，我先为您核实，稍后在这里回复。',
    'Let me check that for you. I’ll get back to you here shortly.',
  ],
  ['确认需求', '还有什么需要我帮忙的吗？', 'Is there anything else I can help with?'],
  [
    '致意',
    '谢谢您的耐心，祝您在武汉度过愉快的一天。',
    'Thank you for your patience. Enjoy the rest of your day in Wuhan.',
  ],
];
const errors = {
  private_data: '请删去证件号码、联系方式或其他敏感信息后再发送。',
  invalid_text: '请检查内容，消息最多 500 字。',
  message_limit: '消息已达上限，请结束本次服务。如有需要，住客可重新转入。',
  not_open: '这张工单已结束。',
  not_found: '找不到这张工单，请刷新队列。',
};
const drafts = new Map();
let all = [],
  topics = new Map(),
  selected = '',
  tab = 'open';
let busy = false,
  polling = false,
  epoch = 0,
  queueKey = '',
  detailKey = '';
let connected = false;
const open = (t) => t.status === 'waiting' || t.status === 'active';
const person = (t) => (t.lang === 'en' ? '英文住客' : '中文住客');
const topic = (t) =>
  t.topic === 'service' ? '客房服务 · 请核实具体需求' : topics.get(t.topic)?.zh || '综合咨询';
const stamp = (time) =>
  new Date(time * 1000).toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
function el(type, cls, content) {
  const node = document.createElement(type);
  node.className = cls;
  if (content !== undefined) node.textContent = content;
  return node;
}
function choice() {
  return all.find((t) => t.id === selected);
}
function warn(message = '') {
  $('#error').textContent = message;
  $('#error').hidden = !message;
}
function controls() {
  const t = choice(),
    value = $('#reply').value;
  $('#length').textContent = value.length + ' / 500';
  $('#send').disabled = !connected || busy || !value.trim() || t?.status !== 'active';
  $('#accept').disabled = $('#close').disabled = !connected || busy;
  $('#reply').readOnly = busy;
}
function connection(ok) {
  connected = ok;
  const node = $('#connection');
  node.className = ok ? 'online' : 'offline';
  node.textContent = ok ? '已连接' : '重连中';
  controls();
}
function row(t) {
  const node = el('button', 'request');
  node.type = 'button';
  node.dataset.id = t.id;
  node.setAttribute('aria-current', String(t.id === selected));
  const top = el('span', 'row');
  top.append(el('b', '', person(t)), el('span', 'pill ' + t.status, labels[t.status]));
  const tail = el('span', 'row');
  tail.append(el('span', '', '#' + t.id), el('span', '', stamp(t.updated)));
  const last = t.messages[t.messages.length - 1];
  const text = last ? (last.role === 'staff' ? '前台 · ' : '') + last.text : topic(t);
  node.append(top, el('span', 'preview', text), tail);
  node.onclick = () => {
    if (busy) return;
    selected = t.id;
    render();
    $('#queue [aria-current=true]')?.focus({ preventScroll: true });
  };
  return node;
}
function renderQueue() {
  const opened = all.filter(open);
  const pending = opened.filter((t) => t.status === 'waiting').length;
  const shown = tab === 'open' ? opened : all.filter((t) => !open(t));
  if (!shown.some((t) => t.id === selected)) selected = shown[0]?.id || '';
  const key = JSON.stringify([tab, selected, all.map((t) => [t.id, t.status, t.updated, t.messages.length])]);
  if (queueKey === key) return;
  queueKey = key;
  $('#count').textContent = pending ? pending + ' 单待接' : '暂无待接';
  $('#ongoing').textContent = opened.length;
  $('#done').textContent = all.length - opened.length;
  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.tab === tab));
  });
  const list = $('#queue');
  const oldFocus = list.contains(document.activeElement) ? document.activeElement.dataset.id : '';
  list.replaceChildren(...shown.map(row));
  if (oldFocus)
    Array.from(list.children)
      .find((b) => b.dataset.id === oldFocus)
      ?.focus({ preventScroll: true });
  $('#queue-empty').hidden = !!shown.length;
  $('#queue-empty').textContent = tab === 'open' ? '暂无请求' : '暂无结束的工单';
}
function renderDetail() {
  const t = choice();
  $('#empty').hidden = !!t;
  $('#ticket').hidden = !t;
  if (!t) {
    $('#empty-title').textContent = tab === 'open' ? '等待住客转入' : '暂无服务记录';
    $('#empty-note').textContent =
      tab === 'open' ? '住客发起转接后，服务请求将出现在这里。' : '结束或撤回的工单在此短暂保留。';
    $('#reply').value = '';
    $('#messages').replaceChildren();
    detailKey = '';
    $('#ticket').dataset.id = '';
    return;
  }
  const key = JSON.stringify(t);
  if (key === detailKey) return;
  detailKey = key;
  const changed = $('#ticket').dataset.id !== t.id;
  $('#ticket').dataset.id = t.id;
  if (changed || !open(t)) warn();
  $('#number').textContent = '#' + t.id;
  $('#person').textContent = person(t);
  $('#state').textContent = labels[t.status];
  $('#state').className = 'pill ' + t.status;
  $('#topic').textContent = '咨询主题 · ' + topic(t);
  $('#transfer').textContent = stamp(t.created) + '  住客转入，未附带此前的问答内容';
  $('#accept').hidden = t.status !== 'waiting';
  $('#close').hidden = t.status !== 'active';
  $('#composer').hidden = t.status !== 'active';
  $('#read-only').hidden = t.status === 'active';
  $('#read-only').textContent = t.status === 'waiting' ? '接单后即可回复住客' : '本次服务已结束';
  $('#finish').hidden = open(t);
  $('#finish').textContent =
    stamp(t.updated) + (t.status === 'cancelled' ? '  住客撤回请求，消息已清空' : '  前台结束服务');
  const scroller = $('#history');
  const atEnd = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 60;
  $('#messages').replaceChildren(
    ...t.messages.map((m) => {
      const node = el('div', 'message ' + m.role);
      node.append(
        el('small', '', (m.role === 'guest' ? '住客' : '前台') + '  ·  ' + stamp(m.at)),
        el('div', 'bubble', m.text),
      );
      return node;
    }),
  );
  if (changed || atEnd) scroller.scrollTop = scroller.scrollHeight;
  if (changed || !open(t) || !$('#quick').childElementCount) {
    $('#reply').value = drafts.get(t.id) || '';
    $('#quick').replaceChildren(
      ...common.map((entry) => {
        const btn = el('button', '', entry[0]);
        btn.type = 'button';
        btn.title = entry[t.lang === 'en' ? 2 : 1];
        btn.onclick = () => {
          if (busy) return;
          const field = $('#reply');
          if (field.value.length + btn.title.length > 500) return warn(errors.invalid_text);
          field.setRangeText(btn.title, field.selectionStart, field.selectionEnd, 'end');
          field.dispatchEvent(new Event('input'));
          field.focus();
        };
        return btn;
      }),
    );
  }
}
function render() {
  for (const id of drafts.keys()) {
    if (!all.some((t) => t.id === id && open(t))) drafts.delete(id);
  }
  renderQueue();
  renderDetail();
  controls();
}
async function request(options) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const result = await fetch('/api/staff', { cache: 'no-store', signal: controller.signal, ...options });
    const data = await result.json();
    if (!result.ok) throw new Error(data.error || 'request_failed');
    return data;
  } finally {
    clearTimeout(timer);
  }
}
async function poll() {
  if (polling || busy) return;
  polling = true;
  const start = epoch;
  try {
    const data = await request();
    if (start !== epoch) return;
    all = data.tickets;
    topics = new Map(data.topics.map((item) => [item.id, item]));
    if (!connected) connection(true);
    render();
  } catch {
    if (start === epoch) connection(false);
  } finally {
    polling = false;
  }
}
function privateText(raw) {
  const text = raw.normalize('NFKC');
  return (
    /@|\d(?:[\s()./\-–—·_]*\d){5}|[〇零一二三四五六七八九幺两\d]{7,}|[PIV]<[A-Z]{3}/i.test(text) ||
    /(?:^|[^a-z0-9])(?=[a-z0-9]{7,18}(?![a-z0-9]))(?=(?:[a-z]*\d){3})[a-z0-9]+/i.test(text) ||
    /(?:passport|id\s*(?:number|no\.?)|证件号?|护照号?|身份证号?)[\s:#是为]*(?=[a-z\d]*\d)[a-z\d]{4,}/i.test(
      text,
    ) ||
    /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u200b-\u200f\u202a-\u202e\u2060-\u206f]/.test(text)
  );
}
async function action(kind) {
  if (busy || !connected || !choice()) return;
  const text = kind === 'reply' ? $('#reply').value.trim() : '';
  if (kind === 'reply' && !text) return;
  if (privateText(text)) return warn(errors.private_data);
  const id = selected;
  busy = true;
  epoch++;
  warn();
  controls();
  try {
    const { ticket } = await request({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action: kind, text }),
    });
    all = all.map((item) => (item.id === id ? ticket : item));
    if (kind === 'reply' || kind === 'close') {
      drafts.delete(id);
      $('#reply').value = '';
    }
    if (kind === 'close') tab = 'done';
    render();
    if (kind !== 'close') {
      $('#reply').focus({ preventScroll: true });
      $('#history').scrollTop = $('#history').scrollHeight;
    }
  } catch (err) {
    warn(errors[err.message] || '操作结果未确认，请检查连接和工单记录。');
  } finally {
    busy = false;
    controls();
    poll();
  }
}
document.querySelectorAll('[data-tab]').forEach(
  (btn) =>
    (btn.onclick = () => {
      if (busy || tab === btn.dataset.tab) return;
      tab = btn.dataset.tab;
      render();
    }),
);
$('#accept').onclick = () => action('accept');
$('#close').onclick = () => action('close');
$('#reply').oninput = (event) => {
  drafts.set(selected, event.target.value);
  warn();
  controls();
};
$('#reply').onkeydown = (event) => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing && event.keyCode !== 229) {
    event.preventDefault();
    action('reply');
  }
};
$('#composer').onsubmit = (event) => {
  event.preventDefault();
  action('reply');
};
poll();
setInterval(poll, 1500);
