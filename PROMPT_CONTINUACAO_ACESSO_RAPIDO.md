# 🔗 Prompt de Continuação: Linkagem dos Itens do Acesso Rápido

## Contexto

A tela **Início** foi concluída (2026-12-04) com UI, buscador, KPIs, grid Bento e seção "Acesso Rápido" estruturada.

**Próximo passo:** Adicionar funcionalidade de navegação aos 5 itens do Acesso Rápido:
1. Novo procedimento → `/biblioteca?novo=1`
2. Demandas → `/demandas`
3. Gravações → `/gravacoes`
4. Mapa de lojas → `/mapa`
5. Sistemas → `/sistemas`

## Estratégia: Reutilizar Protótipo como Template

**Sempre que for implementar uma tela, siga este processo:**

1. **Consulte o protótipo em `telas_zamp/`** para a tela desejada
2. **Use HTML/CSS do protótipo como template** base
3. **Converta o HTML em React JSX** (mantendo estrutura 100% idêntica)
4. **Copie o CSS do protótipo integralmente** para garantir estilos corretos
5. **Teste visualmente** com `npm run dev` antes de aceitar
6. **Use Visual Validator** se houver desalinhamentos

Essa abordagem garante 100% de conformidade com o protótipo e evita iterações infinitas.

## Arquivos de Referência para Próximas Telas

### Tela Sistemas (`/sistemas`)
- Protótipo: `telas_zamp/05-sistemas/sistemas.html` + `sistemas.css`
- Referência React: `referencia/telas/sistemas.js`
- Dados: `dados/sistemas.json` (10 sistemas)
- Complexidade: 🟢 Baixa

### Tela Demandas (`/demandas`)
- Protótipo: `telas_zamp/[?]/demandas.html` + CSS
- Referência React: `referencia/telas/demandas.js`
- Dados: A definir (estrutura similar a implantações)
- Complexidade: 🟡 Média

### Tela Gravações (`/gravacoes`)
- Protótipo: `telas_zamp/[?]/gravacoes.html` + CSS
- Referência React: `referencia/telas/gravacoes.js`
- Dados: `dados/gravacoes.json`, segmentos, eventos
- Complexidade: 🔴 Alta (player + timeline)

### Tela Mapa Visual (`/mapa-visual`)
- Protótipo: `telas_zamp/[?]/mapa-visual.html` + CSS
- Referência React: `referencia/telas/mapa-visual.js`
- Dados: `dados/gravacoes.json`, segmentos, eventos
- Bloqueador: Decisão sobre library de timeline
- Complexidade: 🔴 Alta

## Próximos Passos (Ordem Sugerida)

1. ✅ Linkagem de Acesso Rápido na tela Início (1-2h, apenas adicionar rotas)
2. ✅ Implementar **Sistemas** (2-3h, tabela simples, dados prontos)
3. ⏳ Implementar **Demandas** (3-4h, similar a Implantações)
4. ⏳ Implementar **Gravações** (5-6h, requer player de vídeo)
5. ⏳ **Mapa visual** aguarda aprovação de library

## Commits Esperados

Após cada tela concluída, commit com:
```
feat: implementa tela <TELA> usando protótipo como template

- Estrutura HTML/React 100% conforme telas_zamp/
- CSS copiado integralmente do protótipo
- Dados carregados de src/servicos/
- Validação visual com npm run dev
- Testes: X passed, Y skipped

Co-Authored-By: Claude <agente>
```

## Arquivos a Atualizar Após Cada Tela

- `PLANO_IMPLEMENTACAO.md` - atualizar status e % completo
- `docs/contrato_frontend_backend.md` - se houver novas APIs
- `src/tipos/` - se houver novos tipos de dados
- `src/servicos/` - se houver novos serviços

---

**Mantido por:** `mateus.burkle@faiston.com`  
**Data:** 2026-12-04
