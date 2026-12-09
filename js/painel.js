/* Painel da liderança ligado ao banco (Supabase).
   Carrega os dados reais por cima dos dados de exemplo e salva cada ação. */
(function(){
  var sb=window.IPT_DB;if(!sb||!window.LD)return;
  var A=function(){return window.IPT_AUTH||{}};
  var CONSELHO=['presbitero','pastor','admin'];
  function papel(){var p=A().perfil;return p&&p.papel}
  function eConselho(){return CONSELHO.indexOf(papel())>=0}
  function dig(z){return (z||'').replace(/\D/g,'')}
  function diasDesde(t){if(!t)return null;return Math.max(0,Math.floor((Date.now()-new Date(t).getTime())/864e5))}
  function quando(t){var d=diasDesde(t);return d===null?'':d===0?'hoje':d===1?'ontem':'há '+d+' dias'}
  function aviso(r,msg){if(r&&r.error){console.error(r.error);toast(msg||'Não conseguimos salvar. Tente de novo.');return false}return true}
  function iso(v){return window.isoDe?isoDe(v):null}
  function br(v){return window.deIso?deIso(v):''}

  // ---------- carregar ----------
  var snap={},carregando=false;
  function chave(tipo,o){return tipo+':'+o.id}
  function guardar(){snap={};
    LD.oracao.forEach(function(o){if(o.id)snap[chave('o',o)]=o.ok});
    LD.visitas.forEach(function(v){if(v.id)snap[chave('v',v)]=v.st});
    LD.servir.forEach(function(s){if(s.id)snap[chave('s',s)]=s.st});
    LD.pessoas.forEach(function(p){if(p.id)snap[chave('p',p)]=JSON.stringify([p.pg,!!p.vis,p.ok,p.trilha||null])});
  }
  function carregar(){
    if(carregando)return;carregando=true;
    var c=eConselho();
    var qO=c?sb.from('motivos_oracao').select('*').order('criado_em',{ascending:false}).limit(100):Promise.resolve({data:[]});
    var qV=c?sb.from('pedidos_visita').select('*').order('criado_em',{ascending:false}).limit(100):Promise.resolve({data:[]});
    var qP=c?sb.from('membros').select('*').order('nome'):sb.from('pessoas_cuidado').select('*').order('nome');
    var qC=sb.from('contatos').select('membro_id,canal,nota,criado_em').order('criado_em',{ascending:false}).limit(1000);
    var qS=sb.from('servir').select('*').order('criado_em',{ascending:false}).limit(200);
    var qF=c?sb.from('filhos').select('*').order('nome'):Promise.resolve({data:[]});
    Promise.all([qO,qV,qP,qC,qS,qF]).then(function(r){
      carregando=false;
      r.forEach(function(x){if(x&&x.error)console.error(x.error)});
      var hist={};(r[3].data||[]).forEach(function(h){(hist[h.membro_id]=hist[h.membro_id]||[]).push([h.canal,quando(h.criado_em),h.nota||''])});
      var ult={};(r[3].data||[]).forEach(function(h){if(!ult[h.membro_id])ult[h.membro_id]=h});
      LD.oracao=(r[0].data||[]).map(function(o){return {id:o.id,n:o.nome,d:quando(o.criado_em),t:o.texto,c:o.compartilhar,z:dig(o.whatsapp),ok:o.orado}});
      LD.visitas=(r[1].data||[]).map(function(v){return {id:v.id,n:v.nome,b:v.endereco||'',dias:[(v.dias||[]).join(', '),(v.turnos||[]).join(', ').toLowerCase()].filter(Boolean).join(' · '),m:v.motivo||'',st:v.status,z:dig(v.whatsapp)}});
      var pais={};(r[2].data||[]).forEach(function(m){pais[m.id]=m});
      var pes=(r[2].data||[]).map(function(m){
        var u=ult[m.id],ref=m.ultimo_contato||m.criado_em;
        var t=m.situacao==='nao_comungante'?'nao-comungante':(m.situacao==='frequentador'||m.situacao==='visitante')?'visitante':'comungante';
        return {id:m.id,n:m.nome,t:t,lid:m.lider_de||'',dias:diasDesde(ref)||0,u:u?u.canal:'Cadastro',z:dig(m.whatsapp),
          nasc:br(m.nascimento),civil:m.estado_civil||'',end:[m.endereco,m.bairro].filter(Boolean).join(' · '),
          adm:m.admissao_tipo||'',dt:m.admissao_ano||(m.admissao_data?String(m.admissao_data).slice(0,4):''),
          fam:m.familia||(m.conjuge?m.conjuge+' (cônjuge)':''),vis:m.visita_ano||'',pg:!!m.pg,serve:false,ok:!!m.conferido,
          trilha:m.trilha||(t==='visitante'?[false,false,false,false]:null),h:hist[m.id]||[]};
      });
      (r[5].data||[]).forEach(function(f){var pai=pais[f.responsavel_id];
        pes.push({id:null,fid:f.id,n:f.nome,t:'nao-comungante',dias:0,u:'',z:'',nasc:br(f.nascimento),civil:'',end:'',adm:f.batizado==='sim'?'Batismo infantil':'Batismo infantil (a realizar)',dt:'',fam:pai?'Filho(a) de '+pai.nome:'',vis:'',pg:false,serve:false,ok:true,h:[]})});
      LD.pessoas=pes;
      LD.servir=(r[4].data||[]).map(function(s){return {id:s.id,n:s.nome,f:s.frente||s.sobre||'',st:s.status,z:dig(s.whatsapp)}});
      var tg=document.querySelector('#v-lider .ld-tag');if(tg)tg.textContent='Acesso restrito';
      guardar();base();acessos();
    });
  }

  // ---------- salvar o que mudou (orado, status, plano de cuidado) ----------
  var base=window.ldMontar;
  window.ldMontar=function(){
    LD.oracao.forEach(function(o){if(o.id&&snap[chave('o',o)]!==o.ok){snap[chave('o',o)]=o.ok;sb.from('motivos_oracao').update({orado:o.ok}).eq('id',o.id).then(aviso)}});
    LD.visitas.forEach(function(v){if(v.id&&snap[chave('v',v)]!==v.st){snap[chave('v',v)]=v.st;sb.from('pedidos_visita').update({status:v.st}).eq('id',v.id).then(aviso)}});
    LD.servir.forEach(function(s){if(s.id&&snap[chave('s',s)]!==s.st){snap[chave('s',s)]=s.st;sb.from('servir').update({status:s.st}).eq('id',s.id).then(aviso)}});
    LD.pessoas.forEach(function(p){if(!p.id)return;var k=chave('p',p),v=JSON.stringify([p.pg,!!p.vis,p.ok,p.trilha||null]);
      if(snap[k]!==v){snap[k]=v;
        if(!eConselho()){toast('Só o pastor e os presbíteros alteram o plano');return}
        sb.from('membros').update({pg:p.pg,visita_ano:p.vis||null,conferido:p.ok,trilha:p.trilha||null}).eq('id',p.id).then(aviso)}});
    base();
  };

  var reg=window.registrarContato;
  window.registrarContato=function(){
    var p=window.fcAt;if(!p||!p.id){reg();return}
    var c=document.querySelector('#fcCanal .on').textContent,n=document.getElementById('fcNota').value.trim();
    var dias=parseInt(document.getElementById('fcProx').value,10)||15;
    var prox=new Date(Date.now()+dias*864e5).toISOString().slice(0,10);
    sb.from('contatos').insert({membro_id:p.id,canal:c,nota:n||null,proximo_em:prox}).then(function(r){
      if(!aviso(r,'Não conseguimos registrar o contato.'))return;
      if(c==='Visita'&&eConselho())sb.from('membros').update({visita_ano:String(new Date().getFullYear())}).eq('id',p.id).then(aviso);
      reg();snap[chave('p',p)]=JSON.stringify([p.pg,!!p.vis,p.ok,p.trilha||null]);
    });
  };

  var sm=window.salvarMembro;
  window.salvarMembro=function(e){
    e.preventDefault();var g=function(id){return document.getElementById(id).value.trim()};
    if(!g('nmNome')){toast('Escreva o nome');return}
    if(!eConselho()){toast('Só o pastor e os presbíteros adicionam ao rol');return}
    var tp=document.getElementById('nmTipo').value,ano=g('nmAno'),dt=iso(ano);
    var d={nome:g('nmNome'),situacao:tp==='nao-comungante'?'nao_comungante':'comungante',whatsapp:g('nmZap')||null,nascimento:iso(g('nmNasc')),
      estado_civil:g('nmCivil')||null,endereco:g('nmEnd')||null,admissao_tipo:document.getElementById('nmAdm').value,
      admissao_data:dt,admissao_ano:dt?null:(ano||null),familia:g('nmFam')||null};
    sb.from('membros').insert(d).select('id').single().then(function(r){
      if(!aviso(r,'Não conseguimos salvar no rol.'))return;
      document.getElementById('nmForm').reset();fecharSheet();toast('Adicionado ao rol');carregar();
    });
  };

  window.publicarAviso=function(){
    var t=document.getElementById('avTit').value.trim(),x=document.getElementById('avTxt').value.trim();if(!t){toast('Escreva um título');return}
    sb.from('avisos').insert({titulo:t,texto:x||null}).select('*').single().then(function(r){
      if(!aviso(r,'Não conseguimos publicar o aviso.'))return;
      muralExtras([r.data]);document.getElementById('avTit').value='';document.getElementById('avTxt').value='';toast('Aviso publicado no Mural');
    });
  };

  function segunda(){var d=new Date();d.setHours(12);d.setDate(d.getDate()-((d.getDay()+6)%7));return d.toISOString().slice(0,10)}
  var sMus=window.salvarMusicas;
  window.salvarMusicas=function(){
    var a=document.getElementById('msFix').value.trim(),b=document.getElementById('msPrep').value.trim();
    sb.from('musicas_semana').upsert({semana:segunda(),fixacao:a||null,preparacao:b||null}).then(function(r){if(aviso(r,'Não conseguimos salvar as músicas.'))sMus()});
  };

  // ---------- avisos e músicas para todos ----------
  window.muralExtras=function(lista){
    var l=document.querySelector('#mu-avisos .mu-lista');if(!l)return;
    lista.slice().reverse().forEach(function(a){
      if(l.querySelector('[data-aviso="'+a.id+'"]'))return;
      var d=document.createElement('div');d.className='mu-item';d.dataset.aviso=a.id;
      d.innerHTML='<span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 5h16v11H8l-4 4z"/></svg></span><div><small>Aviso</small><b></b><span></span></div>';
      d.querySelector('b').textContent=a.titulo;d.querySelector('div span').textContent=a.texto||'';l.insertBefore(d,l.firstChild);
    });
  };
  sb.from('avisos').select('*').eq('ativo',true).order('criado_em',{ascending:false}).limit(20).then(function(r){if(r.data&&r.data.length)muralExtras(r.data)});
  sb.from('musicas_semana').select('*').eq('semana',segunda()).maybeSingle().then(function(r){
    var m=r.data;if(!m||!window.CD_MUS||!window.cdSemana)return;
    CD_MUS[cdSemana()]=[m.fixacao||'',m.preparacao||''];
    var a=document.getElementById('msFix'),b=document.getElementById('msPrep');if(a)a.value=m.fixacao||'';if(b)b.value=m.preparacao||'';
    var x=document.getElementById('ovMusFix');if(x)x.textContent=m.fixacao||'A definir';var y=document.getElementById('ovMusPrep');if(y)y.textContent=m.preparacao||'A definir';
  });

  var css=document.createElement('style');css.textContent='.ld-abas.ld-abas6{display:flex;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}.ld-abas.ld-abas6::-webkit-scrollbar{display:none}.ld-abas.ld-abas6 button{flex:0 0 auto;padding-left:16px;padding-right:16px}#ld-acessos .ld-acoes select{margin-top:4px}';document.head.appendChild(css);
  // ---------- Acessos: o Conselho define quem é pastor, presbítero, diácono e líder ----------
  var NOMES={membro:'Membro',lider:'Líder de ministério',diacono:'Diácono',presbitero:'Presbítero',pastor:'Pastor',admin:'Administrador'};
  function acessos(){
    var abas=document.querySelector('.ld-abas');if(!abas)return;
    var bt=abas.querySelector('[data-ld="acessos"]'),sec=document.getElementById('ld-acessos');
    if(!eConselho()){if(bt)bt.hidden=true;if(sec)sec.hidden=true;return}
    if(!bt){bt=document.createElement('button');bt.dataset.ld='acessos';bt.textContent='Acessos';bt.onclick=function(){ldAba('acessos')};abas.appendChild(bt);abas.classList.add('ld-abas6')}
    bt.hidden=false;
    if(!sec){sec=document.createElement('section');sec.className='ld-painel';sec.id='ld-acessos';sec.hidden=true;
      document.getElementById('ld-avisos').insertAdjacentElement('afterend',sec)}
    sb.from('perfis').select('id,email,nome,papel').order('email').then(function(r){
      if(!aviso(r,'Não conseguimos carregar os acessos.'))return;
      sec.innerHTML='<h3 class="ld-h">Quem acessa o quê</h3><p class="ld-obs">Aqui aparece quem já entrou no app pelo menos uma vez. Escolha o papel de cada pessoa. Pastor e presbíteros veem tudo; diáconos veem nomes e contatos para o cuidado.</p>'+
        '<div class="ld-lista">'+(r.data||[]).map(function(p){
          return '<div class="ld-card"><div class="top"><b>'+esc(p.nome||p.email)+'</b></div>'+(p.nome?'<small>'+esc(p.email)+'</small>':'')+
            '<div class="ld-acoes"><select class="campo" data-perfil="'+p.id+'" aria-label="Papel de '+esc(p.email)+'">'+
            Object.keys(NOMES).map(function(k){return '<option value="'+k+'"'+(k===p.papel?' selected':'')+'>'+NOMES[k]+'</option>'}).join('')+'</select></div></div>'}).join('')+'</div>';
      sec.querySelectorAll('select[data-perfil]').forEach(function(s){s.onchange=function(){
        var eu=(A().sessao||{}).user;var id=s.dataset.perfil;
        if(eu&&eu.id===id&&CONSELHO.indexOf(s.value)<0&&!confirm('Você vai tirar o seu próprio acesso ao Painel. Continuar?')){carregar();return}
        sb.from('perfis').update({papel:s.value}).eq('id',id).then(function(r){if(aviso(r,'Não conseguimos mudar o papel.'))toast('Papel atualizado: '+NOMES[s.value])})}});
    });
  }

  // ---------- abrir o Painel carrega os dados reais ----------
  function aoAbrir(){
    if(!A().sessao)return;var pp=papel();if(['diacono','presbitero','pastor','admin'].indexOf(pp)<0)return;
    carregar();
    if(!eConselho()){var o=document.getElementById('ldOracao');if(o)o.innerHTML='<p class="ld-obs">Só pastores e presbíteros veem os motivos de oração e os pedidos de visita.</p>'}
  }
  var vl=document.getElementById('v-lider');
  if(vl)new MutationObserver(function(){if(!vl.hidden)aoAbrir()}).observe(vl,{attributes:true,attributeFilter:['hidden']});
})();
