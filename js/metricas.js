/* Métricas de acesso.
   Registra: abertura do app, páginas vistas, quanto de cada página foi lido (rolagem e tempo) e os botões tocados.
   Não registra o que a pessoa digita. Quem entrou aparece pelo nome; quem não entrou, como "Visitante" por aparelho.
   Só o admin vê (Painel › Métricas de acesso). */
(function(){
  var sb=window.IPT_DB,CFG=window.IPT_CFG||{};if(!sb)return;
  function uid(){return (crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2))}
  function guarda(st,k){try{var v=st.getItem(k);if(!v){v=uid();st.setItem(k,v)}return v}catch(e){return 'x-'+uid()}}
  var APAR=guarda(localStorage,'ipt_aparelho'),SESS=guarda(sessionStorage,'ipt_sessao');
  function usuario(){var a=window.IPT_AUTH||{};return ((a.sessao||{}).user||{}).id||null}
  var fila=[];
  function reg(tipo,alvo,det){fila.push({aparelho:APAR,sessao:SESS,user_id:usuario(),tipo:tipo,alvo:alvo?String(alvo).slice(0,120):null,detalhe:det||null,criado_em:new Date().toISOString()});if(fila.length>=25)enviar()}
  window.IPT_METRICA=reg;
  function enviar(fim){
    if(!fila.length)return;var lote=fila.splice(0,fila.length);
    // quem não está logado não pode mandar user_id
    // e o que foi registrado nos primeiros segundos, antes de o login terminar de carregar, fica com a pessoa certa
    var u=usuario();lote.forEach(function(x){if(x.user_id&&x.user_id!==u)x.user_id=null;else if(!x.user_id&&u)x.user_id=u});
    if(fim&&CFG.url){var a=window.IPT_AUTH||{},tk=(a.sessao&&a.sessao.access_token)||CFG.anon;
      try{fetch(CFG.url+'/rest/v1/acessos',{method:'POST',keepalive:true,headers:{'apikey':CFG.anon,'Authorization':'Bearer '+tk,'Content-Type':'application/json','Prefer':'return=minimal'},body:JSON.stringify(lote)})}catch(e){}return}
    sb.from('acessos').insert(lote).then(function(r){if(r.error)console.warn('métricas',r.error.message)});
  }
  setTimeout(function(){setInterval(enviar,8000)},4000);
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden'){fimLeitura();enviar(true)}else{inicioLeitura()}});
  window.addEventListener('pagehide',function(){fimLeitura();enviar(true)});

  // ---------- páginas e leitura ----------
  function pagina(){var en=document.getElementById('entrada');if(en&&!en.classList.contains('escondida'))return 'entrada';var h=location.hash.replace(/^#\/?/,'');if(h)return decodeURIComponent(h);
    var v=[].filter.call(document.querySelectorAll('.vista'),function(x){return !x.hidden})[0];return v?v.id.slice(2):'inicio'}
  var pag=null,t0=0,maxPct=0,tempo=0;
  function pct(){var h=document.documentElement,sh=document.querySelector('.sheet.on'),el=sh||h;
    var tot=sh?sh.scrollHeight:h.scrollHeight,vis=sh?sh.clientHeight:innerHeight,top=sh?sh.scrollTop:scrollY;return tot<=vis?100:Math.min(100,Math.round((top+vis)/tot*100))}
  function inicioLeitura(){t0=Date.now()}
  function fimLeitura(){if(!pag||!t0)return;tempo+=Date.now()-t0;t0=0}
  function trocar(){var p=pagina();if(p===pag)return;
    if(pag){fimLeitura();var s=Math.round(tempo/1000);if(s>=1)reg('leitura',pag,{seg:s,pct:maxPct})}
    pag=p;tempo=0;maxPct=pct();inicioLeitura();reg('pagina',p,{titulo:(document.querySelector('.sheet.on h2')||{}).textContent||null})}
  addEventListener('scroll',function(){var x=pct();if(x>maxPct)maxPct=x},{passive:true,capture:true});
  setInterval(trocar,800);

  // ---------- cliques (só o rótulo do botão, nunca o que foi digitado) ----------
  document.addEventListener('click',function(ev){
    var el=ev.target.closest&&ev.target.closest('button,a,[role=button],summary,.pg-card,.cs-item');if(!el)return;
    var t=(el.getAttribute('aria-label')||el.textContent||'').replace(/\s+/g,' ').trim().slice(0,60);if(!t)t=el.id||el.className||'?';
    var d={pagina:pag};if(el.tagName==='A'&&el.href&&!/^javascript/.test(el.href)&&el.getAttribute('href')!=='#')d.link=el.href.slice(0,200);
    reg('clique',t,d);
  },true);

  // ---------- abertura ----------
  var st=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  reg('sessao','abriu o app',{instalado:!!st,tela:screen.width+'x'+screen.height,ua:navigator.userAgent.slice(0,160),ref:document.referrer?document.referrer.slice(0,120):null,link:location.hash||null});
  setTimeout(trocar,300);
})();
