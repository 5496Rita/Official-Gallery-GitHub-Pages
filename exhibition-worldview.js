(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const root=$('worldview-exhibition'); if(!root)return;
  const albums=(Array.isArray(window.GALLERY_ALBUMS)?window.GALLERY_ALBUMS:[]).filter(a=>a?.id&&a?.title);
  const am=window.ALBUM_WORLDVIEW_TAGS||{},tm=window.TRACK_WORLDVIEW_TAGS||{};
  const artist=a=>/croveil/i.test(a.artist||a.project||'')?'CROVEIL':'越黒リタ';
  const tags=a=>am[a.id]||[];
  const norm=v=>String(v??'').normalize('NFKC').toLocaleLowerCase().trim();
  const tracks=albums.flatMap(a=>(Array.isArray(a.tracks)?a.tracks:[]).map((t,i)=>({a,i,title:typeof t==='string'?t:t?.title||'',tags:tm[a.id]?.[i]||[]})).filter(t=>t.title));
  const keywords=new Set([...albums.flatMap(tags),...tracks.flatMap(t=>t.tags)]);
  const params=new URLSearchParams(location.search);
  const selected=new Set([...params.getAll('theme'),...params.getAll('tag')].filter(t=>keywords.has(t)));
  let mode=['all','album','track'].includes(params.get('kind'))?params.get('kind'):'all';
  let chosenArtist=['越黒リタ','CROVEIL'].includes(params.get('artist'))?params.get('artist'):'all';
  const relatedToggle=$('ew-related');
  relatedToggle.checked=params.get('related')!=='0';
  const input=$('ew-query'); input.value=params.get('q')||'';$('ew-artist').value=chosenArtist;
  const el=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
  const preferred=['仮面舞踏会','童話','タロット','恋人','カジノ','トランプ','ことわざ','宝石','食虫植物','星座','天使','悪魔','楽器擬人化','熱帯魚','和幻想','神への反逆'];
  const active=()=>selected.size>0||!!input.value.trim()||mode!=='all'||chosenArtist!=='all';
  function btn(t){const b=el('button','#'+t);b.type='button';b.dataset.theme=t;b.setAttribute('aria-pressed',String(selected.has(t)));b.addEventListener('click',()=>{selected.has(t)?selected.delete(t):selected.add(t);update();});return b;}
  for(const t of preferred.filter(t=>keywords.has(t)))$('ew-featured').append(btn(t));
  for(const t of [...keywords].sort((a,b)=>a.localeCompare(b,'ja')))$('ew-tags').append(btn(t));
  // Related covers are recommendations, not exact search hits. Compare only
  // the curated album tags and the tags of the matching tracks.
  const profiles=new Map(albums.map(a=>[a.id,new Set([...tags(a),...tracks.filter(t=>t.a.id===a.id).flatMap(t=>t.tags)])]));
  const frequency=new Map();
  for(const ts of profiles.values())for(const t of ts)frequency.set(t,(frequency.get(t)||0)+1);
  function relatedFor(exact,matchingTracks,allowed){
    if(!relatedToggle.checked||!exact.length||exact.length>=6)return [];
    const exactIds=new Set(exact.map(a=>a.id));
    const seed=new Set([...selected,...exact.flatMap(tags),...matchingTracks.flatMap(t=>t.tags)]);
    const preferredTags=new Set(exact.flatMap(tags));
    return albums.filter(a=>allowed(a)&&!exactIds.has(a.id)).map(a=>{
      const primary=new Set(tags(a));
      const shared=[...seed].filter(t=>profiles.get(a.id).has(t));
      const weight=t=>Math.log(1+albums.length/(frequency.get(t)||1))*(selected.has(t)?3:preferredTags.has(t)?2:1)*(primary.has(t)?1.6:1);
      shared.sort((a,b)=>weight(b)-weight(a));
      return {album:a,reason:shared.slice(0,2),score:shared.reduce((sum,t)=>sum+weight(t),0)};
    }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.album.title.localeCompare(b.album.title)).slice(0,6-exact.length);
  }
  function compute(){
    const terms=norm(input.value).replace(/#/g,'').split(/\s+/).filter(Boolean);
    const has=ts=>[...selected].every(t=>ts.includes(t));
    const query=vs=>terms.every(t=>norm(vs.join(' ')).includes(t));
    const allowed=a=>chosenArtist==='all'||artist(a)===chosenArtist;
    const aa=mode==='track'?[]:albums.filter(a=>allowed(a)&&has(tags(a))&&query([a.title,a.reading,artist(a),...tags(a)]));
    const tt=mode==='album'?[]:tracks.filter(t=>allowed(t.a)&&has(t.tags)&&query([t.title,t.a.title,artist(t.a),...t.tags]));
    const ids=new Set([...aa.map(a=>a.id),...tt.map(t=>t.a.id)]);
    const exact=albums.filter(a=>ids.has(a.id));
    const related=active()?relatedFor(exact,tt,allowed):[];
    return {active:active(),albums:exact,related,tracks:tt,albumCount:aa.length};
  }
  function future(a){const m=String(a.release||'').match(/^(\d{4})[./-](\d{1,2})[./-](\d{1,2})$/);return !m||Date.now()<Date.parse(`${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}T00:00:00+09:00`);}
  function persist(){const u=new URL(location.href);u.searchParams.delete('tag');u.searchParams.delete('theme');for(const t of selected)u.searchParams.append('theme',t);for(const [k,v,def] of [['kind',mode,'all'],['artist',chosenArtist,'all'],['q',input.value.trim(),'']]){if(v===def)u.searchParams.delete(k);else u.searchParams.set(k,v);}if(relatedToggle.checked)u.searchParams.delete('related');else u.searchParams.set('related','0');try{history.replaceState(null,'',u.pathname+u.search+u.hash);}catch(_){} }
  function update(){
    const result=compute();window.EXHIBITION_WORLDVIEW=result;
    root.querySelectorAll('[data-theme]').forEach(b=>b.setAttribute('aria-pressed',String(selected.has(b.dataset.theme))));
    root.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    $('ew-active').hidden=!result.active;
    $('ew-status').textContent=result.albums.length?`該当 ${result.albums.length} ジャケット（${result.albumCount} アルバム / ${result.tracks.length} 曲）${result.related.length?` ＋ 関連 ${result.related.length} 作品`:""}`:'該当する作品はありません。テーマやキーワードを変更してください。';
    $('ew-selected').replaceChildren(...[...selected].map(btn));
    $('ew-songs').hidden=!result.active||!result.tracks.length;
    const list=$('ew-song-list');list.replaceChildren();
    if(result.active)for(const t of result.tracks){const a=el('a');a.href=`detail.html?id=${encodeURIComponent(t.a.id)}&from=exhibition&track=${t.i}#work-tracks`;a.textContent=`${t.title} — ${t.a.title}${future(t.a)?'（リリース前）':''}`;list.append(a);}
    persist();window.dispatchEvent(new Event('exhibition:filter'));
  }
  function reset(){selected.clear();input.value='';mode='all';chosenArtist='all';$('ew-artist').value='all';$('ew-songs').open=false;update();}
  relatedToggle.addEventListener('change',update);
  input.addEventListener('input',update);$('ew-artist').addEventListener('change',e=>{chosenArtist=e.target.value;update();});
  root.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.mode;update();}));
  $('ew-clear').addEventListener('click',reset);$('ew-reset').addEventListener('click',reset);
  if(active())$('ew-panel').open=true;
  update();
})();
