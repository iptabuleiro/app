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
  function playlist(){var f=(cont('musicas').faixas||[]).map(function(x){return x.v}).filter(Boolean);if(f.length)return 'F:'+f.join(',');return idPlaylist(cont('musicas').playlist)}
  var PLAY='<path d="M8 5.5v13a1 1 0 0 0 1.5.9l10.4-6.5a1 1 0 0 0 0-1.8L9.5 4.6A1 1 0 0 0 8 5.5z"/>',PAUSE='<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>';
  var MUSICA={chave:'musicas',titulo:'Cante Conosco',sub:'Playlist oficial · IPT',musica:true,partes:[]};

  // ---------- estado ----------
  var au=new Audio();au.preload='none';
  au.addEventListener('play',function(){try{if(modo==='audio')sessao()}catch(x){}});
  var L={lista:[],pronta:false},atual=MUSICA,parte=0,modo='musica',yt=null,ytPronto=false,ytTocou=false,ytConteudo=null,vel=1;
  window.IPT_PLAYER={get lista(){return L.lista},tocarItem:tocarItem,carregar:carregarLista,abrir:abrirTela,musicas:function(){tocarMusicas()},faixa:function(i){tocarFaixa(i)},desenharMusicas:function(){desenharMusicas()},atualizar:function(){var pl=playlist();if(yt&&ytCriadoCom!==pl&&!ytToca()){yt=null;ytPronto=false;ytConteudo=null;criarYT()}desenharMusicas();desenharLista()},recriar:function(){yt=null;ytPronto=false;ytConteudo=null;pendente=false;criarYT()}};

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
  // ---------- séries (pastas) ----------
  var SERIES_PADRAO=[
    {id:'cuidando',nome:'Cuidando da Igreja',sub:'Série em 1 Timóteo',capa:'assets/series/cuidando-da-igreja.jpg',termos:'1 Timóteo, 1Tm, 1 Tm, Cuidando da Igreja'},
    {id:'senhor-servo',nome:'O Caminho do Senhor Servo',sub:'Série no Evangelho de Marcos',capa:'',termos:'Marcos, Mc'},
    {id:'manha',nome:'Domingo de manhã',sub:'Mensagens do culto da manhã',capa:'',termos:''},
    {id:'avulsas',nome:'Avulsas',sub:'Mensagens fora das séries',capa:'',termos:''}];
  function series(){var c=cont('series');var l=(c.lista&&c.lista.length?c.lista:SERIES_PADRAO).slice();if(!l.some(function(x){return x.id==='avulsas'}))l.push(SERIES_PADRAO[3]);return l}
  window.IPT_SERIES=series;window.IPT_SERIES_PADRAO=SERIES_PADRAO;
  function casa(titulo,termos){var t=' '+norm(titulo)+' ';return String(termos||'').split(',').some(function(w){w=norm(w);if(!w)return false;var r=new RegExp(' '+w.replace(/ /g,' ?')+'( |\\d)');return r.test(t)})}
  function serieDe(x){
    var at=(cont('series').atrib||{})[x.chave],l=series();
    if(at&&l.some(function(s){return s.id===at}))return at;
    if(x.serie){var n=norm(x.serie),m=l.filter(function(s){return norm(s.nome)===n})[0];if(m)return m.id}
    for(var i=0;i<l.length;i++)if(l[i].id!=='avulsas'&&casa(x.titulo,l[i].termos))return l[i].id;
    return 'avulsas';
  }
  window.IPT_SERIE_DE=serieDe;
  function grupos(){var l=series(),g={};l.forEach(function(s){g[s.id]=[]});L.lista.forEach(function(x){var k=serieDe(x);(g[k]||(g[k]=[])).push(x)});
    return l.map(function(s){var it=g[s.id]||[];return {s:s,itens:it,capa:s.capa||(s.id!=='avulsas'&&s.id!=='manha'&&it[0]&&it[0].capa)||''}}).filter(function(o){return o.itens.length||o.s.id==='cuidando'||(o.s.id!=='avulsas'&&o.s.id!=='manha'&&o.s.fixa)})}
  function cardPasta(o){var n=o.itens.length;
    return '<button class="ps-c" data-s="'+e(o.s.id)+'"><span class="ps-cp'+(o.capa?' img" style="background-image:url(\''+e(o.capa)+'\')':'')+'"></span><span class="ps-tx"><b>'+e(o.s.nome)+'</b><small>'+e(o.s.sub||'')+'</small><em>'+(n?n+(n>1?' pregações':' pregação'):'Em breve')+'</em></span><svg class="ps-ir" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg></button>'}
  function pastas(box,detalhe){
    if(!box)return;var gs=grupos(),ab=box.dataset.pasta;var o=ab&&gs.filter(function(g){return g.s.id===ab})[0];
    if(!L.lista.length){box.innerHTML='<p class="ld-vazio">'+(L.pronta?'Nenhuma pregação em áudio ainda.':'Carregando…')+'</p>';return}
    if(o){box.innerHTML='<button class="ps-volta" type="button">‹ Todas as séries</button>'+
      '<div class="ps-topo'+(o.capa?' img" style="background-image:url(\''+e(o.capa)+'\')"':'"')+'><div><b>'+e(o.s.nome)+'</b><small>'+e(o.s.sub||'')+'</small></div></div>'+
      (o.itens.length?o.itens.map(linha).join(''):'<p class="ld-vazio">As mensagens desta série aparecem aqui assim que forem publicadas.</p>');
      box.querySelector('.ps-volta').onclick=function(){delete box.dataset.pasta;pastas(box,detalhe);box.scrollIntoView({block:'nearest'})};liga(box,detalhe);return}
    box.innerHTML=gs.map(cardPasta).join('');
    box.querySelectorAll('.ps-c').forEach(function(c){c.onclick=function(){box.dataset.pasta=c.dataset.s;pastas(box,detalhe);if(window.IPT_METRICA)IPT_METRICA('clique','abrir série',{serie:c.dataset.s})}});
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
    rotulos();sessao();if(!naoTocar){var p=au.play();if(p&&p.catch)p.catch(function(){});telaCheia()}
    if(window.abrirPlayer)abrirPlayer();desenharTela();
    if(window.IPT_METRICA)IPT_METRICA('clique','ouvir pregação',{pregacao:it.titulo});
  }
  au.addEventListener('ended',function(){if(modo!=='audio'||!atual)return;if(parte<atual.partes.length-1){parte++;au.src=atual.partes[parte];au.playbackRate=vel;au.play()}else{try{localStorage.removeItem('ipt_pos_'+atual.chave)}catch(x){}estado()}});
  ['play','pause','playing','waiting'].forEach(function(ev){au.addEventListener(ev,estado)});
  au.addEventListener('timeupdate',function(){if(modo!=='audio')return;var p=au.duration?au.currentTime/au.duration*100:0;var b=$('prog');if(b)b.style.width=p+'%';tela();if(Math.floor(au.currentTime)%15===0)guardaPos()});
  au.addEventListener('error',function(){if(au.src&&modo==='audio')toast('Não conseguimos tocar este áudio agora.')});

  // ---------- YouTube (músicas e pregações que só existem em vídeo) ----------
  // Como no app do Projeto Grão: o player do YouTube é criado assim que o app abre (escondido na tela "Tocando agora"),
  // e o play do nosso botão chama o YouTube na hora do toque. Assim o iPhone aceita tocar sem tocar no vídeo.
  var ytApi=null,pendente=false,ytCriadoCom=null;
  var DBG=/debug/.test(location.search),dbg=function(t){if(!DBG)return;var d=document.getElementById('dbgPl');if(!d){d=document.createElement('pre');d.id='dbgPl';d.style.cssText='position:fixed;top:0;left:0;right:0;max-height:40vh;overflow:auto;background:#000;color:#0f0;font-size:11px;z-index:9999;margin:0;padding:4px';document.body.appendChild(d)}d.textContent+=new Date().toISOString().slice(14,19)+' '+t+'\n'};
  if(DBG){window.addEventListener('error',function(e){dbg('ERRO '+e.message+' '+(e.filename||'').split('/').pop()+':'+e.lineno)});setInterval(function(){dbg('pl='+playlist()+' yt='+!!yt+' pronto='+ytPronto+' YT='+(window.YT?(YT.loaded+'/'+!!YT.Player):'-')+' modo='+modo)},3000)}
  function api(){if(!ytApi)ytApi=new Promise(function(ok,falha){if(window.YT&&YT.Player)return ok();var ant=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=function(){if(ant)try{ant()}catch(x){}ok()};
    var n=0,t=setInterval(function(){n++;if(window.YT&&YT.Player&&YT.loaded){clearInterval(t);ok()}else if(n>=60){clearInterval(t);falha(new Error('api'))}},500);
    var s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=function(){clearInterval(t);falha(new Error('script'))};document.head.appendChild(s)});return ytApi}
  // Player próprio do YouTube: o iframe oficial controlado por mensagens (o mesmo que a API do YouTube faz por dentro),
  // sem depender do script iframe_api, que neste app não carregava.
  function YTp(box,o){
    var self=this,st=-1,info={},alvo='https://www.youtube.com',fr=document.createElement('iframe');
    var q='enablejsapi=1&playsinline=1&rel=0&modestbranding=1&origin='+encodeURIComponent(location.origin)+'&widget_referrer='+encodeURIComponent(location.href);
    var F=o.playlist&&o.playlist.indexOf('F:')===0?o.playlist.slice(2).split(','):null;
    fr.src=F?'https://www.youtube.com/embed/'+F[0]+'?'+(F.length>1?'playlist='+F.slice(1).join(',')+'&':'')+q:o.playlist?'https://www.youtube.com/embed/videoseries?list='+o.playlist+'&'+q:'https://www.youtube.com/embed/'+o.video+'?'+q;
    fr.allow='autoplay; encrypted-media; picture-in-picture';fr.title='Player do YouTube';fr.setAttribute('allowfullscreen','');
    box.innerHTML='';box.appendChild(fr);
    function enviar(m){try{fr.contentWindow.postMessage(JSON.stringify(m),alvo)}catch(x){}}
    function cmd(f,args){enviar({event:'command',func:f,args:args||[],id:'ipt'})}
    var ouvindo=setInterval(function(){enviar({event:'listening',id:'ipt',channel:'widget'})},400);
    fr.addEventListener('load',function(){enviar({event:'listening',id:'ipt',channel:'widget'})});
    window.addEventListener('message',function(ev){
      if(ev.source!==fr.contentWindow)return;var d;try{d=typeof ev.data==='string'?JSON.parse(ev.data):ev.data}catch(x){return}if(!d)return;
      if(d.event==='onReady'){clearInterval(ouvindo);o.events.onReady&&o.events.onReady()}
      if(d.event==='initialDelivery'||d.event==='infoDelivery'){if(d.info){for(var k in d.info)info[k]=d.info[k];if(d.info.playlistIndex!=null&&o.events.onIndex)o.events.onIndex(d.info.playlistIndex);if(d.info.playerState!=null&&d.info.playerState!==st){st=d.info.playerState;o.events.onStateChange&&o.events.onStateChange({data:st})}}
        if(d.event==='initialDelivery'){clearInterval(ouvindo)}}
      if(d.event==='onStateChange'){st=d.info;o.events.onStateChange&&o.events.onStateChange({data:st})}
      if(d.event==='onError'){o.events.onError&&o.events.onError({data:d.info})}
    });
    self.playVideo=function(){cmd('playVideo')};self.pauseVideo=function(){cmd('pauseVideo')};
    self.nextVideo=function(){cmd('nextVideo')};self.previousVideo=function(){cmd('previousVideo')};
    self.seekTo=function(t){cmd('seekTo',[t,true])};self.setPlaybackRate=function(v){cmd('setPlaybackRate',[v])};self.setVolume=function(v){cmd('setVolume',[v])};
    self.loadVideoById=function(v){cmd('loadVideoById',[typeof v==='string'?v:v.videoId,0])};
    self.loadPlaylist=function(p){var i=p.index||0;if(p.list.indexOf('F:')===0)cmd('loadPlaylist',[p.list.slice(2).split(','),i,0,'default']);else cmd('loadPlaylist',[p.list,i,0,'default'])};
    self.playVideoAt=function(i){cmd('playVideoAt',[i])};self.getPlaylistIndex=function(){return info.playlistIndex==null?-1:info.playlistIndex};
    self.getPlayerState=function(){return st};self.getCurrentTime=function(){return info.currentTime||0};self.getDuration=function(){return info.duration||0};
    self.getVideoData=function(){return info.videoData||{}};self.cueVideoById=self.loadVideoById;
  }
  function criarYT(){
    var pl=playlist();dbg('criarYT pl='+pl+' yt='+!!yt);if(yt||!pl)return;ytCriadoCom=pl;
    yt=new YTp($('ptYT'),{playlist:pl,events:{
      onReady:function(){dbg('pronto');ytPronto=true;ytConteudo='p:'+pl;try{yt.setVolume(100)}catch(x){}if(pendente!==false){var pi=pendente;pendente=false;if(typeof pi==='number')yt.playVideoAt(pi);else yt.playVideo()}estado()},
      onStateChange:function(ev){dbg('estado '+ev.data);setTimeout(desenharMusicas,50);if(ev.data===1)ytQuer=true;if(ev.data===2&&ytQuer&&document.hidden)retomarYT();if(ev.data===1){ytTocou=true;if(modo==='audio'){au.pause();modo=ytConteudo&&ytConteudo[0]==='v'?'video':'musica';desenharTela()}}estado();tituloYT()},
      onIndex:function(){desenharMusicas()},onError:function(ev){dbg('erro yt '+ev.data);toast('O YouTube não deixou tocar esta faixa. Pulando para a próxima.');setTimeout(function(){yt.nextVideo()},600)}}});
  }
  function tituloYT(){if(modo==='audio'||!yt||!ytPronto)return;try{var d=yt.getVideoData();if(d&&!d.title&&d.video_id){var fx=(cont('musicas').faixas||[]).filter(function(x){return x.v===d.video_id})[0];if(fx)d={title:fx.t}}if(d&&d.title){var f=$('faixa');if(f)f.textContent=d.title;var t=$('ptT');if(t)t.textContent=d.title;sessaoYT(d.title)}}catch(x){}}
  function sessaoYT(t){if(!('mediaSession' in navigator))return;try{navigator.mediaSession.metadata=new MediaMetadata({title:t,artist:modo==='musica'?'Cante Conosco · IPT':'IPT',artwork:[{src:'assets/icon-512.png',sizes:'512x512',type:'image/png'}]})}catch(x){}
    var ms=navigator.mediaSession,h=function(a,f){try{ms.setActionHandler(a,f)}catch(x){}};
    h('play',function(){ytQuer=true;try{yt.playVideo()}catch(x){}});h('pause',function(){pausarYT()});
    h('nexttrack',function(){try{yt.nextVideo()}catch(x){}});h('previoustrack',function(){try{yt.previousVideo()}catch(x){}});
    try{ms.playbackState='playing'}catch(x){}}
  function ytToca(){return !!(yt&&ytPronto&&yt.getPlayerState&&yt.getPlayerState()===1)}
  function pausarYT(){ytQuer=false;if(yt&&ytPronto){try{yt.pauseVideo()}catch(x){}}}
  /* Celular bloqueado ou app minimizado: o navegador costuma pausar o vídeo do YouTube.
     Se a pessoa não pediu para pausar, tentamos retomar a música algumas vezes. */
  var ytQuer=false,ytTent=0;
  function retomarYT(){if(!yt||!ytPronto||!ytQuer||ytTent>4)return;ytTent++;setTimeout(function(){if(ytQuer&&!ytToca()){try{yt.playVideo()}catch(x){}}},350*ytTent)}
  document.addEventListener('visibilitychange',function(){ytTent=0;if(document.hidden&&ytQuer){setTimeout(function(){if(ytQuer&&!ytToca())retomarYT()},600)}});
  window.IPT_PAUSAR_PLAYER=function(){try{au.pause()}catch(x){}pausarYT()};
  function dica(){}
  // toca no YouTube na hora do toque (sem esperar nada antes)
  function ytPlay(){if(yt&&ytPronto){try{yt.playVideo()}catch(x){}return true}pendente=true;criarYT();toast('Carregando as músicas…');return false}
  function tocarYT(o){
    guardaPos();au.pause();modo=o.playlist?'musica':'video';atual=o.playlist?MUSICA:{chave:'yt:'+o.video,titulo:o.titulo,ref:o.sub||'',partes:[],capa:'https://i.ytimg.com/vi/'+o.video+'/hqdefault.jpg'};
    rotulos();desenharTela();
    if(!yt||!ytPronto){pendente=true;criarYT();if(o.video)toast('Carregando…');return}
    var chave=o.video?'v:'+o.video:'p:'+o.playlist;
    if(ytConteudo!==chave){ytConteudo=chave;try{if(o.video)yt.loadVideoById(o.video);else yt.loadPlaylist({list:o.playlist,listType:'playlist'})}catch(x){}}
    else{try{yt.playVideo()}catch(x){}}
  }
  function faixas(){return (cont('musicas').faixas||[]).filter(function(x){return x.v})}
  function tocarFaixa(i){
    var pl=playlist();if(!pl)return;telaCheia();guardaPos();au.pause();modo='musica';atual=MUSICA;rotulos();desenharTela();
    if(!yt||!ytPronto){pendente=i;criarYT();toast('Carregando…');return}
    var chave='p:'+pl;if(ytConteudo!==chave){ytConteudo=chave;yt.loadPlaylist({list:pl,index:i})}else yt.playVideoAt(i);
    setTimeout(desenharMusicas,400);
  }
  function faixaAtual(){if(modo!=='musica'||!yt||!ytPronto)return -1;return yt.getPlaylistIndex()}
  function linhaMus(f,i,at){var nm=(f.t||'').split(' · '),tit=nm[0],art=nm.slice(1).join(' · ');
    return '<button class="pt-l mu-f'+(i===at?' on':'')+'" data-i="'+i+'"><span class="mu-n">'+(i===at?'♪':(i+1))+'</span><span><b>'+e(tit)+'</b>'+(art?'<small>'+e(art)+'</small>':'')+'</span><span class="pl"><svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">'+(i===at&&ytToca()?PAUSE:PLAY)+'</svg></span></button>'}
  function desenharMusicas(){
    var fx=faixas(),at=faixaAtual();
    ['ptMus','ovMusLista'].forEach(function(id){var b=$(id);if(!b)return;
      b.innerHTML=fx.length?fx.map(function(f,i){return linhaMus(f,i,at)}).join(''):'<p class="ld-vazio">As músicas aparecem aqui quando forem cadastradas na engrenagem › Player e músicas.</p>';
      b.querySelectorAll('.mu-f').forEach(function(x){x.onclick=function(){var i=+x.dataset.i;if(i===faixaAtual()){tocar();setTimeout(desenharMusicas,300)}else tocarFaixa(i)}})});
  }
  window.IPT_MUSICAS_LISTA=desenharMusicas;
  function tocarMusicas(){var pl=playlist();if(!pl){toast('A playlist de músicas ainda não foi cadastrada.');return}telaCheia();tocarYT({playlist:pl})}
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
    if(modo!=='audio'){
      if(modo==='musica'&&!playlist()){toast('A playlist de músicas ainda não foi cadastrada.');return}
      if(!yt||!ytPronto){ytPlay();return}
      var on=ytToca();if(forcar===false||(on&&forcar!==true))yt.pauseVideo();else yt.playVideo();setTimeout(estado,300);return}
    if(!atual)return abrirTela();
    if(forcar===false||(forcar!==true&&!au.paused)){au.pause();guardaPos()}else{var p=au.play();if(p&&p.catch)p.catch(function(){})}
  }
  function proxima(){
    if(modo!=='audio'){if(yt&&ytPronto){try{yt.nextVideo()}catch(x){}}else ytPlay();return}
    if(!L.lista.length)return;var i=L.lista.indexOf(atual);tocarItem(L.lista[(i+1)%L.lista.length]);
  }
  function anterior(){if(modo!=='audio'){if(yt&&ytPronto)try{yt.previousVideo()}catch(x){}return}pular(-15)}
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
  css.textContent='#sh-tocando{top:0;bottom:0;height:100%;max-height:none!important;border-radius:0!important;z-index:95!important;padding-top:calc(env(safe-area-inset-top) + 8px)!important}#sh-tocando .alca,#sh-tocando > .sh-x{display:none}'+
    '#sh-tocando .pt-min{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 14px 0 8px;border-radius:999px;background:rgba(27,53,40,.07);color:var(--v3);font-weight:600;font-size:14px;margin:0 0 12px}#sh-tocando .pt-min svg{width:22px;height:22px}'+
    '#sh-tocando .pt-cap{position:relative;width:100%;aspect-ratio:16/9;border-radius:18px;background:var(--v3) url(assets/tulipa-branca.png) center/64px no-repeat;overflow:hidden}#sh-tocando .pt-cap.capa{background-size:cover}#sh-tocando .pt-cap iframe,#ptYT{position:absolute;inset:0;width:100%;height:100%;border:0}#ptYT[hidden]{display:none}'+
    '#sh-tocando .pt-cap.pulsa{box-shadow:0 0 0 4px var(--v1);animation:ptp 1.2s infinite}@keyframes ptp{50%{box-shadow:0 0 0 8px rgba(96,198,146,.35)}}#ptDica{background:var(--v1);color:var(--v3);font-weight:700;border-radius:12px;padding:10px 12px;margin-top:10px;text-align:center;font-size:14px}#ptDica[hidden]{display:none}'+
    '#sh-tocando .pt-t{font-family:var(--t-marca);font-size:22px;color:var(--v3);margin:14px 0 2px}#sh-tocando .pt-s{color:var(--t2);font-size:14px}'+
    '#sh-tocando input[type=range]{width:100%;accent-color:var(--v2);margin-top:14px}.pt-tm{display:flex;justify-content:space-between;font-size:12px;color:var(--t2)}'+
    '.pt-ctl{display:flex;align-items:center;justify-content:center;gap:18px;margin:12px 0 4px}.pt-ctl button{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;color:var(--v3);font-weight:700;font-size:15px;background:#E9E3D6}.pt-ctl #ptPP{width:72px;height:72px;background:var(--v2);color:#fff}.pt-ctl button[hidden]{display:none}'+
    '.pt-modo{display:grid;grid-template-columns:1fr 1fr;gap:4px;background:#E9E3D6;border-radius:14px;padding:4px;margin:14px 0 4px}.pt-modo button{min-height:42px;border-radius:10px;font-weight:600;color:var(--t2)}.pt-modo button.on{background:#fff;color:var(--v3)}'+
    '.pt-l{display:flex;gap:10px;align-items:center;width:100%;text-align:left;background:#fff;border-radius:14px;padding:8px 10px;margin-top:6px;box-shadow:var(--sombra)}.pt-l .cp{flex:0 0 52px;height:52px;border-radius:10px;background:var(--v3) url(assets/tulipa-branca.png) center/22px no-repeat}.pt-l .cp.img{background-size:cover}.pt-l b{display:block;color:var(--v3);font-size:14.5px}.pt-l small{color:var(--t2);font-size:12px}.pt-l .pl{margin-left:auto;width:36px;height:36px;border-radius:50%;background:var(--v2);color:#fff;display:grid;place-items:center;flex:none}.pt-l.on{outline:2px solid var(--v1)}'+
    '.ps-c{display:flex;gap:12px;align-items:center;width:100%;text-align:left;background:#fff;border-radius:16px;padding:8px;margin-top:8px;box-shadow:var(--sombra)}.ps-cp{flex:0 0 104px;aspect-ratio:16/9;border-radius:11px;background:var(--v3) url(assets/tulipa-branca.png) center/26px no-repeat}.ps-cp.img{background-size:cover;background-position:center}.ps-tx{flex:1;min-width:0}.ps-tx b{display:block;color:var(--v3);font-family:var(--t-marca);font-size:15.5px;line-height:1.2}.ps-tx small{display:block;color:var(--t2);font-size:12.5px}.ps-tx em{font-style:normal;font-size:12px;font-weight:600;color:var(--v2)}.ps-ir{width:18px;height:18px;color:var(--t2);flex:none}'+
    '.ps-volta{font-weight:600;color:var(--v2);font-size:14px;min-height:40px;padding:0 4px}.ps-topo{position:relative;aspect-ratio:16/7;border-radius:16px;background:var(--v3) url(assets/tulipa-branca.png) center/40px no-repeat;display:flex;align-items:flex-end;overflow:hidden;margin-bottom:4px}.ps-topo.img{background-size:cover;background-position:center}.ps-topo div{width:100%;padding:28px 14px 10px;background:linear-gradient(transparent,rgba(15,31,23,.85));color:#fff}.ps-topo b{display:block;font-family:var(--t-marca);font-size:18px}.ps-topo small{font-size:12.5px;opacity:.9}'+
    '.pt-l.mu-f{padding:10px 10px 10px 4px}.mu-n{flex:0 0 30px;text-align:center;font-weight:700;font-size:13px;color:var(--t2)}.pt-l.mu-f.on .mu-n{color:var(--v2);font-size:16px}'+
    '.ov-audio{margin:22px 0 18px}.ov-audio[hidden]{display:none}.ov-audio h3{font-family:var(--t-marca);color:var(--v3);font-size:17px;margin:0 0 6px;display:flex;justify-content:space-between;align-items:center}.ov-audio h3 button{font-size:13px;color:var(--v2);font-weight:600}';
  document.head.appendChild(css);
  var T=document.createElement('div');T.className='sheet';T.id='sh-tocando';T.setAttribute('role','dialog');T.setAttribute('aria-modal','true');
  T.innerHTML='<div class="alca"></div><button type="button" class="pt-min" onclick="fecharSheet()" aria-label="Minimizar o player"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>Minimizar</button><div class="pt-cap" id="ptCap"><div id="ptYT"></div></div>'+
    '<div class="pt-modo" id="ptModo"><button data-m="musica">Músicas</button><button data-m="preg">Pregações</button></div>'+
    '<h2 class="pt-t" id="ptT">Cante Conosco</h2><p class="pt-s" id="ptS"></p>'+
    '<div id="ptBarra"><input type="range" id="ptSeek" min="0" max="1000" value="0" aria-label="Posição"><div class="pt-tm"><span id="ptA">0:00</span><span id="ptD">0:00</span></div></div>'+
    '<div class="pt-ctl"><button id="ptMenos" aria-label="Anterior">−15</button><button id="ptPP" aria-label="Tocar ou pausar"></button><button id="ptMais" aria-label="Avançar">+30</button></div>'+
    '<div class="pt-ctl" style="margin-top:0"><button id="ptVel" aria-label="Velocidade" style="width:auto;padding:0 16px;border-radius:999px;height:40px">1x</button><button id="ptProx" aria-label="Próxima" style="width:auto;padding:0 16px;border-radius:999px;height:40px">Próxima ›</button></div>'+
    '<p class="ld-obs" id="ptNota" style="text-align:center"></p><div id="ptListaBox"><h3 class="ld-h">Séries de pregações</h3><div id="ptLista"><p class="ld-vazio">Carregando…</p></div></div><div id="ptMusBox"><h3 class="ld-h">Músicas</h3><div id="ptMus"></div></div>';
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
    $('ptS').textContent=mus?(faixas().length?'Músicas da IPT':'Playlist oficial da IPT no YouTube'):atual?sub()+(atual.partes&&atual.partes.length>1?' · parte '+(parte+1)+' de '+atual.partes.length:''):'As pregações em áudio aparecem aqui quando forem lançadas.';
    $('ptMenos').textContent=mus?'‹':'−15';$('ptMais').textContent=mus?'›':'+30';$('ptMenos').setAttribute('aria-label',mus?'Música anterior':'Voltar 15 segundos');$('ptMais').setAttribute('aria-label',mus?'Próxima música':'Avançar 30 segundos');
    $('ptProx').hidden=mus;$('ptVel').hidden=mus;
    $('ptNota').textContent=modo==='audio'?(atual?'Continua tocando com a tela bloqueada.':''):'O YouTube toca com o app aberto.';
    $('ptListaBox').hidden=mus;$('ptMusBox').hidden=!mus||!faixas().length;if(mus)desenharMusicas();if(!(mus||vid))dica(false);
    estado();tela();desenharLista();
  }
  /* ao dar play, abre a tela cheia do player (como no YouTube); "Minimizar" volta para a barrinha e a música continua */
  function telaCheia(){if(!T.classList.contains('on'))abrirTela();var mp=$('player');if(mp){mp.classList.remove('recolhido');var ab=$('plAba');if(ab)ab.classList.remove('on')}}
  window.IPT_TELA_PLAYER=telaCheia;
  function abrirTela(){if(window.abrirSheet&&!T.classList.contains('on'))abrirSheet('sh-tocando');if(!L.pronta)carregarLista();criarYT();desenharTela()}
  window.abrirTocando=abrirTela;
  function linha(x){return '<button class="pt-l'+(atual&&atual.chave===x.chave?' on':'')+'" data-k="'+e(x.chave)+'"><span class="cp'+(x.capa?' img" style="background-image:url(\''+e(x.capa)+'\')':'')+'"></span><span><b>'+e(x.titulo)+'</b><small>'+[x.ref,x.data?x.data.split('-').reverse().join('/'):'',x.dur?tempo(x.dur):''].filter(Boolean).join(' · ')+'</small></span><span class="pl"><svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">'+PLAY+'</svg></span></button>'}
  function liga(box,detalhe){box.querySelectorAll('.pt-l').forEach(function(b){var it=function(){return L.lista.filter(function(x){return x.chave===b.dataset.k})[0]};
    b.onclick=function(){var x=it();if(!x)return;if(detalhe&&window.IPT_ABRIR_AUDIO)IPT_ABRIR_AUDIO(x);else tocarItem(x)};
    var pl=b.querySelector('.pl');if(pl)pl.onclick=function(ev){ev.stopPropagation();var x=it();if(x)tocarItem(x)}})}
  function desenharLista(){
    var b=$('ptLista');if(b){if(!b.dataset.pasta&&atual&&atual.chave&&modo==='audio'&&!b.dataset.vista){b.dataset.vista=1;b.dataset.pasta=serieDe(atual)}pastas(b)}
    var o=$('ovAudio');if(o){o.hidden=false;pastas(o.querySelector('.lst'),true)}
  }
  window.IPT_PLAYER_LISTA=desenharLista;

  // ---------- Ouvir ----------
  var ovp=$('ov-preg');
  if(ovp){var d=document.createElement('div');d.className='ov-audio';d.id='ovAudio';d.innerHTML='<h3>Pregações em áudio</h3><div class="lst"></div><div class="ov-links" style="margin-top:10px"><a href="https://www.youtube.com/@iptabuleiro/videos" target="_blank" rel="noopener">Todas no YouTube</a><a href="https://open.spotify.com/show/6n1wiaO74DfVJO179QvVqh" target="_blank" rel="noopener">Ouvir no Spotify</a></div>';var ds=ovp.querySelector('.mu-dest');ovp.insertBefore(d,ds?ds.nextSibling:ovp.firstChild);var os=ovp.querySelector('.ov-serie');if(os)os.hidden=true}
  var ovm=$('ov-mus');if(ovm){var dm=document.createElement('div');dm.className='ov-audio';dm.innerHTML='<h3>Músicas da IPT</h3><div id="ovMusLista"></div>';var sem=ovm.querySelector('.ov-semana');ovm.insertBefore(dm,sem?sem.nextSibling:ovm.firstChild);desenharMusicas()}
  var col=document.querySelector('#ov-mus .mu-lista button.mu-item');if(col)col.style.display='none';
  document.querySelectorAll('#ov-mus [onclick]').forEach(function(b){var oc=b.getAttribute('onclick')||'';if(/tocar\(\)/.test(oc)){b.removeAttribute('onclick');b.onclick=function(){tocarMusicas()}}});
  // cria o player das músicas logo que o app abre (e de novo se a playlist chegar depois)
  setTimeout(criarYT,600);var tc=0,tt=setInterval(function(){tc++;if(yt||tc>20){clearInterval(tt);return}criarYT()},1500);

  // começa nas músicas
  rotulos();estado();window.tocando=false;
  setTimeout(carregarLista,1500);
  function reg(){if(!window.IPT_LINK)return;IPT_LINK.registrar('ouvindo',function(){abrirTela()});
    IPT_LINK.registrar('audio',function(p){var k=decodeURIComponent(p.join('/'));var go=function(){var x=L.lista.filter(function(i){return i.chave===k})[0];if(!x){toast('Pregação não encontrada');return}if(window.IPT_ABRIR_AUDIO)IPT_ABRIR_AUDIO(x)};if(L.pronta)go();else carregarLista().then(go)})}
  if(window.IPT_LINK)reg();else document.addEventListener('DOMContentLoaded',reg);
})();
