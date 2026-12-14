# Onboarding e Offboarding no Slack + Google Planilhas/Apps Script

Automação voltada para pequenas empresas sem RH estruturado ou que terceirizam a área (com baixo fluxo de contratações), destinada a **integrar novos colaboradores** durante o período de experiência (90 dias, divididos em duas etapas de 45) e **gerenciar desligamentos** em 10 dias, utilizando apenas: **Slack, Google Planilhas e Google Apps Script.**

Cada pessoa ganha uma conversa no Slack com as tarefas de cada setor, prazos em dias úteis, botão **Concluir**, lembretes diários, pesquisas de 1 clique e as decisões do 45º e do 90º dia registradas no prazo.

> Implementação base gerada com auxílio do Claude Opus 5.5 (Anthropic) e revisada/otimizada por [Igor Pileggi](https://github.com/iLeggi). Licença MIT.

## O que faz
**Integração (onboarding)**
- Formulário no Slack abre a integração; em até 1 minuto nasce a conversa da pessoa no canal.
- Tarefas por setor (modelo editável na planilha), com responsável, prazo e botão **Concluir** restrito a quem é responsável.
- Prazos em **dias úteis** (fins de semana e feriados configuráveis, incluindo Páscoa, Corpus Christi e Carnaval calculados automaticamente). Prazos legais (45º e 90º dia) nunca mudam.
- Lembretes às 8h, escalonamento de tarefas atrasadas, alerta de prazo fatal.
- Pesquisas por mensagem direta (1ª semana, 1º mês e final), com alertas para quem pode resolver.
- Decisões da 1ª fase (aprovar, efetivar direto, encerrar) e da 2ª fase, com foco de desenvolvimento.
- A **pessoa de referência** recebe só as próprias tarefas por mensagem direta, sem acesso às informações sensíveis do canal.
- Suporte a **usuário compartilhado** (equipes operacionais que usam um login genérico do Slack).
- NR (ou outro curso obrigatório) depois da efetivação: o RH/DP registra se a pessoa já possui (com vencimento e lembrete de renovação) ou se precisa agendar o curso.

**Desligamento (offboarding)**
- Duas entradas, um só trilho: formulário *Offboarding* (funcionários efetivados) ou botão **Encerrar integração** (período de experiência).
- 10 dias corridos do último dia de trabalho ao pagamento, com tarefas por setor (bloqueio de acessos, devolução de itens, exame demissional, benefícios, rescisão).
- Na experiência, a lista de devolução sai do que foi **realmente entregue** na integração.
- Registro em canal privado; TI, Compras e gestor(a) recebem só as próprias tarefas por mensagem direta.
- Pesquisa de saída opcional, a critério da Diretoria.

**Acompanhamento**
- **Aba Início do app no Slack**: cada pessoa vê o que é dela; RH/DP e Diretoria veem o panorama, prazos legais, atrasadas (com "Lembrar responsável"), alertas, decisões e desligamentos em andamento.
- Aba **Log** na planilha com tudo o que acontece (cliques, mensagens, rotinas e erros).
- **Modo de teste** com dia simulado, atalhos "Ir para…" e mostruário de mensagens.
- Freio automático de cota e diagnóstico de uso (conta gratuita do Google).

## Estrutura

```
src/onboarding.gs            código do Apps Script (arquivo único)
src/appsscript.json          manifesto do projeto Apps Script
docs/slack-app-manifest.yml  manifesto do app do Slack
docs/formularios.md          campos dos formulários Onboarding e Offboarding
CHANGELOG.md                 histórico de versões
```

## Requisitos

- Slack em plano pago (Workflow Builder com etapa do Google Planilhas).
- Uma conta Google dona da planilha (recomenda-se uma conta da área de RH, não pessoal).

## Instalação

### 1. Planilha e Apps Script
1. Crie uma planilha no Google Planilhas.
2. Abra **Extensões → Apps Script**, apague o conteúdo e cole `src/onboarding.gs`.
3. Em **Configurações do projeto**, marque "Mostrar o arquivo appsscript.json" e substitua pelo conteúdo de `src/appsscript.json` (ajuste o fuso horário se precisar).
4. Rode a função `configurarPlanilha` e autorize. Ela cria as abas, a Config e as automações.

### 2. App da web (URL para o Slack)
1. **Implantar → Nova implantação → App da Web**.
2. Executar como: **Eu**. Quem pode acessar: **Qualquer pessoa**.
3. Copie a URL que termina em `/exec`.
4. A cada mudança no código: **Implantar → Gerenciar implantações → ✏️ → Nova versão** (a URL não muda).

### 3. App do Slack
1. Em [api.slack.com/apps](https://api.slack.com/apps), **Create New App → From an app manifest** e cole `docs/slack-app-manifest.yml` com a sua URL `/exec`.
2. Instale no workspace e copie o **Bot User OAuth Token** (`xoxb-…`) e o **App ID**.
3. Crie o canal de integrações e o canal **privado** de desligamentos e convide o app nos dois (`/invite @RH Onboarding`).

### 4. Config
Na aba **Config**, preencha pelo menos: Token do bot, ID do canal, ID do app, RH/DP, TI, Compras, Diretoria, Canal de desligamento e os **Feriados fixos** da sua cidade. Cada linha tem a explicação ao lado.

### 5. Formulários do Slack
Monte os fluxos **Onboarding** e **Offboarding** no Workflow Builder, cada um com a etapa "Adicionar à planilha" apontando para a aba certa. Os campos estão em [`docs/formularios.md`](docs/formularios.md).

### 6. Teste
No menu **Onboarding → 🧪 Modo de teste**, use cadastros com o nome começando por `[TESTE]`, os atalhos "Ir para…" e **Enviar mostruário de mensagens**. No fim, use "Voltar ao dia real" e "Apagar dados de teste".

## Personalização

- **Tarefas**: abas *Modelo de tarefas* (integração) e *Modelo de desligamento*, editáveis sem mexer no código.
- **Setores e trilhas**: o modelo traz quatro setores de exemplo (empresa de segurança eletrônica: administrativo, monitoramento, inspeção e técnicos de campo). Troque pelos da sua empresa no modelo de tarefas e na constante `SETORES`.
- **Textos e perguntas**: pesquisas em `PERGUNTAS` e `PERGUNTAS_SAIDA`; focos da 2ª fase em `FOCOS`.

## Limites conhecidos

- Conta Google gratuita: 90 minutos por dia de automações. O script tem freio automático e o menu "Ver uso de cota de hoje".
- O Slack espera resposta em 3 segundos; o Apps Script às vezes passa disso na primeira chamada. A ação acontece mesmo assim.
- Prazos legais e trabalhistas (rescisão, aviso prévio, exame demissional) variam: **confirme com a sua contabilidade** antes de usar.

## Cuidados de segurança

- **Não ative a rotação de token** (Token Rotation) no app do Slack. O código usa um token fixo; com a rotação, o token expira a cada 12 horas e o app para de funcionar. A rotação **não pode ser desligada** depois de ativada. O manifesto já vem com `token_rotation_enabled: false`.
- **Proteja a aba Config.** O token do bot fica nela, e quem copia o token consegue postar como o app. Compartilhe a planilha só com os administradores. Se o token vazar, regenere-o em *OAuth & Permissions* e cole o novo na Config.
- **Use só os escopos do manifesto** (`chat:write` e `im:write`). Não adicione `incoming-webhook`: o código não usa webhooks, e uma URL de webhook esquecida permite postar no canal sem token.
- **Canal de desligamento privado**, só com Diretoria, RH/DP e o app.
- O URL `/exec` aceita qualquer requisição, como exige o Slack. Não o publique fora da configuração do app.

## Licença

[MIT](LICENSE) © 2026 Igor Pileggi
