(() => {
  const albums = Array.isArray(window.GALLERY_ALBUMS)
    ? window.GALLERY_ALBUMS.filter(a => a?.id && a?.title)
    : [];
  const $ = id => document.getElementById(id);
  const shuffle = list => {
    const a=[...list];
    for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
    return a;
  };
  const artistOf = a => String(a.artist || a.project || '').toUpperCase().includes('CROVEIL') ? 'CROVEIL' : '越黒リタ';
  const rita = albums.filter(a => artistOf(a) !== 'CROVEIL');
  const croveil = albums.filter(a => artistOf(a) === 'CROVEIL');
  // Original wall-like layouts, sizes, rotations and animation timings.
  const heroSlots = [
    [4,25,12,-3,1],[15,18,16,2,2],[31,29,10,-2,1],[42,24,25,0,3],[70,18,15,3,2],[86,28,10,-2,1],
    [7,55,10,2,1],[22,58,13,-2,1],[36,60,16,2,2],[59,58,11,-2,1],[73,55,17,2,2],[90,59,8,-2,1],
    [14,80,13,-2,1],[31,78,9,2,1],[46,82,14,-2,2],[64,79,12,2,1],[80,81,11,-2,1]
  ];
  const roomSlotsA = [
    [3,15,12,-2,1],[14,22,19,2,2],[35,13,10,-2,1],[45,23,24,0,3],[72,14,14,2,2],[88,20,9,-2,1],
    [6,46,16,2,2],[27,49,10,-2,1],[41,52,14,2,2],[59,48,10,-2,1],[72,47,18,2,2],[91,50,7,-2,1],
    [4,74,11,-2,1],[18,78,15,2,2],[38,73,10,-2,1],[50,79,20,0,3],[74,74,12,2,1],[87,79,10,2,1]
  ];
  const roomSlotsB = [
    [4,17,10,2,1],[16,13,17,-2,2],[34,22,12,2,1],[46,14,23,0,3],[72,22,12,-2,1],[84,14,15,2,2],
    [5,47,19,-2,2],[29,44,10,2,1],[41,51,14,-2,2],[59,45,11,2,1],[72,52,18,-2,2],[91,47,7,2,1],
    [8,75,11,2,1],[21,79,16,-2,2],[40,72,10,2,1],[51,80,20,0,3],[75,73,11,2,1],[87,79,10,2,1]
  ];
  const roomSlotsC = [
    [3,12,11,-2,1],[15,18,17,2,2],[33,10,9,-2,1],[43,20,24,0,3],[70,12,13,2,1],[82,18,16,-2,2],[94,12,6,2,1],
    [4,39,16,2,2],[24,44,10,-2,1],[38,36,14,2,2],[55,46,20,0,3],[78,38,11,-2,1],[89,46,9,2,1],
    [3,65,11,-2,1],[17,72,17,2,2],[36,64,9,-2,1],[47,75,21,0,3],[72,65,12,2,1],[84,73,14,-2,2],
    [9,91,10,2,1],[27,90,15,-2,2],[52,92,11,2,1],[74,90,17,-2,2]
  ];
  const mobileSlots = [
    [5,10,38,-2,3],[56,12,31,2,2],[12,28,27,2,1],[55,31,38,-2,3],
    [5,50,32,2,2],[48,52,29,-2,1],[13,69,38,-2,3],[60,71,26,2,1],[8,88,29,-2,2],[55,89,34,2,2]
  ];
  function artFor(album){ return album.art || `covers/${album.id}.jpg`; }
  function createCard(album, slot, index){
    const [x,y,size,rot,weight]=slot;
    const a=document.createElement('a');
    a.className=`album-float reveal${weight===3?' featured':''}`;
    a.href=`detail.html?id=${encodeURIComponent(album.id)}&from=exhibition`;
    a.style.left=x+'%'; a.style.top=y+'%';
    a.style.setProperty('--size',size+'vw');
    a.style.setProperty('--rot',rot+'deg');
    a.style.setProperty('--dur',(6.3+(index%6)*.72)+'s');
    a.style.setProperty('--delay',(-index*.49)+'s');
    a.dataset.depth=String(.22 + (weight*.18) + ((index%3)*.05));
    a.style.zIndex=String(10+weight*4+(index%4));
    const img=document.createElement('img');img.src=`covers/thumbs/${encodeURIComponent(album.id)}.webp`;img.alt=album.title;img.loading='lazy';img.addEventListener('error',()=>{img.src=artFor(album);},{once:true});
    const label=document.createElement('span');label.className='album-label';const title=document.createElement('strong');title.textContent=album.title;const sub=document.createElement('small');sub.textContent=artistOf(album)+' / ENTER →';label.append(title,sub);a.append(img,label);
    return a;
  }
  function renderInto(id,pool,desktopSlots){
    const root=$(id); if(!root) return;
    root.innerHTML='';
    const slots=matchMedia('(max-width:900px)').matches ? mobileSlots : desktopSlots;
    const base=pool.length ? pool : albums;
    if(!base.length) return;
    const source=[];
    while(source.length<slots.length) source.push(...shuffle(base));
    source.slice(0,slots.length).forEach((album,i)=>root.appendChild(createCard(album,slots[i],i)));
  }
  // Filtered mode: one copy of every matching cover, distributed over the existing rooms.
  const ids=['hero-scatter','scatter-rita','scatter-croveil','scatter-mixed'];
  const rooms=ids.map(id=>$(id)?.parentElement);
  const endLinks=document.querySelector('.ex-end-links');
  let observer;
  function observe(){
    observer?.disconnect();
    if(!('IntersectionObserver' in window)){document.querySelectorAll('.reveal').forEach(el=>el.classList.add('is-visible'));return;}
    observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('is-visible')}),{threshold:.04});
    document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
  }
  function filteredSlots(n,mobile){
    // Position sparse selections centrally; keep the original floatY/parallax/frames.
    const cols=mobile?Math.min(n,2):Math.min(n,n<=3?n: n<=6?3:4);
    const rows=Math.ceil(n/cols);
    const size=mobile?(n===1?60:34):(n===1?29:n===2?25:n<=6?20:16);
    const pitch=mobile?45:(n<=3?30:n<=6?29:23);
    const height=Math.max(mobile?460:620,rows*(size*innerWidth/100+(mobile?100:110))+180);
    const slots=Array.from({length:n},(_,i)=>{
      const row=Math.floor(i/cols),count=Math.min(cols,n-row*cols),col=i%cols;
      const s=size-(i%3===1&&n>2?2:0);
      const x=50+(col-(count-1)/2)*pitch-s/2;
      const y=(height-(rows*(size*innerWidth/100+70)-70))/2+row*(size*innerWidth/100+70)+(i%2?8:0);
      return [x,y/height*100,s,i%3===0?-2:i%3===1?2:0,i===0?3:2];
    });
    return {slots,height};
  }
  function renderSingle(root,album,tracks,matched,mobile){
    // One cover and its own track titles; no unrelated album is introduced.
    const stage=document.createElement('div');stage.className='ew-single-stage';
    const cover=createCard(album,[0,0,mobile?60:26,0,3],0);
    cover.classList.add('ew-single-cover');
    const list=document.createElement('div');list.className='ew-single-tracks';
    const hits=new Set(matched.filter(t=>t.a.id===album.id).map(t=>t.i));
    tracks.forEach((t,i)=>{
      const card=document.createElement('a');card.className='ew-track-float'+(hits.has(t.i)?' ew-track-hit':'');
      card.href=`detail.html?id=${encodeURIComponent(album.id)}&from=exhibition&track=${t.i}#work-tracks`;
      card.style.setProperty('--track-delay',(-i*.8)+'s');
      card.style.setProperty('--track-row',String(Math.floor(i/2)+1));
      const number=document.createElement('small');number.textContent='TRACK '+String(t.i+1).padStart(2,'0');
      const title=document.createElement('strong');title.textContent=t.title;
      const note=document.createElement('span');note.textContent=hits.has(t.i)?'検索に該当':'収録曲';
      card.append(number,title,note);list.append(card);
    });
    stage.append(cover,list);root.append(stage);
  }
  function renderFiltered(pool,filtered){
    const mobile=matchMedia('(max-width:900px)').matches;
    const capacity=mobile?12:16;
    document.querySelectorAll('.ew-extra-room').forEach(e=>e.remove());
    const count=Math.max(1,Math.ceil(pool.length/capacity));
    const activeRooms=[...rooms];
    while(activeRooms.length<count){const room=document.createElement('section');room.className='gallery-chamber chamber-crossfade gallery-chamber-artonly ew-extra-room';const scatter=document.createElement('div');scatter.className='scatter scatter-room';room.append(scatter);document.querySelector('main').append(room);activeRooms.push(room);}
    activeRooms.forEach((room,k)=>{
      const root=room.querySelector('.scatter');root.replaceChildren();room.hidden=k>=count;
      room.classList.remove('ew-single-room');
      if(room.hidden)return;
      const chunk=pool.slice(k*capacity,(k+1)*capacity);
      if(pool.length===1&&filtered.singleTracks?.length){
        room.classList.add('ew-single-room');
        room.style.setProperty('--filtered-height','auto');
        renderSingle(root,chunk[0],filtered.singleTracks,filtered.tracks,mobile);
        return;
      }
      const {slots,height}=filteredSlots(chunk.length||1,mobile);
      room.style.setProperty('--filtered-height',height+'px');
      chunk.forEach((a,i)=>root.appendChild(createCard(a,slots[i],i)));
      if(!chunk.length){const msg=document.createElement('p');msg.className='ew-empty-stage';msg.textContent='該当する作品はありません。';root.append(msg);}
    });
    if(endLinks)activeRooms[count-1].append(endLinks);
  }
  function renderAll(){
    const filtered=window.EXHIBITION_WORLDVIEW;
    document.body.classList.toggle('exhibition-filtered',!!filtered?.active);
    if(filtered?.active){renderFiltered(shuffle(filtered.albums),filtered);}
    else {
      if(endLinks)rooms[3].append(endLinks);
      document.querySelectorAll('.ew-extra-room').forEach(e=>e.remove());
      rooms.forEach(r=>{r.hidden=false;r.classList.remove('ew-single-room');r.style.removeProperty('--filtered-height');});
      renderInto('hero-scatter',albums,heroSlots);
      renderInto('scatter-rita',rita,roomSlotsA);
      renderInto('scatter-croveil',croveil,roomSlotsB);
      renderInto('scatter-mixed',albums,roomSlotsC);
    }
    observe(); updateParallax();
  }
  function reshuffle(){
    document.body.animate([{opacity:.70,filter:'blur(1.5px)'},{opacity:1,filter:'blur(0)'}],{duration:500,easing:'ease-out'});
    renderAll();
  }
  let ticking=false;
  function updateParallax(){
    document.querySelectorAll('.album-float').forEach(el=>{
      const d=parseFloat(el.dataset.depth||'.35');
      const r=el.getBoundingClientRect();
      const center=r.top+r.height/2-innerHeight/2;
      const offset=Math.max(-24,Math.min(24,-center*d*.038));
      el.style.setProperty('--parallax',offset.toFixed(1)+'px');
    });
    ticking=false;
  }
  addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(updateParallax)}},{passive:true});
  $('reshuffle')?.addEventListener('click',reshuffle);
  $('reshuffle-bottom')?.addEventListener('click',()=>{reshuffle();scrollTo({top:0,behavior:'smooth'});});
  addEventListener('resize',()=>{clearTimeout(window.__ex29);window.__ex29=setTimeout(renderAll,180)});
  addEventListener('exhibition:filter',renderAll);
  renderAll();
})();
