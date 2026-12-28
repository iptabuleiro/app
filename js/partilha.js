/* Compartilhar com imagem: cada coisa compartilhada ganha uma arte (versículo, reforma, história, reflexão…)
   com o nome da igreja e o link do app. Abre uma janela com a imagem, o link clicável e os botões. */
(function(){
  var APP='https://iptabuleiro.github.io/app/';
  var W=1080,H=1920; // formato de stories (9:16)
  var ROT=300,ROTF=860,BASE=1290,LINHA=1350; // abaixo de 1460 fica livre para o adesivo de link do Instagram
  function $(id){return document.getElementById(id)}
  function img(src){return new Promise(function(ok){if(!src){ok(null);return}var i=new Image();i.crossOrigin='anonymous';i.onload=function(){ok(i)};i.onerror=function(){ok(null)};i.src=src})}
  function linhas(ctx,txt,max){var ps=String(txt||'').split(/\s+/),l=[],a='';ps.forEach(function(p){var t=a?a+' '+p:p;if(ctx.measureText(t).width>max&&a){l.push(a);a=p}else a=t});if(a)l.push(a);return l}
  function caber(ctx,txt,fonte,max,altMax,ini,min,lh){for(var s=ini;s>=min;s-=2){ctx.font=fonte(s);var l=linhas(ctx,txt,max);if(l.length*s*lh<=altMax)return {s:s,l:l}}ctx.font=fonte(min);return {s:min,l:linhas(ctx,txt,max)}}
  function capa(ctx,im){var r=Math.max(W/im.width,H/im.height),w=im.width*r,h=im.height*r;ctx.drawImage(im,(W-w)/2,(H-h)/2,w,h)}
  function espaco(ctx,txt,x,y,esp){for(var i=0;i<txt.length;i++){ctx.fillText(txt[i],x,y);x+=ctx.measureText(txt[i]).width+esp}return x}

  function fontes(){if(!document.fonts||!document.fonts.load)return Promise.resolve();
    return Promise.all(['300 40px Ubuntu','500 40px Ubuntu','700 40px Ubuntu','italic 400 40px Lora','400 30px Inter'].map(function(f){return document.fonts.load(f).catch(function(){})})).catch(function(){})}

  /* fundos que a pessoa pode escolher na hora de compartilhar */
  var FUNDOS=[
    // artes de temporada (calendário da IPB): só aparecem na época, e primeiro
    {k:'natal-estrela',n:'Estrela de Belém',img:'assets/fundos/natal-estrela.jpg',pais:1,temp:'natal'},{k:'natal-manjedoura',n:'Manjedoura',img:'assets/fundos/natal-manjedoura.jpg',pais:1,temp:'natal'},
    {k:'natal-pastores',n:'Pastores',img:'assets/fundos/natal-pastores.jpg',pais:1,temp:'natal'},{k:'natal-luz',n:'Luz',img:'assets/fundos/natal-luz.jpg',pais:1,temp:'natal'},
    {k:'anonovo-aurora',n:'Aurora',img:'assets/fundos/anonovo-aurora.jpg',pais:1,temp:'anonovo'},{k:'anonovo-caminho',n:'Caminho',img:'assets/fundos/anonovo-caminho.jpg',pais:1,temp:'anonovo'},
    {k:'pascoa-tumulo',n:'Túmulo vazio',img:'assets/fundos/pascoa-tumulo.jpg',pais:1,temp:'pascoa'},{k:'pascoa-cruz',n:'Cruz vazia',img:'assets/fundos/pascoa-cruz.jpg',pais:1,temp:'pascoa'},
    {k:'oracao-madrugada',n:'Madrugada',img:'assets/fundos/oracao-madrugada.jpg',pais:1,temp:'oracao'},{k:'oracao-monte',n:'Monte',img:'assets/fundos/oracao-monte.jpg',pais:1,temp:'oracao'},
    {k:'familia-casa',n:'Lar',img:'assets/fundos/familia-casa.jpg',pais:1,temp:'familia'},{k:'familia-arvore',n:'Árvore',img:'assets/fundos/familia-arvore.jpg',pais:1,temp:'familia'},
    {k:'missoes-mundo',n:'Nações',img:'assets/fundos/missoes-mundo.jpg',pais:1,temp:'missoes'},{k:'missoes-barco',n:'Barco',img:'assets/fundos/missoes-barco.jpg',pais:1,temp:'missoes'},
    {k:'reforma-biblia',n:'Bíblia aberta',img:'assets/fundos/reforma-biblia.jpg',pais:1,temp:'reforma'},{k:'reforma-porta',n:'A porta',img:'assets/fundos/reforma-porta.jpg',pais:1,temp:'reforma'},
    {k:'verde',n:'Verde'},{k:'floresta',n:'Floresta'},{k:'salvia',n:'Sálvia'},{k:'terracota',n:'Terracota'},
    {k:'papel',n:'Papel',claro:1},{k:'broto',n:'Broto',claro:1},
    {k:'montanhas',n:'Montanhas',img:'assets/fundos/montanhas.jpg',pais:1},{k:'mar',n:'Mar',img:'assets/fundos/mar.jpg',pais:1},{k:'trigo',n:'Trigo',img:'assets/fundos/trigo.jpg',pais:1},
    {k:'lago',n:'Lago',img:'assets/fundos/lago.jpg',pais:1},{k:'estrelas',n:'Estrelas',img:'assets/fundos/estrelas.jpg',pais:1},{k:'floresta2',n:'Floresta',img:'assets/fundos/floresta.jpg',pais:1},
    {k:'biblia',n:'Bíblia',img:'assets/hero-crer.jpg'},{k:'espaco',n:'Nosso espaço',img:'assets/projeto/op1-frente.jpg'}];
  function fundosAgora(){var t=window.IPT_TEMPORADA?IPT_TEMPORADA.atual():'';return FUNDOS.filter(function(f){return !f.temp||f.temp===t})}
  function fundoDe(k){for(var i=0;i<FUNDOS.length;i++)if(FUNDOS[i].k===k)return FUNDOS[i];return null}
  function grad(ctx,a,b){var g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,a);g.addColorStop(1,b);ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
  function brilho(ctx,x,y,r,c){var rg=ctx.createRadialGradient(x,y,10,x,y,r);rg.addColorStop(0,c);rg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=rg;ctx.fillRect(0,0,W,H)}
  function folha(ctx,x,y,w,h,ang,c){ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(0,-h/2);ctx.bezierCurveTo(w/2,-h/4,w/2,h/4,0,h/2);ctx.bezierCurveTo(-w/2,h/4,-w/2,-h/4,0,-h/2);ctx.fill();ctx.restore()}
  function pontos(ctx,c,n){var sd=7;function rnd(){sd=(sd*9301+49297)%233280;return sd/233280}ctx.fillStyle=c;for(var i=0;i<n;i++){ctx.beginPath();ctx.arc(rnd()*W,rnd()*H,1+rnd()*2.2,0,6.29);ctx.fill()}}
  function desenhaFundo(ctx,k,foto,layFoto,tul,pais){
    if(k==='foto'&&foto){capa(ctx,foto);
      if(layFoto){var g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(15,31,23,.15)');g.addColorStop(.35,'rgba(15,31,23,.45)');g.addColorStop(.5,'rgba(15,31,23,.82)');g.addColorStop(1,'rgba(15,31,23,.96)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
      else if(pais){var gp=ctx.createLinearGradient(0,0,0,H);gp.addColorStop(0,'rgba(10,18,14,.28)');gp.addColorStop(.45,'rgba(10,18,14,.55)');gp.addColorStop(1,'rgba(10,18,14,.62)');ctx.fillStyle=gp;ctx.fillRect(0,0,W,H)}
      else{ctx.fillStyle='rgba(15,31,23,.74)';ctx.fillRect(0,0,W,H)}return}
    if(k==='papel'){ctx.fillStyle='#F4EFE6';ctx.fillRect(0,0,W,H);pontos(ctx,'rgba(120,100,70,.07)',900);
      folha(ctx,W-60,120,260,520,.7,'rgba(96,198,146,.16)');folha(ctx,40,H-380,220,440,-.5,'rgba(44,133,99,.10)');return}
    if(k==='broto'){grad(ctx,'#EEF8F2','#CFEBDC');
      folha(ctx,W-40,H*.62,300,600,.5,'rgba(44,133,99,.10)');pontos(ctx,'rgba(44,133,99,.10)',260);return}
    if(k==='floresta'){ctx.fillStyle='#1B3528';ctx.fillRect(0,0,W,H);
      if(tul){ctx.globalAlpha=.07;var tw=1100,th=tul.height*tw/tul.width;ctx.drawImage(tul,W-tw*.62,H*.12,tw,th);ctx.globalAlpha=1}
      brilho(ctx,W*.1,H*.05,W*.7,'rgba(96,198,146,.16)');return}
    if(k==='salvia'){grad(ctx,'#86A291','#5D7A69');brilho(ctx,W*.85,H*.1,W*.8,'rgba(255,255,255,.16)');
      folha(ctx,-30,H*.55,280,560,.4,'rgba(255,255,255,.07)');folha(ctx,W+20,160,240,480,-.6,'rgba(255,255,255,.06)');return}
    if(k==='terracota'){grad(ctx,'#B5653F','#7E3F24');brilho(ctx,W*.8,H*.08,W*.8,'rgba(255,220,190,.18)');pontos(ctx,'rgba(255,255,255,.05)',300);return}
    // verde (padrão)
    grad(ctx,'#1B3528','#2C8563');brilho(ctx,W*.85,H*.1,W*.8,'rgba(96,198,146,.28)')}

  /* o: {tipo:'versiculo'|'foto'|'papel'|'verde'|'pix', rotulo, texto, ref, sub, foto, fundo} */
  function gerar(o){
    var cv=document.createElement('canvas');cv.width=W;cv.height=H;var ctx=cv.getContext('2d');
    o=Object.assign({},o);
    var fk=o.fundo||(o.tipo==='foto'&&o.foto?'foto':o.tipo==='papel'?'papel':'verde');
    var fd=fundoDe(fk);
    var fotoSrc=fk==='foto'?o.foto:(fd&&fd.img)||null;
    // a foto própria só fica com o leiaute de foto se o fundo escolhido for ela
    if(o.tipo==='foto'&&fk!=='foto')o.tipo='verde';
    if(o.tipo==='papel'&&!(fd&&fd.claro))o.tipo='versiculo';
    if(o.tipo==='versiculo'&&fd&&fd.claro)o.tipo='papel';
    var claro=!!(fd&&fd.claro);
    return Promise.all([fontes(),img(fotoSrc),img('assets/marca/'+(claro?'logo-verde2-reduzido':'logo-branco-reduzido')+'.png'),img(o.qr),fk==='floresta'?img('assets/tulipa-branca.png'):null]).then(function(r){
      var foto=r[1],logo=r[2],qrI=r[3];
      desenhaFundo(ctx,foto?'foto':fk,foto,o.tipo==='foto',r[4],!!(fd&&fd.pais));
      var cor=claro?'#1B3528':'#FFFFFF',acento=claro?'#2C8563':(fk==='salvia'||fk==='terracota')?'#F4EFE6':'#60C692',M=96;
      // rótulo
      ctx.textBaseline='alphabetic';
      if(o.rotulo){ctx.font='500 30px Ubuntu, Inter, sans-serif';ctx.fillStyle=acento;espaco(ctx,o.rotulo.toUpperCase(),M,o.tipo==='foto'?ROTF:ROT,5);
        ctx.fillStyle=claro?'rgba(27,53,40,.18)':'rgba(255,255,255,.3)';ctx.fillRect(M,(o.tipo==='foto'?ROTF:ROT)+30,W-2*M,2)}
      if(o.tipo==='pix'){
        var fp=caber(ctx,'“'+o.texto+'”',function(z){return 'italic 400 '+z+'px Lora, Georgia, serif'},W-2*M,290,58,36,1.34);ctx.font='italic 400 '+fp.s+'px Lora, Georgia, serif';ctx.fillStyle=cor;var yy=ROT+70+fp.s;fp.l.forEach(function(l){ctx.fillText(l,M,yy);yy+=fp.s*1.34});
        ctx.font='500 32px Ubuntu, Inter, sans-serif';ctx.fillStyle=acento;espaco(ctx,(o.ref||'').toUpperCase(),M,yy+6,3);
        var bx=M,by=yy+60,bw=W-2*M,bh=BASE-by;ctx.fillStyle='#FFFFFF';ctx.beginPath();if(ctx.roundRect)ctx.roundRect(bx,by,bw,bh,36);else ctx.rect(bx,by,bw,bh);ctx.fill();
        var qs=Math.min(bh-170,470);if(qrI)ctx.drawImage(qrI,(W-qs)/2,by+40,qs,qs);
        ctx.textAlign='center';ctx.fillStyle='#5E6B63';ctx.font='500 28px Inter, sans-serif';ctx.fillText('PIX · CNPJ DA IGREJA',W/2,by+qs+86);
        ctx.fillStyle='#1B3528';ctx.font='700 44px Ubuntu, Inter, sans-serif';ctx.fillText(o.chave||'',W/2,by+qs+138);ctx.textAlign='left';
        o={tipo:'pix',rotulo:o.rotulo};
      }
      // texto principal
      if(o.tipo!=='pix'){
      var verso=o.tipo==='versiculo'||o.tipo==='papel';
      var topo=o.tipo==='foto'?ROTF+60:ROT+80,base=BASE;
      var fonte=verso?function(s){return 'italic 400 '+s+'px Lora, Georgia, serif'}:function(s){return '700 '+s+'px Ubuntu, Inter, sans-serif'};
      var txt=verso&&o.texto?'“'+String(o.texto).replace(/^[“"]|[”"]$/g,'')+'”':o.texto||'';
      var f=caber(ctx,txt,fonte,W-2*M,base-topo-(o.ref||o.sub?90:0),verso?64:84,34,verso?1.38:1.12);
      var lh=f.s*(verso?1.38:1.12);
      ctx.font='400 34px Inter, sans-serif';var subL=o.sub?linhas(ctx,o.sub,W-2*M).slice(0,3):[];
      ctx.font='400 32px Inter, sans-serif';var trL=o.trecho?linhas(ctx,o.trecho,W-2*M).slice(0,5):[];
      var bloco=f.l.length*lh+(o.ref?70:0)+subL.length*46+(trL.length?trL.length*46+30:0);
      var y=o.tipo==='foto'?topo+f.s:topo+Math.max(0,(base-topo-bloco)/2)+f.s*.9;
      ctx.font=fonte(f.s);ctx.fillStyle=cor;
      f.l.forEach(function(l){ctx.fillText(l,M,y);y+=lh});
      if(o.ref){ctx.font='500 34px Ubuntu, Inter, sans-serif';ctx.fillStyle=acento;espaco(ctx,o.ref.toUpperCase(),M,y+30,3);y+=70}
      if(trL.length){ctx.font='400 32px Inter, sans-serif';ctx.fillStyle=claro?'#33443A':'rgba(255,255,255,.9)';y+=10;trL.forEach(function(l,i){ctx.fillText((i===trL.length-1&&o.trecho.length>200?l.replace(/[.,;:!?…]+$/,'')+'…':l),M,y+32);y+=46});y+=20}
      if(subL.length){ctx.font='400 34px Inter, sans-serif';ctx.fillStyle=claro?'#5E6B63':'rgba(255,255,255,.85)';subL.forEach(function(l){ctx.fillText(l,M,y+34);y+=46})}
      }
      // rodapé: marca e link do app
      ctx.fillStyle=claro?'rgba(27,53,40,.15)':'rgba(255,255,255,.25)';ctx.fillRect(M,LINHA,W-2*M,2);
      if(logo){var lw=210,lhh=logo.height*lw/logo.width;ctx.drawImage(logo,M,LINHA+34,lw,lhh)}
      ctx.textAlign='right';ctx.fillStyle=cor;ctx.font='500 32px Ubuntu, Inter, sans-serif';ctx.fillText('Igreja Presbiteriana do Tabuleiro',W-M,LINHA+78);
      ctx.font='400 28px Inter, sans-serif';ctx.fillStyle=acento;ctx.fillText('Uma comunidade que ama a Cristo',W-M,LINHA+122);ctx.textAlign='left';
      return new Promise(function(ok){cv.toBlob(function(b){ok(b)},'image/png')});
    });
  }

  // ---------- janela de compartilhar ----------
  var css=document.createElement('style');
  css.textContent='#sh-partilha .pt-img{display:block;width:100%;max-width:340px;margin:4px auto 12px;border-radius:16px;box-shadow:var(--sombra);aspect-ratio:9/16;max-width:260px;background:var(--papel);object-fit:cover}'+
    '#sh-partilha .pt-link{display:block;text-align:center;color:var(--v2);font-weight:600;word-break:break-all;margin:0 0 14px;font-size:14px}'+
    '#sh-partilha .pt-bts{display:grid;gap:8px}#sh-partilha .pt-bts button,#sh-partilha .pt-bts a{display:flex;align-items:center;justify-content:center;gap:8px;min-height:48px;border-radius:14px;font-weight:600;text-decoration:none}'+
    '#sh-partilha .pt-bts svg{width:20px;height:20px}#sh-partilha .pt-2{display:grid;grid-template-columns:1fr 1fr;gap:8px}'+
    '#sh-partilha .pt-fundos{display:flex;gap:10px;overflow-x:auto;padding:4px 2px 12px;margin:0 0 4px;scrollbar-width:none}#sh-partilha .pt-fundos::-webkit-scrollbar{display:none}'+
    '#sh-partilha .pt-f{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:4px;background:none;border:0;padding:0;font-size:11.5px;color:var(--v3);min-width:56px}'+
    '#sh-partilha .pt-f i{display:block;width:44px;height:44px;border-radius:50%;background-size:cover;background-position:center;box-shadow:inset 0 0 0 1px rgba(27,53,40,.12)}'+
    '#sh-partilha .pt-f[aria-pressed=true] i{box-shadow:0 0 0 3px #fff,0 0 0 5px var(--v2)}#sh-partilha .pt-f[aria-pressed=true]{font-weight:700}'+
    '#sh-partilha .pt-ft{font-size:13px;color:var(--t2,#5B6B62);margin:0 0 6px;text-align:center}'+
    '#sh-partilha .pt-dica{background:#fff;border-radius:14px;padding:12px 14px;margin:0 0 12px;font-size:14px;line-height:1.45;color:var(--v3);box-shadow:var(--sombra)}#sh-partilha .pt-dica ol{margin:6px 0 0;padding-left:20px}#sh-partilha .pt-dica li{margin:3px 0}#sh-partilha .pt-img{max-height:46vh;width:auto}';
  document.head.appendChild(css);
  var SV=function(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>'};
  var I_IMG=SV('<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>'),
      I_LINK=SV('<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>'),
      I_COP=SV('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>'),
      I_BX=SV('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>');
  function sheet(){var s=$('sh-partilha');if(s)return s;s=document.createElement('div');s.className='sheet';s.id='sh-partilha';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');
    s.innerHTML='<div class="alca"></div><h2>Compartilhar</h2><div class="cs-corpo"></div>';document.body.appendChild(s);return s}

  function copiarTxt(t,m){try{navigator.clipboard.writeText(t).then(function(){toast(m)},function(){prompt('Copie:',t)})}catch(e){prompt('Copie:',t)}}

  /* titulo, corpo (texto que vai junto), url (link), msg (aviso ao copiar), arte (opções da imagem) */
  window.IPT_PARTILHAR=function(titulo,corpo,url,msg,arte){
    var link=url||APP,txt=(corpo?corpo+'\n\n':'')+'Igreja Presbiteriana do Tabuleiro · IPT\n'+link;
    arte=arte||{tipo:'verde',rotulo:'Igreja Presbiteriana do Tabuleiro',texto:titulo||'Uma comunidade que ama a Cristo'};
    var s=sheet(),c=s.querySelector('.cs-corpo'),blob=null,arq=null;
    c.innerHTML='<img class="pt-img" alt="Imagem para compartilhar"><p class="pt-ft">Escolha o fundo</p><div class="pt-fundos" role="group" aria-label="Fundo da imagem"></div><a class="pt-link" target="_blank" rel="noopener"></a>'+
      '<div class="pt-dica"><b>Para postar nos stories</b><ol><li>Toque em <b>Copiar link</b>.</li><li>Toque em <b>Compartilhar com a imagem</b> e escolha o Instagram.</li><li>No story, toque no adesivo <b>Link</b>, cole e posicione logo abaixo da marca IPT.</li></ol></div>'+
      '<div class="pt-bts"><div class="pt-2"><button class="bt-s" id="ptCopL">'+I_COP+'Copiar link</button><button class="bt-s" id="ptLink">'+I_LINK+'Enviar o link</button></div>'+
      '<button class="bt-p" id="ptImg">'+I_IMG+'Compartilhar com a imagem</button>'+
      (arte.soChave?'<button class="bt-s" id="ptChave">'+I_COP+'Enviar só a chave Pix</button><p class="pt-ft" style="margin:-2px 0 4px">Mande depois do texto: quem recebe toca e segura a mensagem, copia e cola no banco.</p>':'')+
      '<a class="bt-s" id="ptBx" download="IPT.png">'+I_BX+'Baixar a imagem</a></div>';
    var a=c.querySelector('.pt-link');a.href=link;a.textContent=link.replace(/^https?:\/\//,'');
    abrirSheet('sh-partilha');
    var AM={verde:'linear-gradient(135deg,#1B3528,#2C8563)',floresta:'#1B3528',salvia:'linear-gradient(135deg,#86A291,#5D7A69)',terracota:'linear-gradient(135deg,#B5653F,#7E3F24)',papel:'#F4EFE6',broto:'linear-gradient(135deg,#EAF6EF,#CFEBDC)'};
    var lista=(arte.tipo==='foto'&&arte.foto?[{k:'foto',n:'Foto',img:arte.foto}]:[]).concat(fundosAgora());
    var atual=arte.fundo||(arte.tipo==='foto'&&arte.foto?'foto':arte.tipo==='papel'?'papel':'verde'),vez=0;
    var fs=c.querySelector('.pt-fundos');
    fs.innerHTML=lista.map(function(f){return '<button type="button" class="pt-f" data-k="'+f.k+'" aria-pressed="'+(f.k===atual)+'"><i style="background:'+(f.img?'url(\''+f.img+'\') center/cover':AM[f.k])+'"></i>'+f.n+'</button>'}).join('');
    function desenhar(){var meu=++vez;var im=c.querySelector('.pt-img');im.style.opacity='.5';
      gerar(Object.assign({},arte,{fundo:atual})).then(function(b){if(meu!==vez)return;im.style.opacity='';blob=b;if(!b)return;var u=URL.createObjectURL(b);im.src=u;$('ptBx').href=u;
        try{arq=new File([b],'IPT.png',{type:'image/png'})}catch(e){arq=null}})}
    fs.onclick=function(e){var b=e.target.closest('.pt-f');if(!b)return;atual=b.dataset.k;
      fs.querySelectorAll('.pt-f').forEach(function(x){x.setAttribute('aria-pressed',x===b)});desenhar()};
    desenhar();
    /* com a imagem, o versículo já está na arte: o texto que vai junto não o repete */
    var txtImg=txt;
    if(arte.corpoImg!=null)txtImg=(arte.corpoImg?arte.corpoImg+'\n\n':'')+'Igreja Presbiteriana do Tabuleiro · IPT\n'+link;
    else if(arte.texto&&corpo){
      var nz=function(t){return String(t).replace(/[“”"]/g,'').replace(/\s+/g,' ').trim().toLowerCase()},vt=nz(arte.texto);
      var resto=corpo.split(/\n\s*\n/).filter(function(p){var q=nz(p);return !(q.indexOf(vt)===0||(vt.length>40&&q.indexOf(vt)>=0))}).join('\n\n');
      txtImg=(resto?resto+'\n\n':'')+'Igreja Presbiteriana do Tabuleiro · IPT\n'+link}
    $('ptImg').onclick=function(){try{navigator.clipboard.writeText(link).catch(function(){})}catch(e){}
      if(arq&&navigator.canShare&&navigator.canShare({files:[arq]})){navigator.share({files:[arq],title:titulo||'IPT',text:txtImg}).catch(function(){});return}
      if(navigator.share){navigator.share({title:titulo||'IPT',text:txt}).catch(function(){});toast('Para mandar a imagem, use Baixar a imagem');return}
      copiarTxt(txt,msg||'Texto copiado. Baixe a imagem para enviar junto.')};
    $('ptLink').onclick=function(){if(navigator.share)navigator.share({title:titulo||'IPT',text:txt}).catch(function(){});else copiarTxt(txt,msg||'Copiado. É só colar na conversa.')};
    if(arte.soChave)$('ptChave').onclick=function(){var k=arte.soChave;if(navigator.share)navigator.share({text:k}).catch(function(){});else copiarTxt(k,'Chave Pix copiada')};
    $('ptCopL').onclick=function(){copiarTxt(link,'Link copiado. No story, cole no adesivo Link.')};
    if(window.IPT_METRICA)IPT_METRICA('clique','compartilhar',{titulo:titulo||''});
  };
  window.IPT_ARTE=gerar;
})();
