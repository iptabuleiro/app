/* Notificações dentro do app: sino no topo com o número das que a pessoa ainda não leu,
   a lista delas, e o número também no ícone do app (onde o celular permitir).
   Vale para todos que usam o app; a liderança vê também os avisos da liderança.
   O que foi lido fica guardado neste aparelho. */
(function(){
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(x){return null}}
  function e(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  // base: o que chegou antes disso já conta como lido (na primeira vez, mostra os últimos 3 dias)
  function base(){var b=ls('ipt_nt_base');if(!b){b=ls('ipt_lid_base')||new Date(Date.now()-3*864e5).toISOString();ls('ipt_nt_base',b)}return b}
  function lidas(){var l;try{l=JSON.parse(ls('ipt_nt_lidas')||'null')}catch(x){l=null}if(!l){try{l=JSON.parse(ls('ipt_lid_lidas')||'[]')}catch(x){l=[]}}return l}
  function guardar(l){ls('ipt_nt_lidas',JSON.stringify(l.slice(0,400)))}
  function lida(n){return n.criado_em<=base()||lidas().indexOf(n.chave)>=0}
  function rota(n){return ((n.url||'').split('#painel/')[1]||'').split('/')[0].split('?')[0]}
  var LISTA=[],ouvintes=[];
  function avisar(){var nl=naoLidas();contador(nl.length);ouvintes.forEach(function(f){try{f(nl)}catch(x){}})}
  function naoLidas(){return LISTA.filter(function(n){return !lida(n)})}
  function marcar(ch){if(!ch)return;var l=lidas();if(l.indexOf(ch)<0){l.unshift(ch);guardar(l)}avisar()}
  function marcarRota(k){var l=lidas(),mud=false;LISTA.forEach(function(n){if(rota(n)===k&&!lida(n)){l.unshift(n.chave);mud=true}});if(mud){guardar(l);avisar()}}
  function todas(){ls('ipt_nt_base',new Date().toISOString());guardar([]);avisar()}
  window.IPT_NOTIF={lida:lida,marcar:marcar,marcarRota:marcarRota,todas:todas,naoLidas:naoLidas,rota:rota,lista:function(){return LISTA},ao:function(f){ouvintes.push(f)},carregar:carregar};

  var css=document.createElement('style');
  css.textContent='.ib.nt-sino{position:relative}.ib.nt-sino svg{width:24px;height:24px}.nt-num{position:absolute;top:3px;right:2px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#C8453B;color:#fff;font-size:11px;font-weight:700;line-height:18px;text-align:center;box-shadow:0 0 0 2px var(--papel,#F4EFE6)}'+
    '#sh-notifs .nt-it{display:flex;gap:12px;width:100%;text-align:left;background:#fff;border-radius:16px;padding:12px 14px;margin-bottom:8px;box-shadow:var(--sombra)}#sh-notifs .nt-it i{flex:none;width:10px;height:10px;margin-top:6px;border-radius:50%;background:transparent}#sh-notifs .nt-it.novo i{background:#C8453B}'+
    '#sh-notifs .nt-it b{display:block;color:var(--v3);font-size:15.5px}#sh-notifs .nt-it.lida b{font-weight:600;color:var(--t2)}#sh-notifs .nt-it span{flex:1;min-width:0}#sh-notifs .nt-it p{margin:2px 0 4px;color:var(--t2);font-size:14px;line-height:1.4}#sh-notifs .nt-it small{color:var(--t2);font-size:12px}'+
    '#sh-notifs .nt-topo{display:flex;justify-content:space-between;align-items:center;margin:0 0 10px}#sh-notifs .nt-topo button{background:none;color:var(--v2);font-weight:600;font-size:14px;padding:6px 0}#sh-notifs .nt-sub{margin:14px 2px 8px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--t2);font-weight:600}';
  document.head.appendChild(css);

  var I_SINO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>';
  function sino(){var b=document.getElementById('ntSino');if(b)return b;var ic=document.querySelector('.topo .icones');if(!ic)return null;
    b=document.createElement('button');b.id='ntSino';b.className='ib nt-sino';b.setAttribute('aria-label','Notificações');b.innerHTML=I_SINO;b.onclick=abrir;
    var aa=ic.querySelector('.ib.aa');ic.insertBefore(b,aa||ic.firstChild);return b}
  function contador(n){var b=sino();if(b){var p=b.querySelector('.nt-num');if(!n){if(p)p.remove();b.setAttribute('aria-label','Notificações')}else{if(!p){p=document.createElement('span');p.className='nt-num';b.appendChild(p)}p.textContent=n>9?'9+':n;b.setAttribute('aria-label',n+' notificações não lidas')}}
    // número no ícone do app
    try{if(navigator.setAppBadge){if(n)navigator.setAppBadge(n).catch(function(){});else navigator.clearAppBadge().catch(function(){})}}catch(x){}
    try{caches.open('ipt-badge').then(function(c){c.put('n',new Response(String(n)))})}catch(x){}}
  function quando(t){var d=new Date(t),h=new Date(),dif=(h-d)/6e4;if(dif<60)return Math.max(1,Math.round(dif))+' min';if(dif<1440&&d.getDate()===h.getDate())return 'hoje, '+d.getHours()+'h'+('0'+d.getMinutes()).slice(-2);
    var ont=new Date(h);ont.setDate(h.getDate()-1);if(d.toDateString()===ont.toDateString())return 'ontem, '+d.getHours()+'h'+('0'+d.getMinutes()).slice(-2);return ('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)}
  function ir(n){marcar(n.chave);fecharSheet();var k=rota(n);
    setTimeout(function(){
      if(/^https?:/.test(n.url||'')){window.open(n.url,'_blank');return}
      if(k&&window.IPT_PAINEL){mostrar('lider');setTimeout(function(){IPT_PAINEL.abrir(k)},120);return}
      var h=(n.url||'').replace(/^\.\//,'').replace(/^#/,'').split('?')[0];if(!h){mostrar('inicio');return}
      var v=h.split('/')[0];if(typeof mostrar==='function'&&document.getElementById('v-'+v)){mostrar(v);var sub=h.split('/')[1];if(sub){if(v==='servir'&&window.aba)aba(sub);if(v==='mural'&&window.muAba)muAba(sub);if(v==='quem'&&window.qsAba)qsAba(sub)}}else location.hash=h},380)}
  function desenhar(){var c=document.getElementById('ntLista');if(!c)return;
    var nv=LISTA.filter(function(n){return !lida(n)}),vl=LISTA.filter(function(n){return lida(n)}).slice(0,15);
    function item(n,novo){return '<button type="button" class="nt-it '+(novo?'novo':'lida')+'" data-c="'+e(n.chave)+'"><i></i><span><b>'+e(n.titulo)+'</b>'+(n.corpo?'<p>'+e(n.corpo)+'</p>':'')+'<small>'+(n.tipo==='lideranca'?'Liderança · ':'')+quando(n.criado_em)+'</small></span></button>'}
    c.innerHTML='<div class="nt-topo"><span style="color:var(--t2);font-size:14px">'+(nv.length?(nv.length===1?'1 não lida':nv.length+' não lidas'):'Tudo lido')+'</span>'+(nv.length?'<button type="button" id="ntTodas">Marcar todas como lidas</button>':'')+'</div>'+
      (nv.length?nv.map(function(n){return item(n,true)}).join(''):'')+
      (vl.length?'<p class="nt-sub">Anteriores</p>'+vl.map(function(n){return item(n,false)}).join(''):'')+
      (!LISTA.length?'<p class="ld-vazio">Nenhuma notificação por aqui ainda.</p>':'');
    c.querySelectorAll('.nt-it').forEach(function(b){b.onclick=function(){var n=LISTA.filter(function(x){return x.chave===b.dataset.c})[0];if(n)ir(n)}});
    var t=document.getElementById('ntTodas');if(t)t.onclick=function(){todas();desenhar()}}
  function abrir(){var sh=document.getElementById('sh-notifs');if(!sh){sh=document.createElement('div');sh.className='sheet';sh.id='sh-notifs';sh.setAttribute('role','dialog');sh.setAttribute('aria-modal','true');
      sh.innerHTML='<div class="alca"></div><h2>Notificações</h2><div id="ntLista"></div><p class="ld-obs" style="margin-top:12px">Para receber no celular, ative em Minha área › Notificações.</p>';document.body.appendChild(sh)}
    desenhar();abrirSheet('sh-notifs');carregar()}
  function carregar(){var sb=window.IPT_DB;if(!sb)return Promise.resolve();
    return sb.from('notificacoes').select('chave,tipo,titulo,corpo,url,criado_em').not('chave','like','lid:teste:%').not('chave','like','teste-%').gt('criado_em',new Date(Date.now()-30*864e5).toISOString()).order('criado_em',{ascending:false}).limit(60)
      .then(function(r){if(r.error)return;LISTA=r.data||[];avisar();desenhar()})}
  window.IPT_NOTIF_ABRIR=abrir;
  // aberto por uma notificação do celular (?nl=chave): marca como lida e limpa o endereço
  (function(){try{var q=new URLSearchParams(location.search),c=q.get('nl');if(c){var l=lidas();if(l.indexOf(c)<0){l.unshift(c);guardar(l)}q.delete('nl');var s=q.toString();history.replaceState(null,'',location.pathname+(s?'?'+s:'')+location.hash)}}catch(x){}})();
  sino();setTimeout(carregar,1200);setInterval(function(){if(!document.hidden)carregar()},120000);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)carregar()});
  // depois do login, recarrega (a liderança passa a ver os avisos dela)
  var t0=setInterval(function(){if(window.IPT_DB&&window.IPT_TEM){carregar();clearInterval(t0)}},3000);
})();
