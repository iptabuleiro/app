/* Ponte entre as telas e o Supabase.
   Se config.js ainda estiver vazio, o app funciona como protótipo (nada é salvo). */
(function(){
  var C=window.IPT_CFG||{};
  var sb=(C.url&&C.anon&&window.supabase)?window.supabase.createClient(C.url,C.anon):null;
  window.IPT_DB=sb;
  function v(id){var e=document.getElementById(id);return e?e.value.trim():''}
  function on(sel){return [].map.call(document.querySelectorAll(sel+' button.on'),function(b){return b.dataset.v||b.textContent.trim()})}
  function salvar(tabela,dados){
    if(!sb)return Promise.resolve(true);
    return sb.from(tabela).insert(dados).then(function(r){
      if(r.error){console.error(r.error);toast('Não conseguimos enviar agora. Tente de novo em instantes.');return false}
      return true});
  }
  function embrulhar(nome,fn){var orig=window[nome];if(!orig)return;
    window[nome]=function(e){e.preventDefault();var self=this,args=arguments;
      fn().then(function(ok){if(ok)orig.apply(self,args)})}}

  embrulhar('enviarOracao',function(){if(document.getElementById('orBtn').disabled)return Promise.resolve(false);
    return salvar('motivos_oracao',{nome:v('orNome'),whatsapp:v('orZap'),texto:v('orMsg'),compartilhar:on('#orComp')[0]||'nao'})});
  embrulhar('enviarVisita',function(){if(document.getElementById('viBtn').disabled)return Promise.resolve(false);
    return salvar('pedidos_visita',{nome:v('viNome'),whatsapp:v('viZap'),endereco:v('viEnd'),dias:on('#viDias'),turnos:on('#viTurno'),motivo:v('viMsg')})});
  embrulhar('enviarInteresse',function(){if(document.getElementById('cvBtn').disabled)return Promise.resolve(false);
    return salvar('servir',{nome:v('cvNome'),whatsapp:v('cvZap'),email:v('cvEmail'),frente:(window.cvAtual&&cvAtual.tipo)||null,disponibilidade:{dias:on('#cvDisp'),turnos:on('#cvTurno')}})});
  embrulhar('confirmarCriancas',function(){if(document.getElementById('crBtn').disabled)return Promise.resolve(false);
    var cs=[].map.call(document.querySelectorAll('#crIdades .cri'),function(r){return {nome:r.querySelector('input').value.trim(),idade:r.querySelector('select').value}});
    return salvar('inscricoes',{tipo:'criancas',atividade:'De Graça',nome:v('crNome'),whatsapp:v('crZap'),dados:{criancas:cs}})});

  // avisos publicados pela liderança aparecem no Mural
  if(sb)sb.from('avisos').select('*').eq('ativo',true).order('criado_em',{ascending:false}).limit(20)
    .then(function(r){if(r.data&&r.data.length&&window.muralExtras)muralExtras(r.data)});
})();

// app instalável e funcionando sem internet nas telas já abertas
if('serviceWorker' in navigator)addEventListener('load',function(){navigator.serviceWorker.register('sw.js')});
