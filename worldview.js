(() => {
  'use strict';
  const list = typeof albums !== 'undefined' && Array.isArray(albums) ? albums : (window.GALLERY_ALBUMS || window.albums || []);
  const map = window.ALBUM_WORLDVIEW_TAGS || {};
  const tagsOf = a => map[a.id] || [];
  const make = (tag, cls, text) => {const e=document.createElement(tag); if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
  const normalize = s => String(s||'').normalize('NFKC').toLocaleLowerCase().trim();
  const tagUrl = tag => 'archive.html?tag='+encodeURIComponent(tag)+'#worldview';
  function tagLinks(a){const row=make('div','worldview-tags');for(const tag of tagsOf(a)){const link=make('a','', '#'+tag);link.href=tagUrl(tag);row.append(link);}return row;}
  const detail=document.getElementById('worldview-detail');
  if(detail){const id=new URLSearchParams(location.search).get('id');const album=list.find(a=>a.id===id);if(album&&tagsOf(album).length){detail.hidden=false;detail.append(make('div','worldview-detail-label','WORLDVIEW TAGS'),tagLinks(album));}return;}
  const panel=document.getElementById('worldview');if(!panel)return;if(!list.length||!list.some(a=>tagsOf(a).length)){document.getElementById('worldview-status').textContent='世界観タグを読み込めませんでした。ページの再読み込み、または更新ファイルの配置を確認してください。';return;}
  const original=document.querySelector('.archive-groups'),results=document.getElementById('worldview-results'),input=document.getElementById('worldview-query'),status=document.getElementById('worldview-status'),popular=document.getElementById('worldview-popular'),all=document.getElementById('worldview-all-tags');
  const artistButtons=[...document.querySelectorAll('.room-filter [data-filter]')];
  let selected=new Set(new URLSearchParams(location.search).getAll('tag').filter(t=>list.some(a=>tagsOf(a).includes(t))));
  let showAll=new URLSearchParams(location.search).get('view')==='tags';
  input.value=new URLSearchParams(location.search).get('q')||'';
  let artist=artistButtons.find(b=>b.classList.contains('is-active'))?.dataset.filter||'all';
  const counts=new Map();for(const a of list)for(const t of tagsOf(a))counts.set(t,(counts.get(t)||0)+1);
  const order=[...counts.keys()].sort((a,b)=>counts.get(b)-counts.get(a)||a.localeCompare(b,'ja'));
  const preferred=['仮面舞踏会','童話','宝石','星座','食虫植物','熱帯魚','楽器擬人化','悪魔','神への反逆','黒薔薇','カジノ','和幻想'].filter(t=>counts.has(t));
  function buttonFor(t){const b=make('button','', '#'+t+' ('+counts.get(t)+')');b.type='button';b.dataset.tag=t;b.setAttribute('aria-pressed',String(selected.has(t)));b.addEventListener('click',()=>{selected.has(t)?selected.delete(t):selected.add(t);update();});return b;}
  for(const t of preferred)popular.append(buttonFor(t));for(const t of order)all.append(buttonFor(t));
  function future(a){const m=String(a.release||'').match(/^(\d{4})[.\/-](\d{1,2})[.\/-](\d{1,2})$/);return m&&Date.now()<Date.parse(`${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}T00:00:00+09:00`);}
  function card(a){const c=make('article','worldview-card'),link=make('a');link.href='detail.html?id='+encodeURIComponent(a.id);if(a.art){const img=make('img');img.src=a.art;img.alt=a.title+' ジャケット';img.loading='lazy';link.append(img);}link.append(make('h3','',a.title),make('small','',a.release||''));c.append(link);if(future(a))c.append(make('div','worldview-release','リリース前'));const tags=tagLinks(a);for(const t of tags.querySelectorAll('a'))t.addEventListener('click',e=>{e.preventDefault();const tag=new URL(t.href,location.href).searchParams.get('tag');selected=new Set([tag]);input.value='';update();panel.scrollIntoView({block:'start'});});c.append(tags);return c;}
  function update(){const query=normalize(input.value).replace(/^#/,'');const active=showAll||selected.size>0||!!query;original.classList.toggle('worldview-hidden',active);results.hidden=!active;panel.querySelectorAll('[data-tag]').forEach(b=>b.setAttribute('aria-pressed',String(selected.has(b.dataset.tag))));document.getElementById('worldview-show-all').setAttribute('aria-pressed',String(showAll));results.replaceChildren();const matches=list.filter(a=>(artist==='all'||a.artist===artist)&&[...selected].every(t=>tagsOf(a).includes(t))&&(!query||normalize([a.title,a.reading,a.artist,a.theme,...tagsOf(a),...(a.tracks||[])].join(' ')).includes(query)));status.textContent=active?`${matches.length} / ${list.filter(a=>artist==='all'||a.artist===artist).length} 作品${selected.size?' · '+[...selected].map(t=>'#'+t).join(' + '):''}`:'複数タグを選択すると、すべてに該当する作品を表示します。';if(active){if(!matches.length)results.append(make('p','worldview-empty','該当する作品はありません。タグやキーワードを変えてみてください。'));for(const name of [...new Set(matches.map(a=>a.artist))].sort((a,b)=>a==='越黒リタ'?-1:b==='越黒リタ'?1:a.localeCompare(b))){results.append(make('h2','',name));const grid=make('div','worldview-result-grid');const group=matches.filter(a=>a.artist===name).sort((a,b)=>String(b.release||'').localeCompare(String(a.release||'')));for(const a of group)grid.append(card(a));results.append(grid);}}
    const url=new URL(location.href);url.searchParams.delete('tag');for(const t of selected)url.searchParams.append('tag',t);if(input.value.trim())url.searchParams.set('q',input.value.trim());else url.searchParams.delete('q');if(showAll)url.searchParams.set('view','tags');else url.searchParams.delete('view');history.replaceState(null,'',url.pathname+url.search+url.hash);
  }
  input.addEventListener('input',update);document.getElementById('worldview-clear').addEventListener('click',()=>{selected.clear();input.value='';showAll=false;update();});document.getElementById('worldview-show-all').addEventListener('click',()=>{showAll=!showAll;update();});artistButtons.forEach(b=>b.addEventListener('click',()=>{artist=b.dataset.filter;update();}));update();
})();
