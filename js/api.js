/* Ponte entre as telas e o Supabase.
   Se config.js ainda estiver vazio, o app funciona como protótipo (nada é salvo). */
(function(){
  var C=window.IPT_CFG||{};
  var sb=(C.url&&C.anon&&window.supabase)?window.supabase.createClient(C.url,C.anon):null;
  window.IPT_DB=sb;
  function v(id){var e=document.getElementById(id);return e?e.value.trim():''}
  function on(sel){return [].map.call(document.querySelectorAll(sel+' button.on'),function(b){return b.dataset.v||b.textContent.trim()})}
  function uuid(){if(window.crypto&&crypto.randomUUID)return crypto.randomUUID();return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,function(c){var r=Math.random()*16|0;return (c==='x'?r:(r&3|8)).toString(16)})}
  function mailOk(m){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m||'')}
  // e-mail de confirmação: a função do Supabase envia uma vez para o e-mail do próprio cadastro
  function confirmar(tabela,id){if(!sb)return;sb.functions.invoke('confirmar',{body:{tabela:tabela,id:id}}).then(function(r){if(r.error)console.error(r.error)})}
  window.IPT_CONFIRMAR=confirmar;
  function salvar(tabela,dados){
    if(!sb)return Promise.resolve(true);
    dados.id=uuid();if(dados.email===''||dados.email===undefined)delete dados.email;
    return sb.from(tabela).insert(dados).then(function(r){
      if(r.error){console.error(r.error);toast('Não conseguimos enviar agora. Tente de novo em instantes.');return false}
      if(dados.email)confirmar(tabela,dados.id);
      return true});
  }
  function embrulhar(nome,fn){var orig=window[nome];if(!orig)return;
    window[nome]=function(e){if(e&&e.preventDefault)e.preventDefault();var self=this,args=arguments;
      fn().then(function(ok){if(ok)orig.apply(self,args)})}}

  // ---------- campo de e-mail em todos os formulários ----------
  function campoEmail(depoisDe,id,obrig){
    var ref=document.getElementById(depoisDe);if(!ref||document.getElementById(id))return;
    var g=document.createElement('div');g.className='grupo';
    g.innerHTML='<label for="'+id+'">'+(obrig?'E-mail':'E-mail (opcional)')+'</label><input class="campo ipt-email" id="'+id+'" type="email" inputmode="email" autocomplete="email" placeholder="'+(obrig?'para receber a confirmação':'se quiser receber a confirmação')+'"'+(obrig?' required':'')+'>';
    (ref.closest('.grupo')||ref).insertAdjacentElement('afterend',g);
  }
  function emailsOk(raiz){var ok=true;(raiz?raiz.querySelectorAll('.ipt-email'):[]).forEach(function(i){var x=i.value.trim();if((i.required&&!x)||(x&&!mailOk(x)))ok=false});return ok}
  function travar(raizId,btnId){var r=document.getElementById(raizId),b=document.getElementById(btnId);if(r&&b&&!emailsOk(r))b.disabled=true}
  campoEmail('orZap','orEmail',false);
  campoEmail('viZap','viEmail',false);
  campoEmail('crZap','crEmail',false);
  campoEmail('agZap','agEmail',false);
  ['orEmail','viEmail','crEmail','agEmail'].forEach(function(id){var e=document.getElementById(id);if(!e)return;
    e.addEventListener('input',function(){var f=e.closest('form');if(id==='crEmail'&&window.validarCri)validarCri();else if(id==='agEmail'&&window.validarAgenda)validarAgenda();else if(f&&window.validarForm)validarForm(f.id,f.querySelector('.bt-p[id]').id)})});
  if(window.validarForm){var vf=window.validarForm;window.validarForm=function(f,b){vf(f,b);travar(f,b)}}
  if(window.validarCri){var vc=window.validarCri;window.validarCri=function(){vc();travar('sh-criancas','crBtn')}}
  if(window.validarAgenda){var va=window.validarAgenda;window.validarAgenda=function(){va();travar('sh-agendar','agBtn')}}
  if(window.validarOficina){var vo=window.validarOficina;window.validarOficina=function(){vo();travar('ofForm','ofBtn')}}
  if(window.abrirOficina){var ao=window.abrirOficina;window.abrirOficina=function(id){ao(id);campoEmail('fZap','fEmail',false);var e=document.getElementById('fEmail');if(e)e.addEventListener('input',validarOficina);validarOficina()}}

  // e-mail nunca impede o cadastro: se estiver vazio, tudo bem; se preenchido, precisa estar certo
  window.emailOk=function(x){x=(x||'').trim();return !x||mailOk(x)};
  ['cvEmail','svEmail'].forEach(function(id){var e=document.getElementById(id);if(!e)return;var l=document.querySelector('label[for="'+id+'"]');if(l)l.textContent='E-mail (opcional)';e.placeholder='para receber a confirmação'});
  // quem já entrou no app: o e-mail da conta vem preenchido
  function preencher(){var u=window.IPT_AUTH&&IPT_AUTH.sessao&&IPT_AUTH.sessao.user;if(!u||!u.email)return;
    ['orEmail','viEmail','crEmail','agEmail','fEmail','cvEmail','svEmail','cMail'].forEach(function(id){var e=document.getElementById(id);if(e&&!e.value.trim()){e.value=u.email;e.dispatchEvent(new Event('input',{bubbles:true}))}})}
  window.IPT_PREENCHER=preencher;
  if(window.abrirSheet){var abS0=window.abrirSheet;window.abrirSheet=function(id){abS0(id);setTimeout(preencher,0)}}

  // ---------- salvar cada formulário ----------
  embrulhar('enviarOracao',function(){if(document.getElementById('orBtn').disabled)return Promise.resolve(false);
    return salvar('motivos_oracao',{nome:v('orNome'),whatsapp:v('orZap'),email:v('orEmail'),texto:v('orMsg'),compartilhar:on('#orComp')[0]||'nao'})});
  embrulhar('enviarVisita',function(){if(document.getElementById('viBtn').disabled)return Promise.resolve(false);
    return salvar('pedidos_visita',{nome:v('viNome'),whatsapp:v('viZap'),email:v('viEmail'),endereco:v('viEnd'),dias:on('#viDias'),turnos:on('#viTurno'),motivo:v('viMsg')})});
  embrulhar('enviarInteresse',function(){if(document.getElementById('cvBtn').disabled)return Promise.resolve(false);
    var m=window.cvAtual&&cvAtual.m;
    return salvar('servir',{nome:v('cvNome'),whatsapp:v('cvZap'),email:v('cvEmail'),frente:(m&&m[3])||(window.cvAtual&&cvAtual.tipo)||null,sobre:v('cvMsg')||null,disponibilidade:{dias:on('#cvDisp'),turnos:on('#cvTurno')}})});
  embrulhar('confirmarCriancas',function(){if(document.getElementById('crBtn').disabled)return Promise.resolve(false);
    var cs=[].map.call(document.querySelectorAll('#crIdades .cri'),function(r){return {nome:r.querySelector('input').value.trim(),idade:r.querySelector('select').value}});
    return salvar('inscricoes',{tipo:'criancas',atividade:'De Graça',nome:v('crNome'),whatsapp:v('crZap'),email:v('crEmail'),dados:{criancas:cs,quando:(window.dgQuando?dgQuando():'')}})});
  embrulhar('confirmarAgenda',function(){if(document.getElementById('agBtn').disabled)return Promise.resolve(false);
    var est=window.estEsc||{},h=window.horaEsc||'';
    return salvar('inscricoes',{tipo:'de_graca',atividade:'De Graça'+(est.nome?' · '+est.nome:''),nome:v('agNome'),whatsapp:v('agZap'),email:v('agEmail'),dados:{estacao:est.nome||null,horario:h,quando:(window.dgQuando?dgQuando():'')+(h?' · '+h:'')}})});
  embrulhar('confirmarOficina',function(){if(document.getElementById('ofBtn').disabled)return Promise.resolve(false);
    var of=window.ofEsc||{},d={quando:of.quando||null};
    document.querySelectorAll('#ofCampos input,#ofCampos select').forEach(function(i){if(i.id&&i.id!=='fEmail')d[i.id]=i.value.trim()});
    var ex=[].map.call(document.querySelectorAll('#ofCampos .chips button.on'),function(b){return b.textContent.trim()});if(ex.length)d.extra=ex;
    return salvar('inscricoes',{tipo:'oficina',atividade:of.nome||'Oficina',nome:v('fResp')||v('fNome'),whatsapp:v('fZap'),email:v('fEmail'),dados:d})});
  // Quero servir (3 passos): salva ao concluir o último passo
  if(window.passo){var ps=window.passo;window.passo=function(d){
    if(window.pAtual===3&&d===1){
      if(v('svEmail')&&!mailOk(v('svEmail'))){toast('Confira o seu e-mail');return}
      var ig=on('#chipsIgreja')[0]||'';
      salvar('servir',{nome:v('svNome'),whatsapp:v('svZap'),email:v('svEmail'),frente:[v('svGraca')&&('De Graça: '+v('svGraca')),v('svOficina')&&('Oficina: '+v('svOficina'))].filter(Boolean).join(' · ')||null,
        igreja:v('svIgreja')||ig||null,disponibilidade:{marcados:[].map.call(document.querySelectorAll('#gradeDisp .on'),function(b){return b.dataset.v||b.textContent.trim()})}}).then(function(ok){if(ok)ps(d)});
      return}
    ps(d)}}

  // avisos publicados pela liderança aparecem no Mural
  if(sb)sb.from('avisos').select('*').eq('ativo',true).order('criado_em',{ascending:false}).limit(20)
    .then(function(r){if(r.data&&r.data.length&&window.muralExtras)muralExtras(r.data)});
})();

// app instalável e funcionando sem internet nas telas já abertas
if('serviceWorker' in navigator)addEventListener('load',function(){navigator.serviceWorker.register('sw.js')});
