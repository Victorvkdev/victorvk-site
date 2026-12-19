(() => {
  const $ = id => document.getElementById(id);
  const main = $('main'), stream = $('stream'), zoom = $('zoom');
  const all = [...stream.children], videos = all.filter(el => el.dataset.video);
  const modes = {feed:$('feedMode'),video:$('videoMode'),grid:$('gridMode')};
  const number = n => String(n).padStart(2,'0');
  let mode, items = all, active, player, timer, raf;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  function stop() {
    clearTimeout(timer);
    player?.remove();
    player = null;
  }
  function play(item, muted) {
    if (!item.dataset.video || active !== item || document.hidden || mode === 'grid') return;
    stop();
    player = document.createElement('iframe');
    player.title = item.querySelector('img').alt;
    player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    player.allowFullscreen = true;
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    player.src = 'https://www.youtube-nocookie.com/embed/' + item.dataset.video +
      '?autoplay=1&playsinline=1&rel=0&mute=' + (muted ? '1' : '0');
    item.querySelector('.stage').append(player);
  }
  function select(item) {
    const i = items.indexOf(item);
    if (i < 0) return;
    if (active !== item) stop();
    active?.classList.remove('current');
    active = item;
    active.classList.add('current');
    $('counter').textContent = number(i+1) + ' / ' + items.length;
    $('prevPiece').disabled = i === 0;
    $('nextPiece').disabled = i === items.length-1;
    const suffix = (mode === 'feed' ? '' : '?view='+mode) + '#' + item.id;
    document.querySelectorAll('.lang-en,.lang-pt,#lang-en,#lang-pt').forEach(a => {
      a.href = a.pathname + suffix;
    });
    history.replaceState(null,'',location.pathname + suffix);
    if (mode === 'video' && !reduce.matches && !player) {
      clearTimeout(timer);
      timer = setTimeout(() => play(item,true),250);
    }
  }
  function jump(i,animate=true) {
    i = Math.max(0,Math.min(i,items.length-1));
    const smooth = animate && !reduce.matches;
    stream.scrollTo({top:items[i].offsetTop-items[0].offsetTop,behavior:smooth?'smooth':'instant'});
    if (!smooth) select(items[i]);
  }
  function view(next, target=active || all[0]) {
    stop();
    mode = next;
    items = mode === 'video' ? videos : all;
    if (!items.includes(target)) target = videos.find(v=>all.indexOf(v)>=all.indexOf(target)) || videos[0];
    for (const el of all) el.hidden = mode === 'video' && !el.dataset.video;
    main.classList.toggle('mosaic',mode === 'grid');
    main.classList.toggle('videos',mode === 'video');
    for (const key of Object.keys(modes)) modes[key].setAttribute('aria-pressed',key === mode);
    if (mode === 'grid') {
      select(target);
      target.scrollIntoView({block:'center',behavior:'instant'});
    } else jump(items.indexOf(target),false);
  }
  Object.keys(modes).forEach(key=>modes[key].onclick=()=>{ if(key!==mode) view(key); });
  $('prevPiece').onclick=()=>jump(items.indexOf(active)-1);
  $('nextPiece').onclick=()=>jump(items.indexOf(active)+1);
  stream.addEventListener('scroll',()=>{
    if (mode==='grid' || raf) return;
    raf=requestAnimationFrame(()=>{
      raf=null;
      if(mode==='grid' || !stream.clientHeight) return;
      const item=items[Math.round(stream.scrollTop/stream.clientHeight)];
      if(item && item!==active) select(item);
    });
  },{passive:true});
  window.addEventListener('keydown',e=>{
    if(mode==='grid'||document.querySelector('dialog[open]')||e.metaKey||e.ctrlKey||e.altKey) return;
    const i=items.indexOf(active);
    const dest={ArrowUp:i-1,ArrowDown:i+1,PageDown:i+1,PageUp:i-1,Home:0,End:items.length-1}[e.key];
    if(Number.isInteger(dest)){e.preventDefault();jump(dest);}
  });
  const observer=new IntersectionObserver(entries=>{
    for(const ent of entries) {
      const el=ent.target, stage=el.querySelector('.stage');
      if(ent.isIntersecting) stage.style.setProperty('--poster','url("'+el.querySelector('img').src+'")');
      else stage.style.removeProperty('--poster');
    }
  },{root:stream,rootMargin:'60% 0px'});
  for(const el of all) {
    observer.observe(el);
    const art=el.querySelector('.art');
    art.onclick=()=>{
      if(mode==='grid'){view('feed',el);art.focus({preventScroll:true});return;}
      if(el.dataset.video){play(el,false);return;}
      const copy=art.querySelector('img').cloneNode();
      copy.loading='eager';
      copy.onclick=()=>copy.classList.toggle('full');
      zoom.append(copy);
      zoom.showModal();
    };
  }
  zoom.querySelector('button').onclick=()=>zoom.close();
  zoom.onclose=()=>zoom.querySelector('img')?.remove();
  zoom.onclick=e=>{if(e.target===zoom)zoom.close();};
  window.addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  new ResizeObserver(()=>{if(active && mode!=='grid')jump(items.indexOf(active),false);}).observe(stream);
  const requested=new URLSearchParams(location.search).get('view');
  view(Object.keys(modes).includes(requested)?requested:'feed',all.find(el=>'#'+el.id===location.hash));
})();
