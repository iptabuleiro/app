/* Temporadas do calendário da IPB: em cada época o app troca sozinho o fundo do versículo do dia,
   os fundos de compartilhar e a imagem das programações sem foto. Fora delas, tudo volta ao normal.
   Natal: 20 a 26/12 · Ano Novo: 27/12 a 2/1 · Semana de Oração: do 1º domingo de janeiro ao sábado seguinte ·
   Paixão e Páscoa: da Sexta da Paixão ao sábado depois da Páscoa · Mês da Família: maio · Mês de Missões: agosto ·
   Reforma Protestante: 25 a 31/10 */
(function(){
  var F='assets/fundos/';
  function pascoa(a){var b=a%19,c=Math.floor(a/100),d=a%100,e=Math.floor(c/4),f=c%4,g=Math.floor((c+8)/25),h=Math.floor((c-g+1)/3),
    i=(19*b+c-e-h+15)%30,k=Math.floor(d/4),l=d%4,m=(32+2*f+2*k-i-l)%7,n=Math.floor((b+11*i+22*m)/451),mes=Math.floor((i+m-7*n+114)/31),dia=((i+m-7*n+114)%31)+1;return new Date(a,mes-1,dia)}
  function d0(x){return new Date(x.getFullYear(),x.getMonth(),x.getDate())}
  function entre(h,a,b){return h>=a&&h<=b}
  var T={
    natal:{nome:'Natal',verso:[[F+'verso-natal.jpg','Estrela'],[F+'culto-natal.jpg','Manjedoura']],prog:F+'culto-natal.jpg'},
    anonovo:{nome:'Ano Novo',verso:[[F+'verso-anonovo.jpg','Aurora']],prog:F+'verso-anonovo.jpg'},
    pascoa:{nome:'Paixão e Páscoa',verso:[[F+'verso-pascoa.jpg','Túmulo vazio']],prog:F+'verso-pascoa.jpg'},
    oracao:{nome:'Semana de Oração',verso:[[F+'verso-oracao.jpg','Madrugada']],prog:F+'verso-oracao.jpg'},
    familia:{nome:'Mês da Família',verso:[[F+'verso-familia.jpg','Lar']],prog:F+'verso-familia.jpg'},
    missoes:{nome:'Mês de Missões',verso:[[F+'verso-missoes.jpg','Nações']],prog:F+'verso-missoes.jpg'},
    reforma:{nome:'Reforma Protestante',verso:[[F+'verso-reforma.jpg','Bíblia aberta']],prog:F+'verso-reforma.jpg'}};
  function atual(dt){var h=d0(dt||new Date()),a=h.getFullYear(),m=h.getMonth()+1,d=h.getDate();
    if(m===12&&d>=20&&d<=26)return 'natal';
    if((m===12&&d>=27)||(m===1&&d<=2))return 'anonovo';
    var dom=1;while(new Date(a,0,dom).getDay()!==0)dom++;if(entre(h,new Date(a,0,dom),new Date(a,0,dom+6)))return 'oracao';
    var p=pascoa(a),ini=new Date(a,p.getMonth(),p.getDate()-2),fim=new Date(a,p.getMonth(),p.getDate()+6);if(entre(h,ini,fim))return 'pascoa';
    if(m===5)return 'familia';if(m===8)return 'missoes';
    if(m===10&&d>=25)return 'reforma';
    return ''}
  // imagem para uma programação sem foto, pelo nome dela (vale o ano todo: "Culto de Natal", "Culto de Páscoa"...)
  function progImg(titulo){var t=String(titulo||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    if(/natal|cantata/.test(t))return T.natal.prog;if(/pascoa|paixao|ressurrei/.test(t))return T.pascoa.prog;
    if(/ano novo|virada|vigilia de ano/.test(t))return T.anonovo.prog;if(/reforma protestante/.test(t))return T.reforma.prog;
    if(/semana de oracao|vigilia/.test(t))return T.oracao.prog;if(/miss(ao|oes)|missionari/.test(t))return T.missoes.prog;if(/familia/.test(t))return T.familia.prog;return ''}
  window.IPT_TEMPORADA={atual:atual,dados:function(k){return T[k===undefined?atual():k]||null},progImg:progImg,pascoa:pascoa};
})();
