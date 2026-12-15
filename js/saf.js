/* Reunião de oração da SAF (terças, 20h, Google Meet).
   Página aberta pelo quadro do mural rotativo e pelas notificações (./#saf).
   O link do Meet fica no banco (conteudo 'saf_oracao') e quem cuida pode trocar aqui mesmo. */
(function(){
  function $(id){return document.getElementById(id)}
  function tem(){return window.IPT_TEM?IPT_TEM.apply(null,arguments):false}
  function pode(){return tem('admin','pastor','saf')||(window.IPT_PODE&&IPT_PODE('enviar_aviso'))}
  function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var dados={link:''};
  var css=document.createElement('style');
  css.textContent='#sh-saf .saf-topo{background:#EFEBE3 url(assets/saf-fundo.jpg) center/cover;border-radius:18px;padding:22px 16px;text-align:center;margin:4px 0 16px}'+
    '#sh-saf .saf-topo .saf-ro{font-family:var(--t-verso);font-weight:700;font-size:24px;line-height:1.05;color:#1E7A55}#sh-saf .saf-topo b{display:block;font-family:var(--t-marca);font-size:58px;line-height:1;color:#60C692;margin-top:2px}'+
    '#sh-saf .saf-topo span.q{display:inline-block;margin-top:10px;background:#1E7A55;color:#fff;border-radius:999px;padding:6px 14px;font-size:13px;font-weight:600}'+
    '#sh-saf p{font-size:16px;line-height:1.55;color:var(--v3);margin:0 0 12px}#sh-saf blockquote{margin:4px 0 14px;padding:12px 14px;border-left:3px solid var(--v1,#60C692);background:#fff;border-radius:0 12px 12px 0;font-family:var(--t-verso);font-style:italic;font-size:16px;line-height:1.5;color:var(--v3)}#sh-saf blockquote small{display:block;font-family:var(--t-ui);font-style:normal;font-size:12.5px;font-weight:600;letter-spacing:.06em;color:var(--v2);margin-top:6px}'+
    '#sh-saf .saf-entrar{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:52px;border-radius:14px;background:var(--v2);color:#fff;font-weight:600;font-size:16px;text-decoration:none;margin:6px 0 4px}'+
    '#sh-saf .saf-sem{background:#fff;border-radius:14px;padding:14px;font-size:15px;color:var(--t2);text-align:center;margin:6px 0 4px}'+
    '#sh-saf .saf-ed{margin-top:18px;padding-top:14px;border-top:1px solid var(--linha,#E3EAE5)}#sh-saf .saf-ed label{display:block;font-size:13px;font-weight:600;color:var(--t2);margin-bottom:6px}#sh-saf .saf-ed .bt-p{width:100%;margin-top:8px}';
  css.textContent+='#sh-saf .saf-ext{font-size:12.5px;font-weight:600;letter-spacing:.04em;color:#1E7A55;margin-top:2px}#sh-saf .saf-recado{background:#fff;border-radius:14px;padding:12px 14px;margin:0 0 14px;font-size:15.5px;line-height:1.5;color:var(--v3)}#sh-saf .saf-recado small{display:block;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--v2);margin-bottom:4px}'+
    '#sh-saf .saf-comp{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:48px;border-radius:14px;border:1.5px solid var(--v2);background:none;color:var(--v2);font:inherit;font-weight:600;margin-top:10px}'+
    '#sh-saf .saf-ed h3{font-family:var(--t-marca);font-size:17px;color:var(--v3);margin:0 0 4px}#sh-saf .saf-obs{font-size:14px;color:var(--t2);margin:0 0 12px}#sh-saf .saf-av{display:block;width:100%;min-height:48px;border-radius:14px;border:0;background:#fff;box-shadow:var(--sombra);color:var(--v3);font:inherit;font-weight:600;margin-top:8px}#sh-saf .saf-av[data-sure]{background:#1E7A55;color:#fff}';
  document.head.appendChild(css);
  function sheet(){var s=$('sh-saf');if(s)return s;s=document.createElement('div');s.className='sheet';s.id='sh-saf';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');s.setAttribute('aria-label','Reunião de oração da SAF');document.body.appendChild(s);return s}
  function desenhar(){
    var s=sheet(),l=dados.link&&/^https:\/\//.test(dados.link)?dados.link:'';
    s.innerHTML='<div class="alca"></div>'+
      '<div class="saf-topo"><div class="saf-ro">Reunião de Oração</div><b>SAF</b><div class="saf-ext">Sociedade Auxiliadora Feminina</div><span class="q">Terças, às 20h, pelo Google Meet</span></div>'+(dados.recado?'<div class="saf-recado"><small>Recado desta semana</small>'+esc(dados.recado).replace(/\n/g,'<br>')+'</div>':'')+
      '<p>Toda terça, as irmãs da SAF se reúnem para orar. Oramos pela igreja, pelas famílias, pelos que sofrem e pela obra de Deus, e levamos uns aos outros diante do Senhor.</p>'+
      '<p>A oração não é um detalhe da vida cristã. Por meio dela, dependemos de Deus, confessamos que sem ele nada podemos e nos alegramos em sua presença. E Jesus prometeu estar com o seu povo quando ele se reúne em seu nome.</p>'+
      '<blockquote>“Porque, onde estiverem dois ou três reunidos em meu nome, ali estou no meio deles.”<small>MATEUS 18.20</small></blockquote>'+
      '<blockquote>“Orem sem cessar.”<small>1 TESSALONICENSES 5.17</small></blockquote>'+
      (l?'<a class="saf-entrar" href="'+esc(l)+'" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/></svg>Entrar na reunião pelo Google Meet</a>'
         :'<div class="saf-sem">O link da reunião aparece aqui na hora do encontro.</div>')+
      '<button type="button" class="saf-comp" id="safComp"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M7 8l5-5 5 5"/><path d="M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg>Compartilhar a arte no WhatsApp</button>'+
      (pode()?'<div class="saf-ed"><h3>Para a diretoria da SAF</h3><p class="saf-obs">Só a diretoria e a liderança veem esta parte. Atualize o link a cada reunião.</p>'+
        '<label for="safLink">Link do Google Meet</label><input class="campo" id="safLink" inputmode="url" placeholder="https://meet.google.com/..." value="'+esc(dados.link||'')+'">'+
        '<label for="safRec" style="margin-top:12px">Recado desta semana (opcional)</label><textarea class="msg" id="safRec" style="min-height:80px;width:100%" placeholder="Ex.: Nesta terça vamos orar pelas famílias que estão em luto.">'+esc(dados.recado||'')+'</textarea>'+
        '<button type="button" class="bt-p" id="safSalvar">Salvar</button>'+
        '<label style="margin-top:18px">Enviar notificação para todos</label>'+
        '<button type="button" class="saf-av" data-av="lembrar">Lembrar: hoje às 20h</button><button type="button" class="saf-av" data-av="comecou">Avisar: estamos começando agora</button></div>':'');
    var b=$('safSalvar');if(b)b.onclick=salvar;$('safComp').onclick=compartilhar;
    s.querySelectorAll('[data-av]').forEach(function(x){x.onclick=function(){avisar(x)}});
  }
  function salvar(){
    var v=$('safLink').value.trim(),rec=$('safRec').value.trim();
    if(v&&!/^https:\/\//.test(v)){toast('O link precisa começar com https://');return}
    var b=$('safSalvar'),db=window.IPT_DB;if(!db)return;b.disabled=true;b.textContent='Salvando…';
    db.from('conteudo').upsert({chave:'saf_oracao',valor:{link:v,recado:rec},atualizado_em:new Date().toISOString()}).then(function(r){
      b.disabled=false;b.textContent='Salvar';
      if(r.error){console.error(r.error);toast('Não foi possível salvar. Confira a internet e tente de novo.',4500);return}
      dados={link:v,recado:rec};if(window.IPT_CONTEUDO)IPT_CONTEUDO.saf_oracao=dados;toast('Salvo');desenhar()},function(){b.disabled=false;b.textContent='Salvar';toast('Não foi possível salvar.',4500)})}

  var APP='https://iptabuleiro.github.io/app/#saf';
  function texto(){return 'Reunião de oração da SAF (Sociedade Auxiliadora Feminina)\nTerças, às 20h, pelo Google Meet.\n'+(dados.link?'\nEntre na reunião: '+dados.link+'\n':'')+'\nVeja no app da IPT: '+APP}
  function compartilhar(){
    var t=texto();
    fetch('assets/saf-reuniao-oracao.jpg').then(function(r){return r.blob()}).then(function(bl){
      var f=new File([bl],'reuniao-oracao-saf.jpg',{type:'image/jpeg'});
      if(navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share({files:[f],text:t}).catch(function(){});
      throw 0}).catch(function(){
      var a=document.createElement('a');a.href='assets/saf-reuniao-oracao.jpg';a.download='reuniao-oracao-saf.jpg';document.body.appendChild(a);a.click();a.remove();
      setTimeout(function(){window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank')},600);
      toast('A arte foi baixada. Anexe a imagem na conversa do WhatsApp.',5000)})}
  function avisar(btn){
    if(!btn.dataset.sure){btn.dataset.sure='1';var o=btn.textContent;btn.dataset.o=o;btn.textContent='Toque de novo para enviar a todos';setTimeout(function(){if(btn.isConnected){delete btn.dataset.sure;btn.textContent=o}},4000);return}
    delete btn.dataset.sure;
    if(btn.dataset.av==='comecou'&&!dados.link){btn.textContent=btn.dataset.o;toast('Salve o link do Meet antes de avisar que começou.',4500);return}
    var corpo=btn.dataset.av==='comecou'?'Estamos começando agora, pelo Google Meet. Toque aqui para entrar.':'Hoje, às 20h, pelo Google Meet. Venha orar com a gente!';
    var tit=btn.dataset.av==='comecou'?'A reunião de oração da SAF está começando':'Reunião de oração da SAF';
    var db=window.IPT_DB;if(!db)return;btn.disabled=true;btn.textContent='Enviando…';
    db.rpc('saf_avisar',{p_titulo:tit,p_corpo:corpo}).then(function(r){btn.disabled=false;btn.textContent=btn.dataset.o;
      if(r.error){console.error(r.error);toast(/42501|permiss/i.test(String(r.error.message||r.error.code))?'Seu acesso não permite enviar notificações.':'Não foi possível enviar. Confira a internet e tente de novo.',5000);return}
      toast(r.data==='recente'?'Uma notificação da SAF foi enviada há pouco. Espere uns minutos para mandar outra.':'Notificação enviada para todos',4500)},function(){btn.disabled=false;btn.textContent=btn.dataset.o;toast('Não foi possível enviar.',4500)})}
  function carregar(){var db=window.IPT_DB;if(!db)return Promise.resolve();
    return db.from('conteudo').select('valor').eq('chave','saf_oracao').maybeSingle().then(function(r){if(r.data&&r.data.valor)dados=r.data.valor},function(){})}
  window.abrirSAF=function(){var C=window.IPT_CONTEUDO;if(C&&C.saf_oracao)dados=C.saf_oracao;sheet();desenhar();abrirSheet('sh-saf');carregar().then(desenhar)};
  function pelaHash(){if(location.hash==='#saf'){history.replaceState(null,'',location.pathname+location.search+'#inicio');setTimeout(abrirSAF,600)}}
  addEventListener('hashchange',pelaHash);pelaHash();
})();
