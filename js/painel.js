/* Painel da liderança ligado ao banco (Supabase).
   Carrega os dados reais por cima dos dados de exemplo e salva cada ação. */
(function(){
  var sb=window.IPT_DB;if(!sb||!window.LD)return;
  var A=function(){return window.IPT_AUTH||{}};
  var CONSELHO=['presbitero','pastor','admin'];
  function papel(){var p=A().perfil;return p&&p.papel}
  function eConselho(){return (window.IPT_TEM||function(){return false})(CONSELHO)}
  function dig(z){return (z||'').replace(/\D/g,'')}
  function diasDesde(t){if(!t)return null;return Math.max(0,Math.floor((Date.now()-new Date(t).getTime())/864e5))}
  function quando(t){var d=diasDesde(t);return d===null?'':d===0?'hoje':d===1?'ontem':'há '+d+' dias'}
  function aviso(r,msg){if(r&&r.error){console.error(r.error);toast(msg||'Não conseguimos salvar. Tente de novo.');return false}return true}
  function iso(v){return window.isoDe?isoDe(v):null}
  function br(v){return window.deIso?deIso(v):''}

  var NOME={},PERFIL={};
  function nomeDe(id){return NOME[id]||'alguém da liderança'}
  function meuNome(){var p=A().perfil||{},u=(A().sessao||{}).user||{};return p.nome||NOME[u.id]||(u.email||'').split('@')[0]}
  // ---------- carregar ----------
  var snap={},carregando=false;
  function chave(tipo,o){return tipo+':'+o.id}
  function guardar(){snap={};
    LD.oracao.forEach(function(o){if(o.id)snap[chave('o',o)]=o.ok});
    LD.visitas.forEach(function(v){if(v.id)snap[chave('v',v)]=v.st});
    LD.servir.forEach(function(s){if(s.id)snap[chave('s',s)]=s.st});
    LD.pessoas.forEach(function(p){if(p.id)snap[chave('p',p)]=JSON.stringify([p.pg,!!p.vis,p.ok,p.trilha||null])});
  }
  function localDT(iso){var d=new Date(iso);d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,16)}
  function carregar(){
    if(carregando)return;carregando=true;
    var c=eConselho(),pc=(window.IPT_PODE||function(){return false})('cuidado'),pr=(window.IPT_PODE||function(){return false})('rol')||(window.IPT_PODE||function(){return false})('pessoas');
    var qO=pc?sb.from('motivos_oracao').select('*').order('criado_em',{ascending:false}).limit(100):Promise.resolve({data:[]});
    var qV=pc?sb.from('pedidos_visita').select('*').order('criado_em',{ascending:false}).limit(100):Promise.resolve({data:[]});
    var qP=pr?sb.from('membros').select('*').order('nome'):sb.from('pessoas_cuidado').select('*').order('nome');
    var qC=sb.from('contatos').select('membro_id,canal,nota,criado_em,quando,onde').order('criado_em',{ascending:false}).limit(1000);
    var qS=sb.from('servir').select('*').order('criado_em',{ascending:false}).limit(200);
    var qF=(window.IPT_PODE||function(){return false})('rol')?sb.from('filhos').select('*').order('nome'):Promise.resolve({data:[]});
    var qM=pc?sb.from('oracoes_feitas').select('motivo_id,user_id'):Promise.resolve({data:[]});
    var qN=sb.from('perfis').select('id,nome,email,papel,ministerio,funcoes');
    Promise.all([qO,qV,qP,qC,qS,qF,qM,qN]).then(function(r){
      carregando=false;
      r.forEach(function(x){if(x&&x.error)console.error(x.error)});
      var hist={};(r[3].data||[]).forEach(function(h){(hist[h.membro_id]=hist[h.membro_id]||[]).push([h.canal,quando(h.criado_em),[h.quando?'Marcada para '+new Date(h.quando).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'',h.onde?'em '+h.onde:'',h.nota||''].filter(Boolean).join(' · ')])});
      var ult={};(r[3].data||[]).forEach(function(h){if(!ult[h.membro_id])ult[h.membro_id]=h});
      NOME={};PERFIL={};(r[7].data||[]).forEach(function(p){NOME[p.id]=p.nome||(p.email||'').split('@')[0];PERFIL[p.id]=p});
      var eu=((A().sessao||{}).user||{}).id,marcas={};(r[6].data||[]).forEach(function(m){(marcas[m.motivo_id]=marcas[m.motivo_id]||[]).push(m.user_id)});
      LD.oracao=(r[0].data||[]).map(function(o){var q=marcas[o.id]||[];return {id:o.id,n:o.nome,d:quando(o.criado_em),t:o.texto,c:o.compartilhar,z:dig(o.whatsapp),ok:o.orado,eu:q.indexOf(eu)>=0,uids:q,quem:q.map(nomeDe)}});
      LD.visitas=(r[1].data||[]).map(function(v){return {marcada:v.marcada_em?localDT(v.marcada_em):'',id:v.id,por:v.status_por?nomeDe(v.status_por):'',quando:quando(v.status_em),n:v.nome,b:v.endereco||'',dias:[(v.dias||[]).join(', '),(v.turnos||[]).join(', ').toLowerCase()].filter(Boolean).join(' · '),m:v.motivo||'',st:v.status,z:dig(v.whatsapp)}});
      var pais={};(r[2].data||[]).forEach(function(m){pais[m.id]=m});
      var pes=(r[2].data||[]).map(function(m){
        var u=ult[m.id],ref=m.ultimo_contato||m.criado_em;
        var t=m.situacao==='nao_comungante'?'nao-comungante':(m.situacao==='frequentador'||m.situacao==='visitante')?'visitante':'comungante';
        return {id:m.id,uid:m.user_id||null,papel:m.user_id&&PERFIL[m.user_id]?PERFIL[m.user_id].papel:null,n:m.nome,t:t,lid:m.lider_de||'',dias:diasDesde(ref)||0,u:u?u.canal:'Cadastro',z:dig(m.whatsapp),
          nasc:br(m.nascimento),civil:m.estado_civil||'',end:[m.endereco,m.bairro].filter(Boolean).join(' · '),
          adm:m.admissao_tipo||'',dt:m.admissao_ano||(m.admissao_data?String(m.admissao_data).slice(0,4):''),
          fam:m.familia||(m.conjuge?m.conjuge+' (cônjuge)':''),vis:m.visita_ano||'',pg:!!m.pg,serve:false,ok:!!m.conferido,
          trilha:m.trilha||(t==='visitante'?[false,false,false,false]:null),h:hist[m.id]||[],
          sexo:m.sexo||'',admTipo:m.admissao_tipo||'',admData:m.admissao_data||'',demTipo:m.demissao_tipo||'',demData:m.demissao_data||'',saiu:!!m.demissao_tipo,foto:m.foto_path||null,fora:m.fora_do_rol||'',prof:m.profissao||'',trab:m.trabalho||'',servA:m.servir_areas||[],servO:m.servir_outro||'',esc:m.escolaridade||'',nat:m.naturalidade||'',mail:m.email||'',soc:m.sociedades||[]};
      });
      (r[5].data||[]).forEach(function(f){var pai=pais[f.responsavel_id];
        pes.push({id:null,fid:f.id,n:f.nome,t:'nao-comungante',dias:0,u:'',z:'',nasc:br(f.nascimento),civil:'',end:'',adm:f.batizado==='sim'?'Batismo infantil':'Batismo infantil (a realizar)',dt:'',fam:pai?'Filho(a) de '+pai.nome:'',vis:'',pg:false,serve:false,ok:true,h:[],
          sexo:f.sexo||'',bat:f.batizado,admTipo:f.admissao_tipo||'Batismo',admData:f.batismo_data||'',demTipo:f.demissao_tipo||'',demData:f.demissao_data||'',saiu:!!f.demissao_tipo})});
      LD.pessoas=pes;
      LD.servir=(r[4].data||[]).map(function(s){return {id:s.id,por:s.status_por?nomeDe(s.status_por):'',n:s.nome,f:s.frente||s.sobre||'',st:s.status,z:dig(s.whatsapp)}});
      var tg=document.querySelector('#v-lider .ld-tag');if(tg)tg.textContent='Acesso restrito';
      guardar();base();marcarPendentes();acessos();
    });
  }

  // ---------- salvar o que mudou (orado, status, plano de cuidado) ----------
  var base=window.ldMontar;
  window.ldMontar=function(){
    LD.visitas.forEach(function(v){if(v.id&&snap[chave('v',v)]!==v.st){snap[chave('v',v)]=v.st;v.por=meuNome();v.quando='agora';sb.from('pedidos_visita').update({status:v.st}).eq('id',v.id).then(aviso)}});
    LD.servir.forEach(function(s){if(s.id&&snap[chave('s',s)]!==s.st){snap[chave('s',s)]=s.st;sb.from('servir').update({status:s.st}).eq('id',s.id).then(aviso)}});
    LD.pessoas.forEach(function(p){if(!p.id)return;var k=chave('p',p),v=JSON.stringify([p.pg,!!p.vis,p.ok,p.trilha||null]);
      if(snap[k]!==v){snap[k]=v;
        if(!eConselho()){toast('Só o pastor e os presbíteros alteram o plano');return}
        sb.from('membros').update({pg:p.pg,visita_ano:p.vis||null,conferido:p.ok,trilha:p.trilha||null}).eq('id',p.id).then(aviso)}});
    base();marcarPendentes();
  };
  function marcarPendentes(){
    document.querySelectorAll('#rlLista .ld-pess').forEach(function(b){var m=/abrirFicha\((\d+)\)/.exec(b.getAttribute('onclick')||'');var p=m&&LD.pessoas[+m[1]];
      if(p&&p.papel==='pendente'&&!b.querySelector('.lib')){var t=document.createElement('span');t.className='ld-sel novo lib';t.textContent='Liberar acesso';b.appendChild(t)}});
  }

  var setO=window.setOracao;
  window.setOracao=function(i,v){
    var o=LD.oracao[i];if(!o||!o.id){setO(i,v);return}
    var eu=((A().sessao||{}).user||{}).id,quero=v==='orado';if(quero===o.eu)return;
    o.eu=quero;o.uids=o.uids||[];
    if(quero){o.uids.push(eu)}else{o.uids=o.uids.filter(function(x){return x!==eu})}
    o.quem=o.uids.map(function(x){return x===eu?meuNome():nomeDe(x)});ldMontar();
    var q=quero?sb.from('oracoes_feitas').insert({motivo_id:o.id}):sb.from('oracoes_feitas').delete().eq('motivo_id',o.id).eq('user_id',eu);
    q.then(function(r){if(!aviso(r,'Não conseguimos marcar. Tente de novo.')){carregar()}});
  };


  // ---------- registro no rol (para a estatística do Presbitério) ----------
  var ADM_C=['Profissão de fé','Batismo e profissão de fé','Transferência','Jurisdição a pedido','Jurisdição ex officio','Restauração','Designação do Presbitério'];
  var DEM_C=['Transferência','Falecimento','Exclusão','Ordenação','Rol separado'];
  var ADM_N=['Batismo','Transferência','Jurisdição ex officio'];
  var DEM_N=['Profissão de fé','Transferência','Falecimento','Exclusão'];
  function fichaRol(p){
    var box=document.getElementById('fcRol');
    if(!box){box=document.createElement('div');box.id='fcRol';box.className='ld-form';box.style.marginTop='14px';var ref=document.getElementById('fcPasso');ref.insertAdjacentElement('afterend',box)}
    if(!p||(!p.id&&!p.fid)||!(window.IPT_PODE||function(){return false})('rol')||p.t==='visitante'){box.hidden=true;return}
    box.hidden=false;var nc=!!p.fid||p.t==='nao-comungante',A=nc?ADM_N:ADM_C,D=nc?DEM_N:DEM_C;
    function op(l,v,vazio){return (vazio?'<option value="">'+vazio+'</option>':'')+l.map(function(k){return '<option'+(k===v?' selected':'')+'>'+k+'</option>'}).join('')+(v&&l.indexOf(v)<0?'<option selected>'+esc(v)+'</option>':'')}
    var TRAB={trabalho:'Trabalha',desempregado:'Desempregado(a)',estudante:'Estudante',aposentado:'Aposentado(a)',do_lar:'Trabalha em casa'};
    var serv=(p.servA||[]).concat(p.servO?[p.servO]:[]).filter(function(x,i,l){return x&&l.indexOf(x)===i});
    var lin=function(r,v){return v?'<div style="display:flex;gap:10px;padding:8px 0;border-top:1px solid var(--linha,#E3EAE5)"><span style="flex:0 0 42%;color:var(--t2);font-size:13.5px">'+r+'</span><b style="flex:1;font-weight:600;color:var(--v3);font-size:14.5px">'+esc(v)+'</b></div>':''};
    var dados='<h3 class="ld-h" style="margin-top:0">O que a pessoa preencheu</h3><div style="margin:0 0 18px">'+
      lin('Trabalho',TRAB[p.trab]||p.trab)+lin('Profissão',p.prof)+lin('Participa de',(p.soc||[]).join(', '))+lin('Quer servir em',serv.join(', '))+lin('Escolaridade',p.esc)+lin('Estado civil',p.civil)+lin('Nascimento',p.nasc)+lin('Naturalidade',p.nat)+lin('E-mail',p.mail)+
      (!p.trab&&!p.prof&&!serv.length?'<p class="ld-obs" style="margin:6px 0 0">Trabalho, profissão e área para servir aparecem aqui quando a pessoa atualizar o cadastro.</p>':'')+'</div>';
    box.innerHTML=dados+'<h3 class="ld-h" style="margin-top:0">Registro no rol</h3><p class="ld-obs">Usado no relatório estatístico ao Presbitério. '+(nc?'Membro não comungante.':'Membro comungante.')+'</p>'+
      '<div class="grupo"><span class="tit">Sexo</span><div class="ld-seg" id="frSexo"><button type="button" data-v="M">Masculino</button><button type="button" data-v="F">Feminino</button></div></div>'+
      '<div class="cad-2"><div class="grupo"><label for="frAdm">Admissão</label><select class="campo" id="frAdm">'+op(A,p.admTipo,'Não informada')+'</select></div>'+
      '<div class="grupo"><label for="frAdmD">'+(nc?'Data do batismo':'Data da admissão')+'</label><input class="campo cdata" id="frAdmD" inputmode="numeric" maxlength="10" placeholder="dd/mm/aaaa" value="'+br(p.admData)+'"></div></div>'+
      (nc?'':'<div class="grupo"><label for="frFora">Entra no rol de membros?</label><select class="campo" id="frFora"><option value="">Sim</option><option value="ministro"'+(p.fora?' selected':'')+'>Não: pastor ou ministro (membro do Presbitério)</option></select></div>')+
      '<details class="fr-saida" style="margin:6px 0 8px"><summary style="cursor:pointer;color:var(--tijolo);font-weight:600;padding:8px 0">Saída do rol · só o Conselho</summary>'+
      '<div class="cad-2"><div class="grupo"><label for="frDem">Saída do rol</label><select class="campo" id="frDem">'+op(D,p.demTipo,'Continua no rol')+'</select></div>'+
      '<div class="grupo"><label for="frDemD">Data da saída</label><input class="campo cdata" id="frDemD" inputmode="numeric" maxlength="10" placeholder="dd/mm/aaaa" value="'+br(p.demData)+'"></div></div></details>'+
      '<button class="bt-p" type="button" id="frSalvar" style="width:100%;margin-top:6px">Salvar registro</button>';
    var sx=p.sexo;function seg(){box.querySelectorAll('#frSexo button').forEach(function(b){b.classList.toggle('on',b.dataset.v===sx)})}
    box.querySelectorAll('#frSexo button').forEach(function(b){b.onclick=function(){sx=b.dataset.v;seg()}});seg();
    document.getElementById('frSalvar').onclick=function(){
      var g=function(id){return document.getElementById(id).value.trim()};
      var ad=g('frAdmD'),dd=g('frDemD'),adI=ad?isoDe(ad):null,ddI=dd?isoDe(dd):null;
      if(ad&&!adI||dd&&!ddI){toast('Confira a data: dia/mês/ano');return}
      if(g('frDem')&&!ddI){toast('Informe a data da saída');return}
      var fo=document.getElementById('frFora');
      var d=nc&&p.fid?{sexo:sx||null,admissao_tipo:g('frAdm')||null,batismo_data:adI,demissao_tipo:g('frDem')||null,demissao_data:g('frDem')?ddI:null}
                     :{sexo:sx||null,admissao_tipo:g('frAdm')||null,admissao_data:adI,demissao_tipo:g('frDem')||null,demissao_data:g('frDem')?ddI:null};
      if(adI&&!(nc&&p.fid))d.admissao_ano=null;
      if(fo&&!p.fid)d.fora_do_rol=fo.value||null;
      if(nc&&p.fid&&adI)d.batizado='sim';
      (p.fid?sb.from('filhos').update(d).eq('id',p.fid):sb.from('membros').update(d).eq('id',p.id)).then(function(r){
        if(!aviso(r,'Não conseguimos salvar o registro.'))return;
        if(fo&&!p.fid)p.fora=fo.value||'';if(window.ldMontar)ldMontar();
        p.sexo=sx||'';p.admTipo=d.admissao_tipo||'';p.admData=adI||'';p.demTipo=d.demissao_tipo||'';p.demData=d.demissao_data||'';p.saiu=!!d.demissao_tipo;
        if(p.admTipo){p.adm=p.admTipo;if(adI)p.dt=adI.slice(0,4)}
        toast('Registro salvo')})};
  }

  var NIV=['membro','lider','tesoureiro','diacono','presbitero','pastor','admin'];
  /* várias funções por pessoa: a principal (papel) é a de maior nível; todas ficam em funcoes */
  var FUNC_FIXAS=['membro','pastor','admin'];
  // cargos das diretorias (Manual Unificado das Sociedades Internas, art. 17): a permissão vem da sociedade (ump, saf, uph)
  var SOC_CARGOS=[['ump','UMP',[['presidente','Presidente'],['vice','Vice-presidente'],['secretario1','1º secretário'],['secretario2','2º secretário'],['tesoureiro','Tesoureiro']]],
    ['saf','SAF',[['presidente','Presidente'],['vice','Vice-presidente'],['secretario1','1ª secretária'],['secretario2','2ª secretária'],['tesoureiro','Tesoureira']]],
    ['uph','UPH',[['presidente','Presidente'],['vice','Vice-presidente'],['secretario1','1º secretário'],['secretario2','2º secretário'],['tesoureiro','Tesoureiro']]]];
  function cargoSoc(k){var p=String(k).split(':');if(p.length<2)return null;var s=SOC_CARGOS.filter(function(x){return x[0]===p[0]})[0];if(!s)return null;var c=s[2].filter(function(x){return x[0]===p[1]})[0];return c?{soc:s[1],n:c[1]}:null}
  window.IPT_SOC_CARGOS=SOC_CARGOS;
  function FUNCL(){var cfg=window.IPT_PERMS?IPT_PERMS():{},l=(cfg.funcoes||[]).map(function(f){return f.k});if(!l.length)l=['lider','lider_pg','recepcao','dep_infantil','coral','ump','saf','comunicacao','tesoureiro','diacono','presbitero','obra'];return ['membro'].concat(l.filter(function(k){return FUNC_FIXAS.indexOf(k)<0}),['pastor','admin'])}
  function nomeF(k){var cs=cargoSoc(k);if(cs)return cs.n+' da '+cs.soc;if(k==='membro')return 'Acesso liberado (membro)';if(k==='pastor')return 'Pastor';if(k==='admin')return 'Administrador';var cfg=window.IPT_PERMS?IPT_PERMS():{},f=(cfg.funcoes||[]).filter(function(x){return x.k===k})[0];return f?f.n:(NOMES_F[k]||k)}
  var PESO={membro:1,lider:2,tesoureiro:3,diacono:3,presbitero:4,pastor:5,admin:6};
  function funcoesDe(pf){var l=(pf&&pf.funcoes||[]).slice();if(pf&&pf.papel&&pf.papel!=='pendente'&&l.indexOf(pf.papel)<0)l.unshift(pf.papel);return l}
  function principal(l){var m='pendente',w=0;l.forEach(function(k){if((PESO[k]||0)>w){w=PESO[k];m=k}});if(m==='pendente'&&l.length)m='membro';return m}
  // "Participa de": sociedades e ministérios de que a pessoa faz parte (rol de cada sociedade). Não dá acesso a nada.
  var PART=[['UMP','UMP'],['SAF','SAF'],['UPH','UPH'],['Coral','Coral'],['Louvor','Louvor'],['Recepção','Recepção'],['Comunicação','Comunicação'],['Departamento infantil','Departamento infantil']];
  function participacoes(sec,ids){if(!ids.length)return;
    sb.from('membros').select('id,user_id,sociedades').in('user_id',ids).then(function(r){if(r.error){console.error(r.error);return}
      var M={};(r.data||[]).forEach(function(m){M[m.user_id]=m});
      sec.querySelectorAll('.fc-func[data-perfil]').forEach(function(box){var uid=box.dataset.perfil,m=M[uid],d=document.createElement('div');d.className='ld-acoes';d.style.display='block';
        if(!m){d.innerHTML='<p class="fc-gr">Participa de</p><p class="ld-obs" style="margin:4px 0 0">Ainda não fez o cadastro no rol. Depois do cadastro dá para marcar aqui de qual sociedade ou ministério participa.</p>'}
        else{var l=m.sociedades||[];d.innerHTML='<p class="fc-gr">Participa de <span style="text-transform:none;letter-spacing:0;font-weight:500">(é membro da sociedade; não dá acesso no app)</span></p><div class="cs-chk fc-func fc-part">'+
          PART.map(function(x){return '<label><input type="checkbox" value="'+esc(x[0])+'"'+(l.indexOf(x[0])>=0?' checked':'')+'> '+x[1]+'</label>'}).join('')+'</div>';
          d.querySelector('.fc-part').onchange=function(){var box2=this,sel=Array.prototype.map.call(box2.querySelectorAll('input:checked'),function(i){return i.value});
            var novo=(l.filter(function(x){return !PART.some(function(p){return p[0]===x})})).concat(sel);
            sb.from('membros').update({sociedades:novo}).eq('id',m.id).select('id').then(function(q){if(q.error||!q.data||!q.data.length){toast('Não foi possível salvar. Confira a internet e tente de novo.',4500);console.error(q.error);return}l=novo;m.sociedades=novo;toast('Salvo: '+(sel.length?sel.join(', '):'nenhuma sociedade'))})}}
        box.parentNode.appendChild(d)})})}
  function chipsFuncoes(id,l){if(l.length&&l.indexOf('membro')<0)l=['membro'].concat(l);
    function ck(k,rot,cheio){return '<label'+(cheio?' style="font-weight:700;width:100%"':'')+'><input type="checkbox" value="'+k+'"'+(l.indexOf(k)>=0?' checked':'')+'> '+rot+'</label>'}
    function tit(t){return '<p class="fc-gr">'+t+'</p>'}
    var socK=SOC_CARGOS.map(function(s){return s[0]}),base=FUNCL().filter(function(k){return socK.indexOf(k)<0}),usados={};
    var h=ck('membro',nomeF('membro'),true);usados.membro=1;
    h+=tit('Ofícios, ministérios e gestão')+base.filter(function(k){return k!=='membro'}).map(function(k){usados[k]=1;return ck(k,nomeF(k))}).join('');
    SOC_CARGOS.forEach(function(s){h+=tit('Diretoria da '+s[1])+s[2].map(function(c){var k=s[0]+':'+c[0];usados[k]=1;return ck(k,c[1])}).join('')});
    // funções antigas que a pessoa ainda tem (ex.: "Diretoria da SAF" sem cargo) aparecem para poder desmarcar
    var resto=l.filter(function(k){return !usados[k]});if(resto.length)h+=tit('Outras')+resto.map(function(k){return ck(k,nomeF(k))}).join('');
    return '<div class="cs-chk fc-func" id="'+id+'">'+h+'</div>'}
  (function(){var st=document.createElement('style');st.textContent='.fc-gr{width:100%;margin:12px 0 2px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--t2);font-weight:700}';document.head.appendChild(st)})();
  function lerFuncoes(box){var l=Array.prototype.map.call(box.querySelectorAll('input:checked'),function(i){return i.value});if(l.length>1&&l.indexOf('membro')<0)l.unshift('membro');return l}
  var NOMES_F={membro:'Membro',lider:'Líder de ministério',lider_pg:'Líder de PG',recepcao:'Recepção',dep_infantil:'Departamento infantil',coral:'Regente do coral',ump:'Diretoria UMP',saf:'Diretoria SAF',comunicacao:'Comunicação',tesoureiro:'Tesoureiro',diacono:'Diácono',presbitero:'Presbítero',pastor:'Pastor',admin:'Administrador'};
  function nomesDe(l){return l.length?l.map(nomeF).join(', '):'Aguardando liberação'}
  var abF=window.abrirFicha;
  window.abrirFicha=function(i){abF(i);var p=LD.pessoas[i],box=document.getElementById('fcAcesso');
    if(!box){box=document.createElement('div');box.id='fcAcesso';box.className='ld-form';box.style.marginTop='14px';var ref=document.getElementById('fcPasso');ref.insertAdjacentElement('afterend',box)}
    fichaRol(p);
    if(!p||!p.uid||!(window.IPT_TEM||function(){return false})('admin','pastor')){box.hidden=true;return}
    box.hidden=false;var pf=PERFIL[p.uid]||{};
    box.innerHTML='<h3 class="ld-h" style="margin-top:0">Acesso no app</h3><p class="ld-obs">'+(p.papel==='pendente'?'Esta pessoa entrou no app e está aguardando liberação. Confira o cadastro e escolha a função.':'Escolha o que esta pessoa pode ver no app.')+'</p>'+
      '<div class="grupo"><label>Funções (pode marcar mais de uma)</label>'+chipsFuncoes('fcFunc',funcoesDe(pf.papel?pf:{papel:p.papel}))+'</div>'+
      '<div class="grupo" id="fcMinG"'+(funcoesDe(pf.papel?pf:{papel:p.papel}).indexOf('lider')>=0?'':' hidden')+'><label for="fcMin">Ministério que lidera</label><input class="campo" id="fcMin" value="'+esc(pf.ministerio||p.lid||'')+'" placeholder="Ex.: Música, Comunicação, Visitação"></div>'+
      '<button class="bt-p" type="button" id="fcLib" style="width:100%;margin-top:6px">Salvar acesso</button>';
    var fbox=document.getElementById('fcFunc');fbox.onchange=function(){document.getElementById('fcMinG').hidden=lerFuncoes(fbox).indexOf('lider')<0};
    document.getElementById('fcLib').onclick=function(){
      var fs=lerFuncoes(fbox),pa=principal(fs),lid=fs.indexOf('lider')>=0,mi=lid?document.getElementById('fcMin').value.trim():null;
      if(lid&&!mi){toast('Escreva o ministério que a pessoa lidera');return}
      sb.from('perfis').update({papel:pa,ministerio:mi,funcoes:fs}).eq('id',p.uid).then(function(r){
        if(!aviso(r,'Não conseguimos salvar o acesso.'))return;
        p.papel=pa;PERFIL[p.uid]=Object.assign(pf,{papel:pa,ministerio:mi,funcoes:fs});
        sb.from('membros').update({lider_de:mi,conferido:pa!=='pendente'?true:p.ok}).eq('id',p.id).then(aviso);
        if(pa!=='pendente')p.ok=true;p.lid=mi||'';snap[chave('p',p)]=JSON.stringify([p.pg,!!p.vis,p.ok,p.trilha||null]);
        toast(pa==='pendente'?'Acesso em espera':'Acesso liberado: '+nomesDe(fs));fecharSheet();ldMontar();
      })};
  };

  var reg=window.registrarContato;
  window.registrarContato=function(){
    var p=window.fcAt;if(!p||!p.id){reg();return}
    var c=document.querySelector('#fcCanal .on').textContent,n=document.getElementById('fcNota').value.trim();
    var dias=parseInt(document.getElementById('fcProx').value,10)||15;
    var prox=new Date(Date.now()+dias*864e5).toISOString().slice(0,10);
    var qd=document.getElementById('fcQuando'),od=document.getElementById('fcOnde'),quandoV=c==='Visita'&&qd&&qd.value?new Date(qd.value).toISOString():null,ondeV=c==='Visita'&&od?od.value.trim()||null:null;
    sb.from('contatos').insert({membro_id:p.id,canal:c,nota:n||null,proximo_em:prox,quando:quandoV,onde:ondeV}).then(function(r){
      if(!aviso(r,'Não conseguimos registrar o contato.'))return;
      if(c==='Visita'&&eConselho())sb.from('membros').update({visita_ano:String(new Date().getFullYear())}).eq('id',p.id).then(aviso);
      reg();snap[chave('p',p)]=JSON.stringify([p.pg,!!p.vis,p.ok,p.trilha||null]);
    });
  };

  var sm=window.salvarMembro;
  window.salvarMembro=function(e){
    e.preventDefault();var g=function(id){return document.getElementById(id).value.trim()};
    if(!g('nmNome')){toast('Escreva o nome');return}
    if(!(window.IPT_PODE||function(){return false})('rol')){toast('Só quem cuida do rol adiciona pessoas');return}
    var tp=document.getElementById('nmTipo').value,ano=g('nmAno'),dt=iso(ano);
    var d={nome:g('nmNome'),situacao:tp==='nao-comungante'?'nao_comungante':'comungante',whatsapp:g('nmZap')||null,nascimento:iso(g('nmNasc')),
      estado_civil:g('nmCivil')||null,endereco:g('nmEnd')||null,admissao_tipo:document.getElementById('nmAdm').value,
      admissao_data:dt,admissao_ano:dt?null:(ano||null),familia:g('nmFam')||null,sexo:document.getElementById('nmSexo').value||null};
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
    var la=document.getElementById('msFixL').value.trim(),lb=document.getElementById('msPrepL').value.trim();
    if((la&&!/^https?:\/\//.test(la))||(lb&&!/^https?:\/\//.test(lb))){toast('O link precisa começar com https://');return}
    sb.from('musicas_semana').upsert({semana:segunda(),fixacao:a||null,preparacao:b||null,fixacao_link:la||null,preparacao_link:lb||null}).then(function(r){if(aviso(r,'Não conseguimos salvar as músicas.')){window.CD_MUS_LINK=[la,lb];sMus();if(window.musLinks)musLinks()}});
  };

  // ---------- avisos e músicas para todos ----------
  window.muralExtras=function(lista){
    var l=document.querySelector('#mu-avisos .mu-lista');if(!l)return;
    lista.slice().reverse().forEach(function(a){
      if(l.querySelector('[data-aviso="'+a.id+'"]'))return;
      var d=document.createElement('div');d.className='mu-item';d.dataset.aviso=a.id;
      d.innerHTML='<span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 5h16v11H8l-4 4z"/></svg></span><div><small>Aviso</small><b></b><span></span></div>';
      d.querySelector('b').textContent=a.titulo;d.querySelector(':scope > div > span').textContent=a.texto||'';
      // aviso com link: o cartão inteiro leva até lá (link do próprio app, como #semana-oracao, ou um site)
      if(a.link){d.classList.add('mu-link');d.setAttribute('role','link');d.tabIndex=0;var ir=function(){var k=String(a.link);if(/^#/.test(k)){if(location.hash===k){location.hash='';setTimeout(function(){location.hash=k},30)}else location.hash=k}else window.open(k,'_blank','noopener')};
        d.onclick=ir;d.onkeydown=function(e){if(e.key==='Enter')ir()};var c=document.createElement('span');c.className='mu-seta';c.setAttribute('aria-hidden','true');c.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg>';d.appendChild(c)}
      l.insertBefore(d,l.firstChild);
    });
  };
  sb.from('avisos').select('*').eq('ativo',true).order('criado_em',{ascending:false}).limit(20).then(function(r){if(r.data&&r.data.length)muralExtras(r.data)});
  sb.from('musicas_semana').select('*').eq('semana',segunda()).maybeSingle().then(function(r){
    var m=r.data;if(!m||!window.CD_MUS||!window.cdSemana)return;
    CD_MUS[cdSemana()]=[m.fixacao||'',m.preparacao||''];window.CD_MUS_LINK=[m.fixacao_link||'',m.preparacao_link||''];var la=document.getElementById('msFixL'),lb=document.getElementById('msPrepL');if(la)la.value=m.fixacao_link||'';if(lb)lb.value=m.preparacao_link||'';if(window.musLinks)musLinks();
    var a=document.getElementById('msFix'),b=document.getElementById('msPrep');if(a)a.value=m.fixacao||'';if(b)b.value=m.preparacao||'';
    var x=document.getElementById('ovMusFix');if(x)x.textContent=m.fixacao||'A definir';var y=document.getElementById('ovMusPrep');if(y)y.textContent=m.preparacao||'A definir';
  });

  var css=document.createElement('style');css.textContent='.ld-abas.ld-abas6{display:flex;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}.ld-abas.ld-abas6::-webkit-scrollbar{display:none}.ld-abas.ld-abas6 button{flex:0 0 auto;padding-left:16px;padding-right:16px}#ld-acessos .ld-acoes select{margin-top:4px}#mu-avisos .mu-item.mu-link{cursor:pointer}#mu-avisos .mu-seta{margin-left:auto;align-self:center;color:var(--v2);flex:none;width:36px;height:36px;border-radius:50%;background:#E8F0EA;display:grid;place-items:center}';document.head.appendChild(css);
  // ---------- Acessos: o Conselho define quem é pastor, presbítero, diácono e líder ----------
  var NOMES={pendente:'Aguardando liberação',membro:'Membro',lider:'Líder de ministério',lider_pg:'Líder de PG',recepcao:'Recepção',dep_infantil:'Departamento infantil',coral:'Regente do coral',ump:'Diretoria UMP',saf:'Diretoria SAF',comunicacao:'Comunicação',tesoureiro:'Tesoureiro',diacono:'Diácono',presbitero:'Presbítero',pastor:'Pastor',admin:'Administrador',obra:'Comissão da reforma'};
  function acessos(){
    var abas=document.querySelector('.ld-abas');if(!abas)return;
    var bt=abas.querySelector('[data-ld="acessos"]'),sec=document.getElementById('ld-acessos');
    if(!(window.IPT_TEM||function(){return false})('admin','pastor')){if(bt)bt.hidden=true;if(sec)sec.hidden=true;return}
    if(!bt){bt=document.createElement('button');bt.dataset.ld='acessos';bt.textContent='Acessos';bt.onclick=function(){ldAba('acessos')};abas.appendChild(bt);abas.classList.add('ld-abas6')}
    bt.hidden=false;
    if(!sec){sec=document.createElement('section');sec.className='ld-painel';sec.id='ld-acessos';sec.hidden=true;
      document.getElementById('ld-avisos').insertAdjacentElement('afterend',sec)}
    sb.from('perfis').select('id,email,nome,papel,funcoes').order('email').then(function(r){
      if(r.data)r.data.sort(function(a,b){return (a.papel==='pendente'?0:1)-(b.papel==='pendente'?0:1)});
      if(!aviso(r,'Não conseguimos carregar os acessos.'))return;
      sec.innerHTML='<h3 class="ld-h">Quem acessa o quê</h3><p class="ld-obs">Aqui aparece quem já entrou no app pelo menos uma vez. Marque as funções de cada pessoa; ela pode ter mais de uma. Pastor e presbíteros veem tudo; diáconos veem nomes e contatos para o cuidado; a Comissão da reforma edita a página da obra.</p>'+
        '<p class="ld-obs" style="margin:0 0 10px"><b>Funções dão acesso a áreas do app</b> (diretoria, liderança). Quem só participa de uma sociedade ou ministério não precisa de função: isso fica em Painel › Sociedades e ministérios.</p>'+
        '<input class="campo" id="acBusca" placeholder="Buscar pelo nome ou e-mail" style="margin:0 0 10px">'+
        '<div class="ld-lista ac-lista">'+(r.data||[]).map(function(p){var fs=funcoesDe(p);
          return '<details class="ld-card ac-p" data-busca="'+esc(((p.nome||'')+' '+p.email).toLowerCase())+'"><summary><span class="ac-q"><b>'+esc(p.nome||'Sem nome')+'</b><small>'+esc(p.email)+'</small>'+
            '<em class="ac-f'+(p.papel==='pendente'?' pend':'')+'">'+(p.papel==='pendente'?'Aguarda liberação':esc(nomesDe(fs)))+'</em></span><i class="ac-seta">›</i></summary>'+
            '<div class="ac-corpo"><div class="ld-acoes"><input class="campo" data-nome="'+p.id+'" value="'+esc(p.nome||'')+'" placeholder="Nome que aparece para a liderança" aria-label="Nome de '+esc(p.email)+'"></div>'+
            '<div class="ld-acoes" style="display:block">'+chipsFuncoes('fa-'+p.id,fs).replace('class="cs-chk fc-func"','class="cs-chk fc-func" data-perfil="'+p.id+'"')+'</div></div></details>'}).join('')+'</div>'+
        '<style>.ac-p{padding:0!important}.ac-p summary{list-style:none;display:flex;align-items:center;gap:10px;padding:14px 16px;cursor:pointer}.ac-p summary::-webkit-details-marker{display:none}'+
        '.ac-q{flex:1;min-width:0}.ac-q b{display:block;color:var(--v3);font-size:16px}.ac-q small{display:block;color:var(--t2);font-size:13px;overflow:hidden;text-overflow:ellipsis}'+
        '.ac-f{display:inline-block;margin-top:6px;font-style:normal;font-size:12px;font-weight:600;color:var(--v2);background:rgba(44,133,99,.08);padding:3px 10px;border-radius:999px}.ac-f.pend{color:#fff;background:var(--tijolo,#B5653F)}'+
        '.ac-seta{font-style:normal;color:var(--v2);font-size:22px;transition:transform .2s}.ac-p[open] .ac-seta{transform:rotate(90deg)}.ac-corpo{padding:0 16px 14px;border-top:1px solid var(--linha,#E3EAE5)}</style>';
      participacoes(sec,(r.data||[]).map(function(p){return p.id}));
      var bu=document.getElementById('acBusca');if(bu)bu.oninput=function(){var q=bu.value.trim().toLowerCase();sec.querySelectorAll('.ac-p').forEach(function(d){d.hidden=q&&d.dataset.busca.indexOf(q)<0})};
      sec.querySelectorAll('input[data-nome]').forEach(function(x){x.onchange=function(){
        sb.from('perfis').update({nome:x.value.trim()||null}).eq('id',x.dataset.nome).then(function(r){if(aviso(r,'Não conseguimos salvar o nome.')){NOME[x.dataset.nome]=x.value.trim();toast('Nome salvo');var d=x.closest('.ac-p');if(d)d.querySelector('.ac-q b').textContent=x.value.trim()||'Sem nome'}})}});
      sec.querySelectorAll('.fc-func[data-perfil]').forEach(function(s){s.onchange=function(){
        var eu=(A().sessao||{}).user;var id=s.dataset.perfil,fs=lerFuncoes(s),pa=principal(fs);
        if(eu&&eu.id===id&&!fs.some(function(k){return CONSELHO.indexOf(k)>=0})&&!confirm('Você vai tirar o seu próprio acesso ao Painel. Continuar?')){carregar();return}
        sb.from('perfis').update({papel:pa,funcoes:fs}).eq('id',id).then(function(r){if(aviso(r,'Não conseguimos mudar as funções.')){toast('Funções: '+nomesDe(fs));var em=s.closest('.ac-p');em=em&&em.querySelector('.ac-f');if(em){em.textContent=nomesDe(fs);em.classList.toggle('pend',pa==='pendente')}}})}});
    });
  }

  // ---------- abrir o Painel carrega os dados reais ----------
  function aoAbrir(){
    if(!A().sessao)return;if(!(window.IPT_PAINEL_PODE&&IPT_PAINEL_PODE()))return;
    LD.restrito=!(window.IPT_PODE||function(){return false})('cuidado');carregar();
    var Q={cuidado:(window.IPT_PODE||function(){return false})('cuidado'),acomp:(window.IPT_PODE||function(){return false})('pessoas'),rol:(window.IPT_PODE||function(){return false})('rol'),servir:(window.IPT_PODE||function(){return false})('servir'),avisos:(window.IPT_PODE||function(){return false})('avisos'),acessos:(window.IPT_TEM||function(){return false})('admin','pastor')};
    Object.keys(Q).forEach(function(k){var b=document.querySelector('.ld-abas [data-ld="'+k+'"]');if(b)b.hidden=!Q[k]});
    if(window.IPT_PAINEL&&IPT_PAINEL.inicio)setTimeout(IPT_PAINEL.inicio,60)
  }
  var vl=document.getElementById('v-lider'),relogio=null;
  function aberto(){return vl&&!vl.hidden&&!document.hidden&&!window.sheetAberta&&!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#ld-acessos'))}
  setInterval(function(){if(aberto())carregar()},45000);
  document.addEventListener('visibilitychange',function(){if(aberto())carregar()});
  if(vl)new MutationObserver(function(){if(!vl.hidden)aoAbrir()}).observe(vl,{attributes:true,attributeFilter:['hidden']});
})();
