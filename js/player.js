/* Player de verdade.
   · Pregações em áudio: as lançadas pelo app (tabela pregacoes) e os episódios do podcast no Spotify (pelo RSS).
     Toca com a tela bloqueada, com controles na tela de bloqueio, velocidade e "continuar de onde parou".
   · Músicas: playlist do YouTube (só toca com o app aberto, como o YouTube exige).
   · Pregação que só existe no YouTube toca no vídeo, dentro do app. */
(function(){
  var sb=window.IPT_DB,CFG=window.IPT_CFG||{};
  var $=function(id){return document.getElementById(id)};
  function e(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function norm(t){return String(t||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim()}
  function tempo(s){s=Math.max(0,Math.floor(s||0));var h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+':'+('0'+m).slice(-2):m)+':'+('0'+x).slice(-2)}
  function cont(k){return (window.IPT_CONTEUDO||{})[k]||{}}
  var PLAY='<path d="M8 5.5v13a1 1 0 0 0 1.5.9l10.4-6.5a1 1 0 0 0 0-1.8L9.5 4.6A1 1 0 0 0 8 5.5z"/>',PAUSE='<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>';

  // ---------- estado ----------
  var au=new Audio();au.preload='none';
  var L={lista:[],pronta:false},atual=null,parte=0,modo='audio',yt=null,ytPronto=false,ytFila=null,vel=1;
  window.IPT_PLAYER={get lista(){return L.lista},tocarItem:tocarItem,carregar:carregarLista,abrir:abrirTela};

  // ---------- lista de pregações em áudio ----------
  function carregarLista(){
    var a=sb?sb.from('pregacoes').select('*').order('data',{ascending:false}).limit(300).then(function(r){return (r.data||[]).map(function(p){
      return {chave:'app:'+p.id,id:p.id,titulo:p.titulo,ref:p.referencia||'',serie:p.serie||'',pregador:p.pregador||'',data:p.data,dur:p.duracao||0,partes:(p.partes||[]).map(function(c){return sb.storage.from('pregacoes').getPublicUrl(c).data.publicUrl}),yt:p.youtube||null,fonte:'app'}})}).catch(function(){return []}):Promise.resolve([]);
    var rss=cont('podcast').rss;
    var b=rss&&CFG.url?fetch(CFG.url+'/functions/v1/podcast?url='+encodeURIComponent(rss),{headers:{apikey:CFG.anon,Authorization:'Bearer '+CFG.anon}}).then(function(r){return r.ok?r.json():{itens:[]}}).then(function(j){return (j.itens||[]).map(function(x){
      return {chave:'pod:'+x.guid,titulo:x.titulo,ref:'',serie:'',pregador:'',data:(x.data||'').slice(0,10),dur:x.duracao||0,partes:[x.audio],fonte:'spotify',desc:x.descricao||''}})}).catch(function(){return []}):Promise.resolve([]);
    return Promise.all([a,b]).then(function(r){
      var vistos={},l=[];r[0].concat(r[1]).forEach(function(x){var k=norm(x.titulo);if(!k||vistos[k]||!x.partes.length)return;vistos[k]=1;l.push(x)});
      l.sort(function(x,y){return (y.data||'')<(x.data||'')?-1:1});L.lista=l;L.pronta=true;desenharLista();return l});
  }
  // acha o áudio de uma mensagem da série do YouTube (pelo título)
  function audioDe(titulo){var t=norm(titulo);if(!t)return null;return L.lista.filter(function(x){var n=norm(x.titulo);return n===t||n.indexOf(t)>=0||t.indexOf(n)>=0})[0]||null}
  window.IPT_AUDIO_DE=audioDe;

  // ---------- tocar áudio ----------
  function guardaPos(){if(atual&&modo==='audio'&&au.currentTime>20){try{localStorage.setItem('ipt_pos_'+atual.chave,JSON.stringify([parte,Math.floor(au.currentTime)]))}catch(x){}}}
  function posGuardada(it){try{return JSON.parse(localStorage.getItem('ipt_pos_'+it.chave)||'null')}catch(x){return null}}
  function tocarItem(it,naoTocar){
    pararYT();guardaPos();modo='audio';atual=it;parte=0;var pg=posGuardada(it),ini=0;if(pg){parte=pg[0]||0;ini=pg[1]||0}
    au.src=it.partes[parte];au.playbackRate=vel;au.defaultPlaybackRate=vel;
    if(ini)au.addEventListener('loadedmetadata',function f(){au.removeEventListener('loadedmetadata',f);if(ini<au.duration-30)au.currentTime=ini},{once:true});
    rotulos();sessao();if(!naoTocar){var p=au.play();if(p&&p.catch)p.catch(function(){})}
    if(window.abrirPlayer)abrirPlayer();desenharTela();
    if(window.IPT_METRICA)IPT_METRICA('clique','ouvir pregação',{pregacao:it.titulo});
  }
  au.addEventListener('ended',function(){if(!atual)return;if(parte<atual.partes.length-1){parte++;au.src=atual.partes[parte];au.playbackRate=vel;au.play()}else{try{localStorage.removeItem('ipt_pos_'+atual.chave)}catch(x){}estado()}});
  ['play','pause','playing','waiting'].forEach(function(ev){au.addEventListener(ev,estado)});
  au.addEventListener('timeupdate',function(){var p=au.duration?au.currentTime/au.duration*100:0;var b=$('prog');if(b)b.style.width=p+'%';tela();if(Math.floor(au.currentTime)%15===0)guardaPos()});
  au.addEventListener('error',function(){if(au.src)toast('Não conseguimos tocar este áudio agora.')});

  function tocando(){return modo==='audio'?!au.paused:(yt&&ytPronto&&yt.getPlayerState&&yt.getPlayerState()===1)}
  function estado(){var t=tocando();window.tocando=t;var i=$('ppIcon');if(i)i.innerHTML=t?PAUSE:PLAY;var pl=$('player');if(pl)pl.classList.toggle('tocando',t);var ab=$('plAba');if(ab)ab.classList.toggle('tocando',t);
    var s=$('faixaSub');if(s&&atual)s.textContent=sub()+(t?'':' · pausado');var tp=$('ptPP');if(tp)tp.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor" width="30" height="30">'+(t?PAUSE:PLAY)+'</svg>';
    if('mediaSession' in navigator)navigator.mediaSession.playbackState=t?'playing':'paused'}
  function sub(){if(!atual)return '';if(modo==='musica')return 'Playlist da IPT';return [atual.ref,atual.pregador].filter(Boolean).join(' · ')||(atual.fonte==='spotify'?'Podcast da IPT':'Pregação')}
  function rotulos(){var f=$('faixa');if(f)f.textContent=atual?atual.titulo:'Pregações da IPT';var s=$('faixaSub');if(s)s.textContent=sub()}
  function sessao(){
    if(!('mediaSession' in navigator)||!atual)return;
    try{navigator.mediaSession.metadata=new MediaMetadata({title:atual.titulo,artist:sub()||'IPT',album:'Igreja Presbiteriana do Tabuleiro',artwork:[{src:'assets/icon-512.png',sizes:'512x512',type:'image/png'}]})}catch(x){}
    var ms=navigator.mediaSession,h=function(a,f){try{ms.setActionHandler(a,f)}catch(x){}};
    h('play',function(){tocar(true)});h('pause',function(){tocar(false)});
    h('seekbackward',function(){pular(-15)});h('seekforward',function(){pular(30)});
    h('seekto',function(d){if(modo==='audio'&&d.seekTime!=null)au.currentTime=d.seekTime});
    h('nexttrack',function(){proxima()});h('previoustrack',function(){pular(-15)});
  }
  function pular(s){if(modo==='audio'){au.currentTime=Math.max(0,Math.min((au.duration||1e9)-1,au.currentTime+s))}else if(yt&&ytPronto)yt.seekTo(Math.max(0,yt.getCurrentTime()+s),true)}

  // ---------- botões do mini player (substituem os de demonstração) ----------
  function tocar(forcar){
    if(modo!=='audio'){if(!yt||!ytPronto)return;var on=yt.getPlayerState()===1;if(forcar===true||(!on&&forcar!==false))yt.playVideo();else yt.pauseVideo();setTimeout(estado,300);return}
    if(!atual){if(!L.pronta){toast('Carregando as pregações…');carregarLista().then(function(l){if(l.length)tocarItem(l[0]);else abrirTela()});return}if(L.lista.length)return tocarItem(L.lista[0]);return abrirTela()}
    if(forcar===false||(forcar!==true&&!au.paused)){au.pause();guardaPos()}else{var p=au.play();if(p&&p.catch)p.catch(function(){})}
  }
  function proxima(){
    if(modo!=='audio'){if(yt&&ytPronto&&yt.nextVideo)yt.nextVideo();return}
    if(!L.lista.length)return;var i=atual?L.lista.indexOf(atual):-1;tocarItem(L.lista[(i+1)%L.lista.length]);
  }
  window.tocar=function(){tocar()};window.proxima=proxima;
  var vels=[1,1.25,1.5,2],vi=0;
  window.mudarVel=function(){vi=(vi+1)%vels.length;vel=vels[vi];au.playbackRate=vel;au.defaultPlaybackRate=vel;if(yt&&ytPronto&&yt.setPlaybackRate)yt.setPlaybackRate(vel);
    var t=(vel+'').replace('.',',')+'x',b=$('plVel');if(b){b.textContent=t;b.classList.toggle('mais',vel!==1);b.setAttribute('aria-label','Velocidade: '+t)}var c=$('ptVel');if(c)c.textContent=t};
  // tocar no título abre a tela "Tocando agora"
  var txt=document.querySelector('#player .txt');if(txt){txt.style.cursor='pointer';txt.addEventListener('click',abrirTela)}
  var pb=document.querySelector('#player .prog');if(pb)pb.addEventListener('click',function(ev){ev.stopPropagation();if(modo==='audio'&&au.duration){var r=pb.getBoundingClientRect();au.currentTime=(ev.clientX-r.left)/r.width*au.duration}});

  // ---------- "Ouvir no player" da mensagem aberta ----------
  window.ouvirNoPlayer=function(){
    var m=window.msgAt,item=window.IPT_MSG_AUDIO;
    if(item){fecharSheet();return tocarItem(item)}
    if(!m)return;
    var go=function(){var a=audioDe(m[1]);fecharSheet();if(a)tocarItem(a);else tocarYT({video:m[4],titulo:m[1],sub:'Mensagem '+m[0]+' · '+m[2]})};
    if(!L.pronta)carregarLista().then(go);else go();
  };

  // ---------- YouTube (músicas e mensagens só em vídeo) ----------
  var ytApi=null;
  function api(){if(!ytApi)ytApi=new Promise(function(ok){if(window.YT&&YT.Player)return ok();window.onYouTubeIframeAPIReady=ok;var s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';document.head.appendChild(s)});return ytApi}
  function idPlaylist(u){var m=/[?&]list=([\w-]+)/.exec(u||'');return m?m[1]:(/^PL[\w-]+$/.test(u||'')?u:null)}
  function tocarYT(o){
    guardaPos();au.pause();modo=o.playlist?'musica':'video';atual={chave:'yt',titulo:o.titulo,ref:o.sub||'',pregador:'',partes:[]};ytPronto=false;rotulos();abrirTela();
    api().then(function(){
      var box=$('ptYT');box.innerHTML='<div id="ptYTi"></div>';box.hidden=false;
      var pv={autoplay:1,playsinline:1,rel:0,modestbranding:1};if(o.playlist){pv.listType='playlist';pv.list=o.playlist}
      yt=new YT.Player('ptYTi',{width:'100%',height:'100%',videoId:o.video||undefined,playerVars:pv,events:{onReady:function(){ytPronto=true;try{yt.setPlaybackRate(vel)}catch(x){}yt.playVideo();estado();setTimeout(function(){if(yt&&yt.getPlayerState&&yt.getPlayerState()!==1){$('ptNota').innerHTML='<b>Toque no vídeo acima para começar.</b> No iPhone, o YouTube só começa a tocar com um toque direto no vídeo.'}},1800)},onStateChange:function(ev){estado();if(o.playlist&&ev.data===1){try{var d=yt.getVideoData();var f=$('faixa');if(f&&d&&d.title)f.textContent=d.title;var t=$('ptT');if(t&&d)t.textContent=d.title}catch(x){}}}}});
    }).catch(function(){toast('Não conseguimos abrir o YouTube agora.')});
  }
  function pararYT(){if(yt){try{yt.stopVideo();yt.destroy()}catch(x){}yt=null;ytPronto=false}var b=$('ptYT');if(b){b.innerHTML='';b.hidden=true}}
  window.tocarMusicas=function(){var pl=idPlaylist(cont('musicas').playlist);if(!pl){toast('A playlist de músicas ainda não foi cadastrada (engrenagem › Player e músicas).');return}tocarYT({playlist:pl,titulo:'Playlist da IPT',sub:'Músicas'})};

  // ---------- tela "Tocando agora" ----------
  var css=document.createElement('style');
  css.textContent='#sh-tocando .pt-cap{width:100%;aspect-ratio:16/9;border-radius:18px;background:var(--v3) url(assets/tulipa-branca.png) center/64px no-repeat;overflow:hidden}#sh-tocando .pt-cap iframe{width:100%;height:100%;border:0}#ptYT[hidden]{display:none}'+
    '#sh-tocando .pt-t{font-family:var(--t-marca);font-size:22px;color:var(--v3);margin:14px 0 2px}#sh-tocando .pt-s{color:var(--t2);font-size:14px}'+
    '#sh-tocando input[type=range]{width:100%;accent-color:var(--v2);margin-top:14px}.pt-tm{display:flex;justify-content:space-between;font-size:12px;color:var(--t2)}'+
    '.pt-ctl{display:flex;align-items:center;justify-content:center;gap:18px;margin:12px 0 4px}.pt-ctl button{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;color:var(--v3);font-weight:700;font-size:13px;background:var(--papel)}.pt-ctl #ptPP{width:72px;height:72px;background:var(--v2);color:#fff}'+
    '.pt-l{display:flex;gap:10px;align-items:center;width:100%;text-align:left;background:#fff;border-radius:14px;padding:10px 12px;margin-top:6px;box-shadow:var(--sombra)}.pt-l b{display:block;color:var(--v3);font-size:14.5px}.pt-l small{color:var(--t2);font-size:12px}.pt-l .pl{margin-left:auto;width:36px;height:36px;border-radius:50%;background:var(--v2);color:#fff;display:grid;place-items:center;flex:none}.pt-l.on{outline:2px solid var(--v1)}'+
    '.ov-audio{margin:0 0 18px}.ov-audio h3{font-family:var(--t-marca);color:var(--v3);font-size:17px;margin:0 0 6px;display:flex;justify-content:space-between;align-items:center}.ov-audio h3 button{font-size:13px;color:var(--v2);font-weight:600}';
  document.head.appendChild(css);
  var T=document.createElement('div');T.className='sheet';T.id='sh-tocando';T.setAttribute('role','dialog');T.setAttribute('aria-modal','true');
  T.innerHTML='<div class="alca"></div><div class="pt-cap"><div id="ptYT" hidden style="width:100%;height:100%"></div></div><h2 class="pt-t" id="ptT">Pregações da IPT</h2><p class="pt-s" id="ptS"></p>'+
    '<div id="ptBarra"><input type="range" id="ptSeek" min="0" max="1000" value="0" aria-label="Posição"><div class="pt-tm"><span id="ptA">0:00</span><span id="ptD">0:00</span></div></div>'+
    '<div class="pt-ctl"><button id="ptMenos" aria-label="Voltar 15 segundos">−15</button><button id="ptPP" aria-label="Tocar ou pausar"></button><button id="ptMais" aria-label="Avançar 30 segundos">+30</button></div>'+
    '<div class="pt-ctl" style="margin-top:0"><button id="ptVel" aria-label="Velocidade" style="width:auto;padding:0 16px;border-radius:999px;height:40px">1x</button><button id="ptProx" aria-label="Próxima" style="width:auto;padding:0 16px;border-radius:999px;height:40px">Próxima ›</button></div>'+
    '<p class="ld-obs" id="ptNota" style="text-align:center"></p><h3 class="ld-h">Pregações em áudio</h3><div id="ptLista"><p class="ld-vazio">Carregando…</p></div>';
  document.body.appendChild(T);
  $('ptPP').onclick=function(){tocar()};$('ptMenos').onclick=function(){pular(-15)};$('ptMais').onclick=function(){pular(30)};$('ptVel').onclick=function(){mudarVel()};$('ptProx').onclick=proxima;
  var arrastando=false;$('ptSeek').addEventListener('input',function(){arrastando=true;if(au.duration)$('ptA').textContent=tempo(this.value/1000*au.duration)});
  $('ptSeek').addEventListener('change',function(){if(modo==='audio'&&au.duration)au.currentTime=this.value/1000*au.duration;arrastando=false});
  function tela(){if(modo!=='audio'||!T.classList.contains('on'))return;if(!arrastando&&au.duration){$('ptSeek').value=Math.round(au.currentTime/au.duration*1000);$('ptA').textContent=tempo(au.currentTime);$('ptD').textContent=tempo(au.duration)}}
  function desenharTela(){
    $('ptT').textContent=atual?atual.titulo:'Pregações da IPT';$('ptS').textContent=atual?sub()+(atual.partes&&atual.partes.length>1?' · parte '+(parte+1)+' de '+atual.partes.length:''):'Escolha uma mensagem para ouvir.';
    $('ptBarra').hidden=modo!=='audio';$('ptMenos').hidden=$('ptMais').hidden=false;
    $('ptNota').textContent=modo==='audio'?'Continua tocando com a tela bloqueada.':'Vídeos do YouTube tocam só com o app aberto.';
    if(modo==='audio'){var b=$('ptYT');if(b)b.hidden=true}
    estado();tela();desenharLista();
  }
  function abrirTela(){if(window.abrirSheet)abrirSheet('sh-tocando');if(!L.pronta)carregarLista();desenharTela()}
  window.abrirTocando=abrirTela;
  function linha(x,cls){return '<button class="pt-l'+(atual&&atual.chave===x.chave?' on':'')+' '+cls+'" data-k="'+e(x.chave)+'"><span><b>'+e(x.titulo)+'</b><small>'+[x.ref,x.data?x.data.split('-').reverse().join('/'):'',x.dur?tempo(x.dur):''].filter(Boolean).join(' · ')+'</small></span><span class="pl"><svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">'+PLAY+'</svg></span></button>'}
  function liga(box,detalhe){box.querySelectorAll('.pt-l').forEach(function(b){var it=function(){return L.lista.filter(function(x){return x.chave===b.dataset.k})[0]};
    b.onclick=function(){var x=it();if(!x)return;if(detalhe&&window.IPT_ABRIR_AUDIO)IPT_ABRIR_AUDIO(x);else tocarItem(x)};
    var pl=b.querySelector('.pl');if(pl)pl.onclick=function(ev){ev.stopPropagation();var x=it();if(x)tocarItem(x)}})}
  function desenharLista(){
    var b=$('ptLista');if(b){b.innerHTML=L.lista.length?L.lista.slice(0,40).map(function(x){return linha(x,'')}).join(''):(L.pronta?'<p class="ld-vazio">Nenhuma pregação em áudio ainda.</p>':'<p class="ld-vazio">Carregando…</p>');liga(b)}
    var o=$('ovAudio');if(o){var l=o.querySelector('.lst');l.innerHTML=L.lista.length?L.lista.slice(0,5).map(function(x){return linha(x,'')}).join(''):'<p class="ld-vazio">'+(L.pronta?'As pregações em áudio aparecem aqui.':'Carregando…')+'</p>';liga(l,true)}
  }

  // ---------- seção "Ouça agora" em Ouvir › Pregações ----------
  var ovp=$('ov-preg');
  if(ovp){var d=document.createElement('div');d.className='ov-audio';d.id='ovAudio';d.innerHTML='<h3>Ouça agora <button type="button" id="ovTodas">Ver todas</button></h3><div class="lst"></div>';ovp.insertBefore(d,ovp.firstChild);$('ovTodas').onclick=abrirTela}
  // botões de música da aba Músicas
  document.querySelectorAll('#ov-mus [onclick]').forEach(function(b){var oc=b.getAttribute('onclick')||'';if(/tocar\(\)/.test(oc)){b.removeAttribute('onclick');b.onclick=function(){window.tocarMusicas()}}});

  // carrega o YouTube antes, para o toque já tocar
  var vo=$('v-ouvir');if(vo)new MutationObserver(function(){if(!vo.hidden&&(window.IPT_CONTEUDO||{}).musicas)api()}).observe(vo,{attributes:true,attributeFilter:['hidden']});

  // rótulo inicial do mini player
  var f0=$('faixa');if(f0)f0.textContent='Pregações da IPT';var s0=$('faixaSub');if(s0)s0.textContent='Toque no play para ouvir a mais recente';
  window.tocando=false;
  setTimeout(carregarLista,1200);
  function reg(){if(!window.IPT_LINK)return;IPT_LINK.registrar('ouvindo',function(){abrirTela()});
    IPT_LINK.registrar('audio',function(p){var k=decodeURIComponent(p.join('/'));var go=function(){var x=L.lista.filter(function(i){return i.chave===k})[0];if(!x){toast('Pregação não encontrada');return}if(window.IPT_ABRIR_AUDIO)IPT_ABRIR_AUDIO(x)};if(L.pronta)go();else carregarLista().then(go)})}
  if(window.IPT_LINK)reg();else document.addEventListener('DOMContentLoaded',reg);
})();
