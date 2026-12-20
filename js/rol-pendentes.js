/* Rol de membros: quem está marcado como membro no app e ainda não preencheu o cadastro.
   Mostra quantos são e dá botões para a liderança falar com cada um (WhatsApp, e-mail)
   ou mandar um lembrete no celular de todos de uma vez. */
(function(){
  function $(id){return document.getElementById(id)}
  function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var L=[],aberto=false,carregando=false;
  var ZAP='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
  var MAIL='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>';
  var SINO='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>';
  var css=document.createElement('style');
  css.textContent='#rolPend{background:#fff;border-radius:18px;box-shadow:var(--sombra);margin:0 0 14px;overflow:hidden}#rolPend .rp-top{display:flex;align-items:center;gap:12px;width:100%;padding:14px 16px;background:none;border:0;font:inherit;text-align:left}'+
    '#rolPend .rp-n{flex:none;min-width:44px;height:44px;border-radius:14px;background:#FBE9E7;color:#C8453B;display:grid;place-items:center;font-family:var(--t-marca);font-weight:700;font-size:20px}#rolPend .rp-top b{display:block;color:var(--v3);font-size:16px;font-weight:600}#rolPend .rp-top small{display:block;color:var(--t2);font-size:13.5px}#rolPend .rp-top i{margin-left:auto;font-style:normal;color:var(--v2);font-size:22px;transition:transform .2s}#rolPend.on .rp-top i{transform:rotate(90deg)}'+
    '#rolPend .rp-corpo{padding:0 16px 14px}#rolPend .rp-todos{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:48px;border-radius:14px;border:0;background:var(--v2);color:#fff;font:inherit;font-weight:600;margin:2px 0 6px}#rolPend .rp-todos[data-sure]{background:#1B3528}'+
    '#rolPend .rp-obs{font-size:13px;color:var(--t2);line-height:1.45;margin:4px 0 10px}#rolPend .rp-p{display:flex;align-items:center;gap:8px;padding:10px 0;border-top:1px solid #EDF0EC}#rolPend .rp-p>div{flex:1;min-width:0}#rolPend .rp-p b{display:block;font-weight:600;color:var(--v3);font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#rolPend .rp-p small{display:block;font-size:12.5px;color:var(--t2)}'+
    '#rolPend .rp-p a{flex:none;display:inline-flex;align-items:center;gap:5px;min-height:38px;padding:0 11px;border-radius:12px;font-size:13.5px;font-weight:600;text-decoration:none}#rolPend .rp-z{background:#E3F4EA;color:#1E7A55}#rolPend .rp-m{background:#F3F6F2;color:var(--v2)}';
  document.head.appendChild(css);
  function primeiro(n){n=String(n||'').trim();return /@/.test(n)?'':n.split(/\s+/)[0]}
  function msg(p){var n=primeiro(p.nome);return 'Olá'+(n?', '+n:'')+'! Aqui é da liderança da IPT. Vimos que o seu cadastro de membro no app da igreja ainda não foi preenchido. Ele nos ajuda a cuidar de você e da sua família, e leva poucos minutos. É só abrir o app (iptabuleiro.github.io/app) e tocar em "Fazer meu cadastro". Qualquer dúvida, estamos à disposição.'}
  function fone(z){z=String(z||'').replace(/\D/g,'');if(!z)return '';if(z.length<=11)z='55'+z;return z}
  function desenhar(){
    var sec=$('ld-rol');if(!sec)return;var box=$('rolPend');
    if(!L.length){if(box)box.remove();return}
    if(!box){box=document.createElement('div');box.id='rolPend';sec.insertBefore(box,sec.firstChild)}
    var nPush=L.filter(function(p){return p.tem_push}).length;
    box.className=aberto?'on':'';
    box.innerHTML='<button type="button" class="rp-top" aria-expanded="'+aberto+'"><span class="rp-n">'+L.length+'</span><span><b>'+(L.length===1?'membro ainda não preencheu':'membros ainda não preencheram')+' o cadastro</b><small>Marcados como membro no app, sem cadastro no rol</small></span><i>›</i></button>'+
      (aberto?'<div class="rp-corpo"><button type="button" class="rp-todos">'+SINO+'Lembrar todos no celular</button>'+
        '<p class="rp-obs">O lembrete chega para quem ativou as notificações ('+nPush+' de '+L.length+'). Para falar com cada um, toque em WhatsApp: a mensagem já vem pronta com o nome da pessoa, é só escolher o contato dela. Todos também veem um aviso ao abrir o app.</p>'+
        L.map(function(p){var z=fone(p.whatsapp),t=encodeURIComponent(msg(p));
          return '<div class="rp-p"><div><b>'+esc(p.nome)+'</b><small>'+(p.tem_push?'Recebe notificações':'Sem notificações ativas')+'</small></div>'+
            (z?'<a class="rp-z" href="https://wa.me/'+z+'?text='+t+'" target="_blank" rel="noopener">'+ZAP+'WhatsApp</a>':'<a class="rp-z" href="https://wa.me/?text='+t+'" target="_blank" rel="noopener">'+ZAP+'WhatsApp</a>')+
            (p.email?'<a class="rp-m" href="mailto:'+esc(p.email)+'?subject='+encodeURIComponent('Seu cadastro de membro na IPT')+'&body='+t+'">'+MAIL+'E-mail</a>':'')+'</div>'}).join('')+'</div>':'');
    box.querySelector('.rp-top').onclick=function(){aberto=!aberto;desenhar()};
    var bt=box.querySelector('.rp-todos');if(bt)bt.onclick=function(){lembrar(bt)}}
  function lembrar(bt){
    if(!bt.dataset.sure){bt.dataset.sure='1';var o=bt.innerHTML;bt.dataset.o=o;bt.textContent='Toque de novo para enviar';setTimeout(function(){if(bt.isConnected&&bt.dataset.sure){delete bt.dataset.sure;bt.innerHTML=o}},4000);return}
    delete bt.dataset.sure;var db=window.IPT_DB;if(!db)return;bt.disabled=true;bt.textContent='Enviando…';
    db.rpc('lembrar_cadastro',{p_ids:L.map(function(p){return p.id})}).then(function(r){bt.disabled=false;bt.innerHTML=bt.dataset.o;
      if(r.error){console.error(r.error);toast('Não foi possível enviar. Confira a internet e tente de novo.',4500);return}
      toast(r.data==='recente'?'Um lembrete foi enviado há pouco. Espere uns minutos.':r.data==='ninguem'?'Todos já fizeram o cadastro.':'Lembrete enviado',4000)},function(){bt.disabled=false;bt.innerHTML=bt.dataset.o;toast('Não foi possível enviar.',4500)})}
  function carregar(){if(carregando)return;var db=window.IPT_DB;if(!db)return;carregando=true;
    db.rpc('membros_sem_cadastro').then(function(r){carregando=false;if(r.error){console.error(r.error);return}L=(r.data||[]).filter(function(p){return p&&p.id});desenhar()},function(){carregando=false})}
  // carrega quando a aba Rol aparece
  window.IPT_ROL_PEND={carregar:carregar};
  var vis=false;setInterval(function(){var sec=$('ld-rol'),v=!!(sec&&!sec.hidden&&sec.offsetParent);if(v&&!vis)carregar();vis=v},800);
})();
