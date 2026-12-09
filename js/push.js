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
  function post(b){return fetch(FN,{method:'POST',headers:{'content-type':'application/json',apikey:CFG.anon||''},body:JSON.stringify(b)}).then(function(r){if(!r.ok)throw new Error('push '+r.status);return r.json()})}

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
      c.innerHTML=lista+'<p class="ld-obs">As notificações estão bloqueadas para este app. Libere nos Ajustes do celular (Notificações › IPT) e volte aqui.</p>';
    }else if(ativo()){
      c.innerHTML=lista+'<div class="pu-ok">Notificações ativadas neste aparelho</div><button class="bt-s" id="puSair" style="width:100%;margin-top:10px">Desativar</button>';
      $('puSair').onclick=sair;
    }else{
      c.innerHTML=lista+'<button class="bt-p" id="puAtivar" style="width:100%">Ativar notificações</button>';
      $('puAtivar').onclick=function(){ativar().then(function(ok){if(ok)abrir()})};
    }
    abrirSheet('sh-notif');
  }
  function ativar(){
    if(!suporta())return Promise.resolve(false);
    return Notification.requestPermission().then(function(p){
      if(p!=='granted'){toast('Sem permissão, não dá para avisar.');return false}
      return navigator.serviceWorker.ready.then(function(reg){return reg.pushManager.getSubscription().then(function(s){return s||reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:chave()})})})
        .then(function(sub){return post({acao:'inscrever',sub:sub.toJSON(),ua:navigator.userAgent})})
        .then(function(){ls('ipt_push','1');toast('Pronto! Você vai receber os avisos da IPT.');desenharCard();if(window.IPT_METRICA)IPT_METRICA('clique','ativar notificações',{});return true})
        .catch(function(e){console.error(e);toast('Não conseguimos ativar agora. Tente de novo.');return false});
    });
  }
  function sair(){
    navigator.serviceWorker.ready.then(function(reg){return reg.pushManager.getSubscription()}).then(function(s){if(!s)return;var ep=s.endpoint;return s.unsubscribe().then(function(){return post({acao:'sair',endpoint:ep})})})
      .catch(function(){}).then(function(){ls('ipt_push',null);toast('Notificações desativadas');fecharSheet();desenharCard()});
  }
  // pedir: usado pelos botões "Quero ser avisado"
  function pedir(){if(ativo()){toast('Você já recebe os avisos da IPT');return}if(ios&&!instalado||!suporta()||Notification.permission==='denied'){abrir();return}ativar()}
  window.IPT_PUSH={abrir:abrir,pedir:pedir,ativo:ativo};

  // cartão no Início (some quando ativa ou quando a pessoa fecha)
  function desenharCard(){
    var home=document.querySelector('#v-inicio .cd-home');if(!home)return;
    var c=$('puCard');
    var mostrar=!ativo()&&ls('ipt_push_fechou')!=='1'&&!(suporta()&&Notification.permission==='denied');
    if(!mostrar){if(c)c.remove();return}
    if(!c){c=document.createElement('div');c.className='pu-c surge';c.id='puCard';c.setAttribute('role','button');c.tabIndex=0;home.insertAdjacentElement('afterend',c)}
    c.innerHTML='<span class="ic">'+SINO+'</span><div><b>Receba os avisos da IPT</b><span class="s">Pregações novas, reflexões, programações e datas da igreja no seu celular.</span></div><button class="x" aria-label="Fechar">×</button>';
    c.onclick=function(ev){if(ev.target.closest('.x')){ev.stopPropagation();ls('ipt_push_fechou','1');c.remove();return}pedir()};
  }
  // item na Minha área
  function itemPerfil(){
    var sh=$('sh-perfil');if(!sh||$('puItem'))return;var ref=sh.querySelector('.mu-item:last-of-type')||sh.querySelector('.ov-nota');if(!ref)return;
    var b=document.createElement('button');b.className='mu-item';b.id='puItem';b.onclick=function(){fecharSheet();setTimeout(abrir,380)};
    b.innerHTML='<span class="ic">'+SINO+'</span><div><small>Avisos</small><b>Notificações</b><span>Ativar ou desativar neste aparelho</span></div>';
    ref.insertAdjacentElement('afterend',b);
  }
  desenharCard();setTimeout(desenharCard,1600);itemPerfil();
  function reg(){if(window.IPT_LINK)IPT_LINK.registrar('notificacoes',function(){abrir()})}
  if(window.IPT_LINK)reg();else document.addEventListener('DOMContentLoaded',reg);
})();
