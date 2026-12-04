# 📋 PLANO DE IMPLEMENTAÇÃO - FASE 2: Migração de Telas

**Branch:** `feature/fase-3-inicio`  
**Data de criação:** 02/12/2026  
**Última atualização:** 04/12/2026  
**Status geral:** ⏳ Em andamento

---

## 🎯 Visão geral

A Fase 2 é dividida em **5 subfases**, cada uma migra um grupo de telas relacionadas do protótipo para React.

| Subfase | Status | Telas | Prioridade |
|---------|--------|-------|-----------|
| **2.1** | ✅ Completa | Biblioteca + Detalhe | Alta |
| **2.2** | ✅ Completa | Mapa de lojas + Implantações | Alta |
| **2.3** | 🟡 Parcial (Sistemas e Início implementadas e validadas visualmente pelo usuário em 04/12/2026; Mapa visual bloqueado) | Início + Sistemas + Mapa visual | Média |
| **2.4** | 🟡 Implementada (Demandas e Guia de uso, 04/12/2026); validação visual no navegador pendente | Demandas + Guia de uso | Média |
| **2.5** | ❌ Pendente | Dados e papéis + Gravações | Média |
| **2.6** | ❌ Pendente | Login | Média-Alta |

---

## ▶️ Onde parei / como continuar

- **Data:** 04/12/2026
- **Branch:** `feature/fase-3-inicio` (nota: a Fase 2 foi desenvolvida em `feature/fase-2-telas-agrupadas`, mantida como histórico)
- **Última tela concluída:** Implantações (`/implantacoes`) ✅ Subfase 2.2 completa com validação visual e testes aprovados (commits `d722886`, `6dcaf17`, `a4c4491`, `ab02069`).
- **Última tela concluída (Subfase 2.3):** Sistemas (`/sistemas`, refeita conforme o protótipo nesta rodada) e Início (`/`, com Acesso Rápido e links ligados). Commits anteriores: `55d4b72`, `171754e`, `23505b3`, `fe4dfdd`. Commits desta rodada: `03b12bd` (fix(inicio): Acesso Rápido, botão Abrir e links com react-router), `54c6abf` (refactor(sistemas): tela alinhada ao protótipo, grade de cartões e detalhe por `?sis=`) e `a54bcb8` (docs: atualiza PLANO_IMPLEMENTACAO.md).
- **Correção do protótipo (04/12/2026):** o usuário alterou `backup/prototipo_v1_funcionando.html` para apontar para `style_atual.css`, porque o CSS do protótipo não estava carregando. A alteração já foi commitada e enviada pelo usuário (commit do usuário, hash não informado). O protótipo agora carrega o CSS e serve como referência visual confiável.
- **Validação visual (04/12/2026):** o usuário informou que a tela Sistemas está validada e funcionando, e que a tela Início está toda certa, com os testes realizados por ele. Não foram detalhados temas nem tamanhos de tela, além do tema escuro de Sistemas já registrado.
- **Ajuste da busca do Início (04/12/2026, commit pendente do usuário):** o botão "Abrir" dos resultados fica azul (`--primary`, texto `--primary-foreground`) no hover e no `:focus-visible` (anel de foco `outline: 2px solid var(--primary)`); o item não muda de cor no hover; em repouso nenhum item ou botão fica destacado (removidas as classes `top`/`pri` do primeiro resultado); Esc fecha a lista e devolve o foco ao campo (o texto digitado é mantido). Arquivos: `Inicio.tsx`, `inicio.css`, `Inicio.test.tsx`. Observação: hover e foco não foram conferidos no navegador (apenas leitura do CSS e testes).
- **Última tela concluída (Subfase 2.4, 04/12/2026):** Demandas (`/demandas`) e Guia de uso (`/ajuda`), desenvolvidas juntas por decisão do usuário. Implementadas e com testes passando; **validação visual no navegador pendente** (os agentes não têm navegador). Commit desta rodada: pendente do usuário. O usuário informou ter feito um commit geral das etapas anteriores (hash não informado).
- **Próximo passo:** 1) o usuário valida visualmente Demandas e Guia de uso (incluindo o passeio rápido) no navegador: Chrome e Firefox para o arrastar e soltar (select dentro do cartão no Firefox, Esc durante o arrasto, rolagem horizontal ao arrastar lista), temas claro e escuro e largura de 390px; 2) depois, Subfase 2.5 (Dados e papéis + Gravações). **Antes de Gravações, checar o `dados/gravacoes.json`, que não existe** (só existem `gravacao_eventos`, `gravacao_partes`, `gravacao_segmentos` e `gravacao_meta_*`). `/gravacoes` e `/dados` seguem provisórias.
- **Pendências (não bloqueiam o próximo passo):**
  - Demandas e Guia de uso: arrastar e soltar não funciona em toque (os botões de mover servem); listas sem reordenação por teclado (tarefa pequena opcional: botões "mover lista"; o protótipo também não tem); abertura automática do passeio rápido no primeiro acesso não migrada (depende de modo demonstração e login).
  - `dados/gravacoes.json` ausente: precisa ser checado para Gravações (2.5) e para o Mapa visual.
  - Sistemas: serviço de gravações (`dados/gravacoes.json`; hoje cartão, KPI e seção mostram 0 ou "—"); fluxograma SVG, validações editáveis e botão "Novo sistema" (fora do escopo, a decidir); `?sistema=` na Biblioteca para o link "Ver todos os procedimentos"; remoção do arquivo `sistemas.css` (a regra de espelhar a seta de "voltar" foi movida para o `global.css` por decisão do usuário em 04/12/2026; o arquivo foi mantido vazio e sua remoção ainda não foi autorizada).
  - Tela de Cadastro / Novo procedimento (`/cadastro`, hoje provisória): depende de back-end, login e papel. O Acesso Rápido já aponta para ela.
  - `/gravacoes` e `/dados` também são telas provisórias.
  - Teste possivelmente instável (flaky): ver "Ajustes pequenos adiados".
- **Bloqueio (separado das pendências):** Mapa visual (`/mapa-visual`, Subfase 2.3) segue bloqueado: aguarda decisão sobre a biblioteca de timeline e não há protótipo dele em `telas_zamp/` (a pasta `09-mapa/` é o protótipo do Mapa de lojas); `referencia/telas/mapa-visual.js` não existe; `dados/gravacoes.json` também não existe.
- **Testes:** 22 arquivos, 371 passando, 4 ignorados (skipped) e 0 falhas; lint e build ok (após a rodada de Demandas e Guia de uso, 04/12/2026). Os "4 falhos" registrados antes eram, provavelmente, esses 4 ignorados (não confirmado).
- **Decisões vigentes:**
  - Dados de lojas e pendências são JSON fictício (`src/dados/lojas.json`, `src/dados/implantacao_pendencias.json`) usado como carga inicial e gravado no navegador.
  - Lojas são cadastradas, editadas e excluídas pelo Mapa de lojas; a exclusão de uma loja apaga as pendências dela em cascata.
  - Pendências (decisão de 03/12/2026) podem ser criadas, editadas, concluídas/reabertas e excluídas na tela Implantações, como no protótipo, pelo mesmo padrão do serviço de lojas.
  - As telas nunca acessam o localStorage diretamente: tudo passa por `src/servicos/` (`src/servicos/armazenamento-local.ts` é o único ponto de acesso).
  - O diálogo reutilizável de bloqueio de fundo é `src/utilitarios/usar-bloqueio-de-fundo.ts`.
  - Integração real com o back-end, login e permissões ficam para a fase de back-end.
  - Decisão do usuário (04/12/2026): o Acesso Rápido "Novo procedimento" aponta direto para `/cadastro`. A abordagem `/biblioteca?novo=1` foi descartada (ver seção Início).
  - Ajustes pequenos adiados: token de cor de erro em `tokens.css`, linha da loja apertada em celular, altura do select cerca de 4px maior que a da busca, teste de cabeçalho possivelmente instável, remoção de `sistemas.css` (ver "Ajustes pequenos adiados" na seção 2.3).
- **Commits:** o usuário faz os próprios commits. O orquestrador só entrega a lista de arquivos alterados e as mensagens de commit sugeridas.

---

## 2.1 ✅ **Procedimentos** (FEITO)

### Telas implementadas:
- ✅ **Biblioteca de procedimentos** (`/biblioteca`)
  - Commits: `14460c6` - feat: implementa tela Biblioteca
  - Status: Completa com busca e lista funcional
  
- ✅ **Detalhe do procedimento** (`/biblioteca/:id`)
  - Commits: `9b559ca` - feat: implementa tela Detalhe com passos e validações
  - Commits: `91fb641` - test: atualiza teste da rota /biblioteca/:id para a tela real de detalhe
  - Status: Completa com passos, validações e capturas

### Dados usados:
- `dados/procedimentos.json` (33 procedimentos)
- `dados/capturas.json` (imagens de tela)
- `dados/validacoes.json` (pontos de validação)

### Referência no protótipo:
- Funções: `hd4()`, `rdKpisProc()`, `focusView()`
- Arquivo: `referencia/telas/biblioteca.js`, `referencia/telas/procedimento.js`

---

## 2.2 ✅ **Localização e Status** (COMPLETA)

### Telas a implementar:

#### 1️⃣ **Mapa de lojas** (`/mapa`)
- **Status:** ✅ Completa (com cadastro, edição e exclusão — gravação no navegador)
- **Commits:**
  - `7d6d1fd` - Tipos, 27 lojas e 16 pendências fictícias, só para leitura, com os campos do protótipo (tabelas lojas e implantacao_pendencias). O back-end entra depois.
  - `c8b1b43` - feat: implementa tela Mapa de lojas com mapa interativo por estado
  - `8a9a866` - fix: corrige rótulo de /mapa e atualiza testes de rotas
  - `0272289` - docs: define contrato de lojas e proposta para o back-end
  - `e46376a` - feat: permite cadastrar, editar e excluir lojas no Mapa
  - `a0fba67` - plano atualizado (atualização deste arquivo)
- **Data:** 03/12/2026
- **Referência:** `referencia/telas/mapa.js` (linhas 961, 946, 917)
- **Funções:** `mapaView()`, `lojasView()`, `mapaSvg()`
- **Dados usados (JSON fictício como carga inicial, gravação no navegador):**
  - `src/dados/lojas.json` (27 lojas)
  - `src/dados/implantacao_pendencias.json` (16 pendências)
  - `src/tipos/loja.ts` (tipos)
  - `src/servicos/lojas-servico.ts` (serviço de leitura e gravação)
  - `src/servicos/armazenamento-local.ts` (único ponto de acesso ao localStorage)
  - Contornos do Brasil em `src/componentes/mapa-brasil-contornos.ts`
- **Componente reutilizável:** `src/componentes/MapaBrasil.tsx`
- **Complexidade:** 🔴 Alta (SVG interativo)
- **Critérios de aceite:**
  - [x] Mapa visual do Brasil com estados
  - [x] Clique em estado mostra lojas daquele estado
  - [x] Lista de lojas funcional
  - [x] Responsivo (mobile + desktop)
  - [x] Sem erros no console
  - [x] Cadastrar loja
  - [x] Editar loja
  - [x] Excluir loja com confirmação
  - [x] Dados persistem após recarregar a página
- **Cadastro, edição e exclusão (decisão do usuário: feito no front-end, gravando no navegador; commits `0272289` e `e46376a`):**
  1. Serviço de lojas assíncrono com leitura e gravação no navegador (`src/servicos/lojas-servico.ts`; `src/servicos/armazenamento-local.ts` como único ponto de localStorage). No primeiro uso, carrega as 27 lojas e as 16 pendências fictícias. Inclui validação (`validarLoja`) e exclusão em cascata das pendências da loja.
  2. Contrato documentado em `docs/contrato_frontend_backend.md` (seção "Mapa de lojas"), com proposta de API `/api/lojas` a confirmar na fase de back-end.
  3. Cadastro e edição com o formulário completo do protótipo, incluindo o bloco de implantação (`src/telas/mapa-lojas/FormularioLoja.tsx`).
  4. Exclusão com diálogo de confirmação que informa as pendências que serão apagadas (`src/telas/mapa-lojas/ConfirmarExclusaoLoja.tsx`).
  5. Bloqueio do fundo com diálogo aberto (`src/utilitarios/usar-bloqueio-de-fundo.ts`, reutilizável).
- **Pendente para o back-end:**
  - Integração com o back-end (trocar a gravação no navegador pela API `/api/lojas`)
  - Login
  - Permissões (só editores gravam)
- **Ajustes pequenos adiados:**
  - Criar token de cor de erro em `tokens.css`
  - Linha da loja apertada em celular
  - Altura do select cerca de 4px maior que a da busca

#### 2️⃣ **Implantações** (`/implantacoes`)
- **Status:** ✅ Completa (UI principal pronta, validação e testes aprovados)
- **Commits:**
  - `d722886` - fix: alinha tela Implantações com protótipo - botão, tabela, filtros e selos
  - `6dcaf17` - fix: ajusta CSS dos componentes de Implantações conforme protótipo
  - `a4c4491` - fix: integra CSS do protótipo em global.css para aplicar estilos de Cards de Atenção e KPIs
  - `ab02069` - fix: alinha Cards de Atenção e KPIs com protótipo (classes imp-*, rd-ki cores)
- **Data:** 04/12/2026
- **Validação:** Visual e testes aprovados em 04/12/2026
- **Referência:** `referencia/telas/implantacoes.js` (linha 1630)
- **Funções:** `implView()`
- **Dados necessários (já criados):**
  - `src/dados/lojas.json` (lojas, incluindo situação de implantação; carga inicial)
  - `src/dados/implantacao_pendencias.json` (16 pendências; carga inicial)
  - `src/tipos/loja.ts` (tipos)
  - `src/servicos/lojas-servico.ts` (serviço de leitura e gravação no navegador)
- **Observação:** a tela já pode usar o serviço de lojas (lojas com etapa de implantação). As lojas são cadastradas pelo Mapa de lojas; esta tela não precisa de cadastro próprio de loja.
- **Decisão do usuário (03/12/2026) — pendências editáveis:** as pendências de cada loja (categorias documentação, montadora, obras, equipamentos, licenças, outros) **podem ser criadas, editadas, concluídas/reabertas e excluídas**, como no protótipo. A gravação é no navegador, pelo mesmo padrão do serviço de lojas (`src/servicos/lojas-servico.ts` + `src/servicos/armazenamento-local.ts`), com a chave `'zamp.pendencias.v1'`. A tela nunca acessa o localStorage diretamente. Integração real, login e permissões continuam para a fase de back-end.
- **Contrato:** `docs/contrato_frontend_backend.md` deve ganhar as funções de pendência (listar, criar, editar, concluir/reabrir, excluir) e a proposta de API correspondente, a confirmar na fase de back-end.
- **Complexidade:** 🟡 Média
- **Critérios de aceite:**
  - [x] Lista de lojas em implantação
  - [x] Filtro por status/região (funcional em ListaLojas)
  - [x] Dados de progresso visíveis (KPIs, Cards de Atenção, etc)
  - [x] Responsivo
  - [x] Criar pendência
  - [x] Editar pendência (funcionalidade implementada)
  - [x] Concluir e reabrir pendência
  - [x] Excluir pendência com confirmação
  - [x] Pendências persistem após recarregar a página
  - [x] Funções de pendência e proposta de API registradas em `docs/contrato_frontend_backend.md`

### Bloqueadores:
- ✅ ~~Dados de lojas e coordenadas ainda não mapeados~~ - Resolvido com JSON fictício (`src/dados/lojas.json`). Integração real depende do back-end.
- ✅ ~~Estrutura de "implantações" não definida~~ - Resolvido com JSON fictício (`src/dados/implantacao_pendencias.json`). Integração real depende do back-end.

### Próximos passos:
1. [x] Mapear estrutura de dados `lojas` (`7d6d1fd`)
2. [x] Mapear estrutura de dados `implantacoes` (`7d6d1fd`)
3. [x] Criar componente de mapa reutilizável (`src/componentes/MapaBrasil.tsx`)
4. [x] Implementar Mapa de lojas (`c8b1b43`, `8a9a866`)
   - [x] Cadastro, edição e exclusão de lojas no Mapa, com gravação no navegador (`0272289`, `e46376a`)
5. [x] **Implementar Implantações** (UI principal pronta com KPIs, Cards de Atenção, Pendências e formulário inline)
   - [x] Componentes implementados: Cabecalho, KpisStatus, PainelPendencias, ProximasInauguracles
   - [x] Criar, concluir/reabrir e excluir pendências funcionando
   - [x] Alinhamento com protótipo (botão, tabela, filtros e selos)
   - [x] Editar pendência e filtro por status/região (implementados)
6. [x] **Validação visual e testes** com protótipo (`backup/prototipo_v1_funcionando.html`) - **COMPLETO**

---

## 2.3 🟡 **Visualizações e Dashboards** (PARCIAL - Sistemas e Início implementadas e validadas visualmente pelo usuário em 04/12/2026; Mapa visual bloqueado)

### Situação atual:

- **Sistemas:** ✅ implementada conforme o protótipo; validada e funcionando, segundo o usuário (04/12/2026).
- **Início:** ✅ implementada, com Acesso Rápido e links ligados; toda certa, com testes realizados pelo usuário (04/12/2026).
- **⏳ Mapa visual (Bloqueado):**
  - Aguarda decisão sobre library de timeline
  - Baixa prioridade temporária
  - Pode iniciar após aprovação

---

### Telas a implementar:

##### 2️⃣ **Sistemas** (`/sistemas`) - 🟢 Baixa complexidade
- **Status:** ✅ Implementada (refeita conforme o protótipo); validada e funcionando, segundo o usuário (04/12/2026)
- **Data:** 04/12/2026
- **Commits:**
  - `55d4b72` - feat: implementa tela Sistemas com grid 2 colunas, KPIs, filtros e painel de detalhes (versão anterior, substituída nesta rodada)
  - `171754e` - refactor: implementa estilos CSS/variáveis tokens para telas Sistemas e Início
  - (versão inicial, depois substituída) `3854c0c` - feat: implementa tela Sistemas com tabela, busca e ordenação
  - `54c6abf` - refactor(sistemas): alinha tela ao protótipo com grade de cartões e detalhe por `?sis=` (refação conforme o protótipo `tabSistemas4`)
- **Formato real da tela (conforme o protótipo `tabSistemas4`):** grade de cartões `.sy-card`, 4 KPIs, busca e filtro por procedimentos (parâmetros `?sq=` e `?tut=`) e detalhe do sistema em `?sis=`. A versão anterior (tabela e painel lateral) não existia no protótipo e foi substituída.
- **Arquivos:** `src/telas/sistemas/Sistemas.tsx`, `src/telas/sistemas/sistemas.css` (mantido vazio; a única regra foi movida para o `global.css` em 04/12/2026), `src/servicos/sistemas-servico.ts`, `src/telas/sistemas/Sistemas.test.tsx`, `src/telas/sistemas/Sistemas.vazio.test.tsx` (11 testes no total das duas suítes de Sistemas).
- **Referência:** `referencia/telas/sistemas.js` (linha 418)
- **Funções:** `tabSistemas4()`
- **Dados:** `dados/sistemas.json` (10 sistemas) - **JÁ EXISTEM**
- **Complexidade:** 🟢 Baixa
- **Dependências:** Nenhuma ✅
- **Critérios de aceite:**
  - [x] Todos os sistemas listados (10 sistemas comprovados nos testes)
  - [ ] Colunas: nome, host, propósito, seal: não se aplica; o protótipo não tem colunas (grade de cartões). Host e seal ficam no detalhe.
  - [~] Ordenação: comprovada apenas como a ordem padrão do protótipo; não há ordenação interativa
  - [~] Responsivo: o CSS vem do protótipo; o usuário validou a tela em 04/12/2026, sem detalhar tamanhos de tela
  - [~] Sem erros no console: não há `console.log` e os testes rodam sem avisos; o usuário não detalhou a conferência do console
  - [x] Validação visual no navegador: feita pelo usuário em 04/12/2026 ("validada e funcionando"); tema escuro confirmado antes, sem detalhar outros temas ou tamanhos
- **Pendências:**
  - Serviço de gravações (`dados/gravacoes.json`): cartão, KPI e seção mostram 0 ou "—" até existir
  - Fluxograma SVG, validações editáveis e botão "Novo sistema": fora do escopo, a decidir
  - `sistemas.css` mantido vazio (regra da seta de "voltar" movida para o `global.css` em 04/12/2026): remoção do arquivo ainda sem autorização
  - `?sistema=` na Biblioteca para o link "Ver todos os procedimentos"

---

#### **Grupo B - Agente 2** 👨‍💻

##### 1️⃣ **Início / Home** (`/`) - 🟡 Média complexidade
- **Status:** ✅ Concluída (UI pronta, buscador, KPIs, grid Bento, Acesso Rápido e links ligados)
- **Data:** 04/12/2026
- **Commits:** `e4b87fd` (versão inicial), `23505b3`, `171754e`, `fe4dfdd`; linkagem desta rodada: `03b12bd` (fix(inicio): faz Acesso Rápido, botão Abrir e links navegarem com react-router)
- **Linkagem (concluída):**
  - [x] Acesso Rápido com `Link` do react-router: Novo procedimento `/cadastro`, Demandas `/demandas`, Gravações `/gravacoes`, Mapa de lojas `/mapa`, Sistemas `/sistemas`
  - [x] Botão "Abrir" dos resultados da busca vai para `/biblioteca/:id`
  - [x] Links "Ver sistemas", "Abrir quadro" e "Calendário" corrigidos (`/sistemas`, `/demandas`, `/demandas`)
  - [x] Nenhum `href="#/` restante em `src`
  - [x] Testes de Início cobrem a linkagem
  - Observação: `/demandas`, `/gravacoes` e `/cadastro` são telas provisórias.
- **`?novo=1` descartado (decisão do usuário):** a Biblioteca não tem fluxo de criação. No protótipo, "Novo procedimento" é uma tela inteira (`#/caderno?aba=procedimentos&novo=1`) com ponto de partida, formulário, rascunho e revisão, dependente de login/papel e de back-end. Por isso o Acesso Rápido aponta direto para `/cadastro`, e a tela real de Cadastro / Novo procedimento fica como pendência futura (precisa de back-end).
- **Validação:** feita pelo usuário em 04/12/2026: tela toda certa, com os testes realizados por ele (sem detalhar temas ou tamanhos de tela).
- **Ajuste da busca de procedimentos (04/12/2026, pedido do usuário após a validação; commit pendente do usuário):**
  - Botão "Abrir" dos resultados azul (`--primary`, texto `--primary-foreground`) no hover e no `:focus-visible` (anel de foco `outline: 2px solid var(--primary)`); o item não muda de cor no hover.
  - Em repouso nenhum item ou botão fica destacado (removidas as classes `top`/`pri` do primeiro resultado).
  - Esc fecha a lista e devolve o foco ao campo; o texto digitado é mantido.
  - Arquivos: `src/telas/inicio/Inicio.tsx`, `src/telas/inicio/inicio.css`, `src/telas/inicio/Inicio.test.tsx`.
  - Observação: hover e foco não foram conferidos no navegador (apenas leitura do CSS e testes).
- **Testes:** 12 arquivos, 180 passando, 4 ignorados (skipped) e 0 falhas; lint e build ok (após o ajuste da busca). Os "4 falhos" registrados antes eram, provavelmente, esses 4 ignorados (não confirmado). Um teste de cabeçalho (`getByRole('banner')`, provavelmente `src/app/rotas.test.tsx`) falhou uma vez e passou em 2 reexecuções: possível teste instável, a investigar.
- **Referência:** `referencia/telas/inicio.js` (linha 331)
- **Funções:** `homeView()`
- **Dados:** 
  - `dados/procedimentos.json` (33 procedimentos) - já importados na 2.1
  - `dados/sistemas.json` (10 sistemas) - será carregado
  - `dados/lojas.json` (27 lojas) - já importadas na 2.2
- **Complexidade:** 🟡 Média (dashboard com múltiplos cards)
- **Dependências:** Nenhuma ✅ (todos os dados já existem)
- **Critérios de aceite:**
  - [x] Cards de procedimentos recentes
  - [x] Cards de sistemas principais
  - [x] KPIs/métricas
  - [x] Responsivo
  - [x] Sem console errors
  - [x] Buscador funcional
  - [x] Grid Bento com acesso rápido
  - [x] Validação visual com protótipo (feita pelo usuário em 04/12/2026)

---

#### **⏳ Futuro (Bloqueado)**

##### 3️⃣ **Mapa visual / Linha do tempo** (`/mapa-visual`) - 🔴 Alta complexidade
- **Status:** ⏳ Bloqueado (aguarda aprovação de lib de timeline)
- **Referência:** `referencia/telas/mapa-visual.js` (**não existe**; funções a localizar). Não há protótipo do Mapa visual em `telas_zamp/` (a pasta `09-mapa/` é o protótipo do Mapa de lojas).
- **Dados:** `gravacoes` (**`dados/gravacoes.json` não existe**; existem `gravacao_eventos`, `gravacao_partes`, `gravacao_segmentos` e `gravacao_meta_*`), `gravacao_segmentos`
- **Complexidade:** 🔴 Alta (timeline com scroll/zoom)
- **Prioridade:** ⏬ Baixa por enquanto
- **Bloqueador:** 📍 Decisão sobre library de timeline (Chart.js, Plotly, React Timeline, custom SVG, etc.)
- **Próximo passo:** Consultar PO sobre preferência de library
- **Critérios de aceite (futuro):**
  - [ ] Timeline visual dos eventos
  - [ ] Filtro por período/gravação
  - [ ] Interação com scrubber/timeline
  - [ ] Responsivo

### Próximos passos:
1. ✅ **Sistemas** - implementada conforme o protótipo
2. ✅ **Início** - implementada
3. ✅ **Linkagem do Acesso Rápido** - concluída (Novo procedimento → `/cadastro`, Demandas → `/demandas`, Gravações → `/gravacoes`, Mapa de lojas → `/mapa`, Sistemas → `/sistemas`)
4. ✅ **Validação visual de Sistemas e Início** - feita pelo usuário em 04/12/2026 (Sistemas validada e funcionando; Início toda certa)
5. ✅ **Ajuste da busca do Início** - feito em 04/12/2026; commit pendente do usuário; hover e foco do botão "Abrir" ainda não conferidos no navegador
6. ✅ **Demandas e Guia de uso (2.4)** - implementadas em 04/12/2026 (ver seção 2.4); validação visual pendente
7. ⏳ **Mapa visual** aguarda aprovação de library (bloqueado)

### Ajustes pequenos adiados (2.3):
- Teste de cabeçalho (`getByRole('banner')`, provavelmente `src/app/rotas.test.tsx`) falhou uma vez e passou em 2 reexecuções: possível teste instável, a investigar.
- Remoção de `src/telas/sistemas/sistemas.css`: a única regra (espelhar a seta de "voltar") foi movida para o `global.css` em 04/12/2026 e o arquivo foi mantido vazio; a remoção ainda depende de autorização.

---

## 2.4 🟡 **Suporte** (IMPLEMENTADA em 04/12/2026; validação visual no navegador pendente)

Demandas e Guia de uso foram desenvolvidas juntas por decisão do usuário. Commit: pendente do usuário (o usuário faz os próprios commits).

### Telas implementadas:

#### 1️⃣ **Demandas** (`/demandas`)
- **Status:** ✅ Implementada, com testes passando; 🟡 validação visual no navegador pendente
- **Data:** 04/12/2026
- **Referência:** `referencia/telas/demandas.js` (linha 784)
- **Funções:** `demandasView()`
- **Dados:** `src/dados/demandas.json` (1 quadro, 4 listas, 10 cartões), carga inicial gravada no navegador. Usuário fixo "Eu".
- **Arquivos (base de dados):** `src/tipos/demanda.ts`, `src/dados/demandas.json`, `src/servicos/demandas-servico.ts` (73 testes). Chaves no navegador: `zamp.quadros.v1`, `zamp.listas.v1`, `zamp.demandas.v1`.
- **Arquivos (tela):** `src/telas/demandas/Demandas.tsx`, `demandas.css`, `demandas-utilitarios.ts`, `LinhaCartao.tsx`, `MinhasTarefas.tsx`, `CalendarioDemandas.tsx`, `usar-foco-apos-alternar.ts`, `Demandas.test.tsx`, `Demandas.visoes.test.tsx`. `VisaoEmConstrucao.tsx` removido (arquivo apagado no repositório de trabalho). Também alterado: `src/app/LayoutPrincipal.tsx`. Ícones acrescentados: cal, left, up, down, grip, chat, arch, x.
- **Contrato:** seção 9 "Tela: Demandas" em `docs/contrato_frontend_backend.md`, com proposta de API REST a confirmar no back-end.
- **O que a tela tem:**
  - Cabeçalho, abas por `?vista=` e 4 KPIs.
  - Quadro: quadros, listas, cartões, filtros e estado vazio.
  - Botões extras no cartão, aprovados pelo usuário: mover para cima/baixo, select de lista, arquivar e excluir em 2 toques.
  - Modal do cartão com autosave: título, descrição, etiquetas (8 cores), membros, prazo, concluir, checklist, comentários, mover, procedimento relacionado, arquivar e excluir com confirmação.
  - Arrastar e soltar HTML5 de cartões e listas (sem biblioteca).
  - Minhas tarefas: grupos Atrasados, Hoje, Próximos 7 dias, Depois, Sem prazo e Concluídos.
  - Calendário: grade mensal, lista do dia, navegação por mês e por teclado; mês e dia voltam para hoje ao trocar de aba.
- **Complexidade:** 🔴 Alta (quadro com arrastar e soltar, modal, duas visões extras)
- **Critérios de aceite:**
  - [x] Serviço de dados com testes (73 testes em `demandas-servico.ts`)
  - [x] Quadro com listas, cartões, filtros e estado vazio (testes da tela)
  - [x] Modal do cartão com autosave (testes da tela)
  - [x] Minhas tarefas e Calendário (testes das visões)
  - [x] Arrastar e soltar de cartões e listas implementado (testes; sem conferência no navegador)
  - [x] Dados gravados no navegador pelo serviço (a tela não acessa o localStorage)
  - [x] Contrato e proposta de API registrados em `docs/contrato_frontend_backend.md` (seção 9)
  - [x] Lint, build e testes ok (22 arquivos, 371 passando, 4 ignorados, 0 falhas)
  - [~] Responsivo: o CSS segue o protótipo, mas a conferência em 390px não foi feita
  - [~] Temas claro e escuro: não conferidos no navegador
  - [ ] Validação visual no navegador (Chrome e Firefox; arrastar, select dentro do cartão no Firefox, Esc durante o arrasto, rolagem horizontal ao arrastar lista): pendente, a cargo do usuário
- **Diferenças em relação ao protótipo / limites:**
  - Cartões de lista ou quadro arquivado ficam fora das consultas (diferente do protótipo); não há função para listar ou restaurar arquivados.
  - Arrastar e soltar não funciona em toque; os botões de mover continuam disponíveis.
  - Sem caminho de teclado para reordenar listas (o protótipo também não tem).
- **Pendências:**
  - Validação visual no navegador.
  - Opcional: botões "mover lista" para reordenar por teclado e toque.
  - Integração real com o back-end (API do contrato), login e permissões na fase de back-end.

#### 2️⃣ **Guia de uso** (`/ajuda`)
- **Status:** ✅ Implementada, fiel ao protótipo, com testes passando; 🟡 validação visual no navegador pendente
- **Data:** 04/12/2026
- **Referência:** `referencia/telas/guia.js` (linha 1052)
- **Funções:** `ajudaView()`
- **Dados:** `src/dados/guia_uso.json` (11 seções); textos revisados (login, modo demonstração, Caderno e nomes de tela). Por decisão do usuário, ficam como estão os pontos duvidosos: Pendências e Cobertura, Perfis e permissões e as menções ao passeio rápido.
- **Arquivos:** `src/tipos/guia.ts`, `src/servicos/guia-servico.ts` (busca pura), `src/telas/ajuda/GuiaUso.tsx`, `src/telas/ajuda/GuiaUso.test.tsx`. Ícones `sys` e `user` acrescentados ao `Icone`.
- **Passeio rápido (botão "Fazer o passeio rápido", 8 passos):** `src/dados/passeio_rapido.json`, `src/tipos/passeio.ts`, `src/servicos/passeio-servico.ts` (e teste), `src/componentes/PasseioRapido.tsx`, `PasseioRapido.css` e `PasseioRapido.test.tsx`, `src/componentes/TextoComNegrito.tsx`, `src/app/passeio-contexto.ts`, `src/app/LayoutPrincipal.tsx`. Persistência de "já visto" na chave `po-tutorial-v1`.
- **Complexidade:** 🟢 Baixa (conteúdo em JSON) mais o passeio rápido
- **Critérios de aceite:**
  - [x] Conteúdo de ajuda organizado (11 seções em JSON)
  - [x] Busca de ajuda funcional (serviço de busca pura, com testes)
  - [x] Botão "Fazer o passeio rápido" e passeio de 8 passos (testes)
  - [x] Persistência "já visto" (`po-tutorial-v1`)
  - [x] Lint, build e testes ok
  - [~] Responsivo: o CSS segue o protótipo, mas a conferência em 390px não foi feita
  - [ ] Validação visual no navegador, incluindo o passeio: pendente, a cargo do usuário
- **Divergências e limites (registrados, mantidos):**
  - A abertura automática do passeio no primeiro acesso NÃO foi migrada (depende de modo demonstração e login).
  - Fundo inerte com Tab preso dentro do passeio (divergência de acessibilidade em relação ao protótipo).
  - Textos do passeio no protótipo citam coisas que não existem: botão "Ajuda" do menu (passo 1), barra de abas e rascunho (passo 3), Pendências e Cobertura (passo 5) e perfil de editor (passo 8). Mantidos como no protótipo.
- **Pendências:**
  - Validação visual no navegador (guia e passeio).
  - Abertura automática do passeio no primeiro acesso (depende de modo demonstração e login).

### Próximos passos:
1. Validação visual de Demandas e Guia de uso pelo usuário (Chrome e Firefox, temas claro e escuro, 390px).
2. Subfase 2.5: Dados e papéis e Gravações (checar a ausência de `dados/gravacoes.json` antes de Gravações).

## 2.5 ❌ **Análise e Consulta** (PRÓXIMA, após a validação visual da 2.4)

### Telas a implementar:

#### 1️⃣ **Dados e papéis** (`/dados`)
- **Status:** 🟡 Provisória (apenas TelaProvisoria)
- **Referência:** `referencia/telas/dados.js` (linha 462)
- **Funções:** `tabDados4()`
- **Dados:** `dados/dados_campos.json`, `dados/papeis.json`
- **Complexidade:** 🟡 Média (duas tabelas, possivelmente com abas)
- **Critérios de aceite:**
  - [ ] Duas seções: Campos e Papéis
  - [ ] Tabelas funcionais com colunas corretas
  - [ ] Responsivo

#### 2️⃣ **Gravações** (`/gravacoes`)
- **Status:** 🟡 Provisória (apenas TelaProvisoria)
- **Referência:** `referencia/telas/gravacoes.js` (linha 1245)
- **Funções:** `gravView()`
- **Dados:** `dados/gravacoes.json` (**não existe; checar antes de começar**), `dados/gravacao_segmentos.json`, `dados/gravacao_eventos.json` (também existem `gravacao_partes` e `gravacao_meta_*`)
- **Complexidade:** 🔴 Alta (player, timeline, múltiplas visualizações)
- **Critérios de aceite:**
  - [ ] Lista de gravações
  - [ ] Player de gravação funcional
  - [ ] Segmentos/eventos visíveis na timeline
  - [ ] Sincronização de player com timeline
  - [ ] Responsivo

### Próximos passos:
1. Implementar Dados e papéis (tabelas simples)
2. Implementar Gravações (requer media player ou lib)

---

---

## 2.6 ❌ **Autenticação** (AGUARDANDO 2.5)

### Telas a implementar:

#### 1️⃣ **Login** (`/entrar`)
- **Status:** 🟡 Provisória (já existe implementação)
- **Referência:** `referencia/telas/login.js` (linhas 1386, 1403)
- **Funções:** `loginPagina()`, `renderLogin()`
- **Dados:** Autenticação (Supabase - modo demonstração)
- **Complexidade:** 🟡 Média (integração com Supabase)
- **Bloqueador:** 📍 Supabase ainda não configurado (fase 1-2 sem autenticação real)
- **Critérios de aceite:**
  - [ ] Form de login visual (ainda sem envio real)
  - [ ] Validação básica de campos
  - [ ] Redirecionamento após login (Fase 5)
  - [ ] Responsivo

### Próximos passos:
1. Implementar UI do login (já feita?)
2. Integrar com Supabase (Fase 5)

---

## 📋 Padrões e Convenções

Todas as telas devem seguir:

### Estrutura de pastas:
```
src/telas/<nome-da-tela>/
  ├── NomeTela.tsx          # Componente principal
  ├── NomeTela.test.tsx     # Testes
  ├── nome-tela.css         # Estilos (opcional)
  └── componentes/          # Componentes internos (opcional)
```

### Nomeação:
- Componentes: `PascalCase.tsx` (ex: `MapaLojas.tsx`)
- Serviços: `kebab-case.ts` (ex: `lojas-servico.ts`)
- CSS: `kebab-case.css`

### Dados:
- Acesso **sempre** via `src/servicos/`
- Nunca ler JSON diretamente em componentes
- Importar tipos de `src/dados/tipos.ts`

### Qualidade:
- Sem `console.log` de debug no código final
- ESLint + Prettier passando
- Testes de componentes para lógica complexa
- Comparação visual com protótipo antes de aceitar

### Referência do protótipo:
- Abrir `backup/prototipo_v1_funcionando.html` em navegador
- Correção de 04/12/2026: o protótipo passou a apontar para `style_atual.css` (o CSS anterior não carregava); alteração feita e commitada pelo usuário (hash não informado). Agora ele carrega o CSS e é referência visual confiável.
- Comparar comportamento, layout e dados
- Notar erros visuais ou funcionais
- Documentar diferenças (se houver justificativa)

---

## 🚨 Bloqueadores conhecidos

| Bloqueador | Subfase afetada | Status | Próximo passo |
|------------|-----------------|--------|---------------|
| Dados `lojas` não mapeados | 2.2 | ✅ Resolvido (JSON fictício, `7d6d1fd`) | Integração real depende do back-end |
| Dados `implantacoes` não mapeados | 2.2 | ✅ Resolvido (JSON fictício, `7d6d1fd`) | Integração real depende do back-end |
| Dados `demandas` não mapeados | 2.4 | ✅ Resolvido (`demandas.json` fictício + serviço, 04/12/2026) | Integração real depende do back-end (contrato, seção 9) |
| Dados `guia_uso` não definidos | 2.4 | ✅ Resolvido (`guia_uso.json`, conteúdo estático, 04/12/2026) | Nenhum |
| `dados/gravacoes.json` ausente (existem só `gravacao_eventos`, `gravacao_partes`, `gravacao_segmentos` e `gravacao_meta_*`) | 2.5 (Gravações) e 2.3 (Mapa visual) | ⏳ A checar | Checar com o PO/dados antes de iniciar Gravações; Mapa visual segue bloqueado (sem protótipo em `telas_zamp/` e sem `referencia/telas/mapa-visual.js`) |
| Supabase não configurado | 2.6 | ⏳ Esperado na Fase 5 | Manter UI por enquanto |
| Tela Cadastro / Novo procedimento (`/cadastro`) depende de back-end, login e papel | 2.3 (Acesso Rápido do Início) | ⏳ Aguardando back-end | Manter `/cadastro` provisória; implementar na fase de back-end |

---

## 📊 Status atualizado

**Última verificação:** 04/12/2026

| Subfase | Telas prontas | Total | % Completo | Notas |
|---------|---------------|-------|-----------|-------|
| 2.1 | 2 | 2 | 100% ✅ | Concluída |
| 2.2 | 2 | 2 | 100% ✅ | Validação e testes aprovados em 04/12/2026 |
| 2.3 | 2 | 3 | 67% | ✅ Sistemas + Início implementadas (2 de 3) e validadas visualmente pelo usuário em 04/12/2026. Mapa visual bloqueado (library de timeline) |
| 2.4 | 2 | 2 | 100% ✅ | Demandas + Guia de uso implementadas em 04/12/2026, com testes; validação visual no navegador pendente |
| 2.5 | 0 | 2 | 0% | Próxima (Dados e papéis + Gravações); checar `gravacoes.json` ausente |
| 2.6 | 0 | 1 | 0% | Aguardando 2.5 |
| **Total Fase 2** | **8** | **12** | **67%** | 2+2+2+2+0+0 = 8 de 12 (66,7%). Mapa visual (2.3) bloqueado |

---

## 📝 Como atualizar este arquivo

A cada tela completada:

1. Mude o status de ❌/🟡 para ✅
2. Adicione commit/PR onde foi feita
3. Preencha a data de conclusão
4. Atualize % Completo
5. Faça commit com: `docs: atualiza PLANO_IMPLEMENTACAO.md`

Exemplo:
```markdown
#### 1️⃣ **Mapa de lojas** (`/mapa`)
- **Status:** ✅ Completa
- **Commits:** `abc123d` - feat: implementa mapa com SVG interativo
- **Data:** 05/12/2026
```

---

## 🔗 Referências rápidas

- **Mapa de telas e referências:** `docs/mapa_telas_referencia.md`
- **Contrato Front-end ↔ Back-end:** `docs/contrato_frontend_backend.md`
- **Diretrizes de código:** `docs/diretrizes_desenvolvimento.md`
- **Plano geral da migração:** `docs/plano_migracao_react.md`
- **Dados disponíveis:** `dados/mapa_dados.md`
- **Protótipo para referência:** `backup/prototipo_v1_funcionando.html`

---

## 💡 Dicas

- Use a branch `feature/fase-3-inicio` para todo o trabalho
- Faça commits pequenos e descritivos (`feat:`, `fix:`, `docs:`)
- Sempre compare com o protótipo antes de dar como pronta
- Se encontrar dados faltando, documente e abra uma issue ou questão
- Se precisar refatorar algo anterior, use `refactor:` no commit

---

**Manutenido por:** `mateus.burkle@faiston.com`  
**Contato em caso de dúvidas:** Consultar orquestrador ou abrir issue no GitHub
