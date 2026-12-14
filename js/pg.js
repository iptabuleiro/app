/* PGs: página que explica o porquê dos pequenos grupos e mostra os líderes por região.
   Abre pelo cartão "Um PG perto de você" do carrossel do Início. */
(function(){
  var ZAP_IGREJA='5582996210019';
  /* z vazio = contato ainda não cadastrado (mostra "Contato em breve").
     lat/lng: localização do PG (a preencher), para a área de membro sugerir o PG mais perto de casa. */
  var PGS=[
    {reg:'Benedito Bentes',sub:'Região do Antares',lid:'Albertinho',z:'5582996699073',lat:null,lng:null},
    {reg:'Tabuleiro',sub:'Região do Carajás',lid:'Lucas e Rafael',z:'',lat:null,lng:null},
    {reg:'Perto da igreja',sub:'Nas casas ao redor da IPT',lid:'Cícero e Cláudio',z:'',lat:null,lng:null}
  ];
  function svg(p,w){return '<svg width="'+(w||22)+'" height="'+(w||22)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'}
  var I={casa:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M9 21v-5a3 3 0 0 1 6 0v5"/>',
    livro:'<path d="M2 4h7a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H2zM22 4h-7a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h8z"/>',
    gente:'<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.5c3 0 6 1.8 6 5"/>',
    cor:'<path d="M12 21s-7-4.4-9.3-9A5.2 5.2 0 0 1 12 6a5.2 5.2 0 0 1 9.3 6c-2.3 4.6-9.3 9-9.3 9z"/>',
    pin:'<path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    zap:'<path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'};
  var css=document.createElement('style');
  css.textContent='#sh-pg p{line-height:1.6;margin:0 0 12px;color:var(--v3)}#sh-pg h3{font-family:var(--t-marca);font-weight:500;font-size:20px;color:var(--v3);margin:22px 0 8px}'+
    '#sh-pg .pg-topo{background:radial-gradient(120% 90% at 80% 0%,#3B9A73 0%,var(--v2) 45%,#1E5E45 100%);color:#fff;border-radius:22px;padding:22px 20px;margin:46px 0 16px}#sh-pg .pg-topo small{display:block;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#BFE7D2;font-weight:700}'+
    '#sh-pg .pg-topo h2{color:#fff;font-size:26px;line-height:1.15;margin:6px 0 8px}#sh-pg .pg-topo p{color:#E8F5EE;margin:0}'+
    '#sh-pg .pg-vs{font-family:Lora,Georgia,serif;font-style:italic;color:var(--v3);border-left:3px solid var(--v1);padding:4px 0 4px 14px;margin:14px 0}#sh-pg .pg-vs small{display:block;font-style:normal;color:var(--t2);font-size:13px;margin-top:4px}'+
    '#sh-pg .pg-por{display:grid;gap:8px}#sh-pg .pg-por div{display:flex;gap:12px;align-items:flex-start;background:#fff;border-radius:16px;padding:13px 14px;box-shadow:var(--sombra)}#sh-pg .pg-por span{flex:none;width:38px;height:38px;border-radius:12px;background:var(--papel);color:var(--v2);display:grid;place-items:center}#sh-pg .pg-por b{display:block;color:var(--v3);font-size:15px}#sh-pg .pg-por em{font-style:normal;font-size:14px;color:var(--t2);line-height:1.45}'+
    '#sh-pg .pg-l{background:#fff;border-radius:18px;box-shadow:var(--sombra);padding:16px;margin:10px 0}#sh-pg .pg-l .r{display:flex;gap:12px;align-items:center}#sh-pg .pg-l .r>span{flex:none;width:42px;height:42px;border-radius:13px;background:var(--verde-claro);color:var(--v2);display:grid;place-items:center}'+
    '#sh-pg .pg-l b{display:block;font-family:var(--t-marca);font-weight:500;font-size:18px;color:var(--v3);line-height:1.2}#sh-pg .pg-l small{display:block;font-size:13px;color:var(--t2)}#sh-pg .pg-l .lid{margin:10px 0 12px;font-size:14px;color:var(--v3)}#sh-pg .pg-l .lid i{font-style:normal;color:var(--t2)}'+
    '#sh-pg .pg-l a,#sh-pg .pg-l .eb{display:flex;align-items:center;justify-content:center;gap:8px;min-height:46px;border-radius:14px;font-weight:600;font-size:15px;text-decoration:none}#sh-pg .pg-l a{background:var(--v2);color:#fff}#sh-pg .pg-l .eb{background:var(--papel);color:var(--t2)}'+
    '#sh-pg .pg-dz{display:flex;align-items:center;justify-content:center;gap:8px;min-height:52px;border-radius:16px;font-weight:600;font-size:16px;text-decoration:none;background:#fff;color:var(--v2);box-shadow:inset 0 0 0 1.5px var(--v2);margin:16px 0 8px}';
  document.head.appendChild(css);
  function cartao(g){var msg=encodeURIComponent('Olá, '+g.lid.split(' e ')[0]+'! Vi no app da IPT e quero participar do PG ('+g.reg+').');
    return '<div class="pg-l"><div class="r"><span>'+svg(I.pin)+'</span><div><b>'+g.reg+'</b><small>'+g.sub+'</small></div></div>'+
      '<p class="lid"><i>Quem lidera:</i> '+g.lid+'</p>'+
      (g.z?'<a href="https://wa.me/'+g.z+'?text='+msg+'" target="_blank" rel="noopener">'+svg(I.zap,19)+'Falar com '+g.lid.split(' e ')[0]+' no WhatsApp</a>':'<div class="eb">Contato em breve</div>')+'</div>'}
  var sh=document.createElement('div');sh.className='sheet';sh.id='sh-pg';sh.setAttribute('role','dialog');sh.setAttribute('aria-modal','true');sh.setAttribute('aria-labelledby','pgTit');
  sh.innerHTML='<div class="alca"></div>'+
    '<div class="pg-topo"><small>PGs · Quartas, 19h30</small><h2 id="pgTit">Um PG perto de você</h2><p>A igreja também se reúne nas casas, durante a semana, em pequenos grupos.</p></div>'+
    '<p>No domingo nos reunimos todos juntos para adorar a Deus e ouvir a Palavra. Mas a vida cristã não cabe só no domingo. No PG, um grupo pequeno de irmãos se encontra numa casa para abrir a Bíblia, orar uns pelos outros e caminhar junto ao longo da semana.</p>'+
    '<div class="pg-vs">“E perseveravam na doutrina dos apóstolos e na comunhão, no partir do pão e nas orações.”<small>Atos 2.42 (NAA)</small></div>'+
    '<h3>Por que participar</h3>'+
    '<div class="pg-por">'+
      '<div><span>'+svg(I.livro)+'</span><p style="margin:0"><b>A Palavra mais perto</b><em>Conversamos sobre a Bíblia com calma, cada um pode perguntar e aprender.</em></p></div>'+
      '<div><span>'+svg(I.gente)+'</span><p style="margin:0"><b>Ninguém fica sozinho</b><em>Num grupo pequeno a gente se conhece pelo nome, sabe das lutas e das alegrias.</em></p></div>'+
      '<div><span>'+svg(I.cor)+'</span><p style="margin:0"><b>Cuidado de verdade</b><em>Oramos uns pelos outros e nos ajudamos na prática, como família de Deus.</em></p></div>'+
      '<div><span>'+svg(I.casa)+'</span><p style="margin:0"><b>Uma porta aberta</b><em>É um lugar simples para levar um vizinho, um amigo ou alguém da família.</em></p></div>'+
    '</div>'+
    '<h3>Encontre o seu PG</h3>'+
    '<p style="font-size:15px;color:var(--t2);margin-bottom:4px">Toda quarta, às 19h30, nas casas. Escolha a região mais perto de você e fale com quem lidera.</p>'+
    PGS.map(cartao).join('')+
    '<a class="pg-dz" href="https://wa.me/'+ZAP_IGREJA+'?text='+encodeURIComponent('Olá! Quero participar de um PG da IPT, mas não sei qual é o mais perto de mim.')+'" target="_blank" rel="noopener">'+svg(I.zap,20)+'Não sabe qual? Fale conosco no WhatsApp</a><div style="height:10px"></div>';
  document.body.appendChild(sh);
  window.abrirPG=function(){abrirSheet('sh-pg');sh.scrollTop=0};
})();
