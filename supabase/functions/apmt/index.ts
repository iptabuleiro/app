// Lê o site da APMT (somente apmt.org.br, somente leitura) para a página de oração por missionários do app da IPT.
// ?slug=nome-do-missionario -> {nome, foto, regiao, url}; sem slug -> lista [{slug, nome, pais}]
// Publicada com verify_jwt = false (só lê páginas públicas da APMT; o slug é validado).
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Content-Type': 'application/json' };
const BASE = 'https://apmt.org.br/missionarios';
function limpa(t: string) { return t.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim(); }
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    const u = new URL(req.url);
    const slug = (u.searchParams.get('slug') || '').toLowerCase();
    if (slug && !/^[a-z0-9-]{1,120}$/.test(slug)) return new Response(JSON.stringify({ erro: 'slug' }), { status: 400, headers: CORS });
    const url = slug ? BASE + '/' + slug : BASE;
    const r = await fetch(url, { headers: { 'User-Agent': 'IPT-app (oracao por missionarios)' } });
    if (!r.ok) return new Response(JSON.stringify({ erro: 'nao_encontrado', status: r.status }), { status: 404, headers: CORS });
    const html = await r.text();
    if (slug) {
      const fotos = [...html.matchAll(/https:\/\/storage\.googleapis\.com\/apmt-br\.appspot\.com\/upload\/[^"'\s)&]+?\.(?:jpe?g|png|webp)/gi)].map((m) => m[0]);
      const foto = fotos.find((f) => !/missionarios\.png|logo|icon/i.test(f)) || null;
      const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
      const nome = h1 ? limpa(h1[1]) : null;
      let regiao: string | null = null;
      if (h1) { const i = html.indexOf(h1[0]) + h1[0].length; const depois = html.slice(i, i + 1500); const m = depois.match(/>([^<>]{3,80})</); if (m) regiao = limpa(m[1]); }
      return new Response(JSON.stringify({ nome, foto, regiao, url }), { headers: { ...CORS, 'Cache-Control': 'public, max-age=86400' } });
    }
    const vistos = new Map<string, { slug: string; nome: string; pais: string }>();
    for (const m of html.matchAll(/<a[^>]+href="(?:https:\/\/apmt\.org\.br)?\/missionarios\/([a-z0-9-]+)"[^>]*>([\s\S]*?)<\/a>/gi)) {
      const s = m[1]; if (vistos.has(s)) continue;
      const partes = [...m[2].matchAll(/>([^<>]+)</g)].map((x) => limpa(x[1])).filter(Boolean);
      const txt = partes.length ? partes : [limpa(m[2])];
      vistos.set(s, { slug: s, nome: txt[0] || s, pais: txt[1] || '' });
    }
    return new Response(JSON.stringify([...vistos.values()]), { headers: { ...CORS, 'Cache-Control': 'public, max-age=86400' } });
  } catch (e) {
    return new Response(JSON.stringify({ erro: String(e) }), { status: 500, headers: CORS });
  }
});
