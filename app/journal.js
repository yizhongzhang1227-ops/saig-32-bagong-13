'use strict';
// This is a property-only feed. It is never forwarded to the model or mixed
// with the neighbourhood guide. The server owns the public/private boundary.
(() => {
  const modal = $('journal');
  const kinds = {offer:['本店推荐','Featured'],event:['店内活动','Experiences'],notice:['住客通知','Notices']};
  const category = kind=>t(...kinds[kind]);
  const labels = {
    dining:['了解餐饮','Dining details'],tea:['了解万里茶道','The Tea Road'],breakfast:['早餐时段','Breakfast hours'],
    gym:['健身房信息','Gym details'],service:['客房服务','Room service'],desk:['联系前台','Reception']
  };
  const photos=[
    ['bread','灯下的面包台','The bread counter'],
    ['table','冬夜餐桌','Dinner at the table'],
    ['dessert','草莓树与甜品台','Strawberry tree and desserts']
  ];
  let slide=0;
  const viewer=document.createElement('dialog');
  viewer.id='dinner-view'; viewer.setAttribute('aria-label','巴公小酒馆 · Le Marchand');
  document.body.append(viewer);
  function zoom(step=0){
    slide=(slide+step+photos.length)%photos.length;
    const [key,z,e]=photos[slide];
    viewer.innerHTML='<img src="./dinner-'+key+'.webp" alt="'+t(z,e)+'"><div><button data-move="-1" aria-label="'+t('上一张','Previous')+'">‹</button><span>'+(slide+1)+' / 3　'+t(z,e)+'</span><button data-move="1" aria-label="'+t('下一张','Next')+'">›</button><button class="jn-exit" aria-label="'+t('关闭大图','Close photo')+'">'+ic('close')+'</button></div>';
    if(!viewer.open)viewer.showModal();
  }
  viewer.onclick=e=>{
    const b=e.target.closest('button');
    if(b?.dataset.move)zoom(Number(b.dataset.move));
    else if(e.target===viewer||b?.classList.contains('jn-exit'))viewer.close();
  };
  viewer.onkeydown=e=>{if(e.key==='ArrowRight')zoom(1);if(e.key==='ArrowLeft')zoom(-1)};
  viewer.onclose=()=>{
    const el=modal.querySelector('.jn-gallery');
    if(el)el.outerHTML=gallery();
  };
  let start=null;
  viewer.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true});
  viewer.addEventListener('touchend',e=>{
    if(!start)return;
    const end=e.changedTouches[0],dx=end.clientX-start.clientX;
    if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(end.clientY-start.clientY))zoom(dx<0?1:-1);
    start=null;
  },{passive:true});
  function gallery(){
    const [key,z,e]=photos[slide];
    const label=t(z,e);
    return '<div class="jn-gallery"><button class="jn-zoom" data-zoom="1"><img class="jn-photo" src="./dinner-'+key+'.webp" alt="'+label+'"><span>'+t("查看大图","Full photo")+ic("out")+'</span></button>'+
      '<div class="jn-thumbs">'+photos.map(([n,zh,en],i)=>'<button data-photo="'+i+'" aria-pressed="'+(i===slide)+'" aria-label="'+t(zh,en)+'"><img src="./dinner-'+n+'.webp" alt=""></button>').join('')+
      '<span aria-live="polite">'+(slide+1)+' / 3　'+label+'</span></div></div>';
  }
  const artwork = row=>row.id==='supper'?'dinner-bread.webp':({dining:'bistro.webp',breakfast:'morning.webp',tea:'hankou.webp'}[row.topic] || 'hankou.webp');
  const stamp = row=>esc(row.stamp.replaceAll('-','.'));
  const title = row=>esc(row[lang]);
  const content = row=>esc(t(row.bodyZh,row.bodyEn));
  const more = ()=>'<span class="jn-chevron">'+ic('arrow')+'</span>';
  let items=[], filter='all', cursor=0, active='', lastKey='', version=0, loading=true, failed=false;

  function paint(){
    const host=$('bulletin-strip');
    if(!host)return;
    cursor=Math.max(0,Math.min(cursor,items.length-1));
    const row=items[cursor];
    if(!row){
      host.innerHTML=loading?'':'<button class="jn-empty" data-journal="list">'+ic('book')+t('酒店动态','Hotel news')+' · '+(failed?t('重新加载','Try again'):t('暂无更新','No updates'))+'</button>';
      return;
    }
    host.innerHTML='<div class="jn-feature"><button class="jn-headline" data-read="'+row.id+'">'+
      '<img src="./'+artwork(row)+'" alt=""><span class="jn-copy"><span class="jn-label">'+
      t('酒店动态','HOTEL NEWS')+'<span> / </span>'+(row.id==='supper'?t('晚餐实拍','Dinner photos'):category(row.kind))+'</span><b>'+title(row)+'</b></span></button>'+
      '<div class="jn-actions"><button data-journal="list">'+t('查看全部','View all')+ic('arrow')+'</button>'+
      (items.length>1?'<div class="jn-controls"><button data-step="-1" aria-label="'+t('上一条动态','Previous story')+'">‹</button><small>'+(cursor+1)+' / '+items.length+'</small><button data-step="1" aria-label="'+t('下一条动态','Next story')+'">›</button></div>':'')+
      '</div></div>';
  }
  function renderJournal(){
    const row=items.find(r=>r.id===active);
    const y=modal.scrollTop;
    const headings=t('酒店动态','Hotel news');
    const langBtn='<button class="jn-lang" data-journal="lang">'+t('EN','中')+'</button>';
    const top='<div class="jn-top">'+(row?'<button class="jn-back" data-journal="back">'+ic('back')+headings+'</button>':'<span>BAGONG　/　NEWS</span>')+
      '<div>'+langBtn+'<button data-journal="close" class="jn-close" aria-label="'+t('关闭','Close')+'">'+ic('close')+'</button></div></div>';
    let body='';
    if(row) {
      const source=row.rev===1 && ['bistro','museum','weekend'].includes(row.id)
        ? sourceLink(row.id==='weekend'?hotel:'https://news.hubeidaily.net/pc/c_3412620.html',t('资料出处','Source')) : '';
      body='<div class="jn-story">'+(row.id==='supper'?gallery():'<img class="jn-photo" src="./'+artwork(row)+'" alt="">')+'<div class="jn-meta">'+(row.id==='supper'?t('本店晚餐实拍　·　2026.12.18','Photographed at the hotel　·　18 Dec 2026'):category(row.kind)+'　·　'+stamp(row))+'</div>'+
        '<h2 id="journal-title">'+title(row)+'</h2><p>'+content(row)+'</p><div class="jn-links">'+
        '<button class="solid" data-connect="'+row.topic+'">'+ic('headset')+t('咨询前台','Ask reception')+'</button>'+
        (row.topic==='desk'?'':'<button data-info="'+row.topic+'">'+t(...labels[row.topic])+ic('arrow')+'</button>')+
        '</div><div class="jn-source">'+source+'</div></div>';
    } else {
      const tabs=[['all',t('全部','All')],...Object.keys(kinds).map(k=>[k,category(k)])];
      const rows=items.filter(x=>filter==='all'||x.kind===filter);
      body='<h2 id="journal-title">'+headings+'</h2><div class="jn-tabs">'+tabs.map(([k,text])=>
        '<button data-filter="'+k+'" aria-pressed="'+(k===filter)+'">'+text+'</button>').join('')+'</div>';
      if(failed)body+='<button data-journal="retry" class="pill">'+t('动态加载失败，点此重试','Unable to load. Retry')+'</button>';
      else if(!rows.length)body+='<p class="jn-muted">'+(loading?t('正在加载…','Loading…'):t('这里暂时没有动态。','No updates in this category.'))+'</p>';
      else body+='<div class="jn-list">'+rows.map(r=>'<button class="jn-row" data-read="'+r.id+'">'+
        '<img alt="" src="./'+artwork(r)+'"><span class="jn-copy"><span class="jn-meta">'+category(r.kind)+'　·　'+stamp(r)+'</span>'+
        '<b>'+title(r)+'</b><span class="jn-lede">'+content(r)+'</span></span>'+more()+'</button>').join('')+'</div>';
    }
    modal.innerHTML=top+body+'<p class="jn-foot">'+(row?.id==='supper'?t('照片记录当晚用餐，菜品与布置以当天供应为准。','Photos show one evening. Dishes and decorations may change.'):t('本店演示专栏 · 晚餐为实拍，其余为 AI 示意图。','Hotel demo · Dinner photography, other images illustrated with AI.'))+'</p>';
    modal.scrollTop=y;
  }
  async function update(){
    const seq=++version;
    try{
      const response=await fetch('/api/news',{cache:'no-store',signal:AbortSignal.timeout(6000)});
      if(!response.ok)throw Error();
      const json=await response.json();if(seq!==version)return;
      const next=JSON.stringify(json.items);
      if(!failed&&lastKey===next)return;
      items=json.items;lastKey=next;loading=false;failed=false;cursor=0;
      if(active&&!items.some(x=>x.id===active)){active='';if(viewer.open)viewer.close();}
    } catch{
      if(seq!==version)return;
      loading=false;failed=true;items=[];active='';lastKey='';
    }
    paint();if(modal.open)renderJournal();
  }
  function openJournal(id=''){
    filter='all';active=id;slide=0;
    renderJournal();if(!modal.open)modal.showModal();
    modal.scrollTop=0;update();
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(e.target===modal){modal.close();return}
    if(!b)return;
    const d=b.dataset;
    if(d.step){
      cursor=(cursor+Number(d.step)+items.length)%items.length;paint();
      $('bulletin-strip')?.querySelector('[data-step="'+d.step+'"]')?.focus({preventScroll:true});return;
    }
    if(d.zoom){zoom();return}
    if(d.photo!==undefined){
      slide=Number(d.photo);
      const old=modal.querySelector('.jn-gallery');
      if(old){old.outerHTML=gallery();modal.querySelector('[data-photo="'+slide+'"]').focus({preventScroll:true});}
      return;
    }
    if(d.read){slide=0;if(!modal.open)openJournal(d.read);else{active=d.read;renderJournal();modal.scrollTop=0;}return}
    if(d.filter){filter=d.filter;renderJournal();modal.querySelector('[data-filter="'+filter+'"]').focus();return}
    if(d.connect||d.info){
      if(busy||changing)return;
      modal.close();
      if(d.connect){
        if(open())go('desk');else change('create',{lang,topic:d.connect});
      }else ask(topic(d.info),d.info);
      return;
    }
    switch(d.journal){
      case 'list':openJournal();break;
      case 'lang':go(lang==='zh'?'en':'zh');renderJournal();break;
      case 'close':modal.close();break;
      case 'back':active='';renderJournal();modal.scrollTop=0;break;
      case 'retry':update();break;
    }
  });
  window.bgJournal={
    paint,open:openJournal,
    matches:q=>!/(附近|周边|市区|全市|城里|新闻联播|武汉市|nearby|around town|city news)/i.test(q)&&
       /酒店动态|本店动态|店内活动|晚餐实拍|酒店新闻|酒店.*(?:活动|优惠|推荐|促销|通知|动态)|今天.*活动|店里.*活动|最新活动|本店.*优惠|^(?:news|活动|动态|优惠)[？?。!]*$|hotel news|hotel (?:offers|events|updates)|what.s on (?:at|in) (?:the |this )?hotel/i.test(q.trim())
  };
  update().then(()=>{
    const entry=new URLSearchParams(location.search).get('news');
    if(entry==='all'||items.some(x=>x.id===entry))openJournal(entry==='all'?'':entry);
  });
  setInterval(()=>{if(!document.hidden&&(screen==='home'||modal.open))update()},5000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)update()});
})();
