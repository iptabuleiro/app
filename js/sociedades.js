/* Painel › Sociedades e ministérios: quem PARTICIPA de cada sociedade interna (UCP, UPA, UMP, SAF, UPH)
   e de cada ministério (coral, louvor, recepção, comunicação, departamento infantil).
   Participar não dá acesso a nada no app; acesso vem da "função" (diretoria/liderança), em Pessoas e funções.
   O Conselho vê e organiza todas; cada diretoria vê a lista da sua. */
(function(){
  function $(id){return document.getElementById(id)}
  function e(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function tem(){return window.IPT_TEM?IPT_TEM.apply(null,arguments):false}
  function rol(){return !!(window.IPT_PODE&&IPT_PODE('rol'))}
  var SOC=[['UCP','UCP · crianças','ucp'],['UPA','UPA · adolescentes','upa'],['UMP','UMP · jovens','ump'],['SAF','SAF · mulheres','saf'],['UPH','UPH · homens','uph'],
    ['Coral','Coral','coral'],['Louvor','Louvor','coral'],['Recepção','Recepção','recepcao'],['Comunicação','Comunicação','comunicacao'],['Departamento infantil','Departamento infantil','dep_infantil']];
  function minhas(){return SOC.filter(function(s){return rol()||tem(s[2])})}
  var atual=null,cont={},lista=[],busca='',todos=null;
  function idade(n){if(!n)return '';var d=new Date(n+'T12:00:00'),h=new Date(),a=h.getFullYear()-d.getFullYear();if(h<new Date(h.getFullYear(),d.getMonth(),d.getDate()))a--;return a+' anos'}
  var css=document.createElement('style');
  css.textContent='#ld-soc .so-ch{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}#ld-soc .so-ch button{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 14px;border-radius:999px;background:#fff;color:var(--v3);font-weight:600;font-size:14px;box-shadow:inset 0 0 0 1px var(--linha,#E3EAE5)}'+
    '#ld-soc .so-ch button.on{background:var(--v3);color:#fff;box-shadow:none}#ld-soc .so-ch i{font-style:normal;font-size:12px;opacity:.8}'+
    '#ld-soc .so-res{display:flex;gap:10px;margin:0 0 12px}#ld-soc .so-res div{flex:1;background:#fff;border-radius:16px;padding:12px 14px;box-shadow:var(--sombra)}#ld-soc .so-res b{display:block;font-size:22px;color:var(--v3)}#ld-soc .so-res span{font-size:12.5px;color:var(--t2)}'+
    '#ld-soc .so-l{background:#fff;border-radius:18px;box-shadow:var(--sombra);overflow:hidden}#ld-soc .so-p{display:flex;align-items:center;gap:10px;padding:11px 16px;border-top:1px solid var(--linha,#E3EAE5)}#ld-soc .so-p:first-child{border-top:0}'+
    '#ld-soc .so-p span{flex:1;min-width:0}#ld-soc .so-p b{display:block;color:var(--v3);font-size:15px}#ld-soc .so-p small{color:var(--t2);font-size:13px}#ld-soc .so-p button{background:none;color:#B5653F;font-size:13px;font-weight:600;padding:6px}'+
    '#ld-soc .so-acoes{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}#ld-soc .so-acoes button{flex:1}#ld-soc .so-add{display:grid;gap:6px;margin:6px 0 12px}#ld-soc .so-add button{text-align:left;background:#fff;border-radius:12px;padding:10px 14px;font-size:15px;color:var(--v3);box-shadow:inset 0 0 0 1px var(--linha,#E3EAE5)}';
  document.head.appendChild(css);
  function aba(){
    var abas=document.querySelector('.ld-abas');if(!abas)return null;
    var bt=abas.querySelector('[data-ld="soc"]'),sec=$('ld-soc');
    if(!bt){bt=document.createElement('button');bt.dataset.ld='soc';bt.textContent='Sociedades';bt.onclick=function(){ldAba('soc');carregar()};abas.appendChild(bt)}
    if(!sec){sec=document.createElement('section');sec.className='ld-painel';sec.id='ld-soc';sec.hidden=true;var ref=$('ld-cuidado');ref.parentNode.insertBefore(sec,ref)}
    bt.hidden=!(window.IPT_SOC_PODE&&IPT_SOC_PODE());return {bt:bt,sec:sec};
  }
  function montar(){
    var a=aba();if(!a)return;var s=a.sec,ms=minhas();
    if(!ms.length){s.innerHTML='<p class="ld-vazio">Sua função não tem lista de sociedade.</p>';return}
    if(!atual||!ms.some(function(x){return x[0]===atual}))atual=ms[0][0];
    var so=SOC.filter(function(x){return x[0]===atual})[0];
    var com=lista.filter(function(p){return p.situacao==='comungante'}).length;
    var q=busca.trim().toLowerCase(),vis=lista.filter(function(p){return !q||p.nome.toLowerCase().indexOf(q)>=0});
    s.innerHTML='<p class="ld-obs" style="margin:0 0 10px">Aqui fica quem <b>participa</b>. Isso não dá acesso a nada no app: o acesso é da diretoria ou liderança, marcado em Administração › Pessoas e funções.</p>'+
      '<div class="so-ch">'+ms.map(function(x){var c=cont[x[0]];return '<button type="button" data-s="'+e(x[0])+'" class="'+(x[0]===atual?'on':'')+'">'+e(x[1])+(c!=null?' <i>'+c+'</i>':'')+'</button>'}).join('')+'</div>'+
      '<div class="so-res"><div><b>'+lista.length+'</b><span>participantes</span></div><div><b>'+com+'</b><span>comungantes</span></div><div><b>'+(lista.length-com)+'</b><span>não comungantes e outros</span></div></div>'+
      (lista.length>8?'<input class="campo" id="soBusca" placeholder="Buscar nome" value="'+e(busca)+'" style="margin:0 0 10px">':'')+
      '<div class="so-l">'+(vis.length?vis.map(function(p){return '<div class="so-p"><span><b>'+e(p.nome)+'</b><small>'+e([p.situacao==='comungante'?'Comungante':(p.situacao==='frequentador'?'Frequentador':'Não comungante'),idade(p.nascimento)].filter(Boolean).join(' · '))+'</small></span>'+(rol()?'<button type="button" data-tirar="'+p.id+'">Tirar</button>':'')+'</div>'}).join(''):'<p class="ld-vazio" style="padding:16px">Ninguém marcado em '+e(so[1])+' ainda. As pessoas marcam no próprio cadastro'+(rol()?', ou você acrescenta abaixo':'')+'.</p>')+'</div>'+
      '<div class="so-acoes"><button class="bt-s" type="button" id="soCopiar">Copiar a lista</button>'+(rol()?'<button class="bt-s" type="button" id="soMais">Acrescentar pessoa</button>':'')+'</div>'+
      '<div id="soAdd"></div>';
    s.querySelectorAll('.so-ch button').forEach(function(b){b.onclick=function(){atual=b.dataset.s;busca='';lista=[];montar();carregarLista()}});
    var bu=$('soBusca');if(bu)bu.oninput=function(){busca=bu.value;var p=bu.selectionStart;montar();var n=$('soBusca');n.focus();try{n.setSelectionRange(p,p)}catch(x){}};
    $('soCopiar').onclick=function(){var t=so[1]+' — '+lista.length+' participantes ('+com+' comungantes)\n'+lista.map(function(p,i){return (i+1)+'. '+p.nome+(p.situacao==='comungante'?'':' (não comungante)')}).join('\n');
      try{navigator.clipboard.writeText(t).then(function(){toast('Lista copiada')})}catch(x){toast('Não deu para copiar')}};
    s.querySelectorAll('[data-tirar]').forEach(function(b){b.onclick=function(){var p=lista.filter(function(x){return x.id===b.dataset.tirar})[0];if(!p||!confirm('Tirar '+p.nome+' de '+so[1]+'?'))return;mudar(p.id,false)}});
    var mb=$('soMais');if(mb)mb.onclick=adicionar;
  }
  function mudar(id,por){
    var sb=window.IPT_DB;if(!sb)return;
    // procura em membros e, se não achar, em filhos
    sb.from('membros').select('id,sociedades').eq('id',id).maybeSingle().then(function(r){var tb='membros',d=r.data;
      return (d?Promise.resolve({data:d}):sb.from('filhos').select('id,sociedades').eq('id',id).maybeSingle().then(function(x){tb='filhos';return x})).then(function(x){
        var d2=x.data;if(!d2)throw new Error('não achado');var l=(d2.sociedades||[]).filter(function(v){return v!==atual});if(por)l.push(atual);
        return sb.from(tb).update({sociedades:l}).eq('id',id)})})
    .then(function(r){if(r&&r.error)throw r.error;toast(por?'Acrescentado':'Retirado');carregar()})
    .catch(function(er){console.error(er);toast('Não conseguimos salvar')});
  }
  function adicionar(){
    var box=$('soAdd');box.innerHTML='<input class="campo" id="soQ" placeholder="Nome de quem está no rol"><div class="so-add" id="soR"></div>';$('soQ').focus();
    var sb=window.IPT_DB;
    function carregarTodos(){if(todos)return Promise.resolve(todos);
      return Promise.all([sb.from('membros').select('id,nome,sociedades').is('demissao_tipo',null),sb.from('filhos').select('id,nome,sociedades').is('demissao_tipo',null)]).then(function(r){todos=(r[0].data||[]).concat(r[1].data||[]);return todos})}
    $('soQ').oninput=function(){var q=$('soQ').value.trim().toLowerCase();if(q.length<2){$('soR').innerHTML='';return}
      carregarTodos().then(function(l){var ids={};lista.forEach(function(p){ids[p.id]=1});
        var f=l.filter(function(p){return !ids[p.id]&&p.nome.toLowerCase().indexOf(q)>=0}).slice(0,6);
        $('soR').innerHTML=f.map(function(p){return '<button type="button" data-id="'+p.id+'">'+e(p.nome)+'</button>'}).join('')||'<small style="color:var(--t2)">Ninguém com esse nome no rol.</small>';
        $('soR').querySelectorAll('button').forEach(function(b){b.onclick=function(){todos=null;mudar(b.dataset.id,true)}})})};
  }
  function carregarLista(){var sb=window.IPT_DB;if(!sb||!atual)return;
    sb.rpc('sociedade_membros',{s:atual}).then(function(r){if(r.error){console.error(r.error);return}lista=r.data||[];cont[atual]=lista.length;montar()})}
  function carregar(){var sb=window.IPT_DB;if(!sb)return;var a=aba();if(!a)return;montar();
    if(rol())sb.rpc('sociedades_contagem').then(function(r){(r.data||[]).forEach(function(x){cont[x.sociedade]=x.total});montar()});
    carregarLista()}
  window.IPT_SOC={carregar:carregar};
  setTimeout(function(){aba()},800);setInterval(function(){aba()},3000);
})();
