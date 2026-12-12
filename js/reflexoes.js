/* Reflexões: textos de irmãos da IPT (Mural › Reflexões)
   - qualquer membro envia para revisão; pastor e presbíteros publicam direto
   - a liderança revisa, edita, publica ou devolve (Painel › Reflexões)
   Atividades do fim de semana: PDFs para as famílias baixarem (Início e Culto em família). */
(function(){
  var sb=window.IPT_DB;
  var $=function(id){return document.getElementById(id)};
  function e(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function perfil(){return (window.IPT_AUTH||{}).perfil||null}
  function papel(){var p=perfil();return p&&p.papel}
  function eConselho(){return (window.IPT_TEM||function(){return false})('presbitero','pastor','admin')}
  function cargo(){var t=(window.IPT_TEM||function(){return false});return t('pastor')?'Pr.':t('presbitero')?'Presb.':t('diacono')?'Diác.':null}
  function cont(k){return (window.IPT_CONTEUDO||{})[k]||null}
  var MES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
  function dataBr(iso){if(!iso)return '';var d=new Date(iso);return d.getDate()+' '+MES[d.getMonth()]+(d.getFullYear()!==new Date().getFullYear()?' '+d.getFullYear():'')}
  function paragrafos(t){return String(t||'').split(/\n\s*\n|\n/).map(function(p){return p.trim()}).filter(Boolean).map(function(p){return '<p>'+e(p)+'</p>'}).join('')}
  function resumo(t,n){t=String(t||'').replace(/\s+/g,' ').trim();return t.length>n?t.slice(0,n).replace(/\s\S*$/,'')+'…':t}
  function assinatura(r){return (r.autor_cargo?r.autor_cargo+' ':'')+r.autor_nome}

  var css=document.createElement('style');
  css.textContent=
    '.mu-abas.mu4{grid-template-columns:repeat(4,minmax(0,1fr))}.mu-abas.mu4 button{font-size:13px;padding:0 2px;min-height:44px;height:auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
    '.rf-convite{margin:18px 0 8px;padding:14px 16px;border:1.5px dashed #C9D5CD;border-radius:18px;text-align:center}.rf-convite b{display:block;color:var(--v3);font-size:15px}.rf-convite span{display:block;color:var(--t2);font-size:13.5px;line-height:1.45;margin-top:2px}.rf-link{margin-top:8px;color:var(--v2);font-weight:700;font-size:14.5px;min-height:40px}'+
    '.rf-c{display:block;width:100%;text-align:left;background:#fff;border-radius:18px;padding:14px 16px;margin-top:10px;box-shadow:var(--sombra)}'+
    '.rf-c small{display:block;font-size:11.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--v2);margin-bottom:4px}'+
    '.rf-c b{display:block;font-family:var(--t-marca);font-size:17px;color:var(--v3);line-height:1.25}'+
    '.rf-c p{margin:6px 0 0;color:var(--t2);font-size:14px;line-height:1.45}.rf-c .por{display:block;margin-top:8px;font-size:12.5px;color:var(--t2)}'+
    '.rf-st{display:inline-block;font-size:11px;font-weight:700;border-radius:999px;padding:2px 9px;margin-left:6px;vertical-align:middle;background:#E4ECE2;color:var(--v2)}.rf-st.dev{background:rgba(181,101,63,.14);color:var(--tijolo,#B5653F)}'+
    '.rf-ler h3{font-family:var(--t-marca);font-size:23px;line-height:1.2;color:var(--v3);margin:4px 0 4px}.rf-ler .rf-ref{font-family:Lora,Georgia,serif;font-style:italic;color:var(--v2);font-size:15px}.rf-ler .rf-por{color:var(--t2);font-size:13.5px;margin:6px 0 14px}'+
    '.rf-ler .rf-txt p{font-size:16.5px;line-height:1.65;margin:0 0 12px;color:var(--v3)}'+
    '.rf-aviso{background:var(--papel,#F4EFE6);border-radius:14px;padding:10px 12px;font-size:13.5px;color:var(--t2);margin-bottom:10px}.rf-aviso b{color:var(--v3)}'+
    '.rf-txtarea{min-height:240px!important;line-height:1.55}'+
    '.rf-meus h4{font-family:var(--t-marca);color:var(--v3);font-size:15px;margin:18px 0 0}'+
    '.atv-c{display:flex;align-items:center;gap:14px;width:100%;text-align:left;margin-top:10px;padding:14px 16px;border-radius:22px;background:var(--v3,#1B3528);color:#fff;box-shadow:var(--sombra)}'+
    '.atv-c .ic{flex:none;width:48px;height:48px;border-radius:16px;background:rgba(96,198,146,.18);color:#60C692;display:grid;place-items:center}.atv-c .ic svg{width:24px;height:24px}'+
    '.atv-c small{display:block;font-size:11.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#60C692}.atv-c b{display:block;font-size:16px}.atv-c span.s{display:block;font-size:13px;opacity:.85}.atv-c .ir{margin-left:auto;opacity:.8}.atv-c .ir svg{width:20px;height:20px}'+
    '.atv-d{display:flex;align-items:center;gap:12px;background:#fff;border-radius:16px;padding:12px 14px;margin-top:8px;box-shadow:var(--sombra);color:var(--v3);text-decoration:none}'+
    '.atv-d .pdf{flex:none;width:44px;height:52px;border-radius:8px;background:#F4EFE6;color:var(--tijolo,#B5653F);display:grid;place-items:center;font-size:11px;font-weight:800}.atv-d b{display:block}.atv-d small{color:var(--t2);font-size:12.5px}.atv-d .bx{margin-left:auto;width:40px;height:40px;border-radius:50%;background:var(--v2);color:#fff;display:grid;place-items:center;flex:none}';
  document.head.appendChild(css);

  function sheet(id,titulo){
    var s=$(id);if(s)return s;
    s=document.createElement('div');s.className='sheet';s.id=id;s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');
    s.innerHTML='<div class="alca"></div>'+(titulo?'<h2>'+e(titulo)+'</h2>':'')+'<div class="cs-corpo"></div>';
    document.body.appendChild(s);return s;
  }

  // ======================= REFLEXÕES =======================
  var R={lista:[],meus:[],carregado:false};
  var abas=document.querySelector('.mu-abas'),av=$('mu-avisos');
  if(abas&&av){
    var bt=document.createElement('button');bt.dataset.mu='reflexoes';bt.textContent='Reflexões';bt.onclick=function(){muAba('reflexoes')};abas.appendChild(bt);
    abas.classList.remove('mu3');abas.classList.add('mu4');
    var bp=abas.querySelector('[data-mu=prog]');if(bp)bp.textContent='Fotos';
    var sec=document.createElement('section');sec.className='mu-painel';sec.id='mu-reflexoes';sec.hidden=true;
    sec.innerHTML='<div id="rfLista"><p class="ld-vazio">Carregando…</p></div><div class="rf-meus" id="rfMeus"></div>'+
      '<div class="rf-convite"><b>Quer compartilhar uma reflexão?</b><span>Envie seu texto. O pastor lê, dá um retorno e, depois de revisado, ele aparece aqui.</span><button type="button" class="rf-link" id="rfEscrever">Enviar minha reflexão ›</button></div>';
    var ult=document.querySelector('.mu-painel:last-of-type');(ult||av).insertAdjacentElement('afterend',sec);
    $('rfEscrever').onclick=function(){window.exigirLogin?exigirLogin(function(){abrirForm()}):abrirForm()};
    var mu0=window.muAba;window.muAba=function(a){mu0.apply(this,arguments);if(a==='reflexoes')carregar()};
  }
  function carregar(){
    if(!sb){desenharLista();return Promise.resolve()}
    var uid=(window.IPT_AUTH||{}).uid;
    return Promise.all([
      sb.from('reflexoes').select('*').eq('status','publicada').order('publicado_em',{ascending:false}).limit(60),
      uid?sb.from('reflexoes').select('*').eq('autor',uid).neq('status','publicada').order('criado_em',{ascending:false}):Promise.resolve({data:[]})
    ]).then(function(r){R.lista=r[0].data||[];R.meus=r[1].data||[];R.carregado=true;desenharLista()}).catch(function(){R.carregado=true;desenharLista()});
  }
  function cartao(r,meu){
    var st=meu?(r.status==='devolvida'?'<span class="rf-st dev">Devolvida</span>':'<span class="rf-st">Em revisão</span>'):'';
    return '<button class="rf-c" data-id="'+e(r.id)+'"'+(meu?' data-meu="1"':'')+'>'+(r.referencia?'<small>'+e(r.referencia)+'</small>':'')+'<b>'+e(r.titulo)+st+'</b><p>'+e(resumo(r.texto,150))+'</p><span class="por">'+e(assinatura(r))+(r.publicado_em?' · '+dataBr(r.publicado_em):'')+'</span></button>'
  }
  function desenharLista(){
    var b=$('rfLista');if(!b)return;
    b.innerHTML=R.lista.length?R.lista.map(function(r){return cartao(r)}).join(''):'<p class="ld-vazio">'+(R.carregado?'Em breve, textos e reflexões de irmãos da IPT, à luz da Palavra.':'Carregando…')+'</p>';
    b.querySelectorAll('.rf-c').forEach(function(c){c.onclick=function(){abrir(c.dataset.id)}});
    var m=$('rfMeus');if(m){m.innerHTML=R.meus.length?'<h4>Meus textos enviados</h4>'+R.meus.map(function(r){return cartao(r,true)}).join(''):'';
      m.querySelectorAll('.rf-c').forEach(function(c){c.onclick=function(){var r=R.meus.filter(function(x){return x.id===c.dataset.id})[0];if(r)abrirForm(r)}})}
  }
  function abrir(id){
    var r=R.lista.filter(function(x){return x.id===id})[0];
    var go=function(r){if(!r){toast('Reflexão não encontrada');return}
      var s=sheet('sh-reflexao'),c=s.querySelector('.cs-corpo');
      c.innerHTML='<div class="rf-ler">'+(r.referencia?'<div class="rf-ref">'+e(r.referencia)+'</div>':'')+'<h3>'+e(r.titulo)+'</h3><div class="rf-por">'+e(assinatura(r))+(r.publicado_em?' · '+dataBr(r.publicado_em):'')+'</div><div class="rf-txt">'+paragrafos(r.texto)+'</div></div>'+
        '<button class="bt-s" id="rfComp" style="width:100%;margin-top:6px">Compartilhar</button>';
      $('rfComp').onclick=function(){var url=location.origin+location.pathname+'#reflexao/'+r.id,t=r.titulo+' · '+assinatura(r);
        IPT_PARTILHAR(r.titulo,'“'+r.titulo+'”'+(r.referencia?' · '+r.referencia:'')+'\nReflexão de '+assinatura(r),url,'Link copiado',{tipo:'papel',rotulo:'Reflexão',texto:r.titulo,ref:r.referencia||'',trecho:String(r.texto||'').replace(/\s+/g,' ').slice(0,220),sub:assinatura(r)})};
      if(window.IPT_LINK)IPT_LINK.marcar('reflexao/'+r.id,r.titulo,'sh-reflexao');
      if(window.IPT_METRICA)IPT_METRICA('leitura','reflexão',{titulo:r.titulo});
      abrirSheet('sh-reflexao')};
    if(r||!sb)return go(r);
    sb.from('reflexoes').select('*').eq('id',id).maybeSingle().then(function(x){go(x.data)});
  }
  function abrirForm(r){
    r=r||{};var dir=eConselho()&&!r.id,s=sheet('sh-refl-nova','Escrever uma reflexão'),c=s.querySelector('.cs-corpo');
    var nome=(perfil()&&perfil().nome)||'';
    c.innerHTML='<div class="ld-form">'+
      (r.status==='devolvida'&&r.nota_revisao?'<div class="rf-aviso"><b>Nota da revisão:</b> '+e(r.nota_revisao)+'</div>':'')+
      '<div class="rf-aviso">'+(dir?'<b>Você publica direto.</b> Como pastor ou presbítero, seu texto aparece no Mural assim que você publicar.':'<b>Seu texto passa por revisão.</b> O pastor lê, dá um retorno e, depois de revisado, publica no Mural. Você acompanha aqui mesmo.')+'</div>'+
      '<div class="grupo"><label for="rfT">Título</label><input class="campo" id="rfT" maxlength="140" value="'+e(r.titulo||'')+'"></div>'+
      '<div class="grupo"><label for="rfR">Texto bíblico (opcional)</label><input class="campo" id="rfR" maxlength="80" placeholder="Ex.: Salmo 23.1-3" value="'+e(r.referencia||'')+'"></div>'+
      '<div class="grupo"><label for="rfX">Sua reflexão</label><textarea class="msg rf-txtarea" id="rfX" placeholder="Escreva com calma. Cite os versículos na NAA.">'+e(r.texto||'')+'</textarea></div>'+
      '<button class="bt-p" id="rfEnviar" style="width:100%">'+(dir?'Publicar':r.id?'Enviar de novo para revisão':'Enviar para revisão')+'</button>'+
      (r.id?'<button class="bt-s" id="rfApagar" style="width:100%;margin-top:8px">Apagar este texto</button>':'')+'</div>';
    $('rfEnviar').onclick=function(){
      var t=$('rfT').value.trim(),ref=$('rfR').value.trim(),x=$('rfX').value.trim();
      if(t.length<3){toast('Escreva um título');return}if(x.length<20){toast('O texto está muito curto');return}
      if(!sb){toast('Sem conexão com o banco');return}
      var v={titulo:t,referencia:ref||null,texto:x,status:dir?'publicada':'pendente'},q;
      if(r.id)q=sb.from('reflexoes').update(v).eq('id',r.id);
      else{v.autor_nome=nome||'Irmão da IPT';v.autor_cargo=cargo();if(v.autor_cargo==='Diác.'&&!eConselho()){}q=sb.from('reflexoes').insert(v)}
      this.disabled=true;var bt=this;
      q.then(function(res){bt.disabled=false;if(res.error){console.error(res.error);toast('Não conseguimos enviar. Tente de novo.');return}
        fecharSheet();toast(dir?'Reflexão publicada':'Recebemos seu texto. Ele vai para a revisão do pastor e dos presbíteros.');carregar();if(window.IPT_REFL_LIDER)IPT_REFL_LIDER()})};
    if($('rfApagar'))$('rfApagar').onclick=function(){if(!confirm('Apagar este texto?'))return;sb.from('reflexoes').delete().eq('id',r.id).then(function(){fecharSheet();toast('Texto apagado');carregar()})};
    abrirSheet('sh-refl-nova');
  }
  window.IPT_REFLEXOES={carregar:carregar,abrir:abrir,escrever:function(){$('rfEscrever')&&$('rfEscrever').click()}};

  // ---------- Painel da liderança › Reflexões ----------
  function abaLider(){
    var ab=document.querySelector('.ld-abas');if(!ab)return null;
    var b=ab.querySelector('[data-ld="reflexoes"]'),s=$('ld-reflexoes');
    if(!b){b=document.createElement('button');b.dataset.ld='reflexoes';b.textContent='Reflexões';b.onclick=function(){ldAba('reflexoes');lider()};
      var ac=ab.querySelector('[data-ld="acessos"]');ac?ab.insertBefore(b,ac):ab.appendChild(b)}
    if(!s){s=document.createElement('section');s.className='ld-painel';s.id='ld-reflexoes';s.hidden=true;var ref=$('ld-avisos')||document.querySelector('.ld-painel:last-of-type');ref.insertAdjacentElement('afterend',s)}
    return {bt:b,sec:s};
  }
  var LR={pend:[],pub:[]};
  function lider(){
    var a=abaLider();if(!a)return;var ok=(window.IPT_PODE||function(){return false})('reflexoes');a.bt.hidden=!ok;if(!ok||!sb)return;
    Promise.all([sb.from('reflexoes').select('*').eq('status','pendente').order('criado_em'),sb.from('reflexoes').select('*').eq('status','publicada').order('publicado_em',{ascending:false}).limit(30)]).then(function(r){
      LR.pend=r[0].data||[];LR.pub=r[1].data||[];
      a.bt.textContent='Reflexões'+(LR.pend.length?' ('+LR.pend.length+')':'');
      a.sec.innerHTML='<div class="cs-bar"><button class="bt-p" id="lrNova">Escrever e publicar</button></div>'+
        '<h3 class="ld-h">Para revisar</h3>'+(LR.pend.length?LR.pend.map(function(x){return cartaoL(x)}).join(''):'<p class="ld-vazio">Nenhum texto esperando revisão.</p>')+
        '<h3 class="ld-h" style="margin-top:16px">Publicadas</h3>'+(LR.pub.length?LR.pub.map(function(x){return cartaoL(x)}).join(''):'<p class="ld-vazio">Nenhuma ainda.</p>');
      $('lrNova').onclick=function(){abrirForm()};
      a.sec.querySelectorAll('.rf-c').forEach(function(c){c.onclick=function(){var x=LR.pend.concat(LR.pub).filter(function(y){return y.id===c.dataset.id})[0];if(x)revisar(x)}});
    });
  }
  window.IPT_REFL_LIDER=lider;
  function cartaoL(r){return '<button class="rf-c" data-id="'+e(r.id)+'">'+(r.referencia?'<small>'+e(r.referencia)+'</small>':'')+'<b>'+e(r.titulo)+'</b><p>'+e(resumo(r.texto,120))+'</p><span class="por">'+e(assinatura(r))+' · '+(r.status==='publicada'?'publicada em '+dataBr(r.publicado_em):'enviada em '+dataBr(r.criado_em))+'</span></button>'}
  function revisar(r){
    var s=sheet('sh-refl-rev','Revisar reflexão'),c=s.querySelector('.cs-corpo'),pub=r.status==='publicada';
    var eu=(cargo()?cargo()+' ':'')+((perfil()&&perfil().nome)||'');
    c.innerHTML='<div class="ld-form"><div class="rf-aviso">Enviada por <b>'+e(assinatura(r))+'</b> em '+dataBr(r.criado_em)+'. Você pode ajustar o texto antes de publicar.</div>'+
      '<div class="grupo"><label for="rvT">Título</label><input class="campo" id="rvT" maxlength="140" value="'+e(r.titulo)+'"></div>'+
      '<div class="grupo"><label for="rvR">Texto bíblico</label><input class="campo" id="rvR" maxlength="80" value="'+e(r.referencia||'')+'"></div>'+
      '<div class="grupo"><label for="rvX">Texto</label><textarea class="msg rf-txtarea" id="rvX">'+e(r.texto)+'</textarea></div>'+
      '<div class="grupo"><label for="rvN">Nota para o autor (se for devolver)</label><textarea class="msg" id="rvN" placeholder="O que precisa ajustar">'+e(r.nota_revisao||'')+'</textarea></div>'+
      '<button class="bt-p" id="rvPub" style="width:100%">'+(pub?'Salvar alterações':'Publicar')+'</button>'+
      '<div style="display:flex;gap:8px;margin-top:8px">'+(pub?'<button class="bt-s" id="rvTirar" style="flex:1">Tirar do Mural</button>':'<button class="bt-s" id="rvDev" style="flex:1">Devolver ao autor</button>')+'<button class="bt-s" id="rvApagar" style="flex:1">Apagar</button></div></div>';
    function campos(){return {titulo:$('rvT').value.trim(),referencia:$('rvR').value.trim()||null,texto:$('rvX').value.trim()}}
    function salvar(v,msg){v.revisado_por=eu;sb.from('reflexoes').update(v).eq('id',r.id).then(function(x){if(x.error){console.error(x.error);toast('Não conseguimos salvar');return}fecharSheet();toast(msg);lider();carregar()})}
    $('rvPub').onclick=function(){var v=campos();v.status='publicada';salvar(v,pub?'Alterações salvas':'Reflexão publicada')};
    if($('rvDev'))$('rvDev').onclick=function(){var n=$('rvN').value.trim();if(!n){toast('Escreva uma nota para o autor');return}var v=campos();v.status='devolvida';v.nota_revisao=n;salvar(v,'Devolvida ao autor')};
    if($('rvTirar'))$('rvTirar').onclick=function(){var v=campos();v.status='pendente';salvar(v,'Tirada do Mural. Ela volta para a revisão.')};
    $('rvApagar').onclick=function(){if(!confirm('Apagar este texto de vez?'))return;sb.from('reflexoes').delete().eq('id',r.id).then(function(){fecharSheet();toast('Apagado');lider();carregar()})};
    abrirSheet('sh-refl-rev');
  }
  var vl=$('v-lider');
  if(vl)new MutationObserver(function(){if(!vl.hidden)setTimeout(lider,80)}).observe(vl,{attributes:true,attributeFilter:['hidden']});

  // ======================= ATIVIDADES DO FIM DE SEMANA =======================
  // conteudo 'atividades' = {lista:[{domingo:'2026-12-13',ref,titulo,pais,arquivos:[{rotulo,sub,url}]}]} (editado na engrenagem)
  function semanas(){var a=cont('atividades');return (a&&a.lista)||[]}
  function valida(a){if(!a||!a.domingo)return false;var d=new Date(a.domingo+'T23:59:59');var ini=new Date(d.getTime()-6*864e5);ini.setHours(0,0,0,0);var h=new Date();return h>=ini&&h<=d}
  function atv(){var l=semanas().filter(function(x){return x.arquivos&&x.arquivos.length});return l.filter(valida)[0]||null}
  window.IPT_ATV_SEMANA=atv;
  function domBr(a){if(!a.domingo)return '';var d=new Date(a.domingo+'T12:00:00');return 'domingo, '+d.getDate()+' de '+['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'][d.getMonth()]}
  var IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M12 18v-6M9 15l3 3 3-3"/></svg>';
  function cartaoAtv(){var a=atv();if(!a)return '';return '<span class="ic">'+IC+'</span><div><small>Para o fim de semana</small><b>Atividades para as crianças</b><span class="s">'+e(a.ref)+' · '+e(a.titulo)+'</span></div><span class="ir"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg></span>'}
  // Interno: aparece na Minha área para líderes (departamento infantil, diáconos, presbíteros, pastor, admin)
  function proximas(){var h=new Date();h.setHours(0,0,0,0);var hi=h.getFullYear()+'-'+('0'+(h.getMonth()+1)).slice(-2)+'-'+('0'+h.getDate()).slice(-2);
    return semanas().filter(function(x){return x.domingo&&x.domingo>=hi}).sort(function(a,b){return a.domingo<b.domingo?-1:1}).slice(0,3)}
  function podeVer(){return (window.IPT_NIVEL?IPT_NIVEL():0)>=2||!!(window.IPT_TEM&&IPT_TEM('dep_infantil'))}
  function ddmm(iso){var d=new Date(iso+'T12:00:00');return ('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)}
  function montarAtv(){
    var sh=$('sh-perfil');if(!sh)return;
    var it=$('atvItem');
    if(!it){var ref=sh.querySelector('.mu-item:last-of-type')||sh.querySelector('.ov-nota');if(!ref)return;
      it=document.createElement('button');it.className='mu-item';it.id='atvItem';it.onclick=function(){fecharSheet();setTimeout(abrirAtv,380)};ref.insertAdjacentElement('afterend',it)}
    var p=proximas()[0],falta=p&&!(p.arquivos&&p.arquivos.length);
    it.hidden=!podeVer();
    it.innerHTML='<span class="ic">'+IC+'</span><div><small>Liderança · departamento infantil</small><b>Atividades para imprimir</b><span>'+(p?(falta?'Domingo '+ddmm(p.domingo)+': arquivo ainda não enviado':'Imprimir para domingo '+ddmm(p.domingo)):'Nenhuma semana cadastrada')+'</span></div>';
  }
  function abrirAtv(){
    var l=proximas(),s=sheet('sh-atividades','Atividades para imprimir'),c=s.querySelector('.cs-corpo');
    c.innerHTML='<p style="margin:0 0 6px;color:var(--t2);font-size:14.5px;line-height:1.5">Material das crianças para imprimir e distribuir na igreja. Só a liderança vê esta área. Os arquivos são enviados pela engrenagem › Atividades das crianças.</p>'+
      (l.length?l.map(function(a,i){return '<h3 style="font-family:var(--t-marca);font-size:17px;color:var(--v3);margin:16px 0 2px">'+(i===0?'Este domingo, '+e(domBr(a).replace(/^domingo, /,'')):e(domBr(a)))+'</h3><p style="margin:0;color:var(--v2);font-weight:700;font-size:14px">'+e([a.ref,a.titulo].filter(Boolean).join(' · '))+'</p>'+
        ((a.arquivos&&a.arquivos.length)?a.arquivos.map(function(f){var ext=/\.pdf(\?|$)/i.test(f.url)?'PDF':'IMG';return '<a class="atv-d" href="'+e(f.url)+'" target="_blank" rel="noopener" data-r="'+e(f.rotulo)+'"><span class="pdf">'+ext+'</span><span><b>'+e(f.rotulo)+'</b><small>'+e(f.sub||'')+'</small></span><span class="bx"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg></span></a>'}).join(''):'<p class="ld-vazio" style="margin-top:8px">Arquivo ainda não enviado.</p>')}).join(''):'<p class="ld-vazio">Nenhuma semana cadastrada.</p>');
    abrirSheet('sh-atividades');
  }
  window.IPT_ATIVIDADES={montar:montarAtv,abrir:abrirAtv};
  montarAtv();setTimeout(montarAtv,1500);var ab0=window.abrirSheet;window.abrirSheet=function(id){ab0.apply(this,arguments);if(id==='sh-perfil')setTimeout(montarAtv,50)};

  function reg(){if(!window.IPT_LINK)return;
    IPT_LINK.registrar('reflexao',function(p){mostrar('mural');muAba('reflexoes');abrir(p[0])});
    IPT_LINK.registrar('reflexoes',function(){mostrar('mural');muAba('reflexoes')});
    IPT_LINK.registrar('atividades',function(){if(podeVer())abrirAtv()})}
  if(window.IPT_LINK)reg();else document.addEventListener('DOMContentLoaded',reg);
})();
