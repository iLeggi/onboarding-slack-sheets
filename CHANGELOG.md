# Histórico de versões

## 1.0

Checklist por setor na planilha e avisos no Slack via webhook

## 2.0

Tudo pelo Slack: conversa por pessoa nova, botão Concluir, escalonamento, pesquisas D+7/D+30 por mensagem direta e resumo semanal

## 2.1

Canal da diretoria (opcional), aviso de fim da experiência e créditos

## 2.2

Modo de teste (simular a passagem dos dias pelo menu)

## 2.3

Linguagem neutra, botão Concluir restrito aos responsáveis e responsáveis sempre atualizados (troca de gestor/referência vale na hora)

## 2.4

Encerramento (desligamento/desistência) com checklist de saída e desfazer; resumo semanal só quando há alguém em andamento + indicador do mês

## 2.4.1

Várias pessoas por função na Config (ex.: dois IDs em RH/DP) e canais de treinamento por ID viram links clicáveis

## 2.5

Textos sem jargão ("primeira semana", "integração"), alertas de pesquisa direcionados a quem resolve (configurável na Config), sugestão de ouvir a referência antes, mensagem principal sempre atualizada

## 2.6

Uma só lista de tarefas "ativa" por pessoa: ao sair uma lista nova, a anterior perde os botões e mostra o status de cada tarefa (sem botões duplicados)

## 2.7

Usuário compartilhado (Monitor/Inspetor operacional): pesquisa por DM com nome em destaque, resposta invisível, apagada ao final ou ao expirar; se expirar, vira tarefa de "aplicar pessoalmente". Campo Liderança + coluna Perfil no modelo. Decisão de escala ao fim da 1ª semana (12x36 ou mais 1 semana).

## 2.8

Velocidade: cliques atualizam o Slack antes da planilha, busca direta pela chave, Config em memória; verificação a cada 1 min no horário comercial com saída rápida e freio automático de cota; estrutura só no configurarPlanilha.

## 2.8.1

Correção: chaves que a planilha confundia com número (ex.: 123456789012 ou 35e712345678) faziam o botão não responder. Chaves novas começam com letra e a busca reconhece as antigas.

## 3.0

Fim da 1ª fase (Aprovar / Efetivar direto / Encerrar) com confirmação, parabéns só após conversa presencial, pesquisa final, agradecimento à referência e registro à diretoria; 2ª fase (foco, meio de fase, decisão final); prazo fatal com escalonamento; dias úteis com feriados configuráveis; escala de notas 1 a 3; boas-vindas agendáveis no usuário compartilhado; simulação de 15 e 30 dias.

## 3.0.1

Seletores simples (compatíveis com mensagens do Slack) para foco e hora; se o Slack recusar uma mensagem com botões, envia versão em texto e registra o motivo.

## 3.0.2

Foco da 2ª fase: cada opção numa linha com o texto completo e o botão "Escolher" ao lado (menus e botões longos eram cortados pelo Slack).

## 3.0.3

Modo de teste com atalhos "Ir para…" em cada marco do processo (cai no dia exato do prazo) e resposta repetida mostra a resposta já registrada.

## 3.0.4

Cliques nunca falham em silêncio: se o sistema estiver ocupado ou der erro, quem clicou recebe um aviso (só para ela) e o motivo fica no registro.

## 3.0.5

Correção: botões de motivo do encerramento tinham o mesmo identificador e o Slack recusava a mensagem. Nova aba "Registro de erros" com toda recusa do Slack.

## 3.0.6

Novos textos de parabéns (1ª fase e efetivação).

## 3.0.7

Mostruário de mensagens (menu de teste): publica um exemplo de cada tipo de mensagem para o Slack validar de verdade, com resumo de aceitas/recusadas.

## 3.0.8

Parabéns de efetivação no usuário compartilhado apagado em 6 horas (ajustável na Config), pensando na escala 12x36. Boas-vindas continuam com 24 horas.

## 3.0.9

Técnico de campo: "referência atual" conforme a trilha (Referência até a semana 3, Referência 2 a partir da semana 4) nos alertas, sugestões e aplicação pessoal; "Conversa da 1ª semana" com o Gestor; agradecimento às duas referências.

## 3.1

Aba "Log": tudo o que acontece (cliques, mensagens enviadas, rotinas e erros), com data, quem fez e a pessoa nova envolvida; limpeza automática (Config). Tarefas da referência por mensagem direta, com o botão Concluir lá: a referência não precisa estar no canal e não vê as informações sensíveis da integração. No canal, a tarefa aparece como "enviada por mensagem direta" e a conclusão é avisada na conversa. Se a referência usar o usuário compartilhado ou não tiver ID do Slack, a tarefa continua no canal.

## 3.1.1

Só a Diretoria, o TI, o(a) gestor(a) da pessoa nova e quem está em "Podem concluir qualquer tarefa" podem vincular o usuário do Slack da pessoa nova.

## 3.2

Aba Início do app no Slack: cada pessoa vê o que é dela (tarefas com Concluir, pessoas que acompanha como gestor(a) ou referência) e RH/DP, Diretoria e administradores veem o panorama (prazos legais, atrasadas com "Lembrar responsável", alertas e decisões). Exige Event Subscriptions com o evento app_home_opened apontando para a mesma URL do app da web.

## 3.2.1

Aba Início mais próxima do protótipo: todas as seções do papel sempre visíveis (com aviso quando vazias), "você vê esta tela como", próximo marco de cada pessoa, pesquisas para responder (botão reenvia as perguntas), concluídas recentemente, "Falar com o(a) gestor(a)", "Ver por pessoa" e contato para dúvidas (Config). Mais rápida: Atualizar e Ver por pessoa não esperam na fila; reenvios do mesmo evento pelo Slack são ignorados; tempo de cada abertura registrado no Log.

## 3.2.2

Diagnóstico de cota: cada verificação automática mede onde gasta tempo e as lentas (mais de 2,5 s dentro do script) vão para o Log; o uso do dia (execuções e minutos) fica guardado e o do dia anterior é registrado no Log pelo lembrete diário; menu "Ver uso de cota de hoje"; o freio passa a contar também ~1 s de partida do Google por execução (o tempo que o painel Execuções mostra e o script não enxerga). Correção: com intervalo de 5 ou 10 minutos, a verificação fora do horário rápido podia nunca acontecer (só rodava em minutos múltiplos de 15).

## 3.2.3

Tudo da integração fica dentro da conversa (thread) da pessoa nova: nenhum aviso é repetido no canal (Config "Repetir avisos importantes no canal" = NÃO). Quem é marcado continua sendo notificado. A aba Início e o resumo semanal dão a visão geral. Aba Início: decisões e alertas aparecem também no modo de teste (a janela de dias usa a data real do Log). "Apagar registros de teste" também limpa o Log.

## 3.3

Desligamento (offboarding): formulário "Offboarding" (aba Desligamentos) para efetivados e botão "Encerrar integração" na experiência levam ao mesmo trilho de 10 dias corridos a partir do último dia de trabalho (aba "Modelo de desligamento"). Registro no canal privado de desligamento; TI, Compras e gestor(a) recebem só as próprias tarefas por mensagem direta. Só Diretoria e RH/DP abrem ou encerram. Pesquisa de saída a critério da Diretoria (enviar, não enviar ou presencial pelo RH/DP em usuário compartilhado). Aba Início: "Desligamentos em andamento".

## 3.3.1

NR depois da efetivação (setores na Config, padrão Técnico de campo): o RH/DP fala com a pessoa e responde "Já possui" (informa o vencimento e o sistema cria o lembrete de renovação 30 dias antes) ou "Precisa agendar o curso" (tarefas de agendar com Compras e de confirmar o curso, que pede o vencimento ao concluir). Coluna "NR" em Colaboradores. Efetivados aparecem na aba Início enquanto tiverem tarefas pendentes.
