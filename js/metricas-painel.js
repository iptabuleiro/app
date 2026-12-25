/* Painel › Métricas de acesso (só admin): visão geral e o caminho de cada pessoa no app. */
(function(){
  var sb=window.IPT_DB;if(!sb)return;
  var $=function(id){return document.getElementById(id)};
  function e(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function admin(){return (window.IPT_TEM||function(){return false})('admin')}
  var NOMES={inicio:'Início',entrada:'Tela de entrada',servir:'Servir',obra:'Reforma',oracao:'Oração',biblioteca:'Biblioteca',quem:'Quem somos',mural:'Mural',culto:'Culto em família',ouvir:'Ouvir',membros:'Área do membro',lider:'Painel',cad:'Meu cadastro',ofertas:'Dízimos e ofertas',oracao:'Pedido de oração',visita:'Pedir visita','quero-servir':'Quero servir'};
  function nomePag(p){if(!p)return '?';var a=p.split('/');if(a[0]==='pregacao'){var m=(window.SERVO||[]).filter(function(x){return x[4]===a[1]})[0];return 'Pregação · '+(m?m[1]:a[1])}
    if(a[0]==='album')return 'Álbum de programação';var sub={hist:'História',vis:'Visão',lid:'Liderança',crer:'Em que cremos',preg:'Pregações',mus:'Músicas',avisos:'Avisos',agenda:'Agenda',prog:'Programações',semana:'Oficinas',graca:'De Graça'};
    return (NOMES[a[0]]||a[0])+(a[1]?' › '+(sub[a[1]]||a[1]):'')}
  function hora(t){var d=new Date(t);return ('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+' '+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)}
  function dur(s){s=Math.round(s);return s<60?s+' s':s<3600?Math.round(s/60)+' min':(s/3600).toFixed(1).replace('.',',')+' h'}

  var css=document.createElement('style');
  css.textContent='.mt-per{display:flex;gap:6px;margin-bottom:10px}.mt-per button{flex:1;min-height:40px;border-radius:12px;background:#E9E3D6;font-weight:600;color:var(--t2);font-size:14px}.mt-per button.on{background:var(--v2);color:#fff}'+
    '.mt-kpi{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.mt-kpi div{background:#fff;border-radius:14px;padding:10px;box-shadow:var(--sombra)}.mt-kpi small{display:block;font-size:11px;color:var(--t2)}.mt-kpi b{font-size:20px;color:var(--v3);font-family:var(--t-marca)}'+
    '.mt-box{background:#fff;border-radius:16px;padding:12px 14px;box-shadow:var(--sombra);margin-top:10px}.mt-box h4{margin:0 0 8px;color:var(--v3);font-size:15px}'+
    '.mt-dias{display:flex;align-items:flex-end;gap:2px;height:80px}.mt-dias i{flex:1;background:var(--v1);border-radius:3px 3px 0 0;min-height:2px}.mt-dias-l{display:flex;justify-content:space-between;font-size:11px;color:var(--t2);margin-top:4px}'+
    '.mt-l{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-top:1px solid var(--linha);font-size:14px}.mt-l:first-of-type{border-top:0}.mt-l span{color:var(--t2);white-space:nowrap}.mt-l em{font-style:normal;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
    '.mt-p{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;text-align:left;background:#fff;border-radius:14px;padding:10px 12px;margin-top:6px;box-shadow:var(--sombra)}.mt-p b{color:var(--v3)}.mt-p small{display:block;color:var(--t2);font-size:12px}.mt-p .tag{font-size:11px;border-radius:999px;padding:2px 8px;background:#E4ECE2;color:var(--v2);font-weight:600}.mt-p .tag.vis{background:#EFE9DF;color:var(--t2)}'+
    '.mt-novo{display:inline-block;font-style:normal;font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#fff;background:#C8453B;border-radius:999px;padding:2px 8px;vertical-align:middle}.mt-p-novo{box-shadow:inset 3px 0 0 #C8453B}'+
    '.mt-top{display:flex;justify-content:space-between;gap:10px;padding:5px 0;border-top:1px solid #EEF2EF;font-size:14px}.mt-top:first-of-type{border-top:0}.mt-top b{color:var(--v2)}.mt-vis{background:#fff;border-radius:16px;padding:12px 14px;margin-top:12px;box-shadow:var(--sombra)}.mt-vis h5{margin:0;font-size:14px;color:var(--v3)}.mt-rota{margin:6px 0 4px;font-size:13px;color:var(--t2);line-height:1.5}.mt-rota i{font-style:normal;color:var(--v1)}.mt-pg{border-left:3px solid #DDEBE3;padding:4px 0 4px 10px;margin-top:8px}.mt-pg b{display:block;color:var(--v3);font-size:14.5px}.mt-pg small{display:block;color:var(--t2);font-size:12.5px}.mt-pg ul{margin:4px 0 0;padding-left:18px;font-size:13.5px;color:var(--t2)}.mt-pg li{margin:2px 0}'+
    '.mt-s{margin-top:12px}.mt-s h5{margin:0 0 4px;font-size:13px;color:var(--v2)}.mt-ev{display:flex;gap:8px;font-size:13.5px;padding:4px 0;border-left:2px solid var(--linha);padding-left:10px;margin-left:4px}.mt-ev span{color:var(--t2);flex:0 0 38px}.mt-ev.pg b{color:var(--v3)}.mt-ev.cl{color:var(--t2)}';
  document.head.appendChild(css);

  function aba(chave,rotulo){
    var abas=document.querySelector('.ld-abas');if(!abas)return null;var bt=abas.querySelector('[data-ld="'+chave+'"]'),sec=$('ld-'+chave);
    if(!bt){bt=document.createElement('button');bt.dataset.ld=chave;bt.textContent=rotulo;bt.onclick=function(){ldAba(chave)};abas.appendChild(bt)}
    if(!sec){sec=document.createElement('section');sec.className='ld-painel';sec.id='ld-'+chave;sec.hidden=true;$('ld-avisos').insertAdjacentElement('afterend',sec)}
    return {bt:bt,sec:sec};
  }
  /* quem abriu e quem marcou "Fizemos o culto" no Culto em família */
  var CF={dias:30},VISTO0=null; // o que já tinha sido visto antes de abrir o app desta vez
  function culto(sec){
    // quando a aba Culto em família aparece, busca de novo (marca como visto o que a pessoa realmente viu)
    if(!sec.dataset.obs){sec.dataset.obs=1;new MutationObserver(function(){if(sec.offsetParent&&$('cfRel'))relatos()}).observe(sec,{attributes:true,attributeFilter:['hidden','class','style']})}
    sec.innerHTML='<div class="mt-per" id="cfPer">'+[[7,'7 dias'],[30,'30 dias'],[90,'90 dias']].map(function(x){return '<button data-d="'+x[0]+'"'+(x[0]===CF.dias?' class="on"':'')+'>'+x[1]+'</button>'}).join('')+'</div><div id="cfLista"><p class="ld-vazio">Carregando…</p></div>';
    sec.querySelectorAll('#cfPer button').forEach(function(x){x.onclick=function(){CF.dias=+x.dataset.d;culto(sec)}});
    sb.rpc('culto_familia_painel',{p_dias:CF.dias}).then(function(r){var el=$('cfLista');if(!el)return;
      if(r.error){el.innerHTML='<p class="ld-vazio">Não conseguimos carregar. Tente de novo.</p>';return}
      var L=r.data||[],com=L.filter(function(x){return x.conta}),sem=L.filter(function(x){return !x.conta})[0];
      // do mais recente para o mais antigo
      com.sort(function(x,y){return x.ultimo<y.ultimo?1:x.ultimo>y.ultimo?-1:(x.nome<y.nome?-1:1)});
      // as datas em que marcou "Fizemos o culto" também da mais recente para a mais antiga (dd/mm, virando o ano)
      var hj=new Date(),mh=hj.getMonth()+1;
      function chave(dm){var p=String(dm).split('/'),d=+p[0],m=+p[1],a=hj.getFullYear()-(m>mh?1:0);return a*10000+m*100+d}
      L.forEach(function(x){if(x.quando)x.quando=String(x.quando).split(/,\s*/).sort(function(a,b){return chave(b)-chave(a)}).join(', ')});
      var fiz=com.filter(function(x){return x.dias_fizemos>0}),so=com.filter(function(x){return !x.dias_fizemos});
      function dm(d){var p=String(d||'').split('-');return p.length===3?p[2]+'/'+p[1]:''}
      function linha(x){return '<div class="mt-p"><span><b>'+e(x.nome)+'</b><small>'+(x.dias_fizemos?'Marcou "Fizemos o culto": '+e(x.quando):'Abriu em '+x.dias_abriu+(x.dias_abriu===1?' dia':' dias'))+' · última vez '+dm(x.ultimo)+'</small></span>'+(x.dias_fizemos?'<span class="tag">'+x.dias_fizemos+'×</span>':'')+'</div>'}
      el.innerHTML='<div class="mt-kpi"><div><small>Marcaram que fizeram</small><b>'+(fiz.length+(sem&&sem.dias_fizemos?1:0))+'</b></div><div><small>Abriram (com conta)</small><b>'+com.length+'</b></div><div><small>Aparelhos sem login</small><b>'+(sem?sem.aparelhos:0)+'</b></div></div>'+
        '<div class="mt-box"><h4>Marcaram "Fizemos o culto"</h4>'+(fiz.length?fiz.map(linha).join(''):'<p class="ld-obs" style="margin:0">Ninguém com conta neste período.</p>')+(sem&&sem.dias_fizemos?'<p class="ld-obs" style="margin:8px 0 0">E também aparelho sem login, em '+e(sem.quando)+'.</p>':'')+'</div>'+
        (so.length?'<div class="mt-box"><h4>Abriram, mas não marcaram</h4>'+so.map(linha).join('')+'</div>':'')+
        '<div class="mt-box" id="cfRel"><h4>Como foi e sugestões</h4><p class="ld-obs" style="margin:0">Carregando…</p></div>'+
        '<p class="ld-obs" style="margin-top:10px">Muitas famílias fazem o culto sem tocar no botão, e numa casa costuma abrir um aparelho só. Os números mostram o mínimo.</p>';
      relatos()})}
  function relatos(){var desde=new Date();desde.setHours(0,0,0,0);desde.setDate(desde.getDate()-(CF.dias-1));
    sb.from('culto_relatos').select('id,user_id,nome,tipo,texto,ref,criado_em').gte('criado_em',desde.toISOString()).order('criado_em',{ascending:false}).limit(200).then(function(r){var box=$('cfRel');if(!box)return;
      if(r.error){box.innerHTML='<h4>Como foi e sugestões</h4><p class="ld-obs" style="margin:0">Não conseguimos carregar.</p>';return}
      var L=r.data||[];if(!L.length){box.innerHTML='<h4>Como foi e sugestões</h4><p class="ld-obs" style="margin:0">Ninguém escreveu neste período. Quem termina o culto pode contar como foi ou deixar uma sugestão.</p>';return}
      var ids=L.map(function(x){return x.user_id}).filter(Boolean);
      (ids.length?sb.from('perfis').select('id,nome').in('id',ids):Promise.resolve({data:[]})).then(function(q){var nm={};(q.data||[]).forEach(function(x){nm[x.id]=x.nome});
        // o que chegou depois da última vez que esta pessoa abriu esta parte aparece como Novo
        var vk='ipt_cr_visto';if(VISTO0==null){VISTO0='';try{VISTO0=localStorage.getItem(vk)||''}catch(x){}}var visto=VISTO0;
        var novos=L.filter(function(x){return x.criado_em>visto}).length;
        box.innerHTML='<h4>Como foi e sugestões ('+L.length+')'+(novos?' <em class="mt-novo">'+novos+(novos>1?' novos':' novo')+'</em>':'')+'</h4>'+L.map(function(x){var quem=x.nome||nm[x.user_id]||'Sem nome',nv=x.criado_em>visto;
          return '<div class="mt-p'+(nv?' mt-p-novo':'')+'" style="display:block"><small>'+(nv?'<em class="mt-novo">Novo</em> ':'')+(x.tipo==='sugestao'?'Sugestão':'Como foi')+' · '+e(quem)+' · '+hora(x.criado_em)+'</small><p style="margin:4px 0 0;color:var(--v3);white-space:pre-wrap">'+e(x.texto)+'</p>'+(x.ref?'<small>'+e(x.ref)+'</small>':'')+'</div>'}).join('');
        if(box.offsetParent){try{localStorage.setItem(vk,L[0].criado_em)}catch(x){}}
        if(novos&&box.offsetParent){var pn=box.querySelector('.mt-p-novo')||box;setTimeout(function(){pn.scrollIntoView({behavior:'smooth',block:'center'})},250)}})})}
  var M={dias:7,ev:[],perfis:{},pessoas:[]};
  function montar(){
    var a=aba('metricas','Visão geral'),b=aba('mpessoas','Pessoas'),cf=aba('mculto','Culto em família');if(!a)return;
    var ok=(window.IPT_PODE||function(){return false})('metricas');a.bt.hidden=b.bt.hidden=cf.bt.hidden=!ok;if(!ok)return;
    culto(cf.sec);
    a.sec.innerHTML='<div class="mt-per" id="mtPer">'+[[1,'Hoje'],[7,'7 dias'],[30,'30 dias'],[90,'90 dias']].map(function(x){return '<button data-d="'+x[0]+'"'+(x[0]===M.dias?' class="on"':'')+'>'+x[1]+'</button>'}).join('')+'</div><div id="mtGeral"><p class="ld-vazio">Carregando…</p></div>';
    b.sec.innerHTML='<div class="grupo"><input class="campo" id="mtBusca" placeholder="Buscar pelo nome"></div><div id="mtLista"><p class="ld-vazio">Carregando…</p></div>';
    a.sec.querySelectorAll('#mtPer button').forEach(function(x){x.onclick=function(){M.dias=+x.dataset.d;a.sec.querySelectorAll('#mtPer button').forEach(function(y){y.classList.toggle('on',y===x)});carregar()}});
    $('mtBusca').oninput=lista;
    carregar();
    // apaga o que passou de 12 meses (como diz a política de privacidade)
    var ano=new Date();ano.setFullYear(ano.getFullYear()-1);sb.from('acessos').delete().lt('criado_em',ano.toISOString()).then(function(){});
  }
  // o servidor entrega no máximo 1000 linhas por vez: busca em páginas até trazer todo o período
  // (antes vinham só as 1000 mais recentes, e os dias anteriores pareciam ter sido apagados)
  function todosAcessos(desde){var tudo=[],P=1000;
    function pag(i){return sb.from('acessos').select('aparelho,sessao,user_id,tipo,alvo,detalhe,criado_em').gte('criado_em',desde.toISOString()).order('criado_em',{ascending:false}).range(i,i+P-1).then(function(r){
      if(r.error)return {error:r.error,data:tudo};tudo=tudo.concat(r.data||[]);if((r.data||[]).length<P||tudo.length>=100000)return {data:tudo};return pag(i+P)})}
    var el=document.getElementById('mtGeral');if(el)el.innerHTML='<p class="ld-vazio">Carregando…</p>';
    return pag(0)}
  function carregar(){
    var desde=new Date();desde.setHours(0,0,0,0);desde.setDate(desde.getDate()-(M.dias-1));
    Promise.all([todosAcessos(desde),sb.from('perfis').select('id,nome,email,papel'),sb.from('metricas_ignorar').select('aparelho')]).then(function(r){
      if(r[0].error){$('mtGeral').innerHTML='<p class="ld-vazio">Não conseguimos carregar as métricas.</p>';return}
      // só a conta da IPT não conta (todos os outros, admins inclusive, aparecem)
      var ign={};(r[2].data||[]).forEach(function(x){ign[x.aparelho]=1});var adm={'a8679a8e-7eae-452b-9640-db47ef59caf6':1,'3958ce10-67fe-4bb1-b0da-b6a49286622d':1}; // as contas do Bruno ficam fora; todos os outros aparecem com o nome
      r[0].data=(r[0].data||[]).filter(function(x){return !adm[x.user_id]});
      M.ev=(r[0].data||[]).sort(function(a,b){return a.criado_em<b.criado_em?-1:1});M.perfis={};(r[1].data||[]).forEach(function(p){M.perfis[p.id]=p});agrupar();geral();lista()});
  }
  // um aparelho que já entrou com conta conta como aquela pessoa, até antes do login
  function agrupar(){
    var dono={};M.ev.forEach(function(x){if(x.user_id)dono[x.aparelho]=x.user_id});
    var P={};M.ev.forEach(function(x){var u=x.user_id||dono[x.aparelho],k=u?'u:'+u:'a:'+x.aparelho;
      var p=P[k]||(P[k]={k:k,u:u||null,aps:{},ev:[],sess:{},ult:null});p.ev.push(x);p.aps[x.aparelho]=1;p.sess[x.sessao]=1;p.ult=x.criado_em});
    M.pessoas=Object.keys(P).map(function(k){var p=P[k],pf=p.u&&M.perfis[p.u];
      p.nome=pf?(pf.nome||pf.email):p.u?'Conta sem nome':'Visitante '+Object.keys(p.aps)[0].replace(/[^a-z0-9]/gi,'').slice(-4).toUpperCase();
      p.visitante=!p.u;p.papel=pf&&pf.papel;return p}).sort(function(a,b){return a.ult<b.ult?1:-1});
  }
  function geral(){
    var ev=M.ev,sess={},aps={},pag={},cl={},lei={},preg={},dias={};
    ev.forEach(function(x){sess[x.sessao]=sess[x.sessao]||{i:x.criado_em,f:x.criado_em};sess[x.sessao].f=x.criado_em;aps[x.aparelho]=1;
      var d=x.criado_em.slice(0,10);dias[d]=dias[d]||{};dias[d][x.sessao]=1;
      if(x.tipo==='pagina'){pag[x.alvo]=(pag[x.alvo]||0)+1;if(/^pregacao\//.test(x.alvo))preg[x.alvo]=(preg[x.alvo]||0)+1}
      if(x.tipo==='clique')cl[x.alvo]=(cl[x.alvo]||0)+1;
      if(x.tipo==='leitura'){var l=lei[x.alvo]||(lei[x.alvo]={n:0,s:0,p:0});l.n++;l.s+=(x.detalhe||{}).seg||0;l.p+=(x.detalhe||{}).pct||0}});
    var ns=Object.keys(sess).length,tempo=Object.keys(sess).reduce(function(t,k){return t+(new Date(sess[k].f)-new Date(sess[k].i))/1000},0);
    var mem=M.pessoas.filter(function(p){return !p.visitante}).length,vis=M.pessoas.length-mem,npag=ev.filter(function(x){return x.tipo==='pagina'}).length;
    var dl=[];for(var i=M.dias-1;i>=0;i--){var d=new Date();d.setDate(d.getDate()-i);var k=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);dl.push([k,Object.keys(dias[k]||{}).length])}
    var mx=Math.max.apply(null,dl.map(function(x){return x[1]}).concat([1]));
    function top(o,n,fmt){return Object.keys(o).sort(function(a,b){return o[b]-o[a]}).slice(0,n).map(function(k){return '<div class="mt-l"><em>'+e(fmt?fmt(k):k)+'</em><span>'+o[k]+'</span></div>'}).join('')||'<p class="ld-vazio">Nada ainda.</p>'}
    $('mtGeral').innerHTML='<div class="mt-kpi"><div><small>Acessos</small><b>'+ns+'</b></div><div><small>Pessoas</small><b>'+M.pessoas.length+'</b></div><div><small>Páginas vistas</small><b>'+npag+'</b></div>'+
      '<div><small>Com conta</small><b>'+mem+'</b></div><div><small>Visitantes</small><b>'+vis+'</b></div><div><small>Tempo médio</small><b>'+(ns?dur(tempo/ns):'0 s')+'</b></div></div>'+
      (M.dias>1?'<div class="mt-box"><h4>Acessos por dia</h4><div class="mt-dias">'+dl.map(function(x){return '<i title="'+x[0]+': '+x[1]+'" style="height:'+Math.round(x[1]/mx*100)+'%"></i>'}).join('')+'</div><div class="mt-dias-l"><span>'+dl[0][0].slice(8)+'/'+dl[0][0].slice(5,7)+'</span><span>hoje</span></div></div>':'')+
      '<div class="mt-box"><h4>Páginas mais vistas</h4>'+top(pag,10,nomePag)+'</div>'+
      '<div class="mt-box"><h4>Leitura: quanto da página foi visto</h4>'+(Object.keys(lei).sort(function(a,b){return lei[b].n-lei[a].n}).slice(0,10).map(function(k){var l=lei[k];return '<div class="mt-l"><em>'+e(nomePag(k))+'</em><span>'+Math.round(l.p/l.n)+'% · '+dur(l.s/l.n)+'</span></div>'}).join('')||'<p class="ld-vazio">Nada ainda.</p>')+'</div>'+
      '<div class="mt-box"><h4>Botões mais tocados</h4>'+top(cl,12)+'</div>'+
      '<div class="mt-box"><h4>Pregações mais abertas</h4>'+top(preg,8,nomePag)+'</div>';
  }
  function lista(){
    var q=($('mtBusca')||{}).value||'';q=q.trim().toLowerCase();
    var ps=M.pessoas.filter(function(p){return !q||p.nome.toLowerCase().indexOf(q)>=0});
    $('mtLista').innerHTML=ps.length?ps.map(function(p,i){var np=p.ev.filter(function(x){return x.tipo==='pagina'}).length;
      return '<button class="mt-p" data-k="'+e(p.k)+'"><span><b>'+e(p.nome)+'</b><small>'+Object.keys(p.sess).length+' acesso(s) · '+np+' página(s) · último: '+hora(p.ult)+'</small></span><span class="tag'+(p.visitante?' vis':'')+'">'+(p.visitante?'visitante':(p.papel||'conta'))+'</span></button>'}).join(''):'<p class="ld-vazio">Ninguém no período.</p>';
    $('mtLista').querySelectorAll('.mt-p').forEach(function(b){b.onclick=function(){caminho(M.pessoas.filter(function(p){return p.k===b.dataset.k})[0])}});
  }
  /* caminho da pessoa, em linguagem clara: cada visita vira "passou por estas páginas", com o tempo e o que fez em cada uma */
  var DIAS=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
  function diaH(t){var d=new Date(t),h=new Date(),o=new Date();o.setDate(h.getDate()-1);var hh=('0'+d.getHours()).slice(-2)+'h'+('0'+d.getMinutes()).slice(-2);
    if(d.toDateString()===h.toDateString())return 'Hoje, '+hh;if(d.toDateString()===o.toDateString())return 'Ontem, '+hh;return DIAS[d.getDay()][0].toUpperCase()+DIAS[d.getDay()].slice(1)+', '+('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+', '+hh}
  function limpa(t){t=String(t||'').replace(/([a-zà-ú\.\)!?])([A-ZÀ-Ú])/g,'$1 · $2').replace(/([a-zà-ú])(\d)/g,'$1 $2').replace(/(\d)([a-zà-ú]{3})/g,'$1 $2').replace(/\s+/g,' ').trim();return t.length>70?t.slice(0,68)+'…':t}
  var NAV={'Início':1,'Oração':1,'Servir':1,'Mural':1,'Ouvir':1,'Minha área':1,'Fechar':1,'Voltar':1};
  function acao(x,pag){var t=x.alvo||'',pg=(pag||'').split('/')[0];
    if(pg==='culto'){if(t==='Próximo')return ['avançou um passo do culto','prox'];if(t==='Anterior'||t==='Voltar')return null;if(t==='Fizemos o culto')return ['terminou o culto e marcou “Fizemos o culto”','fim'];
      if(/^(Seg|Ter|Qua|Qui|Sex|Sáb)$/.test(t))return ['escolheu o dia '+t,'dia'];if(/Tocar|player/i.test(t))return ['tocou a música da semana','mus'];if(t==='Ver de novo')return ['abriu o culto de novo','x']}
    if(/^(Tocar|Tocar a música|Tocar no player)$/.test(t))return ['tocou a música','mus'];if(/^Próxima$/.test(t))return ['passou para a próxima música','mus2'];if(t==='Abrir player de música')return ['abriu o player','pl'];
    if(t==='compartilhar'||/Compartilhar/.test(t))return ['tocou em compartilhar','sh'];
    if(/^Editar esta página$|^Concluir$/.test(t))return ['editou a página','ed'];
    if(/notificações não lidas|^Notificações$/.test(t))return ['abriu as notificações','nt'];if(t==='Marcar todas como lidas')return ['marcou as notificações como lidas','ntl'];if(t==='Entrar'&&pg==='entrada')return null;
    if(/^Hoje em casa/.test(t))return ['abriu o culto em família pelo Início','cf'];
    if(NAV[t])return null;
    return ['tocou em “'+limpa(t)+'”','c:'+t]}
  function caminho(p){
    var s=$('sh-mt');if(!s){s=document.createElement('div');s.className='sheet';s.id='sh-mt';s.setAttribute('role','dialog');s.innerHTML='<div class="alca"></div><h2></h2><div class="cs-corpo"></div>';document.body.appendChild(s)}
    s.querySelector('h2').textContent=p.nome;
    var por={};p.ev.forEach(function(x){(por[x.sessao]=por[x.sessao]||[]).push(x)});
    Object.keys(por).forEach(function(k){por[k].sort(function(a,b){return a.criado_em<b.criado_em?-1:1})});
    var ses=Object.keys(por).sort(function(a,b){return por[a][0].criado_em<por[b][0].criado_em?1:-1});
    var abriu=p.ev.filter(function(x){return x.tipo==='sessao'}).slice(-1)[0],det=abriu&&abriu.detalhe||{};
    // o que mais viu no período
    var cont={};p.ev.forEach(function(x){if(x.tipo==='pagina'&&x.alvo!=='entrada'){var n=nomePag(x.alvo);if(/^Álbum/.test(n)&&x.detalhe&&x.detalhe.titulo)n='Álbum · '+x.detalhe.titulo;cont[n]=(cont[n]||0)+1}});
    var top=Object.keys(cont).sort(function(a,b){return cont[b]-cont[a]}).slice(0,6);
    var h='<p class="ld-obs">'+(p.visitante?'Visitante sem conta, identificado pelo aparelho. ':'')+(det.instalado?'Usa o app instalado na tela inicial':'Usa pelo navegador')+(det.ua?(/iPhone|iPad/.test(det.ua)?', num iPhone.':/Android/.test(det.ua)?', num Android.':', num computador.'):'.')+' '+ses.length+(ses.length===1?' visita':' visitas')+' no período.</p>'+
      (top.length?'<div class="mt-box"><h4>O que mais viu</h4>'+top.map(function(n){return '<div class="mt-top"><span>'+e(n)+'</span><b>'+cont[n]+'×</b></div>'}).join('')+'</div>':'');
    h+=ses.map(function(k){var l=por[k],ini=l[0].criado_em,fim=l[l.length-1].criado_em;
      // monta os blocos por página
      var blocos=[],cur=null,origem='';
      l.forEach(function(x){
        if(x.tipo==='sessao'){if(x.detalhe&&x.detalhe.link)origem=' pelo link '+x.detalhe.link;else if(x.detalhe&&x.detalhe.notif)origem=' por uma notificação';return}
        if(x.tipo==='pagina'){var n=nomePag(x.alvo);if(/^Álbum/.test(n)&&x.detalhe&&x.detalhe.titulo)n='Álbum · '+x.detalhe.titulo;if(x.alvo==='lider'||/^painel/.test(x.alvo))n='Painel da liderança';
          cur={pag:x.alvo,nome:n,t:x.criado_em,acoes:[],seg:0,pct:null};blocos.push(cur);return}
        if(x.tipo==='leitura'){var dd=x.detalhe||{};var alvo=blocos.filter(function(b){return b.pag===x.alvo}).slice(-1)[0]||cur;if(alvo){alvo.seg=Math.max(alvo.seg,dd.seg||0);alvo.pct=Math.max(alvo.pct||0,dd.pct||0)}return}
        if(x.tipo==='clique'){if(!cur){cur={pag:(x.detalhe||{}).pagina||'',nome:nomePag((x.detalhe||{}).pagina),t:x.criado_em,acoes:[],seg:0,pct:null};blocos.push(cur)}
          var a=acao(x,cur.pag);if(!a)return;var ult=cur.acoes[cur.acoes.length-1];if(ult&&ult.k===a[1]){ult.n++}else cur.acoes.push({t:a[0],k:a[1],n:1})}});
      blocos=blocos.filter(function(b){return !(b.pag==='entrada'&&!b.acoes.length)});
      var rota=[];blocos.forEach(function(b){if(rota[rota.length-1]!==b.nome)rota.push(b.nome)});
      return '<div class="mt-vis"><h5>'+diaH(ini)+' · '+dur((new Date(fim)-new Date(ini))/1000)+e(origem)+'</h5>'+
        (rota.length?'<p class="mt-rota">'+rota.map(e).join(' <i>→</i> ')+'</p>':'')+
        blocos.map(function(b){var t=b.seg?'ficou '+dur(b.seg)+(b.pct!=null?(b.pct>=95?', foi até o fim':', viu '+b.pct+'%'):''):'';
          return '<div class="mt-pg"><b>'+e(b.nome)+'</b>'+(t?'<small>'+t+'</small>':'')+(b.acoes.length?'<ul>'+b.acoes.map(function(a){return '<li>'+e(a.k==='prox'&&a.n>1?'avançou '+a.n+' passos do culto':a.t+(a.n>1?' ('+a.n+'×)':''))+'</li>'}).join('')+'</ul>':'')+'</div>'}).join('')+'</div>'}).join('');
    s.querySelector('.cs-corpo').innerHTML=h;
    abrirSheet('sh-mt');
  }
  window.IPT_MT_CAMINHO=caminho;
  var vl=$('v-lider');
  if(vl)new MutationObserver(function(){if(!vl.hidden)setTimeout(montar,60)}).observe(vl,{attributes:true,attributeFilter:['hidden']});
})();
