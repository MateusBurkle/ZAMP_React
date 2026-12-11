# Validação visual 5.11 · Lojas, Agenda e menu lateral

**Veredito** — Fluxos conferidos nos dois temas. A comparação visual encontrou divergências de geometria, superfícies no tema escuro, cores dos KPIs e uma ação redundante. Nenhum bloqueio de navegação ou perda de conteúdo nos estados testados.

Validação única no commit `101ae2e`, com Chrome via Playwright, viewport 1440 × 900 e escala 1×. Examinei os 12 PNGs aprovados de [figma.md](figma.md) e as 22 capturas do React. Usei dados fictícios em contextos isolados do navegador. Na Agenda, fixei a data em 08/12/2026 para a comparação. As lojas são ordenadas por nome no React, e textos, contagens e prazos da Agenda e das Regras variam conforme os dados; essas diferenças de conteúdo foram consideradas na comparação. As capturas com contexto de loja são as mais próximas dos frames aprovados da Agenda.

## Divergências

| ID | Gravidade | Evidência | Correção sugerida |
| --- | --- | --- | --- |
| V1 | Média | Nos dois temas, o conteúdo de Lojas começa em x=324 e tem 1044 px de largura. No Figma, começa em x≈292 e tem ≈1108 px. Na lista cheia, a primeira linha de filtros começa em y≈331 no React e y≈302 no Figma. O cartão da lista começa em y≈440 contra y≈412. Com seis linhas, o cartão termina em y≈902 no React, rente ao fim da primeira dobra, contra y≈872 no Figma. Conferir [React](png-validacao/lojas-lista-claro.png) e [Figma](png/lojas-lista-claro.png). | Ajustar os recuos laterais e a origem vertical da área de Lojas em `zamp-app/src/app/LayoutPrincipal.css:253` e `zamp-app/src/telas/lojas/lojas.css:6`. O ajuste pode ser local à área de conteúdo. |
| V2 | Média | A barra das abas começa em x=324, y=106 no React, comparada a x≈292, y≈80 nas duas referências. A aba ativa tem 48 px de altura e o sublinhado está presente. O deslocamento acompanha o conteúdo abaixo e deixa menos linhas da Agenda na primeira dobra. Conferir [React](png-validacao/agenda-aba-agenda-contexto-claro.png) e [Figma](png/agenda-aba-agenda-claro.png). | Alinhar a origem da barra e do corpo da área Agenda aos frames em `zamp-app/src/app/LayoutPrincipal.css:253` e `:439`, preservando a barra superior existente. |
| V3 | Média | Em Lojas no escuro, o fundo aprovado é uniforme `#090A1D` e o cartão da lista usa `#1E2048`. No React, o fundo ganha halos e o cartão varia por translucidez. Na captura, o cartão tem `#131531` em (350,450) e `#1A1639` em (350,780). O KPI selecionado em (350,232) está em `#1D1D42`, contra `#2F2D6B` na referência. Conferir [React](png-validacao/lojas-lista-escuro.png) e [Figma](png/lojas-lista-escuro.png). A mesma característica de fundo do shell aparece nas capturas da Agenda. | Aplicar superfícies da modelagem no escopo da 5.11. Conferir o token translúcido e o fundo global em `zamp-app/src/estilos/tokens.css:99` e `:113`, e os usos em `zamp-app/src/telas/lojas/lojas.css:76` e `:150`. |
| V4 | Baixa | Os ícones de **Ativa** e **Pausada** aparecem roxos no React, nos dois temas. No Figma, Ativa é verde e Pausada é âmbar. As contagens e os filtros estão corretos. Conferir [React](png-validacao/lojas-lista-claro.png) e [Figma](png/lojas-lista-claro.png). | Em `zamp-app/src/telas/lojas/lojas.css:59`, restringir a atribuição roxa de `--tom` ao ícone que precisa desse tom, preservando os tons passados por `zamp-app/src/telas/lojas/KpisLojas.tsx:49`. |
| V5 | Baixa | A aba **Regras de prazo** funciona e mantém contexto, mas o cabeçalho da Agenda continua exibindo outro link **Regras de prazo**, ao lado de **Novo agendamento**, inclusive no acesso direto. Nos PNGs aprovados essa navegação aparece uma única vez, na aba. Conferir [React](png-validacao/agenda-aba-agenda-contexto-claro.png) e [Figma](png/agenda-aba-agenda-claro.png). | Remover o atalho duplicado do cabeçalho quando as abas estiverem presentes. Origem em `zamp-app/src/telas/agenda-fornecedores/CabecalhoAgenda.tsx:52`. |

## Comportamentos conferidos

- **Menu lateral** — Ordem dos oito itens, Ajuda no rodapé, Lojas e Agenda com ícones coerentes com os frames, fundo ativo em gradiente, hover e foco por teclado. O foco medido tem contorno de 2 px e afastamento de 2 px em ambos os temas. Lojas permaneceu ativa na Ficha, no Checklist e na Entrega. Agenda permaneceu ativa nas duas rotas. Importar planilha está no Mapa e aponta para `/importar`. HORSE não aparece no menu.
- **Agenda** — Entrei pelo menu e pela Ficha. Na navegação pelas abas, confirmei endereço e `aria-current`, e que o contexto permite voltar para a mesma Ficha. Regras com dados e o estado inicial sem regras foram observados nos dois temas.
- **Lojas** — O campo retornou a loja correta por ID, número com zeros à esquerda, nome e chamado. Os KPIs mantiveram os totais durante a busca e sincronizaram com Situação. O filtro de Estado combinou com Situação e permaneceu ao clicar em Todas as lojas. Limpar filtros restaurou a lista. O cadastro vazio exibiu os cinco contadores zerados e Abrir Mapa abriu `/mapa`.
- **Tabela** — ID e Inauguração mediram Roboto Regular 400, 12 px, entrelinha de 16 px e espaçamento padrão equivalente a 0 px. A caixa do ícone da lista mediu 36 × 36 px. O progresso excluiu os itens não necessários e distinguiu 0 de N de Não iniciado. A largura interna da tabela foi de 1010 px, com `clientWidth = scrollWidth`. Um UUID realista de 36 caracteres quebrou em seis linhas, apareceu integralmente, foi encontrado pela busca e entrou completo na rota da Ficha. As ações permaneceram visíveis.
- **Contraste amostrado** — Nos dois temas, textos de ID, situação, Não iniciado e ação Ficha ficaram acima de 4,5:1 na amostra do cartão. O menor valor amostrado foi aproximadamente 4,65:1, na ação Ficha no escuro. O cálculo usou estilos computados e a cor de fundo amostrada da captura.

## Capturas do React

| Estado | Claro | Escuro |
| --- | --- | --- |
| Lojas · lista | [PNG](png-validacao/lojas-lista-claro.png) | [PNG](png-validacao/lojas-lista-escuro.png) |
| Lojas · busca sem resultado | [PNG](png-validacao/lojas-busca-sem-resultado-claro.png) | [PNG](png-validacao/lojas-busca-sem-resultado-escuro.png) |
| Lojas · cadastro vazio | [PNG](png-validacao/lojas-vazio-claro.png) | [PNG](png-validacao/lojas-vazio-escuro.png) |
| Agenda · acesso direto | [PNG](png-validacao/agenda-aba-agenda-claro.png) | [PNG](png-validacao/agenda-aba-agenda-escuro.png) |
| Regras de prazo · acesso direto, sem cadastro | [PNG](png-validacao/agenda-aba-regras-de-prazo-claro.png) | [PNG](png-validacao/agenda-aba-regras-de-prazo-escuro.png) |
| Agenda · contexto de loja | [PNG](png-validacao/agenda-aba-agenda-contexto-claro.png) | [PNG](png-validacao/agenda-aba-agenda-contexto-escuro.png) |
| Regras de prazo · contexto de loja | [PNG](png-validacao/agenda-aba-regras-de-prazo-contexto-claro.png) | [PNG](png-validacao/agenda-aba-regras-de-prazo-contexto-escuro.png) |
| Menu · Agenda em hover | [PNG](png-validacao/menu-agenda-hover-claro.png) | [PNG](png-validacao/menu-agenda-hover-escuro.png) |
| Menu · Agenda em foco | [PNG](png-validacao/menu-agenda-foco-claro.png) | [PNG](png-validacao/menu-agenda-foco-escuro.png) |
| Menu · Lojas em hover | [PNG](png-validacao/menu-lojas-hover-claro.png) | [PNG](png-validacao/menu-lojas-hover-escuro.png) |
| Menu · Lojas em foco | [PNG](png-validacao/menu-lojas-foco-claro.png) | [PNG](png-validacao/menu-lojas-foco-escuro.png) |

As posições do React vieram das caixas de layout no navegador. As do Figma são aproximações medidas nos PNGs a 1×. As referências de estados do menu mostram uma prancha com amostras simultâneas. No React, os estados reais foram capturados separadamente durante a navegação. O `git pull` local encontrou bloqueio de escrita em `.git/FETCH_HEAD`; a validação usou o commit de implementação já disponível no workspace.
