/* Link próprio para cada página do app (#obra, #quem/hist, #oracao…) e botão de compartilhar.
   O endereço acompanha a navegação; quem abre o link cai direto na página. */
(function(){
  var BASE=location.origin+location.pathname;
  var VISTAS={inicio:'Igreja Presbiteriana do Tabuleiro · IPT',servir:'Servir na IPT',obra:'Reforma do nosso espaço',quem:'Quem somos',mural:'Mural da IPT',culto:'Culto em família',ouvir:'Ouvir · pregações e músicas',membros:'Área do membro',lider:'Painel da liderança',cad:'Meu cadastro',ofertas:'Dízimos e ofertas',album:'Álbuns da IPT',oracao:'Oração · IPT',biblioteca:'Biblioteca da IPT'};
  var SUBS={biblioteca:'bibCat',oracao:'orAba',quem:'qsAba',ouvir:'ovAba',mural:'muAba',servir:'aba'};
  var FOLHAS={'motivo-oracao':['sh-oracao','Pedido de oração'],visita:['sh-visita','Pedir uma visita'],'quero-servir':['sh-servir','Quero servir'],'cuidado-pastoral':['sh-cuidado','Cuidado pastoral'],'de-graca-e-oficinas':['sh-visao','De Graça e Oficinas · servir com o que Deus nos deu'],ajuntamento:['sh-ajunt','Ajuntamento · acampamento da IPT']};
  var cur={v:'inicio',sub:null,folha:null,extra:null},indo=false,ROTAS={};

  function rota(){return cur.extra?cur.extra.rota:cur.folha?cur.folha:(cur.v+(cur.sub?'/'+cur.sub:''))}
  function marcar(novo){if(indo)return;var h='#'+rota();if(location.hash===h)return;
    try{novo?history.pushState(null,'',h):history.replaceState(null,'',h)}catch(e){}}

  // ---------- acompanha a navegação ----------
  // a página atual é a vista que está visível (pega também as que abrem depois do login)
  document.querySelectorAll('.vista').forEach(function(el){new MutationObserver(function(){
    var v=el.id.slice(2);if(el.hidden||!VISTAS[v]||cur.v===v)return;cur.v=v;cur.sub=null;cur.folha=null;marcar(true)}).observe(el,{attributes:true,attributeFilter:['hidden']})});
  Object.keys(SUBS).forEach(function(v){var nome=SUBS[v],f=window[nome];if(typeof f!=='function')return;
    window[nome]=function(a){var r=f.apply(this,arguments);var el=document.getElementById('v-'+v);if(cur.v===v||(el&&!el.hidden)){cur.v=v;cur.sub=a;marcar(false)}if(v==='quem')setTimeout(rotuloQuem,0);return r}});
  var ab=window.abrirSheet,fe=window.fecharSheet;
  window.abrirSheet=function(id){var r=ab.apply(this,arguments);var k=Object.keys(FOLHAS).filter(function(k){return FOLHAS[k][0]===id})[0];
    if(k){cur.folha=k;cur.extra=null;marcar(false)}else cur.extra=null;botaoFolha(id,k);return r};
  window.fecharSheet=function(){var r=fe.apply(this,arguments);if(cur.folha||cur.extra){cur.folha=null;cur.extra=null;marcar(false)}return r};

  // ---------- abre o que veio no link ----------
  function ir(){
    var h=decodeURIComponent(location.hash.replace(/^#\/?/,'')),p=h.split('/'),v=p[0],sub=p[1];
    if(!h)return;indo=true;
    var en=document.getElementById('entrada');if(en&&!en.classList.contains('escondida')&&window.abrirInicio)try{abrirInicio()}catch(e){}
    try{
      if(ROTAS[v]){ROTAS[v](p.slice(1))}
      else if(FOLHAS[v]){abrirSheet(FOLHAS[v][0]);cur.folha=v}
      else if(VISTAS[v]){
        if(document.querySelector('.sheet.on'))fe();
        if(v==='culto'&&window.abrirCulto)abrirCulto();else if(v==='cad'&&window.abrirCadastro)abrirCadastro();else window.mostrar(v);
        cur.v=v;cur.folha=null;cur.sub=null;
        if(sub&&SUBS[v]&&window[SUBS[v]]){window[SUBS[v]](sub);cur.sub=sub}
      }
    }catch(e){console.error(e)}
    indo=false;
  }
  window.addEventListener('popstate',ir);window.addEventListener('hashchange',function(){if(location.hash!=='#'+rota())ir()});

  // ---------- compartilhar ----------
  function titulo(){
    if(cur.extra)return cur.extra.titulo;
    if(cur.folha)return FOLHAS[cur.folha][1]+' · IPT';
    var b=cur.sub&&document.querySelector('.qs-abas button.on,.ov-abas button.on,.mu-abas button.on,.seg button.on');
    var t=VISTAS[cur.v]||'IPT';
    if(cur.sub&&b&&!document.getElementById('v-'+cur.v).hidden&&document.getElementById('v-'+cur.v).contains(b))t+=' · '+b.textContent.trim();
    return t;
  }
  // a arte de cada página: foto do topo quando tem, senão um cartão verde com o título
  var LEMA='Uma comunidade que ama a Cristo';
  var QS={hist:['Nossa história','Desde 1989, nesta mesma rua, pela graça de Deus'],crer:['Nossa fé','Igreja reformada, da Igreja Presbiteriana do Brasil'],lid:['Nossa liderança','Uma liderança que serve, como Cristo serviu'],vis:['Venha nos visitar','Domingo · 9h30 culto · 10h50 EBD · 18h culto']};
  function arte(t){
    if(cur.folha||cur.extra)return {tipo:'verde',rotulo:'Igreja Presbiteriana do Tabuleiro',texto:t,sub:LEMA};
    var v=cur.v;
    if(v==='inicio')return {tipo:'verde',rotulo:'Igreja Presbiteriana do Tabuleiro',texto:LEMA,sub:'Domingo · 9h30 culto · 10h50 EBD · 18h culto'};
    if(v==='servir'&&(cur.sub==='graca'||cur.sub==='semana'))return {tipo:'verde',rotulo:cur.sub==='graca'?'De Graça · um sábado por mês':'Oficinas · semanais',texto:cur.sub==='graca'?'Uma manhã de cuidado para você e sua família':'Aprenda algo novo com a gente',sub:'Venha para a IPT. Inscrições pelo app.'};
    if(v==='cad')return {tipo:'verde',rotulo:'Rol de membros',texto:'Atualize seu cadastro de membro',sub:'Leva só 5 minutos'};
    if(v==='obra')return {tipo:'foto',foto:'assets/render-grande.jpg',rotulo:'Reforma do nosso espaço',texto:'Nossa igreja em obra',sub:'Acompanhe, ore conosco e participe'};
    if(v==='quem'){var k=cur.sub||'hist',q=QS[k]||QS.hist,im=document.querySelector('#v-quem .qs-hi[data-qs="'+k+'"]');
      return {tipo:'foto',foto:im?im.getAttribute('src'):'assets/hero-crer.jpg',rotulo:'Quem somos',texto:q[0],sub:q[1]}}
    var vi=document.getElementById('v-'+v),h=vi&&vi.querySelector('.qs-hero img,.ob-hero img,[class*="hero"] img');
    return h?{tipo:'foto',foto:h.getAttribute('src'),rotulo:'Igreja Presbiteriana do Tabuleiro',texto:t,sub:LEMA}:{tipo:'verde',rotulo:'Igreja Presbiteriana do Tabuleiro',texto:t,sub:LEMA};
  }
  // texto que vai junto com o link, para quem recebe entender o convite
  var CORPO={
    inicio:'Conheça o app da Igreja Presbiteriana do Tabuleiro: pregações, músicas, agenda, avisos e o culto em família, tudo num lugar só.',
    cad:'Oi! Você que é membro da Igreja Presbiteriana do Tabuleiro: toque no link e faça o seu cadastro. Leva só 5 minutos e é importante para mantermos o rol de membros da igreja atualizado.',
    obra:'Estamos em obra! Acompanhe a reforma do nosso espaço, veja as fotos de cada etapa e ore conosco.',
    'servir/graca':'De Graça na IPT: uma manhã de sábado de cuidado para você e sua família, com atendimentos gratuitos. Veja as datas e agende pelo app.',
    'servir/semana':'Oficinas na IPT: aulas durante a semana, abertas a toda a comunidade. Escolha a sua e faça a inscrição pelo app.',
    servir:'Na IPT você pode servir com o seu dom ou a sua profissão. Veja as oficinas e o De Graça e venha servir com a gente.',
    'quem/hist':'Conheça a história da Igreja Presbiteriana do Tabuleiro: começou em 1989, numa garagem, e o Senhor tem sustentado esta igreja até aqui.',
    'quem/crer':'Conheça no que cremos na Igreja Presbiteriana do Tabuleiro.',
    'quem/lid':'Conheça a liderança da Igreja Presbiteriana do Tabuleiro.',
    'quem/vis':'Venha nos visitar! Domingo: 9h30 culto · 10h50 EBD · 18h culto. R. Mensageiro José Raimundo dos Santos, 205A, Tabuleiro Novo.',
    quem:'Conheça a Igreja Presbiteriana do Tabuleiro, uma comunidade que ama a Cristo.',
    mural:'Veja os avisos, a agenda e as reflexões da Igreja Presbiteriana do Tabuleiro.',
    ouvir:'Ouça as pregações e as músicas da Igreja Presbiteriana do Tabuleiro.',
    culto:'Um roteiro simples para o culto em família, ligado à pregação de domingo.',
    'quero-servir':'Quer servir na IPT? Faça seu cadastro pelo link: a equipe vai falar com você.',
    biblioteca:'Aulas, estudos, livros e atividades das crianças escritos por irmãos da Igreja Presbiteriana do Tabuleiro. Para ler e baixar.',
    oracao:'Ore com a gente: motivos de oração, campanhas e missões da Igreja Presbiteriana do Tabuleiro.',
    'motivo-oracao':'Tem um motivo de oração? Envie pelo link: chega só ao pastor e aos presbíteros, que vão orar com você.',
    visita:'Quer receber uma visita do pastor ou de um presbítero? Peça pelo link.'
  };
  function corpoDe(t){var r=rota();if(CORPO[r])return CORPO[r];var v=r.split('/')[0];if(CORPO[v]&&!cur.extra)return CORPO[v];
    return /^(IPT|Igreja Presbiteriana do Tabuleiro|In[ií]cio)?$/i.test(t.trim())?CORPO.inicio:t}
  // convite das oficinas e do De Graça (botão do cartão com o QR Code)
  window.IPT_CONVIDAR=function(k){var url=BASE+'#servir/'+k,c=CORPO['servir/'+k];
    IPT_PARTILHAR(k==='graca'?'De Graça':'Oficinas',c,url,'Convite copiado. É só colar na conversa.',{tipo:'verde',rotulo:k==='graca'?'De Graça · um sábado por mês':'Oficinas · semanais',texto:k==='graca'?'Uma manhã de cuidado para você e sua família':'Aprenda algo novo com a gente',sub:'Venha para a IPT. Inscrições pelo app.'})};
  function compartilhar(){
    var r=rota(),url=r?BASE+'#'+r:BASE,t=titulo().replace(/\s*·\s*(IPT|Igreja Presbiteriana do Tabuleiro.*)$/,'');
    var corpo=corpoDe(t);
    if(cur.v==='ofertas'&&!cur.folha&&!cur.extra&&window.IPT_OFERTAS_PARTILHA){IPT_OFERTAS_PARTILHA(url);return}
    if(window.IPT_PARTILHAR){IPT_PARTILHAR(t||'IPT',corpo,url,'Link copiado. É só colar na conversa.',arte(t));return}
    if(navigator.share){navigator.share({title:t,text:t+'\n\nIgreja Presbiteriana do Tabuleiro · IPT\n'+url}).catch(function(){});return}
  }
  window.IPT_COMPARTILHAR=compartilhar;
  // outras partes do app registram links próprios (ex.: #pregacao/ID, #album/ID)
  window.IPT_LINK={registrar:function(pref,fn){ROTAS[pref]=fn},
    marcar:function(r,t,sheetId){cur.extra={rota:r,titulo:t};marcar(false);if(sheetId)botaoFolha(sheetId,'x')}};
  var ICONE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M7.5 7.5 12 3l4.5 4.5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';

  var css=document.createElement('style');
  css.textContent='.ib.cp svg{width:22px;height:22px}.sh-cp{position:absolute;top:14px;right:66px;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;color:var(--v2);background:rgba(44,133,99,.08)}.sh-cp svg{width:20px;height:20px}';
  document.head.appendChild(css);
  /* em vez de um botão fixo no topo (que confundia: compartilhava "a página"), cada parte do app tem o seu botão,
     com o nome do que vai ser compartilhado */
  css.textContent+='.cp-sec{display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:0 16px;margin:10px 0 4px;border-radius:999px;background:#fff;color:var(--v2);font-weight:600;font-size:14.5px;box-shadow:inset 0 0 0 1.5px rgba(44,133,99,.28)}.cp-sec svg{width:18px;height:18px}'+
    '.cp-sec.cp-esc{background:rgba(255,255,255,.14);color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.45)}.cp-fim{display:flex;justify-content:center;margin:6px 0 0}';
  var SEC={servir:'Compartilhar o Servir',obra:'Compartilhar a obra',quem:'Compartilhar',mural:'Compartilhar o Mural',culto:'Compartilhar o culto em família',ouvir:'Compartilhar as pregações',ofertas:'Compartilhar o Pix da igreja',cad:'Convidar para o cadastro'};
  var QSN={hist:'Compartilhar a nossa história',crer:'Compartilhar no que cremos',lid:'Compartilhar a liderança',vis:'Compartilhar como chegar'};
  function rotuloQuem(){var b=document.querySelector('#v-quem .cp-sec');if(b)b.lastChild.textContent=QSN[cur.sub||'hist']||'Compartilhar'}
  function porBotoes(){
    Object.keys(SEC).forEach(function(v){var vi=document.getElementById('v-'+v);if(!vi||vi.querySelector('.cp-sec'))return;
      var b=document.createElement('button');b.type='button';b.className='cp-sec';b.innerHTML=ICONE+'<span>'+SEC[v]+'</span>';
      b.onclick=function(){if(cur.v!==v){cur.v=v;cur.sub=null}cur.folha=null;cur.extra=null;compartilhar()};
      var ab=v==='quem'?vi.querySelector('.qs-abas'):null,h=vi.querySelector('h1');
      if(ab){var w=document.createElement('div');w.className='cp-fim';w.appendChild(b);ab.insertAdjacentElement('afterend',w)}
      else if(h){h.insertAdjacentElement('afterend',b);var esc=getComputedStyle(h).color;if(/255, 255, 255/.test(esc))b.classList.add('cp-esc')}});
    // no fim da tela inicial: convidar alguém para o app
    var ro=document.querySelector('#v-inicio .rodape');if(ro&&!ro.querySelector('.cp-sec')){var b2=document.createElement('button');b2.type='button';b2.className='cp-sec';b2.innerHTML=ICONE+'<span>Convidar alguém para o app</span>';b2.onclick=function(){cur.v='inicio';cur.sub='';cur.extra=null;compartilhar()};var w2=document.createElement('div');w2.className='cp-fim';w2.appendChild(b2);ro.insertBefore(w2,ro.firstChild)}
    rotuloQuem()}
  porBotoes();setTimeout(porBotoes,1500);window.addEventListener('hashchange',function(){setTimeout(rotuloQuem,50)});
  document.addEventListener('click',function(e){if(e.target.closest('#v-quem .qs-abas button'))setTimeout(rotuloQuem,80)});
  function botaoFolha(id,k){var s=document.getElementById(id);if(!s)return;var b=s.querySelector('.sh-cp');
    if(!k){if(b)b.hidden=true;return}
    if(!b){b=document.createElement('button');b.type='button';b.className='sh-cp';b.setAttribute('aria-label','Compartilhar');b.innerHTML=ICONE;b.onclick=compartilhar;if(getComputedStyle(s).position==='static')s.style.position='fixed';s.appendChild(b)}
    b.hidden=false}

  // primeira abertura: espera o app montar e vai para o link
  if(location.hash.length>1)setTimeout(ir,250);
})();
