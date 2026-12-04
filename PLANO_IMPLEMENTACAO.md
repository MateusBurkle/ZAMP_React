# 📋 PLANO DE IMPLEMENTAÇÃO - FASE 2: Migração de Telas

**Branch:** `feature/fase-2-telas-agrupadas`  
**Data de criação:** 2026-12-02  
**Última atualização:** 2026-12-04  
**Status geral:** ⏳ Em andamento

---

## 🎯 Visão geral

A Fase 2 é dividida em **5 subfases**, cada uma migra um grupo de telas relacionadas do protótipo para React.

| Subfase | Status | Telas | Prioridade |
|---------|--------|-------|-----------|
| **2.1** | ✅ Completa | Biblioteca + Detalhe | Alta |
| **2.2** | ✅ Completa | Mapa de lojas + Implantações | Alta |
| **2.3** | 🟡 Iniciando (2 agentes em paralelo) | Início + Sistemas + Mapa visual | Média |
| **2.4** | ❌ Pendente | Dados e papéis + Gravações | Média |
| **2.5** | ❌ Pendente | Demandas + Guia de uso | Baixa |
| **2.6** | ❌ Pendente | Login | Média-Alta |

---

## ▶️ Onde parei / como continuar

- **Data:** 2026-12-04
- **Branch:** `feature/fase-2-telas-agrupadas`
- **Última tela concluída:** Implantações (`/implantacoes`) ✅ Subfase 2.2 completa com validação visual e testes aprovados (commits `d722886`, `6dcaf17`, `a4c4491`, `ab02069`).
- **Próximo passo:** Lançar Subfase 2.3 (Visualizações e Dashboards) com 2 agentes em paralelo:
  1. 🔵 **Agente 1:** Implementar **Sistemas** (`/sistemas`) - tela simples, dados prontos em `dados/sistemas.json`
  2. 🟣 **Agente 2:** Implementar **Início** (`/`) - dashboard agregando dados de procedimentos, sistemas e lojas
  3. ⏳ **Mapa visual** (`/mapa-visual`) bloqueado até decisão sobre library de timeline (prioridade baixa por enquanto)
- **Decisões vigentes:**
  - Dados de lojas e pendências são JSON fictício (`src/dados/lojas.json`, `src/dados/implantacao_pendencias.json`) usado como carga inicial e gravado no navegador.
  - Lojas são cadastradas, editadas e excluídas pelo Mapa de lojas; a exclusão de uma loja apaga as pendências dela em cascata.
  - Pendências (decisão de 2026-12-03) podem ser criadas, editadas, concluídas/reabertas e excluídas na tela Implantações, como no protótipo, pelo mesmo padrão do serviço de lojas.
  - As telas nunca acessam o localStorage diretamente: tudo passa por `src/servicos/` (`src/servicos/armazenamento-local.ts` é o único ponto de acesso).
  - O diálogo reutilizável de bloqueio de fundo é `src/utilitarios/usar-bloqueio-de-fundo.ts`.
  - Integração real com o back-end, login e permissões ficam para a fase de back-end.
  - Ajustes pequenos adiados: token de cor de erro em `tokens.css`, linha da loja apertada em celular, altura do select cerca de 4px maior que a da busca.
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
- **Data:** 2026-12-03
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
- **Data:** 2026-12-04
- **Validação:** Visual e testes aprovados em 2026-12-04
- **Referência:** `referencia/telas/implantacoes.js` (linha 1630)
- **Funções:** `implView()`
- **Dados necessários (já criados):**
  - `src/dados/lojas.json` (lojas, incluindo situação de implantação; carga inicial)
  - `src/dados/implantacao_pendencias.json` (16 pendências; carga inicial)
  - `src/tipos/loja.ts` (tipos)
  - `src/servicos/lojas-servico.ts` (serviço de leitura e gravação no navegador)
- **Observação:** a tela já pode usar o serviço de lojas (lojas com etapa de implantação). As lojas são cadastradas pelo Mapa de lojas; esta tela não precisa de cadastro próprio de loja.
- **Decisão do usuário (2026-12-03) — pendências editáveis:** as pendências de cada loja (categorias documentação, montadora, obras, equipamentos, licenças, outros) **podem ser criadas, editadas, concluídas/reabertas e excluídas**, como no protótipo. A gravação é no navegador, pelo mesmo padrão do serviço de lojas (`src/servicos/lojas-servico.ts` + `src/servicos/armazenamento-local.ts`), com a chave `'zamp.pendencias.v1'`. A tela nunca acessa o localStorage diretamente. Integração real, login e permissões continuam para a fase de back-end.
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

## 2.3 🟡 **Visualizações e Dashboards** (INICIANDO - 2 AGENTES EM PARALELO)

### Paralelização - Divisão entre 2 agentes:

**🔵 Grupo A (Agente 1 - Independente):**
- Tela simples, sem dependências
- Dados já existem em `dados/sistemas.json`
- Pode iniciar imediatamente

**🟣 Grupo B (Agente 2 - Independente):**
- Tela de dashboard, agregação de dados
- Pode usar dados de múltiplas fontes
- Pode iniciar imediatamente

**⏳ Mapa visual (Bloqueado):**
- Aguarda decisão sobre library de timeline
- Baixa prioridade temporária
- Pode iniciar após aprovação

---

### Telas a implementar:

#### **Grupo A - Agente 1** 👨‍💻

##### 2️⃣ **Sistemas** (`/sistemas`) - 🟢 Baixa complexidade
- **Status:** 🟡 Pronta para iniciar (apenas TelaProvisoria)
- **Referência:** `referencia/telas/sistemas.js` (linha 418)
- **Funções:** `tabSistemas4()`
- **Dados:** `dados/sistemas.json` (10 sistemas) - **JÁ EXISTEM**
- **Complexidade:** 🟢 Baixa (tabela simples)
- **Dependências:** Nenhuma ✅
- **Critérios de aceite:**
  - [ ] Tabela/lista com todos os sistemas
  - [ ] Colunas: nome, host, propósito, seal
  - [ ] Ordenação funcional
  - [ ] Responsivo
  - [ ] Sem console errors

---

#### **Grupo B - Agente 2** 👨‍💻

##### 1️⃣ **Início / Home** (`/`) - 🟡 Média complexidade
- **Status:** ✅ Completa (UI pronta, buscador, KPIs, grid Bento, acesso rápido estruturado)
- **Data:** 2026-12-04
- **Commits:** Múltiplos (refatoração com protótipo como template + correções CSS)
- **Próximo passo:** Linkagem dos 5 itens do Acesso Rápido para telas correspondentes
- **Validação:** Visual completa com protótipo, 170/174 testes passando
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
  - [x] Validação visual com protótipo

---

#### **⏳ Futuro (Bloqueado)**

##### 3️⃣ **Mapa visual / Linha do tempo** (`/mapa-visual`) - 🔴 Alta complexidade
- **Status:** ⏳ Bloqueado (aguarda aprovação de lib de timeline)
- **Referência:** `referencia/telas/mapa-visual.js` (funções a localizar)
- **Dados:** `gravacoes`, `gravacao_segmentos`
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
1. ✅ Iniciar **Agente 1** com **Sistemas** (rápido, apenas tabela, dados prontos) - **CONCLUÍDO**
2. ✅ Iniciar **Agente 2** com **Início** (dashboard, agregar dados de múltiplas fontes) - **CONCLUÍDO**
3. 🔄 **Linkagem de Acesso Rápido** (5 itens → telas correspondentes):
   - Novo procedimento → `/biblioteca?novo=1`
   - Demandas → `/demandas`
   - Gravações → `/gravacoes`
   - Mapa de lojas → `/mapa`
   - Sistemas → `/sistemas`
4. ⏳ **Mapa visual** aguarda aprovação de library

---

## 2.4 ❌ **Análise e Consulta** (AGUARDANDO 2.3)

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
- **Dados:** `dados/gravacoes.json`, `dados/gravacao_segmentos.json`, `dados/gravacao_eventos.json`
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

## 2.5 ❌ **Suporte** (AGUARDANDO 2.4)

### Telas a implementar:

#### 1️⃣ **Demandas** (`/demandas`)
- **Status:** ❌ Não iniciada
- **Referência:** `referencia/telas/demandas.js` (linha 784)
- **Funções:** `demandasView()`
- **Dados:** A definir
- **Complexidade:** 🟡 Média
- **Bloqueador:** 📍 Dados ainda não mapeados
- **Critérios de aceite:**
  - [ ] Lista/tabela de demandas
  - [ ] Filtro por status/prioridade
  - [ ] Responsivo

#### 2️⃣ **Guia de uso** (`/ajuda`)
- **Status:** ❌ Não iniciada
- **Referência:** `referencia/telas/guia.js` (linha 1052)
- **Funções:** `ajudaView()`
- **Dados:** A definir
- **Complexidade:** 🟢 Baixa (conteúdo estático)
- **Bloqueador:** 📍 Dados ainda não mapeados
- **Critérios de aceite:**
  - [ ] Conteúdo de ajuda organizado
  - [ ] Busca de ajuda funcional
  - [ ] Responsivo

### Próximos passos:
1. Consultar PO sobre estrutura de Demandas
2. Mapear dados de Guia de uso (pode ser conteúdo em JSON)
3. Implementar ambas as telas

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
- Comparar comportamento, layout e dados
- Notar erros visuais ou funcionais
- Documentar diferenças (se houver justificativa)

---

## 🚨 Bloqueadores conhecidos

| Bloqueador | Subfase afetada | Status | Próximo passo |
|------------|-----------------|--------|---------------|
| Dados `lojas` não mapeados | 2.2 | ✅ Resolvido (JSON fictício, `7d6d1fd`) | Integração real depende do back-end |
| Dados `implantacoes` não mapeados | 2.2 | ✅ Resolvido (JSON fictício, `7d6d1fd`) | Integração real depende do back-end |
| Dados `demandas` não mapeados | 2.5 | ⏳ Aguardando | Consultar PO |
| Dados `guia_uso` não definidos | 2.5 | ⏳ Aguardando | Revisar se é conteúdo estático |
| Supabase não configurado | 2.6 | ⏳ Esperado na Fase 5 | Manter UI por enquanto |

---

## 📊 Status atualizado

**Última verificação:** 2026-12-04

| Subfase | Telas prontas | Total | % Completo | Notas |
|---------|---------------|-------|-----------|-------|
| 2.1 | 2 | 2 | 100% ✅ | Concluída |
| 2.2 | 2 | 2 | 100% ✅ | Validação e testes aprovados em 2026-12-04 |
| 2.3 | 2 | 3 | 67% | ✅ Sistemas + Início completas. Aguardando linkagem Acesso Rápido e Mapa visual |
| 2.4 | 0 | 2 | 0% | Aguardando 2.3 |
| 2.5 | 0 | 2 | 0% | Aguardando 2.4 |
| 2.6 | 0 | 1 | 0% | Aguardando 2.5 |
| **Total Fase 2** | **4** | **12** | **37%** | Mapa visual (2.3) bloqueado até decisão de library |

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
- **Data:** 2026-12-05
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

- Use a branch `feature/fase-2-telas-agrupadas` para todo o trabalho
- Faça commits pequenos e descritivos (`feat:`, `fix:`, `docs:`)
- Sempre compare com o protótipo antes de dar como pronta
- Se encontrar dados faltando, documente e abra uma issue ou questão
- Se precisar refatorar algo anterior, use `refactor:` no commit

---

**Manutenido por:** `mateus.burkle@faiston.com`  
**Contato em caso de dúvidas:** Consultar orquestrador ou abrir issue no GitHub
