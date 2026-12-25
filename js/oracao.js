/* Página de oração: o lugar para compartilhar motivos, registrar as respostas de Deus,
   acompanhar campanhas de oração e participar em oração de projetos missionários.
   - Motivos e respostas: só quem entrou no app (membro liberado) vê.
   - Campanhas e missões: todos veem.
   - Quem escreveu o motivo pode registrar a resposta ou tirar; a liderança (permissão "oracao") também,
     e lança campanhas e projetos missionários.
   Tabelas: oracao_itens (tipo motivo | campanha | missao) e oracao_orando ("Estou orando"). */
(function(){
  function $(id){return document.getElementById(id)}
  function e(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function db(){return window.IPT_DB}
  function eu(){return window.IPT_AUTH&&IPT_AUTH.sessao&&IPT_AUTH.sessao.user&&IPT_AUTH.sessao.user.id}
  function membro(){return !!(eu()&&window.IPT_NIVEL&&IPT_NIVEL()>=1)}
  function lider(){return !!(window.IPT_PODE&&IPT_PODE('oracao'))}
  function dataBR(d){if(!d)return '';var x=new Date(String(d).length===10?d+'T12:00':d);return ('0'+x.getDate()).slice(-2)+'/'+('0'+(x.getMonth()+1)).slice(-2)}
  function hoje(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  function quando(t){var d=new Date(t),dif=(Date.now()-d)/864e5;if(dif<1)return 'hoje';if(dif<2)return 'ontem';if(dif<7)return 'há '+Math.floor(dif)+' dias';return dataBR(t)}
  function svg(p,w){return '<svg width="'+(w||20)+'" height="'+(w||20)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'}
  var I={
    maos:'<path d="M12 21s-7-4.4-9.3-9A5.2 5.2 0 0 1 12 6a5.2 5.2 0 0 1 9.3 6c-2.3 4.6-9.3 9-9.3 9z"/>',
    ok:'<path d="M5 12l5 5L19 7"/>',
    mais:'<path d="M12 5v14M5 12h14"/>',
    globo:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    luz:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    lapis:'<path d="M4 20h4L19 9l-4-4L4 16v4z"/>',
    pino:'<path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'
  };

  var css=document.createElement('style');
  css.textContent='#v-oracao .or-hero{padding:8px 20px 0}#v-oracao h1{font-family:var(--t-marca);font-size:28px;color:var(--v3);margin:4px 0 6px}#v-oracao .or-hero p{color:var(--t2);line-height:1.5}'+
    '#v-oracao .or-vs{font-family:Lora,Georgia,serif;font-style:italic;color:var(--v3);margin:10px 0 0}#v-oracao .or-vs small{font-style:normal;color:var(--t2);font-size:13px;margin-left:4px}'+
    '#v-oracao .or-env{display:flex;align-items:center;justify-content:center;gap:10px;width:calc(100% - 40px);margin:16px 20px 4px;min-height:54px;border-radius:16px;background:var(--v2);color:#fff;font-weight:600;font-size:16px}'+
    '#v-oracao .or-env small{display:block;font-weight:400;font-size:12.5px;opacity:.85}'+
    '#v-oracao .or-abas{display:flex;gap:4px;margin:16px 20px 4px;background:#E9E3D7;border-radius:16px;padding:4px}#v-oracao .or-abas button{flex:1;min-height:44px;border-radius:12px;font-weight:600;font-size:13px;color:var(--t2);position:relative;padding:0 2px}#v-oracao .or-abas button.on{background:#fff;color:var(--v3);box-shadow:0 1px 3px rgba(0,0,0,.08)}'+
    '#v-oracao .or-sec{padding:6px 20px 20px}#v-oracao .or-dica{color:var(--t2);font-size:14px;line-height:1.5;margin:8px 2px 12px}'+
    '.or-card{background:#fff;border-radius:18px;box-shadow:var(--sombra);padding:16px;margin-bottom:12px}.or-card .or-de{display:flex;justify-content:space-between;gap:8px;color:var(--t2);font-size:13px;margin-bottom:6px}.or-card .or-de b{color:var(--v3);font-weight:600}'+
    '.or-card h3{font-family:var(--t-marca);font-weight:500;font-size:19px;color:var(--v3);margin:0 0 4px}.or-card p{margin:0;color:var(--texto,#1B3528);line-height:1.55;white-space:pre-line}'+
    '.or-card .or-per{display:inline-flex;align-items:center;gap:6px;font-size:13px;color:var(--v2);font-weight:600;margin-bottom:6px}'+
    '.or-card .or-resp{margin-top:12px;background:#EEF6F1;border-radius:14px;padding:12px}.or-card .or-resp b{display:flex;align-items:center;gap:6px;color:var(--v2);font-size:13px;margin-bottom:4px}'+
    '.or-acoes{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;align-items:center}.or-acoes button,.or-acoes a{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 14px;border-radius:999px;background:var(--papel);color:var(--v3);font-weight:600;font-size:13.5px;text-decoration:none}'+
    '.or-acoes .or-orar.on{background:var(--v2);color:#fff}.or-acoes .or-n{font-size:13px;color:var(--t2)}.or-acoes .or-sec2{background:none;color:var(--t2);padding:0 6px}'+
    '.or-novo{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:48px;border-radius:14px;border:1.5px dashed var(--v2);color:var(--v2);font-weight:600;margin-bottom:12px;background:transparent}'+
    '.or-vazio{text-align:center;color:var(--t2);padding:24px 12px;background:#fff;border-radius:18px;line-height:1.5}.or-vazio button{margin-top:12px}'+
    '.or-ant>summary{list-style:none;cursor:pointer;color:var(--v2);font-weight:600;padding:8px 2px}.or-ant>summary::-webkit-details-marker{display:none}'+
    '.or-miss .or-loc{display:inline-flex;align-items:center;gap:4px;color:var(--t2);font-size:13px;margin-bottom:6px}.or-miss img{width:100%;aspect-ratio:4/3;object-fit:cover;object-position:center 25%;border-radius:14px;margin-bottom:12px;background:var(--papel)}.or-pv{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:14px;margin-top:8px}'+
    '.or-chk{display:flex;gap:10px;align-items:center;margin-top:14px;font-size:15px;color:var(--v3)}.or-chk input{width:20px;height:20px;accent-color:var(--v2)}'+
    '.or-qd{background:var(--papel);border-radius:16px;padding:12px;margin-bottom:4px}.or-qd .campo{background:#fff}.or-qdl{max-height:300px;overflow:auto;margin-top:8px}.or-qdl button{display:block;width:100%;text-align:left;background:#fff;border-radius:12px;padding:10px 12px;margin-bottom:6px}.or-qdl b{display:block;color:var(--v3);font-size:15px}.or-qdl span{color:var(--t2);font-size:13px}'+
    '.or-mtop{display:flex;align-items:center;gap:12px;margin-bottom:6px}.or-mtop h3{margin:0}.or-card .or-mtop .or-band{flex:none;width:56px;height:42px;margin:0;max-width:none;aspect-ratio:auto;border-radius:8px;object-fit:cover;box-shadow:0 0 0 1px rgba(0,0,0,.08)}.or-reg{display:grid;place-items:center;background:#E8F3EC;color:var(--v2);box-shadow:none}'+
    '.or-ocup{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600;color:var(--t2)}.or-qdl button.ocup{opacity:.45}'+
    '.or-miss{cursor:pointer}.or-mi-top{display:flex;align-items:center;gap:14px;margin:4px 0 10px}.or-mi-top h2{margin:0}.or-mi-band{flex:none;width:72px;height:54px;border-radius:10px;object-fit:cover;box-shadow:0 0 0 1px rgba(0,0,0,.08)}span.or-mi-band{display:grid;place-items:center;background:#E8F3EC;color:var(--v2);box-shadow:none}.or-mi-foto{width:100%;border-radius:14px;margin:4px 0 8px}.or-mi-h{margin:14px 0 4px;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--v2)}.or-mi-p{margin:0;line-height:1.55;white-space:pre-line;color:var(--v3)}'+
    '.or-mi-fam{list-style:none;margin:0;padding:0}.or-mi-fam li{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;padding:8px 0;border-top:1px solid #E3EAE5}.or-mi-fam li:first-child{border-top:0}.or-mi-fam b{color:var(--v3)}.or-mi-fam small{display:block;color:var(--t2);font-size:12.5px}.or-mi-av{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.or-av{border:0;border-radius:999px;background:#E3F4EA;color:var(--v2);font:inherit;font-size:13px;font-weight:600;padding:5px 10px}.or-av-sel{font:inherit;font-size:13px;border-radius:999px;border:1.5px dashed #B9CFC2;background:#fff;color:var(--v2);padding:5px 8px;max-width:100%}.or-mi-acoes{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:16px 0 6px}.or-mi-acoes button{display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:0 18px;border-radius:999px;border:0;background:var(--v2);color:#fff;font:inherit;font-weight:600;font-size:15px}.or-mi-acoes button.on{background:#E3F4EA;color:var(--v2)}.or-mi-acoes a{display:inline-flex;align-items:center;gap:6px;color:var(--v2);font-weight:600}'+
    '.or-adot{margin:10px 0 2px;padding:10px 12px;border-radius:14px;background:#F2F7F3}.or-adot b{display:flex;align-items:center;gap:6px;font-size:13px;color:var(--v2)}.or-adot ul{margin:6px 0 0;padding:0;list-style:none}.or-adot li{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:4px 0;font-size:15px;color:var(--v3);border-top:1px solid #E3EAE5}.or-adot li:first-child{border-top:0}.or-adx{flex:none;width:30px;height:30px;border-radius:50%;border:0;background:#fff;color:var(--t2);font-size:18px;line-height:1}.or-adot.vazio{font-size:13px;color:var(--t2)}'+
    '#sh-orEd .grupo{margin-top:12px}#sh-orEd .cad-2{display:grid;grid-template-columns:1fr 1fr;gap:10px}';
  document.head.appendChild(css);

  // ---------- a página ----------
  var ob=$('v-obra');if(!ob)return;
  var v=document.createElement('main');v.id='v-oracao';v.className='vista';v.hidden=true;
  v.innerHTML='<button class="voltar" onclick="mostrar(\'inicio\')"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M15 6l-6 6 6 6"/></svg>Início</button>'+
    '<div class="or-hero"><h1>Oração</h1><p>Aqui oramos uns pelos outros, lembramos o que Deus já respondeu e nos unimos nas campanhas e pela obra missionária.</p>'+
    '<p class="or-vs">“Orem sem cessar.”<small>1Tessalonicenses 5.17 (NAA)</small></p></div>'+
    '<button type="button" class="or-env" onclick="abrirSheet(\'sh-oracao\')">'+svg(I.maos,22)+'<span>Enviar um motivo de oração</span></button>'+
    '<div class="or-abas" role="tablist"><button data-a="motivos" class="on">Motivos</button><button data-a="respostas">Respostas</button><button data-a="campanhas">Campanhas</button><button data-a="missoes">Missões</button></div>'+
    '<div class="or-sec" id="orSec"></div>';
  ob.insertAdjacentElement('afterend',v);
  var ABA='motivos',ADOC={},DADOS=[],ORANDO={},MEUS={};
  v.querySelectorAll('.or-abas button').forEach(function(b){b.onclick=function(){window.orAba(b.dataset.a)}});
  function abaOr(a){ABA=a||'motivos';v.querySelectorAll('.or-abas button').forEach(function(b){b.classList.toggle('on',b.dataset.a===ABA)});desenhar()}
  window.orAba=abaOr;

  // o bloco "Oração" do Início abre a página
  var bl=document.querySelector('.bloco[onclick*="abrirOracao"]');
  if(bl){bl.setAttribute('onclick',"mostrar('oracao');return false");var sp=bl.querySelector('span:last-child');if(sp)sp.textContent='Motivos, respostas e missões'}

  function carregar(){var sb=db();if(!sb){desenhar();return Promise.resolve()}
    return sb.from('oracao_itens').select('*').eq('ativo',true).order('criado_em',{ascending:false}).limit(200).then(function(r){
      DADOS=r.data||[];
      if(!membro()&&!lider()){ORANDO={};MEUS={};desenhar();return}
      var ids=DADOS.map(function(x){return x.id});if(!ids.length){desenhar();return}
      var mids=DADOS.filter(function(x){return x.tipo==='missao'}).map(function(x){return x.id});
      var pa=mids.length?sb.from('missoes_adocoes').select('id,item_id,familia,user_id,avisar,criado_em').in('item_id',mids).order('criado_em').then(function(a){ADOC={};(a.data||[]).forEach(function(x){(ADOC[x.item_id]=ADOC[x.item_id]||[]).push(x)})},function(){}):Promise.resolve(ADOC={});
      return Promise.all([sb.from('oracao_orando').select('item_id,user_id').in('item_id',ids),pa]).then(function(rr){var q=rr[0];ORANDO={};MEUS={};
        (q.data||[]).forEach(function(o){ORANDO[o.item_id]=(ORANDO[o.item_id]||0)+1;if(o.user_id===eu())MEUS[o.item_id]=1});desenhar()})
    }).catch(function(x){console.error(x);desenhar()})}
  window.IPT_ORACAO={carregar:carregar};
  new MutationObserver(function(){if(!v.hidden)carregar()}).observe(v,{attributes:true,attributeFilter:['hidden']});

  function botaoOrar(x,txt){var n=ORANDO[x.id]||0,on=!!MEUS[x.id];
    return '<button type="button" class="or-orar'+(on?' on':'')+'" data-orar="'+x.id+'" aria-pressed="'+on+'">'+svg(on?I.ok:I.maos,18)+(on?(txt?txt[1]:'Estou orando'):(txt?txt[0]:'Vou orar'))+'</button>'+
      (n?'<span class="or-n">'+n+(n===1?' irmão orando':' irmãos orando')+'</span>':'')}
  function meu(x){return x.autor_id&&x.autor_id===eu()}
  function cardMotivo(x,resp){
    var nome=x.autor_nome?e(x.autor_nome):'Sem nome';
    return '<div class="or-card"><div class="or-de"><b>'+nome+'</b><span>'+quando(x.criado_em)+'</span></div><p>'+e(x.texto)+'</p>'+
      (x.respondido?'<div class="or-resp"><b>'+svg(I.luz,16)+'Deus respondeu'+(x.respondido_em?' · '+dataBR(x.respondido_em):'')+'</b><p>'+e(x.resposta||'')+'</p></div>':'')+
      '<div class="or-acoes">'+(x.respondido?'':botaoOrar(x))+
      ((meu(x)||lider())?(x.respondido?'<button type="button" class="or-sec2" data-resp="'+x.id+'">Editar a resposta</button>':'<button type="button" data-resp="'+x.id+'">'+svg(I.luz,18)+'Deus respondeu</button>')+'<button type="button" class="or-sec2" data-tirar="'+x.id+'">Tirar</button>':'')+
      '</div></div>'}
  function periodo(x){if(x.inicio&&x.fim)return dataBR(x.inicio)+' a '+dataBR(x.fim);if(x.inicio)return 'A partir de '+dataBR(x.inicio);if(x.fim)return 'Até '+dataBR(x.fim);return ''}
  function cardCampanha(x){
    return '<div class="or-card">'+(periodo(x)?'<span class="or-per">'+svg(I.cal,16)+periodo(x)+'</span>':'')+'<h3>'+e(x.titulo)+'</h3><p>'+e(x.texto)+'</p>'+
      (x.respondido&&x.resposta?'<div class="or-resp"><b>'+svg(I.luz,16)+'Respostas de oração</b><p>'+e(x.resposta)+'</p></div>':'')+
      '<div class="or-acoes">'+(membro()?botaoOrar(x,['Vou participar','Estou participando']):'')+(x.link?'<a href="'+e(x.link)+'" target="_blank" rel="noopener">'+svg(I.link,16)+'Saiba mais</a>':'')+
      (lider()?'<button type="button" class="or-sec2" data-ed="'+x.id+'">'+svg(I.lapis,16)+'Editar</button>':'')+'</div></div>'}
  function cardMissao(x){
    return '<div class="or-card or-miss" data-card="'+x.id+'" role="button" tabindex="0" aria-label="Abrir '+e(x.titulo)+'">'+(x.restrito?'<span class="or-per" style="color:var(--t2)">Visível só para quem entrou no app</span>':'')+(x.imagem?'<img src="'+e(x.imagem)+'" alt="" loading="lazy">':'')+'<div class="or-mtop">'+bandeira(x)+'<div><h3>'+e(x.titulo)+'</h3>'+(x.local?'<span class="or-loc">'+svg(I.pino,15)+e(x.local)+'</span>':'')+'</div></div>'+'<p>'+e(x.texto)+'</p>'+
      (x.resposta?'<div class="or-resp"><b>'+svg(I.luz,16)+'Notícias e respostas</b><p>'+e(x.resposta)+'</p></div>':'')+
      adotantes(x)+
      '<div class="or-acoes">'+(membro()?botaoAdotar(x):'')+(x.link?'<a href="'+e(x.link)+'" target="_blank" rel="noopener">'+svg(I.link,16)+(/apmt\.org\.br/.test(x.link)?'Ver no site da APMT':'Conhecer o projeto')+'</a>':'')+
      (lider()||(x.autor_id&&x.autor_id===eu())?'<button type="button" class="or-sec2" data-ed="'+x.id+'">'+svg(I.lapis,16)+'Editar</button>':'')+'</div></div>'}
  // famílias que participam em oração deste projeto (só membros veem os nomes)
  function adotantes(x){if(!membro()&&!lider())return '';var L=ADOC[x.id]||[];
    if(!L.length)return '<div class="or-adot vazio">Nenhuma família participando ainda.</div>';
    return '<div class="or-adot"><b>'+svg(I.maos,15)+'Participando em oração</b><ul>'+L.map(function(a){var pode=lider()||a.user_id===eu();
      return '<li>'+e(a.familia)+(pode?'<button type="button" class="or-adx" data-adx="'+a.id+'" aria-label="Tirar '+e(a.familia)+'">×</button>':'')+'</li>'}).join('')+'</ul></div>'}
  function minhaAdocao(x){var u=eu();return (ADOC[x.id]||[]).filter(function(a){return u&&((a.avisar||[]).indexOf(u)>=0||a.user_id===u)})[0]}
  function botaoAdotar(x){var m=minhaAdocao(x);
    if(!m&&(ADOC[x.id]||[]).length&&!lider())return '<span class="or-ocup">'+svg(I.ok,15)+'Já tem uma família participando</span>';
    return m?'<button type="button" class="or-orar on" data-sair="'+x.id+'">'+svg(I.ok,16)+'Sua família participa</button>':'<button type="button" class="or-orar" data-adt="'+x.id+'">'+svg(I.maos,16)+'Participar em oração</button>'}
  function nomeFamilia(){var p=(window.IPT_AUTH&&IPT_AUTH.perfil)||{},n=(p.nome||'').split(' ')[0];return n?n+' e família':''}
  function adotar(id,nome){var sb=db();if(!sb||!eu()){if(window.exigirLogin)exigirLogin(carregar);return Promise.resolve(false)}
    var f=nome!=null?nome:prompt('Sua família vai participar em oração deste projeto. Como o nome da família deve aparecer? (ex.: Marcos e Lays)',nomeFamilia());if(f==null)return Promise.resolve(false);f=f.trim();if(f.length<2){toast('Escreva o nome da família.');return Promise.resolve(false)}
    return sb.rpc('participar_missao',{p_item:id,p_familia:f.slice(0,80)}).then(function(r){if(r.error){console.error(r.error);toast(/ja escolhido/.test(r.error.message||'')?'Este projeto já tem uma família participando. Escolha outro, para que mais projetos sejam lembrados em oração.':'Não foi possível salvar. Tente de novo.',5500);carregar();return false}toast('Sua família está participando em oração deste projeto. A cada dois dias, ao meio-dia, você recebe um lembrete para orar.',5000);carregar().then(function(){if($('sh-orMi')&&$('sh-orMi').classList.contains('on'))detalhe(id)});return true})}
  function sair(id){if(!confirm('Deixar de participar e de receber o lembrete deste projeto?'))return;db().rpc('sair_missao',{p_item:id}).then(function(r){if(r.error){toast('Não foi possível salvar.');return}toast('Você não recebe mais o lembrete deste projeto.');carregar().then(function(){if($('sh-orMi')&&$('sh-orMi').classList.contains('on'))detalhe(id)})})}
  function tirarAdocao(id){var a=null;Object.keys(ADOC).forEach(function(k){ADOC[k].forEach(function(x){if(x.id===id)a=x})});if(!a)return;
    if(!confirm('Tirar '+a.familia+' da lista de quem participa?'))return;
    db().from('missoes_adocoes').delete().eq('id',id).then(function(r){if(r.error){toast('Não foi possível tirar.');return}carregar().then(function(){if($('sh-orMi')&&$('sh-orMi').classList.contains('on'))detalhe(a.item_id)})})}
  // bandeira do país (assets/bandeiras, flag-icons MIT); em campo sensível ou região, só um globo com o nome da região
  var BAND='ad,ae,af,ag,ai,al,am,ao,aq,ar,as,at,au,aw,ax,az,ba,bb,bd,be,bf,bg,bh,bi,bj,bl,bm,bn,bo,bq,br,bs,bt,bv,bw,by,bz,ca,cc,cd,cf,cg,ch,ci,ck,cl,cm,cn,co,cp,cr,cu,cv,cw,cx,cy,cz,de,dg,dj,dk,dm,do,dz,ec,ee,eg,eh,er,es,et,eu,fi,fj,fk,fm,fo,fr,ga,gb,gd,ge,gf,gg,gh,gi,gl,gm,gn,gp,gq,gr,gs,gt,gu,gw,gy,hk,hm,hn,hr,ht,hu,ic,id,ie,il,im,in,io,iq,ir,is,it,je,jm,jo,jp,ke,kg,kh,ki,km,kn,kp,kr,kw,ky,kz,la,lb,lc,li,lk,lr,ls,lt,lu,lv,ly,ma,mc,md,me,mf,mg,mh,mk,ml,mm,mn,mo,mp,mq,mr,ms,mt,mu,mv,mw,mx,my,mz,na,nc,ne,nf,ng,ni,nl,no,np,nr,nu,nz,om,pa,pc,pe,pf,pg,ph,pk,pl,pm,pn,pr,ps,pt,pw,py,qa,re,ro,rs,ru,rw,sa,sb,sc,sd,se,sg,sh,si,sj,sk,sl,sm,sn,so,sr,ss,st,sv,sx,sy,sz,tc,td,tf,tg,th,tj,tk,tl,tm,tn,to,tr,tt,tv,tw,tz,ua,ug,um,un,us,uy,uz,va,vc,ve,vg,vi,vn,vu,wf,ws,xk,xx,ye,yt,za,zm,zw'.split(','),BMAP=null;
  function semAc(t){return String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()}
  function codigoPais(local){if(!local)return '';if(!BMAP){BMAP={};try{var dn=new Intl.DisplayNames(['pt-BR'],{type:'region'});BAND.forEach(function(c){var n=dn.of(c.toUpperCase());if(n&&n.toUpperCase()!==c.toUpperCase())BMAP[semAc(n)]=c})}catch(x){}
      BMAP['guine bissau']='gw';BMAP['guine-bissau']='gw';BMAP['brasil']='br';BMAP['eua']='us';BMAP['estados unidos']='us';BMAP['timor leste']='tl';BMAP['timor-leste']='tl'}
    var partes=String(local).split(/[·,\/(]/);for(var i=0;i<partes.length;i++){var k=semAc(partes[i]).replace(/^(no|na|em)\s+/,'');if(BMAP[k])return BMAP[k]}return ''}
  // campo sensível: o país não aparece claramente (só região) ou o nome está só em iniciais, como no quadro da APMT
  function sensivelAuto(titulo,local){return !codigoPais(local)||/(^|[\s·])[A-ZÁ-Ú]\.(?=\s|$|,|·)/.test(String(titulo||''))}
  function bandeira(x){var c=x.restrito?'':codigoPais(x.local);
    if(c)return '<img class="or-band" src="assets/bandeiras/'+c+'.svg" alt="Bandeira: '+e(x.local)+'" loading="lazy">';
    return '<span class="or-band or-reg" aria-hidden="true">'+svg(I.globo,26)+'</span>'}
  /* projeto aberto: tudo sobre ele, quem participa e, para a liderança, quem recebe o lembrete */
  var PESSOAS=null;
  function detalhe(id){var x=item(id);if(!x)return;var s=$('sh-orMi');
    if(!s){s=document.createElement('div');s.className='sheet';s.id='sh-orMi';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');s.setAttribute('aria-labelledby','orMiT');document.body.appendChild(s)}
    var L=ADOC[x.id]||[],c=x.restrito?'':codigoPais(x.local);
    s.innerHTML='<div class="alca"></div><div class="or-mi-top">'+(c?'<img class="or-mi-band" src="assets/bandeiras/'+c+'.svg" alt="Bandeira: '+e(x.local)+'">':'<span class="or-mi-band or-reg">'+svg(I.globo,40)+'</span>')+
      '<div><h2 id="orMiT">'+e(x.titulo)+'</h2>'+(x.local?'<span class="or-loc">'+svg(I.pino,15)+e(x.local)+'</span>':'')+'</div></div>'+
      (x.restrito?'<p class="or-dica" style="margin:0 0 8px">Campo sensível: visível só para quem entrou no app. Não compartilhe fora da igreja.</p>':'')+
      (x.imagem?'<img class="or-mi-foto" src="'+e(x.imagem)+'" alt="">':'')+
      '<h4 class="or-mi-h">Como orar</h4><p class="or-mi-p">'+e(x.texto)+'</p>'+
      (x.resposta?'<h4 class="or-mi-h">Notícias e respostas</h4><p class="or-mi-p">'+e(x.resposta)+'</p>':'')+
      (membro()||lider()?'<h4 class="or-mi-h">Participando em oração</h4>'+(L.length?'<ul class="or-mi-fam">'+L.map(function(a){
          var quem=(a.avisar||[]).length;return '<li><div><b>'+e(a.familia)+'</b>'+(lider()?'<small>'+(quem?quem+(quem>1?' pessoas recebem':' pessoa recebe')+' o lembrete':'Ainda não recebe lembrete no app')+'</small><span class="or-mi-av" data-av="'+a.id+'"></span>':'')+'</div>'+
          (lider()?'<button type="button" class="or-adx" data-adx="'+a.id+'" aria-label="Tirar '+e(a.familia)+'">×</button>':'')+'</li>'}).join('')+'</ul>':'<p class="or-dica">Nenhuma família participando ainda.</p>'):'')+
      '<div class="or-mi-acoes">'+(membro()?botaoAdotar(x):'')+(x.link?'<a href="'+e(x.link)+'" target="_blank" rel="noopener">'+svg(I.link,16)+(/apmt\.org\.br/.test(x.link)?'Ver no site da APMT':'Conhecer o projeto')+'</a>':'')+'</div>'+
      (membro()?'<p class="or-dica" style="font-size:13px">Quem participa recebe, a cada dois dias, ao meio-dia, um lembrete para orar por este projeto.</p>':'');
    s.querySelectorAll('[data-adt]').forEach(function(b){b.onclick=function(){adotar(b.dataset.adt)}});
    s.querySelectorAll('[data-sair]').forEach(function(b){b.onclick=function(){sair(b.dataset.sair)}});
    s.querySelectorAll('[data-adx]').forEach(function(b){b.onclick=function(){tirarAdocao(b.dataset.adx)}});
    if(lider())ligacoes(s,L);
    abrirSheet('sh-orMi')}
  // liderança: escolher quem do app recebe o lembrete de cada família
  function ligacoes(s,L){var sb=db();if(!sb)return;
    (PESSOAS?Promise.resolve(PESSOAS):sb.from('perfis').select('id,nome').not('nome','is',null).order('nome').then(function(r){PESSOAS=r.data||[];return PESSOAS})).then(function(P){
      L.forEach(function(a){var box=s.querySelector('[data-av="'+a.id+'"]');if(!box)return;var av=a.avisar||[];
        box.innerHTML=av.map(function(u){var p=P.filter(function(x){return x.id===u})[0];return '<button type="button" class="or-av on" data-u="'+u+'">'+e(p?p.nome.split(' ').slice(0,2).join(' '):'Conta do app')+' ×</button>'}).join('')+
          '<select class="or-av-sel" aria-label="Pessoa que recebe o lembrete"><option value="">+ Quem recebe o lembrete…</option>'+P.filter(function(x){return av.indexOf(x.id)<0}).map(function(x){return '<option value="'+x.id+'">'+e(x.nome)+'</option>'}).join('')+'</select>';
        box.querySelectorAll('.or-av').forEach(function(b){b.onclick=function(){liga(a,b.dataset.u,false)}});
        box.querySelector('select').onchange=function(){if(this.value)liga(a,this.value,true)}})})}
  function liga(a,u,on){db().rpc('avisar_missao',{p_adocao:a.id,p_user:u,p_on:on}).then(function(r){if(r.error){console.error(r.error);toast('Não foi possível salvar.');return}
    toast(on?'Essa pessoa vai receber o lembrete.':'Não recebe mais o lembrete.');carregar().then(function(){detalhe(a.item_id)})})}
  function rotaMissao(){if(!window.IPT_LINK)return setTimeout(rotaMissao,40);IPT_LINK.registrar('missao',function(p){mostrar('oracao');abaOr('missoes');var id=p&&p[0];if(!id)return;var n=0;(function t(){if(item(id))return detalhe(id);if(++n<20)setTimeout(t,300)})()})}
  rotaMissao();
  function precisaEntrar(txt){
    return '<div class="or-vazio">'+txt+'<br><button type="button" class="bt-p" id="orEntrar">Entrar no app</button></div>'}

  function desenhar(){var c=$('orSec');if(!c)return;var h='';
    var mot=DADOS.filter(function(x){return x.tipo==='motivo'});
    if(ABA==='motivos'){
      if(!membro()&&!lider())h=precisaEntrar('Os motivos que os irmãos compartilham ficam visíveis só para quem entrou no app.<br>Você pode enviar o seu pelo botão acima: ele chega ao pastor e aos presbíteros.');
      else{var ab=mot.filter(function(x){return !x.respondido});
        h='<p class="or-dica">Toque em “Vou orar” para que o irmão saiba que a igreja está orando com ele. Para compartilhar o seu, use o botão acima e escolha mostrar aqui.</p>'+
          (ab.length?ab.map(function(x){return cardMotivo(x)}).join(''):'<div class="or-vazio">Nenhum motivo compartilhado por enquanto.</div>')}
    }else if(ABA==='respostas'){
      if(!membro()&&!lider())h=precisaEntrar('As respostas de oração ficam visíveis só para quem entrou no app.');
      else{var rs=mot.filter(function(x){return x.respondido}).sort(function(a,b){return String(b.respondido_em||'').localeCompare(String(a.respondido_em||''))});
        h='<p class="or-dica">O que Deus já respondeu. Quem compartilhou o motivo, ou a liderança, registra aqui como Deus agiu.</p>'+
          (rs.length?rs.map(function(x){return cardMotivo(x,true)}).join(''):'<div class="or-vazio">Quando um motivo for respondido, ele aparece aqui para darmos graças juntos.</div>')}
    }else if(ABA==='campanhas'){
      var cp=DADOS.filter(function(x){return x.tipo==='campanha'}),hj=hoje();
      var at=cp.filter(function(x){return !x.fim||x.fim>=hj}),pa=cp.filter(function(x){return x.fim&&x.fim<hj});
      h=(lider()?'<button type="button" class="or-novo" data-novo="campanha">'+svg(I.mais,18)+'Nova campanha de oração</button>':'')+
        (at.length?at.map(cardCampanha).join(''):'<div class="or-vazio">Nenhuma campanha de oração agora.</div>')+
        (pa.length?'<details class="or-ant"><summary>Campanhas anteriores ('+pa.length+')</summary>'+pa.map(cardCampanha).join('')+'</details>':'');
    }else{
      var ms=DADOS.filter(function(x){return x.tipo==='missao'});
      h='<p class="or-dica">Deus está trabalhando nestes lugares, e cada família da igreja pode participar em oração desse trabalho: orar pelos missionários, pela família deles e pelo povo que eles servem. Escolha um projeto daqui, ou acrescente aquele de que a sua família já participa.</p>'+
        (membro()||lider()?'<button type="button" class="or-novo" data-novo="missao">'+svg(I.mais,18)+'Participar de um projeto</button>':'')+
        (ms.length?ms.map(cardMissao).join(''):'<div class="or-vazio">Nenhum projeto ainda. Sua família pode ser a primeira a participar.</div>');
    }
    c.innerHTML=h;
    var en=$('orEntrar');if(en)en.onclick=function(){if(window.exigirLogin)exigirLogin(function(){carregar()})};
    c.querySelectorAll('[data-orar]').forEach(function(b){b.onclick=function(){orar(b.dataset.orar)}});
    c.querySelectorAll('[data-resp]').forEach(function(b){b.onclick=function(){responder(b.dataset.resp)}});
    c.querySelectorAll('[data-tirar]').forEach(function(b){b.onclick=function(){tirar(b.dataset.tirar)}});
    c.querySelectorAll('[data-ed]').forEach(function(b){b.onclick=function(){editar(item(b.dataset.ed))}});
    c.querySelectorAll('[data-novo]').forEach(function(b){b.onclick=function(){editar({tipo:b.dataset.novo})}});
    c.querySelectorAll('[data-adt]').forEach(function(b){b.onclick=function(){adotar(b.dataset.adt)}});
    c.querySelectorAll('[data-adx]').forEach(function(b){b.onclick=function(){tirarAdocao(b.dataset.adx)}});
    c.querySelectorAll('[data-sair]').forEach(function(b){b.onclick=function(){sair(b.dataset.sair)}});
    c.querySelectorAll('[data-card]').forEach(function(k){k.onclick=function(ev){if(ev.target.closest('button,a'))return;detalhe(k.dataset.card)};k.onkeydown=function(ev){if(ev.key==='Enter'&&ev.target===k)detalhe(k.dataset.card)}});
  }
  function item(id){return DADOS.filter(function(x){return x.id===id})[0]}

  function orar(id){var sb=db();if(!sb||!eu()){if(window.exigirLogin)exigirLogin(carregar);return}
    var on=!!MEUS[id];
    // muda na tela na hora; o banco acompanha
    if(on){delete MEUS[id];ORANDO[id]=Math.max(0,(ORANDO[id]||1)-1)}else{MEUS[id]=1;ORANDO[id]=(ORANDO[id]||0)+1}desenhar();
    (on?sb.from('oracao_orando').delete().eq('item_id',id).eq('user_id',eu()):sb.from('oracao_orando').insert({item_id:id})).then(function(r){
      if(r.error){toast('Não foi possível salvar agora.');console.error(r.error);carregar()}else if(!on)toast('Que Deus ouça a nossa oração.')})}
  function tirar(id){if(!confirm('Tirar este motivo da página de oração?'))return;
    db().from('oracao_itens').update({ativo:false}).eq('id',id).then(function(r){if(r.error){toast('Não foi possível tirar.');return}toast('Tirado da página.');carregar()})}

  // ---------- folha para escrever (resposta, campanha, missão) ----------
  function folha(){var s=$('sh-orEd');if(s)return s;s=document.createElement('div');s.className='sheet';s.id='sh-orEd';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');
    s.innerHTML='<div class="alca"></div><h2 id="orEdT"></h2><div id="orEdC"></div><div class="rodape-sheet"><button type="button" class="bt-s" onclick="fecharSheet()">Cancelar</button><button type="button" class="bt-p" id="orEdOk">Salvar</button></div>';
    document.body.appendChild(s);return s}
  function campo(id,rot,val,tipo,ph){return '<div class="grupo"><label for="'+id+'">'+rot+'</label>'+(tipo==='area'?'<textarea class="msg" id="'+id+'" placeholder="'+e(ph||'')+'">'+e(val||'')+'</textarea>':'<input class="campo" id="'+id+'" type="'+(tipo||'text')+'" value="'+e(val||'')+'" placeholder="'+e(ph||'')+'">')+'</div>'}
  function val(id){var x=$(id);return x?x.value.trim():''}
  function responder(id){var x=item(id);if(!x)return;folha();
    $('orEdT').textContent='Como Deus respondeu';
    $('orEdC').innerHTML='<p class="or-dica" style="margin:6px 0 0">“'+e(x.texto.length>140?x.texto.slice(0,140)+'…':x.texto)+'”</p>'+campo('orResp','Conte como Deus respondeu',x.resposta,'area','Escreva com simplicidade, dando glória a Deus.');
    $('orEdOk').onclick=function(){var t=val('orResp');if(!t){toast('Escreva a resposta.');return}
      db().from('oracao_itens').update({respondido:true,resposta:t,respondido_em:x.respondido_em||new Date().toISOString()}).eq('id',id).then(function(r){
        if(r.error){toast('Não foi possível salvar.');console.error(r.error);return}fecharSheet();toast('Registrado. Glória a Deus!');abaOr('respostas');carregar()})};
    abrirSheet('sh-orEd')}
  function editar(x){folha();var camp=x.tipo==='campanha';
    $('orEdT').textContent=x.id?(camp?'Editar campanha de oração':'Editar projeto missionário'):(camp?'Nova campanha de oração':'Participar de um projeto');
    $('orEdC').innerHTML=camp?
      campo('oeT','Nome da campanha',x.titulo,'text','Ex.: 21 dias de oração pela reforma')+campo('oeX','O que vamos pedir a Deus',x.texto,'area','Motivos, como participar, horário de oração…')+
      '<div class="cad-2">'+campo('oeI','Começa em',x.inicio,'date')+campo('oeF','Termina em',x.fim,'date')+'</div>'+campo('oeL','Link (opcional)',x.link,'url','https://')+
      (x.id?campo('oeR','Respostas de oração desta campanha (opcional)',x.resposta,'area','O que Deus já respondeu'):''):
      campo('oeT','Projeto ou missionário',x.titulo,'text','Nome do projeto ou da família missionária')+campo('oeLo','Onde serve',x.local,'text','Cidade, povo ou país')+
      campo('oeX','Como orar por eles',x.texto,'area','Motivos de oração do projeto')+campo('oeL','Página do missionário (link)',x.link,'url','https://')+campo('oeIm','Foto (link)',x.imagem,'url','Vem do site da APMT ao escolher da lista')+
      campo('oeR','Notícias e respostas (opcional)',x.resposta,'area','Novidades que chegaram do campo')+
      (lider()?'<label class="or-chk"><input type="checkbox" id="oeRes"'+(x.restrito?' checked':'')+'> Só quem entrou no app vê (campo sensível). Marca sozinho quando o país não aparece ou o nome está só em iniciais.</label>':'')+
      (!x.id?campo('oeFa','Família que vai participar em oração (como aparece)',nomeFamilia(),'text','Ex.: Marcos e Lays'):'');
    if(!camp){var ie=$('oeIm');if(ie){ie.oninput=prever;if(x.imagem)prever()}}
    if(!camp&&!x.id){var fg=$('oeFa')&&$('oeFa').closest('.grupo');if(fg)$('orEdC').insertBefore(fg,$('orEdC').firstChild)}
    if(!camp&&!x.id){var qb=document.createElement('button');qb.type='button';qb.className='or-novo';qb.style.marginTop='12px';qb.innerHTML=svg(I.globo,18)+'Escolher do quadro da APMT';qb.onclick=quadro;$('orEdC').insertBefore(qb,$('orEdC').firstChild)}
    if(x.id){var tb=document.createElement('button');tb.type='button';tb.className='or-sec2';tb.style.cssText='color:#C8453B;font-weight:600;min-height:44px;margin-top:10px';tb.textContent='Tirar da página';
      tb.onclick=function(){if(!confirm('Tirar da página de oração?'))return;db().from('oracao_itens').update({ativo:false}).eq('id',x.id).then(function(r){if(r.error){toast('Não foi possível tirar.');return}fecharSheet();carregar()})};$('orEdC').appendChild(tb)}
    $('orEdOk').onclick=function(){
      var d={tipo:x.tipo,titulo:val('oeT')||null,texto:val('oeX'),link:val('oeL')||null,resposta:val('oeR')||null};
      if(camp){d.inicio=val('oeI')||null;d.fim=val('oeF')||null;if(d.inicio&&d.fim&&d.fim<d.inicio){toast('A data de término vem antes do começo.');return}}
      else{d.local=val('oeLo')||null;d.imagem=val('oeIm')||null;d.restrito=sensivelAuto(d.titulo,d.local)||!!($('oeRes')&&$('oeRes').checked)}
      if(!d.titulo||!d.texto){toast('Preencha o nome e o texto.');return}
      if(d.link&&!/^https?:\/\//.test(d.link))d.link='https://'+d.link;if(d.imagem&&!/^https?:\/\//.test(d.imagem))d.imagem=null;
      var fam=!camp&&!x.id?val('oeFa'):'';
      if(!camp&&!x.id&&!lider()&&fam.length<2){toast('Escreva o nome da família que vai participar.');return}
      // se esse projeto já está na lista, a família só entra como participante
      if(!camp&&!x.id){var ja=DADOS.filter(function(y){return y.tipo==='missao'&&String(y.titulo).trim().toLowerCase()===d.titulo.trim().toLowerCase()})[0];
        if(ja){if((ADOC[ja.id]||[]).length&&!lider()){toast('Esse projeto já tem uma família participando. Escolha outro, para que mais projetos sejam lembrados em oração.',5500);return}fecharSheet();if(fam)adotar(ja.id,fam);else toast('Esse missionário já está na lista.');return}}
      var q=x.id?db().from('oracao_itens').update(d).eq('id',x.id):db().from('oracao_itens').insert(d).select('id').single();
      q.then(function(r){if(r.error){toast('Não foi possível salvar.');console.error(r.error);return}fecharSheet();
        if(!camp&&!x.id&&fam&&r.data){adotar(r.data.id,fam);return}
        toast(x.id?'Salvo.':(camp?'Campanha lançada.':'Projeto acrescentado.'));carregar()})};
    abrirSheet('sh-orEd')}

  // ---------- missionários da APMT: lista, foto, região e link vêm do site apmt.org.br (função "apmt") ----------
  // Quem serve em campo sensível (aparece só com iniciais) não entra na lista, para protegê-lo.
  var QUADRO=null,CFG=window.IPT_CFG||{};
  var SENS=['Ásia','Oriente Médio','Norte da África','África do Norte'];
  function sensivel(m){return SENS.indexOf(m.pais)>=0||/(^|\s)[A-ZÁ-Ú]\.(\s|$)/.test(m.nome)||/^[A-ZÁ-Ú]\./.test(m.nome)||m.nome.split(' ').length<2}
  function apmt(q){return fetch(CFG.url+'/functions/v1/apmt'+(q||''),{headers:{apikey:CFG.anon}}).then(function(r){if(!r.ok)throw r;return r.json()})}
  function carregaQuadro(){if(QUADRO)return Promise.resolve(QUADRO);
    return apmt('').then(function(l){if(!Array.isArray(l)||!l.length)throw 0;QUADRO=l.filter(function(m){return !sensivel(m)});return QUADRO})
      .catch(function(){return fetch('data/apmt-2025-2026.json').then(function(r){return r.json()}).then(function(j){QUADRO=j.map(function(m){return {nome:m[0],pais:m[1]}});return QUADRO})})}
  function quadro(){var box=$('orQd');if(box){box.remove();return}
    box=document.createElement('div');box.id='orQd';box.className='or-qd';
    box.innerHTML='<input class="campo" id="orQdB" placeholder="Buscar por nome ou país" autocomplete="off"><div id="orQdL" class="or-qdl"><p class="or-dica">Carregando os missionários da APMT…</p></div>'+
      '<p class="or-dica" style="font-size:12.5px">Lista do site da APMT. Quem serve em campos sensíveis aparece lá só com iniciais e não está aqui, para protegê-los. Para participar de um deles, escreva à mão só com as iniciais e a região: o app já guarda como campo sensível.</p>';
    var c=$('orEdC');c.insertBefore(box,c.children[1]||null);
    function sa(t){return String(t).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase()}
    function lista(){var q=sa(val('orQdB')),L=$('orQdL');if(!L||!QUADRO)return;
      var r=QUADRO.filter(function(m){return !q||sa(m.nome+' '+m.pais).indexOf(q)>=0}).slice(0,60);
      function ocupado(m){var it=DADOS.filter(function(y){return y.tipo==='missao'&&sa(y.titulo)===sa(m.nome)})[0];return it&&(ADOC[it.id]||[]).length}
      L.innerHTML=r.length?r.map(function(m){var oc=ocupado(m);return '<button type="button" data-q="'+QUADRO.indexOf(m)+'"'+(oc?' disabled class="ocup"':'')+'><b>'+e(m.nome)+'</b><span>'+e(m.pais)+(oc?' · já tem família orando':'')+'</span></button>'}).join(''):'<p class="or-dica">Ninguém encontrado.</p>';
      L.querySelectorAll('button:not([disabled])').forEach(function(b){b.onclick=function(){escolher(QUADRO[+b.dataset.q],box)}})}
    carregaQuadro().then(lista).catch(function(){var L=$('orQdL');if(L)L.innerHTML='<p class="or-dica">Não foi possível abrir a lista agora.</p>'});
    $('orQdB').oninput=lista;setTimeout(function(){$('orQdB').focus()},100)}
  function escolher(m,box){
    $('oeT').value=m.nome;$('oeLo').value=m.pais||'';
    if(!val('oeX'))$('oeX').value='Missionários da APMT (Agência Presbiteriana de Missões Transculturais), da Igreja Presbiteriana do Brasil. Orem pela família, pela saúde, pelo sustento e pelas pessoas que eles servem.';
    $('oeL').value=m.slug?'https://apmt.org.br/missionarios/'+m.slug:'https://apmt.org.br/missionarios';
    box.remove();
    if(!m.slug){toast('Preenchido. Confira e complete.');return}
    toast('Buscando a foto e a região no site da APMT…');
    apmt('?slug='+encodeURIComponent(m.slug)).then(function(d){
      if(d.foto)$('oeIm').value=d.foto;if(d.regiao&&d.regiao.length>(m.pais||'').length)$('oeLo').value=d.regiao;
      prever();toast(d.foto?'Foto, região e link preenchidos. Confira e salve.':'Região e link preenchidos. A APMT não tem foto deste missionário.')
    }).catch(function(){toast('Preenchido. Não consegui buscar a foto agora.')})}
  function prever(){var u=val('oeIm'),pv=$('oePv');if(!pv){pv=document.createElement('img');pv.id='oePv';pv.className='or-pv';pv.alt='';var g=$('oeIm');if(g)g.closest('.grupo').appendChild(pv)}
    pv.hidden=!u;if(u)pv.src=u}

  // ---------- no formulário do motivo: mostrar para os irmãos orarem ----------
  var orComp=$('orComp');
  if(orComp){var g=document.createElement('div');g.className='grupo';g.id='orMuralG';
    g.innerHTML='<span class="tit">Mostrar na página de oração para os irmãos orarem?</span><div class="chips" id="orMural"><button type="button" class="on" data-v="nao">Não mostrar</button><button type="button" data-v="anonimo">Sim, sem meu nome</button><button type="button" data-v="nome">Sim, com meu nome</button></div>'+
      '<p class="or-dica" style="margin:6px 2px 0;font-size:13px">Só quem entrou no app vê. Você pode tirar quando quiser.</p>';
    orComp.closest('.grupo').insertAdjacentElement('afterend',g);
    g.querySelectorAll('button').forEach(function(b){b.onclick=function(){g.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b)})}})}
  function ajustaForm(){var g=$('orMuralG');if(g)g.hidden=!membro()}
  var abS=window.abrirSheet;window.abrirSheet=function(id){var r=abS.apply(this,arguments);if(id==='sh-oracao')ajustaForm();return r};
  var rs0=window.resetSheet;window.resetSheet=function(s){rs0(s);if(s.id==='sh-oracao'){var g=$('orMural');if(g)g.querySelectorAll('button').forEach(function(x,i){x.classList.toggle('on',i===0)})}};
  var env0=window.enviarOracao;
  window.enviarOracao=function(ev){
    var b=$('orBtn');var pronto=b&&!b.disabled;
    var esc=($('orMural')&&$('orMural').querySelector('.on')||{}).dataset;esc=esc?esc.v:'nao';
    var texto=val('orMsg'),nome=val('orNome')||(IPT_AUTH.perfil&&IPT_AUTH.perfil.nome)||'';
    var r=env0.apply(this,arguments);
    if(pronto&&esc&&esc!=='nao'&&membro()&&texto&&db()){
      db().from('oracao_itens').insert({tipo:'motivo',texto:texto,autor_nome:esc==='nome'?(nome.split(' ').slice(0,2).join(' ')||null):null}).then(function(q){
        if(q.error){console.error(q.error);return}var ok=document.querySelector('#or-ok p');if(ok&&!$('orOkMural')){var p=document.createElement('p');p.id='orOkMural';p.textContent='Ele já aparece na página de oração para os irmãos orarem com você.';ok.insertAdjacentElement('afterend',p)}
        if(!v.hidden)carregar()});
    }else{var p=$('orOkMural');if(p)p.remove()}
    return r};
})();
