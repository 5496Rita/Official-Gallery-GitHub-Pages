(() => {
  'use strict';
  const root = document.getElementById('discover-room');
  if (!root) return;
  const $ = id => document.getElementById(id);
  const el = (tag, className, text) => {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (text != null) n.textContent = text;
    return n;
  };
  const themes = [
    {id:'beauty', title:'美と退廃', subtitle:'耽美・背徳・狂気', color:'rose', tags:['滅びの美学','美学','美貌','退廃','背徳','狂気','毒','装飾','黒薔薇','ゴシックファッション','虚栄','完璧主義']},
    {id:'dream', title:'幻想と夢', subtitle:'月夜・童話・幻影', color:'violet', tags:['幻想','夢','童話','幻影','月','月相','三日月','月食','妖精','和幻想','狐火','不思議の国のアリス','悪夢','星','星座','天体','夜の庭園']},
    {id:'freedom', title:'反逆と自由', subtitle:'覚醒・抵抗・解放', color:'red', tags:['反逆','自由','神への反逆','自己解放','自己肯定','自己昇華','主権','自己主権','誇り','同調圧力','救済の拒絶','秩序の崩壊','自我','選択']},
    {id:'love', title:'愛と喪失', subtitle:'恋慕・孤独・儚さ', color:'pink', tags:['愛','禁忌の愛','恋人','喪失','別れ','出会いと別れ','孤独','儚さ','憧憬','追悼','執着','記憶','余韻','手紙','異端の婚礼']},
    {id:'sacred', title:'神聖と冒涜', subtitle:'信仰・堕落・禁忌', color:'gold', tags:['信仰','堕天','天使','悪魔','大罪','神への反逆','救済','祈り','聖域','聖杯','大聖堂','恩寵','禁忌','罪','儀式','楽園']},
    {id:'other', title:'異界と未来', subtitle:'機械・虚像・境界', color:'blue', tags:['人工生命','機械','虚像','境界','存在','自我の融解','リミナルスペース','深淵','迷宮','混沌','無限','妖怪','意識','理性の崩壊','不協和音','熱帯魚']}
  ];
  const artist = a => /croveil/i.test(a.artist || a.project || '') ? 'CROVEIL' : '越黒リタ';
  const dateKey = () => new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Tokyo', year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const releaseKey = value => {
    const m = String(value || '').match(/^(\d{4})[./-](\d{1,2})[./-](\d{1,2})$/);
    return m ? [m[1],m[2].padStart(2,'0'),m[3].padStart(2,'0')].join('-') : '';
  };
  const hash = s => {let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0;};
  const source = Array.isArray(window.GALLERY_ALBUMS) ? window.GALLERY_ALBUMS : [];
  const albumTags = window.ALBUM_WORLDVIEW_TAGS || {}, trackTags = window.TRACK_WORLDVIEW_TAGS || {};
  let day = '', pool = [], currentTheme = null, page = 0;
  let oracleSelection = null;
  const oracleStorageKey = 'koshikuro.oracle.v1';
  const trackUrl = t => 'detail.html?id='+encodeURIComponent(t.album.id)+'&from=exhibition&track='+t.index+'#work-tracks';
  function buildPool() {
    day = dateKey();
    pool = source.filter(a => a.id && a.title && releaseKey(a.release) && releaseKey(a.release) <= day)
      .flatMap(a => (Array.isArray(a.tracks)?a.tracks:[]).map((t,index)=>({
        album:a,index,title:typeof t==='string'?t:t?.title,
        lyrics:typeof t==='object'&&t?String(t.lyrics||''):'',
        tags:[...new Set(trackTags[a.id]?.[index]||[])],
        albumTags:[...new Set(albumTags[a.id]||[])],
        key:a.id+':'+index
      })).filter(t=>t.title));
  }
  function artwork(t, className) {
    const img = el('img',className);
    img.src=t.album.art; img.alt=t.album.title+' ジャケット'; img.width=240; img.height=240; img.loading='lazy'; img.decoding='async';
    return img;
  }
  function tagLine(tags) {return tags.slice(0,3).map(t=>'#'+t).join('  ');}
  function snippet(lyrics) {
    const line=String(lyrics||'').split(/\r?\n/).map(s=>s.trim()).find(s=>s.length>2&&!/^\[|^【|^\(|^（|^<|^#|^(intro|verse|chorus|bridge|outro)\b/i.test(s));
    if(!line)return '';
    return Array.from(line).slice(0,48).join('')+(Array.from(line).length>48?'…':'');
  }
  const oracleMessages = {
    beauty:'美しいものは、いつも光の中にあるとは限らない。',
    dream:'夢と現の境目で、まだ知らない景色があなたを待っている。',
    freedom:'誰にも委ねられない選択が、あなた自身の輪郭を描く。',
    love:'失われた光にも、心に残る温度がある。',
    sacred:'祈りと矛盾の狭間に、あなただけの答えが眠っている。',
    other:'見慣れた世界の向こう側へ、そっと足を踏み出す時。',
    neutral:'静かな夜に、まだ知らない旋律が扉を開く。'
  };
  const oracleSymbols = ['I', 'II', 'III'];
  function oracleChoices() {
    // A stable daily deck, with distinct albums when the catalogue permits it.
    const ranked=[...pool].sort((a,b)=>hash(day+'|oracle|'+a.key)-hash(day+'|oracle|'+b.key)||a.key.localeCompare(b.key));
    return diverse(ranked).slice(0,3);
  }
  function getOracleSelection() {
    if(oracleSelection?.day===day)return oracleSelection;
    try {
      const value=JSON.parse(localStorage.getItem(oracleStorageKey)||'null');
      if(value?.day===day && typeof value.key==='string' && Number.isInteger(value.card) && value.card>=0 && value.card<3)return value;
    } catch (_) {}
    return null;
  }
  function saveOracleSelection(t,card) {
    oracleSelection={day,key:t.key,card};
    try {localStorage.setItem(oracleStorageKey,JSON.stringify(oracleSelection));} catch (_) {}
  }
  function oracleMessage(t) {
    const trackSet=new Set(t.tags), albumSet=new Set(t.albumTags);
    const ranked=themes.map(theme=>({theme,score:theme.tags.reduce((n,tag)=>n+(trackSet.has(tag)?3:0)+(albumSet.has(tag)?1:0),0)})).sort((a,b)=>b.score-a.score);
    return oracleMessages[ranked[0]?.score>0?ranked[0].theme.id:'neutral'];
  }
  function renderDaily() {
    const body=$('discover-daily-body');body.replaceChildren();
    $('discover-date').textContent=day.replaceAll('-','.');
    $('discover-date').dateTime=day;
    if(!pool.length){body.append(el('p','discover-empty','公開済みの作品はまだありません。'));return;}
    const saved=getOracleSelection();
    const selected=saved&&pool.find(t=>t.key===saved.key);
    if(selected){renderOracleResult(selected,saved.card);return;}
    const intro=el('p','oracle-intro','今宵、あなたの魂が求める旋律は――');
    const hint=el('p','oracle-hint','直感で一枚のカードを選んでください。');
    const deck=el('div','oracle-deck');
    deck.setAttribute('role','group');deck.setAttribute('aria-label','今日のカードを選ぶ');
    const choices=oracleChoices();
    choices.forEach((t,i)=>{
      const card=el('button','oracle-card');card.type='button';
      card.setAttribute('aria-label',oracleSymbols[i]+'のカードを引く');
      const frame=el('span','oracle-card-frame');
      const crest=el('span','oracle-crest');
      // A rose built from stylized petals, with no external image dependency.
      for(let j=0;j<8;j++){const petal=el('span','oracle-petal');petal.style.setProperty('--petal',j);crest.append(petal);}
      crest.append(el('span','oracle-rose-heart'));
      const stem=el('span','oracle-stem');
      const sigil=el('span','oracle-sigil','✦');
      frame.append(el('span','oracle-card-star','✦'),sigil,crest,stem);
      card.append(frame,el('span','oracle-card-number',oracleSymbols[i]));
      card.addEventListener('click',()=>{
        if(day!==dateKey()){refresh();return;}
        if(getOracleSelection()&&pool.some(x=>x.key===getOracleSelection().key)){renderDaily();return;}
        saveOracleSelection(t,i);renderOracleResult(t,i,true);
      });
      deck.append(card);
    });
    body.append(intro,hint,deck,el('p','oracle-reset-note','カードは一日一度。日付が変わると、新たな旋律が待っています。'));
  }
  async function renderOracleResult(t,card,focusResult=false) {
    const body=$('discover-daily-body');body.replaceChildren();
    const resultDay=day;
    const result=el('div','oracle-result');
    const cover=el('a','oracle-result-cover');cover.href=trackUrl(t);cover.append(artwork(t,''));
    const info=el('div','oracle-result-info');
    const marker=el('p','oracle-result-marker','✦  '+oracleSymbols[card]+' — YOUR ORACLE');
    const meta=el('p','discover-meta',artist(t.album)+' / '+t.album.title);
    const title=el('h3','oracle-result-title',t.title);title.tabIndex=-1;
    const message=el('p','oracle-message',oracleMessage(t));
    const quote=el('blockquote','discover-quote oracle-quote');quote.hidden=true;
    const tags=el('p','discover-tags',tagLine(t.tags.length?t.tags:t.albumTags));
    const link=el('a','discover-link','歌詞・楽曲詳細へ →');link.href=trackUrl(t);
    const actions=el('div','stream-actions');window.GalleryStreaming?.appendLinks(actions,t.album,t.index,t.title,['spotify','apple']);
    info.append(marker,meta,title,message,tags,quote,actions,link);
    result.append(cover,info);
    body.append(result,el('p','oracle-reset-note','次のカードは、明日。'));
    if(focusResult)title.focus({preventScroll:true});
    const showQuote=s=>{if(s&&day===resultDay&&quote.isConnected){quote.textContent='「'+s+'」';quote.hidden=false;}};
    showQuote(snippet(t.lyrics));
    try {
      const response=await fetch('lyrics/'+encodeURIComponent(t.album.id)+'.json?v=3400',{cache:'no-cache'});
      if(!response.ok)return;
      const data=await response.json();
      const track=data.tracks?.[t.index];
      if(track?.title===t.title)showQuote(snippet(track.lyrics));
    } catch (_) { /* The official lyric data may not be available; keep the message. */ }
  }
  function matches(theme) {
    const set=new Set(theme.tags);
    return pool.map(t=>({...t,matching:t.tags.filter(x=>set.has(x))})).filter(t=>t.matching.length);
  }
  function diverse(items) {
    const albums=new Set(), first=[], rest=[];
    for(const t of items){if(albums.has(t.album.id))rest.push(t);else{albums.add(t.album.id);first.push(t);}}
    return first.concat(rest);
  }
  function renderThemes() {
    const list=$('discover-themes');list.replaceChildren();
    for(const theme of themes) {
      const b=el('button','discover-theme');b.type='button';b.dataset.themeId=theme.id;b.dataset.color=theme.color;
      b.setAttribute('aria-pressed',String(currentTheme?.id===theme.id));
      b.append(el('span','discover-theme-title',theme.title),el('span','discover-theme-subtitle',theme.subtitle));
      b.addEventListener('click',()=>{currentTheme=theme;page=0;renderRecommendations();});
      list.append(b);
    }
  }
  function renderRecommendations() {
    if(!currentTheme)return;
    for(const b of $('discover-themes').children)b.setAttribute('aria-pressed',String(b.dataset.themeId===currentTheme.id));
    const items=diverse(matches(currentTheme).sort((a,b)=>hash(day+currentTheme.id+a.key)-hash(day+currentTheme.id+b.key)||a.key.localeCompare(b.key)));
    const pageCount=Math.ceil(items.length/6);
    page=pageCount?page%pageCount:0;
    const visible=items.slice(page*6,page*6+6), list=$('discover-recs');
    $('discover-results').hidden=false;
    $('discover-results-title').textContent=currentTheme.title+' — '+items.length+'曲';
    $('discover-next').hidden=pageCount<2;
    $('discover-next').textContent='別の曲を探す →';
    $('discover-page').textContent=pageCount?(page+1)+' / '+pageCount:'';
    list.replaceChildren();
    for(const t of visible){
      const card=el('article','discover-rec');const art=el('a','discover-rec-title');art.href=trackUrl(t);art.append(artwork(t,''));
      const copy=el('div','discover-rec-copy');const link=el('a','discover-rec-title',t.title);link.href=trackUrl(t);
      const title=el('h4','');title.append(link);
      const detail=el('a','discover-rec-action','歌詞・楽曲詳細 →');detail.href=trackUrl(t);
      copy.append(el('p','discover-meta',artist(t.album)+' / '+t.album.title),title,el('p','discover-tags',tagLine(t.matching)),detail);
      const actions=el('div','stream-actions');window.GalleryStreaming?.appendLinks(actions,t.album,t.index,t.title,['spotify','apple']);
      card.append(art,copy,actions);list.append(card);
    }
    if(!items.length)list.append(el('p','discover-empty','この世界観の公開曲はまだありません。'));
  }
  function refresh() {
    if(day===dateKey())return;
    buildPool();renderDaily();if(currentTheme){page=0;renderRecommendations();}
  }
  buildPool();renderDaily();renderThemes();
  $('discover-next').addEventListener('click',()=>{page++;renderRecommendations();});
  window.addEventListener('focus',refresh);
  window.addEventListener('storage',event=>{if(event.key===oracleStorageKey){oracleSelection=null;renderDaily();}});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
  setInterval(refresh,60000);
})();
