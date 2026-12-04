# Prompt de Continuação: Próximas Telas após o Acesso Rápido

## Contexto

Estado em 04/12/2026, branch `feature/fase-3-inicio`:

- **Início**: concluído e validado pelo usuário (UI, buscador, KPIs, grid Bento e seção "Acesso Rápido").
- **Acesso Rápido**: ligado às rotas (Novo procedimento `/biblioteca?novo=1`, Demandas `/demandas`, Gravações `/gravacoes`, Mapa de lojas `/mapa`, Sistemas `/sistemas`).
- **Sistemas**: concluído e validado pelo usuário.

Ordem decidida pelo usuário (04/12/2026):

1. **Demandas** e **Guia de uso** (subfase 2.4), desenvolvidas juntas.
2. **Gravações** e **Dados e papéis** (subfase 2.5).
3. **Mapa visual**: bloqueado até a decisão da biblioteca de timeline.

## Estratégia: Protótipo como Template

Ao implementar uma tela:

1. Consulte o protótipo em `telas_zamp/` para a tela desejada (HTML + CSS + `*.referencia.js`).
2. Use o HTML do protótipo como template e converta para JSX, mantendo a estrutura.
3. Use o CSS do protótipo integralmente como base, mas reaproveite as classes já existentes em `css/style.css`/`global.css` e os componentes React já criados (nas telas Início e Sistemas), em vez de duplicar estilos.
4. Quando o protótipo divergir do `PLANO_IMPLEMENTACAO.md`, o protótipo vale.
5. Valide visualmente com `npm run dev` antes de aceitar.
6. Acesse dados somente por `src/servicos/`.
7. Rode lint, build e testes antes de entregar.

## Arquivos de Referência

Compartilhados: `telas_zamp/00-compartilhado/` (`compartilhado.css`, `icones.css`, `compartilhado.referencia.js`, `dados.referencia.js`, `busca.html`, `tutorial.html`).

### Sistemas (`/sistemas`) - concluído
- Protótipo: `telas_zamp/05-sistemas/` (`cartoes.html`, `detalhe.html`, `formulario.html`, `editor-fluxograma.html`, `sistemas.css`, `sistemas.referencia.js`)
- Referência: `referencia/telas/sistemas.js`
- Dados: `dados/sistemas.json`

### Mapa de lojas (`/mapa`) - concluído
- Protótipo: `telas_zamp/09-mapa/` (`mapa.html`, `formulario-loja.html`, `mapa.css`, `mapa.referencia.js`)
- Referência: `referencia/telas/mapa.js`

### Demandas (`/demandas`) - próxima (2.4)
- Protótipo: `telas_zamp/08-demandas/` (`quadro.html`, `quadro-vazio.html`, `cartao-aberto.html`, `calendario.html`, `minhas-tarefas.html`, `demandas.css`, `demandas.referencia.js`)
- Referência: `referencia/telas/demandas.js`
- Dados: não há JSON de demandas em `dados/`; definir com o orquestrador antes de criar qualquer dado.
- Complexidade: média

### Guia de uso (`/guia`) - próxima (2.4, junto com Demandas)
- Protótipo: `telas_zamp/13-guia-de-uso/` (`guia.html`, `guia-de-uso.css`, `guia-de-uso.referencia.js`)
- Referência: `referencia/telas/guia.js`
- Complexidade: baixa

### Gravações (`/gravacoes`) - depois (2.5)
- Protótipo: `telas_zamp/06-gravacoes/` (`lista.html`, `detalhe.html`, `formulario.html`, `gravacoes.css`, `gravacoes.referencia.js`)
- Referência: `referencia/telas/gravacoes.js`
- Dados: `dados/gravacoes.json`, `dados/gravacao_segmentos.json`, `dados/gravacao_eventos.json`, `dados/gravacao_partes.json`
- Complexidade: alta (player + timeline)

### Dados e papéis - depois (2.5)
- Protótipo: `telas_zamp/07-dados/` (`dados.html`, `dados.css`, `dados.referencia.js`)
- Referência: `referencia/telas/dados.js`
- Dados: `dados/dados_campos.json`, `dados/papeis.json`

### Mapa visual / Linha do tempo (`/mapa-visual`) - bloqueado
- Protótipo: nenhum identificado em `telas_zamp/` (a confirmar com o usuário). A pasta `09-mapa/` é do Mapa de lojas, não deste.
- Referência: `referencia/telas/mapa-visual.js` não existe em `referencia/telas/`; as funções ainda precisam ser localizadas.
- Dados: `dados/gravacoes.json`, `dados/gravacao_segmentos.json`, `dados/gravacao_eventos.json`, `dados/gravacao_partes.json`
- Bloqueador: decisão sobre a biblioteca de timeline (Chart.js, Plotly, React Timeline, SVG próprio etc.).
- Complexidade: alta

### Outras pastas existentes
- `telas_zamp/11-pendencias/` e `telas_zamp/12-cobertura/` (fora da ordem atual).

## Próximos Passos

1. [x] Acesso Rápido ligado na tela Início
2. [x] Sistemas
3. [ ] Demandas + Guia de uso (subfase 2.4, juntas) - próximo
4. [ ] Gravações e Dados e papéis (subfase 2.5)
5. [ ] Mapa visual - bloqueado até decisão da biblioteca de timeline

## Commits

O usuário faz os commits; o agente não commita sem ordem do orquestrador. Padrão atual: mensagens curtas em português, no formato `tipo: descrição`, por exemplo:

```
feat: implementa tela de Demandas a partir do protótipo
docs: atualiza prompt de continuação com o estado atual
```

Quando o commit for feito pelo agente por ordem expressa, incluir as linhas de atribuição indicadas na sessão.

## Arquivos a Atualizar Após Cada Tela

- `PLANO_IMPLEMENTACAO.md`: atualizar status e % completo
- `docs/contrato_frontend_backend.md`: se houver novas APIs
- `src/tipos/`: se houver novos tipos de dados
- `src/servicos/`: se houver novos serviços

---

**Mantido por:** `mateus.burkle@faiston.com`
**Data:** 04/12/2026
