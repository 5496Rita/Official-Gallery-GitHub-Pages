(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const root = $('worldview-exhibition'); if (!root) return;
  const albums = (Array.isArray(window.GALLERY_ALBUMS) ? window.GALLERY_ALBUMS : typeof window.albums !== 'undefined' && Array.isArray(window.albums) ? window.albums : []).filter(a=>a?.id&&a?.title);
  const am = window.ALBUM_WORLDVIEW_TAGS || {}, tm = window.TRACK_WORLDVIEW_TAGS || {};
  const el = (tag, cls, text) => {const e=document.createElement(tag); if(cls)e.className=cls; if(text!==undefined)e.textContent=text; return e;};
  const norm = v => String(v??'').normalize('NFKC').toLocaleLowerCase().trim();
  const artist = a => /croveil/i.test(a.artist||a.project||'')?'CROVEIL':'越黒リタ';
  const tags = (a,i) => i===undefined ? am[a.id]||[] : tm[a.id]?.[i]||[];
  const trackTitle = t => typeof t==='string'?t:t?.title||'';
  const tracks = albums.flatMap(a=>(Array.isArray(a.tracks)?a.tracks:[]).map((t,i)=>({a,i,title:trackTitle(t),tags:tags(a,i)})).filter(t=>t.title));
  if (!albums.length) {$('ew-status').textContent='作品データを読み込めませんでした。ページを再読み込みしてください。';return;}
  if (!Object.keys(am).length||!Object.keys(tm).length){$('ew-status').textContent='タグデータの一部が読み込めませんでした。更新ファイルを確認してください。';return;}
  const keywords = new Set([...albums.flatMap(a=>tags(a)),...tracks.flatMap(t=>t.tags)]);
  const params=new URLSearchParams(location.search);
  let selected=new Set(params.getAll('theme').filter(t=>keywords.has(t)));
  let mode=['all','album','track'].includes(params.get('kind'))?params.get('kind'):'all';
  let chosenArtist=['越黒リタ','CROVEIL'].includes(params.get('artist'))?params.get('artist'):'all';
  let random=false, limitA=12,limitT=16;
  const input=$('ew-query');input.value=params.get('q')||''; $('ew-artist').value=chosenArtist;
  const shuffle = arr => {const out=[...arr];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;};
  const future=a=>{const m=String(a.release||'').match(/^(\d{4})[./-](\d{1,2})[./-](\d{1,2})$/);return !m||Date.now()<Date.parse(`${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}T00:00:00+09:00`);};
  const url=(a,i)=>`detail.html?id=${encodeURIComponent(a.id)}&from=exhibition${i===undefined?'':`&track=${i}#work-tracks`}`;
  function cover(a){const img=el('img');img.src=`covers/thumbs/${encodeURIComponent(a.id)}.webp`;img.alt=a.title+' ジャケット';img.loading='lazy';img.addEventListener('error',()=>{if(a.art)img.src=a.art;},{once:true});return img;}
  function changeTag(t,exclusive=false){if(exclusive){selected=new Set([t]);input.value='';}else if(selected.has(t))selected.delete(t);else selected.add(t);reset();}
  function tagButton(t,active=selected.has(t)){const b=el('button','',`#${t}`);b.type='button';b.dataset.theme=t;b.setAttribute('aria-pressed',String(active));b.addEventListener('click',()=>changeTag(t));return b;}
  function tagRow(list){const row=el('div','ew-tags');for(const t of list)row.append(tagButton(t));return row;}
  const feature=[['仮面舞踏会','phantom-masquerade','MASQUERADE'],['童話','marchen-labyrinth','FAIRY TALES'],['タロット','arcana-amoris','TAROT'],['カジノ','nocturne-royale','CASINO'],['宝石','crown-of-jewel','JEWELS'],['食虫植物','devouring-eden','DEVOURING EDEN'],['星座','celestial-diamond','CONSTELLATIONS'],['悪魔','daemonia','DEMONS']];
  for(const [t,id,en] of feature){if(!keywords.has(t))continue;const a=albums.find(a=>a.id===id);const b=el('button','ew-tile');b.type='button';b.dataset.theme=t;b.setAttribute('aria-pressed','false');if(a)b.append(cover(a));const label=el('span','',t);label.append(el('small','',en));b.append(label);b.addEventListener('click',()=>{if(selected.size===1&&selected.has(t)){selected.clear();reset();}else changeTag(t,true);});$('ew-featured').append(b);}
  for(const t of [...keywords].sort((a,b)=>a.localeCompare(b,'ja')))$('ew-tags').append(tagButton(t));
  function albumCard(a){const c=el('article','ew-album'),link=el('a');link.href=url(a);link.append(cover(a),el('h4','',a.title),el('small','',artist(a)+' · '+(a.release||'日程未定')));c.append(link);if(future(a))c.append(el('span','ew-release','リリース前'));c.append(tagRow(tags(a)));return c;}
  function trackCard(t){const c=el('article','ew-track'),art=el('a');art.href=url(t.a,t.i);art.append(cover(t.a));const info=el('div'),link=el('a');link.href=url(t.a,t.i);link.append(el('h4','',t.title),el('small','',`${t.a.title} · ${String(t.i+1).padStart(2,'0')} · ${artist(t.a)}`));info.append(link);if(future(t.a))info.append(el('span','ew-release','リリース前'));info.append(tagRow(t.tags));c.append(art,info);return c;}
  const matchesArtist=a=>chosenArtist==='all'||artist(a)===chosenArtist;
  const queryTerms=()=>norm(input.value).replace(/#/g,'').split(/\s+/).filter(Boolean);
  const allOf=ts=>[...selected].every(t=>ts.includes(t));
  const matchesQuery=(terms,values)=>{const s=norm(values.join(' '));return terms.every(t=>s.includes(t));};
  let orderedA=[],orderedT=[];
  function compute(){const terms=queryTerms();orderedA=albums.filter(a=>matchesArtist(a)&&allOf(tags(a))&&matchesQuery(terms,[a.title,a.reading,artist(a),...tags(a)]));orderedT=tracks.filter(t=>matchesArtist(t.a)&&allOf(t.tags)&&matchesQuery(terms,[t.title,t.a.title,artist(t.a),...t.tags]));if(random){orderedA=shuffle(orderedA);orderedT=shuffle(orderedT);}}
  function persist(){const u=new URL(location.href);u.searchParams.delete('theme');for(const t of selected)u.searchParams.append('theme',t);for(const [k,v,def] of [['kind',mode,'all'],['artist',chosenArtist,'all'],['q',input.value.trim(),'']]){if(v===def)u.searchParams.delete(k);else u.searchParams.set(k,v);}try{history.replaceState(null,'',u.pathname+u.search+u.hash);}catch(_){} }
  function draw(){root.querySelectorAll('[data-theme]').forEach(b=>b.setAttribute('aria-pressed',String(selected.has(b.dataset.theme))));root.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(mode===b.dataset.mode)));$('ew-selected').replaceChildren(...[...selected].map(t=>tagButton(t,true)));$('ew-reset-order').hidden=!random;$('ew-status').textContent=`${mode==='track'?'':`${orderedA.length} アルバム`}${mode==='all'?' / ':''}${mode==='album'?'':`${orderedT.length} 曲`}${random?' · RANDOM SELECTION':''}${selected.size?' · '+[...selected].map(t=>'#'+t).join(' + '):''}`;
    const results=$('ew-results');results.replaceChildren();
    function section(items,label,cls,limit,card,more){results.append(el('h3','ew-results-heading',`${label} — ${items.length}`));if(!items.length){results.append(el('p','ew-empty','該当する作品はありません。'));return;}const grid=el('div',cls);for(const item of items.slice(0,limit))grid.append(card(item));results.append(grid);if(items.length>limit){const b=el('button','ew-more',`もっと見る（残り ${items.length-limit}）`);b.type='button';b.addEventListener('click',more);results.append(b);}}
    if(mode!=='track')section(orderedA,'ALBUMS','ew-grid',limitA,albumCard,()=>{limitA+=12;draw();});
    if(mode!=='album')section(orderedT,'SONGS','ew-list',limitT,trackCard,()=>{limitT+=16;draw();});
  }
  function reset(){random=false;limitA=12;limitT=16;compute();draw();persist();}
  input.addEventListener('input',reset);$('ew-artist').addEventListener('change',e=>{chosenArtist=e.target.value;reset();});
  root.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.mode;reset();}));
  $('ew-clear').addEventListener('click',()=>{selected.clear();input.value='';mode='all';chosenArtist='all';$('ew-artist').value='all';reset();});
  $('ew-shuffle').addEventListener('click',()=>{random=true;limitA=6;limitT=8;compute();draw();});$('ew-reset-order').addEventListener('click',reset);
  $('ew-back-top').addEventListener('click',e=>{e.preventDefault();window.scrollTo({top:0,behavior:'smooth'});});
  reset();
})();
