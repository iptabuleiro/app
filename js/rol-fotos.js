/* Fotos no rol e no acompanhamento: mostra a foto do rosto no lugar das iniciais (as iniciais
   só aparecem quando a pessoa não colocou foto). Tocar na foto amplia. */
(function(){
  function $(id){return document.getElementById(id)}
  var CACHE={},pedindo={};
  var css=document.createElement('style');
  css.textContent='.ld-pess .av img,.fc-foto img{width:100%;height:100%;object-fit:cover;border-radius:50%;display:block}.ld-pess .av.tem-foto{padding:0;overflow:hidden;cursor:zoom-in}'+
    '.fc-foto{width:96px;height:96px;border-radius:50%;margin:0 auto 8px;overflow:hidden;background:var(--papel);display:grid;place-items:center;font-size:30px;font-weight:700;color:var(--v2);cursor:zoom-in;box-shadow:0 0 0 3px #fff,0 0 0 5px var(--v1)}'+
    '.foto-zoom{position:fixed;inset:0;z-index:9999;background:rgba(10,20,15,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:20px}'+
    '.foto-zoom img{max-width:min(92vw,520px);max-height:72vh;border-radius:20px;object-fit:contain}.foto-zoom b{color:#fff;font-size:18px}.foto-zoom button{color:#fff;background:rgba(255,255,255,.15);border-radius:999px;min-height:44px;padding:0 22px;font-weight:600}';
  document.head.appendChild(css);
  function pessoa(b){var m=/abrirFicha\((\d+)\)/.exec(b.getAttribute('onclick')||'');return m&&window.LD?LD.pessoas[+m[1]]:null}
  function urls(paths){
    var sb=window.IPT_DB,falta=paths.filter(function(p){return p&&!CACHE[p]&&!pedindo[p]});
    if(!sb||!falta.length)return Promise.resolve();falta.forEach(function(p){pedindo[p]=1});
    return sb.storage.from('fotos').createSignedUrls(falta,3600).then(function(r){(r.data||[]).forEach(function(x){if(x.signedUrl)CACHE[x.path]=x.signedUrl})}).catch(function(){}).then(function(){falta.forEach(function(p){delete pedindo[p]})});
  }
  function ampliar(src,nome){var d=document.createElement('div');d.className='foto-zoom';d.innerHTML='<img alt=""><b></b><button type="button">Fechar</button>';d.querySelector('img').src=src;d.querySelector('b').textContent=nome||'';var fz=function(){if(window.IPT_AJEITA_NAV)setTimeout(IPT_AJEITA_NAV,50)};d.addEventListener('click',fz);
    d.onclick=function(){d.remove()};document.body.appendChild(d)}
  function aplicar(){
    var bs=[].slice.call(document.querySelectorAll('#rlLista .ld-pess,#ldPessoas .ld-pess'));
    var ps=bs.map(pessoa).filter(function(p){return p&&p.foto}).map(function(p){return p.foto});
    urls(ps).then(function(){bs.forEach(function(b){var p=pessoa(b),av=b.querySelector('.av');if(!p||!av||!p.foto||!CACHE[p.foto]||av.classList.contains('tem-foto'))return;
      av.classList.add('tem-foto');av.innerHTML='<img alt="" loading="lazy">';av.firstChild.src=CACHE[p.foto];
      av.addEventListener('click',function(ev){ev.stopPropagation();ampliar(CACHE[p.foto],p.n)})})});
  }
  var t=null;function depois(){clearTimeout(t);t=setTimeout(aplicar,120)}
  ['rlLista','ldPessoas'].forEach(function(id){var el=$(id);if(el)new MutationObserver(depois).observe(el,{childList:true})});
  // ficha: foto grande no topo
  var af=window.abrirFicha;
  if(af)window.abrirFicha=function(i){var r=af.apply(this,arguments);var p=window.LD&&LD.pessoas[i],h=$('fcNome');if(!p||!h)return r;
    var f=$('fcFoto');if(!f){f=document.createElement('div');f.id='fcFoto';f.className='fc-foto';h.parentNode.insertBefore(f,h)}
    var ini=(p.n||'').trim().split(/\s+/);f.textContent=((ini[0]||'')[0]||'')+(ini.length>1?ini[ini.length-1][0]:'');f.onclick=null;
    if(p.foto)urls([p.foto]).then(function(){if(CACHE[p.foto]&&fcAtual()===p){f.innerHTML='<img alt="">';f.firstChild.src=CACHE[p.foto];f.onclick=function(){ampliar(CACHE[p.foto],p.n)}}});
    return r};
  function fcAtual(){return window.fcAt}
})();
