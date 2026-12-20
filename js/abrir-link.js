/* Notificação com link de fora do app (mapa, Meet...): no iPhone o app abre no lugar do link.
   O app recebe ./#abrir=<link> e mostra um botão para a pessoa abrir o link com um toque. */
(function(){
  function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var css=document.createElement('style');
  css.textContent='#sh-abrir p{font-size:16px;line-height:1.5;color:var(--v3);margin:0 0 14px}#sh-abrir a.bt-ab{display:flex;align-items:center;justify-content:center;gap:8px;min-height:54px;border-radius:14px;background:var(--v2);color:#fff;font-weight:600;font-size:17px;text-decoration:none}';
  document.head.appendChild(css);
  function abrir(u){
    if(!/^https:\/\//.test(u))return;
    var mapa=/google\.[a-z.]+\/maps|maps\.app\.goo\.gl|goo\.gl\/maps|waze\.com/.test(u);
    var s=document.getElementById('sh-abrir');
    if(!s){s=document.createElement('div');s.className='sheet';s.id='sh-abrir';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');document.body.appendChild(s)}
    s.innerHTML='<div class="alca"></div><h2>'+(mapa?'Abrir o endereço no mapa':'Abrir o link')+'</h2><p>'+(mapa?'Toque no botão para ver o caminho no seu aplicativo de mapas.':'Toque no botão para abrir.')+'</p>'+
      '<a class="bt-ab" href="'+esc(u)+'" target="_blank" rel="noopener"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(mapa?'<path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>':'<path d="M14 3h7v7"/><path d="M10 14 21 3"/><path d="M21 14v7H3V3h7"/>')+'</svg>'+(mapa?'Abrir no mapa':'Abrir')+'</a><div style="height:14px"></div>';
    var a=s.querySelector('a');a.onclick=function(){setTimeout(function(){try{fecharSheet()}catch(x){}},400)};
    setTimeout(function(){abrirSheet('sh-abrir')},500)}
  function pelaHash(){var h=location.hash;if(h.indexOf('#abrir=')!==0)return;var u='';try{u=decodeURIComponent(h.slice(7))}catch(x){}
    history.replaceState(null,'',location.pathname+location.search.replace(/[?&]nl=[^&]*/,'')+'#inicio');abrir(u)}
  addEventListener('hashchange',pelaHash);setTimeout(pelaHash,300);
  window.IPT_ABRIR_LINK=abrir;
})();
