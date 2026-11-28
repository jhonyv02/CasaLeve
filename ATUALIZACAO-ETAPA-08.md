# CasaLeve — Etapa 08: Administração

Base: etapa 07. Alterações preservam a estrutura e identidade visual.

## Implementado
- Remoção do PIN público 2026. Painel local disponível somente no modo demonstração, acessível também em celular. A flag legada isAdminMode é limpa na migração e não autoriza operações. Todas as mutações administrativas foram condicionadas ao modo demonstração. Isso é isolamento funcional de sandbox, não autenticação ou autorização de segurança: o navegador é controlado pelo usuário.
- Visão comercial por cinco mercados com valores indisponíveis (—) enquanto o servidor não está conectado: usuários, atividade, cadastros, vendas, pagamentos, reembolsos, retenção e receita por moeda. As atividades e intenções de pagamento locais aparecem em seção de demonstração separada; não são vendas.
- Validação de preços positivos com duas casas decimais, botão para confirmar alteração; validação de recompensas e níveis de XP crescentes. Removida duplicação de atualizações de configuração XP. Os preços iniciais foram mantidos.
- Editor de desafios exige nome, descrição e missão principal de cada dia nos cinco idiomas; valida duração, tempo e recompensa. Preserva missões secundárias, snapshots e versionamento existentes. Ainda não é editor completo de cada propriedade das missões.
- Administração de participantes virtuais e ocupação simulada, sem criar contas reais.
- Catálogo de medalhas para consulta e controle de visibilidade dos dez guias da biblioteca no modo demonstração. Não é editor de conteúdo ou critérios gerais de medalhas.
- Histórico local das últimas 100 operações administrativas sem dados pessoais. Não é trilha de auditoria confiável de servidor.

## Testes
98/98 testes de lógica aprovados (88 anteriores + 10 novos). Transpilação de sintaxe de 51 arquivos TS/TSX sem erros. Tentativa de npm run build: vite não encontrado. Typecheck completo e testes no navegador pendentes. Nenhuma publicação ou alteração em serviços externos.

## Pendente
- Supabase, autenticação e RBAC de servidor, validação de mutações e RLS, auditoria imutável, métricas reais e APIs administrativas. Não usar demoMode ou isAdminMode como autorização de servidor.
- Gestão real de usuários, vendas, reembolsos, retenção, edição completa de conteúdos/medalhas, tradução residual do painel em português e pagamentos reais.
- Para testar localmente após instalar dependências: abra a aplicação com ?demo=1, acesse Admin (barra lateral ou escudo no celular). Confirme que a conta normal não possui acesso e não herda alterações de demo.
