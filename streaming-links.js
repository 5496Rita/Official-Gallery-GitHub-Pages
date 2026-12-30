(() => {
  'use strict';
  const data = window.GALLERY_STREAMING_LINKS || {};
  const names = {spotify:'Spotify',apple:'Apple Music',amazon:'Amazon Music'};
  const enc = encodeURIComponent;
  function released(album, now = new Date()) {
    const m=String(album?.release||'').match(/^(\d{4})[./-](\d{1,2})[./-](\d{1,2})$/);
    if(!m)return false;
    const t=Date.parse(m[1]+'-'+m[2].padStart(2,'0')+'-'+m[3].padStart(2,'0')+'T00:00:00+09:00');
    return Number.isFinite(t)&&now.getTime()>=t;
  }
  function links(album,index,title) {
    if(!released(album))return [];
    const query=['越黒リタ',album.title,title].filter(Boolean).join(' ');
    const lookup=data[album.id]||{};
    return Object.keys(names).map(service=>{
      const item=lookup[service]||{};
      const track=Number.isInteger(index)?item.tracks?.[index]:null;
      const direct=title && track?.title===title ? track.url : !title ? item.album : '';
      const search={
        spotify:'https://open.spotify.com/search/'+enc(query),
        apple:'https://music.apple.com/jp/search?term='+enc(query),
        amazon:'https://music.amazon.co.jp/search/'+enc(query)
      }[service];
      return {service,name:names[service],url:direct||search,direct:!!direct};
    });
  }
  function appendLinks(container,album,index,title,services=['spotify','apple','amazon']){
    container.replaceChildren();
    const items=links(album,index,title).filter(x=>services.includes(x.service));
    if(!items.length){container.textContent='リリース後に配信先をご案内します。';return;}
    for(const item of items){
      const a=document.createElement('a');a.className='stream-btn stream-btn--'+item.service;
      a.href=item.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=item.name+(item.direct?'で聴く':'で探す')+' ↗';
      container.append(a);
    }
  }
  window.GalleryStreaming={released,links,appendLinks};
})();
