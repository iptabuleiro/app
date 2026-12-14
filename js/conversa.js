/* Cuidado pastoral: pedir uma visita ou uma conversa com o pastor.
   Na conversa, a pessoa sugere três possibilidades de dia e horário; o pastor entra em contato para marcar.
   Tabela conversas_pastorais: qualquer pessoa pede; só quem tem a permissão "conversa" (o pastor, por padrão) vê.
   No Painel: Cuidado pastoral › Conversas. */
(function(){
  function $(id){return document.getElementById(id)}
  function e(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function svg(p,w){return '<svg width="'+(w||22)+'" height="'+(w||22)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'}
  var I={casa:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',fala:'<path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',maos:'<path d="M12 21s-7-4.4-9.3-9A5.2 5.2 0 0 1 12 6a5.2 5.2 0 0 1 9.3 6c-2.3 4.6-9.3 9-9.3 9z"/>',seta:'<path d="M9 6l6 6-6 6"/>',ok:'<path d="M5 12l5 5L19 7"/>'};
  var DIAS=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
  function hojeISO(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  function dataBR(iso){if(!iso)return '';var d=new Date(iso+'T12:00');return DIAS[d.getDay()]+', '+('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)}
  function horaBR(h){if(!h)return '';var p=h.split(':');return (+p[0])+'h'+(p[1]&&p[1]!=='00'?p[1]:'')}
  function opTxt(o){return dataBR(o.data)+(o.hora?' às '+horaBR(o.hora):'')}
  var FORM={presencial:'Pessoalmente',telefone:'Por telefone',video:'Por vídeo',tanto_faz:'Tanto faz'};

  var css=document.createElement('style');
  css.textContent='#sh-convpast h2{padding-right:56px}#sh-cuidado .cp-op{display:flex;align-items:center;gap:14px;width:100%;text-align:left;background:#fff;border-radius:18px;padding:16px;margin-top:10px;box-shadow:var(--sombra)}#sh-cuidado .cp-op .ic{flex:none;width:48px;height:48px;border-radius:14px;background:var(--papel);color:var(--v2);display:grid;place-items:center}'+
    '#sh-cuidado .cp-op div{flex:1}#sh-cuidado .cp-op b{display:block;font-size:17px;color:var(--v3)}#sh-cuidado .cp-op span{font-size:14px;color:var(--t2);line-height:1.4}#sh-cuidado .cp-op>svg{color:var(--v2);flex:none}'+
    '.cv-ops{display:grid;gap:10px}.cv-op{background:#fff;border-radius:16px;padding:12px;display:grid;grid-template-columns:auto 1fr 104px;gap:8px;align-items:center}.cv-op i{font-style:normal;font-weight:700;color:var(--v2);width:22px;text-align:center}.cv-op input{min-width:0;background:var(--papel)!important}'+
    '#ld-conversas .cv-c{background:#fff;border-radius:18px;box-shadow:var(--sombra);padding:16px;margin-bottom:12px}#ld-conversas .cv-c h4{margin:0;font-size:17px;color:var(--v3)}#ld-conversas .cv-c small{color:var(--t2);font-size:13px}'+
    '#ld-conversas .cv-st{display:inline-block;font-size:12px;font-weight:600;padding:3px 10px;border-radius:999px;margin-left:6px;background:#FCEBDD;color:#B5653F}#ld-conversas .cv-st.marcada{background:#E3F2EA;color:var(--v2)}#ld-conversas .cv-st.feita{background:var(--papel);color:var(--t2)}'+
    '#ld-conversas .cv-as{margin:10px 0 0;line-height:1.5;white-space:pre-line}#ld-conversas .cv-l{margin:10px 0 0;padding:0;list-style:none;display:grid;gap:6px}#ld-conversas .cv-l li{background:var(--papel);border-radius:12px;padding:8px 12px;font-size:15px;color:var(--v3)}#ld-conversas .cv-l li.on{background:#E3F2EA;font-weight:600}'+
    '#ld-conversas .cv-ac{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}#ld-conversas .cv-ac a,#ld-conversas .cv-ac button{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 14px;border-radius:999px;background:var(--papel);color:var(--v3);font-weight:600;font-size:14px;text-decoration:none}#ld-conversas .cv-ac .p{background:var(--v2);color:#fff}#ld-conversas .cv-ac .x{background:none;color:#C8453B}'+
    '#ld-conversas .cv-f{display:flex;gap:8px;margin:0 0 12px}#ld-conversas .cv-f button{min-height:40px;padding:0 14px;border-radius:999px;background:#fff;font-weight:600;font-size:14px;color:var(--t2);box-shadow:inset 0 0 0 1px var(--linha,#E3EAE5)}#ld-conversas .cv-f button.on{background:var(--v3);color:#fff;box-shadow:none}';
  document.head.appendChild(css);

  // ---------- escolha: visita ou conversa ----------
  var shC=document.createElement('div');shC.className='sheet';shC.id='sh-cuidado';shC.setAttribute('role','dialog');shC.setAttribute('aria-modal','true');
  shC.innerHTML='<div class="alca"></div><h2>Cuidado pastoral</h2><div class="sub">O pastor e os presbíteros querem caminhar com você. Escolha o que precisa:</div>'+
    '<button type="button" class="cp-op" id="cpVis"><span class="ic">'+svg(I.casa)+'</span><div><b>Pedir uma visita</b><span>Na sua casa, no hospital ou onde você estiver.</span></div>'+svg(I.seta,20)+'</button>'+
    '<button type="button" class="cp-op" id="cpConv"><span class="ic">'+svg(I.fala)+'</span><div><b>Conversar com o pastor</b><span>Sugira três dias e horários. O pastor fala com você para marcar.</span></div>'+svg(I.seta,20)+'</button>'+
    '<button type="button" class="cp-op" id="cpOr"><span class="ic">'+svg(I.maos)+'</span><div><b>Enviar um motivo de oração</b><span>Chega ao pastor e aos presbíteros, que vão orar com você.</span></div>'+svg(I.seta,20)+'</button>'+
    '<div style="height:12px"></div>';
  document.body.appendChild(shC);
  function depois(f){return function(){fecharSheet();setTimeout(f,380)}}
  $('cpVis').onclick=depois(function(){abrirSheet('sh-visita')});
  $('cpConv').onclick=depois(abrirConversa);
  $('cpOr').onclick=depois(function(){abrirSheet('sh-oracao')});
  window.abrirCuidado=function(){abrirSheet('sh-cuidado')};

  // o quadro "Visita" do Início vira "Cuidado pastoral"
  var bl=document.querySelector('.bloco[onclick*="abrirVisita"]');
  if(bl){bl.setAttribute('onclick','abrirCuidado();return false');var b=bl.querySelector('b');if(b)b.textContent='Cuidado pastoral';var sp=bl.querySelector('span:last-child');if(sp)sp.textContent='Visita ou conversa com o pastor'}

  // ---------- pedido de conversa ----------
  var sh=document.createElement('div');sh.className='sheet';sh.id='sh-convpast';sh.setAttribute('role','dialog');sh.setAttribute('aria-modal','true');sh.setAttribute('aria-labelledby','cpvTit');
  sh.innerHTML='<div class="alca"></div><div id="cpv-form"><h2 id="cpvTit">Conversar com o pastor</h2>'+
    '<div class="sub">Sugira três possibilidades de dia e horário. O pastor entra em contato com você para marcar. O que escrever aqui só o pastor vê.</div>'+
    '<form id="cpvForm" onsubmit="return false">'+
    '<div class="grupo"><label for="cpvNome">Seu nome *</label><input class="campo" id="cpvNome" autocomplete="name" required></div>'+
    '<div class="grupo"><label for="cpvZap">WhatsApp *</label><input class="campo zap" id="cpvZap" inputmode="tel" autocomplete="tel" placeholder="(82) 9 0000-0000" required></div>'+
    '<div class="grupo"><label for="cpvEmail">E-mail (opcional)</label><input class="campo" id="cpvEmail" type="email" autocomplete="email"></div>'+
    '<div class="grupo"><span class="tit">Três possibilidades *</span><div class="cv-ops">'+[1,2,3].map(function(i){return '<div class="cv-op"><i>'+i+'</i><input class="campo" type="date" id="cpvD'+i+'" aria-label="Dia da opção '+i+'"><input class="campo" type="time" id="cpvH'+i+'" step="900" aria-label="Horário da opção '+i+'"></div>'}).join('')+'</div></div>'+
    '<div class="grupo"><span class="tit">Como prefere conversar?</span><div class="chips" id="cpvForm2"><button type="button" class="on" data-v="presencial">Pessoalmente</button><button type="button" data-v="telefone">Por telefone</button><button type="button" data-v="video">Por vídeo</button><button type="button" data-v="tanto_faz">Tanto faz</button></div></div>'+
    '<div class="grupo"><label for="cpvAs">Se quiser, conte o assunto em poucas palavras</label><textarea class="msg" id="cpvAs" maxlength="1500" placeholder="Não é obrigatório. Pode deixar para a conversa."></textarea></div>'+
    '<div class="rodape-sheet"><button type="button" class="bt-s" onclick="fecharSheet()">Cancelar</button><button type="button" class="bt-p" id="cpvBtn" disabled>Enviar</button></div></form></div>'+
    '<div id="cpv-ok" class="ok-final" hidden><div class="sel">'+svg(I.ok,34)+'</div><h2>Pedido enviado</h2><p>O pastor vai falar com você pelo WhatsApp para marcar um dos horários.</p>'+
    '<div class="ref">“Venham a mim, todos vocês que estão cansados e sobrecarregados, e eu os aliviarei.” Mateus 11.28 (NAA)</div>'+
    '<button type="button" class="bt-p" style="width:100%;margin-top:16px" onclick="fecharSheet()">Fechar</button></div>';
  document.body.appendChild(sh);
  var hoje=hojeISO();[1,2,3].forEach(function(i){$('cpvD'+i).min=hoje});
  sh.querySelectorAll('#cpvForm2 button').forEach(function(b){b.onclick=function(){sh.querySelectorAll('#cpvForm2 button').forEach(function(x){x.classList.toggle('on',x===b)})}});
  if(window.ligarZap)try{ligarZap($('cpvForm'))}catch(x){}
  function opcoes(){return [1,2,3].map(function(i){return {data:$('cpvD'+i).value,hora:$('cpvH'+i).value}})}
  function valida(){var ok=$('cpvNome').value.trim()&&$('cpvZap').value.replace(/\D/g,'').length>=10&&(window.emailOk?emailOk($('cpvEmail').value):true);
    var os=opcoes(),cheias=os.filter(function(o){return o.data&&o.hora&&o.data>=hoje});
    var dist={};cheias.forEach(function(o){dist[o.data+o.hora]=1});
    $('cpvBtn').disabled=!(ok&&cheias.length===3&&Object.keys(dist).length===3)}
  $('cpvForm').addEventListener('input',valida);$('cpvForm').addEventListener('change',valida);
  function abrirConversa(){$('cpv-form').hidden=false;$('cpv-ok').hidden=true;
    var p=window.IPT_AUTH&&IPT_AUTH.perfil,u=window.IPT_AUTH&&IPT_AUTH.sessao&&IPT_AUTH.sessao.user;
    if(p&&p.nome&&!$('cpvNome').value)$('cpvNome').value=p.nome;if(u&&u.email&&!$('cpvEmail').value)$('cpvEmail').value=u.email;
    valida();abrirSheet('sh-convpast')}
  window.abrirConversa=abrirConversa;
  $('cpvBtn').onclick=function(){if($('cpvBtn').disabled)return;var b=$('cpvBtn');b.disabled=true;b.textContent='Enviando…';
    var d={id:(crypto.randomUUID?crypto.randomUUID():String(Date.now())),nome:$('cpvNome').value.trim(),whatsapp:$('cpvZap').value.trim(),email:$('cpvEmail').value.trim()||null,
      assunto:$('cpvAs').value.trim()||null,formato:(sh.querySelector('#cpvForm2 .on')||{}).dataset.v||'tanto_faz',
      opcoes:opcoes().sort(function(a,b){return (a.data+a.hora).localeCompare(b.data+b.hora)})};
    var sb=window.IPT_DB,pr=sb?sb.from('conversas_pastorais').insert(d):Promise.resolve({});
    pr.then(function(r){b.textContent='Enviar';if(r.error){console.error(r.error);toast('Não conseguimos enviar agora. Tente de novo em instantes.');b.disabled=false;return}
      $('cpv-form').hidden=true;$('cpv-ok').hidden=false;$('cpvForm').reset();sh.scrollTop=0});
  };
  var rs0=window.resetSheet;window.resetSheet=function(s){rs0(s);if(s.id==='sh-convpast'){$('cpv-form').hidden=false;$('cpv-ok').hidden=true}};

  // ---------- Painel: Cuidado pastoral › Conversas ----------
  var LISTA=[],FILTRO='abertas';
  function pode(){return !!(window.IPT_PODE&&IPT_PODE('conversa'))}
  function aba(){var abas=document.querySelector('.ld-abas');if(!abas)return null;
    var bt=abas.querySelector('[data-ld="conversas"]'),sec=$('ld-conversas');
    if(!bt){bt=document.createElement('button');bt.dataset.ld='conversas';bt.textContent='Conversas';bt.onclick=function(){ldAba('conversas');carregar()};abas.appendChild(bt)}
    if(!sec){sec=document.createElement('section');sec.className='ld-painel';sec.id='ld-conversas';sec.hidden=true;var ref=$('ld-cuidado');ref.parentNode.insertBefore(sec,ref)}
    bt.hidden=!pode();return sec}
  function carregar(){var s=aba();if(!s||!pode())return;var sb=window.IPT_DB;if(!sb){desenhar();return}
    sb.from('conversas_pastorais').select('*').order('criado_em',{ascending:false}).limit(200).then(function(r){if(r.error){console.error(r.error);return}LISTA=r.data||[];desenhar()})}
  function quando(t){var d=new Date(t),dif=(Date.now()-d)/864e5;if(dif<1)return 'hoje';if(dif<2)return 'ontem';return 'há '+Math.floor(dif)+' dias'}
  function desenhar(){var s=$('ld-conversas');if(!s)return;
    var ab=LISTA.filter(function(c){return c.status!=='feita'}),vis=FILTRO==='abertas'?ab:LISTA.filter(function(c){return c.status==='feita'});
    s.innerHTML='<p class="ld-obs" style="margin:0 0 10px">Pedidos de conversa com o pastor. Fale com a pessoa pelo WhatsApp, combine um dos horários e marque aqui.</p>'+
      '<div class="cv-f"><button type="button" data-f="abertas" class="'+(FILTRO==='abertas'?'on':'')+'">A marcar e marcadas ('+ab.length+')</button><button type="button" data-f="feitas" class="'+(FILTRO==='feitas'?'on':'')+'">Feitas</button></div>'+
      (vis.length?vis.map(function(c){
        var st=c.status==='nova'?'A marcar':c.status==='marcada'?'Marcada':'Feita';
        var zap=(c.whatsapp||'').replace(/\D/g,'');if(zap&&zap.length<=11)zap='55'+zap;
        var msg='Olá, '+(c.nome||'').split(' ')[0]+'! Aqui é o pastor da IPT. Recebi seu pedido de conversa pelo app. Podemos combinar o horário?';
        return '<div class="cv-c"><h4>'+e(c.nome)+'<span class="cv-st '+c.status+'">'+st+'</span></h4><small>Pediu '+quando(c.criado_em)+' · '+(FORM[c.formato]||'Tanto faz')+'</small>'+
          (c.assunto?'<p class="cv-as">'+e(c.assunto)+'</p>':'')+
          '<ul class="cv-l">'+(c.opcoes||[]).map(function(o){var t=opTxt(o);return '<li class="'+(c.marcado_para===t?'on':'')+'">'+e(t)+'</li>'}).join('')+'</ul>'+
          (c.marcado_para&&!(c.opcoes||[]).some(function(o){return opTxt(o)===c.marcado_para})?'<p class="cv-as"><b>Marcado:</b> '+e(c.marcado_para)+'</p>':'')+
          '<div class="cv-ac">'+(zap?'<a class="p" href="https://wa.me/'+zap+'?text='+encodeURIComponent(msg)+'" target="_blank" rel="noopener">Chamar no WhatsApp</a>':'')+
          (c.status!=='feita'?'<button type="button" data-m="'+c.id+'">'+(c.status==='marcada'?'Mudar horário':'Marcar')+'</button>':'')+
          (c.status==='marcada'?'<button type="button" data-ok="'+c.id+'">Conversa feita</button>':'')+
          '<button type="button" class="x" data-x="'+c.id+'">Apagar</button></div></div>'}).join(''):'<p class="ld-vazio">'+(FILTRO==='abertas'?'Nenhum pedido de conversa por enquanto.':'Nenhuma conversa concluída ainda.')+'</p>');
    s.querySelectorAll('[data-f]').forEach(function(b){b.onclick=function(){FILTRO=b.dataset.f;desenhar()}});
    s.querySelectorAll('[data-m]').forEach(function(b){b.onclick=function(){marcar(b.dataset.m)}});
    s.querySelectorAll('[data-ok]').forEach(function(b){b.onclick=function(){mudar(b.dataset.ok,{status:'feita'},'Marcada como feita.')}});
    s.querySelectorAll('[data-x]').forEach(function(b){b.onclick=function(){if(confirm('Apagar este pedido de conversa? Não dá para desfazer.'))window.IPT_DB.from('conversas_pastorais').delete().eq('id',b.dataset.x).then(function(r){if(r.error){toast('Não foi possível apagar.');return}toast('Apagado.');carregar()})}});
  }
  function mudar(id,d,msg){window.IPT_DB.from('conversas_pastorais').update(d).eq('id',id).then(function(r){if(r.error){toast('Não foi possível salvar.');console.error(r.error);return}toast(msg);carregar()})}
  function marcar(id){var c=LISTA.filter(function(x){return x.id===id})[0];if(!c)return;
    var s=$('sh-cvMarcar');if(!s){s=document.createElement('div');s.className='sheet';s.id='sh-cvMarcar';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');document.body.appendChild(s)}
    s.innerHTML='<div class="alca"></div><h2>Marcar a conversa</h2><div class="sub">Com '+e(c.nome)+'. Escolha o horário combinado.</div><div class="chips grade uma" id="cpvEsc">'+
      (c.opcoes||[]).map(function(o){var t=opTxt(o);return '<button type="button" data-t="'+e(t)+'">'+e(t)+'</button>'}).join('')+'<button type="button" data-t="">Outro dia ou horário</button></div>'+
      '<div class="grupo" id="cpvOutroG" hidden><label for="cpvOutro">Dia e horário combinados</label><input class="campo" id="cpvOutro" placeholder="Ex.: Sex, 20/12 às 15h"></div>'+
      '<div class="rodape-sheet"><button type="button" class="bt-s" onclick="fecharSheet()">Cancelar</button><button type="button" class="bt-p" id="cpvMOk">Marcar</button></div>';
    var esc=null;s.querySelectorAll('#cpvEsc button').forEach(function(b){b.onclick=function(){s.querySelectorAll('#cpvEsc button').forEach(function(x){x.classList.toggle('on',x===b)});esc=b.dataset.t;$('cpvOutroG').hidden=esc!==''}});
    $('cpvMOk').onclick=function(){var t=esc===''?$('cpvOutro').value.trim():esc;if(!t){toast('Escolha o horário.');return}fecharSheet();mudar(id,{status:'marcada',marcado_para:t},'Conversa marcada: '+t+'.')};
    abrirSheet('sh-cvMarcar')}
  setInterval(function(){aba()},1500);setTimeout(aba,400);
})();
