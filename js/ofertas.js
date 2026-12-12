/* Dízimos e ofertas: Pix (CNPJ da igreja) com QR Code e "copia e cola" no padrão do Banco Central (BR Code). */
(function(){
  var CFG={chave:'46374276000130',chaveVer:'46.374.276/0001-30',nome:'IGREJA PRESB TABULEIRO',cidade:'MACEIO'};
  window.IPT_PIX=CFG;
  function campo(id,v){v=String(v);return id+('0'+v.length).slice(-2)+v}
  function crc16(s){var c=0xFFFF;for(var i=0;i<s.length;i++){c^=s.charCodeAt(i)<<8;for(var j=0;j<8;j++)c=(c&0x8000)?((c<<1)^0x1021)&0xFFFF:(c<<1)&0xFFFF}return ('000'+c.toString(16).toUpperCase()).slice(-4)}
  function semAcento(t){return t.normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase()}
  function brcode(valor,msg){
    var conta=campo('00','br.gov.bcb.pix')+campo('01',CFG.chave)+(msg?campo('02',semAcento(msg).slice(0,40)):'');
    var p=campo('00','01')+campo('26',conta)+campo('52','0000')+campo('53','986')+(valor?campo('54',valor.toFixed(2)):'')+campo('58','BR')+
      campo('59',semAcento(CFG.nome).slice(0,25))+campo('60',semAcento(CFG.cidade).slice(0,15))+campo('62',campo('05','***'))+'6304';
    return p+crc16(p);
  }
  window.IPT_BRCODE=brcode;
  var qrPronto=null;
  function qr(){if(!qrPronto)qrPronto=new Promise(function(ok,er){if(window.qrcode)return ok();var s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';s.onload=ok;s.onerror=er;document.head.appendChild(s)});return qrPronto}

  var css=document.createElement('style');
  css.textContent='#v-ofertas .of-hero{padding:8px 20px 4px}#v-ofertas h1{font-family:var(--t-marca);font-size:28px;color:var(--v3);margin:4px 0 6px}#v-ofertas .of-hero p{color:var(--t2)}'+
   '.of-card{background:#fff;border-radius:20px;box-shadow:var(--sombra);margin:14px 20px;padding:18px}.of-qr{display:grid;place-items:center;background:var(--papel);border-radius:16px;padding:16px;margin-top:12px}.of-qr img{width:210px;height:210px;image-rendering:pixelated}'+
   '.of-tipos{display:flex;gap:6px;flex-wrap:wrap;margin-top:4px}.of-tipos button{min-height:40px;padding:0 14px;border-radius:999px;background:var(--papel);font-weight:600;font-size:14px;color:var(--t2)}.of-tipos button.on{background:var(--v2);color:#fff}'+
   '.of-valor{display:flex;gap:8px;margin-top:12px;align-items:center}.of-valor .campo{flex:1;background:var(--papel)}.of-cc{word-break:break-all;font-size:12px;color:var(--t2);background:var(--papel);border-radius:12px;padding:10px;margin-top:10px;max-height:72px;overflow:auto}'+
   '.of-verso{font-family:Lora,Georgia,serif;font-style:italic;color:var(--v3);text-align:center;margin:18px 28px 6px;line-height:1.5}.of-verso small{display:block;font-style:normal;font-family:inherit;color:var(--t2);margin-top:4px;font-size:13px}'+
   '.of-passos{margin:6px 0 0;padding-left:18px;color:var(--t2);font-size:14px;line-height:1.6}';
  document.head.appendChild(css);

  var ob=document.getElementById('v-obra');if(!ob)return;
  var v=document.createElement('main');v.id='v-ofertas';v.className='vista';v.hidden=true;
  v.innerHTML='<button class="voltar" onclick="mostrar(\'inicio\')"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M15 6l-6 6 6 6"/></svg>Início</button>'+
    '<div class="of-hero"><h1>Dízimos e ofertas</h1><p>Contribuímos com gratidão, como resposta à graça de Deus, para o culto, o cuidado da igreja e o anúncio do evangelho.</p></div>'+
    '<div class="of-card"><span class="tit">Para que é a sua contribuição?</span><div class="of-tipos" id="ofTipo"><button data-m="DIZIMO" class="on">Dízimo</button><button data-m="OFERTA">Oferta</button><button data-m="OBRA">Obra</button><button data-m="MISSOES">Missões</button></div>'+
    '<div class="of-valor"><input class="campo" id="ofValor" inputmode="decimal" placeholder="Valor (opcional)"><button class="copiar" id="ofGerar">Gerar QR</button></div>'+
    '<div class="of-qr" id="ofQr"><small style="color:var(--t2)">Carregando o QR Code…</small></div>'+
    '<div class="of-cc" id="ofCC"></div>'+
    '<div class="cs-bar" style="display:flex;gap:8px;margin-top:10px"><button class="bt-p" id="ofCopiaCola" style="flex:1;min-height:46px">Copiar Pix copia e cola</button></div>'+
    '<div class="pix"><div><small>Chave Pix · CNPJ da igreja</small><b>'+CFG.chaveVer+'</b></div><button class="copiar" id="ofChave">Copiar chave</button></div>'+
    '<ol class="of-passos"><li>No app do seu banco, escolha <b>Pix › Ler QR Code</b> ou <b>Pix copia e cola</b>.</li><li>Confira o nome da igreja antes de confirmar.</li><li>Para a obra, escolha <b>Obra</b> aqui: a mensagem já vai no Pix.</li></ol></div>'+
    '<p class="of-verso">“Cada um contribua segundo tiver proposto no coração, não com tristeza ou por necessidade, porque Deus ama quem dá com alegria.”<small>2Coríntios 9.7</small></p>'+
    '<p class="ld-obs" style="margin:10px 20px 30px;text-align:center">Dúvidas sobre contribuições: fale com a tesouraria pelo <a href="https://wa.me/5582996210019" target="_blank" rel="noopener">WhatsApp</a>.</p>';
  ob.insertAdjacentElement('afterend',v);

  var msg='DIZIMO';
  function valor(){var t=document.getElementById('ofValor').value.trim();if(!t)return 0;var n=Number(t.replace(/\./g,'').replace(',','.'));return n>0?Math.round(n*100)/100:0}
  function gerar(){
    var cc=brcode(valor(),msg);document.getElementById('ofCC').textContent=cc;
    qr().then(function(){var q=qrcode(0,'M');q.addData(cc);q.make();document.getElementById('ofQr').innerHTML=q.createImgTag(6,8).replace('<img','<img alt="QR Code do Pix da igreja"')}).catch(function(){document.getElementById('ofQr').innerHTML='<small>Use o Pix copia e cola abaixo.</small>'});
  }
  function copia(t,m){try{navigator.clipboard.writeText(t).then(function(){toast(m)},function(){prompt('Copie:',t)})}catch(e){prompt('Copie:',t)}}
  v.querySelectorAll('#ofTipo button').forEach(function(b){b.onclick=function(){msg=b.dataset.m;v.querySelectorAll('#ofTipo button').forEach(function(x){x.classList.toggle('on',x===b)});gerar()}});
  document.getElementById('ofGerar').onclick=gerar;document.getElementById('ofValor').onchange=gerar;
  document.getElementById('ofCopiaCola').onclick=function(){copia(document.getElementById('ofCC').textContent,'Pix copia e cola copiado. Cole no app do banco.')};
  document.getElementById('ofChave').onclick=function(){copia(CFG.chave,'Chave Pix copiada')};
  new MutationObserver(function(){if(!v.hidden&&!document.getElementById('ofCC').textContent)gerar()}).observe(v,{attributes:true,attributeFilter:['hidden']});
  window.abrirOfertas=function(){mostrar('ofertas')};
  // compartilhar a página: QR Code do Pix (sem valor), chave, versículo e um convite
  window.IPT_OFERTAS_PARTILHA=function(url){
    var cc=brcode(0,'DIZIMO');
    qr().then(function(){var q=qrcode(0,'M');q.addData(cc);q.make();return q.createDataURL(10,2)}).catch(function(){return ''}).then(function(qrUrl){
      var corpo='É um privilégio participar do Reino de Deus também com nossos dízimos e ofertas.\n\n“Cada um contribua segundo tiver proposto no coração, não com tristeza ou por necessidade, porque Deus ama quem dá com alegria.” 2Coríntios 9.7 (NAA)\n\nNo link abaixo você copia a chave Pix da igreja com um toque ou usa o QR Code:';
      IPT_PARTILHAR('Dízimos e ofertas',corpo,url,'Texto com a chave Pix copiado',{tipo:'pix',rotulo:'Dízimos e ofertas',texto:'Cada um contribua segundo tiver proposto no coração, não com tristeza ou por necessidade, porque Deus ama quem dá com alegria.',ref:'2Coríntios 9.7 · NAA',qr:qrUrl,chave:CFG.chaveVer,soChave:CFG.chave,sub:'É um privilégio participar do Reino também assim.'})});
  };
})();
