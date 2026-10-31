# Cineclub

Aplicativo social de cinema com catálogo, listas pessoais, avaliações, diretores, conversas privadas, grupos, votações e encontros. Instalável como PWA.

**Site publicado:** https://cineclub-fabio.stonychair17.chatgpt.site/

## Tecnologias

- React e JavaScript com Vinext/Vite e CSS próprio.
- Frontend e proxy de API executados em Cloudflare Workers / Sites.
- Supabase PostgreSQL e Edge Function `cineclub-api`.
- TMDB para catálogo, fotos, direção e elenco; OMDb para notas IMDb; Watchmode para links de streaming.
- Web Push e service worker para notificações e instalação PWA.

## Executar

Requisitos: Node.js 22.13 ou superior e pnpm compatível com `package.json`.

```sh
pnpm install
pnpm dev
```

Para compilar:

```sh
pnpm build
```

Configure os segredos do Worker no ambiente da hospedagem ou em `.dev.vars` para desenvolvimento local. O arquivo `.env.example` contém apenas os nomes das variáveis; ele não contém credenciais reais. `.env` e `.dev.vars` não devem ser enviados ao GitHub.

O frontend aponta para o projeto Supabase já configurado em `lib/supabase-config.js`. Estes identificadores são públicos. Em uma instalação independente, configure seu próprio projeto e revise as origens autorizadas no proxy e na Edge Function.

## Backend e banco

A função está em `supabase/functions/cineclub-api/`. Ela usa sessões próprias do Cineclub, com cookie HttpOnly, e autentica as operações protegidas. `verify_jwt=false` é intencional nesse modelo.

O schema `cineclub` é privado. As RPCs de serviço usam operações SQL fixas e parametrizadas, restritas ao backend. Chaves administrativas do Supabase e chaves VAPID privadas ficam somente no ambiente/armazenamento privado de servidor.

`supabase/schema.sql` é o snapshot inicial; não o reaplique sobre um banco em uso. Consulte também `supabase/migrations/` e `docs/list-name-constraint.sql` para alterações posteriores. Nomes de listas são únicos por conta, ignorando maiúsculas e espaços extras.

## Testes locais

```sh
node tests/api.mjs
node tests/proxy.mjs
node tests/instant-actions.mjs
node tests/navigation-history.mjs
node tests/list-names.mjs
node tests/directors.mjs
node tests/pwa.mjs
```

Os testes locais da API usam SQLite em memória. Testes remotos são opcionais e criam contas de teste: só execute em um backend autorizado.

## Publicação

Este repositório guarda o código-fonte. Enviar código ao GitHub não configura um deploy automático. O site já publicado continua usando sua hospedagem atual.

O runtime exige Cloudflare Workers e o backend Supabase; GitHub Pages sozinho não executa a API. Notificações precisam de HTTPS, permissão e suporte do navegador. O app completo requer internet. Mensagens não possuem criptografia de ponta a ponta.
