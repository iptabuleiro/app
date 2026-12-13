/* Pregações: curtir e comentar (logados; o comentário aparece na hora; o admin e o autor podem apagar).
   Cada pregação também ganha link próprio: #pregacao/ID-do-YouTube */
(function(){
  var sb=window.IPT_DB;
  var $=function(id){return document.getElementById(id)};
  function e(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function A(){return window.IPT_AUTH||{}}
  function eu(){return ((A().sessao||{}).user||{}).id||null}
  function admin(){return (window.IPT_TEM||function(){return false})('admin')}
  function meuNome(){var p=A().perfil||{},u=(A().sessao||{}).user||{};return p.nome||(u.email||'').split('@')[0]||'Irmão(ã)'}
  function quando(t){var d=(Date.now()-new Date(t))/6e4;if(d<1)return 'agora';if(d<60)return Math.round(d)+' min';if(d<1440)return Math.round(d/60)+' h';var x=new Date(t);return ('0'+x.getDate()).slice(-2)+'/'+('0'+(x.getMonth()+1)).slice(-2)}

  var css=document.createElement('style');
  css.textContent='.pr-soc{border-top:1px solid var(--linha);margin-top:16px;padding-top:14px}.pr-bar{display:flex;gap:8px}.pr-bar button{display:flex;align-items:center;gap:6px;min-height:44px;padding:0 16px;border-radius:999px;background:var(--papel);font-weight:600;color:var(--v3)}'+
    '.pr-bar button svg{width:20px;height:20px}.pr-bar button.on{background:rgba(200,69,59,.1);color:#C8453B}.pr-com{margin-top:12px;display:flex;flex-direction:column;gap:8px}'+
    '.pr-c{background:var(--papel);border-radius:14px;padding:10px 12px;font-size:14px}.pr-c b{color:var(--v3);font-size:13px}.pr-c small{color:var(--t2);margin-left:6px}.pr-c p{margin-top:2px;white-space:pre-wrap}.pr-c .x{float:right;color:var(--tijolo);font-size:12px;font-weight:600}'+
    '.pr-novo{display:flex;gap:8px;margin-top:10px;align-items:flex-end}.pr-novo textarea{flex:1;min-height:44px;max-height:120px;border-radius:14px;background:var(--papel);padding:10px 12px;border:0;font:inherit;resize:none}.pr-novo button{min-height:44px;padding:0 16px;border-radius:12px;background:var(--v2);color:#fff;font-weight:600}'+
    '.ov-msg .pr-n{display:block;font-size:12px;color:var(--t2);margin-top:2px}';
  document.head.appendChild(css);

  var CORACAO='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7.5-4.6-9.5-9.3C1.1 8.3 3.2 4.5 7 4.5c2 0 3.5 1.1 5 2.9 1.5-1.8 3-2.9 5-2.9 3.8 0 5.9 3.8 4.5 7.2C19.5 16.4 12 21 12 21z"/></svg>';
  var CORACAO0='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7.5-4.6-9.5-9.3C1.1 8.3 3.2 4.5 7 4.5c2 0 3.5 1.1 5 2.9 1.5-1.8 3-2.9 5-2.9 3.8 0 5.9 3.8 4.5 7.2C19.5 16.4 12 21 12 21z"/></svg>';
  var BALAO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>';

  var sh=$('sh-msg');if(!sh)return;
  var box=document.createElement('div');box.className='pr-soc';box.id='prSoc';sh.appendChild(box);
  var atual=null,dados={curt:[],com:[]};

  function desenhar(){
    var minha=dados.curt.indexOf(eu())>=0,n=dados.curt.length;
    box.innerHTML='<div class="pr-bar"><button id="prCurtir" class="'+(minha?'on':'')+'" aria-pressed="'+minha+'">'+(minha?CORACAO:CORACAO0)+'<span>'+(n?n+' ':'')+(n===1?'curtida':n?'curtidas':'Curtir')+'</span></button>'+
      '<button id="prIrCom">'+BALAO+'<span>'+(dados.com.length||'')+' '+(dados.com.length===1?'comentário':'comentários')+'</span></button></div>'+
      '<div class="pr-com">'+dados.com.map(function(c){return '<div class="pr-c">'+((c.user_id===eu()||admin())?'<button class="x" data-id="'+c.id+'">Apagar</button>':'')+'<b>'+e(c.nome||'Irmão(ã)')+'</b><small>'+quando(c.criado_em)+'</small><p>'+e(c.texto)+'</p></div>'}).join('')+'</div>'+
      (eu()?'<div class="pr-novo"><textarea id="prTxt" maxlength="1000" placeholder="Escreva um comentário" aria-label="Comentário"></textarea><button id="prEnv">Enviar</button></div>'
           :'<button class="bt-s" id="prEntrar" style="width:100%;margin-top:10px">Entrar para curtir e comentar</button>');
    $('prCurtir').onclick=curtir;$('prIrCom').onclick=function(){var t=$('prTxt');if(t)t.focus();else entrar()};
    if($('prEnv'))$('prEnv').onclick=comentar;if($('prEntrar'))$('prEntrar').onclick=entrar;
    box.querySelectorAll('.pr-c .x').forEach(function(b){b.onclick=function(){if(!confirm('Apagar este comentário?'))return;sb.from('pregacao_comentarios').delete().eq('id',b.dataset.id).then(function(r){if(r.error){toast('Não conseguimos apagar.');return}carregar()})}});
  }
  function entrar(){var id=atual;if(window.exigirLogin)exigirLogin(function(){abrirPorId(id)},null)}
  function carregar(){
    if(!sb||!atual)return;var id=atual;
    Promise.all([sb.from('pregacao_curtidas').select('user_id').eq('pregacao',id),sb.from('pregacao_comentarios').select('id,user_id,nome,texto,criado_em').eq('pregacao',id).order('criado_em')]).then(function(r){
      if(id!==atual)return;dados.curt=(r[0].data||[]).map(function(x){return x.user_id});dados.com=r[1].data||[];desenhar()});
  }
  function curtir(){
    if(!eu())return entrar();var id=atual,minha=dados.curt.indexOf(eu())>=0;
    if(minha)dados.curt=dados.curt.filter(function(x){return x!==eu()});else dados.curt.push(eu());desenhar();
    (minha?sb.from('pregacao_curtidas').delete().eq('pregacao',id).eq('user_id',eu()):sb.from('pregacao_curtidas').insert({pregacao:id})).then(function(r){if(r.error){toast('Não conseguimos registrar.');carregar()}else contagens()});
    if(window.IPT_METRICA)IPT_METRICA('clique','curtir pregação',{pregacao:id,curtiu:!minha});
  }
  function comentar(){
    var t=$('prTxt').value.trim();if(!t)return;var b=$('prEnv');b.disabled=true;
    sb.from('pregacao_comentarios').insert({pregacao:atual,nome:meuNome(),texto:t}).then(function(r){b.disabled=false;if(r.error){console.error(r.error);toast('Não conseguimos enviar.');return}carregar();contagens()});
  }

  // abre a pregação pelo link
  function abrirPorId(id){var i=(window.SERVO||[]).map(function(m){return m[4]}).indexOf(id);if(i<0){toast('Pregação não encontrada');return}abrirMsg(i)}
  function social(chave,rota,titulo){atual=chave;dados={curt:[],com:[]};box.innerHTML='';carregar();if(window.IPT_LINK)IPT_LINK.marcar(rota,titulo,'sh-msg')}
  var am=window.abrirMsg;
  window.abrirMsg=function(i){window.IPT_MSG_AUDIO=null;var ed0=$('msgEd');if(ed0)ed0.hidden=true;var yt=$('msgYT');if(yt)yt.hidden=false;am.apply(this,arguments);var m=SERVO[i];capaMsg('https://i.ytimg.com/vi/'+m[4]+'/hqdefault.jpg',null);social(m[4],'pregacao/'+m[4],m[1]+' · '+m[2])};
  // pregação em áudio (lançada pelo app ou do podcast)
  window.IPT_ABRIR_AUDIO=function(x){window.msgAt=null;window.IPT_MSG_AUDIO=x;
    $('msgN').textContent=x.serie?x.serie:(x.fonte==='spotify'?'Podcast da IPT':'Pregação');$('msgT').textContent=x.titulo;
    $('msgR').textContent=[x.ref,x.pregador,x.data?x.data.split('-').reverse().join('/'):''].filter(Boolean).join(' · ');
    var yt=$('msgYT');if(yt){yt.hidden=!x.yt;if(x.yt)yt.href='https://www.youtube.com/watch?v='+x.yt}
    capaMsg(x.capa,x);abrirSheet('sh-msg');social(x.chave,'audio/'+encodeURIComponent(x.chave),x.titulo);
    // quem lança pregações pode corrigir ou apagar a gravação
    var ed=$('msgEd');if(!ed){ed=document.createElement('button');ed.type='button';ed.id='msgEd';ed.className='bt-s';ed.style.cssText='width:100%;margin:10px 0 0';ed.textContent='Editar ou apagar esta pregação';var r0=$('msgR');r0.parentNode.insertBefore(ed,r0.nextSibling)}
    ed.hidden=!(x.id&&window.IPT_PODE_LANCAR&&IPT_PODE_LANCAR());ed.onclick=function(){if(window.IPT_EDITAR_PREGACAO)IPT_EDITAR_PREGACAO(x)}};
  function capaMsg(u,x){var c=$('msgCapa');if(!c){c=document.createElement('div');c.id='msgCapa';c.style.cssText='aspect-ratio:16/9;border-radius:16px;background:var(--v3) center/cover no-repeat;margin:46px 0 12px;position:relative';var h=$('msgN');h.parentNode.insertBefore(c,h)}
    c.hidden=!u&&!(x&&x.id&&window.IPT_PODE_LANCAR&&IPT_PODE_LANCAR());c.style.backgroundImage=u?'url("'+u+'")':'';
    c.innerHTML=(x&&x.id&&window.IPT_PODE_LANCAR&&IPT_PODE_LANCAR())?'<button type="button" style="position:absolute;right:8px;bottom:8px;background:rgba(255,255,255,.9);border-radius:10px;padding:6px 10px;font-weight:600;font-size:13px;color:var(--v3)">'+(u?'Trocar capa':'Pôr capa')+'</button>':'';
    var b=c.querySelector('button');if(b)b.onclick=function(){IPT_TROCAR_CAPA(x,function(i){capaMsg(i.capa,i)})}}
  if(window.IPT_LINK)IPT_LINK.registrar('pregacao',function(p){abrirPorId(p[0])});
  else document.addEventListener('DOMContentLoaded',function(){if(window.IPT_LINK)IPT_LINK.registrar('pregacao',function(p){abrirPorId(p[0])})});

  // contagens na lista
  function contagens(){
    if(!sb)return;Promise.all([sb.from('pregacao_curtidas').select('pregacao'),sb.from('pregacao_comentarios').select('pregacao')]).then(function(r){
      var c={},k={};(r[0].data||[]).forEach(function(x){c[x.pregacao]=(c[x.pregacao]||0)+1});(r[1].data||[]).forEach(function(x){k[x.pregacao]=(k[x.pregacao]||0)+1});
      document.querySelectorAll('#ovServo .ov-msg').forEach(function(b,i){var m=SERVO[i];if(!m)return;var s=b.querySelector('.pr-n');var t=[c[m[4]]?c[m[4]]+' ♥':'',k[m[4]]?k[m[4]]+(k[m[4]]===1?' comentário':' comentários'):''].filter(Boolean).join(' · ');
        if(!t){if(s)s.remove();return}if(!s){s=document.createElement('span');s.className='pr-n';b.querySelector('div').appendChild(s)}s.textContent=t})});
  }
  var ls=window.listarServo;window.listarServo=function(){ls.apply(this,arguments);contagens()};
  contagens();
})();
