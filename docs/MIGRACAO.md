# Como sair do Supabase, se um dia for preciso

O app hoje usa o Supabase para quatro coisas: **banco de dados**, **login**, **arquivos** (fotos, áudios) e **funções no servidor** (e-mails e notificações). Este documento diz o que já está preparado e o que falta para trocar de fornecedor sem reescrever o app.

## O que já está separado

- **`js/servicos.js` (`IPT_SERV`)** é a camada de serviços. Ela tem funções de nomes simples:
  - `banco.listar/um/inserir/atualizar/gravar/apagar/funcao`
  - `arquivos.enviar/urlPublica/urlsPrivadas/apagar`
  - `conta.sessao/aoMudar/enviarCodigo/conferirCodigo/sair`
  - `envios.confirmacao/funcao`

  Para trocar de fornecedor, reescreve-se **só esse arquivo**, mantendo os nomes.
- **Telas que já usam `IPT_SERV`:** Escalas de domingo, Dons e profissões, sugestão de cônjuge no cadastro e envio do código de entrada.
- **E-mails:** saem pelo Gmail da igreja com SMTP padrão (nodemailer), nas funções `confirmar` e `codigo`. Funcionam em qualquer servidor Node/Deno.
- **Notificações:** usam Web Push padrão (VAPID, biblioteca `web-push`), na função `push`. As chaves VAPID podem ser levadas para qualquer servidor, e os celulares continuam inscritos.
- **Banco:** é PostgreSQL comum. O esquema e as regras estão em `supabase/*.sql`. Um `pg_dump` leva tudo para outro Postgres.

## O que ainda fala direto com o Supabase

Contagem de chamadas diretas (`sb.from`, `sb.rpc`, `sb.storage`, `sb.auth`, `sb.functions`) por arquivo:

| Arquivo | Chamadas | Assunto |
|---|---|---|
| painel.js | 28 | Painel da liderança (rol, cuidado, avisos) |
| conselho.js | 25 | Reuniões, atas, documentos |
| auth.js | 20 | Login, perfil, cadastro |
| album.js | 15 | Programações e álbuns |
| admin.js | 14 | Engrenagem |
| lancar.js | 11 | Gravar e enviar pregações |
| reflexoes.js | 10 | Reflexões |
| presbiterio.js, pregacoes.js | 8 cada | Relatório, comentários |
| demais | 1 a 4 | obra, métricas, diaconia, player etc. |

A ordem sugerida é passar um arquivo por vez para `IPT_SERV` (testando cada um), começando pelos menores.

## Pontos que precisam de substituto

1. **Regras de acesso (RLS):** hoje o banco decide quem vê o quê, com `pode('chave')`, `tem_papel()` etc. Num servidor próprio, essas mesmas regras viram verificações na API. As funções SQL podem ser reaproveitadas se o banco continuar Postgres.
2. **Login:** hoje há Google (OpenID) e código por e-mail. Os substitutos possíveis são Firebase Auth, Auth0, Keycloak ou um login próprio. O código por e-mail já é gerado e enviado por uma função nossa; só a conferência do código usa o Supabase.
3. **Arquivos:** os buckets são `fotos` (privado), `album` (privado), `pregacoes` (público) e `site` (público). Qualquer armazenamento compatível com S3 serve, com URLs assinadas para os privados.
4. **Agendamentos (pg_cron):** o versículo do dia às 6h30 e a conferência de podcast. Em outro servidor, viram tarefas agendadas (cron).
5. **Gatilhos do banco:** avisos para a liderança, ligação de cônjuge, filtro de métricas e proteção do rol. Continuam funcionando se o banco for Postgres.

## Segredos (nunca no código)

As senhas do SMTP, as chaves VAPID e a chave de serviço ficam nos segredos do servidor, nunca no repositório nem em mensagens.
