// Notificações do app da IPT (Web Push).
// POST {acao:"inscrever", sub, ua?}            → guarda a inscrição do aparelho (público; com login, liga o aparelho à pessoa)
// POST {acao:"sair", endpoint}                  → remove a inscrição (público)
// POST {acao:"enviar", id}      + x-segredo      → envia a notificação da fila (para todos, ou só para as funções em "para")
// POST {acao:"podcast"}         + x-segredo      → confere se há episódio novo no Spotify e põe na fila
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

const URL_ = Deno.env.get("SUPABASE_URL")!;
const SR = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const db = createClient(URL_, SR, { auth: { persistSession: false } });
// chaves guardadas no Vault do banco (função push_config, só para o service role)
let SEGREDO = "";
let pronto: Promise<void> | null = null;
function config() {
  if (!pronto) pronto = db.rpc("push_config").then(({ data, error }) => {
    if (error || !data) { pronto = null; throw error || new Error("sem config"); }
    webpush.setVapidDetails("mailto:conselho.1ipt@gmail.com", data.pub, data.priv);
    SEGREDO = data.segredo;
  });
  return pronto;
}

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, apikey, authorization, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "content-type": "application/json" } });
const PAPEIS = ["pendente", "membro", "lider", "tesoureiro", "diacono", "presbitero", "pastor", "admin"];
const HOSTS = /^(fcm\.googleapis\.com|web\.push\.apple\.com|updates\.push\.services\.mozilla\.com|[a-z0-9.-]+\.notify\.windows\.com|push\.services\.mozilla\.com)$/;

function texto(s: string, n: number) { s = (s || "").replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1) + "…" : s; }

async function enviar(id: number) {
  const { data: n } = await db.from("notificacoes").select("*").eq("id", id).maybeSingle();
  if (!n || n.enviada_em) return { ok: true, pulou: true };
  // cada notificação com a sua marca: uma nova não substitui em silêncio a anterior do mesmo tipo
  const payload = JSON.stringify({ titulo: texto(n.titulo, 80), corpo: texto(n.corpo || "", 180), url: n.url || "./", tag: n.chave || n.tipo || "ipt" });
  // aviso só para algumas funções (ex.: liderança): manda só para os aparelhos dessas pessoas
  let alvo: string[] | null = null;
  if (Array.isArray(n.para) && n.para.length) {
    const [a, b] = await Promise.all([
      db.from("perfis").select("id").in("papel", n.para.filter((x: string) => PAPEIS.includes(x))),
      db.from("perfis").select("id").overlaps("funcoes", n.para),
    ]);
    // 'u:<id>' = uma pessoa específica (ex.: lembrete de cadastro)
    const pessoas = n.para.filter((x: string) => x.startsWith("u:")).map((x: string) => x.slice(2));
    alvo = [...new Set([...(a.data || []), ...(b.data || [])].map((p: { id: string }) => p.id).concat(pessoas))];
    if (!alvo.length) { await db.from("notificacoes").update({ enviada_em: new Date().toISOString(), enviados: 0 }).eq("id", id); return { ok: true, enviados: 0 }; }
  }
  let ok = 0, fora = 0, de = 0;
  const falhas: string[] = [];
  for (;;) {
    let q = db.from("push_inscricoes").select("endpoint,p256dh,auth").order("endpoint");
    if (alvo) q = q.in("user_id", alvo);
    const { data: subs } = await q.range(de, de + 499);
    if (!subs || !subs.length) break;
    await Promise.all(subs.map(async (s) => {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 60 * 60 * 24, urgency: "high" });
        ok++;
      } catch (e) {
        const c = (e as { statusCode?: number }).statusCode;
        falhas.push(new URL(s.endpoint).hostname + ":" + (c || "erro"));
        if (c === 404 || c === 410) { fora++; await db.from("push_inscricoes").delete().eq("endpoint", s.endpoint); }
      }
    }));
    if (subs.length < 500) break;
    de += 500;
  }
  if (falhas.length) console.log("push falhas", id, falhas.join(" "));
  await db.from("notificacoes").update({ enviada_em: new Date().toISOString(), enviados: ok }).eq("id", id);
  return { ok: true, enviados: ok, removidos: fora };
}

async function podcast() {
  const { data: c } = await db.from("conteudo").select("chave,valor").in("chave", ["podcast", "podcast_ultimo"]);
  const rss = c?.find((x) => x.chave === "podcast")?.valor?.rss;
  const ultimo = c?.find((x) => x.chave === "podcast_ultimo")?.valor?.guid;
  if (!rss || !/^https:\/\/(anchor\.fm|podcasters\.spotify\.com|creators\.spotify\.com)\//.test(rss)) return { ok: false, motivo: "sem rss" };
  const xml = await (await fetch(rss)).text();
  const item = xml.split(/<item[\s>]/)[1];
  if (!item) return { ok: false, motivo: "rss vazio" };
  const tira = (t: string) => (item.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)) || [])[1]?.replace(/<!\[CDATA\[|\]\]>/g, "").trim() || "";
  const guid = tira("guid"), titulo = tira("title");
  if (!guid || guid === ultimo) return { ok: true, novo: false };
  await db.from("conteudo").upsert({ chave: "podcast_ultimo", valor: { guid, titulo }, atualizado_em: new Date().toISOString() });
  if (!ultimo) return { ok: true, novo: false, primeiro: true }; // primeira conferência: só guarda
  await db.from("notificacoes").insert({ chave: "pod:" + guid, tipo: "pregacao", titulo: "Nova pregação", corpo: titulo, url: "./#ouvir" });
  return { ok: true, novo: true };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ erro: "método" }, 405);
  let b: Record<string, any> = {};
  try { b = await req.json(); } catch { return json({ erro: "json" }, 400); }
  try {
    await config();
    const interno = !!SEGREDO && req.headers.get("x-segredo") === SEGREDO;
    if (b.acao === "inscrever") {
      const s = b.sub || {};
      let host = "";
      try { host = new URL(s.endpoint).hostname; } catch { /* */ }
      if (!HOSTS.test(host) || !s.keys?.p256dh || !s.keys?.auth) return json({ erro: "inscrição inválida" }, 400);
      // se a pessoa está logada, liga o aparelho a ela (para os avisos da liderança)
      let user_id: string | null = null;
      const tok = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
      if (tok && tok.split(".").length === 3) {
        try { const { data } = await db.auth.getUser(tok); user_id = data?.user?.id || null; } catch { /* */ }
      }
      const reg: Record<string, unknown> = { endpoint: s.endpoint, p256dh: s.keys.p256dh, auth: s.keys.auth, ua: texto(b.ua || "", 200), atualizado_em: new Date().toISOString() };
      if (user_id) reg.user_id = user_id;
      const { error } = await db.from("push_inscricoes").upsert(reg);
      return error ? json({ erro: "falhou" }, 500) : json({ ok: true });
    }
    if (b.acao === "sair") {
      if (typeof b.endpoint === "string") await db.from("push_inscricoes").delete().eq("endpoint", b.endpoint);
      return json({ ok: true });
    }
    if (!interno) return json({ erro: "proibido" }, 403);
    if (b.acao === "enviar") return json(await enviar(Number(b.id)));
    if (b.acao === "podcast") return json(await podcast());
    return json({ erro: "ação" }, 400);
  } catch (e) {
    console.error(e);
    return json({ erro: "interno" }, 500);
  }
});

