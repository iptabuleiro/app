/* Painel › Escalas de domingo: uma aba para cada ministério que serve no domingo
   (diáconos, presbíteros, música e recepção), com todos os domingos dos próximos meses, manhã (9h30) e noite (18h).
   Ver: permissão "escalas". Montar: "escalas_editar" (todos) ou a própria função (regente do coral → música, recepção → recepção). */
(function(){
  function $(id){return document.getElementById(id)}
  function e(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function tem(){return window.IPT_TEM?IPT_TEM.apply(null,arguments):false}
  function podeVer(){return !!(window.IPT_PODE&&(IPT_PODE('escalas')||IPT_PODE('escalas_editar')))}
  var MIN=[{k:'diaconos',n:'Diáconos',f:['diacono']},{k:'presbiteros',n:'Presbíteros',f:['presbitero','pastor']},{k:'musica',n:'Música',f:['coral']},{k:'recepcao',n:'Recepção',f:['recepcao']}];
  var TURNOS=[['manha','Manhã · 9h30'],['noite','Noite · 18h']];
  function podeEditar(m){if(!window.IPT_PODE)return false;if(IPT_PODE('escalas_editar'))return true;return (m==='musica'&&tem('coral'))||(m==='recepcao'&&tem('recepcao'))}
  var atual='diaconos',semanas=12,antes=0,ESC={},PESSOAS=[],carregado=false;
  var MESES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
  function iso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  function domingos(){var d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-d.getDay()-7*antes);var l=[];for(var i=0;i<semanas+antes;i++){l.push(new Date(d));d.setDate(d.getDate()+7)}return l}
  function chave(m,dt,t){return m+'|'+dt+'|'+t}

  var css=document.createElement('style');
  css.textContent='#ld-escalas .es-min{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:0 0 12px;padding:2px}#ld-escalas .es-min::-webkit-scrollbar{display:none}'+
    '#ld-escalas .es-min button{flex:0 0 auto;min-height:40px;padding:0 16px;border-radius:999px;background:#fff;font-weight:600;color:var(--t2);font-size:14px;box-shadow:inset 0 0 0 1px var(--linha,#E3EAE5)}#ld-escalas .es-min button.on{background:var(--v3);color:#fff;box-shadow:none}'+
    '#ld-escalas .es-mes{margin:16px 2px 8px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--t2);font-weight:600}'+
    '#ld-escalas .es-dom{background:#fff;border-radius:18px;box-shadow:var(--sombra);margin-bottom:10px;overflow:hidden}#ld-escalas .es-dom.hoje{box-shadow:0 0 0 2px var(--v1),var(--sombra)}'+
    '#ld-escalas .es-dom h4{margin:0;padding:12px 16px 4px;font-size:16px;color:var(--v3);display:flex;justify-content:space-between;align-items:baseline}#ld-escalas .es-dom h4 small{font-size:12px;color:var(--v2);font-weight:600}'+
    '#ld-escalas .es-t{display:flex;align-items:flex-start;gap:10px;width:100%;text-align:left;padding:10px 16px;border-top:1px solid var(--linha,#E3EAE5);background:none}#ld-escalas .es-t>span{flex:0 0 96px;font-size:13px;color:var(--t2);padding-top:3px}'+
    '#ld-escalas .es-t div{flex:1;display:flex;flex-wrap:wrap;gap:6px}#ld-escalas .es-t i{font-style:normal;background:rgba(44,133,99,.1);color:var(--v3);font-weight:600;font-size:14px;padding:4px 10px;border-radius:999px}#ld-escalas .es-t em{font-style:normal;color:#B5653F;font-size:14px;padding-top:3px}'+
    '#ld-escalas .es-t p{flex-basis:100%;margin:2px 0 0;font-size:13px;color:var(--t2)}#ld-escalas .es-t b{font-style:normal;color:var(--v2);font-size:20px;line-height:1}'+
    '#ld-escalas .es-mais{display:block;margin:6px auto 4px;background:none;color:var(--v2);font-weight:600;font-size:14px;padding:8px}'+
    '#sh-escala .es-p{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}#sh-escala .es-p button{min-height:40px;padding:0 14px;border-radius:999px;background:#fff;color:var(--v3);font-weight:600;font-size:14px;box-shadow:inset 0 0 0 1px var(--linha,#E3EAE5)}#sh-escala .es-p button.on{background:var(--v2);color:#fff;box-shadow:none}';
  document.head.appendChild(css);

  function aba(){
    var abas=document.querySelector('.ld-abas');if(!abas)return null;
    var bt=abas.querySelector('[data-ld="escalas"]'),sec=$('ld-escalas');
    if(!bt){bt=document.createElement('button');bt.dataset.ld='escalas';bt.textContent='Escalas';bt.onclick=function(){ldAba('escalas');carregar()};abas.appendChild(bt)}
    if(!sec){sec=document.createElement('section');sec.className='ld-painel';sec.id='ld-escalas';sec.hidden=true;var ref=$('ld-cuidado');ref.parentNode.insertBefore(sec,ref)}
    bt.hidden=!podeVer();return {bt:bt,sec:sec};
  }
  function montar(){
    var a=aba();if(!a||!podeVer())return;var s=a.sec,ed=podeEditar(atual),hj=iso(new Date());
    var html='<div class="es-min" role="tablist">'+MIN.map(function(m){return '<button type="button" role="tab" data-m="'+m.k+'" class="'+(m.k===atual?'on':'')+'">'+m.n+'</button>'}).join('')+'</div>'+
      '<p class="ld-obs" style="margin:0 0 4px">'+(ed?'Toque num culto para escalar quem vai servir.':'Você vê a escala; quem monta é a liderança do ministério.')+'</p>';
    if(!antes)html+='<button type="button" class="es-mais" id="esAntes">Ver domingos anteriores</button>';
    var mes=-1,prox=domingos().filter(function(d){return iso(d)>=hj})[0];
    domingos().forEach(function(d){var dt=iso(d);
      if(d.getMonth()!==mes){mes=d.getMonth();html+='<p class="es-mes">'+MESES[mes]+' de '+d.getFullYear()+'</p>'}
      var eh=prox&&iso(prox)===dt;
      html+='<div class="es-dom'+(eh?' hoje':'')+'"><h4>Domingo, '+d.getDate()+' de '+MESES[d.getMonth()]+(eh?'<small>'+(dt===hj?'hoje':'próximo')+'</small>':'')+'</h4>'+
        TURNOS.map(function(t){var x=ESC[chave(atual,dt,t[0])],ns=(x&&x.nomes)||[];
          return '<button type="button" class="es-t" data-d="'+dt+'" data-t="'+t[0]+'"'+(ed?'':' disabled')+'><span>'+t[1]+'</span><div>'+
            (ns.length?ns.map(function(n){return '<i>'+e(n)+'</i>'}).join(''):'<em>'+(ed?'Escalar':'Ainda sem escala')+'</em>')+
            (x&&x.obs?'<p>'+e(x.obs)+'</p>':'')+'</div>'+(ed?'<b>›</b>':'')+'</button>'}).join('')+'</div>'});
    html+='<button type="button" class="es-mais" id="esMais">Mostrar mais domingos</button>';
    s.innerHTML=html;
    s.querySelectorAll('.es-min button').forEach(function(b){b.onclick=function(){atual=b.dataset.m;montar()}});
    s.querySelectorAll('.es-t').forEach(function(b){b.onclick=function(){if(podeEditar(atual))editar(b.dataset.d,b.dataset.t)}});
    var ma=$('esMais');if(ma)ma.onclick=function(){semanas+=12;carregar()};
    var an=$('esAntes');if(an)an.onclick=function(){antes=8;carregar()};
  }
  function editar(dt,t){
    var m=MIN.filter(function(x){return x.k===atual})[0],x=ESC[chave(atual,dt,t)]||{},sel=(x.nomes||[]).slice();
    var cand=PESSOAS.filter(function(p){return (p.funcoes||[]).some(function(f){return m.f.indexOf(f)>=0})}).map(function(p){return p.nome});
    sel.forEach(function(n){if(cand.indexOf(n)<0)cand.push(n)});
    var sh=$('sh-escala');if(!sh){sh=document.createElement('div');sh.className='sheet';sh.id='sh-escala';sh.setAttribute('role','dialog');sh.setAttribute('aria-modal','true');sh.innerHTML='<div class="alca"></div><h2 id="esTit"></h2><div id="esCorpo"></div>';document.body.appendChild(sh)}
    var d=new Date(dt+'T12:00:00');
    $('esTit').textContent=m.n+' · '+d.getDate()+' de '+MESES[d.getMonth()]+' · '+(t==='manha'?'manhã':'noite');
    function desenhar(){
      $('esCorpo').innerHTML='<div class="ld-form"><p class="ld-obs" style="margin:0 0 10px">'+(cand.length?'Toque para escalar. Pode marcar mais de uma pessoa.':'Ainda não há pessoas com a função de '+e(m.n.toLowerCase())+' no app. Escreva os nomes abaixo.')+'</p>'+
        '<div class="es-p">'+cand.map(function(n){return '<button type="button" class="'+(sel.indexOf(n)>=0?'on':'')+'" data-n="'+e(n)+'">'+e(n)+'</button>'}).join('')+'</div>'+
        '<div class="grupo"><label for="esOutro">Outra pessoa</label><div style="display:flex;gap:8px"><input class="campo" id="esOutro" placeholder="Nome" style="flex:1"><button class="bt-s" type="button" id="esAdd" style="min-height:48px;padding:0 16px">Pôr</button></div></div>'+
        '<div class="grupo"><label for="esObs">Observação (opcional)</label><input class="campo" id="esObs" maxlength="140" placeholder="Ex.: Santa Ceia · chegar às 9h" value="'+e(x.obs||'')+'"></div>'+
        '<button class="bt-p" type="button" id="esSalvar" style="width:100%">Salvar escala</button></div>';
      $('esCorpo').querySelectorAll('.es-p button').forEach(function(b){b.onclick=function(){var n=b.dataset.n,i=sel.indexOf(n);if(i>=0)sel.splice(i,1);else sel.push(n);b.classList.toggle('on',i<0)}});
      $('esAdd').onclick=function(){var n=$('esOutro').value.trim();if(!n)return;if(cand.indexOf(n)<0)cand.push(n);if(sel.indexOf(n)<0)sel.push(n);var o=$('esObs').value;desenhar();$('esObs').value=o};
      $('esSalvar').onclick=function(){var sb=window.IPT_DB,b=this,obs=$('esObs').value.trim()||null;b.disabled=true;
        var reg={ministerio:atual,data:dt,turno:t,nomes:sel,obs:obs,atualizado_em:new Date().toISOString()};
        var q=(!sel.length&&!obs)?sb.from('escalas').delete().eq('ministerio',atual).eq('data',dt).eq('turno',t):sb.from('escalas').upsert(reg,{onConflict:'ministerio,data,turno'});
        q.then(function(r){b.disabled=false;if(r.error){console.error(r.error);toast('Não conseguimos salvar a escala');return}
          if(!sel.length&&!obs)delete ESC[chave(atual,dt,t)];else ESC[chave(atual,dt,t)]=reg;toast('Escala salva');fecharSheet();montar()})};
    }
    desenhar();abrirSheet('sh-escala');
  }
  function carregar(){
    var sb=window.IPT_DB;if(!sb||!podeVer())return;var l=domingos();
    Promise.all([sb.from('escalas').select('*').gte('data',iso(l[0])).lte('data',iso(l[l.length-1])),carregado?Promise.resolve(null):sb.rpc('escala_pessoas')]).then(function(r){
      if(r[0].error){console.error(r[0].error);toast('Não conseguimos carregar as escalas');return}
      (r[0].data||[]).forEach(function(x){ESC[chave(x.ministerio,x.data,x.turno)]=x});
      if(r[1]&&!r[1].error){PESSOAS=r[1].data||[];carregado=true}
      montar()});
  }
  window.IPT_ESCALAS={carregar:carregar};
  setTimeout(function(){aba()},800);setInterval(function(){aba()},3000);
})();
