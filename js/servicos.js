/* Camada de serviços do app da IPT.
   Todo acesso a banco de dados, arquivos, conta (login) e envios passa a poder ser feito por aqui,
   com funções de nomes simples. Hoje a implementação usa o Supabase; para trocar de fornecedor no futuro,
   basta reescrever ESTE arquivo mantendo os mesmos nomes (veja docs/MIGRACAO.md).
   As telas novas já usam IPT_SERV; as antigas vão sendo passadas para cá aos poucos. */
(function(){
  var C=window.IPT_CFG||{};
  function sb(){return window.IPT_DB||null}
  function precisa(){var c=sb();if(!c)throw new Error('sem conexão com o servidor');return c}
  function ok(r){if(r&&r.error)throw r.error;return r?r.data:null}
  // filtros simples: {onde:{col:valor}, em:{col:[...]}, de:{col:min}, ate:{col:max}, ordem:'col', desc:true, limite:50}
  function filtra(q,o){o=o||{};
    Object.keys(o.onde||{}).forEach(function(k){var v=o.onde[k];q=v===null?q.is(k,null):q.eq(k,v)});
    Object.keys(o.em||{}).forEach(function(k){q=q.in(k,o.em[k])});
    Object.keys(o.de||{}).forEach(function(k){q=q.gte(k,o.de[k])});
    Object.keys(o.ate||{}).forEach(function(k){q=q.lte(k,o.ate[k])});
    if(o.ordem)q=q.order(o.ordem,{ascending:!o.desc});
    if(o.limite)q=q.limit(o.limite);
    return q}

  var banco={
    listar:function(tabela,o){return filtra(precisa().from(tabela).select((o&&o.campos)||'*'),o).then(ok).then(function(d){return d||[]})},
    um:function(tabela,onde){return filtra(precisa().from(tabela).select('*'),{onde:onde}).maybeSingle().then(ok)},
    inserir:function(tabela,reg){return precisa().from(tabela).insert(reg).select('*').single().then(ok)},
    atualizar:function(tabela,onde,dados){return filtra(precisa().from(tabela).update(dados),{onde:onde}).then(ok)},
    gravar:function(tabela,reg,conflito){return precisa().from(tabela).upsert(reg,conflito?{onConflict:conflito}:undefined).then(ok)},
    apagar:function(tabela,onde){return filtra(precisa().from(tabela).delete(),{onde:onde}).then(ok)},
    funcao:function(nome,args){return precisa().rpc(nome,args||{}).then(ok)}
  };
  var arquivos={
    enviar:function(pasta,caminho,arq,tipo){return precisa().storage.from(pasta).upload(caminho,arq,{upsert:true,contentType:tipo||arq.type}).then(ok)},
    urlPublica:function(pasta,caminho){return precisa().storage.from(pasta).getPublicUrl(caminho).data.publicUrl},
    urlsPrivadas:function(pasta,caminhos,segundos){return precisa().storage.from(pasta).createSignedUrls(caminhos,segundos||3600).then(ok).then(function(l){var m={};(l||[]).forEach(function(u){if(u.signedUrl)m[u.path]=u.signedUrl});return m})},
    apagar:function(pasta,caminhos){return precisa().storage.from(pasta).remove(caminhos).then(ok)}
  };
  var conta={
    sessao:function(){return precisa().auth.getSession().then(function(r){return r.data&&r.data.session||null})},
    aoMudar:function(fn){return precisa().auth.onAuthStateChange(function(ev,s){fn(s||null,ev)})},
    // o código vai pelo e-mail da igreja (função "codigo"), não pelo e-mail do fornecedor
    enviarCodigo:function(email){return precisa().functions.invoke('codigo',{body:{email:email}}).then(function(r){if(r.error){var e=r.error;e.status=e.context&&e.context.status;throw e}return true})},
    conferirCodigo:function(email,codigo){var c=precisa();return c.auth.verifyOtp({email:email,token:codigo,type:'email'}).then(function(r){return r.error?c.auth.verifyOtp({email:email,token:codigo,type:'magiclink'}):r}).then(ok)},
    sair:function(){return precisa().auth.signOut()}
  };
  var envios={
    // e-mail de confirmação de um cadastro (boas-vindas, oração, visita, servir, inscrição)
    confirmacao:function(tabela,id){return precisa().functions.invoke('confirmar',{body:{tabela:tabela,id:id}}).then(function(r){return !r.error})},
    funcao:function(nome,corpo){return precisa().functions.invoke(nome,{body:corpo||{}}).then(ok)}
  };
  window.IPT_SERV={provedor:'supabase',url:C.url||'',banco:banco,arquivos:arquivos,conta:conta,envios:envios};
})();
