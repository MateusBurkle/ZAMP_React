# Revalidação visual 5.11 · V1–V5

**Veredito:** quatro itens fechados e um parcialmente corrigido. No tema escuro, Regras de prazo ainda diverge nas superfícies internas e as duas abas ativas ainda têm fundo mais escuro que o aprovado. A navegação e o retorno à Ficha passaram nos dois temas.

Uma passada no commit `bcc53aa`, com Chrome via Playwright em 1440 × 900 e escala 1×. Comparei as capturas atuais com os [PNGs aprovados](figma.md#pngs-aprovados) e os achados da [validação anterior](validacao.md). Usei seis lojas e checklists de teste em contexto isolado. Para Agenda e Regras, comparei o acesso pela Ficha, com data fixada em 08/12/2026 e dados preparados para exibir os cartões e o aviso de recálculo. A identidade das lojas, os números dos KPIs e as datas variam com os dados.

## Resultado por item

| Item | Situação | Evidência nos dois temas |
| --- | --- | --- |
| **V1 · Geometria de Lojas** | **Fechado** | Os filtros começam em y=304,98 px, ante ≈302 px do Figma. A lista começa em y=413,78 px, ante ≈412 px, e seu cartão termina em y=875,78 px, ante ≈872 px. As seis linhas cabem na captura de 900 px. O recuo horizontal aceito nesta rodada é x=324 px com 1044 px de largura no React. A referência mede aproximadamente x=292 px e 1108 px. |
| **V2 · Posição das abas** | **Fechado** | A barra começa em y=80 px e a aba mede 48 px de altura nas duas rotas. O PNG do Figma começa em torno de y=78–80 px. O recuo horizontal aceito é x=324 px com 1044 px de largura no React. O sublinhado e o estado ativo acompanharam a rota. |
| **V3 · Superfícies escuras** | **Parcial · divergência média** | O fundo de Lojas, Agenda e Regras de prazo aparece em `#090A1D` nas amostras de área livre. Os cartões principais de Lojas e Agenda passaram a `#1E2048` nos pontos internos amostrados, e o KPI ativo de Lojas a `#2F2D6B`, conforme o Figma. Em Regras de prazo, os cartões ainda aparecem em `#131531` na área interna, contra `#1E2048`. O bloco informativo aparece em `#081132`, contra `#1D2F55`, e o aviso de recálculo em `#272227` na amostra do fundo, contra `#3D3217`. A aba ativa de Agenda e a de Regras exibem `#161533` em áreas sem texto, contra `#2F2D6B` nos PNGs. As áreas equivalentes foram amostradas dentro de cada elemento, considerando o deslocamento entre layouts. |
| **V4 · Cores dos KPIs** | **Fechado** | Ativa aparece em verde e Pausada em âmbar. As cores computadas são `#137553` e `#9A5D00` no claro e `oklch(0.75 0.11 155)` e `oklch(0.8 0.11 80)` no escuro. As caixas dos ícones medem 36 × 36 px. |
| **V5 · Link duplicado** | **Fechado** | Há um único link **Regras de prazo** na Agenda. Conferi o acesso direto pelo menu e o acesso pela Ficha nos dois temas. O link fica na barra de abas. |

Para fechar V3, alinhar os fundos de Regras de prazo no tema escuro, incluindo cartões e blocos informativo e de recálculo, e ajustar o fundo selecionado das abas. Pontos de origem no commit validado em `zamp-app/src/telas/regras-prazo/regras-prazo.css:130`, `:163`, `:223` e `:650`, e `zamp-app/src/app/LayoutPrincipal.css:481`.

## Navegação conferida

- Pelo menu, **Agenda** abriu `/agenda-fornecedores`. A aba **Regras de prazo** abriu `/regras-prazo` e manteve Agenda ativa no menu. O estado inicial sem cadastro de regras carregou nos dois temas.
- Pela Ficha `/lojas/loja-004`, a troca de **Agenda** para **Regras de prazo** e de volta preservou o link **Voltar para a ficha da loja**, com a mesma loja como destino. Ao acioná-lo, a Ficha foi aberta e Lojas voltou a ser o item ativo.
- A lista de Lojas foi capturada com seis lojas, com busca sem resultado e com o cadastro vazio. Nenhum erro de página ocorreu durante a passada.

## Capturas do React

| Estado | Claro | Escuro |
| --- | --- | --- |
| Lojas · lista | [PNG](png-validacao-2/lojas-lista-claro.png) | [PNG](png-validacao-2/lojas-lista-escuro.png) |
| Lojas · busca sem resultado | [PNG](png-validacao-2/lojas-busca-sem-resultado-claro.png) | [PNG](png-validacao-2/lojas-busca-sem-resultado-escuro.png) |
| Lojas · cadastro vazio | [PNG](png-validacao-2/lojas-vazio-claro.png) | [PNG](png-validacao-2/lojas-vazio-escuro.png) |
| Agenda · contexto de loja | [PNG](png-validacao-2/agenda-aba-agenda-contexto-claro.png) | [PNG](png-validacao-2/agenda-aba-agenda-contexto-escuro.png) |
| Regras de prazo · contexto de loja | [PNG](png-validacao-2/agenda-aba-regras-de-prazo-contexto-claro.png) | [PNG](png-validacao-2/agenda-aba-regras-de-prazo-contexto-escuro.png) |

As dimensões do React vêm das caixas de layout. As medidas do Figma e as cores comparadas vêm dos PNGs em escala 1×.
