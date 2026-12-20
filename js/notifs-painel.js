/* Painel › Comunicação › Notificações: quantos aparelhos recebem os avisos, quem ainda não ativou
   (com WhatsApp e mensagem pronta ensinando a ativar) e o histórico do que foi enviado. */
(function(){
  function $(id){return document.getElementById(id)}
  function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var css=document.createElement('style');
  css.textContent='.ntp-num{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:2px 0 14px}.ntp-num div{background:#fff;border-radius:16px;box-shadow:var(--sombra);padding:12px 8px;text-align:center}.ntp-num b{display:block;font-family:var(--t-marca);font-size:26px;color:var(--v3);line-height:1.1}.ntp-num small{font-size:12px;color:var(--t2);line-height:1.3;display:block;margin-top:2px}'+
    '.ntp-sub{display:flex;gap:6px;margin:0 0 10px;overflow-x:auto}.ntp-sub button{flex:none;min-height:38px;padding:0 14px;border-radius:999px;border:0;background:#fff;color:var(--v3);font:inherit;font-size:14px;font-weight:600;box-shadow:var(--sombra)}.ntp-sub button.on{background:var(--v2);color:#fff}'+
    '.ntp-obs{font-size:13.5px;color:var(--t2);line-height:1.45;margin:0 0 10px}.ntp-l{background:#fff;border-radius:16px;box-shadow:var(--sombra);overflow:hidden}.ntp-p{display:flex;align-items:center;gap:8px;padding:11px 14px}.ntp-p+.ntp-p{border-top:1px solid #EDF0EC}.ntp-p>div{flex:1;min-width:0}.ntp-p b{display:block;color:var(--v3);font-weight:600;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ntp-p small{display:block;color:var(--t2);font-size:12.5px}'+
    '.ntp-p a{flex:none;display:inline-flex;align-items:center;gap:5px;min-height:38px;padding:0 11px;border-radius:12px;font-size:13.5px;font-weight:600;text-decoration:none;background:#E3F4EA;color:#1E7A55}'+
    '.ntp-h{padding:12px 14px}.ntp-h+.ntp-h{border-top:1px solid #EDF0EC}.ntp-h b{display:block;color:var(--v3);font-size:15px}.ntp-h p{margin:3px 0 4px;font-size:14px;color:var(--v3);line-height:1.4}.ntp-h small{color:var(--t2);font-size:12.5px}.ntp-h .tg{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:999px;background:#F3F6F2;color:var(--v2);font-weight:600;font-size:11.5px}';
  css.textContent+='.ntp-nova{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:52px;border-radius:16px;border:0;background:var(--v3);color:#fff;font:inherit;font-weight:600;font-size:16px;margin:0 0 12px}'+
    '.ntp-ac{display:flex;gap:8px;margin-top:10px}.ntp-ac button{flex:1;min-height:40px;border-radius:12px;border:0;background:#F3F6F2;color:var(--v2);font:inherit;font-size:14px;font-weight:600}.ntp-ac button[data-sure]{background:var(--v2);color:#fff}';
  document.head.appendChild(css);
  var ZAP='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
  var NOVA='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7z"/></svg>';
  var D=null,sub='hist',carregando=false;
  function aba(){var abas=document.querySelector('.ld-abas');if(!abas)return null;var bt=abas.querySelector('[data-ld="notifs"]'),sec=$('ld-notifs');
    if(!bt){bt=document.createElement('button');bt.dataset.ld='notifs';bt.textContent='Notificações';bt.onclick=function(){ldAba('notifs')};abas.appendChild(bt)}
    if(!sec){sec=document.createElement('section');sec.className='ld-painel';sec.id='ld-notifs';sec.hidden=true;var av=$('ld-avisos');if(av)av.insertAdjacentElement('afterend',sec);else abas.parentNode.appendChild(sec)}
    return {bt:bt,sec:sec}}
  function primeiro(n){n=String(n||'').trim();return /@/.test(n)?'':n.split(/\s+/)[0]}
  function msg(p){var n=primeiro(p.nome);return 'Olá'+(n?', '+n:'')+'! Aqui é da liderança da IPT. Os avisos da igreja (cultos, PGs, reuniões de oração e o versículo do dia) chegam pelo app, mas o seu celular ainda não está recebendo. Para ativar: abra o app (iptabuleiro.github.io/app), vá em Minha área › Notificações e toque em "Ativar notificações". No iPhone, antes é preciso colocar o app na Tela de Início: no Safari, toque em Compartilhar e depois em "Adicionar à Tela de Início". Qualquer dúvida, estamos à disposição.'}
  function fone(z){z=String(z||'').replace(/\D/g,'');if(!z)return '';if(z.length<=11)z='55'+z;return z}
  function quando(t){var d=new Date(t);return d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})+', '+d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}
  function para(a){if(!a||!a.length)return 'Todos';if(a.some(function(x){return /^u:/.test(x)}))return a.length===1?'1 pessoa':a.length+' pessoas';return 'Liderança'}
  function desenhar(){var A=aba();if(!A)return;var s=A.sec;
    if(!D){s.innerHTML='<p class="ld-vazio">Carregando…</p>';return}
    var h=(podeEnviar()?'<button type="button" class="ntp-nova" id="ntpNova">'+NOVA+'Nova notificação</button>':'')+'<div class="ntp-num"><div><b>'+D.aparelhos+'</b><small>aparelhos recebem os avisos</small></div><div><b>'+D.pessoas+'</b><small>de '+D.contas+' pessoas com conta</small></div><div><b>'+D.sem_ativar.length+'</b><small>ainda não ativaram</small></div></div>'+
      '<div class="ntp-sub">'+[['hist','Enviadas'],['sem','Não ativaram'],['ativos','Recebem']].map(function(x){return '<button data-s="'+x[0]+'"'+(sub===x[0]?' class="on"':'')+'>'+x[1]+'</button>'}).join('')+'</div>';
    if(sub==='sem'){h+='<p class="ntp-obs">Toque em WhatsApp: a mensagem já vem pronta, ensinando a ativar as notificações. Se a pessoa não tem número no rol, é só escolher o contato dela.</p><div class="ntp-l">'+
      (D.sem_ativar.length?D.sem_ativar.map(function(p){var z=fone(p.whatsapp),t=encodeURIComponent(msg(p));return '<div class="ntp-p"><div><b>'+esc(p.nome)+'</b></div><a href="https://wa.me/'+z+'?text='+t+'" target="_blank" rel="noopener">'+ZAP+'WhatsApp</a></div>'}).join(''):'<p class="ld-vazio">Todos já ativaram.</p>')+'</div>'}
    else if(sub==='ativos'){h+=(D.sem_conta?'<p class="ntp-obs">Mais '+D.sem_conta+' '+(D.sem_conta===1?'aparelho recebe':'aparelhos recebem')+' os avisos sem ter entrado na conta.</p>':'')+'<div class="ntp-l">'+
      D.ativos.map(function(p){return '<div class="ntp-p"><div><b>'+esc(p.nome)+'</b><small>'+p.aparelhos+' '+(p.aparelhos===1?'aparelho':'aparelhos')+'</small></div></div>'}).join('')+'</div>'}
    else{h+='<p class="ntp-obs">As últimas 40 notificações, com quantos celulares receberam cada uma.</p><div class="ntp-l">'+
      D.historico.map(function(n,i){return '<div class="ntp-h"><b>'+esc(n.titulo)+'</b>'+(n.corpo?'<p>'+esc(n.corpo)+'</p>':'')+'<small>'+quando(n.criado_em)+' · '+(n.enviados==null?'enviando…':n.enviados+' '+(n.enviados===1?'celular':'celulares'))+'<span class="tg">'+para(n.para)+'</span></small>'+
        (podeEnviar()?'<div class="ntp-ac"><button type="button" data-re="'+i+'">Reenviar</button>'+((n.para||[]).some(function(x){return /^u:/.test(x)})?'':'<button type="button" data-ed="'+i+'">Editar e enviar</button>')+'</div>':'')+'</div>'}).join('')+'</div>'}
    s.innerHTML=h;s.querySelectorAll('[data-s]').forEach(function(b){b.onclick=function(){sub=b.dataset.s;desenhar()}});
    var nv=$('ntpNova');if(nv)nv.onclick=function(){if(window.IPT_ENVIAR_NOTIF)IPT_ENVIAR_NOTIF()};
    s.querySelectorAll('[data-ed]').forEach(function(b){b.onclick=function(){var n=D.historico[+b.dataset.ed];if(window.IPT_ENVIAR_NOTIF)IPT_ENVIAR_NOTIF({titulo:n.titulo,corpo:n.corpo,url:n.url,para:n.para})}});
    s.querySelectorAll('[data-re]').forEach(function(b){b.onclick=function(){reenviar(b,D.historico[+b.dataset.re])}})}
  function podeEnviar(){return !!(window.IPT_PODE&&IPT_PODE('enviar_aviso'))}
  function reenviar(b,n){
    if(!b.dataset.sure){b.dataset.sure='1';b.textContent='Toque de novo para reenviar';setTimeout(function(){if(b.isConnected&&b.dataset.sure){delete b.dataset.sure;b.textContent='Reenviar'}},4000);return}
    delete b.dataset.sure;var db=window.IPT_DB;if(!db)return;
    var tipo=(n.tipo==='lideranca'||n.tipo==='versiculo')?n.tipo:'aviso',reg={chave:'aviso:'+Date.now(),tipo:tipo,titulo:n.titulo,corpo:n.corpo||null,url:n.url||'./'};
    if(n.para&&n.para.length){reg.para=n.para;reg.tipo='lideranca'}
    b.disabled=true;b.textContent='Enviando…';
    db.from('notificacoes').insert(reg).then(function(r){b.disabled=false;b.textContent='Reenviar';
      if(r.error){console.error(r.error);toast('Não foi possível reenviar. Confira a internet e tente de novo.',4500);return}
      toast('Notificação reenviada');setTimeout(carregar,1500)},function(){b.disabled=false;b.textContent='Reenviar';toast('Não foi possível reenviar.',4500)})}
  function carregar(){if(carregando)return;var db=window.IPT_DB;if(!db)return;carregando=true;
    db.rpc('notif_painel').then(function(r){carregando=false;if(r.error){console.error(r.error);var A=aba();if(A)A.sec.innerHTML='<p class="ld-vazio">Não foi possível carregar. Confira a internet e tente de novo.</p>';return}D=r.data;desenhar()},function(){carregando=false})}
  // cria a aba logo; o botão só aparece para quem pode mandar avisos
  function preparar(){var A=aba();if(!A)return false;var ok=window.IPT_PODE&&(IPT_PODE('avisos')||IPT_PODE('enviar_aviso'));A.bt.hidden=!ok;return true}
  var n=0,t=setInterval(function(){if(preparar()&&window.IPT_AUTH&&IPT_AUTH.perfil){clearInterval(t)}if(++n>40)clearInterval(t)},500);
  var vis=false;setInterval(function(){var s=$('ld-notifs'),v=!!(s&&!s.hidden&&s.offsetParent);if(v&&!vis){desenhar();carregar()}vis=v},700);
  window.IPT_NOTIF_PAINEL={carregar:carregar};
})();
