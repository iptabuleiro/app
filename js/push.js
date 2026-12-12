/* Notificações no celular (Web Push).
   No iPhone só funciona com o app adicionado à Tela de Início (iOS 16.4 ou mais novo). */
(function(){
  var CFG=window.IPT_CFG||{};
  var VAPID='BE3OTC9HIROYsB-LJtauEUSVnrVIvS-TLgB_xeJ73KLZxg_aRoDYm9ihPWHd9eU2MC_rFXq8lkljWZFHDgyX-v4';
  var FN=(CFG.url||'')+'/functions/v1/push';
  var $=function(id){return document.getElementById(id)};
  var ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  var instalado=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  function suporta(){return 'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window}
  function chave(){var p=VAPID.replace(/-/g,'+').replace(/_/g,'/');var b=atob(p+'==='.slice((p.length+3)%4));var a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(x){return null}}
  function ativo(){return suporta()&&Notification.permission==='granted'&&ls('ipt_push')==='1'}
  function token(){var se=window.IPT_AUTH&&IPT_AUTH.sessao;return se&&se.access_token||''}
  function post(b){var h={'content-type':'application/json',apikey:CFG.anon||''},t=token();if(t)h.authorization='Bearer '+t;
    return fetch(FN,{method:'POST',headers:h,body:JSON.stringify(b)}).then(function(r){if(!r.ok)throw new Error('push '+r.status);return r.json()})}
  /* com login: liga este aparelho à pessoa, para receber também os avisos da liderança */
  function ligarAparelho(){
    if(!ativo())return;var se=window.IPT_AUTH&&IPT_AUTH.sessao,uid=se&&se.user&&se.user.id;if(!uid||ls('ipt_push_uid')===uid)return;
    navigator.serviceWorker.ready.then(function(reg){return reg.pushManager.getSubscription()}).then(function(sub){
      if(!sub)return;return post({acao:'inscrever',sub:sub.toJSON(),ua:navigator.userAgent}).then(function(){ls('ipt_push_uid',uid)})}).catch(function(){});
  }
  [3000,8000,20000].forEach(function(t){setTimeout(ligarAparelho,t)});

  var css=document.createElement('style');
  css.textContent='.pu-c{display:flex;gap:12px;align-items:center;width:100%;text-align:left;margin-top:10px;padding:14px 16px;border-radius:22px;background:#fff;box-shadow:var(--sombra)}.pu-c .ic{flex:none;width:48px;height:48px;border-radius:16px;background:var(--verde-claro,#E4ECE2);color:var(--v2);display:grid;place-items:center}.pu-c .ic svg{width:24px;height:24px}'+
    '.pu-c b{display:block;color:var(--v3);font-size:15.5px}.pu-c span.s{display:block;color:var(--t2);font-size:13px;line-height:1.4}.pu-c .x{margin-left:auto;align-self:flex-start;color:var(--t2);font-size:18px;min-width:32px;min-height:32px}'+
    '.pu-passos{margin:8px 0 0;padding-left:20px;color:var(--v3);font-size:15px;line-height:1.6}.pu-ok{background:#E4ECE2;color:var(--v2);border-radius:14px;padding:12px;font-weight:600;text-align:center}';
  document.head.appendChild(css);
  var SINO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>';

  function sheet(){
    var s=$('sh-notif');if(s)return s;
    s=document.createElement('div');s.className='sheet';s.id='sh-notif';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');
    s.innerHTML='<div class="alca"></div><h2>Notificações</h2><div class="cs-corpo"></div>';document.body.appendChild(s);return s;
  }
  function abrir(){
    var c=sheet().querySelector('.cs-corpo');
    var lista='<p style="margin:0 0 10px;color:var(--t2);font-size:14.5px;line-height:1.5">Avisamos no seu celular quando entrar uma pregação nova, uma reflexão, uma programação, uma oficina, um sábado do De Graça e as datas do calendário da IPB.</p>';
    if(ios&&!instalado){
      c.innerHTML=lista+'<p style="margin:0;font-weight:700;color:var(--v3)">No iPhone, primeiro coloque o app na Tela de Início:</p><ol class="pu-passos"><li>No Safari, toque em <b>Compartilhar</b> (o quadrado com a seta).</li><li>Escolha <b>Adicionar à Tela de Início</b>.</li><li>Abra o app pelo ícone da IPT e toque de novo em <b>Ativar notificações</b>.</li></ol>';
    }else if(!suporta()){
      c.innerHTML=lista+'<p class="ld-obs">Este navegador não recebe notificações. Tente pelo Chrome, no Android, ou pelo app na Tela de Início, no iPhone.</p>';
    }else if(Notification.permission==='denied'){
      c.innerHTML=lista+'<p style="margin:0;font-weight:700;color:var(--v3)">O celular está bloqueando os avisos da IPT. Para liberar:</p>'+(ios?'<ol class="pu-passos"><li>Abra os <b>Ajustes</b> do iPhone › <b>Notificações</b>.</li><li>Procure <b>IPT</b> na lista e ligue <b>Permitir Notificações</b>.</li><li>Se a IPT não aparecer na lista: apague o ícone da IPT da Tela de Início, abra o site de novo no Safari, adicione à Tela de Início outra vez e, ao abrir pelo ícone, toque em <b>Ativar</b> e escolha <b>Permitir</b>.</li></ol>':'<ol class="pu-passos"><li>Toque no cadeado ao lado do endereço (ou em Configurações do site).</li><li>Em <b>Notificações</b>, escolha <b>Permitir</b>.</li><li>Volte aqui e toque em Ativar.</li></ol>');
    }else if(ativo()){
      c.innerHTML=lista+'<div class="pu-ok">Notificações ativadas neste aparelho</div><button class="bt-s" id="puSair" style="width:100%;margin-top:10px">Desativar</button>';
      $('puSair').onclick=sair;
    }else{
      c.innerHTML=lista+'<button class="bt-p" id="puAtivar" style="width:100%">Ativar notificações</button>';
      $('puAtivar').onclick=function(){ativar().then(function(ok){if(ok)abrir()})};
    }
    var dg=document.createElement('p');dg.className='ld-obs';dg.style.cssText='margin-top:14px;font-size:12px;text-align:center';
    dg.textContent='Este aparelho: '+(ios?'iPhone':'outro')+' · '+(instalado?'aberto pelo ícone':'aberto no navegador')+' · avisos '+(suporta()?'suportados':'não suportados')+(('Notification' in window)?' · permissão: '+({default:'ainda não pedida',granted:'concedida',denied:'negada'}[Notification.permission]||Notification.permission):'');
    c.appendChild(dg);
    abrirSheet('sh-notif');
  }
  function ativar(){
    if(!suporta())return Promise.resolve(false);
    return new Promise(function(ok){var r=Notification.requestPermission(ok);if(r&&r.then)r.then(ok)}).then(function(p){
      if(p!=='granted'){fecharSheet();setTimeout(abrir,380);return false}
      return navigator.serviceWorker.ready.then(function(reg){return reg.pushManager.getSubscription().then(function(s){return s||reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:chave()})})})
        .then(function(sub){return post({acao:'inscrever',sub:sub.toJSON(),ua:navigator.userAgent})})
        .then(function(){ls('ipt_push','1');var se=window.IPT_AUTH&&IPT_AUTH.sessao;if(se&&se.user)ls('ipt_push_uid',se.user.id);toast('Pronto! Você vai receber os avisos da IPT.');desenharCard();if(window.IPT_METRICA)IPT_METRICA('clique','ativar notificações',{});return true})
        .catch(function(e){console.error(e);toast('Não conseguimos ativar: '+String(e&&e.message||e).slice(0,90));return false});
    });
  }
  function sair(){
    navigator.serviceWorker.ready.then(function(reg){return reg.pushManager.getSubscription()}).then(function(s){if(!s)return;var ep=s.endpoint;return s.unsubscribe().then(function(){return post({acao:'sair',endpoint:ep})})})
      .catch(function(){}).then(function(){ls('ipt_push',null);toast('Notificações desativadas');fecharSheet();desenharCard()});
  }
  // pedir: usado pelos botões "Quero ser avisado"
  function pedir(){if(ativo()){toast('Você já recebe os avisos da IPT');return}if(ios&&!instalado||!suporta()||Notification.permission==='denied'){abrir();return}ativar()}
  window.IPT_PUSH={ligar:ligarAparelho,abrir:abrir,pedir:pedir,ativo:ativo,convite:function(){ls('ipt_convite_adiado',null);convite()}};

  // convite em janela (pop-up): primeiro pôr o app na Tela de Início, depois aceitar os avisos
  var instalar=null;
  window.addEventListener('beforeinstallprompt',function(ev){ev.preventDefault();instalar=ev});
  function adiou(){var t=+(ls('ipt_convite_adiado')||0);return Date.now()-t<7*864e5}
  function convite(){
    if(ativo()||adiou()||window.sheetAberta)return;
    var android=/Android/.test(navigator.userAgent);
    var precisaInstalar=!instalado&&(ios||(android&&instalar));
    if(!precisaInstalar&&(!suporta()||Notification.permission!=='default'))return;
    var s=$('sh-convite');if(!s){s=document.createElement('div');s.className='sheet';s.id='sh-convite';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');document.body.appendChild(s)}
    var topo='<div class="alca"></div><div style="text-align:center;padding:6px 4px 0"><img src="assets/icon-192.png" alt="" style="width:72px;height:72px;border-radius:18px;box-shadow:var(--sombra)">';
    if(precisaInstalar){
      s.innerHTML=topo+'<h2 style="margin:12px 0 6px">Leve a IPT na sua tela de início</h2><p style="margin:0;color:var(--t2);font-size:15px;line-height:1.5">Fica com cara de aplicativo, abre mais rápido e você passa a receber os avisos da igreja: pregações novas, reflexões e programações.</p></div>'+
        (ios?'<ol class="pu-passos" style="margin-top:14px"><li>Toque em <b>Compartilhar</b> <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="vertical-align:-3px"><path d="M12 3v12M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg> no Safari.</li><li>Escolha <b>Adicionar à Tela de Início</b>.</li><li>Abra pelo ícone da IPT e aceite os avisos.</li></ol>'
          :'<button class="bt-p" id="cvInst" style="width:100%;margin-top:16px">Adicionar à tela de início</button>')+
        '<button class="bt-s" id="cvDepois" style="width:100%;margin-top:10px">Agora não</button>';
    }else{
      s.innerHTML=topo+'<h2 style="margin:12px 0 6px">Quer receber os avisos da IPT?</h2><p style="margin:0;color:var(--t2);font-size:15px;line-height:1.5">Avisamos quando entrar uma pregação nova, uma reflexão, uma programação, uma oficina, um sábado do De Graça e nas datas do calendário da IPB.</p></div>'+
        '<button class="bt-p" id="cvAtivar" style="width:100%;margin-top:16px">Ativar os avisos</button><button class="bt-s" id="cvDepois" style="width:100%;margin-top:10px">Agora não</button>';
    }
    $('cvDepois').onclick=function(){ls('ipt_convite_adiado',String(Date.now()));fecharSheet()};
    if($('cvInst'))$('cvInst').onclick=function(){var p=instalar;instalar=null;fecharSheet();if(p){p.prompt();p.userChoice.then(function(r){if(r.outcome!=='accepted')ls('ipt_convite_adiado',String(Date.now()))})}};
    if($('cvAtivar'))$('cvAtivar').onclick=function(){ativar().then(function(){fecharSheet()})};
    abrirSheet('sh-convite');
    if(window.IPT_METRICA)IPT_METRICA('visualizacao','convite avisos',{tipo:precisaInstalar?'instalar':'notificacoes'});
  }
  function desenharCard(){var c=$('puCard');if(c)c.remove()}
  var mostrou=false;
  function agendar(){if(mostrou)return;mostrou=true;setTimeout(function(){if(window.sheetAberta){mostrou=false;setTimeout(agendar,6000);return}convite()},5000)}
  if(document.readyState==='complete')agendar();else addEventListener('load',agendar);
  // item na Minha área
  function itemPerfil(){
    var sh=$('sh-perfil');if(!sh||$('puItem'))return;var ref=sh.querySelector('.mu-item:last-of-type')||sh.querySelector('.ov-nota');if(!ref)return;
    var b=document.createElement('button');b.className='mu-item';b.id='puItem';b.onclick=function(){fecharSheet();setTimeout(abrir,380)};
    b.innerHTML='<span class="ic">'+SINO+'</span><div><small>Avisos</small><b>Notificações</b><span>Ativar ou desativar neste aparelho</span></div>';
    ref.insertAdjacentElement('afterend',b);
    // atualizar o app: busca a versão nova e recarrega
    var u=document.createElement('button');u.className='mu-item';u.id='atItem';
    u.innerHTML='<span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3v6h-6"/></svg></span><div><small>App</small><b>Atualizar o app</b><span>Use depois que o Conselho liberar o seu acesso</span></div>';
    u.onclick=function(){toast('Atualizando…');var p=[];
      try{if(navigator.serviceWorker)p.push(navigator.serviceWorker.getRegistrations().then(function(rs){return Promise.all(rs.map(function(r){return r.update().catch(function(){})}))}))}catch(e){}
      try{if(window.caches)p.push(caches.keys().then(function(ks){return Promise.all(ks.map(function(k){return caches.delete(k)}))}))}catch(e){}
      Promise.all(p).catch(function(){}).then(function(){var l=location.href.split('#')[0].replace(/[?&]_=\d+/,'');location.replace(l+(l.indexOf('?')<0?'?':'&')+'_='+Date.now()+(location.hash||''))})};
    b.insertAdjacentElement('afterend',u);
  }
  itemPerfil();
  function reg(){if(window.IPT_LINK)IPT_LINK.registrar('notificacoes',function(){abrir()})}
  if(window.IPT_LINK)reg();else document.addEventListener('DOMContentLoaded',reg);
})();
