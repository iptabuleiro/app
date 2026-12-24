/* Login por código no e-mail (sem senha) e áreas protegidas. */
(function(){
  var sb=window.IPT_DB;
  var sessao=null, perfil=null, depois=null, depoisNome=null, emailAtual='';
  window.IPT_AUTH={get sessao(){return sessao},get perfil(){return perfil}};

  // ---------- tela de entrar ----------
  var sh=document.createElement('div');
  sh.className='sheet';sh.id='sh-entrar';sh.setAttribute('role','dialog');sh.setAttribute('aria-modal','true');sh.setAttribute('aria-labelledby','enTit');
  sh.innerHTML=
    '<div class="alca"></div>'+
    '<h2 id="enTit">Entrar</h2>'+
    '<div id="en-1">'+
      '<p class="sub"><b>O jeito mais rápido é entrar com o Google:</b> um toque e pronto, sem senha e sem código.</p>'+
      '<div id="enGis" class="en-gis"></div><button type="button" class="en-google" id="enGoogle" hidden><svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg><span>Entrar com Google</span></button>'+
      '<button type="button" id="enMostrarMail" style="display:block;margin:16px auto 4px;background:none;color:var(--v2);font-weight:600;font-size:15px;padding:8px">Não uso Google · receber um código por e-mail</button>'+
      '<div id="enMailBox" hidden><div class="en-ou"><span>código por e-mail</span></div>'+
      '<div class="grupo"><label for="enMail">E-mail</label><input class="campo" id="enMail" type="email" inputmode="email" autocomplete="email" placeholder="seuemail@exemplo.com"></div>'+
      '<div class="rodape-sheet"><button class="bt-s" type="button" onclick="fecharSheet()">Cancelar</button><button class="bt-p" id="enEnviar" type="button" disabled>Enviar código</button></div></div>'+
    '</div>'+
    '<div id="en-2" hidden>'+
      '<p class="sub">Enviamos o código para <b id="enPara"></b>. Pode levar um minuto.</p>'+
      '<div style="margin-top:12px;padding:12px 14px;border-radius:14px;background:#FBEFE6;color:#7A3F22;font-size:14px;line-height:1.45"><b style="display:block;margin-bottom:2px">Não achou o e-mail? Olhe o Spam.</b>Muitas vezes ele cai na pasta <b>Spam</b> ou <b>Lixo eletrônico</b>. Se estiver lá, abra e toque em <b>“Não é spam”</b>: assim os próximos e-mails da igreja chegam na caixa de entrada.</div>'+
      '<div class="grupo" style="margin-top:14px"><label for="enCod">Código</label><input class="campo en-cod" id="enCod" inputmode="numeric" autocomplete="one-time-code" maxlength="14" placeholder="Código do e-mail"></div>'+
      '<div style="display:flex;justify-content:space-between;gap:10px;margin:-4px 0 8px"><button type="button" id="enColar" style="background:none;color:var(--v2);font-weight:600;font-size:14px;padding:6px 0">Colar o código</button><button type="button" id="enReenviar" style="background:none;color:var(--v2);font-weight:600;font-size:14px;padding:6px 0" disabled>Reenviar</button></div>'+
      '<div class="rodape-sheet"><button class="bt-s" type="button" id="enTrocar">Outro e-mail</button><button class="bt-p" id="enEntrar" type="button" disabled>Entrar</button></div>'+
      '<p class="ov-nota" style="text-align:center"><button type="button" class="link-termo" id="enReenviar">Reenviar código</button></p>'+
    '</div>';
  (document.getElementById('sh-perfil')||document.body.lastElementChild).insertAdjacentElement('afterend',sh);
  var st=document.createElement('style');
  st.textContent='#sh-entrar .sub{color:var(--texto-2,#5B6B62);font-size:15px;line-height:1.5;margin-top:6px}.en-gis{display:flex;justify-content:center;margin-top:18px;min-height:44px}.en-google[hidden]{display:none}.en-google{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:50px;margin-top:18px;border-radius:14px;background:#fff;border:1px solid #DADCE0;color:#1F1F1F;font:500 15px Inter,system-ui,sans-serif;cursor:pointer}.en-google:active{background:#F2F2F2}.en-ou{display:flex;align-items:center;gap:12px;margin:18px 0 6px;color:var(--texto-2,#5B6B62);font-size:13px}.en-ou:before,.en-ou:after{content:"";flex:1;height:1px;background:var(--linha,#E3EAE5)}#sh-perfil .mu-item[hidden]{display:none}.en-cod{font-size:26px;letter-spacing:.4em;text-align:center;font-variant-numeric:tabular-nums}';
  document.head.appendChild(st);

  var $=function(id){return document.getElementById(id)};
  function mailOk(v){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)}
  $('enMail').addEventListener('input',function(){$('enEnviar').disabled=!mailOk(this.value.trim())});
  $('enMostrarMail').onclick=function(){$('enMailBox').hidden=false;this.style.display='none';setTimeout(function(){$('enMail').focus()},100)};
  $('enColar').onclick=function(){if(!navigator.clipboard||!navigator.clipboard.readText){$('enCod').focus();toast('Toque e segure no campo e escolha Colar');return}
    navigator.clipboard.readText().then(function(t){var d=String(t||'').replace(/\D/g,'').slice(0,10);if(d.length<6){toast('Copie o código de números do e-mail e tente de novo');return}$('enCod').value=d;$('enCod').dispatchEvent(new Event('input'))}).catch(function(){$('enCod').focus();toast('Toque e segure no campo e escolha Colar')})};
  var reT=null;function contar(){var n=60,b=$('enReenviar');b.disabled=true;clearInterval(reT);b.textContent='Reenviar em 60s';reT=setInterval(function(){n--;if(n<=0){clearInterval(reT);b.disabled=false;b.textContent='Reenviar o código'}else b.textContent='Reenviar em '+n+'s'},1000)}
  window.__enContar=contar;
  $('enReenviar').onclick=function(){$('en-1').hidden=false;$('en-2').hidden=true;$('enMailBox').hidden=false;$('enMostrarMail').style.display='none';$('enMail').value=emailAtual||$('enMail').value;$('enEnviar').disabled=false;$('enEnviar').click()};
  $('enCod').addEventListener('input',function(){this.value=this.value.replace(/\D/g,'').slice(0,10);$('enEntrar').disabled=this.value.length<6;if(this.value.length===8)entrar()});
  $('enTrocar').onclick=function(){$('en-2').hidden=true;$('en-1').hidden=false;$('enMail').focus()};
  $('enEnviar').onclick=enviarCodigo;$('enReenviar').onclick=enviarCodigo;
  $('enEntrar').onclick=entrar;
  // Botão oficial do Google: a tela do Google mostra o endereço do app (e não o do Supabase)
  var GCLIENT='489749180729-cs3fed59muv824n8boo7ggj8at4pb8di.apps.googleusercontent.com', nonceBruto=null;
  function hex(buf){return [].map.call(new Uint8Array(buf),function(b){return ('0'+b.toString(16)).slice(-2)}).join('')}
  function iniciarGis(){
    if(!sb||!window.crypto||!crypto.subtle){$('enGoogle').hidden=false;return}
    var sc=document.createElement('script');sc.src='https://accounts.google.com/gsi/client';sc.async=true;
    sc.onerror=function(){$('enGoogle').hidden=false};
    sc.onload=function(){
      nonceBruto=hex(crypto.getRandomValues(new Uint8Array(16)));
      crypto.subtle.digest('SHA-256',new TextEncoder().encode(nonceBruto)).then(function(h){
        google.accounts.id.initialize({client_id:GCLIENT,nonce:hex(h),use_fedcm_for_prompt:true,callback:function(resp){
          sb.auth.signInWithIdToken({provider:'google',token:resp.credential,nonce:nonceBruto}).then(function(r){
            if(r.error){toast('Não conseguimos entrar com o Google agora.');console.error(r.error);return}
            sessao=r.data.session;carregarPerfil().then(function(){fecharSheet();var f=depois;depois=null;if(f)setTimeout(f,380)});
          })}});
        var w=Math.min(400,Math.max(220,$('enGis').clientWidth||320));
        google.accounts.id.renderButton($('enGis'),{type:'standard',theme:'outline',size:'large',text:'continue_with',shape:'pill',locale:'pt-BR',width:w});
      });
    };
    document.head.appendChild(sc);
  }
  if(sb)iniciarGis();
  $('enGoogle').onclick=function(){
    try{if(depoisNome)sessionStorage.setItem('ipt_depois',depoisNome)}catch(e){}
    sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}}).then(function(r){if(r.error){toast('Não conseguimos abrir o Google agora.');console.error(r.error)}});
  };

  function ocupado(b,on,txt){b.disabled=on;if(txt)b.textContent=txt}
  function enviarCodigo(){
    emailAtual=$('enMail').value.trim().toLowerCase();if(!mailOk(emailAtual))return;
    var b=$('enEnviar');ocupado(b,true,'Enviando…');
    // o código sai pelo mesmo Gmail das boas-vindas (função "codigo")
    IPT_SERV.conta.enviarCodigo(emailAtual).then(function(){return {}},function(er){return {error:er}}).then(function(r){
      ocupado(b,false,'Enviar código');
      if(r.error){var st=r.error.status;
        toast(st===429?'Já enviamos um código há pouco. Confira seu e-mail (e o spam) ou espere 1 minuto.':'Não conseguimos enviar o código agora. Use o botão do Google, logo acima, que entra na hora.',6000);console.error(r.error);return}
      $('enPara').textContent=emailAtual;$('en-1').hidden=true;$('en-2').hidden=false;if(window.__enContar)__enContar();$('enCod').value='';$('enEntrar').disabled=true;setTimeout(function(){$('enCod').focus()},200);
    });
  }
  function entrar(){
    var cod=$('enCod').value;if(cod.length<6)return;var b=$('enEntrar');ocupado(b,true,'Entrando…');
    sb.auth.verifyOtp({email:emailAtual,token:cod,type:'email'}).then(function(r){return r.error?sb.auth.verifyOtp({email:emailAtual,token:cod,type:'magiclink'}):r}).then(function(r){
      ocupado(b,false,'Entrar');
      if(r.error){toast('Código inválido ou vencido. Confira ou peça outro.');console.error(r.error);return}
      sessao=r.data.session;carregarPerfil().then(function(){fecharSheet();var f=depois;depois=null;if(f)setTimeout(f,380)});
    });
  }
  function resetEntrar(){$('en-1').hidden=false;$('en-2').hidden=true;$('enCod').value='';var mb=$('enMailBox'),mm=$('enMostrarMail');if(mb&&mm&&!emailAtual){mb.hidden=true;mm.style.display=''}}
  var r0=window.resetSheet;window.resetSheet=function(s){r0(s);if(s.id==='sh-entrar')resetEntrar()};

  // de tempos em tempos (e ao voltar para o app) confere se o Conselho mudou o acesso da pessoa
  function conferirAcesso(){if(!sessao||!perfil||document.hidden)return;
    sb.from('perfis').select('*').eq('id',sessao.user.id).maybeSingle().then(function(r){if(!r.data)return;
      var antes=JSON.stringify([perfil.papel,perfil.funcoes||[]]),depois=JSON.stringify([r.data.papel,r.data.funcoes||[]]);
      if(antes!==depois){perfil=r.data;atualizarMenu();toast('Seu acesso no app foi atualizado');if(window.IPT_OBRA&&IPT_OBRA.botao)IPT_OBRA.botao();if(window.IPT_LIDAVISOS)IPT_LIDAVISOS()}})}
  setInterval(conferirAcesso,90000);document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(conferirAcesso,800)});
  function carregarPerfil(){
    if(!sessao){perfil=null;return Promise.resolve()}
    return Promise.all([sb.from('perfis').select('*').eq('id',sessao.user.id).maybeSingle(),carregarPerms()]).then(function(rr){var r=rr[0];perfil=r.data||{papel:'membro',email:sessao.user.email};atualizarMenu();if(window.IPT_PUSH&&IPT_PUSH.ligar)IPT_PUSH.ligar();if(window.IPT_LIDAVISOS)IPT_LIDAVISOS();if(window.IPT_OBRA&&IPT_OBRA.botao)IPT_OBRA.botao()});
  }
  function exigirLogin(f,nome){
    depoisNome=nome||null;
    if(!sb){f();return}
    if(sessao){f();return}
    depois=f;if(window.sheetAberta)fecharSheet();setTimeout(function(){abrirSheet('sh-entrar');setTimeout(function(){$('enMail').focus()},300)},window.sheetAberta?380:0);
  }
  window.exigirLogin=exigirLogin;
  window.sair=function(){sb.auth.signOut().then(function(){sessao=null;perfil=null;atualizarMenu();fecharSheet();mostrar('inicio');toast('Você saiu')})};

  // ---------- menu "Minha área" ----------
  var abS=window.abrirSheet;window.abrirSheet=function(id){abS(id);if(id==='sh-perfil'){atualizarMenu();if(sessao)carregarPerfil()}};
  var NIVEL={pendente:0,membro:1,lider:2,tesoureiro:3,diacono:3,presbitero:4,pastor:4,admin:4};
  function papeisReais(){if(!sessao||!perfil)return [];return [perfil.papel].concat(perfil.funcoes||[]).filter(Boolean)}
  /* "Ver o app como": o admin/pastor vê o app como outra pessoa veria (só a tela; os dados do servidor continuam os dele) */
  var VC=null;try{VC=sessionStorage.getItem('ipt_ver_como')}catch(e){}
  function verComoAtivo(){if(!VC)return false;var r=papeisReais();return r.indexOf('admin')>=0||r.indexOf('pastor')>=0}
  function papeis(){if(verComoAtivo()){if(VC==='visitante')return [];return VC==='pendente'?['pendente']:(VC==='membro'?['membro']:['membro',VC])}return papeisReais()}
  window.IPT_VER_COMO=function(k){try{if(k)sessionStorage.setItem('ipt_ver_como',k);else sessionStorage.removeItem('ipt_ver_como')}catch(e){}location.reload()};
  window.IPT_VC=function(){return verComoAtivo()?VC:null};
  function nivel(){return papeis().reduce(function(m,k){return Math.max(m,NIVEL[k]||0)},0)}
  window.IPT_NIVEL=nivel;
  window.IPT_PAPEIS=papeis;
  /* permissões por função (o pastor e o admin decidem em Painel › Administração) */
  var PERM_PADRAO={presbitero:['cuidado','pessoas','rol','servir','reflexoes','avisos','conselho','financeiro','diaconia','oficinas','atividades','enviar_aviso','escalas','escalas_editar','oracao'],
    diacono:['diaconia','servir','avisos','escalas'],recepcao:['escalas'],coral:['escalas'],tesoureiro:['financeiro'],comunicacao:['pregacoes','series','agenda','programacoes','enviar_aviso','versiculos','musicas'],
    dep_infantil:['atividades'],obra:['obra'],lider:['servir']};
  var PERMS=null;try{var pc=JSON.parse(localStorage.getItem('ipt_permissoes')||'null');if(pc&&pc.acessos)PERMS=pc}catch(e){}
  function carregarPerms(){if(!sb)return Promise.resolve();return sb.from('conteudo').select('valor').eq('chave','permissoes').maybeSingle().then(function(r){if(r.data&&r.data.valor&&r.data.valor.acessos){PERMS=r.data.valor;try{localStorage.setItem('ipt_permissoes',JSON.stringify(PERMS))}catch(e){}}}).catch(function(){})}
  var FUNC_PADRAO=[['presbitero','Presbítero'],['diacono','Diácono'],['tesoureiro','Tesoureiro'],['comunicacao','Líder da comunicação'],['dep_infantil','Coordenação do departamento infantil'],['obra','Comissão da reforma'],['lider_pg','Líder de PG'],['recepcao','Líder da recepção'],['musica','Líder da música'],['coral','Regente do coral'],['acampamento','Comissão do acampamento'],['ump','Diretoria da UMP'],['saf','Diretoria da SAF'],['uph','Diretoria da UPH']].map(function(x){return {k:x[0],n:x[1]}});
  window.IPT_PERMS=function(){return PERMS||{acessos:PERM_PADRAO,funcoes:FUNC_PADRAO}};
  window.IPT_PERMS_SET=function(v){PERMS=v;try{localStorage.setItem('ipt_permissoes',JSON.stringify(v))}catch(e){}atualizarMenu()};
  window.IPT_PODE=function(k){var m=papeis();if(m.indexOf('admin')>=0||m.indexOf('pastor')>=0)return true;var ac=(PERMS&&PERMS.acessos)||PERM_PADRAO;
    return m.some(function(f){return (ac[f]||ac[String(f).split(':')[0]]||[]).indexOf(k)>=0})};
  var PAINEL=['biblioteca','conversa','cuidado','pessoas','rol','servir','reflexoes','avisos','conselho','financeiro','diaconia','metricas','acessos','escalas','escalas_editar'];
  var SOC_F=['ump','saf','uph','recepcao','comunicacao','coral'];
  window.IPT_SOC_PODE=function(){var m=papeis().map(function(f){return String(f).split(':')[0]});return IPT_PODE('rol')||SOC_F.some(function(f){return m.indexOf(f)>=0})};
  window.IPT_PAINEL_PODE=function(){var m=papeis();if(m.indexOf('admin')>=0||m.indexOf('pastor')>=0)return true;return PAINEL.some(function(k){return IPT_PODE(k)})||IPT_SOC_PODE()};
  /* IPT_TEM('presbitero','pastor') ou IPT_TEM(['a','b']): a pessoa tem alguma dessas funções? */
  window.IPT_TEM=function(){var l=Array.prototype.slice.call(arguments);if(Array.isArray(l[0]))l=l[0];var m=papeis();return l.some(function(k){return m.indexOf(k)>=0||m.some(function(x){return String(x).split(':')[0]===k})})};
  var VC_N={visitante:'Visitante (sem entrar)',pendente:'Acabou de se cadastrar',membro:'Membro liberado',diacono:'Diácono',presbitero:'Presbítero',comunicacao:'Líder da comunicação',recepcao:'Coordenação da recepção',coral:'Regente do coral',ump:'Diretoria da UMP',saf:'Diretoria da SAF',uph:'Diretoria da UPH',dep_infantil:'Departamento infantil',tesoureiro:'Tesoureiro',obra:'Comissão da reforma'};
  window.IPT_VC_NOMES=VC_N;
  function faixaVC(){var f=document.getElementById('vcFaixa');if(!verComoAtivo()){if(f)f.remove();return}
    if(!f){f=document.createElement('div');f.id='vcFaixa';f.style.cssText='position:fixed;left:0;right:0;top:0;z-index:200;background:#B5653F;color:#fff;font-size:13.5px;padding:calc(env(safe-area-inset-top) + 6px) 12px 6px;display:flex;align-items:center;gap:8px;justify-content:center;box-shadow:0 2px 10px rgba(0,0,0,.15)';document.body.appendChild(f);document.body.style.paddingTop='44px'}
    f.innerHTML='<span>Vendo o app como: <b>'+(VC_N[VC]||VC)+'</b></span><button type="button" style="background:#fff;color:#7A3F22;border-radius:999px;padding:4px 12px;font-weight:700;font-size:13px">Voltar ao meu acesso</button>';
    f.querySelector('button').onclick=function(){IPT_VER_COMO(null)}}
  function itemVerComo(){var l=document.querySelector('#sh-perfil .mu-lista');if(!l)return;var b=document.getElementById('vcItem'),r=papeisReais(),pode=r.indexOf('admin')>=0||r.indexOf('pastor')>=0;
    if(!pode){if(b)b.remove();return}
    if(!b){b=document.createElement('button');b.id='vcItem';b.className='mu-item';b.type='button';
      b.innerHTML='<span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></span><div><small>Administração</small><b>Ver o app como outra pessoa</b><span>Visitante, membro ou cada função</span></div>';
      b.onclick=function(){var opts=Object.keys(VC_N);var sh=document.getElementById('sh-vc');if(!sh){sh=document.createElement('div');sh.className='sheet';sh.id='sh-vc';sh.innerHTML='<div class="alca"></div><h2>Ver o app como</h2><p class="ld-obs" style="margin:0 0 12px">O app muda os menus, botões e áreas para mostrar o que essa pessoa vê. Para voltar, toque em “Voltar ao meu acesso” na faixa de cima.</p><div class="mu-lista" id="vcLista"></div>';document.body.appendChild(sh)}
        document.getElementById('vcLista').innerHTML=opts.map(function(k){return '<button class="mu-item" type="button" data-k="'+k+'"><div><b>'+VC_N[k]+'</b></div></button>'}).join('');
        document.getElementById('vcLista').querySelectorAll('button').forEach(function(x){x.onclick=function(){IPT_VER_COMO(x.dataset.k)}});
        abrirSheet('sh-vc')};
      l.appendChild(b)}}
  function atualizarMenu(){
    var itens=document.querySelectorAll('#sh-perfil .mu-item'),nota=document.querySelector('#sh-perfil .ov-nota');
    var n=nivel();itemVerComo();faixaVC();
    if(itens[1])itens[1].hidden=!(sb&&n>=1)&&!!sb;
    if(itens[2])itens[2].hidden=!(sb&&window.IPT_PAINEL_PODE&&IPT_PAINEL_PODE())&&!!sb;
    if(!nota)return;
    if(!sessao||(verComoAtivo()&&VC==='visitante')){nota.innerHTML='Comece pelo seu cadastro. Depois, o Conselho libera as outras áreas conforme a sua função. <button type="button" class="link-termo" onclick="exigirLogin(function(){})">Já tenho cadastro: entrar</button>';return}
    var sair=' · <button type="button" class="link-termo" onclick="sair()">Sair</button>';
    if(n===0)nota.innerHTML='Entrou como <b>'+esc(sessao.user.email||'')+'</b>. Preencha o seu cadastro: depois o Conselho libera as outras áreas conforme a sua função.'+sair;
    else nota.innerHTML='Entrou como <b>'+esc(sessao.user.email||'')+'</b>'+sair;
  }
  var LIDER=['diacono','presbitero','pastor','admin'];
  if(sb){
    var a=window.abrirCadastro;window.abrirCadastro=function(){exigirLogin(function(){a();preencherCadastro()},'cad')};
    var m=window.mostrar;window.mostrar=function(v){
      if(v==='lider'&&sb){exigirLogin(function(){
        if(!IPT_PAINEL_PODE()){toast('Esta área é liberada pelo pastor conforme a sua função');return}
        m('lider')},'lider');return}
      if(v==='membros'&&sb){exigirLogin(function(){if(nivel()<1){toast('O Conselho libera esta área depois de conferir o seu cadastro');return}m('membros')},'membros');return}
      m(v)};
    sb.auth.getSession().then(function(r){sessao=r.data.session;carregarPerfil().then(function(){if(window.IPT_NOTIF)IPT_NOTIF.carregar();
      // voltou do Google: segue para onde a pessoa queria ir
      var d=null;try{d=sessionStorage.getItem('ipt_depois');sessionStorage.removeItem('ipt_depois')}catch(e){}
      if(sessao&&d){if(window.abrirInicio)abrirInicio();setTimeout(function(){if(d==='cad')abrirCadastro();else mostrar(d)},300)}
    })});
    sb.auth.onAuthStateChange(function(ev,s){sessao=s;if(ev==='SIGNED_OUT'){perfil=null;atualizarMenu()}});
    atualizarMenu();
  }

  // ---------- Meu cadastro: salvar no rol ----------
  var meuId=null;
  function chip(id){var b=document.querySelector('#'+id+' button.on');return b?(b.dataset.v||b.textContent.trim()):''}
  function setChip(id,v){if(!v)return;document.querySelectorAll('#'+id+' button').forEach(function(b){if((b.dataset.v||b.textContent.trim())===v)b.click()})}
  function setv(id,v){var e=$(id);if(e&&v!=null)e.value=v}
  function preencherCadastro(){
    if(!sessao)return;
    setv('cMail',sessao.user.email);
    sb.from('membros').select('*').eq('user_id',sessao.user.id).maybeSingle().then(function(r){
      var d=r.data;if(!d)return;meuId=d.id;
      setv('cNome',d.nome);setv('cNasc',deIso(d.nascimento));setv('cCivil',d.estado_civil);setv('cNat',d.naturalidade);setv('cCpf',d.cpf);
      setv('cEsc',d.escolaridade);setv('cProf',d.profissao);setv('cZap',d.whatsapp);setv('cMail',d.email||sessao.user.email);
      setv('cCep',d.cep);setv('cBairro',d.bairro);setv('cEnd',d.endereco);setv('cOrigem',d.origem);
      setv('cBat',deIso(d.batismo_data));setv('cPf',deIso(d.profissao_fe_data));setv('cBatIg',d.batismo_igreja);setv('cConj',d.conjuge);if(window.IPT_CONJ_SET)IPT_CONJ_SET(d.conjuge_id||null,d.conjuge);setv('cCas',deIso(d.casamento_data));
      setChip('cSexo',d.sexo);setChip('cSit',d.situacao==='frequentador'?'frequenta':'membro');setChip('cAdm',d.admissao_tipo);if(window.IPT_CAD_PREENCHER)IPT_CAD_PREENCHER(d);
      carregarFilhosFamilia(d);
      if(d.foto_path)sb.storage.from('fotos').createSignedUrl(d.foto_path,3600).then(function(u){if(u.data){window.cadFoto=u.data.signedUrl;var a=$('cAv');a.innerHTML='<img alt="Sua foto" src="'+u.data.signedUrl+'">';$('cFotoBt').textContent='Tirar outra'}});
    });
  }
  // filhos da família: os que eu cadastrei e os que o meu cônjuge já cadastrou (aparecem prontos, sem precisar cadastrar de novo)
  var famIds=[];
  function carregarFilhosFamilia(d){famIds=[d.id];if(d.conjuge_id)famIds.push(d.conjuge_id);
    var outros=sb.from('membros').select('id,nome').eq('conjuge_id',d.id);
    Promise.resolve(outros).then(function(o){(o&&o.data||[]).forEach(function(c){if(famIds.indexOf(c.id)<0)famIds.push(c.id)});
      return sb.from('filhos').select('*').in('responsavel_id',famIds).order('nome')}).then(function(f){var box=$('cFilhos');if(!box||!(f&&f.data||[]).length)return;box.innerHTML='';
        f.data.forEach(function(x){addFilho(x);if(x.responsavel_id!==d.id){var el=box.lastElementChild;if(el){el.dataset.outro=x.responsavel_id;var n=document.createElement('p');n.className='cad-filho-obs';n.textContent='Já cadastrado pelo seu cônjuge. Se precisar, corrija aqui.';el.insertBefore(n,el.firstChild)}}})})}
  function chaveNome(t){return String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim()}
  (function(){var c=document.createElement('style');c.textContent='.cad-filho-obs{margin:0 0 6px;font-size:12.5px;color:var(--v2);font-weight:600}';document.head.appendChild(c)})();
  function nul(v){return v===''?null:v}
  function salvarCadastro(){
    var uid=sessao.user.id, arq=window.cadFotoBlob||($('cFoto').files&&$('cFoto').files[0]);
    var dados={user_id:uid,nome:$('cNome').value.trim(),cpf:$('cCpf').value.trim(),nascimento:isoDe($('cNasc').value),naturalidade:$('cNat').value.trim(),
      sexo:chip('cSexo')||null,estado_civil:$('cCivil').value,escolaridade:$('cEsc').value,profissao:$('cProf').value.trim(),whatsapp:$('cZap').value.trim(),email:$('cMail').value.trim(),
      cep:$('cCep').value.trim(),bairro:$('cBairro').value.trim(),endereco:$('cEnd').value.trim(),
      situacao:chip('cSit')==='frequenta'?'frequentador':'comungante',admissao_tipo:chip('cAdm')||null,origem:$('cOrigem').value.trim(),
      batismo_data:isoDe($('cBat').value),profissao_fe_data:isoDe($('cPf').value),batismo_igreja:$('cBatIg').value.trim(),
      conjuge:$('cConj').value.trim(),conjuge_id:(window.IPT_CONJ_ID&&IPT_CONJ_ID())||null,casamento_data:isoDe($('cCas').value),
      consentimento_em:new Date().toISOString(),consentimento_versao:'provisorio-2026-12'};
    if(window.IPT_CAD_EXTRA){var ex=IPT_CAD_EXTRA();dados.trabalho=ex.trabalho;dados.servir_areas=ex.servir_areas;dados.servir_outro=ex.servir_outro;if(ex.sociedades)dados.sociedades=ex.sociedades}
    var foto=arq?sb.storage.from('fotos').upload(uid+'/rosto.jpg',arq,{upsert:true,contentType:arq.type||'image/jpeg'}).then(function(r){if(r.error)throw r.error;dados.foto_path=uid+'/rosto.jpg'}):Promise.resolve();
    return foto.then(function(){
      var q=meuId?sb.from('membros').update(dados).eq('id',meuId).select('id').single():sb.from('membros').insert(dados).select('id').single();
      return q}).then(function(r){if(r.error)throw r.error;meuId=r.data.id;
      var linhas=[].map.call(document.querySelectorAll('#cFilhos .cad-filho'),function(f){var i=f.querySelectorAll('input');
        var g=function(k){var b=f.querySelector('[data-g="'+k+'"] button.on');return b?b.dataset.v:null};
        var d={nome:i[0].value.trim(),nascimento:isoDe(i[1].value),sexo:g('sexo'),batizado:g('bat')||'nao_sei'};if(!f.dataset.id)d.responsavel_id=meuId;
        return {id:f.dataset.id||null,d:d}}).filter(function(f){return f.d.nome});
      // o mesmo nome digitado duas vezes nesta lista vira um só
      var vistos={};linhas=linhas.filter(function(f){var k=chaveNome(f.d.nome);if(vistos[k]&&!f.id)return false;vistos[k]=1;return true});
      var manter=linhas.filter(function(f){return f.id}).map(function(f){return f.id});
      var fam=famIds.length?famIds.slice():[meuId];if(fam.indexOf(meuId)<0)fam.push(meuId);
      var del=sb.from('filhos').delete().in('responsavel_id',fam);if(manter.length)del=del.not('id','in','('+manter.join(',')+')');
      return del.then(function(){return Promise.all(linhas.map(function(f){return f.id?sb.from('filhos').update(f.d).eq('id',f.id):sb.from('filhos').insert(f.d)}))})
        .then(function(rs){var er=rs.filter(function(x){return x&&x.error})[0];return er||{}})})
      .then(function(r){if(r&&r.error)throw r.error});
  }
  if(sb){
    var ir=window.cadIr;window.cadIr=function(d){
      if(d>0&&window.cadE===4&&sessao){
        if(!$('cOk').checked){toast('Marque a autorização para enviar');return}
        if(!$('cOkFilhosL').hidden&&!$('cOkFilhos').checked){toast('Marque a autorização dos filhos');return}
        var b=$('cadProx');b.disabled=true;b.textContent='Enviando, aguarde…';
        salvarCadastro().then(function(){b.disabled=false;if(window.IPT_CONFIRMAR&&meuId)IPT_CONFIRMAR('membros',meuId);ir(d)}).catch(function(e){console.error(e);b.disabled=false;b.textContent='Enviar cadastro';toast('Não conseguimos enviar agora. Nada foi salvo; tente de novo.',5000)});
        return}
      ir(d)};
  }
})();
