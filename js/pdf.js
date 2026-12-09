/* PDFs do app: rol, atas, convocações, documentos e financeiro.
   Carrega o gerador só quando alguém pede um PDF. */
(function(){
  var sb=window.IPT_DB;
  var IGREJA='Primeira Igreja Presbiteriana do Tabuleiro',CNPJ='46.374.276/0001-30',END='R. Mensageiro José Raimundo dos Santos, 205A · Tabuleiro dos Martins · Maceió-AL · CEP 57081-572';
  var MESES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
  var pronto=null;
  function script(src){return new Promise(function(ok,erro){var s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=erro;document.head.appendChild(s)})}
  function carregar(){
    if(!pronto)pronto=script('https://cdn.jsdelivr.net/npm/jspdf@2.5.2/dist/jspdf.umd.min.js').then(function(){return script('https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.4/dist/jspdf.plugin.autotable.min.js')});
    return pronto.then(function(){return window.jspdf.jsPDF});
  }
  function quem(){var a=window.IPT_AUTH||{},p=a.perfil||{},u=(a.sessao||{}).user||{};return p.nome||u.email||'usuário do app'}
  function agora(){var d=new Date();return pad(d.getDate())+'/'+pad(d.getMonth()+1)+'/'+d.getFullYear()+' às '+pad(d.getHours())+'h'+pad(d.getMinutes())}
  function pad(n){return ('0'+n).slice(-2)}
  function extenso(iso){if(!iso)return '';var p=String(iso).slice(0,10).split('-');return (+p[2]===1?'1º':+p[2])+' de '+MESES[+p[1]-1]+' de '+p[0]}
  function brData(iso){if(!iso)return '';var p=String(iso).slice(0,10).split('-');return p[2]+'/'+p[1]+'/'+p[0]}
  function registrar(nome){if(sb)sb.from('downloads').insert({documento:nome}).then(function(r){if(r.error)console.error(r.error)})}
  function salvar(doc,arquivo,nome){registrar(nome||arquivo);doc.save(arquivo)}

  // marca d'água "restrito" em todas as páginas
  function restrito(doc){
    var n=doc.getNumberOfPages(),txt='DOCUMENTO RESTRITO · gerado por '+quem()+' em '+agora();
    for(var i=1;i<=n;i++){doc.setPage(i);var w=doc.internal.pageSize.getWidth(),h=doc.internal.pageSize.getHeight();
      doc.saveGraphicsState();doc.setGState(new doc.GState({opacity:0.10}));doc.setFont('helvetica','bold');doc.setFontSize(w>250?30:22);doc.setTextColor(27,53,40);
      doc.text('RESTRITO · '+quem(),w/2,h/2,{align:'center',angle:30});doc.restoreGraphicsState();
      doc.setFont('helvetica','normal');doc.setFontSize(7.5);doc.setTextColor(120);doc.text(txt+' · página '+i+' de '+n,w/2,h-6,{align:'center'})}
  }
  function cabecalho(doc,titulo,sub){
    var w=doc.internal.pageSize.getWidth();
    doc.setFillColor(27,53,40);doc.rect(0,0,w,22,'F');doc.setTextColor(255);doc.setFont('helvetica','bold');doc.setFontSize(11);doc.text(IGREJA.toUpperCase(),14,10);
    doc.setFont('helvetica','normal');doc.setFontSize(8);doc.text('CNPJ '+CNPJ+' · '+END,14,16);
    doc.setTextColor(27,53,40);doc.setFont('helvetica','bold');doc.setFontSize(15);doc.text(titulo,14,33);
    if(sub){doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(91,107,98);doc.text(sub,14,39)}
    return sub?45:39;
  }


  // Linhas do item IV das Informações Cadastrais e Estatísticas da IPB

  // Categorias de lançamento: nome no app → linha do relatório da IPB (item IV) → linha do Demonstrativo da IPT
  var CATS={entrada:[['Dízimos','Dízimos','Dízimos'],['Ofertas','Ofertas','Ofertas'],['Ofertas missionárias','Ofertas Missionárias','Ofertas missionárias'],['Ofertas para a obra','Ofertas Específicas','Ofertas para a obra'],
      ['Aportes JPEF/IPB','Empréstimos IPB / JPEF','Aportes'],['Ofertas de igrejas irmãs e parceiros','Parcerias','Ofertas de parceiros'],['Rendimento de aplicação','Receitas Financeiras','Rend. aplicação bancária (RDC automático)'],['Outras receitas','Outras Receitas','Outras receitas']],
    saida:[['Côngruas','Sustento Pastoral','Côngruas'],['Contabilidade','Causas Locais','Contabilidade'],['Contribuições · verba presbiterial','Verba Presbiterial','Contribuições conc. Superiores'],['Contribuições · dízimo ao Supremo Concílio','Dízimo ao Supremo Concílio','Contribuições conc. Superiores'],
      ['Água/luz','Causas Locais','Água/luz'],['Construção/Reforma','Patrimônio','Const/Reforma'],['Manutenção','Patrimônio','Manutenção'],['Oferta ação social','Ação Social','Oferta ação social'],['Diarista','Causas Locais','Diarista'],
      ['Encargos bancários','Causas Locais','Encargos bancários'],['Encargos fiscais','Causas Locais','Encargos fiscais'],['Missões','Missões','Missões'],['Evangelismo','Evangelismo Local','Evangelismo'],['Empréstimos JPEF (pagamento)','Empréstimos IPB / JPEF','Empréstimos JPEF'],['Outras despesas','Outras Despesas','Outras']]};
  function achaCat(l){var L=CATS[l.tipo==='entrada'?'entrada':'saida'];for(var i=0;i<L.length;i++)if(L[i][0]===l.categoria)return L[i];return null}
  var IPB_REC=['Dízimos','Ofertas','Ofertas Missionárias','Ofertas Específicas','Receitas Financeiras','Empréstimos IPB / JPEF','Parcerias','Outras Receitas'];
  var IPB_DESP=['Patrimônio','Causas Locais','Evangelismo Local','Missões','Ação Social','Sustento Pastoral','Verba Presbiterial','Dízimo ao Supremo Concílio','Empréstimos IPB / JPEF','Outras Despesas'];
  function linhaIPB(l){var m=achaCat(l);if(m)return m[1];var c=String(l.categoria||'').split(' · ')[0].toLowerCase(),L=l.tipo==='entrada'?IPB_REC:IPB_DESP;
    for(var i=0;i<L.length;i++)if(L[i].toLowerCase()===c)return L[i];
    if(/^ofertas espec/.test(c))return 'Ofertas Específicas';
    return l.tipo==='entrada'?'Outras Receitas':'Outras Despesas'}
  function ipb(lancs){var r={},d={};IPB_REC.forEach(function(k){r[k]=0});IPB_DESP.forEach(function(k){d[k]=0});
    (lancs||[]).forEach(function(l){var k=linhaIPB(l);if(l.tipo==='entrada')r[k]+=Number(l.valor);else d[k]+=Number(l.valor)});
    var tr=0,td=0;IPB_REC.forEach(function(k){tr+=r[k]});IPB_DESP.forEach(function(k){td+=d[k]});return {rec:r,desp:d,totRec:tr,totDesp:td}}
  var moeda=function(v){return Number(v||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})};
  var pct=function(v,t){return t?(100*v/t).toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1})+'%':'—'};
  // tabela no formato da IPB: saldo anterior, receitas, grande total, despesas, saldo seguinte
  function tabelaIPB(doc,y,titulo,f,saldoAnt,opt){
    opt=opt||{};var temSaldo=saldoAnt!=null&&saldoAnt!=='';var sa=temSaldo?Number(saldoAnt):0,gt=sa+f.totRec,sf=gt-f.totDesp;
    var B=[];var sec=function(t){B.push([{content:t,colSpan:3,styles:{fontStyle:'bold',fillColor:[228,236,226]}}])};
    B.push(['Saldo · ano anterior',temSaldo?moeda(sa):'não informado',temSaldo?pct(sa,gt):'']);
    sec('RECEITAS');IPB_REC.forEach(function(k){B.push([k,moeda(f.rec[k]),pct(f.rec[k],f.totRec)])});
    B.push([{content:'Total da receita',styles:{fontStyle:'bold'}},{content:moeda(f.totRec),styles:{fontStyle:'bold'}},'100,0%']);
    B.push([{content:'Grande total',styles:{fontStyle:'bold'}},{content:moeda(gt),styles:{fontStyle:'bold'}},'']);
    sec('DESPESAS');IPB_DESP.forEach(function(k){B.push([k,moeda(f.desp[k]),pct(f.desp[k],gt)])});
    B.push([{content:'Total da despesa',styles:{fontStyle:'bold'}},{content:moeda(f.totDesp),styles:{fontStyle:'bold'}},pct(f.totDesp,gt)]);
    B.push([{content:'Saldo · '+(opt.rotSaldo||'período seguinte'),styles:{fontStyle:'bold'}},{content:temSaldo?moeda(sf):moeda(f.totRec-f.totDesp)+' *',styles:{fontStyle:'bold'}},temSaldo?pct(sf,gt):'']);
    doc.autoTable({startY:y,head:[[titulo,'Valores (R$)','%']],body:B,theme:'grid',styles:{font:'helvetica',fontSize:opt.fs||8.5,cellPadding:1.3,textColor:[27,53,40],lineColor:[200,210,204],lineWidth:.1},headStyles:{fillColor:[44,133,99],textColor:255},columnStyles:{1:{halign:'right',cellWidth:opt.w1||32},2:{halign:'right',cellWidth:opt.w2||16}},margin:opt.margin||{left:14,right:14},tableWidth:opt.largura||'auto'});
    return doc.lastAutoTable.finalY;
  }

  // ---------- Rol de membros ----------
  function rol(pessoas,completo){
    return carregar().then(function(J){
      var doc=new J({orientation:completo?'landscape':'portrait',unit:'mm',format:'a4'});
      var lista=pessoas.filter(function(p){return p.t!=='visitante'&&!p.saiu}).sort(function(a,b){return a.n.localeCompare(b.n,'pt')});
      var com=lista.filter(function(p){return p.t==='comungante'}).length,nao=lista.length-com;
      var y=cabecalho(doc,completo?'Rol de membros':'Lista de contatos dos membros',com+' comungantes · '+nao+' não comungantes · '+agora().replace(' às',','));
      var head=completo?[['Nº','Nome','Situação','Nascimento','Estado civil','Admissão','WhatsApp','Endereço','Família']]:[['Nº','Nome','Situação','WhatsApp']];
      var body=lista.map(function(p,i){var z=p.z?'('+p.z.slice(0,2)+') '+p.z.slice(2,7)+'-'+p.z.slice(7):'';var sit=p.t==='comungante'?'Comungante':'Não comungante';
        return completo?[i+1,p.n,sit,p.nasc||'',p.civil||'',[p.adm,p.dt].filter(Boolean).join(' · '),z,p.end||'',p.fam||'']:[i+1,p.n,sit,z]});
      doc.autoTable({startY:y,head:head,body:body,styles:{font:'helvetica',fontSize:completo?7.5:9,cellPadding:1.6,textColor:[27,53,40]},headStyles:{fillColor:[44,133,99],textColor:255},alternateRowStyles:{fillColor:[244,239,230]},margin:{left:10,right:10,bottom:14}});
      restrito(doc);
      var dd=new Date(),hoje=dd.getFullYear()+'-'+pad(dd.getMonth()+1)+'-'+pad(dd.getDate());
      salvar(doc,(completo?'Rol de membros IPT ':'Contatos dos membros IPT ')+hoje+'.pdf',completo?'Rol completo':'Lista de contatos');
    });
  }

  // ---------- Ata no formato do livro digital (Regulamento de Atas da IPB) ----------
  var SECOES=[['interno','ASSUNTOS INTERNOS'],['atos_pastorais','ATOS PASTORAIS'],['profissao_fe','PROFISSÃO DE FÉ'],['externo','ASSUNTOS EXTERNOS']];
  function textoAta(r,itens){
    var notas=[],partes=[];
    function nota(t){notas.push(t);return ' ('+notas.length+') '}
    var tipo=r.tipo==='assembleia'?'da Assembleia Geral':'do Conselho';
    partes.push('ATA Nº '+(r.numero||'__')+' DA REUNIÃO '+(r.tipo==='conselho'?'ORDINÁRIA ':'')+tipo.toUpperCase()+' DA IGREJA PRESBITERIANA DO TABULEIRO.'+nota('Ata nº '+(r.numero||'__')+', '+brData(r.data)+', início às '+(r.hora_inicio||'__')+'.'));
    partes.push('Aos '+extenso(r.data)+', às '+(r.hora_inicio||'___')+', '+(r.link?'em reunião por meio eletrônico, pelo endereço '+r.link+', com sede em '+END:'na sede da Igreja, à '+(r.local||END))+', reuniu-se '+(r.tipo==='assembleia'?'a Assembleia Geral':'o Conselho')+' da Primeira Igreja Presbiteriana do Tabuleiro, sob a presidência do '+(r.presidente||'___')+'.');
    partes.push('Presentes: '+((r.presentes||[]).join(', ')||'___')+'.'+((r.ausentes||[]).length?' Ausentes: '+r.ausentes.join(', ')+'.':' Não houve ausências.')+nota('Membros presentes e ausentes.'));
    partes.push('A oração inicial foi feita por '+(r.oracao_inicial||'___')+'.');
    partes.push((r.ata_anterior||'Foi lida e aprovada a ata da reunião anterior.')+nota('Leitura e aprovação da ata anterior.'));
    SECOES.forEach(function(s){
      var its=itens.filter(function(i){return i.secao===s[0]}).sort(function(a,b){return a.ordem-b.ordem});
      if(!its.length)return;
      partes.push(s[1]+':');
      its.forEach(function(i){partes.push(i.assunto.toUpperCase()+': '+(i.texto||'')+(/[.!?]$/.test((i.texto||'').trim())?'':'.')+nota(s[1].charAt(0)+s[1].slice(1).toLowerCase()+': '+i.assunto+'.'))});
    });
    partes.push('Nada mais havendo a tratar, a reunião foi encerrada às '+(r.hora_fim||'___')+', com oração feita por '+(r.oracao_final||'___')+'. E eu, '+(r.secretario||'___')+', secretário, lavrei a presente ata, que, lida e aprovada, vai por mim assinada.'+nota('Encerramento às '+(r.hora_fim||'___')+', ata nº '+(r.numero||'__')+'.'));
    return {texto:partes.join(' ').replace(/\s+/g,' ').replace(/ \(/g,' (').trim(),notas:notas};
  }
  function ata(r,itens,primeiraPagina){
    return carregar().then(function(J){
      var doc=new J({unit:'mm',format:'a4'}),W=210,H=297,M=30,LW=W-2*M,fs=12,lh=fs*0.3528*1.5,nlh=10*0.3528*1.35;
      var pg=Math.max(1,parseInt(primeiraPagina,10)||1);
      var a=textoAta(r,itens);doc.setFont('times','normal');doc.setFontSize(fs);
      var linhas=doc.splitTextToSize(a.texto,LW);
      var y=M,notasPag=[],pagina=0;
      function notasDe(l){var m,res=[],re=/\((\d+)\)/g;while((m=re.exec(l)))res.push(+m[1]);return res}
      function alturaNotas(ns){if(!ns.length)return 0;var h=6;ns.forEach(function(n){h+=doc.splitTextToSize(n+' '+a.notas[n-1],LW).length*nlh});return h}
      function novaPagina(){if(pagina>0)doc.addPage();pagina++;y=M;notasPag=[];doc.setFont('times','bold');doc.setFontSize(fs);doc.text(String(pg+pagina-1),W-M+8,M-12,{align:'right'});doc.setFont('times','normal')}
      function fecharNotas(){if(!notasPag.length)return;doc.setFontSize(10);var ny=H-M-alturaNotas(notasPag)+6;doc.setLineWidth(0.2);doc.line(M,ny-4,M+100,ny-4);
        notasPag.forEach(function(n){doc.splitTextToSize(n+' '+a.notas[n-1],LW).forEach(function(t){doc.text(t,M,ny);ny+=nlh})});doc.setFontSize(fs)}
      function justificada(l,yy,ultima){
        if(ultima){doc.text(l,M,yy);return}
        var ps=l.split(' ');if(ps.length<2){doc.text(l,M,yy);return}
        var largura=ps.reduce(function(s,p){return s+doc.getTextWidth(p)},0),esp=(LW-largura)/(ps.length-1),x=M;
        ps.forEach(function(p){doc.text(p,x,yy);x+=doc.getTextWidth(p)+esp});
      }
      novaPagina();
      linhas.forEach(function(l,i){
        var ns=notasDe(l),cabe=y+lh+alturaNotas(notasPag.concat(ns))<=H-M;
        if(!cabe){fecharNotas();novaPagina()}
        notasPag=notasPag.concat(ns);
        justificada(l,y+lh*0.75,i===linhas.length-1);y+=lh;
      });
      // assinatura do secretário e inutilização das linhas restantes com hífen
      y+=lh*1.2;if(y+lh*2+alturaNotas(notasPag)>H-M){fecharNotas();novaPagina()}
      doc.text('_______________________________',M,y);y+=lh;doc.text((r.secretario||'Secretário')+' · Secretário',M,y);y+=lh;
      var hif='';while(doc.getTextWidth(hif+'-')<LW)hif+='-';
      while(y+lh+alturaNotas(notasPag)<=H-M){doc.text(hif,M,y+lh*0.75);y+=lh}
      fecharNotas();
      salvar(doc,'Ata '+(r.numero||'')+' Conselho IPT '+(r.data||'')+'.pdf','Ata nº '+(r.numero||'')+' ('+brData(r.data)+')');
    });
  }
  // Termo de abertura / encerramento do livro de atas
  function termo(tipo,livro,folhas,presidente,data){
    return carregar().then(function(J){
      var doc=new J({unit:'mm',format:'a4'}),M=30,LW=150;doc.setFont('times','bold');doc.setFontSize(14);
      doc.text(tipo==='abertura'?'TERMO DE ABERTURA':'TERMO DE ENCERRAMENTO',105,M+10,{align:'center'});
      doc.setFont('times','normal');doc.setFontSize(12);
      var t='Este livro, contendo '+(folhas||100)+' folhas eletronicamente numeradas e rubricadas, '+(tipo==='abertura'?'servirá':'serviu')+' para o registro das atas do Conselho da Primeira Igreja Presbiteriana do Tabuleiro, sendo este livro de número '+(livro||'__')+'. '+(presidente||'Pr. ___')+', Maceió, '+extenso(data)+'.';
      doc.text(doc.splitTextToSize(t,LW),M,M+30,{align:'justify',maxWidth:LW});
      doc.text('_______________________________',M,M+75);doc.text((presidente||'Presidente')+' · Presidente do Conselho',M,M+82);
      salvar(doc,'Termo de '+tipo+' livro '+(livro||'')+'.pdf','Termo de '+tipo+' do livro '+(livro||''));
    });
  }
  // Convocação
  function convocacao(r,texto){
    return carregar().then(function(J){
      var doc=new J({unit:'mm',format:'a4'});var y=cabecalho(doc,'Convocação',(r.tipo==='assembleia'?'Assembleia Geral':'Reunião do Conselho')+(r.numero?' nº '+r.numero:''));
      doc.setFont('helvetica','normal');doc.setFontSize(11);doc.setTextColor(27,53,40);
      doc.text(doc.splitTextToSize(texto,182),14,y+6);
      salvar(doc,'Convocacao '+(r.data||'')+'.pdf','Convocação '+brData(r.data));
    });
  }
  // Documento (pedido/relatório ao Presbitério, ofício)
  function documento(d,presidente,secretario){
    return carregar().then(function(J){
      var doc=new J({unit:'mm',format:'a4'}),M=25,LW=160;
      var y=cabecalho(doc,d.titulo||'Documento',null)+4;
      doc.setFont('times','normal');doc.setFontSize(12);doc.setTextColor(0);
      doc.text('Maceió, '+extenso(d.data)+'.',210-M,y,{align:'right'});y+=12;
      if(d.destinatario){doc.text('Ao(À) '+d.destinatario,M,y);y+=8}
      if(d.assunto){doc.setFont('times','bold');doc.text('Assunto: '+d.assunto,M,y);doc.setFont('times','normal');y+=10}
      (d.texto||'').split(/\n+/).forEach(function(par){var ls=doc.splitTextToSize(par,LW);ls.forEach(function(l){if(y>270){doc.addPage();y=30}doc.text(l,M,y,{align:'justify',maxWidth:LW});y+=6.2});y+=3});
      y+=14;if(y>250){doc.addPage();y=40}
      doc.text('_______________________________',M,y);doc.text('_______________________________',115,y);y+=6;
      doc.setFontSize(10);doc.text((presidente||'Pr. ___'),M,y);doc.text((secretario||'___'),115,y);y+=5;
      doc.text('Presidente do Conselho',M,y);doc.text('Secretário do Conselho',115,y);
      salvar(doc,(d.titulo||'Documento')+' '+(d.data||'')+'.pdf',d.titulo);
    });
  }
  // Financeiro
  function financeiro(titulo,periodo,lancs,porContribuinte,saldoAnt){
    return carregar().then(function(J){
      var doc=new J({unit:'mm',format:'a4'});var y=cabecalho(doc,titulo,periodo+' · categorias das Informações Cadastrais e Estatísticas da IPB (item IV)');
      var brl=function(v){return 'R$ '+moeda(v)};
      tabelaIPB(doc,y,'Movimento financeiro',ipb(lancs),saldoAnt,{rotSaldo:'fim do período'});
      if(saldoAnt==null||saldoAnt===''){doc.setFontSize(7.5);doc.setTextColor(91,107,98);doc.text('* Saldo do período (receitas menos despesas). Informe o saldo do ano anterior no Relatório ao Presbitério para fechar o saldo acumulado.',14,doc.lastAutoTable.finalY+4)}
      var obra=lancs.filter(function(l){return /obra|reforma/i.test(l.categoria)});
      if(obra.length){var oe=obra.filter(function(l){return l.tipo==='entrada'}).reduce(function(s,l){return s+Number(l.valor)},0),os=obra.filter(function(l){return l.tipo==='saida'}).reduce(function(s,l){return s+Number(l.valor)},0);
        doc.autoTable({startY:doc.lastAutoTable.finalY+8,head:[['Obra (reforma)','Valor']],body:[['Ofertas para a obra',brl(oe)],['Gastos com a obra',brl(os)]],styles:{fontSize:8.5,textColor:[27,53,40]},headStyles:{fillColor:[181,101,63]},columnStyles:{1:{halign:'right'}},margin:{left:14,right:14}})}
      if(porContribuinte){
        var pc={};lancs.filter(function(l){return l.tipo==='entrada'&&l.contribuinte}).forEach(function(l){pc[l.contribuinte]=(pc[l.contribuinte]||0)+Number(l.valor)});
        doc.autoTable({startY:doc.lastAutoTable.finalY+8,head:[['Contribuinte','Total no período']],body:Object.keys(pc).sort(function(a,b){return a.localeCompare(b,'pt')}).map(function(k){return [k,brl(pc[k])]}),styles:{fontSize:9},headStyles:{fillColor:[44,133,99]},columnStyles:{1:{halign:'right'}},margin:{left:14,right:14}});
      }
      doc.autoTable({startY:doc.lastAutoTable.finalY+8,head:[['Data','Tipo','Categoria','Descrição / contribuinte','Valor']],body:lancs.slice().sort(function(a,b){return a.data<b.data?-1:1}).map(function(l){return [brData(l.data),l.tipo==='entrada'?'Entrada':'Saída',l.categoria,[l.contribuinte,l.descricao].filter(Boolean).join(' · '),brl(l.valor)]}),styles:{fontSize:8},headStyles:{fillColor:[44,133,99]},columnStyles:{4:{halign:'right'}},margin:{left:14,right:14,bottom:14}});
      restrito(doc);
      salvar(doc,titulo+' '+periodo.replace(/[^\w\- ]/g,'')+'.pdf',titulo+' · '+periodo);
    });
  }


  // ---------- Demonstrativo de movimentação financeira (modelo da IPT) ----------
  var OFICIAL={nome:'PRIMEIRA IGREJA PRESBITERIANA DO TABULEIRO (IPT)',end1:'R. Mensageiro José Raimundo dos Santos, 205A, Tabuleiro dos Martins,',end2:'Maceió-AL, CEP: 57081-572 | CNPJ: 46.374.276/0001-30',email:'conselho.1ipt@gmail.com',insta:'@iptabuleiro'};
  var MES_UP=['JANEIRO','FEVEREIRO','MARÇO','ABRIL','MAIO','JUNHO','JULHO','AGOSTO','SETEMBRO','OUTUBRO','NOVEMBRO','DEZEMBRO'];
  var DEMO_REC=['Dízimos','Ofertas'],DEMO_DESP=['Côngruas','Contabilidade','Contribuições conc. Superiores','Água/luz','Const/Reforma','Oferta ação social','Diarista','Encargos bancários','Encargos fiscais','Outras'];
  function imagem(src){return fetch(src).then(function(r){return r.blob()}).then(function(b){return new Promise(function(ok){var f=new FileReader();f.onload=function(){ok(f.result)};f.readAsDataURL(b)})}).catch(function(){return null})}
  function demonstrativo(meses,o){
    return Promise.all([carregar(),imagem('assets/doc/logo-cores-horizontal.jpg'),imagem('assets/doc/logo-cores-reduzido.jpg'),imagem('assets/doc/logo-ipb.jpg')]).then(function(x){
      var J=x[0],LH=x[1],LR=x[2],LI=x[3],doc=new J({unit:'mm',format:'a4'}),W=210,M=25,y;
      function papel(){
        if(LH)doc.addImage(LH,'JPEG',W/2-34,12,68,16.9);
        var yy=297-22;if(LR)doc.addImage(LR,'JPEG',M-4,yy-1,22,10.2);if(LI)doc.addImage(LI,'JPEG',W-M-14,yy-2.5,18,12.4);
        doc.setFont('helvetica','bold');doc.setFontSize(7.5);doc.setTextColor(44,133,99);doc.text(OFICIAL.nome,W/2+6,yy,{align:'center'});
        doc.setFont('helvetica','normal');doc.setTextColor(40);doc.text(OFICIAL.end1,W/2+6,yy+3.3,{align:'center'});doc.text(OFICIAL.end2,W/2+6,yy+6.6,{align:'center'});
        doc.text('E-mail: '+OFICIAL.email+' | Instagram: '+OFICIAL.insta,W/2+6,yy+9.9,{align:'center'});
      }
      function novaPagina(){doc.addPage();papel();return 38}
      papel();y=40;
      doc.setFont('helvetica','bold');doc.setFontSize(11.5);doc.setTextColor(0);doc.text('DEMONSTRATIVO DE MOVIMENTAÇÃO FINANCEIRA',W/2,y,{align:'center'});y+=9;
      doc.setFont('helvetica','normal');doc.setFontSize(10.5);
      (o.intro||'').split(/\n+/).filter(function(p){return p.trim()}).forEach(function(par){
        var txt='          '+par.trim(),ls=doc.splitTextToSize(txt,W-2*M);if(y+ls.length*5.4>255)y=novaPagina();
        doc.text(txt,M,y,{align:'justify',maxWidth:W-2*M,lineHeightFactor:1.45});y+=ls.length*10.5*1.45*0.3528+3});
      y+=6;
      var R=function(v){return v?moeda(v):'-'};
      meses.forEach(function(m,mi){
        var rec={},desp={},extraR=[],extraD=[];
        m.lancs.forEach(function(l){var c=achaCat(l),k=c?c[2]:(l.tipo==='entrada'?'Outras receitas':'Outras');var alvo=l.tipo==='entrada'?rec:desp;alvo[k]=(alvo[k]||0)+Number(l.valor)});
        Object.keys(rec).forEach(function(k){if(DEMO_REC.indexOf(k)<0)extraR.push(k)});Object.keys(desp).forEach(function(k){if(DEMO_DESP.indexOf(k)<0)extraD.push(k)});
        var lr=DEMO_REC.concat(extraR),ld=DEMO_DESP.slice(0,-1).concat(extraD).concat(['Outras']);
        var tr=Number(m.saldoAnt||0),td=0;lr.forEach(function(k){tr+=rec[k]||0});ld.forEach(function(k){td+=desp[k]||0});
        var ant=m.mes===1?[12,m.ano-1]:[m.mes-1,m.ano],rotAnt='Saldo anterior - '+MESES[ant[0]-1]+'/'+String(ant[1]).slice(2)+(m.nota?' (*)':'');
        var B=[[{content:MES_UP[m.mes-1]+' DE '+m.ano,colSpan:4,styles:{fontStyle:'bold'}}],[{content:'RECEITAS',styles:{fontStyle:'bold'}},'','','']];
        B.push([rotAnt,'','R$',R(m.saldoAnt)]);lr.forEach(function(k){B.push([k,'','R$',R(rec[k])])});
        B.push(['','Total',{content:'R$',styles:{fontStyle:'bold'}},{content:R(tr),styles:{fontStyle:'bold'}}]);B.push(['','','','']);
        B.push([{content:'DESPESAS',styles:{fontStyle:'bold'}},'','','']);ld.forEach(function(k){B.push([k,'','R$',R(desp[k])])});
        B.push(['','Total',{content:'R$',styles:{fontStyle:'bold'}},{content:R(td),styles:{fontStyle:'bold'}}]);
        B.push(['Saldo do mês','',{content:'R$',styles:{fontStyle:'bold'}},{content:moeda(tr-td),styles:{fontStyle:'bold'}}]);
        if(m.nota)B.push([{content:'(*) '+m.nota,colSpan:4}]);
        var alt=(B.length+1)*5.6;if(y+alt>262)y=novaPagina();
        doc.autoTable({startY:y,body:B,theme:'grid',styles:{font:'helvetica',fontSize:9.5,cellPadding:{top:.9,bottom:.9,left:1.5,right:1.5},textColor:0,lineColor:0,lineWidth:.2},
          columnStyles:{0:{cellWidth:93},1:{cellWidth:16},2:{cellWidth:10,lineWidth:{top:.2,bottom:.2,left:.2,right:0}},3:{halign:'right',lineWidth:{top:.2,bottom:.2,left:0,right:.2}}},margin:{left:M,right:M,bottom:28},pageBreak:'avoid'});
        y=doc.lastAutoTable.finalY+10;
      });
      if(y>215)y=novaPagina();
      doc.setFont('helvetica','normal');doc.setFontSize(10.5);doc.setTextColor(0);doc.text((o.local||'Maceió-AL')+', '+extenso(o.data)+'.',M,y+4);y+=34;
      doc.setLineWidth(.2);doc.line(M,y,M+70,y);doc.line(W-M-70,y,W-M,y);
      doc.text(o.presidente||'',M+1,y+5);doc.text('Presidente do Conselho',M+1,y+10);doc.text(o.secretario||'',W-M-69,y+5);doc.text('Secretário do Conselho',W-M-69,y+10);
      var p0=meses[0],p1=meses[meses.length-1],nomeP=MESES[p0.mes-1]+' '+p0.ano+(meses.length>1?' a '+MESES[p1.mes-1]+' '+p1.ano:'');
      salvar(doc,'Demonstrativo financeiro IPT '+nomeP+'.pdf','Demonstrativo financeiro · '+nomeP);
    });
  }

  window.IPT_PDF={demonstrativo:demonstrativo,CATS:CATS,ipb:ipb,tabelaIPB:tabelaIPB,moeda:moeda,pct:pct,IPB_REC:IPB_REC,IPB_DESP:IPB_DESP,restrito:restrito,registrar:registrar,carregar:carregar,rol:rol,ata:ata,termo:termo,convocacao:convocacao,documento:documento,financeiro:financeiro,extenso:extenso,brData:brData};
})();
