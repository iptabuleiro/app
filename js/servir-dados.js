/* Oficinas e De Graça vindos do conteúdo editável (engrenagem › Oficinas e De Graça).
   Sem cadastro, as listas ficam vazias com um aviso; nada de exemplo aparece para o público. */
(function(){
  var $=function(id){return document.getElementById(id)};
  function cont(k){return (window.IPT_CONTEUDO||{})[k]||null}
  var MES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
  function hojeIso(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  function dg(){var d=cont('degraca')||{};return {sabados:(d.sabados||[]).slice().sort(),estacoes:d.estacoes||[],horario:d.horario||'8h às 12h',aviso:d.aviso}}
  function proximo(){var h=hojeIso();return dg().sabados.filter(function(s){return s>=h})[0]||null}
  function porExtenso(iso){var d=new Date(iso+'T12:00:00');return 'Sábado, '+d.getDate()+' de '+MES[d.getMonth()]}
  window.dgQuando=function(){var p=proximo();return p?porExtenso(p):'Próximo De Graça'};
  window.dgProximo=proximo;

  var css=document.createElement('style');
  css.textContent='.sv-vazio{padding:16px 18px;text-align:center;color:var(--t2);font-size:14.5px;line-height:1.5}.sv-vazio b{display:block;color:var(--v3);font-size:15.5px;margin-bottom:4px}.sv-vazio .bt-s{display:flex;margin:12px auto 0}'+
    '.sv-av{display:block;margin-top:4px;color:var(--tijolo,#B5653F);font-weight:600;font-size:13px}.sv-avb{margin:12px 18px 0;background:rgba(181,101,63,.1);color:var(--tijolo,#B5653F);border-radius:12px;padding:10px 12px;font-weight:600;font-size:14px}.sv-avb[hidden]{display:none}.dg-datas{display:flex;flex-wrap:wrap;gap:6px;padding:0 18px 14px}.dg-datas span{background:#E4ECE2;color:var(--v2);border-radius:999px;padding:4px 10px;font-size:12.5px;font-weight:600}.dg-datas span.prox{background:var(--v2);color:#fff}';
  document.head.appendChild(css);

  function avisar(){return window.IPT_PUSH?'<button class="bt-s" onclick="IPT_PUSH.pedir()">Quero ser avisado</button>':''}

  function montarOficinas(){
    if(!window.oficinas||!$('listaOficinas'))return;
    var l=((cont('oficinas')||{}).lista)||[];
    var mt=$('muOfT'),ms=$('muOfS');if(mt){mt.textContent=l.length?'Inscrições abertas':'Novas oficinas em breve';ms.textContent=l.length?l.map(function(o){return o.nome}).slice(0,3).join(', ')+(l.length>3?' e mais':''):'Aulas e encontros semanais para a comunidade.'}
    window.oficinas.length=0;l.forEach(function(o){window.oficinas.push(o)});
    if(!l.length){$('listaOficinas').innerHTML='<div class="sv-vazio"><b>Novas oficinas em breve</b>Ainda não há oficinas abertas. Assim que uma começar, ela aparece aqui para você se inscrever.'+avisar()+'</div>';return}
    listarOficinas();
    var h=hojeIso(),els=document.querySelectorAll('#listaOficinas .oficina');
    l.forEach(function(o,i){if(o.aviso&&o.aviso.data>=h&&els[i]){var d=els[i].querySelector('div');if(d&&!d.querySelector('.sv-av')){var sp=document.createElement('span');sp.className='sv-av';sp.textContent=o.aviso.texto;d.appendChild(sp)}}});
  }
  function montarGraca(){
    var d=dg(),p=proximo(),h=hojeIso(),futuros=d.sabados.filter(function(s){return s>=h});
    var dt=$('dgData');if(dt)dt.textContent=p?porExtenso(p)+' · '+d.horario:'Datas em breve';
    document.querySelectorAll('.dg-sub').forEach(function(x){x.textContent='De Graça'+(p?' · '+porExtenso(p).toLowerCase():'')});
    var box=$('listaEstacoes');if(!box||!window.estacoes)return;
    var ds=$('dgDatas');if(!ds){ds=document.createElement('div');ds.id='dgDatas';ds.className='dg-datas';box.insertAdjacentElement('beforebegin',ds)}
    ds.innerHTML=futuros.length>1?futuros.map(function(s,i){var x=new Date(s+'T12:00:00');return '<span'+(i===0?' class="prox"':'')+'>'+x.getDate()+' de '+MES[x.getMonth()].slice(0,3)+'</span>'}).join(''):'';
    var av=$('dgAviso');if(!av){av=document.createElement('div');av.id='dgAviso';av.className='sv-avb';ds.insertAdjacentElement('beforebegin',av)}
    av.hidden=!(d.aviso&&d.aviso.ate>=h);av.textContent=d.aviso?d.aviso.texto:'';
    window.estacoes.length=0;d.estacoes.forEach(function(e){window.estacoes.push(e)});
    if(!p){box.innerHTML='<div class="sv-vazio"><b>Os sábados de 2027 estão sendo preparados</b>Assim que as datas forem definidas, você agenda aqui o seu atendimento.'+avisar()+'</div>';return}
    if(!d.estacoes.length){box.innerHTML='<div class="sv-vazio"><b>'+porExtenso(p)+'</b>Os atendimentos deste sábado entram aqui em breve.</div>';return}
    listarEstacoes();
  }
  function montar(){montarOficinas();montarGraca()}
  window.IPT_SERVIR={montar:montar};
  montar();setTimeout(montar,1200);
})();
