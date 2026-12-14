/* Painel › Administração › Permissões por função: o pastor e o admin decidem o que cada função vê e pode mexer.
   Fica em conteudo.chave='permissoes' = {funcoes:[{k,n}], acessos:{funcao:[permissões]}}. O banco segue a mesma regra (função pode()). */
(function(){
  function $(id){return document.getElementById(id)}
  function e(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function adm(){return !!(window.IPT_TEM&&IPT_TEM('admin','pastor'))}
  var GRUPOS=[
    ['No Painel da liderança',[['cuidado','Pedidos de oração e de visita'],['conversa','Pedidos de conversa com o pastor'],['pessoas','Acompanhamento pastoral das pessoas'],['rol','Rol de membros (dados completos)'],['diaconia','Diaconia: necessidades e demandas'],['servir','Quem quer servir'],['avisos','Avisos do Mural e músicas da semana'],['reflexoes','Revisar e publicar reflexões'],['biblioteca','Revisar e publicar na Biblioteca'],['conselho','Conselho: reuniões, atas e documentos'],['financeiro','Financeiro'],['metricas','Métricas de acesso'],['escalas','Ver as escalas de domingo'],['escalas_editar','Montar as escalas de domingo (todos os ministérios)']]],
    ['Para mexer no app (engrenagem)',[['pregacoes','Lançar pregações'],['series','Séries de pregações'],['agenda','Agenda da semana'],['musicas','Player e músicas'],['programacoes','Editar programações e álbuns de todos'],['enviar_aviso','Enviar notificação para todos'],['oracao','Página de oração: campanhas, missões e respostas'],['versiculos','Versículos da semana'],['atividades','Atividades das crianças'],['oficinas','Oficinas e De Graça'],['obra','Página da obra']]]
  ];
  var css=document.createElement('style');
  css.textContent='#ld-permissoes .pm-f{background:#fff;border-radius:18px;box-shadow:var(--sombra);margin-bottom:10px;overflow:hidden}'+
    '#ld-permissoes .pm-f>summary{list-style:none;display:flex;align-items:center;gap:10px;padding:14px 16px;cursor:pointer}#ld-permissoes .pm-f>summary::-webkit-details-marker{display:none}'+
    '#ld-permissoes .pm-f>summary b{flex:1;font-size:16px;color:var(--v3)}#ld-permissoes .pm-f>summary small{color:var(--t2);font-size:12.5px}#ld-permissoes .pm-f>summary i{font-style:normal;color:var(--v2);transition:transform .2s}#ld-permissoes .pm-f[open]>summary i{transform:rotate(90deg)}'+
    '#ld-permissoes .pm-c{padding:0 16px 14px}#ld-permissoes h5{margin:12px 0 6px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--t2)}'+
    '#ld-permissoes label.pm-o{display:flex;align-items:center;gap:10px;padding:9px 0;border-top:1px solid var(--linha,#E3EAE5);font-size:15px;color:var(--v3)}#ld-permissoes label.pm-o input{width:20px;height:20px;accent-color:var(--v2);flex:none}'+
    '#ld-permissoes .pm-nome{display:flex;gap:8px;margin-top:6px}#ld-permissoes .pm-nome input{flex:1}#ld-permissoes .pm-x{color:#C8453B;font-weight:600;min-height:40px;padding:0 10px}'+
    '#ld-permissoes .pm-nova{display:flex;gap:8px;margin:12px 0}#ld-permissoes .pm-nova input{flex:1}#ld-permissoes .pm-bar{position:sticky;bottom:84px;z-index:2;padding:8px 0}';
  document.head.appendChild(css);

  var C=null;
  function aba(){
    var abas=document.querySelector('.ld-abas');if(!abas)return null;
    var bt=abas.querySelector('[data-ld="permissoes"]'),sec=$('ld-permissoes');
    if(!bt){bt=document.createElement('button');bt.dataset.ld='permissoes';bt.textContent='Permissões';bt.onclick=function(){ldAba('permissoes');montar()};abas.appendChild(bt)}
    if(!sec){sec=document.createElement('section');sec.className='ld-painel';sec.id='ld-permissoes';sec.hidden=true;var r=$('ld-avisos');r.insertAdjacentElement('afterend',sec)}
    bt.hidden=!adm();return {bt:bt,sec:sec};
  }
  function slug(t){return t.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'').slice(0,30)}
  function montar(){
    var a=aba();if(!a||!adm())return;
    C=JSON.parse(JSON.stringify(window.IPT_PERMS?IPT_PERMS():{funcoes:[],acessos:{}}));C.funcoes=C.funcoes||[];C.acessos=C.acessos||{};
    var s=a.sec;
    s.innerHTML='<p class="ld-obs">Marque o que cada função pode ver e mexer. O pastor e o administrador sempre veem tudo. Quem tem mais de uma função soma as permissões.</p>'+
      C.funcoes.map(function(f,i){var l=C.acessos[f.k]||[];
        return '<details class="pm-f"'+(i===0?' open':'')+'><summary><b>'+e(f.n)+'</b><small>'+(l.length?l.length+' permiss'+(l.length>1?'ões':'ão'):'só identifica')+'</small><i>›</i></summary><div class="pm-c">'+
          GRUPOS.map(function(g){return '<h5>'+g[0]+'</h5>'+g[1].map(function(o){return '<label class="pm-o"><input type="checkbox" data-f="'+e(f.k)+'" value="'+o[0]+'"'+(l.indexOf(o[0])>=0?' checked':'')+'>'+o[1]+'</label>'}).join('')}).join('')+
          '<div class="pm-nome"><input class="campo" data-n="'+i+'" value="'+e(f.n)+'" aria-label="Nome da função"><button type="button" class="pm-x" data-x="'+i+'">Remover</button></div></div></details>'}).join('')+
      '<div class="pm-nova"><input class="campo" id="pmNova" placeholder="Nova função (ex.: Líder de jovens)"><button type="button" class="bt-s" id="pmAdd">Adicionar</button></div>'+
      '<div class="pm-bar"><button type="button" class="bt-p" id="pmSalvar" style="width:100%;min-height:50px">Salvar permissões</button></div>';
    s.querySelectorAll('input[data-f]').forEach(function(c){c.onchange=function(){var k=c.dataset.f,l=C.acessos[k]=C.acessos[k]||[];var i=l.indexOf(c.value);if(c.checked&&i<0)l.push(c.value);if(!c.checked&&i>=0)l.splice(i,1)}});
    s.querySelectorAll('input[data-n]').forEach(function(c){c.oninput=function(){C.funcoes[+c.dataset.n].n=c.value}});
    s.querySelectorAll('[data-x]').forEach(function(b){b.onclick=function(){var f=C.funcoes[+b.dataset.x];if(!confirm('Remover a função "'+f.n+'"? Quem a tem perde essas permissões.'))return;C.funcoes.splice(+b.dataset.x,1);delete C.acessos[f.k];salvar(true)}});
    $('pmAdd').onclick=function(){var n=$('pmNova').value.trim();if(!n){toast('Escreva o nome da função');return}var k=slug(n);if(!k||C.funcoes.some(function(f){return f.k===k})||['membro','pastor','admin','pendente'].indexOf(k)>=0){toast('Já existe uma função com esse nome');return}
      C.funcoes.push({k:k,n:n});C.acessos[k]=[];salvar(true)};
    $('pmSalvar').onclick=function(){salvar(false)};
  }
  function salvar(remontar){
    var sb=window.IPT_DB;if(!sb)return;
    C.funcoes.forEach(function(f){f.n=(f.n||'').trim()||f.k});
    sb.from('conteudo').upsert({chave:'permissoes',valor:C,atualizado_em:new Date().toISOString()}).then(function(r){
      if(r.error){console.error(r.error);toast('Não conseguimos salvar: só o pastor e o administrador mudam as permissões');return}
      if(window.IPT_PERMS_SET)IPT_PERMS_SET(C);toast('Permissões salvas');montar();
    });
  }
  function iniciar(){if(aba()&&adm())montar()}
  var vl=$('v-lider');if(vl)new MutationObserver(function(){if(!vl.hidden)setTimeout(iniciar,300)}).observe(vl,{attributes:true,attributeFilter:['hidden']});
  aba();
  window.IPT_PERMISSOES={montar:montar};
})();
