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
    #vk-privacy{position:fixed;z-index:5000;inset:auto 12px max(12px,env(safe-area-inset-bottom));margin:auto;
      max-width:500px;max-height:80dvh;overflow:auto;padding:16px;background:#191622;color:white;
      font:14px/1.5 system-ui;border:1px solid #75678c;border-radius:18px;box-shadow:0 6px 30px #0004}
    #vk-privacy [hidden],#vk-privacy[hidden]{display:none!important}
    #vk-privacy label{display:block;padding:5px 0}
    #vk-privacy input{appearance:auto;width:16px;height:16px;vertical-align:middle}
    #vk-privacy div{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}
    #vk-privacy button{flex:1;background:#eee7ff;color:#231537;border-radius:16px;padding:9px;min-height:42px;font:600 13px system-ui}
    #vk-options{font:12px system-ui;color:inherit;padding:10px;text-decoration:underline}
    body>#vk-options{position:fixed;bottom:3px;left:4px;z-index:40;background:#17131e;color:white;border-radius:15px}
  `;
  document.head.append(style);
  const labels = pt ? ['Análise de tráfego, cliques e desempenho (Google Analytics)','Mapas de calor e gravação de sessões (Microsoft Clarity)','Medição de anúncios (Meta Pixel)'] :
    ['Traffic, clicks and performance (Google Analytics)','Heatmaps and session recordings (Microsoft Clarity)','Ad measurement (Meta Pixel)'];
  const options = Object.keys(enabled).filter(k=>enabled[k]);
  panel.innerHTML = '<p>'+(pt?'Com sua permissão, uso cookies e ferramentas opcionais para entender como você usa o portfólio. Altere sua escolha em Privacidade.':'With your permission I use optional cookies and tools to understand how you use my portfolio. Change your choice under Privacy.')+'</p>'+
    options.map(k=>'<label><input type="checkbox" name="'+k+'"> '+labels[Object.keys(enabled).indexOf(k)]+'</label>').join('')+
    '<div><button id="vk-yes">'+(pt?'Aceitar tudo':'Accept all')+'</button><button id="vk-no">'+(pt?'Recusar tudo':'Reject all')+'</button><button id="vk-save">'+(pt?'Salvar seleção':'Save selection')+'</button></div>';
  const reopen = document.createElement('button');
  reopen.id='vk-options';
  reopen.textContent=pt?'Privacidade':'Privacy';
  (document.querySelector('footer .wrap')||document.body).append(reopen);
  document.body.append(panel);
  const show = () => {
    for(const k of options) panel.querySelector('[name='+k+']').checked=saved?.[k]===true;
    panel.hidden=false;
    reopen.hidden=true;
  };
  reopen.onclick=()=>{show();panel.querySelector('input').focus()};
  const close=()=>{panel.hidden=true;reopen.hidden=false};
  function load(src){
    if(!live)return;
    const s=document.createElement('script');s.src=src;s.async=true;document.head.append(s);
  }
  function save(all){
    const next=Object.fromEntries(options.map(k=>[k,all??panel.querySelector('[name='+k+']').checked]));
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
  panel.querySelector('#vk-save').onclick=()=>save();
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
