const V='ipt-v126';
const BASE=['js/obra.js','js/ficha.js','js/rol-fotos.js','js/permissoes.js','js/diaconia.js','js/dons.js','js/escalas.js','js/sociedades.js','js/servicos.js','js/cadastro.js','js/partilha.js','assets/marca/logo-branco-reduzido.png','assets/saf-fundo.jpg','assets/render-grande.jpg','assets/saf-reuniao-oracao.jpg','assets/marca/logo-verde2-reduzido.png','js/qs-lideranca.js','js/oracao.js','js/ajuntamento.js','js/ipb.js','js/conversa.js','js/lembrete-cadastro.js','js/revisao.js','js/saf.js','js/pg-semana.js','js/abrir-link.js','js/rol-pendentes.js','js/notifs-painel.js','js/carrossel.js','js/culto-relato.js','js/culto-copiar.js','js/agenda-semana.js','js/biblioteca.js','js/servir-visao.js','js/paginas.js','js/pg.js','data/apmt-2025-2026.json','js/notifs.js','js/lideranca-avisos.js','./','index.html','css/app.css','js/app.js','js/api.js','js/auth.js','js/painel.js','js/pdf.js','js/conselho.js','js/presbiterio.js','js/ofertas.js','js/album.js','js/pregacoes.js','js/player.js','js/lancar.js','js/metricas.js','js/metricas-painel.js','js/admin.js','js/compartilhar.js','assets/doc/logo-cores-horizontal.jpg','assets/doc/logo-cores-reduzido.jpg','assets/doc/logo-ipb.jpg','js/areas.js','js/escolhas.js','js/reflexoes.js','js/servir-dados.js','js/calendario.js','js/push.js','js/chegar.js','js/config.js','manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(BASE)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return; // Supabase, YouTube e Spotify sempre pela rede
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)));
});

// notificações
self.addEventListener('push',e=>{
  let d={};try{d=e.data?e.data.json():{}}catch(x){d={titulo:'IPT',corpo:e.data&&e.data.text()}}
  // contador no ícone do app: soma 1 a cada notificação até a pessoa ler no app
  const conta=caches.open('ipt-badge').then(c=>c.match('n').then(r=>r?r.text():'0').then(t=>{const n=(parseInt(t,10)||0)+1;return c.put('n',new Response(String(n))).then(()=>{if(self.navigator.setAppBadge)return self.navigator.setAppBadge(n).catch(()=>{})})})).catch(()=>{});
  e.waitUntil(Promise.all([conta,self.registration.showNotification(d.titulo||'Igreja Presbiteriana do Tabuleiro',{body:d.corpo||'',icon:'assets/icon-192.png',badge:'assets/icon-192.png',tag:d.tag||'ipt',renotify:true,data:{url:d.url||'./',chave:d.tag||''}})]));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  let alvo=new URL((e.notification.data&&e.notification.data.url)||'./',self.registration.scope).href;
  // avisa o app qual notificação foi aberta, para marcar como lida
  const ch=e.notification.data&&e.notification.data.chave;
  if(ch&&alvo.startsWith(self.registration.scope)){const u=new URL(alvo);u.searchParams.set('nl',ch);alvo=u.href}
  // endereço no mapa (link de fora do app): abre direto
  // link de fora do app (mapa, Meet): no iPhone o app abre no lugar dele, então o app mostra um botão para abrir
  if(!alvo.startsWith(self.registration.scope))alvo=self.registration.scope+'#abrir='+encodeURIComponent(alvo);
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(ws=>{
    for(const w of ws){if(w.url.startsWith(self.registration.scope)&&'focus' in w){w.postMessage({ipt:'abrir',chave:ch||'',titulo:e.notification.title||'',url:(e.notification.data&&e.notification.data.url)||''});return w.focus()}}
    return self.clients.openWindow(alvo);
  }));
});
