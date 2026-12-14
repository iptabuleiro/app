/* Painel › Servir › Dons e profissões: quem quer servir em cada área e as profissões da igreja,
   a partir do que cada membro marcou no cadastro. Lê pela função membros_servir() (permissão "servir" ou "rol"). */
(function(){
  function $(id){return document.getElementById(id)}
  function e(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function pode(){return !!(window.IPT_PODE&&(IPT_PODE('servir')||IPT_PODE('rol')))}
  function norm(t){return String(t||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim()}
  function ini(n){var p=String(n||'').trim().split(/\s+/);return ((p[0]||'')[0]||'')+((p.length>1?p[p.length-1]:'')[0]||'')}
  function cap(t){t=String(t||'').trim();return t?t.charAt(0).toUpperCase()+t.slice(1):''}
  var TRAB={trabalho:'Trabalha',desempregado:'Desempregado(a)',estudante:'Estudante',aposentado:'Aposentado(a)',do_lar:'Trabalha em casa'};
  var modo='area',busca='',lista=[],fotos={};
  var css=document.createElement('style');
  css.textContent='#ld-dons .dn-modo{display:flex;gap:6px;margin:0 0 10px}#ld-dons .dn-modo button{flex:1;min-height:40px;border-radius:999px;background:#fff;font-weight:600;color:var(--t2);font-size:14px;box-shadow:inset 0 0 0 1px var(--linha,#E3EAE5)}#ld-dons .dn-modo button.on{background:var(--v3);color:#fff;box-shadow:none}'+
    '#ld-dons .dn-res{font-size:13.5px;color:var(--t2);margin:0 0 12px}'+
    '#ld-dons details.dn-g{background:#fff;border-radius:18px;box-shadow:var(--sombra);margin-bottom:10px;overflow:hidden}#ld-dons .dn-g>summary{list-style:none;display:flex;align-items:center;gap:10px;padding:14px 16px;cursor:pointer}#ld-dons .dn-g>summary::-webkit-details-marker{display:none}'+
    '#ld-dons .dn-g>summary b{flex:1;color:var(--v3);font-size:16px}#ld-dons .dn-n{min-width:28px;height:28px;padding:0 9px;border-radius:14px;background:rgba(44,133,99,.1);color:var(--v2);font-weight:700;font-size:14px;line-height:28px;text-align:center}'+
    '#ld-dons .dn-g>summary i{font-style:normal;color:var(--v2);font-size:22px;transition:transform .2s}#ld-dons .dn-g[open]>summary i{transform:rotate(90deg)}'+
    '#ld-dons .dn-p{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:10px 16px;border-top:1px solid var(--linha,#E3EAE5);background:none}#ld-dons .dn-av{flex:0 0 40px;height:40px;border-radius:50%;background:#73907F center/cover;color:#fff;font-weight:700;font-size:14px;display:grid;place-items:center}'+
    '#ld-dons .dn-p span.dn-tx{flex:1;min-width:0}#ld-dons .dn-p b{display:block;color:var(--v3);font-size:15px}#ld-dons .dn-p small{display:block;color:var(--t2);font-size:13px}#ld-dons .dn-vazio{color:var(--t2);font-size:14px;padding:6px 2px}';
  document.head.appendChild(css);

  function aba(){
    var abas=document.querySelector('.ld-abas');if(!abas)return null;
    var bt=abas.querySelector('[data-ld="dons"]'),sec=$('ld-dons');
    if(!bt){bt=document.createElement('button');bt.dataset.ld='dons';bt.textContent='Dons e profissões';bt.onclick=function(){ldAba('dons');carregar()};abas.appendChild(bt)}
    if(!sec){sec=document.createElement('section');sec.className='ld-painel';sec.id='ld-dons';sec.hidden=true;var ref=$('ld-servir')||$('ld-cuidado');ref.insertAdjacentElement('afterend',sec)}
    bt.hidden=!pode();return {bt:bt,sec:sec};
  }
  function pessoa(m,sub){
    var f=fotos[m.foto_path];
    return '<button type="button" class="dn-p" data-id="'+m.id+'"><span class="dn-av"'+(f?' style="background-image:url(\''+f+'\')"':'')+'>'+(f?'':e(ini(m.nome)))+'</span><span class="dn-tx"><b>'+e(m.nome)+'</b><small>'+e(sub||'')+'</small></span></button>'}
  function grupo(t,l,sub,aberto){return '<details class="dn-g"'+(aberto?' open':'')+'><summary><b>'+e(t)+'</b><span class="dn-n">'+l.length+'</span><i>›</i></summary>'+l.map(function(m){return pessoa(m,sub(m))}).join('')+'</details>'}
  function areasDe(m){return (m.areas||[]).concat(m.outro?[m.outro]:[]).map(function(x){return String(x||'').trim()}).filter(function(x,i,l){return x&&l.indexOf(x)===i})}
  function montar(){
    var a=aba();if(!a||!pode())return;var s=a.sec;
    var q=norm(busca),vis=lista.filter(function(m){return !q||norm(m.nome+' '+(m.profissao||'')+' '+areasDe(m).join(' ')).indexOf(q)>=0});
    var resp=lista.filter(function(m){return m.trabalho||areasDe(m).length}),querem=lista.filter(function(m){return areasDe(m).some(function(x){return x!=='Ainda não sei'})});
    var html='<div class="dn-modo"><button type="button" data-m="area" class="'+(modo==='area'?'on':'')+'">Por área para servir</button><button type="button" data-m="prof" class="'+(modo==='prof'?'on':'')+'">Por profissão</button></div>'+
      '<input class="campo" id="dnBusca" placeholder="Buscar nome, profissão ou área" value="'+e(busca)+'" style="margin:0 0 10px">'+
      '<p class="dn-res">'+resp.length+' de '+lista.length+' membros já responderam · '+querem.length+' querem servir em alguma área</p>';
    if(modo==='area'){
      var G={};vis.forEach(function(m){areasDe(m).forEach(function(x){(G[x]=G[x]||[]).push(m)})});
      var ks=Object.keys(G).sort(function(x,y){if(x==='Ainda não sei')return 1;if(y==='Ainda não sei')return -1;return G[y].length-G[x].length||x.localeCompare(y)});
      html+=ks.length?ks.map(function(k){return grupo(k,G[k],function(m){return cap(m.profissao)||TRAB[m.trabalho]||''},!!q)}).join(''):'<p class="dn-vazio">Ninguém marcou áreas ainda.</p>';
    }else{
      var P={},nomes={};vis.forEach(function(m){var p=cap(m.profissao);var k=norm(p)||'~';(P[k]=P[k]||[]).push(m);if(p&&!nomes[k])nomes[k]=p});
      var kp=Object.keys(P).sort(function(x,y){if(x==='~')return 1;if(y==='~')return -1;return (nomes[x]||'').localeCompare(nomes[y]||'')});
      html+=kp.length?kp.map(function(k){return grupo(k==='~'?'Sem profissão informada':nomes[k],P[k],function(m){var l=areasDe(m).filter(function(x){return x!=='Ainda não sei'});return (TRAB[m.trabalho]?TRAB[m.trabalho]+(l.length?' · ':''):'')+(l.length?'Quer servir: '+l.join(', '):'')},!!q)}).join(''):'<p class="dn-vazio">Nenhuma profissão informada ainda.</p>';
    }
    var nr=lista.filter(function(m){return !m.trabalho&&!areasDe(m).length});
    if(nr.length&&!q)html+=grupo('Ainda não atualizaram o cadastro',nr,function(m){return cap(m.profissao)},false);
    s.innerHTML=html;
    s.querySelectorAll('.dn-modo button').forEach(function(b){b.onclick=function(){modo=b.dataset.m;montar()}});
    var bu=$('dnBusca');bu.oninput=function(){busca=bu.value;var p=bu.selectionStart;montar();var n=$('dnBusca');n.focus();try{n.setSelectionRange(p,p)}catch(x){}};
    s.querySelectorAll('.dn-p').forEach(function(b){b.onclick=function(){
      if(!(window.IPT_PODE&&IPT_PODE('rol'))||!window.LD||!window.abrirFicha)return;
      var i=(LD.pessoas||[]).findIndex(function(p){return p.id===b.dataset.id});if(i>=0)abrirFicha(i)}});
  }
  function carregar(){
    if(!window.IPT_SERV||!window.IPT_DB||!pode())return;
    IPT_SERV.banco.funcao('membros_servir').then(function(d){lista=d||[];montar();
      var ps=lista.map(function(m){return m.foto_path}).filter(function(p){return p&&!fotos[p]});
      if(ps.length&&IPT_PODE('rol'))IPT_SERV.arquivos.urlsPrivadas('fotos',ps).then(function(m){Object.keys(m).forEach(function(k){fotos[k]=m[k]});montar()}).catch(function(){});
    }).catch(function(er){console.error(er);toast('Não conseguimos carregar os dons')});
  }
  window.IPT_DONS={carregar:carregar,montar:montar};
  function iniciar(){var a=aba();if(a&&pode()&&!a.sec.hidden)carregar()}
  setTimeout(iniciar,800);setInterval(function(){var a=aba()},3000);
})();
