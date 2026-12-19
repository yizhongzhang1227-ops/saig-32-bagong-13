'use strict';
(() => {
  const trigger = document.getElementById('open-news');
  if (!trigger || document.getElementById('news-editor')) return;
  const box = document.createElement('dialog');
  box.id = 'news-editor';
  box.setAttribute('aria-labelledby', 'news-title');
  trigger.setAttribute('aria-haspopup', 'dialog');
  document.body.append(box);
  const kinds = {offer:'店内推荐', event:'活动', notice:'通知'};
  const topics = {dining:'酒店餐饮', tea:'茶文化与展览', breakfast:'早餐', gym:'健身房', service:'客房服务', desk:'联系前台'};
  const messages = {
    private_data:'请移除证件、联系方式或外链。',
    invalid:'请核对中英文内容、字数与关联服务。',
    limit:'动态数量已达上限，请编辑已有内容。',
    conflict:'其他窗口已修改这条动态。请复制需要保留的内容，返回列表刷新后再编辑。'
  };
  const options = map => Object.entries(map).map(([id,label])=>'<option value="'+id+'">'+label+'</option>').join('');
  // Only fixed labels go in the template. All staff-entered content uses textContent/value.
  box.innerHTML = `
    <div class="ne-bar">
      <div><div class="ne-eyebrow">HOTEL NEWS</div><h2 id="news-title">酒店动态</h2></div>
      <button id="news-close" type="button" aria-label="关闭酒店动态">×</button>
    </div>
    <p class="ne-note">独立演示 · 发布内容仅在本机住客页展示，不会发往酒店或外部平台。</p>
    <div id="news-feedback" role="status" aria-live="polite"></div>
    <div id="news-overview">
      <div class="ne-bar"><span id="news-count"></span><div class="ne-actions">
        <button id="news-refresh">刷新</button><button id="news-new" class="ne-main">＋ 新建动态</button>
      </div></div>
      <div id="news-list"></div>
    </div>
    <form id="news-form" autocomplete="off" hidden>
      <div id="news-fields">
        <div class="ne-pair">
          <label>内容类别<select id="news-kind" name="kind">${options(kinds)}</select></label>
          <label>关联服务<select id="news-topic" name="topic">${options(topics)}</select></label>
        </div>
        <div class="ne-pair">
          <div>
            <label>中文标题<input id="news-zh" name="zh" maxlength="32" placeholder="最多 32 字" required></label>
            <label>中文正文<textarea id="news-bodyZh" name="bodyZh" maxlength="280" rows="5" required placeholder="说明本店提供的服务、地点和适用条件，最多 280 字"></textarea></label>
          </div>
          <div>
            <label>英文标题<input id="news-en" name="en" maxlength="80" placeholder="Up to 80 characters" required lang="en"></label>
            <label>英文正文<textarea id="news-bodyEn" name="bodyEn" maxlength="600" rows="5" required lang="en" placeholder="Include the venue and terms. Up to 600 characters."></textarea></label>
          </div>
        </div>
        <p class="ne-note">仅填写本酒店的内容。请核实活动和优惠条件，勿填写证件、联系方式或外部链接。</p>
      </div>
      <div id="news-sample" hidden></div>
      <div class="ne-bottom">
        <button type="button" id="news-back">返回列表</button>
        <div class="ne-actions">
          <button type="button" id="news-preview">双语预览</button>
          <button type="submit" id="news-save">保存草稿</button>
          <button type="button" id="news-publish" class="ne-main">发布到住客端</button>
        </div>
      </div>
    </form>`;
  const el = id => box.querySelector('#news-'+id);
  const form = el('form');
  let busy=false, current=null, dirty=false;
  function node(tag,text,cls='') {
    const n=document.createElement(tag);
    n.textContent=text;
    n.className=cls;
    return n;
  }
  function status(message='',error=false) {
    el('feedback').textContent=message;
    el('feedback').classList.toggle('ne-bad',error);
    if(error) box.scrollTop=0;
  }
  function rows(items) {
    current=null;
    dirty=false;
    form.reset();
    form.hidden=true;
    el('overview').hidden=false;
    el('title').textContent='酒店动态';
    el('count').textContent=items.filter(x=>x.live).length+' 条展示中 · 共 '+items.length+' 条';
    const list=el('list');
    list.replaceChildren();
    if (!items.length) list.append(node('p','还没有动态，试试添加本店服务推荐。','ne-note'));
    for (const item of items) {
      const row=node('article','','ne-item');
      const copy=node('div','','ne-copy');
      const meta=node('div','','ne-meta');
      const badge=node('span',item.live?'展示中':'未发布',item.live?'ne-live':'ne-off');
      meta.append(badge,node('span',kinds[item.kind]),node('span',item.stamp));
      copy.append(meta,node('h3',item.zh),node('p',item.en));
      const actions=node('div','','ne-actions');
      const edit=node('button','编辑'), toggle=node('button',item.live?'下架':'发布');
      edit.dataset.edit=item.id;
      toggle.dataset.toggle=item.id;
      edit.onclick=()=>editItem(item);
      toggle.onclick=()=>request({...item,live:!item.live});
      actions.append(edit,toggle);
      row.append(copy,actions);
      list.append(row);
    }
    box.scrollTop=0;
  }
  async function request(entry) {
    if (busy) return;
    const currentWasDraft=!!current && !current.live;
    busy=true;
    box.setAttribute('aria-busy','true');
    status(entry?'正在保存…':'正在读取…');
    const disabled=Array.from(box.querySelectorAll('input,button,select,textarea'));
    disabled.forEach(n=>n.disabled=true);
    try {
      const init={cache:'no-store',signal:AbortSignal.timeout(8000)};
      if(entry) {
        const {id,kind,zh,en,bodyZh,bodyEn,topic,live,rev}=entry;
        Object.assign(init,{method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({id,kind,zh,en,bodyZh,bodyEn,topic,live,rev})});
      }
      const res=await fetch('/api/news',init);
      const data=await res.json();
      if(!res.ok || !Array.isArray(data.items))throw new Error(data.error);
      rows(data.items);
      status(!entry?'':entry.live?'已发布，可在本机住客页查看。':currentWasDraft?'已保存，未发布。':'已下架，住客页不再展示。');
    } catch(err) {
      status(messages[err.message] || (entry?'未确认保存结果，请返回列表刷新核对。':'读取失败，请检查本机服务后刷新。'),true);
    } finally {
      busy=false;
      disabled.forEach(n=>n.disabled=false);
      box.removeAttribute('aria-busy');
    }
  }
  function editItem(item) {
    status();
    current=item;
    dirty=false;
    el('overview').hidden=true;
    form.hidden=false;
    el('title').textContent=item.id?'编辑动态':'新建动态';
    for (const key of ['kind','topic','zh','en','bodyZh','bodyEn'])el(key).value=item[key]||'';
    el('save').textContent=item.live?'保存并更新':'保存草稿';
    el('save').classList.toggle('ne-main',!!item.live);
    el('publish').hidden=!!item.live;
    showPreview(false);
    el('zh').focus();
  }
  function draft() {
    if(!current || busy || !form.reportValidity())return;
    const entry={id:current.id,rev:current.rev,live:current.live};
    for(const key of ['kind','topic','zh','en','bodyZh','bodyEn']){
      const value=el(key).value.trim();
      if(!value){status('请完整填写双语内容。',true);el(key).focus();return;}
      if(/https?:|www\.|@|(?:\d[.( )+-]*){6}|护照号|身份证号|证件号|微信号|passport number|id number|(?:[a-z0-9-]+\.)+(?:com|org|net|cn|io|co|edu)\b/i.test(value.normalize('NFKC'))){
        status(messages.private_data,true);el(key).focus();return;
      }
      entry[key]=value;
    }
    return entry;
  }
  function showPreview(on) {
    status();
    if(on) {
      const item=draft();
      if(!item)return;
      const panel=el('sample');
      panel.replaceChildren(node('div',kinds[item.kind]+' · '+topics[item.topic],'ne-eyebrow'));
      for(const [title,body,lang] of [[item.zh,item.bodyZh,'zh-CN'],[item.en,item.bodyEn,'en']]){
        const block=node('article','','ne-card');
        block.lang=lang;
        block.append(node('h3',title),node('p',body));
        panel.append(block);
      }
    }
    el('fields').hidden=on;
    el('sample').hidden=!on;
    el('preview').textContent=on?'继续编辑':'双语预览';
    box.scrollTop=0;
  }
  function leave() {
    return !busy && (!dirty || window.confirm('当前改动尚未保存，放弃本次编辑吗？'));
  }
  form.oninput=()=>{dirty=true;status()};
  form.onsubmit=e=>{e.preventDefault();const d=draft();if(d)request(d)};
  el('publish').onclick=()=>{const d=draft();if(d)request({...d,live:true})};
  el('preview').onclick=()=>showPreview(el('sample').hidden);
  el('new').onclick=()=>editItem({id:'',rev:0,live:false,kind:'offer',topic:'dining'});
  el('refresh').onclick=()=>request();
  el('back').onclick=()=>{if(leave()){form.hidden=true;el('overview').hidden=false;dirty=false;el('title').textContent='酒店动态';request()}};
  el('close').onclick=()=>{if(leave())box.close()};
  box.oncancel=e=>{if(!leave())e.preventDefault()};
  trigger.onclick=()=>{if(!box.open){rows([]);box.showModal();request()}};
  if(new URLSearchParams(location.search).get('panel')==='news')trigger.click();
})();
