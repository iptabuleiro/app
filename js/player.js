/* Player de verdade.
   · Começa nas MÚSICAS: playlist oficial do YouTube (Cante Conosco). O YouTube só toca com o app aberto,
     e no iPhone o primeiro play precisa ser um toque no próprio vídeo.
   · PREGAÇÕES: quando alguém abre uma pregação e dá play, o player passa para ela.
     Áudio (lançadas pelo app ou do podcast no Spotify) toca com a tela bloqueada; as que só têm vídeo tocam pelo YouTube.
   · Capas: a da pregação lançada pelo app, a do episódio do Spotify ou a miniatura do vídeo. */
(function(){
  var sb=window.IPT_DB,CFG=window.IPT_CFG||{};
  var $=function(id){return document.getElementById(id)};
  function e(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function norm(t){return String(t||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim()}
  function tempo(s){s=Math.max(0,Math.floor(s||0));var h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+':'+('0'+m).slice(-2):m)+':'+('0'+x).slice(-2)}
  function cont(k){return (window.IPT_CONTEUDO||{})[k]||{}}
  function idPlaylist(u){var m=/[?&]list=([\w-]+)/.exec(u||'');return m?m[1]:(/^(PL|OL|UU)[\w-]+$/.test(u||'')?u:null)}
  function playlist(){return idPlaylist(cont('musicas').playlist)}
  var PLAY='<path d="M8 5.5v13a1 1 0 0 0 1.5.9l10.4-6.5a1 1 0 0 0 0-1.8L9.5 4.6A1 1 0 0 0 8 5.5z"/>',PAUSE='<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>';
  var MUSICA={chave:'musicas',titulo:'Cante Conosco',sub:'Playlist oficial · IPT',musica:true,partes:[]};

  // ---------- estado ----------
  var au=new Audio();au.preload='none';
  var L={lista:[],pronta:false},atual=MUSICA,parte=0,modo='musica',yt=null,ytPronto=false,ytTocou=false,ytConteudo=null,vel=1;
  window.IPT_PLAYER={get lista(){return L.lista},tocarItem:tocarItem,carregar:carregarLista,abrir:abrirTela,musicas:function(){tocarMusicas()}};

  // ---------- lista de pregações em áudio ----------
  function carregarLista(){
    var a=sb?sb.from('pregacoes').select('*').order('data',{ascending:false}).limit(300).then(function(r){return (r.data||[]).map(function(p){var pub=function(c){return sb.storage.from('pregacoes').getPublicUrl(c).data.publicUrl};
      return {chave:'app:'+p.id,id:p.id,titulo:p.titulo,ref:p.referencia||'',serie:p.serie||'',pregador:p.pregador||'',data:p.data,dur:p.duracao||0,partes:(p.partes||[]).map(pub),yt:p.youtube||null,capa:p.capa?pub(p.capa):(p.youtube?'https://i.ytimg.com/vi/'+p.youtube+'/hqdefault.jpg':null),fonte:'app'}})}).catch(function(){return []}):Promise.resolve([]);
    var rss=cont('podcast').rss;
    var b=rss&&CFG.url?fetch(CFG.url+'/functions/v1/podcast?url='+encodeURIComponent(rss),{headers:{apikey:CFG.anon}}).then(function(r){return r.ok?r.json():{itens:[]}}).then(function(j){return (j.itens||[]).map(function(x){
      return {chave:'pod:'+x.guid,titulo:x.titulo,ref:'',serie:'',pregador:'',data:(x.data||'').slice(0,10),dur:x.duracao||0,partes:[x.audio],capa:x.capa||j.capa||null,fonte:'spotify',desc:x.descricao||''}})}).catch(function(){return []}):Promise.resolve([]);
    return Promise.all([a,b]).then(function(r){
      var vistos={},l=[];r[0].concat(r[1]).forEach(function(x){var k=norm(x.titulo);if(!k||vistos[k]||!x.partes.length)return;vistos[k]=1;l.push(x)});
      l.sort(function(x,y){return (y.data||'')<(x.data||'')?-1:1});L.lista=l;L.pronta=true;desenharLista();return l});
  }
  function audioDe(titulo){var t=norm(titulo);if(!t)return null;return L.lista.filter(function(x){var n=norm(x.titulo);return n===t||n.indexOf(t)>=0||t.indexOf(n)>=0})[0]||null}
  window.IPT_AUDIO_DE=audioDe;

  // ---------- áudio das pregações ----------
  function guardaPos(){if(atual&&modo==='audio'&&au.currentTime>20){try{localStorage.setItem('ipt_pos_'+atual.chave,JSON.stringify([parte,Math.floor(au.currentTime)]))}catch(x){}}}
  function posGuardada(it){try{return JSON.parse(localStorage.getItem('ipt_pos_'+it.chave)||'null')}catch(x){return null}}
  function tocarItem(it,naoTocar){
    pausarYT();guardaPos();modo='audio';atual=it;parte=0;var pg=posGuardada(it),ini=0;if(pg){parte=pg[0]||0;ini=pg[1]||0}
    au.src=it.partes[parte];au.playbackRate=vel;au.defaultPlaybackRate=vel;
    if(ini)au.addEventListener('loadedmetadata',function f(){au.removeEventListener('loadedmetadata',f);if(ini<au.duration-30)au.currentTime=ini});
    rotulos();sessao();if(!naoTocar){var p=au.play();if(p&&p.catch)p.catch(function(){})}
    if(window.abrirPlayer)abrirPlayer();desenharTela();
    if(window.IPT_METRICA)IPT_METRICA('clique','ouvir pregação',{pregacao:it.titulo});
  }
  au.addEventListener('ended',function(){if(modo!=='audio'||!atual)return;if(parte<atual.partes.length-1){parte++;au.src=atual.partes[parte];au.playbackRate=vel;au.play()}else{try{localStorage.removeItem('ipt_pos_'+atual.chave)}catch(x){}estado()}});
  ['play','pause','playing','waiting'].forEach(function(ev){au.addEventListener(ev,estado)});
  au.addEventListener('timeupdate',function(){if(modo!=='audio')return;var p=au.duration?au.currentTime/au.duration*100:0;var b=$('prog');if(b)b.style.width=p+'%';tela();if(Math.floor(au.currentTime)%15===0)guardaPos()});
  au.addEventListener('error',function(){if(au.src&&modo==='audio')toast('Não conseguimos tocar este áudio agora.')});

  // ---------- YouTube (músicas e pregações só em vídeo) ----------
  var ytApi=null;
  function api(){if(!ytApi)ytApi=new Promise(function(ok,falha){if(window.YT&&YT.Player)return ok();var ant=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=function(){if(ant)try{ant()}catch(x){}ok()};
    // se o YouTube demorar, confere se já carregou por outro caminho ou desiste para o player simples
    var n=0,t=setInterval(function(){n++;if(window.YT&&YT.Player&&YT.loaded){clearInterval(t);ok()}else if(n>=12){clearInterval(t);falha(new Error('api'))}},500);
    var s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=function(){clearInterval(t);falha(new Error('script'))};document.head.appendChild(s)});return ytApi}
  // player simples (sem a API): o vídeo do YouTube embutido, tocado pelo toque da pessoa
  var simples=false,simplesTocando=false;try{simples=localStorage.getItem('ipt_yt_simples')==='1'}catch(x){}
  function cmd(f){var i=document.querySelector('#ptYT iframe');if(i&&i.contentWindow)i.contentWindow.postMessage(JSON.stringify({event:'command',func:f,args:[]}),'*')}
  function embutir(o){simples=true;ytPronto=false;yt=null;ytConteudo=o.video?'v:'+o.video:'p:'+o.playlist;
    var q='playsinline=1&rel=0&enablejsapi=1&origin='+encodeURIComponent(location.origin),src=o.video?'https://www.youtube.com/embed/'+o.video+'?'+q:'https://www.youtube.com/embed/videoseries?list='+o.playlist+'&'+q;simplesTocando=false;
    $('ptYT').innerHTML='<iframe src="'+src+'" title="YouTube" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';dica(true)}
  // cria o player do YouTube já com o conteúdo, sem tocar (no iPhone o primeiro play é um toque no vídeo)
  function prepararYT(o){
    var chave=o.video?'v:'+o.video:'p:'+o.playlist;
    if(yt&&ytPronto&&ytConteudo===chave)return Promise.resolve();
    if(simples){if(ytConteudo!==chave)embutir(o);return Promise.reject(new Error('simples'))}
    if(prepararYT.p&&prepararYT.k===chave)return prepararYT.p;
    prepararYT.k=chave;
    return prepararYT.p=api().then(function(){return new Promise(function(ok,falha){
      if(yt&&ytPronto){ytConteudo=chave;if(o.video)yt.cueVideoById(o.video);else yt.cuePlaylist({list:o.playlist,listType:'playlist'});ok();return}
      var box=$('ptYT');box.innerHTML='<div id="ptYTi"></div>';
      var pv={playsinline:1,rel:0,modestbranding:1,origin:location.origin};if(o.playlist){pv.listType='playlist';pv.list=o.playlist}
      var limite=setTimeout(function(){if(!ytPronto)falha(new Error('pronto'))},6000);
      yt=new YT.Player('ptYTi',{width:'100%',height:'100%',videoId:o.video||undefined,playerVars:pv,events:{
        onReady:function(){clearTimeout(limite);ytPronto=true;ytConteudo=chave;try{yt.setPlaybackRate(vel)}catch(x){}ok()},
        onStateChange:function(ev){if(ev.data===1){ytTocou=true;dica(false);if(modo==='audio'){au.pause();modo=ytConteudo&&ytConteudo[0]==='v'?'video':'musica';desenharTela()}}estado();tituloYT()},
        onError:function(){toast('O YouTube não deixou tocar este vídeo aqui.')}}});
    })}).catch(function(er){console.warn('YouTube API',er);prepararYT.p=null;try{localStorage.setItem('ipt_yt_simples','1')}catch(x){}embutir(o);throw er});
  }
  function tituloYT(){if(modo==='audio'||!yt||!ytPronto)return;try{var d=yt.getVideoData();if(d&&d.title){var f=$('faixa');if(f)f.textContent=d.title;var t=$('ptT');if(t)t.textContent=d.title;sessaoYT(d.title)}}catch(x){}}
  function sessaoYT(t){if(!('mediaSession' in navigator))return;try{navigator.mediaSession.metadata=new MediaMetadata({title:t,artist:modo==='musica'?'Cante Conosco · IPT':'IPT',artwork:[{src:'assets/icon-512.png',sizes:'512x512',type:'image/png'}]})}catch(x){}}
  function ytToca(){return !!(yt&&ytPronto&&yt.getPlayerState&&yt.getPlayerState()===1)}
  function pausarYT(){if(yt&&ytPronto){try{yt.pauseVideo()}catch(x){}}if(simples){cmd('pauseVideo');simplesTocando=false}}
  function dica(on){var d=$('ptDica');if(d)d.hidden=!on;var c=$('ptCap');if(c)c.classList.toggle('pulsa',!!on)}
  function tocarYT(o){
    guardaPos();au.pause();modo=o.playlist?'musica':'video';atual=o.playlist?MUSICA:{chave:'yt:'+o.video,titulo:o.titulo,ref:o.sub||'',partes:[],capa:'https://i.ytimg.com/vi/'+o.video+'/hqdefault.jpg'};
    rotulos();abrirTela();
    prepararYT(o).then(function(){try{yt.playVideo()}catch(x){}setTimeout(function(){if(!ytToca())dica(true)},1300)}).catch(function(){});
  }
  function tocarMusicas(){var pl=playlist();if(!pl){toast('A playlist de músicas ainda não foi cadastrada.');return}tocarYT({playlist:pl})}
  window.tocarMusicas=tocarMusicas;

  // ---------- estado visual ----------
  function tocando(){return modo==='audio'?!au.paused:ytToca()}
  function estado(){var t=tocando();window.tocando=t;var i=$('ppIcon');if(i)i.innerHTML=t?PAUSE:PLAY;var pl=$('player');if(pl)pl.classList.toggle('tocando',t);var ab=$('plAba');if(ab)ab.classList.toggle('tocando',t);
    var s=$('faixaSub');if(s)s.textContent=sub()+(t||modo!=='audio'?'':' · pausado');var tp=$('ptPP');if(tp)tp.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor" width="30" height="30">'+(t?PAUSE:PLAY)+'</svg>';
    if('mediaSession' in navigator)navigator.mediaSession.playbackState=t?'playing':'paused'}
  function sub(){if(modo==='musica')return 'Cante Conosco · músicas';if(!atual)return '';return [atual.ref,atual.pregador].filter(Boolean).join(' · ')||(atual.fonte==='spotify'?'Podcast da IPT':'Pregação')}
  function capaMini(){var a=document.querySelector('#player .art');if(!a)return;var c=modo!=='musica'&&atual&&atual.capa;a.style.background=c?'center/cover url("'+c+'")':'';var im=a.querySelector('img');if(im)im.style.opacity=c?0:1}
  function rotulos(){var f=$('faixa');if(f)f.textContent=atual?atual.titulo:'Cante Conosco';var s=$('faixaSub');if(s)s.textContent=sub();capaMini()}
  function sessao(){
    if(!('mediaSession' in navigator)||!atual)return;
    try{navigator.mediaSession.metadata=new MediaMetadata({title:atual.titulo,artist:sub()||'IPT',album:'Igreja Presbiteriana do Tabuleiro',artwork:atual.capa?[{src:atual.capa,sizes:'512x512'}]:[{src:'assets/icon-512.png',sizes:'512x512',type:'image/png'}]})}catch(x){}
    var ms=navigator.mediaSession,h=function(a,f){try{ms.setActionHandler(a,f)}catch(x){}};
    h('play',function(){tocar(true)});h('pause',function(){tocar(false)});
    h('seekbackward',function(){pular(-15)});h('seekforward',function(){pular(30)});
    h('seekto',function(d){if(modo==='audio'&&d.seekTime!=null)au.currentTime=d.seekTime});
    h('nexttrack',function(){proxima()});h('previoustrack',function(){anterior()});
  }
  function pular(s){if(modo==='audio'){au.currentTime=Math.max(0,Math.min((au.duration||1e9)-1,au.currentTime+s))}else if(yt&&ytPronto)yt.seekTo(Math.max(0,yt.getCurrentTime()+s),true)}

  // ---------- botões ----------
  function tocar(forcar){
    if(modo!=='audio'&&simples&&document.querySelector('#ptYT iframe')){abrirTela();simplesTocando=forcar===true?true:forcar===false?false:!simplesTocando;cmd(simplesTocando?'playVideo':'pauseVideo');dica(false);
      var i=$('ppIcon');if(i)i.innerHTML=simplesTocando?PAUSE:PLAY;var tp=$('ptPP');if(tp)tp.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor" width="30" height="30">'+(simplesTocando?PAUSE:PLAY)+'</svg>';return}
    if(modo!=='audio'){
      var pl=playlist();if(modo==='musica'&&!pl){toast('A playlist de músicas ainda não foi cadastrada.');return}
      if(!yt||!ytPronto||!ytTocou){abrirTela();var o=modo==='musica'?{playlist:pl}:{video:atual.chave.slice(3)};prepararYT(o).then(function(){try{yt.playVideo()}catch(x){}setTimeout(function(){if(!ytToca())dica(true)},1300)}).catch(function(){});return}
      var on=ytToca();if(forcar===true||(!on&&forcar!==false))yt.playVideo();else yt.pauseVideo();setTimeout(estado,300);return}
    if(!atual)return abrirTela();
    if(forcar===false||(forcar!==true&&!au.paused)){au.pause();guardaPos()}else{var p=au.play();if(p&&p.catch)p.catch(function(){})}
  }
  function proxima(){
    if(modo!=='audio'&&simples){cmd('nextVideo');return}
    if(modo!=='audio'){if(yt&&ytPronto&&ytTocou&&yt.nextVideo)yt.nextVideo();else tocar();return}
    if(!L.lista.length)return;var i=L.lista.indexOf(atual);tocarItem(L.lista[(i+1)%L.lista.length]);
  }
  function anterior(){if(modo!=='audio'&&simples){cmd('previousVideo');return}if(modo!=='audio'){if(yt&&ytPronto&&ytTocou&&yt.previousVideo)yt.previousVideo();return}pular(-15)}
  window.tocar=function(){tocar()};window.proxima=proxima;
  var vels=[1,1.25,1.5,2],vi=0;
  window.mudarVel=function(){vi=(vi+1)%vels.length;vel=vels[vi];au.playbackRate=vel;au.defaultPlaybackRate=vel;if(yt&&ytPronto&&yt.setPlaybackRate)try{yt.setPlaybackRate(vel)}catch(x){}
    var t=(vel+'').replace('.',',')+'x',b=$('plVel');if(b){b.textContent=t;b.classList.toggle('mais',vel!==1);b.setAttribute('aria-label','Velocidade: '+t)}var c=$('ptVel');if(c)c.textContent=t};
  var txt=document.querySelector('#player .txt');if(txt){txt.style.cursor='pointer';txt.addEventListener('click',abrirTela)}
  var arte=document.querySelector('#player .art');if(arte){arte.style.cursor='pointer';arte.addEventListener('click',abrirTela)}
  var pb=document.querySelector('#player .prog');if(pb)pb.addEventListener('click',function(ev){ev.stopPropagation();if(modo==='audio'&&au.duration){var r=pb.getBoundingClientRect();au.currentTime=(ev.clientX-r.left)/r.width*au.duration}});

  // "Ouvir no player" da mensagem aberta: passa o player para a pregação
  window.ouvirNoPlayer=function(){
    var m=window.msgAt,item=window.IPT_MSG_AUDIO;
    if(item){fecharSheet();if(item.partes&&item.partes.length)return tocarItem(item);if(item.yt)return tocarYT({video:item.yt,titulo:item.titulo,sub:item.ref});return}
    if(!m)return;
    var go=function(){var a=audioDe(m[1]);fecharSheet();if(a)tocarItem(a);else tocarYT({video:m[4],titulo:m[1],sub:'Mensagem '+m[0]+' · '+m[2]})};
    if(!L.pronta)carregarLista().then(go);else go();
  };

  // ---------- tela "Tocando agora" ----------
  var css=document.createElement('style');
  css.textContent='#sh-tocando .pt-cap{position:relative;width:100%;aspect-ratio:16/9;border-radius:18px;background:var(--v3) url(assets/tulipa-branca.png) center/64px no-repeat;overflow:hidden}#sh-tocando .pt-cap.capa{background-size:cover}#sh-tocando .pt-cap iframe,#ptYT{position:absolute;inset:0;width:100%;height:100%;border:0}#ptYT[hidden]{display:none}'+
    '#sh-tocando .pt-cap.pulsa{box-shadow:0 0 0 4px var(--v1);animation:ptp 1.2s infinite}@keyframes ptp{50%{box-shadow:0 0 0 8px rgba(96,198,146,.35)}}#ptDica{background:var(--v1);color:var(--v3);font-weight:700;border-radius:12px;padding:10px 12px;margin-top:10px;text-align:center;font-size:14px}#ptDica[hidden]{display:none}'+
    '#sh-tocando .pt-t{font-family:var(--t-marca);font-size:22px;color:var(--v3);margin:14px 0 2px}#sh-tocando .pt-s{color:var(--t2);font-size:14px}'+
    '#sh-tocando input[type=range]{width:100%;accent-color:var(--v2);margin-top:14px}.pt-tm{display:flex;justify-content:space-between;font-size:12px;color:var(--t2)}'+
    '.pt-ctl{display:flex;align-items:center;justify-content:center;gap:18px;margin:12px 0 4px}.pt-ctl button{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;color:var(--v3);font-weight:700;font-size:15px;background:#E9E3D6}.pt-ctl #ptPP{width:72px;height:72px;background:var(--v2);color:#fff}.pt-ctl button[hidden]{display:none}'+
    '.pt-modo{display:grid;grid-template-columns:1fr 1fr;gap:4px;background:#E9E3D6;border-radius:14px;padding:4px;margin:14px 0 4px}.pt-modo button{min-height:42px;border-radius:10px;font-weight:600;color:var(--t2)}.pt-modo button.on{background:#fff;color:var(--v3)}'+
    '.pt-l{display:flex;gap:10px;align-items:center;width:100%;text-align:left;background:#fff;border-radius:14px;padding:8px 10px;margin-top:6px;box-shadow:var(--sombra)}.pt-l .cp{flex:0 0 52px;height:52px;border-radius:10px;background:var(--v3) url(assets/tulipa-branca.png) center/22px no-repeat}.pt-l .cp.img{background-size:cover}.pt-l b{display:block;color:var(--v3);font-size:14.5px}.pt-l small{color:var(--t2);font-size:12px}.pt-l .pl{margin-left:auto;width:36px;height:36px;border-radius:50%;background:var(--v2);color:#fff;display:grid;place-items:center;flex:none}.pt-l.on{outline:2px solid var(--v1)}'+
    '.ov-audio{margin:0 0 18px}.ov-audio[hidden]{display:none}.ov-audio h3{font-family:var(--t-marca);color:var(--v3);font-size:17px;margin:0 0 6px;display:flex;justify-content:space-between;align-items:center}.ov-audio h3 button{font-size:13px;color:var(--v2);font-weight:600}';
  document.head.appendChild(css);
  var T=document.createElement('div');T.className='sheet';T.id='sh-tocando';T.setAttribute('role','dialog');T.setAttribute('aria-modal','true');
  T.innerHTML='<div class="alca"></div><div class="pt-cap" id="ptCap"><div id="ptYT"></div></div><div id="ptDica" hidden>Toque no vídeo acima para começar a tocar</div>'+
    '<div class="pt-modo" id="ptModo"><button data-m="musica">Músicas</button><button data-m="preg">Pregações</button></div>'+
    '<h2 class="pt-t" id="ptT">Cante Conosco</h2><p class="pt-s" id="ptS"></p>'+
    '<div id="ptBarra"><input type="range" id="ptSeek" min="0" max="1000" value="0" aria-label="Posição"><div class="pt-tm"><span id="ptA">0:00</span><span id="ptD">0:00</span></div></div>'+
    '<div class="pt-ctl"><button id="ptMenos" aria-label="Anterior">−15</button><button id="ptPP" aria-label="Tocar ou pausar"></button><button id="ptMais" aria-label="Avançar">+30</button></div>'+
    '<div class="pt-ctl" style="margin-top:0"><button id="ptVel" aria-label="Velocidade" style="width:auto;padding:0 16px;border-radius:999px;height:40px">1x</button><button id="ptProx" aria-label="Próxima" style="width:auto;padding:0 16px;border-radius:999px;height:40px">Próxima ›</button></div>'+
    '<p class="ld-obs" id="ptNota" style="text-align:center"></p><div id="ptListaBox"><h3 class="ld-h">Pregações em áudio</h3><div id="ptLista"><p class="ld-vazio">Carregando…</p></div></div>';
  document.body.appendChild(T);
  $('ptPP').onclick=function(){tocar()};$('ptMenos').onclick=function(){if(modo==='audio')pular(-15);else anterior()};$('ptMais').onclick=function(){if(modo==='audio')pular(30);else proxima()};$('ptVel').onclick=function(){mudarVel()};$('ptProx').onclick=proxima;
  T.querySelectorAll('#ptModo button').forEach(function(b){b.onclick=function(){
    if(b.dataset.m==='musica'){if(modo!=='musica')tocarMusicas();return}
    if(modo!=='audio'){pausarYT();var ir=function(l){if(l.length)tocarItem(l[0],true);else{modo='audio';atual=null;rotulos();desenharTela()}};if(L.pronta)ir(L.lista);else carregarLista().then(ir)}}});
  var arrastando=false;$('ptSeek').addEventListener('input',function(){arrastando=true;var d=dur();if(d)$('ptA').textContent=tempo(this.value/1000*d)});
  $('ptSeek').addEventListener('change',function(){var d=dur();if(d){if(modo==='audio')au.currentTime=this.value/1000*d;else if(yt&&ytPronto)yt.seekTo(this.value/1000*d,true)}arrastando=false});
  function dur(){return modo==='audio'?au.duration:(yt&&ytPronto&&yt.getDuration?yt.getDuration():0)}
  function agora(){return modo==='audio'?au.currentTime:(yt&&ytPronto&&yt.getCurrentTime?yt.getCurrentTime():0)}
  function tela(){if(!T.classList.contains('on'))return;var d=dur();if(!arrastando&&d){$('ptSeek').value=Math.round(agora()/d*1000);$('ptA').textContent=tempo(agora());$('ptD').textContent=tempo(d)}}
  setInterval(function(){if(modo!=='audio'&&yt&&ytPronto){tela();try{var d=yt.getDuration();var b=$('prog');if(b&&d)b.style.width=(yt.getCurrentTime()/d*100)+'%'}catch(x){}}},1000);
  function desenharTela(){
    var mus=modo==='musica',vid=modo==='video',cap=$('ptCap');
    T.querySelectorAll('#ptModo button').forEach(function(b){b.classList.toggle('on',(b.dataset.m==='musica')===mus)});
    $('ptYT').hidden=!(mus||vid);
    var c=!mus&&!vid&&atual&&atual.capa;cap.classList.toggle('capa',!!c);cap.style.backgroundImage=c?'url("'+c+'")':'';
    $('ptT').textContent=atual?atual.titulo:'Pregações da IPT';if(mus||vid)tituloYT();
    $('ptS').textContent=mus?'Playlist oficial da IPT no YouTube':atual?sub()+(atual.partes&&atual.partes.length>1?' · parte '+(parte+1)+' de '+atual.partes.length:''):'As pregações em áudio aparecem aqui quando forem lançadas.';
    $('ptMenos').textContent=mus?'‹':'−15';$('ptMais').textContent=mus?'›':'+30';$('ptMenos').setAttribute('aria-label',mus?'Música anterior':'Voltar 15 segundos');$('ptMais').setAttribute('aria-label',mus?'Próxima música':'Avançar 30 segundos');
    $('ptProx').hidden=mus;$('ptVel').hidden=mus;
    $('ptNota').textContent=modo==='audio'?(atual?'Continua tocando com a tela bloqueada.':''):'O YouTube toca com o app aberto.';
    $('ptListaBox').hidden=mus;if(!(mus||vid))dica(false);
    estado();tela();desenharLista();
  }
  function abrirTela(){if(window.abrirSheet&&!T.classList.contains('on'))abrirSheet('sh-tocando');if(!L.pronta)carregarLista();desenharTela();
    if(modo==='musica'&&playlist())prepararYT({playlist:playlist()}).then(function(){tituloYT();if(!ytTocou)setTimeout(function(){if(!ytToca())dica(true)},400)}).catch(function(){})}
  window.abrirTocando=abrirTela;
  function linha(x){return '<button class="pt-l'+(atual&&atual.chave===x.chave?' on':'')+'" data-k="'+e(x.chave)+'"><span class="cp'+(x.capa?' img" style="background-image:url(\''+e(x.capa)+'\')':'')+'"></span><span><b>'+e(x.titulo)+'</b><small>'+[x.ref,x.data?x.data.split('-').reverse().join('/'):'',x.dur?tempo(x.dur):''].filter(Boolean).join(' · ')+'</small></span><span class="pl"><svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">'+PLAY+'</svg></span></button>'}
  function liga(box,detalhe){box.querySelectorAll('.pt-l').forEach(function(b){var it=function(){return L.lista.filter(function(x){return x.chave===b.dataset.k})[0]};
    b.onclick=function(){var x=it();if(!x)return;if(detalhe&&window.IPT_ABRIR_AUDIO)IPT_ABRIR_AUDIO(x);else tocarItem(x)};
    var pl=b.querySelector('.pl');if(pl)pl.onclick=function(ev){ev.stopPropagation();var x=it();if(x)tocarItem(x)}})}
  function desenharLista(){
    var b=$('ptLista');if(b){b.innerHTML=L.lista.length?L.lista.slice(0,40).map(linha).join(''):(L.pronta?'<p class="ld-vazio">Nenhuma pregação em áudio ainda.</p>':'<p class="ld-vazio">Carregando…</p>');liga(b)}
    var o=$('ovAudio');if(o){o.hidden=L.pronta&&!L.lista.length&&!$('ovLancar');var l=o.querySelector('.lst');l.innerHTML=L.lista.length?L.lista.slice(0,5).map(linha).join(''):'<p class="ld-vazio">'+(L.pronta?'As pregações em áudio aparecem aqui.':'Carregando…')+'</p>';liga(l,true)}
  }
  window.IPT_PLAYER_LISTA=desenharLista;

  // ---------- Ouvir ----------
  var ovp=$('ov-preg');
  if(ovp){var d=document.createElement('div');d.className='ov-audio';d.id='ovAudio';d.innerHTML='<h3>Ouça agora <button type="button" id="ovTodas">Ver todas</button></h3><div class="lst"></div>';ovp.insertBefore(d,ovp.firstChild);$('ovTodas').onclick=function(){if(modo!=='audio'&&L.lista.length)tocarItem(L.lista[0],true);abrirTela()}}
  document.querySelectorAll('#ov-mus [onclick]').forEach(function(b){var oc=b.getAttribute('onclick')||'';if(/tocar\(\)/.test(oc)){b.removeAttribute('onclick');b.onclick=function(){tocarMusicas()}}});
  var vo=$('v-ouvir');if(vo)new MutationObserver(function(){if(!vo.hidden&&playlist())api()}).observe(vo,{attributes:true,attributeFilter:['hidden']});

  // começa nas músicas
  rotulos();estado();window.tocando=false;
  setTimeout(carregarLista,1500);
  function reg(){if(!window.IPT_LINK)return;IPT_LINK.registrar('ouvindo',function(){abrirTela()});
    IPT_LINK.registrar('audio',function(p){var k=decodeURIComponent(p.join('/'));var go=function(){var x=L.lista.filter(function(i){return i.chave===k})[0];if(!x){toast('Pregação não encontrada');return}if(window.IPT_ABRIR_AUDIO)IPT_ABRIR_AUDIO(x)};if(L.pronta)go();else carregarLista().then(go)})}
  if(window.IPT_LINK)reg();else document.addEventListener('DOMContentLoaded',reg);
})();
