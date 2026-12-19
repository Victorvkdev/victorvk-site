(() => {
  const $ = id => document.getElementById(id);
  const main = $('main'), stream = $('stream'), zoom = $('zoom');
  const all = [...stream.children], videos = all.filter(el => el.dataset.video);
  const modes = {feed:$('feedMode'),video:$('videoMode'),grid:$('gridMode')};
  const number = n => String(n).padStart(2,'0');
  let mode, items = all, active, player, timer, raf;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const pt = document.documentElement.lang.startsWith('pt');
  const home = pt ? '/pt/' : '/';
  const pool = new Map();
  const controls = document.createElement('button');
  controls.className = 'native-toggle';
  controls.type = 'button';
  controls.hidden = true;
  main.append(controls);
  function nativeMode(enabled) {
    main.classList.toggle('native-player',enabled);
    controls.textContent = enabled ? (pt?'Voltar ao deslize':'Enable swiping') : (pt?'Controles do vídeo':'Video controls');
    controls.setAttribute('aria-pressed',String(enabled));
  }
  controls.onclick = () => nativeMode(!main.classList.contains('native-player'));
  function command(frame, func) {
    frame.contentWindow?.postMessage(JSON.stringify({event:'command',func,args:[]}), 'https://www.youtube-nocookie.com');
  }
  function startPlayback(frame) {
    if (frame !== player || document.hidden) return;
    command(frame,frame.dataset.muted === 'yes' ? 'mute' : 'unMute');
    command(frame,'playVideo');
  }
  function prepare(item, autoplay=false, muted=true) {
    if (pool.has(item)) return pool.get(item);
    const frame = document.createElement('iframe');
    frame.title = item.querySelector('img').alt;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = 'https://www.youtube-nocookie.com/embed/' + item.dataset.video +
      '?enablejsapi=1&playsinline=1&rel=0&autoplay=' + Number(autoplay) + '&mute=' + Number(muted) + '&origin=' + encodeURIComponent(location.origin);
    frame.tabIndex = -1;
    frame.setAttribute('aria-hidden','true');
    frame.onload = () => {
      frame.dataset.ready='yes';
      startPlayback(frame);
    };
    pool.set(item,frame);
    item.querySelector('.stage').append(frame);
    return frame;
  }
  function release(item,frame) {
    frame.onload=null;
    frame.remove();
    pool.delete(item);
  }
  function warmNext() {
    if (!active || mode==='grid' || document.hidden) {
      pool.forEach((frame,item)=>release(item,frame));
      return;
    }
    const next=items.slice(items.indexOf(active)+1).filter(el=>el.dataset.video).slice(0,2);
    pool.forEach((frame,item)=>{
      if (item!==active && !next.includes(item)) release(item,frame);
    });
    next.forEach(item=>{
      const poster=item.querySelector('img');
      poster.loading='eager';
      poster.decode?.().catch(()=>{});
      prepare(item);
    });
  }
  function stop() {
    clearTimeout(timer);
    if (player) release(active,player);
    player=null;
    controls.hidden=true;
    nativeMode(false);
  }
  function play(item,muted) {
    if (!item.dataset.video || active!==item || document.hidden || mode==='grid') return;
    clearTimeout(timer);
    player=prepare(item,true,muted);
    player.dataset.muted=muted?'yes':'no';
    player.classList.add('playing');
    player.removeAttribute('aria-hidden');
    player.tabIndex=0;
    controls.hidden=false;
    nativeMode(false);
    if (player.dataset.ready) startPlayback(player);
  }

  function select(item) {
    const i = items.indexOf(item);
    if (i < 0) return;
    if (active !== item) { cancelTap(); stop(); }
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
    warmNext();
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
  Object.keys(modes).forEach(key=>modes[key].onclick=()=>{ if(key!==mode) view(key); else if(key==='feed') jump(0,false); });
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
  let pendingTap, press, blockClickUntil=0;
  function cancelTap() {
    if (pendingTap) clearTimeout(pendingTap.timer);
    pendingTap=null;
  }
  function hearts(x,y) {
    const burst=document.createElement('div');
    burst.className='like-burst';
    burst.setAttribute('aria-hidden','true');
    burst.style.left=x+'px';
    burst.style.top=y+'px';
    document.body.append(burst);
    for(let i=0;i<(reduce.matches?1:11);i++) {
      const heart=document.createElement('span');
      heart.textContent='♥';
      const angle=i*2.4;
      const distance=i?35+Math.random()*57:0;
      heart.style.cssText='--dx:'+Math.cos(angle)*distance+'px;--dy:'+(Math.sin(angle)*distance-39)+'px;--spin:'+(Math.random()*58-29)+'deg;font-size:'+(i?15+Math.random()*22:66)+'px';
      burst.append(heart);
    }
    setTimeout(()=>burst.remove(),900);
  }
  function openArt(el) {
    if(el!==active || mode==='grid') return;
    if(el.dataset.video) {
      if(player) {
        if (player.dataset.paused==='yes') {
          player.dataset.paused='no';
          command(player,'playVideo');
        } else {
          command(player,'pauseVideo');
          player.dataset.paused='yes';
        }
      } else play(el,false);
      return;
    }
    const copy=el.querySelector('img').cloneNode();
    copy.loading='eager';
    copy.onclick=()=>copy.classList.toggle('full');
    zoom.append(copy);
    zoom.showModal();
  }
  stream.addEventListener('dragstart',e=>{
    if(mode!=='grid' && e.target.closest('.art')) e.preventDefault();
  });
  stream.addEventListener('pointerdown',e=>{
    if(mode==='grid'||e.button!==0||!e.isPrimary||e.target.closest('a,iframe')) {press=null;return;}
    e.target.closest('.art')?.setPointerCapture(e.pointerId);
    press={id:e.pointerId,x:e.clientX,y:e.clientY,item:active};
    main.classList.remove('swipe-hint');
  });
  stream.addEventListener('pointercancel',()=>{press=null;});
  stream.addEventListener('pointerup',e=>{
    const p=press;
    press=null;
    if(!p || p.id!==e.pointerId || mode==='grid' || active!==p.item) return;
    const dx=e.clientX-p.x,dy=e.clientY-p.y;
    if(Math.abs(dx)>Math.max(52,Math.min(innerWidth*.15,100)) && Math.abs(dx)>Math.abs(dy)*1.6) {
      cancelTap();
      blockClickUntil=performance.now()+500;
      const url=active.dataset.video ? home+(active.dataset.video && active.id==='piece-0'?'#about':'work/machick-2/') : active.querySelector('.meta a').href;
      location.assign(dx<0 ? url : home);
    } else if(Math.hypot(dx,dy)>15) {
      blockClickUntil=performance.now()+100;
    }
  });
  for(const el of all) {
    observer.observe(el);
    const art=el.querySelector('.art');
    art.onclick=e=>{
      if(mode==='grid'){view('feed',el);art.focus({preventScroll:true});return;}
      if(!e.detail){openArt(el);return;}
      if(performance.now()<blockClickUntil)return;
      if(pendingTap && pendingTap.el===el && Math.hypot(e.clientX-pendingTap.x,e.clientY-pendingTap.y)<64){
        cancelTap();
        hearts(e.clientX,e.clientY);
        return;
      }
      cancelTap();
      pendingTap={el,x:e.clientX,y:e.clientY,timer:setTimeout(()=>{
        pendingTap=null;
        openArt(el);
      },310)};
    };
  }

  zoom.querySelector('button').onclick=()=>zoom.close();
  zoom.onclose=()=>zoom.querySelector('img')?.remove();
  zoom.onclick=e=>{if(e.target===zoom)zoom.close();};
  window.addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();warmNext();}else if(active)select(active);});
  new ResizeObserver(()=>{if(active && mode!=='grid')jump(items.indexOf(active),false);}).observe(stream);
  function hint() {
    if (mode==='grid' || reduce.matches || innerWidth>=980 || active!==all[0]) return;
    try {
      if(localStorage.getItem('vk-scroll-hint'))return;
      localStorage.setItem('vk-scroll-hint','seen');
    } catch {}
    main.classList.add('swipe-hint');
    setTimeout(()=>main.classList.remove('swipe-hint'),1200);
  }
  const requested=new URLSearchParams(location.search).get('view');
  view(Object.keys(modes).includes(requested)?requested:'feed',all.find(el=>'#'+el.id===location.hash));
  hint();
})();
