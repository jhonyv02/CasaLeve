# CasaLeve — etapa 03: medalhas e conquistas

Base: casaleve_etapas_01_02_atualizado.zip. Não publicado.

- Coleção de 24 medalhas iniciais: 7 de rotina, 4 de sequência, 2 de evolução e 11 de desafios.
- Critérios derivados do histórico de XP, dias de rotina, maior sequência, nível e conclusões de desafios. Tarefas e cômodos contam eventos distintos por referência/data; conquistas permanecem desbloqueadas.
- Os 10 desafios padrão têm medalhas distintas; desafios personalizados recebem sua própria medalha, sem poder reutilizar uma medalha de sequência ou de rotina. Os dois coletivos permanecem disponíveis apenas em demonstração.
- Coleção no perfil com filtros de categoria/status, progresso, cadeado, ícones próprios e data quando conhecida. Celebração visual e efeito sonoro já existente de medalha; vitória mantém som de vitória; notificações internas únicas. Sons respeitam as preferências existentes.
- Nomes, critérios e controles da coleção traduzidos nos cinco mercados. A migração mantém medalhas antigas e reconhece conquistas comprovadas pelo histórico, sem repetir recompensas ou inventar a data de desbloqueio quando desconhecida.
- Medalhas são recompensas colecionáveis; os valores de XP e CasaCoins das etapas anteriores não foram alterados.

## Verificação
43 testes de lógica passaram (33 anteriores + 10 novos). TypeScript dos módulos de lógica/dados e análise sintática de 37 arquivos TS/TSX passaram. `npm run build` não pôde ser executado: Vite/dependências não instalados. Não houve teste visual no navegador, teste de áudio em aparelhos ou publicação.

Reproduzir testes sem dependências (Node 22):
`node --experimental-strip-types --experimental-loader ./scripts/ts-test-loader.mjs --test src/core/*.test.ts`

Com dependências instaladas: `npm test`, `npm run lint`, `npm run build`, `npm run dev`.

## Limitações restantes
O progresso ainda é local por navegador, sem autenticação, Supabase ou garantia de integridade contra alterações diretas do armazenamento. As medalhas antigas já concedidas foram preservadas, mesmo se tinham critérios diferentes. A administração continua demonstrativa. Não há ranking real, sincronização familiar, pagamento ou push de produção. O motor de recorrência e as limitações documentadas nas etapas 01/02 permanecem fora do escopo desta alteração.
