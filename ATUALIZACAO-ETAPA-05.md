# CasaLeve — Etapa 05: organização familiar local

Base: etapa 04. Projeto não publicado.

- Novas contas começam com o responsável do perfil atual, sem membros fictícios. A migração remove os três membros de exemplo antigos em contas normais, mantém membros cadastrados e limpa atribuições inválidas.
- Cadastro, edição de nome e remoção de até 20 perfis locais, com proteção contra remoção do responsável. Perfis infantis são obrigatoriamente privados e não integram ranking público.
- Atribuição e desatribuição explícita de tarefas. Filtros hoje, próximas e todas. A tarefa concluída não pode ser reatribuída retroativamente. A ação de conclusão usa o fluxo normal de tarefas, XP e desafios.
- Registro local de conclusão por tarefa, data e membro. Desmarcar remove a conclusão familiar. Reatribuição futura não transfere crédito passado. Remover membro libera tarefas e preserva a contagem histórica coletiva.
- Progresso diário e ranking privado por quantidade de tarefas concluídas nesta semana, calculados dos registros. A meta coletiva reinicia na segunda-feira, com meta configurável de 1 a 200 tarefas e recompensa doméstica opcional. A conquista coletiva local não gera XP adicional. O XP existente é creditado ao perfil atual, não a contas individuais.
- Elimina o código de convite fixo fictício. A interface indica que convites e sincronização entre celulares aguardam contas reais. O ranking XP público não recebe dados familiares inventados; a classificação por tarefas fica na área Família.
- Textos dos controles familiares localizados para pt-BR, de-DE, es-ES, es-MX e en-US. A paleta, os cartões arredondados e a navegação existentes foram mantidos.

## Validação
67 testes automatizados de lógica passaram (55 anteriores + 12 familiares). TypeScript da lógica/dados e análise sintática dos arquivos TS/TSX passaram. Comando: `node --experimental-strip-types --experimental-loader ./scripts/ts-test-loader.mjs --test src/core/*.test.ts`.
Build completo bloqueado: Vite não instalado (`npm run build` retorna `vite: not found`). Não houve teste visual no navegador ou validação em dispositivos reais.

## Limitações e próxima integração
A família é local ao navegador, sem autenticação, isolamento entre pessoas que compartilham o dispositivo, sincronização ou envio de convites. Dados infantis e históricos não devem ser enviados ao ranking público. Ao integrar Supabase/Auth, criar convites aleatórios, expiráveis e de uso único, acesso por associação familiar verificada no servidor, permissões por função, políticas RLS e registros idempotentes de conclusão por ocorrência. Usar horário confiável do servidor, notificações com consentimento, XP individual validado e migração explícita de perfis locais. Não importar perfis demo como contas reais. A recorrência global e o fluxo de XP continuam sujeitos às limitações das etapas anteriores.
