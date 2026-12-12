/* Painel › Conselho (reuniões, convocações, atas, documentos ao Presbitério)
   Painel › Financeiro (lançamentos, dízimos por membro, relatórios)
   Painel › Rol: baixar PDF restrito. */
(function(){
  var sb=window.IPT_DB;if(!sb)return;
  var $=function(id){return document.getElementById(id)};
  function papel(){var p=(window.IPT_AUTH||{}).perfil;return p&&p.papel}
  function eConselho(){return (window.IPT_TEM||function(){return false})('presbitero','pastor','admin')}
  function eFin(){return (window.IPT_TEM||function(){return false})('tesoureiro','presbitero','pastor','admin')}
  function e(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function ok(r,msg){if(r&&r.error){console.error(r.error);toast(msg||'Não conseguimos salvar. Tente de novo.');return false}return true}
  function iso(v){return window.isoDe?isoDe(v):null}
  function br(v){return window.deIso?deIso(v):''}
  function hoje(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  var brl=function(v){return 'R$ '+Number(v||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})};
  var END='R. Mensageiro José Raimundo dos Santos, 205A · Tabuleiro dos Martins · Maceió-AL · CEP 57081-572';

  var css=document.createElement('style');
  css.textContent='.cs-sub{display:flex;gap:6px;background:#E9E3D6;border-radius:14px;padding:4px;margin:4px 0 12px}.cs-sub button{flex:1;min-height:42px;border-radius:10px;font-weight:600;color:var(--t2);font-size:14px}.cs-sub button.on{background:#fff;color:var(--v3)}'+
   '.cs-bar{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}.cs-bar .bt-p,.cs-bar .bt-s{min-height:42px;padding:0 16px;font-size:14px}'+
   '.cs-item{display:block;width:100%;text-align:left;background:#fff;border-radius:16px;padding:12px 14px;box-shadow:var(--sombra)}.cs-item b{display:block;color:var(--v3)}.cs-item small{color:var(--t2)}'+
   '.cs-tag{display:inline-block;font-size:11px;font-weight:600;border-radius:999px;padding:2px 8px;background:#E4ECE2;color:var(--v2);margin-left:6px}.cs-tag.novo{background:rgba(181,101,63,.12);color:var(--tijolo)}'+
   '.cs-chk{display:flex;flex-wrap:wrap;gap:6px}.cs-chk label{display:flex;align-items:center;gap:6px;background:var(--papel);border-radius:999px;padding:6px 12px;font-size:14px}'+
   '.cs-it{background:var(--papel);border-radius:14px;padding:10px;margin-top:8px}.cs-it .campo{background:#fff}.cs-it .x{float:right;color:var(--tijolo);font-size:13px;font-weight:600}'+
   '.fin-res{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:10px}.fin-res div{background:#fff;border-radius:14px;padding:10px;box-shadow:var(--sombra)}.fin-res small{display:block;font-size:11px;color:var(--t2)}.fin-res b{font-size:15px;color:var(--v3)}'+
   '.fin-l{display:flex;justify-content:space-between;gap:10px;align-items:center;background:#fff;border-radius:14px;padding:10px 12px;margin-top:6px}.fin-l b.ent{color:var(--v2)}.fin-l b.sai{color:var(--tijolo)}.fin-l small{display:block;color:var(--t2);font-size:12px}'+
   '.sheet .ld-form .campo,.sheet .ld-form .msg{background:var(--papel)}';
  document.head.appendChild(css);

  // ---------- abas novas no Painel ----------
  function aba(chave,rotulo){
    var abas=document.querySelector('.ld-abas');if(!abas)return null;
    var bt=abas.querySelector('[data-ld="'+chave+'"]'),sec=$('ld-'+chave);
    if(!bt){bt=document.createElement('button');bt.dataset.ld=chave;bt.textContent=rotulo;bt.onclick=function(){ldAba(chave)};
      var ac=abas.querySelector('[data-ld="acessos"]');ac?abas.insertBefore(bt,ac):abas.appendChild(bt);abas.classList.add('ld-abas6')}
    if(!sec){sec=document.createElement('section');sec.className='ld-painel';sec.id='ld-'+chave;sec.hidden=true;$('ld-avisos').insertAdjacentElement('afterend',sec)}
    return {bt:bt,sec:sec};
  }
  function sheet(id,titulo){
    var s=$(id);if(s)return s;
    s=document.createElement('div');s.className='sheet';s.id=id;s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');
    s.innerHTML='<div class="alca"></div><h2>'+e(titulo)+'</h2><div class="cs-corpo"></div>';
    ($('sh-entrar')||document.body.lastElementChild).insertAdjacentElement('afterend',s);return s;
  }

  // ======================= CONSELHO =======================
  var C={reunioes:[],docs:[],oficiais:[],sub:'reunioes'};
  function montarConselho(){
    var a=aba('conselho','Conselho');if(!a)return;var ok=(window.IPT_PODE||function(){return false})('conselho');a.bt.hidden=!ok;if(!ok)return;
    a.sec.innerHTML='<div class="cs-sub"><button data-c="reunioes" class="on">Reuniões e atas</button><button data-c="docs">Presbitério e ofícios</button></div><div id="csCorpo"></div>';
    a.sec.querySelectorAll('.cs-sub button').forEach(function(b){b.onclick=function(){C.sub=b.dataset.c;a.sec.querySelectorAll('.cs-sub button').forEach(function(x){x.classList.toggle('on',x===b)});desenharConselho()}});
    Promise.all([sb.from('reunioes').select('*').order('data',{ascending:false}),sb.from('documentos').select('*').order('data',{ascending:false}),sb.from('perfis').select('nome,email,papel').in('papel',['pastor','presbitero','admin'])]).then(function(r){
      C.reunioes=r[0].data||[];C.docs=r[1].data||[];C.oficiais=(r[2].data||[]).filter(function(p){return p.papel!=='admin'||p.nome}).map(function(p){return (p.papel==='pastor'?'Pr. ':p.papel==='presbitero'?'Presb. ':'')+(p.nome||p.email)});
      desenharConselho()});
  }
  function desenharConselho(){
    var c=$('csCorpo');if(!c)return;
    if(C.sub==='reunioes'){
      var ST={convocada:['Convocada','novo'],realizada:['Ata em redação',''],ata_aprovada:['Ata aprovada','']};
      c.innerHTML='<div class="cs-bar"><button class="bt-p" id="csNova">Nova reunião</button><button class="bt-s" id="csBusca">Buscar por assunto</button><button class="bt-s" id="csTermo">Termos do livro</button></div>'+
        '<div class="ld-lista">'+(C.reunioes.length?C.reunioes.map(function(r,i){return '<button class="cs-item" data-i="'+i+'"><b>'+(r.tipo==='assembleia'?'Assembleia':'Conselho')+(r.numero?' · Ata nº '+r.numero:'')+'<span class="cs-tag '+ST[r.status][1]+'">'+ST[r.status][0]+'</span></b><small>'+br(r.data)+(r.hora_inicio?' · '+e(r.hora_inicio):'')+((r.pauta||[]).length?' · '+e(r.pauta.slice(0,3).join(', ')):'')+'</small></button>'}).join(''):'<p class="ld-vazio">Nenhuma reunião ainda. Comece por "Nova reunião".</p>')+'</div>';
      $('csNova').onclick=function(){abrirReuniao(null)};$('csBusca').onclick=busca;$('csTermo').onclick=termos;
      c.querySelectorAll('.cs-item').forEach(function(b){b.onclick=function(){abrirReuniao(C.reunioes[+b.dataset.i])}});
    }else{
      var TP={pedido_presbiterio:'Pedido ao Presbitério',relatorio_presbiterio:'Relatório ao Presbitério',oficio:'Ofício',outro:'Documento'};
      c.innerHTML='<button class="cs-item" id="csRelP" style="margin-bottom:10px;border:1.5px solid var(--v1)"><b>Relatório anual ao Presbitério</b><small>Relatório do Conselho e Informações Cadastrais e Estatísticas (modelo IPB), com rol e financeiro calculados pelo app</small></button><div class="cs-bar"><button class="bt-p" id="csDoc">Novo documento</button></div><div class="ld-lista">'+(C.docs.length?C.docs.map(function(d,i){return '<button class="cs-item" data-i="'+i+'"><b>'+e(d.titulo)+'<span class="cs-tag '+(d.status==='rascunho'?'novo':'')+'">'+(d.status==='rascunho'?'Rascunho':'Enviado')+'</span></b><small>'+TP[d.tipo]+' · '+br(d.data)+(d.destinatario?' · '+e(d.destinatario):'')+'</small></button>'}).join(''):'<p class="ld-vazio">Nenhum documento ainda.</p>')+'</div>';
      $('csDoc').onclick=function(){abrirDoc(null)};$('csRelP').onclick=function(){if(window.IPT_RELPRESB)IPT_RELPRESB.abrir()};
      c.querySelectorAll('.ld-lista .cs-item').forEach(function(b){b.onclick=function(){abrirDoc(C.docs[+b.dataset.i])}});
    }
  }
  function presidentePadrao(){return C.oficiais.filter(function(n){return n.indexOf('Pr. ')===0})[0]||''}
  function abrirReuniao(r){
    var novo=!r;r=r||{tipo:'conselho',numero:(C.reunioes.filter(function(x){return x.tipo==='conselho'}).reduce(function(m,x){return Math.max(m,x.numero||0)},0)+1),data:hoje(),hora_inicio:'19h30',local:END,pauta:[],status:'convocada',presidente:presidentePadrao(),presentes:[],ausentes:[]};
    var s=sheet('sh-reuniao',novo?'Nova reunião':'Reunião e ata'),c=s.querySelector('.cs-corpo');
    var itens=[];
    function campo(id,rot,val,ph,tipo){return '<div class="grupo"><label for="'+id+'">'+rot+'</label><input class="campo'+(tipo==='data'?' cdata':'')+'" id="'+id+'" value="'+e(val||'')+'"'+(ph?' placeholder="'+e(ph)+'"':'')+(tipo==='data'?' inputmode="numeric" maxlength="10"':'')+'></div>'}
    function chk(id,lista,marcados){return '<div class="cs-chk" id="'+id+'">'+lista.map(function(n){return '<label><input type="checkbox" value="'+e(n)+'"'+((marcados||[]).indexOf(n)>=0?' checked':'')+'>'+e(n)+'</label>'}).join('')+'</div>'}
    var SEC=[['interno','Assuntos internos'],['atos_pastorais','Atos pastorais'],['profissao_fe','Profissão de fé'],['externo','Assuntos externos']];
    function desenhar(){
      c.innerHTML='<div class="ld-form"><h3 class="ld-h" style="margin-top:0">1. Convocação</h3>'+
        '<div class="grupo"><label for="rTipo">Tipo</label><select class="campo" id="rTipo"><option value="conselho">Reunião do Conselho</option><option value="assembleia">Assembleia Geral</option></select></div>'+
        '<div class="cad-2">'+campo('rNum','Nº da ata',r.numero)+campo('rData','Data',br(r.data),'dd/mm/aaaa','data')+'</div>'+
        '<div class="cad-2">'+campo('rHora','Hora de início',r.hora_inicio,'19h30')+campo('rLink','Link (se online)',r.link,'opcional')+'</div>'+
        campo('rLocal','Local',r.local)+
        '<div class="grupo"><label for="rPauta">Pauta (um assunto por linha)</label><textarea class="msg curto" id="rPauta">'+e((r.pauta||[]).join('\n'))+'</textarea></div>'+
        '<div class="cs-bar"><button class="bt-s" id="rZap">Enviar convocação no WhatsApp</button><button class="bt-s" id="rConvPdf">Convocação em PDF</button></div></div>'+
        '<div class="ld-form"><h3 class="ld-h" style="margin-top:0">2. Ata</h3>'+
        campo('rPres','Presidente',r.presidente,'Pr. ...')+campo('rSec','Secretário',r.secretario,'Presb. ...')+
        '<div class="grupo"><span class="tit">Presentes</span>'+chk('rPresentes',C.oficiais,r.presentes)+'<input class="campo" id="rOutros" style="margin-top:6px" placeholder="Outros presentes, separados por vírgula" value="'+e((r.presentes||[]).filter(function(n){return C.oficiais.indexOf(n)<0}).join(', '))+'"></div>'+
        '<div class="grupo"><label for="rAus">Ausentes (separados por vírgula)</label><input class="campo" id="rAus" value="'+e((r.ausentes||[]).join(', '))+'"></div>'+
        campo('rOrI','Oração inicial feita por',r.oracao_inicial)+
        '<div class="grupo"><label for="rAnt">Ata anterior</label><input class="campo" id="rAnt" value="'+e(r.ata_anterior||'Foi lida e aprovada a ata da reunião anterior.')+'"></div>'+
        SEC.map(function(sc){return '<h3 class="ld-h">'+sc[1]+'</h3><div id="it-'+sc[0]+'">'+itens.map(function(it,k){return it.secao===sc[0]?'<div class="cs-it"><button type="button" class="x" data-k="'+k+'">Remover</button><input class="campo" data-k="'+k+'" data-f="assunto" placeholder="Assunto" value="'+e(it.assunto)+'"><textarea class="msg curto" data-k="'+k+'" data-f="texto" placeholder="Resolução do Conselho" style="margin-top:6px">'+e(it.texto||'')+'</textarea></div>':''}).join('')+'</div><button class="bt-s" type="button" data-add="'+sc[0]+'" style="margin-top:6px">+ Assunto</button>'}).join('')+
        '<div class="cad-2" style="margin-top:12px">'+campo('rFim','Encerramento às',r.hora_fim,'21h')+campo('rOrF','Oração final feita por',r.oracao_final)+'</div>'+
        '<div class="grupo"><label for="rSt">Situação</label><select class="campo" id="rSt"><option value="convocada">Convocada</option><option value="realizada">Ata em redação</option><option value="ata_aprovada">Ata aprovada</option></select></div>'+
        '<div class="grupo"><label for="rPg">Página do livro onde a ata começa</label><input class="campo" id="rPg" inputmode="numeric" value="'+e(r.pagina||'')+'" placeholder="Ex.: 37"></div>'+
        '<p class="ld-obs">Assuntos disciplinares não entram aqui: o Regulamento de Atas pede livro próprio.</p>'+
        '<div class="cs-bar"><button class="bt-p" id="rSalvar">Salvar</button><button class="bt-s" id="rAtaPdf">Ata em PDF</button>'+(novo?'':'<button class="bt-s" id="rApagar" style="color:var(--tijolo)">Apagar</button>')+'</div></div>';
      $('rTipo').value=r.tipo;$('rSt').value=r.status;
      c.querySelectorAll('[data-add]').forEach(function(b){b.onclick=function(){ler();itens.push({secao:b.dataset.add,assunto:'',texto:'',ordem:itens.length});desenhar()}});
      c.querySelectorAll('.cs-it .x').forEach(function(b){b.onclick=function(){ler();itens.splice(+b.dataset.k,1);desenhar()}});
      c.querySelectorAll('[data-f]').forEach(function(i){i.oninput=function(){itens[+i.dataset.k][i.dataset.f]=i.value}});
      $('rZap').onclick=function(){ler();window.open('https://wa.me/?text='+encodeURIComponent(textoConv()),'_blank','noopener')};
      $('rConvPdf').onclick=function(){ler();IPT_PDF.convocacao(r,textoConv())};
      $('rSalvar').onclick=function(){ler();salvar().then(function(ok){if(ok){toast('Reunião salva');fecharSheet();montarConselho()}})};
      $('rAtaPdf').onclick=function(){ler();IPT_PDF.ata(r,itens.filter(function(i){return i.assunto.trim()}),r.pagina)};
      if($('rApagar'))$('rApagar').onclick=function(){if(!confirm('Apagar esta reunião e a ata? Não dá para desfazer.'))return;sb.from('reunioes').delete().eq('id',r.id).then(function(x){if(ok(x)){toast('Reunião apagada');fecharSheet();montarConselho()}})};
    }
    function lista(v){return (v||'').split(',').map(function(x){return x.trim()}).filter(Boolean)}
    function ler(){
      r.tipo=$('rTipo').value;r.numero=parseInt($('rNum').value,10)||null;r.data=iso($('rData').value)||r.data;r.hora_inicio=$('rHora').value.trim();r.link=$('rLink').value.trim()||null;r.local=$('rLocal').value.trim();
      r.pauta=$('rPauta').value.split('\n').map(function(x){return x.trim()}).filter(Boolean);r.presidente=$('rPres').value.trim();r.secretario=$('rSec').value.trim();
      r.presentes=[].map.call(c.querySelectorAll('#rPresentes input:checked'),function(i){return i.value}).concat(lista($('rOutros').value));r.ausentes=lista($('rAus').value);
      r.oracao_inicial=$('rOrI').value.trim();r.ata_anterior=$('rAnt').value.trim();r.hora_fim=$('rFim').value.trim();r.oracao_final=$('rOrF').value.trim();r.status=$('rSt').value;r.pagina=$('rPg').value.trim();
    }
    function textoConv(){
      var quem=r.tipo==='assembleia'?'os membros comungantes da Primeira Igreja Presbiteriana do Tabuleiro para a Assembleia Geral':'os membros do Conselho da Primeira Igreja Presbiteriana do Tabuleiro para reunião'+(r.numero?' (ata nº '+r.numero+')':'');
      return (r.presidente||'O presidente do Conselho')+', presidente do Conselho, convoca '+quem+', a realizar-se no dia '+IPT_PDF.extenso(r.data)+', às '+(r.hora_inicio||'___')+', '+(r.link?'por meio eletrônico ('+r.link+')':'em '+(r.local||END))+'.'+((r.pauta||[]).length?'\n\nPauta:\n'+r.pauta.map(function(p,i){return (i+1)+'. '+p}).join('\n'):'')+'\n\nMaceió, '+IPT_PDF.extenso(hoje())+'.';
    }
    function salvar(){
      var d={tipo:r.tipo,numero:r.numero,data:r.data,hora_inicio:r.hora_inicio,hora_fim:r.hora_fim||null,local:r.local,link:r.link,pauta:r.pauta,status:r.status,presidente:r.presidente,secretario:r.secretario,oracao_inicial:r.oracao_inicial,oracao_final:r.oracao_final,presentes:r.presentes,ausentes:r.ausentes,ata_anterior:r.ata_anterior,observacoes:r.pagina?('pagina:'+r.pagina):null,atualizado_em:new Date().toISOString()};
      var q=r.id?sb.from('reunioes').update(d).eq('id',r.id).select('id').single():sb.from('reunioes').insert(d).select('id').single();
      return q.then(function(x){if(!ok(x))return false;r.id=x.data.id;
        return sb.from('ata_itens').delete().eq('reuniao_id',r.id).then(function(){var lst=itens.filter(function(i){return i.assunto.trim()}).map(function(i,k){return {reuniao_id:r.id,secao:i.secao,assunto:i.assunto.trim(),texto:i.texto||'',ordem:k}});
          return lst.length?sb.from('ata_itens').insert(lst).then(function(y){return ok(y)}):true})});
    }
    if(r.observacoes&&/^pagina:/.test(r.observacoes))r.pagina=r.observacoes.slice(7);
    if(r.id){sb.from('ata_itens').select('*').eq('reuniao_id',r.id).order('ordem').then(function(x){itens=x.data||[];desenhar();abrirSheet('sh-reuniao')})}
    else{if((r.pauta||[]).length)itens=r.pauta.map(function(p,k){return {secao:'interno',assunto:p,texto:'',ordem:k}});desenhar();abrirSheet('sh-reuniao')}
  }
  function busca(){
    var s=sheet('sh-busca-atas','Buscar nas atas'),c=s.querySelector('.cs-corpo');
    c.innerHTML='<div class="grupo"><label for="bAss">Assunto ou palavra</label><input class="campo" id="bAss" placeholder="Ex.: Santa Ceia, tesouraria, profissão de fé"></div><div class="ld-lista" id="bRes"></div>';
    var t=null;$('bAss').oninput=function(){clearTimeout(t);var q=this.value.trim();t=setTimeout(function(){if(q.length<3){$('bRes').innerHTML='';return}
      sb.from('ata_itens').select('assunto,texto,secao,reuniao_id,reunioes(numero,data)').or('assunto.ilike.%'+q.replace(/[%,()]/g,'')+'%,texto.ilike.%'+q.replace(/[%,()]/g,'')+'%').limit(50).then(function(r){
        $('bRes').innerHTML=(r.data||[]).length?r.data.map(function(i){var rr=i.reunioes||{};return '<div class="cs-item"><b>'+e(i.assunto)+'</b><small>Ata nº '+(rr.numero||'')+' · '+br(rr.data)+'</small><p style="margin-top:6px;font-size:14px">'+e(i.texto||'')+'</p></div>'}).join(''):'<p class="ld-vazio">Nada encontrado.</p>'})},300)};
    abrirSheet('sh-busca-atas');
  }
  function termos(){
    var s=sheet('sh-termos','Termos do livro de atas'),c=s.querySelector('.cs-corpo');
    c.innerHTML='<p class="ld-obs">Conforme o Regulamento para Confecção de Atas: livro de 50 a 100 folhas, aberto e encerrado pelo presidente.</p><div class="cad-2"><div class="grupo"><label for="tLivro">Nº do livro</label><input class="campo" id="tLivro" inputmode="numeric"></div><div class="grupo"><label for="tFolhas">Folhas</label><input class="campo" id="tFolhas" inputmode="numeric" value="100"></div></div><div class="grupo"><label for="tPres">Presidente</label><input class="campo" id="tPres" value="'+e(presidentePadrao())+'"></div><div class="cs-bar"><button class="bt-p" id="tAb">Termo de abertura</button><button class="bt-s" id="tEnc">Termo de encerramento</button></div>';
    $('tAb').onclick=function(){IPT_PDF.termo('abertura',$('tLivro').value,$('tFolhas').value,$('tPres').value,hoje())};
    $('tEnc').onclick=function(){IPT_PDF.termo('encerramento',$('tLivro').value,$('tFolhas').value,$('tPres').value,hoje())};
    abrirSheet('sh-termos');
  }
  function abrirDoc(d){
    var novo=!d;d=d||{tipo:'pedido_presbiterio',titulo:'',destinatario:'Presbitério',assunto:'',texto:'',data:hoje(),status:'rascunho'};
    var s=sheet('sh-doc',novo?'Novo documento':'Documento'),c=s.querySelector('.cs-corpo');
    c.innerHTML='<div class="ld-form"><div class="grupo"><label for="dTipo">Tipo</label><select class="campo" id="dTipo"><option value="pedido_presbiterio">Pedido ao Presbitério</option><option value="relatorio_presbiterio">Relatório ao Presbitério</option><option value="oficio">Ofício</option><option value="outro">Outro</option></select></div>'+
      '<div class="grupo"><label for="dTit">Título</label><input class="campo" id="dTit" value="'+e(d.titulo)+'" placeholder="Ex.: Relatório anual do Conselho 2026"></div>'+
      '<div class="cad-2"><div class="grupo"><label for="dDest">Destinatário</label><input class="campo" id="dDest" value="'+e(d.destinatario||'')+'"></div><div class="grupo"><label for="dData">Data</label><input class="campo cdata" id="dData" inputmode="numeric" maxlength="10" value="'+br(d.data)+'"></div></div>'+
      '<div class="grupo"><label for="dAss">Assunto</label><input class="campo" id="dAss" value="'+e(d.assunto||'')+'"></div>'+
      '<div class="grupo"><label for="dTxt">Texto</label><textarea class="msg" id="dTxt" style="min-height:220px">'+e(d.texto||'')+'</textarea></div>'+
      '<div class="grupo"><label for="dSt">Situação</label><select class="campo" id="dSt"><option value="rascunho">Rascunho</option><option value="enviado">Enviado</option></select></div>'+
      '<div class="cs-bar"><button class="bt-p" id="dSalvar">Salvar</button><button class="bt-s" id="dPdf">PDF</button>'+(novo?'':'<button class="bt-s" id="dApagar" style="color:var(--tijolo)">Apagar</button>')+'</div></div>';
    $('dTipo').value=d.tipo;$('dSt').value=d.status;
    function ler(){d.tipo=$('dTipo').value;d.titulo=$('dTit').value.trim();d.destinatario=$('dDest').value.trim();d.data=iso($('dData').value)||d.data;d.assunto=$('dAss').value.trim();d.texto=$('dTxt').value;d.status=$('dSt').value}
    $('dSalvar').onclick=function(){ler();if(!d.titulo){toast('Escreva um título');return}
      var x={tipo:d.tipo,titulo:d.titulo,destinatario:d.destinatario,data:d.data,assunto:d.assunto,texto:d.texto,status:d.status,atualizado_em:new Date().toISOString()};
      (d.id?sb.from('documentos').update(x).eq('id',d.id):sb.from('documentos').insert(x)).then(function(r){if(ok(r)){toast('Documento salvo');fecharSheet();montarConselho()}})};
    $('dPdf').onclick=function(){ler();IPT_PDF.documento(d,presidentePadrao(),'')};
    if($('dApagar'))$('dApagar').onclick=function(){if(!confirm('Apagar este documento? Não dá para desfazer.'))return;sb.from('documentos').delete().eq('id',d.id).then(function(r){if(ok(r)){fecharSheet();montarConselho()}})};
    abrirSheet('sh-doc');
  }

  // ======================= FINANCEIRO =======================
  var F={mes:(function(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)})(),lanc:[],membros:[]};
  // categorias do relatório estatístico da IPB (Informações Cadastrais e Estatísticas, item IV)
  var CAT={entrada:IPT_PDF.CATS.entrada.map(function(c){return c[0]}),saida:IPT_PDF.CATS.saida.map(function(c){return c[0]})};
  function montarFin(){
    var a=aba('financeiro','Financeiro');if(!a)return;var ok=(window.IPT_PODE||function(){return false})('financeiro');a.bt.hidden=!ok;if(!ok)return;
    a.sec.innerHTML='<div class="cs-bar"><input class="campo" type="month" id="fMes" value="'+F.mes+'" style="max-width:170px"><button class="bt-p" id="fNovo">Lançar</button><button class="bt-s" id="fPdfMes">Relatório do mês</button><button class="bt-s" id="fPdfAno">Relatório do ano</button><button class="bt-s" id="fDemo">Demonstrativo</button></div><div id="fCorpo"></div>';
    $('fMes').onchange=function(){F.mes=this.value;carregarFin()};$('fNovo').onclick=function(){lancar(null)};
    function saldoInicial(ano){return sb.from('relatorios_presbiterio').select('dados').eq('ano',+ano).maybeSingle().then(function(r){var v=r.data&&r.data.dados?r.data.dados.saldo_anterior:null;return v===''||v==null?null:Number(String(v).replace(/\./g,'').replace(',','.'))})}
    $('fPdfMes').onclick=function(){var p=F.mes.split('-'),nm=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'][+p[1]-1]+' de '+p[0];
      saldoInicial(p[0]).then(function(si){if(si==null)return IPT_PDF.financeiro('Relatório financeiro',nm,F.lanc,true,null);
        return sb.from('lancamentos').select('tipo,valor').gte('data',p[0]+'-01-01').lt('data',F.mes+'-01').then(function(r){var s0=si;(r.data||[]).forEach(function(l){s0+=(l.tipo==='entrada'?1:-1)*Number(l.valor)});IPT_PDF.financeiro('Relatório financeiro',nm,F.lanc,true,s0)})})};
    $('fDemo').onclick=demonstrativo;
    $('fPdfAno').onclick=function(){var ano=F.mes.slice(0,4);Promise.all([sb.from('lancamentos').select('*').gte('data',ano+'-01-01').lte('data',ano+'-12-31'),saldoInicial(ano)]).then(function(r){if(ok(r[0]))IPT_PDF.financeiro('Relatório financeiro anual',ano,r[0].data||[],true,r[1])})};
    ((window.IPT_PODE||function(){return false})('rol')?sb.from('membros').select('id,nome').order('nome'):sb.from('membros_nomes').select('id,nome').order('nome')).then(function(r){F.membros=r.data||[]});
    carregarFin();
  }

  // Demonstrativo de movimentação financeira, no modelo que o Conselho já envia
  var INTRO='O Conselho da Primeira Igreja Presbiteriana do Tabuleiro vem, respeitosamente, encaminhar o presente demonstrativo para os devidos fins. Informamos que toda a movimentação descrita abaixo foi executada exclusivamente em nossa conta junto à Cooperativa SICOOB LESTE.\n\nDiante do exposto, colocamo-nos à disposição para eventuais esclarecimentos e agradecemos pela atenção dispensada.';
  function lembrar(k,v){try{if(v===undefined)return localStorage.getItem('ipt_demo_'+k);localStorage.setItem('ipt_demo_'+k,v)}catch(x){return null}}
  function demonstrativo(){
    var s=sheet('sh-demo','Demonstrativo financeiro'),c=s.querySelector('.cs-corpo'),ano=F.mes.slice(0,4);
    c.innerHTML='<div class="ld-form"><p class="ld-obs">Mesmo modelo do demonstrativo que o Conselho já envia: um quadro por mês, com o saldo passando de um mês para o outro.</p>'+
      '<div class="cad-2"><div class="grupo"><label for="dmDe">De</label><input class="campo" type="month" id="dmDe" value="'+ano+'-01"></div><div class="grupo"><label for="dmAte">Até</label><input class="campo" type="month" id="dmAte" value="'+F.mes+'"></div></div>'+
      '<div class="grupo"><label for="dmSaldo">Saldo anterior ao primeiro mês (R$)</label><input class="campo" id="dmSaldo" inputmode="decimal" placeholder="Saldo em conta no fim do mês anterior"></div>'+
      '<div class="grupo"><label for="dmIntro">Texto de apresentação</label><textarea class="msg" id="dmIntro" style="min-height:180px">'+e(lembrar('intro')||INTRO)+'</textarea></div>'+
      '<div id="dmNotas"></div>'+
      '<div class="cad-2"><div class="grupo"><label for="dmPres">Presidente do Conselho</label><input class="campo" id="dmPres" value="'+e(lembrar('pres')||presidentePadrao()||'Pr. Marcos Vinnícius de Souza Amâncio')+'"></div><div class="grupo"><label for="dmSec">Secretário do Conselho</label><input class="campo" id="dmSec" value="'+e(lembrar('sec')||'Presb. Alberto Amâncio da Silva')+'"></div></div>'+
      '<div class="grupo"><label for="dmData">Data do documento</label><input class="campo cdata" id="dmData" inputmode="numeric" maxlength="10" value="'+br(hoje())+'"></div>'+
      '<div class="cs-bar"><button class="bt-p" id="dmPdf">Gerar PDF</button></div></div>';
    function meses(){var a=$('dmDe').value,b=$('dmAte').value,l=[];if(!a||!b||a>b)return l;var y=+a.slice(0,4),m=+a.slice(5);while(y*100+m<=+b.slice(0,4)*100+ +b.slice(5)){l.push({ano:y,mes:m});m++;if(m>12){m=1;y++}if(l.length>36)break}return l}
    var NM=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
    function notas(){var ms=meses();$('dmNotas').innerHTML=ms.length?'<div class="grupo"><label>Observação de algum mês (opcional, sai com asterisco)</label>'+ms.map(function(m){return '<input class="campo" data-n="'+m.ano+'-'+m.mes+'" placeholder="'+NM[m.mes-1]+' de '+m.ano+'" style="margin-top:6px">'}).join('')+'</div>':''}
    function saldoSugerido(){var a=$('dmDe').value;if(!a)return;var y=a.slice(0,4);
      sb.from('relatorios_presbiterio').select('dados').eq('ano',+y).maybeSingle().then(function(r){var v=r.data&&r.data.dados?r.data.dados.saldo_anterior:null;
        var guard=lembrar('saldo_'+a);if(guard){$('dmSaldo').value=guard;return}
        if(v==null||v==='')return;var si=Number(String(v).replace(/\./g,'').replace(',','.'));
        sb.from('lancamentos').select('tipo,valor').gte('data',y+'-01-01').lt('data',a+'-01').then(function(x){(x.data||[]).forEach(function(l){si+=(l.tipo==='entrada'?1:-1)*Number(l.valor)});$('dmSaldo').value=si.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})})})}
    $('dmDe').onchange=function(){notas();saldoSugerido()};$('dmAte').onchange=notas;notas();saldoSugerido();
    $('dmPdf').onclick=function(){
      var ms=meses();if(!ms.length){toast('Confira o período');return}
      var sv=$('dmSaldo').value.trim(),si=sv?Number(sv.replace(/\./g,'').replace(',','.')):NaN;if(isNaN(si)){toast('Informe o saldo anterior ao primeiro mês');return}
      var dt=iso($('dmData').value);if(!dt){toast('Confira a data do documento');return}
      lembrar('intro',$('dmIntro').value);lembrar('pres',$('dmPres').value.trim());lembrar('sec',$('dmSec').value.trim());lembrar('saldo_'+$('dmDe').value,sv);
      var ini=ms[0].ano+'-'+('0'+ms[0].mes).slice(-2)+'-01',u=ms[ms.length-1],fim=u.ano+'-'+('0'+u.mes).slice(-2)+'-'+new Date(u.ano,u.mes,0).getDate();
      sb.from('lancamentos').select('data,tipo,categoria,valor').gte('data',ini).lte('data',fim).then(function(r){if(!ok(r,'Não conseguimos carregar os lançamentos.'))return;
        var saldo=si;ms.forEach(function(m){var k=m.ano+'-'+('0'+m.mes).slice(-2);m.lancs=(r.data||[]).filter(function(l){return String(l.data).slice(0,7)===k});m.saldoAnt=saldo;
          m.lancs.forEach(function(l){saldo+=(l.tipo==='entrada'?1:-1)*Number(l.valor)});var n=c.querySelector('[data-n="'+m.ano+'-'+m.mes+'"]');m.nota=n&&n.value.trim()||''});
        IPT_PDF.demonstrativo(ms,{intro:$('dmIntro').value,presidente:$('dmPres').value.trim(),secretario:$('dmSec').value.trim(),data:dt,local:'Maceió-AL'})})};
    abrirSheet('sh-demo');
  }

  function carregarFin(){
    var p=F.mes.split('-'),fim=new Date(+p[0],+p[1],0).getDate();
    sb.from('lancamentos').select('*').gte('data',F.mes+'-01').lte('data',F.mes+'-'+fim).order('data',{ascending:false}).then(function(r){if(!ok(r,'Não conseguimos carregar o financeiro.'))return;F.lanc=r.data||[];desenharFin()});
  }
  function desenharFin(){
    var c=$('fCorpo');if(!c)return;
    var ent=F.lanc.filter(function(l){return l.tipo==='entrada'}).reduce(function(s,l){return s+Number(l.valor)},0),sai=F.lanc.filter(function(l){return l.tipo==='saida'}).reduce(function(s,l){return s+Number(l.valor)},0);
    var obra=F.lanc.filter(function(l){return /obra|reforma/i.test(l.categoria)}).reduce(function(s,l){return s+(l.tipo==='entrada'?1:-1)*Number(l.valor)},0);
    c.innerHTML='<div class="fin-res"><div><small>Entradas</small><b>'+brl(ent)+'</b></div><div><small>Saídas</small><b>'+brl(sai)+'</b></div><div><small>Saldo do mês</small><b>'+brl(ent-sai)+'</b></div></div>'+
      '<p class="ld-obs">Obra no mês (entradas menos saídas): <b>'+brl(obra)+'</b></p>'+
      (F.lanc.length?F.lanc.map(function(l,i){return '<button class="fin-l" data-i="'+i+'" style="width:100%;text-align:left"><span><b class="'+(l.tipo==='entrada'?'ent':'sai')+'">'+e(l.categoria)+'</b><small>'+br(l.data)+(l.contribuinte?' · '+e(l.contribuinte):'')+(l.descricao?' · '+e(l.descricao):'')+'</small></span><b class="'+(l.tipo==='entrada'?'ent':'sai')+'">'+(l.tipo==='saida'?'− ':'')+brl(l.valor)+'</b></button>'}).join(''):'<p class="ld-vazio">Nenhum lançamento neste mês.</p>');
    c.querySelectorAll('.fin-l').forEach(function(b){b.onclick=function(){lancar(F.lanc[+b.dataset.i])}});
  }
  function lancar(l){
    var novo=!l;l=l||{tipo:'entrada',data:hoje(),categoria:'Dízimos',valor:'',forma:'Pix'};if(CAT[l.tipo].indexOf(l.categoria)<0&&l.categoria)CAT[l.tipo]=CAT[l.tipo].concat([l.categoria]);
    var s=sheet('sh-lanc',novo?'Novo lançamento':'Lançamento'),c=s.querySelector('.cs-corpo');
    function opcoes(){return CAT[l.tipo].map(function(k){return '<option'+(k===l.categoria?' selected':'')+'>'+k+'</option>'}).join('')}
    c.innerHTML='<div class="ld-form"><div class="ld-seg" id="lTipo"><button type="button" data-v="entrada">Entrada</button><button type="button" data-v="saida">Saída</button></div>'+
      '<div class="cad-2"><div class="grupo"><label for="lData">Data</label><input class="campo cdata" id="lData" inputmode="numeric" maxlength="10" value="'+br(l.data)+'"></div><div class="grupo"><label for="lValor">Valor (R$)</label><input class="campo" id="lValor" inputmode="decimal" placeholder="0,00" value="'+(l.valor?String(l.valor).replace('.',','):'')+'"></div></div>'+
      '<div class="grupo"><label for="lCat">Categoria</label><select class="campo" id="lCat">'+opcoes()+'</select></div>'+
      '<div class="grupo" id="lContG"><label for="lCont">Contribuinte</label><input class="campo" id="lCont" list="lMembros" value="'+e(l.contribuinte||'')+'" placeholder="Nome do membro (opcional em ofertas)"><datalist id="lMembros">'+F.membros.map(function(m){return '<option value="'+e(m.nome)+'">'}).join('')+'</datalist></div>'+
      '<div class="grupo"><label for="lDesc">Descrição</label><input class="campo" id="lDesc" value="'+e(l.descricao||'')+'" placeholder="Ex.: culto de domingo à noite, conta de dezembro"></div>'+
      '<div class="grupo"><label for="lForma">Forma</label><select class="campo" id="lForma">'+['Pix','Dinheiro','Transferência','Cartão','Boleto'].map(function(k){return '<option'+(k===l.forma?' selected':'')+'>'+k+'</option>'}).join('')+'</select></div>'+
      '<div class="cs-bar"><button class="bt-p" id="lSalvar">Salvar</button>'+(novo?'':'<button class="bt-s" id="lApagar" style="color:var(--tijolo)">Apagar</button>')+'</div></div>';
    function seg(){c.querySelectorAll('#lTipo button').forEach(function(b){b.classList.toggle('on',b.dataset.v===l.tipo)});$('lContG').hidden=l.tipo!=='entrada'}
    c.querySelectorAll('#lTipo button').forEach(function(b){b.onclick=function(){l.tipo=b.dataset.v;l.categoria=CAT[l.tipo][0];$('lCat').innerHTML=opcoes();seg()}});seg();
    $('lSalvar').onclick=function(){
      var v=parseFloat($('lValor').value.replace(/\./g,'').replace(',','.'));if(!(v>0)){toast('Confira o valor');return}
      var dt=iso($('lData').value);if(!dt){toast('Confira a data');return}
      var nome=$('lCont').value.trim(),m=F.membros.filter(function(x){return x.nome===nome})[0];
      var d={tipo:l.tipo,data:dt,categoria:$('lCat').value,valor:v,descricao:$('lDesc').value.trim()||null,forma:$('lForma').value,contribuinte:l.tipo==='entrada'?(nome||null):null,membro_id:l.tipo==='entrada'&&m?m.id:null};
      (l.id?sb.from('lancamentos').update(d).eq('id',l.id):sb.from('lancamentos').insert(d)).then(function(r){if(ok(r)){toast('Lançamento salvo');fecharSheet();carregarFin()}})};
    if($('lApagar'))$('lApagar').onclick=function(){if(!confirm('Apagar este lançamento? Não dá para desfazer.'))return;sb.from('lancamentos').delete().eq('id',l.id).then(function(r){if(ok(r)){fecharSheet();carregarFin()}})};
    abrirSheet('sh-lanc');
  }

  // ======================= ROL EM PDF =======================
  function botoesRol(){
    var sec=$('ld-rol');if(!sec||$('rolPdf'))return;
    var d=document.createElement('div');d.className='cs-bar';d.id='rolPdf';
    d.innerHTML='<button class="bt-s" id="rolPdfC">Baixar rol completo (PDF)</button><button class="bt-s" id="rolPdfL">Lista de contatos (PDF)</button>';
    sec.insertBefore(d,sec.firstChild);
    $('rolPdfC').onclick=function(){if(!(window.IPT_PODE||function(){return false})('rol'))return;if(confirm('O PDF do rol é restrito ao Conselho. Cada página vai sair marcada com o seu nome e a data, e o download fica registrado. Continuar?'))IPT_PDF.rol(LD.pessoas,true)};
    $('rolPdfL').onclick=function(){if(!(window.IPT_PODE||function(){return false})('rol'))return;IPT_PDF.rol(LD.pessoas,false)};
  }

  // ======================= ao abrir o Painel =======================
  function aoAbrir(){
    var p=papel();if(!p)return;
    montarConselho();montarFin();if((window.IPT_PODE||function(){return false})('rol'))botoesRol();
    if(window.IPT_TEM&&IPT_TEM('tesoureiro')&&!IPT_TEM('diacono','presbitero','pastor','admin')){document.querySelectorAll('.ld-abas button').forEach(function(b){b.hidden=b.dataset.ld!=='financeiro'});ldAba('financeiro');
      var st=document.querySelector('#v-lider .ld-resumo');if(st)st.hidden=true;var tg=document.querySelector('#v-lider .ld-tag');if(tg)tg.textContent='Acesso restrito · Tesouraria'}
  }
  var vl=$('v-lider');
  if(vl)new MutationObserver(function(){if(!vl.hidden)setTimeout(aoAbrir,50)}).observe(vl,{attributes:true,attributeFilter:['hidden']});
})();
