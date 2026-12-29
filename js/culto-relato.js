/* Culto em família: no fim, a família pode contar como foi ou deixar uma sugestão.
   Vai para a tabela culto_relatos (só a liderança com Métricas lê) e avisa o admin e o pastor. */
(function(){
  function $(id){return document.getElementById(id)}
  function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var css=document.createElement('style');
  css.textContent='.cd-fin{display:block;width:100%;margin:18px 0 4px}.cr-abrir{display:block;margin:6px auto 4px;border:0;background:none;font:inherit;font-size:14.5px;color:var(--v2);text-decoration:underline;text-underline-offset:3px;padding:8px}.cr-abrir small{color:var(--t2);text-decoration:none}'+
    '.cr-rel{margin:10px 0 6px;padding:14px;border-radius:16px;background:#F6F3EC;text-align:left}.cr-rel h4{margin:0;font-size:16px;color:var(--v3)}.cr-rel>p{margin:4px 0 10px;font-size:13.5px;color:var(--t2);line-height:1.4}'+
    '.cr-rel .cr-tp{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px}.cr-rel .cr-tp button{min-height:40px;border-radius:12px;border:0;background:#fff;font:inherit;font-size:14px;font-weight:600;color:var(--t2);box-shadow:inset 0 0 0 1.5px #E3EAE5}.cr-rel .cr-tp button.on{background:#E3F4EA;color:var(--v2);box-shadow:inset 0 0 0 2px var(--v2)}'+
    '.cr-rel textarea{width:100%;min-height:84px;resize:vertical}.cr-rel input{width:100%;margin-top:8px}.cr-rel .bt-p{width:100%;margin-top:10px}.cr-rel .cr-ok{margin:0;font-weight:600;color:var(--v2);text-align:center}';
  document.head.appendChild(css);
  var tipo='experiencia';
  // o relato é opcional: depois do "Finalizar" fica só um convite discreto; o formulário abre se a pessoa quiser
  function montar(){var f=$('cdFim');if(!f||$('cfrAbrir'))return;var bt=[].filter.call(f.querySelectorAll('button'),function(b){return /Ver de novo/.test(b.textContent)})[0];
    var a=document.createElement('button');a.type='button';a.className='cr-abrir';a.id='cfrAbrir';a.innerHTML='Quer contar como foi? <small>(opcional)</small>';
    a.onclick=function(){a.remove();var d=document.createElement('div');d.className='cr-rel';d.id='cfrRel';f.insertBefore(d,bt||null);desenhar();setTimeout(function(){var t=$('cfrTx');if(t){t.focus();t.scrollIntoView({block:'center',behavior:'smooth'})}},50)};
    f.insertBefore(a,bt||null)}
  function desenhar(){var d=$('cfrRel');if(!d)return;var logado=!!(window.IPT_AUTH&&IPT_AUTH.sessao);
    d.innerHTML='<h4>Como foi o culto de hoje?</h4><p>Se quiser, conte para a liderança como foi na sua casa ou deixe uma sugestão.</p>'+
      '<div class="cr-tp" role="radiogroup"><button type="button" data-t="experiencia" class="'+(tipo==='experiencia'?'on':'')+'">Como foi</button><button type="button" data-t="sugestao" class="'+(tipo==='sugestao'?'on':'')+'">Sugestão</button></div>'+
      '<textarea class="campo" id="cfrTx" maxlength="1500" aria-label="Sua mensagem" placeholder="'+(tipo==='sugestao'?'O que podia ser diferente ou melhor?':'Ex.: as crianças gostaram da pergunta sobre…')+'"></textarea>'+
      (logado?'':'<input class="campo" id="cfrNome" maxlength="60" placeholder="Seu nome (opcional)" aria-label="Seu nome">')+
      '<button type="button" class="bt-p" id="cfrEnv">Enviar</button>';
    d.querySelectorAll('[data-t]').forEach(function(b){b.onclick=function(){var tx=$('cfrTx').value;tipo=b.dataset.t;desenhar();$('cfrTx').value=tx}});
    $('cfrEnv').onclick=enviar}
  function enviar(){var tx=($('cfrTx').value||'').trim();if(tx.length<2){toast('Escreva algumas palavras antes de enviar.');return}
    var db=window.IPT_DB;if(!db){toast('Sem conexão agora. Tente de novo.');return}
    var b=$('cfrEnv');b.disabled=true;b.textContent='Enviando…';
    var ref='';try{var dd=window.cdDados?cdDados(window.cdDia||1):{},DS=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'],hj=new Date();ref=DS[(window.cdDia||hj.getDay())%7]+', '+('0'+hj.getDate()).slice(-2)+'/'+('0'+(hj.getMonth()+1)).slice(-2)+(dd.ref?' · '+dd.ref:'')+(dd.tema?' · '+dd.tema:'')}catch(x){}
    var x={tipo:tipo,texto:tx,ref:ref.slice(0,160)||null};var n=$('cfrNome');if(n&&n.value.trim())x.nome=n.value.trim();
    db.from('culto_relatos').insert(x).then(function(r){
      if(r.error){console.error(r.error);b.disabled=false;b.textContent='Enviar';toast('Não conseguimos enviar. Confira a internet e tente de novo.',4500);return}
      $('cfrRel').innerHTML='<p class="cr-ok">Obrigado por contar! A liderança vai ler.</p>'},
      function(){b.disabled=false;b.textContent='Enviar';toast('Não conseguimos enviar. Tente de novo.',4500)})}
  // aparece cada vez que a tela de "Culto em família feito!" é mostrada
  var f=$('cdFim');if(f)new MutationObserver(function(){if(!f.hidden){if(!$('cfrRel')&&!$('cfrAbrir'))montar()}}).observe(f,{attributes:true,attributeFilter:['hidden']});
  // "Ver de novo" e um novo culto: o formulário volta limpo na próxima vez
  var mc=window.montarCulto;if(mc)window.montarCulto=function(){var r=mc.apply(this,arguments);var d=$('cfrRel');if(d)d.remove();var a=$('cfrAbrir');if(a)a.remove();return r};
})();
