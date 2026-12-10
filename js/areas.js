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
  var AREAS=[
    {k:'acomp',t:'Acompanhamento',s:'Oração, visitas, pessoas, Servir e avisos',ic:IC.acomp,abas:[['cuidado','Oração e visitas'],['acomp','Pessoas'],['servir','Servir'],['reflexoes','Reflexões'],['avisos','Avisos']],resumo:true},
    {k:'membros',t:'Membros e acessos',s:'Rol de membros, PDF e funções no app',ic:IC.membros,abas:[['rol','Rol de membros'],['acessos','Acessos e funções']]},
    {k:'conselho',t:'Conselho',s:'Reuniões, atas e documentos ao Presbitério',ic:IC.conselho,abas:[['conselho','Reuniões e documentos']]},
    {k:'fin',t:'Financeiro',s:'Lançamentos, dízimos e relatórios',ic:IC.fin,abas:[['financeiro','Financeiro']]},
    {k:'metricas',t:'Métricas de acesso',s:'Quem usa o app, o que vê, lê e toca',ic:IC.metr,abas:[['metricas','Visão geral'],['mpessoas','Pessoas']]}
  ];
  var css=document.createElement('style');
  css.textContent='#v-lider .ld-abas{display:none!important}.pa-grade[hidden],#paArea[hidden],.pa-sub[hidden],.pa-volta[hidden],#v-lider .ld-resumo[hidden],#v-lider .ld-painel[hidden]{display:none!important}'+
    '.pa-grade{display:grid;gap:10px;margin:6px 0 4px}.pa-card{display:flex;align-items:center;gap:14px;width:100%;text-align:left;background:#fff;border-radius:20px;padding:16px;box-shadow:var(--sombra)}'+
    '.pa-card .ic{flex:0 0 48px;height:48px;border-radius:14px;display:grid;place-items:center;background:var(--verde-claro,#E4ECE2);color:var(--v2)}.pa-card .ic svg{width:24px;height:24px}'+
    '.pa-card b{display:block;font-family:var(--t-marca);font-size:18px;font-weight:500;color:var(--v3)}.pa-card span{font-size:13.5px;color:var(--t2)}.pa-card i{margin-left:auto;font-style:normal;color:var(--v2);font-size:22px}'+
    '.pa-topo{display:flex;align-items:center;gap:10px;margin:4px 0 10px}.pa-volta{display:inline-flex;align-items:center;gap:4px;color:var(--v2);font-weight:600;font-size:15px;min-height:40px}.pa-topo h2{font-family:var(--t-marca);font-weight:500;font-size:22px;color:var(--v3);margin:0}'+
    '.pa-sub{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;background:#E9E3D6;border-radius:16px;padding:5px;margin-bottom:12px}.pa-sub::-webkit-scrollbar{display:none}'+
    '.pa-sub button{flex:1 0 auto;min-height:42px;padding:0 14px;border-radius:12px;font-weight:600;font-size:14px;color:var(--t2);white-space:nowrap}.pa-sub button.on{background:#fff;color:var(--v3);box-shadow:0 1px 3px rgba(27,53,40,.12)}';
  document.head.appendChild(css);

  var grade=document.createElement('div');grade.className='pa-grade';grade.id='paGrade';
  var topo=document.createElement('div');topo.id='paArea';topo.hidden=true;
  topo.innerHTML='<div class="pa-topo"><button type="button" class="pa-volta" id="paVolta"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M15 6l-6 6 6 6"/></svg>Painel</button></div><h2 id="paTit" style="font-family:var(--t-marca);font-weight:500;font-size:24px;color:var(--v3);margin:0 0 10px"></h2><div class="pa-sub" id="paSub"></div>';
  var resumo=vl.querySelector('.ld-resumo'),abas=vl.querySelector('.ld-abas');
  (abas||resumo).insertAdjacentElement('beforebegin',grade);grade.insertAdjacentElement('afterend',topo);
  if(resumo)topo.insertAdjacentElement('afterend',resumo);

  function permitido(chave){var b=abas&&abas.querySelector('[data-ld="'+chave+'"]');return !!(b&&!b.hidden)}
  function disponiveis(){return AREAS.map(function(a){return {a:a,abas:a.abas.filter(function(x){return permitido(x[0])})}}).filter(function(x){return x.abas.length})}
  var atual=null;
  function inicio(){
    atual=null;var ds=disponiveis();
    if(ds.length===1){entrar(ds[0],true);return}
    topo.hidden=true;grade.hidden=false;if(resumo)resumo.hidden=true;
    vl.querySelectorAll('.ld-painel').forEach(function(p){p.hidden=true});
    grade.innerHTML=ds.map(function(d,i){return '<button type="button" class="pa-card" data-i="'+i+'"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+d.a.ic+'</svg></span><span><b>'+d.a.t+'</b><span>'+d.a.s+'</span></span><i>›</i></button>'}).join('');
    grade.querySelectorAll('.pa-card').forEach(function(b){b.onclick=function(){entrar(ds[+b.dataset.i])}});
  }
  function entrar(d,unica){
    atual=d.a.k;grade.hidden=true;topo.hidden=false;$('paVolta').hidden=!!unica;
    $('paTit').textContent=d.a.t;if(resumo)resumo.hidden=!d.a.resumo;
    var sub=$('paSub');sub.hidden=d.abas.length<2;
    sub.innerHTML=d.abas.map(function(x){return '<button type="button" data-ld="'+x[0]+'">'+x[1]+'</button>'}).join('');
    sub.querySelectorAll('button').forEach(function(b){b.onclick=function(){ir(b.dataset.ld)}});
    ir(d.abas[0][0]);window.scrollTo(0,0);
  }
  function ir(chave){var ob=abas&&abas.querySelector('[data-ld="'+chave+'"]');if(ob&&ob.onclick)ob.onclick();else if(window.ldAba)ldAba(chave);var sub=$('paSub');sub.querySelectorAll('button').forEach(function(b){b.classList.toggle('on',b.dataset.ld===chave)})}
  $('paVolta').onclick=inicio;
  // os números do resumo levam para a aba certa dentro do Acompanhamento
  if(resumo)resumo.querySelectorAll('button').forEach(function(b){var m=/ldAba\('(\w+)'\)/.exec(b.getAttribute('onclick')||'');if(m){b.removeAttribute('onclick');b.onclick=function(){ir(m[1])}}});
  // ao abrir o Painel, espera as outras partes decidirem o que a função pode ver
  new MutationObserver(function(){if(!vl.hidden)setTimeout(inicio,150)}).observe(vl,{attributes:true,attributeFilter:['hidden']});
  // abrir direto numa aba (usado pelos links das notificações: #painel/rol, #painel/cuidado…)
  function abrir(chave){var d=disponiveis().filter(function(x){return x.abas.some(function(y){return y[0]===chave})})[0];
    if(!d)return false;entrar(d,disponiveis().length===1);ir(chave);return true}
  window.IPT_PAINEL={inicio:inicio,ir:ir,abrir:abrir};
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
