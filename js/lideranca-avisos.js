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
  function verificar(){
    if(!lider()){return}
    var desde=ls('ipt_lid_visto')||new Date(Date.now()-7*864e5).toISOString();
    sb.from('notificacoes').select('titulo,criado_em').not('para','is',null).gt('criado_em',desde).order('criado_em',{ascending:false}).limit(50).then(function(r){
      var l=r.data||[];marcar(l.length);if(!l.length||feito)return;feito=true;
      var cont={};l.forEach(function(n){cont[n.titulo]=(cont[n.titulo]||0)+1});
      var txt=Object.keys(cont).map(function(k){return cont[k]>1?k+' ('+cont[k]+')':k}).join(' · ');
      faixa(l.length,txt);
    });
  }
  function marcar(n){
    var b=document.querySelector('.ib[aria-label="Minha área"]');if(!b)return;var p=b.querySelector('.lid-pt');
    if(!n){if(p)p.remove();return}
    if(!p){p=document.createElement('span');p.className='lid-pt';b.appendChild(p)}p.textContent=n>9?'9+':n;
  }
  function faixa(n,txt){
    var v=document.getElementById('v-inicio');if(!v||document.getElementById('lidFaixa'))return;
    var f=document.createElement('button');f.id='lidFaixa';f.className='lid-faixa';
    f.innerHTML='<span class="lid-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg></span><span><b>'+(n===1?'1 novidade para a liderança':n+' novidades para a liderança')+'</b><span></span></span>';
    f.querySelector('span span').textContent=txt+' · Toque para abrir o Painel';
    f.onclick=function(){abrirPainel()};
    v.insertBefore(f,v.firstElementChild);
  }
  function abrirPainel(){if(typeof mostrar==='function')mostrar('lider')}
  function visto(){ls('ipt_lid_visto',new Date().toISOString());marcar(0);var f=document.getElementById('lidFaixa');if(f)f.remove()}
  // no Painel: lista "Novidades" no topo; cada item leva à aba certa
  var ROT={rol:'Membros e acessos › Rol',acessos:'Membros e acessos › Acessos',cuidado:'Acompanhamento › Oração e visitas',servir:'Acompanhamento › Servir',reflexoes:'Acompanhamento › Reflexões'};
  function quando(d){var t=new Date(d),h=new Date();var dd=('0'+t.getDate()).slice(-2)+'/'+('0'+(t.getMonth()+1)).slice(-2),hh=('0'+t.getHours()).slice(-2)+'h'+('0'+t.getMinutes()).slice(-2);return (t.toDateString()===h.toDateString()?'hoje':dd)+', '+hh}
  function novidades(){
    var g=document.getElementById('paGrade');if(!g)return;var antes=ls('ipt_lid_visto')||'';
    sb.from('notificacoes').select('titulo,url,criado_em').not('para','is',null).not('chave','like','lid:teste:%').gt('criado_em',new Date(Date.now()-14*864e5).toISOString()).order('criado_em',{ascending:false}).limit(8).then(function(r){
      var l=r.data||[],box=document.getElementById('lidNov');
      if(!l.length){if(box)box.remove();visto();return}
      if(!box){box=document.createElement('div');box.id='lidNov';box.className='lid-nov';g.parentNode.insertBefore(box,g)}
      box.innerHTML='<h3>Novidades</h3>'+l.map(function(n,i){var k=((n.url||'').split('#painel/')[1]||'').split('/')[0],novo=antes&&n.criado_em>antes||!antes;
        return '<button type="button" data-k="'+k+'" class="'+(novo?'novo':'')+'"><i></i><span><b></b><small></small></span><em>›</em></button>'}).join('');
      box.querySelectorAll('button').forEach(function(b,i){var n=l[i];b.querySelector('b').textContent=n.titulo;b.querySelector('small').textContent=quando(n.criado_em)+(ROT[b.dataset.k]?' · '+ROT[b.dataset.k]:'');
        b.onclick=function(){if(window.IPT_PAINEL&&b.dataset.k)IPT_PAINEL.abrir(b.dataset.k)}});
      visto();
    });
  }
  css.textContent+='.lid-nov{background:#fff;border-radius:20px;box-shadow:var(--sombra);padding:12px 12px 6px;margin:6px 0 12px}.lid-nov h3{margin:2px 6px 6px;font-family:var(--t-marca);font-weight:500;font-size:17px;color:var(--v3)}.lid-nov[hidden]{display:none}'+
    '.lid-nov button{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:10px 6px;border-top:1px solid var(--linha,#E3EAE5)}.lid-nov button:first-of-type{border-top:0}.lid-nov i{flex:none;width:8px;height:8px;border-radius:50%;background:transparent}.lid-nov .novo i{background:var(--tijolo,#B5653F)}'+
    '.lid-nov span{flex:1;min-width:0}.lid-nov b{display:block;color:var(--v3);font-size:15px}.lid-nov small{display:block;color:var(--t2);font-size:12.5px}.lid-nov em{font-style:normal;color:var(--v2);font-size:20px}';
  var vl=document.getElementById('v-lider');
  if(vl)new MutationObserver(function(){if(!vl.hidden&&lider())setTimeout(novidades,250)}).observe(vl,{attributes:true,attributeFilter:['hidden']});
  // some quando entra numa área; volta na tela inicial do Painel
  setInterval(function(){var b=document.getElementById('lidNov'),g=document.getElementById('paGrade');if(b&&g)b.hidden=g.hidden},400);
  window.IPT_LIDAVISOS=verificar;
  setTimeout(verificar,4000);
})();
