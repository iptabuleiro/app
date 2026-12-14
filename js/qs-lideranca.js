/* Quem somos › Liderança: montada a partir das funções marcadas no Painel (pastor, presbítero, diácono). */
(function(){
  var st0=document.createElement('style');st0.textContent='.qs-soc-ver{display:block;margin:6px 0 0;padding:8px 2px;background:none;color:var(--v2);font-weight:600;font-size:14px}';document.head.appendChild(st0);
  var sb=window.IPT_DB,box=document.querySelector('#qs-lid .qs-lid');if(!sb||!box)return;
  var GR=[['pastor','Pastores','Pr. ','Pastor'],['presbitero','Presbíteros','Presb. ','Presbítero'],['diacono','Diáconos','Diác. ','Diácono']];
  // abaixo dos diáconos: diretorias das sociedades internas (com o cargo) e lideranças dos ministérios
  var SOC=[['ump','UMP'],['saf','SAF'],['uph','UPH']];
  var CARGO={presidente:'Presidente',vice:'Vice-presidente',secretario1:'1º secretário',secretario2:'2º secretário',tesoureiro:'Tesoureiro'};
  var CARGO_F={presidente:'Presidente',vice:'Vice-presidente',secretario1:'1ª secretária',secretario2:'2ª secretária',tesoureiro:'Tesoureira'};
  var ORD=['presidente','vice','secretario1','secretario2','tesoureiro'];
  var MIN=[['comunicacao','Comunicação','Líder'],['acampamento','Comissão do acampamento','Comissão'],['recepcao','Recepção','Líder'],['musica','Música','Líder'],['coral','Coral','Regência'],['dep_infantil','Departamento infantil','Coordenação'],['lider_pg','Pequenos grupos','Líder de PG']];
  function ini(n){var p=n.trim().split(/\s+/);return ((p[0]||'')[0]+((p.length>1?p[p.length-1]:'')[0]||'')).toUpperCase()}
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function montar(l){
    // o pastor que já está no app fica, se ainda não houver pastor marcado no Painel
    var fixo=box.querySelector('.qs-grupo .qs-pess');
    box.innerHTML='';
    GR.forEach(function(g){
      var ps=l.filter(function(x){return x.cargo===g[0]});
      if(!ps.length&&g[0]!=='pastor')return;
      var d=el('div','qs-grupo');d.appendChild(el('small','',g[1]));
      if(!ps.length&&fixo)d.appendChild(fixo);
      ps.forEach(function(x){var nome=x.nome.replace(/^(Pr\.|Presb\.|Diác\.)\s*/i,'');
        var p=el('div','qs-pess');p.appendChild(el('span','av',ini(nome)));var t=el('div');t.appendChild(el('b','',g[2]+nome));t.appendChild(el('span','',g[3]));p.appendChild(t);d.appendChild(p)});
      box.appendChild(d);
    });
    function pessoa(d,nome,rot){var p=el('div','qs-pess');p.appendChild(el('span','av',ini(nome)));var t=el('div');t.appendChild(el('b','',nome));t.appendChild(el('span','',rot));p.appendChild(t);d.appendChild(p)}
    SOC.forEach(function(so){
      var ps=l.filter(function(x){return x.cargo===so[0]||x.cargo.indexOf(so[0]+':')===0});if(!ps.length)return;
      ps.sort(function(a,b){var ia=ORD.indexOf(a.cargo.split(':')[1]),ib=ORD.indexOf(b.cargo.split(':')[1]);return (ia<0?9:ia)-(ib<0?9:ib)});
      var d=el('div','qs-grupo');d.appendChild(el('small','',so[1]));
      ps.forEach(function(x){var c=x.cargo.split(':')[1];pessoa(d,x.nome,c?((so[0]==='saf'?CARGO_F:CARGO)[c]||c):'Diretoria')});
      // quem tem acesso (Conselho ou a diretoria da sociedade) vê os participantes
      if((window.IPT_PODE&&IPT_PODE('rol'))||(window.IPT_TEM&&IPT_TEM(so[0]))){var bt=el('button','qs-soc-ver','Ver os participantes da '+so[1]+' ›');bt.type='button';bt.onclick=function(){mostrar('lider');setTimeout(function(){if(window.IPT_PAINEL)IPT_PAINEL.abrir('soc')},300)};d.appendChild(bt)}
      box.appendChild(d)});
    MIN.forEach(function(m){var ps=l.filter(function(x){return x.cargo===m[0]});if(!ps.length)return;
      var d=el('div','qs-grupo');d.appendChild(el('small','',m[1]));ps.forEach(function(x){pessoa(d,x.nome,m[2])});box.appendChild(d)});
  }
  sb.rpc('lideranca_publica').then(function(r){if(!r.error&&r.data)montar(r.data)});
})();
