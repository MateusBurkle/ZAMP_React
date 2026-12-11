# Plano de implementação: migração das telas

**Branch atual:** `feature/fase5-novas-telas` (históricos: `feature/fase-2-telas-agrupadas`, `feature/fase-3-inicio`, `feature/fase-4-ajustes-mapas`)  
**Criado em:** 02/12/2026  
**Última atualização:** 10/12/2026  
**Status geral:** ⏳ Em andamento

Histórico: `docs/historico_fase5.md` (detalhe e decisões da Fase 5, subfases concluídas, divergências intencionais e pendências de baixa prioridade), `docs/historico_fase4.md` (detalhe da fase 4 e sessões de 07/12/2026) e `docs/historico_plano.md` (commits por tela, resumos de sessão e critérios de aceite antigos). O orquestrador lê só este plano e abre os históricos quando precisar do detalhe de algo já feito.

---

## 🎯 Visão geral

| Subfase       | Tela                                            | Status                                                                                                       |
| ------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| **2.1 e 2.6** | Biblioteca e Detalhe                            | ✅ Concluída (2.1; refeita na 2.6 em 05/12/2026)                                                             |
| **2.2 e 2.5** | Mapa de lojas e Implantações                    | ✅ Concluída (ajustes da 2.5 em 04/12/2026); validação manual pendente                                       |
| **2.3**       | Início, Sistemas e Mapa visual                  | 🟡 Início e Sistemas validados em 04/12/2026; Mapa visual ADIADO                                             |
| **2.4**       | Demandas e Guia de uso                          | 🟡 Implementada em 04/12/2026; validação manual pendente                                                     |
| **2.6b**      | Novo procedimento (`/cadastro`)                 | 🟡 Implementada em 05/12/2026; validação manual pendente; T6 depende de back-end                             |
| **2.7**       | Vídeos pelo OneDrive                            | ❌ Adiada (junto com o back-end)                                                                             |
| **2.8**       | Dados e papéis e Gravações                      | ✅ Concluídas em 07/12/2026 (Dados igual ao protótipo); validação manual pendente                            |
| **2.9**       | Login                                           | ❌ Pendente (aguarda back-end/Supabase)                                                                      |
| **5**         | Novas funcionalidades operacionais (5.1 a 5.12) | 🟡 Em andamento (5.1, 5.2, 5.4 a 5.7, 5.8a, 5.8b, 5.9 e 5.10 feitas e validadas; 5.11 e 5.12 feitas e validadas em 11/12/2026; 5.3 com decisões aprovadas e em modelagem pelo Codex) |

Versão anterior da tabela em `docs/historico_fase4.md`.

---

## ▶️ Onde parei / como continuar

- **Data:** 10/12/2026. **Branch de trabalho:** `feature/fase5-novas-telas`. Fase 5: 5.1 Ficha da loja, 5.2 Checklist de abertura (validada pelo usuário em 10/12/2026), 5.4 Agenda de fornecedores, 5.5 "Hoje e amanhã", 5.6 Regras de prazo, 5.7 Alertas no Mapa e 5.8a Importação de planilha (tela `/importar`, leitura de `.xlsx` no navegador) concluídas; a tela da 5.8a foi validada pelo usuário em 10/12/2026 e ficou igual ao Figma. A 5.7 teve duas remodelagens (5.7b nova disposição e 5.7c ajustes: mapa azul, vermelho e marrom por filtro, linha "Brasil todo", ordenação, mapa maior), todas validadas pelo usuário em 09/12/2026. 5.3 Painel HORSE ⏸ adiada por decisão do usuário. A Fase 4 está concluída e enviada.
- **Próximo passo:** retomar a 5.3 Painel HORSE quando houver as informações (itens exigidos por marca para a HORSE ficar "pronta para envio" e prazo de envio). A 5.12 (Acesso rápido do Início) foi concluída e validada em 11/12/2026. Antes disso, o usuário pode indicar outro assunto.
- **Suíte (10/12/2026):** 88 arquivos, 1279 testes ok, 4 ignorados; tsc, eslint, prettier e build ok.
- **Fase 4 (redesign e padronização de ícones, só no conteúdo das páginas; nunca no menu lateral, na barra superior, no nome do sistema nem no layout):** concluída para Mapa de lojas, Implantações, Demandas, Biblioteca e Início, e contraste das insígnias de sistema, tudo validado pelo visual-validator (1440 a 390, claro e escuro). O que mudou em cada tela, as decisões aprovadas e as medições estão em `docs/historico_fase4.md`.
- **Padrão visual aprovado:** ícones de traço 1,8px (`componentes/Icone.tsx`, tamanhos 16/18/20 via prop `tamanho`), um ícone por conceito, caixa de ícone de 36px com fundo suave e ícone de 20px, cabeçalho com eyebrow sem quadrado de ícone, KPIs clicáveis como filtro (`src/estilos/indicadores.css`), alvos de 44px só ≤700px ou em toque, cores de insígnia em `src/estilos/global.css` (o `css/style.css` não é movido nem alterado, decisão do usuário).
- **Fluxo de trabalho:** ver "Fluxo obrigatório de cada funcionalidade" abaixo. Próximo assunto combinado: protocolo HORSE, que o usuário vai explicar.
- **Pendências principais:** ver "Pendências e decisões em aberto" (validação manual, roxo #8B7DFF 3,24:1 em botões primários do detalhe e em `.gv-ass`, formulário e exclusão de loja do Mapa, estados de carregamento e erro de Implantações, CSS de caixa de ícone repetido).

### Decisões vigentes

- Dados fictícios em JSON como carga inicial, gravados no navegador. As telas nunca acessam o `localStorage`: tudo passa por `src/servicos/` (`src/servicos/armazenamento-local.ts` é o único ponto de acesso).
- Lojas: cadastro, edição e exclusão no Mapa; excluir uma loja apaga as pendências dela. Pendências: criar, editar, concluir/reabrir e excluir em Implantações.
- Diálogo reutilizável de bloqueio de fundo: `src/utilitarios/usar-bloqueio-de-fundo.ts`.
- O Acesso Rápido "Novo procedimento" vai direto a `/cadastro` (a abordagem `/biblioteca?novo=1` foi descartada).
- Gravações: links do SharePoint e metadados ficam no repositório só enquanto ele for privado (decisão 0009, `docs/decisoes/0009-links-reais-das-gravacoes.md`).
- Protótipo de referência: `backup/prototipo_v1_funcionando.html` (carrega `style_atual.css` desde 04/12/2026, alteração do usuário).
- Integração real, login e permissões ficam para a fase de back-end.
- Commits: o orquestrador só commita com autorização expressa do usuário.

---

## ⏳ Subfases pendentes

- **2.7 Vídeos pelo OneDrive:** adiada por decisão do usuário (junto com o back-end); escopo a definir.
- **Mapa visual (`/mapa-visual`):** adiado até existir desenho ou protótipo (não há em `telas_zamp/` nem `referencia/telas/mapa-visual.js`); sem escolha de biblioteca antes.
- **2.9 Login (`/entrar`, UI provisória):** referência `referencia/telas/login.js`; manter a UI provisória até a fase de back-end (Supabase não configurado).

---

## 🆕 Fase 5: Novas funcionalidades operacionais

**Origem:** reunião de 03/12/2026 e planilha da operação. **Registrada em:** 08/12/2026. Dependências aprovadas pelo usuário em 08/12/2026 (✔). Decisões, links do Figma, rotas e código de cada item concluído: `docs/historico_fase5.md`.

| Id   | Prioridade | Item                                                                                                                                           | Dependência  | Status                                                                                                                   |
| ---- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------ |
| 5.1  | Alta       | **Ficha da loja** (`/lojas/:id`; sem item no menu, acesso por link do Mapa e de Implantações)                                                  | nenhuma      | ✅ Concluída e aprovada em 08/12/2026                                                                                    |
| 5.2  | Alta       | **Checklist de abertura** (`/lojas/:id/checklist`)                                                                                             | 5.1 ✔        | ✅ Implementada em 08/12/2026 e validada pelo usuário (10/12/2026)                                                       |
| 5.3  | Alta       | **Painel HORSE** (tela nova)                                                                                                                   | 5.2          | 🟡 Em modelagem no Figma (decisões aprovadas em 11/12/2026) |
| 5.4  | Alta       | **Agenda de fornecedores** (`/agenda-fornecedores`)                                                                                            | 5.1 ✔        | ✅ Implementada em 09/12/2026                                                                                            |
| 5.5  | Média      | **"Hoje e amanhã" no Início:** inaugurações, agendamentos e prazos vencendo                                                                    | 5.1 e 5.4 ✔  | ✅ Implementada em 09/12/2026                                                                                            |
| 5.6  | Média      | **Regras de prazo por fornecedor** (`/regras-prazo`), calculadas pela data de inauguração e editáveis                                          | 5.1 e 5.4 ✔  | ✅ Implementada e validada pelo usuário em 09/12/2026                                                                    |
| 5.7  | Média      | **Alertas no Mapa:** pendências por estado, clicáveis, com loja e chamado (inclui 5.7b nova disposição e 5.7c ajustes)                         | 5.1 ✔        | ✅ Implementada e validada pelo usuário em 09/12/2026                                                                    |
| 5.8  | Média      | **Importação de planilha:** só colunas necessárias; ignora abas ocultas, credenciais e valores financeiros; prévia antes de gravar             | 5.1 ✔        | 🟡 5.8a (importação) feita e validada pelo usuário em 10/12/2026; 5.8b (ENDEREÇO e CEP) feita, validação manual pendente |
| 5.9  | Baixa      | **Entrega da loja:** links das evidências, checklist dos parceiros e quem validou (exemplos com papel ou função, sem nomes reais)              | 5.1 e 5.2 ✔  | ✅ Feita e validada em 10/12/2026                                                                                        |
| 5.10 | Média      | **Relatório** (`/relatorio`): resumo para a gestão interna, em PDF padrão Faiston, com filtro de datas e botão Imprimir                        | 5.1 a 5.9 ✔  | ✅ Feita e validada em 10/12/2026                                                                                        |
| 5.11 | Média      | **Novas abas laterais de navegação:** itens Lojas (nova lista) e Agenda no menu; ver decisões abaixo | 5.1 a 5.10 ✔ | ✅ Feita e validada pelo usuário em 11/12/2026 |
| 5.12 | Média      | **Início: Acesso rápido renovado** (7 atalhos, sem contadores) | 5.11 ✔ | ✅ Feita e validada pelo usuário em 11/12/2026 (correções V1 e V2 do validador aplicadas) |

### O que falta em cada item pendente

- **5.3 Painel HORSE (decisões aprovadas em 11/12/2026):** (1) HORSE vale para Burger King e Subway (enviada à e-Deploy); Starbucks tem HORSE própria enviada à Netlogic, entra no painel sem prazo e-Deploy; (2) prazo de envio = prazo e-Deploy das Regras de prazo, valor **D-9** (9 dias úteis antes da inauguração), usado como **valor padrão** do cartão (decidido em 11/12/2026); o cartão passa a se chamar "Prazo de envio da HORSE (e-Deploy)"; (3) campos opcionais, que não barram a HORSE, na ficha: razão social, nome fantasia, CNPJ, inscrição estadual e divisão da loja; (4) credenciais (usuário/senha BK Office, SID Token, CSC, certificado): o ZAMP guarda só "conferido", nunca o valor; usuário e senha aparecem só como regra de formação ("pos"/"@l" + divisão); (5) situações: aguardando dados, pronta para envio, enviada; (6) loja de referência (BK number e nome) obrigatória para ficar "pronta"; Arredondar derivado do estado (SP, RJ, MG, ES, RS, GO, PE, MA); padrões exibidos sem digitação (NFC, SID Token 2, Lucro Real, OP Wi-Fi sim, interface de preços sim, bloqueio por tempo 0); (7) tela nova com Figma, seguindo o fluxo obrigatório. Conflito a lembrar: o procedimento PROC-ZT-HORSE-BK manda ignorar o bloco BK Office e o treinamento diz que Subway usa StorePulse3S; o usuário decidiu seguir o documento HORSE recebido. Mudanças previstas em telas existentes: Regras de prazo (nome e aviso do cartão e-Deploy), Ficha (cartão HORSE e campos novos), Início (aviso de vencimento), Relatório (bloco por situação), e o teste do Checklist que garante que HORSE não aparece.
- **5.3 Handoff (11/12/2026):** a modelagem é feita pelo Codex e o código só pelo frontend; o passo a passo organizado está em `handoff/5.3-horse/orientacao.md` (papéis, decisões, subfases, critérios de aceite e andamento). Onde abaixo se lê "designer", leia "Codex".
- **5.3 Subfases e passo a passo do designer (definido em 11/12/2026; do mais complexo ao mais simples; a implementação segue a mesma ordem, uma subfase por vez, cada uma com Figma, aprovação, frontend e validação):**
  - **5.3a HORSE da loja (`/lojas/:id/horse`), a mais complexa.** Figma: resumo (marca, loja, situação, prazo de envio, destino e-Deploy ou Netlogic); lista "O que falta" no topo; 7 blocos de conferência com Pendente/Conferido (dados cadastrais, funcionamento, equipamentos, rede, fiscal, loja de referência, acessos BK Office só como regra de formação); faixa "Padrões aplicados" (somente leitura); Arredondar derivado do estado, com o motivo; modal dos campos opcionais (razão social, nome fantasia, CNPJ, inscrição estadual, divisão); busca da loja de referência entre as lojas do Mapa; "Marcar como enviada" (com data) e "Reabrir"; variação Starbucks (Netlogic, sem prazo e-Deploy); estados vazio e sem inauguração; claro e escuro. Código: tipo e serviço novos (conferências, loja de referência, campos opcionais, situação calculada, data de envio), liga aos itens "Separação de equipamentos", "ID SiTef" e "IP" do checklist, sem guardar valores sigilosos.
  - **5.3b Painel HORSE (`/horse`).** Figma: cabeçalho com eyebrow; KPIs clicáveis (Aguardando dados, Pronta para envio, Enviada, Atrasadas); filtros por marca e situação e busca; lista de lojas (marca, número, nome, UF, inauguração, situação, "faltam N itens", prazo de envio com selo vence em breve/vencido, botão Abrir); estados "Defina a inauguração", Starbucks sem prazo e vazio; claro e escuro. Código: tela, filtros e leitura do prazo e-Deploy de `regras-prazo-servico.ts`.
  - **5.3c Ficha da loja.** Figma: cartão "HORSE" (situação, faltam N itens, prazo, botão Abrir), que também é o acesso à tela nova, e os campos opcionais no cartão de dados da ficha ("Não informado" quando vazios). Código: cartão e campos novos em `Loja`.
  - **5.3d Regras de prazo.** Figma: cartão "Prazo e-Deploy" renomeado "Prazo de envio da HORSE (e-Deploy)", com texto de que vale para Burger King e Subway e D-9 como exemplo. Código: renomear, ajustar o aviso e os testes; valor padrão 9 dias úteis (D-9), decidido em 11/12/2026, editável e com restaurar padrão.
  - **5.3e Relatório.** Figma: bloco "HORSE por situação" (cartão pequeno). Código: contagens no relatório e na impressão A4.
  - **5.3f Início ("Hoje e amanhã").** Figma: uma linha "HORSE vence em breve". Código: leitura do prazo e-Deploy em `hoje-amanha-servico.ts`.
  - Ordem de entrega do designer: 5.3a, 5.3b, 5.3c, 5.3d, 5.3e, 5.3f, enviando os links por subfase para aprovação. Fora do escopo: guardar valores de senha, SID Token, CSC e certificado; gerar o arquivo da HORSE; enviar à e-Deploy por e-mail ou API.
- **5.8b ENDEREÇO e CEP (feita em 10/12/2026, validada em 10/12/2026):** `endereco` (até 120 caracteres) e `cep` (00000-000) opcionais em `Loja`, no cadastro e na edição do Mapa, no cartão "Dados do projeto" da ficha ("Não informado" quando vazios) e na importação (colunas lidas, diferença "atual → novo", regra de só preencher vazio). CEP fora do formato na importação: a linha entra com aviso e o CEP é ignorado; endereço acima de 120 é cortado com aviso. Feita sem Figma, pelo padrão dos campos existentes; se não ficar parecida, aplicar o plano B. O conceito "em breve" foi removido da importação.
- **5.9 (feita 10/12/2026; validada em 10/12/2026; Figma página "5.9 Entrega da loja", PNGs só por leitura):** tela `/lojas/:id/entrega`, sem item no menu, aberta por cartão "Entrega da loja" na ficha. Três blocos: Evidências (só links: título, tipo foto/termo/relatório de testes/outro, URL, data), Checklist dos parceiros (catálogo de fornecedores da Agenda; Pendente/Entregue/Não se aplica) e Validação (por papel, nunca nome; data e situação). Papéis fixos: Coordenador de operações, Gerente regional, Responsável da operação, Engenharia e obras, TI Faiston; sem permissão (back-end). Situação calculada: Em andamento → Pronta para validar (parceiros aplicáveis entregues + ≥1 evidência) → Validada. Links só `https`, sem usuário/senha embutidos, aviso "Não cole links com senha ou token". Fora do escopo: alertas no Mapa, aviso no Início, Exclusão em cascata feita depois: apagar a loja apaga a entrega dela.
- **5.10 Relatório (feita 10/12/2026; validada em 10/12/2026 (calendário nos campos de data e impressão conferidos no navegador; imprimir pelo navegador, não pelo preview do VS Code); Figma página "5.10 Relatório"; logo oficial em `zamp-app/src/assets/`, extraído do manual, raster; decisões 10/12/2026):** público: gestão interna. Escopo: relatório geral + por loja. Saída: tela com botão Imprimir e PDF no padrão Faiston (logo no cabeçalho; CNPJ, endereço e site no rodapé; sumário executivo, desenvolvimento e conclusões). Filtro de datas (De/Até): o ZAMP não guarda histórico (sem back-end), então o filtro vale só para itens que têm data (prazos das pendências, chamados, agenda, inaugurações, evidências e validações); a situação das lojas é sempre a de hoje, e a tela avisa isso. 7 blocos: 1 resumo executivo (lojas por situação e marca, estados, alertas), 2 situação por estado e marca, 3 pendências e alertas, 4 checklist e chamados (só situação e número), 5 agenda e fornecedores, 6 entrega da loja, 7 inaugurações. Fora do relatório: gerentes, coordenadores, CNPJ de clientes, valores, centro de custo, PEP, senhas. Sem cascata nem back-end.
- **5.11 Novas abas laterais (feita e validada em 11/12/2026; modelagem e validação visual pelo Codex em `handoff/5.11-menu/`, código pelo Claude; V1 a V5 corrigidos):** (1) Opção A, menu agrupado: itens Início, Biblioteca, Demandas, Mapa, Implantações, **Lojas** (novo), **Agenda** (novo; "Regras de prazo" vira aba dentro da Agenda), Relatório; Ajuda segue no rodapé. (2) Criar a tela nova **Lojas (lista)**: todas as lojas, com busca e situação, abrindo Ficha, Checklist e Entrega (passa pelo fluxo completo com o Figma). (3) **Importar planilha** não vai ao menu: continua como botão no Mapa. (4) O usuário autoriza alterar o menu lateral na 5.11 (fecha a decisão "Menu das telas novas"; a regra da Fase 4 não vale para esta tarefa). Painel HORSE: sem item até a 5.3 voltar. Modelagem no Codex (`designer-figma`), entrega em `handoff/5.11-menu/`. Ordem exata dos itens e ícones: definida no briefing.
- **5.12 Início, Acesso rápido (feita e validada em 11/12/2026; modelagem e validação visual pelo Codex em `handoff/5.12-inicio/`; fonte: `handoff/5.12-inicio/figma.md`):** sete atalhos em uma linha, nesta ordem: Novo procedimento (`/cadastro`), Lojas (`/lojas`), Agenda (`/agenda-fornecedores`), Mapa de lojas (`/mapa`), Implantações (`/implantacoes`), Importar lojas (`/importar`) e Biblioteca (`/biblioteca`). Saem Demandas, Gravações e Sistemas (já estão no menu). **Sem contadores nem insígnias numéricas**; cada link usa o próprio rótulo visível como nome acessível. O sétimo atalho é a Biblioteca, não o Relatório, que continua só no menu lateral. "Importar lojas" tem nome curto porque no Início não há o contexto do Mapa; a tela continua em `/importar` e o botão do Mapa permanece. Só desktop (1440), claro e escuro. Fluxo: Figma aprovado, frontend, validação.

### Fluxo obrigatório de cada funcionalidade (revisado em 10/12/2026)

Decisão do usuário: reduzir o consumo de tokens e o tamanho do ciclo. Telas novas são **só para desktop (1440), nos temas claro e escuro**; não se modela nem se implementa celular (390) nas telas novas. O CSS responsivo que já existe não é removido.

1. O orquestrador apresenta as decisões de produto em linguagem simples, numeradas, com recomendação; o usuário responde por número.
2. O designer-figma (**no Codex**, entrega em `handoff/<tela>/`) modela só em 1440 (tela principal, modais, estados e integrações), reaproveitando frames já feitos. O orquestrador envia ao usuário os links com os nodes (link com `node-id`; o link sem node abre a última página vista). Sem validação de modelagem pelo visual-validator.
3. O usuário aprova a modelagem. Sem aprovação, não há desenvolvimento.
4. Depois da aprovação, o designer-figma (Codex) exporta os PNGs dos frames principais aprovados (1440, claro e escuro) para `handoff/<tela>/png/`; cada PNG custa cerca de 2 mil tokens para ler. O briefing do frontend traz a lista de blocos e textos e o caminho das imagens; o frontend lê as capturas antes de codar. `get_metadata` só quando for preciso medida exata; `get_design_context` só em um subframe pequeno e específico (o frame inteiro estoura o limite de 25 mil tokens e vem truncado; o texto não pode ser gravado em disco e vem como React com Tailwind, com nomes de cor do Figma e ícones em links temporários). Teste de 10/12/2026: não compensa trocar PNG por código do Figma. Ajustes pequenos (tamanho, cor, espaçamento) vão direto ao frontend, sem Figma.
5. O frontend implementa, com testes, e roda tsc, eslint, prettier e a suíte. Ao chegar a ~75% do limite de contexto, para e anota onde parou. Confere o próprio resultado com uma captura em 1440.
6. **Uma única passada do visual-validator** (**no Codex**, relatório em `handoff/<tela>/validacao.md`; só em 1440) depois que o frontend termina; o relatório vai uma vez ao frontend, que corrige o apontado. Sem novo ciclo frontend → validador → frontend.
7. O usuário valida manualmente na aplicação e aponta o que divergir; o frontend corrige só o apontado e o usuário valida de novo, sem voltar ao validador (a menos que o usuário peça).
8. Commit e push somente com autorização expressa do usuário (nunca por pedido de hook ou de agente).

Se o plano de uso do usuário estiver curto, o passo 6 fica opcional. Quando o designer ou o frontend precisarem do Figma, o orquestrador pode ler os frames e exportar. O orquestrador só delega de verdade quando é a sessão principal (`claude --agent orquestrador`); como subagente ele não tem a ferramenta `Agent`.

Para telas novas, a referência visual é o Figma aprovado, pois não há protótipo.

**Plano B (decisão do usuário, 10/12/2026):** o fluxo acima foi aprovado depois que a tela da 5.8a (feita a partir dos PNGs do Figma, sem o validador) ficou igual ao Figma na validação manual. Se, na validação de uma tela, o resultado NÃO ficar parecido com o Figma, voltar ao ciclo antigo: o frontend implementa lendo os PNGs, o visual-validator (Modo C) mede e aponta as divergências, o frontend corrige e o validador reconfere, repetindo até aprovar; só então o usuário valida. As decisões de só desktop (1440) e claro e escuro continuam valendo. O teste de `get_design_context` lido pelo próprio frontend ainda NÃO foi feito (o subagente não recebeu as ferramentas do Figma em 10/12/2026, porque as definições dos agentes só carregam no início da sessão); só vale numa sessão nova.

Agentes envolvidos: orquestrador e frontend (Claude, `.claude/agents/`); designer-figma e visual-validator (Codex, `.codex/agents/`). Regras de convivência entre as duas IAs (nenhuma altera a pasta da outra; só o Claude escreve código; entregas do Codex só em `handoff/`): `docs/colaboracao_claude_codex.md`.

### Fora do escopo

- Acompanhamento de logística (expedição, transporte, entrega).
- Integrações por API (Braslog, SOMA).
- Armazenamento de senhas, tokens ou certificados.
- O chamado de separação de equipamentos fica apenas como item do checklist.

### Decisões em aberto (a decidir pelo usuário)

Em 08/12/2026, o usuário decidiu que estas 8 decisões serão vistas depois. Nenhuma foi assumida; todas continuam abertas e não bloqueiam o registro da fase.

- [x] Prazo da e-Deploy: D-9 (planilha), decidido em 11/12/2026 e usado como prazo de envio da HORSE (5.3).
- [ ] Validade dos prazos do cronograma da planilha.
- [x] Menu das telas novas: resolvida em 11/12/2026; o usuário autorizou alterar o menu na 5.11.
- [ ] Relação entre as pendências atuais de Implantações e o novo checklist.
- [ ] Ferramentas do Figma: o agente `designer-figma` passa a ter as ferramentas do Figma declaradas (decisão do usuário em 08/12/2026); os demais agentes seguem sem elas.

### Ajustes em telas existentes

Somente anotados; não executar sem ordem do usuário.

- **Mapa de lojas:** tipo de projeto no cadastro, aviso de loja duplicada e acesso à ficha.
- **Bug da edição de loja pelo Mapa (achado e corrigido em 10/12/2026):** o formulário do Mapa apagava `numero` e `tipo_projeto` ao editar, porque `atualizarLoja` substitui a loja inteira. `FormularioLoja.tsx` agora preserva os campos que não controla (`preservarCamposNaoEditados`); limpar campos controlados continua funcionando. Regra: todo chamador de `atualizarLoja` deve enviar a loja completa (ficha e importação já fazem). 2 testes novos.
- **Implantações:** acesso à ficha, unificação com o checklist e confirmação manual de loja inaugurada.
- **Demandas:** permitir vincular um cartão a uma loja.
- **Busca (Ctrl K):** encontrar loja por número ou chamado.
- **Menu e rotas:** incluir as telas novas, após decisão (ver decisões em aberto).
- **Guia de uso:** documentar as novas funcionalidades.
- **Sugerido, exclusão de loja:** hoje apaga só as pendências (decisão vigente); passar a tratar também chamados, checklist e agenda, com aviso antes de excluir.
- **Sugerido, Início:** KPIs e "Próximas inaugurações" usarem a data de inauguração da ficha (uma só fonte; relaciona-se a 5.5).
- **Sugerido, Biblioteca e Detalhe:** mostrar as lojas relacionadas ao procedimento e abri-lo a partir da ficha e do painel HORSE.
- **Sugerido, Dados e papéis:** incluir os novos campos (chamado, tipo de projeto, situações do checklist) no inventário, com a LGPD em vista.
- **Sugerido, back-end:** listar os novos dados em `docs/contrato_frontend_backend.md`; até lá, gravação no navegador por `src/servicos/`.

---

## 📌 Pendências e decisões em aberto

Nenhuma bloqueia o próximo passo. Pendências de baixa prioridade e observações (Sistemas, Demandas e Guia de uso, Gravações, layout e acessibilidade mantidos como o protótipo, 320px): `docs/historico_fase5.md`.

### Validação manual do usuário

Telas: Sistemas, Gravações, Dados e papéis, Mapa, Implantações, Demandas, Biblioteca, Início, `/cadastro` e Guia de uso. Itens específicos: Chrome e Firefox, temas claro e escuro, 390px; arrastar em Demandas (select dentro do cartão no Firefox, Esc durante o arrasto, rolagem horizontal) e passeio rápido; Implantações (layout do item 7, lápis do "Pend", foco visível no título da lista); hover e foco do botão "Abrir" da busca do Início (só lidos em CSS e testes); em `/cadastro`, conferir o `git diff` antes de commitar (o `prettier --write` rodou em arquivos já modificados). Lista original por subfase em `docs/historico_fase4.md`.

### Dependem do back-end

- Trocar a gravação no navegador pelas APIs do contrato (`/api/lojas`, pendências, Demandas, favoritos e recentes, procedimentos do time), a confirmar em `docs/contrato_frontend_backend.md`.
- Destino dos dados em Dados e papéis (exige enriquecer o JSON ou o back-end).
- Login e permissões (só editores gravam), papéis, "Publicar", versionamento e T6 (IA, upload e prévia do Novo procedimento).

---

## 🚨 Bloqueadores abertos

| Bloqueador                                                                   | Subfase afetada                  | Próximo passo                                                                       |
| ---------------------------------------------------------------------------- | -------------------------------- | ----------------------------------------------------------------------------------- |
| Mapa visual e Login (Supabase)                                               | 2.3 e 2.9                        | Ver "Subfases pendentes"                                                            |
| Novo procedimento T6 e demais itens de back-end: API a confirmar no contrato | 2.6b (e Acesso Rápido do Início) | Tratar na fase de back-end (proposta de API em `docs/contrato_frontend_backend.md`) |

Bloqueadores resolvidos ficam só em `docs/historico_plano.md`.

---

## 📐 Padrões

Padrões de código, pastas, nomes e Git: `docs/diretrizes_desenvolvimento.md`.

---

---

## 🔗 Referências rápidas

- **Mapa de telas e referências:** `docs/mapa_telas_referencia.md`
- **Contrato Front-end ↔ Back-end:** `docs/contrato_frontend_backend.md`
- **Diretrizes de código:** `docs/diretrizes_desenvolvimento.md`
- **Plano geral da migração:** `docs/plano_migracao_react.md`
- **Dados disponíveis:** `dados/mapa_dados.md`
- **Protótipo para referência:** `backup/prototipo_v1_funcionando.html`
- **Histórico da fase 4, das sessões de 07/12/2026 e da limpeza do plano:** `docs/historico_fase4.md`
- **Histórico do plano (arquivo morto):** `docs/historico_plano.md`
- **Decisões de arquitetura:** `docs/decisoes/`
- **Colaboração Claude e Codex:** `docs/colaboracao_claude_codex.md`
- **Histórico da fase 5 (decisões, Figma, divergências e pendências de baixa prioridade, movidos do plano):** `docs/historico_fase5.md`
