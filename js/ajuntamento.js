/* Ajuntamento (acampamento da IPT): texto sobre a comunhão, o último acampamento e o de 2027.
   Quando as informações de 2027 chegarem, entram em AJ.info (data, local, valores, inscrição). */
(function(){
  var AJ={info:null}; // ex.: {quando:'...', onde:'...', valor:'...', inscricao:'https://...'}
  var css=document.createElement('style');
  css.textContent='#sh-ajunt .aj-logo{display:block;width:100%;max-width:340px;margin:2px auto 12px;background:#fff;border-radius:20px;padding:14px 24px;box-sizing:border-box;box-shadow:var(--sombra)}#sh-ajunt p{line-height:1.6;margin:0 0 12px;color:var(--texto,#1B3528)}'+
    '#sh-ajunt .aj-vs{font-family:Lora,Georgia,serif;font-style:italic;color:var(--v3);border-left:3px solid var(--v1);padding:4px 0 4px 14px;margin:16px 0}#sh-ajunt .aj-vs small{display:block;font-style:normal;color:var(--t2);font-size:13px;margin-top:4px}'+
    '#sh-ajunt h3{font-family:var(--t-marca);font-weight:500;font-size:19px;color:var(--v3);margin:18px 0 6px}'+
    '#sh-ajunt .aj-27{background:#fff;box-shadow:var(--sombra);border-radius:18px;padding:16px;margin-top:16px}#sh-ajunt .aj-27 b{display:block;color:var(--v2);font-size:12px;letter-spacing:.1em;text-transform:uppercase;margin-bottom:4px}#sh-ajunt .aj-27 p{margin:0;color:var(--t2)}';
  document.head.appendChild(css);
  var sh=document.createElement('div');sh.className='sheet';sh.id='sh-ajunt';sh.setAttribute('role','dialog');sh.setAttribute('aria-modal','true');sh.setAttribute('aria-labelledby','ajTit');
  function e(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function bloco27(){var i=AJ.info;
    if(!i)return '<div class="aj-27"><b>Acampamento 2027</b><p>Assim que possível, todas as informações do Ajuntamento 2027 estarão aqui: data, local, valores e inscrições. Enquanto isso, ore conosco por esse tempo.</p></div>';
    return '<div class="aj-27"><b>Acampamento 2027</b>'+(i.quando?'<p><strong>Quando:</strong> '+e(i.quando)+'</p>':'')+(i.onde?'<p><strong>Onde:</strong> '+e(i.onde)+'</p>':'')+(i.valor?'<p><strong>Valor:</strong> '+e(i.valor)+'</p>':'')+
      (i.inscricao?'<a class="bt-p" style="display:flex;justify-content:center;align-items:center;margin-top:12px;min-height:48px;border-radius:14px;text-decoration:none" href="'+e(i.inscricao)+'" target="_blank" rel="noopener">Quero me inscrever</a>':'')+'</div>'}
  sh.innerHTML='<div class="alca"></div><img class="aj-logo" src="assets/ajuntamento-branco.jpg" alt="Ajuntamento, acampamento da IPT"><h2 id="ajTit" style="text-align:center">Ajuntamento</h2>'+
    '<p>Deus não nos salvou para vivermos sozinhos. Em Cristo, ele nos fez uma família: irmãos que caminham juntos, se conhecem, se cuidam e se alegram no mesmo Senhor. O Ajuntamento é um tempo separado para isso: estar juntos, ouvir a Palavra, orar, cantar, sentar à mesa e fortalecer os laços que o evangelho criou entre nós.</p>'+
    '<div class="aj-vs">“E perseveravam na doutrina dos apóstolos e na comunhão, no partir do pão e nas orações.”<small>Atos 2.42 (NAA)</small></div>'+
    '<h3>Nosso último acampamento</h3>'+
    '<p>Que bênção foi o nosso último Ajuntamento! Mesmo com o nosso espaço em obras, Deus continuou edificando a sua igreja. Ele nos reuniu, nos alimentou com a sua Palavra e nos deu dias de alegria, descanso e amizade. Somos gratos a ele por cada pessoa que serviu, por cada família que esteve conosco e por tudo o que ele fez em nossos corações.</p>'+
    '<div id="ajInfo"></div>'+'<div style="height:16px"></div>';
  document.body.appendChild(sh);
  window.IPT_AJUNTAMENTO=AJ;
  window.abrirAjuntamento=function(){document.getElementById('ajInfo').innerHTML=bloco27();abrirSheet('sh-ajunt')};
})();
