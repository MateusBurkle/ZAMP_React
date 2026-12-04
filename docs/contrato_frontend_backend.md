# Contrato Front-end ↔ Back-end

**Versão:** 1.0 (Fase 1-2: dados locais em JSON; Fase 3+: integração com backend)  
**Válido até:** Fase 2 completa  
**Próxima revisão:** Antes de Fase 3 (integração de backend)

---

## Telas com dados prontos

### 1️⃣ Tela: Biblioteca
- **Rota:** `GET /api/procedimentos` (Fase 1-2: `src/dados/procedimentos.json`)
- **Resposta esperada:**
  ```json
  [
    {
      "id": "string (ex: PROC-SOMA-USUARIO-LOJA)",
      "system": "string (ex: soma)",
      "name": "string (ex: Solicitar usuário de loja)",
      "objective": "string",
      "prerequisites": ["string"],
      "category": "string",
      "subcategory": "string",
      "path": ["string"],
      "screens": ["string"],
      "steps": [
        {
          "id": "string (s1, s2...)",
          "title": "string",
          "body": "string",
          "action": "string (preencher, selecionar, observar)",
          "value": "string (opcional)",
          "validation": "string (CONFIRMADO, INFERIDO)",
          "note": "string (opcional)"
        }
      ]
    }
  ]
  ```
- **Campos obrigatórios:** id, name, system, category, steps
- **Paginação:** Não (Fase 1-2)
- **Autenticação:** Não (Fase 1-2)
- **Referência:** `dados/procedimentos.json` (33 procedimentos)

### 2️⃣ Tela: Detalhe do procedimento
- **Rota:** `GET /api/procedimentos/{id}` (Fase 1-2: buscar em `src/dados/procedimentos.json`)
- **Resposta esperada:** Um objeto procedimento (mesmo schema da Biblioteca)
- **Dados relacionados (mesmo endpoint):**
  - `src/dados/capturas.json` (imagens de tela)
  - `src/dados/validacoes.json` (pontos de validação)
- **Referência:** `dados/procedimentos.json`, `dados/capturas.json`, `dados/validacoes.json`

### 3️⃣ Tela: Início
- **Rota:** 
  - `GET /api/procedimentos` (últimos/principais)
  - `GET /api/sistemas`
- **Resposta esperada:** 
  - Procedimentos: array (mesmo schema)
  - Sistemas: array de objetos `{ id, name, host, purpose, seal, notes }`
- **Referência:** `dados/procedimentos.json`, `dados/sistemas.json` (10 sistemas)

### 4️⃣ Tela: Sistemas
- **Rota:** `GET /api/sistemas`
- **Resposta esperada:**
  ```json
  [
    {
      "id": "string (soma, power-bi, visi...)",
      "name": "string (SOMA, Power BI...)",
      "host": "string (URL)",
      "purpose": "string",
      "seal": "string (DECLARADO, VALIDAR)",
      "notes": ["string"]
    }
  ]
  ```
- **Referência:** `dados/sistemas.json`

### 5️⃣ Tela: Gravações
- **Rota:** `GET /api/gravacoes`
- **Resposta esperada:**
  ```json
  [
    {
      "id": "string",
      "titulo": "string",
      "data": "string (DD/MM/AAAA)",
      "duracao": "string (HH:MM:SS)",
      ...
    }
  ]
  ```
- **Dados relacionados:**
  - `src/dados/gravacao_segmentos.json` (linha do tempo)
  - `src/dados/gravacao_eventos.json` (eventos observados)
  - `src/dados/gravacao_partes.json` (partes com início/fim)
- **Referência:** `dados/gravacoes.json` (3 gravações), `dados/gravacao_segmentos.json`, `dados/gravacao_eventos.json`

### 6️⃣ Tela: Dados e papéis
- **Rota:** 
  - `GET /api/dados-campos`
  - `GET /api/papeis`
- **Resposta esperada:**
  - Campos: array `{ id, name, origin, ... }`
  - Papéis: array `{ id, name, evidences, ... }`
- **Referência:** `dados/dados_campos.json`, `dados/papeis.json`

### 7️⃣ Tela: Mapa de lojas (lojas e pendências de implantação)
- **Serviço:** `src/servicos/lojas-servico.ts` (as telas usam só as funções abaixo; nunca acessam o armazenamento)
- **Estrutura `Loja`** (tipo em `src/tipos/loja.ts`; nomes de campo iguais às colunas da tabela `lojas`):
  ```json
  {
    "id": "string (gerado pelo serviço)",
    "nome": "string (obrigatório, até 120)",
    "uf": "string (obrigatório, sigla de uma das 27 UFs, incluindo DF)",
    "cidade": "string (até 80; pode ser vazio)",
    "codigo": "string (opcional, até 40)",
    "situacao": "ativa | implantacao | pausada | encerrada (obrigatório)",
    "observacao": "string (opcional, até 500)",
    "etapa": "planejamento | aprovacao | obras | equipamentos | pre_inauguracao | pos_inauguracao (opcional)",
    "risco": "baixo | medio | alto (opcional)",
    "inauguracao": "string AAAA-MM-DD (opcional)",
    "situacao_impl": "aberto | analise | ativa | acompanhamento | concluida (opcional)",
    "cliente": "string (opcional, até 80)",
    "marca": "string (opcional, até 60)",
    "montadora": "string (opcional, até 80)",
    "escalada": "boolean (opcional)"
  }
  ```
- **Estrutura `PendenciaImplantacao`** (tabela `implantacao_pendencias`):
  ```json
  {
    "id": "string (gerado pelo serviço)",
    "loja_id": "string (id da loja)",
    "titulo": "string (obrigatório, até 120)",
    "categoria": "documentacao | montadora | obras | equipamentos | licencas | outros (obrigatório)",
    "prazo": "string AAAA-MM-DD ou null (opcional)",
    "critica": "boolean (opcional, padrão: false)",
    "concluida": "boolean (opcional, padrão: false)"
  }
  ```
- **Funções do serviço** (todas assíncronas, exceto validação e funções puras):

  | Função | Retorno | Comportamento |
  |---|---|---|
  | **Lojas** | | |
  | `listarLojas()` | `Promise<Loja[]>` | Todas as lojas, ordenadas por nome (pt-BR) |
  | `obterLoja(id)` | `Promise<Loja \| undefined>` | `undefined` se não existir |
  | `criarLoja(dados: DadosLoja)` | `Promise<Loja>` | Gera id único; rejeita com `ErroValidacaoLoja` se inválido |
  | `atualizarLoja(id, dados: DadosLoja)` | `Promise<Loja>` | Substitui os dados (id mantido); rejeita se a loja não existir ou com `ErroValidacaoLoja` |
  | `excluirLoja(id)` | `Promise<void>` | Exclui a loja **e as pendências dela**; id inexistente não faz nada |
  | `validarLoja(dados)` | `Partial<Record<campo, mensagem>>` | Objeto vazio = válido |
  | **Pendências de implantação** | | |
  | `listarPendencias()` | `Promise<PendenciaImplantacao[]>` | Todas, por prazo (mais próximo primeiro; sem prazo no fim) |
  | `listarPendenciasDaLoja(lojaId)` | `Promise<PendenciaImplantacao[]>` | Pendências de uma loja, mesma ordem de prazo |
  | `criarPendencia(lojaId, dados)` | `Promise<PendenciaImplantacao>` | Gera id único; rejeita com `ErroValidacaoPendencia` se inválido |
  | `atualizarPendencia(id, dados)` | `Promise<PendenciaImplantacao>` | Substitui os dados (id e loja_id mantidos); rejeita se não existir ou com `ErroValidacaoPendencia` |
  | `concluirPendencia(id)` | `Promise<void>` | Marca `concluida = true`; rejeita se não existir |
  | `reabrirPendencia(id)` | `Promise<void>` | Marca `concluida = false`; rejeita se não existir |
  | `excluirPendencia(id)` | `Promise<void>` | Remove; id inexistente não faz nada |
  | `validarPendencia(dados)` | `Partial<Record<campo, mensagem>>` | Objeto vazio = válido |
  | **Funções puras** | | |
  | `contarLojasPorUf(lojas, situacao?)`, `obterLojasPorUf(lojas, uf)`, `obterLojasEmImplantacao(lojas)` | — | Recebem a lista já carregada |

  `DadosLoja` = `Loja` sem `id`. `DadosPendencia` = `PendenciaImplantacao` sem `id` (mas com `loja_id`). Ambas têm `ErroValidacao*` com a propriedade `campos` para mensagens por campo.
- **Regras de validação de Loja** (aplicadas depois de aparar os textos):
  - `nome` obrigatório, até 120 caracteres
  - `uf` obrigatória e uma das 27 siglas (minúsculas são aceitas e gravadas em maiúsculas)
  - `cidade` até 80; `codigo` até 40; `observacao` até 500; `cliente` até 80; `marca` até 60; `montadora` até 80
  - `situacao` obrigatória e válida
  - Campos de implantação (`etapa`, `risco`, `situacao_impl`, `inauguracao`, `escalada`) são opcionais, mas, se preenchidos, devem ter valores válidos dos tipos; `inauguracao` é uma data real no formato AAAA-MM-DD
  - Textos são gravados sem espaços nas pontas; opcionais vazios são gravados como ausentes
- **Regras de validação de Pendência de Implantação** (aplicadas depois de aparar os textos):
  - `titulo` obrigatório, até 120 caracteres
  - `categoria` obrigatória e uma das 6 categorias válidas
  - `prazo` opcional, formato AAAA-MM-DD (data real) ou null
  - `critica` opcional, booleano; padrão false se não informado
  - `concluida` opcional, booleano; padrão false se não informado
  - Textos são gravados sem espaços nas pontas
- **Fase atual: gravação no navegador.** Lojas podem ser criadas, editadas e excluídas, mas os dados ficam só no navegador (como o modo Demonstração do protótipo), nas chaves versionadas `zamp.lojas.v1` e `zamp.pendencias.v1`. No primeiro uso, ou se o conteúdo gravado estiver corrompido, o serviço usa as 27 lojas e 16 pendências fictícias de `src/dados/lojas.json` e `src/dados/implantacao_pendencias.json`. O acesso ao `localStorage` fica isolado em `src/servicos/armazenamento-local.ts`.
- **Proposta para o back-end** (a confirmar na fase de back-end; só a implementação do serviço muda):
  - Tabelas `lojas` e `implantacao_pendencias` (`implantacao_pendencias.loja_id` → `lojas.id` com `ON DELETE CASCADE`)
  - `GET /api/lojas` → `Loja[]` (ordenadas por nome)
  - `POST /api/lojas` (corpo `DadosLoja`) → `Loja` criada (`201`); `400` com `{ "campos": { "<campo>": "<mensagem>" } }` se inválido
  - `GET /api/lojas/{id}` → `Loja` ou `404`
  - `PUT /api/lojas/{id}` (corpo `DadosLoja`) → `Loja` atualizada; `404` se não existir; `400` se inválido
  - `DELETE /api/lojas/{id}` → `204`; exclui em cascata as pendências da loja
  - Pendências: 
    - `GET /api/implantacao-pendencias` → `PendenciaImplantacao[]` (com filtro opcional `?loja_id=`)
    - `POST /api/implantacao-pendencias` (corpo: `DadosPendencia`) → `PendenciaImplantacao` criada (`201`); `400` com `{ "campos": { "<campo>": "<mensagem>" } }` se inválido
    - `PUT /api/implantacao-pendencias/{id}` (corpo: `DadosPendencia`) → `PendenciaImplantacao` atualizada; `404` se não existir; `400` se inválido
    - `PATCH /api/implantacao-pendencias/{id}/concluir` → `204`; marca como concluída; `404` se não existir
    - `PATCH /api/implantacao-pendencias/{id}/reabrir` → `204`; marca como não concluída; `404` se não existir
    - `DELETE /api/implantacao-pendencias/{id}` → `204`; remove a pendência sem afetar a loja
  - **Permissão:** leitura (GET) para usuários autenticados; escrita (POST/PUT/PATCH/DELETE) só para perfis editores de implantações
  - O back-end repete as mesmas regras de validação
- **Referência:** `dados/lojas.json` (27 lojas), `dados/implantacao_pendencias.json` (16 pendências), protótipo (`carregarLJ`, `salvarLoja`, `excluirLoja`)

### 8️⃣ Tela: Implantações (lojas em implantação e suas pendências)
- **Serviço:** `src/servicos/lojas-servico.ts` (mesmas funções de lojas e pendências)
- **Descrição:** Lista lojas em implantação (`etapa` preenchida) com suas pendências. Permite criar, editar, concluir/reabrir e excluir pendências em tempo real.
- **Dados relacionados:**
  - Funções de leitura: `listarLojas()`, `obterLojasEmImplantacao(lojas)` para filtrar lojas em implantação
  - Funções de pendência: `listarPendenciasDaLoja(lojaId)` para carregar pendências de uma loja, `criarPendencia()`, `atualizarPendencia()`, `concluirPendencia()`, `reabrirPendencia()`, `excluirPendencia()` para edição
- **Estrutura de dados:** Mesma de "Mapa de lojas" (Loja e PendenciaImplantacao)
- **Validação:** Mesma de "Mapa de lojas"; validação de pendências em `validarPendencia()`
- **Fase atual:** Dados no navegador com persistência em localStorage (chaves `zamp.lojas.v1` e `zamp.pendencias.v1`). No primeiro uso, carrega os dados fictícios de `src/dados/lojas.json` e `src/dados/implantacao_pendencias.json`.
- **Proposta para o back-end:** Usar os mesmos endpoints `/api/lojas`, `/api/implantacao-pendencias` (expandendo de somente leitura para POST/PUT/DELETE conforme implementado)
- **Referência:** `dados/lojas.json` (27 lojas), `dados/implantacao_pendencias.json` (16 pendências)

---

## Telas com dados a definir

| Tela | Status | Notas |
|---|---|---|
| Demandas | ⏳ A definir | Precisa estrutura de dados |
| Mapa visual (Linha do tempo) | ⏳ A definir | Será baseado em gravações e implantações |
| Guia de uso | ⏳ A definir | Pode ser conteúdo estático em JSON |
| Novo procedimento | ⏳ A definir | Será formulário; requer backend para salvar |

---

## Telas adiadas (confirmação do usuário)

| Tela | Status | Notas |
|---|---|---|
| Pendências | ⏳ Adiada | Confirmada como não-prioridade |
| Cobertura | ⏳ Adiada | Confirmada como não-prioridade |

---

## Notas gerais

1. **Fase 1-2:** Todos os dados vêm de arquivos JSON locais em `dados/` (já convertidos do protótipo).
2. **Fase 3:** Dados serão movidos para `src/dados/` com tipos TypeScript.
3. **Fase 5:** Backend substituirá os arquivos JSON. Apenas `src/servicos/` muda; telas não são afetadas.
4. **LGPD:** Dados pessoais (nomes em transcrições) não devem aparecer em logs ou modo desenvolvimento público.
5. **Autenticação:** Fase 1-2 não exige; Fase 5 requer autenticação no backend.

---

## Validação com o protótipo

Cada tela migrada deve validar:
- [ ] Mesmo conteúdo visual do protótipo
- [ ] Mesmas funções (cliques, busca, filtros)
- [ ] Sem erros no console
- [ ] Responsivo (mobile + desktop)
