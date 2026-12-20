/* Lembrete do cadastro de membro.
   Aparece só para quem a liderança marcou como "membro" e ainda não fez o cadastro no rol.
   Some sozinho depois que o cadastro é salvo. No máximo uma vez a cada 8 horas. */
(function(){
  var K='ipt_lembrete_cad', INTERVALO=8*3600*1000, feito=false;
  function $(id){return document.getElementById(id)}
  function ultimo(){try{return +localStorage.getItem(K)||0}catch(x){return 0}}
  function marcar(){try{localStorage.setItem(K,String(Date.now()))}catch(x){}}
  function eMembro(p){if(!p||p.papel==='pendente')return false;return p.papel==='membro'||(p.funcoes||[]).indexOf('membro')>=0}

  var css=document.createElement('style');
  css.textContent='#sh-lembCad .lc-ic{width:56px;height:56px;border-radius:16px;background:var(--papel);color:var(--v2);display:grid;place-items:center;margin:4px 0 10px}'+
    '#sh-lembCad p{font-size:16px;line-height:1.5;color:var(--v3);margin:0 0 10px}#sh-lembCad ul{margin:4px 0 14px;padding-left:20px;color:var(--v3);line-height:1.6}'+
    '#sh-lembCad .lc-obs{font-size:14px;color:var(--t2)}#sh-lembCad .bt-p{width:100%;margin-top:6px}#sh-lembCad .lc-dep{display:block;width:100%;margin-top:10px;min-height:46px;background:none;border:0;color:var(--v2);font:inherit;font-weight:600}';
  document.head.appendChild(css);

  var sh=document.createElement('div');sh.className='sheet';sh.id='sh-lembCad';sh.setAttribute('role','dialog');sh.setAttribute('aria-modal','true');sh.setAttribute('aria-labelledby','lcTit');
  sh.innerHTML='<div class="alca"></div>'+
    '<div class="lc-ic"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M7.5 17.5c1-2 2.6-3 4.5-3s3.5 1 4.5 3"/></svg></div>'+
    '<h2 id="lcTit">Falta o seu cadastro de membro</h2>'+
    '<p>Você é membro da IPT, e o seu cadastro ajuda a liderança a cuidar de você e da sua família:</p>'+
    '<ul><li>manter o rol de membros em dia;</li><li>lembrar aniversários e datas importantes;</li><li>acompanhar visitas e orar por vocês pelo nome.</li></ul>'+
    '<p class="lc-obs">Leva poucos minutos. Os seus dados ficam guardados com segurança e não aparecem para os outros membros.</p>'+
    '<button type="button" class="bt-p" id="lcIr">Fazer meu cadastro agora</button>'+
    '<button type="button" class="lc-dep" id="lcDep">Lembrar depois</button>';
  document.body.appendChild(sh);
  $('lcIr').onclick=function(){marcar();fecharSheet();setTimeout(function(){if(window.abrirCadastro)abrirCadastro()},350)};
  $('lcDep').onclick=function(){marcar();fecharSheet()};

  function verificar(){
    if(feito)return;
    var A=window.IPT_AUTH,ses=A&&A.sessao,p=A&&A.perfil;
    if(!ses||!p)return;
    feito=true;
    if(!eMembro(p))return;
    if(Date.now()-ultimo()<INTERVALO)return;
    var db=window.IPT_DB;if(!db)return;db.rpc('eu_tenho_cadastro').then(function(r){
      if(r.error){console.error(r.error);return}
      if(r.data===true)return;
      // não interromper quem já está preenchendo o cadastro ou com outra janela aberta
      var cad=$('v-cad');if(cad&&cad.classList.contains('on'))return;
      if(document.querySelector('.sheet.on'))return setTimeout(function(){feito=false;verificar()},20000);
      abrirSheet('sh-lembCad');
    },function(){});
  }
  var n=0,t=setInterval(function(){n++;verificar();if(feito||n>40)clearInterval(t)},1500);
  // quando a pessoa entra no app depois (login no meio da visita)
  setInterval(function(){if(!feito)verificar()},5000);
  // aberto pelo lembrete no celular (./#cadastro)
  function pelaHash(){if(location.hash==='#cadastro'){history.replaceState(null,'',location.pathname+location.search.replace(/[?&]nl=[^&]*/,'')+'#inicio');var n=0,t=setInterval(function(){var A=window.IPT_AUTH;if((A&&A.perfil&&window.abrirCadastro)||++n>20){clearInterval(t);if(window.abrirCadastro){marcar();abrirCadastro()}}},600)}}
  addEventListener('hashchange',pelaHash);setTimeout(pelaHash,300);
  window.IPT_LEMBRETE_CAD=function(){try{localStorage.removeItem(K)}catch(x){}feito=false;verificar()};
})();
