(() => {
  const root = document.querySelector('#persona-live'); if (!root) return;
  const grid = root.querySelector('.pl-grid');
  const cards = [...root.querySelectorAll('.pl-card')];
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active = null, pinned = null, serial = 0;
  function ui(card, playing) {
    card.classList.toggle('is-playing', playing);
    const button = card.querySelector('.pl-screen');
    button.setAttribute('aria-pressed', String(playing));
    button.setAttribute('aria-label', card.querySelector('.pl-info h3').textContent + (playing ? 'の演奏動画を停止' : 'の演奏動画を再生'));
    card.querySelector('.pl-play-label').textContent = playing ? 'PAUSE' : 'PLAY';
    card.querySelector('.pl-play-icon').textContent = playing ? 'Ⅱ' : '▶';
  }
  function stop() {
    ++serial;
    cards.forEach(card => {card.querySelector('video').pause();ui(card,false);});
    active = pinned = null;
  }
  async function play(card, pin) {
    if (active === card) {if (pin) pinned = card; return;}
    stop(); const ticket = ++serial; active = card; pinned = pin ? card : null;
    const video = card.querySelector('video');
    if (!video.getAttribute('src')) video.src = video.dataset.src;
    video.muted = true;
    try { await video.play(); if (ticket === serial && active === card) ui(card,true); else if (active !== card) video.pause(); }
    catch { if (ticket === serial) stop(); }
  }
  cards.forEach(card => {
    const screen = card.querySelector('.pl-screen');
    screen.addEventListener('pointerenter', () => {if (hover.matches && !reduced.matches && !pinned) play(card,false);});
    screen.addEventListener('pointerleave', () => {if (active === card && pinned !== card) stop();});
    screen.addEventListener('click', () => {if (pinned === card || (!hover.matches && active === card)) stop(); else play(card,true);});
  });
  root.querySelector('.pl-stop').addEventListener('click', stop);
  root.querySelectorAll('[data-dir]').forEach(btn => btn.addEventListener('click', () => grid.scrollBy({left: Number(btn.dataset.dir) * (cards[0].offsetWidth+12), behavior: reduced.matches ? 'auto' : 'smooth'})));
  document.addEventListener('visibilitychange', () => {if (document.hidden) stop();});
  // Pause a playing card when it scrolls offscreen (including mobile swipe).
  if ('IntersectionObserver' in window) {const observer = new IntersectionObserver(entries => entries.forEach(e => {if (!e.isIntersecting && e.target === active) stop();}),{threshold:0.05}); cards.forEach(card => observer.observe(card));}
})();
