/* SOUL RESONANCE / SOUL MIRROR — recommendations from the existing worldview tags. */
(() => {
  'use strict';
  const unique = items => Array.isArray(items)
    ? [...new Set(items.filter(x=>typeof x==='string').map(x=>x.trim()).filter(Boolean))]
    : [];
  const intersect = (a,b) => {const set=new Set(b);return a.filter(x=>set.has(x));};
  const artistName = album => {
    const value=String(album?.artist||album?.project||'');
    if(/croveil/i.test(value))return 'CROVEIL';
    if(/越黒リタ|闇姫P|koshikuro\s*rita/i.test(value))return '越黒リタ';
    return '';
  };
  const opposite = artist => artist==='CROVEIL'?'越黒リタ':artist==='越黒リタ'?'CROVEIL':'';
  const trackTitle = track => String(typeof track==='string'?track:track?.title||'').trim();
  function released(album, now=new Date()) {
    const m=String(album?.release||'').match(/^(\d{4})[./-](\d{1,2})[./-](\d{1,2})$/);
    if(!m)return false;
    const iso=m[1]+'-'+m[2].padStart(2,'0')+'-'+m[3].padStart(2,'0');
    const utc=Date.parse(iso+'T00:00:00Z');
    if(!Number.isFinite(utc)||new Date(utc).toISOString().slice(0,10)!==iso)return false;
    return now.getTime()>=Date.parse(iso+'T00:00:00+09:00');
  }
  function buildCatalogue(albums, albumTags={}, trackTags={}, now=new Date()) {
    const records=[], seen=new Set();
    for(const album of Array.isArray(albums)?albums:[]) {
      const artist=artistName(album);
      if(!album?.id||!album.title||!artist||!released(album,now)||seen.has(album.id))continue;
      seen.add(album.id);
      const tags=unique(albumTags[album.id]);
      for(const [index,track] of (Array.isArray(album.tracks)?album.tracks:[]).entries()) {
        const title=trackTitle(track);
        if(!title)continue;
        records.push({album,artist,index,title,key:album.id+':'+index,trackTags:unique(trackTags[album.id]?.[index]),albumTags:tags});
      }
    }
    return records;
  }
  function sourceRecord(album, tracks, index, albumTags, trackTags) {
    const title=trackTitle(tracks[index]);
    if(!title)return null;
    const catalogTracks=Array.isArray(album.tracks)?album.tracks:[];
    // Lyric data can be updated independently from the lightweight catalogue.
    // Never assign a different song's index-based tags to the current song.
    let catalogIndex=index;
    if(trackTitle(catalogTracks[index])!==title) {
      const matches=catalogTracks.map((t,i)=>trackTitle(t)===title?i:-1).filter(i=>i>=0);
      catalogIndex=matches.length===1?matches[0]:-1;
    }
    return {album,artist:artistName(album),index,title,key:album.id+':'+index,
      trackTags:catalogIndex>=0?unique(trackTags[album.id]?.[catalogIndex]):[],
      albumTags:unique(albumTags[album.id])};
  }
  function tagWeights(catalogue) {
    const frequency=new Map();
    for(const t of catalogue)for(const tag of unique([...t.trackTags,...t.albumTags]))frequency.set(tag,(frequency.get(tag)||0)+1);
    return tag=>1+Math.log((catalogue.length+1)/((frequency.get(tag)||0)+1));
  }
  function recommend(source,catalogue,limit=3) {
    limit=Math.max(0,Math.min(3,Math.floor(Number(limit)||0)));
    const results={same:[],mirror:[]};
    if(!source?.album?.id||!source.artist||!limit)return results;
    const weight=tagWeights(catalogue);
    const sum=tags=>tags.reduce((n,tag)=>n+weight(tag),0);
    const orderTags=tags=>[...tags].sort((a,b)=>weight(b)-weight(a)||a.localeCompare(b,'ja'));
    const ranked=[];
    for(const candidate of catalogue) {
      if(candidate.album.id===source.album.id)continue;
      if(candidate.artist!==source.artist&&candidate.artist!==opposite(source.artist))continue;
      const direct=intersect(source.trackTags,candidate.trackTags);
      // The fallback must still identify a specific recommended song.
      // Album-to-album overlap alone cannot justify choosing an arbitrary track.
      const context=intersect(source.albumTags,candidate.trackTags).filter(tag=>!direct.includes(tag));
      if(!direct.length&&!context.length)continue;
      ranked.push({...candidate,matchKind:direct.length?'track':'album',
        sharedTags:orderTags(direct.length?direct:context),directScore:sum(direct),contextScore:sum(context)});
    }
    // Exact track-tag matches always outrank album-context matches. Within each
    // tier, less common tags provide stronger evidence of a specific connection.
    ranked.sort((a,b)=>(b.matchKind==='track')-(a.matchKind==='track')||
      b.directScore-a.directScore||b.contextScore-a.contextScore||a.key.localeCompare(b.key));
    const sameAlbums=new Set(),mirrorAlbums=new Set();
    for(const hit of ranked) {
      const isSame=hit.artist===source.artist;
      const set=isSame?sameAlbums:mirrorAlbums;
      const list=isSame?results.same:results.mirror;
      if(list.length>=limit||set.has(hit.album.id))continue;
      set.add(hit.album.id);list.push(hit);
    }
    return results;
  }
  function elt(tag,cls,text) {
    const n=document.createElement(tag);
    if(cls)n.className=cls;
    if(text!=null)n.textContent=text;
    return n;
  }
  function artistClass(artist) {return artist==='CROVEIL'?'croveil':'rita';}
  function renderTags(tags,className) {
    const list=elt('div',className);
    for(const tag of tags)list.append(elt('span','sr-tag','#'+tag));
    return list;
  }
  function card(hit,from) {
    const a=elt('a','sr-track-card');
    a.href='detail.html?id='+encodeURIComponent(hit.album.id)+'&from='+encodeURIComponent(from)+'&track='+hit.index+'#work-tracks';
    const art=elt('span','sr-cover');art.setAttribute('aria-hidden','true');
    if(hit.album.art) {
      const img=elt('img');img.src=hit.album.art;img.alt='';img.width=112;img.height=112;img.loading='lazy';img.decoding='async';
      img.addEventListener('error',()=>{img.remove();art.classList.add('sr-cover-fallback');art.textContent='✦';},{once:true});
      art.append(img);
    } else {art.classList.add('sr-cover-fallback');art.textContent='✦';}
    const copy=elt('div','sr-card-copy');
    copy.append(elt('span','sr-track-title',hit.title),elt('span','sr-album-title',hit.album.title));
    const theme=elt('span','sr-card-match',hit.matchKind==='track'?'楽曲の共通テーマ':'起点のアルバムと共通');
    copy.append(theme,renderTags(hit.sharedTags.slice(0,3),'sr-card-tags'));
    const arrow=elt('span','sr-arrow','→');arrow.setAttribute('aria-hidden','true');
    a.append(art,copy,arrow);
    return a;
  }
  function mount({root,albums,album,tracks,selectedIndex=0,from='archive',now=()=>new Date()}) {
    if(!root)return null;
    const app=root.querySelector('#soul-resonance-app');
    if(!app||!album||!artistName(album)||!released(album,now())||!Array.isArray(tracks)||!tracks.length){root.hidden=true;return null;}
    const albumTags=window.ALBUM_WORLDVIEW_TAGS||{},trackTags=window.TRACK_WORLDVIEW_TAGS||{};
    if(!Object.keys(albumTags).length&&!Object.keys(trackTags).length){root.hidden=true;return null;}
    const safeFrom=['archive','exhibition','lyrics','home'].includes(from)?from:'archive';
    const artist=artistName(album);
    app.replaceChildren();
    const focus=elt('div','sr-focus sr-artist-'+artistClass(artist));
    const focusMeta=elt('div','sr-focus-meta');
    const label=elt('label','sr-field-label','共鳴の起点');
    label.htmlFor='sr-track-select';
    const selection=elt('select','sr-select');selection.id='sr-track-select';
    for(let i=0;i<tracks.length;i++) {
      const title=trackTitle(tracks[i]);
      if(!title)continue;
      const option=elt('option','',title);option.value=String(i);selection.append(option);
    }
    focusMeta.append(elt('p','sr-current-artist',artist+' / '+album.title),label,selection);
    const focusTags=elt('div','sr-focus-themes');
    const focusTagLabel=elt('span','sr-match-label');
    const tagContainer=elt('div','sr-focus-tags');
    focusTags.append(focusTagLabel,tagContainer);focus.append(focusMeta,focusTags);
    const panels=elt('div','sr-panels');
    function panel(caption,heading,panelArtist,kind) {
      const section=elt('section','sr-panel sr-'+kind+' sr-artist-'+artistClass(panelArtist));
      const head=elt('header','sr-panel-head');
      head.append(elt('p','sr-panel-kicker',caption),elt('h3','sr-panel-title',heading),elt('p','sr-panel-artist',panelArtist));
      const list=elt('div','sr-card-list');
      section.append(head,list);panels.append(section);
      return list;
    }
    const same=panel('SAME SOUL','同じ魂の余韻',artist,'same');
    const mirror=panel('SOUL MIRROR','もう一つの魂',opposite(artist),'mirror');
    const status=elt('p','sr-visually-hidden');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
    app.append(focus,panels,status);
    let currentIndex=-1, currentDate='';
    function select(index,force=false) {
      if(!Number.isInteger(index)||!trackTitle(tracks[index]))return;
      const time=now();
      const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(time);
      if(!force&&currentIndex===index&&currentDate===day)return;
      currentIndex=index;currentDate=day;selection.value=String(index);
      const source=sourceRecord(album,tracks,index,albumTags,trackTags);
      const catalogue=buildCatalogue(albums,albumTags,trackTags,time);
      const recs=recommend(source,catalogue);
      const shown=source.trackTags.length?source.trackTags:source.albumTags;
      focusTagLabel.textContent=source.trackTags.length?'この楽曲のテーマ':source.albumTags.length?'この作品のテーマ':'';
      tagContainer.replaceChildren(...shown.map(tag=>elt('span','sr-tag','#'+tag)));
      if(!shown.length)tagContainer.append(elt('span','sr-empty-tags','テーマ未登録'));
      for(const [list,items] of [[same,recs.same],[mirror,recs.mirror]]) {
        list.replaceChildren();
        if(items.length)list.append(...items.map(hit=>card(hit,safeFrom)));
        else list.append(elt('p','sr-empty','共通するテーマの公開楽曲はまだありません。'));
      }
      status.textContent=source.title+'の関連楽曲を更新しました。';
    }
    selection.addEventListener('change',()=>select(Number(selection.value)));
    const start=trackTitle(tracks[selectedIndex])?selectedIndex:tracks.findIndex(track=>trackTitle(track));
    if(start<0){root.hidden=true;return null;}
    select(start,true);
    window.addEventListener('focus',()=>select(currentIndex));
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)select(currentIndex);});
    root.hidden=false;
    return {select};
  }
  window.GallerySoulResonance={mount,released,buildCatalogue,sourceRecord,recommend};
})();
