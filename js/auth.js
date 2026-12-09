/* Login por código no e-mail (sem senha) e áreas protegidas. */
(function(){
  var sb=window.IPT_DB;
  var sessao=null, perfil=null, depois=null, emailAtual='';
  window.IPT_AUTH={get sessao(){return sessao},get perfil(){return perfil}};

  // ---------- tela de entrar ----------
  var sh=document.createElement('div');
  sh.className='sheet';sh.id='sh-entrar';sh.setAttribute('role','dialog');sh.setAttribute('aria-modal','true');sh.setAttribute('aria-labelledby','enTit');
  sh.innerHTML=
    '<div class="alca"></div>'+
    '<h2 id="enTit">Entrar</h2>'+
    '<div id="en-1">'+
      '<p class="sub">Use o seu e-mail. Vamos mandar um código de 6 números: não precisa de senha.</p>'+
      '<div class="grupo" style="margin-top:14px"><label for="enMail">E-mail</label><input class="campo" id="enMail" type="email" inputmode="email" autocomplete="email" placeholder="seuemail@exemplo.com"></div>'+
      '<div class="rodape-sheet"><button class="bt-s" type="button" onclick="fecharSheet()">Cancelar</button><button class="bt-p" id="enEnviar" type="button" disabled>Enviar código</button></div>'+
    '</div>'+
    '<div id="en-2" hidden>'+
      '<p class="sub">Enviamos o código para <b id="enPara"></b>. Pode levar um minuto. Confira também o spam.</p>'+
      '<div class="grupo" style="margin-top:14px"><label for="enCod">Código</label><input class="campo en-cod" id="enCod" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000"></div>'+
      '<div class="rodape-sheet"><button class="bt-s" type="button" id="enTrocar">Outro e-mail</button><button class="bt-p" id="enEntrar" type="button" disabled>Entrar</button></div>'+
      '<p class="ov-nota" style="text-align:center"><button type="button" class="link-termo" id="enReenviar">Reenviar código</button></p>'+
    '</div>';
  (document.getElementById('sh-perfil')||document.body.lastElementChild).insertAdjacentElement('afterend',sh);
  var st=document.createElement('style');
  st.textContent='#sh-entrar .sub{color:var(--texto-2,#5B6B62);font-size:15px;line-height:1.5;margin-top:6px}.en-cod{font-size:26px;letter-spacing:.4em;text-align:center;font-variant-numeric:tabular-nums}';
  document.head.appendChild(st);

  var $=function(id){return document.getElementById(id)};
  function mailOk(v){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)}
  $('enMail').addEventListener('input',function(){$('enEnviar').disabled=!mailOk(this.value.trim())});
  $('enCod').addEventListener('input',function(){this.value=this.value.replace(/\D/g,'').slice(0,6);$('enEntrar').disabled=this.value.length!==6;if(this.value.length===6)entrar()});
  $('enTrocar').onclick=function(){$('en-2').hidden=true;$('en-1').hidden=false;$('enMail').focus()};
  $('enEnviar').onclick=enviarCodigo;$('enReenviar').onclick=enviarCodigo;
  $('enEntrar').onclick=entrar;

  function ocupado(b,on,txt){b.disabled=on;if(txt)b.textContent=txt}
  function enviarCodigo(){
    emailAtual=$('enMail').value.trim().toLowerCase();if(!mailOk(emailAtual))return;
    var b=$('enEnviar');ocupado(b,true,'Enviando…');
    sb.auth.signInWithOtp({email:emailAtual,options:{shouldCreateUser:true}}).then(function(r){
      ocupado(b,false,'Enviar código');
      if(r.error){toast(r.error.status===429?'Muitos envios seguidos. Espere um pouco e tente de novo.':'Não conseguimos enviar o código agora.');console.error(r.error);return}
      $('enPara').textContent=emailAtual;$('en-1').hidden=true;$('en-2').hidden=false;$('enCod').value='';$('enEntrar').disabled=true;setTimeout(function(){$('enCod').focus()},200);
    });
  }
  function entrar(){
    var cod=$('enCod').value;if(cod.length!==6)return;var b=$('enEntrar');ocupado(b,true,'Entrando…');
    sb.auth.verifyOtp({email:emailAtual,token:cod,type:'email'}).then(function(r){
      ocupado(b,false,'Entrar');
      if(r.error){toast('Código inválido ou vencido. Confira ou peça outro.');console.error(r.error);return}
      sessao=r.data.session;carregarPerfil().then(function(){fecharSheet();var f=depois;depois=null;if(f)setTimeout(f,380)});
    });
  }
  function resetEntrar(){$('en-1').hidden=false;$('en-2').hidden=true;$('enCod').value=''}
  var r0=window.resetSheet;window.resetSheet=function(s){r0(s);if(s.id==='sh-entrar')resetEntrar()};

  function carregarPerfil(){
    if(!sessao){perfil=null;return Promise.resolve()}
    return sb.from('perfis').select('*').eq('id',sessao.user.id).maybeSingle().then(function(r){perfil=r.data||{papel:'membro',email:sessao.user.email};atualizarMenu()});
  }
  function exigirLogin(f){
    if(!sb){f();return}
    if(sessao){f();return}
    depois=f;if(window.sheetAberta)fecharSheet();setTimeout(function(){abrirSheet('sh-entrar');setTimeout(function(){$('enMail').focus()},300)},window.sheetAberta?380:0);
  }
  window.exigirLogin=exigirLogin;
  window.sair=function(){sb.auth.signOut().then(function(){sessao=null;perfil=null;atualizarMenu();fecharSheet();mostrar('inicio');toast('Você saiu')})};

  // ---------- menu "Minha área" ----------
  function atualizarMenu(){
    var nota=document.querySelector('#sh-perfil .ov-nota');if(!nota)return;
    if(sessao){nota.innerHTML='Entrou como <b>'+(sessao.user.email||'')+'</b> · <button type="button" class="link-termo" onclick="sair()">Sair</button>'}
    else nota.textContent='Para ver o seu cadastro, entre com o seu e-mail. A área da liderança é só para pastor, presbíteros e diáconos.';
  }
  var LIDER=['diacono','presbitero','pastor','admin'];
  if(sb){
    var a=window.abrirCadastro;window.abrirCadastro=function(){exigirLogin(function(){a();preencherCadastro()})};
    var m=window.mostrar;window.mostrar=function(v){
      if(v==='lider'&&sb){exigirLogin(function(){
        if(LIDER.indexOf(perfil&&perfil.papel)<0){toast('Área só para pastor, presbíteros e diáconos');return}
        m('lider')});return}
      if(v==='membros'&&sb){exigirLogin(function(){m('membros')});return}
      m(v)};
    sb.auth.getSession().then(function(r){sessao=r.data.session;carregarPerfil()});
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
      setv('cNome',d.nome);setv('cNasc',d.nascimento);setv('cCivil',d.estado_civil);setv('cNat',d.naturalidade);setv('cCpf',d.cpf);
      setv('cEsc',d.escolaridade);setv('cProf',d.profissao);setv('cZap',d.whatsapp);setv('cMail',d.email||sessao.user.email);
      setv('cCep',d.cep);setv('cBairro',d.bairro);setv('cEnd',d.endereco);setv('cOrigem',d.origem);
      setv('cBat',d.batismo_data);setv('cPf',d.profissao_fe_data);setv('cBatIg',d.batismo_igreja);setv('cConj',d.conjuge);setv('cCas',d.casamento_data);
      setChip('cSit',d.situacao==='frequentador'?'frequenta':'membro');setChip('cAdm',d.admissao_tipo);
      if(d.foto_path)sb.storage.from('fotos').createSignedUrl(d.foto_path,3600).then(function(u){if(u.data){window.cadFoto=u.data.signedUrl;var a=$('cAv');a.innerHTML='<img alt="Sua foto" src="'+u.data.signedUrl+'">';$('cFotoBt').textContent='Trocar foto'}});
    });
  }
  function nul(v){return v===''?null:v}
  function salvarCadastro(){
    var uid=sessao.user.id, arq=$('cFoto').files&&$('cFoto').files[0];
    var dados={user_id:uid,nome:$('cNome').value.trim(),cpf:$('cCpf').value.trim(),nascimento:nul($('cNasc').value),naturalidade:$('cNat').value.trim(),
      estado_civil:$('cCivil').value,escolaridade:$('cEsc').value,profissao:$('cProf').value.trim(),whatsapp:$('cZap').value.trim(),email:$('cMail').value.trim(),
      cep:$('cCep').value.trim(),bairro:$('cBairro').value.trim(),endereco:$('cEnd').value.trim(),
      situacao:chip('cSit')==='frequenta'?'frequentador':'comungante',admissao_tipo:chip('cAdm')||null,origem:$('cOrigem').value.trim(),
      batismo_data:nul($('cBat').value),profissao_fe_data:nul($('cPf').value),batismo_igreja:$('cBatIg').value.trim(),
      conjuge:$('cConj').value.trim(),casamento_data:nul($('cCas').value),
      consentimento_em:new Date().toISOString(),consentimento_versao:'provisorio-2026-12'};
    var foto=arq?sb.storage.from('fotos').upload(uid+'/rosto.jpg',arq,{upsert:true,contentType:arq.type||'image/jpeg'}).then(function(r){if(r.error)throw r.error;dados.foto_path=uid+'/rosto.jpg'}):Promise.resolve();
    return foto.then(function(){
      var q=meuId?sb.from('membros').update(dados).eq('id',meuId).select('id').single():sb.from('membros').insert(dados).select('id').single();
      return q}).then(function(r){if(r.error)throw r.error;meuId=r.data.id;
      var fs=[].map.call(document.querySelectorAll('#cFilhos .cad-filho'),function(f){var i=f.querySelectorAll('input'),b=f.querySelector('.chips button.on');
        var t=b?b.textContent.trim():'';return {responsavel_id:meuId,nome:i[0].value.trim(),nascimento:nul(i[1].value),batizado:t==='Sim'?'sim':t==='Não'?'nao':'nao_sei'}}).filter(function(f){return f.nome});
      return sb.from('filhos').delete().eq('responsavel_id',meuId).then(function(){return fs.length?sb.from('filhos').insert(fs):{}})})
      .then(function(r){if(r&&r.error)throw r.error});
  }
  if(sb){
    var ir=window.cadIr;window.cadIr=function(d){
      if(d>0&&window.cadE===4&&sessao){
        if(!$('cOk').checked){toast('Marque a autorização para enviar');return}
        if(!$('cOkFilhosL').hidden&&!$('cOkFilhos').checked){toast('Marque a autorização dos filhos');return}
        var b=$('cadProx');b.disabled=true;b.textContent='Enviando…';
        salvarCadastro().then(function(){b.disabled=false;ir(d)}).catch(function(e){console.error(e);b.disabled=false;b.textContent='Enviar cadastro';toast('Não conseguimos salvar agora. Tente de novo.')});
        return}
      ir(d)};
  }
})();
