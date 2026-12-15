/* Editor das páginas, para os líderes (admin, pastor, presbíteros, diáconos e quem tem função de liderança).
   Em cada página aparece o lápis "Editar esta página". No modo edição:
   - toque num texto ou imagem para trocar ou esconder (motor do js/admin.js, limitado à página);
   - "+ Bloco" acrescenta Texto, Fotos, Botão ou Vídeo embaixo do conteúdo; os blocos e as fotos mudam de ordem arrastando.
   Dados: conteudo 'pg:<pagina>' = {blocos:[...]}; fotos no bucket "site", pasta paginas/<pagina>/. */
(function(){
  function $(id){return document.getElementById(id)}
  function e(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function db(){return window.IPT_DB}
  function svg(p,w){return '<svg width="'+(w||18)+'" height="'+(w||18)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'}
  var I={lapis:'<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',mais:'<path d="M12 5v14M5 12h14"/>',pega:'<circle cx="9" cy="6" r="1.2"/><circle cx="15" cy="6" r="1.2"/><circle cx="9" cy="12" r="1.2"/><circle cx="15" cy="12" r="1.2"/><circle cx="9" cy="18" r="1.2"/><circle cx="15" cy="18" r="1.2"/>',
    lixo:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',olho:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',
    texto:'<path d="M4 6h16M4 12h16M4 18h10"/>',fotos:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="M21 16l-5-5-8 8"/>',botao:'<rect x="3" y="8" width="18" height="8" rx="4"/><path d="M9 12h6"/>',video:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/>'};
  var PAG={ajuntamento:{raiz:'sh-ajunt',nome:'Ajuntamento'},quem:{raiz:'v-quem',nome:'Quem somos'},servir:{raiz:'v-servir',nome:'Servir'},oracao:{raiz:'v-oracao',nome:'Oração'},mural:{raiz:'v-mural',nome:'Mural'}};
  var LIDER=['admin','pastor','presbitero','diacono','lider'];
  function editor(){var p=window.IPT_PAPEIS?IPT_PAPEIS():[];return p.some(function(x){return LIDER.indexOf(x)>=0||(x!=='membro'&&x!=='pendente')})}
  var D={};      // blocos por página
  var EM=null;   // página em edição

  var css=document.createElement('style');
  css.textContent='body.pg-editando .pg-raiz-ed{padding-top:150px!important}.pg-blocos{padding:4px 20px 8px}.sheet .pg-blocos{padding:4px 0 8px}.pg-b{margin:14px 0}.pg-b h3{font-family:var(--t-marca);font-weight:500;font-size:20px;color:var(--v3);margin:0 0 6px}.pg-b p{margin:0;line-height:1.6;white-space:pre-line;color:var(--texto,#1B3528)}'+
    '.pg-fotos{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.pg-fotos.duas{grid-template-columns:1fr 1fr}.pg-fotos button{padding:0;aspect-ratio:1;border-radius:12px;overflow:hidden;background:var(--papel)}.pg-fotos img{width:100%;height:100%;object-fit:cover;display:block}.pg-leg{font-size:13.5px;color:var(--t2);margin-top:6px}'+
    '.pg-bt{display:flex;align-items:center;justify-content:center;min-height:52px;border-radius:16px;background:var(--v2);color:#fff;font-weight:600;font-size:16px;text-decoration:none;padding:0 18px;text-align:center}'+
    '.pg-vid{position:relative;aspect-ratio:16/9;border-radius:16px;overflow:hidden;background:#000}.pg-vid iframe{position:absolute;inset:0;width:100%;height:100%;border:0}'+
    '.pg-lapis{position:fixed;left:14px;bottom:calc(96px + env(safe-area-inset-bottom));z-index:450;display:flex;align-items:center;gap:6px;min-height:44px;padding:0 14px;border-radius:999px;background:#fff;color:var(--v3);font-weight:600;font-size:14px;box-shadow:0 4px 16px rgba(0,0,0,.16)}body.pg-editando .pg-lapis,.pg-lapis[hidden]{display:none}body:has(#player:not(.recolhido)) .pg-lapis{bottom:calc(184px + env(safe-area-inset-bottom))}body:has(#sh-pgEd.on) .pg-faixa,body:has(#sh-adm-ed.on) .pg-faixa{display:none}'+
    '.pg-faixa{position:fixed;left:10px;right:10px;top:calc(10px + env(safe-area-inset-top));z-index:470;background:var(--v3);color:#fff;border-radius:16px;padding:10px 12px;box-shadow:0 6px 20px rgba(0,0,0,.25)}.pg-faixa b{display:block;font-size:14px}.pg-faixa span{display:block;font-size:12.5px;opacity:.85;margin:2px 0 8px}'+
    '.pg-faixa .r{display:flex;gap:6px;flex-wrap:wrap}.pg-faixa button{min-height:38px;padding:0 12px;border-radius:999px;background:rgba(255,255,255,.14);color:#fff;font-weight:600;font-size:13.5px;display:inline-flex;align-items:center;gap:5px}.pg-faixa button.p{background:var(--v1);color:var(--v3)}.pg-faixa button:disabled{opacity:.45}'+
    'body.pg-editando .pg-b{position:relative;outline:2px dashed var(--v1);outline-offset:6px;border-radius:8px;padding-top:44px}.pg-ferr{display:none}body.pg-editando .pg-ferr{display:flex;position:absolute;top:4px;left:0;right:0;gap:6px;align-items:center}'+
    '.pg-ferr button{min-height:34px;padding:0 10px;border-radius:999px;background:var(--papel);color:var(--v3);font-weight:600;font-size:13px;display:inline-flex;align-items:center;gap:4px}.pg-ferr .pg-pega{cursor:grab;touch-action:none;background:var(--v3);color:#fff}.pg-ferr .x{margin-left:auto;color:#C8453B;background:none}'+
    '.pg-vazio{display:none}body.pg-editando .pg-vazio{display:block;text-align:center;color:var(--t2);font-size:14px;padding:14px;border:1.5px dashed var(--v2);border-radius:14px;margin:12px 0}'+
    '.pg-tipos{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}.pg-tipos button{display:flex;flex-direction:column;align-items:center;gap:8px;padding:18px 8px;border-radius:16px;background:#fff;box-shadow:var(--sombra);color:var(--v3);font-weight:600}.pg-tipos button span{color:var(--v2)}'+
    '.pg-ft{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}.pg-ft div{position:relative;aspect-ratio:1;border-radius:12px;overflow:hidden;background:var(--papel)}.pg-ft img{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}'+
    '.pg-ft .pg-fpega{position:absolute;left:6px;top:6px;width:30px;height:30px;border-radius:50%;background:rgba(27,53,40,.85);color:#fff;display:grid;place-items:center;touch-action:none;cursor:grab}.pg-ft .pg-fx{position:absolute;right:6px;top:6px;width:30px;height:30px;border-radius:50%;background:rgba(200,69,59,.9);color:#fff;display:grid;place-items:center}.pg-ft i{position:absolute;left:6px;bottom:6px;font-style:normal;font-size:11px;font-weight:700;color:#fff;background:rgba(0,0,0,.5);border-radius:8px;padding:1px 6px}'+
    '.sortable-ghost{opacity:.35}.pg-luz{position:fixed;inset:0;z-index:500;background:rgba(10,16,12,.94);display:flex;align-items:center;justify-content:center}.pg-luz img{max-width:100%;max-height:100%;object-fit:contain}.pg-luz button{position:absolute;min-width:48px;min-height:48px;border-radius:999px;background:rgba(255,255,255,.14);color:#fff;font-size:22px}'+
    '.pg-esc{background:#fff;border-radius:14px;padding:12px;margin-top:8px;display:flex;gap:10px;align-items:center}.pg-esc span{flex:1;font-size:14px;color:var(--v3);line-height:1.4}';
  document.head.appendChild(css);

  // ---------- mostrar os blocos ----------
  function yt(u){var m=/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/.exec(u||'');return m?m[1]:null}
  function bloco(b,i){var h='';
    if(b.tipo==='texto')h=(b.titulo?'<h3>'+e(b.titulo)+'</h3>':'')+(b.texto?'<p>'+e(b.texto)+'</p>':'');
    else if(b.tipo==='fotos')h=(b.titulo?'<h3>'+e(b.titulo)+'</h3>':'')+'<div class="pg-fotos'+((b.fotos||[]).length<=4&&(b.fotos||[]).length%2===0?' duas':'')+'">'+(b.fotos||[]).map(function(f,j){return '<button type="button" data-luz="'+j+'" aria-label="Ver foto '+(j+1)+'"><img src="'+e(f.url)+'" alt="" loading="lazy"></button>'}).join('')+'</div>'+(b.legenda?'<p class="pg-leg">'+e(b.legenda)+'</p>':'');
    else if(b.tipo==='botao')h='<a class="pg-bt" href="'+e(b.url)+'" target="_blank" rel="noopener">'+e(b.rotulo||'Abrir')+'</a>';
    else if(b.tipo==='video'){var id=yt(b.url);h=(b.titulo?'<h3>'+e(b.titulo)+'</h3>':'')+(id?'<div class="pg-vid"><iframe src="https://www.youtube-nocookie.com/embed/'+id+'" title="'+e(b.titulo||'Vídeo')+'" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>':'')}
    return '<div class="pg-b" data-i="'+i+'"><div class="pg-ferr adm-ui"><button type="button" class="pg-pega" aria-label="Arrastar para mudar a ordem">'+svg(I.pega,16)+'Mover</button><button type="button" data-ed="'+i+'">'+svg(I.lapis,15)+'Editar</button><button type="button" class="x" data-x="'+i+'">'+svg(I.lixo,15)+'Apagar</button></div>'+h+'</div>'}
  function caixa(id){var cfg=PAG[id],r=$(cfg.raiz);if(!r)return null;var c=r.querySelector(':scope > .pg-blocos');
    if(!c){c=document.createElement('div');c.className='pg-blocos';c.dataset.pg=id;
      var antes=id==='ajuntamento'?r.lastElementChild:null; // no Ajuntamento, antes do respiro final
      if(antes)r.insertBefore(c,antes);else r.appendChild(c)}
    return c}
  function desenhar(id){var c=caixa(id);if(!c)return;var L=(D[id]&&D[id].blocos)||[];
    c.innerHTML=L.map(bloco).join('')+'<p class="pg-vazio adm-ui">Toque em “+ Bloco” para acrescentar texto, fotos, botão ou vídeo nesta página.</p>';
    c.querySelectorAll('[data-luz]').forEach(function(b){b.onclick=function(){if(document.body.classList.contains('pg-editando'))return;var i=+b.closest('.pg-b').dataset.i;luz(L[i].fotos,+b.dataset.luz)}});
    c.querySelectorAll('[data-ed]').forEach(function(b){b.onclick=function(ev){ev.stopPropagation();editarBloco(id,+b.dataset.ed)}});
    c.querySelectorAll('[data-x]').forEach(function(b){b.onclick=function(ev){ev.stopPropagation();if(!confirm('Apagar este bloco da página?'))return;L.splice(+b.dataset.x,1);salvar(id)}});
    if(EM===id)ordenar(id)}
  function carregar(){var sb=db();if(!sb)return;
    sb.from('conteudo').select('chave,valor').like('chave','pg:%').then(function(r){(r.data||[]).forEach(function(x){D[x.chave.slice(3)]=x.valor||{blocos:[]}});Object.keys(PAG).forEach(desenhar)})}
  // as mudanças nos blocos ficam pendentes até tocar em "Salvar"; se der erro, continuam pendentes para tentar de novo
  var PEND={};
  function salvar(id){D[id]=D[id]||{blocos:[]};PEND[id]=true;desenhar(id);if(EM)bandeira();return Promise.resolve(true)}
  function erroMsg(err){var m=String((err&&(err.message||err.code))||'');
    if(/row-level|42501|permission|policy/i.test(m))return 'Seu acesso não permite salvar esta página. Fale com o administrador.';
    if(/fetch|network|Failed|timeout/i.test(m)||!navigator.onLine)return 'Sem conexão com a internet. Confira e toque em Salvar de novo.';
    return 'Não foi possível salvar. Toque em Salvar de novo; se continuar, avise o administrador.'}
  function gravarAgora(id){var bt=$('pgSalvar');if(bt){bt.disabled=true;bt.textContent='Salvando…'}
    if(enviando){toast('Espere as fotos terminarem de enviar.');if(bt){bt.disabled=false;bandeira()}return Promise.resolve(false)}
    return db().from('conteudo').upsert({chave:'pg:'+id,valor:D[id],atualizado_em:new Date().toISOString()}).select('chave').then(function(r){
      if(r.error||!r.data||!r.data.length){console.error(r.error);toast(erroMsg(r.error||{message:'policy'}),5000);if(EM)bandeira();return false}
      delete PEND[id];if(window.IPT_EDITOR){var C=IPT_EDITOR.dados();C['pg:'+id]=D[id]}toast('Alterações salvas. Já aparecem para todos.');if(EM)bandeira();return true})
    .catch(function(x){console.error(x);toast(erroMsg(x),5000);if(EM)bandeira();return false})}
  function descartar(id){delete PEND[id];return db().from('conteudo').select('valor').eq('chave','pg:'+id).maybeSingle().then(function(r){D[id]=(r.data&&r.data.valor)||{blocos:[]};desenhar(id)})}

  // ---------- ver foto em tela cheia ----------
  function luz(fotos,i){var d=document.createElement('div');d.className='pg-luz adm-ui';
    function m(){d.innerHTML='<img src="'+e(fotos[i].url)+'" alt=""><button type="button" style="top:14px;right:14px" data-f>'+svg(I.x,22)+'</button>'+(fotos.length>1?'<button type="button" style="left:10px;top:50%" data-a>‹</button><button type="button" style="right:10px;top:50%" data-p>›</button>':'');
      d.querySelector('[data-f]').onclick=function(){d.remove()};var a=d.querySelector('[data-a]'),p=d.querySelector('[data-p]');
      if(a)a.onclick=function(){i=(i-1+fotos.length)%fotos.length;m()};if(p)p.onclick=function(){i=(i+1)%fotos.length;m()}}
    m();document.body.appendChild(d)}

  // ---------- arrastar (SortableJS, carregado só para quem edita) ----------
  var SR=null;function sortable(){if(SR)return SR;SR=new Promise(function(ok,nao){if(window.Sortable)return ok();var s=document.createElement('script');s.src='js/vendor/Sortable.min.js';s.onload=ok;s.onerror=nao;document.head.appendChild(s)});return SR}
  function ordenar(id){sortable().then(function(){var c=caixa(id);if(c._srt)c._srt.destroy();
    c._srt=Sortable.create(c,{handle:'.pg-pega',draggable:'.pg-b',animation:160,onEnd:function(ev){if(ev.oldIndex===ev.newIndex)return;var L=D[id].blocos;L.splice(ev.newIndex,0,L.splice(ev.oldIndex,1)[0]);salvar(id)}})}).catch(function(){})}

  // ---------- modo edição ----------
  var faixa=document.createElement('div');faixa.className='pg-faixa adm-ui';faixa.hidden=true;document.body.appendChild(faixa);
  var lapis=document.createElement('button');lapis.type='button';lapis.className='pg-lapis adm-ui';lapis.hidden=true;lapis.innerHTML=svg(I.lapis,16)+'Editar esta página';document.body.appendChild(lapis);
  function paginaVisivel(){var aj=$('sh-ajunt');if(aj&&aj.classList.contains('on'))return 'ajuntamento';
    for(var k in PAG){if(k==='ajuntamento')continue;var r=$(PAG[k].raiz);if(r&&!r.hidden&&!document.querySelector('.sheet.on'))return k}return null}
  setInterval(function(){var p=editor()?paginaVisivel():null;lapis.hidden=!p||!!EM;lapis.dataset.p=p||'';if(EM&&p!==EM&&!document.querySelector('.sheet.on:not(#sh-ajunt)')){var id=EM;if(PEND[id]){toast('Saiu da página sem salvar: as mudanças nos blocos foram desfeitas.',5000);descartar(id)}sair()}},600);
  lapis.onclick=function(){entrar(lapis.dataset.p)};
  function escondidos(id){var C=window.IPT_EDITOR?IPT_EDITOR.dados():{},esc=PAG[id].raiz;return Object.keys(C).filter(function(k){return k.indexOf('h:'+esc+':')===0})}
  function entrar(id){if(!id)return;EM=id;var rz=$(PAG[id].raiz);if(rz){rz.classList.add('pg-raiz-ed');rz.scrollTop=0;window.scrollTo(0,0)}document.body.classList.add('pg-editando');if(window.IPT_EDITOR)IPT_EDITOR.entrar($(PAG[id].raiz));caixa(id);desenhar(id);faixa.hidden=false;bandeira()}
  function bandeira(){var n=escondidos(EM).length;
    var pend=!!PEND[EM];
    faixa.innerHTML='<b>Editando: '+e(PAG[EM].nome)+'</b><span>'+(pend?'Há mudanças nos blocos ainda não salvas.':'Toque num texto ou numa imagem para trocar ou esconder. Os blocos novos ficam no fim da página.')+'</span><div class="r"><button type="button" id="pgMais">'+svg(I.mais,16)+'Bloco</button>'+
      (n?'<button type="button" id="pgEsc">'+svg(I.olho,16)+'Escondidos ('+n+')</button>':'')+'<button type="button" class="p" id="pgSalvar" style="margin-left:auto"'+(pend?'':' disabled')+'>Salvar</button><button type="button" id="pgFim">Concluir</button></div>';
    $('pgMais').onclick=novoBloco;$('pgFim').onclick=concluir;$('pgSalvar').onclick=function(){gravarAgora(EM)};if($('pgEsc'))$('pgEsc').onclick=listaEscondidos}
  function concluir(){var id=EM;if(!PEND[id]){sair();return}
    if(confirm('Você tem mudanças que ainda não foram salvas. Salvar agora?\n\nOK: salvar e sair · Cancelar: continuar editando'))gravarAgora(id).then(function(ok){if(ok)sair()})}
  function sair(){if(!EM)return;var id=EM;EM=null;var rz=$(PAG[id].raiz);if(rz)rz.classList.remove('pg-raiz-ed');document.body.classList.remove('pg-editando');faixa.hidden=true;if(window.IPT_EDITOR)IPT_EDITOR.sair();var c=caixa(id);if(c&&c._srt){c._srt.destroy();c._srt=null}desenhar(id)}
  window.IPT_PAGINAS={atualizar:function(){if(EM)bandeira()},entrar:entrar,sair:sair};

  // ---------- folhas do editor ----------
  function folha(tit){var s=$('sh-pgEd');if(!s){s=document.createElement('div');s.className='sheet adm-ui';s.id='sh-pgEd';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');document.body.appendChild(s)}
    s.innerHTML='<div class="alca"></div><h2>'+e(tit)+'</h2><div id="pgC"></div>';return s}
  function novoBloco(){folha('Novo bloco');
    $('pgC').innerHTML='<div class="sub">O que você quer acrescentar em '+e(PAG[EM].nome)+'?</div><div class="pg-tipos">'+[['texto','Texto'],['fotos','Fotos'],['botao','Botão ou link'],['video','Vídeo do YouTube']].map(function(t){return '<button type="button" data-t="'+t[0]+'"><span>'+svg(I[t[0]],28)+'</span>'+t[1]+'</button>'}).join('')+'</div><div style="height:12px"></div>';
    $('pgC').querySelectorAll('[data-t]').forEach(function(b){b.onclick=function(){editarBloco(EM,-1,b.dataset.t)}});abrirSheet('sh-pgEd')}
  function campo(id,rot,val,tipo,ph){return '<div class="grupo"><label for="'+id+'">'+rot+'</label>'+(tipo==='area'?'<textarea class="msg" id="'+id+'" placeholder="'+e(ph||'')+'" style="min-height:150px">'+e(val||'')+'</textarea>':'<input class="campo" id="'+id+'" type="'+(tipo||'text')+'" value="'+e(val||'')+'" placeholder="'+e(ph||'')+'">')+'</div>'}
  function v(id){var x=$(id);return x?x.value.trim():''}
  function editarBloco(id,i,tipo){D[id]=D[id]||{blocos:[]};var b=i>=0?JSON.parse(JSON.stringify(D[id].blocos[i])):{tipo:tipo,fotos:[]};
    var NOME={texto:'Texto',fotos:'Fotos',botao:'Botão ou link',video:'Vídeo do YouTube'};folha((i>=0?'Editar · ':'Novo · ')+NOME[b.tipo]);var c=$('pgC');
    if(b.tipo==='texto')c.innerHTML=campo('pgT','Título (opcional)',b.titulo)+campo('pgX','Texto',b.texto,'area','Escreva aqui. Para pular linha, use Enter.');
    else if(b.tipo==='botao')c.innerHTML=campo('pgR','Texto do botão',b.rotulo,'text','Ex.: Inscreva-se no acampamento')+campo('pgU','Link que o botão abre',b.url,'url','https://');
    else if(b.tipo==='video')c.innerHTML=campo('pgT','Título (opcional)',b.titulo)+campo('pgU','Link do vídeo no YouTube',b.url,'url','https://youtu.be/…');
    else c.innerHTML=campo('pgT','Título (opcional)',b.titulo,'text','Ex.: Ajuntamento 2025')+campo('pgL','Legenda (opcional)',b.legenda)+
      '<label class="bt-p" style="display:flex;align-items:center;justify-content:center;gap:8px;min-height:48px;margin-top:12px;cursor:pointer">'+svg(I.mais,18)+'Acrescentar fotos<input type="file" id="pgF" accept="image/*" multiple hidden></label>'+
      '<p class="ld-obs" id="pgFst" style="margin-top:8px">Arraste pelo ponto escuro para mudar a ordem. As fotos são reduzidas no envio.</p><div class="pg-ft" id="pgFt"></div>';
    c.insertAdjacentHTML('beforeend','<div class="rodape-sheet"><button type="button" class="bt-s" onclick="fecharSheet()">Cancelar</button><button type="button" class="bt-p" id="pgOk">Salvar</button></div>');
    function grade(){var g=$('pgFt');if(!g)return;g.innerHTML=b.fotos.map(function(f,j){return '<div data-j="'+j+'"><img src="'+e(f.url)+'" alt=""><span class="pg-fpega">'+svg(I.pega,14)+'</span><button type="button" class="pg-fx" data-fx="'+j+'" aria-label="Tirar foto">'+svg(I.x,14)+'</button><i>'+(j+1)+'</i></div>'}).join('');
      g.querySelectorAll('[data-fx]').forEach(function(x){x.onclick=function(){b.fotos.splice(+x.dataset.fx,1);grade()}});
      sortable().then(function(){if(g._s)g._s.destroy();g._s=Sortable.create(g,{handle:'.pg-fpega',animation:160,onEnd:function(ev){if(ev.oldIndex===ev.newIndex)return;b.fotos.splice(ev.newIndex,0,b.fotos.splice(ev.oldIndex,1)[0]);grade()}})}).catch(function(){})}
    if(b.tipo==='fotos'){grade();$('pgF').onchange=function(){var fs=[].slice.call(this.files);this.value='';enviarFotos(id,fs,b,grade)}}
    $('pgOk').onclick=function(){
      if(b.tipo==='texto'){b.titulo=v('pgT')||null;b.texto=v('pgX');if(!b.titulo&&!b.texto){toast('Escreva o texto.');return}}
      else if(b.tipo==='botao'){b.rotulo=v('pgR');b.url=v('pgU');if(!b.rotulo||!b.url){toast('Preencha o texto e o link.');return}if(!/^(https?:|mailto:|tel:)/i.test(b.url))b.url='https://'+b.url}
      else if(b.tipo==='video'){b.titulo=v('pgT')||null;b.url=v('pgU');if(!yt(b.url)){toast('Cole um link de vídeo do YouTube.');return}}
      else{b.titulo=v('pgT')||null;b.legenda=v('pgL')||null;if(!b.fotos.length){toast('Acrescente pelo menos uma foto.');return}if(enviando){toast('Espere as fotos terminarem de enviar.');return}}
      if(i>=0)D[id].blocos[i]=b;else D[id].blocos.push(b);fecharSheet();toast('Bloco pronto. Toque em Salvar para publicar.');salvar(id).then(function(){var c2=caixa(id),u=c2&&c2.querySelectorAll('.pg-b');if(u&&u.length&&i<0)u[u.length-1].scrollIntoView({behavior:'smooth',block:'center'})})};
    abrirSheet('sh-pgEd')}
  var enviando=0;
  function reduzir(f){return new Promise(function(ok,nao){var img=new Image(),u=URL.createObjectURL(f);img.onload=function(){var M=1600,r=Math.min(1,M/Math.max(img.width,img.height)),cv=document.createElement('canvas');cv.width=Math.round(img.width*r);cv.height=Math.round(img.height*r);cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);URL.revokeObjectURL(u);cv.toBlob(function(b){b?ok(b):nao()},'image/jpeg',.84)};img.onerror=nao;img.src=u})}
  function enviarFotos(id,fs,b,grade){var st=$('pgFst');var n=fs.length,feito=0;enviando+=n;
    function pr(){if(st)st.textContent=enviando?'Enviando '+(feito)+' de '+n+'…':'Pronto. Arraste pelo ponto escuro para mudar a ordem.'}pr();
    fs.reduce(function(p,f){return p.then(function(){return reduzir(f).then(function(bl){var cam='paginas/'+id+'/'+Date.now()+'-'+Math.random().toString(36).slice(2,7)+'.jpg';
      return db().storage.from('site').upload(cam,bl,{contentType:'image/jpeg',upsert:false}).then(function(r){if(r.error)throw r.error;b.fotos.push({url:db().storage.from('site').getPublicUrl(cam).data.publicUrl});grade()})})
      .catch(function(x){console.error(x);toast('Uma foto não foi enviada: '+erroMsg(x).replace('salvar esta página','enviar fotos'),5000)}).then(function(){feito++;enviando--;pr()})})},Promise.resolve())}
  function listaEscondidos(){var C=IPT_EDITOR.dados(),ks=escondidos(EM);folha('Itens escondidos');
    $('pgC').innerHTML='<div class="sub">Textos e blocos escondidos em '+e(PAG[EM].nome)+'. No modo edição eles aparecem apagadinhos com contorno vermelho.</div>'+
      ks.map(function(k){return '<div class="pg-esc"><span>“'+e(String((C[k]&&C[k].orig)||'').slice(0,120))+'”</span><button type="button" class="bt-s" data-k="'+e(k)+'">Mostrar</button></div>'}).join('')+'<div style="height:12px"></div>';
    $('pgC').querySelectorAll('[data-k]').forEach(function(b){b.onclick=function(){IPT_EDITOR.mostrar(b.dataset.k).then(function(){b.closest('.pg-esc').remove();toast('Aparece de novo para todos.');bandeira()})}});
    abrirSheet('sh-pgEd')}

  carregar();
})();
