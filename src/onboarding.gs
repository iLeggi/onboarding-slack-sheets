/**
 * ONBOARDING E OFFBOARDING AUTOMÁTICOS — Google Planilhas + Slack
 * ------------------------------------------------------------------------------
 * Implementação base gerada com auxílio do Claude Opus 5.5 (Anthropic)
 *   e revisada/otimizada pelo autor Igor Pileggi em dez/2026.
 * Copyright (c) 2026 Igor Pileggi — https://github.com/iLeggi
 * Licença MIT (veja o arquivo LICENSE).
 * ------------------------------------------------------------------------------
 * Versão: 3.3.1 (dez/2026)
 * ------------------------------------------------------------------------------
 * CALENDÁRIO
 * Dias úteis consideram fins de semana e os feriados configurados:
 *  - fixos na aba Config (por padrão, os nacionais; inclua os da sua cidade e estado);
 *  - móveis calculados a cada ano a partir da Páscoa: Sexta-feira Santa e Corpus
 *    Christi (feriados) e Carnaval (ponto facultativo, opcional na Config).
 * Para a sua cidade, complete a linha "Feriados fixos" da Config.
 * Histórico:
 *   1.0 — Checklist por setor na planilha e avisos no Slack via webhook
 *   2.0 — Tudo pelo Slack: conversa por pessoa nova, botão Concluir, escalonamento,
 *         pesquisas D+7/D+30 por mensagem direta e resumo semanal
 *   2.1 — Canal da diretoria (opcional), aviso de fim da experiência e créditos
 *   2.2 — Modo de teste (simular a passagem dos dias pelo menu)
 *   2.3 — Linguagem neutra, botão Concluir restrito aos responsáveis e
 *         responsáveis sempre atualizados (troca de gestor/referência vale na hora)
 *   2.4 — Encerramento (desligamento/desistência) com checklist de saída e desfazer;
 *         resumo semanal só quando há alguém em andamento + indicador do mês
 *   2.4.1 — Várias pessoas por função na Config (ex.: dois IDs em RH/DP) e
 *           canais de treinamento por ID viram links clicáveis
 *   2.5 — Textos sem jargão ("primeira semana", "integração"), alertas de pesquisa
 *         direcionados a quem resolve (configurável na Config), sugestão de ouvir a
 *         referência antes, mensagem principal sempre atualizada
 *   2.6 — Uma só lista de tarefas "ativa" por pessoa: ao sair uma lista nova, a anterior
 *         perde os botões e mostra o status de cada tarefa (sem botões duplicados)
 *   2.7 — Usuário compartilhado (Monitor/Inspetor operacional): pesquisa por DM com nome
 *         em destaque, resposta invisível, apagada ao final ou ao expirar; se expirar,
 *         vira tarefa de "aplicar pessoalmente". Campo Liderança + coluna Perfil no modelo.
 *         Decisão de escala ao fim da 1ª semana (12x36 ou mais 1 semana).
 *   2.8 — Velocidade: cliques atualizam o Slack antes da planilha, busca direta pela
 *         chave, Config em memória; verificação a cada 1 min no horário comercial com
 *         saída rápida e freio automático de cota; estrutura só no configurarPlanilha.
 *   2.8.1 — Correção: chaves que a planilha confundia com número (ex.: 123456789012
 *           ou 35e712345678) faziam o botão não responder. Chaves novas começam com
 *           letra e a busca reconhece as antigas.
 *   3.0 — Fim da 1ª fase (Aprovar / Efetivar direto / Encerrar) com confirmação,
 *         parabéns só após conversa presencial, pesquisa final, agradecimento à
 *         referência e registro à diretoria; 2ª fase (foco, meio de fase, decisão
 *         final); prazo fatal com escalonamento; dias úteis com feriados configuráveis; escala de notas 1 a 3; boas-vindas agendáveis no usuário
 *         compartilhado; simulação de 15 e 30 dias.
 *   3.0.1 — Seletores simples (compatíveis com mensagens do Slack) para foco e hora;
 *           se o Slack recusar uma mensagem com botões, envia versão em texto e registra o motivo.
 *   3.0.2 — Foco da 2ª fase: cada opção numa linha com o texto completo e o botão
 *           "Escolher" ao lado (menus e botões longos eram cortados pelo Slack).
 *   3.0.3 — Modo de teste com atalhos "Ir para…" em cada marco do processo (cai no dia
 *           exato do prazo) e resposta repetida mostra a resposta já registrada.
 *   3.0.4 — Cliques nunca falham em silêncio: se o sistema estiver ocupado ou der erro,
 *           quem clicou recebe um aviso (só para ela) e o motivo fica no registro.
 *   3.0.5 — Correção: botões de motivo do encerramento tinham o mesmo identificador e o
 *           Slack recusava a mensagem. Nova aba "Registro de erros" com toda recusa do Slack.
 *   3.0.6 — Novos textos de parabéns (1ª fase e efetivação).
 *   3.0.7 — Mostruário de mensagens (menu de teste): publica um exemplo de cada tipo de
 *           mensagem para o Slack validar de verdade, com resumo de aceitas/recusadas.
 *   3.0.8 — Parabéns de efetivação no usuário compartilhado apagado em 6 horas (ajustável
 *           na Config), pensando na escala 12x36. Boas-vindas continuam com 24 horas.
 *   3.0.9 — Técnico de campo: "referência atual" conforme a trilha (Referência até a semana 3,
 *           Referência 2 a partir da semana 4) nos alertas, sugestões e aplicação pessoal;
 *           "Conversa da 1ª semana" com o Gestor; agradecimento às duas referências.
 *   3.1 — Aba "Log": tudo o que acontece (cliques, mensagens enviadas, rotinas e erros),
 *         com data, quem fez e a pessoa nova envolvida; limpeza automática (Config).
 *         Tarefas da referência por mensagem direta, com o botão Concluir lá: a referência
 *         não precisa estar no canal e não vê as informações sensíveis da integração.
 *         No canal, a tarefa aparece como "enviada por mensagem direta" e a conclusão é
 *         avisada na conversa. Se a referência usar o usuário compartilhado ou não tiver
 *         ID do Slack, a tarefa continua no canal.
 *   3.1.1 — Só a Diretoria, o TI, o(a) gestor(a) da pessoa nova e quem está em "Podem concluir
 *           qualquer tarefa" podem vincular o usuário do Slack da pessoa nova.
 *   3.2 — Aba Início do app no Slack: cada pessoa vê o que é dela (tarefas com Concluir,
 *         pessoas que acompanha como gestor(a) ou referência) e RH/DP, Diretoria e
 *         administradores veem o panorama (prazos legais, atrasadas com "Lembrar
 *         responsável", alertas e decisões). Exige Event Subscriptions com o evento
 *         app_home_opened apontando para a mesma URL do app da web.
 *   3.2.1 — Aba Início mais próxima do protótipo: todas as seções do papel sempre visíveis
 *           (com aviso quando vazias), "você vê esta tela como", próximo marco de cada pessoa,
 *           pesquisas para responder (botão reenvia as perguntas), concluídas recentemente,
 *           "Falar com o(a) gestor(a)", "Ver por pessoa" e contato para dúvidas (Config).
 *           Mais rápida: Atualizar e Ver por pessoa não esperam na fila; reenvios do mesmo
 *           evento pelo Slack são ignorados; tempo de cada abertura registrado no Log.
 *   3.2.2 — Diagnóstico de cota: cada verificação automática mede onde gasta tempo e as lentas
 *           (mais de 2,5 s dentro do script) vão para o Log; o uso do dia (execuções e minutos)
 *           fica guardado e o do dia anterior é registrado no Log pelo lembrete diário; menu
 *           "Ver uso de cota de hoje"; o freio passa a contar também ~1 s de partida do Google
 *           por execução (o tempo que o painel Execuções mostra e o script não enxerga).
 *           Correção: com intervalo de 5 ou 10 minutos, a verificação fora do horário rápido
 *           podia nunca acontecer (só rodava em minutos múltiplos de 15).
 *   3.2.3 — Tudo da integração fica dentro da conversa (thread) da pessoa nova: nenhum aviso é
 *           repetido no canal (Config "Repetir avisos importantes no canal" = NÃO). Quem é
 *           marcado continua sendo notificado. A aba Início e o resumo semanal dão a visão geral.
 *           Aba Início: decisões e alertas aparecem também no modo de teste (a janela de dias
 *           usa a data real do Log). "Apagar registros de teste" também limpa o Log.
 *   3.3 — Desligamento (offboarding): formulário "Offboarding" (aba Desligamentos) para
 *         efetivados e botão "Encerrar integração" na experiência levam ao mesmo trilho de
 *         10 dias corridos a partir do último dia de trabalho (aba "Modelo de desligamento").
 *         Registro no canal privado de desligamento; TI, Compras e gestor(a) recebem só as
 *         próprias tarefas por mensagem direta. Só Diretoria e RH/DP abrem ou encerram.
 *         Pesquisa de saída a critério da Diretoria (enviar, não enviar ou presencial pelo
 *         RH/DP em usuário compartilhado). Aba Início: "Desligamentos em andamento".
 *   3.3.1 — NR depois da efetivação (setores na Config, padrão Técnico de campo): o RH/DP
 *           fala com a pessoa e responde "Já possui" (informa o vencimento e o sistema cria
 *           o lembrete de renovação 30 dias antes) ou "Precisa agendar o curso" (tarefas de
 *           agendar com Compras e de confirmar o curso, que pede o vencimento ao concluir).
 *           Coluna "NR" em Colaboradores. Efetivados aparecem na aba Início enquanto tiverem
 *           tarefas pendentes.
 * ------------------------------------------------------------------------------
 * Fluxo:
 *  1. RH preenche o formulário "Novo colaborador" no Slack (Workflow Builder)
 *  2. O Workflow grava uma linha na aba "Colaboradores"
 *  3. processarNovos() (a cada 10 min) cria a CONVERSA (thread) da pessoa nova no #onboarding
 *     e posta as tarefas da pré-integração com botão "✅ Concluir"
 *  4. lembreteDiario() (todo dia):
 *       - posta na thread de cada pessoa nova o que está atrasado / vence hoje / amanhã
 *       - escalona ao gestor o que estiver atrasado há X dias
 *       - envia as pesquisas D+7 e D+30 por DM (pessoa nova e referência)
 *       - às segundas, publica o resumo semanal no canal
 *  5. doPost() recebe os cliques dos botões do Slack e atualiza a planilha
 *
 * Ninguém precisa abrir a planilha no dia a dia: ela é só o arquivo do sistema.
 *
 * Canais:
 *  - "ID do canal": canal principal (#onboarding) — todos os envolvidos, uma conversa por pessoa nova
 *  - "Canal da diretoria (opcional)": se preenchido, recebe também o resumo semanal e os
 *    alertas importantes (pesquisa preocupante e fim da experiência). Deixe vazio enquanto
 *    houver um canal só.
 */

const ABAS = {
  CONFIG: 'Config',
  MODELO: 'Modelo de tarefas',
  COLAB: 'Colaboradores',
  TAREFAS: 'Tarefas',
  FEEDBACK: 'Feedback',
  SAIDA: 'Modelo de saída',
  LOG: 'Log',
  DESLIG: 'Desligamentos',
  MODELO_DESLIG: 'Modelo de desligamento',
};

const SETORES = ['Administrativo', 'Monitor de alarme', 'Inspetor de alarme', 'Técnico de campo'];
const DIAS_EXPERIENCIA = 45;

const CAB_COLAB = ['Registrado em', 'Nome', 'Setor', 'Data de início', 'Gestor', 'Referência',
  'Referência 2', 'Plantão', 'Uniforme', 'Calçado', 'Observações', 'Status', 'ID',
  'Chave', 'Thread', 'Slack do novato', 'Pesquisa D+7', 'Pesquisa D+30',
  'Encerrado em', 'Motivo do encerramento', 'Encerrado por', 'Lista ativa',
  'Liderança', 'Escala', 'Pesquisa pendente', 'Boas-vindas', 'Pedido da pessoa', 'Foco 2ª fase', 'Status anterior',
  'Lista da referência', 'NR'];
const C = { REG: 0, NOME: 1, SETOR: 2, INICIO: 3, GESTOR: 4, PAD: 5, PAD2: 6, PLANTAO: 7,
  UNIF: 8, CALC: 9, OBS: 10, STATUS: 11, ID: 12, CHAVE: 13, THREAD: 14, NOVATO: 15, P7: 16, P30: 17,
  ENC_EM: 18, ENC_MOTIVO: 19, ENC_POR: 20, LISTA: 21, LIDER: 22, ESCALA: 23, PDM: 24,
  BV: 25, PEDIDO: 26, FOCO: 27, ANT: 28, LISTA_REF: 29, NR: 30 };

const CAB_TAREFAS = ['ID', 'Colaborador', 'Setor', 'Etapa', 'Tarefa', 'Responsável', 'Quem',
  'Prazo', 'Concluída', 'Concluída em', 'Concluída por', 'Chave', 'Situação'];
const T = { ID: 0, NOME: 1, SETOR: 2, ETAPA: 3, TAREFA: 4, RESP: 5, QUEM: 6, PRAZO: 7,
  OK: 8, OK_EM: 9, OK_POR: 10, CHAVE: 11, SIT: 12 };

const CAB_FEEDBACK = ['Data', 'ID', 'Colaborador', 'Pesquisa', 'Quem respondeu', 'Papel', 'Pergunta', 'Resposta'];

/**
 * Modelo de tarefas.
 * Dia: negativo = dias ÚTEIS antes do início | 0 = 1º dia | positivo = dias CORRIDOS após o início.
 * Variáveis no texto: {plantao} {uniforme} {calcado}
 * Responsáveis: RH/DP, TI, Compras, Gestor, Referência, Referência 2 (combine com " + ")
 */
const MODELO_PADRAO = [
  ['Setor', 'Etapa', 'Tarefa', 'Responsável', 'Dia'],
  // ---------- BASE COMUM ----------
  ['Todos', 'Pré-integração', 'Coletar documentos admissionais e assinar contrato de experiência (45 + 45 dias)', 'RH/DP', -3],
  ['Todos', 'Pré-integração', 'Agendar exame admissional (ASO) — precisa estar feito antes do 1º dia', 'RH/DP', -3],
  ['Todos', 'Pré-integração', 'Confirmar a pessoa de referência e avisá-la da chegada da nova pessoa (plantão: {plantao})', 'Gestor', -3],
  ['Todos', 'Pré-integração', 'Separar uniforme — tamanho {uniforme}, calçado {calcado}', 'Compras', -2],
  ['Todos', 'Pré-integração', 'Cadastrar no controle de acesso', 'TI', -1],
  ['Todos', 'Pré-integração', 'Criar acesso ao Slack e adicionar ao canal de treinamentos', 'TI', -1],
  ['Todos', 'Pré-integração', 'Conferir ASO "apto" arquivado e documentação completa', 'RH/DP', -1],
  ['Todos', 'Integração', 'Boas-vindas: apresentação da empresa, valores e tour pelas instalações', 'Gestor + RH/DP', 0],
  ['Todos', 'Integração', 'Entregar uniforme e itens do setor com termo de responsabilidade assinado', 'RH/DP', 0],
  ['Todos', 'Integração', 'Apresentar a pessoa de referência e combinar a rotina de acompanhamento', 'Gestor', 0],
  ['Todos', 'Acompanhamento', 'Conversa da 1ª semana: como está a adaptação, dúvidas e dificuldades', 'Referência', 7],
  ['Todos', 'Acompanhamento', 'Conversa do 1º mês: avaliação de desempenho e feedback', 'Gestor', 30],
  ['Todos', 'Decisão 1ª fase', 'Decisão da 1ª fase da experiência: aprovar, efetivar direto ou encerrar', 'Gestor', 42],

  // ---------- ADMINISTRATIVO ----------
  ['Administrativo', 'Pré-integração', 'Preparar computador', 'TI', -2],
  ['Administrativo', 'Pré-integração', 'Preparar celular corporativo', 'TI', -2],
  ['Administrativo', 'Pré-integração', 'Criar e-mail e acessos ao sistemas internos', 'TI', -1],
  ['Administrativo', 'Integração', 'Integração: vídeos e materiais do canal de treinamentos', 'Referência', 1],
  ['Administrativo', 'Integração', 'Treinamento nos sistemas internos', 'Gestor', 2],

  // ---------- MONITOR DE ALARME (12x36) ----------
  ['Monitor de alarme', 'Integração', 'Integração: vídeos, manuais e apresentação da empresa (canal de treinamentos)', 'Referência', 1],
  ['Monitor de alarme', 'Integração', 'Treinamento nos padrões de atendimento', 'Referência', 3],
  ['Monitor de alarme', 'Integração', 'Acompanhar atendimentos reais ao lado da pessoa de referência (plantão {plantao})', 'Referência', 5],

  // ---------- INSPETOR DE ALARME (12x36) ----------
  ['Inspetor de alarme', 'Pré-integração', 'Separar EPI', 'Compras', -2],
  ['Inspetor de alarme', 'Integração', 'Entregar EPI com ficha de EPI assinada', 'RH/DP', 0],
  ['Inspetor de alarme', 'Integração', 'Integração: vídeos, uso do Slack e apresentação da empresa', 'Referência', 1],
  ['Inspetor de alarme', 'Integração', 'Treinamento nos padrões de vistoria', 'Referência', 3],

  // ---------- TÉCNICO DE CAMPO (trilha fixa de 6 semanas) ----------
  ['Técnico de campo', 'Pré-integração', 'Separar EPI', 'Compras', -2],
  ['Técnico de campo', 'Pré-integração', 'Preparar celular corporativo', 'TI', -2],
  ['Técnico de campo', 'Pré-integração', 'Criar e-mail e acesso ao app de ordens de serviço', 'TI', -1],
  ['Técnico de campo', 'Integração', 'Entregar EPI com ficha de EPI assinada', 'RH/DP', 0],
  ['Técnico de campo', 'Integração', 'Agendar treinamentos de NR (NR-10 / NR-35, conforme a atividade)', 'RH/DP', 0],
  ['Técnico de campo', 'Trilha', 'Semana 1 (interno): empresa, sistemas, app de ordens de serviço, procedimentos e segurança', 'Gestor', 7],
  ['Técnico de campo', 'Trilha', 'Confirmar NRs concluídas — obrigatório antes de ir a campo', 'RH/DP', 7],
  ['Técnico de campo', 'Trilha', 'Apresentar à equipe de INSTALAÇÃO (semanas 2–3)', 'Gestor', 7],
  ['Técnico de campo', 'Trilha', 'Fim das semanas 2–3 (instalação): avaliação de desempenho', 'Referência', 21],
  ['Técnico de campo', 'Trilha', 'Transferir para a equipe de MANUTENÇÃO (semanas 4–5)', 'Gestor', 21],
  ['Técnico de campo', 'Trilha', 'Fim das semanas 4–5 (manutenção): avaliação de desempenho', 'Referência 2', 35],
  ['Técnico de campo', 'Trilha', 'Semana 6: alinhamento de expectativas e definição do segmento (manutenção ou instalação/ampliação)', 'Gestor', 42],
];

/**
 * Tarefas acrescentadas na versão 2.7. Coluna "Perfil":
 *   (vazio) ou Todos | Operacional | Liderança | Usuário próprio (quem NÃO usa usuário compartilhado)
 */
const MODELO_EXTRA_V27 = [
  ['Monitor de alarme', 'Pré-integração', 'Orientar o uso do usuário compartilhado do setor e o acesso aos canais de treinamento', 'TI', -1, 'Operacional'],
  ['Inspetor de alarme', 'Pré-integração', 'Orientar o uso do usuário compartilhado do setor e o acesso aos canais de treinamento', 'TI', -1, 'Operacional'],
  ['Monitor de alarme', 'Pré-integração', 'Preparar computador', 'TI', -2, 'Liderança'],
  ['Monitor de alarme', 'Pré-integração', 'Preparar celular corporativo', 'TI', -2, 'Liderança'],
  ['Inspetor de alarme', 'Pré-integração', 'Preparar computador', 'TI', -2, 'Liderança'],
  ['Inspetor de alarme', 'Pré-integração', 'Preparar celular corporativo', 'TI', -2, 'Liderança'],
  ['Monitor de alarme', 'Decisão de escala', 'Fim da 1ª semana em horário comercial: seguir para 12x36 ou mais 1 semana? (considere a pesquisa da 1ª semana e a conversa com a referência)', 'Gestor', 7, 'Operacional'],
  ['Inspetor de alarme', 'Decisão de escala', 'Fim da 1ª semana em horário comercial: seguir para 12x36 ou mais 1 semana? (considere a pesquisa da 1ª semana e a conversa com a referência)', 'Gestor', 7, 'Operacional'],
];

/**
 * Checklist de saída (quando o onboarding é encerrado).
 * Quando: Sempre | Após início (desligamento/pedido) | Antes do início (não compareceu)
 * Dia: dias corridos a partir da data do encerramento.
 */
const SAIDA_PADRAO = [
  ['Setor', 'Quando', 'Tarefa', 'Responsável', 'Dia'],
  ['Todos', 'Sempre', 'Revogar acessos criados (Slack, e-mail e sistemas) e remover do controle de acesso', 'TI', 0],
  ['Todos', 'Após início', 'Recolher uniforme e EPI (se houver) e devolver ao estoque', 'Compras', 2],
  ['Todos', 'Antes do início', 'Devolver ao estoque o uniforme e o EPI separados', 'Compras', 2],
  ['Todos', 'Após início', 'Iniciar rescisão / baixa do contrato e verificar se cabe exame demissional', 'RH/DP', 1],
  ['Todos', 'Após início', 'Pagamento da rescisão — prazo de referência de 10 dias (confirmar com a contabilidade)', 'RH/DP', 10],
  ['Todos', 'Antes do início', 'Cancelar o processo de admissão (exame, documentos e cadastros)', 'RH/DP', 1],
  ['Todos', 'Sempre', 'Reorganizar escala/equipe e avisar a pessoa de referência', 'Gestor', 1],
  ['Administrativo', 'Após início', 'Recolher computador e celular corporativo', 'TI', 2],
  ['Administrativo', 'Antes do início', 'Liberar computador e celular preparados para outro uso', 'TI', 2],
  ['Técnico de campo', 'Após início', 'Recolher celular corporativo', 'TI', 2],
  ['Técnico de campo', 'Antes do início', 'Liberar o celular preparado para outro uso', 'TI', 2],
];

const MOTIVOS = {
  empresa: 'Desligamento pela empresa',
  pedido: 'Pedido de demissão / desistência',
  nao_compareceu: 'Não compareceu / desistiu antes do início',
};

const CONFIG_PADRAO = [
  ['Chave', 'Valor', 'Como preencher'],
  ['Token do bot', '', 'Slack app > OAuth & Permissions > "Bot User OAuth Token" (começa com xoxb-)'],
  ['ID do canal', '', 'Canal #onboarding > clique no nome do canal > rodapé "ID do canal" (começa com C)'],
  ['ID do app', '', 'Slack app > Basic Information > App ID (começa com A). Protege os botões contra uso indevido'],
  ['RH/DP', '', 'ID de membro do Slack (perfil > ⋮ > Copiar ID de membro). Ex.: U012AB3CD'],
  ['TI', '', 'ID de membro do Slack de quem cuida de TI e controle de acesso'],
  ['Compras', '', 'ID de membro do Slack de Compras / Almoxarifado'],
  ['Canal de treinamentos', '', 'Link do canal do Slack com vídeos e manuais (enviado à nova pessoa)'],
  ['Hora do lembrete', 8, 'Hora do lembrete diário (0 a 23)'],
  ['Lembrete no fim de semana', 'NÃO', 'SIM para lembrar também sábado e domingo'],
  ['Dias para escalonar', 2, 'Tarefa atrasada há este nº de dias passa a marcar também o gestor (ou o RH)'],
  ['Resumo semanal', 'SIM', 'SIM para publicar o resumo toda segunda-feira'],
  ['Canal da diretoria (opcional)', '', 'Deixe VAZIO por enquanto. Quando existir um canal de decisão (ex.: #contratacoes), cole aqui o ID dele: ele passa a receber o resumo semanal e os alertas importantes'],
  ['Alertar: falta uniforme ou EPI', 'Gestor, Compras', 'Quem é marcado quando a pessoa nova responde que falta uniforme/EPI. Use: Gestor, Referência, Referência 2, RH/DP, TI, Compras'],
  ['Alertar: falta acesso ou equipamento', 'Gestor, TI', 'Quem é marcado quando falta acesso, celular ou computador'],
  ['Alertar: falta treinamento', 'Gestor, Referência', 'Quem é marcado quando falta treinamento'],
  ['Alertar: adaptação ou ritmo', 'Gestor', 'Quem é marcado quando a adaptação, o apoio ou o ritmo preocupam (a mensagem sugere ouvir a referência antes)'],
  ['Usuário compartilhado por setor', '', 'Setores em que o pessoal operacional (sem liderança) usa um usuário genérico do Slack. Formato: Setor: ID; Setor: ID'],
  ['Horas para expirar pesquisa (usuário compartilhado)', 48, 'Sem resposta nesse prazo, a pesquisa é apagada do usuário compartilhado e vira tarefa de aplicar pessoalmente'],
  ['Intervalo de verificação (minutos)', 1, 'De quanto em quanto tempo o script procura cadastros novos: 1, 5, 10, 15 ou 30. Depois de mudar, use Onboarding > (Re)instalar automações'],
  ['Horário de verificação rápida', '07-19', 'Dentro desse horário, verifica no intervalo acima; fora dele, a cada 15 minutos (economiza cota)'],
  ['Diretoria', '', 'IDs do Slack da diretoria, separados por vírgula. Recebe por mensagem direta o registro formal de todas as decisões contratuais'],
  ['Notas que geram alerta', '1, 2', 'Notas da escala de 1 a 3 que disparam alerta nas pesquisas'],
  ['Alertar: pesquisa final', 'Gestor, RH/DP', 'Quem é marcado quando a nota da pesquisa final (como foi a integração) gera alerta'],
  ['Feriados fixos', '01/01, 21/04, 01/05, 07/09, 12/10, 02/11, 15/11, 20/11, 25/12', 'dd/mm separados por vírgula. Já traz os feriados nacionais: acrescente os estaduais e municipais da sua cidade'],
  ['Feriados móveis', 'Sexta-feira Santa e Corpus Christi', 'Calculados automaticamente a cada ano — não precisa editar'],
  ['Considerar Carnaval como feriado', 'SIM', 'Segunda e terça de Carnaval (ponto facultativo). A Quarta-feira de Cinzas conta como dia útil (expediente a partir das 13h)'],
  ['Feriados extras (dd/mm/aaaa)', '', 'Datas pontuais: pontes, decretos, recessos. Separe por vírgula'],
  ['Horas para apagar parabéns de efetivação (usuário compartilhado)', 6, 'Pensado para a escala 12x36: a mensagem fica visível no turno da pessoa e some antes do turno seguinte'],
  ['Podem concluir qualquer tarefa', '', 'IDs do Slack separados por vírgula (ex.: diretoria, financeiro). Podem concluir tarefas de qualquer responsável — útil em férias ou ausências'],
  ['Avisar fim da experiência (dias antes)', 7, 'Quantos dias antes do fim dos 45 dias o gestor é alertado'],
  ['Tarefas da referência por mensagem direta', 'SIM', 'SIM: a referência recebe as próprias tarefas por mensagem direta, com o botão Concluir, e não precisa estar no canal. NÃO: tudo fica no canal, como antes'],
  ['Setores com NR após a efetivação', 'Técnico de campo', 'Ao efetivar alguém destes setores, o RH/DP recebe a tarefa de verificar a NR-10 / NR-35 (separe por vírgula; vazio = desligado)'],
  ['Canal de desligamento', '', 'ID do canal PRIVADO de registro dos desligamentos (#rh-desligamento). O app precisa estar no canal (/invite @RH Onboarding)'],
  ['Repetir avisos importantes no canal', 'NÃO', 'NÃO: tudo da integração fica só dentro da conversa da pessoa nova (quem é marcado é notificado). SIM: atrasos, alertas e decisões também aparecem no canal'],
  ['Contato para dúvidas', '', 'Aparece no rodapé da aba Início do app no Slack. Deixe vazio para não mostrar'],
  ['Meses de log', 12, 'Quantos meses de registros a aba "Log" guarda. Os mais antigos são apagados automaticamente às segundas-feiras'],
];

// =============================================================
// MENU, INSTALAÇÃO E ATUALIZAÇÃO DA PLANILHA
// =============================================================

function onOpen() {
  let ui;
  try { ui = SpreadsheetApp.getUi(); } catch (e) { return; } // rodado pelo editor: ignora
  ui.createMenu('Onboarding')
    .addItem('Processar novos colaboradores agora', 'processarNovos')
    .addItem('Enviar lembretes agora', 'lembreteDiario')
    .addItem('Enviar resumo semanal agora', 'enviarResumoSemanal')
    .addItem('Testar envio ao Slack', 'testarSlack')
    .addItem('Ver uso de cota de hoje', 'verUsoDeCota')
    .addSeparator()
    .addItem('(Re)instalar automações', 'instalarGatilhos')
    .addSeparator()
    .addSubMenu(ui.createMenu('🧪 Modo de teste')
      .addItem('Avançar 1 dia', 'testeAvancar1Dia')
      .addSeparator()
      .addItem('Ir para: véspera do início', 'testeIrVespera')
      .addItem('Ir para: 1º dia de trabalho', 'testeIrPrimeiroDia')
      .addItem('Ir para: 1 semana (pesquisa e decisão de escala)', 'testeIrSemana')
      .addItem('Ir para: 1 mês (pesquisa do 1º mês)', 'testeIrMes')
      .addItem('Ir para: aviso de fim da 1ª fase', 'testeIrAvisoFase1')
      .addItem('Ir para: decisão da 1ª fase', 'testeIrDecisaoFase1')
      .addItem('Ir para: meio da 2ª fase', 'testeIrMeioFase2')
      .addItem('Ir para: aviso de fim da experiência', 'testeIrAvisoFase2')
      .addItem('Ir para: decisão final', 'testeIrDecisaoFinal')
      .addSeparator()
      .addItem('Enviar mostruário de mensagens', 'testeMostruario')
      .addItem('Voltar ao dia real', 'testeVoltarDiaReal')
      .addItem('Apagar dados de teste ([TESTE] no nome)', 'testeApagarDados'))
    .addToUi();
}

/** Rode após colar o código (pode rodar de novo sem perder dados: só cria o que falta). */
function configurarPlanilha() {
  limparCacheConfig_();
  const ss = SpreadsheetApp.getActive();

  const modelo = obterOuCriarAba_(ss, ABAS.MODELO);
  if (modelo.getLastRow() === 0) {
    const linhas = MODELO_PADRAO.map(function (r, i) {
      if (i === 0) return r.concat(['Perfil']);
      return r.concat([/^Criar acesso ao Slack/.test(r[2]) && r[0] === 'Todos' ? 'Usuário próprio' : '']);
    });
    modelo.getRange(1, 1, linhas.length, 6).setValues(linhas);
    formatarCabecalho_(modelo, 6);
    modelo.setColumnWidth(1, 150).setColumnWidth(2, 120).setColumnWidth(3, 560)
      .setColumnWidth(4, 150).setColumnWidth(5, 60);
    const validSetor = SpreadsheetApp.newDataValidation()
      .requireValueInList(['Todos'].concat(SETORES), true).build();
    modelo.getRange(2, 1, 300, 1).setDataValidation(validSetor);
  }

  migrar_();
  atualizarModeloV27_();
  atualizarModeloV30_();

  const padrao = ss.getSheetByName('Página1') || ss.getSheetByName('Sheet1');
  if (padrao && padrao.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(padrao);

  atualizarMensagensPrincipais_();
  instalarGatilhos();
  avisar_('Pronto! Preencha a aba "Config" e depois use Onboarding > Testar envio ao Slack.');
}

/** Garante abas, colunas e linhas de configuração da versão atual, sem apagar nada. */
function migrar_() {
  const ss = SpreadsheetApp.getActive();

  const config = obterOuCriarAba_(ss, ABAS.CONFIG);
  if (config.getLastRow() === 0) {
    config.getRange(1, 1, 1, 3).setValues([CONFIG_PADRAO[0]]);
    formatarCabecalho_(config, 3);
    config.setColumnWidth(1, 190).setColumnWidth(2, 380).setColumnWidth(3, 560);
  }
  const chaves = config.getLastRow() > 1 ?
    config.getRange(2, 1, config.getLastRow() - 1, 1).getValues().map(function (r) { return String(r[0]).trim(); }) : [];
  CONFIG_PADRAO.slice(1).forEach(function (linha) {
    if (chaves.indexOf(linha[0]) === -1) config.appendRow(linha);
  });

  garantirCabecalho_(ss, ABAS.COLAB, CAB_COLAB);
  garantirCabecalho_(ss, ABAS.TAREFAS, CAB_TAREFAS);
  garantirCabecalho_(ss, ABAS.FEEDBACK, CAB_FEEDBACK);
  abaLog_();
  garantirColunasDeslig_(ss);
  const saida = obterOuCriarAba_(ss, ABAS.SAIDA);
  if (saida.getLastRow() === 0) {
    saida.getRange(1, 1, SAIDA_PADRAO.length, 5).setValues(SAIDA_PADRAO);
    formatarCabecalho_(saida, 5);
    saida.setColumnWidth(1, 150).setColumnWidth(2, 120).setColumnWidth(3, 560).setColumnWidth(4, 120).setColumnWidth(5, 60);
  }

  const colab = ss.getSheetByName(ABAS.COLAB);
  if (colab.getRange(2, C.SETOR + 1).getDataValidation() === null) {
    const validSetor = SpreadsheetApp.newDataValidation()
      .requireValueInList(SETORES, true).setAllowInvalid(true).build();
    colab.getRange(2, C.SETOR + 1, 500, 1).setDataValidation(validSetor);
  }
  colab.getRange(2, C.CHAVE + 1, Math.max(colab.getMaxRows() - 1, 1), 1).setNumberFormat('@');
  ss.getSheetByName(ABAS.TAREFAS).getRange(2, T.CHAVE + 1, Math.max(ss.getSheetByName(ABAS.TAREFAS).getMaxRows() - 1, 1), 1).setNumberFormat('@');
  preencherChavesFaltantes_(colab, C.ID, C.CHAVE);
  preencherChavesFaltantes_(ss.getSheetByName(ABAS.TAREFAS), T.ID, T.CHAVE);
}

/** Uma vez só: coluna Perfil no modelo, "Criar acesso ao Slack" só para quem tem usuário próprio e tarefas novas. */
function atualizarModeloV27_() {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('MODELO_V27') === 'ok') return;
  const aba = SpreadsheetApp.getActive().getSheetByName(ABAS.MODELO);
  if (!aba) return;
  aba.getRange(1, 6).setValue('Perfil');
  formatarCabecalho_(aba, 6);
  const n = Math.max(aba.getLastRow() - 1, 0);
  const vals = n ? aba.getRange(2, 1, n, 6).getValues() : [];
  vals.forEach(function (r, i) {
    if (String(r[0]).trim() === 'Todos' && /^Criar acesso ao Slack/i.test(String(r[2])) && !String(r[5]).trim()) {
      aba.getRange(i + 2, 6).setValue('Usuário próprio');
    }
  });
  const existe = {};
  vals.forEach(function (r) { existe[String(r[0]).trim() + '|' + String(r[2]).trim() + '|' + String(r[5]).trim()] = true; });
  MODELO_EXTRA_V27.forEach(function (r) {
    if (!existe[r[0] + '|' + r[2] + '|' + r[5]]) aba.appendRow(r);
  });
  props.setProperty('MODELO_V27', 'ok');
}

/** Uma vez só: troca as tarefas antigas de decisão pela "Decisão 1ª fase" (com botões). */
function atualizarModeloV30_() {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('MODELO_V30') === 'ok') return;
  const aba = SpreadsheetApp.getActive().getSheetByName(ABAS.MODELO);
  if (!aba) return;
  const n = Math.max(aba.getLastRow() - 1, 0);
  const vals = n ? aba.getRange(2, 1, n, 6).getValues() : [];
  let temDecisao = false;
  for (let i = vals.length - 1; i >= 0; i--) {
    const tarefa = String(vals[i][2]);
    if (/^Registrar a decisão da experiência/i.test(tarefa)) { aba.deleteRow(i + 2); continue; }
    if (/^Decisão do período de experiência/i.test(tarefa) || String(vals[i][1]) === 'Decisão 1ª fase') {
      aba.getRange(i + 2, 1, 1, 5).setValues([['Todos', 'Decisão 1ª fase', 'Decisão da 1ª fase da experiência: aprovar, efetivar direto ou encerrar', 'Gestor', 42]]);
      temDecisao = true;
    }
  }
  if (!temDecisao) aba.appendRow(['Todos', 'Decisão 1ª fase', 'Decisão da 1ª fase da experiência: aprovar, efetivar direto ou encerrar', 'Gestor', 42, '']);
  props.setProperty('MODELO_V30', 'ok');
}

function garantirCabecalho_(ss, nome, cab) {
  const aba = obterOuCriarAba_(ss, nome);
  const atual = aba.getLastColumn() > 0 ? aba.getRange(1, 1, 1, aba.getLastColumn()).getValues()[0] : [];
  if (atual.length < cab.length) {
    aba.getRange(1, 1, 1, cab.length).setValues([cab]);
    formatarCabecalho_(aba, cab.length);
  }
}

function preencherChavesFaltantes_(aba, colTem, colChave) {
  if (aba.getLastRow() < 2) return;
  const n = aba.getLastRow() - 1;
  const vals = aba.getRange(2, 1, n, colChave + 1).getValues();
  let mudou = false;
  const chaves = vals.map(function (r) {
    if (String(r[colTem]).trim() && !String(r[colChave]).trim()) { mudou = true; return [novaChave_()]; }
    return [r[colChave]];
  });
  if (mudou) aba.getRange(2, colChave + 1, n, 1).setValues(chaves);
}

function instalarGatilhos() {
  limparCacheConfig_();
  ScriptApp.getProjectTriggers().forEach(function (t) {
    const f = t.getHandlerFunction();
    if (f === 'processarNovos' || f === 'lembreteDiario' || f === 'verificacaoAutomatica') ScriptApp.deleteTrigger(t);
  });
  let min = Number(lerConfig_()['Intervalo de verificação (minutos)']) || 5;
  if ([1, 5, 10, 15, 30].indexOf(min) === -1) min = 5;
  ScriptApp.newTrigger('verificacaoAutomatica').timeBased().everyMinutes(min).create();
  const hora = Number(lerConfig_()['Hora do lembrete']);
  ScriptApp.newTrigger('lembreteDiario').timeBased()
    .atHour(hora >= 0 && hora <= 23 ? hora : 8).everyDays(1).create();
}

// =============================================================
// 1) NOVOS COLABORADORES -> THREAD + CHECKLIST
// =============================================================

/** Menu: processa na hora, sem atalhos. */
function processarNovos() { try { executarProcessamento_(true); } finally { descarregarLog_(); } }

/**
 * Gatilho automático (a cada 1 min por padrão). Rápido e econômico:
 * - fora do horário de verificação rápida, só roda a cada 15 minutos;
 * - se o uso de cota do dia passar de 60 min, pausa até o dia seguinte (o lembrete diário continua);
 * - se não entrou linha nova e não há status para recalcular, sai em menos de 1 segundo.
 */
function verificacaoAutomatica() {
  const t0 = Date.now();
  if (freioAtivo_()) return;
  const t1 = Date.now();
  const agora = new Date();
  // Fora do horário rápido, verifica uma vez a cada 15 minutos (vale para qualquer intervalo do gatilho)
  const iv = Number(lerConfig_(true)['Intervalo de verificação (minutos)']) || 1;
  if (!dentroDaJanelaRapida_(agora) && agora.getMinutes() % 15 >= Math.min(iv, 15)) { registrarTempo_(Date.now() - t0); return; }
  const t2 = Date.now();
  PERF_.modo = ''; PERF_.etapas = [];
  try { executarProcessamento_(false); } finally {
    const total = Date.now() - t0;
    if (total > 2500) {
      log_('Rotina', 'Verificação lenta', total + ' ms no total · freio ' + (t1 - t0) + ' ms · horário ' + (t2 - t1) + ' ms · ' +
        (PERF_.modo || 'processamento') + ' ' + (Date.now() - t2) + ' ms' + (PERF_.etapas.length ? ' (' + PERF_.etapas.join(' · ') + ')' : ''));
    }
    descarregarLog_();
    registrarTempo_(total);
  }
}

/** Medição das etapas da verificação automática (só para o diagnóstico no Log). */
const PERF_ = { modo: '', etapas: [] };
function marcarEtapa_(nome, desde) { PERF_.etapas.push(nome + ' ' + (Date.now() - desde) + ' ms'); return Date.now(); }

function dentroDaJanelaRapida_(agora) {
  const m = String(lerConfig_(true)['Horário de verificação rápida'] || '07-19').match(/(\d{1,2})\D+(\d{1,2})/);
  if (!m) return true;
  const h = agora.getHours();
  return h >= Number(m[1]) && h < Number(m[2]);
}

const FREIO_MS = 60 * 60 * 1000; // 60 dos 90 minutos diários da conta gratuita

function freioAtivo_() {
  const p = PropertiesService.getScriptProperties();
  return p.getProperty('COTA_DIA') === diaHoje_() && Number(p.getProperty('COTA_MS') || 0) > FREIO_MS;
}

/** Soma o tempo do dia. Conta ~1 s a mais por execução: a partida do Google, que o painel Execuções mostra e o script não mede. */
const PARTIDA_MS = 1000;
function registrarTempo_(ms) {
  const p = PropertiesService.getScriptProperties();
  const dia = diaHoje_();
  const mesmoDia = p.getProperty('COTA_DIA') === dia;
  const novo = { COTA_DIA: dia };
  if (!mesmoDia && p.getProperty('COTA_DIA')) {
    novo.COTA_ONTEM = p.getProperty('COTA_DIA') + '|' + (p.getProperty('COTA_N') || 0) + '|' + (p.getProperty('COTA_MS') || 0) + '|' + (p.getProperty('COTA_MED') || 0);
  }
  novo.COTA_N = String((mesmoDia ? Number(p.getProperty('COTA_N') || 0) : 0) + 1);
  novo.COTA_MED = String((mesmoDia ? Number(p.getProperty('COTA_MED') || 0) : 0) + ms);
  novo.COTA_MS = String((mesmoDia ? Number(p.getProperty('COTA_MS') || 0) : 0) + ms + PARTIDA_MS);
  p.setProperties(novo);
}

/** Texto do uso de cota: "N execuções · X min medidos no script · ~Y min com a partida do Google (freio em 60)". */
function textoCota_(n, med, total) {
  const min = function (ms) { return (Number(ms) / 60000).toFixed(1).replace('.', ','); };
  return n + ' execução(ões) · ' + min(med) + ' min medidos no script · ~' + min(total) + ' min com a partida do Google (o freio pausa em ' + (FREIO_MS / 60000) + ')';
}

/** Menu: mostra o uso de cota de hoje e de ontem. */
function verUsoDeCota() {
  const p = PropertiesService.getScriptProperties();
  const hojeTxt = p.getProperty('COTA_DIA') === diaHoje_() ?
    textoCota_(p.getProperty('COTA_N') || 0, p.getProperty('COTA_MED') || 0, p.getProperty('COTA_MS') || 0) : 'nenhuma execução registrada ainda';
  const o = String(p.getProperty('COTA_ONTEM') || '').split('|');
  const ontemTxt = o.length === 4 ? textoCota_(o[1], o[3], o[2]) : 'sem registro';
  avisar_('Uso de cota\n\nHoje: ' + hojeTxt + '\nOntem: ' + ontemTxt +
    '\n\nLimite da conta gratuita: 90 min/dia de automações. Verificações lentas aparecem na aba Log como "Verificação lenta".');
}

function diaHoje_() { return Utilities.formatDate(new Date(), tz_(), 'yyyy-MM-dd'); }

/** Marca que algum status precisa ser recalculado no próximo processamento (feito em segundo plano). */
function marcarStatusPendente_() { PropertiesService.getScriptProperties().setProperty('STATUS_SUJO', '1'); }

function executarProcessamento_(forcar) {
  let tt = Date.now();
  const props = PropertiesService.getScriptProperties();
  const ss = SpreadsheetApp.getActive();
  const colab = ss.getSheetByName(ABAS.COLAB);
  if (!colab) return;
  tt = marcarEtapa_('abrir planilha', tt);
  const ultima = colab.getLastRow();
  tt = marcarEtapa_('contar linhas', tt);
  const sujo = props.getProperty('STATUS_SUJO') === '1';
  const prox = Number(props.getProperty('AGENDA_PROX') || 0);
  if (prox && Date.now() >= prox) { processarAgenda_(); tt = marcarEtapa_('agenda', tt); }
  const abaD = ss.getSheetByName(ABAS.DESLIG);
  const ultD = abaD ? abaD.getLastRow() : 0;
  const mudouD = String(ultD) !== String(props.getProperty('ULT_DESLIG') || '0');
  if (!forcar && String(ultima) === props.getProperty('ULT_LINHA') && !sujo && !mudouD) { PERF_.modo = 'saída rápida'; return; } // nada novo
  PERF_.modo = sujo ? 'recalcular status' : 'cadastro novo';

  const trava = LockService.getScriptLock();
  if (!trava.tryLock(30000)) return;
  try {
    if (sujo) { props.deleteProperty('STATUS_SUJO'); atualizarStatusColaboradores_(); }
    props.setProperty('ULT_LINHA', String(ultima));
    const tarefasAba = ss.getSheetByName(ABAS.TAREFAS);
    const cfg = lerConfig_();
    if (mudouD || forcar) { processarDesligamentos_(cfg); props.setProperty('ULT_DESLIG', String(ultD)); }
    const modelo = lerModelo_();
    if (colab.getLastRow() < 2) return;

    const dados = colab.getRange(2, 1, colab.getLastRow() - 1, CAB_COLAB.length).getValues();
    dados.forEach(function (l, i) {
      const linha = i + 2;
      if (!String(l[C.NOME]).trim() || String(l[C.STATUS]).trim()) return;
      LOG_.pessoa = String(l[C.NOME]);

      const setor = normalizarSetor_(l[C.SETOR]);
      const inicio = lerData_(l[C.INICIO]);
      if (!setor || !inicio) {
        const erro = !setor ? 'ERRO: setor não reconhecido' : 'ERRO: data de início inválida';
        colab.getRange(linha, C.STATUS + 1).setValue(erro);
        postar_(cfg, { text: ':warning: A integração de *' + l[C.NOME] + '* não foi gerada — ' + erro +
          '. Corrija na planilha e apague o Status para reprocessar.' });
        return;
      }

      const id = 'ONB-' + Utilities.formatDate(new Date(), tz_(), 'yyMMdd') + '-' + linha;
      const chaveColab = novaChave_();
      const p = pessoasDoColab_(l, cfg);
      const novas = modelo
        .filter(function (m) { return (m.setor === 'Todos' || normalizarSetor_(m.setor) === setor) && perfilAplica_(m.perfil, l, cfg); })
        .map(function (m) {
          // Técnico: a semana 1 é interna com o Gestor, então o acompanhamento da 1ª semana fica com ele
          const resp = setor === 'Técnico de campo' && m.etapa === 'Acompanhamento' && Number(m.dia) <= 7 && m.resp === 'Referência' ? 'Gestor' : m.resp;
          return [id, l[C.NOME], setor, m.etapa, preencher_(m.tarefa, l), resp,
            quem_(resp, p), calcularPrazo_(inicio, m.dia), false, '', '', novaChave_(), ''];
        })
        .sort(function (a, b) { return a[T.PRAZO] - b[T.PRAZO]; });

      if (pessoaNovaSlack_(l, cfg).compartilhado) {
        const respBV = 'Gestor + Referência';
        novas.push([id, l[C.NOME], setor, 'Boas-vindas compartilhado',
          'Enviar ou agendar as boas-vindas de ' + primeiroNome_(l[C.NOME]) + ' no usuário compartilhado (botões nesta conversa)',
          respBV, quem_(respBV, p), calcularPrazo_(inicio, 0), false, '', '', novaChave_(), '']);
        novas.sort(function (a, b) { return a[T.PRAZO] - b[T.PRAZO]; });
      }
      if (novas.length) {
        const ini = tarefasAba.getLastRow() + 1;
        tarefasAba.getRange(ini, 1, novas.length, CAB_TAREFAS.length).setValues(novas);
        tarefasAba.getRange(ini, T.OK + 1, novas.length, 1).insertCheckboxes();
        tarefasAba.getRange(ini, T.PRAZO + 1, novas.length, 1).setNumberFormat('dd/mm/yyyy');
      }

      l[C.STATUS] = 'Em andamento'; l[C.ID] = id; l[C.CHAVE] = chaveColab; l[C.SETOR] = setor;
      colab.getRange(linha, C.STATUS + 1, 1, 3).setValues([['Em andamento', id, chaveColab]]);
      log_('Sistema', 'Integração criada', id + ' · ' + setor + ' · início ' + fmt_(inicio) + ' · ' + novas.length + ' tarefa(s)');

      const ts = garantirThread_(cfg, colab, linha, l);
      if (!ts) return;

      // Tarefas até o 1º dia, com botão de concluir
      const hoje = hoje_();
      const primeiras = novas.filter(function (t) { return t[T.PRAZO] <= inicio; });
      postarLista_(cfg, colab, linha, l, ':clipboard: *Pré-integração e 1º dia* — clique em *Concluir* quando fizer:',
        primeiras, hoje, false, 'Tarefas de pré-integração de ' + l[C.NOME]);

      // Vincular o usuário do Slack da pessoa nova (para DMs e pesquisas)
      postar_(cfg, { thread_ts: ts, text: 'Vincular Slack de ' + l[C.NOME], blocks: blocoVincularNovato_(l) });
    });
  } finally {
    LOG_.pessoa = '';
    descarregarLog_();
    trava.releaseLock();
  }
}

/** Cria a mensagem principal (thread) da pessoa nova no #onboarding, se ainda não existir. */
function garantirThread_(cfg, colab, linha, l) {
  if (String(l[C.THREAD]).trim()) return String(l[C.THREAD]).trim();
  const inicio = lerData_(l[C.INICIO]);
  const setor = normalizarSetor_(l[C.SETOR]) || l[C.SETOR];
  const r = postar_(cfg, { text: 'Nova pessoa no time: ' + l[C.NOME], blocks: blocosPrincipal_(l, 'ativo') });
  if (!r || !r.ok) return null;
  colab.getRange(linha, C.THREAD + 1).setNumberFormat('@').setValue(r.ts);
  l[C.THREAD] = r.ts;
  return r.ts;
}

/** Mensagem principal da conversa: estado 'ativo' (com botão Encerrar) ou 'encerrado' (com Desfazer). */
function blocosPrincipal_(l, estado) {
  const inicio = lerData_(l[C.INICIO]);
  const setor = normalizarSetor_(l[C.SETOR]) || l[C.SETOR];
  const fimExp = fimFase_(l);
  const fase2 = l[C.STATUS] === '2ª fase';
  const info = setor + (temPlantao_(l) ? ' · plantão ' + l[C.PLANTAO] : '') + '\n' +
    ':calendar: Início: *' + fmt_(inicio) + '*  ·  ' + (fase2 ? '*2ª fase* · fim da experiência (90 dias)' : 'Fim da 1ª fase (45 dias)') +
    ': *' + fmt_(fimExp) + '*\n' +
    ':bust_in_silhouette: Gestor(a): ' + mencionar_(l[C.GESTOR]) + '  ·  Referência: ' + mencionar_(l[C.PAD]) +
    (setor === 'Técnico de campo' && l[C.PAD2] ? '  ·  Referência manutenção: ' + mencionar_(l[C.PAD2]) : '');
  if (estado === 'efetivado') {
    return [{ type: 'section', text: { type: 'mrkdwn', text: ':white_check_mark: *' + l[C.NOME] + ' — efetivação concluída*\n' + info } }];
  }
  if (estado === 'encerrado') {
    const em = l[C.ENC_EM] instanceof Date ? l[C.ENC_EM] : hoje_();
    return [
      { type: 'section', text: { type: 'mrkdwn', text: ':no_entry: *Integração encerrada: ' + l[C.NOME] + '*\n' +
        '_Encerrado em ' + fmt_(em) + '. Lembretes e pesquisas foram interrompidos; o checklist de saída está nesta conversa._\n' + info } },
      { type: 'actions', block_id: 'desfazer:' + l[C.CHAVE], elements: [{
        type: 'button', action_id: 'encerrar_desfazer', value: String(l[C.CHAVE]),
        text: { type: 'plain_text', text: '↩️ Desfazer encerramento' },
        confirm: confirmacao_('Desfazer o encerramento?', 'A integração volta ao normal e o checklist de saída é removido. ' +
          'Só é possível no mesmo dia do encerramento.', 'Sim, desfazer') }] },
    ];
  }
  return [
    { type: 'section', text: { type: 'mrkdwn', text: ':tada: *Nova pessoa no time: ' + l[C.NOME] + '*\n' + info +
      '\n_Tudo da integração de ' + primeiroNome_(l[C.NOME]) + ' acontece nesta conversa :thread:_' } },
    { type: 'actions', block_id: 'encerrar:' + l[C.CHAVE], elements: [{
      type: 'button', action_id: 'encerrar_abrir', value: String(l[C.CHAVE]),
      text: { type: 'plain_text', text: '⛔ Encerrar integração' } }] },
  ];
}

function confirmacao_(titulo, texto, ok) {
  return { title: { type: 'plain_text', text: titulo }, text: { type: 'mrkdwn', text: texto },
    confirm: { type: 'plain_text', text: ok }, deny: { type: 'plain_text', text: 'Voltar' }, style: 'danger' };
}

function atualizarPrincipal_(cfg, l, estado) {
  if (!String(l[C.THREAD]).trim()) return;
  slack_(cfg, 'chat.update', { channel: String(cfg['ID do canal']).trim(), ts: String(l[C.THREAD]),
    text: (estado === 'encerrado' ? 'Integração encerrada: ' : estado === 'efetivado' ? 'Efetivação concluída: ' : 'Nova pessoa no time: ') + l[C.NOME],
    blocks: blocosPrincipal_(l, estado) });
}

/** Coloca o botão "Encerrar" nas mensagens principais que já existiam antes desta versão. */
function atualizarMensagensPrincipais_() {
  const cfg = lerConfig_();
  if (!/^xoxb-/.test(String(cfg['Token do bot'] || ''))) return;
  lerColabs_(SpreadsheetApp.getActive().getSheetByName(ABAS.COLAB)).forEach(function (c) {
    if (ativo_(c.v[C.STATUS]) && c.v[C.THREAD]) atualizarPrincipal_(cfg, c.v, 'ativo');
  });
}

function blocoVincularNovato_(l) {
  const pn = pessoaNovaSlack_(l, lerConfig_());
  if (pn.compartilhado) {
    const nome1 = primeiroNome_(l[C.NOME]);
    const ini = lerData_(l[C.INICIO]);
    const iso = Utilities.formatDate(ini, tz_(), 'yyyy-MM-dd');
    return [
      { type: 'section', text: { type: 'mrkdwn', text:
        ':wave: *' + nome1 + ' usa o usuário compartilhado* ' + mencionar_(pn.id) + '.\n' +
        'Envie as boas-vindas quando ' + nome1 + ' estiver no expediente, ou agende para o início do próximo turno ' +
        '(ex.: troca de plantão às 18:00). A mensagem aparece com o nome em destaque e é apagada 24 horas depois.' } },
      { type: 'actions', block_id: 'bv:' + l[C.CHAVE], elements: [
        { type: 'button', action_id: 'bv_agora', style: 'primary', value: String(l[C.CHAVE]), text: { type: 'plain_text', text: '👋 Enviar agora' } },
        { type: 'datepicker', action_id: 'bv_data', initial_date: iso, placeholder: { type: 'plain_text', text: 'Data' } },
        { type: 'static_select', action_id: 'bv_hora', placeholder: { type: 'plain_text', text: 'Hora' },
          initial_option: { text: { type: 'plain_text', text: '07:00' }, value: '07:00' },
          options: horarios_().map(function (h) { return { text: { type: 'plain_text', text: h }, value: h }; }) },
        { type: 'button', action_id: 'bv_agendar', value: String(l[C.CHAVE]), text: { type: 'plain_text', text: '📅 Agendar' } }] },
      { type: 'context', elements: [{ type: 'mrkdwn', text: 'As pesquisas também irão para esse usuário com o nome em destaque. ' +
        '_Só selecione abaixo se a pessoa tiver usuário próprio no Slack._' }] },
      { type: 'actions', block_id: 'novato:' + l[C.CHAVE], elements: [
        { type: 'users_select', action_id: 'vincular_novato',
          placeholder: { type: 'plain_text', text: 'Usuário próprio (opcional)' } }] },
    ];
  }
  return [
    { type: 'section', text: { type: 'mrkdwn', text:
      ':link: *TI:* assim que criar o Slack de *' + l[C.NOME] + '*, selecione o usuário abaixo. ' +
      'As boas-vindas e as pesquisas de acompanhamento serão enviadas por mensagem direta.' } },
    { type: 'actions', block_id: 'novato:' + l[C.CHAVE], elements: [
      { type: 'users_select', action_id: 'vincular_novato',
        placeholder: { type: 'plain_text', text: 'Escolher usuário no Slack' } }] },
  ];
}

// =============================================================
// 2) ROTINA DIÁRIA: LEMBRETES, ESCALONAMENTO, PESQUISAS, RESUMO
// =============================================================

function lembreteDiario() {
  const t0 = Date.now();
  const trava = LockService.getScriptLock();
  if (!trava.tryLock(60000)) return;
  try {
    const cfg = lerConfig_();
    const hoje = hoje_();
    // Sem avisos em fim de semana e feriados da Config (as tarefas já são antecipadas para dias úteis)
    if (!ehDiaUtil_(hoje) && !emTeste_() && String(cfg['Lembrete no fim de semana']).toUpperCase() !== 'SIM') return;

    const ss = SpreadsheetApp.getActive();
    const colab = ss.getSheetByName(ABAS.COLAB);
    const abaT = ss.getSheetByName(ABAS.TAREFAS);
    const tarefas = lerTarefas_(abaT);

    // Quem marcou direto na planilha também conta
    tarefas.forEach(function (t) {
      if (t.v[T.OK] === true && !t.v[T.OK_EM]) abaT.getRange(t.linha, T.OK_EM + 1).setValue(hoje).setNumberFormat('dd/mm/yyyy');
    });

    const amanha = somarDias_(hoje, 1);
    const diasEsc = Number(cfg['Dias para escalonar']) || 2;

    let verificadas = 0;
    lerColabs_(colab).forEach(function (c) {
      const l = c.v;
      LOG_.pessoa = String(l[C.NOME]);
      const encerrando = l[C.STATUS] === 'Encerrando';
      const efetivado = l[C.STATUS] === 'Efetivado';
      if (!ativo_(l[C.STATUS]) && !encerrando && !efetivado) return;
      if (emTeste_() && !ehRegistroTeste_(l[C.NOME])) return; // em teste, não mexe nos reais
      verificadas++;
      const tinhaThread = !!String(l[C.THREAD]).trim();
      const ts = garantirThread_(cfg, colab, c.linha, l);
      if (!ts) return;
      if (tinhaThread) atualizarPrincipal_(cfg, l, encerrando ? 'encerrado' : efetivado ? 'efetivado' : 'ativo'); // reflete trocas

      const minhas = tarefas.filter(function (t) { return t.v[T.ID] === l[C.ID]; });
      // Responsável trocado na planilha/Config? Atualiza as tarefas pendentes
      const pessoas = pessoasDoColab_(l, cfg);
      minhas.forEach(function (t) {
        if (!pendente_(t.v)) return;
        const atual = quem_(t.v[T.RESP], pessoas);
        if (atual !== t.v[T.QUEM]) { abaT.getRange(t.linha, T.QUEM + 1).setValue(atual); t.v[T.QUEM] = atual; }
      });
      const pend = minhas.filter(function (t) {
        return pendente_(t.v) && t.v[T.PRAZO] instanceof Date && zerarHora_(t.v[T.PRAZO]) <= amanha;
      }).map(function (t) { return t.v; });

      if (pend.length) {
        const escaladas = pend.filter(function (t) { return diasEntre_(t[T.PRAZO], hoje) >= diasEsc; });
        let titulo = ':bell: *Lembrete de ' + fmt_(hoje) + '* — ' + (encerrando ? 'checklist de saída' : 'tarefas') + ' de *' + l[C.NOME] + '*';
        let broadcast = false;
        if (escaladas.length) {
          titulo += '\n:arrow_heading_up: *Escalonado para ' + escalarPara_(escaladas, l, cfg) + '*: ' +
            escaladas.length + ' tarefa(s) atrasada(s) há ' + diasEsc + ' dia(s) ou mais.';
          broadcast = true;
        }
        postarLista_(cfg, colab, c.linha, l, titulo, pend, hoje, broadcast, 'Lembrete da integração — ' + l[C.NOME]);
      }

      if (encerrando) return;
      verificarExpiracao_(cfg, colab, c.linha, l, false);
      if (efetivado) return;
      if (l[C.STATUS] === 'Em andamento') enviarPesquisasDoDia_(cfg, colab, c.linha, l, hoje);
      avisarFimExperiencia_(cfg, l, hoje);
      alertarPrazoFatal_(cfg, l, minhas.map(function (t) { return t.v; }), hoje);
    });

    LOG_.pessoa = '';
    const desligs = lembretesDeslig_(cfg, hoje);
    if (desligs) log_('Rotina', 'Lembrete de desligamentos', desligs + ' desligamento(s) verificado(s)');
    atualizarStatusColaboradores_();
    if (hoje.getDay() === 1 && String(cfg['Resumo semanal']).toUpperCase() !== 'NÃO') enviarResumoSemanal();
    if (hoje.getDay() === 1) limparLog_(cfg);
    log_('Rotina', 'Lembrete diário', verificadas + ' integração(ões) verificada(s)');
    const ontem = String(PropertiesService.getScriptProperties().getProperty('COTA_ONTEM') || '').split('|');
    if (ontem.length === 4 && PropertiesService.getScriptProperties().getProperty('COTA_ONTEM_LOG') !== ontem[0]) {
      log_('Rotina', 'Uso de cota em ' + ontem[0].split('-').reverse().join('/'), textoCota_(ontem[1], ontem[3], ontem[2]));
      PropertiesService.getScriptProperties().setProperty('COTA_ONTEM_LOG', ontem[0]);
    }
  } finally {
    LOG_.pessoa = '';
    descarregarLog_();
    trava.releaseLock();
    registrarTempo_(Date.now() - t0);
  }
}

/** Se as atrasadas são do gestor, escala para o RH; senão, para o gestor. */
function escalarPara_(escaladas, l, cfg) {
  const doGestor = escaladas.every(function (t) { return /Gestor/.test(t[T.RESP]); });
  return doGestor ? mencionar_(cfg['RH/DP']) + ' (RH/DP)' : mencionar_(l[C.GESTOR]) + ' (gestor(a))';
}

/**
 * Posta uma lista de tarefas com botões e "aposenta" a lista anterior da mesma pessoa,
 * para que só a mensagem mais recente tenha botões.
 */
function postarLista_(cfg, colab, linha, l, titulo, tarefas, hoje, broadcast, texto) {
  // Tarefas só da referência (com usuário próprio no Slack) vão por mensagem direta
  const porDM = {}, viaDM = {};
  tarefas.forEach(function (t) {
    const id = destinoDM_(t, l, cfg);
    if (!id) return;
    (porDM[id] = porDM[id] || []).push(t);
    viaDM[String(t[T.CHAVE])] = id;
  });
  aposentarLista_(cfg, colab, linha, l, hoje);
  const r = postar_(cfg, { thread_ts: String(l[C.THREAD]), reply_broadcast: broadcast, text: texto,
    blocks: blocosTarefas_(titulo, tarefas, hoje, l, cfg, viaDM) });
  if (r && r.ok) {
    const valor = r.ts + '|' + tarefas.slice(0, 45).map(function (t) { return t[T.CHAVE]; }).join(',');
    colab.getRange(linha, C.LISTA + 1).setNumberFormat('@').setValue(valor);
    l[C.LISTA] = valor;
  }
  if (Object.keys(porDM).length) postarListasReferencia_(cfg, colab, linha, l, porDM, hoje, /^Lembrete/.test(String(texto || '')));
  return r;
}

/** Envia a cada referência, por mensagem direta, só as tarefas dela (com o botão Concluir). */
function postarListasReferencia_(cfg, colab, linha, l, porDM, hoje, lembrete) {
  aposentarListaRef_(cfg, colab, linha, l, hoje);
  const registro = [];
  Object.keys(porDM).forEach(function (id) {
    const r = postar_(cfg, { channel: id, text: (lembrete ? 'Lembrete — ' : '') + 'Suas tarefas como referência de ' + primeiroNome_(l[C.NOME]),
      blocks: blocosTarefasReferencia_(porDM[id], hoje, l, lembrete) });
    if (r && r.ok) registro.push(r.channel + '|' + r.ts + '|' + porDM[id].slice(0, 45).map(function (t) { return t[T.CHAVE]; }).join(','));
  });
  const valor = registro.join(';');
  colab.getRange(linha, C.LISTA_REF + 1).setNumberFormat('@').setValue(valor);
  l[C.LISTA_REF] = valor;
}

/** Mensagem direta da referência: só o nome da pessoa nova, as tarefas dela e a quem recorrer. */
function blocosTarefasReferencia_(tarefas, hoje, l, lembrete) {
  const setor = normalizarSetor_(l[C.SETOR]) || l[C.SETOR];
  const blocos = [{ type: 'section', text: { type: 'mrkdwn', text:
    (lembrete ? ':bell: *Lembrete de ' + fmt_(hoje) + '*\n' : '') +
    ':handshake: *Suas tarefas como referência de ' + l[C.NOME] + '* (' + setor + ')\n' +
    'Clique em *Concluir* quando fizer. Dúvidas: fale com ' + mencionar_(l[C.GESTOR]) + ' (gestor(a)).' } }];
  tarefas.slice(0, 40).forEach(function (t) {
    blocos.push({ type: 'section', block_id: 't:' + t[T.CHAVE],
      text: { type: 'mrkdwn', text: iconePrazo_(t[T.PRAZO], hoje) + '  ' + t[T.TAREFA] },
      accessory: { type: 'button', action_id: 'concluir', style: 'primary', value: String(t[T.CHAVE]),
        text: { type: 'plain_text', text: '✅ Concluir' } } });
  });
  if (tarefas.length > 40) blocos.push({ type: 'context', elements: [{ type: 'mrkdwn', text: '…e mais ' + (tarefas.length - 40) + ' tarefa(s).' }] });
  blocos.push({ type: 'context', elements: [{ type: 'mrkdwn', text: '_Mensagem só para você. Os demais detalhes da integração ficam com a liderança e o RH/DP._' }] });
  return blocos.slice(0, 50);
}

/**
 * ID do Slack da referência quando a tarefa deve ir por mensagem direta; vazio = fica no canal.
 * Só vale para tarefas cujo responsável é apenas "Referência" ou "Referência 2", com um ID próprio
 * (nunca o usuário compartilhado do setor, que a própria pessoa nova pode estar usando).
 */
function destinoDM_(t, l, cfg) {
  if (semAcento_(cfg['Tarefas da referência por mensagem direta']) === 'nao') return '';
  const resp = String(t[T.RESP]).trim();
  if (resp !== 'Referência' && resp !== 'Referência 2') return '';
  const ids = idsSlack_(pessoasDoColab_(l, cfg)[resp]);
  if (ids.length !== 1) return '';
  const mapa = compartilhadosPorSetor_(cfg);
  const compartilhados = Object.keys(mapa).map(function (k) { return mapa[k]; });
  return compartilhados.indexOf(ids[0]) === -1 ? ids[0] : '';
}

/** Tira os botões das mensagens diretas anteriores da referência e mostra o status de cada tarefa. */
function aposentarListaRef_(cfg, colab, linha, l, hoje, aviso) {
  const atual = String(l[C.LISTA_REF] || '');
  if (!atual) return;
  const porChave = mapaTarefas_();
  atual.split(';').forEach(function (item) {
    const p = item.split('|');
    if (p.length < 3) return;
    slack_(cfg, 'chat.update', { channel: p[0], ts: p[1], text: 'Lista atualizada',
      blocks: blocosAposentados_(p[2].split(',').filter(String), porChave,
        aviso || ':arrows_counterclockwise: _Lista substituída em ' + fmt_(hoje) + '. Para concluir, use a mensagem mais recente._') });
  });
  colab.getRange(linha, C.LISTA_REF + 1).setValue('');
  l[C.LISTA_REF] = '';
}

function mapaTarefas_() {
  const porChave = {};
  lerTarefas_(SpreadsheetApp.getActive().getSheetByName(ABAS.TAREFAS)).forEach(function (t) { porChave[String(t.v[T.CHAVE])] = t.v; });
  return porChave;
}

/** Blocos de uma lista "aposentada": aviso + status de cada tarefa, sem botões. */
function blocosAposentados_(chaves, porChave, aviso) {
  const blocos = [{ type: 'context', elements: [{ type: 'mrkdwn', text: aviso }] }];
  chaves.slice(0, 45).forEach(function (k) {
    const t = porChave[k];
    if (!t) return;
    let linhaTxt;
    if (t[T.OK] === true) linhaTxt = ':white_check_mark: ~' + t[T.TAREFA] + '~  _(' + (t[T.OK_POR] || '') + ')_';
    else if (t[T.SIT] === 'Cancelada') linhaTxt = ':no_entry_sign: ~' + t[T.TAREFA] + '~  _(cancelada)_';
    else linhaTxt = ':hourglass_flowing_sand: ' + t[T.TAREFA] + '  _(pendente)_';
    blocos.push({ type: 'section', text: { type: 'mrkdwn', text: linhaTxt } });
  });
  return blocos.slice(0, 50);
}

/** Tira os botões da lista anterior e mostra o status atual de cada tarefa dela. */
function aposentarLista_(cfg, colab, linha, l, hoje) {
  const atual = String(l[C.LISTA] || '');
  if (!atual || atual.indexOf('|') === -1) return;
  const ts = atual.split('|')[0];
  const chaves = atual.split('|')[1].split(',').filter(String);
  const blocos = blocosAposentados_(chaves, mapaTarefas_(),
    ':arrows_counterclockwise: _Lista substituída em ' + fmt_(hoje) + '. Para concluir, use a mensagem mais recente desta conversa._');
  slack_(cfg, 'chat.update', { channel: String(cfg['ID do canal']).trim(), ts: ts, text: 'Lista substituída', blocks: blocos });
  colab.getRange(linha, C.LISTA + 1).setValue('');
  l[C.LISTA] = '';
}

function blocosTarefas_(titulo, tarefas, hoje, l, cfg, viaDM) {
  const pessoas = pessoasDoColab_(l, cfg);
  const blocos = [{ type: 'section', text: { type: 'mrkdwn', text: titulo } }];
  const max = 40;
  tarefas.slice(0, max).forEach(function (t) {
    if (viaDM && viaDM[String(t[T.CHAVE])]) {
      blocos.push({ type: 'section', block_id: 't:' + t[T.CHAVE], text: { type: 'mrkdwn', text: iconePrazo_(t[T.PRAZO], hoje) + '  ' + t[T.TAREFA] +
        '\n:bust_in_silhouette: ' + quem_(t[T.RESP], pessoas) + '  ·  :incoming_envelope: _enviada por mensagem direta_' } });
      return;
    }
    const especial = blocosTarefaEspecial_(t, hoje, l, pessoas);
    if (especial) { blocos.push.apply(blocos, especial); return; }
    if (/^Decisão de escala/.test(String(t[T.ETAPA]))) {
      const final = /final/.test(String(t[T.ETAPA]));
      blocos.push({ type: 'section', block_id: 't:' + t[T.CHAVE],
        text: { type: 'mrkdwn', text: iconePrazo_(t[T.PRAZO], hoje) + '  :calendar: ' + t[T.TAREFA] + '\n:bust_in_silhouette: ' + quem_(t[T.RESP], pessoas) } });
      const botoes = [{ type: 'button', action_id: 'escala_12x36', style: 'primary', value: JSON.stringify({ k: t[T.CHAVE], d: '12x36' }),
        text: { type: 'plain_text', text: '➡️ Seguir para 12x36' } }];
      if (!final) botoes.push({ type: 'button', action_id: 'escala_mais1', value: JSON.stringify({ k: t[T.CHAVE], d: 'mais1' }),
        text: { type: 'plain_text', text: '⏳ Mais 1 semana em horário comercial' } });
      blocos.push({ type: 'actions', block_id: 'esc:' + t[T.CHAVE], elements: botoes });
      return;
    }
    blocos.push({
      type: 'section', block_id: 't:' + t[T.CHAVE],
      text: { type: 'mrkdwn', text: iconePrazo_(t[T.PRAZO], hoje) + '  ' + t[T.TAREFA] + '\n:bust_in_silhouette: ' + quem_(t[T.RESP], pessoas) },
      accessory: { type: 'button', action_id: 'concluir', style: 'primary', value: String(t[T.CHAVE]),
        text: { type: 'plain_text', text: '✅ Concluir' } },
    });
  });
  if (blocos.length > 49) {
    const sobra = blocos.length - 48;
    blocos.splice(48);
    blocos.push({ type: 'context', elements: [{ type: 'mrkdwn', text: '…mais itens nesta lista; veja a planilha ou o próximo lembrete.' }] });
  }
  if (tarefas.length > max) {
    blocos.push({ type: 'context', elements: [{ type: 'mrkdwn', text: '…e mais ' + (tarefas.length - max) + ' tarefa(s) na planilha.' }] });
  }
  return blocos;
}

/** Tarefas com botões próprios: decisões de fase, parabéns pendente e foco da 2ª fase. */
function blocosTarefaEspecial_(t, hoje, l, pessoas) {
  const etapa = String(t[T.ETAPA]);
  const k = String(t[T.CHAVE]);
  const nome1 = primeiroNome_(l[C.NOME]);
  const cab = { type: 'section', block_id: 't:' + k, text: { type: 'mrkdwn', text: iconePrazo_(t[T.PRAZO], hoje) + '  ' + t[T.TAREFA] +
    '\n:bust_in_silhouette: ' + quem_(t[T.RESP], pessoas) } };
  const checagem = 'Antes de confirmar:\n• Revisou as pesquisas e os alertas desta conversa?\n• Conversou com a pessoa de referência?\n• RH/DP e diretoria estão alinhados?';

  if (etapa === 'Decisão 1ª fase' || etapa === 'Decisão final') {
    const final = etapa === 'Decisão final';
    const fatal = dataCorrida_(lerData_(l[C.INICIO]), final ? 89 : DIAS_EXPERIENCIA - 1);
    cab.text.text += '\n:warning: *Prazo fatal: ' + fmt_(fatal) + ' (' + (final ? '90º' : '45º') + ' dia).* Sem decisão registrada até essa data, o contrato pode passar a ser por prazo indeterminado.';
    const botoes = [];
    if (!final) botoes.push({ type: 'button', action_id: 'fase_aprovar', style: 'primary', value: JSON.stringify({ k: k }),
      text: { type: 'plain_text', text: '✅ Aprovar 1ª fase' },
      confirm: confirmacao_('Aprovar a 1ª fase de ' + nome1 + '?', checagem + '\n' + nome1 + ' segue para a 2ª fase (até o 90º dia).', 'Confirmar') });
    botoes.push({ type: 'button', action_id: 'fase_efetivar', style: final ? 'primary' : undefined, value: JSON.stringify({ k: k }),
      text: { type: 'plain_text', text: final ? '🏅 Efetivar' : '🏅 Efetivar direto' },
      confirm: confirmacao_('Efetivar ' + nome1 + (final ? '?' : ' diretamente?'), checagem + (final ? '' : '\nA 2ª fase não acontecerá.') +
        ' RH/DP e diretoria serão notificados.', 'Confirmar') });
    botoes.push({ type: 'button', action_id: 'encerrar_abrir', value: String(l[C.CHAVE]), text: { type: 'plain_text', text: '⛔ Encerrar' } });
    botoes.forEach(function (b) { if (!b.style) delete b.style; });
    return [cab, { type: 'actions', block_id: 'dec:' + k, elements: botoes }];
  }
  if (/^Parabéns pendente/.test(etapa)) {
    return [cab, { type: 'actions', block_id: 'dec:' + k, elements: [{ type: 'button', action_id: 'fase_parabens', style: 'primary',
      value: JSON.stringify({ k: k }), text: { type: 'plain_text', text: '🎉 Já conversei — enviar parabéns' },
      confirm: confirmacao_('Já conversou com ' + nome1 + '?', 'A mensagem de parabéns será enviada agora para ' + nome1 + '.', 'Enviar') }] }];
  }
  if (etapa === 'Foco 2ª fase') return blocosFoco_(cab, k, l);
  if (etapa === '2ª fase' && pontosCombinados_(l)) {
    cab.accessory = { type: 'button', action_id: 'concluir', style: 'primary', value: k, text: { type: 'plain_text', text: '✅ Concluir' } };
    return [cab, { type: 'context', elements: [{ type: 'mrkdwn', text: ':handshake: ' + pontosCombinados_(l) }] }];
  }
  return null;
}

/**
 * Escolha do foco por botões (texto completo, sem cortes).
 * Etapa 1: todos os focos. Etapa 2 (Foco 1 já escolhido, guardado como "PARCIAL:n"): os demais + "Só esse".
 */
function blocosFoco_(cab, k, l) {
  const parcial = String(l[C.FOCO] || '').match(/^PARCIAL:(\d+)$/);
  const f1 = parcial ? Number(parcial[1]) : -1;
  const linha = function (i) {
    return { type: 'section', block_id: 'foco:' + k + ':' + i, text: { type: 'mrkdwn', text: FOCOS[i] },
      accessory: { type: 'button', action_id: 'foco_pick_' + i, value: JSON.stringify({ k: k, i: i }),
        text: { type: 'plain_text', text: parcial ? 'Foco 2' : 'Escolher' } } };
  };
  const blocos = [cab];
  if (!parcial) {
    cab.text.text += '\n*Escolha o Foco 1:*';
  } else {
    cab.text.text += '\n:one: Foco 1: *' + FOCOS[f1] + '*\n*Escolha o Foco 2, ou clique em "Só esse":*';
  }
  FOCOS.forEach(function (f, i) { if (i !== f1) blocos.push(linha(i)); });
  if (parcial) {
    blocos.push({ type: 'actions', block_id: 'foco:' + k + ':acoes', elements: [
      { type: 'button', action_id: 'foco_so', style: 'primary', value: JSON.stringify({ k: k }), text: { type: 'plain_text', text: '✔️ Só esse' } },
      { type: 'button', action_id: 'foco_reset', value: JSON.stringify({ k: k }), text: { type: 'plain_text', text: '↩️ Trocar Foco 1' } }] });
  }
  return blocos;
}

function pontosCombinados_(l) {
  const nome1 = primeiroNome_(l[C.NOME]);
  const partes = [];
  if (l[C.PEDIDO]) partes.push(nome1 + ' pediu: *' + l[C.PEDIDO] + '* — isso aconteceu?');
  if (l[C.FOCO] && !/^PARCIAL:/.test(String(l[C.FOCO]))) partes.push('Foco combinado: *' + l[C.FOCO] + '* — como evoluiu?');
  return partes.join('  ·  ');
}

function iconePrazo_(prazo, hoje) {
  const p = zerarHora_(prazo);
  if (p < hoje) return ':red_circle: *ATRASADA* (' + fmt_(p) + ')';
  if (p.getTime() === hoje.getTime()) return ':large_orange_circle: *HOJE*';
  if (p.getTime() === somarDias_(hoje, 1).getTime()) return ':white_circle: *amanhã*';
  return ':white_circle: ' + fmt_(p);
}

function atualizarStatusColaboradores_() {
  const ss = SpreadsheetApp.getActive();
  const colab = ss.getSheetByName(ABAS.COLAB);
  const porId = agrupar_(lerTarefas_(ss.getSheetByName(ABAS.TAREFAS)), function (t) { return t.v[T.ID]; });
  lerColabs_(colab).forEach(function (c) {
    const lista = porId[c.v[C.ID]];
    if (c.v[C.STATUS] === 'Encerrando' && lista && lista.every(function (t) { return !pendente_(t.v); })) {
      colab.getRange(c.linha, C.STATUS + 1).setValue('Encerrado');
      if (c.v[C.THREAD]) postar_(lerConfig_(), { thread_ts: String(c.v[C.THREAD]),
        text: ':white_check_mark: Checklist de saída de *' + c.v[C.NOME] + '* concluído. Processo encerrado.' });
      return;
    }
    // Integrações ativas terminam pela decisão (aprovar/efetivar/encerrar), não pelo fim das tarefas.
  });
}

/** Avisa X dias antes do fim da fase atual (45º ou 90º dia). Uma vez por fase. */
function avisarFimExperiencia_(cfg, l, hoje) {
  if (!lerData_(l[C.INICIO]) || !l[C.THREAD]) return;
  const fase2 = l[C.STATUS] === '2ª fase';
  const fim = fimFase_(l);
  const antes = Number(cfg['Avisar fim da experiência (dias antes)']) || 7;
  const faltam = diasEntre_(hoje, fim);
  if (faltam > antes || faltam < 0) return;
  const props = PropertiesService.getScriptProperties();
  const chave = 'AVISOFIM_' + l[C.CHAVE] + (fase2 ? '_2' : '_1');
  if (props.getProperty(chave)) return;
  props.setProperty(chave, '1');
  const txt = ':hourglass_flowing_sand: *Faltam ' + faltam + ' dias para o fim da ' + (fase2 ? 'experiência (90º dia)' : '1ª fase da experiência (45º dia)') +
    ' de ' + l[C.NOME] + '* — ' + fmt_(fim) + '.\n' + mencionar_(l[C.GESTOR]) + ' e ' + mencionar_(cfg['RH/DP']) +
    (fase2 ? ': hora de preparar a decisão final (efetivar ou encerrar).' : ': hora de preparar a decisão da 1ª fase (aprovar, efetivar direto ou encerrar).');
  postar_(cfg, { thread_ts: String(l[C.THREAD]), reply_broadcast: true, text: txt });
  postarDiretoria_(cfg, { text: txt });
}

/** Fim legal da fase atual: 45º dia (1ª fase) ou 90º dia (2ª fase). Data corrida, sem ajuste. */
function fimFase_(l) {
  return dataCorrida_(lerData_(l[C.INICIO]), l[C.STATUS] === '2ª fase' ? 89 : DIAS_EXPERIENCIA - 1);
}

function ativo_(status) { return status === 'Em andamento' || status === '2ª fase'; }

/** Escalonamento do prazo fatal enquanto a decisão da fase estiver pendente. */
function alertarPrazoFatal_(cfg, l, tarefas, hoje) {
  const fase2 = l[C.STATUS] === '2ª fase';
  const etapa = fase2 ? 'Decisão final' : 'Decisão 1ª fase';
  const pend = tarefas.filter(function (t) { return t[T.ETAPA] === etapa && pendente_(t); })[0];
  if (!pend || !l[C.THREAD]) return;
  const fatal = fimFase_(l), ultimoUtil = diaUtilAnterior_(fatal);
  const nome1 = primeiroNome_(l[C.NOME]);
  const todos = mencionar_(l[C.GESTOR]) + ', ' + mencionar_(cfg['RH/DP']) + (String(cfg['Diretoria'] || '').trim() ? ' e ' + mencionar_(cfg['Diretoria']) : '');
  const rotulo = fase2 ? '90º dia' : '45º dia';
  let txt = null, urgente = false;
  if (hoje > fatal) {
    txt = ':rotating_light: *PRAZO FATAL VENCIDO* — a decisão ' + (fase2 ? 'final' : 'da 1ª fase') + ' de ' + nome1 + ' não foi registrada até ' +
      fmt_(fatal) + ' (' + rotulo + '). ' + todos + ': verifiquem a situação do contrato com urgência.';
    urgente = true;
  } else if (hoje.getTime() === ultimoUtil.getTime()) {
    txt = ':rotating_light: *ÚLTIMO DIA ÚTIL* para a decisão ' + (fase2 ? 'final' : 'da 1ª fase') + ' de ' + nome1 + ' — prazo fatal ' +
      fmt_(fatal) + ' (' + rotulo + '). Sem decisão registrada, o contrato pode passar a ser por prazo indeterminado. ' + todos + '.';
    urgente = true;
  } else if (diasUteisEntre_(hoje, ultimoUtil) <= 2) {
    txt = ':warning: *Decisão ' + (fase2 ? 'final' : 'da 1ª fase') + ' de ' + nome1 + ' pendente* — prazo fatal ' + fmt_(fatal) +
      ' (' + rotulo + '). ' + todos + ', por favor alinhem e registrem a decisão.';
  }
  if (!txt) return;
  postar_(cfg, { thread_ts: String(l[C.THREAD]), reply_broadcast: true, text: txt });
  if (urgente) notificarDiretoria_(cfg, txt);
}

// =============================================================
// 3) PESQUISAS D+7 E D+30 (por DM, resultado na thread)
// =============================================================

const PESQUISAS = [
  { etapa: 'D+7', dia: 7, col: C.P7 },
  { etapa: 'D+30', dia: 30, col: C.P30 },
];

const PERGUNTAS = {
  novato: [
    { q: 'adaptacao', texto: 'Como está sendo sua adaptação?', opcoes: ['1 😐', '2 🙂', '3 😀'] },
    { q: 'recursos', texto: 'Você já recebeu tudo o que precisa para trabalhar?',
      opcoes: ['Sim, tudo certo', 'Falta uniforme ou EPI', 'Falta acesso ou equipamento', 'Falta treinamento'] },
    { q: 'apoio', texto: 'Você sente que tem apoio da sua pessoa de referência?', opcoes: ['Sim', 'Mais ou menos', 'Não'] },
  ],
  referencia: [
    { q: 'evolucao', texto: 'Como você avalia a evolução de {nome} até aqui?', opcoes: ['1 😐', '2 🙂', '3 😀'] },
    { q: 'ritmo', texto: '{nome} está no ritmo esperado para esta fase?', opcoes: ['Sim', 'Precisa de atenção'] },
  ],
  final: [
    { q: 'integracao', texto: 'Como foi seu processo de integração?', opcoes: ['1 😐', '2 🙂', '3 😀'] },
    { q: 'melhorar', texto: 'O que poderíamos melhorar?', opcoes: ['Mais treinamento', 'Mais acompanhamento', 'Informações mais claras', 'Estava tudo bom'] },
  ],
};

/** Pontos de foco da 2ª fase (o gestor escolhe até 2). Escritos como "o que desenvolver", nunca como falha. */
const FOCOS = [
  '⏰ Pontualidade e assiduidade',
  '⚡ Agilidade no atendimento',
  '📘 Domínio dos procedimentos e padrões do setor (manuais)',
  '💻 Uso das ferramentas e sistemas (Slack, app de ordens de serviço etc.)',
  '🗣️ Comunicação com a equipe e a liderança',
  '🧭 Autonomia nas tarefas do dia a dia',
  '🔍 Atenção aos detalhes e à qualidade do serviço',
  '🦺 Cuidado com equipamentos, uniforme e EPI',
  '🌟 Manter o bom ritmo, sem pontos de atenção',
];

/** Grupo de perguntas: referência, pessoa nova (1ª semana/1º mês) ou pesquisa final. */
function grupoPesquisa_(papel, etapa) {
  if (papel !== 'novato') return 'referencia';
  return etapa === 'FINAL' ? 'final' : 'novato';
}

/** Respostas que disparam alerta. */
function respostaPreocupante_(q, resposta) {
  if (q === 'melhorar') return false;
  if (q === 'adaptacao' || q === 'evolucao' || q === 'integracao') {
    const notas = String(lerConfig_(true)['Notas que geram alerta'] || '1, 2').split(/[\s,;]+/).filter(String);
    const nota = String(resposta).trim().charAt(0);
    return notas.indexOf(nota) !== -1;
  }
  if (q === 'recursos') return resposta !== 'Sim, tudo certo';
  return ['Não', 'Precisa de atenção'].indexOf(resposta) !== -1;
}

/** Linha da Config com as funções a marcar em cada tipo de alerta. */
function tipoAlerta_(q, resposta) {
  if (q === 'integracao') return 'Alertar: pesquisa final';
  if (q === 'recursos') {
    if (/uniforme/i.test(resposta)) return 'Alertar: falta uniforme ou EPI';
    if (/acesso|equipamento/i.test(resposta)) return 'Alertar: falta acesso ou equipamento';
    if (/treinamento/i.test(resposta)) return 'Alertar: falta treinamento';
  }
  return 'Alertar: adaptação ou ritmo';
}

/** Converte "Gestor, Compras" nas menções das pessoas atuais dessas funções. */
/**
 * Referência atual. Técnico de campo segue a trilha: Referência (ampliação/instalação) até a semana 3
 * e Referência 2 (manutenção) a partir da semana 4 (22º dia). Demais setores: sempre a Referência.
 */
function referenciaAtual_(l, data) {
  if (normalizarSetor_(l[C.SETOR]) === 'Técnico de campo' && String(l[C.PAD2] || '').trim()) {
    const ini = lerData_(l[C.INICIO]);
    if (ini && diasEntre_(ini, data || hoje_()) >= 21) return { valor: l[C.PAD2], papel: 'Referência 2' };
  }
  return { valor: l[C.PAD], papel: 'Referência' };
}

function mencionarFuncoes_(lista, l, cfg) {
  const pessoas = pessoasDoColab_(l, cfg);
  pessoas['Referência'] = referenciaAtual_(l).valor; // nos alertas, vale quem está com a pessoa agora
  const vistos = {};
  return String(lista || 'Gestor').split(/\s*,\s*/).filter(String).map(function (f) {
    const chave = Object.keys(pessoas).filter(function (k) { return semAcento_(k) === semAcento_(f); })[0];
    return chave ? mencionar_(pessoas[chave]) : '';
  }).filter(function (m) { if (!m || vistos[m]) return false; vistos[m] = true; return true; }).join(' e ');
}

function enviarPesquisasDoDia_(cfg, colab, linha, l, hoje) {
  const inicio = lerData_(l[C.INICIO]);
  if (!inicio) return;
  const setor = normalizarSetor_(l[C.SETOR]);
  PESQUISAS.forEach(function (p) {
    if (String(l[p.col]).trim()) return;
    if (hoje < calcularPrazo_(inicio, p.dia)) return;

    const enviados = [];
    const avaliador = avaliadorDaEtapa_(l, setor, p.dia);
    const pn = pessoaNovaSlack_(l, cfg);
    const nome1 = primeiroNome_(l[C.NOME]);
    if (pn.id) {
      const r = dmPesquisa_(cfg, pn.id, l, p.etapa, 'novato', pn.compartilhado);
      if (r && r.ok) {
        enviados.push(pn.compartilhado ? 'pessoa nova (pelo usuário compartilhado)' : rotuloPapel_('novato'));
        if (pn.compartilhado) {
          const pend = [p.etapa, r.channel, r.ts, Date.now()].join('|');
          colab.getRange(linha, C.PDM + 1).setNumberFormat('@').setValue(pend);
          l[C.PDM] = pend;
        }
      }
    }
    if (ehIdSlack_(avaliador.id)) {
      const r2 = dmPesquisa_(cfg, avaliador.id, l, p.etapa, avaliador.papel, false);
      if (r2 && r2.ok) enviados.push(rotuloPapel_(avaliador.papel));
    }

    let nota = ':bar_chart: *Pesquisa ' + rotuloEtapa_(p.etapa) + ' enviada* por mensagem direta';
    nota += enviados.length ? ' para ' + enviados.join(' e ') + '. As respostas aparecerão aqui.' : '.';
    if (pn.compartilhado) {
      const horas = Number(cfg['Horas para expirar pesquisa (usuário compartilhado)']) || 48;
      nota += '\n:lock: ' + mencionar_(l[C.PAD]) + ', avise ' + nome1 + ' para responder no usuário ' + mencionar_(pn.id) +
        ' durante o plantão. Se não houver resposta em ' + horas + ' horas, a pesquisa é apagada e a liderança aplica pessoalmente.';
    }
    if (!pn.id) nota += '\n:warning: ' + nome1 + ' não tem usuário do Slack vinculado — a pesquisa será aplicada pessoalmente.';
    if (!ehIdSlack_(avaliador.id)) nota += '\n:warning: ' + avaliador.rotulo + ' não está cadastrado(a) com usuário do Slack — avaliação não enviada.';
    postar_(cfg, { thread_ts: String(l[C.THREAD]), text: nota });

    colab.getRange(linha, p.col + 1).setValue('Enviada em ' + fmt_(hoje));
    l[p.col] = 'Enviada';
    if (!pn.id) aplicarPessoalmente_(cfg, colab, linha, l, p.etapa, 'sem usuário');
  });
}

/** Quem avalia a pessoa nova em cada etapa. Técnico: semana 1 é com o gestor; D+30 está na manutenção. */
function avaliadorDaEtapa_(l, setor, dia) {
  if (setor === 'Técnico de campo') {
    if (dia < 21) return { id: idSlack_(l[C.GESTOR]), papel: 'gestor', rotulo: 'A pessoa gestora' };
    if (dia < 35) return { id: idSlack_(l[C.PAD2] || l[C.PAD]), papel: 'referência', rotulo: 'A referência da manutenção' };
  }
  return { id: idSlack_(l[C.PAD]), papel: 'referência', rotulo: 'A referência' };
}

function dmPesquisa_(cfg, usuario, l, etapa, papel, compartilhado, introCustom) {
  return postar_(cfg, { channel: usuario, text: 'Pesquisa ' + rotuloEtapa_(etapa) + ' — ' + primeiroNome_(l[C.NOME]),
    blocks: blocosPesquisa_(cfg, l, etapa, papel, compartilhado, introCustom) });
}

function blocosPesquisa_(cfg, l, etapa, papel, compartilhado, introCustom) {
  const grupo = grupoPesquisa_(papel, etapa);
  const primeiroNome = primeiroNome_(l[C.NOME]);
  const periodo = etapa === 'D+7' ? 'primeira semana' : 'primeiro mês';
  const artigo = etapa === 'D+7' ? ['sua', 'a'] : ['seu', 'o'];
  const intro = grupo === 'novato' ?
    ':wave: Oi, ' + primeiroNome + '! Você completou ' + artigo[0] + ' *' + periodo + '* com a gente. ' +
      'Queremos saber como está sendo esse começo — são só ' + PERGUNTAS.novato.length + ' cliques.' :
    ':wave: Oi! ' + (papel === 'gestor' ? 'Você é a liderança' : 'Você é a pessoa de referência') + ' de *' +
      primeiroNome + '*, que completou ' + artigo[1] + ' *' + periodo + '* com a gente. Como está indo? São só ' +
      PERGUNTAS.referencia.length + ' cliques.';
  const introFinal = introCustom || intro;
  const blocos = [];
  if (compartilhado) {
    const nomeLimpo = String(l[C.NOME]).replace(/^\s*\[TESTE\]\s*/i, '');
    blocos.push({ type: 'section', text: { type: 'mrkdwn', text: ':pushpin: *Esta pesquisa é para ' + nomeLimpo.toUpperCase() + '.*\n' +
      'Se você não é ' + primeiroNome + ', por favor não responda. As respostas não ficam visíveis aqui e a mensagem é apagada ao final.' } });
  }
  blocos.push({ type: 'section', text: { type: 'mrkdwn', text: introFinal } });
  blocos.push.apply(blocos, blocosPerguntas_(l, etapa, papel, grupo, primeiroNome, compartilhado ? { x: 1 } : {}, {}));
  blocos.push({ type: 'context', elements: [{ type: 'mrkdwn', text: grupo === 'novato' ?
    ':lock: Suas respostas são compartilhadas com sua liderança e com o RH para te ajudar no que for preciso.' :
    'Suas respostas ficam registradas na conversa da integração de ' + primeiroNome + ' em ' +
      canais_(cfg['ID do canal']) + ', para a liderança acompanhar.' }] });
  return blocos;
}

/** Blocos de perguntas com botões. extra: campos a mais no valor dos botões. respondidas: {q: true}. */
function blocosPerguntas_(l, etapa, papel, grupo, primeiroNome, extra, respondidas) {
  const blocos = [];
  PERGUNTAS[grupo].forEach(function (pg) {
    blocos.push({ type: 'section', text: { type: 'mrkdwn', text: '*' + pg.texto.replace('{nome}', primeiroNome) + '*' } });
    if (respondidas[pg.q]) {
      blocos.push({ type: 'context', block_id: 'q:' + pg.q, elements: [{ type: 'mrkdwn', text: ':heavy_check_mark: Já respondida' }] });
      return;
    }
    blocos.push({ type: 'actions', block_id: 'q:' + pg.q, elements: pg.opcoes.map(function (op, i) {
      return { type: 'button', action_id: 'pesquisa_' + pg.q + '_' + i, text: { type: 'plain_text', text: op },
        value: JSON.stringify(Object.assign({ c: l[C.CHAVE], e: etapa, p: papel, q: pg.q, a: op }, extra)) };
    }) });
  });
  return blocos;
}

/** Perguntas da pessoa nova já respondidas (em qualquer canal) para a etapa. */
function respondidasPessoaNova_(l, etapa) {
  const fb = SpreadsheetApp.getActive().getSheetByName(ABAS.FEEDBACK);
  const resp = {};
  if (!fb || fb.getLastRow() < 2) return resp;
  const textos = {};
  PERGUNTAS[grupoPesquisa_('novato', etapa)].forEach(function (pg) { textos[pg.texto.replace('{nome}', primeiroNome_(l[C.NOME]))] = pg.q; });
  fb.getRange(2, 1, fb.getLastRow() - 1, CAB_FEEDBACK.length).getValues().forEach(function (r) {
    if (r[1] === l[C.ID] && r[3] === etapa && String(r[5]).indexOf('pessoa nova') === 0 && textos[r[6]]) resp[textos[r[6]]] = true;
  });
  return resp;
}

/** Posta as perguntas na conversa para a liderança aplicar pessoalmente e cria a tarefa (fica pendente até registrar). */
function aplicarPessoalmente_(cfg, colab, linha, l, etapa, motivo) {
  const nome1 = primeiroNome_(l[C.NOME]);
  const blocos = blocosAplicarPessoalmente_(l, etapa, motivo, respondidasPessoaNova_(l, etapa));
  postar_(cfg, { thread_ts: String(l[C.THREAD]), text: 'Aplicar pessoalmente a pesquisa de ' + nome1, blocks: blocos });

  const abaT = SpreadsheetApp.getActive().getSheetByName(ABAS.TAREFAS);
  const resp = 'Gestor + ' + referenciaAtual_(l).papel;
  const nova = [l[C.ID], l[C.NOME], normalizarSetor_(l[C.SETOR]), 'Pesquisa pessoal',
    'Aplicar pessoalmente a pesquisa ' + rotuloEtapa_(etapa) + ' com ' + nome1 + ' (perguntas na conversa)',
    resp, quem_(resp, pessoasDoColab_(l, cfg)), prazoApos_(hoje_(), 1), false, '', '', novaChave_(), ''];
  const ini = abaT.getLastRow() + 1;
  abaT.getRange(ini, 1, 1, CAB_TAREFAS.length).setValues([nova]);
  abaT.getRange(ini, T.OK + 1).insertCheckboxes();
  abaT.getRange(ini, T.PRAZO + 1).setNumberFormat('dd/mm/yyyy');
}

function blocosAplicarPessoalmente_(l, etapa, motivo, respondidas) {
  const nome1 = primeiroNome_(l[C.NOME]);
  const porque = motivo === 'expirou' ? 'a pesquisa enviada ao usuário compartilhado expirou sem resposta' : nome1 + ' não tem usuário próprio vinculado no Slack';
  const blocos = [{ type: 'section', text: { type: 'mrkdwn', text:
    ':memo: *Pesquisa ' + rotuloEtapa_(etapa) + ' de ' + nome1 + ' — aplicar pessoalmente*\n' +
    'Motivo: ' + porque + '.\n' + mencionar_(l[C.GESTOR]) + ' (com apoio de ' + mencionar_(referenciaAtual_(l).valor) + '): converse com ' + nome1 +
    ' num momento reservado, faça as perguntas abaixo e registre as respostas dela(e).' } }];
  blocos.push.apply(blocos, blocosPerguntas_(l, etapa, 'novato', grupoPesquisa_('novato', etapa), nome1, { m: 'pessoal' }, respondidas));
  return blocos;
}

/** Apaga a pesquisa do usuário compartilhado se passou do prazo e cria a tarefa de aplicar pessoalmente. */
function verificarExpiracao_(cfg, colab, linha, l, forcarApagar) {
  const pend = String(l[C.PDM] || '');
  if (!pend) return;
  const partes = pend.split('|');
  const horas = Number(cfg['Horas para expirar pesquisa (usuário compartilhado)']) || 48;
  const venceu = Date.now() - Number(partes[3]) >= horas * 3600000;
  if (!venceu && !forcarApagar) return;
  slack_(cfg, 'chat.delete', { channel: partes[1], ts: partes[2] });
  colab.getRange(linha, C.PDM + 1).setValue('');
  l[C.PDM] = '';
  if (!forcarApagar) aplicarPessoalmente_(cfg, colab, linha, l, partes[0], 'expirou');
}

// =============================================================
// 4) RESUMO SEMANAL
// =============================================================

function enviarResumoSemanal() {
  try { enviarResumoSemanalCorpo_(); } finally { descarregarLog_(); }
}

function enviarResumoSemanalCorpo_() {
  const cfg = lerConfig_();
  const ss = SpreadsheetApp.getActive();
  const hoje = hoje_();
  const tarefas = lerTarefas_(ss.getSheetByName(ABAS.TAREFAS));
  const todos = lerColabs_(ss.getSheetByName(ABAS.COLAB)).filter(function (c) {
    return !emTeste_() || ehRegistroTeste_(c.v[C.NOME]);
  });
  const ativos = todos.filter(function (c) { return ativo_(c.v[C.STATUS]); });
  const saindo = todos.filter(function (c) { return c.v[C.STATUS] === 'Encerrando'; });
  if (!ativos.length && !saindo.length) return; // nada em andamento: não publica nada

  const blocos = [{ type: 'header', text: { type: 'plain_text', text: '📋 Resumo semanal das integrações — ' + fmt_(hoje) } }];
  ativos.slice(0, 40).forEach(function (c) {
    const l = c.v;
    const inicio = lerData_(l[C.INICIO]);
    const setor = normalizarSetor_(l[C.SETOR]) || l[C.SETOR];
    const minhas = tarefas.filter(function (t) { return t.v[T.ID] === l[C.ID]; }).map(function (t) { return t.v; });
    const feitas = minhas.filter(function (t) { return t[T.OK] === true; }).length;
    const pct = minhas.length ? Math.round(100 * feitas / minhas.length) : 0;
    const atrasadas = minhas.filter(function (t) { return pendente_(t) && zerarHora_(t[T.PRAZO]) < hoje; }).length;
    const proxima = minhas.filter(function (t) { return pendente_(t) && zerarHora_(t[T.PRAZO]) >= hoje; })
      .sort(function (a, b) { return a[T.PRAZO] - b[T.PRAZO]; })[0];
    const fimExp = fimFase_(l);
    const fase2 = l[C.STATUS] === '2ª fase';
    const dia = diasEntre_(inicio, hoje) + 1;
    const faltam = diasEntre_(hoje, fimExp);

    let txt = '*' + l[C.NOME] + '* — ' + setor + (temPlantao_(l) ? ' · plantão ' + l[C.PLANTAO] : '') + '\n';
    txt += (dia >= 1 ? (fase2 ? '2ª fase · ' : '1ª fase · ') + 'Dia *' + dia + '* de ' + (fase2 ? 90 : DIAS_EXPERIENCIA) : 'Começa em *' + fmt_(inicio) + '*') +
      '  ·  ' + barra_(pct) + ' ' + pct + '% concluído' +
      (atrasadas ? '  ·  :red_circle: *' + atrasadas + ' atrasada(s)*' : '  ·  :large_green_circle: em dia') + '\n';
    if (setor === 'Técnico de campo' && dia >= 1) txt += ':wrench: ' + faseTecnico_(dia) + '\n';
    if (proxima) txt += ':round_pushpin: Próximo: ' + proxima[T.TAREFA] + ' (' + fmt_(proxima[T.PRAZO]) + ')\n';
    txt += ':hourglass_flowing_sand: Fim da experiência: *' + fmt_(fimExp) + '*' +
      (faltam >= 0 ? ' (faltam ' + faltam + ' dias)' : ' (*prazo vencido*)') +
      (faltam >= 0 && faltam <= 7 ? '  :warning: *decisão próxima*' : '') + '\n';
    if (String(l[C.ESCALA] || '').trim()) txt += ':calendar: Escala: ' + l[C.ESCALA] + '\n';
    if (fase2 && pontosCombinados_(l)) txt += ':handshake: ' + pontosCombinados_(l) + '\n';
    txt += 'Gestor(a): ' + mencionar_(l[C.GESTOR]);
    blocos.push({ type: 'section', text: { type: 'mrkdwn', text: txt } });
    blocos.push({ type: 'divider' });
  });
  saindo.slice(0, 3).forEach(function (c) {
    const minhas = tarefas.filter(function (t) { return t.v[T.ID] === c.v[C.ID] && t.v[T.ETAPA] === 'Saída'; }).map(function (t) { return t.v; });
    const pend = minhas.filter(pendente_).length;
    blocos.push({ type: 'section', text: { type: 'mrkdwn', text: ':no_entry: *' + c.v[C.NOME] + '* — encerrado em ' +
      (c.v[C.ENC_EM] instanceof Date ? fmt_(c.v[C.ENC_EM]) : '-') + '  ·  checklist de saída: *' + pend + ' pendente(s)*' } });
  });
  // Indicador do mês (sem motivos individuais — só contagem)
  const mes = todos.filter(function (c) {
    const d = c.v[C.ENC_EM];
    return d instanceof Date && d.getMonth() === hoje.getMonth() && d.getFullYear() === hoje.getFullYear();
  });
  if (mes.length) {
    const porMotivo = agrupar_(mes, function (c) { return c.v[C.ENC_MOTIVO]; });
    blocos.push({ type: 'context', elements: [{ type: 'mrkdwn', text: ':bar_chart: *Encerramentos no mês:* ' + mes.length + ' — ' +
      Object.keys(porMotivo).map(function (m) { return m + ': ' + porMotivo[m].length; }).join(' · ') }] });
  }
  postar_(cfg, { text: 'Resumo semanal das integrações', blocks: blocos.slice(0, 50) });
  postarDiretoria_(cfg, { text: 'Resumo semanal das integrações', blocks: blocos.slice(0, 50) });
}

function faseTecnico_(dia) {
  const semana = Math.min(6, Math.floor((dia - 1) / 7) + 1);
  const fase = semana === 1 ? 'interno' : semana <= 3 ? 'equipe de instalação' : semana <= 5 ? 'equipe de manutenção' : 'alinhamento e definição do segmento';
  return 'Semana ' + semana + ' de 6 — ' + fase;
}

function barra_(pct) {
  const n = Math.round(pct / 10);
  return '▓'.repeat(n) + '░'.repeat(10 - n);
}

// =============================================================
// 5) CLIQUES NO SLACK (web app)
// =============================================================

function doPost(e) {
  const resposta = ContentService.createTextOutput('');
  // Eventos do Slack chegam em JSON (verificação da URL e abertura da aba Início)
  if (e && e.postData && /json/i.test(String(e.postData.type || ''))) return receberEvento_(e);
  let payload;
  try { payload = JSON.parse(e.parameter.payload); } catch (err) { return resposta; }
  const cfg = lerConfig_(true);
  if (String(cfg['ID do app'] || '').trim() && payload.api_app_id !== String(cfg['ID do app']).trim()) return resposta;
  if (payload.type !== 'block_actions' || !payload.actions || !payload.actions.length) return resposta;
  if (['bv_data', 'bv_hora'].indexOf(payload.actions[0].action_id) !== -1) return resposta;
  if (String(payload.actions[0].action_id).indexOf('link_') === 0) return resposta; // botões que só abrem um link
  LOG_.quem = payload.user ? (payload.user.name || payload.user.username || payload.user.id) : '';
  LOG_.id = payload.user ? payload.user.id : '';
  LOG_.onde = payload.view ? 'aba Início' :
    payload.channel && [String(cfg['ID do canal'] || '').trim(), canalDeslig_(cfg)].indexOf(String(payload.channel.id)) === -1 ? 'mensagem direta' : 'canal';
  LOG_.pessoa = ''; LOG_.detalhe = ''; LOG_.resultado = '';
  if (['inicio_atualizar', 'inicio_pessoa'].indexOf(payload.actions[0].action_id) !== -1) {
    cliqueInicioRapido_(cfg, payload, payload.actions[0]);
    return resposta;
  }

  const trava = LockService.getScriptLock();
  try { trava.waitLock(20000); } catch (err) {
    console.error('Clique "' + payload.actions[0].action_id + '": sistema ocupado (' + err + ')');
    registrarErro_('Clique ' + payload.actions[0].action_id, 'Sistema ocupado: ' + err);
    avisoClique_(cfg, payload, ':hourglass: O sistema estava ocupado processando outra tarefa. Clique de novo em alguns segundos.');
    log_('Clique', rotuloAcao_(payload.actions[0]), '', 'Sistema ocupado');
    descarregarLog_(true);
    return resposta;
  }
  let resultado = 'OK';
  try {
    const acao = payload.actions[0];
    if (String(acao.action_id).indexOf('inicio_') === 0) cliqueInicio_(cfg, payload, acao);
    else if (acao.action_id === 'concluir') cliqueConcluir_(cfg, payload, acao);
    else if (String(acao.action_id).indexOf('des_pesq_') === 0) cliquePesqSaida_(cfg, payload, acao);
    else if (String(acao.action_id).indexOf('nr_') === 0) cliqueNR_(cfg, payload, acao);
    else if (String(acao.action_id).indexOf('saida_resp_') === 0) cliqueRespSaida_(cfg, payload, acao);
    else if (acao.action_id === 'vincular_novato') cliqueVincularNovato_(cfg, payload, acao);
    else if (String(acao.action_id).indexOf('pesquisa_') === 0) cliquePesquisa_(cfg, payload, acao);
    else if (acao.action_id === 'encerrar_abrir') cliqueEncerrarAbrir_(cfg, payload, acao);
    else if (String(acao.action_id).indexOf('encerrar_motivo') === 0) cliqueEncerrarMotivo_(cfg, payload, acao);
    else if (acao.action_id === 'encerrar_cancelar') responder_(payload, { delete_original: true });
    else if (acao.action_id === 'encerrar_desfazer') cliqueDesfazer_(cfg, payload, acao);
    else if (String(acao.action_id).indexOf('escala_') === 0) cliqueEscala_(cfg, payload, acao);
    else if (acao.action_id === 'fase_aprovar' || acao.action_id === 'fase_efetivar') cliqueDecisao_(cfg, payload, acao);
    else if (acao.action_id === 'fase_conversou' || acao.action_id === 'fase_depois') cliqueConversou_(cfg, payload, acao);
    else if (acao.action_id === 'fase_parabens') cliqueParabens_(cfg, payload, acao);
    else if (/^foco_(pick_\d+|so|reset)$/.test(acao.action_id)) cliqueFoco_(cfg, payload, acao);
    else if (acao.action_id === 'bv_agora' || acao.action_id === 'bv_agendar') cliqueBoasVindas_(cfg, payload, acao);
    // bv_data e bv_hora só guardam a escolha na mensagem: nada a fazer
  } catch (err) {
    resultado = 'Erro: ' + String(err && err.message ? err.message : err).slice(0, 150);
    console.error('Clique "' + payload.actions[0].action_id + '" falhou: ' + (err && err.stack ? err.stack : err));
    registrarErro_('Clique ' + payload.actions[0].action_id, err && err.stack ? err.stack : err);
    avisoClique_(cfg, payload, ':warning: Não consegui concluir esta ação (' + String(err && err.message ? err.message : err).slice(0, 150) +
      '). Tente de novo; se continuar, avise o responsável pelo sistema.');
    if (payload.view) {
      try { publicarInicio_(cfg, payload.user.id, ':warning: Não consegui concluir esta ação. Tente de novo; se continuar, avise o responsável pelo sistema.'); }
      catch (e2) { console.error(e2); }
    }
  } finally {
    log_('Clique', rotuloAcao_(payload.actions[0]), LOG_.detalhe, LOG_.resultado || resultado);
    descarregarLog_();
    trava.releaseLock();
  }
  return resposta;
}

/** Nome legível de cada botão, para o log. */
function rotuloAcao_(acao) {
  const id = String(acao.action_id || '');
  const mapa = {
    concluir: 'Concluir tarefa', vincular_novato: 'Vincular Slack da pessoa nova', encerrar_abrir: 'Abrir encerramento',
    encerrar_cancelar: 'Cancelar encerramento', encerrar_desfazer: 'Desfazer encerramento',
    escala_12x36: 'Decisão de escala: seguir para 12x36', escala_mais1: 'Decisão de escala: mais 1 semana',
    fase_aprovar: 'Decisão: aprovar 1ª fase', fase_efetivar: 'Decisão: efetivar', fase_conversou: 'Confirmar conversa presencial',
    fase_depois: 'Conversa presencial: depois', fase_parabens: 'Enviar parabéns', bv_agora: 'Boas-vindas: enviar agora',
    bv_agendar: 'Boas-vindas: agendar', inicio_concluir: 'Concluir tarefa (aba Início)',
    inicio_lembrar: 'Lembrar responsável (aba Início)', inicio_atualizar: 'Atualizar aba Início',
    inicio_resumo: 'Enviar resumo semanal (aba Início)', inicio_pesquisa: 'Reenviar pesquisa (aba Início)',
  };
  if (mapa[id]) return mapa[id] + (LOG_.onde === 'mensagem direta' ? ' (mensagem direta)' : '');
  if (id.indexOf('encerrar_motivo') === 0) return 'Encerrar integração';
  if (id.indexOf('pesquisa_') === 0) return 'Responder pesquisa';
  if (id.indexOf('foco_') === 0) return 'Escolher foco da 2ª fase';
  if (id.indexOf('des_pesq_') === 0) return 'Decisão da pesquisa de saída';
  if (id.indexOf('nr_') === 0) return 'NR após a efetivação';
  if (id.indexOf('saida_resp_') === 0) return 'Responder pesquisa de saída';
  return id;
}

function cliqueConcluir_(cfg, payload, acao) {
  const ss = SpreadsheetApp.getActive();
  const aba = ss.getSheetByName(ABAS.TAREFAS);
  const linhaT = buscarLinha_(aba, T.CHAVE, acao.value);
  if (!linhaT) return;
  const t = { linha: linhaT, v: aba.getRange(linhaT, 1, 1, CAB_TAREFAS.length).getValues()[0] };
  LOG_.pessoa = String(t.v[T.NOME]); LOG_.detalhe = String(t.v[T.TAREFA]);
  if (t.v[T.SIT] === 'Cancelada') {
    LOG_.resultado = 'Recusado: tarefa cancelada';
    slack_(cfg, 'chat.postEphemeral', { channel: payload.channel.id, user: payload.user.id,
      thread_ts: payload.message.thread_ts || payload.message.ts,
      text: ':no_entry_sign: Esta tarefa foi cancelada (integração ou desligamento encerrado).' });
    return;
  }
  if (t.v[T.OK] !== true) {
    const colabRow = registroPorId_(t.v[T.ID]);
    if (colabRow) {
      const aut = autorizados_(t.v[T.RESP], colabRow.v, cfg);
      // Só bloqueia se houver ao menos um responsável com ID do Slack (evita tarefa "sem dono")
      if (aut.responsaveis.length && aut.todos.indexOf(payload.user.id) === -1) {
        LOG_.resultado = 'Recusado: não é responsável';
        slack_(cfg, 'chat.postEphemeral', { channel: payload.channel.id, user: payload.user.id,
          thread_ts: payload.message.thread_ts || payload.message.ts,
          text: ':no_entry: Esta tarefa é de ' + quem_(t.v[T.RESP], pessoasDoColab_(colabRow.v, cfg)) +
            '. Só a pessoa responsável (ou quem está autorizado na Config) pode concluí-la.' });
        return;
      }
    }
  }
  let quem = payload.user.id, quando = hoje_();
  const jaFeita = t.v[T.OK] === true;
  if (jaFeita) {
    quem = String(t.v[T.OK_POR] || '').replace(/[<@>]/g, '') || quem;
    quando = t.v[T.OK_EM] instanceof Date ? t.v[T.OK_EM] : quando;
  }
  // 1) Slack primeiro: é o que a pessoa está vendo
  const blocos = (payload.message.blocks || []).map(function (b) {
    if (b.block_id !== 't:' + acao.value) return b;
    return { type: 'section', block_id: b.block_id, text: { type: 'mrkdwn',
      text: ':white_check_mark: ~' + t.v[T.TAREFA] + '~\n_Concluída por <@' + quem + '> em ' + fmt_(quando) + '_' } };
  });
  slack_(cfg, 'chat.update', { channel: payload.channel.id, ts: payload.message.ts, blocks: blocos,
    text: payload.message.text || 'Tarefa concluída' });
  // 2) Depois a planilha; o status geral é recalculado em segundo plano
  if (!jaFeita) {
    aba.getRange(t.linha, T.OK + 1, 1, 3).setValues([[true, quando, '<@' + quem + '>']]);
    aba.getRange(t.linha, T.OK_EM + 1).setNumberFormat('dd/mm/yyyy');
    marcarStatusPendente_();
    // Concluída pela mensagem direta da referência: avisa na conversa da pessoa nova (sem notificar ninguém)
    if (LOG_.onde === 'mensagem direta') {
      const reg = registroPorId_(t.v[T.ID]);
      const thread = reg ? String(reg.v[C.THREAD]).trim() : '';
      if (thread) postar_(cfg, { channel: reg.deslig ? canalDeslig_(cfg) : undefined, thread_ts: thread,
        text: ':white_check_mark: _' + t.v[T.TAREFA] + '_ — concluída por <@' + quem + '> (pela mensagem direta).' });
    }
    depoisDeConcluir_(cfg, t.v);
  } else {
    LOG_.resultado = 'Já estava concluída';
  }
}

function cliqueVincularNovato_(cfg, payload, acao) {
  const chave = String(acao.block_id || '').replace('novato:', '');
  const usuario = acao.selected_user;
  const colab = SpreadsheetApp.getActive().getSheetByName(ABAS.COLAB);
  const c = lerColabs_(colab).filter(function (x) { return mesmaChave_(x.v[C.CHAVE], chave); })[0];
  if (!c || !usuario) return;
  LOG_.pessoa = String(c.v[C.NOME]); LOG_.detalhe = 'Vinculado a <@' + usuario + '>';
  // Só Diretoria, TI, o(a) gestor(a) da pessoa nova e os "coringas" da Config podem vincular
  const podem = idsSlack_(cfg['Diretoria']).concat(idsSlack_(cfg['TI']), idsSlack_(c.v[C.GESTOR]), idsSlack_(cfg['Podem concluir qualquer tarefa']));
  if (podem.length && podem.indexOf(payload.user.id) === -1) {
    LOG_.resultado = 'Recusado: sem permissão para vincular';
    LOG_.detalhe = 'Tentou vincular <@' + usuario + '>';
    efemera_(cfg, payload, ':no_entry: Só a Diretoria, o TI ou o(a) gestor(a) de ' + primeiroNome_(c.v[C.NOME]) +
      ' podem vincular o usuário do Slack. Peça a uma dessas pessoas.');
    return;
  }
  colab.getRange(c.linha, C.NOVATO + 1).setValue(usuario);
  const blocos = (payload.message.blocks || []).map(function (b) {
    if (b.block_id !== acao.block_id) return b;
    return { type: 'context', block_id: b.block_id, elements: [{ type: 'mrkdwn',
      text: ':white_check_mark: Slack de ' + c.v[C.NOME] + ' vinculado: <@' + usuario + '> (por <@' + payload.user.id + '>)' }] };
  });
  slack_(cfg, 'chat.update', { channel: payload.channel.id, ts: payload.message.ts, blocks: blocos, text: 'Slack vinculado' });
  c.v[C.NOVATO] = usuario;
  if (!pessoaNovaSlack_(c.v, cfg).compartilhado) dmBoasVindas_(cfg, usuario, c.v);
}

function dmBoasVindas_(cfg, usuario, l) {
  const inicio = lerData_(l[C.INICIO]);
  let txt = ':wave: *Boas-vindas, ' + primeiroNome_(l[C.NOME]) + '!*\n' +
    'Que bom ter você com a gente. Seu início é em *' + fmt_(inicio) + '*.\n\n' +
    ':bust_in_silhouette: Sua pessoa de referência é ' + mencionar_(l[C.PAD]) + ' — pode chamar sempre que tiver dúvida.\n' +
    ':necktie: Sua liderança direta: ' + mencionar_(l[C.GESTOR]) + '.\n';
  if (cfg['Canal de treinamentos']) txt += ':books: Vídeos e manuais da integração: ' + canais_(cfg['Canal de treinamentos']) + '\n';
  txt += '\nDe vez em quando vou te mandar uma pesquisa rápida aqui, de poucos cliques, para saber como estão as coisas. :slightly_smiling_face:';
  postar_(cfg, { channel: usuario, text: txt });
}

function cliquePesquisa_(cfg, payload, acao) {
  let v; try { v = JSON.parse(acao.value); } catch (err) { return; }
  const ss = SpreadsheetApp.getActive();
  const c = lerColabs_(ss.getSheetByName(ABAS.COLAB)).filter(function (x) { return mesmaChave_(x.v[C.CHAVE], v.c); })[0];
  if (!c) return;
  const l = c.v;
  LOG_.pessoa = String(l[C.NOME]); LOG_.detalhe = 'Pesquisa ' + rotuloEtapa_(v.e) + ' · ' + rotuloPapel_(v.p);
  const pessoal = v.m === 'pessoal';
  const ehNova = v.p === 'novato';
  const nome1 = primeiroNome_(l[C.NOME]);
  if (pessoal && autorizados_('Gestor + Referência + Referência 2 + RH/DP', l, cfg).todos.indexOf(payload.user.id) === -1) {
    efemera_(cfg, payload, ':no_entry: Só o(a) gestor(a), a referência, o RH/DP ou quem está autorizado na Config pode registrar esta pesquisa.');
    return;
  }
  const grupo = grupoPesquisa_(v.p, v.e);
  const pergunta = (PERGUNTAS[grupo].filter(function (p) { return p.q === v.q; })[0] || { texto: v.q }).texto
    .replace('{nome}', nome1);

  // Uma resposta por pergunta: da pessoa nova (por qualquer meio) ou de cada avaliador
  const fb = ss.getSheetByName(ABAS.FEEDBACK);
  const anterior = fb.getLastRow() > 1 ? fb.getRange(2, 1, fb.getLastRow() - 1, CAB_FEEDBACK.length).getValues()
    .filter(function (r) {
      return r[1] === l[C.ID] && r[3] === v.e && r[6] === pergunta &&
        (ehNova ? String(r[5]).indexOf('pessoa nova') === 0 : r[4] === '<@' + payload.user.id + '>');
    })[0] : null;
  const jaRespondeu = !!anterior;

  const marca = jaRespondeu ? (v.x ? ':heavy_check_mark: Já respondida' : ':heavy_check_mark: Já respondida — vale a primeira resposta: *' + anterior[7] + '*') :
    v.x ? ':heavy_check_mark: Resposta registrada' :
    pessoal ? ':heavy_check_mark: Registrado: *' + v.a + '* (por <@' + payload.user.id + '>)' : ':heavy_check_mark: Sua resposta: *' + v.a + '*';
  const blocos = ((payload.message && payload.message.blocks) || []).map(function (b) {
    if (b.block_id !== 'q:' + v.q) return b;
    return { type: 'context', block_id: b.block_id, elements: [{ type: 'mrkdwn', text: marca }] };
  });
  slack_(cfg, 'chat.update', { channel: payload.channel.id, ts: payload.message.ts, blocks: blocos, text: (payload.message && payload.message.text) || 'Pesquisa' });
  if (jaRespondeu) return;

  fb.appendRow([new Date(), l[C.ID], l[C.NOME], v.e, '<@' + payload.user.id + '>' + (pessoal ? ' (aplicada pessoalmente)' : ''),
    rotuloPapel_(v.p) + (v.x ? ' (usuário compartilhado)' : ''), pergunta, v.a]);

  // Pessoa nova terminou?
  if (ehNova) {
    const resp = respondidasPessoaNova_(l, v.e);
    const completa = PERGUNTAS[grupo].every(function (pg) { return resp[pg.q]; });
    if (completa && v.x) {
      slack_(cfg, 'chat.delete', { channel: payload.channel.id, ts: payload.message.ts });
      postar_(cfg, { channel: payload.channel.id, text: ':white_check_mark: Obrigado, ' + nome1 + '! Suas respostas foram registradas.' });
      const col = ss.getSheetByName(ABAS.COLAB);
      col.getRange(c.linha, C.PDM + 1).setValue('');
    }
    if (completa && pessoal) {
      slack_(cfg, 'chat.update', { channel: payload.channel.id, ts: payload.message.ts, text: 'Pesquisa registrada',
        blocks: [{ type: 'section', text: { type: 'mrkdwn', text: ':white_check_mark: *Pesquisa ' + rotuloEtapa_(v.e) + ' de ' + nome1 +
          ' registrada pessoalmente* por <@' + payload.user.id + '>. As respostas estão abaixo nesta conversa.' } }] });
      const abaT = ss.getSheetByName(ABAS.TAREFAS);
      lerTarefas_(abaT).forEach(function (t) {
        if (t.v[T.ID] === l[C.ID] && t.v[T.ETAPA] === 'Pesquisa pessoal' && pendente_(t.v) &&
          String(t.v[T.TAREFA]).indexOf(rotuloEtapa_(v.e)) !== -1) {
          abaT.getRange(t.linha, T.OK + 1, 1, 3).setValues([[true, hoje_(), '<@' + payload.user.id + '>']]);
          abaT.getRange(t.linha, T.OK_EM + 1).setNumberFormat('dd/mm/yyyy');
          marcarStatusPendente_();
        }
      });
    }
  }

  if (v.q === 'melhorar') {
    ss.getSheetByName(ABAS.COLAB).getRange(c.linha, C.PEDIDO + 1).setValue(v.a);
    l[C.PEDIDO] = v.a;
  }
  const alerta = respostaPreocupante_(v.q, v.a);
  if (alerta) log_('Alerta', 'Pesquisa ' + rotuloEtapa_(v.e) + ': ' + pergunta, v.a + ' (' + (v.p === 'novato' ? 'pessoa nova' : rotuloPapel_(v.p)) + ')');
  const autor = pessoal ? nome1 + ' (pessoa nova — aplicada pessoalmente por <@' + payload.user.id + '>)' :
    v.x ? nome1 + ' (pessoa nova, pelo usuário compartilhado)' : '<@' + payload.user.id + '> (' + rotuloPapel_(v.p) + ')';
  let txt = (alerta ? ':rotating_light: ' : ':bar_chart: ') + '*Pesquisa ' + rotuloEtapa_(v.e) + '* — ' + autor + '\n' +
    '_' + pergunta + '_ → *' + v.a + '*';
  if (v.q === 'melhorar' && l[C.STATUS] === '2ª fase') {
    txt += '\n:pushpin: ' + mencionar_(l[C.GESTOR]) + ': ponto de atenção para a 2ª fase — a empresa se compromete com este pedido. ' +
      'Ele será lembrado na conversa de meio de fase.';
  } else if (!alerta) {
    txt += '\ncc ' + mencionar_(l[C.GESTOR]);
  } else if (v.q === 'integracao') {
    const quemF = mencionarFuncoes_(cfg['Alertar: pesquisa final'] || 'Gestor, RH/DP', l, cfg);
    txt += '\n:warning: ' + quemF + ': vale entender o que pode melhorar no processo de integração.';
  } else {
    const tipo = tipoAlerta_(v.q, v.a);
    const quem = mencionarFuncoes_(cfg[tipo] || 'Gestor', l, cfg) || mencionar_(l[C.GESTOR]);
    if (v.q === 'recursos') {
      txt += '\n:warning: ' + quem + ': vale verificar o que está faltando e combinar a entrega com ' + nome1 + '.';
    } else {
      const refAtual = referenciaAtual_(l).valor;
      const respondeuReferencia = v.p !== 'novato' && [idSlack_(l[C.PAD]), idSlack_(l[C.PAD2])].indexOf(payload.user.id) !== -1;
      txt += '\n:warning: ' + quem + ': vale atenção. ' + (respondeuReferencia ?
        ':bulb: Sugestão: converse primeiro com <@' + payload.user.id + '>, que fez esta avaliação, para entender o que observou — depois fale com ' + nome1 + '.' :
        ':bulb: Sugestão: antes de falar com ' + nome1 + ', converse com a pessoa de referência (' + mencionar_(refAtual) + ') para entender o contexto.');
    }
  }
  if (l[C.THREAD]) postar_(cfg, { thread_ts: String(l[C.THREAD]), reply_broadcast: alerta, text: txt });
  if (alerta) postarDiretoria_(cfg, { text: ':rotating_light: *Integração de ' + l[C.NOME] + '*\n' + txt });
}

// =============================================================
// 5b) ENCERRAMENTO (desligamento, pedido de demissão, não comparecimento)
// =============================================================

/** Gestor(a) da pessoa, RH/DP e a lista "Podem concluir qualquer tarefa". */
function podeEncerrar_(usuario, l, cfg) {
  return autorizados_('Gestor + RH/DP', l, cfg).todos.indexOf(usuario) !== -1;
}

function colabPorChave_(chave) {
  const aba = SpreadsheetApp.getActive().getSheetByName(ABAS.COLAB);
  const c = lerColabs_(aba).filter(function (x) { return mesmaChave_(x.v[C.CHAVE], chave); })[0];
  if (c) LOG_.pessoa = String(c.v[C.NOME]);
  return c;
}

function efemera_(cfg, payload, texto, blocos) {
  const corpo = { channel: payload.channel.id, user: payload.user.id, text: texto };
  if (blocos) corpo.blocks = blocos;
  const ts = payload.message && (payload.message.thread_ts || payload.message.ts);
  if (ts) corpo.thread_ts = ts;
  const r = slack_(cfg, 'chat.postEphemeral', corpo);
  if (r && !r.ok) {
    console.error('Mensagem só para quem clicou foi recusada: ' + r.error + ' ' + JSON.stringify(r.response_metadata || {}));
    if (corpo.blocks) { delete corpo.blocks; return slack_(cfg, 'chat.postEphemeral', corpo); }
  }
  return r;
}

/** Anota problemas na aba "Registro de erros" (data, origem, detalhe). Nunca interrompe o fluxo. */
function registrarErro_(origem, detalhe) {
  try {
    const ss = SpreadsheetApp.getActive();
    let aba = ss.getSheetByName('Registro de erros');
    if (!aba) {
      aba = ss.insertSheet('Registro de erros');
      aba.getRange(1, 1, 1, 3).setValues([['Data', 'Origem', 'Detalhe']]);
      formatarCabecalho_(aba, 3);
    }
    aba.appendRow([new Date(), origem, String(detalhe).slice(0, 1000)]);
  } catch (e) { console.error(e); }
  log_('Erro', origem, String(detalhe).slice(0, 500), 'Erro');
}

/** Aviso a quem clicou quando algo dá errado (pela resposta do clique, sem depender de canal). */
function avisoClique_(cfg, payload, texto) {
  try {
    if (payload.response_url) {
      UrlFetchApp.fetch(payload.response_url, { method: 'post', contentType: 'application/json',
        payload: JSON.stringify({ response_type: 'ephemeral', replace_original: false, text: texto }), muteHttpExceptions: true });
    } else if (payload.channel) {
      efemera_(cfg, payload, texto);
    }
  } catch (e) { console.error(e); }
}

/** Responde a um clique em mensagem efêmera (só quem clicou vê). */
function responder_(payload, corpo) {
  if (!payload.response_url) return;
  UrlFetchApp.fetch(payload.response_url, { method: 'post', contentType: 'application/json',
    payload: JSON.stringify(corpo), muteHttpExceptions: true });
}

function cliqueEncerrarAbrir_(cfg, payload, acao) {
  const c = colabPorChave_(acao.value);
  if (!c) return;
  if (!ativo_(c.v[C.STATUS])) { efemera_(cfg, payload, 'Esta integração não está mais em andamento.'); return; }
  if (!podeDesligar_(payload.user.id, cfg)) {
    efemera_(cfg, payload, ':no_entry: Só a Diretoria e o RH/DP podem encerrar uma integração.');
    return;
  }
  efemera_(cfg, payload, 'Encerrar integração', blocosMotivos_(c.v, hoje_() >= lerData_(c.v[C.INICIO])));
}

function blocosMotivos_(l, iniciou) {
  const opcoes = (iniciou ? ['empresa', 'pedido'] : ['nao_compareceu', 'pedido']).map(function (m) {
    return { type: 'button', action_id: 'encerrar_motivo_' + m, value: JSON.stringify({ c: l[C.CHAVE], m: m }),
      text: { type: 'plain_text', text: MOTIVOS[m].slice(0, 75) }, style: 'danger',
      confirm: confirmacao_('Encerrar a integração?', '*' + l[C.NOME] + '* — ' + MOTIVOS[m] + '.\n' +
        'Lembretes e pesquisas param e as tarefas pendentes são canceladas. ' + (iniciou ? 'O desligamento é aberto no canal privado do RH/DP. ' : 'O checklist de saída é criado. ') +
        'O motivo fica registrado só na planilha.', 'Sim, encerrar') };
  });
  opcoes.push({ type: 'button', action_id: 'encerrar_cancelar', value: 'x', text: { type: 'plain_text', text: 'Cancelar' } });
  return [
    { type: 'section', text: { type: 'mrkdwn', text: ':no_entry: *Encerrar a integração de ' + l[C.NOME] + '*\nQual o motivo? _(só você vê esta mensagem)_' } },
    { type: 'actions', elements: opcoes },
  ];
}

function cliqueEncerrarMotivo_(cfg, payload, acao) {
  let v; try { v = JSON.parse(acao.value); } catch (err) { return; }
  const ss = SpreadsheetApp.getActive();
  const colab = ss.getSheetByName(ABAS.COLAB);
  const c = colabPorChave_(v.c);
  if (!c || !MOTIVOS[v.m]) return;
  if (!podeDesligar_(payload.user.id, cfg)) { responder_(payload, { replace_original: true, text: ':no_entry: Só a Diretoria e o RH/DP podem encerrar uma integração.' }); return; }
  if (!ativo_(c.v[C.STATUS])) { responder_(payload, { replace_original: true, text: 'Esta integração já foi encerrada.' }); return; }

  const l = c.v, hoje = hoje_();
  colab.getRange(c.linha, C.ANT + 1).setValue(l[C.STATUS]);
  l[C.STATUS] = 'Encerrando'; l[C.ENC_EM] = hoje; l[C.ENC_MOTIVO] = MOTIVOS[v.m]; l[C.ENC_POR] = '<@' + payload.user.id + '>';
  colab.getRange(c.linha, C.STATUS + 1).setValue('Encerrando');
  colab.getRange(c.linha, C.ENC_EM + 1, 1, 3).setValues([[hoje, MOTIVOS[v.m], '<@' + payload.user.id + '>']]);
  colab.getRange(c.linha, C.ENC_EM + 1).setNumberFormat('dd/mm/yyyy');

  verificarExpiracao_(cfg, colab, c.linha, l, true); // apaga pesquisa pendente no usuário compartilhado

  // Cancela o que estava pendente
  const abaT = ss.getSheetByName(ABAS.TAREFAS);
  lerTarefas_(abaT).forEach(function (t) {
    if (t.v[T.ID] === l[C.ID] && pendente_(t.v)) abaT.getRange(t.linha, T.SIT + 1).setValue('Cancelada');
  });
  aposentarListaRef_(cfg, colab, c.linha, l, hoje, ':no_entry_sign: _A integração de ' + primeiroNome_(l[C.NOME]) +
    ' foi encerrada em ' + fmt_(hoje) + '. As tarefas pendentes foram canceladas._');
  LOG_.detalhe = 'Motivo: ' + MOTIVOS[v.m];
  log_('Decisão', 'Integração encerrada', MOTIVOS[v.m] + ' · por <@' + payload.user.id + '>');

  // Depois do início: abre o desligamento (trilho de 10 dias, canal privado)
  let deslig = null;
  if (v.m !== 'nao_compareceu' && canalDeslig_(cfg)) deslig = desligamentoDaIntegracao_(cfg, l, v.m, payload.user.id);
  // Antes do início (ou sem canal de desligamento): checklist de saída simples
  const setor = normalizarSetor_(l[C.SETOR]);
  const fase = v.m === 'nao_compareceu' ? 'Antes do início' : 'Após início';
  const p = pessoasDoColab_(l, cfg);
  const novas = deslig ? [] : lerModeloSaida_()
    .filter(function (m) { return (m.setor === 'Todos' || normalizarSetor_(m.setor) === setor) && (m.quando === 'Sempre' || m.quando === fase); })
    .map(function (m) {
      return [l[C.ID], l[C.NOME], setor, 'Saída', m.tarefa, m.resp, quem_(m.resp, p), prazoApos_(hoje, Number(m.dia) || 0), false, '', '', novaChave_(), ''];
    })
    .sort(function (a, b) { return a[T.PRAZO] - b[T.PRAZO]; });
  if (novas.length) {
    const ini = abaT.getLastRow() + 1;
    abaT.getRange(ini, 1, novas.length, CAB_TAREFAS.length).setValues(novas);
    abaT.getRange(ini, T.OK + 1, novas.length, 1).insertCheckboxes();
    abaT.getRange(ini, T.PRAZO + 1, novas.length, 1).setNumberFormat('dd/mm/yyyy');
  }

  responder_(payload, { replace_original: true, text: ':white_check_mark: Integração de *' + l[C.NOME] + '* encerrada (' + MOTIVOS[v.m] + ').' });
  atualizarPrincipal_(cfg, l, 'encerrado');
  const aviso = ':no_entry: *Integração de ' + l[C.NOME] + ' encerrada* em ' + fmt_(hoje) + ' por <@' + payload.user.id + '>. ' +
    'Lembretes e pesquisas foram interrompidos.' + (deslig ? ' A saída segue com o RH/DP.' : '');
  postar_(cfg, { thread_ts: String(l[C.THREAD]), reply_broadcast: true, text: aviso });
  notificarDiretoria_(cfg, ':clipboard: *Registro formal:* integração de ' + l[C.NOME] + ' encerrada em ' + fmt_(hoje) +
    ' por <@' + payload.user.id + '> — motivo: ' + MOTIVOS[v.m] + '.');
  if (novas.length) {
    postarLista_(cfg, colab, c.linha, l, ':outbox_tray: *Checklist de saída* — clique em *Concluir* quando fizer:',
      novas, hoje, false, 'Checklist de saída — ' + l[C.NOME]);
  } else {
    aposentarLista_(cfg, colab, c.linha, l, hoje);
  }
}

function cliqueDesfazer_(cfg, payload, acao) {
  const ss = SpreadsheetApp.getActive();
  const colab = ss.getSheetByName(ABAS.COLAB);
  const c = colabPorChave_(acao.value);
  if (!c || ativo_(c.v[C.STATUS])) return;
  const l = c.v;
  if (!podeDesligar_(payload.user.id, cfg)) {
    efemera_(cfg, payload, ':no_entry: Só a Diretoria e o RH/DP podem desfazer o encerramento.');
    return;
  }
  if (!(l[C.ENC_EM] instanceof Date) || zerarHora_(l[C.ENC_EM]).getTime() !== hoje_().getTime()) {
    efemera_(cfg, payload, ':hourglass: O encerramento só pode ser desfeito no mesmo dia. Para retomar, faça um novo cadastro pelo formulário.');
    return;
  }
  aposentarLista_(cfg, colab, c.linha, l, hoje_());
  cancelarDesligDaIntegracao_(cfg, l, payload.user.id);
  const abaT = ss.getSheetByName(ABAS.TAREFAS);
  const tarefas = lerTarefas_(abaT).filter(function (t) { return t.v[T.ID] === l[C.ID]; });
  tarefas.filter(function (t) { return t.v[T.SIT] === 'Cancelada'; }).forEach(function (t) { abaT.getRange(t.linha, T.SIT + 1).setValue(''); });
  tarefas.filter(function (t) { return t.v[T.ETAPA] === 'Saída'; }).map(function (t) { return t.linha; })
    .sort(function (a, b) { return b - a; }).forEach(function (linha) { abaT.deleteRow(linha); });

  const anterior = ativo_(String(l[C.ANT])) ? String(l[C.ANT]) : 'Em andamento';
  colab.getRange(c.linha, C.STATUS + 1).setValue(anterior);
  colab.getRange(c.linha, C.ENC_EM + 1, 1, 3).setValues([['', '', '']]);
  l[C.STATUS] = anterior; l[C.ENC_EM] = '';
  atualizarPrincipal_(cfg, l, 'ativo');
  postar_(cfg, { thread_ts: String(l[C.THREAD]), reply_broadcast: true,
    text: ':leftwards_arrow_with_hook: Encerramento de *' + l[C.NOME] + '* desfeito por <@' + payload.user.id + '>. A integração segue normalmente; o checklist de saída foi removido.' });
}

function cliqueEscala_(cfg, payload, acao) {
  let v; try { v = JSON.parse(acao.value); } catch (err) { return; }
  const ss = SpreadsheetApp.getActive();
  const abaT = ss.getSheetByName(ABAS.TAREFAS);
  const t = lerTarefas_(abaT).filter(function (x) { return mesmaChave_(x.v[T.CHAVE], v.k); })[0];
  if (!t) return;
  const colab = ss.getSheetByName(ABAS.COLAB);
  const c = lerColabs_(colab).filter(function (x) { return x.v[C.ID] === t.v[T.ID]; })[0];
  if (!c) return;
  const l = c.v, nome1 = primeiroNome_(l[C.NOME]), hoje = hoje_();
  if (!podeEncerrar_(payload.user.id, l, cfg)) {
    efemera_(cfg, payload, ':no_entry: Só o(a) gestor(a), o RH/DP ou quem está autorizado na Config pode decidir a escala.');
    return;
  }
  if (!pendente_(t.v)) { efemera_(cfg, payload, 'Esta decisão já foi registrada.'); return; }

  abaT.getRange(t.linha, T.OK + 1, 1, 3).setValues([[true, hoje, '<@' + payload.user.id + '>']]);
  abaT.getRange(t.linha, T.OK_EM + 1).setNumberFormat('dd/mm/yyyy');
  marcarStatusPendente_();
  let txt;
  if (v.d === '12x36') {
    colab.getRange(c.linha, C.ESCALA + 1).setValue('12x36 — decidido em ' + fmt_(hoje) + ' por <@' + payload.user.id + '>');
    txt = ':calendar: *Escala de ' + nome1 + ':* segue para *12x36*, o horário padrão do setor (decidido por <@' + payload.user.id + '> em ' + fmt_(hoje) + ').';
  } else {
    const prox = prazoApos_(hoje, 7);
    colab.getRange(c.linha, C.ESCALA + 1).setValue('Mais 1 semana em horário comercial — decidido em ' + fmt_(hoje));
    const resp = 'Gestor';
    const nova = [l[C.ID], l[C.NOME], t.v[T.SETOR], 'Decisão de escala (final)',
      'Fim da 2ª semana em horário comercial: confirmar a ida para 12x36', resp, quem_(resp, pessoasDoColab_(l, cfg)),
      prox, false, '', '', novaChave_(), ''];
    const ini = abaT.getLastRow() + 1;
    abaT.getRange(ini, 1, 1, CAB_TAREFAS.length).setValues([nova]);
    abaT.getRange(ini, T.OK + 1).insertCheckboxes();
    abaT.getRange(ini, T.PRAZO + 1).setNumberFormat('dd/mm/yyyy');
    txt = ':hourglass_flowing_sand: *' + nome1 + ' fica mais 1 semana em horário comercial* (decidido por <@' + payload.user.id + '>). ' +
      'Nova decisão em ' + fmt_(prox) + '.';
  }
  const blocos = ((payload.message && payload.message.blocks) || []).filter(function (b) { return b.block_id !== 'esc:' + v.k; })
    .map(function (b) {
      if (b.block_id !== 't:' + v.k) return b;
      return { type: 'section', block_id: b.block_id, text: { type: 'mrkdwn', text: ':white_check_mark: ~' + t.v[T.TAREFA] + '~\n_' +
        (v.d === '12x36' ? 'Decisão: seguir para 12x36' : 'Decisão: mais 1 semana em horário comercial') + ' — <@' + payload.user.id + '> em ' + fmt_(hoje) + '_' } };
    });
  if (payload.message) slack_(cfg, 'chat.update', { channel: payload.channel.id, ts: payload.message.ts, blocks: blocos, text: payload.message.text || 'Decisão de escala' });
  postar_(cfg, { thread_ts: String(l[C.THREAD]), text: txt });
}

function lerModeloSaida_() {
  const aba = SpreadsheetApp.getActive().getSheetByName(ABAS.SAIDA);
  if (!aba || aba.getLastRow() < 2) return [];
  return aba.getRange(2, 1, aba.getLastRow() - 1, 5).getValues()
    .filter(function (r) { return String(r[2]).trim(); })
    .map(function (r) { return { setor: String(r[0]).trim(), quando: String(r[1]).trim(), tarefa: r[2], resp: String(r[3]).trim(), dia: r[4] }; });
}

// =============================================================
// 5c) FIM DA 1ª FASE, 2ª FASE E DECISÕES CONTRATUAIS
// =============================================================

function notificarDiretoria_(cfg, texto) {
  idsSlack_(cfg['Diretoria']).forEach(function (id) { postar_(cfg, { channel: id, text: texto }); });
  postarDiretoria_(cfg, { text: texto });
}

/** Lê tarefa e colaborador a partir da chave da tarefa. */
function contextoTarefa_(chave) {
  const ss = SpreadsheetApp.getActive();
  const abaT = ss.getSheetByName(ABAS.TAREFAS);
  const lt = buscarLinha_(abaT, T.CHAVE, chave);
  if (!lt) return null;
  const tv = abaT.getRange(lt, 1, 1, CAB_TAREFAS.length).getValues()[0];
  if (/^DES-/.test(String(tv[T.ID]))) {
    const reg = registroPorId_(tv[T.ID]);
    if (!reg) return null;
    LOG_.pessoa = String(tv[T.NOME]); if (!LOG_.detalhe) LOG_.detalhe = String(tv[T.TAREFA]);
    return { abaT: abaT, t: { linha: lt, v: tv }, abaC: null, c: reg, deslig: true };
  }
  const abaC = ss.getSheetByName(ABAS.COLAB);
  const lc = buscarLinha_(abaC, C.ID, tv[T.ID]);
  if (!lc) return null;
  LOG_.pessoa = String(tv[T.NOME]); if (!LOG_.detalhe) LOG_.detalhe = String(tv[T.TAREFA]);
  return { abaT: abaT, t: { linha: lt, v: tv }, abaC: abaC, c: { linha: lc, v: abaC.getRange(lc, 1, 1, CAB_COLAB.length).getValues()[0] } };
}

function concluirTarefa_(abaT, linha, usuario) {
  abaT.getRange(linha, T.OK + 1, 1, 3).setValues([[true, hoje_(), '<@' + usuario + '>']]);
  abaT.getRange(linha, T.OK_EM + 1).setNumberFormat('dd/mm/yyyy');
}

function novaTarefa_(abaT, l, cfg, etapa, texto, resp, prazo) {
  const linha = [l[C.ID], l[C.NOME], normalizarSetor_(l[C.SETOR]), etapa, texto, resp, quem_(resp, pessoasDoColab_(l, cfg)),
    prazo, false, '', '', novaChave_(), ''];
  const ini = abaT.getLastRow() + 1;
  abaT.getRange(ini, 1, 1, CAB_TAREFAS.length).setValues([linha]);
  abaT.getRange(ini, T.OK + 1).insertCheckboxes();
  abaT.getRange(ini, T.PRAZO + 1).setNumberFormat('dd/mm/yyyy');
  return linha;
}

/** Clique em Aprovar / Efetivar: pergunta (só para quem clicou) se já houve a conversa presencial. */
function cliqueDecisao_(cfg, payload, acao) {
  let v; try { v = JSON.parse(acao.value); } catch (e) { return; }
  const ctx = contextoTarefa_(v.k);
  if (!ctx) return;
  const l = ctx.c.v, nome1 = primeiroNome_(l[C.NOME]);
  if (!podeEncerrar_(payload.user.id, l, cfg)) {
    efemera_(cfg, payload, ':no_entry: Só o(a) gestor(a), o RH/DP ou quem está autorizado na Config pode registrar esta decisão.');
    return;
  }
  if (!pendente_(ctx.t.v)) { efemera_(cfg, payload, 'Esta decisão já foi registrada.'); return; }
  const d = acao.action_id === 'fase_aprovar' ? 'aprovar' : 'efetivar';
  efemera_(cfg, payload, 'Confirmação da conversa', blocosConversou_(v.k, d, nome1));
}

function blocosConversou_(k, d, nome1) {
  return [
    { type: 'section', text: { type: 'mrkdwn', text: ':speech_balloon: *Você já conversou pessoalmente com ' + nome1 + ' sobre o resultado?*\n' +
      'A mensagem de parabéns só é enviada depois dessa conversa. _(só você vê esta mensagem)_' } },
    { type: 'actions', elements: [
      { type: 'button', action_id: 'fase_conversou', style: 'primary', value: JSON.stringify({ k: k, d: d }), text: { type: 'plain_text', text: '✅ Sim, enviar parabéns agora' } },
      { type: 'button', action_id: 'fase_depois', value: JSON.stringify({ k: k, d: d }), text: { type: 'plain_text', text: '⏳ Ainda não — lembrar depois' } },
      { type: 'button', action_id: 'encerrar_cancelar', value: 'x', text: { type: 'plain_text', text: 'Cancelar' } }] },
  ];
}

function cliqueConversou_(cfg, payload, acao) {
  let v; try { v = JSON.parse(acao.value); } catch (e) { return; }
  const ctx = contextoTarefa_(v.k);
  if (!ctx) return;
  if (!podeEncerrar_(payload.user.id, ctx.c.v, cfg)) return;
  if (!pendente_(ctx.t.v)) { responder_(payload, { replace_original: true, text: 'Esta decisão já foi registrada.' }); return; }
  const conversou = acao.action_id === 'fase_conversou';
  responder_(payload, { replace_original: true, text: ':white_check_mark: Decisão registrada.' + (conversou ? ' Parabéns enviados.' :
    ' Ficou a tarefa de conversar e enviar os parabéns.') });
  executarDecisao_(cfg, ctx, v.d, payload.user.id, conversou);
}

/** Registra a decisão: status, tarefas, diretoria. Os parabéns saem só após a conversa presencial. */
function executarDecisao_(cfg, ctx, d, usuario, conversou) {
  const l = ctx.c.v, nome1 = primeiroNome_(l[C.NOME]), hoje = hoje_();
  const fase1 = ctx.t.v[T.ETAPA] === 'Decisão 1ª fase';
  const tipo = d === 'aprovar' ? 'aprovacao' : (fase1 ? 'efetivacao_direta' : 'efetivacao');
  concluirTarefa_(ctx.abaT, ctx.t.linha, usuario);

  const status = tipo === 'aprovacao' ? '2ª fase' : 'Efetivado';
  ctx.abaC.getRange(ctx.c.linha, C.STATUS + 1).setValue(status);
  l[C.STATUS] = status;

  const rotulo = { aprovacao: 'Aprovação da 1ª fase (segue para a 2ª fase, até o 90º dia)', efetivacao_direta: 'Efetivação direta (sem 2ª fase)',
    efetivacao: 'Efetivação ao fim do período de experiência' }[tipo];
  // Tarefa do RH
  const fimFase1 = dataCorrida_(lerData_(l[C.INICIO]), DIAS_EXPERIENCIA - 1);
  let prazoRH = prazoApos_(hoje, 1);
  if (tipo === 'aprovacao' && diaUtilAnterior_(fimFase1) < prazoRH) prazoRH = diaUtilAnterior_(fimFase1);
  const textoRH = tipo === 'aprovacao' ? 'Formalizar a prorrogação do contrato de experiência de ' + nome1 + ' (até o 90º dia) e comunicar o DP' :
    'Registrar a efetivação de ' + nome1 + ' e comunicar o DP';
  const tRH = novaTarefa_(ctx.abaT, l, cfg, 'Registro RH', textoRH, 'RH/DP', prazoRH);

  const lista = [tRH];
  if (tipo === 'aprovacao') {
    const ini = lerData_(l[C.INICIO]);
    lista.unshift(novaTarefa_(ctx.abaT, l, cfg, 'Foco 2ª fase', 'Escolher o foco da 2ª fase de ' + nome1 + ' (até 2 pontos)', 'Gestor', prazoApos_(hoje, 1)));
    novaTarefa_(ctx.abaT, l, cfg, '2ª fase', 'Conversa de meio da 2ª fase com ' + nome1 + ': retomar os pontos combinados', 'Gestor', calcularPrazo_(ini, 64));
    novaTarefa_(ctx.abaT, l, cfg, 'Decisão final', 'Decisão final do período de experiência de ' + nome1 + ': efetivar ou encerrar', 'Gestor', calcularPrazo_(ini, 86));
  }
  if (tipo !== 'aprovacao' && precisaNR_(l, cfg)) {
    lista.push(novaTarefa_(ctx.abaT, l, cfg, 'NR contato', 'Falar com ' + nome1 + ' sobre a NR-10 / NR-35: já possui ou precisa fazer o curso?',
      'RH/DP', prazoApos_(hoje, 2)));
  }
  if (!conversou) {
    lista.push(novaTarefa_(ctx.abaT, l, cfg, 'Parabéns pendente: ' + tipo, 'Conversar pessoalmente com ' + nome1 + ' sobre o resultado e enviar os parabéns',
      'Gestor', prazoApos_(hoje, 1)));
  }

  notificarDiretoria_(cfg, ':clipboard: *Registro formal:* ' + rotulo + ' — ' + l[C.NOME] + ', registrada por <@' + usuario + '> em ' + fmt_(hoje) + '.');
  LOG_.pessoa = String(l[C.NOME]);
  log_('Decisão', rotulo, 'Registrada por <@' + usuario + '>');
  atualizarPrincipal_(cfg, l, tipo === 'aprovacao' ? 'ativo' : 'efetivado');

  let titulo = ':clipboard: *Decisão registrada por <@' + usuario + '>:* ' + rotulo + '.';
  if (tipo === 'aprovacao') titulo += '\n' + resumoPrimeiraFase_(l) +
    '\n:dart: ' + mencionar_(l[C.GESTOR]) + ', escolha abaixo o *foco da 2ª fase* (obrigatório).';
  if (!conversou) titulo += '\n:speech_balloon: Os parabéns serão enviados depois da conversa presencial (botão abaixo).';
  postarLista_(cfg, ctx.abaC, ctx.c.linha, l, titulo, lista, hoje, false, 'Decisão registrada — ' + l[C.NOME]);

  if (conversou) comunicarDecisao_(cfg, ctx.abaC, ctx.c.linha, l, tipo);
  marcarStatusPendente_();
}

/** Resumo da 1ª fase para o gestor: notas das pesquisas, alertas e tarefas atrasadas. */
function resumoPrimeiraFase_(l) {
  const ss = SpreadsheetApp.getActive();
  const fb = ss.getSheetByName(ABAS.FEEDBACK);
  const notas = [], alertas = [];
  if (fb && fb.getLastRow() > 1) {
    fb.getRange(2, 1, fb.getLastRow() - 1, CAB_FEEDBACK.length).getValues().forEach(function (r) {
      if (r[1] !== l[C.ID]) return;
      const n = String(r[7]).trim().charAt(0);
      if (/[123]/.test(n) && String(r[5]).indexOf('pessoa nova') === 0) notas.push(Number(n));
      const q = (PERGUNTAS.novato.concat(PERGUNTAS.referencia).filter(function (p) {
        return p.texto.replace('{nome}', primeiroNome_(l[C.NOME])) === r[6]; })[0] || {}).q;
      if (q && respostaPreocupante_(q, String(r[7]))) alertas.push(q);
    });
  }
  let atrasadas = 0;
  lerTarefas_(ss.getSheetByName(ABAS.TAREFAS)).forEach(function (t) {
    if (t.v[T.ID] !== l[C.ID] || !(t.v[T.PRAZO] instanceof Date)) return;
    if (t.v[T.OK] === true && t.v[T.OK_EM] instanceof Date && zerarHora_(t.v[T.OK_EM]) > zerarHora_(t.v[T.PRAZO])) atrasadas++;
  });
  const media = notas.length ? (notas.reduce(function (a, b) { return a + b; }, 0) / notas.length).toFixed(1).replace('.', ',') + '/3' : 'sem respostas';
  return ':bar_chart: *Resumo da 1ª fase:* adaptação ' + media + ' · ' + alertas.length + ' alerta(s) nas pesquisas · ' +
    atrasadas + ' tarefa(s) concluída(s) com atraso' +
    (l[C.PEDIDO] ? '\n:pushpin: ' + primeiroNome_(l[C.NOME]) + ' pediu: *' + l[C.PEDIDO] + '*' :
      '\n:pushpin: O que ' + primeiroNome_(l[C.NOME]) + ' pedir na pesquisa final aparecerá aqui na conversa.');
}

/** Mensagens para a pessoa, a referência e o canal — só depois da conversa presencial. */
function comunicarDecisao_(cfg, colab, linha, l, tipo) {
  const nome1 = primeiroNome_(l[C.NOME]);
  const pn = pessoaNovaSlack_(l, cfg);
  const parabens = tipo === 'aprovacao' ?
    ':tada: *Parabéns, ' + nome1 + '!* Você concluiu a *primeira fase* do seu período de experiência — uma etapa importante da sua chegada ao time.\n\n' +
      'Seguimos juntos na próxima fase, com o mesmo cuidado e acompanhamento. Continue aproveitando cada oportunidade para aprender e contribuir com a equipe.\n\n' +
      'Conte com o time — estamos felizes com a sua caminhada até aqui!' :
    ':tada: *Parabéns, ' + nome1 + '!* Agora você faz parte do nosso time de forma efetiva, e ficamos felizes em contar com você nessa caminhada. ' +
      'Que essa conquista seja apenas o começo de muitas outras!\n\n' +
      'Siga aproveitando cada oportunidade para aprender, contribuir e crescer junto com a equipe — sua dedicação e seu comprometimento fizeram a diferença até aqui.\n\n' +
      'Sua participação é importante para todos nós. Conte com o time, porque nós também contamos com você!';
  if (tipo === 'efetivacao') {
    // Pesquisa final já foi feita na 1ª fase: só os parabéns
    if (pn.id) {
      const horas = Number(cfg['Horas para apagar parabéns de efetivação (usuário compartilhado)']) || 6;
      const r = postar_(cfg, { channel: pn.id, text: (pn.compartilhado ? cabecalhoCompartilhado_(l) + '\n' : '') + parabens +
        (pn.compartilhado ? '\n_Esta mensagem será apagada em ' + horas + ' horas._' : '') });
      if (pn.compartilhado && r && r.ok) agendar_({ tipo: 'apagar', ch: r.channel, ts: r.ts, em: Date.now() + horas * 3600000 });
    }
  } else if (pn.id) {
    const r = dmPesquisa_(cfg, pn.id, l, 'FINAL', 'novato', pn.compartilhado,
      parabens + '\n\nPara fechar esta etapa, conte como foi sua integração — são só 2 cliques.');
    if (pn.compartilhado && r && r.ok) {
      const pend = ['FINAL', r.channel, r.ts, Date.now()].join('|');
      colab.getRange(linha, C.PDM + 1).setNumberFormat('@').setValue(pend);
      l[C.PDM] = pend;
    }
  } else {
    aplicarPessoalmente_(cfg, colab, linha, l, 'FINAL', 'sem usuário');
  }
  [idSlack_(l[C.PAD]), idSlack_(l[C.PAD2])].filter(function (id, i, a) { return id && a.indexOf(id) === i; }).forEach(function (refId) {
    postar_(cfg, { channel: refId, text: ':raised_hands: Obrigado por acompanhar *' + nome1 + '* ' +
      (tipo === 'aprovacao' ? 'na primeira fase da experiência' : 'ao longo do período de experiência') + '! Sua ajuda fez diferença.' });
  });
  const aviso = tipo === 'aprovacao' ? ':white_check_mark: *' + nome1 + ' concluiu a 1ª fase da experiência.*' :
    ':white_check_mark: *' + nome1 + ' agora faz parte do time de forma efetiva.* Obrigado a todos que participaram da integração!';
  postar_(cfg, { thread_ts: String(l[C.THREAD]), reply_broadcast: true, text: aviso });
}

function cabecalhoCompartilhado_(l) {
  const nomeLimpo = String(l[C.NOME]).replace(/^\s*\[TESTE\]\s*/i, '');
  return ':pushpin: *Para ' + nomeLimpo.toUpperCase() + ':*';
}

/** Botão "Já conversei — enviar parabéns" da tarefa pendente. */
function cliqueParabens_(cfg, payload, acao) {
  let v; try { v = JSON.parse(acao.value); } catch (e) { return; }
  const ctx = contextoTarefa_(v.k);
  if (!ctx) return;
  if (!podeEncerrar_(payload.user.id, ctx.c.v, cfg)) {
    efemera_(cfg, payload, ':no_entry: Só o(a) gestor(a), o RH/DP ou quem está autorizado na Config pode enviar os parabéns.');
    return;
  }
  if (!pendente_(ctx.t.v)) { efemera_(cfg, payload, 'Os parabéns já foram enviados.'); return; }
  const tipo = String(ctx.t.v[T.ETAPA]).split(':')[1].trim();
  atualizarBlocoConcluido_(cfg, payload, v.k, ':tada: ~' + ctx.t.v[T.TAREFA] + '~\n_Parabéns enviados por <@' + payload.user.id + '>_');
  concluirTarefa_(ctx.abaT, ctx.t.linha, payload.user.id);
  comunicarDecisao_(cfg, ctx.abaC, ctx.c.linha, ctx.c.v, tipo);
  marcarStatusPendente_();
}

/** Botão "Salvar foco": lê a seleção da própria mensagem (até 2). */
function cliqueFoco_(cfg, payload, acao) {
  let v; try { v = JSON.parse(acao.value); } catch (e) { return; }
  const ctx = contextoTarefa_(v.k);
  if (!ctx) return;
  const l = ctx.c.v;
  if (!podeEncerrar_(payload.user.id, l, cfg)) {
    efemera_(cfg, payload, ':no_entry: Só o(a) gestor(a), o RH/DP ou quem está autorizado na Config pode definir o foco.');
    return;
  }
  if (!pendente_(ctx.t.v)) { efemera_(cfg, payload, 'O foco já foi definido.'); return; }
  const parcial = String(l[C.FOCO] || '').match(/^PARCIAL:(\d+)$/);
  let escolhas = null;

  if (acao.action_id === 'foco_reset') {
    ctx.abaC.getRange(ctx.c.linha, C.FOCO + 1).setValue('');
    l[C.FOCO] = '';
  } else if (acao.action_id === 'foco_so') {
    if (parcial) escolhas = [FOCOS[Number(parcial[1])]];
  } else if (!parcial) {
    ctx.abaC.getRange(ctx.c.linha, C.FOCO + 1).setValue('PARCIAL:' + v.i);
    l[C.FOCO] = 'PARCIAL:' + v.i;
  } else if (Number(v.i) !== Number(parcial[1])) {
    escolhas = [FOCOS[Number(parcial[1])], FOCOS[Number(v.i)]];
  }

  if (!escolhas) {
    // Ainda escolhendo: redesenha só o bloco do foco
    const novos = blocosTarefaEspecial_(ctx.t.v, hoje_(), l, pessoasDoColab_(l, cfg));
    substituirBlocosTarefa_(cfg, payload, v.k, novos);
    return;
  }
  const foco = escolhas.join(' · ');
  atualizarBlocoConcluido_(cfg, payload, v.k, ':dart: ~' + ctx.t.v[T.TAREFA] + '~\n_Foco: *' + foco + '* — definido por <@' + payload.user.id + '>_', 'foco:' + v.k);
  ctx.abaC.getRange(ctx.c.linha, C.FOCO + 1).setValue(foco);
  concluirTarefa_(ctx.abaT, ctx.t.linha, payload.user.id);
  postar_(cfg, { thread_ts: String(l[C.THREAD]), text: ':dart: *Foco da 2ª fase de ' + primeiroNome_(l[C.NOME]) + ':* ' + foco +
    ' (definido por <@' + payload.user.id + '>). Será retomado na conversa de meio de fase.' });
  marcarStatusPendente_();
}

/** Substitui os blocos de uma tarefa (texto + botões) na mensagem clicada. */
function substituirBlocosTarefa_(cfg, payload, k, novos) {
  if (!payload.message) return;
  const blocos = [];
  (payload.message.blocks || []).forEach(function (b) {
    if (b.block_id === 't:' + k) { Array.prototype.push.apply(blocos, novos); return; }
    if (String(b.block_id).indexOf('foco:' + k) === 0 || b.block_id === 'dec:' + k) return;
    blocos.push(b);
  });
  slack_(cfg, 'chat.update', { channel: payload.channel.id, ts: payload.message.ts, blocks: blocos, text: payload.message.text || 'Atualizado' });
}

/** Troca o bloco da tarefa por um texto de concluída e remove os botões dela. */
function atualizarBlocoConcluido_(cfg, payload, k, texto, blocoExtra) {
  if (!payload.message) return;
  const blocos = (payload.message.blocks || []).filter(function (b) {
    return b.block_id !== 'dec:' + k && !(blocoExtra && String(b.block_id).indexOf(blocoExtra) === 0); })
    .map(function (b) { return b.block_id === 't:' + k ? { type: 'section', block_id: b.block_id, text: { type: 'mrkdwn', text: texto } } : b; });
  slack_(cfg, 'chat.update', { channel: payload.channel.id, ts: payload.message.ts, blocks: blocos, text: payload.message.text || 'Atualizado' });
}

// =============================================================
// 5d) BOAS-VINDAS NO USUÁRIO COMPARTILHADO E AGENDA
// =============================================================

function cliqueBoasVindas_(cfg, payload, acao) {
  const chave = String(acao.value);
  const ss = SpreadsheetApp.getActive();
  const abaC = ss.getSheetByName(ABAS.COLAB);
  const c = lerColabs_(abaC).filter(function (x) { return mesmaChave_(x.v[C.CHAVE], chave); })[0];
  if (!c) return;
  const l = c.v;
  if (autorizados_('Gestor + Referência + Referência 2 + RH/DP', l, cfg).todos.indexOf(payload.user.id) === -1) {
    efemera_(cfg, payload, ':no_entry: Só o(a) gestor(a), a referência, o RH/DP ou quem está autorizado na Config pode enviar as boas-vindas.');
    return;
  }
  let texto;
  if (acao.action_id === 'bv_agora') {
    enviarBoasVindasCompartilhado_(cfg, abaC, c.linha, l);
    texto = ':white_check_mark: Boas-vindas enviadas por <@' + payload.user.id + '> em ' +
      Utilities.formatDate(new Date(), tz_(), 'dd/MM HH:mm') + ' (serão apagadas em 24 horas).';
  } else {
    const vals = ((payload.state || {}).values || {})['bv:' + chave] || {};
    const data = (vals.bv_data || {}).selected_date || Utilities.formatDate(lerData_(l[C.INICIO]), tz_(), 'yyyy-MM-dd');
    const hora = ((vals.bv_hora || {}).selected_option || {}).value || (vals.bv_hora || {}).selected_time || '07:00';
    const dm = data.split('-').map(Number), hm = hora.split(':').map(Number);
    const quando = new Date(dm[0], dm[1] - 1, dm[2], hm[0], hm[1]);
    if (quando.getTime() <= Date.now()) {
      enviarBoasVindasCompartilhado_(cfg, abaC, c.linha, l);
      texto = ':white_check_mark: O horário escolhido já passou: boas-vindas enviadas agora por <@' + payload.user.id + '>.';
    } else {
      agendar_({ tipo: 'boasvindas', c: String(l[C.CHAVE]), em: quando.getTime() });
      abaC.getRange(c.linha, C.BV + 1).setValue('Agendada para ' + Utilities.formatDate(quando, tz_(), 'dd/MM/yyyy HH:mm'));
      texto = ':calendar: Boas-vindas agendadas para *' + Utilities.formatDate(quando, tz_(), 'dd/MM HH:mm') + '* por <@' + payload.user.id + '>.';
    }
  }
  // Atualiza a mensagem e conclui a tarefa de boas-vindas
  if (payload.message) {
    const blocos = (payload.message.blocks || []).map(function (b) {
      return b.block_id === 'bv:' + chave ? { type: 'context', block_id: b.block_id, elements: [{ type: 'mrkdwn', text: texto }] } : b;
    });
    slack_(cfg, 'chat.update', { channel: payload.channel.id, ts: payload.message.ts, blocks: blocos, text: payload.message.text || 'Boas-vindas' });
  }
  const abaT = ss.getSheetByName(ABAS.TAREFAS);
  lerTarefas_(abaT).forEach(function (t) {
    if (t.v[T.ID] === l[C.ID] && t.v[T.ETAPA] === 'Boas-vindas compartilhado' && pendente_(t.v)) concluirTarefa_(abaT, t.linha, payload.user.id);
  });
  marcarStatusPendente_();
}

/** Horários de 30 em 30 minutos (00:00 a 23:30). */
function horarios_() {
  const h = [];
  for (let i = 0; i < 48; i++) h.push(('0' + Math.floor(i / 2)).slice(-2) + ':' + (i % 2 ? '30' : '00'));
  return h;
}

function enviarBoasVindasCompartilhado_(cfg, abaC, linha, l) {
  const pn = pessoaNovaSlack_(l, cfg);
  if (!pn.id) return;
  const nome1 = primeiroNome_(l[C.NOME]);
  let txt = cabecalhoCompartilhado_(l) + '\n:wave: *Boas-vindas, ' + nome1 + '!* Que bom ter você com a gente.\n' +
    ':bust_in_silhouette: Sua pessoa de referência é ' + mencionar_(l[C.PAD]) + ' — pode chamar sempre que tiver dúvida.\n' +
    ':necktie: Sua liderança direta: ' + mencionar_(l[C.GESTOR]) + '.\n';
  if (cfg['Canal de treinamentos']) txt += ':books: Vídeos e manuais da integração: ' + canais_(cfg['Canal de treinamentos']) + '\n';
  txt += '_Esta mensagem será apagada em 24 horas._';
  const r = postar_(cfg, { channel: pn.id, text: txt });
  if (r && r.ok) {
    agendar_({ tipo: 'apagar', ch: r.channel, ts: r.ts, em: Date.now() + 24 * 3600000 });
    abaC.getRange(linha, C.BV + 1).setValue('Enviada em ' + Utilities.formatDate(new Date(), tz_(), 'dd/MM/yyyy HH:mm'));
  }
}

/** Agenda simples (Script Properties): envios de boas-vindas e exclusões de mensagens. */
function agendar_(item) {
  const props = PropertiesService.getScriptProperties();
  let lista = [];
  try { lista = JSON.parse(props.getProperty('AGENDA') || '[]'); } catch (e) { lista = []; }
  lista.push(item);
  salvarAgenda_(props, lista);
}

function salvarAgenda_(props, lista) {
  props.setProperty('AGENDA', JSON.stringify(lista));
  const prox = lista.reduce(function (m, i) { return Math.min(m, i.em); }, Infinity);
  if (isFinite(prox)) props.setProperty('AGENDA_PROX', String(prox)); else props.deleteProperty('AGENDA_PROX');
}

function processarAgenda_() {
  const props = PropertiesService.getScriptProperties();
  let lista = [];
  try { lista = JSON.parse(props.getProperty('AGENDA') || '[]'); } catch (e) { lista = []; }
  const agora = Date.now();
  const vencidos = lista.filter(function (i) { return i.em <= agora; });
  salvarAgenda_(props, lista.filter(function (i) { return i.em > agora; })); // salva antes: novos agendamentos entram por cima
  if (!vencidos.length) return;
  const cfg = lerConfig_(true);
  vencidos.forEach(function (i) {
    try {
      if (i.tipo === 'apagar') slack_(cfg, 'chat.delete', { channel: i.ch, ts: i.ts });
      if (i.tipo === 'boasvindas') {
        const abaC = SpreadsheetApp.getActive().getSheetByName(ABAS.COLAB);
        const c = lerColabs_(abaC).filter(function (x) { return mesmaChave_(x.v[C.CHAVE], i.c); })[0];
        if (c && ativo_(c.v[C.STATUS])) enviarBoasVindasCompartilhado_(cfg, abaC, c.linha, c.v); // agenda a própria exclusão
      }
    } catch (e) { console.error(e); }
  });
}

// =============================================================
// 6) MODO DE TESTE — simula a passagem dos dias
// =============================================================
// O "dia simulado" vale por no máximo 6 horas e depois volta sozinho ao dia real,
// para nunca afetar os lembretes automáticos de verdade.

const TESTE_VALIDADE_MS = 6 * 60 * 60 * 1000;

function hoje_() {
  const d = zerarHora_(new Date());
  const desloc = deslocamentoTeste_();
  if (desloc) d.setDate(d.getDate() + desloc);
  return d;
}

function deslocamentoTeste_() {
  const props = PropertiesService.getScriptProperties();
  const desloc = Number(props.getProperty('TESTE_DIAS') || 0);
  const desde = Number(props.getProperty('TESTE_DESDE') || 0);
  if (desloc && Date.now() - desde > TESTE_VALIDADE_MS) {
    props.deleteProperty('TESTE_DIAS'); props.deleteProperty('TESTE_DESDE');
    return 0;
  }
  return desloc;
}

function emTeste_() { return deslocamentoTeste_() !== 0; }
function ehRegistroTeste_(nome) { return /^\s*\[TESTE\]/i.test(String(nome)); }

function testeAvancar_(n) {
  const props = PropertiesService.getScriptProperties();
  const atual = deslocamentoTeste_();
  props.setProperty('TESTE_DIAS', String(atual + n));
  props.setProperty('TESTE_DESDE', String(Date.now()));
  processarNovos();
  lembreteDiario();
  avisar_('🧪 Dia simulado: ' + fmt_(hoje_()) + ' (real + ' + (atual + n) + ' dias). Veja o Slack.\n' +
    'Volta sozinho ao dia real em 6 horas, ou use "Voltar ao dia real".');
}

function testeAvancar1Dia() { testeAvancar_(1); }

/**
 * Atalhos "Ir para…": levam o dia simulado ao dia exato de cada marco do [TESTE] mais recente,
 * usando a mesma regra de prazos das tarefas (dias úteis (feriados da Config)).
 */
function testeIr_(rotulo, dia, legal) {
  const c = lerColabs_(SpreadsheetApp.getActive().getSheetByName(ABAS.COLAB))
    .filter(function (x) { return ehRegistroTeste_(x.v[C.NOME]) && lerData_(x.v[C.INICIO]); }).pop();
  if (!c) { avisar_('Nenhum cadastro [TESTE] encontrado. Faça um cadastro pelo formulário com [TESTE] no início do nome.'); return; }
  const inicio = lerData_(c.v[C.INICIO]);
  const alvo = legal ? dataCorrida_(inicio, dia) : calcularPrazo_(inicio, dia);
  const real = zerarHora_(new Date());
  const desloc = diasEntre_(real, alvo);
  if (desloc === 0) {
    avisar_('🧪 Hoje (dia real) já é o dia de "' + rotulo + '" de ' + c.v[C.NOME] + '. Use "Voltar ao dia real" e depois Onboarding > Enviar lembretes agora.');
    return;
  }
  const props = PropertiesService.getScriptProperties();
  props.setProperty('TESTE_DIAS', String(desloc));
  props.setProperty('TESTE_DESDE', String(Date.now()));
  processarNovos();
  lembreteDiario();
  const aviso2 = /2ª fase|experiência|final/.test(rotulo) && c.v[C.STATUS] === 'Em andamento' ?
    '\n⚠️ ' + c.v[C.NOME] + ' ainda está na 1ª fase: aprove a 1ª fase antes para ver este marco.' : '';
  avisar_('🧪 ' + rotulo + ' de ' + c.v[C.NOME] + ': dia simulado ' + fmt_(hoje_()) + '. Veja o Slack.' + aviso2 +
    '\nVolta sozinho ao dia real em 6 horas, ou use "Voltar ao dia real".');
}

/**
 * Mostruário: publica no canal, numa única conversa, um exemplo de cada tipo de mensagem com botões,
 * usando dados fictícios. O Slack valida cada uma de verdade; as recusadas vão para "Registro de erros".
 * Os botões dos exemplos não executam ações.
 */
function testeMostruario() {
  const cfg = lerConfig_();
  const hoje = zerarHora_(new Date());
  const desEx = ['[EXEMPLO] Carlos Souza', 'Técnico de campo', 'U0000000', 'U0000001', 'Pedido de demissão', 'Trabalhado', hoje,
    'Uniforme, EPI, Celular, Ferramentas', 'Exemplo de observação', 'U0000000', 'Em andamento', 'DES-EX', 'kdesex1', '', '', '', somarDias_(hoje, 10), '', ''];
  const desExComp = desEx.slice(); desExComp[D.SLACK] = '';
  const pai = slack_(cfg, 'chat.postMessage', { channel: String(cfg['ID do canal']).trim(),
    text: ':test_tube: *Mostruário de mensagens* — um exemplo de cada tipo, com dados fictícios. Os botões destes exemplos não executam ações. Veja a conversa ⬇️' });
  if (!pai || !pai.ok) { avisar_('Não consegui publicar no canal: ' + (pai ? pai.error : 'sem resposta')); return; }

  const base = function (setor, lider) {
    const l = []; for (let i = 0; i < CAB_COLAB.length; i++) l.push('');
    l[C.NOME] = '[TESTE] Exemplo Silva'; l[C.SETOR] = setor; l[C.INICIO] = hoje; l[C.STATUS] = 'Em andamento';
    l[C.CHAVE] = 'kexemplo0000'; l[C.ID] = 'ONB-EXEMPLO'; l[C.THREAD] = pai.ts; l[C.LIDER] = lider; l[C.PLANTAO] = 'A';
    l[C.PEDIDO] = 'Mais acompanhamento'; l[C.FOCO] = FOCOS[1] + ' · ' + FOCOS[4];
    return l;
  };
  const adm = base('Administrativo', 'Não'), mon = base('Monitor de alarme', 'Não');
  const tarefa = function (etapa, texto, resp, dia, chave) {
    return ['ONB-EXEMPLO', adm[C.NOME], 'Administrativo', etapa, texto, resp, '', somarDias_(hoje, dia), false, '', '', chave, ''];
  };
  const lista = function (titulo, t, l) { return blocosTarefas_(titulo, t, hoje, l || adm, cfg); };
  const encerrada = adm.slice(); encerrada[C.ENC_EM] = hoje;
  const parcial = adm.slice(); parcial[C.FOCO] = 'PARCIAL:1';

  const exemplos = [
    ['Mensagem principal (ativa)', blocosPrincipal_(adm, 'ativo')],
    ['Mensagem principal (encerrada, com Desfazer)', blocosPrincipal_(encerrada, 'encerrado')],
    ['Mensagem principal (efetivação concluída)', blocosPrincipal_(adm, 'efetivado')],
    ['Vincular usuário próprio', blocoVincularNovato_(adm)],
    ['Boas-vindas no usuário compartilhado (enviar/agendar)', blocoVincularNovato_(mon)],
    ['Lista de tarefas comum', lista(':bell: *Lembrete* — tarefas', [
      tarefa('Pré-integração', 'Tarefa atrasada de exemplo', 'RH/DP', -2, 'kex1'),
      tarefa('Integração', 'Tarefa de hoje de exemplo', 'Gestor', 0, 'kex2'),
      tarefa('Integração', 'Tarefa de amanhã de exemplo', 'Gestor + Referência', 1, 'kex3')])],
    ['NR após a efetivação: pergunta', blocosPerguntaNR_(adm)],
    ['NR após a efetivação: vencimento', blocosVencimentoNR_(adm, 'já possui. Informe o *vencimento*:')],
    ['Desligamento: cabeçalho no canal privado', blocosCabecalhoDeslig_(desEx)],
    ['Desligamento: tarefas por mensagem direta', blocosDMDeslig_([tarefa('Desligamento', 'Bloquear o controle de acesso', 'TI', 0, 'kdx1'),
      tarefa('Desligamento', 'Recolher o celular corporativo', 'TI', 1, 'kdx2')], hoje, desEx, true)],
    ['Desligamento: decisão da pesquisa de saída', blocosDecisaoPesquisa_(desEx, cfg)],
    ['Desligamento: decisão (usuário compartilhado)', blocosDecisaoPesquisa_(desExComp, cfg)],
    ['Desligamento: pesquisa de saída', blocosPesquisaSaida_(desEx, false)],
    ['Lista no canal com tarefa enviada por mensagem direta', blocosTarefas_(':bell: *Lembrete* — tarefas', [
      tarefa('Integração', 'Tarefa do gestor de exemplo', 'Gestor', 0, 'kex13'),
      tarefa('Integração', 'Integração: vídeos e materiais do canal de treinamentos', 'Referência', 1, 'kex14')], hoje, adm, cfg, { kex14: 'U0' })],
    ['Tarefas da referência (mensagem direta)', blocosTarefasReferencia_([
      tarefa('Integração', 'Integração: vídeos e materiais do canal de treinamentos', 'Referência', 0, 'kex15'),
      tarefa('Acompanhamento', 'Conversa da 1ª semana: como está a adaptação, dúvidas e dificuldades', 'Referência', 7, 'kex16')], hoje, adm, true)],
    ['Decisão da 1ª fase', lista(':bell: *Lembrete*', [tarefa('Decisão 1ª fase', 'Decisão da 1ª fase da experiência: aprovar, efetivar direto ou encerrar', 'Gestor', 0, 'kex4')])],
    ['Decisão final', lista(':bell: *Lembrete*', [tarefa('Decisão final', 'Decisão final do período de experiência: efetivar ou encerrar', 'Gestor', 0, 'kex5')])],
    ['Parabéns pendente', lista(':bell: *Lembrete*', [tarefa('Parabéns pendente: aprovacao', 'Conversar pessoalmente sobre o resultado e enviar os parabéns', 'Gestor', 0, 'kex6')])],
    ['Foco da 2ª fase — escolher o Foco 1', lista(':bell: *Lembrete*', [tarefa('Foco 2ª fase', 'Escolher o foco da 2ª fase (até 2 pontos)', 'Gestor', 0, 'kex7')])],
    ['Foco da 2ª fase — escolher o Foco 2', lista(':bell: *Lembrete*', [tarefa('Foco 2ª fase', 'Escolher o foco da 2ª fase (até 2 pontos)', 'Gestor', 0, 'kex8')], parcial)],
    ['Conversa de meio da 2ª fase (pontos combinados)', lista(':bell: *Lembrete*', [tarefa('2ª fase', 'Conversa de meio da 2ª fase: retomar os pontos combinados', 'Gestor', 0, 'kex9')])],
    ['Decisão de escala (fim da 1ª semana)', lista(':bell: *Lembrete*', [tarefa('Decisão de escala', 'Fim da 1ª semana em horário comercial: seguir para 12x36 ou mais 1 semana?', 'Gestor', 0, 'kex10')], mon)],
    ['Decisão de escala (fim da 2ª semana)', lista(':bell: *Lembrete*', [tarefa('Decisão de escala (final)', 'Fim da 2ª semana em horário comercial: confirmar a ida para 12x36', 'Gestor', 0, 'kex11')], mon)],
    ['Pesquisa da 1ª semana — pessoa nova (usuário próprio)', blocosPesquisa_(cfg, adm, 'D+7', 'novato', false)],
    ['Pesquisa da 1ª semana — pessoa nova (usuário compartilhado)', blocosPesquisa_(cfg, mon, 'D+7', 'novato', true)],
    ['Pesquisa do 1º mês — referência', blocosPesquisa_(cfg, adm, 'D+30', 'referência', false)],
    ['Parabéns da 1ª fase + pesquisa final', blocosPesquisa_(cfg, adm, 'FINAL', 'novato', false, ':tada: *Parabéns, Exemplo!* (texto do parabéns)\n\nPara fechar esta etapa, conte como foi sua integração — são só 2 cliques.')],
    ['Aplicar pesquisa pessoalmente', blocosAplicarPessoalmente_(mon, 'D+7', 'expirou', {})],
    ['Motivos de encerramento (só quem clicou vê)', blocosMotivos_(adm, true)],
    ['Confirmação da conversa (só quem clicou vê)', blocosConversou_('kex12', 'aprovar', 'Exemplo')],
  ];

  const recusadas = [];
  exemplos.forEach(function (ex, i) {
    const blocos = [{ type: 'context', elements: [{ type: 'mrkdwn', text: '*Exemplo ' + (i + 1) + ':* ' + ex[0] }] }].concat(ex[1]).slice(0, 50);
    const r = slack_(cfg, 'chat.postMessage', { channel: String(cfg['ID do canal']).trim(), thread_ts: pai.ts,
      text: 'Exemplo ' + (i + 1) + ': ' + ex[0], blocks: blocos, unfurl_links: false });
    if (!r || !r.ok) {
      recusadas.push((i + 1) + '. ' + ex[0] + ' (' + (r ? r.error : 'sem resposta') + ')');
      registrarErro_('Mostruário: ' + ex[0], r ? r.error + ' ' + JSON.stringify(r.response_metadata || {}) : 'sem resposta');
    }
  });
  const resumo = (recusadas.length ? ':x: ' : ':white_check_mark: ') + '*Mostruário:* ' + (exemplos.length - recusadas.length) +
    ' aceitas · ' + recusadas.length + ' recusadas' + (recusadas.length ? '\n' + recusadas.join('\n') + '\n_Detalhes na aba "Registro de erros"._' : '');
  slack_(cfg, 'chat.postMessage', { channel: String(cfg['ID do canal']).trim(), thread_ts: pai.ts, text: resumo });
  avisar_(resumo.replace(/:white_check_mark: |:x: /, '').replace(/[*_]/g, ''));
}

function antesDoAviso_() { return Number(lerConfig_()['Avisar fim da experiência (dias antes)']) || 7; }
function testeIrVespera() { testeIr_('Véspera do início', -1, false); }
function testeIrPrimeiroDia() { testeIr_('1º dia de trabalho', 0, false); }
function testeIrSemana() { testeIr_('1 semana', 7, false); }
function testeIrMes() { testeIr_('1 mês', 30, false); }
function testeIrAvisoFase1() { testeIr_('Aviso de fim da 1ª fase', DIAS_EXPERIENCIA - 1 - antesDoAviso_(), true); }
function testeIrDecisaoFase1() { testeIr_('Decisão da 1ª fase', 42, false); }
function testeIrMeioFase2() { testeIr_('Meio da 2ª fase', 64, false); }
function testeIrAvisoFase2() { testeIr_('Aviso de fim da experiência', 89 - antesDoAviso_(), true); }
function testeIrDecisaoFinal() { testeIr_('Decisão final', 86, false); }

function testeVoltarDiaReal() {
  const props = PropertiesService.getScriptProperties();
  props.deleteProperty('TESTE_DIAS'); props.deleteProperty('TESTE_DESDE');
  avisar_('Modo de teste encerrado. Dia atual: ' + fmt_(hoje_()) + '.');
}

/** Apaga das abas Colaboradores, Tarefas e Feedback tudo cujo nome comece com [TESTE]. */
function testeApagarDados() {
  const ss = SpreadsheetApp.getActive();
  let total = 0;
  [[ABAS.COLAB, C.NOME], [ABAS.TAREFAS, T.NOME], [ABAS.FEEDBACK, 2], [ABAS.LOG, 4], [ABAS.DESLIG, 0]].forEach(function (par) {
    const aba = ss.getSheetByName(par[0]);
    if (!aba || aba.getLastRow() < 2) return;
    const vals = aba.getRange(2, par[1] + 1, aba.getLastRow() - 1, 1).getValues();
    for (let i = vals.length - 1; i >= 0; i--) {
      if (/^\s*\[TESTE\]/i.test(String(vals[i][0]))) { aba.deleteRow(i + 2); total++; }
    }
  });
  avisar_('Linhas de teste apagadas: ' + total + '. (As mensagens no Slack precisam ser apagadas à mão, se quiser.)');
}

// =============================================================
// SLACK API
// =============================================================

function testarSlack() {
  try { testarSlackEnvio_(); } finally { descarregarLog_(); }
}

function testarSlackEnvio_() {
  const cfg = lerConfig_();
  const r = postar_(cfg, { text: ':wave: Teste do RH Onboarding: o bot está conectado ao canal!' });
  avisar_(r && r.ok ? 'Mensagem enviada! Confira o canal no Slack.' :
    'Falhou: ' + (r ? r.error : 'sem resposta') + '. Confira "Token do bot" e "ID do canal" na aba Config, ' +
    'e se o app foi adicionado ao canal (/invite @nome-do-app).');
}

function postar_(cfg, msg) {
  const corpo = { channel: msg.channel || String(cfg['ID do canal'] || '').trim(), text: msg.text || '' };
  if (emTeste_()) {
    const selo = ':test_tube: _[TESTE · dia simulado ' + fmt_(hoje_()) + ']_';
    corpo.text = selo + '\n' + corpo.text;
    if (msg.blocks) msg = Object.assign({}, msg, { blocks: [{ type: 'context', elements: [{ type: 'mrkdwn', text: selo }] }].concat(msg.blocks).slice(0, 50) });
  }
  if (msg.blocks) corpo.blocks = msg.blocks;
  if (msg.thread_ts) corpo.thread_ts = String(msg.thread_ts);
  // Avisos dentro da conversa só se repetem no canal se a Config pedir (padrão: não, para o canal não virar bagunça)
  if (msg.thread_ts && msg.reply_broadcast && /^sim$/i.test(String(cfg['Repetir avisos importantes no canal'] || '').trim())) corpo.reply_broadcast = true;
  corpo.unfurl_links = false;
  let r = slack_(cfg, 'chat.postMessage', corpo);
  if (r && !r.ok && corpo.blocks && /invalid_blocks/.test(String(r.error))) {
    // O Slack recusou algum elemento: envia em texto para nada sumir e registra o motivo
    console.error('Mensagem recusada (invalid_blocks): ' + JSON.stringify(r.response_metadata || {}));
    const texto = corpo.blocks.map(function (b) {
      if (b.text && b.text.text) return b.text.text;
      if (b.elements) return b.elements.map(function (e) { return (e.text && e.text.text) || ''; }).join(' ');
      return '';
    }).filter(String).join('\n');
    delete corpo.blocks;
    corpo.text = texto + '\n_:warning: Os botões desta mensagem não puderam ser exibidos. Use Onboarding > Enviar lembretes agora ou avise o responsável pelo sistema._';
    r = slack_(cfg, 'chat.postMessage', corpo);
  }
  log_('Mensagem', destinoLog_(cfg, corpo), String(msg.text || '').slice(0, 300), r && r.ok ? 'Enviada' : 'Erro: ' + (r ? r.error : 'sem resposta'));
  return r;
}

/** "Canal", "Conversa da pessoa nova", "Mensagem direta para <@U…>" ou "Canal da diretoria". */
function destinoLog_(cfg, corpo) {
  const ch = String(corpo.channel || '');
  if (/^[UW]/.test(ch)) return 'Mensagem direta para <@' + ch + '>';
  if (/^D/.test(ch)) return 'Mensagem direta';
  if (ch === String(cfg['ID do canal'] || '').trim()) return corpo.thread_ts ? 'Conversa da pessoa nova' : 'Canal';
  if (ch === String(cfg['Canal da diretoria (opcional)'] || '').trim()) return 'Canal da diretoria';
  return 'Canal ' + ch;
}

/** Envia também ao canal da diretoria, se estiver configurado. */
function postarDiretoria_(cfg, msg) {
  const canal = String(cfg['Canal da diretoria (opcional)'] || '').trim();
  if (!canal || canal === String(cfg['ID do canal'] || '').trim()) return null;
  return postar_(cfg, Object.assign({}, msg, { channel: canal, thread_ts: null, reply_broadcast: false }));
}

function slack_(cfg, metodo, corpo) {
  const token = String(cfg['Token do bot'] || '').trim();
  if (!/^xoxb-/.test(token)) { console.warn('Token do bot não configurado.'); return { ok: false, error: 'token_ausente' }; }
  const r = UrlFetchApp.fetch('https://slack.com/api/' + metodo, {
    method: 'post', contentType: 'application/json; charset=utf-8',
    headers: { Authorization: 'Bearer ' + token },
    payload: JSON.stringify(corpo), muteHttpExceptions: true,
  });
  let j;
  try { j = JSON.parse(r.getContentText()); } catch (err) { j = { ok: false, error: 'http_' + r.getResponseCode() }; }
  if (!j.ok) {
    const det = j.error + (j.response_metadata ? ' ' + JSON.stringify(j.response_metadata) : '');
    console.error('Slack ' + metodo + ': ' + det);
    // message_not_found em chat.delete é esperado (mensagem já apagada): não registra
    if (!(metodo === 'chat.delete' && /message_not_found/.test(j.error))) registrarErro_('Slack ' + metodo, det);
  }
  return j;
}

/** Aceita ID de membro (U0123ABC), menção pronta (<@U0123ABC>) ou nome simples. */
function mencionar_(valor) {
  const v = String(valor || '').trim();
  if (!v) return '_(não definido)_';
  const ids = idsSlack_(v);
  if (ids.length) return ids.map(function (id) { return '<@' + id + '>'; }).join(', ');
  if (/^<[@!].+>$/.test(v)) return v;
  return '*' + v + '*';
}

function idSlack_(valor) {
  const v = String(valor || '').trim();
  let m = v.match(/^<@([UW][A-Z0-9]+)(\|[^>]*)?>$/);
  if (m) return m[1];
  return /^[UW][A-Z0-9]{6,}$/.test(v) ? v : '';
}

function ehIdSlack_(v) { return !!idSlack_(v); }

/** Aceita uma ou várias pessoas separadas por vírgula: "U0123ABC, U0456DEF". */
function idsSlack_(valor) {
  const v = String(valor || '').trim();
  if (!v) return [];
  const partes = v.split(/[\s,;]+/).filter(String);
  const ids = partes.map(idSlack_);
  return ids.every(String) ? ids : (idSlack_(v) ? [idSlack_(v)] : []);
}

/** Canais por ID (C0123ABC) viram link clicável; links e textos ficam como estão. */
function canais_(valor) {
  return String(valor || '').split(/\s*,\s*/).filter(String).map(function (c) {
    c = c.trim();
    return /^[CG][A-Z0-9]{6,}$/.test(c) ? '<#' + c + '>' : c;
  }).join(' e ');
}

// =============================================================
// DESLIGAMENTO (OFFBOARDING) — versão 3.3
// =============================================================
// Duas entradas, um só trilho de 10 dias corridos a partir do último dia de trabalho:
//  • formulário "Offboarding" (aba Desligamentos), para funcionários efetivados;
//  • botão "Encerrar integração" durante a experiência (depois do início).
// O registro fica no canal privado de desligamento (Diretoria e RH/DP). TI, Compras e o(a)
// gestor(a) recebem só as próprias tarefas por mensagem direta, com o botão Concluir.

const CAB_DESLIG = ['Nome', 'Setor', 'Gestor(a)', 'Usuário do Slack', 'Tipo de desligamento', 'Aviso prévio',
  'Último dia de trabalho', 'Itens com a pessoa', 'Observações', 'Aberto por',
  'Status', 'ID', 'Chave', 'Conversa', 'Origem', 'Pesquisa de saída', 'Pagamento até', 'Listas', 'Criado em'];
const D = { NOME: 0, SETOR: 1, GESTOR: 2, SLACK: 3, TIPO: 4, AVISO: 5, ULTIMO: 6, ITENS: 7, OBS: 8, ABERTO: 9,
  STATUS: 10, ID: 11, CHAVE: 12, THREAD: 13, ORIGEM: 14, PESQ: 15, PAGTO: 16, LISTAS: 17, CRIADO: 18 };

const MODELO_DESLIG_PADRAO = [
  ['Tarefa', 'Responsável', 'Dia', 'Condição'],
  ['Conversa de desligamento com a pessoa e aviso à equipe', 'Gestor', 0, 'Sempre'],
  ['Avisar a contabilidade e emitir os documentos do desligamento', 'RH/DP', 0, 'Sempre'],
  ['Agendar o exame demissional', 'RH/DP', 0, 'Sempre'],
  ['Bloquear o controle de acesso', 'TI', 0, 'Sempre'],
  ['Desativar e-mail e sistemas (app de ordens de serviço e demais)', 'TI', 0, 'Sempre'],
  ['Desativar o Slack', 'TI', 0, 'Slack'],
  ['Recolher o celular corporativo', 'TI', 1, 'Item: Celular'],
  ['Recolher o computador', 'TI', 1, 'Item: Computador'],
  ['Reorganizar a escala e repassar rotinas, clientes e pendências', 'Gestor', 1, 'Sempre'],
  ['Recolher o uniforme e conferir o estado', 'Compras', 3, 'Item: Uniforme'],
  ['Recolher o EPI e conferir o estado', 'Compras', 3, 'Item: EPI'],
  ['Recolher e conferir as ferramentas', 'Compras', 3, 'Item: Ferramentas'],
  ['Recolher o crachá / cartão do controle de acesso', 'Compras', 3, 'Item: Crachá ou controle de acesso'],
  ['Informar ao Financeiro os itens não devolvidos e o valor de cada um', 'Compras', 3, 'Sempre'],
  ['Enviar à contabilidade: frequência, descontos, exame demissional e tipo de desligamento', 'RH/DP', 4, 'Sempre'],
  ['Cancelar os benefícios: plano de saúde, vale-alimentação, vale-transporte (se houver) e cartão-benefício', 'RH/DP', 5, 'Sempre'],
  ['Conferir o exame demissional (ASO) arquivado', 'RH/DP', 5, 'Sempre'],
  ['Conferir o cálculo e colher a assinatura do termo de rescisão', 'RH/DP', 8, 'Sempre'],
  ['Pagar a rescisão e entregar as guias (prazo legal: 10 dias)', 'RH/DP', 10, 'Sempre'],
];

const PERGUNTAS_SAIDA = [
  { q: 'exp', texto: 'Como foi sua experiência trabalhando na empresa?', op: ['Ótima', 'Boa', 'Regular', 'Ruim'] },
  { q: 'lid', texto: 'Como você avalia o apoio que recebeu da liderança?', op: ['Ótimo', 'Bom', 'Regular', 'Ruim'] },
  { q: 'volt', texto: 'Você voltaria a trabalhar aqui?', op: ['Sim', 'Talvez', 'Não'] },
];

function canalDeslig_(cfg) { return String(cfg['Canal de desligamento'] || '').trim(); }

/** Cria as colunas que faltam sem renomear as que o formulário já usa. */
function garantirColunasDeslig_(ss) {
  const aba = obterOuCriarAba_(ss, ABAS.DESLIG);
  const n = aba.getLastColumn();
  if (n < CAB_DESLIG.length) {
    aba.getRange(1, n + 1, 1, CAB_DESLIG.length - n).setValues([CAB_DESLIG.slice(n)]);
    formatarCabecalho_(aba, CAB_DESLIG.length);
  }
  const mod = obterOuCriarAba_(ss, ABAS.MODELO_DESLIG);
  if (mod.getLastRow() === 0) {
    mod.getRange(1, 1, MODELO_DESLIG_PADRAO.length, 4).setValues(MODELO_DESLIG_PADRAO);
    formatarCabecalho_(mod, 4);
    mod.setColumnWidth(1, 560).setColumnWidth(2, 120).setColumnWidth(3, 60).setColumnWidth(4, 240);
  }
}

function lerDeslig_() {
  const aba = SpreadsheetApp.getActive().getSheetByName(ABAS.DESLIG);
  if (!aba || aba.getLastRow() < 2) return [];
  return aba.getRange(2, 1, aba.getLastRow() - 1, CAB_DESLIG.length).getValues()
    .map(function (v, i) { return { linha: i + 2, v: v }; });
}

function lerModeloDeslig_() {
  const aba = SpreadsheetApp.getActive().getSheetByName(ABAS.MODELO_DESLIG);
  const linhas = aba && aba.getLastRow() > 1 ? aba.getRange(2, 1, aba.getLastRow() - 1, 4).getValues() : MODELO_DESLIG_PADRAO.slice(1);
  return linhas.filter(function (r) { return String(r[0]).trim(); })
    .map(function (r) { return { tarefa: String(r[0]).trim(), resp: String(r[1]).trim(), dia: Number(r[2]) || 0, cond: String(r[3] || 'Sempre').trim() }; });
}

/** Registro do desligamento com o formato de um colaborador (para reaproveitar responsáveis, permissões e aba Início). */
function colabDeDeslig_(d) {
  const l = new Array(CAB_COLAB.length).fill('');
  l[C.NOME] = d[D.NOME]; l[C.SETOR] = d[D.SETOR]; l[C.GESTOR] = d[D.GESTOR]; l[C.NOVATO] = d[D.SLACK];
  l[C.ID] = d[D.ID]; l[C.CHAVE] = d[D.CHAVE]; l[C.THREAD] = d[D.THREAD]; l[C.STATUS] = 'Desligamento'; l[C.INICIO] = d[D.ULTIMO];
  l.deslig = true;
  return l;
}

/** Colaborador ou desligamento a partir do ID da tarefa. */
function registroPorId_(id) {
  const ss = SpreadsheetApp.getActive();
  if (/^DES-/.test(String(id))) {
    const aba = ss.getSheetByName(ABAS.DESLIG);
    const linha = aba ? buscarLinha_(aba, D.ID, id) : 0;
    if (!linha) return null;
    const d = aba.getRange(linha, 1, 1, CAB_DESLIG.length).getValues()[0];
    return { linha: linha, v: colabDeDeslig_(d), d: d, deslig: true };
  }
  const abaC = ss.getSheetByName(ABAS.COLAB);
  const lc = buscarLinha_(abaC, C.ID, id);
  return lc ? { linha: lc, v: abaC.getRange(lc, 1, 1, CAB_COLAB.length).getValues()[0] } : null;
}

/** Prazo de uma tarefa do desligamento: dia corrido a partir do último dia, antecipado para dia útil. */
function prazoDeslig_(ultimo, dia) {
  const base = zerarHora_(ultimo);
  if (!dia) return base;
  const d = dataCorrida_(base, dia);
  const p = ehDiaUtil_(d) ? d : diaUtilAnterior_(d);
  return p < base ? base : p;
}

function temItem_(itens, nome) { return semAcento_(itens).indexOf(semAcento_(nome)) !== -1; }

function podeDesligar_(usuario, cfg) {
  return idsSlack_(cfg['Diretoria']).concat(idsSlack_(cfg['RH/DP']), idsSlack_(cfg['Podem concluir qualquer tarefa'])).indexOf(usuario) !== -1;
}

/** Processa as linhas novas da aba Desligamentos (formulário Offboarding). */
function processarDesligamentos_(cfg) {
  const aba = SpreadsheetApp.getActive().getSheetByName(ABAS.DESLIG);
  if (!aba) return;
  lerDeslig_().forEach(function (r) {
    const d = r.v;
    if (!String(d[D.NOME]).trim() || String(d[D.STATUS]).trim()) return;
    LOG_.pessoa = String(d[D.NOME]);
    const aberto = idSlack_(d[D.ABERTO]);
    const rh = idsSlack_(cfg['RH/DP']);
    if (!podeDesligar_(aberto, cfg)) {
      aba.getRange(r.linha, D.STATUS + 1).setValue('Recusado');
      if (aberto) postar_(cfg, { channel: aberto, text: ':no_entry: Só a Diretoria e o RH/DP podem abrir um desligamento. O pedido de *' + d[D.NOME] + '* não foi registrado.' });
      rh.forEach(function (id) { postar_(cfg, { channel: id, text: ':warning: ' + (aberto ? '<@' + aberto + '>' : 'Alguém') + ' tentou abrir um desligamento (*' + d[D.NOME] + '*) pelo formulário Offboarding. Nada foi criado.' }); });
      log_('Sistema', 'Desligamento recusado', 'Aberto por ' + (aberto ? '<@' + aberto + '>' : '?') + ': sem permissão', 'Recusado');
      return;
    }
    const ultimo = lerData_(d[D.ULTIMO]);
    if (!ultimo || !canalDeslig_(cfg)) {
      aba.getRange(r.linha, D.STATUS + 1).setValue(!ultimo ? 'Erro: último dia inválido' : 'Erro: canal de desligamento não configurado');
      rh.concat(aberto ? [aberto] : []).forEach(function (id) { postar_(cfg, { channel: id, text: ':warning: O desligamento de *' + d[D.NOME] + '* não foi gerado: ' +
        (!ultimo ? 'confira o último dia de trabalho na aba Desligamentos e apague o texto da coluna Status para tentar de novo.' : 'falta o "Canal de desligamento" na Config.') }); });
      return;
    }
    criarDesligamento_(cfg, aba, r.linha, d, 'Formulário Offboarding');
  });
  LOG_.pessoa = '';
}

/** Cria tarefas, conversa no canal privado, mensagens diretas e a decisão da pesquisa de saída. */
function criarDesligamento_(cfg, aba, linha, d, origem) {
  const abaT = SpreadsheetApp.getActive().getSheetByName(ABAS.TAREFAS);
  const ultimo = zerarHora_(lerData_(d[D.ULTIMO]));
  const id = 'DES-' + Utilities.formatDate(new Date(), tz_(), 'yyMMdd') + '-' + linha;
  d[D.ID] = id; d[D.CHAVE] = novaChave_(); d[D.STATUS] = 'Em andamento'; d[D.ORIGEM] = origem;
  d[D.PAGTO] = prazoDeslig_(ultimo, 10); d[D.CRIADO] = new Date();
  const l = colabDeDeslig_(d);
  const p = pessoasDoColab_(l, cfg);
  const novas = lerModeloDeslig_().filter(function (m) {
    if (/^item:/i.test(m.cond)) return temItem_(d[D.ITENS], m.cond.replace(/^item:\s*/i, ''));
    return true;
  }).map(function (m) {
    return [id, d[D.NOME], d[D.SETOR], 'Desligamento', m.tarefa, m.resp, quem_(m.resp, p), prazoDeslig_(ultimo, m.dia), false, '', '', novaChave_(), ''];
  }).sort(function (a, b) { return a[T.PRAZO] - b[T.PRAZO]; });
  if (novas.length) {
    const ini = abaT.getLastRow() + 1;
    abaT.getRange(ini, 1, novas.length, CAB_TAREFAS.length).setValues(novas);
    abaT.getRange(ini, T.OK + 1, novas.length, 1).insertCheckboxes();
    abaT.getRange(ini, T.PRAZO + 1, novas.length, 1).setNumberFormat('dd/mm/yyyy');
  }
  const r = postar_(cfg, { channel: canalDeslig_(cfg), text: 'Desligamento: ' + d[D.NOME], blocks: blocosCabecalhoDeslig_(d) });
  d[D.THREAD] = r && r.ok ? r.ts : '';
  aba.getRange(linha, 1, 1, CAB_DESLIG.length).setValues([d]);
  aba.getRange(linha, D.THREAD + 1).setNumberFormat('@').setValue(d[D.THREAD]);
  aba.getRange(linha, D.PAGTO + 1).setNumberFormat('dd/mm/yyyy');
  log_('Sistema', 'Desligamento aberto', id + ' · ' + d[D.TIPO] + ' · último dia ' + fmt_(ultimo) + ' · pagamento até ' + fmt_(d[D.PAGTO]) + ' · ' + novas.length + ' tarefa(s) · ' + origem);
  if (!d[D.THREAD]) return d;
  postarListaDeslig_(cfg, aba, linha, d, ':outbox_tray: *Checklist do desligamento* — clique em *Concluir* quando fizer:', novas, hoje_(), false);
  pedirDecisaoPesquisa_(cfg, d);
  return d;
}

function blocosCabecalhoDeslig_(d) {
  const ultimo = lerData_(d[D.ULTIMO]);
  return [{ type: 'section', text: { type: 'mrkdwn', text:
    ':wave: *Desligamento: ' + d[D.NOME] + '*\n' + (d[D.SETOR] || '-') + ' · ' + (d[D.TIPO] || '-') + (d[D.AVISO] ? ' · aviso prévio: ' + d[D.AVISO] : '') + '\n' +
    ':calendar: Último dia: *' + (ultimo ? fmt_(ultimo) : '-') + '*  ·  Pagamento até: *' + (d[D.PAGTO] instanceof Date ? fmt_(d[D.PAGTO]) : '-') + '*\n' +
    ':bust_in_silhouette: Gestor(a): ' + mencionar_(d[D.GESTOR]) + '  ·  aberto por ' + mencionar_(d[D.ABERTO]) } }]
    .concat(String(d[D.ITENS] || '').trim() ? [{ type: 'context', elements: [{ type: 'mrkdwn', text: 'Itens com a pessoa: ' + d[D.ITENS] }] }] : [])
    .concat(String(d[D.OBS] || '').trim() ? [{ type: 'context', elements: [{ type: 'mrkdwn', text: 'Observações: ' + String(d[D.OBS]).slice(0, 500) }] }] : []);
}

/** Tarefas de TI, Compras e gestor(a) vão por mensagem direta; RH/DP conclui na conversa do canal privado. */
function destinosDeslig_(t, l, cfg) {
  const resp = String(t[T.RESP]).trim();
  if (['Gestor', 'TI', 'Compras'].indexOf(resp) === -1) return [];
  return autorizados_(resp, l, cfg).responsaveis;
}

function postarListaDeslig_(cfg, aba, linha, d, titulo, tarefas, hoje, lembrete) {
  const l = colabDeDeslig_(d);
  const pessoas = pessoasDoColab_(l, cfg);
  aposentarListasDeslig_(cfg, aba, linha, d, hoje);
  const porDM = {}, viaDM = {};
  tarefas.forEach(function (t) {
    destinosDeslig_(t, l, cfg).forEach(function (id) { (porDM[id] = porDM[id] || []).push(t); viaDM[String(t[T.CHAVE])] = true; });
  });
  const blocos = [{ type: 'section', text: { type: 'mrkdwn', text: titulo } }];
  tarefas.slice(0, 40).forEach(function (t) {
    const txt = iconePrazo_(t[T.PRAZO], hoje) + '  ' + t[T.TAREFA] + '\n:bust_in_silhouette: ' + quem_(t[T.RESP], pessoas);
    if (viaDM[String(t[T.CHAVE])]) blocos.push({ type: 'section', block_id: 't:' + t[T.CHAVE], text: { type: 'mrkdwn', text: txt + '  ·  :incoming_envelope: _enviada por mensagem direta_' } });
    else blocos.push({ type: 'section', block_id: 't:' + t[T.CHAVE], text: { type: 'mrkdwn', text: txt },
      accessory: { type: 'button', action_id: 'concluir', style: 'primary', value: String(t[T.CHAVE]), text: { type: 'plain_text', text: '✅ Concluir' } } });
  });
  const listas = { th: '', k: tarefas.slice(0, 45).map(function (t) { return t[T.CHAVE]; }).join(','), dm: [] };
  const r = postar_(cfg, { channel: canalDeslig_(cfg), thread_ts: String(d[D.THREAD]), text: (lembrete ? 'Lembrete — ' : '') + 'Desligamento de ' + d[D.NOME], blocks: blocos.slice(0, 50) });
  if (r && r.ok) listas.th = r.ts;
  Object.keys(porDM).forEach(function (id) {
    const rr = postar_(cfg, { channel: id, text: (lembrete ? 'Lembrete — ' : '') + 'Suas tarefas no desligamento de ' + primeiroNome_(d[D.NOME]),
      blocks: blocosDMDeslig_(porDM[id], hoje, d, lembrete) });
    if (rr && rr.ok) listas.dm.push([rr.channel, rr.ts, porDM[id].slice(0, 45).map(function (t) { return t[T.CHAVE]; }).join(',')]);
  });
  const valor = JSON.stringify(listas);
  aba.getRange(linha, D.LISTAS + 1).setValue(valor);
  d[D.LISTAS] = valor;
}

function blocosDMDeslig_(tarefas, hoje, d, lembrete) {
  const blocos = [{ type: 'section', text: { type: 'mrkdwn', text: (lembrete ? ':bell: *Lembrete de ' + fmt_(hoje) + '*\n' : '') +
    ':outbox_tray: *Desligamento de ' + d[D.NOME] + '* (' + (d[D.SETOR] || '-') + ') — suas tarefas\n' +
    'Último dia de trabalho: *' + fmt_(lerData_(d[D.ULTIMO])) + '*. Clique em *Concluir* quando fizer.' } }];
  tarefas.slice(0, 40).forEach(function (t) {
    blocos.push({ type: 'section', block_id: 't:' + t[T.CHAVE], text: { type: 'mrkdwn', text: iconePrazo_(t[T.PRAZO], hoje) + '  ' + t[T.TAREFA] },
      accessory: { type: 'button', action_id: 'concluir', style: 'primary', value: String(t[T.CHAVE]), text: { type: 'plain_text', text: '✅ Concluir' } } });
  });
  blocos.push({ type: 'context', elements: [{ type: 'mrkdwn', text: '_Mensagem só para você. Assunto sigiloso: trate só com o RH/DP e a Diretoria._' }] });
  return blocos.slice(0, 50);
}

function aposentarListasDeslig_(cfg, aba, linha, d, hoje, aviso) {
  let listas; try { listas = JSON.parse(String(d[D.LISTAS] || '')); } catch (e) { return; }
  if (!listas) return;
  const porChave = mapaTarefas_();
  const texto = aviso || ':arrows_counterclockwise: _Lista substituída em ' + fmt_(hoje) + '. Para concluir, use a mensagem mais recente._';
  if (listas.th) slack_(cfg, 'chat.update', { channel: canalDeslig_(cfg), ts: listas.th, text: 'Lista atualizada',
    blocks: blocosAposentados_(String(listas.k || '').split(',').filter(String), porChave, texto) });
  (listas.dm || []).forEach(function (x) {
    slack_(cfg, 'chat.update', { channel: x[0], ts: x[1], text: 'Lista atualizada', blocks: blocosAposentados_(String(x[2]).split(',').filter(String), porChave, texto) });
  });
  aba.getRange(linha, D.LISTAS + 1).setValue('');
  d[D.LISTAS] = '';
}

/** Lembrete diário dos desligamentos em andamento (chamado pelo lembreteDiario). */
function lembretesDeslig_(cfg, hoje) {
  const aba = SpreadsheetApp.getActive().getSheetByName(ABAS.DESLIG);
  if (!aba || !canalDeslig_(cfg)) return 0;
  const todas = lerTarefas_(SpreadsheetApp.getActive().getSheetByName(ABAS.TAREFAS));
  const amanha = somarDias_(hoje, 1);
  let n = 0;
  lerDeslig_().forEach(function (r) {
    const d = r.v;
    if (d[D.STATUS] !== 'Em andamento' || !String(d[D.THREAD]).trim()) return;
    if (emTeste_() && !ehRegistroTeste_(d[D.NOME])) return;
    LOG_.pessoa = String(d[D.NOME]); n++;
    const pend = todas.map(function (t) { return t.v; }).filter(function (t) { return t[T.ID] === d[D.ID] && pendente_(t); })
      .sort(function (a, b) { return a[T.PRAZO] - b[T.PRAZO]; });
    const vencendo = pend.filter(function (t) { return t[T.PRAZO] instanceof Date && zerarHora_(t[T.PRAZO]) <= amanha; });
    if (vencendo.length) postarListaDeslig_(cfg, aba, r.linha, d, ':bell: *Lembrete de ' + fmt_(hoje) + '* — desligamento de *' + d[D.NOME] +
      '* · pagamento até *' + fmt_(d[D.PAGTO]) + '*', vencendo, hoje, true);
    // Perto do pagamento com algo pendente: alerta RH/DP e Diretoria
    const faltam = d[D.PAGTO] instanceof Date ? diasEntre_(hoje, d[D.PAGTO]) : 99;
    const travando = pend.filter(function (t) { return !/^Pagar a rescis/i.test(String(t[T.TAREFA])); });
    if (faltam <= 2 && faltam >= 0 && travando.length) {
      const txt = ':rotating_light: *Pagamento da rescisão de ' + d[D.NOME] + ' até ' + fmt_(d[D.PAGTO]) + '.* Ainda pendente:\n' +
        travando.slice(0, 10).map(function (t) { return '• ' + t[T.TAREFA] + ' — ' + t[T.QUEM]; }).join('\n');
      postar_(cfg, { channel: canalDeslig_(cfg), thread_ts: String(d[D.THREAD]), text: txt + '\n' + mencionar_(cfg['RH/DP']) });
      idsSlack_(cfg['Diretoria']).forEach(function (id) { postar_(cfg, { channel: id, text: txt }); });
    }
  });
  LOG_.pessoa = '';
  return n;
}

/** Depois de cada conclusão: se não sobrou nada, encerra o desligamento. */
function verificarFimDeslig_(cfg, id) {
  if (!/^DES-/.test(String(id))) return;
  const reg = registroPorId_(id);
  if (!reg || reg.d[D.STATUS] !== 'Em andamento') return;
  const pend = lerTarefas_(SpreadsheetApp.getActive().getSheetByName(ABAS.TAREFAS)).filter(function (t) { return t.v[T.ID] === id && pendente_(t.v); });
  if (pend.length) return;
  const aba = SpreadsheetApp.getActive().getSheetByName(ABAS.DESLIG);
  aba.getRange(reg.linha, D.STATUS + 1).setValue('Concluído');
  postar_(cfg, { channel: canalDeslig_(cfg), thread_ts: String(reg.d[D.THREAD]), text: ':white_check_mark: *Desligamento de ' + reg.d[D.NOME] + ' concluído* em ' + fmt_(hoje_()) + '. Todas as tarefas foram feitas.' });
  LOG_.pessoa = String(reg.d[D.NOME]);
  log_('Decisão', 'Desligamento concluído', 'Todas as tarefas feitas');
}

// ---------- Pesquisa de saída (a critério da Diretoria) ----------

function slackProprioDeslig_(d, cfg) {
  const id = idSlack_(d[D.SLACK]);
  if (!id) return '';
  const mapa = compartilhadosPorSetor_(cfg);
  return Object.keys(mapa).map(function (k) { return mapa[k]; }).indexOf(id) === -1 ? id : '';
}

function pedirDecisaoPesquisa_(cfg, d) {
  const alvos = idsSlack_(cfg['Diretoria']).length ? idsSlack_(cfg['Diretoria']) : idsSlack_(cfg['RH/DP']);
  alvos.forEach(function (id) { postar_(cfg, { channel: id, text: 'Pesquisa de saída — ' + d[D.NOME], blocks: blocosDecisaoPesquisa_(d, cfg) }); });
}

function blocosDecisaoPesquisa_(d, cfg) {
  const proprio = slackProprioDeslig_(d, cfg);
  const v = function (o) { return JSON.stringify({ c: String(d[D.CHAVE]), o: o }); };
  const botoes = proprio ?
    [{ type: 'button', action_id: 'des_pesq_enviar', style: 'primary', value: v('enviar'), text: { type: 'plain_text', text: 'Enviar pesquisa' } },
     { type: 'button', action_id: 'des_pesq_nao', value: v('nao'), text: { type: 'plain_text', text: 'Não enviar pesquisa' } }] :
    [{ type: 'button', action_id: 'des_pesq_presencial', style: 'primary', value: v('presencial'), text: { type: 'plain_text', text: 'Aplicar pessoalmente (RH/DP)' } },
     { type: 'button', action_id: 'des_pesq_nao', value: v('nao'), text: { type: 'plain_text', text: 'Não aplicar' } }];
  return [
    { type: 'section', text: { type: 'mrkdwn', text: ':memo: *Pesquisa de saída — ' + d[D.NOME] + '*\n' + (d[D.SETOR] || '-') + ' · ' + (d[D.TIPO] || '-') +
      ' · último dia ' + fmt_(lerData_(d[D.ULTIMO])) + '\n' + (proprio ? 'Enviar a pesquisa de saída (3 perguntas, 1 clique cada) por mensagem direta?' :
      '_A pessoa usa o usuário compartilhado do setor ou não tem Slack: a pesquisa só pode ser aplicada pessoalmente pelo RH/DP._') } },
    { type: 'actions', block_id: 'pesq:' + d[D.CHAVE], elements: botoes },
  ];
}

function cliquePesqSaida_(cfg, payload, acao) {
  let v; try { v = JSON.parse(acao.value); } catch (e) { return; }
  const usuario = payload.user.id;
  const quem = idsSlack_(cfg['Diretoria']).length ? idsSlack_(cfg['Diretoria']) : idsSlack_(cfg['RH/DP']);
  if (quem.concat(idsSlack_(cfg['Podem concluir qualquer tarefa'])).indexOf(usuario) === -1) {
    LOG_.resultado = 'Recusado: sem permissão'; efemera_(cfg, payload, ':no_entry: A decisão sobre a pesquisa de saída é da Diretoria.'); return;
  }
  const aba = SpreadsheetApp.getActive().getSheetByName(ABAS.DESLIG);
  const r = lerDeslig_().filter(function (x) { return mesmaChave_(x.v[D.CHAVE], v.c); })[0];
  if (!r) return;
  const d = r.v;
  LOG_.pessoa = String(d[D.NOME]);
  const fim = function (txt) {
    slack_(cfg, 'chat.update', { channel: payload.channel.id, ts: payload.message.ts, text: 'Pesquisa de saída — ' + d[D.NOME],
      blocks: [payload.message.blocks[0], { type: 'context', elements: [{ type: 'mrkdwn', text: txt }] }] });
  };
  if (String(d[D.PESQ]).trim()) { LOG_.resultado = 'Já decidido'; fim(':heavy_check_mark: Já decidido: ' + d[D.PESQ]); return; }
  const hoje = hoje_();
  let registro, aviso;
  if (v.o === 'enviar') {
    const id = slackProprioDeslig_(d, cfg);
    if (!id) return;
    postar_(cfg, { channel: id, text: 'Pesquisa de saída', blocks: blocosPesquisaSaida_(d, false) });
    registro = 'Enviada em ' + fmt_(hoje) + ' (decisão de <@' + usuario + '>)';
    aviso = ':memo: Pesquisa de saída *enviada* à pessoa (decisão de <@' + usuario + '>). O Slack dela será desativado no dia seguinte ao último dia.';
    adiarSlackDeslig_(d);
  } else if (v.o === 'presencial') {
    registro = 'Presencial pelo RH/DP (decisão de <@' + usuario + '>)';
    aviso = ':memo: Pesquisa de saída *presencial*: ' + mencionar_(cfg['RH/DP']) + ', aplique as perguntas abaixo com a pessoa e clique nas respostas dela.';
  } else {
    registro = 'Não enviar (decisão de <@' + usuario + '>)';
    aviso = ':memo: Pesquisa de saída: *não será enviada* (decisão de <@' + usuario + '>).';
  }
  aba.getRange(r.linha, D.PESQ + 1).setValue(registro);
  fim(':heavy_check_mark: ' + registro);
  postar_(cfg, { channel: canalDeslig_(cfg), thread_ts: String(d[D.THREAD]), text: aviso });
  if (v.o === 'presencial') postar_(cfg, { channel: canalDeslig_(cfg), thread_ts: String(d[D.THREAD]), text: 'Pesquisa de saída (presencial)', blocks: blocosPesquisaSaida_(d, true) });
  LOG_.detalhe = registro;
  log_('Decisão', 'Pesquisa de saída', registro);
}

/** Com pesquisa enviada, o Slack da pessoa só é desativado no dia seguinte ao último dia. */
function adiarSlackDeslig_(d) {
  const abaT = SpreadsheetApp.getActive().getSheetByName(ABAS.TAREFAS);
  lerTarefas_(abaT).forEach(function (t) {
    if (t.v[T.ID] !== d[D.ID] || !pendente_(t.v) || !/^Desativar o Slack/i.test(String(t.v[T.TAREFA]))) return;
    abaT.getRange(t.linha, T.TAREFA + 1).setValue('Desativar o Slack (depois da pesquisa de saída)');
    abaT.getRange(t.linha, T.PRAZO + 1).setValue(prazoDeslig_(lerData_(d[D.ULTIMO]), 1));
  });
}

function blocosPesquisaSaida_(d, pessoal) {
  const nome1 = primeiroNome_(d[D.NOME]);
  const blocos = [{ type: 'section', text: { type: 'mrkdwn', text: pessoal ?
    ':memo: *Pesquisa de saída — ' + d[D.NOME] + '* (aplicada pessoalmente)\nPergunte à pessoa e clique na resposta dela.' :
    ':wave: Olá, ' + nome1 + '! Obrigado pelo tempo que passou com a gente.\nSão 3 perguntas rápidas, de 1 clique, e *opcionais*. As respostas vão só para a Diretoria e o RH/DP.' } }];
  PERGUNTAS_SAIDA.forEach(function (pg) {
    blocos.push({ type: 'section', block_id: 'sq:' + pg.q, text: { type: 'mrkdwn', text: '*' + pg.texto + '*' } });
    blocos.push({ type: 'actions', block_id: 'sa:' + pg.q, elements: pg.op.map(function (o, i) {
      return { type: 'button', action_id: 'saida_resp_' + i, value: JSON.stringify({ c: String(d[D.CHAVE]), q: pg.q, a: o, p: pessoal ? 1 : 0 }), text: { type: 'plain_text', text: o } };
    }) });
  });
  return blocos;
}

function cliqueRespSaida_(cfg, payload, acao) {
  let v; try { v = JSON.parse(acao.value); } catch (e) { return; }
  const usuario = payload.user.id;
  const r = lerDeslig_().filter(function (x) { return mesmaChave_(x.v[D.CHAVE], v.c); })[0];
  const pg = PERGUNTAS_SAIDA.filter(function (x) { return x.q === v.q; })[0];
  if (!r || !pg) return;
  const d = r.v;
  LOG_.pessoa = String(d[D.NOME]); LOG_.detalhe = 'Pesquisa de saída: ' + pg.texto;
  const permitido = v.p ? idsSlack_(cfg['RH/DP']).concat(idsSlack_(cfg['Podem concluir qualquer tarefa'])).indexOf(usuario) !== -1 : slackProprioDeslig_(d, cfg) === usuario;
  if (!permitido) { LOG_.resultado = 'Recusado: sem permissão'; efemera_(cfg, payload, ':no_entry: Esta pesquisa é de outra pessoa.'); return; }
  const fb = SpreadsheetApp.getActive().getSheetByName(ABAS.FEEDBACK);
  const linhas = fb.getLastRow() > 1 ? fb.getRange(2, 1, fb.getLastRow() - 1, CAB_FEEDBACK.length).getValues() : [];
  const desta = linhas.filter(function (x) { return x[1] === d[D.ID] && x[3] === 'Saída'; });
  const anterior = desta.filter(function (x) { return x[6] === pg.texto; })[0];
  const marca = anterior ? ':heavy_check_mark: Já respondida: *' + anterior[7] + '*' : ':heavy_check_mark: ' + (v.p ? 'Registrado: *' : 'Sua resposta: *') + v.a + '*';
  const blocos = (payload.message.blocks || []).map(function (b) { return b.block_id === 'sa:' + v.q ? { type: 'context', block_id: b.block_id, elements: [{ type: 'mrkdwn', text: marca }] } : b; });
  slack_(cfg, 'chat.update', { channel: payload.channel.id, ts: payload.message.ts, blocks: blocos, text: payload.message.text || 'Pesquisa de saída' });
  if (anterior) { LOG_.resultado = 'Já respondida'; return; }
  fb.appendRow([new Date(), d[D.ID], d[D.NOME], 'Saída', '<@' + usuario + '>' + (v.p ? ' (aplicada pessoalmente)' : ''), 'pessoa desligada', pg.texto, v.a]);
  if (desta.length + 1 >= PERGUNTAS_SAIDA.length) {
    const resp = desta.map(function (x) { return x[6] + ' *' + x[7] + '*'; }).concat([pg.texto + ' *' + v.a + '*']);
    if (!v.p) postar_(cfg, { channel: payload.channel.id, text: ':pray: Obrigado, ' + primeiroNome_(d[D.NOME]) + '! Suas respostas foram registradas. Desejamos sucesso no seu caminho.' });
    postar_(cfg, { channel: canalDeslig_(cfg), thread_ts: String(d[D.THREAD]), text: ':memo: *Pesquisa de saída respondida*\n' + resp.map(function (x) { return '• ' + x; }).join('\n') });
    log_('Sistema', 'Pesquisa de saída respondida', resp.length + ' resposta(s)');
  }
}

// ---------- Entrada pela integração (botão Encerrar, depois do início) ----------

/** Itens entregues na integração, a partir das tarefas concluídas. */
function itensEntregues_(idColab) {
  const regras = [[/uniforme/i, 'Uniforme'], [/\bEPI\b/, 'EPI'], [/celular/i, 'Celular'], [/computador/i, 'Computador'],
    [/ferramenta/i, 'Ferramentas'], [/controle de acesso|crach/i, 'Crachá ou controle de acesso']];
  const tem = {};
  lerTarefas_(SpreadsheetApp.getActive().getSheetByName(ABAS.TAREFAS)).forEach(function (t) {
    if (t.v[T.ID] !== idColab || t.v[T.OK] !== true) return;
    regras.forEach(function (r) { if (r[0].test(String(t.v[T.TAREFA]))) tem[r[1]] = true; });
  });
  return regras.map(function (r) { return r[1]; }).filter(function (n) { return tem[n]; }).join(', ');
}

function desligamentoDaIntegracao_(cfg, l, motivo, usuario) {
  if (!canalDeslig_(cfg)) return null;
  const aba = obterOuCriarAba_(SpreadsheetApp.getActive(), ABAS.DESLIG);
  if (aba.getLastRow() === 0) garantirColunasDeslig_(SpreadsheetApp.getActive());
  const linha = aba.getLastRow() + 1;
  const d = new Array(CAB_DESLIG.length).fill('');
  d[D.NOME] = l[C.NOME]; d[D.SETOR] = normalizarSetor_(l[C.SETOR]) || l[C.SETOR]; d[D.GESTOR] = l[C.GESTOR];
  d[D.SLACK] = l[C.NOVATO]; d[D.TIPO] = motivo === 'pedido' ? 'Pedido de demissão' : 'Término da experiência';
  d[D.AVISO] = ''; d[D.ULTIMO] = hoje_(); d[D.ITENS] = itensEntregues_(l[C.ID]);
  d[D.OBS] = 'Encerramento da integração ' + l[C.ID] + ' (' + MOTIVOS[motivo] + ')'; d[D.ABERTO] = usuario;
  aba.getRange(linha, 1, 1, CAB_DESLIG.length).setValues([d]);
  return criarDesligamento_(cfg, aba, linha, d, 'Integração ' + l[C.ID]);
}

/** Desfazer o encerramento cancela o desligamento aberto por ele. */
function cancelarDesligDaIntegracao_(cfg, l, usuario) {
  const aba = SpreadsheetApp.getActive().getSheetByName(ABAS.DESLIG);
  if (!aba) return;
  lerDeslig_().forEach(function (r) {
    const d = r.v;
    if (d[D.STATUS] !== 'Em andamento' || d[D.ORIGEM] !== 'Integração ' + l[C.ID]) return;
    const abaT = SpreadsheetApp.getActive().getSheetByName(ABAS.TAREFAS);
    lerTarefas_(abaT).forEach(function (t) { if (t.v[T.ID] === d[D.ID] && pendente_(t.v)) abaT.getRange(t.linha, T.SIT + 1).setValue('Cancelada'); });
    aposentarListasDeslig_(cfg, aba, r.linha, d, hoje_(), ':no_entry_sign: _Desligamento cancelado: o encerramento da integração foi desfeito._');
    aba.getRange(r.linha, D.STATUS + 1).setValue('Cancelado');
    postar_(cfg, { channel: canalDeslig_(cfg), thread_ts: String(d[D.THREAD]), text: ':leftwards_arrow_with_hook: Desligamento cancelado: o encerramento da integração foi desfeito por <@' + usuario + '>.' });
  });
}

// =============================================================
// NR DEPOIS DA EFETIVAÇÃO — versão 3.3.1
// =============================================================

function precisaNR_(l, cfg) {
  const setor = normalizarSetor_(l[C.SETOR]);
  return String(cfg['Setores com NR após a efetivação'] || '').split(/\s*,\s*/).filter(String)
    .some(function (x) { return normalizarSetor_(x) === setor; });
}

/** Ações depois de qualquer tarefa concluída (desligamento terminado, perguntas da NR). */
function depoisDeConcluir_(cfg, tv) {
  verificarFimDeslig_(cfg, tv[T.ID]);
  if (tv[T.ETAPA] === 'NR contato' || tv[T.ETAPA] === 'NR concluída') perguntarNR_(cfg, tv);
}

function podeNR_(usuario, cfg) {
  return idsSlack_(cfg['RH/DP']).concat(idsSlack_(cfg['Compras']), idsSlack_(cfg['Podem concluir qualquer tarefa'])).indexOf(usuario) !== -1;
}

function perguntarNR_(cfg, tv) {
  const reg = registroPorId_(tv[T.ID]);
  if (!reg || reg.deslig || !String(reg.v[C.THREAD]).trim()) return;
  const l = reg.v;
  postar_(cfg, { thread_ts: String(l[C.THREAD]), text: 'NR de ' + l[C.NOME],
    blocks: tv[T.ETAPA] === 'NR contato' ? blocosPerguntaNR_(l) : blocosVencimentoNR_(l, 'Curso concluído? Informe o *vencimento* da NR:') });
}

function blocosPerguntaNR_(l) {
  return [
    { type: 'section', text: { type: 'mrkdwn', text: ':construction_worker: *NR-10 / NR-35 de ' + l[C.NOME] + ':* qual a situação?' } },
    { type: 'actions', block_id: 'nr:' + l[C.CHAVE], elements: [
      { type: 'button', action_id: 'nr_possui', style: 'primary', value: String(l[C.CHAVE]), text: { type: 'plain_text', text: 'Já possui (informar vencimento)' } },
      { type: 'button', action_id: 'nr_agendar', value: String(l[C.CHAVE]), text: { type: 'plain_text', text: 'Precisa agendar o curso' } }] },
  ];
}

function blocosVencimentoNR_(l, texto) {
  return [{ type: 'section', block_id: 'nrv:' + l[C.CHAVE], text: { type: 'mrkdwn', text: ':construction_worker: *NR-10 / NR-35 de ' + l[C.NOME] + ':* ' + texto },
    accessory: { type: 'datepicker', action_id: 'nr_venc', placeholder: { type: 'plain_text', text: 'Vencimento' } } }];
}

function cliqueNR_(cfg, payload, acao) {
  const usuario = payload.user.id;
  if (!podeNR_(usuario, cfg)) { LOG_.resultado = 'Recusado: sem permissão'; efemera_(cfg, payload, ':no_entry: Só o RH/DP ou Compras registram a NR.'); return; }
  const chave = acao.value || String(acao.block_id || '').replace(/^nrv?:/, '');
  const c = colabPorChave_(chave);
  if (!c) return;
  const l = c.v, nome1 = primeiroNome_(l[C.NOME]), hoje = hoje_();
  const ss = SpreadsheetApp.getActive();
  const colab = ss.getSheetByName(ABAS.COLAB), abaT = ss.getSheetByName(ABAS.TAREFAS);
  const trocar = function (novos) {
    const blocos = (payload.message.blocks || []).filter(function (b) { return b.block_id !== 'nr:' + chave && b.block_id !== 'nrv:' + chave; })
      .filter(function (b) { return !(b.type === 'section' && /NR-10 \/ NR-35 de/.test(String(b.text && b.text.text)) && novos); }).concat(novos || []);
    slack_(cfg, 'chat.update', { channel: payload.channel.id, ts: payload.message.ts, text: 'NR de ' + l[C.NOME], blocks: blocos });
  };
  if (acao.action_id === 'nr_possui') {
    trocar(blocosVencimentoNR_(l, 'já possui. Informe o *vencimento*:'));
    LOG_.detalhe = 'Já possui NR';
    return;
  }
  if (acao.action_id === 'nr_agendar') {
    const t1 = novaTarefa_(abaT, l, cfg, 'NR agendar', 'Agendar o curso de NR-10 / NR-35 de ' + nome1 + ' com a empresa de treinamento (cerca de 5 dias)', 'RH/DP + Compras', prazoApos_(hoje, 2));
    const t2 = novaTarefa_(abaT, l, cfg, 'NR concluída', 'Confirmar o curso de NR de ' + nome1 + ' concluído e informar o vencimento', 'RH/DP', prazoApos_(hoje, 12));
    colab.getRange(c.linha, C.NR + 1).setValue('Curso a agendar (desde ' + fmt_(hoje) + ')');
    trocar([{ type: 'context', elements: [{ type: 'mrkdwn', text: ':heavy_check_mark: *NR de ' + l[C.NOME] + ':* precisa agendar o curso (registrado por <@' + usuario + '> em ' + fmt_(hoje) + ')' }] }]);
    postarLista_(cfg, colab, c.linha, l, ':construction_worker: *NR de ' + l[C.NOME] + '* — curso a agendar:', [t1, t2], hoje, false, 'NR — ' + l[C.NOME]);
    LOG_.detalhe = 'Precisa agendar o curso';
    marcarStatusPendente_();
    return;
  }
  if (acao.action_id === 'nr_venc') {
    const venc = lerData_(acao.selected_date);
    if (!venc) return;
    colab.getRange(c.linha, C.NR + 1).setValue('Válida até ' + fmt_(venc) + ' (informado por <@' + usuario + '>)');
    let prazo = diaUtilAnterior_(somarDias_(venc, -30));
    if (prazo < hoje) prazo = prazoApos_(hoje, 1);
    const t = novaTarefa_(abaT, l, cfg, 'NR renovação', 'Renovar a NR-10 / NR-35 de ' + nome1 + ' (vence em ' + fmt_(venc) + ')', 'RH/DP + Compras', prazo);
    trocar([{ type: 'context', elements: [{ type: 'mrkdwn', text: ':heavy_check_mark: *NR de ' + l[C.NOME] + ':* válida até *' + fmt_(venc) + '* (por <@' + usuario + '>). ' +
      'Lembrete de renovação em ' + fmt_(t[T.PRAZO]) + '.' }] }]);
    LOG_.detalhe = 'Vencimento ' + fmt_(venc) + ' · renovação em ' + fmt_(t[T.PRAZO]);
    log_('Sistema', 'NR registrada', 'Válida até ' + fmt_(venc));
    marcarStatusPendente_();
  }
}

// =============================================================
// ABA INÍCIO DO APP NO SLACK (App Home) — versões 3.2 / 3.2.1
// =============================================================
// Cada vez que alguém abre a aba Início do app "RH Onboarding", o Slack envia o evento
// app_home_opened e o script monta a tela conforme os papéis da pessoa. Todas as seções
// do papel aparecem sempre (com uma frase quando estão vazias).

function receberEvento_(e) {
  const vazio = ContentService.createTextOutput('');
  let corpo;
  try { corpo = JSON.parse(e.postData.contents); } catch (err) { return vazio; }
  if (corpo.type === 'url_verification') return ContentService.createTextOutput(String(corpo.challenge || ''));
  if (corpo.type !== 'event_callback' || !corpo.event) return vazio;
  // O Slack reenvia o evento se a resposta passar de 3 segundos: cada evento é tratado uma vez só
  if (corpo.event_id) {
    try {
      const cache = CacheService.getScriptCache();
      if (cache.get('ev_' + corpo.event_id)) return vazio;
      cache.put('ev_' + corpo.event_id, '1', 3600);
    } catch (err) { /* segue */ }
  }
  const cfg = lerConfig_(true);
  if (String(cfg['ID do app'] || '').trim() && corpo.api_app_id !== String(cfg['ID do app']).trim()) return vazio;
  const ev = corpo.event;
  if (ev.type === 'app_home_opened' && ev.tab === 'home' && ev.user) {
    LOG_.quem = ev.user; LOG_.id = ev.user;
    try { publicarInicio_(cfg, ev.user, null, null, 'abertura'); }
    catch (err) { registrarErro_('Aba Início', err && err.stack ? err.stack : err); }
    finally { descarregarLog_(true); }
  }
  return vazio;
}

/** Monta e publica a aba Início. aviso = mensagem no topo; pessoa = chave de uma pessoa nova para ver em detalhe. */
function publicarInicio_(cfg, usuario, aviso, pessoa, origem) {
  const t0 = Date.now();
  const montado = blocosInicio_(cfg, usuario, aviso, pessoa);
  const r = slack_(cfg, 'views.publish', { user_id: usuario, view: { type: 'home', blocks: montado.blocos } });
  if (r && !r.ok && /invalid_blocks/.test(String(r.error))) {
    slack_(cfg, 'views.publish', { user_id: usuario, view: { type: 'home', blocks: [{ type: 'section', text: { type: 'mrkdwn',
      text: ':warning: Não consegui montar esta tela agora. Os detalhes estão no "Registro de erros"; avise o responsável pelo sistema.' } }] } });
  }
  if (origem) log_('Acesso', 'Aba Início (' + origem + ')', (Date.now() - t0) + ' ms · ' + (montado.papeis.join(', ') || 'sem papel'),
    r && r.ok ? 'OK' : 'Erro: ' + (r ? r.error : 'sem resposta'));
  return r;
}

function blocosInicio_(cfg, usuario, aviso, pessoaChave) {
  const ss = SpreadsheetApp.getActive();
  const hoje = hoje_();
  const tem = function (valor) { return idsSlack_(valor).indexOf(usuario) !== -1; };
  const ehRH = tem(cfg['RH/DP']), ehDiretoria = tem(cfg['Diretoria']), ehCoringa = tem(cfg['Podem concluir qualquer tarefa']);
  const ehTI = tem(cfg['TI']), ehCompras = tem(cfg['Compras']);
  const panorama = ehRH || ehDiretoria || ehCoringa;

  const colabs = lerColabs_(ss.getSheetByName(ABAS.COLAB)).map(function (c) { return c.v; }).filter(function (l) {
    if (!String(l[C.NOME]).trim() || !String(l[C.ID]).trim()) return false;
    if (emTeste_() && !ehRegistroTeste_(l[C.NOME])) return false;
    return ativo_(l[C.STATUS]) || l[C.STATUS] === 'Encerrando' || l[C.STATUS] === 'Efetivado';
  });
  const ativos = colabs.filter(function (l) { return ativo_(l[C.STATUS]); });
  const porId = {}, porChave = {};
  colabs.forEach(function (l) { porId[l[C.ID]] = l; porChave[String(l[C.CHAVE])] = l; });
  // Desligamentos em andamento: as tarefas entram em "Suas tarefas" e "Atrasadas de todos"
  const desligs = lerDeslig_().map(function (r) { return r.v; }).filter(function (d) {
    return d[D.STATUS] === 'Em andamento' && (!emTeste_() || ehRegistroTeste_(d[D.NOME]));
  });
  desligs.forEach(function (d) { porId[d[D.ID]] = colabDeDeslig_(d); });
  const todasTarefas = lerTarefas_(ss.getSheetByName(ABAS.TAREFAS)).map(function (t) { return t.v; }).filter(function (t) { return porId[t[T.ID]]; });
  const porPrazo = function (a, b) { return (a[T.PRAZO] instanceof Date ? a[T.PRAZO] : 0) - (b[T.PRAZO] instanceof Date ? b[T.PRAZO] : 0); };
  const pendentes = todasTarefas.filter(pendente_).sort(porPrazo);

  const comoGestor = ativos.filter(function (l) { return idsSlack_(l[C.GESTOR]).indexOf(usuario) !== -1; });
  const comoRef = ativos.filter(function (l) {
    return comoGestor.indexOf(l) === -1 && (idsSlack_(l[C.PAD]).indexOf(usuario) !== -1 || idsSlack_(l[C.PAD2]).indexOf(usuario) !== -1);
  });
  const minhas = pendentes.filter(function (t) { return autorizados_(t[T.RESP], porId[t[T.ID]], cfg).responsaveis.indexOf(usuario) !== -1; });

  const papeis = [];
  if (ehDiretoria) papeis.push('Diretoria');
  if (ehRH) papeis.push('RH/DP');
  if (ehCoringa) papeis.push('administrador(a)');
  if (ehTI) papeis.push('TI');
  if (ehCompras) papeis.push('Compras');
  if (comoGestor.length) papeis.push('gestor(a)');
  if (comoRef.length) papeis.push('referência');

  const blocos = [];
  const sec = function (txt, acc) { const b = { type: 'section', text: { type: 'mrkdwn', text: String(txt).slice(0, 2900) } }; if (acc) b.accessory = acc; blocos.push(b); };
  const titulo = function (txt) { blocos.push({ type: 'divider' }); sec('*' + txt + '*'); };
  const ctx = function (txt) { blocos.push({ type: 'context', elements: [{ type: 'mrkdwn', text: txt }] }); };
  const vazio = function (txt) { ctx('_' + txt + '_'); };
  const botao = function (rotulo, acao, valor, pri) { const b = { type: 'button', action_id: acao, value: String(valor), text: { type: 'plain_text', text: rotulo } }; if (pri) b.style = 'primary'; return b; };
  const urlBotao = function (rotulo, id, url) { return url ? { type: 'button', action_id: 'link_' + id, url: url, text: { type: 'plain_text', text: rotulo } } : null; };
  const link = function (l, rotulo) { return urlBotao(rotulo || 'Ver conversa', l[C.CHAVE], linkConversa_(cfg, l[C.THREAD])); };
  const setorDe = function (l) { return (l.deslig ? 'desligamento · ' : '') + (normalizarSetor_(l[C.SETOR]) || l[C.SETOR]); };
  const linhaTarefa = function (t, extra) { const l = porId[t[T.ID]]; return iconePrazo_(t[T.PRAZO], hoje) + '  ' + t[T.TAREFA] + '\n_' + l[C.NOME] + ' · ' + setorDe(l) + (extra || '') + '_'; };
  const especiais = /^(Decisão 1ª fase|Decisão final|Parabéns pendente|Foco 2ª fase|Decisão de escala|Boas-vindas compartilhado|Pesquisa pessoal)/;

  // Topo
  if (aviso) sec(aviso);
  sec('*Olá, <@' + usuario + '>!*');
  ctx('Atualizado em ' + Utilities.formatDate(new Date(), tz_(), 'dd/MM HH:mm') +
    (papeis.length ? ' · você vê esta tela como: *' + papeis.join(', ') + '*' : '') +
    (emTeste_() ? ' · :test_tube: modo de teste (dia simulado ' + fmt_(hoje) + ')' : ''));
  const acoes = [botao('Atualizar', 'inicio_atualizar', 'x')];
  if (ehRH || ehCoringa) acoes.push(botao('Enviar resumo semanal agora', 'inicio_resumo', 'x'));
  if (panorama && ativos.length) acoes.push({ type: 'static_select', action_id: 'inicio_pessoa', placeholder: { type: 'plain_text', text: 'Ver por pessoa' },
    options: ativos.slice(0, 100).map(function (l) { return { text: { type: 'plain_text', text: String(l[C.NOME]).slice(0, 75) }, value: String(l[C.CHAVE]) }; }) });
  blocos.push({ type: 'actions', elements: acoes });

  // Detalhe de uma pessoa (escolhida em "Ver por pessoa")
  const det = panorama && pessoaChave ? porChave[String(pessoaChave)] : null;
  if (det) {
    titulo(':mag: ' + det[C.NOME]);
    sec(setorDe(det) + ' · ' + faseTexto_(det, hoje) + '\n_Gestor(a): ' + mencionar_(det[C.GESTOR]) + ' · referência: ' +
      mencionar_(referenciaAtual_(det, hoje).valor) + ' · fim da fase: ' + fmt_(fimFase_(det)) + ' · próximo marco: ' + proximoMarco_(det, todasTarefas, hoje) + '_', link(det));
    const dele = pendentes.filter(function (t) { return t[T.ID] === det[C.ID]; });
    if (dele.length) dele.slice(0, 6).forEach(function (t) { sec(iconePrazo_(t[T.PRAZO], hoje) + '  ' + t[T.TAREFA] + '\n_Responsável: ' + quem_(t[T.RESP], pessoasDoColab_(det, cfg)) + '_'); });
    else vazio('Nenhuma tarefa pendente.');
    if (dele.length > 6) ctx('…e mais ' + (dele.length - 6) + ' tarefa(s).');
    blocos.push({ type: 'actions', elements: [botao('Fechar detalhe', 'inicio_atualizar', 'x')] });
  }

  if (panorama) {
    const n = function (f) { return colabs.filter(f).length; };
    titulo('Panorama');
    blocos.push({ type: 'section', fields: [
      { type: 'mrkdwn', text: '*Em integração*\n' + ativos.length },
      { type: 'mrkdwn', text: '*1ª fase*\n' + n(function (l) { return l[C.STATUS] === 'Em andamento'; }) },
      { type: 'mrkdwn', text: '*2ª fase*\n' + n(function (l) { return l[C.STATUS] === '2ª fase'; }) },
      { type: 'mrkdwn', text: '*Encerrando*\n' + n(function (l) { return l[C.STATUS] === 'Encerrando'; }) }] });

    if (ehDiretoria || ehRH || ehCoringa) {
      titulo('Desligamentos em andamento (' + desligs.length + ')');
      if (!desligs.length) vazio('Nenhum desligamento em andamento.');
      desligs.slice(0, 5).forEach(function (d) {
        const pend = pendentes.filter(function (t) { return t[T.ID] === d[D.ID]; }).length;
        const faltam = d[D.PAGTO] instanceof Date ? diasEntre_(hoje, d[D.PAGTO]) : null;
        sec((faltam !== null && faltam <= 2 ? ':red_circle: ' : ':white_circle: ') + '*' + d[D.NOME] + '* · ' + (d[D.SETOR] || '-') + ' · ' + (d[D.TIPO] || '-') +
          '\n_Último dia ' + fmt_(lerData_(d[D.ULTIMO])) + ' · pagamento até ' + (d[D.PAGTO] instanceof Date ? fmt_(d[D.PAGTO]) : '-') +
          (faltam !== null ? ' (' + (faltam < 0 ? 'vencido' : faltam === 0 ? 'hoje' : 'em ' + faltam + ' dia(s)') + ')' : '') + ' · ' + pend + ' tarefa(s) pendente(s)_',
          urlBotao('Ver registro', 'd' + d[D.CHAVE], linkConversa_(cfg, d[D.THREAD], canalDeslig_(cfg))));
      });
    }

    const prazos = ativos.map(function (l) { const fatal = fimFase_(l); return { l: l, fatal: fatal, dias: diasEntre_(hoje, fatal) }; })
      .filter(function (x) { return x.dias >= 0 && x.dias <= 10; }).sort(function (a, b) { return a.dias - b.dias; });
    titulo('Prazos legais próximos (' + prazos.length + ')');
    if (!prazos.length) vazio('Nenhum prazo legal (45º ou 90º dia) nos próximos 10 dias.');
    prazos.slice(0, 6).forEach(function (x) {
      const final = x.l[C.STATUS] === '2ª fase';
      sec((x.dias <= 3 ? ':red_circle: ' : ':white_circle: ') + '*' + fmt_(x.fatal) + ' · ' + (final ? '90º' : '45º') + ' dia*  ' + x.l[C.NOME] +
        ': ' + (final ? 'decisão final' : 'decisão da 1ª fase') + ' ainda não registrada\n_' + setorDe(x.l) + ' · gestor(a): ' + mencionar_(x.l[C.GESTOR]) + '_', link(x.l));
    });

    const atrasadas = pendentes.filter(function (t) { return t[T.PRAZO] instanceof Date && zerarHora_(t[T.PRAZO]) < hoje; });
    titulo('Atrasadas de todos (' + atrasadas.length + ')');
    if (!atrasadas.length) vazio('Nenhuma tarefa atrasada. :tada:');
    atrasadas.slice(0, 6).forEach(function (t) {
      const l = porId[t[T.ID]];
      sec(iconePrazo_(t[T.PRAZO], hoje) + '  ' + t[T.TAREFA] + ' — ' + l[C.NOME] + '\n_Responsável: ' + quem_(t[T.RESP], pessoasDoColab_(l, cfg)) + '_',
        botao('Lembrar responsável', 'inicio_lembrar', t[T.CHAVE]));
    });
    if (atrasadas.length > 6) ctx('…e mais ' + (atrasadas.length - 6) + ' atrasada(s). Use "Ver por pessoa" para o detalhe.');
  }

  // Suas tarefas (todos que podem ter tarefas; a Diretoria só vê se tiver alguma)
  if (minhas.length || papeis.some(function (p) { return p !== 'Diretoria'; })) {
    titulo('Suas tarefas (' + minhas.length + ')');
    if (!minhas.length) vazio('Nenhuma tarefa pendente para você.');
    minhas.slice(0, 10).forEach(function (t) {
      const l = porId[t[T.ID]];
      // Tarefas com botões próprios ficam na conversa do canal; a referência não recebe esse link (informações sensíveis)
      const especial = especiais.test(String(t[T.ETAPA]));
      const veConversa = panorama || idsSlack_(l[C.GESTOR]).indexOf(usuario) !== -1;
      const acc = !especial ? botao('✅ Concluir', 'inicio_concluir', t[T.CHAVE], true) : veConversa ? link(l, 'Abrir na conversa') : null;
      sec(linhaTarefa(t, especial && !veConversa ? ' · junto com o(a) gestor(a), que registra no sistema' : ''), acc);
    });
    if (minhas.length > 10) ctx('…e mais ' + (minhas.length - 10) + ' tarefa(s) com prazo mais adiante.');
  }

  // Gestor(a): pessoas que acompanha
  if (comoGestor.length) {
    titulo('Pessoas que você acompanha (' + comoGestor.length + ')');
    comoGestor.slice(0, 8).forEach(function (l) {
      sec('*' + l[C.NOME] + '* · ' + setorDe(l) + ' · ' + faseTexto_(l, hoje) +
        '\n_Referência: ' + mencionar_(referenciaAtual_(l, hoje).valor) + ' · próximo marco: ' + proximoMarco_(l, todasTarefas, hoje) + '_', link(l));
    });
  }

  // Referência (e avaliador): pesquisas, pessoas e concluídas — sem detalhes sensíveis
  const pesquisas = pesquisasPendentes_(ativos, usuario);
  if (comoRef.length || pesquisas.length) {
    titulo('Pesquisas para você responder (' + pesquisas.length + ')');
    if (!pesquisas.length) vazio('Nenhuma pesquisa pendente.');
    pesquisas.slice(0, 5).forEach(function (p) {
      sec(':large_orange_circle: Pesquisa ' + rotuloEtapa_(p.etapa) + ' sobre *' + p.l[C.NOME] + '* (' + p.faltam + ' pergunta(s), 1 clique cada)\n_' + setorDe(p.l) + '_',
        botao('Responder', 'inicio_pesquisa', JSON.stringify({ c: String(p.l[C.CHAVE]), e: p.etapa })));
    });
  }
  if (comoRef.length) {
    titulo('Quem você acompanha como referência (' + comoRef.length + ')');
    comoRef.slice(0, 8).forEach(function (l) {
      const ini = lerData_(l[C.INICIO]);
      sec('*' + l[C.NOME] + '* · ' + setorDe(l) + '\n_' + (ini && ini > hoje ? 'Começa em ' : 'Começou em ') + (ini ? fmt_(ini) : '-') +
        ' · gestor(a): ' + mencionar_(l[C.GESTOR]) + '_', urlBotao('Falar com o(a) gestor(a)', 'g' + l[C.CHAVE], linkPerfil_(cfg, idSlack_(l[C.GESTOR]))));
    });
  }

  // Alertas de pesquisa (14 dias) e decisões (30 dias), a partir da aba Log
  const eventos = (panorama || comoGestor.length) ? eventosRecentes_(30) : [];
  if (panorama || comoGestor.length) {
    const nomes = (panorama ? ativos : comoGestor).map(function (l) { return String(l[C.NOME]); });
    const alertas = eventos.filter(function (e) { return e.tipo === 'Alerta' && diasEntre_(e.data, new Date()) <= 14 && nomes.indexOf(e.pessoa) !== -1; });
    titulo('Alertas de pesquisa (' + alertas.length + ')');
    if (!alertas.length) vazio('Nenhum alerta de pesquisa nos últimos 14 dias.');
    alertas.slice(0, 5).forEach(function (e) {
      const l = ativos.filter(function (x) { return String(x[C.NOME]) === e.pessoa; })[0];
      sec(':red_circle: *' + fmt_(e.data) + '* · *' + e.pessoa + '* — ' + e.acao + ' → ' + e.detalhe + '\n_A sugestão de como agir está na conversa da pessoa nova._', l ? link(l, 'Ver na conversa') : null);
    });
  }
  if (ehDiretoria || ehCoringa) {
    const decisoes = eventos.filter(function (e) { return e.tipo === 'Decisão'; });
    titulo('Decisões registradas (últimos 30 dias)');
    if (!decisoes.length) vazio('Nenhuma decisão registrada nos últimos 30 dias.');
    decisoes.slice(0, 5).forEach(function (e) { sec('*' + fmt_(e.data) + '*  ' + e.pessoa + ' · *' + e.acao + '*\n_' + e.detalhe + '_'); });
  }

  if (comoRef.length) {
    const feitas = todasTarefas.filter(function (t) {
      return t[T.OK] === true && String(t[T.OK_POR]).indexOf(usuario) !== -1 && t[T.OK_EM] instanceof Date && diasEntre_(t[T.OK_EM], hoje) <= 14;
    }).sort(function (a, b) { return b[T.OK_EM] - a[T.OK_EM]; });
    titulo('Concluídas recentemente');
    if (!feitas.length) vazio('Nada concluído nos últimos 14 dias.');
    feitas.slice(0, 5).forEach(function (t) { ctx('~' + t[T.TAREFA] + '~ · ' + porId[t[T.ID]][C.NOME] + ' · ' + fmt_(t[T.OK_EM])); });
    if (!panorama && !comoGestor.length) ctx('Os demais detalhes da integração ficam com a liderança e o RH/DP.');
  }

  if (!papeis.length && !minhas.length) {
    blocos.push({ type: 'divider' });
    sec('Você não tem tarefas nem integrações para acompanhar agora. Quando tiver, elas aparecem aqui.');
  }
  const contato = String(cfg['Contato para dúvidas'] || '').trim();
  if (contato) { blocos.push({ type: 'divider' }); ctx('Dúvidas sobre o processo: ' + contato); }

  if (blocos.length > 100) { blocos.splice(99); ctx('…a tela ficou cheia. Use "Ver por pessoa" ou a planilha para o restante.'); }
  return { blocos: blocos, papeis: papeis };
}

/** "1ª fase · dia 12 de 45", "2ª fase · dia 58 de 90" ou "começa em dd/mm". */
function faseTexto_(l, hoje) {
  const ini = lerData_(l[C.INICIO]);
  if (!ini) return '-';
  if (ini > hoje) return 'começa em ' + fmt_(ini);
  const dia = diasEntre_(ini, hoje) + 1;
  return l[C.STATUS] === '2ª fase' ? '2ª fase · dia ' + dia + ' de 90' : '1ª fase · dia ' + dia + ' de 45';
}

/** Próximo marco do acompanhamento: pesquisas, conversas e decisões, o que vier primeiro. */
function proximoMarco_(l, tarefas, hoje) {
  const ini = lerData_(l[C.INICIO]);
  if (!ini) return '-';
  const marcos = [];
  if (!String(l[C.P7]).trim()) marcos.push({ nome: 'pesquisa da 1ª semana', data: calcularPrazo_(ini, 7) });
  if (!String(l[C.P30]).trim()) marcos.push({ nome: 'pesquisa do 1º mês', data: calcularPrazo_(ini, 30) });
  const rotulos = { 'Acompanhamento': null, 'Decisão 1ª fase': 'decisão da 1ª fase', 'Decisão final': 'decisão final', '2ª fase': 'conversa de meio da 2ª fase',
    'Foco 2ª fase': 'escolha do foco da 2ª fase', 'Decisão de escala': 'decisão de escala', 'Decisão de escala (final)': 'decisão de escala' };
  tarefas.forEach(function (t) {
    if (t[T.ID] !== l[C.ID] || !pendente_(t) || !(t[T.PRAZO] instanceof Date) || !(String(t[T.ETAPA]) in rotulos)) return;
    const nome = rotulos[String(t[T.ETAPA])] || String(t[T.TAREFA]).split(':')[0].toLowerCase();
    marcos.push({ nome: nome, data: zerarHora_(t[T.PRAZO]) });
  });
  if (!marcos.length) return 'nenhum pendente';
  marcos.sort(function (a, b) { return a.data - b.data; });
  const m = marcos[0], dias = diasEntre_(hoje, m.data);
  return m.nome + (dias < 0 ? ' (atrasado desde ' + fmt_(m.data) + ')' : dias === 0 ? ' hoje' : dias === 1 ? ' amanhã' : ' em ' + dias + ' dias');
}

/** Pesquisas já enviadas em que a pessoa é a avaliadora e ainda faltam respostas. */
function pesquisasPendentes_(ativos, usuario) {
  const lista = [];
  const candidatas = [];
  ativos.forEach(function (l) {
    const setor = normalizarSetor_(l[C.SETOR]);
    PESQUISAS.forEach(function (p) {
      if (!String(l[p.col]).trim()) return;
      const av = avaliadorDaEtapa_(l, setor, p.dia);
      if (av.id === usuario) candidatas.push({ l: l, etapa: p.etapa, papel: av.papel });
    });
  });
  if (!candidatas.length) return lista;
  const fb = SpreadsheetApp.getActive().getSheetByName(ABAS.FEEDBACK);
  const linhas = fb && fb.getLastRow() > 1 ? fb.getRange(2, 1, fb.getLastRow() - 1, CAB_FEEDBACK.length).getValues() : [];
  candidatas.forEach(function (c) {
    const total = PERGUNTAS[grupoPesquisa_(c.papel, c.etapa)].length;
    const feitas = linhas.filter(function (r) { return r[1] === c.l[C.ID] && r[3] === c.etapa && String(r[4]).indexOf('<@' + usuario + '>') === 0; }).length;
    if (feitas < total) lista.push({ l: c.l, etapa: c.etapa, papel: c.papel, faltam: total - feitas });
  });
  return lista;
}

/** Alertas e decisões dos últimos N dias, lidos do fim da aba Log (mais recentes primeiro). */
function eventosRecentes_(dias) {
  const aba = SpreadsheetApp.getActive().getSheetByName(ABAS.LOG);
  if (!aba || aba.getLastRow() < 2) return [];
  const n = Math.min(aba.getLastRow() - 1, 800);
  const limite = somarDias_(zerarHora_(new Date()), -dias); // data real: o Log é gravado com a data real, também no modo de teste
  return aba.getRange(aba.getLastRow() - n + 1, 1, n, CAB_LOG.length).getValues()
    .filter(function (r) { return (r[1] === 'Alerta' || r[1] === 'Decisão') && r[0] instanceof Date && zerarHora_(r[0]) >= limite; })
    .map(function (r) { return { data: r[0], tipo: r[1], pessoa: String(r[4]), acao: String(r[5]), detalhe: String(r[6]) }; })
    .reverse();
}

/** Endereço do Slack da empresa (https://xxx.slack.com/), guardado na primeira consulta. */
function baseSlack_(cfg) {
  const props = PropertiesService.getScriptProperties();
  let base = props.getProperty('SLACK_URL');
  if (!base) {
    const r = slack_(cfg, 'auth.test', {});
    if (!r || !r.ok || !r.url) return '';
    base = String(r.url).replace(/\/?$/, '/');
    props.setProperty('SLACK_URL', base);
  }
  return base;
}

/** Link para a conversa da pessoa nova no canal. */
function linkConversa_(cfg, ts, canalOpcional) {
  ts = String(ts || '').trim();
  const canal = String(canalOpcional || cfg['ID do canal'] || '').trim();
  const base = ts && canal ? baseSlack_(cfg) : '';
  return base ? base + 'archives/' + canal + '/p' + ts.replace('.', '') : '';
}

/** Link para o perfil de alguém no Slack (de lá dá para mandar mensagem). */
function linkPerfil_(cfg, id) {
  const base = id ? baseSlack_(cfg) : '';
  return base ? base + 'team/' + id : '';
}

/** Botões que só leem dados (Atualizar e Ver por pessoa): respondem sem esperar na fila dos outros cliques. */
function cliqueInicioRapido_(cfg, payload, acao) {
  const t0 = Date.now();
  try {
    if (acao.action_id === 'inicio_pessoa') {
      const chave = acao.selected_option ? acao.selected_option.value : '';
      publicarInicio_(cfg, payload.user.id, null, chave, 'ver por pessoa');
    } else {
      publicarInicio_(cfg, payload.user.id, null, null, 'atualizar');
    }
  } catch (err) {
    registrarErro_('Aba Início', err && err.stack ? err.stack : err);
  } finally {
    descarregarLog_(true);
    registrarTempo_(Date.now() - t0);
  }
}

/** Cliques da aba Início que mudam dados (passam pela fila, como os demais). */
function cliqueInicio_(cfg, payload, acao) {
  const usuario = payload.user.id;
  if (acao.action_id === 'inicio_resumo') {
    if (idsSlack_(cfg['RH/DP']).concat(idsSlack_(cfg['Podem concluir qualquer tarefa'])).indexOf(usuario) === -1) {
      LOG_.resultado = 'Recusado: sem permissão';
      publicarInicio_(cfg, usuario, ':no_entry: Só o RH/DP ou os administradores podem enviar o resumo semanal.'); return;
    }
    enviarResumoSemanalCorpo_();
    publicarInicio_(cfg, usuario, ':white_check_mark: Resumo semanal enviado ao canal.'); return;
  }
  if (acao.action_id === 'inicio_pesquisa') {
    let v; try { v = JSON.parse(acao.value); } catch (e) { return; }
    const c = colabPorChave_(v.c);
    if (!c) { publicarInicio_(cfg, usuario, ':warning: Não encontrei esta integração. Clique em Atualizar.'); return; }
    const p = pesquisasPendentes_([c.v], usuario).filter(function (x) { return x.etapa === v.e; })[0];
    if (!p) { LOG_.resultado = 'Sem pesquisa pendente'; publicarInicio_(cfg, usuario, ':white_check_mark: Esta pesquisa já foi respondida.'); return; }
    LOG_.detalhe = 'Pesquisa ' + rotuloEtapa_(v.e) + ' reenviada';
    dmPesquisa_(cfg, usuario, c.v, v.e, p.papel, false);
    publicarInicio_(cfg, usuario, ':incoming_envelope: Enviei as perguntas na aba *Mensagens* deste app. É só clicar nas respostas por lá.');
    return;
  }
  const ctx = contextoTarefa_(acao.value);
  if (!ctx) { LOG_.resultado = 'Tarefa não encontrada'; publicarInicio_(cfg, usuario, ':warning: Não encontrei esta tarefa. Clique em Atualizar.'); return; }
  const t = ctx.t.v, l = ctx.c.v;
  LOG_.detalhe = String(t[T.TAREFA]);

  if (acao.action_id === 'inicio_concluir') {
    if (t[T.SIT] === 'Cancelada') { LOG_.resultado = 'Recusado: tarefa cancelada'; publicarInicio_(cfg, usuario, ':no_entry_sign: Esta tarefa foi cancelada porque a integração foi encerrada.'); return; }
    if (t[T.OK] === true) { LOG_.resultado = 'Já estava concluída'; publicarInicio_(cfg, usuario, ':white_check_mark: Esta tarefa já estava concluída.'); return; }
    const aut = autorizados_(t[T.RESP], l, cfg);
    if (aut.responsaveis.length && aut.todos.indexOf(usuario) === -1) {
      LOG_.resultado = 'Recusado: não é responsável';
      publicarInicio_(cfg, usuario, ':no_entry: Esta tarefa é de ' + quem_(t[T.RESP], pessoasDoColab_(l, cfg)) + '.'); return;
    }
    concluirTarefa_(ctx.abaT, ctx.t.linha, usuario);
    marcarStatusPendente_();
    publicarInicio_(cfg, usuario, ':white_check_mark: Concluída: _' + t[T.TAREFA] + '_ (' + l[C.NOME] + ')');
    if (String(l[C.THREAD]).trim()) postar_(cfg, { channel: ctx.deslig ? canalDeslig_(cfg) : undefined, thread_ts: String(l[C.THREAD]),
      text: ':white_check_mark: _' + t[T.TAREFA] + '_ — concluída por <@' + usuario + '> (pela aba Início).' });
    depoisDeConcluir_(cfg, t);
    return;
  }

  if (acao.action_id === 'inicio_lembrar') {
    const podem = idsSlack_(cfg['RH/DP']).concat(idsSlack_(cfg['Diretoria']), idsSlack_(cfg['Podem concluir qualquer tarefa']));
    if (podem.indexOf(usuario) === -1) { LOG_.resultado = 'Recusado: sem permissão'; publicarInicio_(cfg, usuario, ':no_entry: Só o RH/DP, a Diretoria ou os administradores podem enviar lembretes.'); return; }
    if (!pendente_(t)) { LOG_.resultado = 'Tarefa já resolvida'; publicarInicio_(cfg, usuario, ':white_check_mark: Esta tarefa já foi resolvida.'); return; }
    const alvos = autorizados_(t[T.RESP], l, cfg).responsaveis;
    if (!alvos.length) { LOG_.resultado = 'Responsável sem ID do Slack'; publicarInicio_(cfg, usuario, ':warning: O responsável por esta tarefa não tem ID do Slack cadastrado.'); return; }
    const prazo = t[T.PRAZO] instanceof Date ? fmt_(t[T.PRAZO]) : '-';
    const lista = alvos.map(function (id) { return '<@' + id + '>'; }).join(', ');
    publicarInicio_(cfg, usuario, ':bell: Lembrete enviado para ' + lista + '.');
    alvos.forEach(function (id) {
      postar_(cfg, { channel: id, text: ':bell: *Lembrete de <@' + usuario + '>:* a tarefa _' + t[T.TAREFA] + '_ da integração de *' + l[C.NOME] +
        '* está atrasada desde ' + prazo + '. Quando fizer, clique em *Concluir* na mensagem da tarefa ou na aba Início do app RH Onboarding.' });
    });
    LOG_.detalhe += ' → lembrete para ' + lista;
  }
}

// =============================================================
// LOG — aba "Log" com tudo o que acontece
// =============================================================
// Os eventos ficam na memória durante a execução e são gravados de uma vez no final
// (uma escrita só), para não atrasar os cliques no Slack.

const CAB_LOG = ['Data e hora', 'Tipo', 'Quem', 'ID do Slack', 'Pessoa nova', 'Ação', 'Detalhe', 'Resultado'];
const LOG_ = { buf: [], pessoa: '', quem: '', id: '', onde: '', detalhe: '', resultado: '' };

/** Tipos: Clique, Mensagem, Sistema, Rotina, Erro, Acesso (aba Início), Alerta e Decisão (estes dois alimentam a aba Início). */
function log_(tipo, acao, detalhe, resultado) {
  try {
    LOG_.buf.push([new Date(), tipo, LOG_.quem || 'Sistema', LOG_.id || '', LOG_.pessoa || '',
      String(acao || '').slice(0, 200), String(detalhe || '').slice(0, 500), resultado || 'OK']);
  } catch (e) { console.error(e); }
}

/** Grava o que está na memória. semTrava = true usa appendRow (seguro sem o bloqueio do script). */
function descarregarLog_(semTrava) {
  if (!LOG_.buf.length) return;
  const linhas = LOG_.buf.splice(0, LOG_.buf.length);
  try {
    const aba = abaLog_();
    if (semTrava) { linhas.forEach(function (r) { aba.appendRow(r); }); return; }
    aba.getRange(aba.getLastRow() + 1, 1, linhas.length, CAB_LOG.length).setValues(linhas);
  } catch (e) { console.error('Log: ' + e); }
}

function abaLog_() {
  const ss = SpreadsheetApp.getActive();
  let aba = ss.getSheetByName(ABAS.LOG);
  if (!aba) {
    aba = ss.insertSheet(ABAS.LOG);
    aba.getRange(1, 1, 1, CAB_LOG.length).setValues([CAB_LOG]);
    formatarCabecalho_(aba, CAB_LOG.length);
    aba.getRange('A:A').setNumberFormat('dd/MM/yyyy HH:mm:ss');
    aba.setColumnWidth(1, 150).setColumnWidth(2, 90).setColumnWidth(3, 140).setColumnWidth(4, 110)
      .setColumnWidth(5, 180).setColumnWidth(6, 260).setColumnWidth(7, 420).setColumnWidth(8, 160);
  }
  return aba;
}

/** Apaga os registros mais antigos que o prazo da Config ("Meses de log"). */
function limparLog_(cfg) {
  const meses = Number(cfg['Meses de log']) || 12;
  const aba = SpreadsheetApp.getActive().getSheetByName(ABAS.LOG);
  if (!aba || aba.getLastRow() < 3) return;
  const limite = new Date(); limite.setMonth(limite.getMonth() - meses);
  const datas = aba.getRange(2, 1, aba.getLastRow() - 1, 1).getValues();
  let n = 0;
  while (n < datas.length - 1 && datas[n][0] instanceof Date && datas[n][0] < limite) n++;
  if (!n) return;
  aba.deleteRows(2, n);
  log_('Sistema', 'Limpeza do log', n + ' registro(s) com mais de ' + meses + ' meses apagado(s)');
}

// =============================================================
// AUXILIARES
// =============================================================

function pessoasDoColab_(l, cfg) {
  return {
    'RH/DP': cfg['RH/DP'], 'TI': cfg['TI'], 'Compras': cfg['Compras'],
    'Gestor': l[C.GESTOR], 'Referência': l[C.PAD], 'Referência 2': l[C.PAD2] || l[C.PAD],
  };
}

/** Primeiro nome, ignorando a etiqueta [TESTE]. */
function primeiroNome_(nome) {
  return String(nome || '').replace(/^\s*\[TESTE\]\s*/i, '').trim().split(/\s+/)[0] || String(nome || '');
}

/** "D+7" vira "da 1ª semana", "D+30" vira "do 1º mês" (só para exibição). */
function rotuloEtapa_(e) {
  return { 'D+7': 'da 1ª semana', 'D+30': 'do 1º mês', 'FINAL': 'final' }[e] || e;
}

function rotuloPapel_(p) {
  return { novato: 'pessoa nova', gestor: 'gestor(a)', 'referência': 'referência' }[p] || p;
}

/** IDs do Slack autorizados a concluir a tarefa: responsáveis atuais + lista da Config. */
function autorizados_(resp, l, cfg) {
  const pessoas = pessoasDoColab_(l, cfg);
  const ids = [].concat.apply([], String(resp).split('+').map(function (r) { return idsSlack_(pessoas[r.trim()]); }));
  const extras = idsSlack_(cfg['Podem concluir qualquer tarefa']);
  return { responsaveis: ids, todos: ids.concat(extras) };
}

function quem_(resp, pessoas) {
  return String(resp).split('+').map(function (r) {
    r = r.trim();
    return mencionar_(pessoas[r]) + ' (' + (r === 'Gestor' ? 'Gestor(a)' : r) + ')';
  }).join(' + ');
}

function preencher_(texto, l) {
  return String(texto)
    .replace(/\{plantao\}/g, l[C.PLANTAO] || '-')
    .replace(/\{uniforme\}/g, l[C.UNIF] || '-')
    .replace(/\{calcado\}/g, l[C.CALC] || '-');
}

function temPlantao_(l) {
  const p = semAcento_(l[C.PLANTAO]);
  return p && p !== '-' && p.indexOf('nao se aplica') === -1;
}

/**
 * Prazo de TAREFA. Dia < 0: dias úteis antes do início. Dia >= 0: dias corridos após o início,
 * antecipado para o dia útil anterior se cair em fim de semana ou feriado (feriados da Config).
 */
function calcularPrazo_(inicio, dia) {
  const d = zerarHora_(inicio);
  dia = Number(dia) || 0;
  if (dia >= 0) return diaUtilAnterior_(dataCorrida_(inicio, dia));
  let faltam = -dia;
  while (faltam > 0) {
    d.setDate(d.getDate() - 1);
    if (ehDiaUtil_(d)) faltam--;
  }
  return d;
}

/** Data corrida exata (sem ajuste). Usada para prazos legais, como o fim da experiência. */
function dataCorrida_(inicio, dia) {
  const d = zerarHora_(inicio);
  d.setDate(d.getDate() + (Number(dia) || 0));
  return d;
}

/** Prazo a partir de uma data base (ex.: hoje + n), em dia útil e nunca antes da base. */
function prazoApos_(base, n) {
  const d = diaUtilAnterior_(somarDias_(base, n));
  return d < zerarHora_(base) ? zerarHora_(base) : d;
}

// ---------- Dias úteis e feriados (feriados da Config) ----------

let FERIADOS_CACHE_ = null;

function ehDiaUtil_(d) {
  const x = zerarHora_(d);
  if (x.getDay() === 0 || x.getDay() === 6) return false;
  return !feriadosDoAno_(x.getFullYear())[chaveData_(x)];
}

function diaUtilAnterior_(d) {
  const x = zerarHora_(d);
  let guarda = 0;
  while (!ehDiaUtil_(x) && guarda++ < 15) x.setDate(x.getDate() - 1);
  return x;
}

/** Quantos dias úteis existem depois de "a" até "b" (inclusive). */
function diasUteisEntre_(a, b) {
  const x = zerarHora_(a), fim = zerarHora_(b);
  let n = 0, guarda = 0;
  while (x < fim && guarda++ < 400) { x.setDate(x.getDate() + 1); if (ehDiaUtil_(x)) n++; }
  return n;
}

function chaveData_(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }

/** Domingo de Páscoa (algoritmo de Meeus/Jones/Butcher). */
function pascoa_(ano) {
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, L = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * L) / 451);
  const mes = Math.floor((h + L - 7 * m + 114) / 31), dia = ((h + L - 7 * m + 114) % 31) + 1;
  return new Date(ano, mes - 1, dia);
}

/** Feriados de feriados da Config no ano: fixos da Config + Sexta-feira Santa, Corpus Christi, Carnaval (opcional) e extras. */
function feriadosDoAno_(ano) {
  if (!FERIADOS_CACHE_) FERIADOS_CACHE_ = {};
  if (FERIADOS_CACHE_[ano]) return FERIADOS_CACHE_[ano];
  const cfg = lerConfig_(true);
  const set = {};
  const fixos = String(cfg['Feriados fixos'] ||
    '01/01, 21/04, 01/05, 07/09, 12/10, 02/11, 15/11, 20/11, 25/12');
  fixos.split(/[\s,;]+/).forEach(function (x) {
    const m = x.match(/^(\d{1,2})\/(\d{1,2})$/);
    if (m) set[chaveData_(new Date(ano, +m[2] - 1, +m[1]))] = true;
  });
  const p = pascoa_(ano);
  const rel = function (n) { const d = new Date(p); d.setDate(d.getDate() + n); return d; };
  set[chaveData_(rel(-2))] = true;  // Sexta-feira Santa
  set[chaveData_(rel(60))] = true;  // Corpus Christi
  if (String(cfg['Considerar Carnaval como feriado'] || 'SIM').toUpperCase() !== 'NÃO') {
    set[chaveData_(rel(-48))] = true; // segunda de Carnaval
    set[chaveData_(rel(-47))] = true; // terça de Carnaval
  }
  String(cfg['Feriados extras (dd/mm/aaaa)'] || '').split(/[\s,;]+/).forEach(function (x) {
    const m = x.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (m && +m[3] === ano) set[chaveData_(new Date(+m[3], +m[2] - 1, +m[1]))] = true;
  });
  FERIADOS_CACHE_[ano] = set;
  return set;
}

/** Lê datas vindas do Slack em vários formatos: Date, 2026-12-10, 10/12/2026. */
function lerData_(v) {
  if (v instanceof Date && !isNaN(v)) return zerarHora_(v);
  const s = String(v || '').trim();
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (m) return new Date(+m[3], +m[2] - 1, +m[1]);
  const d = new Date(s);
  return isNaN(d) ? null : zerarHora_(d);
}

function normalizarSetor_(v) {
  const s = semAcento_(v);
  for (let i = 0; i < SETORES.length; i++) if (semAcento_(SETORES[i]) === s) return SETORES[i];
  if (s.indexOf('admin') === 0) return 'Administrativo';
  if (s.indexOf('monitor') === 0) return 'Monitor de alarme';
  if (s.indexOf('inspetor') === 0) return 'Inspetor de alarme';
  if (s.indexOf('tecnico') === 0) return 'Técnico de campo';
  return null;
}

function semAcento_(v) {
  return String(v || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/** usarCache = true: guarda a Config na memória por 5 min (usado nos cliques e na verificação automática). */
function lerConfig_(usarCache) {
  const cache = CacheService.getScriptCache();
  if (usarCache) {
    const salvo = cache.get('cfg');
    if (salvo) { try { return JSON.parse(salvo); } catch (e) { /* segue lendo */ } }
  }
  const aba = SpreadsheetApp.getActive().getSheetByName(ABAS.CONFIG);
  const cfg = {};
  if (!aba || aba.getLastRow() < 2) return cfg;
  aba.getRange(2, 1, aba.getLastRow() - 1, 2).getValues().forEach(function (r) { cfg[String(r[0]).trim()] = r[1]; });
  try { cache.put('cfg', JSON.stringify(cfg), 300); } catch (e) { /* cache é opcional */ }
  return cfg;
}

function limparCacheConfig_() { try { CacheService.getScriptCache().remove('cfg'); } catch (e) { /* ok */ } }

/** Qualquer edição na aba Config limpa a memória: a mudança vale na hora. */
function onEdit(e) {
  try { if (e && e.range && e.range.getSheet().getName() === ABAS.CONFIG) limparCacheConfig_(); } catch (err) { /* ok */ }
}

/** Busca direta: linha (1-based) onde a coluna tem exatamente o valor, ou 0. */
function buscarLinha_(aba, col, valor) {
  if (!aba || aba.getLastRow() < 2 || !String(valor)) return 0;
  const faixa = aba.getRange(2, col + 1, aba.getLastRow() - 1, 1);
  const achou = faixa.createTextFinder(String(valor)).matchEntireCell(true).findNext();
  if (achou) return achou.getRow();
  // Plano B: chave que virou número na planilha
  const vals = faixa.getValues();
  for (let i = 0; i < vals.length; i++) if (mesmaChave_(vals[i][0], valor)) return i + 2;
  return 0;
}

function lerModelo_() {
  const aba = SpreadsheetApp.getActive().getSheetByName(ABAS.MODELO);
  if (!aba || aba.getLastRow() < 2) return [];
  return aba.getRange(2, 1, aba.getLastRow() - 1, 6).getValues()
    .filter(function (r) { return String(r[2]).trim(); })
    .map(function (r) { return { setor: String(r[0]).trim(), etapa: r[1], tarefa: r[2], resp: String(r[3]).trim(), dia: r[4], perfil: String(r[5] || '').trim() }; });
}

function lerTarefas_(aba) {
  if (!aba || aba.getLastRow() < 2) return [];
  return aba.getRange(2, 1, aba.getLastRow() - 1, CAB_TAREFAS.length).getValues()
    .map(function (v, i) { return { linha: i + 2, v: v }; })
    .filter(function (t) { return String(t.v[T.ID]).trim(); });
}

function lerColabs_(aba) {
  if (!aba || aba.getLastRow() < 2) return [];
  return aba.getRange(2, 1, aba.getLastRow() - 1, CAB_COLAB.length).getValues()
    .map(function (v, i) { return { linha: i + 2, v: v }; })
    .filter(function (c) { return String(c.v[C.NOME]).trim(); });
}

/** "Sim" na coluna Liderança (cargo de supervisão/gestão). */
function ehLideranca_(l) {
  const v = semAcento_(l[C.LIDER]);
  return v === 'sim' || v === 's' || v.indexOf('lider') === 0;
}

/** { 'Monitor de alarme': 'U083...', ... } a partir da Config. */
function compartilhadosPorSetor_(cfg) {
  const mapa = {};
  String(cfg['Usuário compartilhado por setor'] || '').split(/[;\n]+/).forEach(function (par) {
    const m = par.split(':');
    if (m.length < 2) return;
    const setor = normalizarSetor_(m[0]);
    const id = idSlack_(m.slice(1).join(':').trim());
    if (setor && id) mapa[setor] = id;
  });
  return mapa;
}

/** Usuário do Slack da pessoa nova: o vinculado pelo TI, ou o compartilhado do setor (se não for liderança). */
function pessoaNovaSlack_(l, cfg) {
  const mapa = compartilhadosPorSetor_(cfg);
  const ids = Object.keys(mapa).map(function (k) { return mapa[k]; });
  const vinc = idSlack_(l[C.NOVATO]);
  if (vinc) return { id: vinc, compartilhado: ids.indexOf(vinc) !== -1 };
  const sh = mapa[normalizarSetor_(l[C.SETOR])];
  if (sh && !ehLideranca_(l)) return { id: sh, compartilhado: true };
  return { id: '', compartilhado: false };
}

/** Coluna Perfil do modelo: vazio/Todos, Operacional, Liderança ou Usuário próprio. */
function perfilAplica_(perfil, l, cfg) {
  const p = semAcento_(perfil);
  if (!p || p === 'todos') return true;
  if (p.indexOf('lider') === 0) return ehLideranca_(l);
  if (p.indexOf('operac') === 0) return !ehLideranca_(l);
  if (p.indexOf('usuario proprio') === 0) return !pessoaNovaSlack_(l, cfg).compartilhado;
  return true;
}

/** Tarefa ainda por fazer (nem concluída, nem cancelada). */
function pendente_(v) { return v[T.OK] !== true && v[T.SIT] !== 'Cancelada'; }

function agrupar_(lista, chave) {
  return lista.reduce(function (acc, x) { const k = chave(x); (acc[k] = acc[k] || []).push(x); return acc; }, {});
}

/** Sempre começa com letra, para a planilha nunca converter em número. */
function novaChave_() { return 'k' + Utilities.getUuid().replace(/-/g, '').slice(0, 11); }

/** Compara chaves mesmo que a planilha tenha convertido uma delas em número. */
function mesmaChave_(a, b) {
  const sa = String(a).trim(), sb = String(b).trim();
  if (!sa || !sb) return false;
  if (sa === sb) return true;
  const na = Number(sa), nb = Number(sb);
  return isFinite(na) && isFinite(nb) && na === nb;
}
function zerarHora_(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
function somarDias_(d, n) { const x = zerarHora_(d); x.setDate(x.getDate() + n); return x; }
function diasEntre_(a, b) { return Math.round((zerarHora_(b) - zerarHora_(a)) / 86400000); }
function tz_() { return Session.getScriptTimeZone(); }
function fmt_(d) { return Utilities.formatDate(d, tz_(), 'dd/MM/yyyy'); }

/** Mostra aviso na planilha; se rodado pelo editor, escreve no Registro de execução. */
function avisar_(texto) {
  try { SpreadsheetApp.getUi().alert(texto); } catch (e) { console.log(texto); }
}

function obterOuCriarAba_(ss, nome) { return ss.getSheetByName(nome) || ss.insertSheet(nome); }

function formatarCabecalho_(aba, cols) {
  aba.getRange(1, 1, 1, cols).setFontWeight('bold').setBackground('#1f3a5f').setFontColor('#ffffff');
  aba.setFrozenRows(1);
}
