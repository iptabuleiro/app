/* Painel da liderança organizado em áreas:
   Acompanhamento · Membros e acessos · Conselho · Financeiro.
   Cada pessoa vê só as áreas da sua função. */
(function(){
  var $=function(id){return document.getElementById(id)};
  var vl=$('v-lider');if(!vl)return;
  var IC={
    acomp:'<path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z"/>',
    membros:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 4.5a3 3 0 0 1 0 6M18 14c2 .6 3 2.6 3 6"/>',
    conselho:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    metr:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    fin:'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M7 9v.01M17 15v.01"/>'
  };
  IC.diac='<path d="M12 21c-4-3-8-6-8-10a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 4-4 7-8 10z"/><path d="M9 12h6M12 9v6"/>';
  IC.servir='<path d="M12 21V11"/><path d="M12 11c0-4 3-7 7-7 0 4-3 7-7 7zM12 13c0-3-2.5-5.5-6-5.5 0 3 2.5 5.5 6 5.5z"/>';
  IC.sino='<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>';
  IC.mural='<path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12h5"/>';
  IC.adm='<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>';
  IC.esc='<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14h3M8 17h6"/>';
  var AREAS=[
    {k:'pastoral',t:'Cuidado pastoral',s:'Oração, visitas, conversas e acompanhamento',ic:IC.acomp,abas:[['cuidado','Oração'],['cuidadov','Visitas'],['conversas','Conversas'],['acomp','Pessoas']]},
    {k:'diaconia',t:'Diaconia',s:'Necessidades, demandas e campanhas',ic:IC.diac,abas:[['diaconia','Necessidades e demandas']]},
    {k:'servir',t:'Servir',s:'Quem se ofereceu e os dons da igreja',ic:IC.servir,abas:[['servir','Quem quer servir'],['dons','Dons e profissões']]},
    {k:'mural',t:'Mural',s:'Avisos, reflexões e Biblioteca',ic:IC.mural,abas:[['avisos','Avisos'],['reflexoes','Reflexões'],['biblioteca','Biblioteca']]},
    {k:'notifs',t:'Notificações',s:'Enviar, reenviar e ver quem recebe no celular',ic:IC.sino,abas:[['notifs','Notificações']]},
    {k:'escalas',t:'Escalas de domingo',s:'Diáconos, presbíteros, música e recepção',ic:IC.esc,abas:[['escalas','Escalas']]},
    {k:'membros',t:'Rol de membros',s:'Cadastros, fotos e PDF do rol',ic:IC.membros,abas:[['rol','Rol de membros']]},
    {k:'sociedades',t:'Sociedades e ministérios',s:'Quem participa de cada sociedade interna e ministério',ic:IC.membros,abas:[['soc','Participantes']]},
    {k:'conselho',t:'Conselho',s:'Reuniões, atas e documentos ao Presbitério',ic:IC.conselho,abas:[['conselho','Reuniões e documentos']]},
    {k:'fin',t:'Financeiro',s:'Lançamentos, dízimos e relatórios',ic:IC.fin,abas:[['financeiro','Financeiro']]},
    {k:'metricas',t:'Métricas de acesso',s:'Quem usa o app, o que vê, lê e toca',ic:IC.metr,abas:[['metricas','Visão geral'],['mpessoas','Pessoas'],['mculto','Culto em família']]},
    {k:'admin',t:'Administração',s:'Funções das pessoas e o que cada função pode ver',ic:IC.adm,abas:[['acessos','Pessoas e funções'],['permissoes','Permissões por função']]}
  ];
  // o que cada aba exige (Administração › Permissões por função decide)
  var PERM={biblioteca:'biblioteca',conversas:'conversa',cuidado:'cuidado',cuidadov:'cuidado',acomp:'pessoas',rol:'rol',servir:'servir',dons:'servir',escalas:'escalas',soc:'_soc',reflexoes:'reflexoes',avisos:'avisos',notifs:'_notif',diaconia:'diaconia',conselho:'conselho',financeiro:'financeiro',metricas:'metricas',mpessoas:'metricas',acessos:'_adm',permissoes:'_adm'};
  function podeAba(k){var p=PERM[k];if(!p)return true;if(p==='_soc')return !!(window.IPT_SOC_PODE&&IPT_SOC_PODE());if(p==='_notif')return !!(window.IPT_PODE&&(IPT_PODE('avisos')||IPT_PODE('enviar_aviso')));if(p==='_adm')return !!(window.IPT_TEM&&IPT_TEM('admin','pastor'));return !!(window.IPT_PODE&&IPT_PODE(p))}

  var css=document.createElement('style');
  css.textContent='#v-lider .ld-abas{display:none!important}.pa-grade[hidden],#paArea[hidden],.pa-sub[hidden],.pa-volta[hidden],#v-lider .ld-resumo[hidden],#v-lider .ld-painel[hidden]{display:none!important}'+
    '.pa-grade{display:grid;gap:10px;margin:6px 0 4px}.pa-notif{background:var(--v3)!important}.pa-notif .ic{background:rgba(255,255,255,.12)!important;color:#fff!important}.pa-notif b{color:#fff!important}.pa-notif span span{color:rgba(255,255,255,.78)!important}.pa-notif i{color:#fff!important}.pa-card{display:flex;align-items:center;gap:14px;width:100%;text-align:left;background:#fff;border-radius:20px;padding:16px;box-shadow:var(--sombra)}'+
    '.pa-card .ic{flex:0 0 48px;height:48px;border-radius:14px;display:grid;place-items:center;background:var(--verde-claro,#E4ECE2);color:var(--v2)}.pa-card .ic svg{width:24px;height:24px}'+
    '.pa-card b{display:block;font-family:var(--t-marca);font-size:18px;font-weight:500;color:var(--v3)}.pa-card span{font-size:13.5px;color:var(--t2)}.pa-card i{margin-left:auto;font-style:normal;color:var(--v2);font-size:22px}.pa-cont{display:block;font-style:normal;font-size:13px;font-weight:600;color:var(--tijolo,#B5653F);margin-top:3px}'+
    '.pa-topo{display:flex;align-items:center;gap:10px;margin:4px 0 10px}.pa-volta{display:inline-flex;align-items:center;gap:4px;color:var(--v2);font-weight:600;font-size:15px;min-height:40px}.pa-topo h2{font-family:var(--t-marca);font-weight:500;font-size:22px;color:var(--v3);margin:0}'+
    '.pa-sub{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;background:#E9E3D6;border-radius:16px;padding:5px;margin-bottom:12px}.pa-sub::-webkit-scrollbar{display:none}'+
    '.pa-sub button{flex:1 0 auto;min-height:42px;padding:0 14px;border-radius:12px;font-weight:600;font-size:14px;color:var(--t2);white-space:nowrap}.pa-sub button.on{background:#fff;color:var(--v3);box-shadow:0 1px 3px rgba(27,53,40,.12)}'+
    '.pa-gr{margin:14px 2px 2px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--t2);font-weight:600}.pa-g2{display:grid;grid-template-columns:1fr 1fr;gap:10px}'+
    '.pa-tile{position:relative;flex-direction:column;align-items:flex-start!important;gap:10px!important;min-height:118px;padding:14px!important}.pa-tile b{font-size:16px!important;line-height:1.2}.pa-tile .ic{width:40px!important;height:40px!important}.pa-tile .pa-cont{margin-top:-4px}'+
    '.pa-nb{position:absolute;top:10px;right:10px;min-width:22px;height:22px;padding:0 6px;border-radius:11px;background:#C8453B;color:#fff;font-style:normal;font-size:12px;font-weight:700;line-height:22px;text-align:center}.pa-nv{background:#C8453B!important}'+
    '#ld-cuidado .ld-sub,#ld-cuidado .ld-obs{display:none!important}.pa-n{display:inline-grid;place-items:center;min-width:20px;height:20px;padding:0 5px;margin-left:4px;border-radius:10px;background:var(--tijolo,#B5653F);color:#fff;font-style:normal;font-size:11.5px}';
  document.head.appendChild(css);

  var grade=document.createElement('div');grade.className='pa-grade';grade.id='paGrade';
  var topo=document.createElement('div');topo.id='paArea';topo.hidden=true;
  topo.innerHTML='<div class="pa-topo"><button type="button" class="pa-volta" id="paVolta"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M15 6l-6 6 6 6"/></svg>Painel</button></div><h2 id="paTit" style="font-family:var(--t-marca);font-weight:500;font-size:24px;color:var(--v3);margin:0 0 10px"></h2><div class="pa-sub" id="paSub"></div>';
  var resumo=vl.querySelector('.ld-resumo'),abas=vl.querySelector('.ld-abas');
  (abas||resumo).insertAdjacentElement('beforebegin',grade);grade.insertAdjacentElement('afterend',topo);
  if(resumo)topo.insertAdjacentElement('afterend',resumo);

  var BASEK={cuidadov:'cuidado'};
  function permitido(chave){var b=abas&&abas.querySelector('[data-ld="'+(BASEK[chave]||chave)+'"]');return !!(b&&podeAba(chave)&&(!b.hidden||PERM[chave]))}
  function disponiveis(){return AREAS.map(function(a){return {a:a,abas:a.abas.filter(function(x){return permitido(x[0])})}}).filter(function(x){return x.abas.length})}
  var atual=null;
  // avisos não lidos da liderança, por área e por aba (vêm do sino de notificações)
  function notifAbas(){var m={};if(!window.IPT_NOTIF)return m;IPT_NOTIF.naoLidas().forEach(function(n){var k=IPT_NOTIF.rota(n);if(k)m[k]=(m[k]||0)+1});return m}
  function notifPor(){var t=notifAbas(),m={};AREAS.forEach(function(a){a.abas.forEach(function(x){if(t[x[0]])m[a.k]=(m[a.k]||0)+t[x[0]]})});return m}
  function inicio(){
    atual=null;var ds=disponiveis();
    if(ds.length===1){entrar(ds[0],true);return}
    topo.hidden=true;grade.hidden=false;if(resumo)resumo.hidden=true;
    // enquanto os dados reais não chegam, não mostra os números de exemplo
    var tg=vl.querySelector('.ld-tag'),exemplo=!!(window.IPT_DB&&tg&&/exemplo/i.test(tg.textContent));
    var n=function(id){if(exemplo)return 0;var e=$(id);return e?+(e.textContent||0):0},cont={pastoral:[n('ldN1')&&n('ldN1')+' para orar',n('ldN2')&&n('ldN2')+' visitas',n('ldN3')&&n('ldN3')+' sem contato'].filter(Boolean).join(' · '),servir:n('ldN4')?n('ldN4')+' novos':''};
    vl.querySelectorAll('.ld-painel').forEach(function(p){p.hidden=true});
    // cartões em grupos, dois por linha; o número vermelho mostra avisos não lidos daquela área
    var nl=notifPor();
    var GR=[['Pessoas',['pastoral','membros','sociedades']],['Serviço',['escalas','servir','diaconia']],['Comunicação',['mural','notifs']],['Gestão',['conselho','fin','metricas','admin']]];
    var usados={},html='';
    function tile(d,i){var q=nl[d.a.k]||0;usados[d.a.k]=1;return '<button type="button" class="pa-card pa-tile" data-i="'+i+'" aria-label="'+d.a.t+'. '+d.a.s+(q?'. '+q+' não lidas':'')+'">'+(q?'<em class="pa-nb">'+(q>9?'9+':q)+'</em>':'')+'<span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+d.a.ic+'</svg></span><b>'+d.a.t+'</b>'+(cont[d.a.k]?'<em class="pa-cont">'+cont[d.a.k]+'</em>':'')+'</button>'}
    GR.forEach(function(g){var it=ds.map(function(d,i){return {d:d,i:i}}).filter(function(x){return g[1].indexOf(x.d.a.k)>=0}).sort(function(a,b){return a.d.a.t.localeCompare(b.d.a.t,'pt')});if(!it.length)return;
      html+='<p class="pa-gr">'+g[0]+'</p><div class="pa-g2">'+it.map(function(x){return tile(x.d,x.i)}).join('')+'</div>'});
    var resto=ds.map(function(d,i){return {d:d,i:i}}).filter(function(x){return !usados[x.d.a.k]});
    if(resto.length)html+='<p class="pa-gr">Outros</p><div class="pa-g2">'+resto.map(function(x){return tile(x.d,x.i)}).join('')+'</div>';
    grade.innerHTML=html;
    // atalho para mandar notificação aos celulares
    if(false&&window.IPT_PODE&&IPT_PODE('enviar_aviso')){var nb=document.createElement('button');nb.type='button';nb.className='pa-card pa-notif';
      nb.innerHTML='<span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7z"/></svg></span><span><b>Enviar notificação</b><span>Aviso, versículo ou recado direto nos celulares</span></span><i>›</i>';
      nb.onclick=function(){if(window.IPT_ENVIAR_NOTIF)IPT_ENVIAR_NOTIF()};grade.insertBefore(nb,grade.firstChild)}
    grade.querySelectorAll('.pa-card[data-i]').forEach(function(b){b.onclick=function(){entrar(ds[+b.dataset.i])}});
  }
  function entrar(d,unica){
    atual=d.a.k;grade.hidden=true;topo.hidden=false;$('paVolta').hidden=!!unica;
    $('paTit').textContent=d.a.t;if(resumo)resumo.hidden=true;
    var sub=$('paSub');sub.hidden=d.abas.length<2;
    var cnt=function(id){var e=$(id),n=e?+(e.textContent||0):0;return n?' <i class="pa-n">'+n+'</i>':''};
    var na=notifAbas();
    sub.innerHTML=d.abas.map(function(x){return '<button type="button" data-ld="'+x[0]+'">'+x[1]+(na[x[0]]?' <i class="pa-n pa-nv">'+na[x[0]]+'</i>':(x[0]==='cuidado'?cnt('ldCO'):x[0]==='cuidadov'?cnt('ldCV'):''))+'</button>'}).join('');
    sub.querySelectorAll('button').forEach(function(b){b.onclick=function(){ir(b.dataset.ld)}});
    ir(d.abas[0][0]);window.scrollTo(0,0);
  }
  function ir(chave){if(window.IPT_NOTIF){IPT_NOTIF.marcarRota(chave);var bn=$('paSub')&&$('paSub').querySelector('[data-ld="'+chave+'"] .pa-nv');if(bn)bn.remove()}var k0=BASEK[chave]||chave,ob=abas&&abas.querySelector('[data-ld="'+k0+'"]');if(ob&&ob.onclick)ob.onclick();else if(window.ldAba)ldAba(k0);
    if(k0==='cuidado'&&window.ldCuid)ldCuid(chave==='cuidadov'?'visitas':'oracao');var sub=$('paSub');sub.querySelectorAll('button').forEach(function(b){b.classList.toggle('on',b.dataset.ld===chave)})}
  $('paVolta').onclick=inicio;
  // os números do resumo levam para a aba certa dentro do Acompanhamento
  if(resumo)resumo.querySelectorAll('button').forEach(function(b){var m=/ldAba\('(\w+)'\)/.exec(b.getAttribute('onclick')||'');if(m){b.removeAttribute('onclick');b.onclick=function(){ir(m[1])}}});
  // ao abrir o Painel, espera as outras partes decidirem o que a função pode ver
  // se foi aberto por uma notificação (ou link), vai direto para a aba pedida, em vez da tela inicial do Painel
  var pend=null,pendT=0;
  new MutationObserver(function(){if(!vl.hidden)setTimeout(function(){if(pend&&Date.now()-pendT<6000){var c=pend;tentaAbrir(c,0)}else inicio()},150)}).observe(vl,{attributes:true,attributeFilter:['hidden']});
  // abrir direto numa aba (usado pelos links das notificações: #painel/rol, #painel/cuidado…)
  function abrir(chave){pend=chave;pendT=Date.now();var d=disponiveis().filter(function(x){return x.abas.some(function(y){return y[0]===chave})})[0];
    if(!d)return false;entrar(d,disponiveis().length===1);ir(chave);return true}
  // as permissões chegam alguns instantes depois de abrir o app: tenta por até 5 segundos
  function tentaAbrir(c,n){if(abrir(c)){setTimeout(function(){if(atual===null&&pend===c)abrir(c);pend=null},400);return}if(n<16)setTimeout(function(){tentaAbrir(c,n+1)},300);else{pend=null;inicio()}}
  window.IPT_PAINEL={inicio:inicio,ir:ir,abrir:function(c){var ok=abrir(c);if(!ok)tentaAbrir(c,0);return ok}};
  if(window.IPT_NOTIF)IPT_NOTIF.ao(function(){if(!vl.hidden&&!grade.hidden&&atual===null)inicio()});
  // quando os números reais chegam, atualiza os cartões da tela inicial do Painel
  var tmr=null,obs=new MutationObserver(function(){clearTimeout(tmr);tmr=setTimeout(function(){if(!vl.hidden&&!grade.hidden&&atual===null)inicio()},200)});
  ['ldN1','ldN2','ldN3','ldN4'].forEach(function(id){var e=$(id);if(e)obs.observe(e,{childList:true,characterData:true,subtree:true})});
  var tg0=vl.querySelector('.ld-tag');if(tg0)obs.observe(tg0,{childList:true,characterData:true,subtree:true});
  function rota(p){var chave=p&&p[0],t=0;
    (function tenta(){
      var pronto=window.IPT_TEM&&IPT_TEM('diacono','presbitero','pastor','admin','tesoureiro','lider');
      if(!pronto){if((t+=1)<40){setTimeout(tenta,300);return}if(window.mostrar)mostrar('lider');return}
      if(window.mostrar)mostrar('lider');
      setTimeout(function(){if(!chave||!abrir(chave))inicio();setTimeout(function(){var el=document.getElementById('ld-'+chave);if(el)el.scrollIntoView({behavior:'smooth',block:'start'})},200)},450);
    })()}
  function reg(){if(window.IPT_LINK)IPT_LINK.registrar('painel',rota)}
  if(window.IPT_LINK)reg();else document.addEventListener('DOMContentLoaded',reg);
})();
