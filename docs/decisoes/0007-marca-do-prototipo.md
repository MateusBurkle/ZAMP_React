# 0007: Marca e layout principal iguais ao protótipo

- Data: 2026-12-02
- Status: aceita
- Fase: 1 (base do projeto)
- Substitui: [0003](0003-menu-sem-logo.md)

## Contexto

A decisão 0003 colocava só o texto "ZAMP" no menu, sem logotipo, com menu escuro e itens que não existem no protótipo. O protótipo (`index.html`, `js/app.js` linhas 306 e 307, `css/style.css`) é a referência visual e de conteúdo do projeto e mostra outra marca e outro layout.

## Decisão

- A marca do menu é a do protótipo: o símbolo do logotipo em SVG inline (o mesmo SVG em base64 de `js/app.js`, linha 306) mais o texto "Fidax" e o subtítulo "Caderno Técnico Operacional", em fundo claro.
- Itens do menu, nesta ordem: Início, Biblioteca, Demandas, Mapa, Implantações. No rodapé do menu: Buscar (abre a busca, também com Ctrl K, sem rota própria), Ajuda (`/ajuda`) e Tema (alterna claro e escuro, sem rota).
- O item ativo usa o gradiente `--rd-g` do protótipo. `/sistemas`, `/gravacoes`, `/dados` e `/cadastro` continuam existindo fora do menu e, como no protótipo, deixam a Biblioteca ativa.
- O cabeçalho superior mostra o breadcrumb "Fidax · Caderno Técnico Operacional", a pill de usuário "Demonstração" com "Dados só neste navegador" e o campo "Buscar em tudo" com o atalho Ctrl K.
- `/biblioteca/:id` usa o "modo foco" do protótipo: menu estreito e sem cabeçalho.
- Cores e tipografia vêm de `css/style.css`. O manual de identidade visual (`docs/identidade_visual/identidade_visual_faiston.pdf`) serve só como guia da paleta. Quando os dois divergem, vale `css/style.css` e a divergência fica registrada, sem ser resolvida aqui.

## Consequências

- O código está em `zamp-app/src/app/LayoutPrincipal.tsx`, `LayoutPrincipal.css` e `itens-menu.ts`, com os componentes `src/componentes/LogoFidax.tsx`, `Icone.tsx` e `BuscaGlobal.tsx`, e os tokens em `src/estilos/tokens.css`.
- O símbolo do logotipo fica inline, sem arquivo de imagem em `public/`.
- Os tokens deixam de seguir o manual em vários pontos (cor de texto, primária, fundo, gradiente do item ativo e tamanho do texto base de 14 px). Isso afeta a decisão [0004](0004-conversao-pt-para-px.md), que fixava o texto base em 16 px; a revisão da 0004 fica pendente. Revisão feita na decisão [0008](0008-tipografia-do-prototipo.md).
- A busca, nesta fase, só tem os grupos "Ir para" e "Ações" do protótipo. Os resultados de procedimentos, passos, sistemas, gravações e dados entram quando as telas forem migradas.
