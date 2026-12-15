/* Revisão da semana (quarta-feira): lista do que o administrador confere no app.
   Aparece na engrenagem e abre sozinha às quartas para quem tem a função "revisao".
   O que já foi conferido fica salvo no banco (conteudo 'revisao'), por semana. */
(function(){
  function $(id){return document.getElementById(id)}
  function tem(){return window.IPT_TEM?IPT_TEM.apply(null,arguments):false}
  function pode(){return tem('admin','pastor','revisao')}
  function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  // a semana da revisão vai de quarta a terça
  function quarta(){var d=new Date();d.setHours(12);d.setDate(d.getDate()-((d.getDay()+4)%7));return d.toISOString().slice(0,10)}
  var ITENS=[
    ['Conteúdo do app',[
      ['vs','Versículos de quinta a quarta','O versículo do dia de cada dia da semana',{adm:'vs'}],
      ['cf','Culto em família','Músicas da semana e roteiro conferido com a pregação',{adm:'cf'}],
      ['pr','Pregação do último domingo','Publicada em Ouvir, na série certa',{adm:'pr'}],
      ['atv','Atividades das crianças','PDFs do domingo na Biblioteca',{adm:'atv'}],
      ['ag','Agenda da semana','Cultos, reuniões e programações',{adm:'ag'}],
      ['av','Avisos do mural','Tirar os vencidos e colocar os novos',{painel:'avisos'}]]],
    ['Gestão e pastoreio',[
      ['ac','Acessos aguardando liberação','Quem entrou no app e espera a liberação',{painel:'acessos',n:'pend'}],
      ['rol','Cadastros de membros','Conferir os novos e lembrar quem ainda não fez',{painel:'rol',n:'semcad'}],
      ['cu','Cuidado pastoral','Pedidos de oração e de visita',{painel:'cuidado'}],
      ['cv','Conversas pastorais','Pedidos de conversa para marcar',{painel:'conversas'}],
      ['bib','Biblioteca e reflexões','Envios dos irmãos para aprovar',{painel:'biblioteca'}]]]];
  var est={semana:quarta(),feitos:[]},semCad=[],nPend=null;

  var css=document.createElement('style');
  css.textContent='#sh-revisao .rv-gr{font-size:13px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--t2);margin:18px 2px 8px}'+
    '#sh-revisao .rv-lista{background:#fff;border-radius:18px;box-shadow:var(--sombra);overflow:hidden}#sh-revisao .rv-it{display:flex;align-items:center;gap:12px;padding:12px 14px;min-height:64px}#sh-revisao .rv-it+.rv-it{border-top:1px solid #EDF0EC}'+
    '#sh-revisao .rv-ck{flex:none;width:30px;height:30px;border-radius:50%;border:2px solid var(--linha,#CFD8D2);background:#fff;display:grid;place-items:center;color:#fff}#sh-revisao .rv-it.ok .rv-ck{background:var(--v2);border-color:var(--v2)}'+
    '#sh-revisao .rv-tx{flex:1;min-width:0}#sh-revisao .rv-tx b{display:block;font-size:16px;font-weight:500;color:var(--v3)}#sh-revisao .rv-it.ok .rv-tx b{color:var(--t2);text-decoration:line-through}#sh-revisao .rv-tx small{display:block;font-size:13px;color:var(--t2);line-height:1.35}'+
    '#sh-revisao .rv-n{display:inline-block;margin-left:6px;min-width:20px;padding:0 6px;border-radius:10px;background:#C8453B;color:#fff;font-size:12px;font-weight:700;text-align:center;text-decoration:none!important}'+
    '#sh-revisao .rv-ab{flex:none;min-height:40px;padding:0 14px;border-radius:12px;border:0;background:var(--papel);color:var(--v2);font:inherit;font-weight:600}'+
    '#sh-revisao .rv-prog{height:8px;border-radius:4px;background:#E3EAE5;overflow:hidden;margin:6px 0 2px}#sh-revisao .rv-prog i{display:block;height:100%;background:var(--v1,#60C692);transition:width .25s}'+
    '#sh-revisao .rv-sem{font-size:14px;color:var(--t2);line-height:1.5;padding:10px 14px;border-top:1px solid #EDF0EC}';
  document.head.appendChild(css);

  function sheet(){var s=$('sh-revisao');if(s)return s;s=document.createElement('div');s.className='sheet';s.id='sh-revisao';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');s.setAttribute('aria-labelledby','rvTit');document.body.appendChild(s);return s}
  function total(){var n=0;ITENS.forEach(function(g){n+=g[1].length});return n}
  function desenhar(){
    var s=sheet(),f=est.feitos||[],n=f.length,T=total();
    var d=new Date(est.semana+'T12:00:00'),dd=('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2);
    var h='<div class="alca"></div><h2 id="rvTit">Revisão da semana</h2><div class="sub">Quarta, '+dd+'. Marque cada item depois de conferir. '+(n===T?'Tudo conferido nesta semana.':n+' de '+T+' conferidos.')+'</div><div class="rv-prog"><i style="width:'+Math.round(n/T*100)+'%"></i></div>';
    ITENS.forEach(function(g){h+='<p class="rv-gr">'+g[0]+'</p><div class="rv-lista">';
      g[1].forEach(function(it){var ok=f.indexOf(it[0])>=0,o=it[3],cnt=o.n==='pend'?nPend:o.n==='semcad'?semCad.length:0;
        h+='<div class="rv-it'+(ok?' ok':'')+'"><button type="button" class="rv-ck" data-ck="'+it[0]+'" aria-pressed="'+ok+'" aria-label="Marcar '+esc(it[1])+' como conferido"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg></button>'+
          '<div class="rv-tx"><b>'+esc(it[1])+(cnt?'<span class="rv-n">'+cnt+'</span>':'')+'</b><small>'+esc(it[2])+'</small></div><button type="button" class="rv-ab" data-ab="'+it[0]+'">Abrir</button></div>';
        if(o.n==='semcad'&&semCad.length)h+='<div class="rv-sem"><b style="color:var(--v3);font-weight:600">Marcados como membro e ainda sem cadastro:</b> '+semCad.map(function(x){return esc(x.nome)}).join(', ')+'. Eles recebem um lembrete ao abrir o app.</div>'});
      h+='</div>'});
    s.innerHTML=h;
    s.querySelectorAll('[data-ck]').forEach(function(b){b.onclick=function(){marcar(b.dataset.ck)}});
    s.querySelectorAll('[data-ab]').forEach(function(b){b.onclick=function(){abrirItem(b.dataset.ab)}});
  }
  function acha(id){var r=null;ITENS.forEach(function(g){g[1].forEach(function(it){if(it[0]===id)r=it})});return r}
  function abrirItem(id){var it=acha(id);if(!it)return;var o=it[3];
    if(o.adm){if(window.IPT_ADM_ABRIR)IPT_ADM_ABRIR(o.adm);return}
    if(o.painel){fecharSheet();setTimeout(function(){mostrar('lider');setTimeout(function(){if(window.IPT_PAINEL)IPT_PAINEL.abrir(o.painel)},150)},380)}}
  function marcar(id){
    var f=(est.feitos||[]).slice(),i=f.indexOf(id);if(i>=0)f.splice(i,1);else f.push(id);
    var antes=est.feitos;est.feitos=f;desenhar();
    var db=window.IPT_DB;if(!db)return;
    db.from('conteudo').upsert({chave:'revisao',valor:{semana:est.semana,feitos:f},atualizado_em:new Date().toISOString()}).then(function(r){
      if(r.error){console.error(r.error);est.feitos=antes;desenhar();toast('Não foi possível salvar. Confira a internet e tente de novo.',4500)}})}
  function carregar(){var db=window.IPT_DB;if(!db)return Promise.resolve();
    return Promise.all([
      db.from('conteudo').select('valor').eq('chave','revisao').maybeSingle().then(function(r){var v=r.data&&r.data.valor;est={semana:quarta(),feitos:(v&&v.semana===quarta()&&v.feitos)||[]}}),
      db.rpc('membros_sem_cadastro').then(function(r){semCad=r.data||[]}),
      db.from('perfis').select('id',{count:'exact',head:true}).eq('papel','pendente').then(function(r){nPend=r.count||0})
    ]).catch(function(){})}
  window.abrirRevisao=function(){if(!pode())return;sheet();desenhar();abrirSheet('sh-revisao');carregar().then(desenhar)};

  // aberta pela notificação (./#revisao)
  function pelaHash(){if(location.hash==='#revisao'){history.replaceState(null,'',location.pathname+location.search+'#inicio');esperar(function(){if(pode())abrirRevisao()})}}
  function esperar(f){var n=0,t=setInterval(function(){n++;var A=window.IPT_AUTH;if(A&&A.perfil){clearInterval(t);f()}else if(n>30)clearInterval(t)},700)}
  addEventListener('hashchange',pelaHash);pelaHash();

  // às quartas, abre sozinha uma vez por dia para quem cuida da revisão, se ainda faltar algo
  esperar(function(){
    if(new Date().getDay()!==3||!tem('revisao'))return;
    var k='ipt_revisao_auto',hoje=new Date().toDateString();try{if(localStorage.getItem(k)===hoje)return}catch(x){}
    carregar().then(function(){if((est.feitos||[]).length>=total())return;
      var tenta=function(){if(document.querySelector('.sheet.on'))return setTimeout(tenta,15000);try{localStorage.setItem(k,hoje)}catch(x){}sheet();desenhar();abrirSheet('sh-revisao')};setTimeout(tenta,2500)})});
})();
