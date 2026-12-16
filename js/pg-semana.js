/* PGs desta semana: quem se reúne hoje, onde e o que estudam, e quem está em recesso.
   Aparece no topo da página dos PGs (sh-pg). Dados em conteudo 'pg_semana'.
   Presbíteros, pastor, administradores e líderes de PG (função 'pg') editam e mandam notificação. */
(function(){
  function $(id){return document.getElementById(id)}
  function tem(){return window.IPT_TEM?IPT_TEM.apply(null,arguments):false}
  function pode(){return tem('admin','pastor','presbitero','pg')||(window.IPT_PODE&&IPT_PODE('enviar_aviso'))}
  function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function hoje(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  function mapa(end){return end?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(end+', Maceió - AL'):''}
  function waze(end){return 'https://waze.com/ul?q='+encodeURIComponent(end+', Maceió - AL')+'&navigate=yes'}
  var D={data:'',recado:'',itens:[]};
  var css=document.createElement('style');
  css.textContent='#pgSemana{margin:0 0 6px}#pgSemana h3{margin-top:4px!important}'+
    '#pgSemana .pgs-c{background:#fff;border-radius:18px;box-shadow:var(--sombra);padding:14px 16px;margin:10px 0}#pgSemana .pgs-c b{display:block;font-family:var(--t-marca);font-weight:500;font-size:17px;color:var(--v3)}'+
    '#pgSemana .pgs-tag{display:inline-block;font-size:11.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;border-radius:999px;padding:3px 10px;margin-bottom:6px}#pgSemana .t-hoje{background:#E3F4EA;color:#1E7A55}#pgSemana .t-rec{background:#F6EBDD;color:#9A5A2E}'+
    '#pgSemana .pgs-c p{margin:6px 0 0!important;font-size:15px}#pgSemana .pgs-c .i{color:var(--t2)}#pgSemana .pgs-bts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}#pgSemana .pgs-bts .pgs-map{margin-top:0}#pgSemana .pgs-waze{background:#fff!important;color:var(--v2)!important;box-shadow:inset 0 0 0 1.5px var(--v2)}#pgSemana .pgs-map{display:flex;align-items:center;justify-content:center;gap:8px;min-height:46px;border-radius:14px;background:var(--v2);color:#fff;font-weight:600;text-decoration:none;margin-top:10px}'+
    '#pgSemana .pgs-rec{background:#fff;border-radius:14px;padding:12px 14px;font-size:15px;color:var(--v3);margin:8px 0}'+
    '#pgSemanaEd{padding-bottom:24px}#pgSemanaEd .pgs-ed{margin:16px 0 4px;padding:14px;border-radius:18px;background:#fff;box-shadow:var(--sombra)}#pgSemanaEd .pgs-ed h4{font-family:var(--t-marca);font-weight:500;font-size:17px;color:var(--v3);margin:0 0 4px}#pgSemanaEd .pgs-ed .o{font-size:13.5px;color:var(--t2);margin:0 0 10px!important}'+
    '#pgSemanaEd .pgs-ed fieldset{border:1px solid var(--linha,#E3EAE5);border-radius:14px;padding:10px 12px;margin:10px 0}#pgSemanaEd .pgs-ed legend{font-weight:600;color:var(--v3);font-size:14px;padding:0 4px}#pgSemanaEd .pgs-ed label{display:block;font-size:12.5px;font-weight:600;color:var(--t2);margin:8px 0 4px}'+
    '#pgSemanaEd .pgs-ed .bt-p{width:100%;margin-top:10px}#pgSemanaEd .pgs-av{display:block;width:100%;min-height:48px;border-radius:14px;border:1.5px solid var(--v2);background:none;color:var(--v2);font:inherit;font-weight:600;margin-top:10px}#pgSemanaEd .pgs-av[data-sure]{background:var(--v2);color:#fff}';
  document.head.appendChild(css);
  var PIN='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
  function cartao(it){
    var ehHoje=it.status==='hoje'&&D.data===hoje(),rec=it.status==='recesso';
    if(!ehHoje&&!rec)return '';
    if(rec)return '<div class="pgs-c"><span class="pgs-tag t-rec">Em recesso</span><b>'+esc(it.nome)+'</b><p>'+(it.obs?esc(it.obs).replace(/\n/g,'<br>'):'Este PG está em recesso. É uma boa oportunidade para quem o frequenta visitar outro PG e conhecer mais irmãos.')+'</p></div>';
    var m=it.maps||mapa(it.endereco);
    return '<div class="pgs-c"><span class="pgs-tag t-hoje">Hoje'+(it.hora?', às '+esc(it.hora):'')+'</span><b>'+esc(it.nome)+'</b>'+
      (it.estudo?'<p><span class="i">Estudando:</span> '+esc(it.estudo)+'</p>':'')+(it.endereco?'<p><span class="i">Onde:</span> '+esc(it.endereco)+'</p>':'')+
      (it.obs?'<p>'+esc(it.obs).replace(/\n/g,'<br>')+'</p>':'')+
      (m?'<div class="pgs-bts"><a class="pgs-map" href="'+esc(m)+'" target="_blank" rel="noopener">'+PIN+'Google Maps</a><a class="pgs-map pgs-waze" href="'+esc(waze(it.endereco))+'" target="_blank" rel="noopener">'+PIN+'Waze</a></div>':'')+'</div>'}
  function editor(){
    var h='<div class="pgs-ed"><h4>Para a liderança dos PGs</h4><p class="o">Atualize a semana e salve. Só a liderança vê esta parte.</p>'+
      '<label for="pgsData">Data dos encontros</label><input class="campo" type="date" id="pgsData" value="'+esc(D.data||hoje())+'">';
    D.itens.forEach(function(it,i){h+='<fieldset data-i="'+i+'"><legend>'+esc(it.nome)+'</legend>'+
      '<label>Situação</label><select class="campo" data-k="status"><option value=""'+(!it.status?' selected':'')+'>Não mostrar</option><option value="hoje"'+(it.status==='hoje'?' selected':'')+'>Vai ter encontro</option><option value="recesso"'+(it.status==='recesso'?' selected':'')+'>Em recesso</option></select>'+
      '<label>Horário</label><input class="campo" data-k="hora" placeholder="20h" value="'+esc(it.hora)+'">'+
      '<label>O que estão estudando</label><input class="campo" data-k="estudo" placeholder="Ex.: Eclesiastes" value="'+esc(it.estudo)+'">'+
      '<label>Endereço</label><input class="campo" data-k="endereco" placeholder="Rua, número, bairro" value="'+esc(it.endereco)+'">'+
      '<label>Recado deste PG (opcional)</label><textarea class="msg" data-k="obs" style="min-height:60px;width:100%">'+esc(it.obs||'')+'</textarea></fieldset>'});
    h+='<label for="pgsRec">Recado (opcional)</label><textarea class="msg" id="pgsRec" style="min-height:70px;width:100%">'+esc(D.recado||'')+'</textarea>'+
      '<button type="button" class="bt-p" id="pgsSalvar">Salvar</button>'+
      '<button type="button" class="pgs-av" id="pgsAvisar">Avisar todos: hoje tem PG</button></div>';
    return h}
  function desenhar(){
    var sh=$('sh-pg');if(!sh)return;var box=$('pgSemana');
    if(!box){box=document.createElement('div');box.id='pgSemana';var topo=sh.querySelector('.pg-topo');if(!topo)return;topo.parentNode.insertBefore(box,topo.nextSibling)}
    var cards=D.itens.map(cartao).join(''),ed=pode()?editor():'';
    box.innerHTML=cards||D.recado?'<h3>Nesta semana</h3>'+(D.recado?'<div class="pgs-rec">'+esc(D.recado).replace(/\n/g,'<br>')+'</div>':'')+cards:'';
    var ebox=$('pgSemanaEd');if(!ebox){ebox=document.createElement('div');ebox.id='pgSemanaEd';sh.appendChild(ebox)}
    ebox.innerHTML=ed;
    var b=$('pgsSalvar');if(b)b.onclick=salvar;var a=$('pgsAvisar');if(a)a.onclick=function(){avisar(a)}}
  function ler(){var n={data:$('pgsData').value||hoje(),recado:$('pgsRec').value.trim(),itens:D.itens.map(function(it){return Object.assign({},it)})};
    document.querySelectorAll('#pgSemanaEd fieldset').forEach(function(f){var it=n.itens[+f.dataset.i];f.querySelectorAll('[data-k]').forEach(function(x){it[x.dataset.k]=x.value.trim()});
      if(it.endereco!==(D.itens[+f.dataset.i]||{}).endereco||!it.maps)it.maps=mapa(it.endereco)});return n}
  function salvar(){var n=ler(),b=$('pgsSalvar'),db=window.IPT_DB;if(!db)return;b.disabled=true;b.textContent='Salvando…';
    return db.from('conteudo').upsert({chave:'pg_semana',valor:n,atualizado_em:new Date().toISOString()}).then(function(r){b.disabled=false;b.textContent='Salvar';
      if(r.error){console.error(r.error);toast('Não foi possível salvar. Confira a internet e tente de novo.',4500);return false}
      D=n;toast('Salvo');desenhar();return true},function(){b.disabled=false;b.textContent='Salvar';toast('Não foi possível salvar.',4500);return false})}
  function avisar(btn){
    if(!btn.dataset.sure){btn.dataset.sure='1';btn.textContent='Toque de novo para enviar a todos';setTimeout(function(){if(btn.isConnected){delete btn.dataset.sure;btn.textContent='Avisar todos: hoje tem PG'}},4000);return}
    delete btn.dataset.sure;
    var hj=D.itens.filter(function(it){return it.status==='hoje'});
    if(D.data!==hoje()||!hj.length){btn.textContent='Avisar todos: hoje tem PG';toast('Marque os PGs de hoje e salve antes de avisar.',4500);return}
    var hora=hj[0].hora,tit='Hoje tem PG'+(hora&&hj.every(function(x){return x.hora===hora})?', às '+hora:'');
    var corpo=hj.map(function(x){return x.nome+(x.estudo?', estudando '+x.estudo:'')+(x.endereco?'. '+x.endereco:'')}).join(' · ')+'. Toque para ver o endereço e o caminho.';
    var url='./#pg';
    var db=window.IPT_DB;if(!db)return;btn.disabled=true;btn.textContent='Enviando…';
    db.rpc('pg_avisar',{p_titulo:tit,p_corpo:corpo,p_url:url}).then(function(r){btn.disabled=false;btn.textContent='Avisar todos: hoje tem PG';
      if(r.error){console.error(r.error);toast(/42501|permiss/i.test(String(r.error.message||r.error.code))?'Seu acesso não permite enviar notificações.':'Não foi possível enviar. Confira a internet e tente de novo.',5000);return}
      toast(r.data==='recente'?'Uma notificação de PG foi enviada há pouco. Espere uns minutos para mandar outra.':'Notificação enviada para todos',4500)},function(){btn.disabled=false;btn.textContent='Avisar todos: hoje tem PG';toast('Não foi possível enviar.',4500)})}
  function carregar(){var db=window.IPT_DB;if(!db)return Promise.resolve();
    return db.from('conteudo').select('valor').eq('chave','pg_semana').maybeSingle().then(function(r){if(r.data&&r.data.valor)D=r.data.valor;if(!D.itens)D.itens=[]},function(){})}
  // abre a página e atualiza a parte da semana
  function ligar(){if(!window.abrirPG||window.abrirPG.__semana)return false;var orig=window.abrirPG;
    window.abrirPG=function(){orig();desenhar();carregar().then(desenhar)};window.abrirPG.__semana=true;return true}
  var n=0,t=setInterval(function(){if(ligar()||++n>40)clearInterval(t)},250);
  function pelaHash(){if(location.hash==='#pg'){history.replaceState(null,'',location.pathname+location.search+'#inicio');setTimeout(function(){if(window.abrirPG)abrirPG()},600)}}
  addEventListener('hashchange',pelaHash);setTimeout(pelaHash,300);
})();
