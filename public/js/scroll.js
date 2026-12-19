(() => {
  const $ = id => document.getElementById(id);
  const main = $('main'), stream = $('stream'), zoom = $('zoom');
  const all = Array.from(stream.children);
  let index = 0, grid = false, player, scheduled;
  const number = i => String(i).padStart(2,'0');
  const stop = () => { if (player) { player.remove(); player = null; } };
  function select(i) {
    if (i !== index) stop();
    all[index].classList.remove('current');
    index = i;
    all[i].classList.add('current');
    $('counter').textContent = number(i + 1) + ' / ' + all.length;
    $('prevPiece').disabled = !i;
    $('nextPiece').disabled = i === all.length - 1;
    document.querySelectorAll('.lang-en,.lang-pt,#lang-en,#lang-pt').forEach(a => a.hash = all[i].id);
    history.replaceState(null,'','#' + all[i].id);
  }
  function go(i, animate = true) {
    i = Math.max(0, Math.min(i, all.length - 1));
    const smooth = animate && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    stream.scrollTo({top:i * stream.clientHeight,behavior:smooth ? 'smooth' : 'instant'});
    if (!smooth) select(i);
  }
  function view(isGrid, i = index) {
    stop();
    grid = isGrid;
    main.classList.toggle('mosaic', grid);
    $('feedMode').setAttribute('aria-pressed',!grid);
    $('gridMode').setAttribute('aria-pressed',grid);
    if (grid) all[i].scrollIntoView({block:'center',behavior:'instant'});
    else go(i,false);
  }
  $('gridMode').onclick = () => { if (!grid) view(true); };
  $('feedMode').onclick = () => { if (grid) view(false); };
  $('prevPiece').onclick = () => go(index-1);
  $('nextPiece').onclick = () => go(index+1);
  stream.addEventListener('scroll', () => {
    if (grid || scheduled) return;
    scheduled = requestAnimationFrame(() => {
      scheduled = null;
      if (!grid && stream.clientHeight) {
        const i = Math.max(0,Math.min(all.length-1,Math.round(stream.scrollTop / stream.clientHeight)));
        if (index !== i) select(i);
      }
    });
  }, {passive:true});
  window.addEventListener('keydown', e => {
    if (grid || document.querySelector('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey) return;
    const target = {ArrowUp:index-1,ArrowDown:index+1,PageDown:index+1,PageUp:index-1,Home:0,End:all.length-1}[e.key];
    if (Number.isInteger(target)) { e.preventDefault(); go(target); }
  });
  const observer = new IntersectionObserver(entries => {
    for (const ent of entries) {
      const el = ent.target, img = el.querySelector('img');
      if (ent.isIntersecting) el.querySelector('.stage').style.setProperty('--poster','url("'+img.src+'")');
      else el.querySelector('.stage').style.removeProperty('--poster');
    }
  },{root:stream,rootMargin:'60% 0px'});
  all.forEach((el,i) => {
    observer.observe(el);
    const art = el.querySelector('.art'), img = art.querySelector('img');
    art.onclick = () => {
      if (grid) { view(false,i); art.focus({preventScroll:true}); return; }
      if (el.dataset.video) {
        stop();
        player = document.createElement('iframe');
        player.title = img.alt;
        player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        player.allowFullscreen = true;
        player.referrerPolicy = 'strict-origin-when-cross-origin';
        player.src = 'https://www.youtube-nocookie.com/embed/' + el.dataset.video + '?autoplay=1&playsinline=1&rel=0';
        art.parentElement.append(player);
      } else {
        const copy = img.cloneNode();
        copy.loading='eager';
        copy.onclick = () => copy.classList.toggle('full');
        zoom.append(copy); zoom.showModal();
      }
    };
  });
  zoom.querySelector('button').onclick = () => zoom.close();
  zoom.onclose = () => zoom.querySelector('img')?.remove();
  zoom.onclick = e => { if (e.target === zoom) zoom.close(); };
  window.addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden) stop();});
  window.addEventListener('resize',()=>{if(!grid) go(index,false);});
  go(Math.max(0,all.findIndex(el => '#'+el.id === location.hash)),false);
})();
