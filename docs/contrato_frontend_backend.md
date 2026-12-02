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

---

## Telas com dados a definir

| Tela | Status | Notas |
|---|---|---|
| Demandas | ⏳ A definir | Precisa estrutura de dados |
| Mapa de lojas | ⏳ A definir | Precisa estrutura de lojas e coordenadas |
| Implantações | ⏳ A definir | Precisa estrutura de lojas em implantação |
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
