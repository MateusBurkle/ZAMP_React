# 0008: Tipografia igual à do protótipo (texto base de 14 px e Geist Mono no kbd)

- Data: 2026-12-02
- Status: aceita
- Fase: 1 (base do projeto)
- Substitui: [0004](0004-conversao-pt-para-px.md)

## Contexto

A decisão 0004 convertia os tamanhos do manual de identidade visual de pt para px (1 pt = 1 px) e fixava o texto base em 16 px. A decisão [0007](0007-marca-do-prototipo.md) fez de `css/style.css` a referência de cores e tipografia, e o protótipo usa texto base de 14 px com altura de linha de 22 px (`--text-base: .875rem` e `--text-base--line-height: 1.375rem`, aplicados ao `body`). As duas decisões ficaram em conflito, e a 0007 deixou a revisão da 0004 pendente.

O protótipo também usa a fonte Geist Mono (`--m3: "Geist Mono"`) nas teclas (`kbd{font:500 11px var(--m3)}`), como o atalho "Ctrl K" do cabeçalho. A decisão [0006](0006-fontes-via-fontsource.md) só previa Roboto e Roboto Slab, as famílias do manual.

## Decisão

- O texto base e a escala tipográfica seguem `css/style.css`, não a conversão do manual: texto base de 14 px (`0.875rem`) com altura de linha de 22 px (`1.375rem`), nos tokens `--tamanho-texto` e `--altura-linha-texto` de `zamp-app/src/estilos/tokens.css`.
- O protótipo não tem escala global de títulos (`h1` a `h6` herdam o tamanho); cada componente define o seu. Os tokens `--tamanho-titulo` (26 px) e `--tamanho-subtitulo` (20 px) continuam como padrão de `h1` e `h2`, e cada tela migrada usa o tamanho da classe correspondente em `css/style.css`, criado como token quando for reaproveitado.
- O `kbd` usa Geist Mono peso 500, do pacote npm `@fontsource/geist-mono` (licença OFL-1.1), sem CDN. Só o subconjunto latino e o peso 500, o único usado pelos elementos já migrados, são importados em `zamp-app/src/estilos/fontes.ts`. O token é `--fonte-mono`.
- Geist Mono é uma exceção à regra da 0006 de usar só as famílias do manual. Ela vale apenas para teclas e textos monoespaçados que o protótipo já marca com `--m3`.

## Consequências

- A 0004 fica substituída. A proporção 26 : 20 : 16 do manual deixa de ser regra para a interface.
- O texto da aplicação fica com o mesmo tamanho e a mesma altura de linha do protótipo, o que permite a comparação lado a lado.
- Um peso novo de Geist Mono (o protótipo também usa 600 em algumas telas) exige um import novo em `fontes.ts` quando a tela for migrada.
- O subconjunto latino cobre as teclas usadas hoje, inclusive as setas (↑ ↓) da busca, conferido no navegador. Caracteres fora dele caem na fonte monoespaçada do sistema.
