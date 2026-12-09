# Plano de implementação: migração das telas

**Branch:** `feature/fase-3-inicio` (a Fase 2 foi desenvolvida em `feature/fase-2-telas-agrupadas`, mantida como histórico)  
**Criado em:** 02/12/2026  
**Última atualização:** 08/12/2026  
**Status geral:** ⏳ Em andamento

Nota: o nome do branch diz "fase-3", mas as subfases são 2.x; a "Fase 3" do plano geral (dados e serviços) já foi feita junto com as telas.

Histórico: `docs/historico_fase4.md` (detalhe completo da fase 4, das sessões de 07/12/2026 e da limpeza deste plano em 08/12/2026) e `docs/historico_plano.md` (commits por tela, resumos de sessão, critérios de aceite e contagens antigas). O orquestrador lê só este plano e abre os históricos quando precisar do detalhe de algo já feito.

---

## 🎯 Visão geral

| Subfase       | Tela                                           | Status                                                                            |
| ------------- | ---------------------------------------------- | --------------------------------------------------------------------------------- |
| **2.1 e 2.6** | Biblioteca e Detalhe                           | ✅ Concluída (2.1; refeita na 2.6 em 05/12/2026)                                  |
| **2.2 e 2.5** | Mapa de lojas e Implantações                   | ✅ Concluída (ajustes da 2.5 em 04/12/2026); validação manual pendente            |
| **2.3**       | Início, Sistemas e Mapa visual                 | 🟡 Início e Sistemas validados em 04/12/2026; Mapa visual ADIADO                  |
| **2.4**       | Demandas e Guia de uso                         | 🟡 Implementada em 04/12/2026; validação manual pendente                          |
| **2.6b**      | Novo procedimento (`/cadastro`)                | 🟡 Implementada em 05/12/2026; validação manual pendente; T6 depende de back-end  |
| **2.7**       | Vídeos pelo OneDrive                           | ❌ Adiada (junto com o back-end)                                                  |
| **2.8**       | Dados e papéis e Gravações                     | ✅ Concluídas em 07/12/2026 (Dados igual ao protótipo); validação manual pendente |
| **2.9**       | Login                                          | ❌ Pendente (aguarda back-end/Supabase)                                           |
| **5**         | Novas funcionalidades operacionais (5.1 a 5.9) | 🟡 Em andamento (5.1 concluída; 5.2 em modelagem; ver "Fase 5")                   |

Versão anterior da tabela em `docs/historico_fase4.md`.

---

## ▶️ Onde parei / como continuar

- **5.7b Mapa com nova disposição (09/12/2026):** modelagem aprovada e IMPLEMENTADA em 09/12/2026 (commit `9b13518`), conforme a seção "5.7b Mapa com alertas: nova disposição". Suíte: 77 arquivos, 1128 testes ok, 4 ignorados; tsc, eslint e prettier ok. `LojasAlertas.tsx` e `ListaEstados.tsx` foram removidos (sem uso). **Validação manual do usuário PENDENTE.** Mudanças de comportamento: estado único na URL (`?uf=`), sem `uf` abre no estado mais grave, clicar de novo volta ao Brasil todo; mapa mostra alertas por estado (cor por gravidade); abas no lugar do select de situação. Mapa no 1440 com SVG até 450px e cartão de ~640px (decisão j). Não conferido: 768px, 320px, Firefox, leitor de tela e carregando em 390. Divergências do Figma: rótulo sem "· ANTIGO MAPA", rodapé de regras mais completo, selo CH-xxxx com 44px no celular, vazio/sem alerta/carregando abrem em "Brasil todo". **Próximo passo:** usuário valida e aponta divergências; frontend corrige só o apontado. Depois, 5.8 Importação de planilha ou retomar a 5.3.
- **5.7c Ajustes do Mapa (09/12/2026):** após validar a 5.7b, o usuário pediu ajustes; modelagem aprovada no Figma (página "5.7c Ajustes do Mapa", id 248:2; frames 248:3, 248:590, 248:1177, 248:1764, 248:2351, 248:2771) e IMPLEMENTADA. Mapa único com `tom` azul (lojas), vermelho (Vencidos) e marrom (Vence em breve), mesmas faixas 0, 1, 2–3, 4–9, 10+; ao entrar não há estado selecionado (sem `uf` = Brasil todo) e a linha de baixo mostra "Lojas do Brasil todo" e "Alertas do Brasil todo"; com filtro Vencidos ou Vence em breve, clicar no estado mostra só ele e clicar de novo volta a todos; alertas filtrados também pelo tipo do filtro; select "Ordenar:" (padrão: mais antigos primeiro); botão "Ver a lista dos 27 estados" removido; ícone da "Pendência de implantação" trocado por prancheta com exclamação (nome mantido). Suíte: 77 arquivos, 1136 testes ok, 4 ignorados; tsc, eslint e prettier ok. Divergências conhecidas: texto "Toque de novo para ver todos" sob os KPIs de alerta (não está no Figma); fundo do KPI ativo levemente azulado; "Em implantação" também pinta o mapa de azul. Não conferido: 768px, 320px, tema escuro, Firefox. **Validação manual do usuário PENDENTE.**

- **Data:** 09/12/2026. **Branch de trabalho:** `feature/fase5-novas-telas`. Fase 5: 5.1 Ficha da loja, 5.2 Checklist de abertura, 5.4 Agenda de fornecedores, 5.6 Regras de prazo (validada pelo usuário em 09/12/2026) e 5.5 "Hoje e amanhã" + "Próximas inaugurações" no Início concluídas; 5.3 Painel HORSE ⏸ adiada por decisão do usuário. 5.7 Alertas no Mapa IMPLEMENTADA em 09/12/2026 (aguarda validação manual do usuário; sem commit). **Próximo passo:** validar a 5.7, depois 5.8 ou retomar a 5.3 quando houver as informações ou retomar a 5.3 quando houver as informações (itens exigidos por marca para a HORSE ficar "pronta para envio" e prazo de envio). Suíte: 77 arquivos, 1124 testes (1120 ok, 4 ignorados); tsc, eslint e prettier ok. A Fase 4 (branch `feature/fase-4-ajustes-mapas`) está concluída e enviada.
- **Fase 4 (redesign e padronização de ícones, só no conteúdo das páginas; nunca no menu lateral, na barra superior, no nome do sistema nem no layout):** concluída para Mapa de lojas, Implantações, Demandas, Biblioteca e Início, e contraste das insígnias de sistema, tudo validado pelo visual-validator (1440 a 390, claro e escuro). O que mudou em cada tela, as decisões aprovadas e as medições estão em `docs/historico_fase4.md`.
- **Padrão visual aprovado:** ícones de traço 1,8px (`componentes/Icone.tsx`, tamanhos 16/18/20 via prop `tamanho`), um ícone por conceito, caixa de ícone de 36px com fundo suave e ícone de 20px, cabeçalho com eyebrow sem quadrado de ícone, KPIs clicáveis como filtro (`src/estilos/indicadores.css`), alvos de 44px só ≤700px ou em toque, cores de insígnia em `src/estilos/global.css` (o `css/style.css` não é movido nem alterado, decisão do usuário).
- **Fluxo de trabalho (decisão do usuário, revisada em 09/12/2026):** ver "Fluxo obrigatório de cada funcionalidade": o validador visual é opcional; o frontend lê o Figma exportado antes de codar; o usuário valida na aplicação; commit só com autorização. Antes: o visual-validator media e apontava, o frontend corrigia, o validador conferia. Próximo passo combinado: protocolo HORSE, que o usuário vai explicar.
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

## ✅ Subfases concluídas

Commits por tela: `docs/historico_fase4.md`.

- **Biblioteca e Detalhe (2.1, 2.6):** refeitas em 05/12/2026 com Favoritos e Recentes; validadas pelo usuário.
- **Mapa e Implantações (2.2, 2.5):** 03 e 04/12/2026; ajustes da 2.5 (9 de 9) validados pelo visual-validator; validação manual pendente.
- **Sistemas e Início (2.3):** validados pelo usuário em 04/12/2026; em 07/12/2026, gravações relacionadas, cartões e KPIs clicáveis.
- **Demandas e Guia de uso (2.4):** 04/12/2026; validação manual pendente.
- **Novo procedimento (2.6b, `/cadastro`):** 05/12/2026; T1 a T5b integrados à Biblioteca e ao Detalhe; validação manual pendente.
- **Gravações (2.8a):** 07/12/2026; lista, detalhe com capítulos e transcrição, indicadores clicáveis.
- **Barra "Seções da Biblioteca" (G6, 07/12/2026):** em `/biblioteca`, `/sistemas`, `/gravacoes` e `/dados` (inclusive detalhes); contadores 33, 10, 4 e 17; "Mapa visual" fora; aprovada, inclusive a rolagem a 390 e 320px.

---

## ⏳ Subfases pendentes

- **2.7 Vídeos pelo OneDrive:** adiada por decisão do usuário (junto com o back-end); escopo a definir.
- **Mapa visual (`/mapa-visual`):** adiado até existir desenho ou protótipo (não há em `telas_zamp/` nem `referencia/telas/mapa-visual.js`); sem escolha de biblioteca antes.
- **2.9 Login (`/entrar`, UI provisória):** referência `referencia/telas/login.js`; manter a UI provisória até a fase de back-end (Supabase não configurado).

---

## 🆕 Fase 5: Novas funcionalidades operacionais

**Origem:** reunião de 03/12/2026 e planilha da operação. **Registrada em:** 08/12/2026. Nada foi implementado; todos os itens estão pendentes (⏳). Dependências de 5.5 a 5.9 aprovadas pelo usuário em 08/12/2026 (marca ✔ abaixo).

### Prioridade alta

- **5.1 Ficha da loja** (tela nova, rota `/lojas/:id`; sem item no menu, por causa da regra da Fase 4; acesso por link a partir do Mapa e de Implantações). Dependência: nenhuma. Status: ✅ Concluída e aprovada pelo usuário em 08/12/2026 (modelagem, implementação, validação visual e manual); enviada na branch `feature/fase5-novas-telas` (commits `8398ce7` e `875d564`). Link "Abrir ficha" com ícone "+" em Mapa e Implantações. Cartões Procedimentos, Checklist e Fornecedores usam dados fictícios somente leitura até a 5.2 e a 5.4.
  - Figma: https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp (página "5.1 Ficha da loja"). Decisões aprovadas na subseção abaixo. Sem back-end; gravação no navegador por `src/servicos/`.
  - Dados: marca, número da loja, cidade, UF, tipo de projeto (abertura, reimagem, reforma, realocação, desmobilização), data de inauguração e montadora.
  - Vários chamados por loja, cada um ligado a um item, com número e data.
  - Checklist, fornecedores e procedimentos relacionados.
- **5.2 Checklist de abertura.** Dependência: 5.1 ✔. Status: 🟡 IMPLEMENTADA em 08/12/2026 e aprovada pelo visual-validator (Modo C, revalidação final; 3 ajustes baixos do estado vazio e do esqueleto aplicados depois, sem nova passada). **Validação manual do usuário PENDENTE.** Commits `74a1ab8` e o seguinte (ajustes do vazio e do esqueleto). Modelagem aprovada (Modo B) no Figma https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp (página "5.2 Checklist de abertura"). Rota `/lojas/:id/checklist`; código em `zamp-app/src/telas/checklist/`, regras em `utilitarios/checklist-regras.ts`, serviço em `servicos/checklist-servico.ts` (chave `zamp.checklists.v1`). Decisões de 08/12/2026: KPIs contam só itens aplicáveis (excluem "Não necessário"; concluídos + em aberto = total; vencidos é subconjunto de em aberto); excluir o checklist exclui os chamados ligados; "Gerar checklist" fica no estado vazio; borda de campo da 5.2 usa `--cor-campo` (#7f83a0 claro), a 5.1 mantém `--ficha-borda-campo`; "vence em breve" = até 2 dias (constante `DIAS_VENCE_EM_BREVE`); alvos de 44px até 768px. Pendências: conferir a ficha 5.1 a 768px (breakpoint de toque passou de 700 para 768px); esqueleto de carregamento e rolagem do modal a 390px sem comparação visual; PNGs de modais no Figma exportados com Total antigo (9). Para validar: Implantações ou Mapa de lojas > "Abrir ficha" em Loja Vila Nova (`loja-003`) > cartão Checklist de abertura > "Ver checklist completo"; atalhos `/lojas/loja-003/checklist` (preenchido), `/lojas/loja-001/checklist` (vazio), `/lojas/loja-004/checklist` (vazio com 1 chamado). Conferir também a borda dos campos em Implantações, Mapa e menu (`--cor-campo` ficou mais escuro no claro para todo o app) e a ficha 5.1 a 768px. Fora do escopo, já existentes: itens do menu e Buscar com 43px a 768/390, "Fidax · Caderno" 34px.
  - Modelo por marca, gerado no cadastro da loja.
  - Situações: pendente, solicitado, concluído, não necessário.
  - Itens: e-mail da loja, documento do ambiente, IP, ID SiTef, links, separação de equipamentos, celular, notebook e impressora (Simpress).
  - Prazos e dependências (ex.: HORSE aguardando ID SiTef).
- **5.3 Painel HORSE** (tela nova). Dependência: 5.2. Status: ⏸ ADIADA por decisão do usuário (09/12/2026), até ele ter mais informações. Não há página da 5.3 no Figma. Para retomar, definir: itens do checklist que cada marca exige para a HORSE ficar "pronta para envio" e o prazo de envio.
  - Lojas por situação: aguardando dados, pronta para envio, enviada.
  - Mostra o que falta em cada loja e o prazo de envio.
  - Considera o documento de cada marca, conforme os procedimentos.
- **5.4 Agenda de fornecedores** (tela nova). Dependência: 5.1. Status: ✅ Implementada em 09/12/2026 (modelagem aprovada, visual-validator Modo C aprovado, B3 aceito, B4 e B5 mantidos). Figma: https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp (página "5.4 Agenda de fornecedores", node 61:2). Rota `/agenda-fornecedores` (sem item no menu; acesso pelo cartão Fornecedores da ficha); código em `zamp-app/src/telas/agenda-fornecedores/`, regras em `utilitarios/agenda-regras.ts`, serviço em `servicos/agenda-servico.ts` (chave `zamp.agenda.v1`). A agenda é a fonte única; o cartão Fornecedores da ficha deriva dela. Fora do escopo: atalho no Início (5.5), exclusão em cascata ao apagar loja (hoje "Loja removida"), regras de prazo (5.6). Suíte: 65 arquivos, 1009 testes ok, 4 ignorados.
  - Visão diária e semanal por fornecedor e montadora.
  - Situações: a agendar, agendado, concluído.
  - Datas informadas manualmente até a 5.6.

### Prioridade média

| Id  | Item                                                                                                                               | Dependência | Status                                                                                                                                                                                       |
| --- | ---------------------------------------------------------------------------------------------------------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 5.5 | **"Hoje e amanhã" no Início:** inaugurações, agendamentos e prazos vencendo                                                        | 5.1 e 5.4 ✔ | ✅ Implementada em 09/12/2026 (modelagem aprovada, Modo C aprovado; código em `telas/inicio/`: CartaoHojeAmanha e CartaoProximasInauguracoes, regras em `utilitarios/hoje-amanha-regras.ts`) |
| 5.6 | **Regras de prazo por fornecedor,** calculadas pela data de inauguração e editáveis                                                | 5.1 e 5.4 ✔ | ✅ Implementada e validada pelo usuário em 09/12/2026 (ver "5.6 Regras de prazo" abaixo)                                                                                                     |
| 5.7 | **Alertas no Mapa:** pendências por estado, clicáveis, com loja e chamado                                                          | 5.1 ✔       | 🟡 Implementada em 09/12/2026; validação manual pendente (ver "5.7 Alertas no Mapa" abaixo). Remodelagem de layout (5.7b) implementada em 09/12/2026; validação manual pendente (ver "5.7b")                                                                                                  |
| 5.8 | **Importação de planilha:** só colunas necessárias; ignora abas ocultas, credenciais e valores financeiros; prévia antes de gravar | 5.1 ✔       | ⏳ Pendente                                                                                                                                                                                  |

### Prioridade baixa

| Id  | Item                                                                                                                              | Dependência | Status      |
| --- | --------------------------------------------------------------------------------------------------------------------------------- | ----------- | ----------- |
| 5.9 | **Entrega da loja:** links das evidências, checklist dos parceiros e quem validou (exemplos com papel ou função, sem nomes reais) | 5.1 e 5.2 ✔ | ⏳ Pendente |

### 5.2 Checklist de abertura: decisões aprovadas em 08/12/2026

- Tela própria `/lojas/:id/checklist`, aberta pelo link "Ver checklist completo" do cartão da ficha, que vira resumo (contagens e próximos itens). Sem item no menu.
- Modelo único com os 9 itens para todas as marcas e todos os tipos de projeto; cada item pode ser "Não necessário" por loja. Sem adicionar/remover itens, sem modelo por marca (regra da Subway não decidida) e sem edição de modelos.
- Situações iguais às da ficha: pendente, solicitado, concluído, não necessário.
- Prazo digitado à mão (opcional), com destaque de "vence em breve" e "vencido" e um "Prazo sugerido" de exemplo; o cálculo real pela inauguração fica para o 5.6 (prazo e-Deploy e validade do cronograma em aberto).
- Dependências só informativas (ex.: "Aguardando: ID SiTef"), sem bloqueio. HORSE aparece só no painel 5.3.
- Coexiste com as pendências de Implantações (sem alterá-las). Sem controle por papel agora: perfis e permissões serão tratados no back-end.
- Observação curta por item (até 200 caracteres), com aviso para não registrar senhas, tokens ou dados pessoais. Histórico só com "Atualizado em DD/MM/AAAA".
- Situação editada direto na linha; modal "Editar item" para prazo e observação. Não regera: só "Excluir checklist" com confirmação (avisa os chamados ligados). Chamados continuam exigindo checklist gerado.

### 5.1 Ficha da loja: decisões aprovadas em 08/12/2026

- Dados: marca, número, cidade, UF, tipo de projeto, data de inauguração e montadora (opcional).
- Tipo de projeto com 5 selos: Abertura (primária), Reimagem (info), Reforma (aviso), Realocação (ciano #067E9B, selo cheio, texto branco), Desmobilização (perigo). Selos suaves, exceto Realocação. Chips de sistema em 6 tons (sc0 a sc5), texto branco.
- Fundo escuro plano. Botão Voltar dinâmico ("Voltar ao Mapa de lojas" ou "Voltar para Implantações", conforme a origem).
- Chamados exigem checklist gerado. "Adicionar chamado" fica desabilitado, com a dica "Crie o checklist da loja para cadastrar chamados.", enquanto não houver checklist. Item obrigatório (vem do checklist). Número digitado (placeholder CH-0000), único por loja ("Já existe um chamado com este número nesta loja."). Data obrigatória e válida. Chamado sem situação (só número, item e data). Editar e excluir por linha (confirmação "Esta ação não pode ser desfeita.", padrão do diálogo de Implantações).
- KPI de fornecedores: "agendados ou concluídos". KPIs 2x2 em 768 e 390. Ordem dos cartões em todas as larguras: Dados do projeto, Chamados, Procedimentos relacionados, Checklist de abertura, Fornecedores.
- Modais: borda de campo de 1,5px em cor neutro (≥3:1); asterisco vermelho e legenda "* Campo obrigatório"; botão de envio desabilitado também com erro de validação visível; select abre para cima se faltar espaço; a 390px, max-height com rolagem e margem de 16px.
- Estados: preenchido, vazio, carregando (esqueleto resumido, `aria-busy`) e erro ("Loja não encontrada"). Hover e foco não modelados: usar o padrão do projeto.

### 5.6 Regras de prazo: decisões e estado (09/12/2026)

- Modelagem aprovada no Figma https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp (página "5.6 Regras de prazo", node 179:2; tela principal 179:3, 179:485, 179:967, 179:1486; modais 186:2, 187:2, 187:2170, 187:4274, 187:6390; estados 193:2, 193:561, 193:1056, 193:6330; checklist 195:2; agenda 195:1790). Rota `/regras-prazo` (sem item no menu; acesso pela ficha da loja, pelo checklist e pela agenda). Código em `zamp-app/src/telas/regras-prazo/`, regras puras em `utilitarios/prazo-regras.ts`, serviço em `servicos/regras-prazo-servico.ts` (chave `zamp.regras-prazo.v1`, carga inicial vazia em `dados/regras_prazo.json`).
- Decisões: regra = item ou fornecedor + N dias úteis antes da inauguração (calendário brasileiro, só feriados nacionais; Carnaval e Corpus Christi fora); regras padrão globais e ajuste por loja; lista fixa, sem "Nova regra"; prazo e-Deploy e validade do cronograma editáveis e sem valor padrão (nada é calculado enquanto indefinidos); validade global, em dias corridos; e-Deploy em dias úteis; prazo digitado à mão vira "Ajustado manualmente" e nunca é sobrescrito, com "Restaurar prazo calculado"; loja sem inauguração: "Defina a inauguração"; mudança de inauguração: pergunta "Recalcular prazos?" (só os não ajustados); Salvar sempre habilitado, validação ao salvar; prévia mostra data e situação.
- Integrações: o "Prazo sugerido" fixo do checklist foi substituído pelo prazo calculado; a agenda mostra "Sugestão" com "Usar sugestão".
- Aceito: coluna "Fornecedor ou área" com catálogo fixo fictício; grupo da agenda mostra 3 regras (um por fornecedor), contra 4 no Figma.
- Remodelagem dos cartões (09/12/2026, aprovada pelo usuário): cartões "Prazo e-Deploy" e "Validade do cronograma" e estado vazio redesenhados no padrão do Mapa de lojas (Figma, página "5.6 Regras de prazo", área nova y≥33000, nodes 204:702 a 204:1392); sem borda tracejada, valor em Roboto Slab, botões primário/secundário por estado, insígnia de situação do cronograma; implementado em `telas/regras-prazo/PartesRegras.tsx` e `regras-prazo.css`.
- Pendências: o Início ("Hoje e amanhã", 5.5) ainda usa só o prazo digitado; nenhuma outra tela consome o e-Deploy; valores reais de dias a informar pelo usuário; a implementação passou por duas rodadas de correção contra o Figma e não teve a passada final do validador, por decisão do usuário; esta última rodada não foi conferida em navegador (contraste do selo no escuro, tabela e prévia a 390, modal da validade).

### 5.7 Alertas no Mapa: decisões e estado (09/12/2026)

- Figma https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp, página "5.7 Alertas no Mapa" (nodes 208:3, 208:301, 208:599, 208:780, 208:961, 208:1089, 213:138, 213:275, 214:2; estados 211:* e 212:*).
- Alerta = ação pendente vencida ou que vence em até 2 dias (mesmo critério da 5.5). Fontes: pendências de Implantações (por prazo; e TODA pendência crítica aberta de loja ativa, independente da data: sem prazo ou com prazo distante vira nível "Vence em breve" com o rótulo "Crítica · sem prazo" ou "Crítica · prazo DD/MM/AAAA", decisão do usuário em 09/12/2026), itens do checklist (prazo digitado ou calculado), agendamentos "a agendar" com data, prazos calculados por fornecedor (5.6; só lojas em implantação e sem agendamento do fornecedor). Chamado é só selo CH-xxxx nos itens do checklist. Encerradas e pausadas ficam fora.
- Código: regras em `utilitarios/alertas-regras.ts`, serviço `servicos/alertas-servico.ts`, UI em `telas/mapa-lojas/` (SecaoAlertas, FaixaAlertas, EstadosAlertas, LojasAlertas, PainelAlertas, ItemAlerta, EsqueletoAlertas, alertas-mapa.css). UF, filtro e painel ficam na URL (`/mapa?uf=SP&nivel=vencido&painel=1`). Destinos recebem `state.voltarAoMapa` e mostram "Voltar ao Mapa" (`componentes/VoltarAoMapa`); Implantações abre a loja por `?loja=<id>`; checklist destaca o item (`state.itemId`).
- Início (5.5) passou a usar o prazo calculado (`prazoCalculadoDaLoja`, regra única).
- Divergências conhecidas: o Mapa mantém o conteúdo anterior (KPIs de lojas, mapa de lojas e painel de cadastro) abaixo dos alertas; a ficha não tem "cartão de prazos", então o destino do prazo calculado realça o cartão Fornecedores; o selo CH aparece só em itens do checklist (o Figma mostra também em pendência e agendamento); mapa do Brasil dos alertas é compacto (150px); tela cheia no celular vale até 1279px. Essas divergências de layout (ordem da página, mapa compacto, recuo) são tratadas pela 5.7b abaixo.

### 5.7b Mapa com alertas: nova disposição (09/12/2026)

- **Motivo:** após validar a 5.7 na aplicação, o usuário pediu a remodelagem do layout. O conteúdo antigo do Mapa (KPIs, mapa do Brasil, painel de lojas e cadastro) ficou abaixo dos alertas, havia recuo lateral grande e as listas cresciam demais.
- **Figma:** arquivo https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp, página "5.7b Mapa com alertas (nova disposição)" (id 220:2). Use links no formato com nome no caminho: https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=<a>-<b>. Atenção: existe também a página "5.7 Alertas no Mapa" (208:2), que é a versão ANTERIOR e substituída, e 24 frames anteriores (211:*, 212:*, 213:*, 214:2) estão perdidos na página "5.1 Ficha da loja" em y >= 27163; não usar como referência.
- **Frames aprovados** (node-id, nome curto, PNG v2 em `/tmp/claude-1000/s/146377212839/scratchpad/export57b/`):
  - 220:3 principal 1440 claro (`principal_1440_claro_v2.png`)
  - 220:535 principal 1440 escuro (`principal_1440_escuro_v2.png`)
  - 220:1067 principal 390 claro (`principal_390_claro_v2.png`)
  - 220:1432 principal 390 escuro (`principal_390_escuro_v2.png`)
  - 220:1797 painel de alertas em tela cheia 390 claro (`painel-tela-cheia_390_claro.png`)
  - 220:1984 painel em tela cheia 390 escuro (`painel-tela-cheia_390_escuro.png`)
  - 221:2 vazio 1440 claro (`vazio_1440_claro_v2.png`); 221:750 vazio 390 claro (`vazio_390_claro_v2.png`)
  - 221:24 sem alerta 1440 claro (`sem-alerta_1440_claro_v2.png`); 221:772 sem alerta 390 claro (`sem-alerta_390_claro_v2.png`)
  - 221:354 carregando 1440 claro (`carregando_1440_claro_v2.png`); 221:1063 carregando 390 claro (`carregando_390_claro_v2.png`)
  - Observação: a pasta do scratchpad pode ser apagada; se faltar, re-exportar dos nodes acima. Somente o designer-figma tem ferramenta Figma; o orquestrador não tem.
- **Disposição aprovada (1440), de cima para baixo:**
  - Cabeçalho: eyebrow "OPERAÇÃO", título "Mapa de lojas" em Roboto Slab Bold 34px no 1440 e 28px no 390, descrição original "Onde estão as lojas atendidas, estado por estado. Clique em um estado para ver as lojas ou cadastrar uma nova." e botão "Cadastrar loja".
  - Uma linha com os 4 KPIs do Mapa antigo (Lojas, Estados atendidos, Ativas, Em implantação; rótulo de grupo "Resumo das lojas") e, ao lado, os totais Vencidos / Vence em breve (rótulo "Alertas pendentes"), que continuam sendo o filtro.
  - Linha com o cartão "Lojas por estado" (mapa do Brasil com cor por gravidade, legenda Vencido / Vence em breve / Sem alerta e botão "Ver a lista dos 27 estados") à esquerda e o cartão "Estados com alertas", com rolagem interna, à direita.
  - Linha final com "Lojas em <estado>" à esquerda (chip da UF, busca, abas Todas/Ativas/Em implantação, lista com rolagem e botão "Cadastrar loja em <UF>") e "Alertas em <estado>" à direita (contagem total, vencidos e vencem em breve, legenda de ícones por fonte, lista com rolagem e rodapé com as regras).
  - Recuo lateral de 24px, sem largura máxima, só nesta tela. Alturas do Figma: mapa e "Estados com alertas" 440px; painéis de baixo 500px.
- **Itens de alerta compactos:** ícone da fonte no lugar do eyebrow (pendência de implantação = bandeira; item de checklist = checklist; agendamento a agendar = calendário; prazo calculado = relógio), com o nome completo no aria-label e em tooltip; linha de meta "Loja · cidade · data DD/MM/AAAA · atraso"; selo de gravidade; selo CH-xxxx quando houver. A legenda dos 4 ícones fica no painel de alertas. O tooltip aparece só com mouse ou foco, posicionado sem cobrir texto; no toque valem a legenda e o aria-label.
- **Mapa:** UM só mapa do Brasil. Reutilizar o componente real `componentes/MapaBrasil` (contornos em `componentes/mapa-brasil-contornos.ts`, que já aceita cor por gravidade) e REMOVER o mapa compacto da seção de alertas. O mapa do Figma foi refeito com os contornos reais, mas serve só de referência de cor e posição; vale o componente. O quadro do mapa tem fundo (cor/cartao com borda) como o componente real.
- **Celular (390):** coluna única; 4 KPIs em grade 2x2 e 2 totais de alertas; mapa; "Estados com alertas" com rolagem; "Lojas em <estado>" inline com rolagem e ações ficha/editar/excluir em 44px; botão fixo "Ver N alertas de <estado>" abre o painel de alertas em TELA CHEIA (voltar 44px, totais como filtro, legenda, lista, "Voltar ao Mapa"). O painel de alertas não fica inline no 390. Alvos de 44px até 768px; a tela cheia no celular segue valendo até 1279px conforme a 5.7, salvo ajuste.
- **Estados:** vazio (sem lojas: cartão "Nenhuma loja cadastrada ainda" com botão "Cadastrar a primeira loja"; a seção de alertas não aparece), sem alerta (totais 0/0, mapa neutro), carregando (esqueletos nos totais, em Estados com alertas e na lista de alertas) e preenchido. No Figma, vazio, sem alerta e carregando existem só em tema claro; no escuro seguir os mesmos tokens.
- **Decisões aprovadas pelo usuário em 09/12/2026** (ele respondeu "Está aprovado" às propostas recomendadas):
  - (a) Erro: manter a mensagem atual por seção ("Não foi possível carregar..."), para o erro de alertas não esconder o Mapa antigo.
  - (b) Alertas em lista plana, ordenada por loja e data, sem cabeçalho "Loja X (n)".
  - (c) Remover a coluna "Lojas com alerta" da 5.7; o painel de lojas do estado ocupa o lugar.
  - (d) Sem estado selecionado, mostrar alertas do Brasil todo com a UF em cada linha (comportamento atual).
  - (e) Manter "Ver a lista dos 27 estados" sob o mapa e também acionável pelo KPI "Estados atendidos".
  - (f) Tooltip só com mouse ou foco.
  - (g) Alturas 440/500 mantidas.
  - (h) Quadro do mapa com fundo e borda mantido.
  - (i) Título em 34px (1440) e 28px (390).
  - (j) No 1440, aumentar o mapa (cartão mais alto) para as siglas ficarem legíveis. Este ajuste NÃO está no Figma: o frontend aplica na implementação mantendo o padrão visual e avisa a medida usada.
- **O que NÃO muda:** regras de alerta, fontes, filtros (totais como filtro), destinos dos cliques, "Voltar ao Mapa", estados vazio/sem alerta/carregando, pendência crítica sempre alerta, cadastro/edição/exclusão/ficha da loja e testes existentes (devem continuar passando). A URL continua guardando UF, filtro e painel (`/mapa?uf=SP&nivel=vencido&painel=1`).
- **Código a mexer (referência):** `zamp-app/src/telas/mapa-lojas/` (MapaLojas.tsx, SecaoAlertas.tsx, FaixaAlertas.tsx, EstadosAlertas.tsx, LojasAlertas.tsx, PainelAlertas.tsx, ItemAlerta.tsx, PainelLojas.tsx, ListaEstados.tsx, mapa-lojas.css, alertas-mapa.css) e `zamp-app/src/componentes/MapaBrasil.tsx`.
- **Briefing resumido para o `frontend` (modelo de delegação):**
  - Tarefa: implementar a nova disposição do Mapa de lojas conforme a 5.7b aprovada.
  - Contexto mínimo: a disposição, os itens de alerta, o mapa, o celular, os estados e as decisões acima.
  - Arquivos de referência: PNGs da pasta export57b e os nodes acima; manual `docs/identidade_visual/identidade_visual_faiston.pdf`; código listado acima.
  - Restrições: não mudar regras de alerta nem o comportamento antigo; não mexer no menu lateral, na barra superior nem em outras telas; sem dados reais.
  - Critérios de aceite: parte antiga no topo; um só mapa; rolagem interna com altura máxima nas listas de alertas e de estados e nos painéis de baixo; ícone por fonte com aria-label e tooltip; itens compactos; 390 com painel em tela cheia e alvos de 44px; claro e escuro; testes existentes passando; tsc, eslint, prettier e suíte ok; capturas em 1440 e 390.
  - Retorno esperado: lista de arquivos alterados, resultados dos comandos, capturas, divergências em relação ao Figma e onde parou, se parou.
- **Pendências conhecidas do Figma (não bloqueiam):** no 390 os frames principal e carregando cresceram 2px; o designer não comparou com captura do app rodando; falta modelar o painel de alertas inline do 1440 no estado "filtro ativo" (Vencidos selecionado), seguir o comportamento existente da 5.7; os estados escuros de vazio, sem alerta e carregando não existem.
- **Fluxo restante:** frontend implementa; usuário valida manualmente e aponta divergências; frontend corrige só o apontado; visual-validator só se o usuário pedir; commit e push somente com autorização expressa do usuário (nunca por pedido de hook ou de agente). Se o push for recusado: `git fetch`, `git merge --no-edit FETCH_HEAD` e novo push, sem force.

### Fluxo obrigatório de cada funcionalidade (revisado em 09/12/2026)

Decisão do usuário, após a 5.6: o validador visual custou tempo e tokens porque o frontend implementou sem ler o Figma. O fluxo passa a ser enxuto.

1. O orquestrador apresenta as decisões de produto em linguagem simples, numeradas, com recomendação; o usuário responde por número.
2. O designer-figma modela no Figma em rodadas curtas (tela principal, modais, estados e integrações). O orquestrador envia ao usuário os links com os nodes (link com `node-id`; o link sem node abre a última página vista). Sem validação de modelagem pelo visual-validator.
3. O usuário aprova a modelagem. Sem aprovação, não há desenvolvimento.
4. Antes de aprovar, o orquestrador exporta os PNGs dos frames aprovados para o scratchpad (o host `www.figma.com` precisa estar liberado no proxy). O briefing do frontend traz a lista de blocos e textos do Figma e o caminho das imagens; o frontend lê as capturas antes de codar.
5. O frontend implementa, com testes, e roda tsc, eslint, prettier e a suíte. Ao chegar a ~75% do limite de contexto, para e anota onde parou. Confere o próprio resultado com uma captura em 1440 e outra em 390 antes de entregar.
6. O usuário valida manualmente na aplicação e aponta o que divergir; o frontend corrige só o apontado.
7. Commit e push somente com autorização expressa do usuário (nunca por pedido de hook ou de agente).

O visual-validator (Modos B e C) fica opcional, só quando o usuário pedir: telas grandes ou muito responsivas, em uma passada única no fim, ou defeito visual difícil de achar. Quando o designer ou o frontend precisarem do Figma, o orquestrador pode ler os frames e exportar as imagens.

Para telas novas, a referência visual é o Figma aprovado, pois não há protótipo.

Agentes envolvidos: orquestrador, designer-figma, visual-validator e frontend (`.claude/agents/designer-figma.md`).

### Fora do escopo

- Acompanhamento de logística (expedição, transporte, entrega).
- Integrações por API (Braslog, SOMA).
- Armazenamento de senhas, tokens ou certificados.
- O chamado de separação de equipamentos fica apenas como item do checklist.

### Decisões em aberto (a decidir pelo usuário)

Em 08/12/2026, o usuário decidiu que estas 8 decisões serão vistas depois. Nenhuma foi assumida; todas continuam abertas e não bloqueiam o registro da fase.

- [ ] Prazo da e-Deploy: D-1 (reunião), D-3 (procedimento) ou D-9 (planilha).
- [ ] Som (VTT) em Popeyes e Subway: a reunião diz que é padrão, o procedimento diz que não têm.
- [ ] Validade dos prazos do cronograma da planilha.
- [ ] Papel da Netlogic: fornecedor de sistema e/ou montadora.
- [ ] Checklist e situações da Subway.
- [ ] Menu das telas novas: a regra da Fase 4 impede alterar o menu lateral.
- [ ] Relação entre as pendências atuais de Implantações e o novo checklist.
- [ ] Ferramentas do Figma: o agente `designer-figma` passa a ter as ferramentas do Figma declaradas (decisão do usuário em 08/12/2026); os demais agentes seguem sem elas.

### Ajustes em telas existentes

Somente anotados; não executar sem ordem do usuário.

- **Mapa de lojas:** tipo de projeto no cadastro, aviso de loja duplicada e acesso à ficha.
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

## 🔀 Divergências intencionais em relação ao protótipo

### Dados e papéis (2.8b)

- Sem nó de destino na lista: `dados_campos.json` não tem `target`, então a coluna Destino do CSV sai vazia (exige enriquecer o JSON ou o back-end).
- Alvos de 44px só até 700px ou em toque; rótulos `sr-only` extras ("Origem:", "Dado:", "Projeto:"); data do nome do CSV pelo relógio local.

### Implantações (2.5)

- Layout redesenhado na fase 4 (mapa em tamanho cheio com ranking compacto, sem redimensionamento; alvos de 44px até 700px; selos de etapa sem override próprio); detalhe em `docs/historico_fase4.md`.
- "Próximas inaugurações": só datas futuras, filtros ano/mês/dia, lista rolável, sem "Ver todas"; o dia fica em linha própria (evita corte a 390px).
- "Exige atenção agora": faixa horizontal rolável, sem limite de 3 (opção A).
- O total da rosca do pipeline segue o protótipo; o KPI "Em aberto" pode divergir.

### Biblioteca (2.6)

- KPIs "Procedimentos", "Confirmados", "Com passos a confirmar" e "Em revisão" clicáveis (no protótipo são informativos); "Procedimentos" limpa também a aba, "Limpar filtros" mantém a aba (aprovado pelo usuário).
- Favoritos e recentes por navegador, sem login (`zamp.procedimentos.favoritos.v1` e `zamp.procedimentos.recentes.v1`; limite de 12 recentes).
- Lista os 33 procedimentos do catálogo (e os do time, da 2.6b).

### Novo procedimento (2.6b)

- Sem Upload/IA, vídeo, "Confirmado", "Publicar" e papéis; diálogos acessíveis no lugar do toque duplo.
- Alvos de 44px e fonte de 16px só até 640px; cabeçalho do passo em 3 linhas a 390px; rodapé "Status atual" oculto até 640px (regra do protótipo).
- No editor, `.lbl3` e h1 "Novo procedimento" ("Editar procedimento" em edição), pois o protótipo não tem `header.h4x` ali.
- "Descartar" em edição não apaga o rascunho guardado (o protótipo apaga). Data local em vez de UTC. Código `DEMO-NNN` = maior número usado + 1.
- Quebras finas de rodapé e de "N trecho(s) em [colchetes]" (801 a 909px) por métrica do webfont: `docs/historico_fase4.md`.
- KPIs "Confirmados" e "Com passos a confirmar" contam catálogo e time; sem vista nem aba "do time".
- Mudança GLOBAL de comportamento: rolagem ao topo e foco em `#conteudo` a cada troca de rota, no `LayoutPrincipal`.

---

## 🧭 Decisões D1 a D9 do Novo procedimento

Todas aceitas como recomendadas (D5 segue o protótipo): rota única `/cadastro` com `?passo=` e `?aba=`; sem aba Upload/IA, vídeo de origem, papéis, "Confirmado" e "Publicar"; IA e upload adiados para o back-end; diálogos acessíveis; chaves versionadas `.v1` de rascunho e time. Texto integral (D1 a D9) em `docs/historico_fase4.md`.

---

## 📌 Pendências e decisões em aberto

Nenhuma bloqueia o próximo passo.

### Validação manual do usuário

Telas: Sistemas, Gravações, Dados e papéis, Mapa, Implantações, Demandas, Biblioteca, Início, `/cadastro` e Guia de uso. Itens específicos: Chrome e Firefox, temas claro e escuro, 390px; arrastar em Demandas (select dentro do cartão no Firefox, Esc durante o arrasto, rolagem horizontal) e passeio rápido; Implantações (layout do item 7, lápis do "Pend", foco visível no título da lista); hover e foco do botão "Abrir" da busca do Início (só lidos em CSS e testes); em `/cadastro`, conferir o `git diff` antes de commitar (o `prettier --write` rodou em arquivos já modificados). Lista original por subfase em `docs/historico_fase4.md`.

### Sistemas

- Fora do escopo, a decidir: fluxograma SVG, validações editáveis e botão "Novo sistema".
- `?sistema=` na Biblioteca para o link "Ver todos os procedimentos".
- `src/telas/sistemas/sistemas.css` continua só com um comentário; a remoção depende de autorização.

### Demandas e Guia de uso

- Arrastar e soltar não funciona em toque (os botões de mover servem); sem reordenação de listas por teclado (opcional: botões "mover lista"; o protótipo também não tem).
- Cartões de lista ou quadro arquivado ficam fora das consultas; não há função para listar ou restaurar arquivados.
- Abertura automática do passeio no primeiro acesso não migrada (depende de modo demonstração e login). Fundo inerte com Tab preso no passeio (divergência de acessibilidade).
- Textos do guia e do passeio citam coisas que não existem (botão "Ajuda" do menu, barra de abas e rascunho, Pendências e Cobertura, perfil de editor, Perfis e permissões); mantidos como no protótipo por decisão do usuário.
- Da passada do visual-validator de 04/12/2026, seguem pendentes (ou a reconferir): contraste de etiquetas, prazo, avatar, selo e `.gd-n` no escuro (média; `.dm-prazo`, `.dm-av` e `.dm-ct` tratados), alvos de 44px no modal do cartão a 390px, fundo translúcido do modal no tema escuro, placeholder da busca, título do mês e primeira lista cortados a 390px (baixas). Resolvidos na fase 4 (padding duplicado, `.dm-cel` a 390px, `.tut-card` no escuro): `docs/historico_fase4.md`.
- Avisos de React sobre `stroke-dasharray` e `stroke-dashoffset` no gráfico de rosca do Início. Observação O1 (anel roxo no ícone do calendário): não reproduzida.

### Gravações e barra "Seções da Biblioteca"

- Nenhuma gravação tem transcript; o painel de transcrição (testado só com dados fictícios) não aparece.
- Contraste no tema escuro de `.ch4 li.on` e do botão Assistir (mantido como no protótipo; pendência real, junto com o roxo #8B7DFF).
- Alvos de toque menores que 44px na régua de capítulos, no "Abrir gravação" e nos itens da barra "Seções da Biblioteca" (iguais ao protótipo; o celular foi corrigido em 07/12/2026, reconferir).
- F-09 da decisão 0009 adicionada e pendente.

### Layout e acessibilidade mantidos como o protótipo

Nenhum item foi dado como superado pela fase 4; todos seguem valendo (texto integral em `docs/historico_fase4.md`).

- **Biblioteca (2.6):** V3 (anel de foco ~2,3:1 no claro); V4 (contraste de etiquetas de sistema, selo "Confirmado" e estrela no claro); V6 (abas sem setas); V7 (KPI ativo distinto do hover só por anel de 1px); `.rd-ki` de 42px contra 46px entre 768 e 1024px (regra global `inicio.css:192-197`).
- **Novo procedimento (2.6b):** V4 (checklist só por ícone ✓/!); V5 (placeholder 3,42:1 no claro); ícone de play ao lado de `DEMO-NNN` (parece vídeo).
- **Implantações (2.5):** placeholder de "Nova pendência" truncado no celular; checkbox 18x18 (área de 44px é o rótulo); foco do SVG do mapa em `path` (`MapaBrasil.css:74`, só lido no CSS); `letter-spacing` do h1 e `margin` do subtítulo diferentes do protótipo.
- **Adiados:** 2.6: "Mais filtros", "Exportar lista", "Gravação de dd/mm", vídeo (não verificados: aba Recentes com itens reais, paginação dentro de um KPI); 2.2: token de cor de erro, linha da loja apertada em celular, select ~4px maior que a busca.

### Dependem do back-end

- Trocar a gravação no navegador pelas APIs do contrato (`/api/lojas`, pendências, Demandas, favoritos e recentes, procedimentos do time), a confirmar em `docs/contrato_frontend_backend.md`.
- Destino dos dados em Dados e papéis (exige enriquecer o JSON ou o back-end).
- Login e permissões (só editores gravam), papéis, "Publicar", versionamento e T6 (IA, upload e prévia do Novo procedimento).

### A 320px

- `/biblioteca` rola 12px na horizontal por causa dos cartões `li.pc2`/`a.pc2-m` (300px de largura; regra responsável não localizada).
- O menu fixo de baixo (`.menu__nav`/`.menu__rodape`) passa da largura: "Implantações" cortado e "Buscar" fora; não aumenta a largura da página; não se sabe se é intencional.

### Observações

- `main#conteudo` focado a cada troca de rota pode ser anunciado como região por leitor de tela (checar manualmente).
- Alvos de 34 a 42px no menu lateral e na barra superior a 390px; chip "Demonstração / Dados só neste navegador" atrás de "Buscar em tudo" a 860px (layout compartilhado).
- Não verificados: Firefox, WebKit, leitor de tela real e `prefers-reduced-motion`. Valores do toast (96, 112, 120, 136 e 200px) fixos no CSS.
- "Em revisão" no time: regra futura `status==='em_revisao'` (`referencia/telas/biblioteca.js:120`).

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
