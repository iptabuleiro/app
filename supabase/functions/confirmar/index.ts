// Envia o e-mail de confirmação de qualquer cadastro feito no app da IPT.
// Recebe { tabela, id }. Só envia uma vez por registro, só para registros
// criados nos últimos 30 minutos e só para o e-mail gravado no próprio registro.
import { createClient } from "jsr:@supabase/supabase-js@2";
import nodemailer from "npm:nodemailer@6.9.16";

const TABELAS = ["motivos_oracao", "pedidos_visita", "inscricoes", "servir", "membros"];
const APP = "https://iptabuleiro.github.io/app/";
const ZAP = "(82) 99621-0019";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function esc(s: unknown) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}
function primeiro(n: string) { return (n || "").trim().split(/\s+/)[0] || ""; }

function conteudo(tabela: string, r: Record<string, any>) {
  const ola = `Olá, ${esc(primeiro(r.nome))}!`;
  if (tabela === "motivos_oracao") return {
    assunto: "Recebemos seu motivo de oração",
    corpo: `<p>${ola}</p><p>Recebemos o seu motivo de oração. Ele chega só ao pastor e aos presbíteros da IPT, que vão orar com você.</p>`,
    verso: ["… em tudo, sejam conhecidos diante de Deus os pedidos de vocês, pela oração e pela súplica, com ações de graças.", "Fp 4.6"],
  };
  if (tabela === "pedidos_visita") return {
    assunto: "Recebemos seu pedido de visita",
    corpo: `<p>${ola}</p><p>Recebemos o seu pedido de visita. O pastor ou um presbítero vai falar com você pelo WhatsApp para combinar o melhor dia.</p>` +
      ((r.dias?.length || r.turnos?.length) ? `<p style="color:#5B6B62">Melhores dias que você indicou: ${esc([...(r.dias || []), ...(r.turnos || [])].join(", "))}</p>` : ""),
  };
  if (tabela === "inscricoes") {
    const t = r.tipo === "criancas" ? "a inscrição das crianças" : r.tipo === "oficina" ? "a sua inscrição na oficina" : "o seu agendamento";
    const quando = r.dados?.quando ? `<p style="color:#5B6B62">${esc(r.dados.quando)}</p>` : "";
    return {
      assunto: `Inscrição confirmada${r.atividade ? " · " + r.atividade : ""}`,
      corpo: `<p>${ola}</p><p>Recebemos ${t}${r.atividade ? ` em <b>${esc(r.atividade)}</b>` : ""}. Esperamos você!</p>${quando}<p>Se precisar mudar algo ou não puder ir, é só avisar pelo WhatsApp.</p>`,
    };
  }
  if (tabela === "servir") return {
    assunto: "Recebemos seu cadastro para servir",
    corpo: `<p>${ola}</p><p>Que alegria! Recebemos o seu cadastro para servir${r.frente ? ` (<b>${esc(r.frente)}</b>)` : ""}. A equipe vai falar com você pelo WhatsApp. Antes de qualquer escala vem uma conversa: queremos te conhecer.</p>`,
    verso: ["Pois o próprio Filho do Homem não veio para ser servido, mas para servir e dar a sua vida em resgate por muitos.", "Mc 10.45"],
  };
  return {
    assunto: "Recebemos seu cadastro no rol de membros",
    corpo: `<p>${ola}</p><p>Recebemos o seu cadastro no rol de membros da IPT. O Conselho vai conferir os dados com os livros da igreja e liberar as áreas do app de acordo com a sua função.</p><p>Você pode voltar ao app e atualizar seus dados quando quiser, em Minha área › Meu cadastro.</p>`,
  };
}

function html(c: { assunto: string; corpo: string; verso?: string[] }) {
  return `<!DOCTYPE html><html lang="pt-BR"><body style="margin:0;background:#F4EFE6;font-family:Arial,Helvetica,sans-serif;color:#1B3528">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4EFE6;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#fff;border-radius:18px;overflow:hidden">
<tr><td style="background:#1B3528;padding:22px 26px;color:#fff;font-size:13px;letter-spacing:.12em">IGREJA PRESBITERIANA DO TABULEIRO</td></tr>
<tr><td style="padding:26px 26px 8px;font-size:16px;line-height:1.6">
<h1 style="font-size:21px;margin:0 0 14px;color:#1B3528">${esc(c.assunto)}</h1>${c.corpo}
${c.verso ? `<p style="margin:20px 0 0;padding:14px 16px;background:#F4EFE6;border-radius:12px;font-style:italic;color:#2C8563">“${esc(c.verso[0])}”<br><span style="font-style:normal;font-size:13px">${esc(c.verso[1])} · NAA</span></p>` : ""}
</td></tr>
<tr><td style="padding:18px 26px 26px;font-size:13px;line-height:1.6;color:#5B6B62">
<a href="${APP}" style="display:inline-block;background:#2C8563;color:#fff;text-decoration:none;padding:11px 20px;border-radius:999px;font-weight:bold">Abrir o app da IPT</a>
<p style="margin:16px 0 0">Fale conosco pelo WhatsApp ${ZAP}.<br>R. Mensageiro José Raimundo dos Santos, 205A · Tabuleiro Novo · Maceió-AL<br>
Domingo: 9h30 culto · 10h50 EBD · 18h culto</p>
<p style="margin:12px 0 0;font-size:12px">Você recebeu este e-mail porque fez um cadastro no app da IPT. <a href="${APP}privacidade.html" style="color:#5B6B62">Política de Privacidade</a></p>
</td></tr></table>
<p style="font-size:12px;color:#5B6B62;margin:14px 0 0">Uma comunidade que ama a Cristo</p>
</td></tr></table></body></html>`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const resp = (st: number, o: unknown) => new Response(JSON.stringify(o), { status: st, headers: { ...cors, "Content-Type": "application/json" } });
  try {
    const { tabela, id } = await req.json();
    if (!TABELAS.includes(tabela) || typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id)) return resp(400, { erro: "pedido inválido" });

    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: r } = await db.from(tabela).select("*").eq("id", id).maybeSingle();
    if (!r) return resp(404, { erro: "não encontrado" });
    if (r.confirmado_em) return resp(200, { ok: true, ja: true });
    const atualizado = r.atualizado_em ? new Date(r.atualizado_em).getTime() : 0;
    const recente = Math.max(new Date(r.criado_em).getTime(), atualizado) > Date.now() - 30 * 60 * 1000;
    const email = String(r.email || "").trim();
    if (!recente || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return resp(200, { ok: false, motivo: "sem e-mail ou fora do prazo" });

    // marca antes de enviar, para nunca mandar duas vezes
    const { data: marcou } = await db.from(tabela).update({ confirmado_em: new Date().toISOString() }).eq("id", id).is("confirmado_em", null).select("id");
    if (!marcou?.length) return resp(200, { ok: true, ja: true });

    const user = (Deno.env.get("SMTP_USER") || "").trim(), pass = (Deno.env.get("SMTP_PASS") || "").replace(/\s+/g, "");
    const c = conteudo(tabela, r);
    if (!user || !pass) {
      console.error(`SMTP sem credenciais: SMTP_USER ${user ? "ok" : "vazio"}, SMTP_PASS ${pass ? pass.length + " caracteres" : "vazio"}`);
      await db.from(tabela).update({ confirmado_em: null }).eq("id", id);
      return resp(500, { erro: "e-mail não configurado" });
    }
    try {
      const t = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user, pass } });
      await t.sendMail({ from: { name: "IPT · Igreja Presbiteriana do Tabuleiro", address: user }, to: email, replyTo: user, subject: c.assunto, html: html(c) });
    } catch (e) {
      console.error(`Falha no envio (usuário ${user}, senha com ${pass.length} caracteres):`, String(e));
      await db.from(tabela).update({ confirmado_em: null }).eq("id", id); // deixa tentar de novo
      return resp(500, { erro: "falha ao enviar" });
    }
    return resp(200, { ok: true });
  } catch (e) {
    console.error(e);
    return resp(500, { erro: "falha ao enviar" });
  }
});
