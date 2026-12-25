/* Mural › Programações: cada programação marcada já ganha um álbum.
   Membros (liberados pelo Conselho) enviam fotos (reduzidas no aparelho) e vídeos de até 50 MB. Link próprio: #album/ID */
(function(){
  var sb=window.IPT_DB;
  /* como chegar: o Local vira botões do Google Maps e do Waze (Maceió, se a cidade não foi escrita) */
  var PINO='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
  function comoChegar(l){l=(l||'').trim();if(!l)return '';
    var gm,wz;if(/^https:\/\//.test(l)){gm=l;wz=''}else{var q=/macei|alagoas|\bAL\b/.test(l)?l:l+', Maceió - AL';gm='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);wz='https://waze.com/ul?q='+encodeURIComponent(q)+'&navigate=yes'}
    return '<div class="al-rota"><a href="'+e(gm)+'" target="_blank" rel="noopener">'+PINO+'Google Maps</a>'+(wz?'<a class="wz" href="'+e(wz)+'" target="_blank" rel="noopener">'+PINO+'Waze</a>':'')+'</div>'}
  (function(){var c=document.createElement('style');c.textContent='.pg-quem{display:grid;grid-template-columns:1fr 1fr;gap:8px}.pg-quem button{text-align:left;padding:10px 12px;border-radius:14px;background:#F3EEE4;border:2px solid transparent;font:inherit}.pg-quem button b{display:block;color:var(--v3);font-size:15px}.pg-quem button small{display:block;color:var(--t2);font-size:12.5px;line-height:1.3;margin-top:2px}.pg-quem button.on{background:#E3F4EA;border-color:var(--v2)}';document.head.appendChild(c)})();
  (function(){var c=document.createElement('style');c.textContent='.al-rota{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0 4px}.al-rota a{display:flex;align-items:center;justify-content:center;gap:8px;min-height:46px;border-radius:14px;background:var(--v2);color:#fff;font-weight:600;text-decoration:none}.al-rota a.wz{background:#fff;color:var(--v2);box-shadow:inset 0 0 0 1.5px var(--v2)}.al-rota a:only-child{grid-column:1/-1}';document.head.appendChild(c)})();
  var $=function(id){return document.getElementById(id)};
  function e(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function A(){return window.IPT_AUTH||{}}
  function papel(){return (A().perfil||{}).papel||null}
  function eu(){return ((A().sessao||{}).user||{}).id||null}
  function membro(){var p=papel();return !!p&&p!=='pendente'}
  function marca(){return membro()}
  function editaTodas(){return (window.IPT_TEM||function(){return false})('lider','diacono','presbitero','pastor','admin','comunicacao')}
  function apaga(){return (window.IPT_TEM||function(){return false})('presbitero','pastor','admin','comunicacao')}
  function meuNome(){var p=A().perfil||{},u=(A().sessao||{}).user||{};return p.nome||(u.email||'').split('@')[0]}
  var MES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'],SEM=['dom','seg','ter','qua','qui','sex','sáb'];
  function hojeIso(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  function dia(iso){var d=new Date(iso+'T12:00:00');return {d:d.getDate(),m:MES[d.getMonth()],s:SEM[d.getDay()]}}

  var css=document.createElement('style');
  css.textContent='.mu-abas.mu3{grid-template-columns:1fr 1fr 1fr}.mu-abas.mu3 button{min-height:44px;height:auto;font-size:14px;padding:0 6px;white-space:nowrap}.pg-lista{display:flex;flex-direction:column;gap:10px;padding:0 20px 24px}.pg-card{display:flex;gap:12px;align-items:center;background:#fff;border-radius:18px;padding:12px;box-shadow:var(--sombra);text-align:left;width:100%}'+
    '.pg-data{flex:0 0 56px;height:62px;border-radius:14px;background:var(--papel);display:flex;flex-direction:column;align-items:center;justify-content:center;color:var(--v3)}.pg-data b{font-size:22px;line-height:1}.pg-data small{font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:var(--t2)}'+
    '.pg-card .tx{flex:1;min-width:0}.pg-card .tx b{display:block;color:var(--v3)}.pg-card .tx span{font-size:13px;color:var(--t2)}.pg-capa{flex:0 0 56px;height:56px;border-radius:12px;background:var(--papel) center/cover;display:grid;place-items:center;color:var(--v2);font-size:12px;font-weight:600}'+
    '.pg-h{font-family:var(--t-marca);color:var(--v3);font-size:16px;margin:16px 20px 8px}.pg-bar{display:flex;gap:8px;padding:0 20px 10px}.pg-bar button{min-height:44px}'+
    '.al-grade{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin-top:12px}.al-grade button{aspect-ratio:1;background:var(--papel) center/cover;border-radius:8px;position:relative;overflow:hidden}.al-grade .vid::after{content:"▶";position:absolute;inset:0;display:grid;place-items:center;color:#fff;font-size:24px;text-shadow:0 1px 6px rgba(0,0,0,.5)}'+
    '.al-env{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.al-prog{font-size:13px;color:var(--t2);margin-top:6px}'+
    '.al-ver{position:fixed;inset:0;background:rgba(10,20,15,.96);z-index:200;display:flex;flex-direction:column}.al-ver[hidden]{display:none}.al-ver .m{flex:1;display:grid;place-items:center;padding:10px;min-height:0}.al-ver img,.al-ver video{max-width:100%;max-height:100%;border-radius:8px}'+
    '.al-ver .b{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:12px 14px;color:#fff;font-size:14px}.al-ver .b button,.al-ver .b a{color:#fff;min-height:44px;padding:0 12px;border-radius:10px;background:rgba(255,255,255,.12);display:inline-flex;align-items:center;text-decoration:none}';
  document.head.appendChild(css);

  // ---------- aba no Mural ----------
  var abas=document.querySelector('.mu-abas'),ag=$('mu-agenda');if(!abas||!ag)return;
  abas.classList.add('mu3');var bAg=abas.querySelector('[data-mu=agenda]');if(bAg&&/semana/.test(bAg.textContent))bAg.textContent='Agenda';
  var bt=document.createElement('button');bt.dataset.mu='prog';bt.textContent='Programações';bt.onclick=function(){muAba('prog')};abas.appendChild(bt);
  var sec=document.createElement('section');sec.className='mu-painel';sec.id='mu-prog';sec.hidden=true;ag.insertAdjacentElement('afterend',sec);
  var mu=window.muAba;window.muAba=function(a){mu.apply(this,arguments);if(a==='prog')carregar()};

  var P={lista:[],capas:{},cont:{}};
  function carregar(){
    if(!sb){sec.innerHTML='<p class="ld-vazio">Em breve.</p>';return}
    sb.from('programacoes').select('*').order('data',{ascending:false}).then(function(r){
      P.lista=r.data||[];desenhar();
      if(membro())sb.from('album_midias').select('programacao_id,caminho,tipo').order('criado_em').then(function(x){P.cont={};P.capa={};var cap={};
        (x.data||[]).forEach(function(m){P.cont[m.programacao_id]=(P.cont[m.programacao_id]||0)+1;if(m.tipo==='foto'&&!cap[m.programacao_id])cap[m.programacao_id]=m.caminho});
        var ids=Object.keys(cap);if(!ids.length){desenhar();return}
        sb.storage.from('album').createSignedUrls(ids.map(function(k){return cap[k]}),3600).then(function(u){(u.data||[]).forEach(function(s,i){if(s.signedUrl)P.capas[ids[i]]=s.signedUrl});desenhar()})});
    });
  }
  function card(p){var d=dia(p.data),n=P.cont[p.id]||0,c=P.capas[p.id];
    return '<button class="pg-card" data-id="'+p.id+'"><div class="pg-data"><small>'+d.s+'</small><b>'+d.d+'</b><small>'+d.m+'</small></div><div class="tx"><b>'+e(p.titulo)+'</b><span>'+[p.hora,p.local].filter(Boolean).map(e).join(' · ')+'</span></div>'+
      (c?'<span class="pg-capa" style="background-image:url(\''+c+'\')"></span>':membro()?'<span class="pg-capa">'+(n?n+' itens':'Álbum')+'</span>':'')+'</button>'}
  function desenhar(){
    var h=hojeIso(),fut=P.lista.filter(function(p){return p.data>=h}).reverse(),pas=P.lista.filter(function(p){return p.data<h});
    sec.innerHTML=(marca()?'<div class="pg-bar"><button class="bt-p" id="pgNova">Marcar programação</button></div>':'')+
      '<h3 class="pg-h">Próximas</h3><div class="pg-lista">'+(fut.length?fut.map(card).join(''):'<p class="ld-vazio">Nenhuma programação marcada ainda.</p>')+'</div>'+
      (pas.length?'<h3 class="pg-h">Álbuns</h3><div class="pg-lista">'+pas.map(card).join('')+'</div>':'')+
      (!membro()?'<p class="ld-obs" style="margin:0 20px 24px">As fotos e vídeos dos álbuns ficam visíveis para os membros. <button class="link-termo" id="pgEntrar">Entrar</button></p>':'');
    sec.querySelectorAll('.pg-card').forEach(function(b){b.onclick=function(){abrirAlbum(b.dataset.id)}});
    if($('pgNova'))$('pgNova').onclick=function(){editar(null)};
    if($('pgEntrar'))$('pgEntrar').onclick=function(){exigirLogin(function(){carregar()})};
  }

  function sheet(id,t){var s=$(id);if(s)return s;s=document.createElement('div');s.className='sheet';s.id=id;s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');
    s.innerHTML='<div class="alca"></div><h2>'+e(t)+'</h2><div class="cs-corpo"></div>';document.body.appendChild(s);return s}

  // ---------- marcar / editar programação ----------
  function editar(p){
    var novo=!p;p=p||{titulo:'',data:hojeIso(),hora:'',local:'Na igreja',descricao:''};
    var s=sheet('sh-prog','Programação'),c=s.querySelector('.cs-corpo');s.querySelector('h2').textContent=novo?'Marcar programação':'Editar programação';
    c.innerHTML='<div class="ld-form"><div class="grupo"><label for="pgT">Nome</label><input class="campo" id="pgT" value="'+e(p.titulo)+'" placeholder="Ex.: Ajuntamento 2027, Culto de Natal"></div>'+
      '<div class="cad-2"><div class="grupo"><label for="pgD">Data</label><input class="campo cdata" id="pgD" inputmode="numeric" maxlength="10" value="'+(window.deIso?deIso(p.data):p.data)+'"></div><div class="grupo"><label for="pgH">Horário</label><input class="campo" id="pgH" value="'+e(p.hora||'')+'" placeholder="19h30"></div></div>'+
      '<div class="grupo"><label for="pgL">Local</label><input class="campo" id="pgL" value="'+e(p.local||'')+'"><small style="display:block;margin-top:5px;color:var(--t2)">Com o nome do lugar ou o endereço, o álbum mostra os botões do Google Maps e do Waze.</small></div>'+
      '<div class="grupo"><label>Quem vê esta programação</label><div class="pg-quem" role="radiogroup"><button type="button" role="radio" data-pub="1" class="'+(p.publico===false?'':'on')+'"><b>Todos</b><small>Aparece também para visitantes</small></button><button type="button" role="radio" data-pub="0" class="'+(p.publico===false?'on':'')+'"><b>Só membros</b><small>Visitantes não veem nem recebem aviso</small></button></div><small style="display:block;margin-top:5px;color:var(--t2)">As fotos e os vídeos do álbum são sempre só para os membros.</small></div>'+
      '<div class="grupo"><label for="pgX">Descrição</label><textarea class="msg curto" id="pgX">'+e(p.descricao||'')+'</textarea></div>'+
      '<p class="ld-obs">O álbum é criado junto. Os membros já podem enviar fotos e vídeos.</p>'+
      '<div class="cs-bar" style="display:flex;gap:8px"><button class="bt-p" id="prgSalvar">Salvar</button>'+(novo?'':'<button class="bt-s" id="prgApagar" style="color:var(--tijolo)">Apagar</button>')+'</div></div>';
    document.querySelectorAll('.pg-quem button').forEach(function(b){b.onclick=function(){document.querySelectorAll('.pg-quem button').forEach(function(y){y.classList.toggle('on',y===b);y.setAttribute('aria-checked',y===b)})}});
    $('prgSalvar').onclick=function(){var t=$('pgT').value.trim(),d=window.isoDe?isoDe($('pgD').value):$('pgD').value;if(!t){toast('Escreva o nome');return}if(!d){toast('Confira a data');return}
      var qb=document.querySelector('.pg-quem .on');var x={titulo:t,data:d,hora:$('pgH').value.trim()||null,local:$('pgL').value.trim()||null,descricao:$('pgX').value.trim()||null,publico:!qb||qb.dataset.pub!=='0'};
      (p.id?sb.from('programacoes').update(x).eq('id',p.id):sb.from('programacoes').insert(x)).then(function(r){if(r.error){console.error(r.error);toast('Não conseguimos salvar.');return}toast(novo?'Programação marcada · álbum criado':'Programação salva');fecharSheet();carregar();document.dispatchEvent(new Event('ipt-prog'))})};
    if($('prgApagar'))$('prgApagar').onclick=function(){if(!confirm('Apagar esta programação e todo o álbum? Não dá para desfazer.'))return;
      sb.from('album_midias').select('caminho').eq('programacao_id',p.id).then(function(m){var cs=(m.data||[]).map(function(x){return x.caminho});
        (cs.length?sb.storage.from('album').remove(cs):Promise.resolve()).then(function(){return sb.from('programacoes').delete().eq('id',p.id)}).then(function(r){if(r&&r.error){toast('Não conseguimos apagar.');return}fecharSheet();carregar();document.dispatchEvent(new Event('ipt-prog'))})})};
    abrirSheet('sh-prog');
  }

  // ---------- álbum ----------
  var AL={p:null,itens:[],urls:{}};
  function abrirAlbum(id){
    var p=P.lista.filter(function(x){return x.id===id})[0];
    if(!p){sb.from('programacoes').select('*').eq('id',id).maybeSingle().then(function(r){if(!r.data){toast('Programação não encontrada');return}P.lista.push(r.data);abrirAlbum(id)});return}
    AL.p=p;var s=sheet('sh-album','Álbum');s.querySelector('h2').textContent=p.titulo;
    var d=dia(p.data);
    s.querySelector('.cs-corpo').innerHTML='<p class="sub" style="color:var(--t2)">'+d.s+', '+d.d+' de '+d.m+[p.hora,p.local].filter(Boolean).map(function(x){return ' · '+e(x)}).join('')+'</p>'+(p.descricao?'<p style="margin-top:8px">'+e(p.descricao)+'</p>':'')+comoChegar(p.local)+
      ((p.criado_por&&p.criado_por===eu())||editaTodas()?'<button class="link-termo" id="alEditar" style="margin-top:6px">Editar programação</button>':'')+'<div id="alCorpo"></div>';
    if($('alEditar'))$('alEditar').onclick=function(){editar(p)};
    abrirSheet('sh-album');
    if(window.IPT_LINK)IPT_LINK.marcar('album/'+p.id,'Álbum · '+p.titulo,'sh-album');
    corpo();
  }
  function corpo(){
    var c=$('alCorpo');if(!c)return;
    if(!eu()){c.innerHTML='<p class="ld-obs" style="margin-top:12px">As fotos e vídeos ficam visíveis para os membros.</p><button class="bt-p" id="alEnt" style="width:100%;margin-top:8px">Entrar</button>';$('alEnt').onclick=function(){var id=AL.p.id;exigirLogin(function(){abrirAlbum(id)})};return}
    if(!membro()){c.innerHTML='<p class="ld-obs" style="margin-top:12px">O álbum abre depois que o Conselho confere o seu cadastro.</p>';return}
    c.innerHTML='<div class="al-env"><label class="bt-p" style="display:inline-flex;align-items:center;min-height:46px;padding:0 18px;cursor:pointer">Enviar fotos e vídeos<input type="file" id="alArq" accept="image/*,video/*" multiple hidden></label></div><p class="al-prog" id="alProg">Fotos são reduzidas no envio. Vídeos de até 50 MB (uns 30 a 60 segundos).</p><div class="al-grade" id="alGrade"><p class="ld-vazio" style="grid-column:1/-1">Carregando…</p></div>';
    $('alArq').onchange=function(){enviar([].slice.call(this.files));this.value=''};
    sb.from('album_midias').select('*').eq('programacao_id',AL.p.id).order('criado_em').then(function(r){AL.itens=r.data||[];
      if(!AL.itens.length){$('alGrade').innerHTML='<p class="ld-vazio" style="grid-column:1/-1">Ainda não tem fotos. Seja o primeiro a enviar!</p>';return}
      sb.storage.from('album').createSignedUrls(AL.itens.map(function(m){return m.caminho}),3600).then(function(u){(u.data||[]).forEach(function(s,i){AL.urls[AL.itens[i].id]=s.signedUrl});grade()})});
  }
  function grade(){var g=$('alGrade');if(!g)return;
    g.innerHTML=AL.itens.map(function(m,i){var u=AL.urls[m.id]||'';return m.tipo==='video'?'<button class="vid" data-i="'+i+'" aria-label="Vídeo"><video src="'+u+'#t=0.5" muted playsinline preload="metadata" style="width:100%;height:100%;object-fit:cover"></video></button>':'<button data-i="'+i+'" aria-label="Foto" style="background-image:url(\''+u+'\')"></button>'}).join('');
    g.querySelectorAll('button').forEach(function(b){b.onclick=function(){ver(+b.dataset.i)}})}

  function reduzir(f){return new Promise(function(ok){
    var img=new Image(),u=URL.createObjectURL(f);img.onload=function(){var M=1600,w=img.width,h=img.height,r=Math.min(1,M/Math.max(w,h));
      var cv=document.createElement('canvas');cv.width=Math.round(w*r);cv.height=Math.round(h*r);cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);URL.revokeObjectURL(u);
      cv.toBlob(function(b){ok(b||f)},'image/jpeg',0.82)};img.onerror=function(){ok(f)};img.src=u})}
  function enviar(arqs){
    if(!arqs.length)return;var pr=$('alProg'),feitos=0,erros=0,grandes=0;
    function proximo(){
      if(!arqs.length){pr.textContent=feitos+' enviado(s)'+(grandes?' · '+grandes+' vídeo(s) acima de 50 MB ficaram de fora':'')+(erros?' · '+erros+' com erro':'');corpo();carregar();return}
      var f=arqs.shift(),video=/^video\//.test(f.type);pr.textContent='Enviando '+(feitos+1)+'…';
      if(video&&f.size>50*1024*1024){grandes++;return proximo()}
      (video?Promise.resolve(f):reduzir(f)).then(function(b){
        var ext=video?((f.name.split('.').pop()||'mp4').toLowerCase()):'jpg',cam=AL.p.id+'/'+eu()+'/'+Date.now()+'-'+Math.random().toString(36).slice(2,7)+'.'+ext;
        return sb.storage.from('album').upload(cam,b,{contentType:video?(f.type||'video/mp4'):'image/jpeg'}).then(function(r){if(r.error)throw r.error;
          return sb.from('album_midias').insert({programacao_id:AL.p.id,caminho:cam,tipo:video?'video':'foto',autor_nome:meuNome()})}).then(function(r){if(r.error)throw r.error;feitos++})
      }).catch(function(er){console.error(er);erros++}).then(proximo);
    }
    proximo();
    if(window.IPT_METRICA)IPT_METRICA('clique','enviar ao álbum',{programacao:AL.p.titulo,arquivos:arqs.length});
  }

  // ---------- ver em tela cheia ----------
  var V=document.createElement('div');V.className='al-ver';V.hidden=true;V.setAttribute('role','dialog');document.body.appendChild(V);var vi=0;
  function ver(i){vi=i;var m=AL.itens[i],u=AL.urls[m.id];
    V.innerHTML='<div class="b"><button id="avF">Fechar</button><span>'+(i+1)+' de '+AL.itens.length+(m.autor_nome?' · '+e(m.autor_nome):'')+'</span><a href="'+u+'" download target="_blank" rel="noopener">Baixar</a></div>'+
      '<div class="m">'+(m.tipo==='video'?'<video src="'+u+'" controls playsinline autoplay></video>':'<img src="'+u+'" alt="Foto do álbum">')+'</div>'+
      '<div class="b"><button id="avA">‹ Anterior</button>'+((m.autor===eu()||apaga())?'<button id="avX" style="background:rgba(200,69,59,.35)">Apagar</button>':'<span></span>')+'<button id="avP">Próxima ›</button></div>';
    V.hidden=false;
    $('avF').onclick=function(){V.hidden=true;V.innerHTML=''};$('avA').onclick=function(){ver((vi-1+AL.itens.length)%AL.itens.length)};$('avP').onclick=function(){ver((vi+1)%AL.itens.length)};
    if($('avX'))$('avX').onclick=function(){if(!confirm('Apagar este item do álbum?'))return;sb.storage.from('album').remove([m.caminho]).then(function(){return sb.from('album_midias').delete().eq('id',m.id)}).then(function(r){if(r&&r.error){toast('Não conseguimos apagar.');return}V.hidden=true;V.innerHTML='';corpo();carregar()})};
  }
  var x0=null;V.addEventListener('touchstart',function(ev){x0=ev.touches[0].clientX},{passive:true});V.addEventListener('touchend',function(ev){if(x0==null||!AL.itens.length)return;var dx=ev.changedTouches[0].clientX-x0;if(Math.abs(dx)>60)ver((vi+(dx<0?1:-1)+AL.itens.length)%AL.itens.length);x0=null});

  function registrar(){if(window.IPT_LINK)IPT_LINK.registrar('album',function(p){if(window.muAba){mostrar('mural');muAba('prog')}abrirAlbum(p[0])})}
  if(window.IPT_LINK)registrar();else document.addEventListener('DOMContentLoaded',registrar);
  // o lápis do mural rotativo abre direto o formulário da programação
  function editarPorId(id){var sb=window.IPT_DB;if(!sb)return;sb.from('programacoes').select('*').eq('id',id).maybeSingle().then(function(r){if(r.error||!r.data){toast('Não encontramos essa programação.');return}editar(r.data)})}
  window.IPT_ALBUM={abrir:abrirAlbum,carregar:carregar,editar:editarPorId};
})();
