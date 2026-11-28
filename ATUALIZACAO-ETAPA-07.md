# CasaLeve — Etapa 07: PWA e uso offline

Base: etapa 06. A identidade visual, navegação e mercados foram preservados.

## Implementado
- Manifest único (mesma identidade de instalação para os cinco mercados), ícones de 192 e 512 px, maskable e Apple touch icon existentes.
- Registro do service worker de produção com Workbox via VitePWA; não registra no ambiente de desenvolvimento. HTTPS (ou localhost) e primeiro acesso online são necessários.
- Captura antecipada do evento de instalação; controles visíveis também em celular, boas-vindas e onboarding. Guia de instalação manual, incluindo iPhone/iPad.
- Pré-cache das rotas de idioma, shell, imagens, fontes locais quando existentes e quatro sons MP3. As seis imagens de uso real foram transferidas para public/src/assets/images mantendo URLs antigas e permitindo que o Workbox as inclua antes da geração do SW. Mockups de referência foram excluídos do pré-cache; permanecem no projeto. Fontes externas são cacheadas após o primeiro acesso, com fonte de sistema como fallback.
- Atualização verificada na reconexão, retorno à janela e a cada hora, com aviso ao usuário; salva o estado antes de pedir ativação da versão. Sem recarregar automaticamente a tela no meio de uma tarefa.
- Atividades locais persistidas em localStorage; aviso visível em caso de quota ou bloqueio de armazenamento. Registro de conclusão e desfazer de tarefas offline, mantendo o último estado por tarefa/data. A fila não é descartada ao reconectar: não existe servidor para confirmar recebimento. Outras alterações também usam o estado local, mas não há sincronização remota.
- Tradução das mensagens de PWA em cinco mercados, ajuste de espaçamento para área segura inferior.
- .htaccess de exemplo em public para hospedagem Apache compatível (Hostinger): fallback das cinco rotas e revalidação do SW, manifest e HTML. Servidores Nginx precisam de regras equivalentes.

## Validação realizada
- 88/88 testes de lógica aprovados (77 anteriores + 11 novos).
- Transpilação de sintaxe de 50 arquivos TS/TSX sem diagnósticos de erro.
- Build e typecheck completos bloqueados: dependências locais de Vite e vite-plugin-pwa ausentes. Não foi possível gerar/inspecionar o service worker final ou testar instalação, atualização, áudio offline e cache em navegador real. Nenhuma publicação foi realizada.

## Como validar depois de instalar as dependências
1. npm install (ou gerenciador compatível com bun.lock); npm run lint; npm test; npm run build; npm run preview.
2. Abra a URL em HTTPS ou localhost. DevTools > Application: confirme manifest, SW ativo e controle da página. Confira entradas de cache incluindo imagens e MP3.
3. Aguarde o status de preparo offline. Simule offline, recarregue /br, /de, /es, /mx e /us e confirme navegação, tarefas, imagens e áudios; conclua e desfaça uma tarefa e recarregue para validar persistência. Reconecte e verifique que não há falsa mensagem de sincronização.
4. Instale em Chrome Android e Safari iPhone (Compartilhar > Adicionar à Tela de Início), valide áreas seguras, modo standalone e retenção dos dados. A instalação pode usar armazenamento separado no iOS; não há migração entre dispositivos/contextos sem backend.
5. Publique uma segunda build em ambiente de teste; verifique aviso de atualização e ativação após o usuário confirmar, preservando progresso. Confira as regras do servidor para rotas e cabeçalhos.
6. Simule bloqueio de localStorage e confirme aviso de falha. Não tratar o cache como backup: navegadores podem remover dados locais.

## Pendente
Supabase, login real, sincronização entre dispositivos, validação de dados no servidor e notificações push (etapa própria). Não há integração de pagamento ou acesso comercial real.
