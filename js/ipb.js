/* Quem somos › No que cremos: o que é a Igreja Presbiteriana do Brasil, como ela se governa,
   suas agências (APMT, JMN, APECOM) e outros links úteis. Tudo clicável, abre o site oficial. */
(function(){
  var pai=document.getElementById('qs-crer');if(!pai)return;
  function svg(p){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'}
  var I={
    igreja:'<path d="M12 2v4M10 4h4"/><path d="M5 21V11l7-5 7 5v10"/><path d="M10 21v-5h4v5"/>',
    conc:'<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M12 7.5v4M12 11.5l-5.5 5M12 11.5l5.5 5"/>',
    globo:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    mapa:'<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
    mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    jornal:'<path d="M4 5h13v14H6a2 2 0 0 1-2-2z"/><path d="M17 8h3v9a2 2 0 0 1-2 2M8 9h5M8 13h5"/>',
    livro:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
    escola:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',
    doc:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    seta:'<path d="M7 17 17 7M9 7h8v8"/>',
    abre:'<path d="M6 9l6 6 6-6"/>'
  };
  function link(url,ic,t,s){return '<a class="ipb-l" href="'+url+'" target="_blank" rel="noopener"><span class="ic">'+svg(I[ic])+'</span><div><b>'+t+'</b><span>'+s+'</span></div><span class="ipb-ir">'+svg(I.seta)+'</span></a>'}
  function bloco(id,ic,t,s,corpo){return '<div class="card ipb-c"><button class="qs-abre" aria-expanded="false" data-ipb="'+id+'"><span class="ic">'+svg(I[ic])+'</span><div><b>'+t+'</b><span>'+s+'</span></div><span class="seta">'+svg(I.abre)+'</span></button><div class="ipb-corpo" id="ipb-'+id+'" hidden>'+corpo+'</div></div>'}

  var css=document.createElement('style');
  css.textContent='.ipb-hist .ipb-c{margin:0 0 12px}.ipb-c{margin-top:12px;padding:10px!important}.ipb-corpo{padding:12px 4px 2px}.ipb-corpo p{font-size:15px;line-height:1.6;color:var(--texto,#1B3528);margin:0 0 10px}.ipb-corpo h4{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--t2);margin:14px 0 6px}'+
    '.ipb-nums{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:6px 0 12px}.ipb-nums div{background:var(--papel);border-radius:14px;padding:10px 8px;text-align:center}.ipb-nums b{display:block;font-family:var(--t-marca);font-size:20px;color:var(--v2)}.ipb-nums span{font-size:12px;color:var(--t2);line-height:1.3;display:block}'+
    '.ipb-conc{display:grid;gap:6px;margin:4px 0 10px}.ipb-conc div{background:var(--papel);border-radius:14px;padding:10px 12px;font-size:14px;color:var(--t2);line-height:1.45}.ipb-conc b{color:var(--v3);display:block;font-size:15px}'+
    '.ipb-l{display:flex;align-items:center;gap:12px;padding:10px 12px 10px 10px;border-radius:16px;background:var(--papel);margin-bottom:8px;text-decoration:none}.ipb-l .ic{flex:none;width:40px;height:40px;border-radius:12px;background:#fff;color:var(--v2);display:grid;place-items:center}.ipb-l .ic svg{width:20px;height:20px}'+
    '.ipb-l div{flex:1;min-width:0}.ipb-l b{display:block;font-size:15px;color:var(--v3)}.ipb-l span:not(.ic){display:block;font-size:13px;color:var(--t2);line-height:1.4}.ipb-l .ipb-ir{flex:none;color:var(--v2);display:grid;place-items:center}.ipb-l .ipb-ir svg{width:18px;height:18px}'+
    '.ipb-fonte{font-size:12px;color:var(--t2);margin-top:6px}';
  document.head.appendChild(css);

  var historia=
    bloco('o-que','igreja','A Igreja Presbiteriana do Brasil','O que é a IPB e como ela começou',
      '<p>A IPB é uma igreja reformada que tem as Escrituras do Antigo e do Novo Testamento como única regra de fé e prática. Ela é formada por igrejas locais unidas na mesma fé e no mesmo governo. A Igreja Presbiteriana do Tabuleiro é uma dessas igrejas.</p>'+
      '<p>A IPB considera como seu início o dia 12 de agosto de 1859, quando o missionário Ashbel Green Simonton chegou ao Rio de Janeiro, aos 26 anos. Em poucos anos vieram o primeiro jornal evangélico do país, a Imprensa Evangélica (1864), o primeiro presbitério (1865) e o primeiro seminário (1867). José Manoel da Conceição, ex-padre convertido, foi o primeiro pastor evangélico brasileiro.</p>'+
      '<h4>A IPB hoje</h4><div class="ipb-nums"><div><b>703 mil</b><span>membros</span></div><div><b>4.915</b><span>pastores</span></div><div><b>6.360</b><span>igrejas, congregações e pontos de pregação</span></div></div>'+
      '<p class="ipb-fonte">Números de 2022, do site oficial da IPB.</p>'+
      link('https://www.ipb.org.br/sobre-a-ipb.php','igreja','Sobre a IPB','Site oficial da Igreja Presbiteriana do Brasil')+
      link('https://www.executivaipb.com.br/site/constituicao/constituicao.pdf','doc','Constituição da IPB','Como a igreja se organiza e se governa (PDF)'));
  var html=
    bloco('governo','conc','Como a igreja é governada','Presbíteros, concílios e diáconos',
      '<p>“Presbiteriana” vem de presbítero, que quer dizer ancião. A igreja é governada por presbíteros eleitos pela própria igreja, reunidos em concílios, e não por uma só pessoa. Cristo é o único cabeça da igreja.</p>'+
      '<div class="ipb-conc"><div><b>Conselho</b>O pastor e os presbíteros de cada igreja local. Cuidam da vida espiritual da igreja.</div><div><b>Presbitério</b>Pastores e presbíteros das igrejas de uma região.</div><div><b>Sínodo</b>Reúne três ou mais presbitérios.</div><div><b>Supremo Concílio</b>A assembleia que reúne toda a IPB.</div></div>'+
      '<p>Os <b>diáconos</b>, também eleitos pela igreja, servem no cuidado das pessoas e das necessidades práticas, como em Atos 6.</p>')+
    bloco('missoes','globo','Missões da IPB','APMT e JMN: no Brasil e no mundo',
      '<p>A IPB tem duas agências missionárias. As ofertas e as orações da igreja sustentam os missionários que elas enviam. Na página de Oração, a sua família pode participar em oração.</p>'+
      link('https://apmt.org.br','globo','APMT · Agência Presbiteriana de Missões Transculturais','Envia missionários a outros povos e culturas, no Brasil e em outros países')+
      link('https://apmt.org.br/missionarios','globo','Missionários da APMT','Conheça quem está no campo e por onde orar')+
      link('https://www.ipb.org.br/evangelizacao-jmn','mapa','JMN · Junta de Missões Nacionais','Planta igrejas presbiterianas em lugares do Brasil que ainda não têm'))+
    bloco('com','mic','Evangelização e comunicação','APECOM e o Brasil Presbiteriano',
      link('https://www.ipb.org.br/autarquias-apecom','mic','APECOM · Agência Presbiteriana de Evangelização e Comunicação','Projetos de evangelização, cursos e conteúdos da IPB, como o Minha Cidade para Cristo')+
      link('https://www.ipb.org.br/conteudos?conteudo=brasilpresbiteriano','jornal','Brasil Presbiteriano','Jornal oficial da IPB, publicado desde 1958'))+
    bloco('mais','livro','Para ler e estudar','Editora, seminários e educação',
      link('https://editoraculturacrista.com.br/','livro','Editora Cultura Cristã','A editora da IPB: Bíblias, os Símbolos de Fé, a revista da Escola Bíblica e livros')+
      link('https://www.ipb.org.br/autarquias-editora','livro','Casa Editora Presbiteriana','Responsável pela Cultura Cristã')+
      link('https://www.mackenzie.br','escola','Instituto Presbiteriano Mackenzie','Escolas e universidade mantidas pela IPB')+
      link('https://www.ipb.org.br/seminario-teologico-do-nordeste','escola','Seminários da IPB','Onde se formam os pastores. Este é o Seminário Teológico do Nordeste'));

  // primeiro a história da IPB, depois os Símbolos de Fé e as outras informações
  var h=document.createElement('div');h.className='ipb ipb-hist';h.innerHTML=historia;pai.insertBefore(h,pai.firstElementChild);
  var ref=pai.querySelector('.qs-pergunta');
  var box=document.createElement('div');box.className='ipb';box.innerHTML=html;
  if(ref)pai.insertBefore(box,ref);else pai.appendChild(box);
  pai.querySelectorAll('[data-ipb]').forEach(function(b){b.onclick=function(){var c=document.getElementById('ipb-'+b.dataset.ipb),a=c.hidden;c.hidden=!a;b.setAttribute('aria-expanded',a)}});
})();
