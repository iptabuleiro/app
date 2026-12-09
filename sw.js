const V='ipt-v19';
const BASE=['./','index.html','css/app.css','js/app.js','js/api.js','js/auth.js','js/painel.js','js/pdf.js','js/conselho.js','js/presbiterio.js','js/ofertas.js','js/album.js','js/pregacoes.js','js/player.js','js/lancar.js','js/metricas.js','js/metricas-painel.js','js/admin.js','js/compartilhar.js','assets/doc/logo-cores-horizontal.jpg','assets/doc/logo-cores-reduzido.jpg','assets/doc/logo-ipb.jpg','js/areas.js','js/escolhas.js','js/config.js','manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(BASE)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return; // Supabase, YouTube e Spotify sempre pela rede
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)));
});
