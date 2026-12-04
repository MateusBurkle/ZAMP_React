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
