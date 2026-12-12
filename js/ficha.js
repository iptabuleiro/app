/* Ficha de acompanhamento mais limpa: abas (Cuidado · Mensagens · Histórico · Cadastro)
   e, na visita, quando e onde, com o endereço da pessoa e o botão para abrir no mapa. */
(function(){
  function $(id){return document.getElementById(id)}
  var sh=$('sh-ficha');if(!sh)return;
  var css=document.createElement('style');
  css.textContent='#sh-ficha .fc-abas{display:flex;gap:4px;background:#E9E3D6;border-radius:14px;padding:4px;margin:12px 0 4px;position:sticky;top:0;z-index:2}'+
    '#sh-ficha .fc-abas button{flex:1;min-height:38px;border-radius:10px;font-weight:600;font-size:13.5px;color:var(--t2)}#sh-ficha .fc-abas button.on{background:#fff;color:var(--v3);box-shadow:0 1px 3px rgba(27,53,40,.12)}'+
    '#sh-ficha .fc-pane[hidden]{display:none}#fcVis{background:var(--papel);border-radius:14px;padding:10px 12px;margin:8px 0}#fcVis .linha{display:flex;gap:8px;align-items:center}#fcVis .linha input{flex:1}'+
    '#fcVis a{white-space:nowrap;font-weight:600;color:var(--v2);text-decoration:none;min-height:44px;display:inline-flex;align-items:center}.ld-mapa{background:#EAF3EE!important}.ld-marca{margin-top:8px}.ld-marca label{display:block;font-size:12.5px;color:var(--t2);margin-bottom:4px}'+
    '#fcEndL{display:flex;align-items:center;gap:8px;margin-top:6px;font-size:14px;color:var(--t2)}#fcEndL a{color:var(--v2);font-weight:600;text-decoration:none}';
  document.head.appendChild(css);

  // monta as abas uma vez, movendo os blocos que já existem
  var passo=$('fcPasso'),planoT=$('fcPlanoT'),plano=$('fcPlano'),reg=sh.querySelector('.ld-reg'),msgs=$('fcMsgs'),hist=$('fcHist'),cad=$('fcCad');
  var tMsgs=msgs&&msgs.previousElementSibling&&msgs.previousElementSibling.previousElementSibling,oMsgs=msgs&&msgs.previousElementSibling;
  var tHist=hist&&hist.previousElementSibling;
  function pane(k){var d=document.createElement('div');d.className='fc-pane';d.dataset.p=k;return d}
  var P={cuidado:pane('cuidado'),msgs:pane('msgs'),hist:pane('hist'),cad:pane('cad')};
  var abas=document.createElement('div');abas.className='fc-abas';
  abas.innerHTML='<button type="button" data-p="cuidado" class="on">Cuidado</button><button type="button" data-p="msgs">Mensagens</button><button type="button" data-p="hist">Histórico</button><button type="button" data-p="cad">Cadastro</button>';
  var info=$('fcInfo');info.insertAdjacentElement('afterend',abas);
  abas.insertAdjacentElement('afterend',P.cuidado);P.cuidado.insertAdjacentElement('afterend',P.msgs);P.msgs.insertAdjacentElement('afterend',P.hist);P.hist.insertAdjacentElement('afterend',P.cad);
  [passo,planoT,plano,reg].forEach(function(x){if(x)P.cuidado.appendChild(x)});
  [tMsgs,oMsgs,msgs].forEach(function(x){if(x)P.msgs.appendChild(x)});
  [tHist,hist].forEach(function(x){if(x)P.hist.appendChild(x)});
  if(cad)P.cad.appendChild(cad);
  if(tMsgs)tMsgs.style.marginTop='8px';if(tHist)tHist.style.marginTop='8px';
  function ir(k){abas.querySelectorAll('button').forEach(function(b){b.classList.toggle('on',b.dataset.p===k)});Object.keys(P).forEach(function(x){P[x].hidden=x!==k})}
  abas.querySelectorAll('button').forEach(function(b){b.onclick=function(){ir(b.dataset.p)}});
  ir('cuidado');

  // visita: quando e onde
  var canal=$('fcCanal');
  var vis=document.createElement('div');vis.id='fcVis';vis.hidden=true;
  vis.innerHTML='<div class="grupo" style="margin-bottom:8px"><label for="fcQuando">Quando (se for marcar)</label><input type="datetime-local" class="campo" id="fcQuando"></div>'+
    '<div class="grupo" style="margin:0"><label for="fcOnde">Onde</label><div class="linha"><input class="campo" id="fcOnde" placeholder="Endereço da visita"><a id="fcMapa" href="#" target="_blank" rel="noopener">Abrir no mapa</a></div></div>';
  if(canal)canal.insertAdjacentElement('afterend',vis);
  function mapa(end){return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(end+', Maceió - AL')}
  function atualizarMapa(){var v=$('fcOnde').value.trim();var a=$('fcMapa');a.href=v?mapa(v):'#';a.style.opacity=v?1:.4}
  $('fcOnde').addEventListener('input',atualizarMapa);
  if(canal)canal.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;setTimeout(function(){var on=canal.querySelector('.on');vis.hidden=!(on&&on.textContent.trim()==='Visita')},0)});

  var af=window.abrirFicha;
  window.abrirFicha=function(i){var r=af.apply(this,arguments);var p=window.LD&&LD.pessoas[i];
    // blocos do Conselho (registro no rol, funções) vão para a aba Cadastro
    ['fcRol','fcAcesso'].forEach(function(id){var el=$(id);if(el&&el.parentNode!==P.cad)P.cad.appendChild(el)});
    ir('cuidado');vis.hidden=!(canal&&canal.querySelector('.on')&&canal.querySelector('.on').textContent.trim()==='Visita');
    $('fcQuando').value='';$('fcOnde').value=p&&p.end?p.end:'';atualizarMapa();
    // endereço com atalho para o mapa, logo abaixo do nome
    var el=$('fcEndL');if(!el){el=document.createElement('div');el.id='fcEndL';info.insertAdjacentElement('afterend',el)}
    el.innerHTML='';if(p&&p.end){var s=document.createElement('span');s.textContent=p.end;var a=document.createElement('a');a.href=mapa(p.end);a.target='_blank';a.rel='noopener';a.textContent='Ir até lá';el.appendChild(s);el.appendChild(a)}
    return r};
})();
