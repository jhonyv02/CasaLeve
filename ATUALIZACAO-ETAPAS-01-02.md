# CasaLeve — atualização das etapas 01 e 02

Base: casaleve (2).zip. Código e ativos originais preservados. Alterações locais, sem publicação.

## Alterações
- XP de desafio concedido apenas na confirmação da etapa diária, com crédito de recompensas antigas para não duplicar XP já concedido.
- Bloqueio de retrocesso de data e de desafios coletivos em modo normal.
- Adaptação de missões a 10 minutos, preservando tarefas obrigatórias. Botão na rotina para reagendar tarefas não concluídas quando há excesso de tempo combinado.
- Separação do armazenamento de demonstração e normal, incluindo recuperação de estados legados identificáveis como demonstração.
- Atualização da data local, descanso temporário, sequência e XP mensal.
- Deduplicação de transações no mesmo lote e aplicação do teto competitivo.
- Editor administrativo preserva propriedades originais das missões.
- Quatro sons locais, controles de teste por som, som de vitória para desafio completo e de medalha para conquistas de rotina; efeitos não se sobrepõem.
- Desbloqueio inicial de medalhas de sequência de 7 dias e de 30 dias de rotina.

## Testes
33 testes aprovados com Node 22 (26 testes existentes, atualizados para a nova regra de XP, e 7 testes de regressão). Verificação de tipos dos módulos de lógica/dados e verificação sintática de 33 arquivos TS/TSX concluídas.
Com dependências instaladas: `npm test`, `npm run lint`, `npm run build`, `npm run dev`.
Alternativa para a suíte de lógica sem dependências, Node 22: `node --experimental-strip-types --experimental-loader ./scripts/ts-test-loader.mjs --test src/core/*.test.ts`.

## Limitações
- O build Vite e a verificação TypeScript integral não foram executados com sucesso: as dependências do frontend não estão instaladas no ambiente de auditoria. A interface não foi testada em navegador nem a reprodução real de áudio em dispositivos.
- A proteção local não impede manipulação direta de relógio, armazenamento ou código pelo usuário; autenticação e validação de servidor ainda necessárias.
- O reagendamento combinado move tarefas pendentes quando há capacidade; vários desafios simultâneos ou atividades obrigatórias/concluídas podem continuar excedendo o orçamento. Nesses casos o aviso permanece e o usuário pode pausar desafios ou ajustar tarefas.
- A recorrência automática da rotina normal ainda precisa de uma etapa própria.
- Ranking multiplayer, Supabase, autenticação, pagamento, notificações reais e sistema completo de medalhas continuam pendentes.
- A conclusão de tarefas da rotina foi limitada ao dia atual para impedir XP por datas futuras ou retroativas; tarefas atrasadas podem ser reagendadas.
