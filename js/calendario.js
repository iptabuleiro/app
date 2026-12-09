/* Calendário oficial da IPB 2027 · datas comemorativas (Mural › Agenda).
   As mesmas datas estão na tabela "calendario" do banco, que dispara a notificação do dia. */
(function(){
  var $=function(id){return document.getElementById(id)};
  var CAL=[
    ['2027-01-03','2027-01-09','Semana Mundial de Oração'],
    ['2027-02-07',null,'Dia do Homem Presbiteriano'],
    ['2027-02-14',null,'Dia da Mulher Presbiteriana'],
    ['2027-02-14',null,'Dia do Capelão Presbiteriano'],
    ['2027-03-10',null,'Primeiro Culto Protestante no Brasil'],
    ['2027-03-11',null,'Dia da Educação Cristã'],
    ['2027-03-26',null,'Dia da Paixão de Cristo'],
    ['2027-03-27',null,'Dia da Casa Editora Presbiteriana'],
    ['2027-03-28',null,'Páscoa'],
    ['2027-05-02',null,'Dia do Músico Presbiteriano'],
    ['2027-05-09',null,'Dia das Mães'],
    ['2027-05-16',null,'Dia do Jovem Presbiteriano'],
    ['2027-06-10',null,'Instalada a Sociedade Bíblica do Brasil'],
    ['2027-07-01','2027-07-31','Mês dos Pastores Jubilados e Viúvas de Pastores'],
    ['2027-07-09',null,'Dia do Diácono Presbiteriano'],
    ['2027-07-25',null,'Dia do Adolescente Presbiteriano'],
    ['2027-08-01',null,'Dia do Presbítero Presbiteriano'],
    ['2027-08-02',null,'Dia do Doador de Sangue Presbiteriano'],
    ['2027-08-08',null,'Dia dos Pais'],
    ['2027-08-12',null,'Dia do Presbiterianismo Nacional e Dia das Missões'],
    ['2027-09-01','2027-09-30','Mês de aniversário do jornal Brasil Presbiteriano'],
    ['2027-09-08',null,'Dia dos Seminários e Seminaristas'],
    ['2027-09-19',null,'Dia da Escola Dominical'],
    ['2027-10-11',null,'Dia da SAF em Revista'],
    ['2027-10-12',null,'Dia das Crianças e Dia Nacional das Crianças Presbiterianas'],
    ['2027-10-17',null,'Dia do Professor da Escola Bíblica Dominical'],
    ['2027-10-31',null,'Dia da Reforma Protestante'],
    ['2027-11-05',null,'O Imprensa Evangélica circula pela primeira vez'],
    ['2027-11-11',null,'Dia Nacional da SAF'],
    ['2027-11-25',null,'Dia Nacional da UPH'],
    ['2027-11-25',null,'Dia Nacional de Ação de Graças'],
    ['2027-11-30',null,'Dia do Teólogo'],
    ['2027-12-08',null,'Dia Nacional da Família'],
    ['2027-12-12',null,'Dia da Bíblia'],
    ['2027-12-12',null,'Dia da Esposa do Pastor Presbiteriano'],
    ['2027-12-17',null,'Dia do Pastor Presbiteriano'],
    ['2027-12-25',null,'Natal'],
    ['2027-12-31',null,'Ano Novo']
  ];
  window.IPT_CALENDARIO=CAL;
  var MES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
  var SEM=['dom','seg','ter','qua','qui','sex','sáb'];
  function hojeIso(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  function dt(i){return new Date(i+'T12:00:00')}
  function quando(x){var a=dt(x[0]);if(x[1]){var b=dt(x[1]);return a.getDate()+' a '+b.getDate()+' de '+MES[b.getMonth()]}return SEM[a.getDay()]+', '+a.getDate()+' de '+MES[a.getMonth()]}

  var css=document.createElement('style');
  css.textContent='.cal-box{margin:20px 0 8px}.cal-box h3{font-family:var(--t-marca);color:var(--v3);font-size:17px;margin:0 0 2px}.cal-box>p{margin:0 0 8px;color:var(--t2);font-size:13.5px}'+
    '.cal-l{display:flex;gap:12px;align-items:center;background:#fff;border-radius:14px;padding:10px 12px;margin-top:6px;box-shadow:var(--sombra)}.cal-l .d{flex:none;width:46px;text-align:center;line-height:1.05}.cal-l .d b{display:block;font-size:19px;color:var(--v2)}.cal-l .d small{font-size:11px;text-transform:uppercase;color:var(--t2);font-weight:700}'+
    '.cal-l .t b{display:block;color:var(--v3);font-size:14.5px}.cal-l .t small{color:var(--t2);font-size:12.5px}.cal-l.hoje{outline:2px solid var(--v1)}'+
    '.cal-m{font-weight:700;color:var(--v2);font-size:12px;letter-spacing:.06em;text-transform:uppercase;margin:14px 0 2px}.cal-mais{width:100%;margin-top:10px}';
  document.head.appendChild(css);

  var todos=false;
  function linha(x,h){var a=dt(x[0]),em=x[0]<=h&&(x[1]||x[0])>=h;return '<div class="cal-l'+(em?' hoje':'')+'"><span class="d"><b>'+a.getDate()+'</b><small>'+MES[a.getMonth()].slice(0,3)+'</small></span><span class="t"><b>'+x[2]+'</b><small>'+(em?'Hoje · ':'')+quando(x)+'</small></span></div>'}
  function montar(){
    var ag=$('mu-agenda');if(!ag)return;
    var box=$('calIPB');if(!box){box=document.createElement('div');box.className='cal-box';box.id='calIPB';ag.appendChild(box)}
    var h=hojeIso(),prox=CAL.filter(function(x){return (x[1]||x[0])>=h});
    var corpo;
    if(todos){var m=-1;corpo=CAL.map(function(x){var mm=dt(x[0]).getMonth(),t='';if(mm!==m){m=mm;t='<div class="cal-m">'+MES[mm]+'</div>'}return t+linha(x,h)}).join('')}
    else corpo=prox.slice(0,4).map(function(x){return linha(x,h)}).join('');
    box.innerHTML='<h3>Calendário da IPB 2027</h3><p>Datas comemorativas da Igreja Presbiteriana do Brasil.</p>'+corpo+
      '<button class="bt-s cal-mais" id="calTodos">'+(todos?'Ver só as próximas':'Ver o ano todo')+'</button>';
    $('calTodos').onclick=function(){todos=!todos;montar();if(!todos)box.scrollIntoView({block:'nearest'})};
    var ob=ag.querySelector('.mu-obs');if(ob){var p=window.dgProximo&&dgProximo();ob.innerHTML=p?'O próximo <b>De Graça</b> é no '+dgQuando().toLowerCase()+'.':'Uma vez por mês, no sábado, tem o <b>De Graça</b>. As datas de 2027 saem em breve.'}
  }
  window.IPT_CAL_MONTAR=montar;
  montar();setTimeout(montar,1500);
})();
