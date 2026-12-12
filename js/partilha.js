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

  /* o: {tipo:'versiculo'|'foto'|'papel'|'verde', rotulo, texto, ref, sub, foto} */
  function gerar(o){
    var cv=document.createElement('canvas');cv.width=W;cv.height=H;var ctx=cv.getContext('2d');
    var claro=o.tipo==='papel';
    return Promise.all([fontes(),img(o.foto),img('assets/marca/'+(claro?'logo-verde2-reduzido':'logo-branco-reduzido')+'.png'),img(o.qr)]).then(function(r){
      var foto=r[1],logo=r[2],qrI=r[3];
      // fundo
      if(o.tipo==='foto'&&foto){capa(ctx,foto);
        var g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(15,31,23,.15)');g.addColorStop(.35,'rgba(15,31,23,.45)');g.addColorStop(.5,'rgba(15,31,23,.82)');g.addColorStop(1,'rgba(15,31,23,.96)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
      else if(claro){ctx.fillStyle='#F4EFE6';ctx.fillRect(0,0,W,H)}
      else{var g2=ctx.createLinearGradient(0,0,W,H);g2.addColorStop(0,'#1B3528');g2.addColorStop(1,'#2C8563');ctx.fillStyle=g2;ctx.fillRect(0,0,W,H);
        var rg=ctx.createRadialGradient(W*.85,H*.1,10,W*.85,H*.1,W*.8);rg.addColorStop(0,'rgba(96,198,146,.28)');rg.addColorStop(1,'rgba(96,198,146,0)');ctx.fillStyle=rg;ctx.fillRect(0,0,W,H)}
      var cor=claro?'#1B3528':'#FFFFFF',acento=claro?'#2C8563':'#60C692',M=96;
      // rótulo
      ctx.textBaseline='alphabetic';
      if(o.rotulo){ctx.font='500 30px Ubuntu, Inter, sans-serif';ctx.fillStyle=acento;espaco(ctx,o.rotulo.toUpperCase(),M,o.tipo==='foto'?ROTF:ROT,5);
        ctx.fillStyle=claro?'rgba(27,53,40,.18)':'rgba(255,255,255,.3)';ctx.fillRect(M,(o.tipo==='foto'?ROTF:ROT)+30,W-2*M,2)}
      if(o.tipo==='pix'){
        ctx.font='italic 400 62px Lora, Georgia, serif';ctx.fillStyle=cor;var yy=ROT+140;linhas(ctx,'“'+o.texto+'”',W-2*M).forEach(function(l){ctx.fillText(l,M,yy);yy+=82});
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
    c.innerHTML='<img class="pt-img" alt="Imagem para compartilhar"><a class="pt-link" target="_blank" rel="noopener"></a>'+
      '<div class="pt-dica"><b>Para postar nos stories</b><ol><li>Toque em <b>Copiar link</b>.</li><li>Toque em <b>Compartilhar com a imagem</b> e escolha o Instagram.</li><li>No story, toque no adesivo <b>Link</b>, cole e posicione logo abaixo da marca IPT.</li></ol></div>'+
      '<div class="pt-bts"><div class="pt-2"><button class="bt-s" id="ptCopL">'+I_COP+'Copiar link</button><button class="bt-s" id="ptLink">'+I_LINK+'Enviar o link</button></div>'+
      '<button class="bt-p" id="ptImg">'+I_IMG+'Compartilhar com a imagem</button>'+
      '<a class="bt-s" id="ptBx" download="IPT.png">'+I_BX+'Baixar a imagem</a></div>';
    var a=c.querySelector('.pt-link');a.href=link;a.textContent=link.replace(/^https?:\/\//,'');
    abrirSheet('sh-partilha');
    gerar(arte).then(function(b){blob=b;if(!b)return;var u=URL.createObjectURL(b);c.querySelector('.pt-img').src=u;$('ptBx').href=u;
      try{arq=new File([b],'IPT.png',{type:'image/png'})}catch(e){arq=null}});
    $('ptImg').onclick=function(){try{navigator.clipboard.writeText(link).catch(function(){})}catch(e){}
      if(arq&&navigator.canShare&&navigator.canShare({files:[arq]})){navigator.share({files:[arq],title:titulo||'IPT',text:txt}).catch(function(){});return}
      if(navigator.share){navigator.share({title:titulo||'IPT',text:txt}).catch(function(){});toast('Para mandar a imagem, use Baixar a imagem');return}
      copiarTxt(txt,msg||'Texto copiado. Baixe a imagem para enviar junto.')};
    $('ptLink').onclick=function(){if(navigator.share)navigator.share({title:titulo||'IPT',text:txt}).catch(function(){});else copiarTxt(txt,msg||'Copiado. É só colar na conversa.')};
    $('ptCopL').onclick=function(){copiarTxt(link,'Link copiado. No story, cole no adesivo Link.')};
    if(window.IPT_METRICA)IPT_METRICA('clique','compartilhar',{titulo:titulo||''});
  };
  window.IPT_ARTE=gerar;
})();
