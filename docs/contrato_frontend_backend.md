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
- **Serviço:** `src/servicos/gravacoes-servico.ts` (só leitura; as telas usam só as funções abaixo). Tipos em `src/tipos/gravacao.ts`.
- **Rota (proposta para o back-end):** `GET /api/gravacoes` (lista) e `GET /api/gravacoes/{id}` (`404` se não existir). Fase atual: `src/dados/gravacoes.json` (4 gravações: as 3 de `dados/gravacoes.json` mais a F-09, com os links de vídeo e a F-09 que o protótipo acrescenta por código em `GV_FIXOS`; decisão [0009](decisoes/0009-links-reais-das-gravacoes.md)).
- **Formato real (`Gravacao`):**
  ```json
  [
    {
      "id": "string (ex: zamp-expansao-2026-10-30)",
      "source": "string (código da fonte, ex: F-06)",
      "title": "string",
      "date": "string (AAAA-MM-DD)",
      "durationSeconds": "number (segundos, pode ter fração, ex: 8540.416)",
      "description": "string",
      "systems": ["string (id de sistemas.json)"],
      "provenance": "string (opcional)",
      "hasTranscript": "boolean (\"com legenda\")",
      "chapters": [
        {
          "id": "string (ex: f06-01)",
          "startSeconds": "number",
          "title": "string",
          "summary": "string",
          "procedureId": "string (opcional, id do catálogo)"
        }
      ],
      "url": "string (opcional; link do vídeo no SharePoint, já codificado como encodeURIComponent; presente em F-07, F-08 e F-09)",
      "pendente": "boolean (opcional; true quando a gravação ainda não foi mapeada: duração 0, sem capítulos nem sistemas, como a F-09)",
      "transcript": "string (opcional; uma fala por linha, \"[m:ss] texto\" ou \"[h:mm:ss] texto\"; ainda não existe nos dados)"
    }
  ]
  ```
- **Funções:**

  | Função | Retorno | Notas |
  |---|---|---|
  | `listarGravacoes()` | `Promise<Gravacao[]>` | Ordem do arquivo (a do protótipo) |
  | `obterGravacao(id)` | `Promise<Gravacao \| undefined>` | `undefined` se o id não existir |
  | `contarProcedimentosDaGravacao(id, procedimentos?, gravacoes?)` | `number` | Regra de `tabGravacoes4`: procedimentos do catálogo com `recording === id` (sem `recording` vale `zamp-expansao-2026-10-30`, `K` do protótipo) ou citados num capítulo da gravação. Id inexistente: `0` |
  | `gravacaoDoProcedimento(procedimento)` | `string` | `K` do protótipo |
  | `indicadoresGravacoes(gravacoes?, procedimentos?)` | `{ total, duracaoTotalSegundos, comLegenda, percentualComLegenda, capitulos, procedimentos }` | `rdKpisGrav`. `procedimentos` é o tamanho do catálogo (33), como o protótipo |
  | `formatarTempo(segundos)` | `string` | `Z`: `m:ss` ou `h:mm:ss` (ex.: `1:02:03`); descarta a fração |
  | `formatarDuracaoTotal(segundos)` | `string` | KPI "5h52 de conteúdo"; vazio se 0 |
  | `converterTempo(texto)` | `number \| null` | `gvTempo`: aceita `75`, `2:03`, `1:02:03`; `null` se inválido |
  | `linhasTranscricao(gravacao)` | `{ segundos: number \| null, texto }[]` | `gvTrLinhas`: só linhas `[tempo] texto`; sem `transcript` devolve `[]`; horário inválido entre colchetes vira `segundos: null` |

- **Não usados pelo serviço (ficam em `dados/`, sem cópia em `src/dados/`):** `gravacao_segmentos.json` (linha do tempo da F-07), `gravacao_eventos.json` (marcos da F-06) e `gravacao_partes.json` (partes de 10 min da F-07). No protótipo alimentam o painel "Cobertura" (`Dt`), não a tela Gravações.
- **Exibição de gravação pendente (F-09):** o cartão mostra duração `0:00`, régua de capítulos vazia (sem faixas) e "0 capítulos · 0 procedimentos · 0 sistemas". O botão "Assistir" aparece sempre que há `url` (abre em nova aba, `rel="noopener noreferrer"`).
- **A definir com o back-end:** origem do `url` do vídeo quando houver API (hoje vem do JSON) e do `transcript` (a gravação F-08 tem `hasTranscript: true`, mas o texto não está nos dados); gravações cadastradas pela equipe (no protótipo, tabela `gravacoes` com `team`, `donoId`), fora desta etapa.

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

### 9️⃣ Tela: Demandas (quadros, listas e cartões)
- **Serviço:** `src/servicos/demandas-servico.ts` (as telas usam só as funções abaixo; nunca acessam o armazenamento). Tipos em `src/tipos/demanda.ts`.
- **Descrição:** Quadros no estilo Kanban com três visões (Quadro, Minhas tarefas, Calendário), arrastar e soltar, e cartão completo (etiquetas, membros, prazo, concluída, checklist, comentários e procedimento relacionado).
- **Usuário atual:** não há login nesta fase. O usuário é fixo, `USUARIO_ATUAL = 'Eu'`, definido em um único lugar (`demandas-servico.ts`). Autor de comentários, `criado_por` e "Atribuir a mim" usam essa constante. Qualquer usuário pode editar e excluir (equivalente ao modo Demonstração do protótipo).
- **Estruturas** (nomes de campo iguais às colunas das tabelas `quadros`, `listas` e `demandas`):
  ```json
  // Quadro
  {
    "id": "string (gerado pelo serviço)",
    "nome": "string (obrigatório, 2 a 80)",
    "etiquetas": [{ "id": "string", "nome": "string (até 30)", "cor": "azul | indigo | ciano | magenta | coral | roxo | grafite | cinza" }],
    "arquivado": "boolean",
    "criado_por": "string",
    "criado_em": "string ISO (data e hora)"
  }
  // Lista
  {
    "id": "string", "quadro_id": "string", "nome": "string (obrigatório, até 80)",
    "posicao": "number (decimal; ordem crescente; passo 1024)", "arquivada": "boolean"
  }
  // Demanda (cartão)
  {
    "id": "string", "quadro_id": "string", "lista_id": "string",
    "posicao": "number (decimal dentro da lista; passo 1024)",
    "titulo": "string (obrigatório, até 200)",
    "descricao": "string (até 5000; pode ser vazio)",
    "etiquetas": ["id de etiqueta do quadro"],
    "responsaveis": ["nome ou e-mail (até 80; no máximo 20)"],
    "prazo": "string AAAA-MM-DD ou null",
    "concluida": "boolean",
    "checklist": [{ "texto": "string (obrigatório, até 200)", "feito": "boolean" }],
    "comentarios": [{ "autor": "string", "em": "string ISO (data e hora)", "texto": "string (até 2000)" }],
    "procedimento_ref": "id de procedimento existente (PROC-...) ou null",
    "arquivada": "boolean",
    "criado_por": "string", "criado_em": "string ISO", "atualizado_em": "string ISO"
  }
  ```
  `DadosDemanda` = campos editáveis do cartão (`titulo`, `descricao`, `etiquetas`, `responsaveis`, `prazo`, `concluida`, `checklist`, `procedimento_ref`). `FiltroDemandas` = `{ texto?, etiqueta?, membro? }` (`membro = SEM_MEMBRO` filtra cartões sem membro). `MinhasTarefas` = `{ atrasados, hoje, proximos7Dias, depois, semPrazo, concluidos }`.
- **Funções do serviço** (assíncronas, exceto validação e funções puras). Erros de dados rejeitam com `ErroValidacaoDemanda` (propriedade `campos` com a mensagem por campo); id inexistente rejeita com `Error('... não encontrado(a).')`, exceto nas exclusões, que não fazem nada.

  | Função | Retorno | Comportamento |
  |---|---|---|
  | **Quadros** | | |
  | `listarQuadros()` | `Promise<Quadro[]>` | Não arquivados, do mais antigo ao mais novo |
  | `obterQuadro(id)` | `Promise<Quadro \| undefined>` | Inclui arquivados |
  | `criarQuadro(nome)` | `Promise<Quadro>` | Cria com 4 listas (A fazer, Em andamento, Em revisão, Concluído) e 5 etiquetas (Urgente, Alta, Média, Baixa, Bloqueado) |
  | `renomearQuadro(id, nome)` | `Promise<Quadro>` | |
  | `arquivarQuadro(id)` | `Promise<void>` | Some das consultas; dados mantidos |
  | `excluirQuadro(id)` | `Promise<void>` | Exclui **as listas e os cartões do quadro** |
  | `criarEtiqueta(quadroId, nome, cor)` | `Promise<Etiqueta>` | Nome até 30, sem repetir nome no quadro (sem diferenciar maiúsculas), cor entre as 8; máximo 30 etiquetas por quadro |
  | **Listas** | | |
  | `listarListas(quadroId)` | `Promise<Lista[]>` | Não arquivadas, por posição |
  | `criarLista(quadroId, nome)` | `Promise<Lista>` | Entra no fim |
  | `renomearLista(id, nome)` | `Promise<Lista>` | |
  | `arquivarLista(id)` | `Promise<void>` | Os cartões dela saem das consultas |
  | `excluirLista(id)` | `Promise<void>` | Exclui **os cartões da lista** |
  | `reordenarLista(id, indice)` | `Promise<Lista[]>` | Move para o índice (0 = primeira); devolve as listas na nova ordem |
  | **Cartões** | | |
  | `listarCartoes(quadroId?)` | `Promise<Demanda[]>` | Não arquivados, de quadros e listas não arquivados, por posição. Sem `quadroId`: todos os quadros |
  | `obterCartao(id)` | `Promise<Demanda \| undefined>` | |
  | `criarCartao(listaId, titulo)` | `Promise<Demanda>` | Entra no fim da lista; `criado_por` = "Eu" |
  | `atualizarCartao(id, alteracoes: Partial<DadosDemanda>)` | `Promise<Demanda>` | Altera só os campos informados; valida o cartão completo; atualiza `atualizado_em` |
  | `moverCartao(id, listaId, indice?)` | `Promise<Demanda>` | Move entre listas (e quadros) ou dentro da lista; `indice` conta os cartões da lista de destino sem o próprio cartão; sem índice vai para o fim; lista arquivada é recusada |
  | `concluirCartao(id)` / `reabrirCartao(id)` | `Promise<Demanda>` | Marca `concluida` |
  | `arquivarCartao(id)` | `Promise<void>` | |
  | `excluirCartao(id)` | `Promise<void>` | |
  | **Checklist, comentários e membros** | | |
  | `adicionarItemChecklist(id, texto)` | `Promise<Demanda>` | |
  | `atualizarItemChecklist(id, indice, { texto?, feito? })` | `Promise<Demanda>` | Índice a partir de 0 |
  | `removerItemChecklist(id, indice)` | `Promise<Demanda>` | |
  | `adicionarComentario(id, texto)` | `Promise<Demanda>` | Autor "Eu", data e hora de agora, no fim da lista |
  | `adicionarResponsavel(id, nome)` / `removerResponsavel(id, nome)` | `Promise<Demanda>` | Sem repetição (sem diferenciar maiúsculas) |
  | `atribuirAMim(id)` | `Promise<Demanda>` | Adiciona "Eu" como membro |
  | **Validação** | | |
  | `validarDemanda(dados, etiquetasDoQuadro?)`, `validarNomeQuadro(nome)`, `validarNomeLista(nome)`, `validarEtiqueta(nome, cor)` | `Partial<Record<campo, mensagem>>` | Objeto vazio = válido |
  | **Consultas das visões (puras, sobre uma lista já carregada)** | | |
  | `cartoesDaLista(cartoes, listaId)`, `agruparPorLista(cartoes, listas)` | — | Visão Quadro |
  | `agruparMinhasTarefas(cartoes, filtro?, hoje?)` | `MinhasTarefas` | Só cartões de "Eu": Atrasados, Hoje, Próximos 7 dias (amanhã até hoje + 7), Depois, Sem prazo e Concluídos; cada grupo por prazo |
  | `cartoesPorDia(cartoes)`, `contarSemPrazoEmAberto(cartoes)` | `Record<AAAA-MM-DD, Demanda[]>`, `number` | Visão Calendário (cartões sem prazo não entram no mapa; a contagem avisa quantos em aberto ficam de fora) |
  | `filtrarCartoes(cartoes, filtro)` | `Demanda[]` | Texto (título e descrição), etiqueta e membro |
  | `estaAtrasado(cartao, hoje?)` | `boolean` | Não concluído e prazo anterior a hoje |
  | `resumirCartoes(cartoes, hoje?)`, `listarMembros(cartoes)`, `ehMeu(cartao)`, `posicaoEntre(irmaos, indice)`, `hojeISO()`, `somarDias(iso, n)` | — | Auxiliares |
- **Regras de validação** (aplicadas depois de aparar os textos): quadro `nome` de 2 a 80; lista `nome` obrigatório até 80; etiqueta `nome` obrigatório até 30 e `cor` uma das 8; cartão `titulo` obrigatório até 200, `descricao` até 5000, `prazo` data real AAAA-MM-DD ou null, `responsaveis` até 20 (cada um até 80; vazios e repetidos são descartados), `checklist` até 100 itens (cada texto obrigatório, até 200), `etiquetas` só ids do próprio quadro, `procedimento_ref` só id de procedimento existente; comentário obrigatório até 2000 (máximo 500 por cartão). Os limites ficam em `LIMITES_DEMANDA`.
- **Posição:** número decimal. Inserir entre dois itens usa a média das posições; nas pontas, +/- 1024. Se as posições ficarem coladas (diferença menor que 0,000001), o serviço renumera os itens com passo 1024.
- **Fase atual: gravação no navegador.** Chaves versionadas `zamp.quadros.v1`, `zamp.listas.v1` e `zamp.demandas.v1` (o protótipo usava `po-quadros-demo` com `{q, l, c}`). No primeiro uso, ou se qualquer uma das três chaves estiver ausente ou corrompida, o serviço grava a carga inicial de `src/dados/demandas.json`: 1 quadro fictício, 4 listas e 10 cartões. Nos cartões iniciais o prazo vem em dias a partir de hoje (`prazo_em_dias`) e é convertido em data na carga, para sempre haver cartões atrasados, de hoje, futuros e sem prazo. Dados 100% fictícios. O acesso ao `localStorage` fica isolado em `src/servicos/armazenamento-local.ts`.
- **Proposta para o back-end (a confirmar na fase de back-end; só a implementação do serviço muda):**
  - Tabelas `quadros`, `listas` e `demandas` (`listas.quadro_id` e `demandas.quadro_id` → `quadros.id` com `ON DELETE CASCADE`; `demandas.lista_id` → `listas.id` com `ON DELETE CASCADE`). Etiquetas, checklist e comentários podem ser colunas JSON ou tabelas filhas.
  - Quadros: `GET /api/quadros` (não arquivados); `POST /api/quadros` (corpo `{ nome }`; cria com listas e etiquetas padrão, `201`); `PUT /api/quadros/{id}` (renomear); `PATCH /api/quadros/{id}/arquivar`; `DELETE /api/quadros/{id}` (`204`, em cascata); `POST /api/quadros/{id}/etiquetas` (corpo `{ nome, cor }`, `201`)
  - Listas: `GET /api/listas?quadro_id=`; `POST /api/listas` (corpo `{ quadro_id, nome }`, `201`); `PUT /api/listas/{id}` (renomear); `PATCH /api/listas/{id}/posicao` (corpo `{ indice }`); `PATCH /api/listas/{id}/arquivar`; `DELETE /api/listas/{id}` (`204`, em cascata)
  - Cartões: `GET /api/demandas?quadro_id=` (sem o filtro, devolve os de todos os quadros visíveis); `POST /api/demandas` (corpo `{ lista_id, titulo }`, `201`); `GET /api/demandas/{id}`; `PUT /api/demandas/{id}` (corpo `Partial<DadosDemanda>`); `PATCH /api/demandas/{id}/mover` (corpo `{ lista_id, indice? }`); `PATCH /api/demandas/{id}/arquivar`; `DELETE /api/demandas/{id}` (`204`)
  - Comentários: `POST /api/demandas/{id}/comentarios` (corpo `{ texto }`; o autor vem do usuário autenticado, `201`)
  - Erros: `400` com `{ "campos": { "<campo>": "<mensagem>" } }` se inválido; `404` se não existir
  - **Permissão (a confirmar no back-end):** leitura para usuários autenticados; criar e editar cartões, listas e comentários para perfis editores; excluir cartão e quadro só para administradores ou para quem criou (`criado_por`), como no protótipo; arquivar para perfis editores. Nesta fase não há controle de acesso (usuário fixo "Eu").
  - Com login, `criado_por`, o autor dos comentários e "Atribuir a mim" passam a usar o usuário autenticado; o back-end repete as regras de validação.
- **Referência:** `src/dados/demandas.json` (1 quadro, 4 listas, 10 cartões), protótipo (bloco Demandas, `criarQuadro`, `moverCartao`, `dmMinhas`, `dmCalendario`)

### Favoritos e Recentes da Biblioteca (`src/servicos/favoritos-servico.ts`)

- **Regra do protótipo** (`js/app.js`, linhas 172-180; `referencia/telas/biblioteca.js`, linhas 133-142): a lista é global do navegador (sem login nesta fase; com login passa a ser por usuário). Favoritar põe o id no início; desfavoritar remove. Abrir o detalhe de um procedimento registra "recente": vai para o início, sem duplicar, limite de 12. As abas Favoritos e Recentes apenas filtram o catálogo (ordem do catálogo), combinando com busca, filtros e paginação; as contagens das abas contam só ids que existem no catálogo e não dependem dos filtros.
- **Funções:**

  | Função | Retorno | Notas |
  |---|---|---|
  | `listarFavoritos()` | `string[]` | Ids, do mais recente para o mais antigo; dado inválido vira `[]` |
  | `ehFavorito(id)` | `boolean` | |
  | `alternarFavorito(id)` | `string[]` | Nova lista de favoritos |
  | `listarRecentes()` | `{ id, ts }[]` | Mais recente primeiro, no máximo 12 (`LIMITE_RECENTES`) |
  | `registrarRecente(id, agora?)` | `{ id, ts }[]` | Chamado ao abrir o Detalhe; ignora id vazio |

- **Fase atual: gravação no navegador.** Chaves versionadas `zamp.procedimentos.favoritos.v1` (`string[]`) e `zamp.procedimentos.recentes.v1` (`{ id, ts }[]`), via `armazenamento-local.ts`. O protótipo guardava tudo em `po-caderno-v2` (`{ fav, rec, done }`) e `rec` incluía `passo`; aqui `passo` não é gravado (o Detalhe não tem passo na URL).
- **Proposta para o back-end (a confirmar):**
  - `GET /api/procedimentos/favoritos` (ids do usuário autenticado); `PUT /api/procedimentos/{id}/favorito` e `DELETE /api/procedimentos/{id}/favorito` (`204`; idempotentes)
  - `GET /api/procedimentos/recentes` (até 12, mais recente primeiro, `{ id, ts }`); `POST /api/procedimentos/{id}/acesso` (`204`; o servidor aplica o limite de 12 e remove duplicados)
  - `404` se o procedimento não existir. Dados por usuário autenticado; nesta fase não há controle de acesso.

### Rascunho do Novo procedimento (`src/servicos/rascunho-procedimento-servico.ts`)

- **Regra do protótipo** (`procedimentos.referencia.js`, linhas 122-125, 179, 227-228 e 261): o rascunho é gravado 300 ms depois de qualquer alteração, só com o editor aberto; há um único rascunho por navegador; a leitura ignora rascunho sem nome e sem passo com título; o guardado é apagado ao descartar (na faixa ou no editor) e, quando existir o salvar (T4), ao salvar. Escolher modelo, "Começar novo" ou cópia não apaga o guardado: ele só é sobrescrito quando o novo rascunho tiver conteúdo.
- **Funções:**

  | Função | Retorno | Notas |
  |---|---|---|
  | `lerRascunhoGuardado()` | `{ rascunho, em } \| null` | `null` se vazio, corrompido, formato inesperado ou sem armazenamento; nunca lança. O `id` local dos passos é regenerado |
  | `guardarRascunho(rascunho, agora?)` | `boolean` | Sobrescreve; não grava rascunho vazio; `false` se o navegador recusar |
  | `limparRascunhoGuardado()` | `void` | Não lança se o armazenamento falhar |

- **Fase atual: gravação no navegador.** Chave `zamp.procedimentos.rascunho.v1` com `{ versao: 1, em: ISO 8601, rascunho: { nome, objetivo, sistema, categoria, pre_requisitos[], lacunas[], palavras_chave[], passos: [{ titulo, descricao, acao, valor, observacao, validacao }], origem: { tipo: 'branco' | 'modelo' | 'copia', nome? } } }`. As chaves do protótipo não são migradas.
- **Proposta para o back-end (a confirmar):** `GET /api/procedimentos/rascunho` (rascunho do usuário autenticado; `204` se não houver), `PUT /api/procedimentos/rascunho` (corpo = `rascunho`; o servidor registra `em`; `204`), `DELETE /api/procedimentos/rascunho` (`204`, idempotente). Com login, o rascunho passa a ser por usuário; decidir se haverá mais de um rascunho.


### Upload inteligente (serviço simulado) (`src/servicos/upload-inteligente-servico.ts`)

- **Regra do protótipo** (`js/app.js`, `gvExtrair` linhas 1288-1292 e fluxo 2087-2186): aceita `.docx`, `.pdf`, `.vtt`, `.srt` e `.txt` até 10 MB (10 milhões de bytes). Mensagens: "Formato não aceito. Envie Word (.docx), PDF, .vtt, .srt ou .txt." e "Arquivo grande demais (máximo 10 MB).". Depois de "Processar arquivo", a prévia "Revise o que a IA entendeu" oferece Aprovar e preencher o formulário, Refazer e Descartar. Os passos entram como Inferido ou Pendente, nunca Confirmado.
- **Fase atual: SIMULADO.** O front-end não lê o arquivo nem chama o back-end. Fora do escopo desta fase (ficam no back-end): Configuração do Groq, escolha de gravação e capítulo, prompt, limite de caracteres, contagem de falas e limites de plano.
- **Funções:**

  | Função | Retorno | Notas |
  |---|---|---|
  | `validarArquivoUpload({ name, size })` | `{ ok: true } | { ok: false, mensagem }` | Pura. Extensão sem diferenciar maiúsculas; formato é conferido antes do tamanho |
  | `analisarArquivoSimulado(arquivo, { signal?, atrasoMs? })` | `Promise<ProcedimentoAnalisado>` | Atraso padrão de 1,5 s e SEMPRE o mesmo exemplo fictício. Rejeita com `DOMException` `AbortError` se `signal` abortar (botão "Parar"); rejeita `Error` se o arquivo for inválido |

- **Formato do retorno (`ProcedimentoAnalisado`):** `{ nome, objetivo, sistema (id de sistemas.json ou 'outro'), categoria, pre_requisitos: string[], lacunas: string[], passos: [{ titulo, descricao, acao: 'abrir' | 'clicar' | 'selecionar' | 'preencher' | 'observar', valor: string | null, observacao: string | null, validacao: 'INFERIDO' | 'PENDENTE' }] }`. Ao aprovar, vira o rascunho do editor com `origem: { tipo: 'ia', nome: <arquivo> }` (passa a ser lida também do rascunho guardado).
- **Proposta para o back-end (a confirmar):** `POST /api/procedimentos/analise-arquivo` (`multipart/form-data`, campo `arquivo`; opcionalmente um campo com o trecho). `200` com o JSON acima; `400` formato não aceito ou arquivo vazio; `413` acima de 10 MB; `422` se a IA não encontrar um procedimento no texto; `429` limite de plano; `504` tempo esgotado. O cancelamento do "Parar" seria o fechamento da requisição pelo cliente. Decidir: processamento síncrono ou por tarefa (`202` e consulta), e retenção do arquivo (LGPD: não guardar o conteúdo depois da análise). Anonimização e provedor de IA são decisões do back-end e não aparecem na interface.

### Procedimentos do time (`src/servicos/procedimentos-time-servico.ts`)

- **Regra do protótipo** (`procedimentos.referencia.js`, `salvar` linhas 137-148, `salvarDemo`, `carregarDemo`, `linhaParaProc`): "Salvar rascunho" e "Enviar para revisão" aplicam as MESMAS 4 validações, nesta ordem: 1) nome vazio: "Dê um nome ao procedimento"; 2) sistema vazio: "Escolha o sistema"; 3) passos sem título: "Há passos sem título"; 4) nenhum passo: "Inclua pelo menos um passo". Sucesso: "Rascunho salvo" ou "Enviado para revisão", e a tela vai ao Detalhe (`/biblioteca/<id>`). Ao salvar, o rascunho guardado é apagado.
- **Funções:**

  | Função | Retorno | Notas |
  |---|---|---|
  | `validarRascunhoParaSalvar(rascunho)` | `{ primeiro, todos }` | Pura. `primeiro` = erro pela ordem acima; `todos` = todos os campos inválidos (`campo`: `nome`, `sistema`, `passo_titulo` com `passoId`, `passos`) |
  | `salvarProcedimentoDoTime(rascunho, status, agora?)` | `{ ok: true, linha }` ou `{ ok: false, motivo: 'validacao' \| 'armazenamento' }` | Valida, gera `id`, `codigo`, `versao`, datas e grava no início da lista. Nunca lança |
  | `listarProcedimentosDoTime()` | `LinhaProcedimentoTime[]` | Mais novo primeiro; dado ausente/corrompido vira `[]` |
  | `obterProcedimentoDoTimePorId(id)` | `LinhaProcedimentoTime \| undefined` | |
  | `excluirProcedimentoDoTime(id)` | `boolean` | `false` se o navegador recusar; id inexistente é `true` (uso futuro) |
  | `atualizarProcedimentoDoTime(id, rascunho, status, agora?)` | `{ ok: true, linha }` ou `{ ok: false, motivo: 'validacao' \| 'armazenamento' \| 'inexistente' }` | Edição (T5b): mesmas 4 validações; mantém `id`, `codigo`, `criado_em`, `origem` e a posição na lista; soma 1 em `versao`; atualiza `atualizado_em`; define `status` (`rascunho` ou `em_revisao`, conforme o botão). Nunca lança |
  | `linhaParaProcedimento(linha)` | `Procedimento` | Pura. Mapeia para o tipo do React (`name`, `system`, `steps[{ id: 'sN', title, body, action, value, note, validation, time }]`, `path: [nome do sistema, categoria ou 'Criado pela equipe']`, `sources: ['Criado pela equipe']`, `time: true`, `ia: true`, `status`, `codigo`) |

- **Formato da linha gravada** (snake_case): `{ id, codigo, nome, objetivo, sistema, categoria | null, pre_requisitos[], lacunas[], palavras_chave[], passos: [{ titulo, descricao, acao, valor | null, observacao | null, validacao, tempo | null }], status, origem: 'manual', criado_em, atualizado_em, versao }`.
- **Status:** `rascunho` ou `em_revisao`. Sem `publicado` e sem `revisado_em`; os campos `validado_*` dos passos não são gravados (dependem de revisor). Sem campos de vídeo (D4).
- **`id`:** `time-<base36 do timestamp em ms>` (sem dois-pontos, cabe na URL; se já existir, soma 1 ms). **`codigo`:** `DEMO-NNN` (3 dígitos), pela contagem do time + 1; nunca repete um número já usado, mesmo depois de excluir. **`versao`:** começa em 1 e soma 1 a cada salvamento da mesma linha (edição, T5b).
- **Fase atual: gravação no navegador.** Chave versionada `zamp.procedimentos.time.v1` (array de linhas), via `armazenamento-local.ts`. Se o navegador recusar a gravação, o serviço devolve `motivo: 'armazenamento'` e a tela mantém o rascunho e avisa. A chave `po-ia-demo` do protótipo não é migrada.
- **Proposta para o back-end (a confirmar):** `GET /api/procedimentos-time` (lista), `GET /api/procedimentos-time/{id}`, `POST /api/procedimentos-time` (corpo = linha sem `id`, `codigo`, `versao` e datas, que o servidor gera; `201` com a linha), `PUT /api/procedimentos-time/{id}` (soma 1 em `versao`), `DELETE /api/procedimentos-time/{id}` (`204`). Erros: `400` com `{ "campos": { "<campo>": "<mensagem>" } }`; `404` se não existir. O servidor repete as 4 validações.
- **Edição, status e exclusão (T5b):** rota `/cadastro?passo=editor&editar=<id>` (o dado vem do serviço, não da URL). "Salvar rascunho" grava `status: rascunho`; "Enviar para revisão" grava `status: em_revisao`; ambos criam nova versão do MESMO item. "Excluir" só existe com o status atual `rascunho`, com confirmação, e remove o item da Biblioteca (favoritos e recentes de ids removidos são ignorados pela lista). Sem "Publicar" e sem checagem de papel (D6). A edição não grava o rascunho automático.
- **Proposta para o back-end da edição (a confirmar):** `PUT /api/procedimentos-time/{id}` com a linha editável (`nome`, `objetivo`, `sistema`, `categoria`, `pre_requisitos`, `lacunas`, `palavras_chave`, `passos`, `status` em `rascunho` \| `em_revisao`); o servidor mantém `id`, `codigo`, `criado_em`, soma 1 em `versao`, define `atualizado_em` e responde `200` com a linha; `400` com `{ "campos": {...} }` nas validações; `404` se não existir. `DELETE /api/procedimentos-time/{id}` só para `status = rascunho` (`204`; `409` se o item estiver em revisão); `404` se não existir. Concorrência (duas pessoas editando): sugerir `If-Match` com `versao`, resposta `409` em conflito.
- **Fica para a fase com back-end e login:** `publicado`/`revisado_em` e a ação "Publicar", papéis (quem cria, revisa e publica), a regra de "Confirmado" (só um revisor marca) e o autor (`criado_por`).

---

---

## Telas com dados a definir

| Tela | Status | Notas |
|---|---|---|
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
