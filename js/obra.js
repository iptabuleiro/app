/* A obra: dados editáveis (andamento, fotos e projeto) e o editor da Comissão da reforma.
   Os dados ficam em conteudo.chave = 'obra'. Quem pode editar: função 'obra' (Comissão da reforma) ou admin. */
(function(){
  function SB(){return window.IPT_DB}
  function $(id){return document.getElementById(id)}
  function e(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function pode(){return !!(window.IPT_TEM&&IPT_TEM('obra','admin'))}
  var AREAS_F=[['sal','Salão de culto'],['sup','Piso superior'],['inf','Piso inferior'],['ext','Fachada e externas'],['antes','Antes da reforma'],['proj','Como vai ficar']];
  var ST=[['ok','Concluído'],['and','Em andamento'],['falta','A fazer']];

  function atual(){return {areas:JSON.parse(JSON.stringify(AREAS)),fotos:JSON.parse(JSON.stringify(FOTOS)),projeto:JSON.parse(JSON.stringify(PROJ))}}
  function aplicar(v){
    if(!v||!v.areas||!v.fotos)return;
    AREAS.length=0;v.areas.forEach(function(a){AREAS.push(a)});
    FOTOS.length=0;v.fotos.forEach(function(f){FOTOS.push(f)});
    if(v.projeto){PROJ.nota=v.projeto.nota||'';PROJ.grupos=v.projeto.grupos||{}}
    try{desenharAndamento();desenharGaleria();desenharTrilho()}catch(x){console.error(x)}
  }
  window.IPT_OBRA={aplicar:aplicar,editar:editar,botao:function(){botao()}};

  // carrega o que a comissão salvou (com cópia local para abrir rápido)
  try{var c=JSON.parse(localStorage.getItem('ipt_obra')||'null');if(c)aplicar(c)}catch(x){}
  if(SB())SB().from('conteudo').select('valor').eq('chave','obra').maybeSingle().then(function(r){
    if(r.data&&r.data.valor){aplicar(r.data.valor);try{localStorage.setItem('ipt_obra',JSON.stringify(r.data.valor))}catch(x){}}});

  // botão "Editar esta página"
  function botao(){var b=$('obEditar');if(b)b.hidden=!pode()}
  var vo=$('v-obra');if(vo)new MutationObserver(function(){if(!vo.hidden)botao()}).observe(vo,{attributes:true,attributeFilter:['hidden']});
  setTimeout(botao,1500);setTimeout(botao,4000);

  // ---------- estilos do editor ----------
  var css=document.createElement('style');
  css.textContent='#sh-obra .ob-abas{display:flex;gap:6px;margin:4px 0 12px}#sh-obra .ob-abas button{flex:1;min-height:40px;border-radius:999px;background:var(--papel);font-weight:600;color:var(--t2)}#sh-obra .ob-abas button.on{background:var(--v2);color:#fff}'+
    '#sh-obra .oe-area{background:var(--papel);border-radius:16px;padding:10px;margin-bottom:12px}#sh-obra .oe-area>input{font-weight:700;color:var(--v3)}'+
    '#sh-obra .oe-it{display:grid;grid-template-columns:1fr auto;gap:6px;align-items:center;margin-top:10px;padding-top:10px;border-top:1px solid rgba(0,0,0,.06)}#sh-obra .oe-it input{grid-column:1/-1}#sh-obra .oe-it select,#sh-obra .oe-it input{min-height:40px;border-radius:10px;border:0;background:#fff;padding:0 8px;font:inherit;font-size:14px;min-width:0}'+
    '#sh-obra .oe-bt{display:flex;gap:2px}#sh-obra .oe-bt button{width:32px;height:36px;border-radius:8px;background:#fff;color:var(--v3);font-weight:700}#sh-obra .oe-bt .x{color:var(--tijolo)}'+
    '#sh-obra .oe-campo{width:100%;min-height:42px;border-radius:12px;border:0;background:#fff;padding:8px 10px;font:inherit;box-sizing:border-box}#sh-obra textarea.oe-campo{min-height:70px;resize:vertical}'+
    '#sh-obra .oe-mais{margin-top:8px;min-height:40px;padding:0 14px;border-radius:999px;background:#fff;color:var(--v2);font-weight:600}'+
    '#sh-obra .oe-foto{display:grid;grid-template-columns:76px 1fr;gap:8px;background:var(--papel);border-radius:14px;padding:8px;margin-bottom:8px}#sh-obra .oe-foto img{width:76px;height:76px;object-fit:cover;border-radius:10px}'+
    '#sh-obra .oe-foto .lin{display:flex;gap:6px;margin-top:6px;align-items:center}#sh-obra .oe-foto select,#sh-obra .oe-foto input{min-height:38px;border-radius:10px;border:0;background:#fff;padding:0 8px;font:inherit;font-size:14px;min-width:0;flex:1}'+
    '#sh-obra .oe-pos{font-size:12px;color:var(--t2)}#sh-obra .oe-barra{position:sticky;bottom:0;background:var(--papel,#F4EFE6);padding:10px 0 4px;display:flex;gap:8px;box-shadow:0 -8px 12px var(--papel,#F4EFE6)}#sh-obra .oe-barra button{flex:1;min-height:48px}'+
    '#sh-obra .oe-dica{font-size:13px;color:var(--t2);margin:0 0 10px;line-height:1.45}';
  document.head.appendChild(css);

  function sheet(){
    var s=$('sh-obra');if(s)return s;
    s=document.createElement('div');s.className='sheet';s.id='sh-obra';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');
    s.innerHTML='<div class="alca"></div><h2>Editar a página da obra</h2><div class="cs-corpo"></div>';
    document.body.appendChild(s);return s;
  }

  var D,aba='and',filtro='todas';
  function editar(){
    if(!pode()){toast('Só a Comissão da reforma e os admins editam esta página');return}
    D=atual();aba='and';filtro='todas';
    var s=sheet();desenhar();abrirSheet('sh-obra');s.scrollTop=0;
  }
  function mover(l,i,d){var j=i+d;if(j<0||j>=l.length)return;var t=l[i];l[i]=l[j];l[j]=t}

  function desenhar(){
    var c=$('sh-obra').querySelector('.cs-corpo');
    var h='<div class="ob-abas">'+[['and','Andamento'],['fot','Fotos'],['proj','Projeto']].map(function(x){return '<button data-a="'+x[0]+'" class="'+(aba===x[0]?'on':'')+'">'+x[1]+'</button>'}).join('')+'</div>';
    if(aba==='and')h+=andamento();else if(aba==='fot')h+=fotos();else h+=projeto();
    h+='<div class="oe-barra"><button class="bt-s" data-acao="cancelar">Cancelar</button><button class="bt-p" data-acao="salvar">Salvar</button></div>';
    c.innerHTML=h;ligar(c);
  }

  // ---------- Andamento ----------
  function andamento(){
    return '<p class="oe-dica">Mude a situação de cada etapa, corrija o texto, troque a ordem com as setas ou acrescente etapas.</p>'+
      D.areas.map(function(a,ai){
        return '<div class="oe-area"><input class="oe-campo" data-area="'+ai+'" data-k="nome" value="'+e(a.nome)+'" aria-label="Nome da área">'+
          a.itens.map(function(x,ii){
            return '<div class="oe-it"><input data-it="'+ai+'.'+ii+'" data-k="tx" value="'+e(x[1])+'" aria-label="Etapa" placeholder="Etapa">'+
              '<select data-it="'+ai+'.'+ii+'" data-k="st" aria-label="Situação">'+ST.map(function(s){return '<option value="'+s[0]+'"'+(s[0]===x[0]?' selected':'')+'>'+s[1]+'</option>'}).join('')+'</select>'+
              '<span class="oe-bt"><button data-mv="'+ai+'.'+ii+'.-1" aria-label="Subir">↑</button><button data-mv="'+ai+'.'+ii+'.1" aria-label="Descer">↓</button><button class="x" data-del="'+ai+'.'+ii+'" aria-label="Apagar">×</button></span></div>'}).join('')+
          '<button class="oe-mais" data-add="'+ai+'">+ Etapa</button>'+
          '<textarea class="oe-campo" style="margin-top:8px" data-area="'+ai+'" data-k="obs" placeholder="Observação (opcional)">'+e(a.obs||'')+'</textarea></div>'}).join('');
  }

  // ---------- Fotos ----------
  function fotos(){
    var sel=function(v){return AREAS_F.map(function(a){return '<option value="'+a[0]+'"'+(a[0]===v?' selected':'')+'>'+a[1]+'</option>'}).join('')};
    var lista=D.fotos.map(function(f,i){return [f,i]}).filter(function(x){return filtro==='todas'||x[0][1]===filtro});
    return '<p class="oe-dica">A ordem aqui é a ordem em que as fotos aparecem no app. Use as setas para mudar a ordem e escolha em que parte da obra cada foto fica.</p>'+
      '<select class="oe-campo" data-filtro="1" aria-label="Mostrar">'+'<option value="todas">Todas as fotos ('+D.fotos.length+')</option>'+AREAS_F.map(function(a){var n=D.fotos.filter(function(f){return f[1]===a[0]}).length;return '<option value="'+a[0]+'"'+(a[0]===filtro?' selected':'')+'>'+a[1]+' ('+n+')</option>'}).join('')+'</select>'+
      '<label class="oe-mais" style="display:inline-flex;align-items:center;cursor:pointer;margin:8px 0 12px">+ Adicionar fotos<input type="file" accept="image/*" multiple hidden data-up="1"></label>'+
      lista.map(function(x,k){var f=x[0],i=x[1];
        return '<div class="oe-foto"><img src="'+e(f[3])+'" alt="" loading="lazy"><div>'+
          '<input data-f="'+i+'" data-k="leg" value="'+e(f[2])+'" placeholder="Legenda" aria-label="Legenda" style="width:100%">'+
          '<div class="lin"><select data-f="'+i+'" data-k="area" aria-label="Parte da obra">'+sel(f[1])+'</select>'+
          (f[1]==='proj'?'<input data-f="'+i+'" data-k="grupo" value="'+e(f[4]||'')+'" placeholder="Opção" aria-label="Opção do projeto" style="max-width:96px">':'')+'</div>'+
          '<div class="lin"><span class="oe-pos">'+(k+1)+' de '+lista.length+'</span><span style="flex:1"></span><span class="oe-bt"><button data-fmv="'+k+'.-1" aria-label="Subir">↑</button><button data-fmv="'+k+'.1" aria-label="Descer">↓</button><button class="x" data-fdel="'+i+'" aria-label="Tirar a foto">×</button></span></div>'+
          '</div></div>'}).join('');
  }

  // ---------- Projeto ----------
  function projeto(){
    var gs=[];D.fotos.forEach(function(f){if(f[1]==='proj'&&f[4]&&gs.indexOf(f[4])<0)gs.push(f[4])});
    return '<p class="oe-dica">As imagens do projeto ficam na aba Fotos, em "Como vai ficar". Aqui ficam os textos que aparecem junto delas.</p>'+
      '<label class="oe-pos">Nota geral do projeto</label><textarea class="oe-campo" data-pj="nota">'+e(D.projeto.nota||'')+'</textarea>'+
      gs.map(function(g){return '<label class="oe-pos" style="display:block;margin-top:10px">'+e(g)+'</label><textarea class="oe-campo" data-pg="'+e(g)+'">'+e((D.projeto.grupos||{})[g]||'')+'</textarea>'}).join('');
  }

  // ---------- eventos ----------
  function ligar(c){
    c.querySelectorAll('.ob-abas button').forEach(function(b){b.onclick=function(){aba=b.dataset.a;desenhar();$('sh-obra').scrollTop=0}});
    c.querySelectorAll('[data-area]').forEach(function(x){x.oninput=function(){D.areas[+x.dataset.area][x.dataset.k]=x.value}});
    c.querySelectorAll('[data-it]').forEach(function(x){var p=x.dataset.it.split('.');x.oninput=x.onchange=function(){D.areas[+p[0]].itens[+p[1]][x.dataset.k==='st'?0:1]=x.value}});
    c.querySelectorAll('[data-mv]').forEach(function(b){b.onclick=function(){var p=b.dataset.mv.split('.');mover(D.areas[+p[0]].itens,+p[1],+p[2]);desenhar()}});
    c.querySelectorAll('[data-del]').forEach(function(b){b.onclick=function(){var p=b.dataset.del.split('.');D.areas[+p[0]].itens.splice(+p[1],1);desenhar()}});
    c.querySelectorAll('[data-add]').forEach(function(b){b.onclick=function(){D.areas[+b.dataset.add].itens.push(['falta','']);desenhar();
      var u=$('sh-obra').querySelectorAll('[data-it^="'+b.dataset.add+'."][data-k="tx"]');if(u.length)u[u.length-1].focus()}});
    var fl=c.querySelector('[data-filtro]');if(fl)fl.onchange=function(){filtro=fl.value;desenhar()};
    c.querySelectorAll('[data-f]').forEach(function(x){x.oninput=x.onchange=function(){var f=D.fotos[+x.dataset.f];
      if(x.dataset.k==='leg')f[2]=x.value;else if(x.dataset.k==='grupo')f[4]=x.value.trim();else{f[1]=x.value;if(x.value!=='proj')f.length=Math.min(f.length,4);desenhar()}}});
    c.querySelectorAll('[data-fmv]').forEach(function(b){b.onclick=function(){
      var p=b.dataset.fmv.split('.'),k=+p[0],d=+p[1];
      var idx=D.fotos.map(function(f,i){return i}).filter(function(i){return filtro==='todas'||D.fotos[i][1]===filtro});
      var a=idx[k],z=idx[k+d];if(z==null)return;var t=D.fotos[a];D.fotos[a]=D.fotos[z];D.fotos[z]=t;desenhar()}});
    c.querySelectorAll('[data-fdel]').forEach(function(b){b.onclick=function(){if(!confirm('Tirar esta foto da página?'))return;D.fotos.splice(+b.dataset.fdel,1);desenhar()}});
    var up=c.querySelector('[data-up]');if(up)up.onchange=function(){enviar(up.files)};
    var pj=c.querySelector('[data-pj]');if(pj)pj.oninput=function(){D.projeto.nota=pj.value};
    c.querySelectorAll('[data-pg]').forEach(function(x){x.oninput=function(){(D.projeto.grupos=D.projeto.grupos||{})[x.dataset.pg]=x.value}});
    c.querySelector('[data-acao="cancelar"]').onclick=function(){fecharSheet()};
    c.querySelector('[data-acao="salvar"]').onclick=salvar;
  }

  function reduzir(f){return new Promise(function(ok){setTimeout(function(){ok(f)},9000);var img=new Image(),u=URL.createObjectURL(f);img.onload=function(){var M=1800,r=Math.min(1,M/Math.max(img.width,img.height)),cv=document.createElement('canvas');cv.width=Math.round(img.width*r);cv.height=Math.round(img.height*r);cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);cv.toBlob(function(b){ok(b||f)},'image/jpeg',0.85)};img.onerror=function(){ok(f)};img.src=u})}
  function enviar(fs){
    var sb=SB();if(!fs||!fs.length)return;if(!sb){toast('Sem conexão com o servidor. Tente de novo.');return}var area=filtro==='todas'?'sal':filtro,n=0,tot=fs.length;
    toast('Enviando '+tot+' foto(s)…');
    var seq=Promise.resolve();
    Array.prototype.forEach.call(fs,function(f,i){seq=seq.then(function(){return reduzir(f).then(function(b){
      var cam='obra/'+Date.now()+'-'+i+'.jpg';
      return sb.storage.from('site').upload(cam,b,{contentType:'image/jpeg',upsert:true}).then(function(r){if(r.error)throw r.error;
        var u=sb.storage.from('site').getPublicUrl(cam).data.publicUrl;
        var nova=['u'+Date.now()+i,area,'',u];if(area==='proj')nova.push('');
        D.fotos.unshift(nova);n++})})})});
    seq.then(function(){if(filtro==='todas')filtro=area;desenhar();
        // já grava, para a foto não se perder se a pessoa fechar sem salvar
        return sb.from('conteudo').upsert({chave:'obra',valor:D,atualizado_em:new Date().toISOString()}).then(function(r){
          if(r.error){console.error(r.error);toast('A foto foi enviada, mas não conseguimos salvar a página: '+(r.error.message||'erro'));return}
          aplicar(D);try{localStorage.setItem('ipt_obra',JSON.stringify(D))}catch(x){}
          toast(n+' foto(s) adicionada(s) e salvas. Escreva a legenda e toque em Salvar.')})})
      .catch(function(x){console.error(x);desenhar();toast('Não conseguimos enviar a foto: '+((x&&(x.message||x.error))||'confira sua conexão'))});
  }

  function salvar(){var sb=SB();
    D.areas.forEach(function(a){a.itens=a.itens.filter(function(x){return (x[1]||'').trim()})});
    var semLeg=D.fotos.filter(function(f){return !(f[2]||'').trim()}).length;
    if(semLeg&&!confirm(semLeg+' foto(s) estão sem legenda. Salvar assim mesmo?'))return;
    sb.from('conteudo').upsert({chave:'obra',valor:D,atualizado_em:new Date().toISOString()}).then(function(r){
      if(r.error){console.error(r.error);toast('Não conseguimos salvar. Confira se você está na Comissão da reforma.');return}
      aplicar(D);try{localStorage.setItem('ipt_obra',JSON.stringify(D))}catch(x){}
      fecharSheet();toast('Página da obra atualizada');
    });
  }
})();
