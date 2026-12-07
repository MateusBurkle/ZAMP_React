# Histórico do plano de implementação (arquivo morto)

Snapshot integral do PLANO_IMPLEMENTACAO.md em 07/12/2026, antes da limpeza (822 linhas). Contém, sem perda, as listas de commits por tela, os resumos de sessão, as contagens de testes antigas, os critérios de aceite marcados, as seções 'Padrões e Convenções', 'Como atualizar este arquivo', 'Dicas', a tabela 'Status atualizado' e os bloqueadores resolvidos. O plano vigente é PLANO_IMPLEMENTACAO.md.

---

# 📋 PLANO DE IMPLEMENTAÇÃO - FASE 2: Migração de Telas

**Branch:** `feature/fase-3-inicio`  
**Data de criação:** 02/12/2026  
**Última atualização:** 07/12/2026  
**Status geral:** ⏳ Em andamento

---

## 🎯 Visão geral

A Fase 2 é dividida em **9 subfases** (reorganizada em 04/12/2026; mais a 2.6b, Novo procedimento, registrada em 05/12/2026), cada uma migra um grupo de telas relacionadas do protótipo para React.

| Subfase | Status | Telas | Prioridade |
|---------|--------|-------|-----------|
| **2.1** | ✅ Completa | Biblioteca + Detalhe | Alta |
| **2.2** | ✅ Completa | Mapa de lojas + Implantações | Alta |
| **2.3** | 🟡 Parcial (Sistemas e Início implementadas e validadas visualmente pelo usuário em 04/12/2026; Mapa visual bloqueado) | Início + Sistemas + Mapa visual | Média |
| **2.4** | 🟡 Implementada (Demandas e Guia de uso, 04/12/2026); validação visual no navegador pendente | Demandas + Guia de uso | Média |
| **2.5** | ✅ Concluída em 04/12/2026 (9 de 9 itens implementados e validados pelo visual-validator); validação visual manual do usuário PENDENTE | Implantações: ajustes estéticos e de acessibilidade | Alta |
| **2.6** | ✅ Concluída (05/12/2026) | Biblioteca: ajustar seguindo o layout e reutilizando o código do protótipo | Média |
| **2.6b** | ✅ Implementada e validada pelo visual-validator em 05/12/2026; validação manual do usuário PENDENTE | Novo procedimento (`/cadastro`), desdobramento da 2.6 | Média |
| **2.7** | ❌ Pendente (nova) | Vídeos: ajustar a estrutura dos vídeos pelo OneDrive | Média |
| **2.8** | 🟡 Gravações concluída (07/12/2026); Dados e papéis pendente (`/dados` segue provisória) | Dados e papéis + Gravações | Média |
| **2.9** | ❌ Pendente (antiga 2.6) | Login | Média-Alta |

---

## ▶️ Onde parei / como continuar

- **Data:** 07/12/2026
- **Ponto de interrupção:** a execução anterior foi interrompida por limite do plano no commit `05c2bc5` ("mudancas feita nos indicadores", feito pelo usuário).
- **Sistemas com indicadores clicáveis (07/12/2026, commit pendente):** na grade, os 4 indicadores são botões (`aria-pressed`, nome "Filtrar/Limpar filtro: ..."): Total limpa tudo; Com procedimentos = `?tut=com`; Com gravações = `?fk=grav`; Validados = `?fk=val`; combinam com `?sq=`; linha de status "Mostrando N de M sistemas" e botão "Limpar filtros". No detalhe (`?sis=`), `?dk=`: Procedimentos limpa; Fluxos mapeados (`fluxos`) abre todos os fluxos; Passos a confirmar (`pend`) filtra fluxos com passo não confirmado e mostra todas as validações; Gravações (`grav`) destaca e foca a seção. Arquivos: `Sistemas.tsx`, `sistemas.css`, testes. Validação manual pendente.
- **Próximo passo:** validação manual do usuário da tela Sistemas; depois, seguir o plano.
- **Sessão de 07/12/2026 (resumo):** Gravações (2.8a: G1 dados, decisão 0009, G2 lista, G3 detalhe, G4 painel de transcrição), G5 (cartões clicáveis do Início), Sistemas com gravações relacionadas e ícones do protótipo, G6 (barra "Seções da Biblioteca"), correção dos testes instáveis e Prettier no zamp-app inteiro. Detalhes nas seções 2.8a, 2.3 e "Barra Seções da Biblioteca (G6)". Testes: 52 arquivos, 728 passaram, 4 ignorados; lint, typecheck, build e `prettier --check .` ok. Commits (feitos pelo orquestrador, com autorização do usuário):
  - `8df0a05` (do usuário): dados, tipos e serviço de gravações, lista inicial, régua e testes.
  - `e6dd2e4` docs: decisão 0009 e diretriz de links das gravações; contrato atualizado
  - `d6f850f` feat(gravacoes): lista, detalhe com capítulos e painel de transcrição
  - `88ba146` feat(sistemas): gravações relacionadas e ícones iguais ao protótipo
  - `ae92282` feat(inicio): cartões de indicadores clicáveis com números dos serviços
  - `78269af` feat(layout): barra Seções da Biblioteca e menu com subcaminhos
  - `2268ef0` test: corrige testes instáveis de EntradaMaterial e ModalCartao
  - `da460c3` style: aplica Prettier
  - este arquivo: docs: atualiza PLANO_IMPLEMENTACAO.md
- **Pendências novas de 07/12/2026 (não bloqueiam):** nenhuma gravação tem transcript (o painel de transcrição não aparece); contraste no tema escuro do `.ch4 li.on` e do botão Assistir (mantido como no protótipo); alvos de toque menores que 44px na régua de capítulos, no "Abrir gravação" e nos itens da barra "Seções da Biblioteca" (iguais ao protótipo); a tela `/dados` segue provisória. Conferência da rolagem da barra "Seções da Biblioteca" no celular: aprovada pelo visual-validator em 07/12/2026, sem divergências (detalhes na seção da barra). Pendências novas da conferência (não bloqueiam): 1) a 320px, `/biblioteca` rola 12px na horizontal por causa dos cartões `li.pc2`/`a.pc2-m`, que ficam com 300px de largura (regra responsável não localizada); 2) a 320px, o menu fixo de baixo (`.menu__nav`/`.menu__rodape`) passa da largura da tela: "Implantações" aparece cortado e "Buscar" fica fora; não aumenta a largura da página; não se sabe se é intencional.
- **Branch:** `feature/fase-3-inicio` (nota: a Fase 2 foi desenvolvida em `feature/fase-2-telas-agrupadas`, mantida como histórico)
- **Última tela concluída (05/12/2026, Subfase 2.6b):** Novo procedimento (`/cadastro`): ponto de partida, editor, rascunho automático, salvar e edição (T1 a T5b), integrado à Biblioteca e ao Detalhe. Aprovado pelo visual-validator após correções; **validação manual do usuário PENDENTE**. T6 (IA, upload e prévia) não iniciada, depende de back-end. Commit pendente do usuário. Detalhes na seção 2.6b.
- **Tela concluída antes (05/12/2026, Subfase 2.6):** Biblioteca (`/biblioteca`, título "Procedimentos"), refeita com o markup do protótipo, aprovada pelo visual-validator e validada manualmente pelo usuário (informado em 05/12/2026, sem detalhar temas e tamanhos). Commit pendente do usuário. Detalhes na seção 2.6.
- **Tela concluída anteriormente:** Implantações (`/implantacoes`) ✅ Subfase 2.2 completa com validação visual e testes aprovados (commits `d722886`, `6dcaf17`, `a4c4491`, `ab02069`).
- **Última tela concluída (Subfase 2.3):** Sistemas (`/sistemas`, refeita conforme o protótipo nesta rodada) e Início (`/`, com Acesso Rápido e links ligados). Commits anteriores: `55d4b72`, `171754e`, `23505b3`, `fe4dfdd`. Commits desta rodada: `03b12bd` (fix(inicio): Acesso Rápido, botão Abrir e links com react-router), `54c6abf` (refactor(sistemas): tela alinhada ao protótipo, grade de cartões e detalhe por `?sis=`) e `a54bcb8` (docs: atualiza PLANO_IMPLEMENTACAO.md).
- **Correção do protótipo (04/12/2026):** o usuário alterou `backup/prototipo_v1_funcionando.html` para apontar para `style_atual.css`, porque o CSS do protótipo não estava carregando. A alteração já foi commitada e enviada pelo usuário (commit do usuário, hash não informado). O protótipo agora carrega o CSS e serve como referência visual confiável.
- **Validação visual (04/12/2026):** o usuário informou que a tela Sistemas está validada e funcionando, e que a tela Início está toda certa, com os testes realizados por ele. Não foram detalhados temas nem tamanhos de tela, além do tema escuro de Sistemas já registrado.
- **Ajuste da busca do Início (04/12/2026, commit pendente do usuário):** o botão "Abrir" dos resultados fica azul (`--primary`, texto `--primary-foreground`) no hover e no `:focus-visible` (anel de foco `outline: 2px solid var(--primary)`); o item não muda de cor no hover; em repouso nenhum item ou botão fica destacado (removidas as classes `top`/`pri` do primeiro resultado); Esc fecha a lista e devolve o foco ao campo (o texto digitado é mantido). Arquivos: `Inicio.tsx`, `inicio.css`, `Inicio.test.tsx`. Observação: hover e foco não foram conferidos no navegador (apenas leitura do CSS e testes).
- **Última tela concluída (Subfase 2.4, 04/12/2026):** Demandas (`/demandas`) e Guia de uso (`/ajuda`), desenvolvidas juntas por decisão do usuário. Implementadas e com testes passando; **validação visual no navegador pendente** (os agentes não têm navegador). Commit desta rodada: pendente do usuário. O usuário informou ter feito um commit geral das etapas anteriores (hash não informado).
- **Reorganização das subfases (04/12/2026, decisão do usuário):** nova 2.5 = Implantações: ajustes estéticos e de acessibilidade (9 itens, detalhados na seção 2.5); 2.6 = Biblioteca: ajustar seguindo o layout e reutilizando o código do protótipo; 2.7 = Vídeos: ajustar a estrutura dos vídeos pelo OneDrive. As antigas 2.5 (Análise e Consulta) e 2.6 (Autenticação) viraram 2.8 e 2.9, com o conteúdo preservado.
- **Rodada de 04/12/2026 (validação visual e agente visual-validator):**
  - Criado o agente `visual-validator` (`.claude/agents/visual-validator.md`): somente leitura, referência só `telas_zamp/`. Commits recentes no git log: `703af78` ("Alteracoes visuais nas demandas") e `dfe862f` ("passeio rápido, plano e visual-validator.md"); o usuário informou apenas que os commits foram feitos.
  - Corrigido o transbordo do modal do cartão de Demandas; V1 (título começa visível em 390px) e V4 (foco visível nos campos) corrigidos e revalidados: **aprovado** (Chromium, 5 larguras, 2 temas). A validação visual manual do usuário em Demandas e Guia de uso continua **PENDENTE**.
  - **Passada do validador em Demandas (04/12/2026): reprovado.** Pendentes de decisão do usuário: padding duplicado entre `.layout__pagina` (`LayoutPrincipal.css:253-257`) e `.pg3` (`css/style.css:184`), deixando o conteúdo mais estreito que o protótipo (alta); células do Calendário sobrepostas a 390px em `.dm-cel` (alta); alvos de toque menores que 44px (média); contraste de etiquetas, prazo, avatar e selo (média); título do mês e primeira lista cortados a 390px (baixas, efeito do primeiro item).
  - **Passada do validador no Guia de uso e Passeio rápido: parcial.** Pendentes: balão do passeio translúcido no tema escuro (alta, `.tut-card`) e contraste de `.gd-n` no escuro (média); alvos de toque e placeholder da busca (baixas).
  - Observação O1 (anel roxo no ícone do calendário): não reproduzida. Avisos de React sobre `stroke-dasharray`/`stroke-dashoffset` no gráfico de rosca do Início: pendentes.
  - **A definir pelo usuário:** onde ficam Dados e papéis, Gravações, Mapa visual e Login (antes na 2.5/2.6 antiga; hoje 2.8/2.9 só renumeradas), e o `dados/gravacoes.json` ausente. (Atualização de 07/12/2026: Gravações foi implementada na 2.8a e o arquivo agora existe em `zamp-app/src/dados/gravacoes.json`.)
- **Próximo passo anterior (05/12/2026; substituído pelo do topo):** 1) o usuário valida o Novo procedimento (`/cadastro`, Subfase 2.6b) e decide as pendências listadas na seção 2.6b; 2) a 2.7 (Vídeos pelo OneDrive), a 2.8 e a 2.9 seguem pendentes; 3) o usuário faz os commits por grupos (a 2.6 e a 2.6b estão com commit pendente do usuário); 4) a validação visual manual da 2.5 (principalmente o layout do item 7 e o tema escuro) e de Demandas e Guia de uso (Chrome e Firefox, temas claro e escuro, 390px) segue pendente, conforme registrado antes. Dados e papéis, Gravações, Mapa visual e Login continuam "a definir pelo usuário". ~~Antes de Gravações (2.8), checar o `dados/gravacoes.json`, que não existe. `/gravacoes` e `/dados` seguem provisórias.~~ Resolvido em 07/12/2026: Gravações implementada (2.8a); só `/dados` segue provisória.
- **Subfase 2.5 CONCLUÍDA (04/12/2026):** 9 de 9 itens implementados e validados pelo visual-validator (passada final e revalidação curta; código, lint, build e testes ok: 26 arquivos, 405 passaram, 4 ignorados). **Validação visual manual do usuário PENDENTE** (principalmente o layout do item 7 e o tema escuro). `pipeline-implantacao.css` removido em 04/12/2026 (autorização do usuário). Divergências intencionais em relação ao protótipo, V2 recusado e V8 aplicado: ver seção 2.5.
- **Pendências (não bloqueiam o próximo passo):**
  - Demandas e Guia de uso: arrastar e soltar não funciona em toque (os botões de mover servem); listas sem reordenação por teclado (tarefa pequena opcional: botões "mover lista"; o protótipo também não tem); abertura automática do passeio rápido no primeiro acesso não migrada (depende de modo demonstração e login).
  - ~~`dados/gravacoes.json` ausente~~: ✅ resolvido em 07/12/2026 (agora existe em `zamp-app/src/dados/gravacoes.json`).
  - Sistemas: fluxograma SVG, validações editáveis e botão "Novo sistema" (fora do escopo, a decidir); `?sistema=` na Biblioteca para o link "Ver todos os procedimentos". Resolvidos em 07/12/2026: ~~serviço de gravações (gravações em 0 ou "—")~~ (gravações relacionadas pela regra do protótipo); ~~regra `.sy-voltar` no `global.css`~~ (removida com autorização; o ícone `back` substituiu a seta espelhada). `sistemas.css` continua existindo só com um comentário.
  - Tela de Cadastro / Novo procedimento (`/cadastro`): implementada na 2.6b (05/12/2026); validação manual do usuário pendente. IA, upload e prévia (T6), login, papéis e "Publicar" dependem de back-end. O Acesso Rápido já aponta para ela. Demais pendências na seção 2.6b.
  - `/dados` é tela provisória (`/gravacoes` deixou de ser em 07/12/2026).
  - ~~Teste possivelmente instável (flaky)~~: ✅ resolvido em 07/12/2026 (`EntradaMaterial.test.tsx` com waitFor no foco; `ModalCartao.test.tsx` com paste em vez de type).
- **Bloqueio (separado das pendências):** Mapa visual (`/mapa-visual`, Subfase 2.3) segue bloqueado: aguarda decisão sobre a biblioteca de timeline e não há protótipo dele em `telas_zamp/` (a pasta `09-mapa/` é o protótipo do Mapa de lojas); `referencia/telas/mapa-visual.js` não existe; `dados/gravacoes.json` também não existe.
- **Testes:** 52 arquivos, 728 passaram, 4 ignorados, 0 falhas; lint, typecheck, build e `prettier --check .` ok (07/12/2026). Antes: 43 arquivos, 596 passaram, 4 ignorados (skipped) e 0 falhas; lint e build ok (após o Novo procedimento, 2.6b, 05/12/2026). Antes: 28 arquivos, 452 passaram (fechamento da 2.6, 05/12/2026); 26 arquivos, 405 passaram (fechamento da 2.5, 04/12/2026). Os "4 falhos" registrados antes eram, provavelmente, esses 4 ignorados (não confirmado).
- **Decisões vigentes:**
  - Dados de lojas e pendências são JSON fictício (`src/dados/lojas.json`, `src/dados/implantacao_pendencias.json`) usado como carga inicial e gravado no navegador.
  - Lojas são cadastradas, editadas e excluídas pelo Mapa de lojas; a exclusão de uma loja apaga as pendências dela em cascata.
  - Pendências (decisão de 03/12/2026) podem ser criadas, editadas, concluídas/reabertas e excluídas na tela Implantações, como no protótipo, pelo mesmo padrão do serviço de lojas.
  - As telas nunca acessam o localStorage diretamente: tudo passa por `src/servicos/` (`src/servicos/armazenamento-local.ts` é o único ponto de acesso).
  - O diálogo reutilizável de bloqueio de fundo é `src/utilitarios/usar-bloqueio-de-fundo.ts`.
  - Integração real com o back-end, login e permissões ficam para a fase de back-end.
  - Decisão do usuário (04/12/2026): o Acesso Rápido "Novo procedimento" aponta direto para `/cadastro`. A abordagem `/biblioteca?novo=1` foi descartada (ver seção Início).
  - Ajustes pequenos adiados: token de cor de erro em `tokens.css`, linha da loja apertada em celular, altura do select cerca de 4px maior que a da busca, teste de cabeçalho possivelmente instável, remoção de `sistemas.css` (ver "Ajustes pequenos adiados" na seção 2.3).
- **Commits:** o usuário faz os próprios commits. O orquestrador só entrega a lista de arquivos alterados e as mensagens de commit sugeridas. **Exceção (07/12/2026):** o usuário autorizou o orquestrador a commitar o trabalho desta sessão (commits listados no topo desta seção; sem push nem PR).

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
  - ~~Serviço de gravações (`dados/gravacoes.json`): cartão, KPI e seção mostram 0 ou "—" até existir~~ ✅ resolvido em 07/12/2026 (ver abaixo)
  - Fluxograma SVG, validações editáveis e botão "Novo sistema": fora do escopo, a decidir
  - ~~`sistemas.css` mantido vazio e regra `.sy-voltar` no `global.css`~~: a regra `.sy-voltar` foi removida com autorização em 07/12/2026; `sistemas.css` continua existindo só com um comentário
  - `?sistema=` na Biblioteca para o link "Ver todos os procedimentos"
  - **Próximo passo (07/12/2026):** tornar clicáveis os botões da tela, conforme orientações que o usuário passará na próxima sessão (ainda sem especificação).
- **Sistemas: gravações relacionadas (07/12/2026; commit `88ba146`):** gravações relacionadas pela regra do protótipo (`sysDados`, que cruza eventos F-06 e segmentos F-07). Decisão do usuário: manter a regra do protótipo, por isso a F-08 não aparece em nenhum sistema. Novo `src/servicos/registros-gravacao-servico.ts`; `src/dados/gravacao_segmentos.json` e `src/dados/gravacao_eventos.json` copiados; seção "Gravação relacionada" com link para `/gravacoes/:id`; todos os ícones iguais ao protótipo (novos `bandeira`, `arquivo` e `busca`); regra `.sy-voltar` removida do `global.css` (autorizado). Aprovado pelo visual-validator. O antigo item pendente "serviço de gravações" está resolvido.
  - Nota (05/12/2026): os totais de procedimentos por sistema mudaram na Subfase 2.6 (a Biblioteca passou a listar só os 33 do catálogo; valores na seção 2.6). Os números desta seção refletem a data de 04/12/2026.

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
  - Observação (de 04/12/2026): `/demandas`, `/gravacoes` e `/cadastro` eram telas provisórias. Hoje `/demandas` (2.4) e `/cadastro` (2.6b) estão implementadas; só `/gravacoes` segue provisória.
- **`?novo=1` descartado (decisão do usuário):** a Biblioteca não tem fluxo de criação. No protótipo, "Novo procedimento" é uma tela inteira (`#/caderno?aba=procedimentos&novo=1`) com ponto de partida, formulário, rascunho e revisão, dependente de login/papel e de back-end. Por isso o Acesso Rápido aponta direto para `/cadastro`, e a tela real de Cadastro / Novo procedimento fica como pendência futura (precisa de back-end).
- **Validação:** feita pelo usuário em 04/12/2026: tela toda certa, com os testes realizados por ele (sem detalhar temas ou tamanhos de tela).
- **Ajuste da busca de procedimentos (04/12/2026, pedido do usuário após a validação; commit pendente do usuário):**
  - Botão "Abrir" dos resultados azul (`--primary`, texto `--primary-foreground`) no hover e no `:focus-visible` (anel de foco `outline: 2px solid var(--primary)`); o item não muda de cor no hover.
  - Em repouso nenhum item ou botão fica destacado (removidas as classes `top`/`pri` do primeiro resultado).
  - Esc fecha a lista e devolve o foco ao campo; o texto digitado é mantido.
  - Arquivos: `src/telas/inicio/Inicio.tsx`, `src/telas/inicio/inicio.css`, `src/telas/inicio/Inicio.test.tsx`.
  - Observação: hover e foco não foram conferidos no navegador (apenas leitura do CSS e testes).
- **G5, cartões de indicadores clicáveis (07/12/2026; commit `ae92282`):** cartões Procedimentos, Gravações e Demandas clicáveis (`/biblioteca`, `/gravacoes`, `/demandas`), com números vindos dos serviços; "indisponível" em caso de erro (decisão do usuário); ajustes finos de CSS (hover, `.rd-ki` com 46px e raio de 12px). Aprovado pelo visual-validator.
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
- Teste de cabeçalho (`getByRole('banner')`, provavelmente `src/app/rotas.test.tsx`) falhou uma vez e passou em 2 reexecuções: possível teste instável, a investigar. (07/12/2026: testes instáveis corrigidos em `EntradaMaterial.test.tsx` e `ModalCartao.test.tsx`, commit `2268ef0`.)
- ~~Remoção de `src/telas/sistemas/sistemas.css`~~ (07/12/2026: a regra `.sy-voltar` foi removida do `global.css` com autorização; o arquivo continua só com um comentário). Texto original: a única regra (espelhar a seta de "voltar") foi movida para o `global.css` em 04/12/2026 e o arquivo foi mantido vazio; a remoção ainda depende de autorização.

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
2. Subfase 2.5 concluída (Implantações: ajustes estéticos e de acessibilidade; 9 de 9 itens; validação manual do usuário pendente). Dados e papéis e Gravações passaram para a 2.8 (checar a ausência de `dados/gravacoes.json` antes de Gravações).

## 2.5 ✅ **Implantações: ajustes estéticos e de acessibilidade** (CONCLUÍDA em 04/12/2026: 9 de 9 itens implementados e validados pelo visual-validator; validação visual manual do usuário PENDENTE)

Reorganização das subfases pelo usuário em 04/12/2026. A tela `/implantacoes` já existe em `zamp-app/src/telas/implantacoes/` (componentes: `Cabecalho`, `KpisStatus`, `PipelineImplantacao`, `CardsAtencao`, `ProximasInauguracles`, `MapaSecao`, `ListaLojas`, `PainelPendencias`, `FormularioPendencia`, `ConfirmarExclusaoPendencia`). O usuário desenvolveu partes novas que **não existem no protótipo** (`telas_zamp/10-implantacoes/`: `com-exemplos.html`, `vazio.html`, `implantacoes.css`, `implantacoes.referencia.js`) e que **não serão mantidas**: o pipeline novo será trocado pelo antigo, do protótipo.

Itens em ordem do mais fácil ao mais complexo. Os 9 itens foram implementados e validados em 04/12/2026 (item 9, passada final, concluído). A passada do visual-validator só acontece depois de todos os itens alterados (decisão do usuário); por isso a revisão final com o validador é sempre o último item.

1. **Remover o ícone azul sem símbolo no cabeçalho** (`Cabecalho.tsx`/`cabecalho.css`)
   - **Status:** ✅ Implementado e aprovado pelo visual-validator (04/12/2026)
   - Remover o ícone azul sem símbolo ao lado do ícone azul com o título "Implantações" e realinhar os dois ícones restantes.
   - **Evidência:** relatório do visual-validator: aprovado; código, lint, build e testes ok.
   - **Diferença baixa e opcional (relatada pelo validador):** `letter-spacing` do h1 em -0.035em contra -0.02em do protótipo, e `margin` do subtítulo em 8px contra 6px. Sem decisão.
   - **Critério de aceite:** [x] no cabeçalho aparecem só os dois ícones restantes, alinhados na vertical e na horizontal, sem ícone azul vazio, em claro e escuro, de 390px a 1280px; testes, lint e build ok.
2. **Trocar o pipeline novo pelo antigo do protótipo** (`PipelineImplantacao.tsx`/`pipeline-implantacao.css`)
   - **Status:** ✅ Implementado e validado pelo visual-validator na passada final (item 9, 04/12/2026); validação manual do usuário pendente
   - Reutilizar o HTML e o CSS de `telas_zamp/10-implantacoes/`. O componente novo que sair de uso **só é registrado**: remoção de arquivos depende de autorização do usuário.
   - **Evidência:** `PipelineImplantacao.tsx` reescrito conforme o pipeline antigo do protótipo, com correções em `lista-lojas.css`; testes, lint e build ok (380 passaram, 4 ignorados). O transbordo horizontal de `/implantacoes` a 1280px foi tratado neste item; confirmar na passada final.
   - **Removido em 04/12/2026** (autorização do usuário): `pipeline-implantacao.css` (nada o importava).
   - **Decisão do usuário (04/12/2026):** o total da rosca do pipeline segue o protótipo (lojas com etapa não concluída). O KPI "Em aberto" (`contarLojasAbertas`) pode divergir; mantido como o protótipo.
   - **Alterações em `lista-lojas.css` (feitas neste item):** filtros com `minmax(0,1fr)`; wrapper com `overflow-y:hidden` e rolagem interna da tabela.
   - **Critério de aceite:** [x] o pipeline renderizado coincide com o do protótipo (estrutura, textos, cores e espaçamentos) conforme a passada final do validador (selos de etapa claros escurecidos, ver item 9); [x] o componente em desuso foi removido com autorização do usuário; [x] testes, lint e build ok.
3. **Ícones do mapa levam à respectiva implantação** (`MapaSecao.tsx`)
   - **Status:** ✅ Implementado e validado pelo visual-validator na passada final (item 9, 04/12/2026); validação manual do usuário pendente
   - **Evidência:** clicar no estado do mapa filtra a lista, rola até ela e foca o título. O filtro por UF não estava ligado à lista e foi corrigido. Testes, lint e build ok (380 passaram, 4 ignorados).
   - **Aviso:** o foco programático no título da lista pode mostrar o anel de foco; conferir na passada final.
   - **Critério de aceite:** [x] clicar (ou Enter/Espaço com foco) no ícone de uma loja no mapa abre ou destaca a implantação correspondente; [x] cada ícone tem nome acessível com a loja; [ ] foco visível (conferir na passada final); [x] teste cobre o clique.
4. **"Exige atenção agora": mais cartões com rolagem horizontal** (`CardsAtencao.tsx`)
   - **Status:** ✅ Implementado e validado pelo visual-validator na passada final (item 9, 04/12/2026); validação manual do usuário pendente
   - Mostrar mais cartões quando houver situações iguais, com barra de rolagem horizontal abaixo dos cartões.
   - **Decisão do usuário (04/12/2026), "opção A":** manter uma faixa única com todas as lojas em "Exige atenção agora", sem agrupar por situação.
   - **Evidência:** removido o limite de 3 cartões; faixa horizontal rolável; `CardsAtencao.test.tsx` criado. Testes, lint e build ok (380 passaram, 4 ignorados).
   - **Critério de aceite:** [x] com várias situações iguais, todos os cartões ficam acessíveis; [ ] a barra de rolagem horizontal aparece abaixo dos cartões (conferir na passada final); [x] a região rolável é alcançada e rolada por teclado (foco e setas) e tem nome acessível para leitor de tela; [ ] sem rolagem horizontal da página inteira (conferir na passada final); [x] teste com muitos cartões.
5. **"Próximas inaugurações" por datas mais próximas, com filtros** (`ProximasInauguracles.tsx`)
   - **Status:** ✅ Implementado e validado pelo visual-validator na passada final (item 9, 04/12/2026); validação manual do usuário pendente
   - Listar pelas datas mais próximas, com filtros de ano, mês e dia.
   - **Evidência:** só inaugurações futuras, da mais próxima para a mais distante (desempate por nome); filtros Ano/Mês/Dia dependentes entre si, botão "Limpar filtros" e aviso com `role="status"`; lista com `max-height` de 420px e rolagem interna; "hoje" injetável (`obterHoje`) para os testes; `ProximasInauguracles.test.tsx` criado. Código, lint, build e testes ok (26 arquivos, 405 passaram, 4 ignorados).
   - **Decisão do usuário (04/12/2026):** o link "Ver todas" foi REMOVIDO (não fazia sentido). O botão do protótipo que ordenava a lista por inauguração não existe no React e não será criado.
   - **Critério de aceite:** [x] a lista vem ordenada da data mais próxima para a mais distante; [x] filtros de ano, mês e dia funcionam combinados e têm rótulos acessíveis; [x] estado vazio quando o filtro não encontra nada; [x] datas em DD/MM/AAAA; [x] testes dos filtros e da ordenação; [ ] aparência conferida na passada final.
6. **Mapa redimensionável** (`MapaSecao.tsx`/`mapa-secao.css`)
   - **Status:** ✅ Implementado e validado pelo visual-validator na passada final (item 9, 04/12/2026); validação manual do usuário pendente
   - Aumentar e diminuir o mapa arrastando as laterais, com alternativa por teclado.
   - **Decisões do usuário (04/12/2026):** limites do mapa de 50% a 100% da largura da coluna; o tamanho escolhido persiste no navegador, com chave versionada.
   - **Evidência:** alças `role="separator"` de 44x44 nas laterais, de 50% a 100%; teclado com setas (5%), Shift+setas (10%), Home e End; botão "Restaurar tamanho"; persistência por `src/servicos/mapa-tamanho-servico.ts` (chave `zamp.implantacoes.mapa-largura.v1`; testes em `mapa-tamanho-servico.test.ts`); desativado até 640px (mapa em 100%); `MapaSecao.test.tsx` criado.
   - **Regra de seta das alças:** a seta aponta para fora da alça. Troca simples se o usuário preferir o mesmo sentido nas duas.
   - **Critério de aceite:** [x] arrastar as laterais altera a largura dentro dos limites definidos; [x] alternativa por teclado (alça focável com setas, `role="separator"`, com valores anunciados); [x] o tamanho respeita os limites; [x] tamanho persistido no navegador (chave versionada) e restaurado ao reabrir; [x] testes; [ ] arrasto e alças conferidos no navegador na passada final.
7. **Novo layout sem espaço morto entre o mapa e a "Lista de Implantações"** (`Implantacoes.tsx`/`implantacoes.css`)
   - **Status:** ✅ Implementado e validado pelo visual-validator na passada final (item 9, 04/12/2026); validação manual do usuário pendente
   - **Evidência:** mapa em faixa única de largura total, com o ranking "Principais estados" ao lado, dentro do mesmo cartão; pipeline e próximas inaugurações lado a lado (empilham até 1024px). Medição do frontend: 0 de vazio vertical e 32px entre blocos (16px a 390px); antes havia 646px de vazio embaixo do mapa a 1280px. Removida a classe `.implantacoes-col` (sem uso).
   - **Divergência intencional do protótipo (a confirmar visualmente pelo usuário):** o protótipo tinha o mapa em coluna ao lado do pipeline; é uma mudança visual maior. Observação: com o mapa em 100%, as linhas do ranking ficam altas (~75px).
   - **Critério de aceite:** [x] sem área vazia entre o mapa e a "Lista de Implantações" (medido pelo frontend); [x] ordem de leitura e de foco coerente; [ ] conferido com o visual-validator e pelo usuário (layout e tema escuro).
8. **Lápis ao lado do campo "Pend" não funciona** (`ListaLojas.tsx`/`PainelPendencias.tsx`)
   - **Status:** ✅ Implementado e validado pelo visual-validator na passada final (item 9, 04/12/2026); validação manual do usuário pendente
   - Na Lista de implantações, o ícone de lápis ao lado do campo "Pend" não funcionava.
   - **Causa:** o botão não tinha `onClick` (`ListaLojas.tsx`) e não havia foco nem rolagem até o painel.
   - **Evidência:** o lápis abre o painel "Pendências · <loja>" com foco e rolagem, por clique e teclado; `aria-label` "Editar pendências de <loja>"; alvo de 44px a 390px. **Ressalva:** o teste novo não foi executado sem a correção (comandos git de estado proibidos) e o problema não foi reproduzido no navegador.
   - **Critério de aceite:** [x] o lápis abre o painel de pendências da loja, por clique e teclado; [x] causa registrada; [x] teste cobrindo clique e teclado; [x] lint, build e testes ok; [x] medido pelo visual-validator (abre o painel da loja certa por clique e por Enter, com foco e rolagem; alvo de 44px a 390px); [ ] teste manual do usuário pendente (não confirmado por ele).
9. **Revisão final de acessibilidade e estética (com o visual-validator; sempre o último item)**
   - **Status:** ✅ Concluído em 04/12/2026 (validado pelo visual-validator; validação manual do usuário pendente)
   - Validou os itens 2 a 8, o transbordo de `/implantacoes` a 1280px e o anel de foco no título da lista.
   - **Passada final: veredito parcial.** Defeitos corrigidos pelo frontend: V1 (selects de Próximas inaugurações cortados); V3 (contraste dos selos de etapa no escuro; cores por etapa do protótipo); V4 (contraste dos selos de risco, da situação "ativa" e de "Escalada"); V5 (filtros da Lista alinhados ao protótipo, "Agrupar por marca" em uma linha, sem traços soltos); V6 (alvos de 44px no painel de pendências até 640px); V7 (alças do mapa dentro da moldura).
   - **Revalidação curta:** V9 (filtro "Situação" cortava "Não concluídas" a 1024px; `lista-lojas.css:48` passou de `minmax(130px,1fr)` para `minmax(150px,1fr)`; Situação a 1024 foi de 128 para 177px) e V10 (painel de pendências a 390px: "Adicionar", Categoria e campos com 44px, coluna única) corrigidos e medidos pelo frontend. Rolagem interna da tabela preservada; página sem transbordo em 1280, 1024, 768 e 390px; filtros a 1024 conferidos por captura nos dois temas.
   - **V8 aplicado por decisão do usuário** (escurecer o texto até >= 4,5:1, só no React): tag "bad" claro 3,90 para 4,62; tag "warn" claro 4,43 para 4,97; legenda do mapa claro 4,31 para 4,67 (override só dentro de `.mapa-secao`, variável `--mapa-legenda-cor`; `/mapa` inalterado, 4,31); iniciais "MC" 3,97 para 4,74 (fundo da bolha #0A6FE6). Tema escuro sem alteração (já passava: 7,20 a 8,36). Arquivos: `cards-atencao.css`, `componentes/MapaBrasil.css` e `mapa-secao.css`.
   - **V2 RECUSADO pelo usuário** (44px no desktop em selects e botão de "Próximas inaugurações"): a regra é 44px só até 640px.
   - **Remoção:** `pipeline-implantacao.css` removido em 04/12/2026 (autorização do usuário).
   - **Transbordo conhecido fora da 2.5:** o de `/biblioteca` a 390px era pendência da 2.6 e foi resolvido em 05/12/2026 (ver seção 2.6).
   - **Observações sem decisão:** o placeholder do campo "Nova pendência" fica truncado no celular (só o placeholder); os alvos do input do checkbox continuam 18x18 (a área clicável de 44px é o rótulo); o foco nos estados do SVG do mapa usa `path` (`componentes/MapaBrasil.css:74`) e foi lido só no CSS.
   - **Critério de aceite:** [x] passada do visual-validator em 1280, 1024, 768 e 390px, nos temas claro e escuro (parcial com correções, depois revalidação curta); [x] contraste, foco visível e alvos de toque verificados; [x] lint, build e testes ok (26 arquivos, 405 passaram, 4 ignorados, 0 falhas); [ ] validação visual manual do usuário (pendente).

### Divergências intencionais em relação ao protótipo (2.5)
- Mapa em faixa de largura total, com o ranking ao lado (item 7).
- Pipeline e próximas inaugurações lado a lado, empilhando até 1024px (item 7).
- Mapa redimensionável (item 6).
- Filtros ano/mês/dia, lista rolável e sem "Ver todas" em Próximas inaugurações (item 5).
- Faixa horizontal rolável, sem limite de 3, em "Exige atenção agora", opção A (item 4).
- Dia em linha própria em Próximas inaugurações (escolha do frontend para evitar corte a 390px; a 1280px o campo fica largo; ajuste pequeno possível se o usuário preferir três selects na mesma linha).
- Selos de etapa claros escurecidos em duas cores (#0A6AA3 e #0B6F6B) para chegar a 4,5:1.

### Próximos passos:
1. O usuário valida visualmente a 2.5, principalmente o layout do item 7 e o tema escuro (teste manual do lápis do "Pend", item 8, também pendente).
2. O usuário faz os commits por grupos (sugestão: correções de Demandas e Guia, layout compartilhado, 2.5, plano).
3. A Subfase 2.6 (Biblioteca) foi concluída em 05/12/2026 (ver seção 2.6).

---

## 2.6 ✅ **Biblioteca: ajustar seguindo o layout e reutilizando o código do protótipo** (CONCLUÍDA em 05/12/2026)

- **Status:** ✅ Concluída em 05/12/2026. Aprovada pelo visual-validator; validação manual do usuário feita e aprovada (informado em 05/12/2026, sem detalhar temas e tamanhos). Commit pendente do usuário.
- A Biblioteca (`/biblioteca`) foi entregue na 2.1; esta subfase a ajustou ao layout do protótipo, reutilizando o código dele.
- **Pendência registrada: transbordo de `/biblioteca` a 390px (encontrado na 2.5):** ✅ resolvida em 05/12/2026.

### O que foi feito
- **Tela refeita com o markup e as classes do protótipo** (`telas_zamp/03-procedimentos/lista.html`): `section.pg3.pg-procedimentos`, `.h4x` (ícone de lista via `biblioteca.css`, escopo `.pg-procedimentos`), `.rd-kpis`, `.pc2-bar`, `form.pc2-filt`, `.list-bar`, `.pc2-grid`, `.pc2` (faixa lateral, selos de sistema e de validação, seta) e `nav.pg2` (12 itens por página). Título "Procedimentos". "Novo procedimento" aponta para `/cadastro`. Transbordo de 390px corrigido.
- **Dados:** a Biblioteca lista os 33 procedimentos do catálogo (antes eram 42, por soma duplicada dos 9 complementares, com os mesmos ids). `obterTodosProcedimentos()` devolve só o catálogo; `obterProcedimentosComplementares()` é exportada separada; KPI "33 do catálogo · 0 do time". Efeitos: os totais em Sistemas caíram (soma 13 para 9, excel 7 para 5, outlook 8 para 7, whatsapp 5 para 4, nota-fiscal 2 para 1; Power BI agora aparece antes de Nota fiscal (PDF)); o Início e o seletor do modal de Demandas passam de 42 para 33.
- **Selo e filtro "Inferido":** regra do protótipo `overall` (`referencia/compartilhado.js:51`: pendente > inferido > confirmado), com `estadoValidacao` e `EstadoValidacao`. O nome do sistema vem de `sistemas.json` (`obterNomeSistema`), por exemplo "SOMA", sem forçar maiúsculas em todos. Selo "Sem passos" removido.
- **Favoritos e Recentes funcionais:** `src/servicos/favoritos-servico.ts` (e teste); chaves `zamp.procedimentos.favoritos.v1` e `zamp.procedimentos.recentes.v1`; limite de 12 recentes; estrela `button.star-btn` com `aria-pressed`; abas com contagem e estados vazios do protótipo; "recente" registrado ao abrir o Detalhe (`DetalheProcedimento.tsx`); seção em `docs/contrato_frontend_backend.md` com proposta de API a confirmar no back-end. A ordem nas abas segue o protótipo (ordem do catálogo). O protótipo grava de forma global (`po-caderno-v2`); aqui é por navegador, sem login.
- **KPIs:**
  - "Procedimentos": botão "limpar tudo" (limpa busca, filtros, KPI e aba e volta à página 1); sem destaque em repouso; classe `rd-kpi-acao`.
  - "Confirmados" (4) e "Com passos a confirmar" (12): filtros com `aria-pressed`, com o mesmo critério do número (`ehConfirmadoKpi` e `temPassoPendenteKpi`).
  - "Em revisão" (0): também clicável; com 0 itens a lista segue com todos, sem estado vazio nem aviso. `obterEmRevisaoDoTime()` devolve `[]` (o time não tem fonte de dados; regra futura `status==='em_revisao'`, `referencia/telas/biblioteca.js:120`) e `aplicarFiltroEmRevisaoKpi`.
- **Correções do validador:** foco visível do cartão (V2), ícone do cabeçalho (V1) e paginação de 44px até 640px (V5).
- **Arquivos:** `Biblioteca.tsx`, `biblioteca.css`, `Biblioteca.test.tsx`, `src/componentes/CartaoProcedimento.tsx`, `procedimentos-servico.ts`, `sistemas-servico.ts`, `favoritos-servico.ts` e teste, `procedimentos-em-revisao.test.ts`, `DetalheProcedimento.tsx` e teste, `Sistemas.test.tsx`, `rotas.test.tsx` (título esperado "Procedimentos") e `docs/contrato_frontend_backend.md`. `src/estilos/cartao-procedimento.css` **REMOVIDO em 05/12/2026** (autorização do usuário). `biblioteca.css` mantido.

### Critérios de aceite
- [x] Tela com o markup e as classes do protótipo
- [x] Validação do visual-validator em 1280, 1024, 768 e 390px, nos temas claro e escuro
- [x] Sem transbordo horizontal (inclui o de 390px, pendente desde a 2.5)
- [x] Console limpo
- [x] Lint, build e testes ok (28 arquivos, 452 passaram, 4 ignorados, 0 falhas)
- [x] Favoritos e Recentes funcionais, com testes
- [x] Validação manual do usuário feita (05/12/2026, sem detalhar temas e tamanhos)

### Divergências intencionais em relação ao protótipo (2.6)
- KPIs "Procedimentos", "Confirmados", "Com passos a confirmar" e "Em revisão" clicáveis (no protótipo são informativos).
- Favoritos e recentes por navegador, sem login.
- "Limpar filtros" visível (já existia) mantém a aba atual, enquanto "Procedimentos" limpa também a aba (aprovado pelo usuário).

### Pendências e decisões do usuário (2.6)
- **Mantidas como o protótipo, por decisão do usuário em 05/12/2026:**
  - V3: anel de foco dos campos e da estrela (~2,3:1 no tema claro).
  - V4: contraste das etiquetas de sistema, do selo "Confirmado" e da estrela favorita no tema claro.
  - V6: abas com `role="tab"` sem navegação por setas.
  - V7: estado ativo do KPI distinto do hover só por anel de 1px.
  - Ícone `.rd-ki` de 42px contra 46px do protótipo entre 768 e 1024px, causado pela regra global `zamp-app/src/telas/inicio/inicio.css:192-197` (`@media (max-width:1100px)`). Restringir essa regra ao Início fica para depois, se o usuário quiser.
- **Adiados por decisão do usuário:** sub-navegação `.rd-sub` (Procedimentos, Sistemas, Gravações, Dados; resolver por último), "Mais filtros", "Exportar lista", "Gravação de dd/mm" e fonte de dados do time (para "Em revisão" e "0 do time"), a ser tratada na tela de Novo procedimento (tratada na 2.6b, T5a, em 05/12/2026).
- **Não verificados pelo validador:** aba Recentes com itens reais e paginação de várias páginas dentro de um KPI.

## 2.6b ✅ **Novo procedimento** (`/cadastro`) (IMPLEMENTADA em 05/12/2026; validação manual do usuário PENDENTE)

Numeração: registrada como 2.6b (e não como nova subfase numerada) porque é um desdobramento da 2.6 (Biblioteca): a 2.6 deixou para esta tela a fonte de dados do time ("Em revisão" e "0 do time") e o botão "Novo procedimento" da Biblioteca aponta para `/cadastro`. Assim a numeração das demais subfases (2.7 a 2.9) não muda.

- **Status:** ✅ Implementada e validada pelo visual-validator em 05/12/2026 (aprovou após correções). **Validação manual do usuário PENDENTE** (o usuário ainda vai testar). Commit pendente do usuário.
- **Referência:** `telas_zamp/03-procedimentos/`: `novo-inicio.html`, `editor.html` e `procedimentos.referencia.js`. `novo-manual.html`, `novo-upload.html` e `novo-previa.html` ficam para a fase com IA e upload. O CSS vem de `css/style.css`.

### Decisões do usuário (D1 a D9)
Todas aceitas como recomendadas; D5 seguindo o protótipo.
- **D1:** rota única `/cadastro`, com `?passo=` e `?aba=`.
- **D2:** "Começar novo" sem aba Upload/IA.
- **D3:** IA e upload adiados para o back-end (sem chave no navegador; risco de LGPD por envio de transcrição).
- **D4:** sem vídeo de origem e sem minuto por passo.
- **D5:** salvar rascunho exige nome, sistema e título em todos os passos (igual ao protótipo).
- **D6:** sem papéis, sem "Confirmado" e sem "Publicar"; id do time `time-<id>` e código `DEMO-NNN` crescente.
- **D7:** diálogos acessíveis no lugar do toque duplo.
- **D8:** chaves versionadas (`zamp.procedimentos.rascunho.v1`, `zamp.procedimentos.time.v1`), sem migrar as do protótipo.
- **D9:** sem `.rd-sub` e sem `.proto-badge`.

### Tarefas entregues
- **T1, ponto de partida:** 3 cards, 5 modelos e cópia de um procedimento existente com busca.
- **T2a/T2b, editor:** banner por origem, dados, listas, passos, checklist, legenda, rodapé fixo e "Descartar" com diálogo.
- **T3, rascunho automático:** gravação em 300 ms; faixa "Você tem um rascunho que não foi salvo"; `usar-rascunho-automatico.ts`, `rascunho-procedimento-servico.ts` e `removerJson` em `armazenamento-local.ts`.
- **T4, salvar:** as 4 validações do protótipo; `procedimentos-time-servico.ts`; toast global (`avisos.ts` e `RegiaoAvisos`, montado no `LayoutPrincipal`); campo com `aria-invalid`.
- **T5a, integração:** itens do time na Biblioteca antes do catálogo; chip de status; "N do catálogo · M do time"; "Em revisão" real e clicável; Detalhe com caixa de origem e "Criar cópia"; lista de cópia com o time primeiro; `obterProcedimentosDaBiblioteca`; `obterProcedimentoPorIdComTime`; tipo `Procedimento` com `status?`, `codigo?` e `time?`. (Isto atualiza a 2.6, em que "Em revisão" e "0 do time" ainda não tinham fonte de dados.)
- **T5b, edição:** `?editar=<id>`; `EdicaoProcedimento.tsx`; `atualizarProcedimentoDoTime`; "Excluir" só em rascunho; "Descartar" volta ao Detalhe sem apagar o rascunho guardado.
- **T6 (upload, IA e prévia): NÃO iniciada.** Depende de back-end.

### Correções do visual-validator
- **Editor:** V1 a V3.
- **D1:** rolagem ao topo e foco em `#conteudo` a cada troca de rota, no `LayoutPrincipal`. **Atenção: é uma mudança GLOBAL de comportamento, que vale para todas as rotas, não só para `/cadastro`.**
- **D2:** posição do toast. **D3:** alvo do "Voltar".
- **V6:** toast entre 801 e 900px. **V7:** transbordo do rodapé entre 801 e 909px, com `.ia-foot{flex-wrap:wrap}`.
- **Regressão de V1** corrigida com `usar-altura-rodape.ts` e a variável `--ia-foot-h`.

### Arquivos principais
`src/telas/cadastro/*`, `src/servicos/rascunho-procedimento-servico.ts`, `src/servicos/procedimentos-time-servico.ts`, `src/servicos/procedimentos-servico.ts`, `src/componentes/avisos.ts`, `RegiaoAvisos.tsx` e `RegiaoAvisos.css`, `status-time.ts`, `CartaoProcedimento.tsx`, `src/telas/detalhe-procedimento/*`, `src/app/LayoutPrincipal.tsx` e `docs/contrato_frontend_backend.md` (seções "Rascunho do Novo procedimento", "Procedimentos do time" e "Favoritos e Recentes").

### Critérios de aceite
- [x] Ponto de partida, editor, rascunho automático, salvar e edição implementados (T1 a T5b)
- [x] Itens do time integrados à Biblioteca e ao Detalhe (T5a)
- [x] Validação do visual-validator, aprovada após correções
- [x] Lint, build e testes ok (43 arquivos, 596 passaram, 4 ignorados, 0 falhas)
- [x] Contrato atualizado em `docs/contrato_frontend_backend.md`
- [ ] Validação manual do usuário (pendente)
- [ ] T6 (upload, IA e prévia): não iniciada, depende de back-end

### Divergências intencionais em relação ao protótipo (2.6b)
- Sem Upload/IA, vídeo, "Confirmado", "Publicar" e papéis.
- Diálogos acessíveis no lugar do toque duplo.
- Alvos de 44px e fonte de 16px só até 640px.
- Cabeçalho do passo em 3 linhas a 390px.
- No editor, `.lbl3` e h1 "Novo procedimento" (e "Editar procedimento" em edição), pois o protótipo não tem `header.h4x` ali.
- Rodapé "Status atual" oculto até 640px (regra do protótipo).
- "Descartar" em edição não apaga o rascunho guardado (o protótipo apaga).
- Data local em vez de UTC.
- Código `DEMO-NNN` = maior número usado + 1.
- O botão primário do rodapé fica sozinho na segunda linha entre 801 e 909px com 4 botões (rodapé de 158px).
- O item "N trecho(s) em [colchetes]" quebra em 2 linhas e a lateral mede ~434px (contra 412), por métrica do webfont.
- KPIs "Confirmados" e "Com passos a confirmar" contam catálogo e time.
- Sem vista nem aba "do time" (o texto "Nenhum procedimento do time ainda" não é usado).

### Pendências e decisões em aberto do usuário (2.6b)
- **Mantidos como o protótipo:** V4 (checklist com estado só por ícone ✓/!, sem texto alternativo) e V5 (placeholder 3,42:1 no claro).
- **D4 (alvos de 34 a 42px)** no menu lateral e na barra superior a 390px (layout compartilhado).
- **D5 (ícone de play)** ao lado do código `DEMO-NNN` no cartão do time, igual ao protótipo; parece vídeo.
- Chip "Demonstração / Dados só neste navegador" atrás de "Buscar em tudo" a 860px (layout compartilhado).
- `main#conteudo` focado a cada troca de rota pode ser anunciado como região por leitor de tela (checar manualmente).
- Não verificados: Firefox, WebKit, leitor de tela real e `prefers-reduced-motion`.
- Valores do toast (96, 112, 120, 136 e 200px) fixos no CSS.
- `prettier --check src` aponta arquivos antigos não tocados; o `prettier --write` rodou em arquivos já modificados por tarefas anteriores (conferir `git diff` antes de commitar).
- **Adiados:** sub-navegação `.rd-sub`, "Mais filtros", "Exportar lista", "Gravação de dd/mm" e vídeo.
- **Dependem da fase de back-end:** T6 (IA e upload), login, papéis, "Publicar", versionamento e a API real (proposta de API a confirmar no contrato).

## Barra "Seções da Biblioteca" (G6, 07/12/2026)

- **Status:** ✅ Implementada e aprovada pelo visual-validator (commit `78269af`). Resolve a sub-navegação `.rd-sub` adiada na 2.6.
- **Arquivos:** `zamp-app/src/app/SecoesBiblioteca.tsx` (e teste), `zamp-app/src/app/secoes-biblioteca.ts`, `zamp-app/src/servicos/secoes-biblioteca-servico.ts`, `zamp-app/src/servicos/dados-campos-servico.ts` e `zamp-app/src/dados/dados_campos.json`; montada no `LayoutPrincipal`. Também alterados `itens-menu.ts` e `rotas.test.tsx` (menu com subcaminhos).
- **Onde aparece:** `/biblioteca`, `/sistemas`, `/gravacoes` e `/dados`, inclusive nos detalhes.
- **Contadores:** Procedimentos 33, Sistemas 10, Gravações 4, Dados 17. O rótulo "Dados" é mantido (decisão do usuário).
- **Comportamento:** rola até o item ativo em telas estreitas; `/biblioteca/` (subcaminhos) destaca o menu.
- **Decisões do usuário:** "Mapa visual" fica fora da barra; o menu lateral continua destacando Biblioteca.
- **Conferência da rolagem no celular (07/12/2026):** ✅ aprovada pelo visual-validator, sem divergências. Em 390 e 320px, nos temas claro e escuro, o item ativo fica inteiro na barra ao abrir `/sistemas`, `/gravacoes`, `/dados` e `/gravacoes/:id` e depois de cada toque; a janela não rola por causa da barra; acima de 600px nada mudou; `/biblioteca/` destaca "Biblioteca" no menu.
- **Pendências:** alvos de toque dos itens menores que 44px (iguais ao protótipo).
- **Pendências novas encontradas na conferência (fora do escopo; não bloqueiam):**
  - A 320px, `/biblioteca` rola 12px na horizontal por causa dos cartões `li.pc2`/`a.pc2-m`, que ficam com 300px de largura. A regra responsável não foi localizada.
  - A 320px, o menu fixo de baixo (`.menu__nav`/`.menu__rodape`) passa da largura da tela: "Implantações" aparece cortado e "Buscar" fica fora. Não aumenta a largura da página. Não se sabe se é intencional.

---

## 2.8a ✅ **Gravações** (07/12/2026)

- **Status:** ✅ Lista, detalhe e painel de transcrição implementados; lista e detalhe aprovados pelo visual-validator. Commits: `8df0a05` (do usuário: dados, tipos, serviço, lista inicial, régua e testes), `e6dd2e4` (docs) e `d6f850f` (lista, detalhe e transcrição).
- **G1 (dados):** `zamp-app/src/tipos/gravacao.ts`, `zamp-app/src/dados/gravacoes.json` e `zamp-app/src/servicos/gravacoes-servico.ts` (e teste); contrato (`docs/contrato_frontend_backend.md`) seção 5 atualizado.
- **Decisão 0009 (`docs/decisoes/0009-links-reais-das-gravacoes.md`):** links reais do SharePoint e metadados das gravações ficam no repositório enquanto ele for privado; diretriz seção 8 alterada; F-09 adicionada (pendente); 4 gravações.
- **G2 (lista `/gravacoes`):** `Gravacoes.tsx`, `KpisGravacoes.tsx`, `CartaoGravacao.tsx`, `ReguaCapitulos.tsx`, `gravacoes.css` e `gravacoes-utilitarios.ts`. Aprovada pelo visual-validator.
- **G3 (detalhe `/gravacoes/:id?t=`):** `DetalheGravacao.tsx`, `BlocoAssistir.tsx` e `ReguaCapitulosClicavel.tsx`; a lista de capítulos rola até o capítulo atual; breadcrumb e menu aceitam subcaminhos; ícones `back` e `arrow`. Aprovado pelo visual-validator.
- **G4 (transcrição):** `PainelTranscricao.tsx`, testado só com transcrição fictícia. Nenhuma gravação tem transcript hoje, então o painel não aparece.
- **Ícone `video`:** igual ao I3.play do protótipo, usado em gravações no lugar de `play`.
- **Decisões do usuário:**
  - sem selo de "pendente" na lista;
  - sobretítulo do detalhe oculto, como no protótipo;
  - contraste do tema escuro mantido como no protótipo;
  - `.gv-ass` com 44px até 1024px;
  - testes podem usar os títulos reais das gravações.
- **Pendências (não bloqueiam):** nenhuma gravação tem transcript; contraste no escuro do `.ch4 li.on` e do botão Assistir (mantido como no protótipo); alvos de toque menores que 44px na régua e no "Abrir gravação" (iguais ao protótipo).

---

## 2.7 ❌ **Vídeos: ajustar a estrutura dos vídeos pelo OneDrive** (NOVA, PENDENTE)

- **Status:** ❌ Pendente (detalhamento a definir; ainda não iniciado)
- Ajustar a estrutura dos vídeos para vir do OneDrive. Escopo, telas envolvidas e dados a definir com o usuário.

---

## 2.8 ❌ **Análise e Consulta** (renumerada de 2.5 em 04/12/2026; local a definir pelo usuário)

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
- **Status:** ✅ Implementada em 07/12/2026 (ver seção 2.8a). Texto original abaixo, mantido como histórico.
- **Status anterior:** 🟡 Provisória (apenas TelaProvisoria)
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

## 2.9 ❌ **Autenticação** (AGUARDANDO 2.8; renumerada de 2.6 em 04/12/2026)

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
| `dados/gravacoes.json` ausente (existem só `gravacao_eventos`, `gravacao_partes`, `gravacao_segmentos` e `gravacao_meta_*`) | 2.8 (Gravações) e 2.3 (Mapa visual) | ✅ Resolvido em 07/12/2026 (`zamp-app/src/dados/gravacoes.json`, decisão 0009) | Checar com o PO/dados antes de iniciar Gravações; Mapa visual segue bloqueado (sem protótipo em `telas_zamp/` e sem `referencia/telas/mapa-visual.js`) |
| Supabase não configurado | 2.9 | ⏳ Esperado na Fase 5 | Manter UI por enquanto |
| Tela Cadastro / Novo procedimento (`/cadastro`): fluxo de criação e edição implementado na 2.6b (05/12/2026); IA, upload e prévia (T6), login, papéis, "Publicar" e API real dependem de back-end | 2.6b (e 2.3, Acesso Rápido do Início) | 🟡 Parcialmente resolvido | T6 e demais itens na fase de back-end (proposta de API a confirmar no contrato) |

---

## 📊 Status atualizado

**Última verificação:** 07/12/2026 (inclui a 2.8a, Gravações)

| Subfase | Telas prontas | Total | % Completo | Notas |
|---------|---------------|-------|-----------|-------|
| 2.1 | 2 | 2 | 100% ✅ | Concluída |
| 2.2 | 2 | 2 | 100% ✅ | Validação e testes aprovados em 04/12/2026 |
| 2.3 | 2 | 3 | 67% | ✅ Sistemas + Início implementadas (2 de 3) e validadas visualmente pelo usuário em 04/12/2026. Mapa visual bloqueado (library de timeline) |
| 2.4 | 2 | 2 | 100% ✅ | Demandas + Guia de uso implementadas em 04/12/2026, com testes; validação visual no navegador pendente |
| 2.5 | 9 itens | 9 itens | 100% (9 de 9 implementados e validados pelo visual-validator; validação visual manual do usuário pendente) | Implantações: concluída em 04/12/2026 (26 arquivos, 405 testes passaram, 4 ignorados, 0 falhas; lint e build ok); `pipeline-implantacao.css` removido; divergências intencionais registradas na seção 2.5 |
| 2.6 | 1 | 1 | 100% ✅ | Biblioteca: concluída em 05/12/2026 (28 arquivos, 452 testes passaram, 4 ignorados, 0 falhas; lint e build ok); aprovada pelo visual-validator e validada manualmente pelo usuário; pendências e divergências na seção 2.6 |
| 2.6b | 1 | 1 | 100% ✅ (validação manual do usuário PENDENTE) | Novo procedimento (`/cadastro`): implementado e validado pelo visual-validator em 05/12/2026 (43 arquivos, 596 testes passaram, 4 ignorados, 0 falhas; lint e build ok); T6 (IA, upload e prévia) depende de back-end; pendências e divergências na seção 2.6b |
| 2.7 | 0 | 1 | 0% | Vídeos: estrutura pelo OneDrive (pendente) |
| 2.8 | 1 | 2 | 50% | Gravações concluída em 07/12/2026 (2.8a; 52 arquivos, 728 testes passaram, 4 ignorados); Dados e papéis pendente (`/dados` provisória) |
| 2.9 | 0 | 1 | 0% | Autenticação (Login); aguardando definição |
| **Total Fase 2** | a recalcular | a recalcular | a recalcular | A nova numeração (04/12/2026) mistura telas já migradas com ajustes de telas existentes; o total anterior (8 de 12, 67%) não vale mais. Recalcular após o usuário decidir onde ficam Dados e papéis, Gravações, Mapa visual e Login |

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
