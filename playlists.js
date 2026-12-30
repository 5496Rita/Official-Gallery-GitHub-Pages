(() => {
 'use strict';
 const $=id=>document.getElementById(id);
 const el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!=null)x.textContent=text;return x;};
 const albums=new Map((window.GALLERY_ALBUMS||[]).map(a=>[a.id,a]));
 const stream=window.GalleryStreaming;
 if(!stream)return;
 for(const list of window.GALLERY_PLAYLISTS||[]){
   const tracks=list.tracks.map(t=>({...t,album:albums.get(t.id)})).filter(t=>t.album&&stream.released(t.album)&&((typeof t.album.tracks[t.index]==='string'?t.album.tracks[t.index]:t.album.tracks[t.index]?.title)===t.title));
   if(!tracks.length)continue;
   const nav=el('a');nav.href='#'+list.id;nav.append(el('strong','',list.name),el('small','',list.title));$('pl-nav').append(nav);
   const section=el('section','pl-list');section.id=list.id;
   const header=el('header','pl-list-head'),mosaic=el('div','pl-mosaic');
   for(const t of tracks.slice(0,4)){const img=el('img');img.src=t.album.art;img.alt=t.album.title+' ジャケット';img.loading='lazy';mosaic.append(img);}
   const copy=el('div');copy.append(el('h2','',list.name),el('p','',list.title+' / '+list.subtitle),el('p','',tracks.length+'曲'));
   if(/^https:\/\/open\.spotify\.com\/playlist\/[a-zA-Z0-9]+(?:\?.*)?$/.test(list.spotifyPlaylistUrl||'')){
     const a=el('a','stream-btn stream-btn--spotify','Spotifyでプレイリストを聴く ↗');a.href=list.spotifyPlaylistUrl;a.target='_blank';a.rel='noopener noreferrer';copy.append(a);
   }
   header.append(mosaic,copy);section.append(header);
   const ol=el('ol','pl-tracks');
   tracks.forEach((t,i)=>{
     const li=el('li','pl-track'),img=el('img');img.src=t.album.art;img.alt='';img.loading='lazy';
     const info=el('div'),a=el('a','pl-track-title',t.title);a.href='detail.html?id='+encodeURIComponent(t.id)+'&from=exhibition&track='+t.index+'#work-tracks';
     info.append(a,el('p','pl-meta',t.album.artist+' · '+t.album.title));
     const actions=el('div','stream-actions');stream.appendLinks(actions,t.album,t.index,t.title,['spotify','apple']);
     li.append(el('span','pl-num',String(i+1).padStart(2,'0')),img,info,actions);ol.append(li);
   });
   section.append(ol);$('pl-rooms').append(section);
 }
 if(location.hash){const target=document.getElementById(location.hash.slice(1));if(target)requestAnimationFrame(()=>target.scrollIntoView());}
})();
