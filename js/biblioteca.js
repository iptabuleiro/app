/* Biblioteca da IPT: aulas, estudos, atividades das crianças, livros e artigos escritos por irmãos da IPT.
   - Todos veem e baixam; o item marcado "só membros" pede login.
   - Qualquer membro envia; a liderança (permissão "biblioteca") revisa e publica no Painel › Mural › Biblioteca.
   - Arquivos no bucket privado "biblioteca", baixados por link assinado. As atividades das crianças
     (engrenagem › Atividades) entram sozinhas na categoria Crianças. */
(function(){
  function $(id){return document.getElementById(id)}
  function e(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function db(){return window.IPT_DB}
  function eu(){return window.IPT_AUTH&&IPT_AUTH.sessao&&IPT_AUTH.sessao.user&&IPT_AUTH.sessao.user.id}
  function membro(){return !!(eu()&&window.IPT_NIVEL&&IPT_NIVEL()>=1)}
  function lider(){return !!(window.IPT_PODE&&IPT_PODE('biblioteca'))}
  function svg(p,w){return '<svg width="'+(w||20)+'" height="'+(w||20)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'}
  var I={livros:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
    baixar:'<path d="M12 4v12M7 11l5 5 5-5M5 20h14"/>',mais:'<path d="M12 5v14M5 12h14"/>',cad:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',busca:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'};
  var CATS=[['tudo','Tudo'],['reflexoes','Reflexões'],['aulas','Aulas'],['estudos','Estudos'],['criancas','Crianças'],['livros','Livros'],['artigos','Artigos'],['outros','Outros']];
  var NOMECAT={aulas:'Aula',estudos:'Estudo',criancas:'Crianças',livros:'Livro',artigos:'Artigo',outros:'Material'};
  var TIPOS={pdf:'PDF',doc:'DOC',docx:'DOC',odt:'DOC',ppt:'SLIDES',pptx:'SLIDES',odp:'SLIDES',epub:'EPUB',txt:'TXT',jpg:'IMG',jpeg:'IMG',png:'IMG'};
  var MAX=30*1024*1024;
  function ext(n){var m=/\.([a-z0-9]+)$/i.exec(n||'');return m?m[1].toLowerCase():''}
  function tam(b){if(!b)return '';return b>1048576?(b/1048576).toFixed(1).replace('.',',')+' MB':Math.max(1,Math.round(b/1024))+' KB'}

  var css=document.createElement('style');
  css.textContent='#v-biblioteca .bb-hero{padding:8px 20px 0}#v-biblioteca h1{font-family:var(--t-marca);font-size:28px;color:var(--v3);margin:4px 0 6px}#v-biblioteca .bb-hero p{color:var(--t2);line-height:1.5}'+
    '#v-biblioteca .bb-busca{display:flex;align-items:center;gap:8px;margin:14px 20px 0;background:#fff;border-radius:14px;padding:0 14px;box-shadow:var(--sombra);color:var(--t2)}#v-biblioteca .bb-busca input{flex:1;border:0;background:none;min-height:48px;font-size:16px;color:var(--v3);outline:none}'+
    '#v-biblioteca .bb-cats{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:12px 20px 4px}#v-biblioteca .bb-cats::-webkit-scrollbar{display:none}#v-biblioteca .bb-cats button{flex:none;min-height:40px;padding:0 14px;border-radius:999px;background:#fff;font-weight:600;font-size:14px;color:var(--t2);box-shadow:inset 0 0 0 1px var(--linha,#E3EAE5)}#v-biblioteca .bb-cats button.on{background:var(--v3);color:#fff;box-shadow:none}'+
    '#v-biblioteca .bb-env{display:flex;align-items:center;justify-content:center;gap:8px;width:calc(100% - 40px);margin:12px 20px 4px;min-height:48px;border-radius:14px;border:1.5px dashed var(--v2);color:var(--v2);font-weight:600;background:transparent}'+
    '#v-biblioteca .bb-refl{padding:4px 20px 24px}#v-biblioteca .bb-l{padding:8px 20px 24px}.bb-it{display:flex;gap:12px;background:#fff;border-radius:18px;box-shadow:var(--sombra);padding:14px;margin-bottom:10px}'+
    '.bb-it .bb-tp{flex:none;width:48px;height:56px;border-radius:10px;background:var(--papel);color:var(--v2);display:grid;place-items:center;font-size:10.5px;font-weight:700;letter-spacing:.04em}.bb-it>div{flex:1;min-width:0}'+
    '.bb-it small{display:block;font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--salvia,#73907F)}.bb-it b{display:block;font-size:16px;color:var(--v3);line-height:1.3;margin-top:2px}.bb-it .bb-au{display:block;font-size:13.5px;color:var(--t2);margin-top:2px}'+
    '.bb-it p{margin:6px 0 0;font-size:14px;color:var(--t2);line-height:1.45}.bb-ac{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px}.bb-ac button,.bb-ac a{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 14px;border-radius:999px;background:var(--v2);color:#fff;font-weight:600;font-size:14px;text-decoration:none}'+
    '.bb-ac .s{background:var(--papel);color:var(--v3)}.bb-ac .x{background:none;color:#C8453B;padding:0 6px}.bb-ac i{font-style:normal;font-size:12.5px;color:var(--t2)}.bb-sel{display:inline-block;font-size:11.5px;font-weight:600;padding:2px 8px;border-radius:999px;background:#FCEBDD;color:#B5653F;margin-left:6px;vertical-align:middle;letter-spacing:0;text-transform:none}'+
    '.bb-rf{width:100%;align-items:center}'+
    '.bb-mom{margin:16px 2px 8px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--t2);font-weight:600}.bb-atvs{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:6px}'+
    '.bb-atv{position:relative;display:flex;flex-direction:column;background:#fff;border-radius:16px;overflow:hidden;box-shadow:var(--sombra);text-decoration:none}.bb-atv img,.bb-atv-ph{width:100%;aspect-ratio:3/4;object-fit:cover;object-position:top;background:var(--papel);display:grid;place-items:center;color:var(--v2);border-bottom:1px solid #EEE9DF}'+
    '.bb-fx{align-self:flex-start;background:var(--v3);color:#fff;font-size:11.5px;font-weight:700;padding:3px 9px;border-radius:999px;margin-bottom:4px}.bb-atv-t{display:flex;flex-direction:column;gap:2px;padding:10px 12px 12px}'+
    '.bb-atv-t small{font-size:12px;color:var(--t2)}.bb-atv-t b{font-size:14.5px;color:var(--v3);line-height:1.3}.bb-atv-t i{font-style:normal;font-size:13px;color:var(--t2);line-height:1.35}.bb-atv-t em{display:inline-flex;align-items:center;gap:5px;font-style:normal;font-weight:600;font-size:13.5px;color:var(--v2);margin-top:6px}'+
    '.bb-vazio{text-align:center;color:var(--t2);padding:28px 14px;background:#fff;border-radius:18px;line-height:1.5}'+
    '#sh-bibEnv #bbeC{display:grid!important;grid-template-columns:repeat(3,1fr)!important;gap:6px}#sh-bibEnv #bbeC button{width:100%;padding:0 6px;white-space:nowrap}#sh-bibEnv .grupo{margin-top:12px}#sh-bibEnv .bb-arq{display:flex;align-items:center;gap:10px;background:#fff;border-radius:14px;padding:12px;font-size:14.5px;color:var(--v3)}#sh-bibEnv .bb-arq input{max-width:100%}'+
    '#sh-bibEnv label.bb-chk{display:flex;gap:10px;align-items:flex-start;margin-top:14px;font-size:14.5px;color:var(--v3);line-height:1.45}#sh-bibEnv label.bb-chk input{width:20px;height:20px;flex:none;margin-top:2px;accent-color:var(--v2)}'+
    '#ld-biblioteca .bb-f{display:flex;gap:8px;margin:0 0 12px;flex-wrap:wrap}#ld-biblioteca .bb-f button{min-height:40px;padding:0 14px;border-radius:999px;background:#fff;font-weight:600;font-size:14px;color:var(--t2);box-shadow:inset 0 0 0 1px var(--linha,#E3EAE5)}#ld-biblioteca .bb-f button.on{background:var(--v3);color:#fff;box-shadow:none}';
  document.head.appendChild(css);

  // ---------- a página ----------
  var ob=$('v-obra');if(!ob)return;
  var v=document.createElement('main');v.id='v-biblioteca';v.className='vista';v.hidden=true;
  v.innerHTML='<button class="voltar" onclick="mostrar(\'inicio\')"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M15 6l-6 6 6 6"/></svg>Início</button>'+
    '<div class="bb-hero"><h1>Biblioteca</h1><p>Reflexões, aulas, estudos, atividades das crianças, livros e artigos escritos por irmãos da IPT. Para ler, baixar e compartilhar.</p></div>'+
    '<label class="bb-busca">'+svg(I.busca,18)+'<input id="bbBusca" type="search" placeholder="Buscar por título ou autor" autocomplete="off"></label>'+
    '<div class="bb-cats" role="tablist">'+CATS.map(function(c,i){return '<button type="button" data-c="'+c[0]+'" class="'+(i?'':'on')+'">'+c[1]+'</button>'}).join('')+'</div>'+
    '<button type="button" class="bb-env" id="bbEnv">'+svg(I.mais,18)+'Enviar um material</button>'+
    '<div class="bb-l" id="bbL"><p class="bb-vazio">Carregando…</p></div>';
  ob.insertAdjacentElement('afterend',v);
  var CAT='tudo',DADOS=[],ATV=[];
  v.querySelectorAll('.bb-cats button').forEach(function(b){b.onclick=function(){bibCat(b.dataset.c)}});
  function bibCat(c){CAT=c||'tudo';v.querySelectorAll('.bb-cats button').forEach(function(b){b.classList.toggle('on',b.dataset.c===CAT)});
    var rf=$('mu-reflexoes'),rfOn=CAT==='reflexoes';
    if(rf&&rf.parentNode!==v)v.appendChild(rf);   // as reflexões moram aqui
    if(rf)rf.hidden=!rfOn;
    $('bbL').style.display=rfOn?'none':'';$('bbEnv').style.display=rfOn?'none':'';v.querySelector('.bb-busca').style.display=rfOn?'none':'';
    if(rfOn){if(window.IPT_REFLEXOES)IPT_REFLEXOES.carregar();var b=v.querySelector('.bb-cats [data-c=reflexoes]');if(b)b.scrollIntoView({block:'nearest',inline:'center'})}
    else desenhar()}
  window.bibCat=bibCat;
  $('bbBusca').oninput=desenhar;
  $('bbEnv').onclick=function(){if(!eu()){if(window.exigirLogin)exigirLogin(abrirEnvio,'enviar um material');return}abrirEnvio()};
  new MutationObserver(function(){if(!v.hidden)carregar()}).observe(v,{attributes:true,attributeFilter:['hidden']});

  function carregar(){var sb=db();if(!sb){desenhar();return Promise.resolve()}
    return Promise.all([
      sb.from('biblioteca_itens').select('*').neq('status','recusado').order('publicado_em',{ascending:false,nullsFirst:true}).limit(400),
      sb.from('conteudo').select('valor').eq('chave','atividades').maybeSingle()
    ]).then(function(r){
      DADOS=(r[0].data||[]).filter(function(x){return x.status==='publicado'||x.enviado_por===eu()});
      var hj=new Date().toISOString().slice(0,10),l=(r[1].data&&r[1].data.valor&&r[1].data.valor.lista)||[];
      // atividades das crianças já liberadas (semana atual e anteriores)
      ATV=l.filter(function(a){return a.domingo&&a.arquivos&&a.arquivos.length&&new Date(a.domingo+'T12:00')-6*864e5<=Date.now()})
        .sort(function(a,b){return a.domingo<b.domingo?1:-1});
      desenhar()}).catch(function(x){console.error(x);desenhar()})}
  window.IPT_BIBLIOTECA={carregar:carregar,abrir:function(){mostrar('biblioteca')}};

  function sa(t){return String(t||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase()}
  function ddmm(iso){var d=new Date(iso+'T12:00');return ('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+'/'+d.getFullYear()}
  function item(x){
    var t=TIPOS[ext(x.arquivo)]||(x.link?'LINK':'ARQ'),pend=x.status==='pendente';
    var trava=x.restrito&&!membro();
    return '<div class="bb-it"><span class="bb-tp">'+t+'</span><div><small>'+(NOMECAT[x.categoria]||'')+(x.restrito?'<span class="bb-sel">Só membros</span>':'')+(pend?'<span class="bb-sel">Em revisão</span>':'')+'</small>'+
      '<b>'+e(x.titulo)+'</b>'+(x.autor?'<span class="bb-au">'+e(x.autor)+'</span>':'')+(x.descricao?'<p>'+e(x.descricao)+'</p>':'')+
      '<div class="bb-ac">'+(trava?'<button type="button" class="s" data-entrar="1">'+svg(I.cad,16)+'Entrar para baixar</button>':
        '<button type="button" data-b="'+x.id+'">'+svg(x.arquivo?I.baixar:I.link,16)+(x.arquivo?'Baixar':'Abrir')+'</button>')+
      (x.tamanho?'<i>'+tam(x.tamanho)+'</i>':'')+(pend&&x.enviado_por===eu()?'<button type="button" class="x" data-tirar="'+x.id+'">Cancelar envio</button>':'')+'</div></div></div>'}
  // atividades das crianças: separadas por momento, com a foto, a data e o texto abaixo
  var MOM=[['culto','Culto'],['ebd','EBD'],['familia','Culto em família'],['outro','Outros momentos']];
  var DSEM=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
  function dataLonga(iso){var d=new Date(iso+'T12:00');return DSEM[d.getDay()]+', '+('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+'/'+d.getFullYear()}
  function cardAtv(a,f){var foto=f.capa||(/\.(jpe?g|png)(\?|$)/i.test(f.url)?f.url:'');var faixa=(f.rotulo||'').replace('Crianças de ','');
    return '<a class="bb-atv" href="'+e(f.url)+'" target="_blank" rel="noopener" aria-label="Baixar '+e((a.titulo||'atividade')+' · '+faixa)+'">'+
      (foto?'<img src="'+e(foto)+'" alt="" loading="lazy">':'<span class="bb-atv-ph">'+svg(I.livros,30)+'</span>')+
      '<span class="bb-atv-t"><span class="bb-fx">'+e(faixa)+'</span><small>'+dataLonga(a.domingo)+'</small>'+(a.ref?'<b>'+e(a.ref)+'</b>':'')+(a.titulo?'<i>'+e(a.titulo)+'</i>':'')+'<em>'+svg(I.baixar,15)+'Baixar</em></span></a>'}
  function blocoAtv(lista,titulo){if(!lista.length)return '';var h='';
    MOM.forEach(function(m){var g=lista.filter(function(a){return (a.momento||'culto')===m[0]});if(!g.length)return;
      h+='<p class="bb-mom">'+(titulo?titulo+' · ':'')+m[1]+'</p><div class="bb-atvs">'+g.map(function(a){return a.arquivos.map(function(f){return cardAtv(a,f)}).join('')}).join('')+'</div>'});
    return h}
  function desenhar(){var c=$('bbL');if(!c)return;
    var q=sa(val('bbBusca'));
    var l=DADOS.filter(function(x){return (CAT==='tudo'||x.categoria===CAT)&&(!q||sa(x.titulo+' '+x.autor+' '+x.descricao).indexOf(q)>=0)});
    var a=(CAT==='tudo'||CAT==='criancas')?ATV.filter(function(x){return !q||sa(x.titulo+' '+x.ref+' '+x.arquivos.map(function(f){return f.rotulo}).join(' ')).indexOf(q)>=0}):[];
    if(CAT==='tudo')a=a.slice(0,1); // em "Tudo", só a semana mais recente
    var h=(CAT==='tudo'&&!q?'<button type="button" class="bb-it bb-rf" onclick="bibCat(\'reflexoes\')"><span class="bb-tp">'+svg('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',20)+'</span><div style="text-align:left"><small>Reflexões</small><b>Textos dos irmãos da IPT</b><span class="bb-au">Para ler aqui mesmo, ou enviar a sua.</span></div></button>':'')+l.map(item).join('')+blocoAtv(a,CAT==='tudo'?'Crianças':'');
    c.innerHTML=h||'<p class="bb-vazio">'+(q?'Nada encontrado com essa busca.':'Ainda não há material aqui. Tem uma aula, um estudo ou um texto seu? Toque em “Enviar um material”.')+'</p>';
    c.querySelectorAll('[data-b]').forEach(function(b){b.onclick=function(){baixar(b.dataset.b,b)}});
    c.querySelectorAll('[data-entrar]').forEach(function(b){b.onclick=function(){if(window.exigirLogin)exigirLogin(carregar)}});
    c.querySelectorAll('[data-tirar]').forEach(function(b){b.onclick=function(){if(!confirm('Cancelar este envio?'))return;apagar(b.dataset.tirar)}});
  }
  function val(id){var x=$(id);return x?x.value.trim():''}
  function porId(id){return DADOS.filter(function(x){return x.id===id})[0]||(window.__bibLid||[]).filter(function(x){return x.id===id})[0]}
  function baixar(id,b){var x=porId(id);if(!x)return;
    if(x.link&&!x.arquivo){window.open(x.link,'_blank','noopener');db().rpc('biblioteca_baixou',{p_id:id});return}
    // abre a janela antes (no iPhone, janela aberta depois de esperar é bloqueada)
    var w=window.open('','_blank');if(b)b.disabled=true;
    var nome=x.titulo.replace(/[^\w\sÀ-ú.-]/g,'').trim()+'.'+ext(x.arquivo);
    db().storage.from('biblioteca').createSignedUrl(x.arquivo,600,{download:nome}).then(function(r){if(b)b.disabled=false;
      if(r.error||!r.data){if(w)w.close();toast('Não foi possível baixar agora.');console.error(r.error);return}
      if(w)w.location=r.data.signedUrl;else location.href=r.data.signedUrl;
      if(x.status==='publicado')db().rpc('biblioteca_baixou',{p_id:id})})}
  function apagar(id){var x=porId(id);if(!x)return Promise.resolve();
    return (x.arquivo?db().storage.from('biblioteca').remove([x.arquivo]):Promise.resolve()).then(function(){return db().from('biblioteca_itens').delete().eq('id',id)})
      .then(function(r){if(r&&r.error){toast('Não foi possível apagar.');return}toast('Apagado.');carregar();if(window.__bibPainel)__bibPainel()})}

  // ---------- enviar um material ----------
  function folha(){var s=$('sh-bibEnv');if(s)return s;s=document.createElement('div');s.className='sheet';s.id='sh-bibEnv';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');
    s.innerHTML='<div class="alca"></div><div id="bbe-form"><h2>Enviar um material</h2><div class="sub" id="bbeSub"></div>'+
      '<div class="grupo"><label for="bbeT">Título *</label><input class="campo" id="bbeT" maxlength="160" placeholder="Ex.: Aula 3 · As cartas às sete igrejas"></div>'+
      '<div class="grupo"><label for="bbeA">Autor *</label><input class="campo" id="bbeA" maxlength="160" placeholder="Quem escreveu"></div>'+
      '<div class="grupo"><span class="tit">Tipo de material *</span><div class="chips" id="bbeC" data-livre>'+CATS.slice(2).map(function(c){return '<button type="button" data-v="'+c[0]+'">'+c[1]+'</button>'}).join('')+'</div></div>'+
      '<div class="grupo"><label for="bbeD">Sobre o material (opcional)</label><textarea class="msg" id="bbeD" maxlength="1500" placeholder="Em poucas linhas: do que trata, para quem é."></textarea></div>'+
      '<div class="grupo"><span class="tit">Arquivo</span><div class="bb-arq"><input type="file" id="bbeF" accept=".pdf,.doc,.docx,.odt,.ppt,.pptx,.odp,.epub,.txt,.jpg,.jpeg,.png"></div><p class="or-dica" style="font-size:13px;margin:6px 2px 0;color:var(--t2)">PDF, Word, PowerPoint, EPUB ou imagem, até 30 MB.</p></div>'+
      '<div class="grupo"><label for="bbeL">Ou um link (Google Drive, site)</label><input class="campo" id="bbeL" type="url" placeholder="https://"></div>'+
      '<label class="bb-chk"><input type="checkbox" id="bbeR"> Só membros podem baixar (material interno da igreja)</label>'+
      '<label class="bb-chk"><input type="checkbox" id="bbeOk"> Este material foi escrito por mim ou por irmãos da IPT, ou temos permissão do autor para compartilhar. *</label>'+
      '<div class="rodape-sheet"><button type="button" class="bt-s" onclick="fecharSheet()">Cancelar</button><button type="button" class="bt-p" id="bbeBtn">Enviar</button></div></div>'+
      '<div id="bbe-ok" class="ok-final" hidden><div class="sel">'+svg('<path d="M5 12l5 5L19 7"/>',34)+'</div><h2 id="bbeOkT">Recebemos!</h2><p id="bbeOkP"></p><button type="button" class="bt-p" style="width:100%;margin-top:16px" onclick="fecharSheet()">Fechar</button></div>';
    document.body.appendChild(s);
    s.querySelectorAll('#bbeC button').forEach(function(b){b.onclick=function(){s.querySelectorAll('#bbeC button').forEach(function(x){x.classList.toggle('on',x===b)})}});
    $('bbeBtn').onclick=enviar;return s}
  function abrirEnvio(){if(!membro()&&!lider()){toast('Seu acesso ainda está sendo liberado pelo Conselho. Depois disso você poderá enviar.',4500);return}
    folha();$('bbe-form').hidden=false;$('bbe-ok').hidden=true;
    $('bbeSub').textContent=lider()?'Você pode publicar direto. O material fica disponível para todos assim que enviar.':'A liderança revisa o material antes de publicar. Você recebe a resposta aqui na Biblioteca.';
    var p=window.IPT_AUTH&&IPT_AUTH.perfil;if(p&&p.nome&&!$('bbeA').value)$('bbeA').value=p.nome;
    abrirSheet('sh-bibEnv')}
  function enviar(){var b=$('bbeBtn');if(b.disabled)return;
    var cat=($('sh-bibEnv').querySelector('#bbeC .on')||{}).dataset,f=$('bbeF').files[0],lk=val('bbeL');cat=cat&&cat.v;
    if(!val('bbeT')||!val('bbeA')){toast('Preencha o título e o autor.');return}
    if(!cat){toast('Escolha o tipo de material.');return}
    if(!f&&!lk){toast('Escolha um arquivo ou cole um link.');return}
    if(f&&f.size>MAX){toast('O arquivo passa de 30 MB. Envie por um link do Google Drive.',4500);return}
    if(f&&!TIPOS[ext(f.name)]){toast('Esse tipo de arquivo não é aceito.');return}
    if(lk&&!/^https?:\/\//i.test(lk))lk='https://'+lk;
    if(!$('bbeOk').checked){toast('Confirme que o material pode ser compartilhado.');return}
    b.disabled=true;b.textContent=f?'Enviando arquivo…':'Enviando…';
    var pub=lider(),caminho=f?eu()+'/'+Date.now()+'-'+f.name.normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^\w.-]+/g,'-').slice(-80):null;
    var up=f?db().storage.from('biblioteca').upload(caminho,f,{contentType:f.type||undefined,upsert:false}):Promise.resolve({});
    up.then(function(r){if(r.error)throw r.error;
      var p=window.IPT_AUTH&&IPT_AUTH.perfil;
      return db().from('biblioteca_itens').insert({titulo:val('bbeT'),autor:val('bbeA'),categoria:cat,descricao:val('bbeD')||null,arquivo:caminho,link:f?null:lk,
        tipo:f?ext(f.name):'link',tamanho:f?f.size:null,restrito:$('bbeR').checked,status:pub?'publicado':'pendente',publicado_em:pub?new Date().toISOString():null,
        enviado_nome:(p&&p.nome)||null})})
    .then(function(r){b.disabled=false;b.textContent='Enviar';if(r&&r.error)throw r.error;
      $('bbe-form').hidden=true;$('bbe-ok').hidden=false;
      $('bbeOkT').textContent=pub?'Publicado!':'Recebemos!';
      $('bbeOkP').textContent=pub?'O material já está na Biblioteca.':'A liderança vai revisar o material. Enquanto isso, ele aparece para você na Biblioteca como “Em revisão”.';
      ['bbeT','bbeD','bbeL'].forEach(function(id){$(id).value=''});$('bbeF').value='';$('bbeR').checked=false;$('bbeOk').checked=false;
      carregar()})
    .catch(function(x){b.disabled=false;b.textContent='Enviar';console.error(x);toast('Não foi possível enviar agora. Tente de novo.');if(caminho)db().storage.from('biblioteca').remove([caminho])})}

  // ---------- Painel › Mural › Biblioteca ----------
  var FL='pendente';
  function aba(){var abas=document.querySelector('.ld-abas');if(!abas)return null;
    var bt=abas.querySelector('[data-ld="biblioteca"]'),sec=$('ld-biblioteca');
    if(!bt){bt=document.createElement('button');bt.dataset.ld='biblioteca';bt.textContent='Biblioteca';bt.onclick=function(){ldAba('biblioteca');painel()};abas.appendChild(bt)}
    if(!sec){sec=document.createElement('section');sec.className='ld-painel';sec.id='ld-biblioteca';sec.hidden=true;var ref=$('ld-cuidado');ref.parentNode.insertBefore(sec,ref)}
    bt.hidden=!lider();return sec}
  function painel(){var s=aba();if(!s||!lider()||!db())return;
    db().from('biblioteca_itens').select('*').order('criado_em',{ascending:false}).limit(400).then(function(r){var L=r.data||[];window.__bibLid=L;
      var pend=L.filter(function(x){return x.status==='pendente'}),pub=L.filter(function(x){return x.status==='publicado'});
      var vis=FL==='pendente'?pend:pub;
      s.innerHTML='<p class="ld-obs" style="margin:0 0 10px">Material enviado pelos irmãos para a Biblioteca. Confira o arquivo antes de publicar: precisa ser fiel às Escrituras e de autoria de irmãos da IPT, ou com permissão do autor.</p>'+
        '<div class="bb-f"><button type="button" data-f="pendente" class="'+(FL==='pendente'?'on':'')+'">Para revisar ('+pend.length+')</button><button type="button" data-f="publicado" class="'+(FL==='publicado'?'on':'')+'">Publicados ('+pub.length+')</button><button type="button" id="bbPNovo">'+svg(I.mais,16)+' Publicar</button></div>'+
        (vis.length?vis.map(function(x){var t=TIPOS[ext(x.arquivo)]||(x.link?'LINK':'ARQ');
          return '<div class="bb-it"><span class="bb-tp">'+t+'</span><div><small>'+(NOMECAT[x.categoria]||'')+(x.restrito?'<span class="bb-sel">Só membros</span>':'')+'</small><b>'+e(x.titulo)+'</b><span class="bb-au">'+e(x.autor||'')+(x.enviado_nome&&x.enviado_nome!==x.autor?' · enviado por '+e(x.enviado_nome):'')+'</span>'+(x.descricao?'<p>'+e(x.descricao)+'</p>':'')+
            '<div class="bb-ac"><button type="button" class="s" data-b="'+x.id+'">'+(x.arquivo?'Ver arquivo':'Abrir link')+'</button>'+
            (x.status==='pendente'?'<button type="button" data-pub="'+x.id+'">Publicar</button><button type="button" class="x" data-rec="'+x.id+'">Recusar</button>':
              '<i>'+(x.baixados||0)+' downloads</i><button type="button" class="s" data-res="'+x.id+'">'+(x.restrito?'Liberar para todos':'Só membros')+'</button><button type="button" class="x" data-x="'+x.id+'">Tirar</button>')+'</div></div></div>'}).join(''):
          '<p class="ld-vazio">'+(FL==='pendente'?'Nada para revisar.':'Nada publicado ainda.')+'</p>');
      s.querySelectorAll('[data-f]').forEach(function(b){b.onclick=function(){FL=b.dataset.f;painel()}});
      $('bbPNovo').onclick=abrirEnvio;
      s.querySelectorAll('[data-b]').forEach(function(b){b.onclick=function(){baixar(b.dataset.b,b)}});
      s.querySelectorAll('[data-pub]').forEach(function(b){b.onclick=function(){mudar(b.dataset.pub,{status:'publicado',publicado_em:new Date().toISOString()},'Publicado na Biblioteca.')}});
      s.querySelectorAll('[data-rec]').forEach(function(b){b.onclick=function(){var m=prompt('Por que não vai ser publicado? (a pessoa não vê este texto agora; fica guardado para a conversa)','');if(m===null)return;mudar(b.dataset.rec,{status:'recusado',motivo_recusa:m||null},'Recusado.')}});
      s.querySelectorAll('[data-res]').forEach(function(b){b.onclick=function(){var x=porId(b.dataset.res);mudar(x.id,{restrito:!x.restrito},x.restrito?'Liberado para todos.':'Agora só membros baixam.')}});
      s.querySelectorAll('[data-x]').forEach(function(b){b.onclick=function(){if(confirm('Tirar este material da Biblioteca e apagar o arquivo? Não dá para desfazer.'))apagar(b.dataset.x)}});
    })}
  window.__bibPainel=painel;
  function mudar(id,d,msg){db().from('biblioteca_itens').update(d).eq('id',id).then(function(r){if(r.error){toast('Não foi possível salvar.');console.error(r.error);return}toast(msg);painel();carregar()})}
  setInterval(function(){aba()},1500);setTimeout(aba,400);

  // ---------- entradas: Início e Mural ----------
  var cd=document.querySelector('.grade');
  if(cd){var bt=document.createElement('button');bt.className='cd-home';bt.id='bbHome';bt.onclick=function(){mostrar('biblioteca')};
    bt.innerHTML='<span class="ic">'+svg(I.livros,24)+'</span><div><small>Para ler e baixar</small><b>Biblioteca</b><span>Reflexões, aulas, livros e atividades</span></div><span class="ir"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg></span>';
    cd.insertAdjacentElement('afterend',bt)}
  var ml=document.querySelector('.mu-lista');
  if(ml){var it=document.createElement('button');it.className='mu-item';it.onclick=function(){mostrar('biblioteca')};
    it.innerHTML='<span class="ic">'+svg(I.livros,22)+'</span><div><small>Biblioteca</small><b>Para ler e baixar</b><span>Aulas, estudos, livros e atividades das crianças.</span></div><span class="ir"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg></span>';
    ml.insertBefore(it,ml.children[2]||null)}
})();
