/* Quem somos › Liderança: montada a partir das funções marcadas no Painel (pastor, presbítero, diácono). */
(function(){
  var sb=window.IPT_DB,box=document.querySelector('#qs-lid .qs-lid');if(!sb||!box)return;
  var GR=[['pastor','Pastores','Pr. ','Pastor'],['presbitero','Presbíteros','Presb. ','Presbítero'],['diacono','Diáconos','Diác. ','Diácono']];
  // abaixo dos diáconos: diretorias das sociedades internas e coordenações dos ministérios (funções marcadas no Painel)
  GR=GR.concat([['ump','UMP','','Diretoria da UMP'],['saf','SAF','','Diretoria da SAF'],['uph','UPH','','Diretoria da UPH'],['recepcao','Recepção','','Coordenação da recepção'],['comunicacao','Comunicação','','Comunicação'],['coral','Coral','','Regência do coral'],['dep_infantil','Departamento infantil','','Coordenação do departamento infantil'],['lider_pg','Pequenos grupos','','Líder de PG']]);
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
  }
  sb.rpc('lideranca_publica').then(function(r){if(!r.error&&r.data)montar(r.data)});
})();
