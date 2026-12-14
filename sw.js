const V='ipt-v68';
const BASE=['js/obra.js','js/ficha.js','js/rol-fotos.js','js/permissoes.js','js/diaconia.js','js/dons.js','js/escalas.js','js/sociedades.js','js/servicos.js','js/cadastro.js','js/partilha.js','assets/marca/logo-branco-reduzido.png','assets/marca/logo-verde2-reduzido.png','js/qs-lideranca.js','js/lideranca-avisos.js','./','index.html','css/app.css','js/app.js','js/api.js','js/auth.js','js/painel.js','js/pdf.js','js/conselho.js','js/presbiterio.js','js/ofertas.js','js/album.js','js/pregacoes.js','js/player.js','js/lancar.js','js/metricas.js','js/metricas-painel.js','js/admin.js','js/compartilhar.js','assets/doc/logo-cores-horizontal.jpg','assets/doc/logo-cores-reduzido.jpg','assets/doc/logo-ipb.jpg','js/areas.js','js/escolhas.js','js/reflexoes.js','js/servir-dados.js','js/calendario.js','js/push.js','js/chegar.js','js/config.js','manifest.webmanifest'];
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
  e.waitUntil(self.registration.showNotification(d.titulo||'Igreja Presbiteriana do Tabuleiro',{body:d.corpo||'',icon:'assets/icon-192.png',badge:'assets/icon-192.png',tag:d.tag||'ipt',renotify:true,data:{url:d.url||'./'}}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const alvo=new URL((e.notification.data&&e.notification.data.url)||'./',self.registration.scope).href;
  // endereço no mapa (link de fora do app): abre direto
  if(!alvo.startsWith(self.registration.scope)){e.waitUntil(self.clients.openWindow(alvo));return}
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(ws=>{
    for(const w of ws){if(w.url.startsWith(self.registration.scope)&&'focus' in w){w.navigate?w.navigate(alvo).catch(()=>{}):0;return w.focus()}}
    return self.clients.openWindow(alvo);
  }));
});
