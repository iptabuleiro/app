/* Como chegar: abre a rota no Google Maps ou no Waze. */
(function(){
  var $=function(id){return document.getElementById(id)};
  var LAT=-9.5744343,LNG=-35.7620213;
  var GMAPS='https://www.google.com/maps/dir/?api=1&destination='+LAT+','+LNG+'&destination_place_id=ChIJ5wRmkGdIAQcRGRHyi8ks-kY&travelmode=driving';
  var WAZE='https://waze.com/ul?ll='+LAT+','+LNG+'&navigate=yes';
  var END='R. Mensageiro José Raimundo dos Santos, 205A · Tabuleiro Novo, Maceió';
  var PIN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
  var css=document.createElement('style');
  css.textContent='.ch-c{margin-top:10px;padding:14px 16px;border-radius:22px;background:#fff;box-shadow:var(--sombra)}.ch-t{display:flex;gap:14px;align-items:center}.ch-t .ic{flex:none;width:48px;height:48px;border-radius:16px;background:var(--verde-claro,#E4ECE2);color:var(--v2);display:grid;place-items:center}.ch-t .ic svg{width:24px;height:24px}'+
    '.ch-t small{display:block;font-size:11.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--t2)}.ch-t b{display:block;color:var(--v3);font-size:17px}.ch-t span.s{display:block;color:var(--t2);font-size:13px}'+
    '.ch-bt{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}.ch-bt a{display:flex;align-items:center;justify-content:center;gap:8px;min-height:46px;border-radius:14px;font-weight:700;font-size:15px;text-decoration:none}'+
    '.ch-bt a.g{background:var(--v2);color:#fff}.ch-bt a.w{background:#E4ECE2;color:var(--v2)}.ch-bt svg{width:18px;height:18px}';
  document.head.appendChild(css);
  function botoes(){return '<div class="ch-bt"><a class="g" href="'+GMAPS+'" target="_blank" rel="noopener" data-app="maps">'+PIN+'Google Maps</a><a class="w" href="'+WAZE+'" target="_blank" rel="noopener" data-app="waze"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15a8 8 0 1 1 15.5-3c0 3.3-2 5-4.5 5H9.5"/><circle cx="8" cy="19" r="1.6"/><circle cx="16" cy="19" r="1.6"/><path d="M10 10h.01M14 10h.01"/></svg>Waze</a></div>'}
  function medir(box){box.querySelectorAll('.ch-bt a').forEach(function(a){a.addEventListener('click',function(){if(window.IPT_METRICA)IPT_METRICA('clique','como chegar',{app:a.dataset.app})})})}
  function abrir(){
    var s=$('sh-chegar');if(!s){s=document.createElement('div');s.className='sheet';s.id='sh-chegar';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');document.body.appendChild(s)}
    s.innerHTML='<div class="alca"></div><h2>Como chegar</h2><p style="margin:0;color:var(--t2);font-size:15px">'+END+'</p>'+botoes()+'<p class="ld-obs" style="margin-top:12px">Domingos: culto às 9h30 e às 18h · EBD às 10h50.</p>';
    medir(s);abrirSheet('sh-chegar');
  }
  window.comoChegar=abrir;
  // cartão no Início
  var home=document.querySelector('#v-inicio .cd-home');
  if(home&&!$('chHome')){var c=document.createElement('div');c.className='ch-c surge';c.id='chHome';
    c.innerHTML='<div class="ch-t"><span class="ic">'+PIN+'</span><div><small>Venha nos visitar</small><b>Como chegar à IPT</b><span class="s">'+END+'</span></div></div>'+botoes();
    home.insertAdjacentElement('afterend',c);medir(c)}
  // links de mapa que já existiam passam a oferecer Maps e Waze
  document.querySelectorAll('a[href*="google.com/maps/search"]').forEach(function(a){a.addEventListener('click',function(ev){ev.preventDefault();abrir()})});
  function reg(){if(window.IPT_LINK)IPT_LINK.registrar('como-chegar',function(){abrir()})}
  if(window.IPT_LINK)reg();else document.addEventListener('DOMContentLoaded',reg);
})();
