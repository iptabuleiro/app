/* Engrenagem do admin: editar o app sem mexer no código.
   · Modo edição: toque em qualquer texto, imagem ou link e troque. Vale para todos, na hora.
   · Agenda da semana e novas pregações em formulário.
   As mudanças ficam na tabela "conteudo" e são aplicadas por cima do app quando ele abre. */
(function(){
  var sb=window.IPT_DB;
  var $=function(id){return document.getElementById(id)};
  function e(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function admin(){return (window.IPT_TEM||function(){return false})('admin')}
  function tem(){return (window.IPT_TEM||function(){return false}).apply(null,arguments)}
  /* o que cada função vê na engrenagem (o admin vê tudo) */
  var PERM={admAg:'agenda',admPr:'pregacoes',admAv:'enviar_aviso',admSv:'oficinas',admAtv:'atividades',admSr:'series',admPl:'musicas',admProg:'programacoes',admMt:'metricas',admVs:'versiculos',admCf:'musicas',admCr:'avisos'};
  function pode(k){return !!(window.IPT_PODE&&IPT_PODE(k))}
  function gearPode(){return admin()||Object.keys(PERM).some(function(id){return pode(PERM[id])})}
  function hash(t){var h=5381;for(var i=0;i<t.length;i++)h=((h<<5)+h+t.charCodeAt(i))|0;return (h>>>0).toString(36)}
  function norm(t){return String(t||'').replace(/\s+/g,' ').trim()}
  var C={};try{C=JSON.parse(localStorage.getItem('ipt_conteudo')||'{}')}catch(x){}

  // ---------- aplicar as mudanças ----------
  function escopo(el){var v=el.closest('.vista,.sheet,#entrada,.topo,.nav');return v?(v.id||v.className.split(' ')[0]):'app'}
  function textosDiretos(el){return [].filter.call(el.childNodes,function(n){return n.nodeType===3&&n.nodeValue.trim()})}
  function chaveTexto(el){if(el.dataset.o==null){var t=norm(textosDiretos(el).map(function(n){return n.nodeValue}).join(' '));el.dataset.o=t}return el.dataset.o?'t:'+escopo(el)+':'+hash(el.dataset.o):null}
  function porTexto(el,novo){var ns=textosDiretos(el);if(!ns.length)return;ns[0].nodeValue=(/^\s/.test(ns[0].nodeValue)?' ':'')+novo+(/\s$/.test(ns[ns.length-1].nodeValue)?' ':'');for(var i=1;i<ns.length;i++)ns[i].nodeValue=''}
  var aplicando=false;
  function aplicar(raiz){
    if(aplicando||!Object.keys(C).length)return;aplicando=true;
    try{
      (raiz||document.body).querySelectorAll('*').forEach(function(el){
        if(el.closest('.adm-ui')||/^(SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|OPTION|svg|path)$/i.test(el.tagName))return;
        if(textosDiretos(el).length){var k=chaveTexto(el);if(k&&C[k]&&C[k].txt!=null&&norm(textosDiretos(el).map(function(n){return n.nodeValue}).join(' '))!==C[k].txt)porTexto(el,C[k].txt);
          if(k){var hk='h'+k.slice(1),hv=C[hk];if(hv){var alv=hv.card&&el.closest(hv.card)||el;if(!alv.classList.contains('pg-escondido'))alv.classList.add('pg-escondido');alv.dataset.hk=hk}}}
        if(el.tagName==='IMG'){if(el.dataset.os==null)el.dataset.os=el.getAttribute('src')||'';var ki='i:'+escopo(el)+':'+hash(el.dataset.os);if(C[ki]&&C[ki].src&&el.getAttribute('src')!==C[ki].src)el.setAttribute('src',C[ki].src)}
        if(el.tagName==='A'&&el.getAttribute('href')&&!/^#/.test(el.getAttribute('href'))){if(el.dataset.oh==null)el.dataset.oh=el.getAttribute('href');var kl='l:'+hash(el.dataset.oh);if(C[kl]&&C[kl].href&&el.getAttribute('href')!==C[kl].href)el.setAttribute('href',C[kl].href)}
      });
    }catch(x){console.error(x)}
    aplicando=false;
  }
  // versículo do dia: o admin cadastra os 7 dias da semana (Configurações › Versículos da semana)
  // domingo: rodízio dos versículos de adoração (o mesmo que a notificação usa)
  function versoDomingo(dt){var l=C.versiculos_domingo&&C.versiculos_domingo.lista;if(!l||!l.length)return null;dt=dt||new Date();
    var n=Math.floor(Date.UTC(dt.getFullYear(),dt.getMonth(),dt.getDate())/864e5/7);return l[n%l.length]}
  window.IPT_VERSO_DOMINGO=versoDomingo;
  function versoDoDia(){
    var hj=new Date().getDay(),vs=C.versiculos&&C.versiculos.dias,d=hj===0?versoDomingo():(vs&&vs[hj]);
    // uma data especial (ex.: Natal) vale mais que o versículo do dia da semana
    var dt=new Date(),iso=dt.getFullYear()+'-'+('0'+(dt.getMonth()+1)).slice(-2)+'-'+('0'+dt.getDate()).slice(-2),esp=C.versiculos_datas&&C.versiculos_datas[iso];if(esp&&norm(esp.texto))d=esp;
    if(!d||!norm(d.texto))return;
    var q=document.querySelector('#v-inicio .verso blockquote'),ci=document.querySelector('#v-inicio .verso cite');
    if(q){var t=norm(d.texto).replace(/^[“"]|[”"]$/g,'');if(q.textContent!==t){q.textContent=t;q.dataset.o=t}}
    if(ci&&norm(d.ref)){var r=norm(d.ref);if(ci.textContent!==r){ci.textContent=r;ci.dataset.o=r}}
  }
  // fundo do cartão do versículo, escolhido no editor de versículos (conteudo.verso_fundo = {img, ate})
  function hojeIso(){var dt=new Date();return dt.getFullYear()+'-'+('0'+(dt.getMonth()+1)).slice(-2)+'-'+('0'+dt.getDate()).slice(-2)}
  // modo: 'auto' (padrão: segue a temporada do calendário da IPB), 'verde' ou 'img'. Com data, a escolha vale até ela e depois volta ao automático
  function fundoAtual(){var f=C.verso_fundo||{},vale=f.modo&&f.modo!=='auto'&&(!f.ate||f.ate>=hojeIso()),t=window.IPT_TEMPORADA&&IPT_TEMPORADA.dados();
    if(vale)return f.modo==='img'?f.img:'';return t?t.verso[0][0]:''}
  function fundoVerso(){var el=document.querySelector('#v-inicio .verso');if(!el)return;var img=fundoAtual();
    el.classList.toggle('com-fundo',!!img);if(img)el.style.setProperty('--vf','url("'+new URL(img,location.href).href+'")');else el.style.removeProperty('--vf')}
  function listas(){versoDoDia();fundoVerso();
    if(C.agenda&&C.agenda.dias&&window.agenda&&window.montarAgenda){window.agenda.length=0;C.agenda.dias.forEach(function(d){window.agenda.push(d)});try{montarAgenda()}catch(x){}}
    if(C.pregacoes&&C.pregacoes.novas&&window.SERVO&&!window.__pregNovas){window.__pregNovas=1;C.pregacoes.novas.slice().reverse().forEach(function(m){if(!SERVO.some(function(x){return x[4]===m[4]}))SERVO.unshift(m)});try{listarServo()}catch(x){}}
  }
  var t=null;new MutationObserver(function(){if(aplicando)return;clearTimeout(t);t=setTimeout(function(){aplicar()},250)}).observe(document.body,{childList:true,subtree:true,characterData:false});
  window.IPT_CONTEUDO=C;setTimeout(function(){if(window.IPT_PLAYER&&IPT_PLAYER.atualizar)IPT_PLAYER.atualizar();if(window.IPT_ATIVIDADES)IPT_ATIVIDADES.montar();if(window.IPT_SERVIR)IPT_SERVIR.montar()},0);
  aplicar();listas();
  if(sb)sb.from('conteudo').select('chave,valor').then(function(r){if(r.error)return;C={};(r.data||[]).forEach(function(x){C[x.chave]=x.valor});window.IPT_CONTEUDO=C;if(window.IPT_PLAYER){if(C.podcast&&C.podcast.rss)IPT_PLAYER.carregar();IPT_PLAYER.atualizar&&IPT_PLAYER.atualizar()}if(window.IPT_ATIVIDADES)IPT_ATIVIDADES.montar();if(window.IPT_SERVIR)IPT_SERVIR.montar();try{localStorage.setItem('ipt_conteudo',JSON.stringify(C))}catch(x){}aplicar();listas()});
  function gravar(k,v){C[k]=v;window.IPT_CONTEUDO=C;try{localStorage.setItem('ipt_conteudo',JSON.stringify(C))}catch(x){}
    return sb.from('conteudo').upsert({chave:k,valor:v,atualizado_em:new Date().toISOString()}).then(function(r){if(r.error){console.error(r.error);toast(/row-level|42501|policy|permission/i.test(String(r.error.message||r.error.code||''))?'Seu acesso não permite salvar essa mudança. Fale com o administrador.':'Não foi possível salvar. Confira a internet e tente de novo.',5000);return false}return true})}
  function apagar(k){delete C[k];try{localStorage.setItem('ipt_conteudo',JSON.stringify(C))}catch(x){}return sb.from('conteudo').delete().eq('chave',k)}

  // ---------- interface ----------
  var css=document.createElement('style');
  css.textContent='body:has(.sheet.on) .adm-faixa{display:none}.adm-gear svg{width:23px;height:23px}.adm-faixa{position:fixed;left:10px;right:10px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:150;background:var(--v3);color:#fff;border-radius:16px;padding:10px 12px;display:flex;align-items:center;gap:10px;box-shadow:0 8px 24px rgba(0,0,0,.25);font-size:14px}.adm-faixa[hidden]{display:none}.adm-faixa b{flex:1}.adm-faixa button{min-height:40px;padding:0 14px;border-radius:10px;background:var(--v1);color:var(--v3);font-weight:700}'+
    '.pg-escondido{display:none!important}body.pg-editando .pg-escondido{display:block!important;opacity:.35;outline:2px dashed #C8453B}body.adm-editando .vista *:not(.adm-ui *),body.adm-editando .sheet *:not(.adm-ui *){cursor:text}body.adm-editando .adm-alvo{outline:2px dashed var(--v1);outline-offset:2px;border-radius:4px}'+
    '.adm-menu{display:flex;flex-direction:column;gap:8px}.adm-menu button{display:flex;gap:12px;align-items:center;text-align:left;background:#fff;border-radius:16px;padding:14px;box-shadow:var(--sombra);width:100%}.adm-menu b{display:block;color:var(--v3)}.adm-menu small{color:var(--t2);font-size:13px}.adm-menu .ic{flex:0 0 40px;width:40px;height:40px;border-radius:12px;background:#E4ECE2;color:var(--v2);display:grid;place-items:center;font-size:18px}'+
    '.adm-dia{background:#fff;border-radius:16px;padding:12px;margin-top:8px;box-shadow:var(--sombra)}.adm-dia h4{margin:0 0 6px;color:var(--v3)}.adm-it{display:grid;grid-template-columns:70px 1fr 28px;gap:6px;margin-top:6px}.adm-it input{min-height:40px;border-radius:10px;background:var(--papel);border:0;padding:0 10px;font:inherit;min-width:0}.adm-it .det{grid-column:2/3}.adm-it .x{color:var(--tijolo);font-weight:700}'+
    '.adm-menu button[hidden],.adm-gr[hidden]{display:none}.adm-gr{display:flex;align-items:center;gap:6px;margin:18px 2px 8px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--t2);font-weight:600}.adm-gr:first-child{margin-top:0}.adm-mud{display:flex;justify-content:space-between;gap:8px;align-items:center;background:#fff;border-radius:12px;padding:10px 12px;margin-top:6px;font-size:13.5px}.adm-mud span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.adm-mud button{color:var(--tijolo);font-weight:600;font-size:13px}';
  document.head.appendChild(css);
  function sheet(id,t){var s=$(id);if(!s){s=document.createElement('div');s.className='sheet adm-ui';s.id=id;s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');s.innerHTML='<div class="alca"></div><h2></h2><div class="cs-corpo"></div>';document.body.appendChild(s)}s.querySelector('h2').textContent=t;return s}

  // engrenagem no topo (só admin)
  var ic=document.querySelector('.topo .icones'),gear=null;
  function poeGear(){if(!ic)return;if(gearPode()&&!gear){gear=document.createElement('button');gear.className='ib adm-gear adm-ui';gear.setAttribute('aria-label','Editar o app');
      gear.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
      gear.onclick=menu;ic.insertBefore(gear,ic.firstChild)}
    if(gear)gear.hidden=!gearPode()}
  setInterval(poeGear,1500);setTimeout(poeGear,400);

  function menu(){
    var s=sheet('sh-adm','Editar o app'),c=s.querySelector('.cs-corpo');
    c.innerHTML='<div class="adm-menu">'+
      '<button id="admTxt"><span class="ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/></svg></span><span><b>Editar textos, imagens e links</b><small>Toque em qualquer coisa da tela para trocar. Vale para todos, na hora.</small></span></button>'+
      '<button id="admAg"><span class="ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span><span><b>Agenda da semana</b><small>Cultos, oficinas e horários de cada dia</small></span></button>'+
      '<button id="admPr"><span class="ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5l11 7-11 7V5z"/></svg></span><span><b>Pregações</b><small>Acrescentar mensagens novas à lista</small></span></button>'+
      '<button id="admAv"><span class="ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg></span><span><b>Enviar notificação</b><small>Aviso, versículo do dia ou recado direto no celular</small></span></button>'+
      '<button id="admSv"><span class="ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21V11"/><path d="M12 11C12 7 9 4 5 4c0 4 3 7 7 7z"/><path d="M12 13c0-3 2.5-6 6.5-6 0 3.5-2.5 6-6.5 6z"/></svg></span><span><b>Oficinas e De Graça</b><small>Abrir oficinas, marcar os sábados e os atendimentos</small></span></button>'+
      '<button id="admAtv"><span class="ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21l3.5-1L19 7.5 16.5 5 4 17.5 3 21z"/></svg></span><span><b>Atividades das crianças</b><small>Arquivos do fim de semana: 2 a 5 e 6 a 11 anos</small></span></button>'+
      '<button id="admSr"><span class="ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9h16M9 9v11"/></svg></span><span><b>Séries de pregações</b><small>Pastas, capas e em qual série fica cada pregação</small></span></button>'+
      '<button id="admPl"><span class="ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg></span><span><b>Player e músicas</b><small>Podcast do Spotify e playlist do YouTube</small></span></button>'+
      '<button id="admProg"><span class="ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg></span><span><b>Programações e álbuns</b><small>Marcar programação e ver os álbuns</small></span></button>'+
      '<button id="admMt"><span class="ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg></span><span><b>Métricas de acesso</b><small>Quem usa, o que vê, lê e toca</small></span></button>'+
      '<button id="admCr"><span class="ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="12" rx="2"/><circle cx="9" cy="20" r="1"/><circle cx="12" cy="20" r="1"/><circle cx="15" cy="20" r="1"/></svg></span><span><b>Mural rotativo</b><small>Quadros que passam na tela inicial</small></span></button>'+
      '<button id="admCf"><span class="ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/></svg></span><span><b>Culto em família</b><small>Músicas da semana com o link e o roteiro de cada dia</small></span></button>'+
      '<button id="admVs"><span class="ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h4v4c0 3-2 5-4 6"/><path d="M14 7h4v4c0 3-2 5-4 6"/></svg></span><span><b>Versículos da semana</b><small>O versículo do dia de domingo a sábado</small></span></button>'+
      '<button id="admRv"><span class="ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L19 7"/></svg></span><span><b>Revisar versículos</b><small>Ver e corrigir todos os textos bíblicos do app (NAA)</small></span></button>'+
      '<button id="admMud"><span class="ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4v6h6"/><path d="M5 15a8 8 0 1 0 2-8.5L4 10"/></svg></span><span><b>Mudanças feitas</b><small>Ver e desfazer o que já foi editado</small></span></button></div>';
    if(!admin())['admTxt','admRv','admMud'].concat(Object.keys(PERM)).forEach(function(id){var b=$(id);if(b)b.hidden=!(PERM[id]&&pode(PERM[id]))});
    // organiza em grupos (as métricas ficam só no Painel)
    var mt=$('admMt');if(mt)mt.hidden=true;
    // organizado pelo lugar do app onde a coisa aparece, em ordem alfabética dentro de cada grupo
    var GRUPOS=[['Início',['admAg','admCf','admCr','admVs'],'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>'],
      ['Ouvir',['admPl','admPr','admSr'],'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>'],
      ['Servir e crianças',['admAtv','admSv'],'<path d="M12 21V11"/><path d="M12 11C12 7 9 4 5 4c0 4 3 7 7 7z"/><path d="M12 13c0-3 2.5-6 6.5-6 0 3.5-2.5 6-6.5 6z"/>'],
      ['Mural e avisos',['admProg'],'<path d="M4 5h16v11H8l-4 4z"/>'],
      ['Todo o app',['admTxt','admMud','admRv'],'<path d="M4 20h4L19 9l-4-4L4 16v4z"/>']];
    var mn=c.querySelector('.adm-menu');
    var bus=document.createElement('div');bus.className='adm-busca';bus.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input type="search" placeholder="O que você quer editar?" aria-label="Buscar">';
    mn.parentNode.insertBefore(bus,mn);
    if(tem('admin','pastor','revisao')&&window.abrirRevisao){var rv=document.createElement('button');rv.type='button';rv.className='adm-painel adm-rev';rv.innerHTML='<span><b>Revisão da semana</b><small>Toda quarta: o que conferir no app, na gestão e no pastoreio</small></span><i>›</i>';rv.onclick=function(){fecharSheet();setTimeout(abrirRevisao,380)};bus.parentNode.insertBefore(rv,bus)}
    var nomes={admTxt:'Textos, imagens e links'},subs={admTxt:'Toque em qualquer parte da tela para trocar',admCf:'Músicas e roteiro da semana',admCr:'Quadros da tela inicial, fixos e temporários',admPl:'Podcast e playlist do YouTube',admSr:'Pastas, capas e mensagens',admAtv:'Arquivos de 2 a 5 e de 6 a 11 anos',admSv:'Oficinas, sábados e inscrições',admAv:'Aviso direto no celular',admProg:'Programações e álbuns de fotos',admMud:'Ver e desfazer edições',admRv:'Corrigir textos bíblicos (NAA)'};
    GRUPOS.forEach(function(g){var bs=g[1].map(function(id){return $(id)}).filter(Boolean);if(!bs.length)return;
      bs.sort(function(a,b){return a.querySelector('b').textContent.localeCompare(b.querySelector('b').textContent,'pt')});
      var h=document.createElement('p');h.className='adm-gr';h.innerHTML='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+g[2]+'</svg>'+g[0];mn.appendChild(h);
      var gr=document.createElement('div');gr.className='adm-g2';mn.appendChild(gr);bs.forEach(function(b){if(nomes[b.id])b.querySelector('b').textContent=nomes[b.id];if(subs[b.id])b.querySelector('small').textContent=subs[b.id];gr.appendChild(b)});
      h.hidden=gr.hidden=bs.every(function(b){return b.hidden})});
    if(window.IPT_TEM&&IPT_TEM('diacono','presbitero','pastor','admin')){var pl=document.createElement('button');pl.type='button';pl.className='adm-painel';pl.innerHTML='<span><b>Painel da liderança</b><small>Cuidado pastoral, membros, escalas, Conselho e financeiro</small></span><i>›</i>';pl.onclick=function(){fecharSheet();setTimeout(function(){mostrar('lider')},350)};mn.appendChild(pl)}
    var inp=bus.querySelector('input');inp.oninput=function(){var q=inp.value.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();
      mn.querySelectorAll('.adm-g2').forEach(function(gr){var vis=0;gr.querySelectorAll('button').forEach(function(b){if(b.dataset.semAcesso)return;var t=b.textContent.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();var ok=!q||t.indexOf(q)>=0;b.hidden=!ok;if(ok)vis++});gr.hidden=gr.previousSibling.hidden=!vis})};
    mn.querySelectorAll('.adm-g2 button[hidden]').forEach(function(b){b.dataset.semAcesso=1});
    // enviar notificação agora fica só em Painel › Notificações
    var av=$('admAv');if(av){av.hidden=true;av.dataset.semAcesso=1}
    $('admTxt').onclick=function(){fecharSheet();setTimeout(modo,350)};
    function depois(f){return function(){fecharSheet();setTimeout(f,380)}}
    $('admAg').onclick=depois(agendaEd);$('admPr').onclick=depois(pregEd);$('admMud').onclick=depois(mudancas);$('admPl').onclick=depois(playerEd);$('admSr').onclick=depois(seriesEd);$('admAtv').onclick=depois(atividadesEd);$('admSv').onclick=depois(servirEd);$('admAv').onclick=depois(avisoEd);$('admVs').onclick=depois(versSemana);$('admCf').onclick=depois(cultoEd);$('admCr').onclick=depois(function(){if(window.abrirCarrosselEd)abrirCarrosselEd()});$('admRv').onclick=depois(revisarVersos);
    $('admProg').onclick=function(){fecharSheet();mostrar('mural');muAba('prog')};
    $('admMt').onclick=function(){fecharSheet();mostrar('lider');setTimeout(function(){var b=[].filter.call(document.querySelectorAll('.pa-card'),function(x){return /Métricas/.test(x.textContent)})[0];if(b)b.click()},700)};
    abrirSheet('sh-adm');
  }

  // ---------- modo edição ----------
  var faixa=document.createElement('div');faixa.className='adm-faixa adm-ui';faixa.hidden=true;faixa.innerHTML='<b>Modo edição: toque no que quer mudar</b><button type="button" id="admFim">Concluir</button>';document.body.appendChild(faixa);
  $('admFim').onclick=function(){modo(false)};
  var editando=false,escopoRaiz=null;
  function modo(on){editando=on!==false;faixa.hidden=!editando;document.body.classList.toggle('adm-editando',editando);if(editando)toast('Toque num texto, imagem ou link. Para navegar, toque em Concluir.')}
  function alvo(t){
    if(!t||t.closest('.adm-ui'))return null;
    if(escopoRaiz&&!escopoRaiz.contains(t))return null;
    var img=t.closest('img');if(img)return img;
    var el=t.nodeType===3?t.parentElement:t;
    if(el.closest('svg'))el=el.closest('svg').parentElement;
    while(el&&el!==document.body&&!textosDiretos(el).length){var f=[].filter.call(el.children,function(x){return norm(x.textContent)});if(f.length===1&&!/^(svg)$/i.test(f[0].tagName))el=f[0];else{el=null;break}}
    return el&&el!==document.body?el:null;
  }
  document.addEventListener('click',function(ev){if(!editando)return;if(escopoRaiz&&!escopoRaiz.contains(ev.target)&&!ev.target.closest('.sheet'))return;if(escopoRaiz&&ev.target.closest('[role=tablist],.seg,.qs-abas,.or-abas,.mu-abas,.bb-cats,.qs-abre,[data-ipb],.voltar'))return;var el=alvo(ev.target);if(!el){if(!ev.target.closest('.adm-ui')){ev.preventDefault();ev.stopPropagation()}return}
    ev.preventDefault();ev.stopPropagation();ev.stopImmediatePropagation();editar(el)},true);
  function editar(el){
    document.querySelectorAll('.adm-alvo').forEach(function(x){x.classList.remove('adm-alvo')});el.classList.add('adm-alvo');
    var a=el.closest('a[href]'),s=sheet('sh-adm-ed','Editar'),c=s.querySelector('.cs-corpo');
    if(el.tagName==='IMG'){
      if(el.dataset.os==null)el.dataset.os=el.getAttribute('src')||'';var ki='i:'+escopo(el)+':'+hash(el.dataset.os);
      c.innerHTML='<img src="'+e(el.getAttribute('src'))+'" alt="" style="width:100%;border-radius:14px;max-height:220px;object-fit:cover"><p class="ld-obs">Escolha uma nova imagem (JPG ou PNG). Ela é reduzida no envio.</p>'+
        '<label class="bt-p" style="display:flex;align-items:center;justify-content:center;min-height:46px;margin-top:8px;cursor:pointer">Trocar imagem<input type="file" id="admImg" accept="image/*" hidden></label>'+
        (C[ki]?'<button class="bt-s" id="admOrig" style="width:100%;margin-top:8px">Voltar à imagem original</button>':'');
      $('admImg').onchange=function(){var f=this.files[0];if(!f)return;toast('Enviando…');reduzir(f).then(function(b){var cam=(admin()?'app/':'paginas/troca-')+Date.now()+'.jpg';
        return sb.storage.from('site').upload(cam,b,{contentType:'image/jpeg',upsert:true}).then(function(r){if(r.error)throw r.error;var u=sb.storage.from('site').getPublicUrl(cam).data.publicUrl;return gravar(ki,{src:u,orig:el.dataset.os}).then(function(ok){if(ok){el.setAttribute('src',u);toast('Imagem trocada');fecharSheet()}})})}).catch(function(x){console.error(x);toast('Não conseguimos enviar a imagem.')})};
      if($('admOrig'))$('admOrig').onclick=function(){apagar(ki).then(function(){el.setAttribute('src',el.dataset.os);toast('Imagem original de volta');fecharSheet()})};
    }else{
      var k=chaveTexto(el),atual=norm(textosDiretos(el).map(function(n){return n.nodeValue}).join(' '));
      var kl=admin()&&a&&!/^#/.test(a.getAttribute('href'))?(a.dataset.oh==null?(a.dataset.oh=a.getAttribute('href')):0,'l:'+hash(a.dataset.oh)):null;
      c.innerHTML=(k?'<div class="grupo"><label for="admT">Texto</label><textarea class="msg" id="admT" style="min-height:'+(atual.length>80?160:70)+'px">'+e(atual)+'</textarea></div>':'<p class="ld-obs">Este item não tem texto próprio.</p>')+
        (kl?'<div class="grupo"><label for="admL">Link (endereço que abre ao tocar)</label><input class="campo" id="admL" value="'+e(a.getAttribute('href'))+'"></div>':'')+
        '<p class="ld-obs">A mudança vale para todos assim que você salvar.'+(k&&C[k]?' Original: “'+e(el.dataset.o.slice(0,140))+'”':'')+'</p>'+
        '<div class="cs-bar" style="display:flex;gap:8px"><button class="bt-p" id="admS">Salvar</button>'+((k&&C[k])||(kl&&C[kl])?'<button class="bt-s" id="admV">Voltar ao original</button>':'')+'</div>'+
        (k&&escopoRaiz?'<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="bt-s" id="admEsc" style="flex:1">Esconder este texto</button>'+(cartao(el)?'<button class="bt-s" id="admEscC" style="flex:1">Esconder o bloco inteiro</button>':'')+'</div>':'');
      $('admS').onclick=function(){var ps=[];
        if(k){var n=norm($('admT').value);if(!n){toast('O texto não pode ficar vazio');return}if(n!==el.dataset.o)ps.push(gravar(k,{txt:n,orig:el.dataset.o,onde:escopo(el)}).then(function(ok){if(ok)porTexto(el,n);return ok}));else if(C[k]){ps.push(apagar(k).then(function(){porTexto(el,el.dataset.o);return true}))}}
        if(kl){var h=$('admL').value.trim();if(h&&h!==a.dataset.oh)ps.push(gravar(kl,{href:h,orig:a.dataset.oh}).then(function(ok){if(ok)a.setAttribute('href',h);return ok}))}
        Promise.all(ps).then(function(r){if(r.every(Boolean)){toast(ps.length?'Salvo para todos':'Nada mudou');fecharSheet()}})};
      function esconder(sel){var hk='h'+k.slice(1);gravar(hk,{card:sel||null,orig:el.dataset.o,onde:escopo(el)}).then(function(ok){if(!ok)return;var alv=sel&&el.closest(sel)||el;alv.classList.add('pg-escondido');alv.dataset.hk=hk;toast('Escondido. Dá para mostrar de novo no editor.');fecharSheet();if(window.IPT_PAGINAS)IPT_PAGINAS.atualizar()})}
      if($('admEsc'))$('admEsc').onclick=function(){esconder(null)};
      if($('admEscC'))$('admEscC').onclick=function(){esconder(cartao(el))};
      if($('admV'))$('admV').onclick=function(){Promise.all([k&&C[k]?apagar(k):0,kl&&C[kl]?apagar(kl):0]).then(function(){if(k)porTexto(el,el.dataset.o);if(kl)a.setAttribute('href',a.dataset.oh);toast('Original de volta');fecharSheet()})};
    }
    abrirSheet('sh-adm-ed');
  }
  // o "bloco inteiro" de um texto: o cartão em volta dele, dentro da página que está sendo editada
  var CARTOES=['.card','.qs-grupo','.mu-item','.vs-c','.aj-27','.aj-vs','.cp-op','.or-card','.bb-it','.ipb-c','.qs-pess','.bloco','.sv-card','.cd-home'];
  function cartao(el){for(var i=0;i<CARTOES.length;i++){var c=el.closest(CARTOES[i]);if(c&&escopoRaiz&&escopoRaiz.contains(c)&&c!==escopoRaiz)return CARTOES[i]}return null}
  window.IPT_EDITOR={
    entrar:function(raiz){escopoRaiz=raiz;editando=true;document.body.classList.add('adm-editando');faixa.hidden=true},
    sair:function(){escopoRaiz=null;editando=false;document.body.classList.remove('adm-editando');document.querySelectorAll('.adm-alvo').forEach(function(x){x.classList.remove('adm-alvo')})},
    gravar:gravar,apagar:apagar,dados:function(){return C},mostrar:function(hk){return apagar(hk).then(function(){document.querySelectorAll('[data-hk="'+hk+'"]').forEach(function(x){x.classList.remove('pg-escondido');delete x.dataset.hk})})}
  };
  var fs=window.fecharSheet;window.fecharSheet=function(){document.querySelectorAll('.adm-alvo').forEach(function(x){x.classList.remove('adm-alvo')});return fs.apply(this,arguments)};
  function reduzir(f){return new Promise(function(ok){var img=new Image(),u=URL.createObjectURL(f);img.onload=function(){var M=1800,r=Math.min(1,M/Math.max(img.width,img.height)),cv=document.createElement('canvas');cv.width=Math.round(img.width*r);cv.height=Math.round(img.height*r);cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);cv.toBlob(function(b){ok(b||f)},'image/jpeg',0.85)};img.onerror=function(){ok(f)};img.src=u})}

  // ---------- agenda da semana ----------
  function agendaEd(){
    var s=sheet('sh-adm-ag','Agenda da semana'),c=s.querySelector('.cs-corpo');
    var dias=JSON.parse(JSON.stringify((C.agenda&&C.agenda.dias)||window.agenda||[]));
    function des(){c.innerHTML='<p class="ld-obs">Aparece no Mural › Agenda da semana. Detalhe é opcional (ex.: Oficina · crianças de 6 a 12 anos).</p>'+dias.map(function(d,i){return '<div class="adm-dia"><h4>'+e(d[0])+'</h4>'+d[1].map(function(it,j){return '<div class="adm-it"><input data-i="'+i+'" data-j="'+j+'" data-k="0" value="'+e(it[0])+'" placeholder="19h"><input data-i="'+i+'" data-j="'+j+'" data-k="1" value="'+e(it[1])+'" placeholder="Atividade"><button class="x" data-i="'+i+'" data-j="'+j+'" aria-label="Tirar">×</button><input class="det" data-i="'+i+'" data-j="'+j+'" data-k="2" value="'+e(it[2]||'')+'" placeholder="Detalhe"></div>'}).join('')+'<button class="link-termo" data-add="'+i+'" style="margin-top:6px">+ Atividade</button></div>'}).join('')+
      '<div class="cs-bar" style="display:flex;gap:8px;margin-top:12px"><button class="bt-p" id="agS">Salvar agenda</button>'+(C.agenda?'<button class="bt-s" id="agV">Voltar à original</button>':'')+'</div>';
      c.querySelectorAll('input[data-k]').forEach(function(x){x.oninput=function(){dias[x.dataset.i][1][x.dataset.j][x.dataset.k]=x.value}});
      c.querySelectorAll('.x').forEach(function(x){x.onclick=function(){dias[x.dataset.i][1].splice(+x.dataset.j,1);des()}});
      c.querySelectorAll('[data-add]').forEach(function(x){x.onclick=function(){dias[x.dataset.add][1].push(['','','']);des()}});
      $('agS').onclick=function(){dias.forEach(function(d){d[1]=d[1].filter(function(it){return norm(it[1])}).sort(function(a,b){return parseInt(a[0])-parseInt(b[0])})});gravar('agenda',{dias:dias}).then(function(ok){if(ok){listas();toast('Agenda salva');fecharSheet()}})};
      if($('agV'))$('agV').onclick=function(){apagar('agenda').then(function(){toast('Agenda original de volta. Feche e abra o app.');fecharSheet()})};
    }
    des();abrirSheet('sh-adm-ag');
  }

  // ---------- pregações novas ----------
  function pregEd(){
    var s=sheet('sh-adm-pr','Pregações'),c=s.querySelector('.cs-corpo'),novas=(C.pregacoes&&C.pregacoes.novas)||[];
    function des(){c.innerHTML='<button class="bt-p" id="prGrav" style="width:100%;min-height:46px">● Gravar ou enviar áudio de pregação</button><p class="ld-obs" style="margin-top:12px">Ou acrescente só o vídeo, quando ele sair no YouTube. Ele entra no topo da lista da série em Ouvir.</p>'+
      '<div class="ld-form"><div class="cad-2"><div class="grupo"><label for="prN">Nº</label><input class="campo" id="prN" inputmode="numeric" value="'+((window.SERVO&&SERVO[0]&&SERVO[0][0]+1)||'')+'"></div><div class="grupo"><label for="prD">Duração</label><input class="campo" id="prD" placeholder="1h05"></div></div>'+
      '<div class="grupo"><label for="prT">Título</label><input class="campo" id="prT"></div><div class="grupo"><label for="prR">Texto bíblico</label><input class="campo" id="prR" placeholder="1Tm 3.1-7"></div>'+
      '<div class="grupo"><label for="prY">Link do YouTube</label><input class="campo" id="prY" placeholder="https://youtu.be/…"></div><button class="bt-p" id="prAdd" style="width:100%">Acrescentar</button></div>'+
      (novas.length?'<h3 class="ld-h">Acrescentadas por aqui</h3>'+novas.map(function(m,i){return '<div class="adm-mud"><span>'+m[0]+' · '+e(m[1])+'</span><button data-i="'+i+'">Tirar</button></div>'}).join(''):'');
      $('prGrav').onclick=function(){fecharSheet();setTimeout(function(){if(window.IPT_LANCAR)IPT_LANCAR()},380)};
      $('prAdd').onclick=function(){var y=$('prY').value.trim(),id=(/(?:v=|youtu\.be\/|shorts\/|live\/)([\w-]{11})/.exec(y)||[])[1]||(/^[\w-]{11}$/.test(y)?y:null);
        if(!$('prT').value.trim()||!id){toast('Preencha o título e o link do YouTube');return}
        var m=[parseInt($('prN').value,10)||'',$('prT').value.trim(),$('prR').value.trim(),$('prD').value.trim(),id];novas.unshift(m);
        gravar('pregacoes',{novas:novas}).then(function(ok){if(ok){if(!SERVO.some(function(x){return x[4]===id}))SERVO.unshift(m);listarServo();toast('Pregação acrescentada');des()}})};
      c.querySelectorAll('.adm-mud button').forEach(function(b){b.onclick=function(){var m=novas.splice(+b.dataset.i,1)[0];gravar('pregacoes',{novas:novas}).then(function(){var k=SERVO.indexOf(SERVO.filter(function(x){return x[4]===m[4]})[0]);if(k>=0)SERVO.splice(k,1);listarServo();des()})}});
    }
    des();abrirSheet('sh-adm-pr');
  }

  // ---------- player ----------
  function idVideo(u){u=String(u||'').trim();var m=/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/.exec(u);return m?m[1]:(/^[\w-]{11}$/.test(u)?u:null)}
  function playerEd(){
    var s=sheet('sh-adm-pl','Player e músicas'),c=s.querySelector('.cs-corpo'),pc=C.podcast||{},mu=C.musicas||{},fx=(mu.faixas||[]).slice();
    c.innerHTML='<div class="ld-form"><div class="grupo"><label>Músicas do player</label><p class="ld-obs">Cole o link de cada música do YouTube (do app ou do navegador) e escreva o nome. Elas tocam nesta ordem.</p><div id="plFx"></div>'+
      '<button class="bt-s" id="plAdd" style="width:100%;margin-top:8px">+ Adicionar música</button></div>'+
      '<div class="grupo"><label for="plRss">Link RSS do podcast (Spotify for Creators)</label><input class="campo" id="plRss" value="'+e(pc.rss||'')+'" placeholder="https://anchor.fm/s/…/podcast/rss"></div>'+
      '<p class="ld-obs">No Spotify for Creators: Configurações › Disponibilidade › Feed RSS. Cada episódio novo aparece sozinho no app.</p>'+
      '<button class="bt-p" id="plS" style="width:100%">Salvar</button></div>';
    function linha(f,i){return '<div class="pl-fx" data-i="'+i+'" style="display:grid;grid-template-columns:1fr auto;gap:6px;margin-top:8px;padding:10px;border-radius:14px;background:var(--ipt-cartao,#fff)">'+
      '<input class="campo pl-t" placeholder="Nome da música · artista" value="'+e(f.t||'')+'"><button class="bt-s pl-x" aria-label="Remover música" style="min-width:44px">✕</button>'+
      '<input class="campo pl-v" style="grid-column:1/3" placeholder="https://youtu.be/…" value="'+e(f.v?'https://youtu.be/'+f.v:'')+'"></div>'}
    function ler(){fx=[].map.call(c.querySelectorAll('.pl-fx'),function(r){return{t:r.querySelector('.pl-t').value.trim(),u:r.querySelector('.pl-v').value.trim()}})}
    function desenhar(){$('plFx').innerHTML=fx.length?fx.map(linha).join(''):'<p class="ld-obs">Nenhuma música ainda.</p>';
      [].forEach.call(c.querySelectorAll('.pl-x'),function(b){b.onclick=function(){ler();fx.splice(+b.parentNode.dataset.i,1);desenhar()}})}
    desenhar();
    $('plAdd').onclick=function(){ler();fx.push({t:'',v:''});desenhar();var r=c.querySelectorAll('.pl-t');r[r.length-1].focus()};
    $('plS').onclick=function(){ler();var out=[],ruim=0;fx.forEach(function(f){if(!f.u&&!f.t)return;var v=idVideo(f.u)||f.v;if(!v){ruim++;return}out.push({v:v,t:f.t||'Música'})});
      if(ruim){toast(ruim===1?'Um dos links não é de vídeo do YouTube':'Há '+ruim+' links que não são de vídeo do YouTube');return}
      var r=$('plRss').value.trim(),m={faixas:out};if(mu.playlist)m.playlist=mu.playlist;
      Promise.all([gravar('podcast',{rss:r}),gravar('musicas',m)]).then(function(ok){if(ok.every(Boolean)){toast('Player salvo');fecharSheet();C.musicas=m;if(window.IPT_PLAYER){IPT_PLAYER.carregar();IPT_PLAYER.recriar&&IPT_PLAYER.recriar()}}})};
    abrirSheet('sh-adm-pl');
  }

  window.IPT_ADM_SERVIR=function(pre){if(!pode('oficinas')){toast('Sua função não abre oficinas');return}servirEd(pre)};

  // ---------- aviso manual ----------
  css.textContent+='.adm-menu{gap:0!important}.adm-g2{background:#fff;border-radius:18px;box-shadow:var(--sombra);overflow:hidden}.adm-g2[hidden]{display:none}'+
    '.adm-g2 button{box-shadow:none!important;border-radius:0!important;background:none!important;padding:12px 14px!important;min-height:64px;gap:12px!important}.adm-g2 button+button{border-top:1px solid #EDF0EC}.adm-g2 button:active{background:#F3F6F2!important}'+
    '.adm-g2 button>span:last-child{flex:1;min-width:0}.adm-g2 button::after{content:"›";color:var(--v2);font-size:22px;margin-left:4px}.adm-g2 .ic{flex:0 0 38px!important;width:38px;height:38px!important}'+
    '.adm-g2 b{font-family:var(--t-marca);font-weight:500;font-size:16px;line-height:1.25}.adm-g2 small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:13px;margin-top:1px}'+
    '.adm-busca{display:flex;align-items:center;gap:8px;background:#fff;border-radius:14px;padding:0 14px;min-height:48px;margin:2px 0 4px;color:var(--t2);box-shadow:var(--sombra)}.adm-busca input{flex:1;border:0;background:none;font:inherit;font-size:16px;min-height:46px;outline:none;color:var(--v3)}'+
    '.adm-painel{display:flex!important;align-items:center;gap:10px;margin-top:22px;background:var(--v3)!important;color:#fff;border-radius:16px;padding:16px!important;width:100%;text-align:left}.adm-painel b{color:#fff!important;font-family:var(--t-marca);font-weight:500;font-size:16px}.adm-painel small{color:rgba(255,255,255,.75)!important}.adm-painel i{margin-left:auto;font-style:normal;font-size:24px}.adm-rev{margin:2px 0 12px!important;background:var(--v2)!important}.adm-painel b,.adm-painel small{display:block}';

  // atalhos para a Revisão da semana abrir os editores direto
  window.IPT_ADM_ABRIR=function(q){var f={vs:versSemana,cf:cultoEd,pr:pregEd,atv:atividadesEd,ag:agendaEd,av:avisoEd,sr:seriesEd}[q];if(f){fecharSheet();setTimeout(f,380)}};
  // ---------- culto em família: músicas da semana e roteiro dos dias ----------
  function cultoEd(){
    var s=sheet('sh-adm-cf','Culto em família'),c=s.querySelector('.cs-corpo');
    var seg=window.cdSegunda?cdSegunda():'',cf=C.culto_familia&&C.culto_familia.semana===seg?C.culto_familia:{dias:{}},hoje=new Date().getDay();
    var CM=window.CD_MUS&&window.cdSemana?(CD_MUS[cdSemana()]||['','']):['',''],L=window.CD_MUS_LINK||['',''];
    var DN=['','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
    function campo(r,k,v,ph,area){return '<div class="grupo" style="margin:8px 0 0"><label>'+r+'</label>'+(area?'<textarea class="msg" data-k="'+k+'" style="min-height:70px;width:100%" placeholder="'+e(ph)+'">'+e(v)+'</textarea>':'<input class="campo" data-k="'+k+'" value="'+e(v)+'" placeholder="'+e(ph)+'">')+'</div>'}
    var dias='';for(var d=1;d<=6;d++){var b=window.cdDadosBase?cdDadosBase(d):{},o=(cf.dias||{})[d]||{};
      dias+='<details class="adm-dia cf-dia" data-d="'+d+'"'+(d===(hoje||1)?' open':'')+'><summary><b>'+DN[d]+'</b> · '+e(o.ref||b.ref||'')+(d===hoje?' · hoje':'')+'</summary>'+
        campo('Convocação (texto na NAA)','conv',o.conv||'',b.conv||'',1)+campo('Referência da convocação','convRef',o.convRef||'',b.convRef||'')+campo('Confissão: versículo (opcional)','confVerso',o.confVerso||'',b.confVerso||'',1)+campo('Referência','confRef',o.confRef||'',b.confRef||'')+campo('Louvor: versículo (opcional)','louvVerso',o.louvVerso||'',b.louvVerso||'',1)+campo('Referência','louvRef',o.louvRef||'',b.louvRef||'')+campo('Leitura da edificação','ref',o.ref||'',b.ref||'')+campo('Frase do alto da página (opcional; troca a de fixação ou preparação)','faseTxt',o.faseTxt||'','',1)+campo('Texto maior para ler juntos (opcional; parágrafos separados por linha em branco, aparece no lugar da reflexão)','leitura',o.leitura||'','',1)+campo('Rótulo do dia no Início (opcional, ex.: Especial de Natal)','rotulo',o.rotulo||'','')+campo('Tema do dia (opcional)','tema',o.tema||'',b.tema||'')+campo('Reflexão: vendo Cristo no texto','ideia',o.ideia||'',b.ideia||'',1)+campo('Perguntas para os adultos (uma por linha)','adultos',o.adultos||o.adulto||'',b.adultos||b.adulto||'',1)+
        campo('Perguntas para as crianças (uma por linha)','criancas',o.criancas||o.crianca||'',b.criancas||b.crianca||'',1)+campo('Lições práticas (uma por linha)','licoes',o.licoes||'',b.licoes||'',1)+campo('Oração final: versículo (opcional)','oraVerso',o.oraVerso||'',b.oraVerso||'',1)+campo('Referência','oraRef',o.oraRef||'',b.oraRef||'')+campo('Pedido da oração final','oracao',o.oracao||'',b.oracao||'',1)+'</details>'}
    c.innerHTML='<div class="ld-form" style="padding:0;box-shadow:none;background:none">'+
      '<h3 class="ld-h" style="margin-top:0">Músicas da semana</h3><p class="ld-obs">Tocam na barra do passo Louvor e aparecem em Ouvir. Cole o link do YouTube.</p><div class="cf-dia">'+
      '<div class="grupo"><label for="cfMa">Seg a qua (último domingo)</label><input class="campo" id="cfMa" placeholder="Nome da música · cantor" value="'+e(CM[0]||'')+'"><input class="campo" id="cfLa" style="margin-top:6px" inputmode="url" placeholder="Link do YouTube" value="'+e(L[0]||'')+'"></div>'+
      '<div class="grupo"><label for="cfMb">Qui a sáb (próximo domingo)</label><input class="campo" id="cfMb" placeholder="Nome da música · cantor" value="'+e(CM[1]||'')+'"><input class="campo" id="cfLb" style="margin-top:6px" inputmode="url" placeholder="Link do YouTube" value="'+e(L[1]||'')+'"></div></div>'+
      '<h3 class="ld-h" style="margin-top:18px">Roteiro desta semana</h3><p class="ld-obs">Já vem preenchido com a série. Só escreva o que quiser trocar; campo vazio mantém o texto que aparece em cinza. Vale só para esta semana. Textos bíblicos na NAA.</p>'+dias+
      '<button class="bt-p" id="cfSalvar" style="margin-top:16px;width:100%">Salvar culto em família</button></div>';
    sb.from('musicas_semana').select('*').eq('semana',seg).maybeSingle().then(function(r){var m=r.data;if(!m)return;
      [['cfMa',m.fixacao],['cfLa',m.fixacao_link],['cfMb',m.preparacao],['cfLb',m.preparacao_link]].forEach(function(x){var f=$(x[0]);if(f&&!f.dataset.mexeu)f.value=x[1]||''})});
    ['cfMa','cfLa','cfMb','cfLb'].forEach(function(id){$(id).oninput=function(){this.dataset.mexeu=1}});
    $('cfSalvar').onclick=function(){
      var ma=$('cfMa').value.trim(),mb=$('cfMb').value.trim(),la=$('cfLa').value.trim(),lb=$('cfLb').value.trim();
      if((la&&!/^https?:\/\//.test(la))||(lb&&!/^https?:\/\//.test(lb))){toast('O link precisa começar com https://');return}
      var nd={};c.querySelectorAll('.cf-dia').forEach(function(x){var o={};x.querySelectorAll('[data-k]').forEach(function(f){var v=f.value.trim();if(v)o[f.dataset.k]=v});if(Object.keys(o).length)nd[x.dataset.d]=o});
      var bt=this;bt.disabled=true;bt.textContent='Salvando…';
      var pm=sb.from('musicas_semana').upsert({semana:seg,fixacao:ma||null,preparacao:mb||null,fixacao_link:la||null,preparacao_link:lb||null}).then(function(r){if(r.error){console.error(r.error);return false}return true},function(){return false});
      Promise.all([pm,gravar('culto_familia',Object.assign({semana:seg,dias:nd},cf.semana===seg&&cf.proxTxt?{proxTxt:cf.proxTxt}:{}))]).then(function(ok){bt.disabled=false;bt.textContent='Salvar culto em família';
        if(ok[0]){if(window.CD_MUS&&window.cdSemana)CD_MUS[cdSemana()]=[ma,mb];window.CD_MUS_LINK=[la,lb];
          var x=document.getElementById('ovMusFix');if(x)x.textContent=ma||'A definir';var y=document.getElementById('ovMusPrep');if(y)y.textContent=mb||'A definir';if(window.musLinks)musLinks()}
        else toast('As músicas não foram salvas. Confira a internet e tente de novo.',5000);
        if(ok[0]&&ok[1]){toast('Culto em família salvo');fecharSheet();if(window.montarCulto&&document.getElementById('cdCard')&&window.cdDia)try{montarCulto()}catch(x){}}});
    };
    abrirSheet('sh-adm-cf');
  }
  css.textContent+='.cf-dia{border:1px solid var(--linha,#E3EAE5);border-radius:14px;padding:10px 12px;margin:8px 0;background:#fff}.cf-dia summary{cursor:pointer;font-size:15px;list-style-position:inside}.cf-dia textarea::placeholder,.cf-dia input::placeholder{color:#8a978f}';

  // ---------- versículos da semana ----------
  var DIAS=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
  function versSemana(){
    var s=sheet('sh-adm-vs','Versículos da semana'),c=s.querySelector('.cs-corpo');
    var vs=(C.versiculos&&C.versiculos.dias)||[],hoje=new Date().getDay();
    var q=document.querySelector('#v-inicio .verso blockquote'),ci=document.querySelector('#v-inicio .verso cite');
    var vf=C.verso_fundo||{},t=window.IPT_TEMPORADA&&IPT_TEMPORADA.dados(),
      VF=[['auto','Automático'+(t?' ('+t.nome+')':''),t?t.verso[0][0]:''],['verde','Verde','']].concat(t?t.verso.map(function(x){return ['img:'+x[0],t.nome+': '+x[1],x[0]]}):[]),
      vfSel=(!vf.modo||vf.modo==='auto'||(vf.ate&&vf.ate<hojeIso()))?'auto':vf.modo==='img'?'img:'+vf.img:'verde';
    if(!VF.some(function(o){return o[0]===vfSel}))vfSel='auto';
    c.innerHTML='<div class="adm-dia"><h4>Fundo do cartão</h4><p class="ld-obs" style="margin:0">No automático, o app segue o calendário da IPB: Natal (20 a 26/12), Ano Novo (27/12 a 2/1), Semana de Oração (1ª semana de janeiro), Paixão e Páscoa, Mês da Família (maio), Mês de Missões (agosto) e Reforma Protestante (25 a 31/10). Fora dessas épocas fica o verde. Se escolher outro e marcar uma data, depois dela volta ao automático.</p>'+
      '<div class="vf-op">'+VF.map(function(o){return '<button type="button" data-vf="'+o[0]+'"'+(o[2]?' style="background-image:linear-gradient(transparent 40%,rgba(0,0,0,.55)),url('+o[2]+')"':'')+(o[0]===vfSel?' class="on"':'')+'>'+o[1]+'</button>'}).join('')+'</div>'+
      '<label class="ld-obs" style="display:block">Até que dia vale a sua escolha (opcional)</label><input class="campo" type="date" id="vfAte" style="width:100%" value="'+e(vf.ate||'')+'">'+
      '<button class="bt-s" id="vfS" style="width:100%;margin-top:8px">Salvar fundo</button></div>'+
      '<p class="ld-obs">Escreva o texto na NAA e a referência. O app mostra o do dia, e o compartilhamento usa o mesmo texto. Dia vazio mantém o versículo de sempre.</p>'+
      DIAS.map(function(d,i){var v=vs[i]||{};
        if(i===0){var pd=new Date();pd.setDate(pd.getDate()+((7-pd.getDay())%7));var vd=versoDomingo(pd)||{};
          return '<div class="adm-dia"><h4>Domingo'+(hoje===0?' · hoje':'')+'</h4><p class="ld-obs" style="margin:0">Todo domingo o app usa um dos versículos de adoração, em rodízio, e a notificação diz “Hoje é dia do Senhor, vamos juntos adorá-lo”. '+(hoje===0?'Hoje':'No próximo domingo')+': <b>'+e(vd.ref||'')+'</b> · “'+e(vd.texto||'')+'”</p></div>'}
        return '<div class="adm-dia"><h4>'+d+(i===hoje?' · hoje':'')+'</h4>'+
        '<textarea class="msg" data-vt="'+i+'" style="min-height:90px;width:100%" placeholder="'+(i===hoje&&q?e(q.textContent):'Texto do versículo')+'">'+e(v.texto||'')+'</textarea>'+
        '<input class="campo" data-vr="'+i+'" style="margin-top:6px;width:100%" placeholder="Referência (ex.: Romanos 11.36)" value="'+e(v.ref||'')+'"></div>'}).join('')+
      '<div class="cs-bar" style="position:sticky;bottom:0;background:var(--papel);padding:10px 0"><button class="bt-p" id="vsS" style="width:100%">Salvar a semana</button></div>';
    [].forEach.call(c.querySelectorAll('[data-vf]'),function(b){b.onclick=function(){vfSel=b.dataset.vf;[].forEach.call(c.querySelectorAll('[data-vf]'),function(x){x.classList.toggle('on',x===b)})}});
    $('vfS').onclick=function(){var v=vfSel==='auto'?{modo:'auto'}:vfSel==='verde'?{modo:'verde',ate:$('vfAte').value||''}:{modo:'img',img:vfSel.slice(4),ate:$('vfAte').value||''};
      gravar('verso_fundo',v).then(function(ok){if(ok){fundoVerso();toast('Fundo do versículo salvo')}})};
    $('vsS').onclick=function(){
      var dias=DIAS.map(function(d,i){if(i===0)return {texto:'',ref:''};return {texto:norm(c.querySelector('[data-vt="'+i+'"]').value),ref:norm(c.querySelector('[data-vr="'+i+'"]').value)}});
      var falta=dias.filter(function(x){return x.texto&&!x.ref}).length;if(falta){toast('Falta a referência em '+falta+' dia(s)');return}
      gravar('versiculos',{dias:dias}).then(function(ok){if(ok){versoDoDia();toast('Versículos da semana salvos');fecharSheet()}})};
    abrirSheet('sh-adm-vs');
  }
  // ---------- revisar todos os versículos do app ----------
  var ONDE={'v-inicio':'Início','v-obra':'Obra','v-quem':'Quem somos','v-ofertas':'Dízimos e ofertas','v-mural':'Mural','v-servir':'Servir','v-culto':'Culto em família','v-ouvir':'Ouvir','v-cad':'Cadastro'};
  var REF=/\b([1-3]\s?)?[A-ZÁÉÍÓÚ][a-zçãõáéêíóú]{0,10}\.?\s\d{1,3}[.:]\d{1,3}/;
  function revisarVersos(){
    var s=sheet('sh-adm-rv','Revisar versículos'),c=s.querySelector('.cs-corpo'),lista=[];
    document.querySelectorAll('body *').forEach(function(el){
      if(el.closest('.adm-ui')||/^(SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|OPTION|svg|path)$/i.test(el.tagName))return;
      var t=norm(textosDiretos(el).map(function(n){return n.nodeValue}).join(' '));if(!t)return;
      var aspas=/“/.test(t)&&t.length>=20,ref=REF.test(t)&&t.length<=32&&!/\d+\s?h\d*|\bmin\b|Preparação|Leitura/i.test(t);
      if(aspas||ref){if(el.closest('#v-inicio .verso'))return;lista.push(el)}
    });
    c.innerHTML='<p class="ld-obs">Aqui estão os textos bíblicos e as referências que aparecem no app. Corrija para a NAA e toque em Salvar no item. O versículo do dia fica em Versículos da semana.</p>'+
      (lista.length?lista.map(function(el,i){var esc0=escopo(el),t=norm(textosDiretos(el).map(function(n){return n.nodeValue}).join(' '));
        return '<div class="adm-dia"><h4 style="font-size:13px;color:var(--t2)">'+e(ONDE[esc0]||esc0)+'</h4><textarea class="msg" data-rv="'+i+'" style="width:100%;min-height:'+(t.length>70?110:52)+'px">'+e(t)+'</textarea>'+
          '<div style="display:flex;justify-content:flex-end;margin-top:6px"><button class="bt-s" data-rs="'+i+'" style="min-height:38px;padding:0 16px">Salvar</button></div></div>'}).join(''):'<p class="ld-vazio">Nenhum versículo encontrado.</p>');
    c.querySelectorAll('[data-rs]').forEach(function(b){b.onclick=function(){var el=lista[+b.dataset.rs],n=norm(c.querySelector('[data-rv="'+b.dataset.rs+'"]').value),k=chaveTexto(el);
      if(!k||!n){toast('Não dá para salvar este item');return}
      if(n===el.dataset.o){if(C[k])apagar(k).then(function(){porTexto(el,n);toast('Original de volta')});else toast('Nada mudou');return}
      gravar(k,{txt:n,orig:el.dataset.o,onde:escopo(el)}).then(function(ok){if(ok){porTexto(el,n);toast('Salvo para todos');b.textContent='Salvo'}})}});
    abrirSheet('sh-adm-rv');
  }
  function avisoEd(pre){
    var s=sheet('sh-adm-av',pre?'Editar e enviar de novo':'Enviar notificação'),c=s.querySelector('.cs-corpo');
    var vq=document.querySelector('#v-inicio .verso blockquote'),vc=document.querySelector('#v-inicio .verso cite');
    var verso=vq?'“'+norm(vq.textContent).replace(/^[“"]|[”"]$/g,'')+'”'+(vc?' '+norm(vc.textContent):''):'';
    var dom=new Date().getDay()===0;
    var MOD={
      recado:{n:'Recado',t:'',x:'',l:'./'},
      verso:{n:'Versículo do dia',t:dom?'Hoje é dia do Senhor':'Versículo do dia',x:(dom?'Vamos juntos adorá-lo! ':'')+verso,l:'./#inicio'},
      culto:{n:'Lembrete de culto',t:'Hoje tem culto às 18h30',x:'Venha adorar com a gente. Traga sua família!',l:'mapa'},
      mural:{n:'Aviso do Mural',t:'',x:'',l:'./#mural'}};
    c.innerHTML='<style>#sh-adm-av .nt-ch{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 14px}#sh-adm-av .nt-ch button{min-height:38px;padding:0 14px;border-radius:999px;background:#fff;color:var(--v3);font-weight:600;font-size:14px;box-shadow:inset 0 0 0 1px var(--linha,#E3EAE5)}#sh-adm-av .nt-ch button.on{background:var(--v3);color:#fff;box-shadow:none}'+
      '#sh-adm-av .nt-prev{display:flex;gap:10px;align-items:flex-start;background:rgba(255,255,255,.92);border-radius:18px;padding:12px 14px;box-shadow:0 6px 20px rgba(27,53,40,.14);margin:4px 0 16px}#sh-adm-av .nt-prev img{width:38px;height:38px;border-radius:9px;flex:none}#sh-adm-av .nt-prev b{display:block;font-size:15px;color:#111}#sh-adm-av .nt-prev p{margin:2px 0 0;font-size:14px;color:#333;line-height:1.35;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}#sh-adm-av .nt-prev small{display:flex;justify-content:space-between;font-size:12px;color:#777;margin-bottom:2px}'+
      '#sh-adm-av .nt-mur{display:flex;flex-direction:column;gap:6px;margin:-6px 0 14px}#sh-adm-av .nt-mur button{text-align:left;background:#fff;border-radius:12px;padding:10px 12px;font-size:14px;color:var(--v3);box-shadow:inset 0 0 0 1px var(--linha,#E3EAE5)}</style>'+
      '<div class="ld-form"><p class="ld-obs">Vai direto para o celular de quem ativou as notificações. Pregações, programações, oficinas e o versículo das 5h já avisam sozinhos.</p>'+
      '<p class="lbl" style="margin:0 0 8px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:600;color:var(--t2)">O que enviar</p><div class="nt-ch" id="ntMod">'+Object.keys(MOD).map(function(k){return '<button type="button" data-m="'+k+'"'+(k==='recado'?' class="on"':'')+'>'+MOD[k].n+'</button>'}).join('')+'</div>'+
      '<div class="nt-mur" id="ntMur" hidden></div>'+
      '<div class="grupo"><label for="avT">Título</label><input class="campo" id="avT" maxlength="80" placeholder="Ex.: Culto de Natal"></div>'+
      '<div class="grupo"><label for="avX">Texto</label><textarea class="msg" id="avX" maxlength="180" placeholder="Ex.: Dia 24, às 19h. Traga sua família!"></textarea></div>'+
      '<div class="grupo"><label for="avEnd">Endereço (opcional)</label><input class="campo" id="avEnd" maxlength="160" placeholder="Rua, número, bairro"><small style="display:block;margin-top:4px;font-size:12.5px;color:var(--t2)">Vai no texto da notificação e, ao tocar, abre o mapa.</small></div>'+
      '<div class="grupo"><label for="avL">Ao tocar, abre</label><select class="campo" id="avL"><option value="mapa">O mapa com o endereço</option><option value="./">Início</option><option value="./#inicio">Versículo do dia (Início)</option><option value="./#mural">Mural</option><option value="./#ouvir">Ouvir</option><option value="./#culto">Culto em família</option><option value="./#servir">Servir</option><option value="./#quem">Quem somos</option><option value="./#ofertas">Dízimos e ofertas</option><option value="./#obra">Reforma</option></select></div>'+
      '<p class="lbl" style="margin:0 0 8px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:600;color:var(--t2)">Para quem</p><div class="nt-ch" id="ntPara"><button type="button" data-p="todos" class="on">Todos que ativaram</button><button type="button" data-p="lid">Só a liderança</button></div>'+
      '<p class="lbl" style="margin:0 0 8px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:600;color:var(--t2)">Assim vai chegar</p><div class="nt-prev"><img src="assets/icon-192.png" alt=""><div style="flex:1;min-width:0"><small><span>IPT</span><span>agora</span></small><b id="ntPT"></b><p id="ntPX"></p></div></div>'+
      '<button class="bt-p" id="avS" style="width:100%">Enviar agora</button></div>';
    var para='todos';
    function corpo(){var x=$('avX').value.trim(),en=$('avEnd').value.trim();return (x+(en?(x?' ':'')+'Local: '+en+'.':'')).slice(0,180)}
    function prev(){$('ntPT').textContent=$('avT').value.trim()||'Título';$('ntPX').textContent=corpo();$('avS').textContent=para==='lid'?'Enviar para a liderança':'Enviar para todos'}
    function usar(k){var m=MOD[k];c.querySelectorAll('#ntMod button').forEach(function(b){b.classList.toggle('on',b.dataset.m===k)});
      $('avT').value=m.t;$('avX').value=(m.x||'').slice(0,180);if(k==='culto'){var ue='';try{ue=localStorage.getItem('ipt_ult_end')||''}catch(x){}if(ue&&!$('avEnd').value)$('avEnd').value=ue}$('avL').value=(m.l==='mapa'&&!$('avEnd').value)?'./#inicio':m.l;$('ntMur').hidden=k!=='mural';if(k==='mural')mural();prev()}
    function mural(){var box=$('ntMur');box.innerHTML='<p class="ld-obs" style="margin:0">Carregando os avisos…</p>';
      sb.from('avisos').select('*').eq('ativo',true).order('criado_em',{ascending:false}).limit(10).then(function(r){var l=r.data||[];
        if(!l.length){box.innerHTML='<p class="ld-obs" style="margin:0">Nenhum aviso no Mural agora.</p>';return}
        box.innerHTML='<p class="ld-obs" style="margin:0">Escolha o aviso:</p>'+l.map(function(a,i){return '<button type="button" data-a="'+i+'">'+e(a.titulo||'')+'</button>'}).join('');
        box.querySelectorAll('[data-a]').forEach(function(b){b.onclick=function(){var a=l[+b.dataset.a];$('avT').value=(a.titulo||'').slice(0,80);$('avX').value=(a.texto||'').replace(/\s+/g,' ').slice(0,180);prev()}})})}
    c.querySelectorAll('#ntMod button').forEach(function(b){b.onclick=function(){usar(b.dataset.m)}});
    c.querySelectorAll('#ntPara button').forEach(function(b){b.onclick=function(){para=b.dataset.p;c.querySelectorAll('#ntPara button').forEach(function(x){x.classList.toggle('on',x===b)});prev()}});
    $('avT').oninput=prev;$('avX').oninput=prev;var lMan=false;$('avL').onchange=function(){lMan=true};$('avEnd').oninput=function(){if(!lMan)$('avL').value=$('avEnd').value.trim()?'mapa':'./';prev()};$('avL').value='./';
    if(pre){$('avT').value=(pre.titulo||'').slice(0,80);$('avX').value=(pre.corpo||'').slice(0,180);
      if(pre.url&&!$('avL').querySelector('option[value="'+pre.url.replace(/"/g,'')+'"]')){var op=document.createElement('option');op.value=pre.url;op.textContent='O mesmo link da notificação anterior';$('avL').insertBefore(op,$('avL').firstChild)}
      if(pre.url){$('avL').value=pre.url;lMan=true}
      if(pre.para&&pre.para.length&&!pre.para.some(function(x){return /^u:/.test(x)})){para='lid';c.querySelectorAll('#ntPara button').forEach(function(x){x.classList.toggle('on',x.dataset.p==='lid')})}}
    prev();
    $('avS').onclick=function(){var t=$('avT').value.trim();if(t.length<3){toast('Escreva um título');return}
      if(!confirm('Enviar "'+t+'" '+(para==='lid'?'para a liderança':'para todos que ativaram as notificações')+'?'))return;
      var en=$('avEnd').value.trim(),url=$('avL').value;
      if(url==='mapa'){if(!en){toast('Escreva o endereço para abrir o mapa');$('avEnd').focus();return}url='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(en+', Maceió - AL')}
      if(en)try{localStorage.setItem('ipt_ult_end',en)}catch(z){}
      var reg={chave:'aviso:'+Date.now(),tipo:para==='lid'?'lideranca':'aviso',titulo:t,corpo:corpo()||null,url:url};
      if(para==='lid')reg.para=['pastor','presbitero','diacono','admin'];
      $('avS').disabled=true;
      sb.from('notificacoes').insert(reg).then(function(r){$('avS').disabled=false;if(r.error){console.error(r.error);toast('Não conseguimos enviar: '+(r.error.message||''));return}toast('Notificação enviada');fecharSheet();if(window.IPT_NOTIF_PAINEL)setTimeout(IPT_NOTIF_PAINEL.carregar,1500)})};
    abrirSheet('sh-adm-av');
  }
  window.IPT_ENVIAR_NOTIF=function(pre){if(!pode('enviar_aviso')){toast('Sua função não envia notificações');return}avisoEd(pre)};

  // ---------- oficinas e De Graça ----------
  var ICONES_OF=[['livro','Livro'],['musica','Música'],['pc','Computador'],['panela','Cozinha'],['mao','Trabalhos manuais'],['mic','Microfone'],['camera','Câmera'],['ferramenta','Ferramenta'],['coracao','Coração']];
  var ICONES_DG=[['cabelo','Corte de cabelo'],['dente','Dentista'],['lei','Jurídico'],['bazar','Bazar'],['kids','Crianças'],['coracao','Saúde'],['orar','Oração'],['ferramenta','Outros']];
  function servirEd(pre){
    var s=sheet('sh-adm-sv','Oficinas e De Graça'),c=s.querySelector('.cs-corpo');
    var OF=JSON.parse(JSON.stringify(((C.oficinas||{}).lista)||[])),D=JSON.parse(JSON.stringify(C.degraca||{}));D.sabados=D.sabados||[];D.estacoes=D.estacoes||[];D.horario=D.horario||'8h às 12h';
    var aba='of',avisos=[];
    if(pre&&pre.tipo==='oficina'){OF.push({id:'of'+Date.now().toString(36),ic:'livro',nome:pre.nome||'',quando:'',publico:'',vagas:10,resp:pre.resp||''})}
    if(pre&&pre.tipo==='degraca'){aba='dg';D.estacoes.push({tipo:'ferramenta',nome:pre.nome||'',vagas:10,resp:pre.resp||''})}
    function hoje(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
    function br(iso){return iso?iso.split('-').reverse().slice(0,2).join('/'):''}
    // aviso de mudança (cancelada, adiada, encerrada): fica no cartão e vai como notificação ao salvar
    function mudanca(alvo,cb){
      var box=document.createElement('div');box.className='sv-mud';box.style.cssText='background:var(--papel,#F4EFE6);border-radius:12px;padding:10px;margin-top:8px';
      box.innerHTML='<div class="grupo" style="margin:0"><label>O que mudou</label><select class="campo m-t">'+alvo.opcoes.map(function(o){return '<option value="'+o[0]+'">'+o[1]+'</option>'}).join('')+'</select></div>'+
        '<div class="grupo" style="margin:8px 0 0"><label class="m-dl">'+alvo.rotData+'</label><input type="date" class="campo m-d"></div>'+
        '<div class="grupo" style="margin:8px 0 0"><label>Recado (opcional)</label><input class="campo m-x" maxlength="120" placeholder="Ex.: Por causa da chuva"></div>'+
        '<div style="display:flex;gap:8px;margin-top:8px"><button class="bt-p m-ok" style="flex:1;min-height:42px">Confirmar</button><button class="bt-s m-no" style="flex:1;min-height:42px">Cancelar</button></div><p class="ld-obs" style="margin:6px 0 0">Quem ativou os avisos recebe a notificação quando você tocar em Salvar.</p>';
      box.querySelector('.m-no').onclick=function(){box.remove()};
      box.querySelector('.m-ok').onclick=function(){var t=box.querySelector('.m-t').value,d=box.querySelector('.m-d').value,x=box.querySelector('.m-x').value.trim();
        if(alvo.precisaData(t)&&!d){toast('Escolha a data');return}cb(t,d,x)};
      return box;
    }
    function sel(op,v,cl){return '<select class="campo '+cl+'">'+op.map(function(o){return '<option value="'+o[0]+'"'+(o[0]===v?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select>'}
    function ler(){
      [].forEach.call(c.querySelectorAll('.sv-of'),function(r){var o=OF[+r.dataset.i];o.nome=r.querySelector('.o-n').value.trim();o.quando=r.querySelector('.o-q').value.trim();o.publico=r.querySelector('.o-p').value.trim();o.vagas=Math.max(0,parseInt(r.querySelector('.o-v').value,10)||0);o.ic=r.querySelector('.o-i').value;o.infantil=r.querySelector('.o-c').checked});
      var sb_=c.querySelectorAll('.sv-sab');if(sb_.length||aba==='dg'){D.sabados=[].map.call(sb_,function(x){return x.value}).filter(Boolean);var h=$('svHor');if(h)D.horario=h.value.trim()||'8h às 12h'}
      [].forEach.call(c.querySelectorAll('.sv-es'),function(r){var x=D.estacoes[+r.dataset.i];x.nome=r.querySelector('.e-n').value.trim();x.tipo=r.querySelector('.e-i').value;var m=r.querySelector('.e-m').value;x.livre=m==='livre';x.aviso=m==='criancas';x.vagas=m==='agendar'?Math.max(0,parseInt(r.querySelector('.e-v').value,10)||0):undefined;x.txt=m==='livre'?(r.querySelector('.e-t').value.trim()||'Aberto a todos, sem agendar'):undefined})}
    function desenhar(){
      var h='<div class="cs-sub" style="display:flex;gap:6px;background:#E9E3D6;border-radius:14px;padding:4px;margin-bottom:12px"><button data-a="of" style="flex:1;min-height:42px;border-radius:10px;font-weight:600'+(aba==='of'?';background:#fff':'')+'">Oficinas</button><button data-a="dg" style="flex:1;min-height:42px;border-radius:10px;font-weight:600'+(aba==='dg'?';background:#fff':'')+'">De Graça</button></div>';
      if(aba==='of'){
        h+='<p class="ld-obs">Cada oficina cadastrada aparece em Servir › Oficinas, com inscrição. Zero vagas mostra "vagas esgotadas".</p>'+
          (OF.map(function(o,i){return '<div class="sv-of" data-i="'+i+'" style="background:#fff;border-radius:16px;padding:12px;margin-top:10px;box-shadow:var(--sombra)">'+
            '<div class="grupo" style="margin:0"><label>Nome</label><input class="campo o-n" value="'+e(o.nome||'')+'" placeholder="Ex.: Reforço escolar"></div>'+
            '<div class="grupo" style="margin:8px 0 0"><label>Dias e horário</label><input class="campo o-q" value="'+e(o.quando||'')+'" placeholder="Ex.: Seg e qua · 15h às 16h30"></div>'+
            '<div class="grupo" style="margin:8px 0 0"><label>Para quem</label><input class="campo o-p" value="'+e(o.publico||'')+'" placeholder="Ex.: Crianças de 6 a 12 anos"></div>'+
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px"><div class="grupo" style="margin:0"><label>Vagas</label><input class="campo o-v" type="number" min="0" value="'+(o.vagas==null?10:o.vagas)+'"></div><div class="grupo" style="margin:0"><label>Ícone</label>'+sel(ICONES_OF,o.ic,'o-i')+'</div></div>'+
            '<label style="display:flex;gap:8px;align-items:center;margin-top:8px;font-size:14px"><input type="checkbox" class="o-c"'+(o.infantil?' checked':'')+'> Inscrição de criança (pede responsável e ano escolar)</label>'+
            (o.resp?'<p class="ld-obs" style="margin:8px 0 0">Conduzida por <b>'+e(o.resp)+'</b> (só a liderança vê)</p>':'')+
            (o.aviso&&o.aviso.data>=hoje()?'<p class="ld-obs" style="margin:8px 0 0;color:var(--tijolo,#B5653F)"><b>Aviso no app:</b> '+e(o.aviso.texto)+'</p>':'')+
            '<div style="display:flex;gap:8px;margin-top:8px"><button class="bt-s o-m" style="flex:1;min-height:40px;font-size:13px">Avisar mudança</button><button class="bt-s o-x" style="flex:1;min-height:40px;font-size:13px">Tirar esta oficina</button></div></div>'}).join('')||'<p class="ld-vazio">Nenhuma oficina aberta.</p>')+
          '<button class="bt-s" id="svAddOf" style="width:100%;margin-top:10px">+ Nova oficina</button>';
      }else{
        h+='<p class="ld-obs">Marque os sábados do semestre. O app mostra sempre o próximo e libera o agendamento dos atendimentos abaixo.</p>'+
          '<div class="grupo"><label for="svHor">Horário</label><input class="campo" id="svHor" value="'+e(D.horario)+'"></div>'+
          '<label style="display:block;font-weight:700;margin-top:6px">Sábados</label>'+
          (D.sabados.map(function(x,i){return '<div class="sv-sabl" data-i="'+i+'"><div style="display:flex;gap:8px;margin-top:6px"><input type="date" class="campo sv-sab" value="'+e(x)+'" style="flex:1">'+(x&&x>=hoje()?'<button class="bt-s sv-sm" data-i="'+i+'" style="min-height:44px;padding:0 10px;font-size:13px">Mudança</button>':'')+'<button class="bt-s sv-sx" data-i="'+i+'" aria-label="Tirar sábado" style="min-width:44px">✕</button></div></div>'}).join('')||'<p class="ld-vazio">Nenhum sábado marcado.</p>')+
          (D.aviso&&D.aviso.ate>=hoje()?'<p class="ld-obs" style="color:var(--tijolo,#B5653F)"><b>Aviso no app:</b> '+e(D.aviso.texto)+' <button class="link-termo" id="svTiraAv">tirar</button></p>':'')+
          '<button class="bt-s" id="svAddSab" style="width:100%;margin-top:8px">+ Sábado</button>'+
          '<label style="display:block;font-weight:700;margin-top:16px">Atendimentos do dia</label>'+
          (D.estacoes.map(function(x,i){var m=x.livre?'livre':x.aviso?'criancas':'agendar';return '<div class="sv-es" data-i="'+i+'" style="background:#fff;border-radius:16px;padding:12px;margin-top:8px;box-shadow:var(--sombra)">'+
            '<div class="grupo" style="margin:0"><label>Nome</label><input class="campo e-n" value="'+e(x.nome||'')+'" placeholder="Ex.: Corte de cabelo"></div>'+
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px"><div class="grupo" style="margin:0"><label>Ícone</label>'+sel(ICONES_DG,x.tipo||x.id,'e-i')+'</div><div class="grupo" style="margin:0"><label>Como funciona</label>'+sel([['agendar','Com horário'],['livre','Livre, sem agendar'],['criancas','Crianças (avisar que vão)']],m,'e-m')+'</div></div>'+
            '<div style="display:grid;grid-template-columns:1fr 2fr;gap:8px;margin-top:8px"><div class="grupo" style="margin:0"><label>Vagas</label><input class="campo e-v" type="number" min="0" value="'+(x.vagas==null?10:x.vagas)+'"></div><div class="grupo" style="margin:0"><label>Recado (livre)</label><input class="campo e-t" value="'+e(x.txt||'')+'" placeholder="Aberto a todos"></div></div>'+
            '<button class="bt-s e-x" style="width:100%;margin-top:8px;min-height:40px;font-size:13px">Tirar este atendimento</button></div>'}).join('')||'<p class="ld-vazio">Nenhum atendimento cadastrado.</p>')+
          '<button class="bt-s" id="svAddEs" style="width:100%;margin-top:8px">+ Atendimento</button>';
      }
      h+='<button class="bt-p" id="svS" style="width:100%;margin-top:14px">Salvar</button>';
      c.innerHTML='<div class="ld-form">'+h+'</div>';
      c.querySelectorAll('.cs-sub button').forEach(function(b){b.onclick=function(){ler();aba=b.dataset.a;desenhar()}});
      c.querySelectorAll('.o-x').forEach(function(b){b.onclick=function(){ler();OF.splice(+b.closest('.sv-of').dataset.i,1);desenhar()}});
      c.querySelectorAll('.e-x').forEach(function(b){b.onclick=function(){ler();D.estacoes.splice(+b.closest('.sv-es').dataset.i,1);desenhar()}});
      c.querySelectorAll('.sv-sx').forEach(function(b){b.onclick=function(){ler();D.sabados.splice(+b.dataset.i,1);desenhar()}});
      c.querySelectorAll('.o-m').forEach(function(b){b.onclick=function(){var r=b.closest('.sv-of');if(r.querySelector('.sv-mud'))return;ler();var o=OF[+r.dataset.i];
        r.appendChild(mudanca({opcoes:[['sem','Não haverá numa data'],['adiada','Adiada para outra data'],['fim','Encerrada']],rotData:'Data',precisaData:function(t){return t!=='fim'}},function(t,d,x){
          var txt=t==='sem'?'Não haverá '+o.nome+' em '+br(d)+'.':t==='adiada'?o.nome+' foi adiada para '+br(d)+'.':o.nome+' foi encerrada.';if(x)txt+=' '+x;
          avisos.push({titulo:t==='fim'?'Oficina encerrada':'Mudança na oficina',corpo:txt,url:'./#servir'});
          if(t==='fim')OF.splice(+r.dataset.i,1);else o.aviso={texto:txt,data:d};desenhar();toast('Aviso pronto. Toque em Salvar para enviar.')}))}});
      c.querySelectorAll('.sv-sm').forEach(function(b){b.onclick=function(){var r=b.closest('.sv-sabl');if(r.querySelector('.sv-mud'))return;ler();var i=+b.dataset.i,dia=D.sabados[i];
        r.appendChild(mudanca({opcoes:[['cancelado','Cancelado'],['adiado','Adiado para outra data']],rotData:'Nova data (se adiado)',precisaData:function(t){return t==='adiado'}},function(t,d,x){
          var txt=t==='cancelado'?'O De Graça de '+br(dia)+' foi cancelado.':'O De Graça de '+br(dia)+' foi adiado para '+br(d)+'.';if(x)txt+=' '+x;
          avisos.push({titulo:'Mudança no De Graça',corpo:txt,url:'./#servir'});
          if(t==='cancelado')D.sabados.splice(i,1);else D.sabados[i]=d;D.aviso={texto:txt,ate:t==='adiado'?d:dia};desenhar();toast('Aviso pronto. Toque em Salvar para enviar.')}))}});
      if($('svTiraAv'))$('svTiraAv').onclick=function(){ler();delete D.aviso;desenhar()};
      if($('svAddOf'))$('svAddOf').onclick=function(){ler();OF.push({id:'of'+Date.now().toString(36),ic:'livro',nome:'',quando:'',publico:'',vagas:10});desenhar()};
      if($('svAddSab'))$('svAddSab').onclick=function(){ler();D.sabados.push('');desenhar()};
      if($('svAddEs'))$('svAddEs').onclick=function(){ler();D.estacoes.push({tipo:'cabelo',nome:'',vagas:10});desenhar()};
      $('svS').onclick=function(){ler();
        if(OF.some(function(o){return !o.nome})){toast('Dê um nome a cada oficina');return}
        if(D.estacoes.some(function(x){return !x.nome})){toast('Dê um nome a cada atendimento');return}
        var usados={};D.estacoes.forEach(function(x){var k=x.tipo||'ferramenta',id=k,n=2;while(usados[id])id=k+(n++);usados[id]=1;x.id=id});
        D.sabados=D.sabados.filter(Boolean).sort();
        Promise.all([gravar('oficinas',{lista:OF}),gravar('degraca',D)]).then(function(ok){if(!ok.every(Boolean))return;
          var t=Date.now();avisos.forEach(function(a,k){sb.from('notificacoes').insert({chave:'aviso:'+t+':'+k,tipo:'aviso',titulo:a.titulo,corpo:a.corpo,url:a.url}).then(function(r){if(r.error)console.error(r.error)})});
          if(pre&&pre.servirId)sb.from('servir').update({status:'servindo'}).eq('id',pre.servirId).then(function(){});
          toast(avisos.length?'Salvo e aviso enviado':'Salvo');avisos=[];fecharSheet();if(window.IPT_SERVIR)IPT_SERVIR.montar()})};
    }
    desenhar();abrirSheet('sh-adm-sv');
  }

  // ---------- atividades das crianças ----------
  var FAIXAS=[{k:'a',rotulo:'Crianças de 2 a 5 anos'},{k:'b',rotulo:'Crianças de 6 a 11 anos'}];
  var MOMENTOS=[['culto','Culto'],['ebd','EBD'],['familia','Culto em família'],['outro','Outro']];
  // capa (foto da 1ª página) de um PDF, para a Biblioteca: usa o pdf.js só quando precisa
  function capaPdf(f){return new Promise(function(ok,nao){
    function vai(){var fr=new FileReader();fr.onload=function(){pdfjsLib.getDocument({data:new Uint8Array(fr.result)}).promise.then(function(d){return d.getPage(1)}).then(function(pg){
      var v0=pg.getViewport({scale:1}),sc=700/v0.width,vp=pg.getViewport({scale:sc}),cv=document.createElement('canvas');cv.width=vp.width;cv.height=vp.height;
      var cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height);
      return pg.render({canvasContext:cx,viewport:vp}).promise.then(function(){cv.toBlob(function(b){b?ok(b):nao()},'image/jpeg',.8)})}).catch(nao)};fr.onerror=nao;fr.readAsArrayBuffer(f)}
    if(window.pdfjsLib)return vai();
    var sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    sc.onload=function(){pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';vai()};sc.onerror=nao;document.head.appendChild(sc)})}
  function atividadesEd(){
    var s=sheet('sh-adm-atv','Atividades das crianças'),c=s.querySelector('.cs-corpo');
    var L=JSON.parse(JSON.stringify(((C.atividades||{}).lista)||[]));
    function hojeIso(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
    function ler(){[].forEach.call(c.querySelectorAll('.atv-w'),function(r){var x=L[+r.dataset.i];x.domingo=r.querySelector('.aw-d').value;x.momento=r.querySelector('.aw-m').value;x.ref=r.querySelector('.aw-r').value.trim();x.titulo=r.querySelector('.aw-t').value.trim();x.pais=r.querySelector('.aw-p').value.trim()})}
    function arq(x,f){return (x.arquivos||[]).filter(function(a){return a.k===f.k})[0]}
    function desenhar(){
      L.sort(function(a,b){return (a.domingo||'')<(b.domingo||'')?-1:1});
      var h='<p class="ld-obs">Para imprimir e distribuir na igreja. Também fica na Biblioteca › Crianças, com a foto, a data e o texto, para quem quiser baixar. Envie PDF ou imagem (até 10 MB) para cada faixa.</p>';
      h+=L.map(function(x,i){var pas=x.domingo&&x.domingo<hojeIso();return '<div class="atv-w" data-i="'+i+'" style="background:#fff;border-radius:16px;padding:12px;margin-top:10px;box-shadow:var(--sombra)'+(pas?';opacity:.6':'')+'">'+
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div class="grupo" style="margin:0"><label>Data</label><input type="date" class="campo aw-d" value="'+e(x.domingo||'')+'"></div><div class="grupo" style="margin:0"><label>Momento</label><select class="campo aw-m">'+MOMENTOS.map(function(m){return '<option value="'+m[0]+'"'+((x.momento||'culto')===m[0]?' selected':'')+'>'+m[1]+'</option>'}).join('')+'</select></div></div><div class="grupo" style="margin:8px 0 0"><label>Texto bíblico</label><input class="campo aw-r" value="'+e(x.ref||'')+'" placeholder="1 Timóteo 5.17-19"></div>'+
        '<div class="grupo" style="margin:8px 0 0"><label>Título</label><input class="campo aw-t" value="'+e(x.titulo||'')+'" placeholder="Ex.: Jesus cuida da sua igreja"></div>'+
        '<div class="grupo" style="margin:8px 0 0"><label>Recado para os pais (opcional)</label><textarea class="msg aw-p" style="min-height:60px">'+e(x.pais||'')+'</textarea></div>'+
        FAIXAS.map(function(f){var a=arq(x,f);return '<div style="display:flex;align-items:center;gap:8px;margin-top:8px;background:var(--papel,#F4EFE6);border-radius:12px;padding:8px 10px"><span style="flex:1;font-size:14px"><b style="display:block;color:var(--v3)">'+f.rotulo+'</b><small style="color:var(--t2)">'+(a?'<a href="'+e(a.url)+'" target="_blank" rel="noopener">Arquivo enviado · abrir</a>':'Nenhum arquivo')+'</small></span>'+
          '<label class="bt-s" style="cursor:pointer;min-height:40px;padding:0 12px;font-size:13px">'+(a?'Trocar':'Enviar')+'<input type="file" accept="application/pdf,image/jpeg,image/png" hidden class="aw-f" data-k="'+f.k+'"></label>'+(a?'<button class="bt-s aw-x" data-k="'+f.k+'" style="min-height:40px;padding:0 10px;font-size:13px" aria-label="Tirar arquivo">✕</button>':'')+'</div>'}).join('')+
        '<button class="bt-s aw-del" style="width:100%;margin-top:8px;min-height:40px;font-size:13px">Apagar esta semana</button></div>'}).join('')||'<p class="ld-vazio">Nenhuma semana cadastrada.</p>';
      h+='<button class="bt-s" id="awAdd" style="width:100%;margin-top:10px">+ Nova semana</button>';
      if(window.CD_PER&&window.CD_INICIO)h+='<button class="bt-s" id="awSerie" style="width:100%;margin-top:8px">Criar as semanas até o fim de 1 Timóteo</button>';
      h+='<button class="bt-p" id="awS" style="width:100%;margin-top:14px">Salvar</button>';
      c.innerHTML='<div class="ld-form">'+h+'</div>';
      [].forEach.call(c.querySelectorAll('.atv-w'),function(r){var i=+r.dataset.i,x=L[i];
        r.querySelector('.aw-del').onclick=function(){ler();if(!confirm('Apagar a semana de '+(x.domingo||'?')+'?'))return;L.splice(i,1);desenhar()};
        r.querySelectorAll('.aw-x').forEach(function(b){b.onclick=function(){ler();x.arquivos=(x.arquivos||[]).filter(function(a){return a.k!==b.dataset.k});desenhar()}});
        r.querySelectorAll('.aw-f').forEach(function(inp){inp.onchange=function(){var f=this.files[0];if(!f)return;ler();if(f.size>10*1024*1024){toast('O arquivo passa de 10 MB');return}
          var fx=FAIXAS.filter(function(z){return z.k===inp.dataset.k})[0],ext=f.type==='application/pdf'?'pdf':f.type==='image/png'?'png':'jpg';
          var cam='atividades/'+(x.domingo||'sem-data')+'-'+(fx.k==='a'?'2a5':'6a11')+'-'+Date.now().toString(36)+'.'+ext;toast('Enviando…');
          sb.storage.from('site').upload(cam,f,{contentType:f.type,upsert:true}).then(function(rr){if(rr.error)throw rr.error;var u=sb.storage.from('site').getPublicUrl(cam).data.publicUrl;
            var novo={k:fx.k,rotulo:fx.rotulo,sub:ext==='pdf'?'PDF para imprimir':'Imagem',url:u,capa:ext==='pdf'?null:u};
            x.arquivos=(x.arquivos||[]).filter(function(a){return a.k!==fx.k});x.arquivos.push(novo);
            x.arquivos.sort(function(a,b){return a.k<b.k?-1:1});desenhar();
            if(ext!=='pdf'){toast('Arquivo enviado. Toque em Salvar.');return}
            toast('Arquivo enviado. Preparando a foto da capa…');
            capaPdf(f).then(function(bl){var cc=cam.replace(/\.pdf$/,'-capa.jpg');return sb.storage.from('site').upload(cc,bl,{contentType:'image/jpeg',upsert:true}).then(function(r2){if(r2.error)throw r2.error;novo.capa=sb.storage.from('site').getPublicUrl(cc).data.publicUrl;toast('Pronto. Toque em Salvar.')})})
              .catch(function(){toast('Arquivo enviado (sem foto da capa). Toque em Salvar.')})}).catch(function(er){console.error(er);toast('Não deu para enviar o arquivo')})}});
      });
      $('awAdd').onclick=function(){ler();L.push({domingo:'',momento:'culto',ref:'',titulo:'',pais:'',arquivos:[]});desenhar()};
      if($('awSerie'))$('awSerie').onclick=function(){ler();var h0=hojeIso(),n=0;
        CD_PER.forEach(function(p,k){var d=new Date(CD_INICIO.getTime()+(7*k-1)*864e5);var iso=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);
          if(iso<h0||L.some(function(x){return x.domingo===iso}))return;L.push({domingo:iso,ref:p.ref.replace(/^1Tm /,'1 Timóteo '),titulo:'',pais:'',arquivos:[]});n++});
        desenhar();toast(n?n+' semanas criadas. Agora é só enviar os arquivos.':'As semanas já estão criadas')};
      $('awS').onclick=function(){ler();if(L.some(function(x){return !x.domingo})){toast('Escolha o domingo de cada semana');return}
        gravar('atividades',{lista:L}).then(function(ok){if(ok){toast('Atividades salvas');fecharSheet();if(window.IPT_ATIVIDADES)IPT_ATIVIDADES.montar()}})};
    }
    desenhar();abrirSheet('sh-adm-atv');
  }

  // ---------- séries de pregações ----------
  function seriesEd(){
    var s=sheet('sh-adm-sr','Séries de pregações'),c=s.querySelector('.cs-corpo'),cs=C.series||{};
    var lista=JSON.parse(JSON.stringify(window.IPT_SERIES?IPT_SERIES():[])),atrib=JSON.parse(JSON.stringify(cs.atrib||{}));
    var eps=(window.IPT_PLAYER&&IPT_PLAYER.lista)||[];
    function ler(){[].forEach.call(c.querySelectorAll('.sr-it'),function(r){var x=lista[+r.dataset.i];x.nome=r.querySelector('.sr-n').value.trim();x.sub=r.querySelector('.sr-s').value.trim();var t=r.querySelector('.sr-t');if(t)x.termos=t.value.trim()});
      [].forEach.call(c.querySelectorAll('.sr-ep'),function(sel){var k=sel.dataset.k;if(sel.value)atrib[k]=sel.value;else delete atrib[k]})}
    function autoDe(x){var a=atrib[x.chave];delete atrib[x.chave];var tmp=C.series;C.series={lista:lista,atrib:atrib};var r=window.IPT_SERIE_DE?IPT_SERIE_DE(x):'avulsas';C.series=tmp;if(a)atrib[x.chave]=a;return r}
    function desenhar(){
      var h='<p class="ld-obs">Cada série vira uma pasta em Ouvir › Pregações. A pregação entra sozinha na série quando o título tem uma das palavras indicadas (ex.: "1 Timóteo" ou "Marcos"). O que não entrar em nenhuma vai para Avulsas.</p>';
      h+=lista.map(function(x,i){var fixa=x.id==='avulsas';return '<div class="sr-it" data-i="'+i+'" style="background:#fff;border-radius:16px;padding:10px;margin-top:10px;box-shadow:var(--sombra)">'+
        '<div style="display:flex;gap:10px;align-items:center"><label style="flex:0 0 96px;aspect-ratio:16/9;border-radius:10px;cursor:pointer;background:var(--v3) '+(x.capa?'url(\''+e(x.capa)+'\') center/cover':'url(assets/tulipa-branca.png) center/24px no-repeat')+'" title="Trocar capa"><input type="file" accept="image/*" hidden class="sr-f"></label>'+
        '<div style="flex:1;min-width:0"><input class="campo sr-n" value="'+e(x.nome)+'" placeholder="Nome da série"'+(fixa?' readonly':'')+'><input class="campo sr-s" style="margin-top:6px" value="'+e(x.sub||'')+'" placeholder="Subtítulo (ex.: Série em 1 Timóteo)"></div></div>'+
        (fixa?'':'<input class="campo sr-t" style="margin-top:6px" value="'+e(x.termos||'')+'" placeholder="Palavras no título, separadas por vírgula">')+
        '<div style="display:flex;gap:6px;margin-top:6px">'+(i>0?'<button class="bt-s sr-up" style="flex:1">↑ Subir</button>':'')+(x.capa?'<button class="bt-s sr-sc" style="flex:1">Tirar capa</button>':'')+(fixa?'':'<button class="bt-s sr-x" style="flex:1">Apagar série</button>')+'</div></div>'}).join('');
      h+='<button class="bt-s" id="srAdd" style="width:100%;margin-top:10px">+ Nova série</button>';
      if(eps.length){var op=function(v){return '<option value="">Automático</option>'+lista.map(function(x){return '<option value="'+e(x.id)+'"'+(v===x.id?' selected':'')+'>'+e(x.nome||'(sem nome)')+'</option>'}).join('')};
        h+='<h3 class="ld-h" style="margin-top:18px">Em qual série fica cada pregação</h3><p class="ld-obs">Deixe em Automático para seguir as palavras acima. Escolha uma série só para as exceções, como os domingos de manhã.</p>'+
        eps.map(function(x){var au=autoDe(x),nm=(lista.filter(function(l){return l.id===au})[0]||{}).nome||'Avulsas';return '<div style="margin-top:8px"><div style="font-size:13.5px;font-weight:600;color:var(--v3)">'+e(x.titulo)+'</div><select class="campo sr-ep" data-k="'+e(x.chave)+'" style="margin-top:4px">'+op(atrib[x.chave]||'').replace('>Automático<','>Automático ('+e(nm)+')<')+'</select></div>'}).join('')}
      h+='<button class="bt-p" id="srS" style="width:100%;margin-top:14px">Salvar</button>';
      c.innerHTML='<div class="ld-form">'+h+'</div>';
      [].forEach.call(c.querySelectorAll('.sr-it'),function(r){var i=+r.dataset.i;
        var up=r.querySelector('.sr-up');if(up)up.onclick=function(){ler();var t=lista[i];lista[i]=lista[i-1];lista[i-1]=t;desenhar()};
        var x=r.querySelector('.sr-x');if(x)x.onclick=function(){ler();if(!confirm('Apagar a série "'+(lista[i].nome||'')+'"? As pregações dela voltam para Automático.'))return;var id=lista[i].id;lista.splice(i,1);for(var k in atrib)if(atrib[k]===id)delete atrib[k];desenhar()};
        var sc=r.querySelector('.sr-sc');if(sc)sc.onclick=function(){ler();lista[i].capa='';desenhar()};
        r.querySelector('.sr-f').onchange=function(){var f=this.files[0];if(!f)return;ler();toast('Enviando capa…');reduzir(f).then(function(b){var cam='series/'+Date.now()+'.jpg';
          return sb.storage.from('site').upload(cam,b,{contentType:'image/jpeg',upsert:true}).then(function(rr){if(rr.error)throw rr.error;lista[i].capa=sb.storage.from('site').getPublicUrl(cam).data.publicUrl;desenhar();toast('Capa pronta. Toque em Salvar.')})}).catch(function(){toast('Não deu para enviar a capa')})};
      });
      $('srAdd').onclick=function(){ler();var av=lista.findIndex(function(x){return x.id==='avulsas'});lista.splice(av<0?lista.length:av,0,{id:'s'+Date.now().toString(36),nome:'',sub:'',capa:'',termos:''});desenhar();var ns=c.querySelectorAll('.sr-n');ns[Math.max(0,av<0?ns.length-1:av)].focus()};
      $('srS').onclick=function(){ler();if(lista.some(function(x){return !x.nome})){toast('Dê um nome a cada série');return}
        var v={lista:lista,atrib:atrib};gravar('series',v).then(function(ok){if(ok){toast('Séries salvas');fecharSheet();if(window.IPT_PLAYER_LISTA)IPT_PLAYER_LISTA()}})};
    }
    desenhar();abrirSheet('sh-adm-sr');
    if(!eps.length&&window.IPT_PLAYER)IPT_PLAYER.carregar().then(function(l){eps=l||[];if(s.classList.contains('on'))desenhar()});
  }

  // ---------- mudanças ----------
  function mudancas(){
    var s=sheet('sh-adm-mud','Mudanças feitas'),c=s.querySelector('.cs-corpo');
    sb.from('conteudo').select('chave,valor,atualizado_em').order('atualizado_em',{ascending:false}).then(function(r){var l=r.data||[];
      c.innerHTML=l.length?l.map(function(x){var v=x.valor||{},d=x.chave==='agenda'?'Agenda da semana':x.chave==='pregacoes'?'Pregações acrescentadas':v.txt!=null?'“'+v.txt+'” (antes: “'+(v.orig||'')+'”)':v.src?'Imagem trocada':v.href?'Link: '+v.href:x.chave;
        return '<div class="adm-mud"><span title="'+e(d)+'">'+e(d)+'</span><button data-k="'+e(x.chave)+'">Desfazer</button></div>'}).join(''):'<p class="ld-vazio">Nenhuma mudança ainda.</p>';
      c.querySelectorAll('.adm-mud button').forEach(function(b){b.onclick=function(){if(!confirm('Desfazer esta mudança para todos?'))return;apagar(b.dataset.k).then(function(){toast('Desfeito. Ao reabrir o app, volta o original.');mudancas()})}})});
    abrirSheet('sh-adm-mud');
  }
})();
