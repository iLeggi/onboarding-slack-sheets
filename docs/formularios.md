# Formulários do Slack (Workflow Builder)

Os dois fluxos começam por um **link/atalho no canal de integrações** e têm duas etapas:
**Coletar informações em um formulário** e **Adicionar à planilha** (conta Google dona da planilha).
Não inclua etapas que publiquem mensagens no canal: o script cuida de tudo.

Nos campos de pessoa, escolha o formato **ID de usuário** ao inserir a variável na planilha.

## Onboarding → aba `Colaboradores`

| Coluna da planilha | Pergunta do formulário | Tipo |
|---|---|---|
| Nome | Nome da pessoa | Texto curto |
| Setor | Setor | Lista (os setores da constante `SETORES`) |
| Data de início | Data de início | Data |
| Gestor | Gestor(a) | Pessoa (ID de usuário) |
| Referência | Pessoa de referência | Pessoa (ID de usuário) |
| Referência 2 | Segunda referência (Técnico de campo) | Pessoa, opcional |
| Plantão | Plantão / turno | Lista ou texto, opcional |
| Uniforme | Tamanho do uniforme | Lista |
| Calçado | Número do calçado | Lista |
| Observações | Observações | Texto longo, opcional |
| Liderança | É cargo de liderança? | Lista (Sim / Não) |

Deixe as demais colunas vazias: o script as preenche.

## Offboarding → aba `Desligamentos`

Crie a aba com estes cabeçalhos na linha 1 (ou rode `configurarPlanilha`). **Não renomeie** as colunas depois de mapear o fluxo.

| Coluna da planilha | Pergunta do formulário | Tipo |
|---|---|---|
| Nome | Nome da pessoa | Texto curto |
| Setor | Setor | Lista |
| Gestor(a) | Gestor(a) | Pessoa (ID de usuário) |
| Usuário do Slack | Usuário do Slack da pessoa | Pessoa, opcional (ID de usuário) |
| Tipo de desligamento | Tipo de desligamento | Lista: Pedido de demissão / Dispensa sem justa causa / Dispensa por justa causa / Término da experiência / Acordo entre as partes |
| Aviso prévio | Aviso prévio | Lista: Trabalhado / Indenizado / Dispensado |
| Último dia de trabalho | Último dia de trabalho | Data |
| Itens com a pessoa | Itens com a pessoa | Seleção múltipla: Uniforme / EPI / Celular / Computador / Ferramentas / Crachá ou controle de acesso |
| Observações | Observações | Texto longo, opcional |
| Aberto por | *(variável)* Pessoa que enviou o formulário | ID de usuário |

O script confere **Aberto por**: só Diretoria, RH/DP e quem está em "Podem concluir qualquer tarefa" podem abrir um desligamento. Pedidos de outras pessoas são recusados e o RH/DP é avisado.
