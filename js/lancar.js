/* Lançar pregação pelo app: gravar na hora (no púlpito) ou enviar um arquivo de áudio.
   Quem pode: admin e a equipe de comunicação (função com ministério "Comunicação").
   O áudio vai para o Supabase (pasta pública "pregacoes") e a mensagem já aparece no player.
   Gravação: áudio leve (≈20 MB por hora), tela mantida acesa, cópia no aparelho a cada 10 s para não perder nada. */
(function(){
  var sb=window.IPT_DB;if(!sb)return;
  var $=function(id){return document.getElementById(id)};
  function e(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function perfil(){return (window.IPT_AUTH||{}).perfil||{}}
  function pode(){var p=perfil();return (window.IPT_TEM||function(){return false})('admin','comunicacao')||(p.papel&&p.papel!=='pendente'&&/comunica|m[uú]sica|louvor/i.test(p.ministerio||''))}
  window.IPT_PODE_LANCAR=pode;
  function tempo(s){s=Math.floor(s);var h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+':'+('0'+m).slice(-2):m)+':'+('0'+x).slice(-2)}
  function hoje(){var d=new Date();return ('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+'/'+d.getFullYear()}
  var LIM=48*1024*1024;

  // ---------- cópia de segurança no aparelho (IndexedDB) ----------
  var db=null;
  function idb(){if(db)return Promise.resolve(db);return new Promise(function(ok,er){var r=indexedDB.open('ipt-gravacao',1);r.onupgradeneeded=function(){r.result.createObjectStore('pedacos',{autoIncrement:true})};r.onsuccess=function(){db=r.result;ok(db)};r.onerror=er})}
  function guardar(parte,blob,tipo){return idb().then(function(d){return new Promise(function(ok){var t=d.transaction('pedacos','readwrite');t.objectStore('pedacos').add({parte:parte,blob:blob,tipo:tipo,em:Date.now()});t.oncomplete=ok;t.onerror=ok})}).catch(function(){})}
  function pedacos(){return idb().then(function(d){return new Promise(function(ok){var out=[],t=d.transaction('pedacos','readonly'),c=t.objectStore('pedacos').openCursor();c.onsuccess=function(){var x=c.result;if(x){out.push(x.value);x.continue()}else ok(out)};c.onerror=function(){ok([])}})}).catch(function(){return []})}
  function limpar(){return idb().then(function(d){return new Promise(function(ok){var t=d.transaction('pedacos','readwrite');t.objectStore('pedacos').clear();t.oncomplete=ok;t.onerror=ok})}).catch(function(){})}

  // ---------- tela ----------
  var css=document.createElement('style');
  css.textContent='.lc-gr{background:var(--v3);color:#fff;border-radius:20px;padding:18px;text-align:center;margin-top:10px}.lc-gr .t{font-family:var(--t-marca);font-size:44px;letter-spacing:.02em}.lc-gr small{display:block;opacity:.75;font-size:13px}'+
    '.lc-nivel{height:8px;border-radius:99px;background:rgba(255,255,255,.15);overflow:hidden;margin:12px 0}.lc-nivel i{display:block;height:100%;width:0;background:var(--v1);transition:width .1s}'+
    '.lc-bts{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.lc-bts button{min-height:48px;padding:0 18px;border-radius:14px;font-weight:700}.lc-rec{background:#C8453B;color:#fff}.lc-pa{background:rgba(255,255,255,.15);color:#fff}.lc-ok{background:var(--v1);color:var(--v3)}'+
    '.lc-dot{display:inline-block;width:10px;height:10px;border-radius:50%;background:#ff5a4f;margin-right:6px;animation:lcp 1s infinite}@keyframes lcp{50%{opacity:.25}}'+
    '.lc-modo{display:flex;gap:6px;background:#E9E3D6;border-radius:14px;padding:4px;margin:6px 0 10px}.lc-modo button{flex:1;min-height:42px;border-radius:10px;font-weight:600;color:var(--t2)}.lc-modo button.on{background:#fff;color:var(--v3)}'+
    '.lc-capa{display:flex;align-items:center;justify-content:center;min-height:120px;border-radius:16px;border:2px dashed #D8D0BF;background:var(--papel) center/cover no-repeat;color:var(--t2);font-weight:600;font-size:14px;cursor:pointer;text-align:center;padding:10px}.lc-capa.tem span{background:rgba(255,255,255,.85);border-radius:10px;padding:4px 10px}'+
    '.lc-aviso{background:rgba(217,130,43,.12);color:#8a4b12;border-radius:12px;padding:10px 12px;font-size:13px;margin-top:8px}';
  document.head.appendChild(css);
  var S=document.createElement('div');S.className='sheet';S.id='sh-lancar';S.setAttribute('role','dialog');S.setAttribute('aria-modal','true');
  S.innerHTML='<div class="alca"></div><h2>Lançar pregação</h2><div id="lcCorpo"></div>';document.body.appendChild(S);

  var G={rec:null,stream:null,parte:0,chunks:[],partes:[],tam:0,ini:0,acum:0,pausado:false,timer:null,lock:null,ctx:null,an:null,tipo:''};
  var arquivo=null,modo='gravar',dur=0,capa=null;

  function abrir(){
    if(!pode()){toast('Lançar pregações é para o admin e os líderes de comunicação e música.');return}
    pedacos().then(function(ps){desenhar(ps.length?ps:null);abrirSheet('sh-lancar')});
  }
  window.IPT_LANCAR=abrir;
  function campos(){return '<div class="ld-form"><div class="grupo"><label for="lcT">Título da mensagem *</label><input class="campo" id="lcT" placeholder="Ex.: Os presbíteros que governam bem"></div>'+
      '<div class="cad-2"><div class="grupo"><label for="lcR">Texto bíblico</label><input class="campo" id="lcR" placeholder="1Tm 5.17-19"></div><div class="grupo"><label for="lcD">Data</label><input class="campo cdata" id="lcD" inputmode="numeric" maxlength="10" value="'+hoje()+'"></div></div>'+
      '<div class="cad-2"><div class="grupo"><label for="lcS">Série *</label>'+selSerie('lcS','__')+'</div><div class="grupo"><label for="lcPs">Quem pregou</label>'+selPregador('lcP','')+'</div></div>'+
      '<div class="grupo"><label for="lcY">Link do YouTube (se tiver)</label><input class="campo" id="lcY" placeholder="opcional"></div>'+
      '<div class="grupo"><span class="tit">Capa (série e título)</span><label class="lc-capa" id="lcCapaL"><span id="lcCapaTx">Escolher imagem da capa (opcional)</span><input type="file" id="lcCapa" accept="image/*" hidden></label></div></div>'}

  /* série: escolha obrigatória, com a opção de não entrar em série nenhuma */
  function nomesSeries(){var l=(window.IPT_SERIES?IPT_SERIES():[]).map(function(x){return x.nome}).filter(function(n){return n&&!/^avulsas$/i.test(n)});return l}
  function selSerie(id,v){var l=nomesSeries();if(v&&v!=='__'&&l.indexOf(v)<0)l.push(v);
    return '<select class="campo" id="'+id+'"><option value="__"'+(v==='__'?' selected':'')+' disabled>Escolha a série…</option><option value=""'+(v===''||v==null?' selected':'')+'>Nenhuma (mensagem avulsa)</option>'+
      l.map(function(n){return '<option'+(n===v?' selected':'')+'>'+e(n)+'</option>'}).join('')+'</select>'}
  function serieDe(id){var v=$(id).value;return v==='__'?undefined:(v||null)}
  /* quem pregou: o pastor e os presbíteros já aparecem; "Outro" deixa escrever */
  var PREG=[];
  function carregarPregadores(){if(!sb||PREG.length)return;sb.rpc('lideranca_publica').then(function(r){if(r.error||!r.data)return;
    PREG=r.data.filter(function(x){return x.cargo==='pastor'||x.cargo==='presbitero'}).sort(function(a,b){return a.cargo===b.cargo?0:(a.cargo==='pastor'?-1:1)})
      .map(function(x){return (x.cargo==='pastor'?'Pr. ':'Presb. ')+x.nome});
    ['lcP','peP'].forEach(function(id){var s=$(id+'s');if(s){var v=$(id).value;s.outerHTML=selPregador(id,v,true)}ligaPregador(id)})})}
  function selPregador(id,v,soSel){var l=PREG.slice();var outro=v&&l.indexOf(v)<0;
    var sel='<select class="campo" id="'+id+'s"><option value="">Escolha…</option>'+l.map(function(n){return '<option'+(n===v?' selected':'')+'>'+e(n)+'</option>'}).join('')+'<option value="__outro"'+(outro?' selected':'')+'>Outro…</option></select>';
    if(soSel)return sel;
    return sel+'<input class="campo" id="'+id+'" placeholder="Nome de quem pregou" value="'+e(v||'')+'" style="margin-top:6px'+(outro?'':';display:none')+'">'}
  function ligaPregador(id){var s=$(id+'s'),i=$(id);if(!s||!i)return;s.onchange=function(){if(s.value==='__outro'){i.style.display='';i.value='';i.focus()}else{i.style.display='none';i.value=s.value}}}
  function desenhar(recuperar){
    var c=$('lcCorpo');
    c.innerHTML=(recuperar?'<div class="lc-aviso"><b>Tem uma gravação que não foi enviada</b> ('+Math.round(recuperar.reduce(function(s,x){return s+x.blob.size},0)/1048576)+' MB). <button class="link-termo" id="lcRecup">Recuperar e enviar</button> · <button class="link-termo" id="lcDesc" style="color:var(--tijolo)">Descartar</button></div>':'')+
      campos()+'<div class="lc-modo"><button data-m="gravar"'+(modo==='gravar'?' class="on"':'')+'>Gravar agora</button><button data-m="arquivo"'+(modo==='arquivo'?' class="on"':'')+'>Enviar arquivo</button></div><div id="lcArea"></div>';
    c.querySelectorAll('.lc-modo button').forEach(function(b){b.onclick=function(){if(G.rec){toast('Termine a gravação primeiro');return}modo=b.dataset.m;c.querySelectorAll('.lc-modo button').forEach(function(x){x.classList.toggle('on',x===b)});area()}});
    $('lcCapa').onchange=function(){var f=this.files[0];if(!f)return;reduzir(f).then(function(b){capa=b;var u=URL.createObjectURL(b),l=$('lcCapaL');l.style.backgroundImage='url("'+u+'")';l.classList.add('tem');$('lcCapaTx').textContent='Trocar capa'})};
    ligaPregador('lcP');carregarPregadores();
    if($('lcRecup'))$('lcRecup').onclick=function(){recuperar_(recuperar)};
    if($('lcDesc'))$('lcDesc').onclick=function(){if(confirm('Descartar a gravação guardada no aparelho?'))limpar().then(function(){desenhar(null)})};
    area();
  }
  function area(){
    var a=$('lcArea');
    if(modo==='arquivo'){a.innerHTML='<label class="bt-s" style="display:flex;align-items:center;justify-content:center;min-height:48px;cursor:pointer">'+(arquivo?e(arquivo.name)+' · '+Math.round(arquivo.size/1048576)+' MB':'Escolher áudio (MP3, M4A…)')+'<input type="file" id="lcArq" accept="audio/*,.mp3,.m4a,.aac,.ogg,.webm" hidden></label><p class="ld-obs">Até 48 MB. Um MP3 de 1 hora em 64 kbps tem uns 28 MB.</p><button class="bt-p" id="lcEnviar" style="width:100%;margin-top:8px">Lançar pregação</button>';
      $('lcArq').onchange=function(){var f=this.files[0];if(!f)return;if(f.size>LIM){toast('Arquivo maior que 48 MB. Exporte em MP3 de 64 kbps ou grave pelo app.');return}arquivo=f;
        var u=URL.createObjectURL(f),x=new Audio();x.preload='metadata';x.onloadedmetadata=function(){dur=isFinite(x.duration)?Math.round(x.duration):0;URL.revokeObjectURL(u)};x.src=u;area()};
      $('lcEnviar').onclick=function(){if(!arquivo){toast('Escolha o arquivo de áudio');return}enviar([{blob:arquivo,tipo:arquivo.type||'audio/mpeg',ext:(arquivo.name.split('.').pop()||'mp3').toLowerCase()}])};
      return}
    a.innerHTML='<div class="lc-gr"><small id="lcEst">Pronto para gravar</small><div class="t" id="lcTempo">0:00</div><div class="lc-nivel"><i id="lcNiv"></i></div><div class="lc-bts" id="lcBts"><button class="lc-rec" id="lcIni">● Gravar</button></div><small id="lcInfo" style="margin-top:10px">Deixe o celular perto do púlpito, com a tela ligada e o app aberto.</small></div>'+
      '<div class="grupo" style="margin-top:12px"><label for="lcEnt">Entrada de som</label><select class="campo" id="lcEnt"><option value="">Microfone do aparelho</option></select></div>'+
      '<label class="consent" style="margin-top:4px"><input type="checkbox" id="lcMesa"><span>O som vem da <b>mesa de som</b> (desliga o ajuste automático de volume)</span></label>'+
      '<button type="button" class="link-termo" id="lcBusca">Procurar a mesa ou interface conectada</button>'+
      '<p class="ld-obs">Não bloqueie o aparelho nem troque de app durante a gravação: o sistema pode parar o som. O app mantém a tela acesa e guarda uma cópia a cada 10 segundos.</p>';
    $('lcIni').onclick=iniciar;
    try{$('lcMesa').checked=localStorage.getItem('ipt_mesa')==='1'}catch(x){}
    $('lcMesa').onchange=function(){try{localStorage.setItem('ipt_mesa',this.checked?'1':'0')}catch(x){}};
    $('lcEnt').onchange=function(){try{localStorage.setItem('ipt_entrada',this.value)}catch(x){}};
    $('lcBusca').onclick=function(){navigator.mediaDevices.getUserMedia({audio:true}).then(function(st){st.getTracks().forEach(function(t){t.stop()});entradas(true)}).catch(function(){toast('Libere o microfone para o app nas configurações.')})};
    entradas(false);
  }

  function entradas(avisar){
    if(!navigator.mediaDevices||!navigator.mediaDevices.enumerateDevices)return;
    navigator.mediaDevices.enumerateDevices().then(function(ds){var sel=$('lcEnt');if(!sel)return;var ins=ds.filter(function(d){return d.kind==='audioinput'&&d.deviceId&&d.deviceId!=='default'&&d.deviceId!=='communications'});
      var salvo='';try{salvo=localStorage.getItem('ipt_entrada')||''}catch(x){}
      sel.innerHTML='<option value="">Padrão do aparelho</option>'+ins.map(function(d,i){return '<option value="'+e(d.deviceId)+'"'+(d.deviceId===salvo?' selected':'')+'>'+e(d.label||('Entrada '+(i+1)))+'</option>'}).join('');
      if(avisar)toast(ins.length>1?'Escolha a mesa ou interface na lista':'Só achamos o microfone do aparelho. Confira o cabo ou adaptador.')}).catch(function(){})}

  // ---------- gravar ----------
  function tipoGravacao(){var t=['audio/webm;codecs=opus','audio/ogg;codecs=opus','audio/mp4;codecs=mp4a.40.2','audio/mp4','audio/aac'];for(var i=0;i<t.length;i++)if(window.MediaRecorder&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t[i]))return t[i];return ''}
  function acender(){if('wakeLock' in navigator)navigator.wakeLock.request('screen').then(function(l){G.lock=l}).catch(function(){})}
  document.addEventListener('visibilitychange',function(){if(G.rec&&document.visibilityState==='visible')acender()});
  function iniciar(){
    if(!window.MediaRecorder){toast('Este navegador não grava áudio. Atualize o celular ou use o envio de arquivo.');return}
    if(!$('lcT').value.trim()){toast('Escreva o título antes de gravar');$('lcT').focus();return}
    if(serieDe('lcS')===undefined){toast('Escolha a série (ou “Nenhuma”) antes de gravar');$('lcS').focus();return}
    (function(){var mesa=$('lcMesa')&&$('lcMesa').checked,ent=$('lcEnt')&&$('lcEnt').value,c={echoCancellation:false,noiseSuppression:false,autoGainControl:!mesa,channelCount:1};if(ent)c.deviceId={exact:ent};return navigator.mediaDevices.getUserMedia({audio:c})})().then(function(st){
      G.stream=st;G.tipo=tipoGravacao();G.parte=0;G.partes=[];G.acum=0;limpar();acender();medidor(st);novaParte();
      G.timer=setInterval(relogio,500);botoes();$('lcEst').innerHTML='<span class="lc-dot"></span>Gravando';
      if(window.IPT_METRICA)IPT_METRICA('clique','gravar pregação',{});
    }).catch(function(x){console.error(x);toast('Sem acesso ao microfone. Libere o microfone para o app nas configurações do celular.')});
  }
  function novaParte(){
    G.chunks=[];G.tam=0;var op={audioBitsPerSecond:48000};if(G.tipo)op.mimeType=G.tipo;
    var r;try{r=new MediaRecorder(G.stream,op)}catch(x){r=new MediaRecorder(G.stream)}
    G.rec=r;G.ini=Date.now();G.pausado=false;
    r.ondataavailable=function(ev){if(!ev.data||!ev.data.size)return;G.chunks.push(ev.data);G.tam+=ev.data.size;guardar(G.parte,ev.data,r.mimeType);
      // perto do limite de 48 MB por arquivo, fecha esta parte e começa outra sem parar a gravação
      if(G.tam>LIM-3*1024*1024&&r.state==='recording'){r.onstop=function(){fechaParte(r);G.parte++;novaParte()};r.stop()}};
    r.start(10000);
  }
  function fechaParte(r){G.partes.push({blob:new Blob(G.chunks,{type:r.mimeType||G.tipo||'audio/webm'}),tipo:r.mimeType||G.tipo||'audio/webm'})}
  function decorrido(){return G.acum+(G.rec&&!G.pausado?(Date.now()-G.ini)/1000:0)}
  function relogio(){var t=$('lcTempo');if(t)t.textContent=tempo(decorrido());var i=$('lcInfo');if(i)i.textContent='Cerca de '+Math.round((G.partes.reduce(function(s,p){return s+p.blob.size},0)+G.tam)/1048576)+' MB até agora'+(G.parte?' · parte '+(G.parte+1):'')}
  function botoes(){var b=$('lcBts');if(!b)return;
    b.innerHTML='<button class="lc-pa" id="lcPausa">'+(G.pausado?'▶ Continuar':'❚❚ Pausar')+'</button><button class="lc-ok" id="lcFim">■ Terminar</button>';
    $('lcPausa').onclick=function(){if(!G.rec)return;if(G.pausado){G.rec.resume();G.ini=Date.now();G.pausado=false;$('lcEst').innerHTML='<span class="lc-dot"></span>Gravando'}else{G.rec.pause();G.acum+=(Date.now()-G.ini)/1000;G.pausado=true;$('lcEst').textContent='Pausado'}botoes()};
    $('lcFim').onclick=terminar}
  function medidor(st){try{var AC=window.AudioContext||window.webkitAudioContext;G.ctx=new AC();var src=G.ctx.createMediaStreamSource(st);G.an=G.ctx.createAnalyser();G.an.fftSize=512;src.connect(G.an);
    var buf=new Uint8Array(G.an.fftSize);(function loop(){if(!G.an)return;G.an.getByteTimeDomainData(buf);var m=0;for(var i=0;i<buf.length;i++)m=Math.max(m,Math.abs(buf[i]-128));var n=$('lcNiv');if(n)n.style.width=Math.min(100,m/128*160)+'%';requestAnimationFrame(loop)})()}catch(x){}}
  function terminar(){
    if(!G.rec)return;if(!confirm('Terminar a gravação?'))return;
    dur=Math.round(decorrido());var r=G.rec;
    r.onstop=function(){fechaParte(r);parar();var ps=G.partes.map(function(p){return {blob:p.blob,tipo:p.tipo,ext:/mp4|aac/.test(p.tipo)?'m4a':/ogg/.test(p.tipo)?'ogg':'webm'}});
      $('lcEst').textContent='Gravação concluída · '+tempo(dur);$('lcBts').innerHTML='<button class="lc-ok" id="lcEnv2">Enviar e lançar</button><button class="lc-pa" id="lcOuv">Ouvir</button>';
      $('lcEnv2').onclick=function(){enviar(ps)};$('lcOuv').onclick=function(){var a=new Audio(URL.createObjectURL(ps[0].blob));a.play()}};
    if(r.state!=='inactive')r.stop();else r.onstop();
  }
  function parar(){clearInterval(G.timer);if(G.stream)G.stream.getTracks().forEach(function(t){t.stop()});if(G.lock){try{G.lock.release()}catch(x){}G.lock=null}if(G.ctx){try{G.ctx.close()}catch(x){}}G.an=null;G.rec=null}
  function recuperar_(ps){
    var por={};ps.forEach(function(p){(por[p.parte]=por[p.parte]||[]).push(p)});
    var partes=Object.keys(por).sort(function(a,b){return a-b}).map(function(k){var t=por[k][0].tipo||'audio/webm';return {blob:new Blob(por[k].map(function(x){return x.blob}),{type:t}),tipo:t,ext:/mp4|aac/.test(t)?'m4a':/ogg/.test(t)?'ogg':'webm'}});
    if(!$('lcT').value.trim()){toast('Escreva o título e toque de novo em "Recuperar e enviar"');$('lcT').focus();return}
    enviar(partes,true);
  }

  function reduzir(f){return new Promise(function(ok){var img=new Image(),u=URL.createObjectURL(f);img.onload=function(){var M=1280,r=Math.min(1,M/Math.max(img.width,img.height)),cv=document.createElement('canvas');cv.width=Math.round(img.width*r);cv.height=Math.round(img.height*r);cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);URL.revokeObjectURL(u);cv.toBlob(function(b){ok(b||f)},'image/jpeg',0.85)};img.onerror=function(){ok(f)};img.src=u})}
  // trocar a capa de uma pregação já lançada
  window.IPT_TROCAR_CAPA=function(item,depois){if(!pode()||!item||!item.id)return;var i=document.createElement('input');i.type='file';i.accept='image/*';
    i.onchange=function(){var f=i.files[0];if(!f)return;toast('Enviando a capa…');reduzir(f).then(function(b){var c='capas/'+item.id+'-'+Date.now().toString(36)+'.jpg';
      return sb.storage.from('pregacoes').upload(c,b,{contentType:'image/jpeg'}).then(function(r){if(r.error)throw r.error;return sb.from('pregacoes').update({capa:c}).eq('id',item.id)}).then(function(r){if(r.error)throw r.error;
        item.capa=sb.storage.from('pregacoes').getPublicUrl(c).data.publicUrl;toast('Capa trocada');if(depois)depois(item);if(window.IPT_PLAYER)IPT_PLAYER.carregar()})}).catch(function(x){console.error(x);toast('Não conseguimos enviar a capa.')})};i.click()};

  // ---------- editar ou apagar uma pregação já lançada ----------
  window.IPT_EDITAR_PREGACAO=function(x,depois){if(!pode()||!x||!x.id)return;
    var sh=$('sh-preg-ed');if(!sh){sh=document.createElement('div');sh.className='sheet';sh.id='sh-preg-ed';sh.setAttribute('role','dialog');sh.setAttribute('aria-modal','true');
      sh.innerHTML='<div class="alca"></div><h2>Editar pregação</h2><div id="peCorpo"></div>';document.body.appendChild(sh)}
    var d=(x.data||'').split('-').reverse().join('/');
    $('peCorpo').innerHTML='<div class="ld-form"><div class="grupo"><label for="peT">Título *</label><input class="campo" id="peT" value="'+e(x.titulo)+'"></div>'+
      '<div class="cad-2"><div class="grupo"><label for="peR">Texto bíblico</label><input class="campo" id="peR" value="'+e(x.ref)+'"></div><div class="grupo"><label for="peD">Data</label><input class="campo cdata" id="peD" inputmode="numeric" maxlength="10" value="'+e(d)+'"></div></div>'+
      '<div class="grupo"><label for="peS">Série</label>'+selSerie('peS',x.serie||'')+'</div>'+
      '<div class="grupo"><label for="pePs">Quem pregou</label>'+selPregador('peP',x.pregador||'')+'</div>'+
      '<div class="grupo"><label for="peY">Link do YouTube (se tiver)</label><input class="campo" id="peY" value="'+(x.yt?'https://youtu.be/'+e(x.yt):'')+'" placeholder="opcional"></div>'+
      '<button class="bt-p" id="peSalvar" style="width:100%">Salvar alterações</button>'+
      '<button class="bt-s" id="peApagar" style="width:100%;margin-top:10px;color:var(--erro,#C8453B)">Apagar esta pregação</button></div>';
    ligaPregador('peP');carregarPregadores();
    $('peSalvar').onclick=function(){var t=$('peT').value.trim();if(!t){toast('Escreva o título');return}
      var dm=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec($('peD').value.trim());if(!dm){toast('Data no formato dd/mm/aaaa');return}
      var reg={titulo:t,referencia:$('peR').value.trim()||null,data:dm[3]+'-'+dm[2]+'-'+dm[1],serie:serieDe('peS')||null,pregador:$('peP').value.trim()||null,youtube:idYT($('peY').value.trim())};
      this.disabled=true;var b=this;
      sb.from('pregacoes').update(reg).eq('id',x.id).then(function(r){b.disabled=false;if(r.error){console.error(r.error);toast('Não conseguimos salvar');return}
        toast('Pregação atualizada');fecharSheet();if(window.IPT_PLAYER)IPT_PLAYER.carregar();if(depois)depois()})};
    $('peApagar').onclick=function(){if(!confirm('Apagar “'+x.titulo+'”? O áudio sai do app e não dá para desfazer.'))return;
      sb.from('pregacoes').select('partes,capa').eq('id',x.id).maybeSingle().then(function(r){var arq=((r.data&&r.data.partes)||[]).concat(r.data&&r.data.capa?[r.data.capa]:[]);
        return sb.from('pregacoes').delete().eq('id',x.id).then(function(r2){if(r2.error)throw r2.error;if(arq.length)sb.storage.from('pregacoes').remove(arq).then(function(){})})})
        .then(function(){toast('Pregação apagada');fecharSheet();if(window.IPT_PLAYER)IPT_PLAYER.carregar();if(depois)depois()})
        .catch(function(er){console.error(er);toast('Não conseguimos apagar')})};
    abrirSheet('sh-preg-ed')};

  // ---------- enviar ----------
  function idYT(y){return (/(?:v=|youtu\.be\/|shorts\/|live\/)([\w-]{11})/.exec(y||'')||[])[1]||(/^[\w-]{11}$/.test(y||'')?y:null)}
  function enviar(partes,recup){
    var t=$('lcT').value.trim();if(!t){toast('Escreva o título');return}
    if(serieDe('lcS')===undefined){toast('Escolha a série (ou “Nenhuma”)');$('lcS').focus();return}
    var d=window.isoDe?isoDe($('lcD').value):null;if(!d){toast('Confira a data');return}
    var grande=partes.filter(function(p){return p.blob.size>50*1024*1024})[0];if(grande){toast('Um dos arquivos passou de 50 MB. Não dá para enviar.');return}
    var base=d.slice(0,4)+'/'+d.slice(5,7)+'/'+Date.now().toString(36),cam=[],i=0;
    var box=$('lcArea');box.insertAdjacentHTML('beforeend','<p class="ld-obs" id="lcProg">Enviando…</p>');
    function prox(){
      if(i>=partes.length)return salvar();var p=partes[i],c=base+'-'+(i+1)+'.'+p.ext;$('lcProg').textContent='Enviando'+(partes.length>1?' parte '+(i+1)+' de '+partes.length:'')+' ('+Math.round(p.blob.size/1048576)+' MB)… não feche o app.';
      sb.storage.from('pregacoes').upload(c,p.blob,{contentType:p.tipo.split(';')[0],upsert:false}).then(function(r){if(r.error)throw r.error;cam.push(c);i++;prox()})
        .catch(function(x){console.error(x);$('lcProg').innerHTML='Não conseguimos enviar. A gravação continua guardada no aparelho. <button class="link-termo" id="lcTenta">Tentar de novo</button>';$('lcTenta').onclick=function(){$('lcProg').remove();enviar(partes,recup)}});
    }
    function salvar(){
      if(capa&&!salvar.capa){salvar.capa=1;var cc='capas/'+base.replace(/\//g,'-')+'.jpg';$('lcProg').textContent='Enviando a capa…';
        return sb.storage.from('pregacoes').upload(cc,capa,{contentType:'image/jpeg'}).then(function(r){salvar.cam=r.error?null:cc;salvar()})}
      sb.from('pregacoes').insert({capa:salvar.cam||null,titulo:t,referencia:$('lcR').value.trim()||null,serie:serieDe('lcS')||null,pregador:$('lcP').value.trim()||null,data:d,duracao:dur||null,partes:cam,youtube:idYT($('lcY').value.trim())}).then(function(r){
        if(r.error){console.error(r.error);toast('O áudio subiu, mas não conseguimos registrar a mensagem.');return}
        limpar();arquivo=null;dur=0;capa=null;toast('Pregação lançada! Já está no player.');fecharSheet();if(window.IPT_PLAYER)IPT_PLAYER.carregar()})
    }
    prox();
  }
  window.addEventListener('beforeunload',function(ev){if(G.rec){ev.preventDefault();ev.returnValue=''}});

  // ---------- onde aparece o botão ----------
  function botao(){var o=$('ovAudio');if(!o)return;var h=o.querySelector('h3');var b=$('ovLancar');
    if(pode()&&!b){b=document.createElement('button');b.type='button';b.id='ovLancar';b.className='bt-p';b.style.cssText='width:100%;min-height:46px;margin:0 0 10px';b.textContent='● Gravar ou lançar pregação';b.onclick=abrir;h.insertAdjacentElement('afterend',b)}
    if(b)b.hidden=!pode()}
  setInterval(botao,2000);setTimeout(botao,600);
})();
