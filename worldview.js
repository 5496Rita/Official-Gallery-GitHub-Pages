(() => {
  'use strict';
  const list = typeof albums !== 'undefined' && Array.isArray(albums) ? albums : (window.GALLERY_ALBUMS || window.albums || []);
  const map = window.ALBUM_WORLDVIEW_TAGS || {};
  const tagsOf = a => map[a.id] || [];
  const make = (tag, cls, text) => {const e=document.createElement(tag); if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
  const normalize = s => String(s||'').normalize('NFKC').toLocaleLowerCase().trim();
  const tagUrl = tag => 'exhibition.html?theme='+encodeURIComponent(tag)+'#worldview-exhibition';
  function tagLinks(a){const row=make('div','worldview-tags');for(const tag of tagsOf(a)){const link=make('a','', '#'+tag);link.href=tagUrl(tag);row.append(link);}return row;}
  const detail=document.getElementById('worldview-detail');
  if(detail){const id=new URLSearchParams(location.search).get('id');const album=list.find(a=>a.id===id);if(album&&tagsOf(album).length){detail.hidden=false;detail.append(make('div','worldview-detail-label','WORLDVIEW TAGS'),tagLinks(album));}return;}
})();
