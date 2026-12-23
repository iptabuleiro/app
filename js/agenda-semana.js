/* Mural › Agenda: mostra os próximos 7 dias com as datas, junta as programações marcadas no Mural
   e deixa a liderança marcar "não vai ter nesta semana" num encontro fixo (SAF, PG, culto...).
   Dados: o modelo fixo continua em window.agenda (conteudo 'agenda');
   as exceções ficam em conteudo 'agenda_excecoes' {'AAAA-MM-DD':{'horário · nome do encontro':'motivo'}}. */
(function(){
  if(typeof window.montarAgenda!=='function')return;
  function $(id){return document.getElementById(id)}
  function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function iso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  function min(h){var m=String(h||'').match(/(\d{1,2})\s*(?:h|:)\s*(\d{2})?/);return m?(+m[1])*60+(+(m[2]||0)):9999}
  var DIAS=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
  var EX={},PROGS=[];
  function pode(){return !!(window.IPT_PODE&&(IPT_PODE('agenda')||IPT_PODE('enviar_aviso')))||!!(window.IPT_TEM&&IPT_TEM('admin','pastor','presbitero','saf','pg'))}
  var css=document.createElement('style');
  css.textContent='.mu-dia h4 small{font-weight:500;color:var(--t2);font-size:13px;margin-left:4px}.mu-ev.cancelado b,.mu-ev.cancelado span>s{color:var(--t2)}.mu-ev.cancelado span>s{text-decoration:line-through}.mu-ev .ag-nao{display:block;font-style:normal;font-size:12.5px;color:#B3402F;font-weight:600}'+
    '.mu-ev.ag-prog{cursor:pointer}.mu-ev .ag-tag{display:inline-block;font-style:normal;font-size:11px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--v2);background:#E3F4EA;border-radius:999px;padding:1px 8px;margin-right:6px}'+
    '.mu-ev .ag-ed{margin-left:auto;flex:none;align-self:center;border:0;background:#F3F6F2;color:var(--v2);font:inherit;font-size:12.5px;font-weight:600;border-radius:999px;padding:6px 10px}';
  document.head.appendChild(css);
  function desenhar(){var box=$('muSemana');if(!box)return;var hj=new Date();hj.setHours(12,0,0,0);var ed=pode();
    var h='';for(var k=0;k<7;k++){var d=new Date(hj);d.setDate(hj.getDate()+k);var i=d.getDay(),di=iso(d),ex=EX[di]||{};
      var itens=((window.agenda[i]||[])[1]||[]).map(function(e){return {h:e[0],t:e[1],s:e[2],fixo:1}});
      PROGS.filter(function(p){return p.data===di}).forEach(function(p){itens.push({h:(p.hora||'').replace(/^(\d{1,2}):00$/,'$1h').replace(/^(\d{1,2}):(\d{2})$/,'$1h$2'),t:p.titulo,s:p.local||'',prog:p.id})});
      itens.sort(function(a,b){return min(a.h)-min(b.h)});
      var nome=k===0?'Hoje':k===1?'Amanhã':DIAS[i];
      h+='<div class="mu-dia'+(k===0?' hoje':'')+'"><h4>'+nome+'<small>'+(k<2?DIAS[i].toLowerCase()+', ':'')+('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+'</small></h4>'+
        (itens.length?itens.map(function(e){var ch=e.h+' · '+e.t,nao=e.fixo&&ex[ch]!=null;
          if(e.prog)return '<div class="mu-ev ag-prog" data-prog="'+esc(e.prog)+'" role="button" tabindex="0"><b>'+esc(e.h||'')+'</b><span><em class="ag-tag">Programação</em>'+esc(e.t)+(e.s?'<i>'+esc(e.s)+'</i>':'')+'</span></div>';
          return '<div class="mu-ev'+(nao?' cancelado':'')+'"><b>'+esc(e.h)+'</b><span>'+(nao?'<s>'+esc(e.t)+'</s><em class="ag-nao">'+esc(ex[ch]||'Não haverá nesta semana')+'</em>':esc(e.t)+(e.s?'<i>'+esc(e.s)+'</i>':''))+'</span>'+
            (ed?'<button type="button" class="ag-ed" data-d="'+di+'" data-t="'+esc(ch)+'">'+(nao?'Vai ter':'Não vai ter')+'</button>':'')+'</div>'}).join(''):'<p class="vazio">Sem programação.</p>')+'</div>'}
    box.innerHTML=h;
    box.querySelectorAll('[data-prog]').forEach(function(el){el.onclick=function(){if(window.IPT_ALBUM)IPT_ALBUM.abrir(el.dataset.prog);else location.hash='album/'+el.dataset.prog}});
    box.querySelectorAll('.ag-ed').forEach(function(b){b.onclick=function(){alternar(b.dataset.d,b.dataset.t,b)}})}
  function alternar(d,t,b){var db=window.IPT_DB;if(!db)return;var nv=JSON.parse(JSON.stringify(EX)),lim=iso(new Date(Date.now()-3*864e5));
    Object.keys(nv).forEach(function(k){if(k<lim)delete nv[k]});nv[d]=nv[d]||{};var tinha=nv[d][t]!=null;
    if(tinha)delete nv[d][t];else nv[d][t]='Não haverá nesta semana';if(!Object.keys(nv[d]).length)delete nv[d];
    b.disabled=true;
    db.from('conteudo').upsert({chave:'agenda_excecoes',valor:nv,atualizado_em:new Date().toISOString()}).then(function(r){
      if(r.error){console.error(r.error);b.disabled=false;toast('Não foi possível salvar. Confira a internet e tente de novo.',4500);return}
      EX=nv;if(window.IPT_CONTEUDO)IPT_CONTEUDO.agenda_excecoes=nv;desenhar();toast(tinha?'Voltou para a agenda':'Marcado: não vai ter nesta semana')},function(){b.disabled=false;toast('Não foi possível salvar.',4500)})}
  function carregar(){var db=window.IPT_DB;if(!db)return;
    db.from('conteudo').select('valor').eq('chave','agenda_excecoes').maybeSingle().then(function(r){if(r&&r.data&&r.data.valor){EX=r.data.valor;desenhar()}},function(){});
    var hj=new Date(),fim=new Date();fim.setDate(hj.getDate()+7);
    db.from('programacoes').select('id,titulo,data,hora,local').gte('data',iso(hj)).lte('data',iso(fim)).order('data').then(function(r){if(r&&!r.error){PROGS=r.data||[];desenhar()}},function(){})}
  // substitui o desenho da agenda; o modelo fixo e o editor da engrenagem continuam iguais
  window.montarAgenda=desenhar;
  if(window.IPT_CONTEUDO&&IPT_CONTEUDO.agenda_excecoes)EX=IPT_CONTEUDO.agenda_excecoes;
  desenhar();setTimeout(carregar,600);
  document.addEventListener('ipt-prog',function(){setTimeout(carregar,800)});
  // quando o login carrega, aparecem os botões da liderança e as programações só para membros
  (function(){var n=0,t=setInterval(function(){if((window.IPT_AUTH&&IPT_AUTH.perfil)||++n>20){clearInterval(t);if(n<=20){carregar();desenhar()}}},1000)})();
  setInterval(function(){var d=iso(new Date());if(d!==desenhar.dia){desenhar.dia=d;desenhar()}},60000);desenhar.dia=iso(new Date());
})();
