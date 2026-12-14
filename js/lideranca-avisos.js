/* Aviso dentro do app para a liderança: ao entrar, mostra o que chegou desde a última vez que abriu o Painel
   (novos cadastros, pedidos de oração e de visita, quem quer servir, reflexões para revisar). */
(function(){
  var sb=window.IPT_DB;if(!sb)return;
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(x){return null}}
  function lider(){return !!(window.IPT_TEM&&IPT_TEM('pastor','presbitero','admin'))}
  var css=document.createElement('style');
  css.textContent='.ib .lid-pt{position:absolute;top:4px;right:4px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:var(--tijolo,#B5653F);color:#fff;font-size:11px;font-weight:700;line-height:18px;text-align:center}.ib[aria-label="Minha área"]{position:relative}'+
    '.lid-faixa{display:flex;align-items:center;gap:10px;width:100%;text-align:left;margin:0 0 10px;padding:12px 14px;border-radius:16px;background:#FFF4EC;color:#7a3f20;font-size:14px;line-height:1.4}.lid-faixa b{display:block;font-size:15px}.lid-ic{flex:none;width:40px;height:40px;border-radius:12px;background:rgba(181,101,63,.12);color:var(--tijolo,#B5653F);display:grid;place-items:center}.lid-ic svg{width:22px;height:22px}';
  document.head.appendChild(css);
  var feito=false;
  /* lidas: base (tudo antes disso já foi visto) + chaves tocadas uma a uma */
  function base(){var b=ls('ipt_lid_base');if(!b){b=ls('ipt_lid_visto')||new Date(Date.now()-7*864e5).toISOString();ls('ipt_lid_base',b)}return b}
  function lidas(){try{return JSON.parse(ls('ipt_lid_lidas')||'[]')}catch(e){return []}}
  // o que foi lido é o mesmo do sino de notificações (js/notifs.js)
  function lida(n){return window.IPT_NOTIF?IPT_NOTIF.lida(n):(n.criado_em<=base()||lidas().indexOf(n.chave)>=0)}
  function marcarLida(k){if(window.IPT_NOTIF)IPT_NOTIF.marcar(k)}
  function todasLidas(){if(!window.IPT_NOTIF)return;IPT_NOTIF.naoLidas().filter(function(n){return n.tipo==='lideranca'}).forEach(function(n){IPT_NOTIF.marcar(n.chave)})}
  function buscar(){return sb.from('notificacoes').select('chave,titulo,corpo,url,criado_em').eq('tipo','lideranca').not('chave','like','lid:teste:%').gt('criado_em',new Date(Date.now()-14*864e5).toISOString()).order('criado_em',{ascending:false}).limit(30).then(function(r){return r.data||[]})}
  function verificar(){
    if(!lider()){return}
    buscar().then(function(t){
      var l=t.filter(function(n){return !lida(n)});window.__lidN=l.length;marcar(l.length);faixa(l);
    });
  }
  function marcar(n){
    // o número agora fica no sino de notificações; aqui só limpa o antigo
    var b=document.querySelector('.ib[aria-label="Minha área"]');if(b){var p0=b.querySelector('.lid-pt');if(p0)p0.remove()}return;
    var p=b.querySelector('.lid-pt');
    if(!n){if(p)p.remove();return}
    if(!p){p=document.createElement('span');p.className='lid-pt';b.appendChild(p)}p.textContent=n>9?'9+':n;
  }
  function faixa(l){
    var v=document.getElementById('v-inicio');if(!v)return;var f0=document.getElementById('lidFaixa');if(f0)f0.remove();if(!l.length)return;
    var n=l.length,f=document.createElement('button');f.id='lidFaixa';f.className='lid-faixa';
    f.innerHTML='<span class="lid-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg></span><span><b>'+(n===1?'1 novidade para a liderança':n+' novidades para a liderança')+'</b><span></span></span>';
    f.querySelector('span span').textContent=(n===1?l[0].titulo+' · Toque para ver':l.slice(0,2).map(function(x){return x.titulo}).join(' · ')+' · Toque para ver');
    // uma só: vai direto ao lugar e some; várias: abre as Novidades do Painel já abertas
    f.onclick=function(){f.remove();if(n===1){ir(l[0])}else{aberto=true;abrirPainel()}};
    v.insertBefore(f,v.firstElementChild);
  }
  function rota(n){return ((n.url||'').split('#painel/')[1]||'').split('/')[0]}
  function ir(n){marcarLida(n.chave);marcar(Math.max(0,(+(window.__lidN||1))-1));var k=rota(n);
    if(k&&window.IPT_PAINEL){abrirPainel();setTimeout(function(){IPT_PAINEL.abrir(k)},60)}
    else if(n.url&&/^https?:/.test(n.url)){window.open(n.url,'_blank')}
    else if(n.url){var h=n.url.replace(/^\.\//,'').replace(/^#/,'');if(h.indexOf('painel')===0){abrirPainel()}else if(typeof mostrar==='function'&&document.getElementById('v-'+h)){mostrar(h)}else location.hash=h}
    else abrirPainel()}
  function abrirPainel(){if(typeof mostrar==='function')mostrar('lider')}
  function visto(nao){marcar(nao);if(!nao){var f=document.getElementById('lidFaixa');if(f)f.remove()}}
  // no Painel: lista "Novidades" no topo; cada item leva à aba certa
  var ROT={cuidadov:'Cuidado pastoral › Visitas',cuidado:'Cuidado pastoral › Oração',rol:'Rol de membros',acessos:'Administração › Pessoas e funções',servir:'Servir',reflexoes:'Mural › Reflexões',diaconia:'Diaconia'};
  function quando(d){var t=new Date(d),h=new Date();var dd=('0'+t.getDate()).slice(-2)+'/'+('0'+(t.getMonth()+1)).slice(-2),hh=('0'+t.getHours()).slice(-2)+'h'+('0'+t.getMinutes()).slice(-2);return (t.toDateString()===h.toDateString()?'hoje':dd)+', '+hh}
  var aberto=false;
  var I_SINO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>';
  function item(n,novo){var k=((n.url||'').split('#painel/')[1]||'').split('/')[0];
    var b=document.createElement('button');b.type='button';b.className='lid-it'+(novo?' novo':'');b.dataset.k=k;
    b.innerHTML='<i></i><span><b></b><small></small></span><em>›</em>';b.querySelector('b').textContent=n.titulo;
    b.querySelector('small').textContent=quando(n.criado_em)+(ROT[k]?' · '+ROT[k]:'');
    b.onclick=function(){ir(n);setTimeout(novidades,400)};return b}
  function novidades(){
    var g=document.getElementById('paGrade');if(!g)return;
    buscar().then(function(t){
      var box=document.getElementById('lidNov');
      var novas=t.filter(function(n){return !lida(n)}),velhas=t.filter(function(n){return lida(n)&&n.criado_em>new Date(Date.now()-7*864e5).toISOString()}).slice(0,3);
      visto(novas.length);
      if(!novas.length&&!velhas.length){if(box)box.remove();return}
      if(!box){box=document.createElement('div');box.id='lidNov';box.className='lid-nov';g.parentNode.insertBefore(box,g)}
      box.innerHTML='<button type="button" class="lid-cab" aria-expanded="'+aberto+'"><span class="lid-ic2">'+I_SINO+'</span><span class="lid-t"><b>Novidades</b><small>'+
        (novas.length?(novas.length===1?'1 nova':novas.length+' novas'):'Nada novo')+'</small></span>'+(novas.length?'<span class="lid-n">'+(novas.length>9?'9+':novas.length)+'</span>':'')+'<em class="lid-seta">›</em></button><div class="lid-lista"'+(aberto?'':' hidden')+'></div>';
      var li=box.querySelector('.lid-lista');
      novas.forEach(function(n){li.appendChild(item(n,true))});
      if(velhas.length){var h=document.createElement('p');h.className='lid-sub';h.textContent='Anteriores';li.appendChild(h);velhas.forEach(function(n){li.appendChild(item(n,false))})}
      if(novas.length){var m=document.createElement('button');m.type='button';m.className='lid-todas';m.textContent='Marcar todas como lidas';m.onclick=function(){todasLidas();novidades()};li.appendChild(m)}
      box.querySelector('.lid-cab').onclick=function(){aberto=!aberto;this.setAttribute('aria-expanded',aberto);li.hidden=!aberto};
    });
  }
  css.textContent+='.lid-nov{background:#fff;border-radius:20px;box-shadow:var(--sombra);padding:12px 12px 6px;margin:6px 0 12px}.lid-nov h3{margin:2px 6px 6px;font-family:var(--t-marca);font-weight:500;font-size:17px;color:var(--v3)}.lid-nov[hidden]{display:none}'+
    '.lid-nov{padding:0!important;overflow:hidden}.lid-cab{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:14px 16px!important;border:0!important}'+
    '.lid-ic2{flex:none;width:40px;height:40px;border-radius:12px;background:#EAF3EE;color:var(--v2);display:grid;place-items:center}.lid-ic2 svg{width:22px;height:22px}'+
    '.lid-t{flex:1}.lid-t b{font-family:var(--t-marca);font-weight:500;font-size:17px}.lid-n{min-width:24px;height:24px;padding:0 7px;border-radius:12px;background:var(--tijolo,#B5653F);color:#fff;font-size:13px;font-weight:700;line-height:24px;text-align:center}'+
    '.lid-seta{transition:transform .2s}.lid-cab[aria-expanded=true] .lid-seta{transform:rotate(90deg)}.lid-lista{padding:0 12px 8px;border-top:1px solid var(--linha,#E3EAE5)}.lid-lista[hidden]{display:none}'+
    '.lid-sub{margin:12px 6px 2px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--t2)}.lid-todas{display:block!important;width:auto!important;margin:6px auto 4px;padding:8px 12px!important;border:0!important;color:var(--v2);font-weight:600;font-size:14px;text-align:center!important}'+
    '.lid-nov .lid-it{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:10px 6px;border-top:1px solid var(--linha,#E3EAE5)}.lid-lista .lid-it:first-child{border-top:0}.lid-nov i{flex:none;width:8px;height:8px;border-radius:50%;background:transparent}.lid-nov .novo i{background:var(--tijolo,#B5653F)}'+
    '.lid-nov .lid-it span,.lid-nov .lid-t{flex:1;min-width:0}.lid-nov b{display:block;color:var(--v3);font-size:15px}.lid-nov small{display:block;color:var(--t2);font-size:12.5px}.lid-nov em{font-style:normal;color:var(--v2);font-size:20px}';
  var vl=document.getElementById('v-lider');
  if(vl)new MutationObserver(function(){if(!vl.hidden&&lider())setTimeout(novidades,250)}).observe(vl,{attributes:true,attributeFilter:['hidden']});
  // some quando entra numa área; volta na tela inicial do Painel
  setInterval(function(){var b=document.getElementById('lidNov'),g=document.getElementById('paGrade');if(b&&g)b.hidden=g.hidden},400);
  window.IPT_LIDAVISOS=verificar;
  setTimeout(verificar,4000);
})();
