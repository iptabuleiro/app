/* Painel › Diaconia: os diáconos registram necessidades de pessoas, demandas da igreja (algo quebrado, um conserto)
   e campanhas (ex.: arrecadação de alimentos). O pastor e os presbíteros acompanham. */
(function(){
  function $(id){return document.getElementById(id)}
  function e(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function pode(){return !!(window.IPT_PODE&&IPT_PODE('diaconia'))}
  var TIPOS={necessidade:'Necessidade de alguém',demanda:'Algo para resolver na igreja',campanha:'Campanha'};
  var ST={aberta:'Aberta',andamento:'Em andamento',resolvida:'Resolvida'};
  var css=document.createElement('style');
  css.textContent='#ld-diaconia .dc-novo{background:#fff;border-radius:18px;box-shadow:var(--sombra);padding:6px 16px;margin-bottom:12px}#ld-diaconia .dc-novo>summary{list-style:none;cursor:pointer;font-weight:700;color:var(--v2);padding:10px 0}#ld-diaconia .dc-novo>summary::-webkit-details-marker{display:none}'+
    '#ld-diaconia .dc-it{background:#fff;border-radius:18px;box-shadow:var(--sombra);padding:14px 16px;margin-bottom:10px}#ld-diaconia .dc-it small{display:block;font-size:12px;color:var(--tijolo,#B5653F);font-weight:600;letter-spacing:.04em;text-transform:uppercase}'+
    '#ld-diaconia .dc-it b{display:block;font-size:16px;color:var(--v3);margin:2px 0}#ld-diaconia .dc-it p{margin:4px 0;color:var(--t2);font-size:14px;line-height:1.45}#ld-diaconia .dc-st{display:flex;gap:6px;margin-top:10px}'+
    '#ld-diaconia .dc-st button{flex:1;min-height:38px;border-radius:12px;background:var(--papel);font-weight:600;font-size:13px;color:var(--t2)}#ld-diaconia .dc-st button.on{background:var(--v2);color:#fff}';
  document.head.appendChild(css);
  var filtro='aberta',lista=[],tipo='necessidade';
  function aba(){
    var abas=document.querySelector('.ld-abas');if(!abas)return null;
    var bt=abas.querySelector('[data-ld="diaconia"]'),sec=$('ld-diaconia');
    if(!bt){bt=document.createElement('button');bt.dataset.ld='diaconia';bt.textContent='Diaconia';bt.onclick=function(){ldAba('diaconia');carregar()};abas.insertBefore(bt,abas.firstChild)}
    if(!sec){sec=document.createElement('section');sec.className='ld-painel';sec.id='ld-diaconia';sec.hidden=true;$('ld-cuidado').insertAdjacentElement('beforebegin',sec)}
    bt.hidden=!pode();return {bt:bt,sec:sec};
  }
  function montar(){
    var a=aba();if(!a||!pode())return;var s=a.sec,n={aberta:0,andamento:0,resolvida:0};lista.forEach(function(x){n[x.status]=(n[x.status]||0)+1});
    var l=lista.filter(function(x){return x.status===filtro});
    s.innerHTML='<details class="dc-novo"><summary>+ Registrar necessidade, demanda ou campanha</summary>'+
      '<div class="chips" id="dcTipo" style="margin:4px 0 10px">'+Object.keys(TIPOS).map(function(k){return '<button type="button" data-v="'+k+'" class="'+(k===tipo?'on':'')+'">'+TIPOS[k]+'</button>'}).join('')+'</div>'+
      '<div class="grupo"><label for="dcTit">O que é</label><input class="campo" id="dcTit" placeholder="Ex.: cesta básica para uma família · ventilador quebrado · arrecadação de alimentos"></div>'+
      '<div class="grupo"><label for="dcPes">Pessoa ou família (se houver)</label><input class="campo" id="dcPes"></div>'+
      '<div class="grupo"><label for="dcDesc">Detalhes</label><textarea class="msg curto" id="dcDesc" placeholder="O que precisa, prazo, quem está cuidando"></textarea></div>'+
      '<button type="button" class="bt-p" id="dcSalvar" style="width:100%;margin-bottom:10px">Registrar</button></details>'+
      '<div class="chips ld-filtro" id="dcFiltro">'+Object.keys(ST).map(function(k){return '<button type="button" data-f="'+k+'" class="'+(k===filtro?'on':'')+'">'+ST[k]+(n[k]?' ('+n[k]+')':'')+'</button>'}).join('')+'</div>'+
      (l.length?l.map(function(x){var d=new Date(x.criado_em);
        return '<div class="dc-it"><small>'+e(TIPOS[x.tipo]||x.tipo)+'</small><b>'+e(x.titulo)+'</b>'+(x.pessoa?'<p>'+e(x.pessoa)+'</p>':'')+(x.descricao?'<p>'+e(x.descricao)+'</p>':'')+
          '<p style="font-size:12px">Registrado em '+('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+'</p>'+
          '<div class="dc-st">'+Object.keys(ST).map(function(k){return '<button type="button" data-id="'+x.id+'" data-s="'+k+'" class="'+(x.status===k?'on':'')+'">'+ST[k]+'</button>'}).join('')+'</div></div>'}).join('')
        :'<p class="ld-vazio">'+(filtro==='aberta'?'Nada em aberto. Graças a Deus!':'Nada aqui.')+'</p>');
    s.querySelectorAll('#dcTipo button').forEach(function(b){b.onclick=function(){tipo=b.dataset.v;s.querySelectorAll('#dcTipo button').forEach(function(x){x.classList.toggle('on',x===b)})}});
    s.querySelectorAll('#dcFiltro button').forEach(function(b){b.onclick=function(){filtro=b.dataset.f;montar()}});
    $('dcSalvar').onclick=function(){var t=$('dcTit').value.trim();if(!t){toast('Escreva o que é');return}
      window.IPT_DB.from('diaconia').insert({tipo:tipo,titulo:t,pessoa:$('dcPes').value.trim()||null,descricao:$('dcDesc').value.trim()||null}).then(function(r){if(r.error){console.error(r.error);toast('Não conseguimos registrar');return}toast('Registrado');filtro='aberta';carregar()})};
    s.querySelectorAll('.dc-st button').forEach(function(b){b.onclick=function(){var st=b.dataset.s;
      window.IPT_DB.from('diaconia').update({status:st,resolvido_em:st==='resolvida'?new Date().toISOString():null}).eq('id',b.dataset.id).then(function(r){if(r.error){toast('Não conseguimos mudar');return}carregar()})}});
  }
  function carregar(){var sb=window.IPT_DB;if(!pode())return;montar();if(!sb)return;try{sb.from('diaconia').select('*').order('criado_em',{ascending:false}).limit(200).then(function(r){lista=r.data||[];montar()},function(){})}catch(x){}}
  aba();
  var vl=$('v-lider');if(vl)new MutationObserver(function(){if(!vl.hidden){aba();setTimeout(carregar,300)}}).observe(vl,{attributes:true,attributeFilter:['hidden']});
})();
