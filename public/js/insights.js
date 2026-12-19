(() => {
  'use strict';
  const ga = document.currentScript.dataset.ga;
  // Public project IDs only. Keep unavailable integrations off.
  const clarityId = 'zvm5j7za88', metaId = '1504773261255432';
  const live = ['victorvk.com','www.victorvk.com'].includes(location.hostname);
  const preview = !live && new URLSearchParams(location.search).has('vk_debug');
  if (!live && !preview) return;
  const pt = document.documentElement.lang.startsWith('pt');
  const key = 'vk-privacy-v2';
  let saved;
  try { saved = JSON.parse(localStorage.getItem(key)); } catch {}
  const enabled = {analytics:true, replay:!!clarityId, ads:!!metaId && !navigator.globalPrivacyControl};
  const panel = document.createElement('section');
  panel.id = 'vk-privacy';
  panel.setAttribute('aria-label',pt?'Privacidade':'Privacy');
  const style = document.createElement('style');
  style.textContent = `
    #vk-privacy{position:fixed;z-index:5000;inset:auto 8px max(10px,env(safe-area-inset-bottom));
      box-sizing:border-box;margin:auto;max-width:414px;max-height:80dvh;overflow:auto;
      padding:12px 14px;background:var(--bg,#14111d);color:var(--fg,#faf9fd);
      border:1px solid color-mix(in srgb,currentColor 16%,transparent);border-radius:16px;
      box-shadow:0 5px 26px #0003;font:13px/1.45 system-ui}
    #vk-privacy[hidden],#vk-options[hidden],#vk-info[hidden]{display:none!important}
    #vk-privacy p{margin:0;font:inherit}
    #vk-privacy button,#vk-options{cursor:pointer;border:none;background:none;color:inherit}
    #vk-privacy #vk-more{font:500 12px system-ui;text-decoration:underline;text-underline-offset:3px;
      white-space:nowrap;min-height:24px;padding:0 3px;opacity:.82}
    #vk-info{padding-top:6px;font-size:12px}
    #vk-info p+p{margin-top:6px}
    #vk-privacy .vk-actions{display:flex;gap:4px;margin-top:8px}
    #vk-privacy .vk-actions button{padding:5px 6px;min-height:36px;border-radius:20px;font:550 12px/1.2 system-ui;flex:auto}
    #vk-privacy #vk-yes{background:#d9caff;color:#241343}
    #vk-privacy #vk-essential{background:color-mix(in srgb,currentColor 10%,transparent)}
    #vk-privacy button:hover,#vk-options:hover{text-decoration:underline;text-underline-offset:3px}
    #vk-options{font:400 12px system-ui;opacity:.72;padding:6px;min-height:30px}
    #vk-options:is(:hover,:focus-visible){opacity:1}
    body>#vk-options{position:fixed;bottom:env(safe-area-inset-bottom);left:5px;z-index:40;
      color:white;text-shadow:0 1px 4px black;opacity:.78}
    @media(max-width:365px){#vk-privacy{padding:10px}#vk-privacy .vk-actions button{padding-inline:3px}}
  `;
  document.head.append(style);
  const options = Object.keys(enabled).filter(k=>enabled[k]);
  const copy = pt ? [
    'Uso cookies para analisar visitas, gravar sessões e medir anúncios.',
    'Ler mais','Ler menos','Aceitar todos','Apenas necessários','Recusar',
    'O site salva sua escolha neste navegador. Tanto “Apenas necessários” quanto “Recusar” mantêm as ferramentas opcionais desligadas.',
    'Ao aceitar, o Google Analytics mede visitas, cliques e desempenho. O Microsoft Clarity cria mapas de calor e grava a navegação com o texto oculto.',
    'O Pixel da Meta mede visualizações e cliques de contato para avaliar anúncios. Você pode mudar sua escolha em Privacidade.'
  ] : [
    'I use cookies to analyze visits, record sessions and measure ads.',
    'Read more','Read less','Accept all','Essential only','Reject',
    'This browser remembers your choice. Both “Essential only” and “Reject” keep optional tools off.',
    'If you accept, Google Analytics measures visits, clicks and performance. Microsoft Clarity creates heatmaps and records sessions with text masked.',
    'The Meta Pixel measures views and contact clicks for ad reporting. You can change your choice under Privacy.'
  ];
  panel.innerHTML = `<p>${copy[0]} <button id="vk-more" aria-expanded="false" aria-controls="vk-info">${copy[1]}</button></p>
    <div id="vk-info" hidden>${copy.slice(6).map(t=>'<p>'+t+'</p>').join('')}</div>
    <div class="vk-actions"><button id="vk-yes">${copy[3]}</button><button id="vk-essential">${copy[4]}</button><button id="vk-no">${copy[5]}</button></div>`;
  const more=panel.querySelector('#vk-more'), info=panel.querySelector('#vk-info');
  function expand(open){
    info.hidden=!open;
    more.setAttribute('aria-expanded',String(open));
    more.textContent=copy[open?2:1];
  }
  more.onclick=()=>expand(info.hidden);
  const reopen = document.createElement('button');
  reopen.id='vk-options';
  reopen.textContent=pt?'Privacidade':'Privacy';
  (document.querySelector('footer .wrap')||document.body).append(reopen);
  document.body.append(panel);
  const show=()=>{expand(false);panel.hidden=false;reopen.hidden=true;panel.scrollTop=0};
  reopen.onclick=()=>{show();more.focus()};
  const close=()=>{panel.hidden=true;reopen.hidden=false};
  function load(src){
    if(!live)return;
    const s=document.createElement('script');s.src=src;s.async=true;document.head.append(s);
  }
  function save(all){
    const next=Object.fromEntries(options.map(k=>[k,all]));
    try {localStorage.setItem(key,JSON.stringify(next))} catch {}
    close();
    if(saved && options.some(k=>saved[k]===true && !next[k])){
      if(!next.analytics && window.gtag) window.gtag('consent','update',{analytics_storage:'denied'});
      if(!next.ads && window.fbq) window.fbq('consent','revoke');
      if(!next.replay && window.clarity) window.clarity('consent',false);
      for(const item of document.cookie.split(';')){
        const n=item.trim().split('=')[0];
        if((!next.analytics && /^_ga($|_)/.test(n))||(!next.ads && /^_fb[pc]$/.test(n))||(!next.replay && /^_cl(ck|sk)$/.test(n)))
          for(const domain of ['','; Domain=victorvk.com']) document.cookie=n+'=; Max-Age=0; Path=/'+domain;
      }
      location.reload();return;
    }
    start(next);saved=next;
  }
  panel.querySelector('#vk-yes').onclick=()=>save(true);
  panel.querySelector('#vk-no').onclick=()=>save(false);
  panel.querySelector('#vk-essential').onclick=()=>save(false);
  function start(p){
    // These providers see the full URL. Skip unknown parameters and fragments.
    const paramsList = [...new URLSearchParams(location.search)];
    const safeHash = !location.hash || /^#[a-z0-9_-]{1,64}$/i.test(location.hash);
    const campaignParam = ([k,v]) =>
      /^(utm_(source|medium|campaign|content|term)|view|vk_debug)$/.test(k) && /^[a-z0-9_.-]{1,80}$/i.test(v);
    const safeQuery = safeHash && paramsList.every(campaignParam);
    const safeAdUrl = safeHash && paramsList.every(([k,v]) =>
      campaignParam([k,v]) || (k==='fbclid' && /^[a-z0-9_-]{1,512}$/i.test(v)));
    if(enabled.ads && p.ads===true && safeAdUrl && !window.fbq){
      const fb=window.fbq=function(){fb.callMethod?fb.callMethod.apply(fb,arguments):fb.queue.push(arguments)};
      fb.queue=[];fb.loaded=true;fb.version='2.0';fb.push=fb;window._fbq=fb;
      fb('set','autoConfig',false,metaId);fb('init',metaId);fb('track','PageView');
      if(location.pathname.includes('/work/'))fb('track','ViewContent');
      load('https://connect.facebook.net/en_US/fbevents.js');
    }
    if(enabled.replay && p.replay===true && safeQuery && !window.clarity){
      window.clarity=function(){(window.clarity.q=window.clarity.q||[]).push(arguments)};
      window.clarity('consentv2',{ad_Storage:'denied',analytics_Storage:'granted'});
      load('https://www.clarity.ms/tag/'+clarityId);
    }
    if(p.analytics!==true || window.gtag)return;
    const params=new URLSearchParams(location.search);
    const url=new URL(location.origin+location.pathname);
    for(const k of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']){
      const v=params.get(k); if(v && /^[a-z0-9_.-]{1,80}$/i.test(v))url.searchParams.set(k,v);
    }
    window.dataLayer=window.dataLayer||[];
    const tag=window.gtag=function(){window.dataLayer.push(arguments)};
    tag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    tag('js',new Date());
    tag('config',ga,{page_location:url.href,page_referrer:document.referrer?new URL(document.referrer).origin:'',
      site_language:pt?'pt':'en',allow_google_signals:false,allow_ad_personalization_signals:false});
    load('https://www.googletagmanager.com/gtag/js?id='+ga);
    const send=(name,data)=>tag('event',name,data);
    const project=location.pathname.match(/^\/(?:pt\/)?work\/([a-z0-9-]+)\/$/)?.[1];
    if(project)send('project_view',{project_id:project});
    document.addEventListener('click',e=>{
      const a=e.target.closest('a');
      if(a?.pathname?.match(/^\/(pt\/)?scroll\/$/))send('feed_open',{entry:a.matches('.nav-play')?'play':'link'});
    },true);
    const feed=document.querySelector('#stream');
    if(feed){
      let timer,last;
      const check=()=>{
        clearTimeout(timer);
        timer=setTimeout(()=>{
          if(document.hidden)return;
          const mode=['grid','video','feed'].find(k=>document.getElementById(k+'Mode')?.getAttribute('aria-pressed')==='true');
          const slide=feed.querySelector('.current');
          const id=mode==='grid'?'grid':slide?.id;
          if(!id||last===mode+id)return;
          last=mode+id;
          send('gallery_view',{gallery_mode:mode,piece_id:id,media_type:mode==='grid'?'grid':slide.dataset.video?'video':'image'});
        },700);
      };
      new MutationObserver(check).observe(feed,{subtree:true,attributes:true,attributeFilter:['class']});
      document.addEventListener('visibilitychange',check);check();
    }
    if('PerformanceObserver' in window){
      let lcp;
      if(PerformanceObserver.supportedEntryTypes?.includes('largest-contentful-paint')){
        new PerformanceObserver(list=>{lcp=list.getEntries().at(-1)?.startTime}).observe({type:'largest-contentful-paint',buffered:true});
      }
      const report=()=>{
        if(!document.hidden)return;
        const nav=performance.getEntriesByType('navigation')[0];
        if(nav?.responseStart)send('page_performance',{ttfb_ms:Math.round(nav.responseStart),...(lcp?{lcp_ms:Math.round(lcp)}:{})});
        document.removeEventListener('visibilitychange',report);
      };
      document.addEventListener('visibilitychange',report);
    }
  }
  document.addEventListener('click',e=>{
    if(window.fbq && e.target.closest('[data-ev="contact_click"],[data-ev="email_click"],[data-ev="booking_click"]'))
      window.fbq('trackCustom','ContactClick');
  },true);
  if(!saved||options.some(k=>typeof saved[k]!=='boolean'))show();
  else {close();start(saved)}
})();
