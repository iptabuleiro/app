/* Arruma os grupos de botões de escolha (.chips):
   curtos (dias, turnos, sexo, tipo de oferta) ficam numa linha só, do mesmo tamanho;
   longos ficam em grade de duas colunas (ou uma, se o texto for muito grande). */
(function(){
  function arrumar(g){
    if(g.classList.contains('ld-filtro')||g.classList.contains('ob-filtro')||g.hasAttribute('data-livre'))return;
    var bs=[].filter.call(g.children,function(b){return b.tagName==='BUTTON'});if(!bs.length)return;
    var tam=bs.map(function(b){return b.textContent.trim().length}),max=Math.max.apply(null,tam),soma=tam.reduce(function(a,b){return a+b},0);
    g.classList.remove('linha','grade','uma');
    if(bs.length<=7&&max<=11&&soma<=bs.length*9+4&&soma<=42)g.classList.add('linha');
    else if(max>26||(bs.length%2===1&&bs.length>1))g.classList.add('grade','uma');
    else g.classList.add('grade');
  }
  function tudo(r){(r||document).querySelectorAll('.chips,.of-tipos').forEach(function(g){if(g.classList.contains('of-tipos'))g.classList.add('chips');arrumar(g)})}
  tudo();
  var t=null;new MutationObserver(function(){clearTimeout(t);t=setTimeout(tudo,200)}).observe(document.body,{childList:true,subtree:true});
})();
