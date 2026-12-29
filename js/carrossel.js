/* Mural rotativo da tela inicial: a liderança esconde ou mostra os quadros fixos
   e cria quadros próprios (temporários ou não), que aparecem primeiro.
   Dados em conteudo 'carrossel' {ocultos:[...], extras:[...]}; imagens em site/carrossel/. */
(function(){
  function $(id){return document.getElementById(id)}
  function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function hoje(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  function dm(s){if(!s)return '';var p=s.split('-');return p[2]+'/'+p[1]}
  function pode(){return !!(window.IPT_PODE&&(IPT_PODE('avisos')||IPT_PODE('enviar_aviso')))||!!(window.IPT_TEM&&IPT_TEM('admin'))}
  var SOBE='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>',LAPIS='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4z"/></svg>';
  var PEGA='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01"/></svg>';
  var SR=null;function sortable(){if(SR)return SR;SR=new Promise(function(ok,nao){if(window.Sortable)return ok();var t=document.createElement('script');t.src='js/vendor/Sortable.min.js';t.onload=ok;t.onerror=nao;document.head.appendChild(t)});return SR}
  var CFG={ocultos:[],extras:[]};
  var CORES={verde:'linear-gradient(160deg,#2C8563,#1B3528)',floresta:'#1B3528',terracota:'linear-gradient(160deg,#B5653F,#7E3F24)',salvia:'linear-gradient(160deg,#86A291,#5D7A69)',
    azul:'linear-gradient(160deg,#3D5A80,#1F2F47)',vinho:'linear-gradient(160deg,#8C3B4A,#4F1D29)',mostarda:'linear-gradient(160deg,#C99A2E,#8A6417)',grafite:'linear-gradient(160deg,#4A4F55,#23272B)',
    papel:'#F4EFE6',areia:'linear-gradient(160deg,#EFE2C6,#DCC79E)'};
  var NOMES={verde:'Verde',floresta:'Floresta',terracota:'Terracota',salvia:'Sálvia',azul:'Azul noite',vinho:'Vinho',mostarda:'Mostarda',grafite:'Grafite',papel:'Papel',areia:'Areia'};
  var CLAROS={papel:1,areia:1};
  // fundos prontos (paisagens originais do app e a arte de missões)
  var FUNDOS=[['assets/fundos/montanhas.jpg','Montanhas'],['assets/fundos/mar.jpg','Mar'],['assets/fundos/trigo.jpg','Trigo'],['assets/fundos/lago.jpg','Lago'],['assets/fundos/estrelas.jpg','Estrelas'],['assets/fundos/floresta.jpg','Floresta'],['assets/missoes-slide.jpg','Nações']];
  var ACOES=[['nada','Nada (só mostra)'],['agenda','Agenda da semana (Mural)'],['mural','Mural'],['pg','Página dos PGs'],['saf','Página da SAF'],['ajunt','Ajuntamento'],['servir','Servir'],['oracao','Oração'],['missoes','Missões (projetos para participar em oração)'],['semana-oracao','Semana de Oração (Pai Nosso)'],['biblioteca','Biblioteca'],['culto','Culto em família'],['link','Um link (site, mapa, inscrição)']];
  function agir(q){var a=q.acao||'nada';
    if(a==='album'&&q.prog){if(window.muAba){mostrar('mural');muAba('prog')}if(window.IPT_ALBUM)IPT_ALBUM.abrir(q.prog);return}
    if(a==='link'&&/^https:\/\//.test(q.url||'')){if(window.IPT_ABRIR_LINK)IPT_ABRIR_LINK(q.url);else window.open(q.url,'_blank','noopener');return}
    var f={'semana-oracao':function(){if(window.IPT_SDO)IPT_SDO.abrir();else location.hash='semana-oracao'},agenda:function(){mostrar('mural');if(window.muAba)muAba('agenda')},mural:function(){mostrar('mural')},pg:function(){if(window.abrirPG)abrirPG()},saf:function(){if(window.abrirSAF)abrirSAF()},ajunt:function(){if(window.abrirAjuntamento)abrirAjuntamento()},servir:function(){if(window.abrirVisaoServir)abrirVisaoServir();else mostrar('servir')},oracao:function(){mostrar('oracao')},missoes:function(){location.hash='missao'},biblioteca:function(){mostrar('biblioteca')},culto:function(){if(window.abrirCulto)abrirCulto()}}[a];if(f)f()}
  /* programações marcadas no Mural entram sozinhas, do dia em que são marcadas até o dia seguinte ao evento */
  var PROGS=[];var DS=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
  // depois do evento, o quadro fica uma semana chamando para as fotos
  // programação de Natal, Páscoa, Ano Novo ou Reforma ainda sem foto no álbum: usa a arte da temporada
  function ontem(){var d=new Date();d.setDate(d.getDate()-7);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  function progQuadros(){var h=hoje(),o=ontem();var mb=window.IPT_AUTH&&IPT_AUTH.perfil&&IPT_AUTH.perfil.papel&&IPT_AUTH.perfil.papel!=='pendente';return PROGS.filter(function(p){return p.data>=o&&(mb||p.data>=h)}).sort(function(a,b){var pa=a.data<h,pb=b.data<h;if(pa!==pb)return pa?1:-1;return a.data<b.data?(pa?1:-1):(pa?-1:1)}).map(function(p){
    var dt=new Date(p.data+'T12:00:00'),passou=p.data<h,dia=p.data===h?'Hoje':DS[dt.getDay()]+', '+dm(p.data);
    return {k:'prog:'+p.id,rotulo:passou?'Confira as fotos':'Programação',titulo:p.titulo,texto:passou?'Veja como foi e envie as suas fotos também.':[dia,p.hora,p.local].filter(Boolean).join(' · '),cor:'verde',img:(!p.capa&&!p.depois&&window.IPT_TEMPORADA)?IPT_TEMPORADA.progImg(p.titulo):'',arte:(passou?p.depois:p.capa)||p.capa||'',acao:'album',prog:p.id,data:p.data,hora:p.hora,passou:passou}})}
  /* todos os quadros na ordem escolhida (CFG.ordem); os novos entram na frente */
  function itens(){var L=[];
    (CFG.extras||[]).forEach(function(q,i){L.push({k:'x:'+q.id,tipo:'extra',i:i,q:q,on:q.ativo!==false,vale:vale(q)})});
    progQuadros().forEach(function(q){L.push({k:q.k,tipo:'prog',q:q,on:(CFG.ocultos||[]).indexOf(q.k)<0,vale:true})});
    var tr=$('trilho');if(tr)[].forEach.call(tr.querySelectorAll('[data-sl]'),function(x){L.push({k:x.dataset.sl,tipo:'fixo',el:x,nome:x.dataset.nome||x.dataset.sl,on:(CFG.ocultos||[]).indexOf(x.dataset.sl)<0,vale:true})});
    var o=CFG.ordem||[];L.forEach(function(x,n){x.n=n;x.o=o.indexOf(x.k)});
    return L.sort(function(a,b){if((a.o<0)!==(b.o<0))return a.o<0?-1:1;return a.o<0?a.n-b.n:a.o-b.o})}

  function carregarProgs(){var db=window.IPT_DB;if(!db)return Promise.resolve();
    return db.from('programacoes').select('id,titulo,data,hora,local').gte('data',ontem()).order('data').then(function(r){if(r.error)return;PROGS=r.data||[];aplicar();return capas(db)},function(){})}
  // capa do quadro: a primeira foto do álbum (a arte do evento); depois do evento, a foto mais nova
  function capas(db){var ids=PROGS.map(function(p){return p.id});if(!ids.length)return;
    return db.from('album_midias').select('programacao_id,caminho,tipo,criado_em').in('programacao_id',ids).eq('tipo','foto').order('criado_em').then(function(r){var m=r.data||[];if(r.error||!m.length)return;
      var prim={},ult={};m.forEach(function(x){if(!prim[x.programacao_id])prim[x.programacao_id]=x.caminho;ult[x.programacao_id]=x.caminho});
      var cs=[];for(var k in prim){cs.push(prim[k]);if(ult[k]!==prim[k])cs.push(ult[k])}
      return db.storage.from('album').createSignedUrls(cs,6*3600).then(function(u){var mp={};(u.data||[]).forEach(function(x){if(x.signedUrl)mp[x.path]=x.signedUrl});
        PROGS.forEach(function(p){p.capa=mp[prim[p.id]]||'';p.depois=mp[ult[p.id]]||''});aplicar()})},function(){})}
  function vale(q){if(q.ativo===false)return false;var h=hoje();if(q.inicio&&h<q.inicio)return false;if(q.fim&&h>q.fim)return false;return true}
  var css=document.createElement('style');
  css.textContent='.s-extra{cursor:pointer}.s-extra.com-arte{padding-right:calc(34% + 18px)}.s-extra>.arte-marca{position:absolute;inset:-12px;background-position:center;background-size:cover;opacity:.16;filter:grayscale(1) blur(1.5px);mix-blend-mode:luminosity;pointer-events:none}.s-extra>.arte-mini{position:absolute;right:16px;top:50%;transform:translateY(-50%) rotate(2deg);max-height:78%;max-width:32%;width:auto;height:auto;border-radius:10px;box-shadow:0 10px 24px rgba(0,0,0,.35);border:3px solid rgba(255,255,255,.9)}.s-extra.com-arte h3{font-size:20px;line-height:1.15}.s-extra.com-arte p{font-size:13.5px}.s-extra.claro{color:var(--v3)}.s-extra.comimg::before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 30%,rgba(10,20,15,.78) 100%)}.s-extra>*{position:relative}.s-extra .tipo{align-self:flex-start}'+
    '#sh-carrossel .cr-it{display:flex;align-items:center;gap:10px;background:#fff;border-radius:16px;box-shadow:var(--sombra);padding:10px 12px;margin:8px 0}#sh-carrossel .cr-mini{flex:none;width:58px;height:40px;border-radius:10px;background-size:cover;background-position:center}#sh-carrossel .cr-it>div{flex:1;min-width:0}'+
    '#sh-carrossel .cr-it b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;font-size:15px;line-height:1.25;color:var(--v3);overflow:hidden}#sh-carrossel .cr-it small{display:block;font-size:12.5px;color:var(--t2)}#sh-carrossel .cr-it small.fim{color:#B3402F}'+
    '#sh-carrossel .cr-sw{flex:none;min-height:36px;padding:0 12px;border-radius:999px;border:0;font:inherit;font-size:13px;font-weight:600;background:#E3F4EA;color:#1E7A55}#sh-carrossel .cr-sw.off{background:#F3F6F2;color:var(--t2)}#sh-carrossel .cr-ic:disabled{opacity:.35}#sh-carrossel .cr-pega{flex:none;display:flex;align-items:center;justify-content:center;width:34px;align-self:stretch;margin:-8px 0 -8px -10px;border-radius:16px 0 0 16px;color:var(--v2);touch-action:none;cursor:grab;background:rgba(44,133,99,.08)}#sh-carrossel .cr-pos{flex:none;min-width:30px;height:30px;border-radius:50%;border:0;background:#F3F6F2;font:inherit;font-weight:700;font-size:13px;color:var(--v2)}#sh-carrossel .sortable-ghost{opacity:.4}#sh-carrossel .sortable-chosen{box-shadow:0 8px 24px rgba(27,53,40,.18)}#sh-carrossel .cr-it{padding:8px 10px;gap:8px}#sh-carrossel .cr-mini{width:44px;height:34px}#sh-carrossel .cr-sw{padding:0 10px}#sh-carrossel .cr-ic{flex:none;display:grid;place-items:center;width:36px;height:36px;border-radius:10px;border:0;background:#F3F6F2;color:var(--v2);font:inherit;font-weight:700}'+
    '#sh-carrossel .cr-gr{font-size:12.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--t2);margin:16px 2px 4px}#sh-carrossel .cr-novo{display:block;width:100%;min-height:50px;border-radius:16px;border:0;background:var(--v3);color:#fff;font:inherit;font-weight:600;font-size:16px;margin:4px 0 6px}'+
    '#sh-carrossel label{display:block;font-size:13px;font-weight:600;color:var(--t2);margin:12px 0 5px}#sh-carrossel .cr-cores{display:flex;gap:8px;flex-wrap:wrap}#sh-carrossel .cr-cores button{width:42px;height:42px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1px var(--linha,#E3EAE5)}#sh-carrossel .cr-cores button.on{box-shadow:0 0 0 3px var(--v2)}'+
    '#sh-carrossel .cr-fundos{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}#sh-carrossel .cr-fundos button{position:relative;height:56px;border-radius:12px;border:3px solid #fff;background-size:cover;background-position:center;box-shadow:0 0 0 1px var(--linha,#E3EAE5)}#sh-carrossel .cr-fundos button.on{box-shadow:0 0 0 3px var(--v2)}#sh-carrossel .cr-fundos span{position:absolute;left:4px;right:4px;bottom:3px;font-size:10.5px;font-weight:700;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.7)}#sh-carrossel .cr-prev{height:170px;border-radius:20px;overflow:hidden;margin:6px 0 4px}#sh-carrossel .cr-prev .slide{height:100%}#sh-carrossel .cr-2{display:grid;grid-template-columns:1fr 1fr;gap:10px}#sh-carrossel .cr-acoes{display:flex;gap:8px;margin-top:16px}#sh-carrossel .cr-acoes button{flex:1}';
  document.head.appendChild(css);
  function slideHtml(q){var claro=!q.img&&CLAROS[q.cor];
    return (q.arte?'<span class="arte-marca" style="background-image:url(&quot;'+esc(q.arte)+'&quot;)"></span><img class="arte-mini" src="'+esc(q.arte)+'" alt="">':'')+'<span class="tipo">'+esc(q.rotulo||'')+'</span><h3>'+esc(q.titulo||'')+'</h3>'+(q.texto?'<p>'+esc(q.texto)+'</p>':'')}
  function estiloSlide(el,q){el.className='slide s-extra'+(!q.img&&CLAROS[q.cor]?' claro':'')+(q.img?' comimg':'')+(q.arte?' com-arte':'');el.style.background=q.img?'url("'+q.img+'") center/cover':(q.cor==='original'&&q.bg?q.bg:(CORES[q.cor]||CORES.verde))}
  function aplicar(){var tr=$('trilho');if(!tr)return;
    tr.querySelectorAll('.s-extra').forEach(function(x){x.remove()});
    itens().forEach(function(x){var el=x.el;
      if(x.tipo!=='fixo'){if(!x.on||!x.vale)return;var q=x.q;el=document.createElement('article');estiloSlide(el,q);el.setAttribute('role','button');el.tabIndex=0;el.setAttribute('aria-label',(q.rotulo?q.rotulo+': ':'')+(q.titulo||''));el.innerHTML=slideHtml(q);el.onclick=function(){agir(q)}}
      else el.style.display=x.on?'':'none';
      tr.appendChild(el)});
    if(window.IPT_CARROSSEL_REFAZER)IPT_CARROSSEL_REFAZER()}
  function carregar(){var db=window.IPT_DB;if(!db)return Promise.resolve();
    return db.from('conteudo').select('valor').eq('chave','carrossel').maybeSingle().then(function(r){if(r.data&&r.data.valor){CFG=r.data.valor;CFG.ocultos=CFG.ocultos||[];CFG.extras=CFG.extras||[];aplicar()}},function(){})}
  // primeiro o que já veio no conteúdo, depois a versão do banco
  setTimeout(function(){var C=window.IPT_CONTEUDO;if(C&&C.carrossel){CFG=C.carrossel;CFG.ocultos=CFG.ocultos||[];CFG.extras=CFG.extras||[];aplicar()}carregar();carregarProgs()},400);
  setInterval(carregarProgs,10*60000);
  // quando o login termina de carregar, busca de novo (membros veem as programações só para membros e o "Confira as fotos")
  (function(){var n=0,t=setInterval(function(){if((window.IPT_AUTH&&IPT_AUTH.perfil)||++n>20){clearInterval(t);if(n<=20)carregarProgs()}},1000)})();
  // quando alguém marca ou apaga uma programação, o mural da frente acompanha
  document.addEventListener('ipt-prog',function(){setTimeout(carregarProgs,800)});
  setInterval(function(){var d=hoje();if(d!==aplicar.dia){aplicar.dia=d;aplicar()}},60000);aplicar.dia=hoje();

  /* ---------- editor ---------- */
  var ED=null,img=null;
  function sheet(){var s=$('sh-carrossel');if(s)return s;s=document.createElement('div');s.className='sheet';s.id='sh-carrossel';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');s.setAttribute('aria-labelledby','crTitulo');document.body.appendChild(s);return s}
  function salvar(nova,msg){var db=window.IPT_DB;if(!db)return Promise.resolve(false);
    return db.from('conteudo').upsert({chave:'carrossel',valor:nova,atualizado_em:new Date().toISOString()}).then(function(r){
      if(r.error){console.error(r.error);toast('Não foi possível salvar. Confira a internet e tente de novo.',4500);return false}
      CFG=nova;if(window.IPT_CONTEUDO)IPT_CONTEUDO.carrossel=nova;aplicar();if(msg)toast(msg);return true},function(){toast('Não foi possível salvar.',4500);return false})}
  function copia(){return JSON.parse(JSON.stringify(CFG))}
  function lista(){var s=sheet();ED=null;var L=itens(),hj=hoje();
    var h='<div class="alca"></div><h2 id="crTitulo">Mural rotativo</h2><div class="sub">Os quadros que passam na tela inicial, na ordem em que aparecem. Para mudar, segure a alça ⋮⋮ e arraste. Também dá para tocar no número e dizer a posição.</div>'+
      '<button type="button" class="cr-novo" id="crNovo">+ Novo quadro</button>';
    h+='<div class="cr-lista">'+L.map(function(x,n){var nome,sub,mini='',ed='';
      if(x.tipo==='extra'){var q=x.q;nome=q.titulo||'(sem título)';mini=q.img?'url(&quot;'+esc(q.img)+'&quot;) center/cover':CORES[q.cor]||CORES.verde;
        sub=q.fim&&hj>q.fim?'<small class="fim">Seu quadro · terminou em '+dm(q.fim)+'</small>':q.inicio&&hj<q.inicio?'<small>Seu quadro · começa em '+dm(q.inicio)+(q.fim?', até '+dm(q.fim):'')+'</small>':'<small>Seu quadro · '+(q.fim?'até '+dm(q.fim):'sem data para sair')+'</small>';
        ed='<button type="button" class="cr-ic" data-ed="'+x.i+'" aria-label="Editar">'+LAPIS+'</button>'}
      else if(x.tipo==='prog'){var p=x.q;nome=p.titulo;mini=p.arte?'url(&quot;'+esc(p.arte)+'&quot;) center/cover':CORES.verde;sub='<small>Programação · '+(p.passou?'já passou, pedindo as fotos':dm(p.data)+(p.hora?' · '+esc(p.hora):''))+'</small>';ed='<button type="button" class="cr-ic" data-edp="'+esc(p.prog)+'" aria-label="Editar programação">'+LAPIS+'</button>'}
      else{nome=x.nome;mini=esc(getComputedStyle(x.el).backgroundImage!=='none'?getComputedStyle(x.el).backgroundImage:getComputedStyle(x.el).backgroundColor).replace(/"/g,'&quot;');sub='<small>Quadro fixo do app</small>';ed='<button type="button" class="cr-ic" data-edf="'+esc(x.k)+'" aria-label="Editar uma cópia">'+LAPIS+'</button>'}
      return '<div class="cr-it" data-k="'+esc(x.k)+'"><span class="cr-pega" aria-label="Arrastar para mudar a ordem">'+PEGA+'</span><button type="button" class="cr-pos" data-pos="'+n+'" aria-label="Posição '+(n+1)+'. Tocar para escolher outra">'+(n+1)+'</button><span class="cr-mini" style="background:'+mini+'"></span><div><b>'+esc(nome)+'</b>'+sub+'</div>'+ed+
        '<button type="button" class="cr-sw'+(x.on?'':' off')+'" data-sw="'+n+'">'+(x.on?'Aparece':'Escondido')+'</button></div>'}).join('')+'</div>';
    h+='<p class="ld-obs" style="margin-top:12px">As programações marcadas no Mural entram sozinhas e usam a primeira foto do álbum como capa. Depois do evento ficam uma semana chamando para as fotos.</p>';
    s.innerHTML=h;
    $('crNovo').onclick=function(){form(null)};
    s.querySelectorAll('[data-ed]').forEach(function(b){b.onclick=function(){form(+b.dataset.ed)}});
    s.querySelectorAll('[data-edp]').forEach(function(b){b.onclick=function(){if(window.IPT_ALBUM&&IPT_ALBUM.editar){fecharSheet();setTimeout(function(){IPT_ALBUM.editar(b.dataset.edp)},300)}}});
    s.querySelectorAll('[data-edf]').forEach(function(b){b.onclick=function(){copiaFixo(b.dataset.edf,L)}});
    function mover(de,para){if(de===para)return;var ks=L.map(function(x){return x.k});ks.splice(para,0,ks.splice(de,1)[0]);var c=copia();c.ordem=ks;salvar(c,'Ordem salva').then(lista)}
    s.querySelectorAll('[data-pos]').forEach(function(b){b.onclick=function(){var de=+b.dataset.pos,tot=L.length,v=prompt('Mover este quadro para qual posição? (1 a '+tot+')',String(de+1));if(v==null)return;var n=parseInt(v,10);if(!(n>=1&&n<=tot)){toast('Escolha um número de 1 a '+tot);return}mover(de,n-1)}});
    var cx=s.querySelector('.cr-lista');sortable().then(function(){if(!window.Sortable||!cx)return;Sortable.create(cx,{handle:'.cr-pega',draggable:'.cr-it',animation:160,onEnd:function(ev){if(ev.oldIndex!==ev.newIndex)mover(ev.oldIndex,ev.newIndex)}})}).catch(function(){});
    s.querySelectorAll('[data-sw]').forEach(function(b){b.onclick=function(){var x=L[+b.dataset.sw],c=copia();
      if(x.tipo==='extra'){var q=c.extras[x.i];q.ativo=q.ativo===false}else{var i=c.ocultos.indexOf(x.k);if(i>=0)c.ocultos.splice(i,1);else c.ocultos.push(x.k)}
      salvar(c,x.on?'Quadro escondido':'O quadro voltou a aparecer').then(lista)}});
  }
  // quadro fixo: vira uma cópia editável no mesmo lugar; o original fica escondido (volta se a cópia for apagada)
  var ACAO_FIXO={'s-servir':'servir','s-pg':'pg','s-prog':'agenda','s-saf':'saf','s-ajunt':'ajunt'};
  function copiaFixo(k,L){var el=document.querySelector('#trilho [data-sl="'+k+'"]');if(!el)return;var cs=getComputedStyle(el);
    var q={id:'fx'+Date.now(),copiaDe:k,rotulo:((el.querySelector('.tipo')||{}).textContent||'').trim(),titulo:((el.querySelector('h3')||{}).textContent||el.dataset.nome||'').trim(),
      texto:((el.querySelector('p')||{}).textContent||'').trim(),cor:'original',bg:cs.backgroundImage!=='none'?cs.backgroundImage:cs.backgroundColor,img:'',acao:ACAO_FIXO[k]||'nada',url:'',inicio:'',fim:'',ativo:true};
    var n=copia();n.extras=n.extras||[];n.extras.unshift(q);if(n.ocultos.indexOf(k)<0)n.ocultos.push(k);
    var ks=L.map(function(x){return x.k===k?'x:'+q.id:x.k});n.ordem=ks;
    salvar(n,'Cópia criada. Agora é só editar.').then(function(ok){if(ok)form(0)})}
  function form(i){var s=sheet(),q=i==null?{id:'q'+Date.now(),rotulo:'',titulo:'',texto:'',cor:'verde',img:'',acao:'agenda',url:'',inicio:hoje(),fim:'',ativo:true}:JSON.parse(JSON.stringify(CFG.extras[i]));ED={i:i,q:q};img=null;
    s.innerHTML='<div class="alca"></div><h2 id="crTitulo">'+(i==null?'Novo quadro':'Editar quadro')+'</h2>'+
      '<div class="cr-prev"><article class="slide" id="crPrev"></article></div>'+
      '<label for="crRot">Rótulo pequeno (ex.: Programação, Aviso)</label><input class="campo" id="crRot" maxlength="30" value="'+esc(q.rotulo)+'">'+
      '<label for="crTitI">Título</label><input class="campo" id="crTitI" maxlength="60" value="'+esc(q.titulo)+'">'+
      '<label for="crTx">Texto curto (opcional)</label><input class="campo" id="crTx" maxlength="90" value="'+esc(q.texto)+'">'+
      '<label>Cor do fundo</label><div class="cr-cores">'+(q.bg?'<button type="button" data-cor="original" aria-label="Original" title="Original" style="background:'+esc(q.bg).replace(/&quot;/g,"'")+'"></button>':'')+Object.keys(CORES).map(function(k){return '<button type="button" data-cor="'+k+'" aria-label="'+NOMES[k]+'" title="'+NOMES[k]+'" style="background:'+CORES[k]+'"></button>'}).join('')+'</div>'+
      '<label>Ou um fundo pronto</label><div class="cr-fundos">'+FUNDOS.map(function(f){return '<button type="button" data-fundo="'+f[0]+'" aria-label="'+f[1]+'" style="background-image:url(&quot;'+f[0]+'&quot;)"><span>'+f[1]+'</span></button>'}).join('')+'</div>'+
      '<label>Ou uma imagem (a arte da programação, uma foto)</label><div class="cr-2"><label class="bt-s" style="display:flex;align-items:center;justify-content:center;min-height:44px;margin:0;cursor:pointer;color:var(--v2)">Escolher imagem<input type="file" id="crImg" accept="image/*" hidden></label><button type="button" class="bt-s" id="crSemImg">Sem imagem</button></div>'+
      '<label for="crAc">Ao tocar no quadro</label><select class="campo" id="crAc">'+ACOES.map(function(a){return '<option value="'+a[0]+'"'+(q.acao===a[0]?' selected':'')+'>'+a[1]+'</option>'}).join('')+'</select>'+
      '<input class="campo" id="crUrl" inputmode="url" placeholder="https://..." style="margin-top:8px'+(q.acao==='link'?'':';display:none')+'" value="'+esc(q.url||'')+'">'+
      '<div class="cr-2"><div><label for="crIni">Aparece a partir de</label><input class="campo" type="date" id="crIni" value="'+esc(q.inicio||'')+'"></div><div><label for="crFim">Some depois de (opcional)</label><input class="campo" type="date" id="crFim" value="'+esc(q.fim||'')+'"></div></div>'+
      '<p class="ld-obs" style="margin-top:6px">Para uma programação, coloque a data do evento em "Some depois de". Sem essa data, o quadro fica até você esconder.</p>'+
      '<div class="cr-acoes"><button type="button" class="bt-s" id="crVoltar">Voltar</button><button type="button" class="bt-p" id="crSalvar">Salvar quadro</button></div>'+
      (i!=null?'<button type="button" class="bt-s" id="crApagar" style="width:100%;margin-top:10px;color:#B3402F">Apagar este quadro</button>':'');
    function ler(){q.rotulo=$('crRot').value.trim();q.titulo=$('crTitI').value.trim();q.texto=$('crTx').value.trim();q.acao=$('crAc').value;q.url=$('crUrl').value.trim();q.inicio=$('crIni').value;q.fim=$('crFim').value}
    function prev(){ler();var p=$('crPrev');estiloSlide(p,img?Object.assign({},q,{img:img.url}):q);p.innerHTML=slideHtml(q);
      s.querySelectorAll('[data-cor]').forEach(function(b){b.classList.toggle('on',!q.img&&!img&&b.dataset.cor===q.cor)});s.querySelectorAll('[data-fundo]').forEach(function(b){b.classList.toggle('on',!img&&q.img===b.dataset.fundo)})}
    ['crRot','crTitI','crTx','crIni','crFim','crUrl'].forEach(function(id){$(id).oninput=prev});
    $('crAc').onchange=function(){$('crUrl').style.display=this.value==='link'?'':'none';prev()};
    s.querySelectorAll('[data-cor]').forEach(function(b){b.onclick=function(){q.cor=b.dataset.cor;q.img='';img=null;prev()}});
    s.querySelectorAll('[data-fundo]').forEach(function(b){b.onclick=function(){q.img=b.dataset.fundo;img=null;prev()}});
    $('crSemImg').onclick=function(){q.img='';img=null;prev()};
    $('crImg').onchange=function(){var f=this.files[0];if(!f)return;reduzir(f).then(function(b){img={blob:b,url:URL.createObjectURL(b)};prev()})};
    $('crVoltar').onclick=lista;
    if($('crApagar'))$('crApagar').onclick=function(){var b=this;if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Toque de novo para apagar';return}var n=copia(),del=n.extras.splice(i,1)[0];if(del&&del.copiaDe){var oi=n.ocultos.indexOf(del.copiaDe);if(oi>=0)n.ocultos.splice(oi,1);n.ordem=(n.ordem||[]).map(function(k){return k==='x:'+del.id?del.copiaDe:k})}salvar(n,del&&del.copiaDe?'Cópia apagada. O quadro original voltou.':'Quadro apagado').then(lista)};
    $('crSalvar').onclick=function(){ler();
      if(!q.titulo){toast('Escreva o título do quadro.');return}
      if(q.acao==='link'&&!/^https:\/\//.test(q.url)){toast('O link precisa começar com https://');return}
      if(q.inicio&&q.fim&&q.fim<q.inicio){toast('A data de sair está antes da data de começar.');return}
      var b=this;b.disabled=true;b.textContent='Salvando…';
      var subir=img?window.IPT_DB.storage.from('site').upload('carrossel/'+q.id+'-'+Date.now()+'.jpg',img.blob,{contentType:'image/jpeg',upsert:true}).then(function(r){if(r.error)throw r.error;return window.IPT_DB.storage.from('site').getPublicUrl(r.data.path).data.publicUrl}):Promise.resolve(q.img);
      subir.then(function(u){q.img=u||'';var n=copia();if(i==null)n.extras.unshift(q);else n.extras[i]=q;return salvar(n,'Quadro salvo')}).then(function(ok){b.disabled=false;b.textContent='Salvar quadro';if(ok)lista()})
        .catch(function(x){console.error(x);b.disabled=false;b.textContent='Salvar quadro';toast('Não conseguimos enviar a imagem. Tente de novo.',4500)})};
    prev()}
  function reduzir(f){return new Promise(function(ok){var im=new Image(),u=URL.createObjectURL(f);im.onload=function(){var M=1600,r=Math.min(1,M/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*r);cv.height=Math.round(im.height*r);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);cv.toBlob(function(b){ok(b||f)},'image/jpeg',.86)};im.onerror=function(){ok(f)};im.src=u})}
  window.abrirCarrosselEd=function(){if(!pode()){toast('Sua função não edita o mural rotativo');return}sheet();lista();abrirSheet('sh-carrossel');Promise.all([carregar(),carregarProgs()]).then(function(){if(!ED)lista()})};
})();
