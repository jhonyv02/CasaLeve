# CasaLeve

Aplicativo de organização doméstica com rotinas, desafios, organização familiar, XP, medalhas e PWA. Versão de desenvolvimento; não é uma publicação comercial validada.

## Desenvolvimento

Node.js compatível com Vite 8 (preferir Node 22.12+), npm. Execute `npm install`, `npm run dev`, `npm test`, `npm run lint` e `npm run build`. O diretório de publicação é `dist/`. Configure o servidor para encaminhar `/br`, `/de`, `/es`, `/mx`, `/us` para `index.html`.

A instalação das dependências e o build completo ainda não foram validados; gere um lockfile revisado com `npm install` antes de publicar em produção.

## Supabase

Projeto Casa Leve: `mwbuwkuttcwgeynngkkl`. O cliente utiliza apenas chave publicável e RLS. As migrações das etapas 09 e 10 já foram aplicadas ao projeto. Não execute novamente as migrações iniciais nesse banco. A configuração Cakto também já foi registrada. Nenhuma chave de serviço deve ser colocada no navegador.

## Pagamentos

Cakto em todos os mercados. Brasil: R$ 29,90; demais mercados: US$ 14,90. Checkout internacional: https://pay.cakto.com.br/382c8zv_1383071. O checkout brasileiro e a validação de webhook ainda estão pendentes; vendas e liberação automática permanecem desativadas. Ranking e pontos são de prática, não competitivos.

## Testes

Testes locais de lógica: `node --experimental-strip-types --experimental-loader ./scripts/ts-test-loader.mjs --test src/core/*.test.ts` (Node 22+). Teste de autenticação pelo navegador e sincronização entre dispositivos ainda pendente.
