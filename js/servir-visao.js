/* De Graça e Oficinas: a visão e o planejamento, para os irmãos pensarem e orarem sobre como servir.
   Abre pelo cartão do carrossel do Início ("Servir com o que Deus nos deu") e pelo Servir. */
(function(){
  function svg(p,w){return '<svg width="'+(w||22)+'" height="'+(w||22)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'}
  var css=document.createElement('style');
  css.textContent='#sh-visao p{line-height:1.6;margin:0 0 12px;color:var(--texto,#1B3528)}#sh-visao h3{font-family:var(--t-marca);font-weight:500;font-size:20px;color:var(--v3);margin:22px 0 6px}'+
    '#sh-visao .vs-topo{background:linear-gradient(160deg,var(--v2),#1E6248);color:#fff;border-radius:22px;padding:22px 20px;margin:46px 0 16px}#sh-visao .vs-topo small{display:block;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#BFE7D2;font-weight:700}'+
    '#sh-visao .vs-topo h2{color:#fff;font-size:26px;line-height:1.15;margin:6px 0 8px}#sh-visao .vs-topo p{color:#E8F5EE;margin:0}'+
    '#sh-visao .vs-vs{font-family:Lora,Georgia,serif;font-style:italic;color:var(--v3);border-left:3px solid var(--v1);padding:4px 0 4px 14px;margin:14px 0}#sh-visao .vs-vs small{display:block;font-style:normal;color:var(--t2);font-size:13px;margin-top:4px}'+
    '#sh-visao .vs-c{background:#fff;border-radius:18px;box-shadow:var(--sombra);padding:16px;margin:10px 0}#sh-visao .vs-c b.t{display:flex;align-items:center;gap:10px;font-family:var(--t-marca);font-weight:500;font-size:18px;color:var(--v3);margin-bottom:6px}#sh-visao .vs-c b.t span{flex:none;width:40px;height:40px;border-radius:12px;background:var(--papel);color:var(--v2);display:grid;place-items:center}'+
    '#sh-visao .vs-c p{margin:0 0 8px;font-size:15px}#sh-visao .vs-tags{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}#sh-visao .vs-tags i{font-style:normal;font-size:13px;background:var(--papel);color:var(--v3);border-radius:999px;padding:5px 11px}'+
    '#sh-visao ol.vs-plano{list-style:none;padding:0;margin:8px 0;counter-reset:p}#sh-visao ol.vs-plano li{counter-increment:p;position:relative;padding:0 0 14px 44px;line-height:1.5;color:var(--texto,#1B3528)}'+
    '#sh-visao ol.vs-plano li:before{content:counter(p);position:absolute;left:0;top:0;width:30px;height:30px;border-radius:50%;background:var(--v2);color:#fff;font-weight:700;display:grid;place-items:center;font-size:14px}'+
    '#sh-visao ol.vs-plano li:after{content:"";position:absolute;left:14px;top:32px;bottom:2px;width:2px;background:#D9E6DE}#sh-visao ol.vs-plano li:last-child:after{display:none}#sh-visao ol.vs-plano b{display:block;color:var(--v3)}'+
    '#sh-visao ul.vs-q{margin:6px 0 0;padding:0;list-style:none}#sh-visao ul.vs-q li{background:#fff;border-radius:14px;padding:12px 14px;margin-bottom:8px;line-height:1.45;color:var(--v3);box-shadow:var(--sombra)}'+
    '#sh-visao .vs-cta{display:flex;flex-direction:column;gap:10px;margin:18px 0 8px}#sh-visao .vs-cta a,#sh-visao .vs-cta button{display:flex;align-items:center;justify-content:center;gap:8px;min-height:52px;border-radius:16px;font-weight:600;font-size:16px;text-decoration:none}'+
    '#sh-visao .vs-cta .p{background:var(--v2);color:#fff}#sh-visao .vs-cta .s{background:#fff;color:var(--v2);box-shadow:inset 0 0 0 1.5px var(--v2)}';
  document.head.appendChild(css);
  var I={mao:'<path d="M18 11V6a2 2 0 0 0-4 0M14 10V4a2 2 0 0 0-4 0v2M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.9-6-2.4l-3.6-3.6a2 2 0 0 1 2.8-2.8L7 15"/>',
    cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',zap:'<path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'};
  var sh=document.createElement('div');sh.className='sheet';sh.id='sh-visao';sh.setAttribute('role','dialog');sh.setAttribute('aria-modal','true');sh.setAttribute('aria-labelledby','vsTit');
  sh.innerHTML='<div class="alca"></div>'+
    '<div class="vs-topo"><small>De Graça e Oficinas · 2027</small><h2 id="vsTit">Servir com o que Deus nos deu</h2><p>Um convite para cada irmão pensar, orar e descobrir como servir ao Senhor e ao nosso bairro.</p></div>'+
    '<p>Jesus não veio para ser servido, mas para servir e dar a sua vida por nós. Tudo o que temos, a salvação, a vida, os dons, a profissão, o tempo, recebemos dele de graça. Servir é responder a essa graça: amar o próximo com aquilo que o Senhor colocou em nossas mãos.</p>'+
    '<p>Nosso desejo é ser uma igreja presente no Tabuleiro, que revela e anuncia Jesus por meio de ações, de serviço e da proclamação do evangelho. Em 2027, queremos caminhar juntos em duas coisas: orar e servir.</p>'+
    '<div class="vs-vs">“Vocês receberam de graça; portanto, deem de graça.”<small>Mateus 10.8 (NAA)</small></div>'+
    '<h3>O que é o De Graça</h3>'+
    '<div class="vs-c"><b class="t"><span>'+svg(I.cal)+'</span>Um sábado por mês</b><p>Uma manhã em que a igreja abre as portas para cuidar das pessoas do bairro, de graça. Cada irmão serve com o que sabe fazer: um corta cabelo, outro atende como dentista, outro dá orientação jurídica, outros cuidam das crianças, recebem as famílias, servem um café, conversam e oram com quem chega.</p>'+
    '<div class="vs-tags"><i>Corte de cabelo</i><i>Dentista</i><i>Orientação jurídica</i><i>Espaço das crianças</i><i>Bazar</i><i>Acolhida e oração</i><i>e outros serviços</i></div>'+
    '<p style="margin-top:10px;font-size:14px;color:var(--t2)">Tudo é de graça, menos o bazar, que tem preços camaradas. O nome vem das palavras de Jesus: de graça recebemos, de graça damos.</p>'+
    '<p style="margin:10px 0 0;font-size:15px"><b style="color:var(--v3)">E não para por aí.</b> O De Graça também está aberto a outros tipos de serviço. Se o Senhor te deu um dom, uma profissão ou uma habilidade que pode abençoar alguém, conte pra gente: fazer pequenos consertos, orientar sobre currículo, ensinar algo útil, o que for. A gente conversa e vê juntos como encaixar.</p></div>'+
    '<h3>O que são as Oficinas</h3>'+
    '<div class="vs-c"><b class="t"><span>'+svg(I.mao)+'</span>Toda semana, de segunda a sábado</b><p>Encontros abertos ao bairro, em que um irmão ensina aquilo que sabe. Não é só uma aula: é uma amizade que começa, uma porta aberta para conhecer a igreja e ouvir do evangelho.</p>'+
    '<div class="vs-tags"><i>Reforço escolar</i><i>Música</i><i>Informática</i><i>Culinária</i><i>Trabalhos manuais</i><i>e o que mais Deus colocar no coração dos irmãos</i></div></div>'+
    '<h3>O que estamos planejando</h3>'+
    '<ol class="vs-plano">'+
      '<li><b>Oração e apresentação ao Conselho</b>Começamos orando e apresentando o projeto ao Conselho da igreja.</li>'+
      '<li><b>Quem quer servir se apresenta</b>Pelo app, em “Quero servir”, cada irmão conta o que sabe fazer e quando pode. A equipe conversa com cada um.</li>'+
      '<li><b>Preparação em janeiro e fevereiro</b>Encontros com quem vai servir, para alinhar o propósito, a forma de acolher e de anunciar Cristo.</li>'+
      '<li><b>Seis sábados de De Graça no 1º semestre</b>Se Deus permitir, um sábado por mês. As datas aparecem no app.</li>'+
      '<li><b>As oficinas começam aos poucos</b>Conforme os irmãos se disponibilizam, cada oficina abre suas inscrições para o bairro no app.</li>'+
      '<li><b>Convite de casa em casa</b>Na evangelização pelo bairro, levamos o convite com o QR Code para o De Graça e as oficinas.</li>'+
    '</ol>'+
    '<div class="vs-vs">“Sirvam uns aos outros, cada um conforme o dom que recebeu, como encarregados de administrar bem a multiforme graça de Deus.”<small>1Pedro 4.10 (NAA)</small></div>'+
    '<h3>Para pensar e orar</h3>'+
    '<ul class="vs-q"><li>O que o Senhor me deu? Uma profissão, uma habilidade, um jeito de acolher, tempo livre no sábado?</li><li>Quem no nosso bairro precisa disso?</li><li>Posso servir uma manhã por mês no De Graça? Ou uma hora por semana numa oficina?</li><li>Não sei por onde começar: posso ajudar recebendo as pessoas, servindo, orando, cuidando das crianças?</li></ul>'+
    '<p style="margin-top:14px">Ninguém precisa ser especialista para servir. Precisa de um coração disposto. Ore sobre isso com a sua família e, quando sentir que é hora, dê o primeiro passo.</p>'+
    '<div class="vs-cta"><button type="button" class="p" id="vsServir">Quero servir</button><a class="s" id="vsZap" href="#" target="_blank" rel="noopener">'+svg(I.zap,20)+'Tenho dúvidas: fale conosco no WhatsApp</a></div><div style="height:10px"></div>';
  document.body.appendChild(sh);
  document.getElementById('vsServir').onclick=function(){fecharSheet();setTimeout(function(){abrirSheet('sh-servir')},380)};
  document.getElementById('vsZap').href='https://wa.me/5582996210019?text='+encodeURIComponent('Olá! Li sobre o De Graça e as oficinas no app e quero conversar sobre como servir.');
  window.abrirVisaoServir=function(){abrirSheet('sh-visao');sh.scrollTop=0};

  // cartão no carrossel do Início (o slide está no index.html)
  var st=document.createElement('style');st.textContent='.s-servir{background:radial-gradient(120% 100% at 85% 0%,#C9774E 0%,var(--tijolo,#B5653F) 45%,#8E4A2B 100%)}';document.head.appendChild(st);

  // atalho no Servir, perto do "Quero servir"
  var cv=document.getElementById('cardVoluntario');
  if(cv){var a=document.createElement('button');a.type='button';a.className='bt-s';a.style.cssText='margin-top:10px;width:100%';a.textContent='Entenda a visão do De Graça e das oficinas';a.onclick=window.abrirVisaoServir;cv.appendChild(a)}
})();
