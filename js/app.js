
function toast(m,ms){var e=document.getElementById('toast');if(!e)return;e.textContent=m;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(function(){e.classList.remove('on')},ms||1800)}
function abrirInicio(){document.getElementById('entrada').classList.add('escondida');document.getElementById('inicio').classList.remove('escondida');document.querySelector('meta[name=theme-color]').content='#F4EFE6';window.scrollTo(0,0);iniciarCarrossel();abrirPlayer()}
function voltarEntrada(){document.getElementById('inicio').classList.add('escondida');document.getElementById('entrada').classList.remove('escondida');document.querySelector('meta[name=theme-color]').content='#0F2A1F'}
var dias=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
document.getElementById('dia').textContent=new Date().getDay()===0?'Hoje é dia do Senhor · vamos juntos adorá-lo':'Versículo do dia · '+dias[new Date().getDay()];
function copiar(txt,msg){try{navigator.clipboard.writeText(txt).then(function(){toast(msg)},function(){toast(msg)})}catch(e){toast(msg)}}
/* Todo compartilhamento leva, embaixo, o nome da igreja e o link do app (para divulgar o app). */
var APP_URL='https://iptabuleiro.github.io/app/';
function partilhar(titulo,corpo,url,msg){
  var link=url||APP_URL,txt=(corpo?corpo+'\n\n':'')+'Igreja Presbiteriana do Tabuleiro · IPT\n'+link;
  var copia=function(){copiar(txt,msg||'Copiado. É só colar na conversa.')};
  if(navigator.share){navigator.share({title:titulo||'IPT',text:txt}).catch(function(e){if(!e||e.name!=='AbortError')copia()})}else copia();
}
window.IPT_PARTILHAR=partilhar;
function compartilhar(){
  var q=document.querySelector('#v-inicio .verso blockquote'),c=document.querySelector('#v-inicio .verso cite');
  var v=q?q.textContent.trim():'',r=c?c.textContent.trim():'';
  v=v.replace(/^“|”$/g,'');
  (window.IPT_PARTILHAR||partilhar)('Versículo do dia',(v?'“'+v+'”':'')+(r?' '+r+' (NAA)':''),APP_URL,'Versículo copiado para compartilhar',{tipo:'versiculo',rotulo:'Versículo do dia',texto:v,ref:r?r+' · NAA':''})}
function copiarPix(){copiar(document.getElementById('pix').textContent.replace(/\D/g,''),'Chave Pix copiada')}
/* música */
var faixas=[['Soli Deo Gloria','Coletânea IPT'],['Cantamos no culto','Playlist da IPT'],['Para o dia a dia','Playlist da IPT']],f=0,tocando=false;
var play='<path d="M8 5.5v13a1 1 0 0 0 1.5.9l10.4-6.5a1 1 0 0 0 0-1.8L9.5 4.6A1 1 0 0 0 8 5.5z"/>',pause='<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>';
var prog=0,ti=null;
function tocar(){tocando=!tocando;document.getElementById('ppIcon').innerHTML=tocando?pause:play;document.getElementById('player').classList.toggle('tocando',tocando);document.getElementById('plAba').classList.toggle('tocando',tocando);document.getElementById('faixaSub').textContent=tocando?faixas[f][1]:faixas[f][1]+' · pausado';
  clearInterval(ti);if(tocando){ti=setInterval(function(){prog=(prog+1)%100;document.getElementById('prog').style.width=prog+'%'},700)}}
function proxima(){f=(f+1)%faixas.length;prog=0;document.getElementById('prog').style.width='0';document.getElementById('faixa').textContent=faixas[f][0];document.getElementById('faixaSub').textContent=faixas[f][1]+(tocando?'':' · pausado')}
/* carrossel do mural */
var tr=document.getElementById('trilho'),pts=document.getElementById('pontos'),n=0,atual=0,timer=null,iniciado=false;
// os quadros visíveis (o editor do mural rotativo pode esconder ou acrescentar quadros)
function quadros(){return [].filter.call(tr.children,function(x){return !x.hidden&&x.style.display!=='none'})}
function montarPontos(){pts.innerHTML='';n=quadros().length;for(var i=0;i<n;i++){(function(k){var b=document.createElement('button');b.setAttribute('aria-label','Aviso '+(k+1));b.onclick=function(){ir(k);reiniciar()};pts.appendChild(b)})(i)}pts.hidden=n<2}
montarPontos();
window.IPT_CARROSSEL_REFAZER=function(){montarPontos();tr.scrollLeft=0;marcar(0);if(iniciado)reiniciar()};
function marcar(k){atual=k;[].forEach.call(pts.children,function(b,j){b.classList.toggle('on',j===k)})}
function ir(k){tr.scrollTo({left:k*tr.clientWidth,behavior:'smooth'});marcar(k)}
tr.addEventListener('scroll',function(){var k=Math.round(tr.scrollLeft/tr.clientWidth);if(k!==atual)marcar(k)},{passive:true});
function reiniciar(){clearInterval(timer);if(n<2)return;timer=setInterval(function(){ir((atual+1)%n)},4500)}
tr.addEventListener('pointerdown',reiniciar);
function iniciarCarrossel(){if(iniciado)return;iniciado=true;marcar(0);reiniciar()}
marcar(0);
/* painel da programação: destaca o próximo momento do domingo */
function progDomingo(){var q=document.getElementById('pgQuando');if(!q)return;var its=document.querySelectorAll('#pgLinha .pg-it'),d=new Date(),hm=d.getHours()*100+d.getMinutes(),dom=d.getDay()===0,alvo=-1,agora=false;
  its.forEach(function(e,k){e.classList.remove('prox','foi');if(!dom)return;var i=+e.dataset.i,f=+e.dataset.f;if(hm>=f)e.classList.add('foi');else if(alvo<0){alvo=k;agora=hm>=i}});
  if(alvo>=0)its[alvo].classList.add('prox');
  var dias=(7-d.getDay())%7,txt;if(dom&&alvo>=0)txt=agora?'Acontecendo agora':'Hoje';else if(dom||dias===0)txt='Domingo que vem';else if(dias===1)txt='Amanhã';else txt='Em '+dias+' dias';
  if(dom&&alvo<0){dias=7;its.forEach(function(e){e.classList.remove('foi')})}
  q.textContent=txt;q.classList.toggle('agora',agora)}
progDomingo();setInterval(progDomingo,60000);

var plTimer;
function recolherPlayer(){clearTimeout(plTimer);document.getElementById('player').classList.add('recolhido');document.getElementById('plAba').classList.add('on')}
function abrirPlayer(){document.getElementById('player').classList.remove('recolhido');document.getElementById('plAba').classList.remove('on');agendarRecolher()}
function agendarRecolher(){clearTimeout(plTimer);plTimer=setTimeout(recolherPlayer,5000)}
document.getElementById('player').addEventListener('click',function(e){if(!e.target.closest('.rec'))agendarRecolher()});
window.addEventListener('scroll',function(){if(!document.getElementById('player').classList.contains('recolhido')&&window.scrollY>60)recolherPlayer()},{passive:true});

var vels=[1,1.25,1.5,2],vi=0;
function mudarVel(){vi=(vi+1)%vels.length;var v=vels[vi],t=(v+'').replace('.',',')+'x',b=document.getElementById('plVel');b.textContent=t;b.classList.toggle('mais',v!==1);b.setAttribute('aria-label','Velocidade de reprodução: '+t);var au=document.querySelector('audio');if(au)au.playbackRate=v;toast('Velocidade '+t)}

var TAM=[.9,1,1.1,1.2],TROT=['Menor','Normal','Maior','Bem maior'],tamI=1;
try{var tv=localStorage.getItem('ipt-tam');if(tv!==null&&+tv>=0&&+tv<TAM.length)tamI=+tv}catch(e){}
function aplicarTam(){document.querySelectorAll('.vista,.sheet').forEach(function(v){v.style.zoom=TAM[tamI]});document.body.classList.toggle('letra-grande',tamI>=2);var r=document.getElementById('tamRot');if(r)r.textContent=TROT[tamI];document.querySelectorAll('.tam .menor').forEach(function(b){b.disabled=tamI===0});document.querySelectorAll('.tam .maior').forEach(function(b){b.disabled=tamI===TAM.length-1})}
function tamLetra(d){tamI=Math.max(0,Math.min(TAM.length-1,tamI+d));try{localStorage.setItem('ipt-tam',tamI)}catch(e){}aplicarTam()}
var tamT;function abrirTam(){var p=document.getElementById('tamPop');p.classList.toggle('on');clearTimeout(tamT);tamT=setTimeout(function(){p.classList.remove('on')},4000)}
document.addEventListener('click',function(e){var p=document.getElementById('tamPop');if(p&&p.classList.contains('on')&&!e.target.closest('#tamPop,.aa'))p.classList.remove('on')});
aplicarTam();
/* ===== navegação entre vistas ===== */
function mostrar(v){
  if(v==='culto'&&!cdDia&&typeof abrirCulto==='function'){abrirCulto();return}
  document.querySelectorAll('.vista').forEach(function(m){m.hidden=(m.id!=='v-'+v)});
  document.querySelectorAll('.nav button').forEach(function(b){b.classList.toggle('on',b.dataset.v===v)});
  window.scrollTo(0,0);
}
function aba(a){
  document.querySelectorAll('.seg button').forEach(function(b){b.classList.toggle('on',b.dataset.aba===a)});
  document.getElementById('aba-graca').hidden=a!=='graca';
  document.getElementById('aba-semana').hidden=a!=='semana';
}
function esc(t){return String(t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var IC={
  cabelo:'<path d="M6 4l12 16M18 4L6 20"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/>',
  dente:'<path d="M7 3c-2.5 0-4 2-4 4.5 0 3 1.5 4.5 2 7 .5 3 1 6.5 2.5 6.5S9 17 12 17s3 4 4.5 4S18.5 17.5 19 14.5c.5-2.5 2-4 2-7C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3z"/>',
  lei:'<path d="M12 3v18M5 21h14M5 7h14M5 7l-3 7a3.5 3.5 0 0 0 6 0zM19 7l-3 7a3.5 3.5 0 0 0 6 0z"/>',
  bazar:'<path d="M4 8l2-4h12l2 4M4 8h16v12H4zM9 12a3 3 0 0 0 6 0"/>',
  kids:'<circle cx="12" cy="7" r="3"/><path d="M5 21c0-4 3-7 7-7s7 3 7 7M8 3.5 6 2M16 3.5 18 2"/>',
  livro:'<path d="M2 4h7a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H2zM22 4h-7a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h8z"/>',
  musica:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  pc:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  panela:'<path d="M4 11h16v5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM2 11h20M9 7c0-1 1-1.5 1-3M14 7c0-1 1-1.5 1-3"/>',
  mao:'<path d="M18 11V6a2 2 0 0 0-4 0v5M14 10V4a2 2 0 0 0-4 0v6M10 10.5V6a2 2 0 0 0-4 0v8a8 8 0 0 0 16 0v-3a2 2 0 0 0-4 0"/>',
  porta:'<path d="M5 21V4a1 1 0 0 1 1-1h9l4 2v16M3 21h18M14 12v.5"/><path d="M15 3v18"/>',
  mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/>',
  orar:'<path d="M12 3c-1.5 2-3 4.5-3 8v5l-4 3v2h7M12 3c1.5 2 3 4.5 3 8v5l4 3v2h-7M12 3v18"/>',
  camera:'<path d="M3 8a2 2 0 0 1 2-2h2.5l1.5-2h6l1.5 2H19a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.5"/>',
  ferramenta:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
  coracao:'<path d="M12 21s-7-4.4-9.3-9A5.2 5.2 0 0 1 12 6a5.2 5.2 0 0 1 9.3 6c-2.3 4.6-9.3 9-9.3 9z"/>',
  graca:'<path d="M12 21V11"/><path d="M12 11c0-4 3-7 8-7 0 4-3 7-8 7z"/><path d="M12 13c0-3-2.5-5.5-7-5.5 0 3 2.5 5.5 7 5.5z"/>'
};
var SETA='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',CHECK='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
function svg(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(IC[k]||IC[String(k).replace(/\d+$/,'')]||IC.coracao)+'</svg>'}

/* ===== De Graça ===== */
var estacoes=[]; // vêm da engrenagem › Oficinas e De Graça (js/servir-dados.js)
function listarEstacoes(){
  document.getElementById('listaEstacoes').innerHTML=estacoes.map(function(e){
    var st=e.livre?'<span>'+(e.txt||'Aberto a todos, sem agendar')+'</span>':e.aviso?'<span>Toda criança é bem-vinda</span>':e.vagas>0?'<span class="vagas">'+e.vagas+' vagas</span>':'<span class="lot">Vagas esgotadas</span>';
    var acao=e.livre?'':e.aviso?'abrirCriancas()':e.vagas>0?'abrirAgenda(\''+e.id+'\')':'';
    return '<div class="estacao'+(acao?' clic':'')+'"'+(acao?' role="button" tabindex="0" onclick="'+acao+'"':'')+'><span class="ic">'+svg(e.id)+'</span><div><b>'+e.nome+'</b>'+st+'</div>'+(acao?'<span class="ir" aria-hidden="true">'+SETA+'</span>':'')+'</div>';
  }).join('');
}
listarEstacoes();

/* ===== Oficinas semanais ===== */
var oficinas=[]; // vêm da engrenagem › Oficinas e De Graça (js/servir-dados.js)
function listarOficinas(){
  document.getElementById('listaOficinas').innerHTML=oficinas.map(function(o){
    var ok=o.vagas>0;
    return '<div class="oficina'+(ok?' clic':'')+'"'+(ok?' role="button" tabindex="0" onclick="abrirOficina(\''+o.id+'\')"':'')+'><span class="ic">'+svg(o.ic)+'</span><div><b>'+o.nome+'</b><span>'+o.quando+'</span><span>'+o.publico+' · '+(ok?'<em>'+o.vagas+' vagas</em>':'<em style="color:var(--tijolo)">turma cheia</em>')+'</span></div>'+(ok?'<span class="ir terra" aria-hidden="true">'+SETA+'</span>':'')+'</div>';
  }).join('');
}
listarOficinas();
var ofEsc=null;
function campo(id,rot,tipo,attrs){return '<div class="grupo"><label for="'+id+'">'+rot+'</label><input class="campo'+(tipo==='tel'?' zap':'')+'" id="'+id+'" '+(tipo==='tel'?'inputmode="tel" placeholder="(82) 9 0000-0000"':tipo==='date'?'type="date"':'')+' '+(attrs===undefined?'required':attrs)+'></div>'}
function abrirOficina(id){
  ofEsc=oficinas.filter(function(o){return o.id===id})[0];
  document.getElementById('ofTit').textContent=ofEsc.nome;
  document.getElementById('ofSub').textContent=ofEsc.quando+' · '+ofEsc.publico;
  var h='';
  if(ofEsc.infantil){
    h+=campo('fNome','Nome e sobrenome da criança')+campo('fNasc','Data de nascimento','date');
    h+='<div class="grupo"><label for="fAno">Ano escolar</label><select class="campo" id="fAno" required><option value="">Escolha</option>'+['1º ano','2º ano','3º ano','4º ano','5º ano','6º ano','7º ano'].map(function(a){return '<option>'+a+'</option>'}).join('')+'</select></div>';
    h+=campo('fEscola','Escola (opcional)','text','')+campo('fResp','Nome e sobrenome do responsável')+campo('fZap','WhatsApp do responsável','tel');
  }else{
    h+=campo('fNome','Nome e sobrenome')+campo('fZap','WhatsApp','tel');
    if(ofEsc.nasc)h+=campo('fNasc','Data de nascimento','date');
  }
  if(ofEsc.extra)h+='<div class="grupo"><span class="tit">'+ofEsc.extra[0]+'</span><div class="chips">'+ofEsc.extra[1].map(function(x){return '<button type="button">'+x+'</button>'}).join('')+'</div></div>';
  document.getElementById('ofCampos').innerHTML=h;
  document.getElementById('ofResp').textContent=ofEsc.infantil?'Como responsável pela criança, ':'';
  document.getElementById('ofLi').textContent=ofEsc.infantil?'li':'Li';
  document.querySelectorAll('#ofCampos .chips button').forEach(function(b){b.onclick=function(){b.classList.toggle('on')}});
  ligarZap(document.getElementById('sh-oficina'));
  document.querySelectorAll('#ofForm input,#ofForm select').forEach(function(i){i.addEventListener('input',validarOficina);i.addEventListener('change',validarOficina)});
  validarOficina();abrirSheet('sh-oficina');
}
function validarOficina(){var ok=true;document.querySelectorAll('#ofForm [required]').forEach(function(i){if(i.type==='checkbox'?!i.checked:!i.value.trim())ok=false;if(i.classList.contains('zap')&&i.value.replace(/\D/g,'').length<10)ok=false});document.getElementById('ofBtn').disabled=!ok}
function confirmarOficina(e){e.preventDefault();if(document.getElementById('ofBtn').disabled)return;ofEsc.vagas--;listarOficinas();
  document.getElementById('tkOf').textContent=ofEsc.nome;document.getElementById('tkOfQuando').textContent=ofEsc.quando;
  document.getElementById('of-form').hidden=true;document.getElementById('of-ok').hidden=false;sheetAberta.scrollTop=0}

/* ===== sheets ===== */
var sheetAberta=null;
var sheetPilha=[];
function abrirSheet(id){var nova=document.getElementById(id);if(sheetAberta&&nova&&sheetAberta!==nova&&sheetAberta.classList.contains('on')){sheetPilha.push(sheetAberta);sheetAberta.style.zIndex=''}sheetPilha=sheetPilha.filter(function(x){return x!==nova});sheetAberta=nova;if(sheetAberta&&sheetPilha.length)sheetAberta.style.zIndex=String(60+sheetPilha.length*2);if(sheetAberta&&!sheetAberta.querySelector(':scope > .sh-x')){var x=document.createElement('button');x.type='button';x.className='sh-x';x.setAttribute('aria-label','Fechar');x.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';x.onclick=function(){fecharSheet()};sheetAberta.insertBefore(x,sheetAberta.firstChild)}sheetAberta.classList.add('on');document.getElementById('fundoSheet').classList.add('on');document.body.style.overflow='hidden'}
function fecharSheet(){if(!sheetAberta)return;sheetAberta.classList.remove('on');var s=sheetAberta;sheetAberta=null;s.style.zIndex='';
  /* uma janela aberta por cima de outra: ao fechar, volta para a de baixo */
  while(sheetPilha.length){var a=sheetPilha.pop();if(a.classList.contains('on')){sheetAberta=a;break}}
  if(!sheetAberta){document.getElementById('fundoSheet').classList.remove('on');document.body.style.overflow=''}
  setTimeout(function(){resetSheet(s)},350)}
document.addEventListener('keydown',function(e){if(e.key==='Escape'){if(document.getElementById('sh-termo').classList.contains('on'))fecharTermo();else fecharSheet()}});
function resetSheet(s){
  if(s.id==='sh-agendar'){document.getElementById('ag-form').hidden=false;document.getElementById('ag-ok').hidden=true;s.querySelector('form').reset();horaEsc=null;validarAgenda()}
  if(s.id==='sh-conversa'){document.getElementById('cv-form').hidden=false;document.getElementById('cv-ok').hidden=true;document.getElementById('cvForm').reset();document.querySelectorAll('#cvDisp button,#cvTurno button').forEach(function(b){b.classList.remove('on')})}
  if(s.id==='sh-criancas'){document.getElementById('cr-form').hidden=false;document.getElementById('cr-ok').hidden=true;document.getElementById('crForm').reset();crQ=1;document.getElementById('crIdades').innerHTML='';desenharIdades()}
  if(s.id==='sh-oficina'){document.getElementById('of-form').hidden=false;document.getElementById('of-ok').hidden=true;document.getElementById('ofForm').reset()}
}
function ligarZap(raiz){raiz.querySelectorAll('.zap').forEach(function(z){if(z._ok)return;z._ok=1;z.addEventListener('input',function(){var d=z.value.replace(/\D/g,'').slice(0,11),o=d;if(d.length>2)o='('+d.slice(0,2)+') '+d.slice(2);if(d.length>3)o='('+d.slice(0,2)+') '+d.slice(2,3)+' '+d.slice(3);if(d.length>7)o='('+d.slice(0,2)+') '+d.slice(2,3)+' '+d.slice(3,7)+'-'+d.slice(7);z.value=o})})}

/* agendar De Graça */
var estEsc=null,horaEsc=null,HORAS=['8h00','8h30','9h00','9h30','10h00','10h30','11h00','11h30'];
function abrirAgenda(id){
  estEsc=estacoes.filter(function(e){return e.id===id})[0];horaEsc=null;
  document.getElementById('agTit').textContent=estEsc.nome;
  var ocup=id==='dente'?[0,1,2,4,5]:[1,4];
  document.getElementById('agHorarios').innerHTML=HORAS.map(function(h,i){return '<button type="button" '+(ocup.indexOf(i)>-1?'disabled':'')+' onclick="escHora(this,\''+h+'\')">'+h+'</button>'}).join('');
  validarAgenda();abrirSheet('sh-agendar');
}
function escHora(b,h){horaEsc=h;[].forEach.call(b.parentNode.children,function(x){x.classList.toggle('on',x===b)});validarAgenda()}
function validarAgenda(){var ok=horaEsc&&document.getElementById('agNome').value.trim()&&document.getElementById('agZap').value.replace(/\D/g,'').length>=10&&document.getElementById('agOk').checked;document.getElementById('agBtn').disabled=!ok}
ligarZap(document.getElementById('sh-agendar'));
['agNome','agZap','agOk'].forEach(function(id){document.getElementById(id).addEventListener('input',validarAgenda);document.getElementById(id).addEventListener('change',validarAgenda)});
function confirmarAgenda(e){e.preventDefault();if(document.getElementById('agBtn').disabled)return;
  estEsc.vagas--;listarEstacoes();
  document.getElementById('tkEst').textContent=estEsc.nome;
  document.getElementById('tkHora').textContent=(window.dgQuando?dgQuando():'Sábado')+' · '+horaEsc;
  document.getElementById('ag-form').hidden=true;document.getElementById('ag-ok').hidden=false;sheetAberta.scrollTop=0}

/* ===== Área de membros ===== */
function abaM(a){document.querySelectorAll('[data-mab]').forEach(function(b){b.classList.toggle('on',b.dataset.mab===a)});document.getElementById('mab-igreja').hidden=a!=='igreja';document.getElementById('mab-bairro').hidden=a!=='bairro'}
var ministerios=[
  ['kids','Crianças','EBD infantil e culto infantil','Servir as crianças'],
  ['porta','Recepção','Acolher quem chega','Servir na recepção'],
  ['musica','Música','Louvor e som nos cultos','Servir na música'],
  ['camera','Comunicação','Projeção, fotos, transmissão e redes sociais','Servir na comunicação'],
  ['ferramenta','3M','Melhorias e manutenção do espaço da igreja','Servir no 3M'],
  ['coracao','Visitação','Cuidado com quem precisa','Servir na visitação']
];
var coordBairro=[
  ['graca','De Graça','Um sábado por mês','Servir no De Graça'],
  ['livro','Reforço escolar','Oficina semanal','Servir no reforço escolar'],
  ['musica','Aula de violão','Oficina semanal','Servir na aula de violão'],
  ['pc','Informática básica','Oficina semanal','Servir na informática básica'],
  ['panela','Culinária','Oficina semanal','Servir na culinária'],
  ['mao','Trabalhos manuais','Oficina semanal','Servir nos trabalhos manuais']
];
function linhaCoord(m,i,tipo){return '<div class="ministerio clic" id="ln-'+tipo+i+'" role="button" tabindex="0" onclick="abrirConversa(\''+tipo+'\','+i+')"><span class="ic '+tipo+'">'+svg(m[0])+'</span><div><b>'+m[1]+'</b><span>'+m[2]+'</span></div><span class="ir '+(tipo==='bairro'?'terra':'')+'" id="bt-'+tipo+i+'" aria-hidden="true">'+SETA+'</span></div>'}
document.getElementById('listaMinisterios').innerHTML=ministerios.map(function(m,i){return linhaCoord(m,i,'igreja')}).join('');
document.getElementById('listaCoordBairro').innerHTML=coordBairro.map(function(m,i){return linhaCoord(m,i,'bairro')}).join('');
var cvAtual=null;
function abrirConversa(tipo,i){var m=(tipo==='igreja'?ministerios:coordBairro)[i];cvAtual={tipo:tipo,i:i,m:m};
  document.getElementById('cvTit').textContent=m[3];
  document.getElementById('cvCoord').textContent='';
  document.getElementById('cvDispGrupo').hidden=!(tipo==='bairro'&&i>0);
  validarInteresse();abrirSheet('sh-conversa')}
document.querySelectorAll('#cvDisp button,#cvTurno button').forEach(function(b){b.onclick=function(){b.classList.toggle('on')}});
function validarInteresse(){var ok=document.getElementById('cvNome').value.trim()&&emailOk(document.getElementById('cvEmail').value)&&document.getElementById('cvZap').value.replace(/\D/g,'').length>=10&&document.getElementById('cvOk').checked;document.getElementById('cvBtn').disabled=!ok}
['cvNome','cvZap','cvEmail','cvOk'].forEach(function(id){var e=document.getElementById(id);e.addEventListener('input',validarInteresse);e.addEventListener('change',validarInteresse)});
ligarZap(document.getElementById('sh-conversa'));
function enviarInteresse(e){e.preventDefault();if(document.getElementById('cvBtn').disabled)return;
  document.getElementById('cvOkTxt').textContent='A equipe vai falar com você pelo WhatsApp, e a confirmação chega no seu e-mail. Antes de qualquer escala vem uma conversa: queremos te conhecer.';
  var bt=document.getElementById('bt-'+cvAtual.tipo+cvAtual.i);bt.innerHTML=CHECK;bt.classList.add('feito');var ln=document.getElementById('ln-'+cvAtual.tipo+cvAtual.i);ln.onclick=null;ln.classList.remove('clic');ln.querySelector(':scope>div>span').textContent='Cadastro enviado · a equipe vai falar com você';
  document.getElementById('cv-form').hidden=true;document.getElementById('cv-ok').hidden=false;sheetAberta.scrollTop=0}
function duvidaZap(){window.open('https://wa.me/5582996210019','_blank','noopener')}

/* ===== Crianças no De Graça ===== */
var crQ=1;
function desenharIdades(){document.getElementById('crQtd').textContent=crQ;var box=document.getElementById('crIdades'),old=[].map.call(box.querySelectorAll('.cri'),function(r){return [r.querySelector('input').value,r.querySelector('select').value]}),h='';
  for(var i=0;i<crQ;i++){h+='<div class="cri"><input class="campo" placeholder="Nome da '+(i+1)+'ª criança" aria-label="Nome da criança '+(i+1)+'"><select aria-label="Idade da criança '+(i+1)+'"><option value="">Idade</option>'+Array.from({length:14},function(_,k){return '<option>'+k+(k===1?' ano':' anos')+'</option>'}).join('')+'</select></div>'}
  box.innerHTML=h;box.querySelectorAll('.cri').forEach(function(r,i){if(old[i]){r.querySelector('input').value=old[i][0];r.querySelector('select').value=old[i][1]}r.querySelector('input').addEventListener('input',validarCri);r.querySelector('select').addEventListener('change',validarCri)});validarCri()}
function qtdCri(d){crQ=Math.max(1,Math.min(8,crQ+d));desenharIdades()}
function validarCri(){var cs=[].every.call(document.querySelectorAll('#crIdades .cri'),function(r){return r.querySelector('input').value.trim()&&r.querySelector('select').value});var ok=cs&&document.getElementById('crNome').value.trim()&&document.getElementById('crZap').value.replace(/\D/g,'').length>=10&&document.getElementById('crOk').checked;document.getElementById('crBtn').disabled=!ok}
['crNome','crZap','crOk'].forEach(function(id){var e=document.getElementById(id);e.addEventListener('input',validarCri);e.addEventListener('change',validarCri)});
ligarZap(document.getElementById('sh-criancas'));
function abrirCriancas(){crQ=1;document.getElementById('crIdades').innerHTML='';desenharIdades();abrirSheet('sh-criancas')}
function confirmarCriancas(e){e.preventDefault();if(document.getElementById('crBtn').disabled)return;
  var ids=[].map.call(document.querySelectorAll('#crIdades .cri'),function(r){return r.querySelector('input').value.trim().split(' ')[0]+', '+r.querySelector('select').value});
  document.getElementById('crResumo').textContent=ids.join(' · ')+'. Esperamos vocês no '+(window.dgQuando?dgQuando().toLowerCase():'próximo De Graça')+'. A equipe pode falar com você pelo WhatsApp.';
  document.getElementById('cr-form').hidden=true;document.getElementById('cr-ok').hidden=false;sheetAberta.scrollTop=0}

/* ===== Cadastro para servir ===== */
document.querySelectorAll('.sugest').forEach(function(s){var c=document.getElementById(s.dataset.alvo);s.querySelectorAll('button').forEach(function(b){b.onclick=function(){if(b.dataset.outro){c.placeholder='Escreva aqui como você gostaria de servir';c.focus();return}var v=c.value.trim();if(v.toLowerCase().indexOf(b.textContent)>-1)return;c.value=v?v+', '+b.textContent:b.textContent.charAt(0).toUpperCase()+b.textContent.slice(1);validarServir()}})});
document.querySelectorAll('#chipsIgreja button').forEach(function(b){b.onclick=function(){document.querySelectorAll('#chipsIgreja button').forEach(function(x){x.classList.toggle('on',x===b)});document.getElementById('grupoOutraIgreja').hidden=b.textContent!=='de outra igreja';validarServir()}});
var DIAS=['S','T','Q','Q','S','S'],NOMESD=['Seg','Ter','Qua','Qui','Sex','Sáb'],TURNOS=['Manhã','Tarde','Noite'];
(function(){var g=document.getElementById('gradeDisp'),h='<span></span>'+DIAS.map(function(d){return '<span class="h">'+d+'</span>'}).join('');
  TURNOS.forEach(function(t,ti){h+='<span class="r">'+t+'</span>';DIAS.forEach(function(d,di){h+='<button type="button" aria-label="'+t+' '+di+'" data-t="'+ti+'" data-d="'+di+'"></button>'})});
  g.innerHTML=h;g.querySelectorAll('button').forEach(function(b){b.onclick=function(){b.classList.toggle('on');validarServir()}})})();
var pAtual=1;
function sel(q){return [].map.call(document.querySelectorAll(q),function(b){return b.textContent})}
function outraIgreja(){return !document.getElementById('grupoOutraIgreja').hidden}
function validarServir(){var n=document.getElementById('svNext');
  if(pAtual===1)n.disabled=!(document.getElementById('svGraca').value.trim()||document.getElementById('svOficina').value.trim());
  else if(pAtual===2)n.disabled=!(document.querySelectorAll('#gradeDisp button.on').length||document.getElementById('trocaGraca').classList.contains('on'));
  else n.disabled=!(document.getElementById('svOk').checked&&document.getElementById('svNome').value.trim()&&document.getElementById('svZap').value.replace(/\D/g,'').length>=10&&emailOk(document.getElementById('svEmail').value)&&(!outraIgreja()||document.getElementById('svIgreja').value.trim()))}
function emailOk(v){return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.trim())}
['svGraca','svOficina','svIgreja'].forEach(function(id){document.getElementById(id).addEventListener('input',validarServir)});
document.getElementById('svOk').addEventListener('change',validarServir);['svNome','svZap','svEmail'].forEach(function(id){document.getElementById(id).addEventListener('input',validarServir)});ligarZap(document.getElementById('sh-servir'));
document.getElementById('trocaGraca').addEventListener('click',validarServir);
function passo(d){
  if(pAtual===3&&d===1){document.getElementById('sv-passos').hidden=true;document.getElementById('sv-ok').hidden=false;document.getElementById('sh-servir').scrollTop=0;
    document.getElementById('cardVoluntario').innerHTML='<div class="status"><h3>Seu cadastro para servir</h3><ol class="etapas-v"><li class="feito"><div><b>Cadastro enviado</b><span>Hoje</span></div></li><li class="agora"><div><b>Conversa com a equipe</b><span>Aguardando contato</span></div></li><li><div><b>Preparação</b><span>Quando for preciso</span></div></li><li><div><b>Servir</b><span>No De Graça ou na sua oficina</span></div></li></ol></div>';return}
  if(pAtual===1&&d===-1){fecharSheet();return}
  pAtual+=d;
  document.querySelectorAll('#sv-passos [data-p]').forEach(function(x){x.hidden=+x.dataset.p!==pAtual});
  document.querySelectorAll('.prog-passos i').forEach(function(x,i){x.classList.toggle('on',i<pAtual)});
  document.getElementById('svVoltar').textContent=pAtual===1?'Cancelar':'Voltar';
  document.getElementById('svNext').textContent=pAtual===3?'Enviar cadastro':'Continuar';
  if(pAtual===3){var g=document.getElementById('svGraca').value.trim(),o=document.getElementById('svOficina').value.trim();
    var disp={};document.querySelectorAll('#gradeDisp button.on').forEach(function(b){var t=TURNOS[b.dataset.t];(disp[t]=disp[t]||[]).push(NOMESD[b.dataset.d])});
    var dt=Object.keys(disp).map(function(t){return t+': '+disp[t].join(', ')}).join(' · ')||'Nenhum horário semanal';
    var r=document.getElementById('svResumo');r.innerHTML='';
    [['No De Graça',g||(document.getElementById('trocaGraca').classList.contains('on')?'Onde for preciso':'Não por enquanto')],['Oficina que posso ensinar',o||'Nenhuma por enquanto'],['Disponibilidade',dt]].forEach(function(z){var dv=document.createElement('div'),s=document.createElement('small');s.textContent=z[0];dv.appendChild(s);dv.appendChild(document.createTextNode(z[1]));r.appendChild(dv)})}
  document.getElementById('sh-servir').scrollTop=0;validarServir();
}
validarServir();

/* ===== termo ===== */
(function(){var f=document.createElement('div');f.className='fundo-sheet';f.id='fundoTermo';f.style.zIndex=71;f.onclick=fecharTermo;document.body.appendChild(f)})();
function xEm(sh,fn){if(sh&&!sh.querySelector(':scope > .sh-x')){var x=document.createElement('button');x.type='button';x.className='sh-x';x.setAttribute('aria-label','Fechar');x.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';x.onclick=fn;sh.insertBefore(x,sh.firstChild)}}
function abrirTermo(){xEm(document.getElementById('sh-termo'),fecharTermo);document.getElementById('sh-termo').classList.add('on');document.getElementById('fundoTermo').classList.add('on');document.getElementById('sh-termo').scrollTop=0}
function fecharTermo(){document.getElementById('sh-termo').classList.remove('on');document.getElementById('fundoTermo').classList.remove('on')}

document.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('clic')){e.preventDefault();e.target.click()}});
/* ===== A OBRA ===== */
var AREAS=[
 {id:'sup',nome:'Piso superior',itens:[
  ['ok','Demolição das paredes'],['ok','Demolição do piso'],['ok','Contrapiso'],['ok','Construção das salas'],['ok','Piso granilite'],['ok','Hidráulica instalada'],['ok','Portas das salas'],['ok','Janelas das salas'],['ok','Elétrica das salas'],['ok','Ar-condicionado das salas'],['ok','Acabamento e pintura'],['ok','Forro das salas'],
  ['falta','Forro da área comum'],['falta','Reforma do telhado'],['falta','Instalação da caixa d’água no nível superior'],['falta','Ligar a hidráulica do piso superior'],['falta','Instalar louças do banheiro'],['falta','Instalar box do banheiro'],['falta','Lixamento e polimento do piso'],['falta','Vitrôs nas portas das salas'],['falta','Granilite na escada']]},
 {id:'inf',nome:'Piso inferior',itens:[
  ['ok','Demolição da cozinha'],['ok','Demolição dos banheiros'],['ok','Demolição do gabinete'],['ok','Construção da escada'],['ok','Construção do fosso do elevador'],['ok','Construção do gabinete'],['ok','Construção do berçário'],
  ['and','Construção dos banheiros'],['and','Construção da cozinha'],
  ['falta','Acabamento'],['falta','Elétrica'],['falta','Hidráulica']],obs:'O piso inferior está no reboco e com piso de barro.'},
 {id:'sal',nome:'Salão de culto',itens:[
  ['ok','Demolição das rotundas'],['ok','Demolição do forro do púlpito'],['ok','Demolição do piso'],['ok','Aterro para elevar o nível'],['ok','Contrapiso em concreto'],['ok','Aplicação do granilite'],
  ['and','Construção da fachada'],
  ['falta','Lixamento e polimento do piso'],['falta','Telhado'],['falta','Elétrica'],['falta','Forro'],['falta','Remoção das janelas'],['falta','Remoção da porta da frente'],['falta','Contrapiso do beco'],['falta','Pintura das paredes'],['falta','Estrutura de som'],['falta','Projeção'],['falta','Iluminação']]}
];
function contar(it){var c={ok:0,and:0,falta:0};it.forEach(function(x){c[x[0]]++});return c}
function barra(c,n){n=n||1;return '<i class="ok" style="width:'+(c.ok/n*100)+'%"></i><i class="and" style="width:'+(c.and/n*100)+'%"></i>'}
function desenharAndamento(){
  var tot={ok:0,and:0,falta:0},N=0;
  document.getElementById('obAreas').innerHTML=AREAS.map(function(a,ai){var c=contar(a.itens),n=a.itens.length;N+=n;tot.ok+=c.ok;tot.and+=c.and;tot.falta+=c.falta;
    var lis='',grp='';
    a.itens.forEach(function(x){var g=x[0]==='ok'?'Concluído':x[0]==='and'?'Em andamento':'A fazer';if(g!==grp){grp=g;lis+='<li class="sub-a">'+g+'</li>'}
      lis+='<li class="'+x[0]+'"><span class="st">'+(x[0]==='ok'?'✓':x[0]==='and'?'…':'')+'</span><span>'+esc(x[1])+'</span></li>'});
    if(a.obs)lis+='<li class="obs">'+esc(a.obs)+'</li>';
    return '<div class="area" id="ar-'+a.id+'"><button aria-expanded="false" onclick="abrirArea(this)"><div class="nm"><b>'+esc(a.nome)+'</b><span>'+c.ok+' de '+n+' etapas concluídas'+(c.and?' · '+c.and+' em andamento':'')+'</span><div class="mini">'+barra(c,n)+'</div></div><svg class="seta" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg></button><ul>'+lis+'</ul></div>'}).join('');
  document.getElementById('obFeitas').textContent=tot.ok;
  document.getElementById('obTotalTxt').textContent='de '+N+' etapas concluídas · '+tot.and+' em andamento';
  document.getElementById('obBarra').innerHTML=barra(tot,N);
  var pc=Math.round(tot.ok/N*100),el=document.getElementById('obraPct');if(el)el.textContent=tot.ok+' de '+N+' etapas concluídas';var bh=document.getElementById('obBarraHome');if(bh)bh.innerHTML=barra(tot,N);
}
desenharAndamento();
function abrirArea(b){var a=b.parentNode;a.classList.toggle('aberta');b.setAttribute('aria-expanded',a.classList.contains('aberta'))}
var FOTOS=[
 ['f04','sal','Contrapiso em concreto pronto','assets/obra/04.jpg'],
 ['f01','sal','Lona e tela de aço antes da concretagem','assets/obra/01.jpg'],
 ['f05','sal','Contrapiso sendo executado','assets/obra/05.jpg'],
 ['f03','sal','Compactação do aterro','assets/obra/03.jpg'],
 ['f02','sal','Aterro para elevar o nível do piso','assets/obra/02.jpg'],
 ['f07','sal','Demolição das rotundas','assets/obra/07.jpg'],
 ['f09','sal','Forro do púlpito removido','assets/obra/09.jpg'],
 ['f21','sup','Paredes novas no piso superior','assets/obra/21.jpg'],
 ['f18','sup','Fosso do elevador subindo','assets/obra/18.jpg'],
 ['f16','sup','Abertura da laje para o fosso do elevador','assets/obra/16.jpg'],
 ['f22','sup','Escoramento e nova elétrica','assets/obra/22.jpg'],
 ['f25','sup','Escoramento para retirar as paredes','assets/obra/25.jpg'],
 ['f26','sup','Piso superior aberto, sem as paredes antigas','assets/obra/26.jpg'],
 ['f29','sup','Irmãos acompanhando a obra','assets/obra/29.jpg'],
 ['f30','sup','Demolição das paredes','assets/obra/30.jpg'],
 ['f31','sup','Retirada das divisórias antigas','assets/obra/31.jpg'],
 ['f32','sup','Demolição de uma das antigas salas','assets/obra/32.jpg'],
 ['f14','sup','Demolição do piso superior','assets/obra/14.jpg'],
 ['f11','inf','Nova escada e fosso do elevador','assets/obra/11.jpg'],
 ['f15','inf','Forma da nova escada','assets/obra/15.jpg'],
 ['f12','inf','Novos ambientes do piso inferior','assets/obra/12.jpg'],
 ['f08','inf','Demolição da antiga cozinha','assets/obra/08.jpg'],
 ['f17','inf','Demolição de paredes','assets/obra/17.jpg'],
 ['f19','inf','Remoção do forro','assets/obra/19.jpg'],
 ['f06','ext','Fachada em construção','assets/obra/06.jpg'],
 ['f10','ext','Beco lateral, antes do novo contrapiso','assets/obra/10.jpg'],
 ['f13','ext','Beco lateral','assets/obra/13.jpg'],
 ['f27','antes','Fachada, antes da reforma','assets/obra/27.jpg'],
 ['f24','antes','Banheiro, antes da reforma','assets/obra/24.jpg'],
 ['f23','antes','Uma das salas, antes da reforma','assets/obra/23.jpg'],
 ['p1a','proj','Fachada com o muro de tijolo vazado','assets/projeto/op1-frente.jpg'],
 ['p1b','proj','Fachada sem o muro','assets/projeto/op1-frente-sem-muro.jpg'],
 ['p1c','proj','Entrada','assets/projeto/op1-entrada.jpg'],
 ['p1d','proj','Lateral com as janelas em arco','assets/projeto/op1-lateral.jpg'],
 ['p1e','proj','Planta do térreo: hall na torre, salão, anexo, gabinete, berçário, cozinha e banheiros','assets/projeto/op1-terreo.jpg'],
 ['p1f','proj','Planta do piso superior: salas e elevador','assets/projeto/op1-superior.jpg'],
];
var PROJ={nota:'Estudo preliminar atualizado. Depois vêm o anteprojeto e o projeto executivo.',grupos:{}};
var grupoProj=null;
function gruposProj(){var g=[];FOTOS.forEach(function(f){if(f[1]==='proj'&&f[4]&&g.indexOf(f[4])<0)g.push(f[4])});return g}
function desenharTrilho(){var t=document.getElementById('projTrilho');if(!t)return;var gs=gruposProj();if(gs.indexOf(grupoProj)<0)grupoProj=gs[0]||null;
  var op=document.getElementById('projOp');op.innerHTML=gs.length>1?gs.map(function(g){return '<button class="'+(g===grupoProj?'on':'')+'" data-g="'+esc(g)+'">'+esc(g)+'</button>'}).join(''):'';
  op.querySelectorAll('button').forEach(function(b){b.onclick=function(){grupoProj=b.dataset.g;desenharTrilho()}});
  var nt=document.getElementById('projNota');nt.textContent=(grupoProj&&PROJ.grupos&&PROJ.grupos[grupoProj])||'';nt.hidden=!nt.textContent;
  var l=FOTOS.filter(function(f){return f[1]==='proj'&&(!grupoProj||f[4]===grupoProj)});
  t.innerHTML=l.map(function(f){var pl=/planta/i.test(f[2]);return '<button'+(pl?' class="pl"':'')+' onclick="abrirFoto(\''+f[0]+'\',false,\'proj\')"><img loading="lazy" src="'+esc(f[3])+'" alt="'+esc(f[2])+'">'+(pl?'<span>'+esc(f[2].split(':')[0])+'</span>':'')+'</button>'}).join('');t.scrollLeft=0;
  var g=document.getElementById('projGeral');if(g)g.textContent=PROJ.nota||''}
var NOMEAREA={sal:'Salão de culto',sup:'Piso superior',inf:'Piso inferior',ext:'Fachada e áreas externas',antes:'Antes da reforma',proj:'Como vai ficar'};
var filtroOb='todas',listaVis=[],fIdx=0;
function desenharGaleria(){listaVis=FOTOS.filter(function(f){return filtroOb==='todas'||f[1]===filtroOb});
  document.getElementById('obGaleria').innerHTML=listaVis.map(function(f){return '<button onclick="abrirFoto(\''+f[0]+'\',true)" aria-label="'+esc(f[2])+'"><img loading="lazy" src="'+esc(f[3])+'" alt=""></button>'}).join('')}
document.getElementById('obFiltro').innerHTML=[['todas','Todas'],['proj','Como vai ficar'],['sal','Salão de culto'],['sup','Piso superior'],['inf','Piso inferior'],['ext','Fachada e externas'],['antes','Antes']].map(function(x,i){return '<button class="'+(i?'':'on')+'" data-f="'+x[0]+'">'+x[1]+'</button>'}).join('');
document.querySelectorAll('#obFiltro button').forEach(function(b){b.onclick=function(){filtroOb=b.dataset.f;document.querySelectorAll('#obFiltro button').forEach(function(x){x.classList.toggle('on',x===b)});desenharGaleria()}});
desenharGaleria();desenharTrilho();
var lbLista=[];
function abrirFoto(id,daGaleria,soProj){if(id==='render'){var p0=FOTOS.filter(function(f){return f[1]==='proj'});lbLista=p0;id=p0.length?p0[0][0]:''}else if(soProj){lbLista=FOTOS.filter(function(f){return f[1]==='proj'&&(!grupoProj||f[4]===grupoProj)})}else lbLista=daGaleria?listaVis:FOTOS;fIdx=lbLista.findIndex(function(f){return f[0]===id});if(fIdx<0){lbLista=FOTOS;fIdx=FOTOS.findIndex(function(f){return f[0]===id})}mostrarFoto();document.getElementById('lb').hidden=false;document.body.style.overflow='hidden'}
function mostrarFoto(){var f=lbLista[fIdx];document.getElementById('lbImg').src=f[3];document.getElementById('lbImg').alt=f[2];document.getElementById('lbLeg').textContent=f[2];document.getElementById('lbArea').textContent=(NOMEAREA[f[1]]||'')+(f[4]?' · '+f[4]:'')+' · '+(fIdx+1)+' de '+lbLista.length}
function passoFoto(d){fIdx=(fIdx+d+lbLista.length)%lbLista.length;mostrarFoto()}
function fecharFoto(){document.getElementById('lb').hidden=true;document.body.style.overflow=''}
document.addEventListener('keydown',function(e){if(document.getElementById('lb').hidden)return;if(e.key==='Escape')fecharFoto();if(e.key==='ArrowRight')passoFoto(1);if(e.key==='ArrowLeft')passoFoto(-1)});
(function(){var x0=null,el=document.getElementById('lb');el.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});el.addEventListener('touchend',function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>50)passoFoto(dx<0?1:-1);x0=null})})();

function agradecerPix(chave){try{navigator.clipboard.writeText(chave).catch(function(){})}catch(e){}
  xEm(document.getElementById('sh-obrigado'),fecharObrigado);document.getElementById('sh-obrigado').classList.add('on');document.getElementById('fundoObrigado').classList.add('on')}
function fecharObrigado(){document.getElementById('sh-obrigado').classList.remove('on');document.getElementById('fundoObrigado').classList.remove('on')}
function copiarPix(){agradecerPix(document.getElementById('pix').textContent.replace(/\D/g,''))}

function baixarDoc(n){toast(n+': arquivo em PDF a cadastrar')}
function irCremos(){mostrar('quem');qsAba('crer');var s=document.getElementById('qsSimb');if(s&&s.hidden)abrirSimbolos(document.querySelector('.qs-crer .qs-abre'));setTimeout(function(){var e=document.getElementById('qs-cremos');if(e)window.scrollTo({top:e.getBoundingClientRect().top+window.scrollY-16,behavior:'smooth'})},60)}
function abrirSimbolos(b){var s=document.getElementById('qsSimb'),a=s.hidden;s.hidden=!a;b.setAttribute('aria-expanded',a)}
function qsAba(a){document.querySelectorAll('.qs-abas button').forEach(function(b){b.classList.toggle('on',b.dataset.qs===a)});document.querySelectorAll('.qs-painel').forEach(function(p){p.hidden=p.id!=='qs-'+a});document.querySelectorAll('.qs-hi').forEach(function(i){i.classList.toggle('on',i.dataset.qs===a)})}

/* ===== Cuidado: oração e visita ===== */
function validarForm(fid,bid){var f=document.getElementById(fid),ok=true;f.querySelectorAll('[required]').forEach(function(i){if(i.type==='checkbox'?!i.checked:!i.value.trim())ok=false;if(i.classList.contains('zap')&&i.value.replace(/\D/g,'').length<10)ok=false});f.querySelectorAll('.zap:not([required])').forEach(function(i){var n=i.value.replace(/\D/g,'').length;if(n>0&&n<10)ok=false});document.getElementById(bid).disabled=!ok}
['orForm:orBtn','viForm:viBtn'].forEach(function(p){var a=p.split(':'),f=document.getElementById(a[0]);ligarZap(f);f.addEventListener('input',function(){validarForm(a[0],a[1])});f.addEventListener('change',function(){validarForm(a[0],a[1])})});
document.querySelectorAll('#viDias button,#viTurno button').forEach(function(b){b.addEventListener('click',function(){b.classList.toggle('on')})});
function abrirOracao(){abrirSheet('sh-oracao')}
function abrirVisita(){abrirSheet('sh-visita')}
function enviarOracao(e){e.preventDefault();if(document.getElementById('orBtn').disabled)return;document.getElementById('or-form').hidden=true;document.getElementById('or-ok').hidden=false;sheetAberta.scrollTop=0}
function enviarVisita(e){e.preventDefault();if(document.getElementById('viBtn').disabled)return;document.getElementById('vi-form').hidden=true;document.getElementById('vi-ok').hidden=false;sheetAberta.scrollTop=0}
(function(){var r=resetSheet;resetSheet=function(s){r(s);
  if(s.id==='sh-oracao'){document.getElementById('or-form').hidden=false;document.getElementById('or-ok').hidden=true;document.getElementById('orForm').reset();validarForm('orForm','orBtn')}
  if(s.id==='sh-visita'){document.getElementById('vi-form').hidden=false;document.getElementById('vi-ok').hidden=true;document.getElementById('viForm').reset();document.querySelectorAll('#viDias button,#viTurno button').forEach(function(b){b.classList.remove('on')});validarForm('viForm','viBtn')}
}})();
document.querySelectorAll('#orComp button').forEach(function(b){b.addEventListener('click',function(){document.querySelectorAll('#orComp button').forEach(function(x){x.classList.toggle('on',x===b)})})});
(function(){var r=resetSheet;resetSheet=function(s){r(s);if(s.id==='sh-oracao')document.querySelectorAll('#orComp button').forEach(function(x,i){x.classList.toggle('on',i===0)})}})();

/* ===== Mural ===== */
var agenda=[
 ['Domingo',[['9h30','Culto',''],['10h50','Escola Bíblica',''],['18h','Culto','']]],
 ['Segunda',[]],
 ['Terça',[['20h','Reunião de oração da SAF','Pelo Google Meet']]],
 ['Quarta',[['19h30','Pequenos grupos','Nas casas']]],
 ['Quinta',[]],
 ['Sexta',[]],
 ['Sábado',[]]
];
function montarAgenda(){var hoje=new Date().getDay();document.getElementById('muSemana').innerHTML=agenda.map(function(d,i){
  return '<div class="mu-dia'+(i===hoje?' hoje':'')+'"><h4>'+d[0]+(i===hoje?' <em>Hoje</em>':'')+'</h4>'+(d[1].length?d[1].map(function(e){return '<div class="mu-ev"><b>'+e[0]+'</b><span>'+e[1]+(e[2]?'<i>'+e[2]+'</i>':'')+'</span></div>'}).join(''):'<p class="vazio">Sem programação fixa.</p>')+'</div>'}).join('')}
montarAgenda();
function muAba(a){document.querySelectorAll('.mu-abas button').forEach(function(b){b.classList.toggle('on',b.dataset.mu===a)});document.querySelectorAll('.mu-painel').forEach(function(p){p.hidden=p.id!=='mu-'+a})}

/* ===== Culto em família: conteúdo (NAA) ===== */
var CD_INICIO=new Date(2026,11,7); // segunda-feira da 1ª semana
var CD_CONV=[null,
 ['Venham, adoremos e prostremo-nos; ajoelhemos diante do SENHOR, que nos criou.','Sl 95.6'],
 ['Bem-aventurados os que habitam em tua casa; louvam-te perpetuamente.','Sl 84.4'],
 ['Lâmpada para os meus pés é a tua palavra; ela é luz para os meus caminhos.','Sl 119.105'],
 ['Oh! Como é bom e agradável viverem unidos os irmãos!','Sl 133.1'],
 ['Sirvam ao SENHOR com alegria, apresentem-se diante dele com cântico.','Sl 100.2'],
 ['Este é o dia que o SENHOR fez; exultemos e alegremo-nos nele.','Sl 118.24']];
var CD_CAT=[
 ['Pergunta 2','Que regra Deus nos deu para nos ensinar a glorificá-lo e alegrar-nos nele?','A Palavra de Deus, que está nas Escrituras do Antigo e do Novo Testamento.'],
 ['Pergunta 3','O que as Escrituras ensinam principalmente?','O que devemos crer a respeito de Deus e o que Deus requer de nós.'],
 ['Pergunta 4','Quem é Deus?','Deus é Espírito, infinito, eterno e imutável em seu ser, sabedoria, poder, santidade, justiça, bondade e verdade.'],
 ['Pergunta 5','Há mais de um Deus?','Há um só Deus, o Deus vivo e verdadeiro.'],
 ['Pergunta 6','Quantas pessoas há na Divindade?','Três: o Pai, o Filho e o Espírito Santo. Um só Deus, iguais em substância, poder e glória.'],
 ['Pergunta 7','O que são os decretos de Deus?','O propósito eterno de Deus, segundo o conselho da sua vontade, pelo qual, para a sua glória, ele determinou tudo o que acontece.'],
 ['Pergunta 8','Como Deus executa os seus decretos?','Nas obras da criação e da providência.'],
 ['Pergunta 9','O que é a obra da criação?','É Deus ter feito todas as coisas do nada, pelo poder da sua palavra, em seis dias, e tudo muito bom.']];
/* cada perícope: fix = seg a qua (depois de pregada); prep = qui a sáb (antes de ser pregada) */
var CD_PER=[{"ref": "1Tm 5.3-16", "cap": 5, "fix": [["1Tm 5.3-8", "Deus é Pai de quem está sozinho. Na cruz, Jesus cuidou da sua mãe, entregando-a ao discípulo amado. Cuidamos da nossa família porque fomos cuidados primeiro por ele.", "Onde você tem experimentado o cuidado de Jesus nesta fase da vida?", "Jesus cuidou da mãe dele até na cruz. Como Jesus cuida de você?", "Agradeçam a Jesus por cuidar da família de vocês e orem pelos idosos da igreja."], ["1Tm 5.9-10", "As boas obras dessas irmãs não compravam o amor de Deus: eram fruto da graça. Jesus lavou os pés dos discípulos, e quem é amado por ele aprende a servir.", "Que serviço de um irmão já mostrou a você o amor de Jesus?", "Jesus lavou os pés dos amigos. O que isso mostra sobre ele?", "Agradeçam a Deus pelos irmãos que mostram o amor de Jesus na IPT."], ["1Tm 5.11-16", "Deus organiza a igreja com sabedoria para que ninguém fique desamparado. Em Cristo, quem não tem família ganha uma família inteira.", "O que significa para você que, em Cristo, a igreja é a sua família?", "Quem é a nossa família na igreja?", "Orem por quem está sozinho e sem família por perto."]]}, {"ref": "1Tm 5.17-25", "cap": 5, "fix": [["1Tm 5.17-18", "Honrar é reconhecer o valor de quem serve. Até o boi que pisa o trigo come do grão: Deus cuida de quem trabalha, e a igreja agradece e sustenta quem se dedica à Palavra. Mas honra não é pedestal. A nossa esperança está só em Jesus, o supremo Pastor.", "Como você pode honrar, nesta semana, quem serve você com a Palavra, sem colocar nessa pessoa a sua esperança?", "Quem é o Pastor que cuida de todos os pastores?", "Agradeçam pelos pastores e presbíteros da IPT, pelo nome, e orem pela família e pela saúde deles.", "O SENHOR é o meu pastor; nada me faltará.", "Sl 23.1"], ["1Tm 5.19-21", "Na igreja ninguém é condenado por boato, e o pecado também não é escondido para proteger alguém. Deus é justo e não faz acepção de pessoas. Jesus foi julgado com testemunhas falsas e condenado sem culpa, para que nós, culpados, fôssemos perdoados.", "Quando alguém começar com “você soube do fulano?”, o que você vai responder? Há alguém com quem você precisa conversar a sós (Mt 18.15)?", "Jesus fez alguma coisa errada? Por que ele foi julgado e morreu?", "Peçam a Deus um coração que ame a verdade e fuja da fofoca.", "Justiça e direito são o fundamento do teu trono; graça e verdade te precedem.", "Sl 89.14"], ["1Tm 5.22-25", "Talento aparece rápido; caráter aparece com o tempo. Paulo cuidou até do estômago de Timóteo: Deus se importa com o nosso corpo. E nada fica escondido, nem o pecado nem o bem que ninguém viu. Em Cristo, o Juiz que conhece tudo é o mesmo que deu a vida por nós.", "Quem você é quando ninguém está olhando? O que muda saber que Deus vê tudo e, mesmo assim, ama você em Cristo?", "Deus vê o bem que a gente faz escondido? Ele ama a gente mesmo vendo tudo?", "Confessem a Deus o que estiver escondido e agradeçam porque Jesus é o nosso Advogado.", "SENHOR, tu me sondas e me conheces. Sabes quando me sento e quando me levanto; de longe conheces os meus pensamentos.", "Sl 139.1-2"]], "prep": [["1Tm 5.17-25", "No domingo vamos ver como a igreja trata os que a lideram, e uns aos outros: nem pedestal, nem tribunal. Acima de todos está Jesus, o supremo Pastor. Leiam o texto juntos pela primeira vez.", "O que esse texto mostra sobre o jeito como Jesus cuida da sua igreja?", "Quem é o pastor que cuida de todos os pastores?", "Orem pelos presbíteros da IPT."], ["1Tm 5.18", "Deus cuida até do boi que pisa o trigo. Se ele cuida do boi, quanto mais dos seus filhos! Jesus disse que o Pai alimenta até as aves do céu.", "Em que área você precisa descansar no cuidado de Deus?", "Se Deus cuida do boi, ele cuida de você?", "Agradeçam a Deus porque ele é o Pai que provê."], ["1Tm 5.24-25", "Nada fica escondido de Deus. Isso nos daria medo, mas em Cristo ele vê tudo e ainda assim nos ama e perdoa.", "O que significa ser totalmente conhecido e, mesmo assim, amado?", "Deus vê tudo. Mesmo assim ele ama a gente?", "Orem pelo culto de amanhã e por quem vai pregar."]]}, {"ref": "1Tm 6.1-2", "cap": 6, "fix": [["1Tm 6.1", "O nome de Deus é honrado quando o evangelho muda a vida de todo dia. O cristão trabalha bem não para ganhar o amor de Deus, mas porque já é amado por ele em Cristo.", "O seu trabalho tem sido um peso para provar o seu valor ou um lugar de servir a quem já ama você?", "Deus ama mais a gente quando fazemos tudo certo?", "Agradeçam a Deus pelo amor que não depende do que vocês fazem.", "Ó SENHOR, Senhor nosso, como é magnífico o teu nome em toda a terra! Pois puseste nos céus a tua majestade.", "Sl 8.1"], ["1Tm 6.2a", "Ser irmão em Cristo não diminui o respeito; aumenta o cuidado. Patrão e empregado cristãos pertencem ao mesmo Senhor e fazem parte do mesmo povo.", "Como seria tratar as pessoas do seu trabalho ou da sua escola como Cristo trata você?", "Como Jesus tratava os amigos dele?", "Orem pelos colegas de trabalho e de escola.", "Saibam que o SENHOR é Deus; foi ele quem nos fez, e dele somos; somos o seu povo e rebanho do seu pastoreio.", "Sl 100.3"], ["1Tm 6.2b", "Paulo manda Timóteo ensinar e insistir nessas coisas. A fé não fica só no domingo: Cristo é Senhor também da segunda-feira, do trabalho, da escola e da casa.", "Em que parte da semana você mais precisa lembrar que Jesus é Senhor?", "Jesus está com a gente na escola e em casa?", "Agradeçam a Jesus porque ele está com vocês em todo lugar.", "Bem-aventurado aquele que teme o SENHOR e anda nos seus caminhos! Você comerá do fruto do seu trabalho, será feliz, e tudo irá bem com você.", "Sl 128.1-2"]], "prep": [["1Tm 6.1-2", "No domingo vamos ver como Paulo orienta os servos cristãos. Ele não prega revolta nem aprova a escravidão: o evangelho muda as pessoas por dentro, como o fermento muda a massa. Leiam o texto juntos pela primeira vez.", "Onde o evangelho precisa mudar o seu jeito de trabalhar e de tratar quem está acima de você?", "Jesus é Rei. Mesmo assim, ele veio para servir. Como ele serviu as pessoas?", "Orem pelo trabalho e pelos estudos de cada um da família.", "Sirvam ao SENHOR com alegria, apresentem-se diante dele com cântico.", "Sl 100.2"], ["1Tm 6.1", "Paulo pede que os servos respeitem os seus senhores, para que ninguém fale mal do nome de Deus nem do ensino cristão. O nosso jeito de trabalhar mostra aos outros quem é o nosso Deus.", "O seu jeito de trabalhar tem honrado o nome de Deus diante das pessoas?", "Quando a gente obedece e faz as coisas bem-feitas, quem a gente está mostrando?", "Peçam a Deus que a família de vocês honre o nome dele em casa, na escola e no trabalho.", "Não a nós, SENHOR, não a nós, mas ao teu nome dá glória, por amor da tua misericórdia e da tua fidelidade.", "Sl 115.1"], ["1Tm 6.2", "Quando o patrão também é cristão, o servo não deve desrespeitá-lo só porque são irmãos. Deve servi-lo ainda melhor, porque está servindo a um irmão amado.", "Ser irmão em Cristo tem feito você tratar as pessoas da igreja com mais cuidado ou com menos?", "Na igreja, quem são os nossos irmãos?", "Orem pelo culto de amanhã e por quem vai pregar.", "Oh! Como é bom e agradável viverem unidos os irmãos!", "Sl 133.1"]]}, {"ref": "1Tm 6.3-10", "cap": 6, "fix": [["1Tm 6.3-5", "O ensino verdadeiro concorda com as palavras de Jesus e leva à piedade. O falso ensino gera brigas, inveja e desconfiança, e trata a fé como negócio. Deus não é um meio para conseguir coisas: ele mesmo é o presente.", "Você tem buscado a Deus pelo que ele dá ou por quem ele é?", "A gente ama a Deus só pelos presentes que ele dá?", "Orem pelos que ensinam a Palavra na IPT.", "A lei do SENHOR é perfeita e restaura a alma; o testemunho do SENHOR é fiel e dá sabedoria aos simples.", "Sl 19.7"], ["1Tm 6.6-8", "A piedade com contentamento é grande lucro. O contentamento não nasce de ter muito, mas de saber que, em Cristo, Deus é o nosso Pai e cuida de nós.", "Por que o evangelho é a base do contentamento?", "Digam três presentes que Deus deu a vocês hoje.", "Façam uma oração só de agradecimento.", "Somente em Deus a minha alma espera silenciosa; dele vem a minha salvação.", "Sl 62.1"], ["1Tm 6.9-10", "Quem quer ficar rico a qualquer custo cai em armadilhas e pode se desviar da fé. Cristo é o tesouro que não se perde. Quem tem Cristo tem tudo.", "Como seria a sua semana se Cristo fosse, de fato, o seu maior tesouro?", "Por que Jesus vale mais que qualquer brinquedo?", "Agradeçam a Deus porque Cristo é o tesouro de vocês.", "Se as riquezas de vocês aumentam, não ponham nelas o coração.", "Sl 62.10"]], "prep": [["1Tm 6.3-10", "No domingo vamos ver os falsos mestres que usavam a fé para ganhar dinheiro. Paulo responde que o grande lucro é a piedade com contentamento. O nosso maior tesouro é Cristo. Leiam o texto juntos pela primeira vez.", "O que tem disputado com Cristo o lugar de tesouro no seu coração?", "Qual é o maior tesouro do mundo?", "Orem por um coração contente em Cristo.", "Quem tenho eu no céu além de ti? E quem poderia eu querer na terra além de ti?", "Sl 73.25"], ["1Tm 6.6-8", "Nada trouxemos para este mundo e nada levaremos dele. Tendo o que comer e o que vestir, estaremos contentes. Em Cristo, temos o que mais importa.", "Em que área da vida você tem dificuldade de dizer “isto me basta”?", "O que a gente leva quando vai para o céu?", "Agradeçam a Deus pelo que ele já deu à família de vocês.", "O SENHOR é a porção da minha herança e o meu cálice; tu sustentas a minha sorte.", "Sl 16.5"], ["1Tm 6.10", "O amor ao dinheiro é raiz de todo tipo de males, porque promete o que só Deus pode dar. Jesus, sendo rico, se fez pobre por nós, para que fôssemos ricos nele (2Co 8.9).", "O que o exemplo de Cristo, que se fez pobre por você, diz ao seu coração?", "Jesus era rico no céu. Por que ele veio morar aqui como pobre?", "Orem pelo culto de amanhã e por quem vai pregar.", "Inclina o meu coração aos teus testemunhos e não à cobiça.", "Sl 119.36"]]}, {"ref": "1Tm 6.11-16", "cap": 6, "fix": [["1Tm 6.11", "Fuja do mal e siga a justiça, a piedade, a fé, o amor, a constância e a mansidão. Vemos tudo isso perfeito em Jesus, e é o Espírito Santo quem forma isso em nós.", "Qual dessas virtudes você mais pede que o Espírito forme em você?", "Jesus era manso? Como ele tratava as pessoas?", "Peçam ao Espírito Santo que forme Cristo em vocês.", "Afaste-se do mal e pratique o bem; procure a paz e empenhe-se por alcançá-la.", "Sl 34.14"], ["1Tm 6.12-14", "Combater o bom combate é permanecer firme na fé até a volta de Cristo. Tomamos posse da vida eterna porque Cristo a conquistou para nós, e é ele quem nos sustenta até o fim.", "Que segurança a obra de Cristo dá para a sua caminhada?", "Quem segura a nossa mão para a gente não cair?", "Agradeçam a Jesus porque ele guarda vocês.", "O SENHOR guardará você de todo mal; guardará a sua alma.", "Sl 121.7"], ["1Tm 6.15-16", "Paulo termina em louvor. Deus é o Rei dos reis, que habita em luz inacessível. Conhecer quem ele é nos leva a adorá-lo.", "O que nesse texto mais leva você a adorar a Deus?", "O que você mais ama em Deus?", "Façam uma oração só de louvor a Deus.", "Bendiga, minha alma, o SENHOR! SENHOR, Deus meu, como tu és grandioso! Estás revestido de glória e majestade, coberto de luz como de um manto.", "Sl 104.1-2"]], "prep": [["1Tm 6.11-16", "No domingo vamos ver o “homem de Deus”, que foge do mal, segue o bem e combate o bom combate da fé. Esse chamado vale para todo cristão. E, antes da nossa luta, vem a vitória de Cristo. Leiam o texto juntos pela primeira vez.", "Por que a vitória de Cristo vem antes da nossa luta?", "Quem venceu o pecado e a morte?", "Orem por quem está enfrentando lutas na igreja.", "Bendito seja o SENHOR, rocha minha, que treina as minhas mãos para a batalha e os dedos, para a guerra.", "Sl 144.1"], ["1Tm 6.12-13", "Timóteo fez a boa confissão diante de muitas testemunhas. Jesus fez a boa confissão diante de Pilatos e não fugiu da cruz. A nossa fé descansa na fidelidade dele.", "Em que momento a fidelidade de Cristo tem sustentado a sua fé fraca?", "Quando Jesus foi preso, ele fugiu ou ficou firme por nós?", "Agradeçam a Jesus porque ele foi fiel até o fim.", "A tua misericórdia, SENHOR, chega até os céus, a tua fidelidade vai até as nuvens.", "Sl 36.5"], ["1Tm 6.15-16", "Paulo termina louvando a Deus: ele é o único Soberano, o Rei dos reis e Senhor dos senhores. Só ele tem a imortalidade e habita em luz inacessível.", "O que muda quando você olha para os seus problemas diante desse Rei?", "Quem é o rei mais forte de todos?", "Orem pelo culto de amanhã e por quem vai pregar.", "Quem é esse Rei da glória? O SENHOR dos Exércitos, ele é o Rei da glória.", "Sl 24.10"]]}, {"ref": "1Tm 6.17-19", "cap": 6, "fix": [["1Tm 6.17", "Deus não é mesquinho: ele nos dá tudo com fartura, para a nossa alegria. O orgulho esquece que tudo é presente dele.", "Que presente de Deus você tem tratado como se fosse conquista sua?", "Que coisa boa Deus deu para você nesta semana?", "Agradeçam a Deus porque tudo vem dele.", "Tu me farás ver os caminhos da vida; na tua presença há plenitude de alegria, à tua direita, há delícias perpetuamente.", "Sl 16.11"], ["1Tm 6.18", "A graça nos torna generosos. Damos porque primeiro recebemos de Cristo, que deu a si mesmo por nós.", "Que gesto de generosidade pode nascer, nesta semana, da graça que você recebeu?", "O que Jesus deu por nós?", "Orem por alguém que precisa de ajuda.", "Bem-aventurado é aquele que ajuda os necessitados; o SENHOR o livra no dia do mal.", "Sl 41.1"], ["1Tm 6.19", "Quem reparte junta um tesouro que dura e toma posse da vida verdadeira. A salvação é pela graça, e nada do que fazemos em Cristo se perde.", "O que é “vida verdadeira” para você, à luz desse texto?", "O que dura para sempre?", "Agradeçam a Deus pela vida eterna em Cristo.", "Ainda que a minha carne e o meu coração desfaleçam, Deus é a fortaleza do meu coração e a minha herança para sempre.", "Sl 73.26"]], "prep": [["1Tm 6.17-19", "No domingo vamos ver o que Paulo diz aos ricos: que não sejam orgulhosos nem ponham a esperança nas riquezas, mas em Deus, que nos dá tudo com fartura para a nossa alegria. Leiam o texto juntos pela primeira vez.", "Como você tem visto a generosidade de Deus nesta semana?", "Quem dá tudo o que a gente tem?", "Orem por um coração generoso na casa de vocês.", "Em ti esperam os olhos de todos, e tu, a seu tempo, lhes dás o alimento. Abres a mão e satisfazes os desejos de todos os viventes.", "Sl 145.15-16"], ["1Tm 6.17", "As riquezas são incertas; Deus é fiel. A nossa esperança está nele, que não nos deu só coisas, mas o seu próprio Filho.", "Onde está a sua segurança quando você pensa no futuro?", "Deus vai cuidar da gente amanhã?", "Entreguem a Deus as preocupações com o futuro.", "Uns confiam em carros de guerra, e outros, em seus cavalos; nós, porém, invocaremos o nome do SENHOR, nosso Deus.", "Sl 20.7"], ["1Tm 6.18-19", "Paulo pede que os ricos sejam ricos em boas obras, generosos e prontos a repartir. Em Cristo, somos ricos de verdade, por isso podemos repartir sem medo de que falte.", "Como a riqueza que você tem em Cristo deixa você livre para repartir?", "Como Jesus repartiu a vida dele com a gente?", "Orem pelo culto de amanhã e por quem vai pregar.", "Distribui, dá aos pobres; a sua justiça permanece para sempre, e o seu poder se exaltará em glória.", "Sl 112.9"]]}, {"ref": "1Tm 6.20-21", "cap": 6, "fix": [["1Tm 6.20", "Guardamos o evangelho, mas quem nos guarda é Cristo. Ele é poderoso para guardar o que lhe confiamos (2Tm 1.12).", "Que paz isso traz para você hoje?", "Quem cuida da gente o tempo todo?", "Agradeçam a Jesus porque ele guarda vocês.", "O SENHOR é quem guarda você; o SENHOR é a sombra à sua direita.", "Sl 121.5"], ["1Tm 6.21", "Graça é receber de Deus o que não merecemos, por causa de Jesus. A carta termina assim porque a igreja vive da graça.", "Onde você precisa descansar na graça hoje?", "O que é graça? Alguém pode explicar com um exemplo?", "Agradeçam a Deus pela sua graça.", "Porque o SENHOR Deus é sol e escudo; o SENHOR dá graça e glória; não recusa nenhum bem aos que andam retamente.", "Sl 84.11"], ["1Tm 1–6", "A série mostrou como Cristo cuida da sua igreja: pela Palavra, pelos pastores e presbíteros e pela vida em comunhão. A igreja é dele.", "O que você mais aprendeu sobre o cuidado de Cristo pela igreja?", "De qual mensagem da série você mais se lembra?", "Orem pela próxima série da IPT.", "Saibam que o SENHOR é Deus; foi ele quem nos fez, e dele somos; somos o seu povo e rebanho do seu pastoreio.", "Sl 100.3"]], "prep": [["1Tm 6.20-21", "No domingo termina a carta. Paulo pede que Timóteo guarde o depósito: o evangelho, que pertence a Deus e foi confiado à igreja. Leiam o texto juntos pela primeira vez.", "O que significa, para a sua família, guardar o evangelho?", "Qual é a notícia mais importante do mundo?", "Orem para que a família de vocês guarde o evangelho.", "Guardo a tua palavra no meu coração para não pecar contra ti.", "Sl 119.11"], ["1Tm 6.20", "Muitas vozes disputam a nossa atenção, e algumas falam em nome do conhecimento. A Palavra de Cristo é a voz do nosso Pastor, e as ovelhas conhecem a sua voz (Jo 10.27).", "Que vozes têm competido com a de Cristo na sua casa?", "Como a gente ouve a voz de Jesus hoje?", "Orem por amor à Palavra na casa de vocês.", "Lâmpada para os meus pés é a tua palavra; ela é luz para os meus caminhos.", "Sl 119.105"], ["1Tm 6.21", "Alguns se desviaram da fé. Mesmo assim, Paulo termina com graça, e no plural: a graça seja com todos vocês. Do começo ao fim, a vida cristã é graça.", "Por quem que se afastou da fé você quer orar?", "Quem você conhece que precisa conhecer Jesus?", "Orem pelo culto de amanhã e por quem vai pregar.", "O SENHOR é compassivo e bondoso; tardio em irar-se e rico em bondade.", "Sl 103.8"]]}];

/* uma música para seg–qua e outra para qui–sáb (do repertório de domingo; a cadastrar) */
var CD_MUS=[['Salvador Maravilhoso · Gerson Borges','Reina em mim · PC Baruk']];

/* ===== Culto em família ===== */
var cdDia=null,cdPasso=0;
function cdSemana(){var hoje=new Date();var w=Math.floor((hoje-CD_INICIO)/(7*864e5));return Math.max(0,Math.min(CD_PER.length-1,w))}
function cdSegunda(){var d=new Date();d.setHours(12);d.setDate(d.getDate()-((d.getDay()+6)%7));return d.toISOString().slice(0,10)}
/* ajustes da semana feitos na engrenagem › Culto em família */
function cdDados(d){var r=cdDadosBase(d);try{var c=(window.IPT_CONTEUDO||{}).culto_familia,o=c&&c.semana===cdSegunda()&&c.dias&&c.dias[d];if(o)['ref','ideia','adulto','crianca','oracao','conv','convRef','confVerso','confRef','louvVerso','louvRef','adultos','criancas','licoes','oraVerso','oraRef','tema','faseTxt','leitura','rotulo'].forEach(function(k){if(o[k]&&String(o[k]).trim())r[k]=String(o[k]).trim()})}catch(x){}return r}
function cdDadosBase(d){var w=cdSemana(),fix=d<=3,P=fix?CD_PER[w]:CD_PER[w+1];
  if(!fix&&!P){var u=CD_PER[w].fix[2];return {fase:'prep',ref:u[0],cap:6,ideia:'A série terminou. Revisem juntos o que Deus ensinou em 1 Timóteo e orem pela próxima série.',adulto:u[2],crianca:u[3],oracao:'Ore pela próxima série da IPT.',per:'1 Timóteo'}}
  var x=(fix?P.fix:P.prep)[(d-1)%3];return {fase:fix?'fix':'prep',ref:x[0],cap:P.cap,ideia:x[1],adulto:x[2],crianca:x[3],oracao:x[4],conv:x[5]||'',convRef:x[6]||'',per:P.ref}}
function cdMusica(fix){var m=CD_MUS[cdSemana()];var n=m?(fix?m[0]:m[1]):'';return n||(fix?'Música do último domingo':'Música do próximo domingo')}
var CD_MUS_LINK=['',''];
/* barra de música dentro do culto em família: toca ali mesmo, sem abrir o player nem outro app.
   Aceita link do Spotify (barra do Spotify), do YouTube (vídeo pequeno) ou de um arquivo de áudio (.mp3, .m4a). */
function musBarra(u,nome){var m;
 function at(t){return String(t).replace(/"/g,'&quot;')}
 if((m=/open\.spotify\.com\/(?:intl-[a-z]+\/)?(track|album|playlist|episode)\/([A-Za-z0-9]+)/.exec(u)))
  return '<div class="cd-mbar sp"><iframe src="https://open.spotify.com/embed/'+m[1]+'/'+m[2]+'?utm_source=generator&theme=0" height="80" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" title="Música da semana"></iframe></div>';
 if((m=/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/.exec(u)))
  return '<div class="cd-mbar ytb" data-v="'+m[1]+'"><button type="button" class="mb-pp" aria-label="Tocar a música"><svg class="i-play" viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg><svg class="i-pause" viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1"/><rect x="13.5" y="5" width="4" height="14" rx="1"/></svg></button>'+
   '<div class="mb-meio"><b class="mb-t">'+(nome?at(nome):'Música da semana')+'</b><div class="mb-bar"><i></i></div><span class="mb-tm">Toque para ouvir</span></div><div class="mb-yt" aria-hidden="true"></div></div>';
 if(/\.(mp3|m4a|aac|ogg|wav)(\?|$)/i.test(u)||/\/storage\/v1\/object\/public\//.test(u))
  return '<div class="cd-mbar au"><audio controls preload="none" src="'+at(u)+'" onplay="musSo(this)"></audio></div>';
 return '<a class="cd-bt2" href="'+at(u)+'" target="_blank" rel="noopener">Ouvir a música</a>'}
/* barra só de áudio para link do YouTube (o vídeo fica escondido, como no Grão Missão):
   o iframe oficial é carregado antes e controlado por mensagens, para tocar já no primeiro toque no iPhone */
function musYT(box){if(box._ok)return;box._ok=1;var id=box.dataset.v,fr=document.createElement('iframe'),info={},st=-1,pronto=false,quer=false;
 var q='enablejsapi=1&playsinline=1&rel=0&controls=0&modestbranding=1&origin='+encodeURIComponent(location.origin);
 fr.src='https://www.youtube.com/embed/'+id+'?'+q;fr.allow='autoplay; encrypted-media';fr.title='Música da semana';fr.tabIndex=-1;box.querySelector('.mb-yt').appendChild(fr);
 function env(m){try{fr.contentWindow.postMessage(JSON.stringify(m),'https://www.youtube.com')}catch(x){}}
 function cmd(f,a){env({event:'command',func:f,args:a||[],id:'mus'})}
 var ouv=setInterval(function(){env({event:'listening',id:'mus',channel:'widget'})},400);
 fr.addEventListener('load',function(){env({event:'listening',id:'mus',channel:'widget'})});
 function fmt(t){t=Math.max(0,Math.floor(t||0));return Math.floor(t/60)+':'+('0'+t%60).slice(-2)}
 function pinta(){box.classList.toggle('tocando',st===1);var d=info.duration||0,c=info.currentTime||0;box.querySelector('.mb-bar i').style.width=(d?Math.min(100,c/d*100):0)+'%';
  box.querySelector('.mb-tm').textContent=st===3&&!c?'Carregando…':(d?fmt(c)+' / '+fmt(d):(st===1?'Tocando':'Toque para ouvir'));
  var vd=info.videoData,tt=box.querySelector('.mb-t');if(vd&&vd.title&&/^(Música da semana|Música do (último|próximo) domingo)$/.test(tt.textContent))tt.textContent=vd.title}
 window.addEventListener('message',function(ev){if(ev.source!==fr.contentWindow)return;var d;try{d=typeof ev.data==='string'?JSON.parse(ev.data):ev.data}catch(x){return}if(!d)return;
  if(d.event==='onReady'){clearInterval(ouv);pronto=true;if(quer){quer=false;cmd('playVideo')}}
  if((d.event==='infoDelivery'||d.event==='initialDelivery')&&d.info){for(var k in d.info)info[k]=d.info[k];if(d.info.playerState!=null)st=d.info.playerState;if(d.event==='initialDelivery'){clearInterval(ouv);pronto=true;if(quer){quer=false;cmd('playVideo')}}pinta()}
  if(d.event==='onStateChange'){st=d.info;pinta()}
  if(d.event==='onError'){box.querySelector('.mb-tm').textContent='O YouTube não deixou tocar este link.'}});
 box.querySelector('.mb-pp').onclick=function(){if(st===1){cmd('pauseVideo');return}
  document.querySelectorAll('audio,video').forEach(function(x){try{x.pause()}catch(e){}});try{if(window.IPT_PAUSAR_PLAYER)IPT_PAUSAR_PLAYER()}catch(e){}
  if(pronto)cmd('playVideo');else{quer=true;box.querySelector('.mb-tm').textContent='Carregando…'}};
 box.querySelector('.mb-bar').onclick=function(ev){var d=info.duration||0;if(!d)return;var r=this.getBoundingClientRect();cmd('seekTo',[Math.max(0,Math.min(1,(ev.clientX-r.left)/r.width))*d,true])}}
new MutationObserver(function(){document.querySelectorAll('.cd-mbar.ytb').forEach(musYT)}).observe(document.body,{childList:true,subtree:true});
(function(){var st=document.createElement('style');st.textContent='.cd-mbar.ytb{position:relative;display:flex;align-items:center;gap:12px;background:var(--v3);color:#fff;border-radius:18px;padding:10px 14px 10px 10px;overflow:hidden}.mb-pp{flex:none;width:48px;height:48px;border-radius:50%;background:var(--v1);color:var(--v3);display:grid;place-items:center}.mb-pp .i-pause,.tocando .mb-pp .i-play{display:none}.tocando .mb-pp .i-pause{display:block}'+
 '.mb-meio{flex:1;min-width:0}.mb-t{display:block;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mb-bar{height:6px;border-radius:3px;background:rgba(255,255,255,.22);margin:7px 0 5px;cursor:pointer}.mb-bar i{display:block;height:100%;width:0;border-radius:3px;background:var(--v1)}.mb-tm{font-size:12px;opacity:.8}'+
 '.mb-yt{position:absolute;left:0;top:0;width:2px;height:2px;opacity:.01;overflow:hidden;pointer-events:none}.mb-yt iframe{width:200px;height:200px;border:0}';document.head.appendChild(st)})();
(function(){var st=document.createElement('style');st.textContent='.cd-mbar{margin:10px 0 4px;border-radius:14px;overflow:hidden;background:#fff}.cd-mbar.sp iframe{display:block;width:100%;height:80px;border:0}.cd-mbar.yt{position:relative;aspect-ratio:16/9;background:#000}.cd-mbar.yt iframe{position:absolute;inset:0;width:100%;height:100%;border:0}.cd-mbar.au{background:none}.cd-mbar.au audio{width:100%;display:block}';document.head.appendChild(st)})();
function musSo(me){document.querySelectorAll('audio,video').forEach(function(x){if(x!==me)try{x.pause()}catch(e){}})}
function cdMusLink(fix){var l=(window.CD_MUS_LINK||[])[fix?0:1];return l&&/^https?:\/\//.test(l)?l:''}
/* põe o link de ouvir nas músicas da semana (Ouvir e culto em família) */
function musLinks(){[['ovMusFix',1],['ovMusPrep',0]].forEach(function(x){var el=document.getElementById(x[0]);if(!el)return;var l=cdMusLink(x[1]);var a=el.parentNode.querySelector('.mus-ouvir');
  if(l){if(!a){a=document.createElement('a');a.className='mus-ouvir';a.target='_blank';a.rel='noopener';a.textContent='Ouvir';el.parentNode.appendChild(a)}a.href=l}else if(a)a.remove()})}
function diaCulto(){var d=new Date().getDay();return d===0?1:d}
function abrirCulto(d){cdDia=d||diaCulto();cdPasso=0;mostrar('culto');montarCulto()}
function montarCulto(){
  var dd=cdDados(cdDia),fix=dd.fase==='fix',conv=dd.conv?[dd.conv,dd.convRef]:CD_CONV[cdDia];
  var bt=function(k,n){return '<button class="'+(k===cdDia?'on ':'')+(k<=3?'fix':'prep')+'" onclick="cdDia='+k+';cdPasso=0;montarCulto()">'+n+'</button>'};
  document.getElementById('cdDias').innerHTML='<div class="cd-grupo"><small>Fixação</small><div>'+bt(1,'Seg')+bt(2,'Ter')+bt(3,'Qua')+'</div></div><div class="cd-grupo prep"><small>'+((cdDados(4)||{}).rotulo||'Preparação')+'</small><div>'+bt(4,'Qui')+bt(5,'Sex')+bt(6,'Sáb')+'</div></div>';
  document.getElementById('cdFase').innerHTML=dd.faseTxt?dd.faseTxt:fix?'De segunda a quarta, <b>fixamos</b> a pregação do domingo que passou: <span>'+dd.per+'</span>.':'De quinta a sábado, nos <b>preparamos</b> para a pregação do próximo domingo: <span>'+dd.per+'</span>.';
  var LIV={'1Tm':'1TI','1 Tm':'1TI','Lc':'LUK','Mt':'MAT','Mc':'MRK','Jo':'JHN','Is':'ISA','Sl':'PSA'},mb=String(dd.ref||'').match(/^(\d?\s?[A-Za-zÀ-ú]+)\s*(\d+)/),liv=mb&&LIV[mb[1]],bib=liv?'https://www.bible.com/bible/1840/'+liv+'.'+mb[2]+'.NAA':'https://www.bible.com/bible/1840/1TI.'+dd.cap+'.NAA';
  // versículo que chama a responder, em qualquer passo (opcional)
  var vs=function(t,r){return t?'<div class="cd-chamado"><p>“'+t+'”</p><span>'+(r||'')+'</span></div>':''};
  var linhas=function(t){return String(t||'').split(/\n+/).map(function(x){return x.replace(/^\s*[-•]\s*/,'').trim()}).filter(Boolean)};
  var adultos=linhas(dd.adultos);if(!adultos.length&&dd.adulto)adultos=[dd.adulto];
  var criancas=linhas(dd.criancas);if(!criancas.length&&dd.crianca)criancas=[dd.crianca];
  var licoes=linhas(dd.licoes);
  var lista=function(a){return a.length>1?'<ol>'+a.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ol>':'<p>'+(a[0]||'')+'</p>'};
  var passos=[
    ['Convocação','Comecem lendo juntos:','<p class="cd-verso">“'+conv[0]+'”</p><span class="cd-ref">'+conv[1]+'</span>'],
    ['Confissão','Alguém da família ora, em poucas palavras:',vs(dd.confVerso,dd.confRef)+'<p class="cd-txt">Senhor, perdoa nossos pecados de hoje. Obrigado porque Jesus morreu e ressuscitou por nós.</p><span class="cd-dica">Pode ser uma criança.</span>'],
    ['Louvor','Cantem juntos a música da semana:',vs(dd.louvVerso,dd.louvRef)+'<p class="cd-mus">'+cdMusica(fix)+'</p>'+(cdMusLink(fix)?musBarra(cdMusLink(fix),cdMusica(fix)):'')+'<p class="cd-dica">'+(fix?'A mesma música de segunda a quarta, do último domingo':'A mesma música de quinta a sábado, do próximo domingo')+', para todos memorizarem.</p>'+(cdMusLink(fix)?'':'<button class="cd-bt2" onclick="abrirPlayer();tocar()">Tocar no player</button><p class="cd-dica">Depois o player segue com outras músicas. É só passar.</p>')],
    ['Edificação','Leiam '+dd.ref+' e conversem:',(liv?'<a class="cd-bt2" href="'+bib+'" target="_blank" rel="noopener">Ler '+dd.ref+' na Bíblia</a>':'')+(dd.tema?'<p class="cd-tema">'+dd.tema+'</p>':'')+(dd.leitura?'<div class="cd-leitura"><small>Para ler juntos</small>'+String(dd.leitura).split(/\n\s*\n/).map(function(x){return '<p>'+x.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</p>'}).join('')+'</div>':'<p class="cd-txt">'+dd.ideia+'</p>')+'<div class="cd-perg"><small>Para os adultos</small>'+lista(adultos)+'</div><div class="cd-perg kids"><small>Para as crianças</small>'+lista(criancas)+'</div>']
  ];
  if(licoes.length)passos.push(['Para viver','Lições práticas para esta semana:','<ul class="cd-licoes">'+licoes.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul><span class="cd-dica">Escolham juntos uma delas para colocar em prática amanhã.</span>']);
  passos.push(['Oração final','Terminem orando juntos:',vs(dd.oraVerso,dd.oraRef)+'<p class="cd-txt">'+dd.oracao+'</p><span class="cd-dica">Um de vocês ora agradecendo pelo que aprenderam hoje e entregando a família nas mãos do Senhor.</span>']);
  cdTotal=passos.length;
  var p=passos[cdPasso];
  document.getElementById('cdPassos').innerHTML=passos.map(function(x,i){return '<i class="'+(i<cdPasso?'ok':i===cdPasso?'on':'')+'"></i>'}).join('');
  document.getElementById('cdCard').innerHTML='<small>'+(cdPasso+1)+' de '+passos.length+' · '+p[0]+'</small><h3>'+p[1]+'</h3>'+p[2];
  document.getElementById('cdVoltar').style.visibility=cdPasso?'visible':'hidden';
  document.getElementById('cdProx').textContent=cdPasso<passos.length-1?'Próximo':'Fizemos o culto';
  document.getElementById('cdFim').hidden=true;document.getElementById('cdCard').hidden=false;document.getElementById('cdNav').hidden=false;
}
var cdTotal=5;
function cdIr(d){if(cdPasso+d>cdTotal-1){cdRegistrar();document.getElementById('cdCard').hidden=true;document.getElementById('cdNav').hidden=true;document.getElementById('cdFim').hidden=false;document.getElementById('cdPassos').querySelectorAll('i').forEach(function(i){i.className='ok'});return}cdPasso=Math.max(0,cdPasso+d);montarCulto();window.scrollTo({top:0,behavior:'smooth'})}
function cdHome(){var t=document.getElementById('cdHomeDia');if(!t)return;var d=diaCulto(),dd=cdDados(d);t.textContent=(dd.rotulo||(dd.fase==='fix'?'Fixação':'Preparação'))+' · '+dd.ref}
cdHome();setTimeout(cdHome,1500);setTimeout(cdHome,4000);
(function(){var c=CD_CAT[cdSemana()%CD_CAT.length];document.getElementById('cdCatT').textContent='Para memorizar nesta semana · Breve Catecismo · '+c[0];document.getElementById('cdCatQ').textContent=c[1];document.getElementById('cdCatR').textContent=c[2]})();

/* culto em família: guarda neste aparelho os dias em que a família fez o culto e mostra a semana */
function cdIso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function cdDiasFeitos(){try{return JSON.parse(localStorage.getItem('ipt_culto_dias')||'[]')}catch(e){return []}}
function cdRegistrar(){var l=cdDiasFeitos(),h=cdIso(new Date());if(l.indexOf(h)<0){l.push(h);l=l.slice(-120);try{localStorage.setItem('ipt_culto_dias',JSON.stringify(l))}catch(e){}}cdSemanaFeita();cdHomeFeito()}
function cdSeguidos(){var l=cdDiasFeitos(),d=new Date(),n=0;if(l.indexOf(cdIso(d))<0)d.setDate(d.getDate()-1);
  for(var i=0;i<200;i++){if(l.indexOf(cdIso(d))>=0){n++;d.setDate(d.getDate()-1)}else if(d.getDay()===0){d.setDate(d.getDate()-1)}else break}return n}
function cdSemanaFeita(){var f=document.getElementById('cdFim');if(!f)return;var b=document.getElementById('cdSem');if(!b){b=document.createElement('div');b.id='cdSem';b.style.cssText='margin:14px 0 6px';var r=f.querySelector('.cd-ref');f.insertBefore(b,r)}
  var l=cdDiasFeitos(),hj=new Date(),seg=new Date(hj);seg.setDate(hj.getDate()-((hj.getDay()+6)%7));var nm=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'],h='';
  for(var i=0;i<7;i++){var d=new Date(seg);d.setDate(seg.getDate()+i);var ok=l.indexOf(cdIso(d))>=0,hoje=cdIso(d)===cdIso(hj);
    h+='<span style="display:flex;flex-direction:column;align-items:center;gap:4px;font-size:12px;color:var(--t2);font-weight:'+(hoje?'700':'500')+'"><i style="width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-style:normal;'+(ok?'background:var(--v2);color:#fff':'box-shadow:inset 0 0 0 1.5px var(--linha,#D9E2DC)')+'">'+(ok?'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>':'')+'</i>'+nm[i]+'</span>'}
  var n=cdSeguidos();
  b.innerHTML='<p style="margin:0 0 10px;font-weight:600;color:var(--v3)">'+(n>1?n+' dias seguidos de culto em família':'Culto de hoje registrado')+'</p><div style="display:flex;justify-content:center;gap:10px">'+h+'</div><p style="margin:10px 0 0;font-size:12.5px;color:var(--t2)">Fica guardado só neste celular.</p>'}
function cdHomeFeito(){var t=document.getElementById('cdHomeDia');if(!t)return;var f=cdDiasFeitos().indexOf(cdIso(new Date()))>=0,x=document.getElementById('cdHomeOk');
  if(f&&!x){x=document.createElement('span');x.id='cdHomeOk';x.style.cssText='margin-left:6px;color:var(--v2);font-weight:700';x.textContent='· feito hoje';t.parentNode.appendChild(x)}}
cdHomeFeito();
/* ===== Ouvir: pregações e músicas ===== */
var YT='https://www.youtube.com/watch?v=';
var SERVO=[
[71,'O caminho dos servos do Senhor','Mc 16.9-20','1h22','Vcon8mh33Hc'],[70,'Ressurreição: do medo à esperança','Mc 16.1-8','1h04','2Ak2TGXfAPk'],
[69,'Discipulado e testemunho diante da cruz','Mc 15.40-47','1h03','R8oagCUpIQ4'],[68,'O significado da cruz','Mc 15.33-39','1h05','I5uUeSQOaMI'],
[67,'Zombaria e ironia','Mc 15.16-32','1h12','d2Zf6AmBlos'],[66,'Condenado pelos culpados','Mc 15.1-15','51 min','ZGNyDDSQ0lc'],
[65,'Da queda à graça','Mc 14.66-72','49 min','TSj6OOgdETc'],[64,'O Filho de Deus humilhado','Mc 14.43-65','1h08','LsmqXPGSKuU'],
[63,'A batalha da aflição e da obediência','Mc 14.32-42','1h07','mEbac5MsD6I'],[62,'O pastor fiel','Mc 14.27-31','55 min','5xouFNGsu3c'],
[61,'A última Páscoa, a primeira Ceia','Mc 14.22-26','1h15','5Z9KHrv4nno'],[60,'Livrando-se do fermento','Mc 14.12-21','1h12','DrTnT43GHMg'],
[59,'O que é precioso?','Mc 14.1-11','55 min','hj7h96iQi-M'],[58,'Escatologia é esperança!','Mc 13.14-37','1h18','TqRyHWheJMk'],
[57,'O princípio das dores','Mc 13.3-13','1h08','LE7WAHzDH_Y'],[56,'Quando Deus abala o que você admira','Mc 13.1-2','57 min','VouHi7ioKbU'],
[55,'A oferta que vale mais','Mc 12.41-44','1h05','rj7wVp-HLWw'],[54,'Cuidado com a religião ostentação','Mc 12.38-40','1h04','me2tka2W9fs'],
[53,'Quem Cristo é de verdade','Mc 12.35-37','43 min','tgI4RisvQaA'],[52,'Os grandes mandamentos','Mc 12.28-34','1h14','Iuzvq5HwaUc'],
[51,'O erro de não conhecer a Deus','Mc 12.18-27','1h15','cj56xqaPfik'],[50,'Quem governa o seu coração?','Mc 12.13-17','45 min','M_LCyVJoP0g'],
[49,'Lidando com os maus lavradores','Mc 12.1-12','1h06','4YONCe6tfWg'],[48,'Submetendo-se à autoridade de Cristo','Mc 11.27-33','1h05','L3uscdbGu8I'],
[47,'O Senhor que examina, julga e ensina','Mc 11.12-26','57 min','NSy6PElF_6g'],[45,'O cego que viu mais','Mc 10.46-51','58 min','-RbpGT2LHTU'],
[44,'O reino do Senhor Servo','Mc 10.32-45','1h02','RQoQ41IHIks'],[43,'Onde está o seu tesouro?','Mc 10.17-31','1h10','UHYGnW4qIhM'],
[42,'Jesus se importa com as crianças','Mc 10.13-16','1h02','d47it72zmqY'],[41,'Jesus se importa com o casamento','Mc 10.1-12','1h08','liBKAq-9ahg']];
var servoN=8;
function listarServo(){var l=SERVO.slice(0,servoN);document.getElementById('ovServo').innerHTML=l.map(function(m,i){return '<button class="ov-msg" onclick="abrirMsg('+i+')"><span class="n">'+m[0]+'</span><div><b>'+m[1]+'</b><span>'+m[2]+' · '+m[3]+'</span></div><span class="pl"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10.4-6.5a1 1 0 0 0 0-1.8L9.5 4.6A1 1 0 0 0 8 5.5z"/></svg></span></button>'}).join('');document.getElementById('ovMais').hidden=servoN>=SERVO.length}
function maisServo(){servoN+=8;listarServo()}
var msgAt=null;
function abrirMsg(i){var m=SERVO[i];msgAt=m;document.getElementById('msgN').textContent='Mensagem '+m[0]+' · O Caminho do Senhor Servo';document.getElementById('msgT').textContent=m[1];document.getElementById('msgR').textContent=m[2]+' · '+m[3];document.getElementById('msgYT').href=YT+m[4];abrirSheet('sh-msg')}
function ouvirNoPlayer(){if(!msgAt)return;faixas.unshift([msgAt[1],'Pregação · '+msgAt[2]]);f=0;document.getElementById('faixa').textContent=faixas[0][0];document.getElementById('faixaSub').textContent=faixas[0][1];fecharSheet();abrirPlayer();if(!tocando)tocar()}
function ovAba(a){document.querySelectorAll('.ov-abas button').forEach(function(b){b.classList.toggle('on',b.dataset.ov===a)});document.querySelectorAll('.ov-painel').forEach(function(p){p.hidden=p.id!=='ov-'+a})}
listarServo();
(function(){var m=CD_MUS[cdSemana()]||[];var a=document.getElementById('ovMusFix');if(a)a.textContent=m[0]||'A definir';var b=document.getElementById('ovMusPrep');if(b)b.textContent=m[1]||'A definir'})();

/* ===== Painel da liderança (dados de exemplo) ===== */
var LD={
 oracao:[{n:'Ana Paula S.',d:'hoje',t:'Pela saúde da minha mãe, que fará uma cirurgia na quinta.',c:'anonimo',z:'',ok:false},
         {n:'Carlos M.',d:'ontem',t:'Gratidão a Deus pelo novo emprego.',c:'nome',z:'82900000000',ok:false},
         {n:'Visitante (sem nome)',d:'2 dias',t:'Pela minha família, que está passando por um momento difícil.',c:'nao',z:'',ok:false}],
 visitas:[{n:'Joana Ferreira',b:'Tabuleiro Novo',dias:'Ter, Qui · tarde',m:'Conhecer a igreja',st:'novo',z:'82900000001'},
          {n:'Seu Antônio Lima',b:'Cidade Universitária',dias:'Sáb · manhã',m:'Orar em casa',st:'novo',z:'82900000002'},
          {n:'Família Souza',b:'Tabuleiro Novo',dias:'Qua · noite',m:'',st:'combinada',z:'82900000003'}],
 pessoas:[
  {n:'Maria José dos Santos',t:'comungante',dias:41,u:'Visita',z:'82900000004',nasc:'12/03/1948',civil:'Viúva',end:'Rua Projetada, 40 · Tabuleiro Novo',adm:'Profissão de fé',dt:'2006',fam:'',vis:'mar/2026',pg:true,serve:false,ok:true,h:[['Visita','há 41 dias','Orou com ela pela recuperação do joelho.']]},
  {n:'Rafael Bezerra',t:'comungante',lid:'Música',dias:35,u:'WhatsApp',z:'82900000005',nasc:'',civil:'Casado',end:'',adm:'Transferência',dt:'2021',fam:'Bianca (esposa), Davi (filho)',vis:'',pg:false,serve:true,ok:false,h:[['WhatsApp','há 35 dias','Perguntou sobre o batismo do Davi.']]},
  {n:'Bianca Bezerra',t:'comungante',dias:35,u:'WhatsApp',z:'82900000013',nasc:'08/11/1992',civil:'Casada',end:'Av. Durval de Góes Monteiro, 1200',adm:'Batismo e profissão de fé',dt:'2021',fam:'Rafael (esposo), Davi (filho)',vis:'',pg:false,serve:false,ok:true,h:[['WhatsApp','há 35 dias','']]},
  {n:'Davi Bezerra',t:'nao-comungante',dias:35,u:'WhatsApp',z:'',nasc:'02/05/2024',civil:'',end:'',adm:'Batismo infantil (a realizar)',dt:'',fam:'Filho de Rafael e Bianca',vis:'',pg:false,serve:false,ok:false,h:[]},
  {n:'Pedro Henrique Alves',t:'comungante',lid:'Comunicação',dias:4,u:'Ligação',z:'82900000008',nasc:'21/07/1985',civil:'Casado',end:'Rua São José, 15 · Tabuleiro Novo',adm:'Profissão de fé',dt:'2018',fam:'',vis:'out/2026',pg:true,serve:true,ok:true,h:[['Ligação','há 4 dias','Tudo bem com a família.']]},
  {n:'Lucas Andrade',t:'visitante',dias:20,u:'Conversa na igreja',z:'82900000006',nasc:'',civil:'',end:'',adm:'',dt:'',fam:'',vis:'',pg:false,serve:false,ok:false,trilha:[true,false,false,false],h:[['Conversa na igreja','há 20 dias','Primeira visita, veio com um amigo.']]},
  {n:'Fernanda Costa',t:'visitante',dias:9,u:'WhatsApp',z:'82900000007',nasc:'',civil:'',end:'',adm:'',dt:'',fam:'',vis:'',pg:false,serve:false,ok:false,trilha:[true,true,false,false],h:[['WhatsApp','há 9 dias','Quer saber dos PGs.']]}],
 servir:[{n:'Mariana Lopes',f:'De Graça · corte de cabelo',st:'novo',z:'82900000009'},
         {n:'Tiago Rocha',f:'Música',st:'novo',z:'82900000010'},
         {n:'Cláudia Neves',f:'Oficina de culinária',st:'conversando',z:'82900000011'},
         {n:'João Victor',f:'Comunicação',st:'servindo',z:'82900000012'}]
};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function zap(z){return z?'https://wa.me/55'+z:'#'}
var COMP={nao:'Não compartilhar',anonimo:'Compartilhar sem nome',nome:'Compartilhar com nome'};
function ldQuem(q,t){return q&&q.length?'<div class="ld-quem"><span>'+t+'</span>'+q.map(function(n){return '<i title="'+esc(n)+'" aria-label="'+esc(n)+'">'+iniciais(n)+'</i>'}).join('')+'</div>':''}
function jaOrei(o){return o.eu!==undefined?o.eu:o.ok}
function ldSeg(op,at,fn,i){return '<div class="ld-seg" role="group">'+op.map(function(o){return '<button type="button" class="'+(o[0]===at?'on':'')+'" aria-pressed="'+(o[0]===at)+'" onclick="'+fn+'('+i+',\''+o[0]+'\')">'+o[1]+'</button>'}).join('')+'</div>'}
var ZAPIC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 1-13.4 7.9L3 21l1.2-4.4A9 9 0 1 1 21 12z"/></svg>';
function ldVirar(i,tipo){var s=LD.servir[i];if(!s||!window.IPT_ADM_SERVIR)return;var m=new RegExp((tipo==='oficina'?'Oficina':'De Graça')+': ([^·]+)').exec(s.f||'');IPT_ADM_SERVIR({tipo:tipo,nome:m?m[1].trim().replace(/^./,function(c){return c.toUpperCase()}):'',resp:s.n,servirId:s.id})}
function setOracao(i,v){LD.oracao[i].ok=v==='orado';ldMontar()}
function setVisita(i,v){LD.visitas[i].st=v;ldMontar()}
function mapa(end){return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(end+', Maceió - AL')}
function marcarVisita(i,val){var v=LD.visitas[i];if(!v)return;v.marcada=val;if(window.IPT_DB&&v.id)IPT_DB.from('pedidos_visita').update({marcada_em:val?new Date(val).toISOString():null}).eq('id',v.id).then(function(r){if(r.error)toast('Não conseguimos salvar a data');else toast('Visita marcada')})}
function ldCuid(a){document.querySelectorAll('.ld-sub button').forEach(function(b){var on=b.dataset.c===a;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});document.getElementById('ldBO').hidden=a!=='oracao';document.getElementById('ldBV').hidden=a!=='visitas'}
function ldCards(){
 var os=LD.oracao.map(function(o,i){o.i=i;return o});
 document.getElementById('ldOracao').innerHTML=LD.restrito?'<p class="ld-vazio">Só pastores e presbíteros veem os motivos de oração.</p>':os.length?os.map(function(o){
  return '<article class="ld-card ld-c'+(jaOrei(o)?' feito':'')+'"><div class="top"><b>'+esc(o.n)+'</b><small>'+esc(o.d)+'</small></div><p>'+esc(o.t)+'</p>'+
   '<div class="ld-linha"><span class="ld-info">'+(o.c==='nao'?'Não compartilhar no culto':o.c==='anonimo'?'Pode compartilhar, sem o nome':'Pode compartilhar com o nome')+'</span>'+(o.z?'<a class="ld-zap" href="'+zap(o.z)+'" target="_blank" rel="noopener">'+ZAPIC+'WhatsApp</a>':'')+'</div>'+
   ldSeg([['orar','Para orar'],['orado','Já orei']],jaOrei(o)?'orado':'orar','setOracao',o.i)+ldQuem(o.quem,'Já oraram:')+'</article>'}).join(''):'<p class="ld-vazio">Nenhum motivo de oração por enquanto.</p>';
 var vs=LD.visitas.map(function(v,i){v.i=i;return v});
 document.getElementById('ldVisitas').innerHTML=LD.restrito?'<p class="ld-vazio">Só pastores e presbíteros veem os pedidos de visita.</p>':vs.length?vs.map(function(v){
  return '<article class="ld-card ld-c'+(v.st==='feita'?' feito':'')+'"><div class="top"><b>'+esc(v.n)+'</b></div><small>'+esc([v.b,v.dias].filter(Boolean).join(' · '))+'</small>'+(v.m?'<p>'+esc(v.m)+'</p>':'')+
   '<div class="ld-linha"><span class="ld-info">Andamento da visita</span>'+(v.b?'<a class="ld-zap ld-mapa" href="'+mapa(v.b)+'" target="_blank" rel="noopener">Ir até lá</a>':'')+(v.z?'<a class="ld-zap" href="'+zap(v.z)+'" target="_blank" rel="noopener">'+ZAPIC+'Combinar</a>':'')+'</div>'+
   (v.st==='combinada'?'<div class="ld-marca"><label>Dia e hora combinados</label><input type="datetime-local" class="campo" value="'+(v.marcada||'')+'" onchange="marcarVisita('+v.i+',this.value)"></div>':'')+
   ldSeg([['novo','A combinar'],['combinada','Combinada'],['feita','Feita']],v.st,'setVisita',v.i)+(v.por?'<p class="ld-por">'+({novo:'Voltou para a combinar',combinada:'Combinada',feita:'Visita feita'})[v.st]+' por '+esc(v.por)+(v.quando?', '+esc(v.quando):'')+'</p>':'')+'</article>'}).join(''):'<p class="ld-vazio">Nenhum pedido de visita por enquanto.</p>';
 var co=document.getElementById('ldCO'),cv=document.getElementById('ldCV');if(co)co.textContent=LD.oracao.filter(function(o){return !jaOrei(o)}).length;if(cv)cv.textContent=LD.visitas.filter(function(v){return v.st!=='feita'}).length;
}
function ldMontar(){
 ldCards();

  var f=(document.querySelector('#ldFiltro .on')||{}).dataset;f=f?f.f:'todos';
 var ps=LD.pessoas.map(function(p,i){p.i=i;return p}).filter(function(p){return p.t!=='nao-comungante'&&(f==='todos'||(f==='atraso'&&p.dias>limite(p))||(f==='visitante'&&p.t==='visitante')||(f==='lider'&&p.lid))}).sort(function(a,b){return (b.dias-limite(b))-(a.dias-limite(a))});
 document.getElementById('ldPessoas').innerHTML=ps.length?ps.map(linhaPessoa).join(''):'<p class="ld-obs">Ninguém nesta lista. Que bom!</p>';
 var r=(document.querySelector('#rlFiltro .on')||{}).dataset;r=r?r.f:'todos';
 var rol=LD.pessoas.map(function(p,i){p.i=i;return p}).filter(function(p){return p.t!=='visitante'&&(r==='fora'?p.fora:!p.fora)&&(r==='todos'||r==='fora'||(r==='atualizar'&&!p.ok)||r===p.t)}).sort(function(a,b){return a.n.localeCompare(b.n)});
 document.getElementById('rlLista').innerHTML=rol.map(function(p){return '<button class="ld-pess" onclick="abrirFicha('+p.i+')"><span class="av">'+iniciais(p.n)+'</span><div><b>'+esc(p.n)+'</b><span>'+(p.t==='comungante'?'Comungante':'Não comungante')+(p.adm?' · '+esc(p.adm):'')+(p.dt?' ('+p.dt+')':'')+'</span></div>'+(p.ok?'':'<span class="ld-sel novo">Atualizar</span>')+'</button>'}).join('');
 var rv=LD.pessoas.filter(function(p){return p.t!=='visitante'&&!p.fora});
 document.getElementById('rlC').textContent=rv.filter(function(p){return p.t==='comungante'}).length;
 document.getElementById('rlN').textContent=rv.filter(function(p){return p.t==='nao-comungante'}).length;
 document.getElementById('rlA').textContent=rv.filter(function(p){return !p.ok}).length;
 var SS={novo:'Novo',conversando:'Conversando',servindo:'Servindo'};
 document.getElementById('ldServir').innerHTML=LD.servir.map(function(s,i){return '<div class="ld-card"><div class="top"><b>'+esc(s.n)+'</b><span class="ld-sel'+(s.st==='novo'?' novo':s.st==='servindo'?' ok':'')+'">'+SS[s.st]+'</span></div><small>'+esc(s.f)+'</small><div class="ld-acoes"><a href="'+zap(s.z)+'" target="_blank" rel="noopener">Conversar</a>'+(s.st==='novo'?'<button class="sec" onclick="LD.servir['+i+'].st=\'conversando\';ldMontar()">Em conversa</button>':s.st==='conversando'?'<button class="sec" onclick="LD.servir['+i+'].st=\'servindo\';ldMontar()">Já está servindo</button>':'')+
   (window.IPT_ADM_SERVIR&&s.st!=='servindo'&&/Oficina:/.test(s.f)?'<button class="sec" onclick="ldVirar('+i+',\'oficina\')">Abrir a oficina</button>':'')+
   (window.IPT_ADM_SERVIR&&s.st!=='servindo'&&/De Graça:/.test(s.f)?'<button class="sec" onclick="ldVirar('+i+',\'degraca\')">Pôr no De Graça</button>':'')+'</div></div>'}).join('');
 document.getElementById('ldN1').textContent=LD.oracao.filter(function(o){return !jaOrei(o)}).length;
 document.getElementById('ldN2').textContent=LD.visitas.filter(function(v){return v.st==='novo'}).length;
 document.getElementById('ldN3').textContent=LD.pessoas.filter(function(p){return p.t!=='nao-comungante'&&p.dias>limite(p)}).length;
 document.getElementById('ldN4').textContent=LD.servir.filter(function(s){return s.st==='novo'}).length;
}
function ldAba(a){document.querySelectorAll('.ld-abas button').forEach(function(b){b.classList.toggle('on',b.dataset.ld===a)});document.querySelectorAll('.ld-painel').forEach(function(p){p.hidden=p.id!=='ld-'+a})}
document.querySelectorAll('#ldFiltro button,#rlFiltro button').forEach(function(b){b.addEventListener('click',function(){b.parentNode.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b)});ldMontar()})});
document.querySelectorAll('#fcCanal button').forEach(function(b){b.addEventListener('click',function(){document.querySelectorAll('#fcCanal button').forEach(function(x){x.classList.toggle('on',x===b)})})});
function limite(p){return p.t==='visitante'?7:p.lid?15:30}
function iniciais(n){return esc(n.split(' ').filter(function(w){return w.length>2}).slice(0,2).map(function(w){return w[0]}).join(''))}
function linhaPessoa(p){var at=p.dias-limite(p);return '<button class="ld-pess" onclick="abrirFicha('+p.i+')"><span class="av">'+iniciais(p.n)+'</span><div><b>'+esc(p.n)+'</b><span>'+(p.t==='visitante'?'Visitante · ':'')+'Último contato: '+p.u+', '+(p.dias===0?'hoje':'há '+p.dias+' dias')+'</span></div><i class="'+(at>0?'alto':at>-8?'med':'')+'"></i></button>'}
var TRILHA=['Primeiro contato até 2 dias depois da visita','Convite para um PG','Conversa com o pastor sobre a fé','Classe para quem quer ser membro'];
function proximoPasso(p){
 if(p.t==='visitante'){var k=(p.trilha||[]).indexOf(false);if(k<0)return ['Acompanhe como membro','A trilha do visitante foi concluída.'];return [TRILHA[k],'É o próximo passo da trilha do visitante.']}
 if(p.lid&&p.dias>15)return ['Conversar sobre a equipe','Líder de '+p.lid+': faz '+p.dias+' dias sem contato. Pergunte como está a equipe e como orar.'];
 if(p.dias>30)return ['Fazer contato esta semana','Faz '+p.dias+' dias sem contato. Pergunte como está e como orar.'];
 if(!p.vis)return ['Agendar uma visita','Ainda não há visita registrada neste ano.'];
 if(!p.ok)return ['Atualizar o cadastro','Faltam dados no rol de membros.'];
 if(!p.pg)return ['Convidar para um PG','Ajuda a pessoa a caminhar em comunhão.'];
 return ['Seguir em contato','Próximo contato em até '+(30-p.dias)+' dias.']}

function mensagens(p){var n=p.n.split(' ')[0],L=[];
 var M={
  contato:['Saber como está','Olá, '+n+'! Tudo bem? Passando para saber como você e sua família estão. Como podemos orar por vocês nesta semana?'],
  visita:['Combinar uma visita','Olá, '+n+'! Gostaríamos de visitar você e sua família, para conversar e orar juntos. Qual dia e horário ficam melhores nesta semana ou na próxima?'],
  cadastro:['Atualizar o cadastro','Olá, '+n+'! Estamos atualizando o rol de membros da IPT. Você pode conferir e completar seus dados pelo app, em Minha área › Meu cadastro? Leva uns 5 minutos. Obrigado!'],
  pg:['Convite para um PG','Olá, '+n+'! Às quartas, às 19h30, temos os Pequenos Grupos nas casas: um tempo de Palavra, oração e comunhão. Quer que eu indique um perto de você?'],
  dificil:['Momento difícil','Olá, '+n+'. Soubemos que você está passando por um momento difícil. Estamos orando por você. Podemos ajudar em algo ou fazer uma visita?'],
  lider:['Conversa com o líder','Olá, '+n+'! Como está a equipe de '+(p.lid||'')+'? Tem algo em que a liderança possa ajudar ou orar por vocês neste mês? Obrigado por servir!'],
  v1:['Primeiro contato','Olá, '+n+'! Que alegria ter você conosco na IPT. Obrigado pela visita! Se quiser, conte como podemos orar por você. Esperamos você de novo no domingo, às 9h30 ou às 18h.'],
  v2:['Convite para um PG','Olá, '+n+'! Às quartas, às 19h30, temos os Pequenos Grupos nas casas, um tempo simples de Palavra e oração. Quer participar de um perto de você?'],
  v3:['Conversa com o pastor','Olá, '+n+'! O Pr. Marcos Vinícius gostaria de conhecer você melhor e conversar sobre a fé. Que tal um café? Qual dia fica bom para você?'],
  v4:['Classe para novos membros','Olá, '+n+'! Vamos começar uma classe para quem deseja conhecer a fé reformada e se tornar membro da IPT. Quer participar?']};
 if(p.t==='visitante'){var k=(p.trilha||[]).indexOf(false);var ord=['v1','v2','v3','v4'];if(k>0)ord=ord.slice(k).concat(ord.slice(0,k));return ord.map(function(x){return M[x]})}
 var pp=proximoPasso(p)[0],first=pp.indexOf('equipe')>=0?'lider':pp.indexOf('visita')>=0?'visita':pp.indexOf('cadastro')>=0?'cadastro':pp.indexOf('PG')>=0?'pg':'contato';
 L=[first].concat(['contato','visita','pg','cadastro','dificil'].filter(function(x){return x!==first}));if(p.lid&&first!=='lider')L.splice(1,0,'lider');return L.map(function(x){return M[x]})}
var fcAt=null;
function abrirFicha(i){var p=LD.pessoas[i];fcAt=p;
 document.getElementById('fcTipo').textContent=(p.t==='visitante'?'Visitante':p.t==='comungante'?'Membro comungante':'Membro não comungante')+(p.lid?' · Líder de '+p.lid:'');
 document.getElementById('fcMsgs').innerHTML=mensagens(p).map(function(m,k){return '<a class="ld-msg'+(k===0?' prim':'')+'" href="'+(p.z?'https://wa.me/55'+p.z+'?text='+encodeURIComponent(m[1]):'#')+'" target="_blank" rel="noopener"><b>'+esc(m[0])+'</b><span>'+esc(m[1])+'</span></a>'}).join('');
 document.getElementById('fcNome').textContent=p.n;
 document.getElementById('fcInfo').textContent=p.h.length?'Último contato: '+p.u+', '+(p.dias===0?'hoje':'há '+p.dias+' dias'):'Sem contato registrado';
 var pp=proximoPasso(p);document.getElementById('fcPasso').innerHTML='<small>Próximo passo</small><b>'+esc(pp[0])+'</b><span>'+esc(pp[1])+'</span>';
 var plano=p.t==='visitante'?TRILHA.map(function(t,k){return [t,(p.trilha||[])[k]]}):[['Contato nos últimos '+limite(p)+' dias',p.dias<=limite(p)],['Visita neste ano',!!p.vis],['Participa de um PG',p.pg],['Cadastro atualizado',p.ok]].concat(p.lid?[['Conversa sobre a equipe neste mês',p.dias<=15]]:[]);
 document.getElementById('fcPlano').innerHTML=plano.map(function(x,k){return '<li class="'+(x[1]?'ok':'')+'"><button type="button" onclick="marcarPlano('+i+','+k+')" aria-label="Marcar"></button>'+esc(x[0])+'</li>'}).join('');
 document.getElementById('fcPlanoT').textContent=p.t==='visitante'?'Trilha do visitante':'Plano de cuidado';
 var cad=[['Nascimento',p.nasc],['Estado civil',p.civil],['Endereço',p.end],['WhatsApp',p.z?'('+p.z.slice(0,2)+') '+p.z.slice(2,7)+'-'+p.z.slice(7):''],['Família',p.fam],['Forma de admissão',p.adm],['Ano de admissão',p.dt]];
 document.getElementById('fcCad').hidden=p.t==='visitante';
 document.getElementById('fcCadL').innerHTML=cad.map(function(c){return '<div><span>'+c[0]+'</span><b class="'+(c[1]?'':'falta')+'">'+(c[1]?esc(c[1]):'falta')+'</b></div>'}).join('');
 var msg=encodeURIComponent('Olá, '+p.n.split(' ')[0]+'! Estamos atualizando o rol de membros da IPT. Você pode conferir e completar seus dados pelo app, em Minha área › Meu cadastro? Obrigado!');
 document.getElementById('fcPedir').href=p.z?'https://wa.me/55'+p.z+'?text='+msg:'#';
 document.getElementById('fcZap').href=zap(p.z);document.getElementById('fcNota').value='';
 document.getElementById('fcHist').innerHTML=p.h.length?p.h.map(function(h){return '<li><b>'+esc(h[0])+'</b> · '+esc(h[1])+(h[2]?'<br>'+esc(h[2]):'')+'</li>'}).join(''):'<li>Nenhum contato registrado ainda.</li>';abrirSheet('sh-ficha')}
function marcarPlano(i,k){var p=LD.pessoas[i];if(p.t==='visitante'){p.trilha=p.trilha||[false,false,false,false];p.trilha[k]=!p.trilha[k]}else{if(k===1)p.vis=p.vis?'':'dez/2026';if(k===2)p.pg=!p.pg;if(k===3)p.ok=!p.ok}var sc=sheetAberta.scrollTop;abrirFicha(i);sheetAberta.scrollTop=sc;ldMontar()}
function registrarContato(){if(!fcAt)return;var c=document.querySelector('#fcCanal .on').textContent,n=document.getElementById('fcNota').value.trim();fcAt.h.unshift([c,'hoje',n]);fcAt.dias=0;fcAt.u=c;if(c==='Visita')fcAt.vis='dez/2026';if(fcAt.t==='visitante'&&fcAt.trilha)fcAt.trilha[0]=true;fecharSheet();ldMontar();toast('Contato registrado. Próximo em '+document.getElementById('fcProx').value)}
function salvarMembro(e){e.preventDefault();var g=function(id){return document.getElementById(id).value.trim()};if(!g('nmNome')){toast('Escreva o nome');return}
 LD.pessoas.push({n:g('nmNome'),t:document.getElementById('nmTipo').value,dias:0,u:'Cadastro',z:g('nmZap').replace(/\D/g,''),nasc:g('nmNasc'),civil:g('nmCivil'),end:g('nmEnd'),adm:document.getElementById('nmAdm').value,dt:g('nmAno'),fam:g('nmFam'),vis:'',pg:false,serve:false,ok:!!(g('nmNasc')&&g('nmEnd')&&g('nmZap')),h:[]});
 document.getElementById('nmForm').reset();fecharSheet();ldMontar();toast('Adicionado ao rol')}
function publicarAviso(){var t=document.getElementById('avTit').value.trim(),x=document.getElementById('avTxt').value.trim();if(!t){toast('Escreva um título');return}
 var l=document.querySelector('#mu-avisos .mu-lista');var d=document.createElement('div');d.className='mu-item';d.innerHTML='<span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 5h16v11H8l-4 4z"/></svg></span><div><small>Aviso</small><b></b><span></span></div>';d.querySelector('b').textContent=t;d.querySelector('div span').textContent=x;l.insertBefore(d,l.firstChild);
 document.getElementById('avTit').value='';document.getElementById('avTxt').value='';toast('Aviso publicado no Mural')}
function salvarMusicas(){var a=document.getElementById('msFix').value.trim(),b=document.getElementById('msPrep').value.trim();CD_MUS[cdSemana()]=[a,b];var x=document.getElementById('ovMusFix');if(x)x.textContent=a||'A definir';var y=document.getElementById('ovMusPrep');if(y)y.textContent=b||'A definir';toast('Músicas da semana salvas')}
(function(){var m=CD_MUS[cdSemana()]||['',''];document.getElementById('msFix').value=m[0]||'';document.getElementById('msPrep').value=m[1]||''})();
ldMontar();

/* ===== Meu cadastro ===== */
var cadE=0;
function chipsUnico(id,cb){document.querySelectorAll('#'+id+' button').forEach(function(b){b.addEventListener('click',function(){document.querySelectorAll('#'+id+' button').forEach(function(x){x.classList.toggle('on',x===b)});if(cb)cb(b)})})}
chipsUnico('cSit',function(b){document.getElementById('cMembro').hidden=b.dataset.v!=='membro'});
chipsUnico('cAdm');
chipsUnico('cSexo');
(function(){var c=document.getElementById('cCpf');c.addEventListener('input',function(){var d=c.value.replace(/\D/g,'').slice(0,11),o=d;if(d.length>3)o=d.slice(0,3)+'.'+d.slice(3);if(d.length>6)o=o.slice(0,7)+'.'+d.slice(6);if(d.length>9)o=o.slice(0,11)+'-'+d.slice(9);c.value=o})})();
ligarZap(document.getElementById('cadForm'));
function addFilho(f){f=f||{};var d=document.createElement('div');d.className='cad-filho';if(f.id)d.dataset.id=f.id;d.innerHTML='<div class="cad-2"><div class="grupo"><label>Nome</label><input class="campo"></div><div class="grupo"><label>Nascimento</label><input class="campo cdata" inputmode="numeric" placeholder="dd/mm/aaaa" maxlength="10" autocomplete="off"></div></div><div class="grupo"><span class="tit">Sexo</span><div class="chips" data-g="sexo"><button type="button" data-v="M">Masculino</button><button type="button" data-v="F">Feminino</button></div></div><div class="grupo"><span class="tit">Batizado?</span><div class="chips" data-g="bat"><button type="button" data-v="sim">Sim</button><button type="button" data-v="nao">Não</button><button type="button" data-v="nao_sei">Não sei</button></div></div><button type="button" class="cad-rem" aria-label="Remover">Remover</button>';
 d.querySelectorAll('.chips').forEach(function(g){g.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){g.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b)})})})});d.querySelector('.cad-rem').onclick=function(){d.remove()};
 var i=d.querySelectorAll('input');if(f.nome)i[0].value=f.nome;if(f.nascimento)i[1].value=deIso(f.nascimento);
 [['sexo',f.sexo],['bat',f.batizado]].forEach(function(x){if(!x[1])return;var b=d.querySelector('[data-g="'+x[0]+'"] [data-v="'+x[1]+'"]');if(b)b.classList.add('on')});
 document.getElementById('cFilhos').appendChild(d)}
function cadVal(id){var e=document.getElementById(id);return e?e.value.trim():''}
function cadData(v){if(!v)return '';if(v.indexOf('/')>0)return v;var p=v.split('-');return p[2]+'/'+p[1]+'/'+p[0]}
function isoDe(v){var m=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v||'');if(!m)return null;var d=+m[1],me=+m[2],a=+m[3];if(me<1||me>12||d<1||d>31||a<1900||a>2100)return null;return m[3]+'-'+m[2]+'-'+m[1]}
function deIso(v){if(!v)return '';var p=String(v).slice(0,10).split('-');return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:''}
document.addEventListener('input',function(e){var t=e.target;if(!t.classList||!t.classList.contains('cdata'))return;var d=t.value.replace(/\D/g,'').slice(0,8),r=d;if(d.length>4)r=d.slice(0,2)+'/'+d.slice(2,4)+'/'+d.slice(4);else if(d.length>2)r=d.slice(0,2)+'/'+d.slice(2);t.value=r});
function cadResumo(){var sit=document.querySelector('#cSit .on'),adm=document.querySelector('#cAdm .on');var fil=[].map.call(document.querySelectorAll('.cad-filho'),function(f){var i=f.querySelectorAll('input');return i[0].value.trim()}).filter(Boolean);
 var R=[['Nome',cadVal('cNome')],['Sexo',(document.querySelector('#cSexo .on')||{}).textContent||''],['Nascimento',cadData(cadVal('cNasc'))],['Estado civil',cadVal('cCivil')],['Naturalidade',cadVal('cNat')],['CPF',cadVal('cCpf')],['Escolaridade',cadVal('cEsc')],['Profissão',cadVal('cProf')],['WhatsApp',cadVal('cZap')],['E-mail',cadVal('cMail')],['Endereço',[cadVal('cEnd'),cadVal('cBairro'),cadVal('cCep')].filter(Boolean).join(' · ')],['Situação',sit?sit.textContent:''],['Admissão',adm?adm.textContent:''],['Batismo',cadData(cadVal('cBat'))],['Profissão de fé',cadData(cadVal('cPf'))],['Cônjuge',cadVal('cConj')],['Casamento',cadData(cadVal('cCas'))],['Origem',cadVal('cOrigem')],['Filhos',fil.join(', ')]];
 document.getElementById('cResumo').innerHTML=(cadFoto?'<div class="cad-resfoto"><img src="'+cadFoto+'" alt="Sua foto"></div>':'')+R.map(function(r){return '<div><span>'+r[0]+'</span><b class="'+(r[1]?'':'falta')+'">'+(r[1]?esc(r[1]):'em branco')+'</b></div>'}).join('');
 document.getElementById('cOkFilhosL').hidden=!fil.length}
function cadIr(d){
 if(d>0){var bad=[].filter.call(document.querySelectorAll('.cad-et:not([hidden]) .cdata'),function(x){return x.value&&!isoDe(x.value)})[0];if(bad){toast('Confira a data: dia/mês/ano');bad.focus();return}}
 if(d>0&&cadE===0&&!cadFoto){toast('Coloque uma foto atual do rosto');return}
 if(d>0&&cadE===0&&!cadVal('cNome')){toast('Escreva seu nome completo');return}
 if(d>0&&cadE===0&&!document.querySelector('#cSexo .on')){toast('Marque o sexo');return}
 if(d>0&&cadE===0&&!cpfOk(cadVal('cCpf'))){toast('Confira o CPF');return}
 if(d>0&&cadE===1&&cadVal('cZap').replace(/\D/g,'').length<10){toast('Confira o WhatsApp');return}
 if(d>0&&cadE===4){if(!document.getElementById('cOk').checked){toast('Marque a autorização para enviar');return}if(!document.getElementById('cOkFilhosL').hidden&&!document.getElementById('cOkFilhos').checked){toast('Marque a autorização dos filhos');return}
  document.getElementById('cadForm').hidden=true;document.getElementById('cadNav').hidden=true;document.getElementById('cadFim').hidden=false;document.querySelectorAll('#cadBarra i').forEach(function(i){i.className='ok'});window.scrollTo(0,0);return}
 cadE=Math.max(0,Math.min(4,cadE+d));if(cadE===4)cadResumo();
 document.querySelectorAll('.cad-et').forEach(function(s){s.hidden=+s.dataset.et!==cadE});
 document.querySelectorAll('#cadBarra i').forEach(function(i,k){i.className=k<cadE?'ok':k===cadE?'on':''});
 document.getElementById('cadVoltar').style.visibility=cadE?'visible':'hidden';document.getElementById('cadProx').textContent=cadE===4?'Enviar cadastro':'Continuar';window.scrollTo(0,0)}
function abrirCadastro(){cadE=0;document.getElementById('cadForm').hidden=false;document.getElementById('cadNav').hidden=false;document.getElementById('cadFim').hidden=true;mostrar('cad');cadIr(0)}
document.getElementById('cadVoltar').style.visibility='hidden';
function cpfOk(v){var c=v.replace(/\D/g,'');if(c.length!==11||/^(\d)\1+$/.test(c))return false;for(var t=9;t<11;t++){var s=0;for(var i=0;i<t;i++)s+=+c[i]*(t+1-i);var d=(s*10)%11%10;if(d!==+c[t])return false}return true}
var cadFoto=null;
function escolherFoto(cam){var i=document.getElementById('cFoto');if(cam)i.setAttribute('capture','user');else i.removeAttribute('capture');i.value='';i.click()}
document.getElementById('cFoto').addEventListener('change',function(e){var f=e.target.files&&e.target.files[0];if(!f)return;if(cadFoto)URL.revokeObjectURL(cadFoto);cadFoto=URL.createObjectURL(f);var a=document.getElementById('cAv');a.innerHTML='';var im=document.createElement('img');im.src=cadFoto;im.alt='Sua foto';a.appendChild(im);document.getElementById('cFotoBt').textContent='Tirar outra'});

/* iPhone: a barra de baixo às vezes fica "presa" no meio da tela depois de abrir e fechar uma janela.
   Aqui ela é redesenhada no lugar certo sempre que isso pode acontecer. */
(function(){var nav=document.querySelector('.nav');if(!nav)return;
  function ajeita(){requestAnimationFrame(function(){nav.style.display='none';void nav.offsetHeight;nav.style.display=''})}
  window.IPT_AJEITA_NAV=ajeita;
  var fs=window.fecharSheet;if(fs)window.fecharSheet=function(){var r=fs.apply(this,arguments);setTimeout(ajeita,360);return r};
  var ff=window.fecharFoto;if(ff)window.fecharFoto=function(){var r=ff.apply(this,arguments);ajeita();return r};
  window.addEventListener('pageshow',ajeita);window.addEventListener('orientationchange',function(){setTimeout(ajeita,300)});
  document.addEventListener('visibilitychange',function(){if(!document.hidden)ajeita()});
  if(window.visualViewport)visualViewport.addEventListener('resize',function(){clearTimeout(ajeita.t);ajeita.t=setTimeout(ajeita,150)});
  /* iPhone: depois que o teclado fecha, às vezes a "tela de layout" fica mais baixa que a tela de verdade e a barra sobe.
     Compara com a área visível (visualViewport) e empurra a barra de volta para o rodapé; tira o empurrão quando volta ao normal. */
  function encaixa(){var vv=window.visualViewport;if(!vv||window.innerWidth>=480){nav.style.transform='';return}
    var teclado=document.activeElement&&/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
    var falta=Math.round(vv.height+vv.offsetTop-window.innerHeight);
    // iPhone com o app instalado: às vezes a tela inteira "encolhe" (a visível também), e a barra fica no meio.
    // Aprende a diferença normal entre a tela do aparelho e a do app; se crescer, desce a barra o que falta.
    if(navigator.standalone===true&&!teclado){var alt=window.innerHeight>window.innerWidth?Math.max(screen.height,screen.width):Math.min(screen.height,screen.width),dif=alt-window.innerHeight;
      var bk=window.innerHeight>window.innerWidth?'p':'l';encaixa.base=encaixa.base||{};if(encaixa.base[bk]==null||dif<encaixa.base[bk])encaixa.base[bk]=dif;
      var a2=dif-encaixa.base[bk];if(a2>40&&a2>falta)falta=a2}
    nav.style.transform=(!teclado&&falta>2)?'translateY('+falta+'px)':''}
  window.IPT_ENCAIXA_NAV=encaixa;
  if(window.visualViewport){visualViewport.addEventListener('resize',encaixa);visualViewport.addEventListener('scroll',encaixa)}
  function refaz(){var m=document.querySelector('meta[name=viewport]');if(m){var c=m.content;m.content=c+',maximum-scale=1';setTimeout(function(){m.content=c},60)}window.scrollBy(0,1);window.scrollBy(0,-1)}
  document.addEventListener('focusout',function(){setTimeout(function(){if(!/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||''))refaz();window.scrollTo(window.scrollX,window.scrollY);ajeita();encaixa()},120);setTimeout(encaixa,450)});
  document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(function(){refaz();encaixa()},300)});
  window.addEventListener('pageshow',encaixa);document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(encaixa,200)});
  setInterval(function(){if(!document.hidden)encaixa()},1500);
  var tr=null;window.addEventListener('scroll',function(){clearTimeout(tr);tr=setTimeout(function(){var r=nav.getBoundingClientRect(),h=window.innerHeight;if(window.innerWidth<480&&Math.abs(r.bottom-h)>2&&!document.querySelector('.sheet.on'))ajeita()},180)},{passive:true});
})();

(function(){try{var el=document.getElementById('ouvProx');if(!el)return;var P=CD_PER[cdSemana()+1];var cf=(window.IPT_CONTEUDO||{}).culto_familia;if(cf&&cf.proxTxt&&cf.semana===cdSegunda()){el.textContent=cf.proxTxt;return}el.textContent=P?'No próximo domingo: '+P.ref.replace('1Tm','1 Timóteo')+'.':'A série termina neste domingo.'}catch(x){}})();

/* Tempo de Natal (20/dez a 6/jan): o cartão do versículo do dia ganha o fundo de Natal */
(function(){var d=new Date(),m=d.getMonth()+1,dia=d.getDate();if(!((m===12&&dia>=20)||(m===1&&dia<=6)))return;
  document.documentElement.classList.add('tempo-natal')})();
