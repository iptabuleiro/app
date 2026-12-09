// Lê o RSS do podcast da IPT (Spotify for Creators) e devolve os episódios em JSON para o player do app.
// Só aceita endereços do Spotify for Creators / Anchor, para não virar um proxy aberto.
const PERMITIDOS = ["anchor.fm", "creators.spotify.com", "podcasters.spotify.com", "feeds.acast.com"];
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type" };

function tag(xml: string, nome: string): string {
  const m = xml.match(new RegExp(`<${nome}[^>]*>([\\s\\S]*?)</${nome}>`, "i"));
  if (!m) return "";
  return m[1].replace(/^<!\[CDATA\[/, "").replace(/\]\]>$/, "").trim();
}
function limpa(t: string): string {
  return t.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
}
function segundos(d: string): number {
  if (!d) return 0;
  if (/^\d+$/.test(d)) return +d;
  return d.split(":").map(Number).reduce((a, b) => a * 60 + b, 0);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const url = new URL(req.url).searchParams.get("url") || "";
    const alvo = new URL(url);
    if (alvo.protocol !== "https:" || !PERMITIDOS.some((h) => alvo.hostname === h || alvo.hostname.endsWith("." + h))) {
      return new Response(JSON.stringify({ erro: "endereço não permitido" }), { status: 400, headers: { ...cors, "Content-Type": "application/json" } });
    }
    const r = await fetch(alvo.toString(), { headers: { "User-Agent": "IPT-app/1.0" } });
    if (!r.ok) throw new Error("rss " + r.status);
    const xml = await r.text();
    const itens = (xml.match(/<item>[\s\S]*?<\/item>/gi) || []).slice(0, 300).map((it) => {
      const enc = it.match(/<enclosure[^>]*url="([^"]+)"/i);
      const img = it.match(/<itunes:image[^>]*href="([^"]+)"/i);
      const data = tag(it, "pubDate");
      return {
        guid: limpa(tag(it, "guid")) || (enc ? enc[1] : ""),
        titulo: limpa(tag(it, "title")),
        data: data ? new Date(data).toISOString() : null,
        audio: enc ? enc[1].replace(/&amp;/g, "&") : null,
        duracao: segundos(limpa(tag(it, "itunes:duration"))),
        descricao: limpa(tag(it, "description")).slice(0, 400),
        capa: img ? img[1].replace(/&amp;/g, "&") : null,
      };
    }).filter((x) => x.audio);
    const canal = xml.split(/<item>/i)[0].match(/<itunes:image[^>]*href="([^"]+)"/i);
    return new Response(JSON.stringify({ capa: canal ? canal[1] : null, itens }), {
      headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "public, max-age=1800" },
    });
  } catch (e) {
    console.error(e);
    return new Response(JSON.stringify({ itens: [], erro: String(e) }), { status: 200, headers: { ...cors, "Content-Type": "application/json" } });
  }
});
