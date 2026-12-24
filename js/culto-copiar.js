/* Culto em família: a reflexão do dia escolhido, pronta para copiar e colar no WhatsApp (ou enviar direto). */
(function(){
  if(typeof window.montarCulto!=='function'||typeof window.cdDados!=='function')return;
  function $(id){return document.getElementById(id)}
  var DIAS=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
  function limpo(t){return String(t||'').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').trim()}
  function linhas(t){return limpo(t).split(/\n+/).map(function(x){return x.trim()}).filter(Boolean)}
  function dataDoDia(d){var s=new Date((window.cdSegunda?cdSegunda():'')+'T12:00:00');if(isNaN(s))return '';s.setDate(s.getDate()+d-1);return ('0'+s.getDate()).slice(-2)+'/'+('0'+(s.getMonth()+1)).slice(-2)}
  // só a reflexão do dia (o texto maior, quando houver), com o dia, o tema e a leitura
  function texto(){var d=window.cdDia||1,dd=cdDados(d)||{},t=[];
    t.push('*'+(dd.tema?limpo(dd.tema):'Culto em família')+'*');
    t.push('_'+limpo(dd.ref)+' · '+DIAS[d%7]+(dataDoDia(d)?', '+dataDoDia(d):'')+'_');
    t.push('',dd.leitura?limpo(dd.leitura).split(/\n\s*\n/).join('\n\n'):limpo(dd.ideia));
    t.push('','Culto em família · IPT: https://iptabuleiro.github.io/app/#culto');
    return t.join('\n')}
  function copiar(tx){if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(tx);
    return new Promise(function(ok,nao){var a=document.createElement('textarea');a.value=tx;a.setAttribute('readonly','');a.style.cssText='position:fixed;top:-1000px;opacity:0';document.body.appendChild(a);a.select();try{document.execCommand('copy')?ok():nao()}catch(x){nao(x)}a.remove()})}
  var css=document.createElement('style');
  css.textContent='.cd-copiar{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:4px 0 14px}.cd-copiar button,.cd-copiar a{display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;border-radius:14px;border:0;font:inherit;font-size:14.5px;font-weight:600;text-decoration:none}.cd-copiar button{background:#E8F3EC;color:var(--v2)}.cd-copiar a{background:#fff;color:var(--v2);box-shadow:inset 0 0 0 1.5px var(--v2)}';
  document.head.appendChild(css);
  var IC='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/></svg>';
  var IW='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21l1.7-4.6A8.5 8.5 0 1 1 7.8 19.6z"/></svg>';
  function botoes(){var f=$('cdFase');if(!f)return;var b=$('cdCopiar');if(!b){b=document.createElement('div');b.className='cd-copiar';b.id='cdCopiar';f.parentNode.insertBefore(b,f.nextSibling)}
    b.innerHTML='<button type="button" id="cdCopiarBt">'+IC+'Copiar a reflexão</button><a id="cdZapBt" href="#" target="_blank" rel="noopener">'+IW+'WhatsApp</a>';
    $('cdCopiarBt').onclick=function(){copiar(texto()).then(function(){toast('Reflexão copiada. É só colar no WhatsApp.')},function(){toast('Não conseguimos copiar. Use o botão Enviar no WhatsApp.',4500)})};
    $('cdZapBt').onclick=function(){this.href='https://wa.me/?text='+encodeURIComponent(texto())}}
  var mc=window.montarCulto;window.montarCulto=function(){var r=mc.apply(this,arguments);try{botoes()}catch(x){}return r};
  try{botoes()}catch(x){}
  window.IPT_CULTO_TEXTO=texto;
})();
