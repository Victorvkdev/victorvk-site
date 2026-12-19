DIM["/img/w/machick-play.jpg"]=[1920,1080];
var HOME_ORDER = ["email","infatec","crm","4play","pagol","123","betlegal","ds"];
var CASE_ORDER = HOME_ORDER.concat(["games","machick-2","krowlect","lab","tinker","orra","cool"]);
function bi(en,pt){return {en:en,pt:pt};}
function updateCase(id,en,pt){
  Object.assign(byId(id).en,en);
  Object.assign(byId(id).pt,pt);
}
updateCase("email",{
 title:"From 4 to 24 emails per designer per day",kind:"Internal tool · Campaign production",
 res:"Designers produced about six times as many campaign emails across three brands.",
 sum:"The team was rebuilding HTML for every offer. I designed and built an editor where designers could focus on the campaign, preview each brand’s layout and hand off a finished email.",
 role:"I mapped the campaign workflow, designed the editor and built the tool with AI assistance. I reviewed generated code against real campaigns and checked mobile layouts.",
 de:"Designers assembled each campaign, checked the preview and updated its status in Monday. Daily output rose from roughly four to 24 emails per designer. The team also reported fewer broken layouts."
},{
 title:"De 4 para 24 e-mails por designer por dia",kind:"Ferramenta interna · Campanhas",
 res:"A produção de e-mails por designer cresceu cerca de seis vezes em três marcas.",
 sum:"A equipe refazia o HTML a cada oferta. Projetei e construí um editor para que os designers pudessem montar a campanha, conferir o layout de cada marca e entregar o e-mail pronto.",
 role:"Mapeei o fluxo de campanhas, desenhei o editor e construí a ferramenta com apoio de IA. Revisei o código gerado com campanhas reais e conferi os layouts no celular.",
 de:"Os designers montavam a campanha, verificavam a prévia e atualizavam o status no Monday. A produção passou de cerca de quatro para 24 e-mails diários por designer, com menos falhas de layout."
});
updateCase("crm",{
 title:"Loyalty across three brands",kind:"Growth · CRM & gamification",res:"Monthly mission completions rose from 303K to 3.4M in about six months.",
 kpis:[["303K","monthly completions at baseline"],["3.4M","about six months later"],["+1,471%","mini-game engagement"]],
 dec:"I separated the shared CRM components from the rules and copy for each audience. I compared behavior by segment and reviewed changes alongside campaign dates and major matches.",
 de:"Points spent on 4Play rose 1,110%. Pagol’s active user count went from 37.5K to 73.6K. These are product-level observations. Acquisition, promotions and seasonality also affected the numbers."
},{
 title:"Fidelidade em três marcas",kind:"Growth · CRM e gamificação",res:"As missões concluídas por mês passaram de 303 mil para 3,4 milhões em cerca de seis meses.",
 kpis:[["303 mil","missões mensais no início"],["3,4 mi","cerca de seis meses depois"],["+1.471%","engajamento em minijogos"]],
 dec:"Separei os componentes comuns do CRM das regras e dos textos de cada público. Comparei segmentos e confrontei as mudanças com as datas de campanhas e grandes jogos.",
 de:"O uso de pontos na 4Play cresceu 1.110%. No Pagol, os usuários ativos passaram de 37,5 mil para 73,6 mil. São indicadores dos produtos, também influenciados por aquisição, promoções e sazonalidade."
});
updateCase("pagol",{
 title:"Pagol · Rethinking loyalty",res:"A shared design system, with a different path to the first reward.",
 sum:"My first plan was to reuse 4Play’s club. Behavioral research showed that Pagol customers had different expectations about what a reward was worth and how to earn it.",
 dec:"I kept the component library and redesigned the loyalty experience from scratch. I reconsidered how people discover the club, understand a mission and recognize the value of its reward."
},{
 title:"Pagol · Repensando a fidelidade",res:"O mesmo sistema visual, com outro caminho até a primeira recompensa.",
 sum:"Minha hipótese inicial era reaproveitar o clube da 4Play. A pesquisa comportamental revelou diferenças de familiaridade e percepção de valor entre os públicos.",
 dec:"Mantive a biblioteca de componentes e refiz a experiência de fidelidade do zero. Revisei como as pessoas descobriam o clube, entendiam uma missão e percebiam o valor da recompensa."
});
updateCase("cool",{sum:"A bilingual study blog with short lessons on front-end development, back-end development and AI.",kpis:[["70+","lessons"],["EN / PT","languages"]]},{sum:"Um blog de estudos bilíngue com aulas curtas sobre front-end, back-end e IA.",kpis:[["70+","aulas"],["EN / PT","idiomas"]]});
updateCase("betlegal",{kind:"Redesign study · Information architecture"},{kind:"Estudo de redesign · Arquitetura da informação"});
updateCase("ds",{title:"Infatec · Design systems",de:"My team delivered 13+ products. We used prototypes in sales meetings and introduced KPI tracking. Company contracts grew 8% during that period, with several teams contributing."},{title:"Infatec · Sistemas de design",de:"Minha equipe entregou mais de 13 produtos. Usamos protótipos em apresentações comerciais e introduzimos o acompanhamento de indicadores. Os contratos da empresa cresceram 8% no período, com contribuição de várias equipes."});
function story(id,img,w,h,tags,links,gallery,en,pt){
 DIM[img]=[w,h];
 CASES.push({id,img,w,h,tags,links,gallery,en,pt,alt:bi(en.title,pt.title)});
}
function link(u,en,pt){return {live:true,u,n:bi(en,pt||en)};}
function shot(src,en,pt){return {src,en,pt,wide:true};}
const school=byId("ds").gallery.filter(g=>g.src&&/matriculas|transporte|diario/.test(g.src));
story("infatec",byId("ds").img,1372,892,["UX research","B2B","Leadership"],[],school,{
 title:"Infatec · Education and public health",kind:"Enterprise software · Design lead",
 sum:"How do you design for people who use the same system once a year and those who spend all day in it? I led four designers working on public services and enterprise tools.",
 res:"From school enrollment to clinic visits, we designed for different levels of digital literacy.",
 kpis:[["13+","products across the team"],["4","designers I led"],["2","public services explored here"]],
 role:"I interviewed users and buyers, organized flows, reviewed prototypes and worked with engineering on handoff. I also mentored the designers and prepared demos for sales conversations.",
 ch:"A parent needed to enroll a child. A school administrator had to manage many records and prepare reports for the Ministry of Education. Both needed to understand the information without learning the whole system.",
 so:"For PEGE, we mapped enrollment, the digital class register and school transport separately. We reused components across web and mobile while giving each task its own starting point.",
 dec:"For SAIC, we mapped what patients, care teams and administrators needed at each step. A patient looking for a prescription and a manager preparing a health ministry report needed different levels of detail. Privacy and access to sensitive information shaped those decisions.",
 de:"The team delivered 13+ products across sectors. The screens below show PEGE. I describe SAIC through the workflows because I have no public screens to share."
},{
 title:"Infatec · Educação e saúde pública",kind:"Sistemas corporativos · Liderança",
 sum:"Como atender quem usa um sistema uma vez por ano e quem passa o dia inteiro nele? Liderei quatro designers em produtos para serviços públicos e empresas.",
 res:"Da matrícula escolar ao atendimento em saúde, desenhamos para pessoas com diferentes níveis de letramento digital.",
 kpis:[["13+","produtos da equipe"],["4","designers que liderei"],["2","serviços públicos neste estudo"]],
 role:"Entrevistei usuários e compradores, organizei fluxos, revisei protótipos e acompanhei a entrega com engenharia. Também orientei designers e preparei demonstrações comerciais.",
 ch:"Uma família precisava matricular uma criança. A gestão escolar precisava acompanhar muitos registros e preparar relatórios para o Ministério da Educação. Ambas precisavam entender os dados sem aprender o sistema inteiro.",
 so:"No PEGE, mapeamos separadamente matrícula, diário digital e transporte escolar. Reutilizamos componentes na web e no celular, com um ponto de partida próprio para cada tarefa.",
 dec:"No SAIC, mapeamos as necessidades de cidadãos, profissionais e gestores. Consultar uma receita e preparar um relatório para o Ministério da Saúde exigiam níveis de detalhe diferentes. A privacidade e o acesso a dados sensíveis orientaram essas decisões.",
 de:"A equipe entregou mais de 13 produtos em diferentes setores. As telas abaixo são do PEGE. Apresento o SAIC pelos fluxos de trabalho porque não tenho telas públicas para compartilhar."
});
const cover="/img/w/machick-2.jpg";
const gameShot=shot(cover,"Machick 2 · Deadpixel Studios","Machick 2 · Deadpixel Studios");
const gameLink=link("/game/","Play Krowlect","Jogar Krowlect");
story("games",cover,616,353,["Game design","QA","Steam"],[link(wp("machick-2"),"Machick 2"),link(wp("krowlect"),"Krowlect")],[gameShot],{
 res:"From indie releases to my own idle game.",title:"Before products, there were games",kind:"Games · Selected releases",sum:"Games taught me to pay attention to the moment someone hesitates. I still look for it when designing forms, rewards and onboarding."
},{res:"Dos lançamentos independentes ao meu próprio jogo idle.",title:"Antes dos produtos, vieram os jogos",kind:"Jogos · Lançamentos",sum:"Nos jogos, aprendi a observar o instante em que alguém hesita. Ainda procuro esse momento ao desenhar formulários, recompensas e os primeiros passos em um produto."});
story("machick-2",cover,616,353,["Game design","Localization","QA"],[link("https://store.steampowered.com/app/3449040/","Steam"),link("https://www.youtube.com/@studiosdeadpixel/shorts","Deadpixel Shorts")],[gameShot,shot("/img/w/machick-play.jpg","A run in Machick 2 · Studio gameplay","Uma partida de Machick 2 · Captura do estúdio")],{
 title:"Machick 2 · Reaching players worldwide",kind:"Deadpixel Studios · Game production",sum:"I worked with the team at Deadpixel Studios and collaborated with Vsoo Games on pre-launch promotion. My work connected playtesting, store assets and community outreach.",
 res:"I captured, edited, captioned and published every Deadpixel TikTok and YouTube Short during my time at the studio.",
 kpis:[["~30","languages for AI-assisted Steam copy"],["EN / PT","achievement localization"],["QA","playtests and bug reports"]],
 role:"I helped plan interfaces, Steam achievements and trading cards. I recorded gameplay, created icons and adapted the artists’ work for promotional graphics and store pages.",
 ch:"Before launch, a player scrolling past a clip had to understand what made a run interesting and why they might wishlist the game.",
 so:"I captured features as GIFs, edited short gameplay clips, coordinated key distribution and giveaways, contacted creators and presented demos at events. I also supported the community on Discord and social channels.",
 dec:"For achievements I worked directly in English and Portuguese. For the much wider Steam listing I used AI-assisted translation. I kept capture, editing and captions in one workflow so a feature could be shown in motion.",
 de:"The clips I produced reached up to about 3,000 views each. Creator videos below belong to their respective channels. I did not have channel analytics to verify wishlist attribution."
},{
 title:"Machick 2 · Divulgação internacional",kind:"Deadpixel Studios · Produção de jogos",sum:"Na Deadpixel Studios, trabalhei com a equipe e colaborei com a Vsoo Games na divulgação pré-lançamento. Minha atuação reuniu playtests, materiais de loja e contato com a comunidade.",
 res:"Durante minha atuação, gravei, editei, legendei e publiquei todos os vídeos da Deadpixel no TikTok e no YouTube Shorts.",
 kpis:[["~30","idiomas na Steam com apoio de IA"],["EN / PT","localização de conquistas"],["QA","playtests e registro de bugs"]],
 role:"Participei do planejamento de interfaces, conquistas e cartas da Steam. Gravei partidas, criei ícones e adaptei o trabalho dos artistas para peças promocionais e páginas de loja.",
 ch:"Antes do lançamento, quem passava por um vídeo curto precisava entender o que tornava a partida interessante e por que adicionar o jogo à lista de desejos.",
 so:"Gravei GIFs de funcionalidades, editei vídeos curtos, distribuí chaves, organizei sorteios, contatei criadores e apresentei o jogo em eventos. Também participei da comunidade no Discord e nas redes sociais.",
 dec:"Trabalhei diretamente em inglês e português nas conquistas. Para ampliar o alcance da página na Steam, usei tradução assistida por IA. Integrei gravação, edição e legendagem para demonstrar as mecânicas em movimento.",
 de:"Os vídeos que produzi chegaram a cerca de 3 mil visualizações cada. Os vídeos externos abaixo pertencem aos canais indicados. Eu não tinha acesso às métricas dos canais para confirmar a conversão em listas de desejos."
});
story("krowlect","/img/krowlect.webp",1200,630,["Game design","Pixel art","JavaScript"],[gameLink],[shot("/img/krowlect.webp","Krowlect · The Raven King","Krowlect · O Rei Corvo")],{
 title:"Krowlect · The Raven King",kind:"Independent project · Playable",sum:"A medieval idle game I designed, illustrated and built independently with AI-assisted development.",res:"A playable progression loop with accounts, cloud saves and a leaderboard.",kpis:[["01","solo project"],["2","ways to progress, clicks and idle income"]],
 role:"Game design, pixel art, interface, implementation and testing.",ch:"How do I make the first click satisfying and still give someone a reason to return?",so:"I connected immediate feedback to upgrades that increase passive income. The next purchase gives each session a short-term goal.",dec:"I paired individual progress with an optional ranking so players could compare runs.",de:"The browser game saves progress online for signed-in players."
},{
 title:"Krowlect · O Rei Corvo",kind:"Projeto independente · Jogável",sum:"Um jogo idle medieval que projetei, ilustrei e construí sozinho com desenvolvimento assistido por IA.",res:"Progressão jogável com contas, salvamento na nuvem e ranking.",kpis:[["01","projeto solo"],["2","formas de progredir, cliques e renda passiva"]],
 role:"Game design, pixel art, interface, implementação e testes.",ch:"Como fazer o primeiro clique valer a pena e dar um motivo para voltar?",so:"Liguei o retorno imediato de cada clique a melhorias que aumentam a renda passiva. A próxima compra dá um objetivo para a sessão.",dec:"Combinei progresso individual e ranking opcional para comparar partidas.",de:"O jogo roda no navegador e salva o progresso online para jogadores conectados."
});
story("lab",byId("tinker").img,1440,900,["3D","Motion","Prototyping"],[],[],{
 res:"Independent studies in interaction, 3D and product design.",title:"Lab",kind:"Independent projects",sum:"Experiments in visual direction, interaction and functional prototyping. Explore the concepts and try the live pages."
},{res:"Estudos independentes de interação, 3D e design de produto.",title:"Laboratório",kind:"Projetos independentes",sum:"Experimentos de direção visual, interação e prototipagem funcional. Conheça os conceitos e teste as páginas."});
CASES.sort((a,b)=>CASE_ORDER.indexOf(a.id)-CASE_ORDER.indexOf(b.id));
function creatorIndex(only){
 const pt=lang==="pt";
 const videos=[
 ["Machick 2","Idle cub","lD2lXdYrkvk"],["Machick 2","Gohjoe","6P8MdzLslMU"],["Machick 2","Kurindie","xk7BW9_5tqY"],
 ["Machick","DangerouslyFunny","0_aJejVUYrY"],["Machick","Dex","hgtTkc8vdTw"],
 ["Bees vs Zombees","Idle cub","-ugS6WHL_AM"],["Bees vs Zombees","AboboKnows","HeuisDBfYEE"]];
 return '<section class="index-block"><h2>'+(pt?"Partidas de criadores":"Creator gameplay")+'</h2><p>'+(pt?"Seleção de vídeos externos. Cada link abre o canal responsável pela produção.":"Selected third-party videos. Each link opens the original creator’s video.")+'</p>'+videos.filter(x=>!only||x[0]===only).map(x=>'<a class="credit" href="https://www.youtube.com/watch?v='+x[2]+'" target="_blank" rel="noopener"><span>'+x[0]+'</span><strong>'+x[1]+' ↗</strong></a>').join("")+'</section>';
}
function hubPage(id){
 const pt=lang==="pt",games=id==="games",d=byId(id)[lang];
 const entries=games?[
 ["Machick 2","Deadpixel Studios",cover,wp("machick-2")],
 ["Machick","No Serious Games","/img/w/machick.jpg","https://store.steampowered.com/app/2811200/"],
 ["Bees vs Zombees","No Serious Games","/img/w/bees.jpg","https://store.steampowered.com/app/3040270/"],
 ["Eclipse: Shine of Dawn","Iamandu Studios","/img/w/eclipse.jpg","https://store.steampowered.com/app/2130300/"],
 ["Krowlect",pt?"Projeto solo":"Solo project","/img/krowlect.webp",wp("krowlect")]
 ]:[
 ["Tinker",pt?"Conceito · Console portátil":"Concept · Handheld",byId("tinker").img,wp("tinker")],
 ["Orra Ring",pt?"Conceito · Anel inteligente":"Concept · Smart ring",byId("orra").img,wp("orra")],
 ["Vantle Card",pt?"Conceito · Finanças":"Concept · Finance","/img/w/hero/vantle.webp","/lab/vantle/"],
 ["Cooldecode",pt?"Blog bilíngue":"Bilingual blog",byId("cool").img,wp("cool")]];
 return '<header class="cp-head"><span class="eyebrow">'+d.kind+'</span><h1>'+d.title+'</h1><p class="lead">'+d.sum+'</p></header><div class="cases">'+entries.map(x=>'<a class="case" href="'+x[3]+'"><div class="thumb"><img src="'+x[2]+'" width="616" height="353" alt="'+esc(x[0])+'"></div><div class="case-body"><span class="kind">'+x[1]+'</span><h3>'+x[0]+' ↗</h3></div></a>').join("")+'</div>'+(games?'<section class="index-block"><p class="eyebrow">Eclipse · Iamandu Studios</p><h2>'+(pt?"Escolha do público na BGS 2023":"Audience choice at BGS 2023")+'</h2><a class="link" href="https://www.instagram.com/p/CyhGfGlL0EM/">IGN · '+(pt?"Melhor Jogo Indie":"Best Indie Game")+' ↗</a></section>'+creatorIndex():"");
}

