# 📋 PLANO DE IMPLEMENTAÇÃO - FASE 2: Migração de Telas

**Branch:** `feature/fase-2-telas-agrupadas`  
**Data de criação:** 2026-12-02  
**Última atualização:** 2026-12-02  
**Status geral:** ⏳ Em andamento

---

## 🎯 Visão geral

A Fase 2 é dividida em **5 subfases**, cada uma migra um grupo de telas relacionadas do protótipo para React.

| Subfase | Status | Telas | Prioridade |
|---------|--------|-------|-----------|
| **2.1** | ✅ Completa | Biblioteca + Detalhe | Alta |
| **2.2** | ⏳ Próxima | Mapa de lojas + Implantações | Alta |
| **2.3** | ❌ Pendente | Início + Sistemas + Mapa visual | Média |
| **2.4** | ❌ Pendente | Dados e papéis + Gravações | Média |
| **2.5** | ❌ Pendente | Demandas + Guia de uso | Baixa |
| **2.6** | ❌ Pendente | Login | Média-Alta |

---

## 2.1 ✅ **Procedimentos** (FEITO)

### Telas implementadas:
- ✅ **Biblioteca de procedimentos** (`/biblioteca`)
  - Commits: `14460c6` - feat: implementa tela Biblioteca
  - Status: Completa com busca e lista funcional
  
- ✅ **Detalhe do procedimento** (`/biblioteca/:id`)
  - Commits: `9b559ca` - feat: implementa tela Detalhe com passos e validações
  - Status: Completa com passos, validações e capturas

### Dados usados:
- `dados/procedimentos.json` (33 procedimentos)
- `dados/capturas.json` (imagens de tela)
- `dados/validacoes.json` (pontos de validação)

### Referência no protótipo:
- Funções: `hd4()`, `rdKpisProc()`, `focusView()`
- Arquivo: `referencia/telas/biblioteca.js`, `referencia/telas/procedimento.js`

---

## 2.2 ⏳ **Localização e Status** (PRÓXIMA)

### Telas a implementar:

#### 1️⃣ **Mapa de lojas** (`/mapa`)
- **Status:** 🟡 Provisória (apenas TelaProvisoria)
- **Referência:** `referencia/telas/mapa.js` (linhas 961, 946, 917)
- **Funções:** `mapaView()`, `lojasView()`, `mapaSvg()`
- **Dados necessários:** 
  - `lojas` (a definir) - Estrutura ainda não mapeada
  - Coordenadas para SVG do Brasil
- **Complexidade:** 🔴 Alta (SVG interativo)
- **Critérios de aceite:**
  - [ ] Mapa visual do Brasil com estados
  - [ ] Clique em estado mostra lojas daquele estado
  - [ ] Lista de lojas funcional
  - [ ] Responsivo (mobile + desktop)
  - [ ] Sem erros no console

#### 2️⃣ **Implantações** (`/implantacoes`)
- **Status:** 🟡 Provisória (apenas TelaProvisoria)
- **Referência:** `referencia/telas/implantacoes.js` (linha 1630)
- **Funções:** `implView()`
- **Dados necessários:**
  - `lojas em implantação` (a definir) - Estrutura e dados a mapear
  - Status de cada implantação
- **Complexidade:** 🟡 Média
- **Critérios de aceite:**
  - [ ] Lista de lojas em implantação
  - [ ] Filtro por status/região
  - [ ] Dados de progresso visíveis
  - [ ] Responsivo

### Bloqueadores:
- ⚠️ Dados de lojas e coordenadas ainda não mapeados
- ⚠️ Estrutura de "implantações" não definida

### Próximos passos:
1. Mapear estrutura de dados `lojas` (consultar dados/mapa_dados.md)
2. Mapear estrutura de dados `implantacoes` 
3. Criar componente MapaSvg reutilizável
4. Implementar Mapa de lojas
5. Implementar Implantações
6. Validar com protótipo (`backup/prototipo_v1_funcionando.html`)

---

## 2.3 ❌ **Visualizações e Dashboards** (AGUARDANDO 2.2)

### Telas a implementar:

#### 1️⃣ **Início / Home** (`/`)
- **Status:** 🟡 Provisória (apenas TelaProvisoria)
- **Referência:** `referencia/telas/inicio.js` (linha 331)
- **Funções:** `homeView()`
- **Dados:** `procedimentos`, `sistemas`
- **Complexidade:** 🟡 Média (dashboard com múltiplos cards)
- **Critérios de aceite:**
  - [ ] Cards de procedimentos recentes
  - [ ] Cards de sistemas principais
  - [ ] KPIs/métricas se houver
  - [ ] Responsivo

#### 2️⃣ **Sistemas** (`/sistemas`)
- **Status:** 🟡 Provisória (apenas TelaProvisoria)
- **Referência:** `referencia/telas/sistemas.js` (linha 418)
- **Funções:** `tabSistemas4()`
- **Dados:** `dados/sistemas.json` (10 sistemas)
- **Complexidade:** 🟢 Baixa (tabela simples)
- **Critérios de aceite:**
  - [ ] Tabela/lista com todos os sistemas
  - [ ] Colunas: nome, host, propósito, seal
  - [ ] Ordenação funcional
  - [ ] Responsivo

#### 3️⃣ **Mapa visual / Linha do tempo** (`/mapa-visual`)
- **Status:** 🟡 Provisória (apenas TelaProvisoria)
- **Referência:** `referencia/telas/mapa-visual.js` (funções a localizar)
- **Dados:** `gravacoes`, `gravacao_segmentos`
- **Complexidade:** 🔴 Alta (timeline com scroll/zoom)
- **Critérios de aceite:**
  - [ ] Timeline visual dos eventos
  - [ ] Filtro por período/gravação
  - [ ] Interação com scrubber/timeline
  - [ ] Responsivo

### Próximos passos:
1. Implementar Início (mais simples)
2. Implementar Sistemas (rápido, apenas tabela)
3. Implementar Mapa visual (requer pesquisa de timeline library)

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
| Dados `lojas` não mapeados | 2.2 | ⏳ Aguardando | Revisar `dados/mapa_dados.md` |
| Dados `implantacoes` não mapeados | 2.2 | ⏳ Aguardando | Consultar PO sobre estrutura |
| Dados `demandas` não mapeados | 2.5 | ⏳ Aguardando | Consultar PO |
| Dados `guia_uso` não definidos | 2.5 | ⏳ Aguardando | Revisar se é conteúdo estático |
| Supabase não configurado | 2.6 | ⏳ Esperado na Fase 5 | Manter UI por enquanto |

---

## 📊 Status atualizado

**Última verificação:** 2026-12-02

| Subfase | Telas prontas | Total | % Completo |
|---------|---------------|-------|-----------|
| 2.1 | 2 | 2 | 100% ✅ |
| 2.2 | 0 | 2 | 0% |
| 2.3 | 0 | 3 | 0% |
| 2.4 | 0 | 2 | 0% |
| 2.5 | 0 | 2 | 0% |
| 2.6 | 0 | 1 | 0% |
| **Total Fase 2** | **2** | **12** | **17%** |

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
