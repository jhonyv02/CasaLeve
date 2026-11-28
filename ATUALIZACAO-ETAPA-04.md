# CasaLeve — etapa 04: ranking e ligas (treinamento local)

Base: etapa 03. Não publicado.

- Seis ligas: Bronze, Prata, Ouro, Platina, Diamante e Mestre. Visões semanal, mensal, nacional, mundial e familiar. Nacional e mundial usam XP semanal, mensal usa XP do mês.
- Grupos semanais com até 30 vagas. A função `buildLeagueStandings` aceita uma lista de participantes fornecida externamente (`roster`, contrato `RankingRosterEntry`), exclui duplicados, respeita opt-out, filtra liga e país conforme a visão. O servidor deverá atribuir os grupos e fornecer somente perfis públicos autorizados.
- No teste com lista fornecida: 1, 10 e 30 participantes não virtuais deixam 29, 20 e 0 vagas virtuais. Nenhum contador do ADM cria perfis reais. O simulador de ocupação só funciona em modo demo (?demo=1), e todas as linhas artificiais são rotuladas como virtuais ou demonstração. Desligar participantes virtuais remove todos os perfis artificiais da competição pública.
- Os bots possuem pontuação diária determinística, limitada ao teto competitivo configurado e acumulada por semana e mês. Perfis artificiais não alimentam métricas comerciais. A interface informa explicitamente que a liga atual é treinamento local.
- Promoção: primeiro quarto; rebaixamento: último quinto, arredondados para baixo (mínimo um), em grupos de pelo menos quatro. Empates usam critério estável, priorizando perfil não virtual. No treino, a virada semanal usa o domingo da semana encerrada; não promove após semanas ausentes ou sem XP. XP vitalício, moedas e medalhas são preservados. Não é uma classificação oficial.
- Preferência de privacidade respeitada no ranking público local. Ranking familiar sem XP fictício em uso normal; permanece pendente até sincronização familiar. Não há divulgação de perfis infantis em ranking público por essa funcionalidade.
- Textos da tela de ranking atualizados nos cinco mercados. As demais traduções e o painel administrativo geral ainda precisam da revisão prevista nas etapas posteriores.

## Verificação
55 testes de lógica passaram (43 anteriores, com ajuste do teste de substituição para receber lista explícita, e 12 novos). TypeScript dos módulos de lógica/dados e análise sintática de 39 arquivos TS/TSX passaram. Build não executado: dependências/Vite não instalados. Sem teste visual no navegador ou em celulares.

Reproduzir: `node --experimental-strip-types --experimental-loader ./scripts/ts-test-loader.mjs --test src/core/*.test.ts`

## Pendências antes da competição real
Supabase/Auth, persistência de grupos e temporadas, fechamento no servidor, XP validado no servidor, leitura paginada de perfis autorizados, opt-in e políticas RLS, substituição preferencialmente entre ciclos e sincronização familiar. O roster atual é apenas uma interface de código testada com dados de teste; não está conectado a contas reais. Não importar liga de treinamento como liga oficial ao migrar. Horário local e armazenamento local são manipuláveis. Não houve publicação.
