/* Meu cadastro: campos obrigatórios (com * e em vermelho quando faltam), ajuda nos termos,
   trabalho e áreas para servir, e recorte da foto do rosto dentro do círculo. */
(function(){
  function $(id){return document.getElementById(id)}
  var form=$('cadForm');if(!form)return;

  var css=document.createElement('style');
  css.textContent='.cad-falta .campo,.cad-falta .chips,.cad-falta.cad-av{border:2px solid #C8453B!important;border-radius:12px}.cad-falta>label,.cad-falta>.tit,.cad-falta b{color:#C8453B!important}'+
    '.cad-falta .chips{padding:4px}.cad-msg{color:#C8453B;font-size:13px;margin:4px 2px 0}'+
    '.cad-q{display:inline-grid;place-items:center;width:22px;height:22px;margin-left:6px;border-radius:50%;background:rgba(44,133,99,.12);color:var(--v2);font-weight:700;font-size:13px;vertical-align:middle;line-height:1}'+
    '#sh-ajuda dl{margin:0}#sh-ajuda dt{font-weight:700;color:var(--v3);margin:14px 0 4px}#sh-ajuda dd{margin:0;color:var(--t2);line-height:1.5}'+
    '#sh-recorte .rc-box{position:relative;width:280px;height:280px;margin:8px auto 14px;border-radius:50%;overflow:hidden;background:#222;touch-action:none;cursor:grab;box-shadow:0 0 0 4px #fff,0 0 0 6px var(--v1)}'+
    '#sh-recorte .rc-box img{position:absolute;left:0;top:0;transform-origin:0 0;user-select:none;-webkit-user-drag:none;max-width:none}'+
    '#cResumo b.falta{color:#C8453B}#sh-recorte input[type=range]{width:100%;accent-color:var(--v2)}#sh-recorte .rc-dica{text-align:center;color:var(--t2);font-size:14px;margin:0 0 8px}';
  document.head.appendChild(css);

  // ---------- ajuda nos termos ----------
  var AJUDA={
    'Batismo e profissão de fé':'Para quem não foi batizado quando criança: a pessoa é batizada e faz a pública profissão de fé no mesmo culto, diante da igreja.',
    'Profissão de fé':'Para quem foi batizado ainda criança: já adulto (ou adolescente), professa publicamente a fé em Cristo e passa a participar da Santa Ceia.',
    'Transferência':'Para quem veio de outra igreja presbiteriana ou evangélica trazendo uma carta de transferência da igreja anterior.',
    'Jurisdição a pedido':'Para quem veio de outra igreja evangélica, mas não conseguiu a carta de transferência. A própria pessoa pede, e o Conselho a recebe depois de ouvir a sua confissão de fé.',
    'Jurisdição ex officio':'Quando o próprio Conselho decide receber a pessoa, por exemplo porque a igreja de origem não existe mais ou não respondeu ao pedido de transferência.',
    'Não sei':'Tudo bem. O Conselho confere nos livros da igreja.'
  };
  var SIT={'Membro da IPT':'Você já foi recebido como membro pelo Conselho da IPT (por batismo, profissão de fé, transferência ou jurisdição).','Frequento, mas ainda não sou membro':'Você participa da igreja, mas ainda não foi recebido como membro. Se quiser, o pastor conversa com você sobre a classe de membros.'};
  function ajuda(tit,lista){
    var s=$('sh-ajuda');if(!s){s=document.createElement('div');s.className='sheet';s.id='sh-ajuda';s.setAttribute('role','dialog');s.innerHTML='<div class="alca"></div><h2></h2><div class="cs-corpo"></div><div class="rodape-sheet"><button class="bt-p" type="button" onclick="fecharSheet()">Entendi</button></div>';document.body.appendChild(s)}
    s.querySelector('h2').textContent=tit;
    s.querySelector('.cs-corpo').innerHTML='<dl>'+Object.keys(lista).map(function(k){return '<dt>'+k+'</dt><dd>'+lista[k]+'</dd>'}).join('')+'</dl>';
    abrirSheet('sh-ajuda');
  }
  function botaoQ(alvo,tit,lista){if(!alvo)return;var b=document.createElement('button');b.type='button';b.className='cad-q';b.textContent='?';b.setAttribute('aria-label','O que significa?');b.onclick=function(){ajuda(tit,lista)};alvo.appendChild(b)}
  var tAdm=$('cAdm')&&$('cAdm').parentNode.querySelector('.tit');botaoQ(tAdm,'Como a pessoa se torna membro',AJUDA);
  var tSit=$('cSit')&&$('cSit').parentNode.querySelector('.tit');botaoQ(tSit,'Membro ou frequentador',SIT);

  // ---------- trabalho e áreas para servir ----------
  function grupo(html){var d=document.createElement('div');d.className='grupo';d.innerHTML=html;return d}
  var prof=$('cProf'),gProf=prof&&prof.closest('.grupo');
  if(gProf){
    var gt=grupo('<span class="tit">Profissão e trabalho *</span><p class="cad-dica" style="margin:0 0 8px">Hoje você…</p><div class="chips" id="cTrab" style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button type="button" data-v="trabalho">Trabalho</button><button type="button" data-v="desempregado">Desempregado(a)</button><button type="button" data-v="estudante">Estudante</button><button type="button" data-v="aposentado">Aposentado(a)</button><button type="button" data-v="do_lar">Do lar</button></div>');
    gProf.parentNode.insertBefore(gt,gProf);
    prof.placeholder='Ex.: professora, eletricista, vendedor';
  }
  var AREAS=['Louvor e música','Crianças','Recepção','Comunicação e mídia','Som e projeção','Diaconia e ação social','Ensino (EBD)','Pequenos grupos','Cozinha e eventos','Manutenção','Intercessão'];
  var et2=form.querySelector('.cad-et[data-et="2"]');
  if(et2){
    var gs=grupo('<span class="tit">Em que área você tem interesse ou dom para servir? *</span><p class="cad-dica" style="margin:0 0 8px">Pode marcar mais de uma.</p><div class="chips" id="cServ">'+AREAS.map(function(a){return '<button type="button">'+a+'</button>'}).join('')+'<button type="button" data-v="nao_sei">Ainda não sei</button></div>'+
      '<input class="campo" id="cServOutro" style="margin-top:8px" placeholder="Outra área? Escreva aqui">');
    var dica=et2.querySelector('.cad-dica');et2.insertBefore(gs,dica);
    gs.querySelectorAll('#cServ button').forEach(function(b){b.onclick=function(){
      if(b.dataset.v==='nao_sei'){var on=!b.classList.contains('on');gs.querySelectorAll('#cServ button').forEach(function(x){x.classList.remove('on')});b.classList.toggle('on',on)}
      else{b.classList.toggle('on');var n=gs.querySelector('[data-v="nao_sei"]');if(n)n.classList.remove('on')}}});
  }
  // só um por vez no trabalho
  if($('cTrab'))$('cTrab').querySelectorAll('button').forEach(function(b){b.onclick=function(){$('cTrab').querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b)});marcarProf()}});
  function marcarProf(){var t=chip('cTrab'),l=gProf&&gProf.querySelector('label');if(l)l.textContent=t==='trabalho'?'Qual a sua profissão? *':'Qual a sua profissão? (se tiver)'}
  function chip(id){var b=document.querySelector('#'+id+' button.on');return b?(b.dataset.v||b.textContent.trim()):''}

  // ---------- campos obrigatórios ----------
  var OBRIG={0:['cNome','cSexo','cNasc','cCivil','cNat','cCpf','cEsc','cTrab'],1:['cZap','cMail','cCep','cBairro','cEnd'],2:['cSit'],3:[]};
  function rotulo(id){var e=$(id);if(!e)return null;var g=e.closest('.grupo');return g&&(g.querySelector('label')||g.querySelector('.tit'))}
  Object.keys(OBRIG).forEach(function(k){OBRIG[k].forEach(function(id){var l=rotulo(id);if(l&&!/\*/.test(l.textContent)){var t=l.firstChild&&l.firstChild.nodeType===3?l.firstChild:null;if(t)t.nodeValue=t.nodeValue.replace(/\s*$/,'')+' *';else l.insertAdjacentText('afterbegin','')}})});
  ['cAdm','cConj'].forEach(function(id){var l=rotulo(id);if(l&&l.firstChild&&l.firstChild.nodeType===3)l.firstChild.nodeValue=l.firstChild.nodeValue.replace(/\s*\(se for casado\)/,'').replace(/\s*$/,'')+' *'});
  var lc=rotulo('cConj');if(lc)lc.firstChild.nodeValue='Cônjuge *';
  var dc=form.querySelector('.cad-et[data-et="0"] .cad-dica');if(dc)dc.textContent='Campos com * são obrigatórios.';
  var d2=et2&&et2.querySelector('.cad-dica');if(d2)d2.textContent='Se não lembrar alguma data, deixe em branco: as datas não são obrigatórias. O Conselho confere nos livros da igreja.';

  function vazio(id){var e=$(id);if(!e)return false;if(e.classList.contains('chips'))return !e.querySelector('button.on');return !e.value.trim()}
  function marca(el,ruim){if(!el)return;el.classList.toggle('cad-falta',!!ruim)}
  function conferir(et){
    var faltam=[];
    (OBRIG[et]||[]).forEach(function(id){var g=$(id)&&$(id).closest('.grupo'),r=vazio(id);marca(g,r);if(r)faltam.push(id)});
    if(et===0){var semFoto=!window.cadFoto;marca($('cAv'),semFoto);if(semFoto)faltam.unshift('cAv');
      var t=chip('cTrab'),gp=gProf;var rp=t==='trabalho'&&!$('cProf').value.trim();marca(gp,rp);if(rp)faltam.push('cProf')}
    if(et===1){var em=$('cMail').value.trim();var rm=em&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em);if(rm){marca($('cMail').closest('.grupo'),true);faltam.push('cMail')}}
    if(et===2){var memb=chip('cSit')==='membro';var ra=memb&&vazio('cAdm');marca($('cAdm')&&$('cAdm').closest('.grupo'),ra);if(ra)faltam.push('cAdm');
      var rs=!document.querySelector('#cServ button.on')&&!$('cServOutro').value.trim();marca($('cServ')&&$('cServ').closest('.grupo'),rs);if(rs)faltam.push('cServ')}
    if(et===3){var cas=$('cCivil').value==='Casado(a)';var rc=cas&&!$('cConj').value.trim();marca($('cConj').closest('.grupo'),rc);if(rc)faltam.push('cConj')}
    return faltam;
  }
  // tira o vermelho assim que a pessoa preenche
  form.addEventListener('input',function(e){var g=e.target.closest('.grupo');if(g&&g.classList.contains('cad-falta')&&e.target.value.trim())g.classList.remove('cad-falta')});
  form.addEventListener('click',function(e){var b=e.target.closest('.chips button');if(b){var g=b.closest('.grupo');if(g)setTimeout(function(){if(g.querySelector('.chips button.on'))g.classList.remove('cad-falta')},0)}});

  var anterior=window.cadIr;
  window.cadIr=function(d){
    if(d>0&&window.cadE<4){var f=conferir(window.cadE);
      if(f.length){var p=f[0]==='cAv'?$('cAv'):($(f[0])&&$(f[0]).closest('.grupo'));if(p)p.scrollIntoView({behavior:'smooth',block:'center'});
        toast(f.length===1?'Falta preencher 1 campo, marcado em vermelho':'Faltam '+f.length+' campos, marcados em vermelho');return}}
    return anterior.apply(this,arguments);
  };

  // resumo: mostra também trabalho e áreas
  window.IPT_CAD_EXTRA=function(){
    var t=document.querySelector('#cTrab button.on'),s=[].map.call(document.querySelectorAll('#cServ button.on'),function(b){return b.textContent});var o=$('cServOutro').value.trim();if(o)s.push(o);
    return {trabalho:t?t.dataset.v:null,servir_areas:s,servir_outro:o||null,_trabTxt:t?t.textContent:'',_serv:s.join(', ')};
  };
  window.IPT_CAD_PREENCHER=function(d){
    if(d.trabalho){var b=document.querySelector('#cTrab [data-v="'+d.trabalho+'"]');if(b)b.click()}
    (d.servir_areas||[]).forEach(function(a){var b=[].filter.call(document.querySelectorAll('#cServ button'),function(x){return x.textContent===a})[0];if(b)b.classList.add('on')});
    if(d.servir_outro)$('cServOutro').value=d.servir_outro;
  };

  // ---------- recorte da foto ----------
  var rc={img:null,url:null,esc:1,min:1,x:0,y:0,T:280};
  function sheetRecorte(){
    var s=$('sh-recorte');if(s)return s;
    s=document.createElement('div');s.className='sheet';s.id='sh-recorte';s.setAttribute('role','dialog');
    s.innerHTML='<div class="alca"></div><h2>Ajuste a sua foto</h2><p class="rc-dica">Arraste para centralizar o rosto e use a barra para aproximar.</p><div class="rc-box" id="rcBox"><img id="rcImg" alt=""></div>'+
      '<input type="range" id="rcZoom" min="1" max="4" step="0.01" value="1" aria-label="Aproximar">'+
      '<div class="rodape-sheet"><button type="button" class="bt-s" id="rcOutra">Escolher outra</button><button type="button" class="bt-p" id="rcOk">Usar esta foto</button></div>';
    document.body.appendChild(s);
    var box=s.querySelector('#rcBox'),px=null;
    box.addEventListener('pointerdown',function(e){px=[e.clientX,e.clientY,rc.x,rc.y];box.setPointerCapture(e.pointerId)});
    box.addEventListener('pointermove',function(e){if(!px)return;rc.x=px[2]+(e.clientX-px[0]);rc.y=px[3]+(e.clientY-px[1]);pos()});
    box.addEventListener('pointerup',function(){px=null});box.addEventListener('pointercancel',function(){px=null});
    box.addEventListener('wheel',function(e){e.preventDefault();zoom(rc.esc*(e.deltaY<0?1.06:0.94))},{passive:false});
    s.querySelector('#rcZoom').oninput=function(){zoom(rc.min*this.value)};
    s.querySelector('#rcOutra').onclick=function(){fecharSheet();setTimeout(function(){if(window.escolherFoto)escolherFoto(false)},350)};
    s.querySelector('#rcOk').onclick=confirmar;
    return s;
  }
  function zoom(n){var c=rc.T/2,ox=(c-rc.x)/rc.esc,oy=(c-rc.y)/rc.esc;rc.esc=Math.max(rc.min,Math.min(rc.min*4,n));rc.x=c-ox*rc.esc;rc.y=c-oy*rc.esc;$('rcZoom').value=rc.esc/rc.min;pos()}
  function pos(){var w=rc.img.naturalWidth*rc.esc,h=rc.img.naturalHeight*rc.esc;rc.x=Math.min(0,Math.max(rc.T-w,rc.x));rc.y=Math.min(0,Math.max(rc.T-h,rc.y));
    var im=$('rcImg');im.style.width=rc.img.naturalWidth+'px';im.style.height=rc.img.naturalHeight+'px';im.style.transform='translate('+rc.x+'px,'+rc.y+'px) scale('+rc.esc+')'}
  function abrirRecorte(f){
    var s=sheetRecorte();if(rc.url)URL.revokeObjectURL(rc.url);rc.url=URL.createObjectURL(f);
    var im=new Image();im.onload=function(){rc.img=im;rc.min=Math.max(rc.T/im.naturalWidth,rc.T/im.naturalHeight);rc.esc=rc.min;rc.x=(rc.T-im.naturalWidth*rc.esc)/2;rc.y=(rc.T-im.naturalHeight*rc.esc)/2;
      $('rcImg').src=rc.url;$('rcZoom').value=1;pos();abrirSheet('sh-recorte')};
    im.onerror=function(){toast('Não conseguimos abrir essa foto. Tente outra.')};im.src=rc.url;
  }
  function confirmar(){
    var cv=document.createElement('canvas'),N=640;cv.width=N;cv.height=N;var k=N/rc.T;
    cv.getContext('2d').drawImage(rc.img,-rc.x/rc.esc,-rc.y/rc.esc,rc.T/rc.esc,rc.T/rc.esc,0,0,N,N);
    cv.toBlob(function(b){if(!b){toast('Não conseguimos preparar a foto');return}
      window.cadFotoBlob=b;if(window.cadFoto)try{URL.revokeObjectURL(window.cadFoto)}catch(e){}
      window.cadFoto=URL.createObjectURL(b);var a=$('cAv');a.innerHTML='<img alt="Sua foto" src="'+window.cadFoto+'">';a.classList.remove('cad-falta');
      var bt=$('cFotoBt');if(bt)bt.textContent='Tirar outra';fecharSheet()},'image/jpeg',0.88);
  }
  // pega a foto antes do código antigo, para abrir o recorte
  document.addEventListener('change',function(e){if(e.target&&e.target.id==='cFoto'){e.stopImmediatePropagation();var f=e.target.files&&e.target.files[0];if(f)abrirRecorte(f)}},true);
  var res0=window.cadResumo;
  if(res0)window.cadResumo=function(){res0.apply(this,arguments);var ex=IPT_CAD_EXTRA(),box=$('cResumo');if(!box)return;
    [['Trabalho',ex._trabTxt],['Quer servir em',ex._serv]].forEach(function(r){var d=document.createElement('div');d.innerHTML='<span></span><b></b>';d.firstChild.textContent=r[0];d.lastChild.textContent=r[1]||'em branco';if(!r[1])d.lastChild.className='falta';box.appendChild(d)})};
})();
