/* Painel › Conselho › Relatório anual ao Presbitério
   Modelo da IPB (CSM-IPB 2021 v.8.0): "Relatório do Conselho" + "Informações Cadastrais e Estatísticas".
   Rol (III), liderança, reuniões, visitas e financeiro (IV) vêm do app; o resto o Conselho preenche e fica salvo por ano. */
(function(){
  var sb=window.IPT_DB;if(!sb)return;
  var $=function(id){return document.getElementById(id)};
  function e(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function ok(r,msg){if(r&&r.error){console.error(r.error);toast(msg||'Não conseguimos salvar. Tente de novo.');return false}return true}
  function papel(){var p=(window.IPT_AUTH||{}).perfil;return p&&p.papel}
  function eConselho(){return (window.IPT_TEM||function(){return false})('presbitero','pastor','admin')}

  var PADRAO={nome:'Primeira Igreja Presbiteriana do Tabuleiro',endereco:'R. Mensageiro José Raimundo dos Santos',numero:'205A',bairro:'Tabuleiro dos Martins',cidade:'Maceió',uf:'AL',cep:'57081-572',
    cnpj:'46.374.276/0001-30',telefone:'(82) 99621-0019',email:'conselho.1ipt@gmail.com',site:'linktr.ee/iptabuleiro',local:'Maceió',est_ed:'1',reforma_andamento:'Reforma do espaço da igreja'};

  // ---------- campos (numeração do modelo da IPB) ----------
  // t: sn = Sim/Não · n = número · x = texto · a = texto longo
  var BLOCOS=[
    {t:'I · Identificação da Igreja',c:[['sinodo','Sínodo','x'],['presbiterio','Presbitério','x'],['nome','Nome da Igreja','x'],['endereco','Endereço','x'],['numero','Nº','x'],['complemento','Complemento','x'],['bairro','Bairro','x'],['cidade','Cidade','x'],['uf','UF','x'],['cep','CEP','x'],['telefone','Telefone','x'],['email','E-mail','x'],['data_org','Data de organização','x'],['cnpj','CNPJ','x'],['site','Site','x']]},
    {t:'1 · Organização',c:[['o11','1.1. Os imóveis estão documentados?','sn'],['o12','1.2. Há inventário dos móveis e utensílios?','sn'],['o13','1.3. Os róis de membros estão atualizados?','sn'],
      ['o14ir','1.4. Apresentou declaração do ano anterior: Imposto de Renda?','sn'],['o14rais','1.4. RAIS?','sn'],['o14dirf','1.4. DIRF?','sn'],['o15','1.5. Inventário atualizado?','sn'],['o16','1.6. Quantas congregações da Igreja?','n']]},
    {t:'2 · Supervisão espiritual',c:[['ceia_grupos','2.1.1. Nº de celebrações da Santa Ceia em grupos','n'],['ceia_ind','2.1.1. Nº de ministrações da Ceia a indivíduos','n'],
      ['ativ_evang','2.2.1. Nº de atividades evangelísticas','n'],['biblias','2.2.2. Bíblias distribuídas','n'],['nts','2.2.2. Novos Testamentos','n'],['folhetos','2.2.2. Folhetos','n'],['outras_lit','2.2.2. Outras literaturas','n'],
      ['jmn','2.2.3. Trabalho missionário com a JMN','sn'],['apmt','2.2.3. Com a APMT','sn'],['pmc','2.2.3. Parceria com o PMC','sn'],['plantacao','2.2.3. Plantação de igrejas','sn'],['outra_miss','2.2.4. Outra participação missionária','x'],
      ['ed_prof','2.3.1. Treinamento para professores da Escola Dominical?','sn'],['ed_musica','2.3.2. Para a equipe de música?','sn'],['ed_oficiais','2.3.3. Para oficiais (presbíteros e diáconos)?','sn'],['ed_lideranca','2.3.4. Para a liderança?','sn'],
      ['corais','2.3.5. Nº de grupos corais','n'],['conjuntos','2.3.6. Nº de conjuntos musicais','n'],['discipulados','2.3.7. Nº de discipulados realizados','n'],
      ['atos_jd','2.4.1. Atos beneficentes da Junta Diaconal','n'],['atos_outros','2.4.1. Atos beneficentes de outros departamentos','n'],
      ['visitas_of','2.4.2. Visitas feitas por presbíteros e diáconos','n','auto'],['visitas_outros','2.4.2. Visitas de outros departamentos','n']]},
    {t:'3 · Supervisão administrativa',c:[['dizimo_sc','3.1. Enviou fielmente os Dízimos dos Dízimos à Tesouraria da IPB?','sn'],
      ['r_conselho','3.2. Reuniões do Conselho','n','auto'],['r_jd','3.3. Reuniões da Junta Diaconal','n'],['r_ag','3.4. Assembleias Gerais','n','auto'],['r_mesa','3.5. Mesa Administrativa da Congregação','n'],['r_contas','3.6. Comissão de Exame de Contas','n'],
      ['balancetes','3.7. Houve exame/aprovação dos balancetes da tesouraria?','sn'],['mandatos','3.8. Há oficiais com mandato a vencer no ano seguinte?','sn'],['mand_presb','3.8. Presbíteros (nº)','n'],['mand_diac','3.8. Diáconos (nº)','n'],
      ['livros_soc','3.9. Exame dos livros e relatórios das sociedades?','sn'],['conselheiros','3.10. Houve nomeação de conselheiros às sociedades?','sn'],['conselheiros_quais','3.10. Quais?','x'],
      ['extra_locais','3.11. Houve contribuição para causas extra-locais?','sn'],['extra_quais','3.11. Quais?','x'],
      ['previdencia','3.12. Contribuiu com a Previdência Social do(s) pastor(es)?','sn'],['fap','3.12. FAP?','sn'],['ipbprev','3.12. IPB-PREV?','sn'],
      ['reforma_projeto','3.13. Reforma e/ou construção em projeto','x'],['reforma_andamento','3.14. Reforma e/ou construção em andamento','x']]},
    {t:'4 · Planejamento estratégico',c:[['planejamento','4.1. A Igreja tem planejamento estratégico?','sn'],['obj_alc','4.2. Objetivos propostos e alcançados','a'],['obj_nao','4.3. Objetivos propostos e NÃO alcançados (e as dificuldades)','a']]},
    {t:'5 · Patrimônio',c:[['seguro','5.1. Tem seguro do bem patrimonial?','sn'],['alvara','5.2. Tem alvará de funcionamento?','sn'],['bombeiros','5.3. Licença do Corpo de Bombeiros em dia?','sn'],['certificado','5.4. Tem certificado digital?','sn']]},
    {t:'II · Estrutura da comunidade',c:[['lid_pastores','Pastores','n','auto'],['lid_licenciados','Licenciados','n'],['lid_presbiteros','Presbíteros','n','auto'],['lid_diaconos','Diáconos','n','auto'],['lid_evangelistas','Evangelistas','n'],['lid_missionarios','Missionários','n'],['lid_candidatos','Candidatos','n'],
      ['est_congregacoes','Congregações da Igreja','n'],['est_pontos','Pontos de pregação','n'],['est_ed','Escolas Dominicais','n'],['est_prof_ed','Professores da Escola Dominical','n'],['est_alunos','Alunos da Escola Dominical (ano atual)','n'],['est_alunos_ant','Alunos da Escola Dominical (ano anterior)','n'],
      ['ucp','UCP · membros','n'],['upa','UPA · membros','n'],['ump','UMP · membros','n'],['saf','SAF · membros','n'],['uph','UPH · membros','n'],['outras_soc','Outros departamentos · membros','n']]},
    {t:'IV · Financeiro (saldo e previsão)',c:[['saldo_anterior','Saldo em 31/12 do ano anterior (R$)','x'],
      ['prev_saldo','Previsão · saldo inicial (R$)','x']].concat(['Dízimos','Ofertas','Ofertas Missionárias','Ofertas Específicas','Receitas Financeiras','Empréstimos IPB / JPEF','Parcerias','Outras Receitas'].map(function(k,i){return ['prev_r'+i,'Previsão · '+k+' (R$)','x']}))
      .concat(['Patrimônio','Causas Locais','Evangelismo Local','Missões','Ação Social','Sustento Pastoral','Verba Presbiterial','Dízimo ao Supremo Concílio','Empréstimos IPB / JPEF','Outras Despesas'].map(function(k,i){return ['prev_d'+i,'Previsão · '+k+' (R$)','x']}))},
    {t:'VI · Informações finais',c:[['sec_nome','Secretário do Conselho','x'],['sec_endereco','Endereço do secretário','x'],['sec_bairro','Bairro','x'],['sec_cidade','Cidade','x'],['sec_uf','UF','x'],['sec_cep','CEP','x'],['sec_cel','Celular','x'],['sec_email','E-mail','x'],['local','Local','x'],['data','Data','x']]}
  ];
  var IDENT=['sinodo','presbiterio','nome','endereco','numero','complemento','bairro','cidade','uf','cep','telefone','email','data_org','cnpj','site','sec_nome','sec_endereco','sec_bairro','sec_cidade','sec_uf','sec_cep','sec_cel','sec_email','local'];

  // ---------- cálculo do rol ----------
  function ano4(v){return v?+String(v).slice(0,4):null}
  var ADM_C={'Profissão de fé':'pf','Batismo e profissão de fé':'pfb','Transferência':'tr','Jurisdição a pedido':'jur','Jurisdição ex officio':'jur','Jurisdição':'jur','Restauração':'rest','Designação do Presbitério':'desig'};
  var DEM_C={'Transferência':'tr','Falecimento':'fal','Exclusão':'exc','Ordenação':'ord'};
  var ADM_N={'Batismo':'bat','Batismo infantil':'bat','Transferência':'tr','Jurisdição ex officio':'jur','Jurisdição':'jur'};
  var DEM_N={'Profissão de fé':'pf','Transferência':'tr','Falecimento':'fal','Exclusão':'exc'};
  function zero(keys){var o={};keys.forEach(function(k){o[k]={M:0,F:0,X:0}});return o}
  function soma(o,k,sx){if(!o[k])return;o[k][sx==='M'||sx==='F'?sx:'X']++}
  function calcular(Y,membros,filhos){
    var C={adm:zero(['pf','pfb','tr','jur','rest','desig']),dem:zero(['tr','fal','exc','ord']),sep:{M:0,F:0,X:0},atual:{M:0,F:0,X:0}};
    var N={adm:zero(['bat','tr','jur']),dem:zero(['pf','tr','fal','exc']),atual:{M:0,F:0,X:0}};
    var semSexo=[],semData=[];
    function ativo(admAno,demAno){return (admAno==null||admAno<=Y)&&(demAno==null||demAno>Y)}
    membros.forEach(function(m){
      if(m.situacao==='frequentador'||m.situacao==='visitante'||m.fora_do_rol)return;
      var nc=m.situacao==='nao_comungante',admA=ano4(m.admissao_data)||(m.admissao_ano?+m.admissao_ano:null),demA=ano4(m.demissao_data),sx=m.sexo;
      var G=nc?N:C,AM=nc?ADM_N:ADM_C,DM=nc?DEM_N:DEM_C;
      if(admA===Y&&AM[m.admissao_tipo])soma(G.adm,AM[m.admissao_tipo],sx);
      if(demA===Y&&DM[m.demissao_tipo])soma(G.dem,DM[m.demissao_tipo],sx);
      if(!nc&&m.demissao_tipo==='Rol separado'&&(demA==null||demA<=Y))C.sep[sx==='M'||sx==='F'?sx:'X']++;
      if(ativo(admA,demA)){G.atual[sx==='M'||sx==='F'?sx:'X']++;if(!sx)semSexo.push(m.nome);if(admA==null&&!nc)semData.push(m.nome)}
    });
    filhos.forEach(function(f){
      if(f.batizado!=='sim'&&!f.batismo_data)return;
      var admA=ano4(f.batismo_data),demA=ano4(f.demissao_data),sx=f.sexo;
      if(admA===Y)soma(N.adm,ADM_N[f.admissao_tipo]||'bat',sx);
      if(demA===Y&&DEM_N[f.demissao_tipo])soma(N.dem,DEM_N[f.demissao_tipo],sx);
      if(ativo(admA,demA)){N.atual[sx==='M'||sx==='F'?sx:'X']++;if(!sx)semSexo.push(f.nome)}
    });
    function dif(G){var d={M:0,F:0,X:0};['M','F','X'].forEach(function(s){var a=0,b=0;Object.keys(G.adm).forEach(function(k){a+=G.adm[k][s]});Object.keys(G.dem).forEach(function(k){b+=G.dem[k][s]});d[s]=a-b});return d}
    C.dif=dif(C);N.dif=dif(N);
    return {C:C,N:N,semSexo:semSexo,semData:semData};
  }
  function t(o){return (o.M||0)+(o.F||0)+(o.X||0)}

  // ---------- estado ----------
  var R={ano:null,d:{},calc:null,fin:null,auto:{},anterior:null};
  function anoPadrao(){var d=new Date();return d.getMonth()<3?d.getFullYear()-1:d.getFullYear()}
  function num(v){if(v===''||v==null)return null;var n=Number(String(v).replace(/\./g,'').replace(',','.'));return isNaN(n)?null:n}

  function carregar(Y){
    var ini=Y+'-01-01',fim=Y+'-12-31';
    return Promise.all([
      sb.from('relatorios_presbiterio').select('*').in('ano',[Y,Y-1]),
      sb.from('membros').select('nome,sexo,situacao,admissao_tipo,admissao_data,admissao_ano,demissao_tipo,demissao_data'),
      sb.from('filhos').select('nome,sexo,batizado,batismo_data,admissao_tipo,demissao_tipo,demissao_data'),
      sb.from('perfis').select('papel'),
      sb.from('reunioes').select('tipo,status,data').gte('data',ini).lte('data',fim),
      sb.from('contatos').select('canal,criado_em').eq('canal','Visita').gte('criado_em',ini).lte('criado_em',fim+'T23:59:59'),
      sb.from('lancamentos').select('tipo,categoria,valor').gte('data',ini).lte('data',fim)
    ]).then(function(r){
      for(var i=0;i<r.length;i++)if(r[i].error){console.error(r[i].error);toast('Não conseguimos carregar os dados do relatório.');throw r[i].error}
      var atual=(r[0].data||[]).filter(function(x){return x.ano===Y})[0],ant=(r[0].data||[]).filter(function(x){return x.ano===Y-1})[0];
      R.ano=Y;R.anterior=ant?ant.dados:null;
      R.d=atual?Object.assign({},atual.dados):Object.assign({},PADRAO,R.anterior?pick(R.anterior,IDENT):{});
      R.calc=calcular(Y,r[1].data||[],r[2].data||[]);
      var pp=r[3].data||[],cont=function(k){return pp.filter(function(p){return p.papel===k}).length};
      var re=r[4].data||[];
      R.auto={lid_pastores:cont('pastor'),lid_presbiteros:cont('presbitero'),lid_diaconos:cont('diacono'),
        r_conselho:re.filter(function(x){return x.tipo==='conselho'&&x.status!=='convocada'}).length,r_ag:re.filter(function(x){return x.tipo==='assembleia'&&x.status!=='convocada'}).length,
        visitas_of:(r[5].data||[]).length};
      Object.keys(R.auto).forEach(function(k){if(R.d[k]==null||R.d[k]==='')R.d[k]=String(R.auto[k])});
      if(R.d.saldo_anterior==null&&R.anterior&&R.anterior.saldo_final!=null)R.d.saldo_anterior=R.anterior.saldo_final;
      R.fin=IPT_PDF.ipb(r[6].data||[]);
      // comungantes/não comungantes do ano anterior: do relatório anterior salvo, se houver
      var A=R.anterior&&R.anterior.rol_atual;
      R.rolAnt=A?{C:A.C,N:A.N,fonte:'relatório de '+(Y-1)}:{C:sub(R.calc.C.atual,R.calc.C.dif),N:sub(R.calc.N.atual,R.calc.N.dif),fonte:'calculado pelo app'};
    });
  }
  function pick(o,ks){var r={};ks.forEach(function(k){if(o[k]!=null&&o[k]!=='')r[k]=o[k]});return r}
  function sub(a,b){return {M:(a.M||0)-(b.M||0),F:(a.F||0)-(b.F||0),X:(a.X||0)-(b.X||0)}}
  function add(a,b){return {M:(a.M||0)+(b.M||0),F:(a.F||0)+(b.F||0),X:(a.X||0)+(b.X||0)}}

  // ---------- tela ----------
  var css=document.createElement('style');
  css.textContent='.rp details{background:#fff;border-radius:16px;box-shadow:var(--sombra);margin-top:8px}.rp summary{padding:14px;font-weight:700;color:var(--v3);cursor:pointer;list-style:none;display:flex;justify-content:space-between}.rp summary::after{content:"+";color:var(--v2)}.rp details[open] summary::after{content:"−"}.rp .corpo{padding:0 14px 14px}'+
    '.rp .sn{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--linha);font-size:14px}.rp .sn .ld-seg{flex:0 0 auto;min-width:130px}'+
    '.rp .auto{font-size:11px;color:var(--v2);font-weight:600;margin-left:4px}.rp table{width:100%;border-collapse:collapse;font-size:13px;margin-top:6px}.rp th,.rp td{padding:5px 4px;border-bottom:1px solid var(--linha);text-align:right}.rp th:first-child,.rp td:first-child{text-align:left}.rp th{color:var(--t2);font-weight:600;font-size:12px}.rp tr.tot td{font-weight:700;color:var(--v3)}'+
    '.rp .alerta{background:rgba(217,130,43,.12);color:#8a4b12;border-radius:12px;padding:10px 12px;font-size:13px;margin-top:8px}.rp .grupo{margin-bottom:8px}.rp .campo{background:var(--papel)}.rp .corpo{display:grid;grid-template-columns:1fr 1fr;gap:0 10px;align-items:end}.rp .corpo>*{grid-column:1/-1}.rp .corpo>.meia{grid-column:auto}.rp .barra{position:sticky;bottom:0;background:var(--papel);box-shadow:0 -8px 12px var(--papel);padding:10px 0 4px;display:flex;gap:8px}.rp .barra button{flex:1;min-height:46px}';
  document.head.appendChild(css);

  function sheet(){
    var s=$('sh-relpresb');if(s)return s;
    s=document.createElement('div');s.className='sheet';s.id='sh-relpresb';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');
    s.innerHTML='<div class="alca"></div><h2>Relatório anual ao Presbitério</h2><div class="rp" id="rpCorpo"></div>';
    ($('sh-entrar')||document.body.lastElementChild).insertAdjacentElement('afterend',s);return s;
  }
  function campoHTML(c){
    var k=c[0],v=R.d[k],auto=c[3]==='auto'?'<span class="auto">· do app: '+R.auto[k]+'</span>':'';
    if(c[2]==='sn')return '<div class="sn"><span>'+e(c[1])+'</span><div class="ld-seg" data-k="'+k+'"><button type="button" data-v="sim"'+(v==='sim'?' class="on"':'')+'>Sim</button><button type="button" data-v="nao"'+(v==='nao'?' class="on"':'')+'>Não</button></div></div>';
    if(c[2]==='a')return '<div class="grupo"><label for="rp_'+k+'">'+e(c[1])+'</label><textarea class="msg curto" id="rp_'+k+'" data-k="'+k+'">'+e(v||'')+'</textarea></div>';
    return '<div class="grupo'+(c[2]==='n'?' meia':'')+'"><label for="rp_'+k+'">'+e(c[1])+auto+'</label><input class="campo" id="rp_'+k+'" data-k="'+k+'"'+(c[2]==='n'?' inputmode="numeric"':'')+' value="'+e(v==null?'':v)+'"></div>';
  }
  function linhaRol(rot,o){return '<tr><td>'+rot+'</td><td>'+o.M+'</td><td>'+o.F+'</td><td>'+t(o)+'</td></tr>'}
  function rolHTML(){
    var c=R.calc,C=c.C,N=c.N,antC=R.rolAnt.C,antN=R.rolAnt.N,atC=add(antC,C.dif),atN=add(antN,N.dif);
    var h='<p class="ld-obs">Calculado do rol do app pelas datas de admissão e de saída em '+R.ano+'. Para corrigir, abra a ficha da pessoa no Rol › Registro no rol.</p>';
    h+='<table><tr><th>Comungantes</th><th>Masc.</th><th>Fem.</th><th>Total</th></tr>'+
      [['Admissão · profissão de fé','pf'],['Admissão · profissão de fé e batismo','pfb'],['Admissão · transferência','tr'],['Admissão · jurisdição','jur'],['Admissão · restauração','rest'],['Admissão · designação do Presbitério','desig']].map(function(x){return linhaRol(x[0],C.adm[x[1]])}).join('')+
      [['Demissão · transferência','tr'],['Demissão · falecimento','fal'],['Demissão · exclusão','exc'],['Demissão · ordenação','ord']].map(function(x){return linhaRol(x[0],C.dem[x[1]])}).join('')+
      linhaRol('Rol separado',C.sep)+linhaRol('Diferença',C.dif)+linhaRol('Ano anterior ('+R.rolAnt.fonte+')',antC)+'<tr class="tot"><td>Ano atual</td><td>'+atC.M+'</td><td>'+atC.F+'</td><td>'+t(atC)+'</td></tr></table>';
    h+='<table style="margin-top:12px"><tr><th>Não comungantes</th><th>Masc.</th><th>Fem.</th><th>Total</th></tr>'+
      [['Admissão · batismo','bat'],['Admissão · transferência','tr'],['Admissão · jurisdição ex officio','jur']].map(function(x){return linhaRol(x[0],N.adm[x[1]])}).join('')+
      [['Demissão · profissão de fé','pf'],['Demissão · transferência','tr'],['Demissão · falecimento','fal'],['Demissão · exclusão','exc']].map(function(x){return linhaRol(x[0],N.dem[x[1]])}).join('')+
      linhaRol('Diferença',N.dif)+linhaRol('Ano anterior',antN)+'<tr class="tot"><td>Ano atual</td><td>'+atN.M+'</td><td>'+atN.F+'</td><td>'+t(atN)+'</td></tr></table>';
    var rol=add(atC,atN);h+='<table style="margin-top:12px"><tr class="tot"><td>Rol atual (comungantes + não comungantes)</td><td>'+rol.M+'</td><td>'+rol.F+'</td><td>'+t(rol)+'</td></tr></table>';
    var dif=t(atC)-t(C.atual);
    if(c.semSexo.length)h+='<div class="alerta"><b>'+c.semSexo.length+' sem sexo informado</b>, contados só no total: '+e(c.semSexo.slice(0,8).join(', '))+(c.semSexo.length>8?'…':'')+'</div>';
    if(dif)h+='<div class="alerta">O rol do app tem hoje <b>'+t(C.atual)+'</b> comungantes, e a conta (ano anterior + diferença) dá <b>'+t(atC)+'</b>. Confira as datas de admissão e saída no rol.</div>';
    if(c.semData.length)h+='<div class="alerta">'+c.semData.length+' comungante(s) sem data de admissão: contam no rol, mas não aparecem como admitidos em nenhum ano.</div>';
    return h;
  }
  function finHTML(){
    var f=R.fin,sa=num(R.d.saldo_anterior),gt=(sa||0)+f.totRec,m=IPT_PDF.moeda;
    var h='<p class="ld-obs">Somado dos lançamentos de '+R.ano+' no Financeiro, já nas linhas do modelo da IPB.</p><table><tr><th>Receitas</th><th>R$</th></tr>'+
      IPT_PDF.IPB_REC.map(function(k){return '<tr><td>'+k+'</td><td>'+m(f.rec[k])+'</td></tr>'}).join('')+'<tr class="tot"><td>Total da receita</td><td>'+m(f.totRec)+'</td></tr></table>'+
      '<table style="margin-top:10px"><tr><th>Despesas</th><th>R$</th></tr>'+IPT_PDF.IPB_DESP.map(function(k){return '<tr><td>'+k+'</td><td>'+m(f.desp[k])+'</td></tr>'}).join('')+'<tr class="tot"><td>Total da despesa</td><td>'+m(f.totDesp)+'</td></tr>'+
      '<tr class="tot"><td>Saldo para '+(R.ano+1)+'</td><td>'+(sa==null?'informe o saldo anterior':m(gt-f.totDesp))+'</td></tr></table>';
    return h;
  }
  function desenhar(){
    var c=$('rpCorpo'),anos=[];for(var y=new Date().getFullYear();y>=2024;y--)anos.push(y);
    var por={},ordem=[];BLOCOS.forEach(function(b){por[b.t]=b});
    function bloco(tit,html,aberto){return '<details'+(aberto?' open':'')+'><summary>'+e(tit)+'</summary><div class="corpo">'+html+'</div></details>'}
    function campos(t){return por[t].c.map(campoHTML).join('')}
    c.innerHTML='<div class="grupo"><label for="rpAno">Ano do relatório</label><select class="campo" id="rpAno">'+anos.map(function(y){return '<option'+(y===R.ano?' selected':'')+'>'+y+'</option>'}).join('')+'</select></div>'+
      '<p class="ld-obs">Segue o modelo da IPB (CSM-IPB 2021 v.8.0). O que o app sabe já vem preenchido; o restante fica salvo para o próximo ano.</p>'+
      bloco('I · Identificação da Igreja',campos('I · Identificação da Igreja'))+
      '<h3 class="ld-h">Relatório do Conselho</h3>'+
      ['1 · Organização','2 · Supervisão espiritual','3 · Supervisão administrativa','4 · Planejamento estratégico','5 · Patrimônio'].map(function(k){return bloco(k,campos(k))}).join('')+
      '<h3 class="ld-h">Informações Cadastrais e Estatísticas</h3>'+
      bloco('II · Estrutura da comunidade',campos('II · Estrutura da comunidade'))+
      bloco('III · Rol de membros',rolHTML(),true)+
      bloco('IV · Informações financeiras',finHTML()+'<div style="margin-top:12px">'+campos('IV · Financeiro (saldo e previsão)')+'</div>')+
      bloco('VI · Informações finais',campos('VI · Informações finais'))+
      '<div class="barra"><button class="bt-s" id="rpSalvar">Salvar</button><button class="bt-p" id="rpPdf">Gerar PDF</button></div>';
    $('rpAno').onchange=function(){ler();abrir(+this.value)};
    c.querySelectorAll('.ld-seg[data-k] button').forEach(function(b){b.onclick=function(){var g=b.parentNode,k=g.dataset.k,on=b.classList.contains('on');
      g.querySelectorAll('button').forEach(function(x){x.classList.remove('on')});if(!on)b.classList.add('on');R.d[k]=on?'':b.dataset.v}});
    c.querySelectorAll('input[data-k],textarea[data-k]').forEach(function(i){i.oninput=function(){R.d[i.dataset.k]=i.value}});
    var sa=$('rp_saldo_anterior');if(sa)sa.onchange=desenharFin;
    $('rpSalvar').onclick=function(){ler();salvar().then(function(x){if(x)toast('Relatório de '+R.ano+' salvo')})};
    $('rpPdf').onclick=function(){ler();salvar().then(function(){pdf()})};
  }
  function desenharFin(){var d=[].filter.call(document.querySelectorAll('#rpCorpo details'),function(x){return /^IV/.test(x.querySelector('summary').textContent)})[0];if(!d)return;
    var t=d.querySelector('.corpo');var form=t.lastElementChild;t.innerHTML=finHTML();t.appendChild(form)}
  function ler(){document.querySelectorAll('#rpCorpo input[data-k],#rpCorpo textarea[data-k]').forEach(function(i){R.d[i.dataset.k]=i.value})}
  function rolAtual(){return {C:add(R.rolAnt.C,R.calc.C.dif),N:add(R.rolAnt.N,R.calc.N.dif)}}
  function salvar(){
    var d=Object.assign({},R.d);d.rol_atual=rolAtual();
    var sa=num(d.saldo_anterior);d.saldo_final=sa==null?null:Math.round((sa+R.fin.totRec-R.fin.totDesp)*100)/100;
    return sb.from('relatorios_presbiterio').upsert({ano:R.ano,dados:d,atualizado_em:new Date().toISOString()}).then(function(r){return ok(r,'Não conseguimos salvar o relatório.')});
  }
  function abrir(Y){
    if(!eConselho()){toast('Só o pastor e os presbíteros fazem o relatório ao Presbitério');return}
    Y=Y||anoPadrao();sheet();
    $('rpCorpo').innerHTML='<p class="ld-vazio">Calculando o relatório de '+Y+'…</p>';
    if(!$('sh-relpresb').classList.contains('on'))abrirSheet('sh-relpresb');
    carregar(Y).then(desenhar).catch(function(){$('rpCorpo').innerHTML='<p class="ld-vazio">Não conseguimos carregar. Tente de novo.</p>'});
  }

  // ======================= PDF =======================
  function pdf(){
    return IPT_PDF.carregar().then(function(J){
      var doc=new J({unit:'mm',format:'a4'}),W=210,M=14,d=R.d,Y=R.ano,V=[27,53,40],y;
      var S=function(k){return d[k]==='sim'?'(X) Sim   ( ) Não':d[k]==='nao'?'( ) Sim   (X) Não':'( ) Sim   ( ) Não'};
      var N=function(k){return d[k]==null||d[k]===''?'0':String(d[k])};
      var X=function(k){return d[k]==null?'':String(d[k])};
      var base={theme:'grid',styles:{font:'helvetica',fontSize:8.3,cellPadding:1.4,textColor:V,lineColor:[190,200,194],lineWidth:.1,valign:'middle'},headStyles:{fillColor:[44,133,99],textColor:255,fontStyle:'bold'},margin:{left:M,right:M,bottom:16}};
      function topo(t1,t2){
        doc.setFillColor(27,53,40);doc.rect(0,0,W,24,'F');doc.setTextColor(255);doc.setFont('helvetica','bold');doc.setFontSize(12.5);doc.text(t1,W/2,10,{align:'center'});
        doc.setFont('helvetica','normal');doc.setFontSize(9);doc.text(t2,W/2,16,{align:'center'});doc.text('Igreja Presbiteriana do Brasil',W/2,21,{align:'center'});
        doc.setTextColor.apply(doc,V);doc.setFontSize(9);
        doc.autoTable(Object.assign({},base,{startY:28,body:[[{content:'ANO: '+Y,styles:{fontStyle:'bold'}},'SÍNODO: '+X('sinodo'),'PRESBITÉRIO: '+X('presbiterio')]],columnStyles:{0:{cellWidth:28}}}));
        return doc.lastAutoTable.finalY+3;
      }
      function ident(y,tit){
        doc.autoTable(Object.assign({},base,{startY:y,head:[[{content:tit,colSpan:4}]],body:[
          ['Nome',{content:X('nome'),colSpan:3}],
          ['Endereço',X('endereco')+(d.numero?', nº '+d.numero:'')+(d.complemento?' · '+d.complemento:''),'Bairro',X('bairro')],
          ['Cidade / UF',X('cidade')+(d.uf?' - '+d.uf:''),'CEP',X('cep')],
          ['Telefone',X('telefone'),'E-mail',X('email')],
          ['Data de organização',X('data_org'),'CNPJ',X('cnpj')],['Site',{content:X('site'),colSpan:3}]],
          columnStyles:{0:{cellWidth:34,fontStyle:'bold'},2:{cellWidth:24,fontStyle:'bold'}}}));
        return doc.lastAutoTable.finalY+3;
      }
      function sec(y,tit,linhas){
        if(y>250){doc.addPage();y=20}
        doc.autoTable(Object.assign({},base,{startY:y,head:[[{content:tit,colSpan:2}]],body:linhas,columnStyles:{0:{cellWidth:120},1:{halign:'left'}}}));
        return doc.lastAutoTable.finalY+3;
      }
      function rodape(){var n=doc.getNumberOfPages();for(var i=1;i<=n;i++){doc.setPage(i);doc.setFont('helvetica','normal');doc.setFontSize(7);doc.setTextColor(120);
        doc.text('Modelo CSM-IPB 2021 v.8.0 · gerado pelo app da IPT em '+new Date().toLocaleDateString('pt-BR')+' · página '+i+' de '+n,W/2,290,{align:'center'})}}
      function assinatura(y){if(y>255){doc.addPage();y=30}
        doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor.apply(doc,V);
        doc.text('Local: '+X('local')+'        Data: '+(X('data')||new Date().toLocaleDateString('pt-BR')),M,y+6);
        doc.line(W/2-45,y+24,W/2+45,y+24);doc.text(X('sec_nome')||'Secretário do Conselho',W/2,y+29,{align:'center'});doc.setFontSize(8);doc.text('Assinatura do Secretário do Conselho',W/2,y+33,{align:'center'});
        return y+36}

      // ---------- Parte 1: Relatório do Conselho ----------
      y=topo('RELATÓRIO DO CONSELHO','ou Mesa Administrativa');
      y=ident(y,'I · IDENTIFICAÇÃO DA IGREJA / CONGREGAÇÃO PRESBITERIAL');
      y=sec(y,'II · INFORMAÇÕES DO TRABALHO · 1. ORGANIZAÇÃO',[
        ['1.1. Os imóveis estão documentados?',S('o11')],['1.2. Há inventário dos móveis e utensílios?',S('o12')],['1.3. Os róis de membros estão atualizados?',S('o13')],
        ['1.4. Apresentou declarações do ano anterior?','IRenda '+(d.o14ir==='sim'?'(X)':'( )')+'   RAIS '+(d.o14rais==='sim'?'(X)':'( )')+'   DIRF '+(d.o14dirf==='sim'?'(X)':'( )')],
        ['1.5. Inventário atualizado?',S('o15')],['1.6. Quantas congregações da Igreja?',N('o16')]]);
      var tb=['biblias','nts','folhetos','outras_lit'].reduce(function(s,k){return s+(num(d[k])||0)},0);
      y=sec(y,'2. SUPERVISÃO ESPIRITUAL',[
        [{content:'2.1. Adoração e comunhão',colSpan:2,styles:{fontStyle:'bold',fillColor:[244,239,230]}}],
        ['2.1.1. Nº de celebrações da Santa Ceia em grupos',N('ceia_grupos')],['Nº de ministrações da Ceia a indivíduos',N('ceia_ind')],['Total geral',String((num(d.ceia_grupos)||0)+(num(d.ceia_ind)||0))],
        [{content:'2.2. Evangelização e missões',colSpan:2,styles:{fontStyle:'bold',fillColor:[244,239,230]}}],
        ['2.2.1. Nº de atividades evangelísticas',N('ativ_evang')],
        ['2.2.2. Textos distribuídos','Bíblias: '+N('biblias')+' · NT: '+N('nts')+' · Folhetos: '+N('folhetos')+' · Outras: '+N('outras_lit')+' · Total: '+tb],
        ['2.2.3. Trabalho missionário com',[['jmn','JMN'],['apmt','APMT'],['pmc','Parceria com o PMC'],['plantacao','Plantação de igrejas']].map(function(x){return (d[x[0]]==='sim'?'(X) ':'( ) ')+x[1]}).join('   ')],
        ['2.2.4. Outra participação missionária',X('outra_miss')],
        [{content:'2.3. Educação e aperfeiçoamento (treinamentos)',colSpan:2,styles:{fontStyle:'bold',fillColor:[244,239,230]}}],
        ['2.3.1. Para professores de Escola Dominical',S('ed_prof')],['2.3.2. Para equipe de música',S('ed_musica')],['2.3.3. Para oficiais (presbíteros e diáconos)',S('ed_oficiais')],['2.3.4. Para liderança',S('ed_lideranca')],
        ['2.3.5. Nº de grupos corais',N('corais')],['2.3.6. Nº de conjuntos musicais',N('conjuntos')],['2.3.7. Nº de discipulados realizados',N('discipulados')],
        [{content:'2.4. Ação social e visitação',colSpan:2,styles:{fontStyle:'bold',fillColor:[244,239,230]}}],
        ['2.4.1. Atos beneficentes: Junta Diaconal / outros departamentos',N('atos_jd')+' / '+N('atos_outros')+' · Total: '+((num(d.atos_jd)||0)+(num(d.atos_outros)||0))],
        ['2.4.2. Visitas: presbíteros e diáconos / outros departamentos',N('visitas_of')+' / '+N('visitas_outros')+' · Total: '+((num(d.visitas_of)||0)+(num(d.visitas_outros)||0))]]);
      y=sec(y,'3. SUPERVISÃO ADMINISTRATIVA',[
        ['3.1. A Igreja enviou fielmente os Dízimos dos Dízimos à Tesouraria da IPB?',S('dizimo_sc')],
        [{content:'Reuniões no ano',colSpan:2,styles:{fontStyle:'bold',fillColor:[244,239,230]}}],
        ['3.2. Conselho',N('r_conselho')],['3.3. Junta Diaconal',N('r_jd')],['3.4. Assembleia Geral',N('r_ag')],['3.5. Mesa Administrativa da Congregação Presbiterial',N('r_mesa')],['3.6. Comissão de Exame de Contas da Tesouraria',N('r_contas')],
        ['3.7. Houve exame/aprovação dos balancetes da tesouraria?',S('balancetes')],
        ['3.8. Há oficiais com mandato a vencer no ano seguinte?',S('mandatos')+'   Presb.: '+N('mand_presb')+' · Diác.: '+N('mand_diac')],
        ['3.9. Idem, dos livros e relatórios das sociedades?',S('livros_soc')],
        ['3.10. Houve nomeação de conselheiros às sociedades?',S('conselheiros')+(d.conselheiros_quais?'   Quais: '+d.conselheiros_quais:'')],
        ['3.11. Houve contribuição para causas extra-locais?',S('extra_locais')+(d.extra_quais?'   Quais: '+d.extra_quais:'')],
        ['3.12. Contribuiu com a Previdência Social do(s) pastor(es)?',S('previdencia')+'   FAP '+(d.fap==='sim'?'(X)':'( )')+'   IPB-PREV '+(d.ipbprev==='sim'?'(X)':'( )')],
        ['3.13. Reforma e/ou construção em projeto',X('reforma_projeto')],['3.14. Reforma e/ou construção em andamento',X('reforma_andamento')]]);
      y=sec(y,'4. PLANEJAMENTO ESTRATÉGICO',[['4.1. A Igreja tem planejamento estratégico?',S('planejamento')],
        [{content:'4.2. Objetivos propostos e alcançados:\n'+(X('obj_alc')||' '),colSpan:2,styles:{minCellHeight:16}}],
        [{content:'4.3. Objetivos propostos e NÃO alcançados (dificuldades):\n'+(X('obj_nao')||' '),colSpan:2,styles:{minCellHeight:16}}]]);
      y=sec(y,'5. PATRIMÔNIO',[['5.1. A Igreja tem seguro do bem patrimonial?',S('seguro')],['5.2. Tem alvará de funcionamento?',S('alvara')],['5.3. Tem licença do Corpo de Bombeiros em dia?',S('bombeiros')],['5.4. Tem certificado digital?',S('certificado')]]);
      assinatura(y);

      // ---------- Parte 2: Informações Cadastrais e Estatísticas ----------
      doc.addPage();
      y=topo('INFORMAÇÕES CADASTRAIS E ESTATÍSTICAS','de Comunidade Presbiteriana');
      y=ident(y,'I · IDENTIFICAÇÃO DA IGREJA OU CONGREGAÇÃO PRESBITERIAL');
      var soc=[['UCP','ucp'],['UPA','upa'],['UMP','ump'],['SAF','saf'],['UPH','uph'],['Outras','outras_soc']],nd=soc.filter(function(s){return num(d[s[1]])}).length,nm=soc.reduce(function(a,s){return a+(num(d[s[1]])||0)},0);
      var L=[['Pastores','lid_pastores'],['Licenciados','lid_licenciados'],['Presbíteros','lid_presbiteros'],['Diáconos','lid_diaconos'],['Evangelistas','lid_evangelistas'],['Missionários','lid_missionarios'],['Candidatos','lid_candidatos']];
      var E=[['Congregações da Igreja','est_congregacoes'],['Pontos de pregação','est_pontos'],['Escolas Dominicais','est_ed'],['Professores da Escola Dominical','est_prof_ed'],['Alunos da ED (ano atual)','est_alunos'],['Alunos da ED (ano anterior)','est_alunos_ant'],['','']];
      var D=[['Nº de departamentos',String(nd)]].concat(soc.map(function(s){return [s[0]+' · membros',N(s[1])]})).concat([['Totais',String(nm)]]);
      var body=[];for(var i=0;i<8;i++){var a=L[i]||['',''],b=E[i]||['',''],c=D[i]||['',''];body.push([a[0],a[1]?N(a[1]):'',b[0],b[1]?N(b[1]):'',c[0],c[1]])}
      doc.autoTable(Object.assign({},base,{startY:y,head:[['Liderança formal','',' Estrutura do trabalho','','Departamentos internos','']],body:body,styles:Object.assign({},base.styles,{fontSize:7.8}),columnStyles:{1:{halign:'center',cellWidth:10},3:{halign:'center',cellWidth:10},5:{halign:'center',cellWidth:12}}}));
      y=doc.lastAutoTable.finalY+3;
      // III · Rol
      var C=R.calc.C,Nn=R.calc.N,aC=R.rolAnt.C,aN=R.rolAnt.N,atC=add(aC,C.dif),atN=add(aN,Nn.dif);
      var lr=function(rot,o,b){return [{content:rot,styles:b?{fontStyle:'bold'}:{}},o.M,o.F,{content:String(t(o)),styles:{fontStyle:'bold'}}]};
      var esq=[lr('Admissão · Profissão de fé',C.adm.pf),lr('Profissão de fé e batismo',C.adm.pfb),lr('Transferência',C.adm.tr),lr('Jurisdição',C.adm.jur),lr('Restauração',C.adm.rest),lr('Designação do Presbitério',C.adm.desig),
        lr('Demissão · Transferência',C.dem.tr),lr('Falecimento',C.dem.fal),lr('Exclusão',C.dem.exc),lr('Ordenação',C.dem.ord),lr('Rol separado',C.sep),lr('Diferença (adm. - dem.)',C.dif,1),lr('Comungantes ano anterior',aC,1),lr('Comungantes ano atual',atC,1)];
      var vaz={M:'',F:'',X:''};var lv=function(){return ['','','','']};
      var dir=[lr('Admissão · Batismo',Nn.adm.bat),lr('Transferência',Nn.adm.tr),lr('Jurisdição ex officio',Nn.adm.jur),lv(),lv(),lv(),
        lr('Demissão · Profissão de fé',Nn.dem.pf),lr('Transferência',Nn.dem.tr),lr('Falecimento',Nn.dem.fal),lr('Exclusão',Nn.dem.exc),lr('Diferença (adm. - dem.)',Nn.dif,1),lr('Não comungantes ano anterior',aN,1),lr('Não comungantes ano atual',atN,1),lr('ROL ATUAL (com. + não com.)',add(atC,atN),1)];
      var colRol={0:{cellWidth:44},1:{halign:'center',cellWidth:12},2:{halign:'center',cellWidth:12},3:{halign:'center',cellWidth:13}};
      var st=Object.assign({},base.styles,{fontSize:7.6,cellPadding:1.1});
      doc.autoTable(Object.assign({},base,{startY:y,head:[[{content:'III · ROL DE MEMBROS',colSpan:4,styles:{halign:'left'}}],['Comungantes','Masc.','Fem.','Total']],body:esq,styles:st,columnStyles:colRol,tableWidth:81,margin:{left:M,right:W-M-81}}));
      var yE=doc.lastAutoTable.finalY;
      doc.autoTable(Object.assign({},base,{startY:y,head:[[{content:' ',colSpan:4}],['Não comungantes','Masc.','Fem.','Total']],body:dir,styles:st,columnStyles:colRol,tableWidth:81,margin:{left:W-M-81,right:M}}));
      y=Math.max(yE,doc.lastAutoTable.finalY)+2;
      if(R.calc.semSexo.length){doc.setFontSize(7);doc.setTextColor(120);doc.text('Obs.: '+R.calc.semSexo.length+' membro(s) sem sexo informado no cadastro: entram só no total.',M,y+2);y+=5}
      // IV · Financeiro
      doc.addPage();y=20;
      doc.setFont('helvetica','bold');doc.setFontSize(10);doc.setTextColor.apply(doc,V);doc.text('IV · INFORMAÇÕES FINANCEIRAS',M,y);y+=3;
      var sa=num(d.saldo_anterior);
      var half=(W-2*M-6)/2;
      IPT_PDF.tabelaIPB(doc,y,'Movimento financeiro de '+Y,R.fin,sa,{rotSaldo:'ano seguinte',fs:7.6,w1:24,w2:13,largura:half,margin:{left:M,right:W-M-half}});
      var y1=doc.lastAutoTable.finalY;
      var pr={rec:{},desp:{},totRec:0,totDesp:0};IPT_PDF.IPB_REC.forEach(function(k,i){var v=num(d['prev_r'+i])||0;pr.rec[k]=v;pr.totRec+=v});IPT_PDF.IPB_DESP.forEach(function(k,i){var v=num(d['prev_d'+i])||0;pr.desp[k]=v;pr.totDesp+=v});
      var ps=num(d.prev_saldo);if(ps==null&&sa!=null)ps=Math.round((sa+R.fin.totRec-R.fin.totDesp)*100)/100;
      IPT_PDF.tabelaIPB(doc,y,'Previsão orçamentária para '+(Y+1),pr,ps,{rotSaldo:'ano seguinte',fs:7.6,w1:24,w2:13,largura:half,margin:{left:W-M-half,right:M}});
      y=Math.max(y1,doc.lastAutoTable.finalY)+4;
      // VI · Informações finais
      doc.autoTable(Object.assign({},base,{startY:y,head:[[{content:'VI · INFORMAÇÕES FINAIS',colSpan:4}]],body:[
        ['Secretário do Conselho',{content:X('sec_nome'),colSpan:3}],
        ['Endereço',{content:X('sec_endereco'),colSpan:3}],['Bairro',X('sec_bairro'),'Cidade / UF',X('sec_cidade')+(d.sec_uf?' - '+d.sec_uf:'')],
        ['CEP',X('sec_cep'),'Celular',X('sec_cel')],['E-mail',{content:X('sec_email'),colSpan:3}]],columnStyles:{0:{cellWidth:38,fontStyle:'bold'},2:{cellWidth:24,fontStyle:'bold'}}}));
      assinatura(doc.lastAutoTable.finalY+2);
      rodape();
      IPT_PDF.registrar('Relatório ao Presbitério '+Y);
      doc.save('Relatorio ao Presbiterio IPT '+Y+'.pdf');
    }).catch(function(er){console.error(er);toast('Não conseguimos gerar o PDF.')});
  }

  window.IPT_RELPRESB={abrir:abrir,calcular:calcular};
})();
