"""Generate the bilingual visual index from the ordered, pipe-separated media list."""
from pathlib import Path
from html import escape
import re

ROOT = Path(__file__).resolve().parent
PUBLIC = ROOT / 'public'

def gallery(lang, build):
    pt = lang == 'pt'
    def tr(en, br):
        return br if pt else en
    prefix = build.prefix(lang)
    shell = (PUBLIC / (prefix.strip('/')) / 'games/index.html').read_text()
    path = prefix + '/scroll/'
    description = tr('Take a break and scroll through my work. Interfaces, experiments and short videos, one swipe at a time.',
                     'Uma pausa para ver meu trabalho. Interfaces, experimentos e vídeos curtos, um deslize de cada vez.')
    rows = (ROOT / 'src/scroll.txt').read_text().strip().splitlines()
    # Optional personal introduction: a YouTube ID and matching local poster.
    intro_file = ROOT / 'src/scroll-intro.txt'
    intro = intro_file.read_text().strip() if intro_file.exists() else ''
    if intro:
        if not re.fullmatch(r'[\w-]{11}', intro):
            raise ValueError("Invalid introduction video ID")
        rows.insert(0, f"{intro}|Meet Vk|Conheça o Vk")
    items = []
    for i, row in enumerate(rows):
        fields = row.split('|')
        video = len(fields) == 3
        if video:
            code, en, br = fields
            assert re.fullmatch(r'[\w-]{11}',code)
            project = 'Victor Cavalcante' if code == intro else 'Machick 2'
            src = f'/img/scroll/{code}.jpg'
            href = f'https://www.youtube.com/shorts/{code}'
            if code == intro:
                href = f'https://www.youtube.com/watch?v={code}'
            credit = 'Product Designer · UX/UI' if code == intro else tr('Deadpixel Studios · Capture, editing & captions by Vk', 'Deadpixel Studios · Gravação, edição e legendas por Vk')
        else:
            slug, project, image, en, br = fields
            src = '/img/krowlect.webp' if image == '../krowlect' else f'/img/w/{image}.webp'
            href = '/lab/vantle/' if slug == 'lab' else f'{prefix}/work/{slug}/'
            credit = ''
        if project == '4Play · Loyalty' and pt:
            project = '4Play · Fidelidade'
        caption = escape(tr(en,br))
        project = escape(project)
        label = tr('Play','Reproduzir') if video else tr('Enlarge','Ampliar')
        action = tr('YouTube','YouTube') if video else tr('Live demo','Demo') if slug=='lab' else tr('View project','Ver projeto')
        attr = f'data-video="{code}"' if video else ''
        loading = 'eager' if i < 2 else 'lazy'
        icon = '<path fill="currentColor" stroke="none" d="M7 4L20 12L7 20Z"/>' if video else '<path d="M4 10V4H10M14 4H20V10M20 14V20H14M10 20H4V14"/>'
        items.append(f'''<article class="scroll-piece {'clip' if video else 'still'}" id="piece-{i+1-int(bool(intro))}" {attr}>
          <div class="stage"><button class="art" aria-label="{label} · {project} · {caption}">
            <img src="{src}" alt="{project} · {caption}" width="{360 if video else 1440}" height="{640 if video else 900}" loading="{loading}" decoding="async">
            <span class="action"><svg aria-hidden="true" viewBox="0 0 24 24">{icon}</svg></span>
          </button></div>
          <div class="meta"><div><h2>{project}</h2><p>{caption}</p>{'<small>'+credit+'</small>' if credit else ''}</div>
          <a href="{href}" {'target="_blank" rel="noopener"' if video else ''}>{action} ↗</a></div>
        </article>''')
    head = build.head(lang, 'Scroll My Work · Victor Cavalcante',description,'/scroll/','/pt/scroll/',build.SITE+'/og/work-tinker-'+lang+'.jpg',
        {'@context':'https://schema.org','@type':'CollectionPage','name':'Scroll My Work','url':build.SITE+path,'description':description,'inLanguage':build.inlang(lang)})
    styles = build.SRC.split('<!--PRE_HEAD-->')[1].split('</head>')[0]
    nav = shell.split('<body class="nav-page">')[1].split('<main id="main"')[0]
    nav = re.sub(r'href="(/(?:pt/)?)games/" ((?:id|class)="lang-)',r'href="\1scroll/" \2',nav)
    nav = nav.replace('data-scroll-link','aria-current="page" data-scroll-link')
    common = shell[shell.index('<script id="common">'):shell.index('</body>')]
    page=f'''<!doctype html><html lang="{build.inlang(lang)}"><head>
    {head}{styles}<link rel="stylesheet" href="/scroll.css?v=reels4"></head>
    <body class="nav-page visual-index">{nav}
    <main id="main" tabindex="-1">
      <div class="toolbar">
       <div class="intro"><h1>Scroll <em>My Work</em></h1><p>{tr("Take a break. See what I’ve been making.","Faça uma pausa. Veja o que andei criando.")}</p></div>
       <div class="switch" role="group" aria-label="{tr('View','Visualização')}">
       <button id="feedMode" aria-pressed="true"><svg aria-hidden="true" viewBox="0 0 24 24"><rect x="6" y="3" width="12" height="18" rx="3"/><path d="M10 17H14"/></svg>Feed</button>
       <button id="videoMode" aria-pressed="false"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7 4L20 12L7 20Z"/></svg>{tr('Video Only','Só vídeos')}</button>
       <button id="gridMode" aria-pressed="false"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/></svg>{tr('Grid','Grade')}</button></div>
      </div>
      <div id="stream" tabindex="0" aria-label="{escape(description)}">{''.join(items)}</div>
      <div class="rail">
        <button id="prevPiece" aria-label="{tr('Previous','Anterior')}"><svg viewBox="0 0 24 24"><path d="M5 15L12 8L19 15"/></svg></button>
        <output id="counter">01 / {len(rows)}</output>
        <button id="nextPiece" aria-label="{tr('Next','Próximo')}"><svg viewBox="0 0 24 24"><path d="M5 9L12 16L19 9"/></svg></button>
      </div>
    </main>
    <dialog id="zoom"><button aria-label="{tr('Close','Fechar')}">×</button></dialog>
    {common}<script defer src="/js/scroll.js?v=reels4"></script></body></html>'''
    out = path.strip('/')+'/index.html'
    build.write(out,page)
    return out,lang,'/scroll/','/pt/scroll/','work'

