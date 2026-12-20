/* Painel › Comunicação › Notificações: quantos aparelhos recebem os avisos, quem ainda não ativou
   (com WhatsApp e mensagem pronta ensinando a ativar) e o histórico do que foi enviado. */
(function(){
  function $(id){return document.getElementById(id)}
  function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var css=document.createElement('style');
  css.textContent='.ntp-num{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:2px 0 14px}.ntp-num div{background:#fff;border-radius:16px;box-shadow:var(--sombra);padding:12px 8px;text-align:center}.ntp-num b{display:block;font-family:var(--t-marca);font-size:26px;color:var(--v3);line-height:1.1}.ntp-num small{font-size:12px;color:var(--t2);line-height:1.3;display:block;margin-top:2px}'+
    '.ntp-sub{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:0 0 12px}.ntp-sub button{min-height:40px;padding:0 14px;border-radius:999px;border:0;background:#fff;color:var(--v3);font:inherit;font-size:14px;font-weight:600;box-shadow:var(--sombra)}.ntp-sub button.on{background:var(--v2);color:#fff}'+
    '.ntp-obs{font-size:13.5px;color:var(--t2);line-height:1.45;margin:0 0 10px}.ntp-l{background:#fff;border-radius:16px;box-shadow:var(--sombra);overflow:hidden}.ntp-p{display:flex;align-items:center;gap:8px;padding:11px 14px}.ntp-p+.ntp-p{border-top:1px solid #EDF0EC}.ntp-p>div{flex:1;min-width:0}.ntp-p b{display:block;color:var(--v3);font-weight:600;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ntp-p small{display:block;color:var(--t2);font-size:12.5px}'+
    '.ntp-p a{flex:none;display:inline-flex;align-items:center;gap:5px;min-height:38px;padding:0 11px;border-radius:12px;font-size:13.5px;font-weight:600;text-decoration:none;background:#E3F4EA;color:#1E7A55}'+
    '.ntp-h{padding:12px 14px}.ntp-h+.ntp-h{border-top:1px solid #EDF0EC}.ntp-h b{display:block;color:var(--v3);font-size:15px}.ntp-h p{margin:3px 0 4px;font-size:14px;color:var(--v3);line-height:1.4}.ntp-h small{color:var(--t2);font-size:12.5px}.ntp-h .tg{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:999px;background:#F3F6F2;color:var(--v2);font-weight:600;font-size:11.5px}';
  css.textContent+='.ntp-nova{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:52px;border-radius:16px;border:0;background:var(--v3);color:#fff;font:inherit;font-weight:600;font-size:16px;margin:0 0 12px}'+
    '.ntp-ac{display:flex;gap:8px;margin-top:10px}.ntp-ac button{flex:1;min-height:40px;border-radius:12px;border:0;background:#F3F6F2;color:var(--v2);font:inherit;font-size:14px;font-weight:600}.ntp-ac button[data-sure]{background:var(--v2);color:#fff}';
  css.textContent+='.ntp-gr{font-size:12.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--t2);margin:16px 2px 8px}.ntp-f{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}.ntp-f button{min-height:34px;padding:0 12px;border-radius:999px;border:1px solid var(--linha,#E3EAE5);background:#fff;color:var(--v3);font:inherit;font-size:13px;font-weight:600}.ntp-f button.on{background:var(--v3);border-color:var(--v3);color:#fff}'+
    '.ntp-res{display:flex;flex-wrap:wrap;gap:6px 14px;margin:0 0 8px;font-size:14px;color:var(--t2)}.ntp-res b{color:var(--v3);font-size:16px}.ntp-tags{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}.ntp-tags .tg{display:inline-block;margin:0!important;padding:1px 8px;border-radius:999px;background:#F3F6F2;color:var(--v2);font-weight:600;font-size:11.5px}.tg.tok{background:#E3F4EA!important;color:#1E7A55!important}.tg.tno{background:#FBE9E7!important;color:#B3402F!important}.tg.tw{background:#F6EBDD!important;color:#9A5A2E!important}';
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
  var AUTO=[
    ['Todo dia',[
      ['vd','Versículo do dia','Todo dia às 5h, com o versículo cadastrado para cada dia da semana. Aos domingos chega como "Hoje é dia do Senhor", com um versículo de adoração.','vs'],
      ['cal','Datas do calendário da IPB','Todo dia às 8h05, só quando há uma data especial no calendário da IPB.','']]],
    ['Toda semana',[
      ['rev','Revisão da semana','Toda quarta às 7h, só para quem cuida da revisão do app.','']]],
    ['Quando há novidade',[
      ['preg','Nova pregação','Quando uma pregação é lançada no app ou sai um episódio novo no podcast (o app confere a cada 3 horas).','pr',['pod']],
      ['prog','Nova programação','Quando uma programação é publicada no Mural.',''],
      ['refl','Nova reflexão','Quando uma reflexão é publicada na Biblioteca.',''],
      ['of','Oficinas e De Graça','Quando abre uma oficina nova ou um sábado do De Graça é marcado.','sv',['dg']]]]];
  var CAT={pg:'PG (quarta)',saf:'SAF (terça)','saf-oracao':'SAF (terça)',culto:'Culto',lembcad:'Cadastro de membro',aviso:'Avisos gerais'};
  var ACE={perfil:'Entrou no app',membro:'Fez o cadastro no rol',oracao:'Pedido de oração',visita:'Pedido de visita',conversa:'Pedido de conversa'};
  var fAv='',fAc='',fPe='semficha';
  function cat(n){var p=String(n.chave||'').split(':')[0];return CAT[p]||'Outros'}
  function ult(k,extra){var u=(D.ultimos||{})[k];(extra||[]).forEach(function(e){var x=(D.ultimos||{})[e];if(x&&(!u||x.criado_em>u.criado_em))u=x});return u}
  function chips(lista,atual,attr){return '<div class="ntp-f">'+lista.map(function(x){return '<button type="button" '+attr+'="'+esc(x[0])+'"'+(x[0]===atual?' class="on"':'')+'>'+esc(x[1])+'</button>'}).join('')+'</div>'}
  function linhaEnvio(n){return quando(n.criado_em)+' · '+(n.enviados==null?'enviando…':n.enviados+' '+(n.enviados===1?'celular':'celulares'))}
  function msgCad(p){var n=primeiro(p.nome);return 'Olá'+(n?', '+n:'')+'! Aqui é da liderança da IPT. Vimos que o seu cadastro de membro no app da igreja ainda não foi preenchido. Ele nos ajuda a cuidar de você e da sua família, e leva poucos minutos. É só abrir o app (iptabuleiro.github.io/app) e tocar em "Fazer meu cadastro". Qualquer dúvida, estamos à disposição.'}
  function desenhar(){var A=aba();if(!A)return;var s=A.sec;
    if(!D){s.innerHTML='<p class="ld-vazio">Carregando…</p>';return}
    var G=D.gente||[],nMem=G.filter(function(p){return p.membro}).length,nSemFicha=G.filter(function(p){return p.membro&&!p.ficha}).length;
    var h=(podeEnviar()?'<button type="button" class="ntp-nova" id="ntpNova">'+NOVA+'Nova notificação</button>':'')+
      '<div class="ntp-num"><div><b>'+D.aparelhos+'</b><small>aparelhos recebem os avisos</small></div><div><b>'+D.pessoas+'</b><small>de '+D.contas+' pessoas com conta</small></div><div><b>'+nSemFicha+'</b><small>membros sem ficha no rol</small></div></div>'+
      '<div class="ntp-sub">'+[['hist','Avisos'],['auto','Automáticas'],['acessos','Acessos ao app'],['pessoas','Pessoas']].map(function(x){return '<button data-s="'+x[0]+'"'+(sub===x[0]?' class="on"':'')+'>'+x[1]+'</button>'}).join('')+'</div>';
    if(sub==='auto'){
      h+='<p class="ntp-obs">Estas saem sozinhas, sem ninguém precisar enviar. Para mudar o que chega, altere o conteúdo na engrenagem.</p>';
      AUTO.forEach(function(g){h+='<p class="ntp-gr">'+g[0]+'</p><div class="ntp-l">'+g[1].map(function(a){var u=ult(a[0],a[4]);
        return '<div class="ntp-h"><b>'+esc(a[1])+'</b><p>'+esc(a[2])+'</p><small>'+(u?'Última: '+linhaEnvio(u):'Ainda não foi enviada')+'</small>'+(a[3]?'<div class="ntp-ac"><button type="button" data-adm="'+a[3]+'">Alterar o conteúdo</button></div>':'')+'</div>'}).join('')+'</div>'})}
    else if(sub==='hist'){
      var av=D.avisos||[],cs=[];av.forEach(function(n){var c=cat(n);if(cs.indexOf(c)<0)cs.push(c)});
      var lista=fAv?av.filter(function(n){return cat(n)===fAv}):av;
      h+='<p class="ntp-obs">Os avisos enviados por alguém (não os automáticos), com quantos celulares receberam cada um.</p>'+chips([['','Todos']].concat(cs.map(function(c){return [c,c]})),fAv,'data-fav')+'<div class="ntp-l">'+
        (lista.length?lista.map(function(n){var i=av.indexOf(n);return '<div class="ntp-h"><b>'+esc(n.titulo)+'</b>'+(n.corpo?'<p>'+esc(n.corpo)+'</p>':'')+'<small>'+linhaEnvio(n)+'<span class="tg">'+esc(cat(n))+'</span><span class="tg">'+para(n.para)+'</span></small>'+
          (podeEnviar()?'<div class="ntp-ac"><button type="button" data-re="'+i+'">Reenviar</button>'+((n.para||[]).some(function(x){return /^u:/.test(x)})?'':'<button type="button" data-ed="'+i+'">Editar e enviar</button>')+'</div>':'')+'</div>'}).join(''):'<p class="ld-vazio">Nenhum aviso aqui.</p>')+'</div>'}
    else if(sub==='acessos'){
      var ac=D.acessos||[],ts=[];ac.forEach(function(n){var t=ACE[n.tipo]||'Outros';if(ts.indexOf(t)<0)ts.push(t)});
      var la=fAc?ac.filter(function(n){return (ACE[n.tipo]||'Outros')===fAc}):ac;
      h+='<p class="ntp-obs">Avisos que só a liderança recebe: quem entrou no app, quem fez o cadastro no rol e os pedidos que chegaram.</p>'+chips([['','Todos']].concat(ts.map(function(t){return [t,t]})),fAc,'data-fac')+'<div class="ntp-l">'+
        (la.length?la.map(function(n){return '<div class="ntp-h"><b>'+esc(n.titulo)+'</b><small>'+quando(n.criado_em)+'<span class="tg">'+esc(ACE[n.tipo]||'Outros')+'</span></small></div>'}).join(''):'<p class="ld-vazio">Nada aqui.</p>')+'</div>'}
    else{
      var F={semficha:function(p){return p.membro&&!p.ficha},sempush:function(p){return p.papel!=='pendente'&&!p.push},naomembro:function(p){return !p.membro},todos:function(){return true}};
      var lp=G.filter(F[fPe]);
      h+='<div class="ntp-res"><span><b>'+G.length+'</b> contas no app</span><span><b>'+nMem+'</b> marcadas como membro</span><span><b>'+(nMem-nSemFicha)+'</b> '+((nMem-nSemFicha)===1?'membro':'membros')+' com ficha no rol</span></div>'+
        '<p class="ntp-obs"><b>Conta no app</b> é quem entrou com o e-mail. <b>Ficha no rol</b> é o cadastro de membro preenchido (dados, família, batismo). Uma pessoa pode ter conta e ainda não ter ficha.</p>'+
        chips([['semficha','Membros sem ficha ('+nSemFicha+')'],['sempush','Sem notificações'],['naomembro','Não marcados como membro'],['todos','Todos']],fPe,'data-fpe')+'<div class="ntp-l">'+
        (lp.length?lp.map(function(p){var z=fone(p.whatsapp),m=p.membro&&!p.ficha?msgCad(p):!p.push?msg(p):'';
          var tags=(p.papel==='pendente'?'<span class="tg tw">Aguardando liberação</span>':p.membro?'<span class="tg">Membro</span>':'<span class="tg tw">Não marcado como membro</span>')+
            (p.membro?(p.ficha?'<span class="tg tok">Ficha no rol</span>':'<span class="tg tno">Sem ficha no rol</span>'):'')+(p.push?'<span class="tg tok">Notificações</span>':'<span class="tg tno">Sem notificações</span>');
          return '<div class="ntp-p"><div><b>'+esc(p.nome)+'</b><small class="ntp-tags">'+tags+'</small></div>'+(m?'<a href="https://wa.me/'+z+'?text='+encodeURIComponent(m)+'" target="_blank" rel="noopener">'+ZAP+'WhatsApp</a>':'')+'</div>'}).join(''):'<p class="ld-vazio">Ninguém aqui.</p>')+'</div>'+
        (fPe==='semficha'?'<p class="ntp-obs" style="margin-top:10px">O WhatsApp já abre com a mensagem pedindo o cadastro. Nos outros filtros, a mensagem ensina a ativar as notificações.</p>':'')}
    s.innerHTML=h;s.querySelectorAll('[data-s]').forEach(function(b){b.onclick=function(){sub=b.dataset.s;desenhar()}});
    s.querySelectorAll('[data-fav]').forEach(function(b){b.onclick=function(){fAv=b.dataset.fav;desenhar()}});
    s.querySelectorAll('[data-fac]').forEach(function(b){b.onclick=function(){fAc=b.dataset.fac;desenhar()}});
    s.querySelectorAll('[data-fpe]').forEach(function(b){b.onclick=function(){fPe=b.dataset.fpe;desenhar()}});
    s.querySelectorAll('[data-adm]').forEach(function(b){b.onclick=function(){if(window.IPT_ADM_ABRIR)IPT_ADM_ABRIR(b.dataset.adm)}});
    var nv=$('ntpNova');if(nv)nv.onclick=function(){if(window.IPT_ENVIAR_NOTIF)IPT_ENVIAR_NOTIF()};
    s.querySelectorAll('[data-ed]').forEach(function(b){b.onclick=function(){var n=D.avisos[+b.dataset.ed];if(window.IPT_ENVIAR_NOTIF)IPT_ENVIAR_NOTIF({titulo:n.titulo,corpo:n.corpo,url:n.url,para:n.para})}});
    s.querySelectorAll('[data-re]').forEach(function(b){b.onclick=function(){reenviar(b,D.avisos[+b.dataset.re])}})}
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
