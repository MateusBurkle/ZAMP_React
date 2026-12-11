# Validação visual 5.12 · Acesso rápido no Início

**Veredito** — Os sete atalhos e seus estados interativos passaram nos dois temas. A comparação encontrou duas divergências visuais de baixa gravidade, nas superfícies do tema escuro e na altura do cartão e dos atalhos.

Uma passada no commit `3dfc264`, com Chrome via Playwright em 1440 × 900 e escala 1×. Comparei os quatro [PNGs aprovados](figma.md#pngs-aprovados), incluindo os recortes de hover e foco. Usei a base de demonstração em contextos isolados e fixei a data em 08/12/2026 para a comparação de Hoje e amanhã.

## Divergências

| ID | Gravidade | Evidência | Correção sugerida |
| --- | --- | --- | --- |
| V1 · Superfícies escuras | Baixa | No recorte aprovado, o fundo do cartão é `#1E2048` e o dos atalhos é `#262A58`, amostrados respectivamente em (55, 95) e (74, 124). No recorte do React, a área do cartão em (305, 112) é `#131531` e o atalho em (335, 96) é `#20223C`. A translucidez também varia a cor dentro de um mesmo cartão conforme a posição sobre o fundo. O claro usa branco no cartão e apresenta diferença de um nível no canal azul em parte equivalente do atalho (`#F0F1F8` versus `#F0F1F9`). Ver [Figma escuro](png/acesso-rapido-escuro.png) e [React escuro](png-validacao/acesso-rapido-escuro.png). | Alinhar as superfícies escuras somente no cartão de Acesso rápido e nos seus atalhos em `zamp-app/src/telas/inicio/inicio.css`, junto às regras de `.rd-quick`. Os tokens compartilhados são translúcidos em `zamp-app/src/estilos/tokens.css:99` e `:101`. |
| V2 · Altura do cartão | Baixa | Em ambos os temas, o cartão mede 178 px e cada atalho mede 90 px de altura no React. O recorte aprovado mede aproximadamente 170 px e 84 px, respectivamente. A primeira linha de atalhos inicia 69 px abaixo do topo do cartão no React e aproximadamente 68 px no PNG. O React usa colunas de 132,84–132,86 px e espaçamento de 12 px dentro da área útil. O Figma tem colunas de aproximadamente 178 px no frame sem menu lateral. As duas composições têm uma única linha e usam todo o espaço do cartão. Ver [Figma claro](png/acesso-rapido-claro.png) e [React claro](png-validacao/acesso-rapido-claro.png). | Alinhar altura e respiro vertical no escopo de `.rd-home .rd-quick a` em `zamp-app/src/telas/inicio/inicio.css:93`, com o menu lateral existente como limite da largura disponível. |

## Itens conferidos

- **Ordem, nomes acessíveis e rotas.** Os sete links foram acionados e chegaram ao destino previsto nos dois temas. A sequência é Novo procedimento (`/cadastro`), Lojas (`/lojas`), Agenda (`/agenda-fornecedores`), Mapa de lojas (`/mapa`), Implantações (`/implantacoes`), Importar lojas (`/importar`) e Biblioteca (`/biblioteca`). Os nomes acessíveis coincidem com os rótulos e nenhum atalho contém contadores. Relatório continua disponível no menu lateral.
- **Ícones e layout.** Os sete conceitos correspondem à modelagem. Cada SVG mede 20 × 20 px com traço de 1,8 px. A caixa do ícone do cabeçalho mede 36 × 36 px. Os sete rótulos cabem em uma linha e a largura útil da grade é 1002 px, com largura de rolagem também de 1002 px. Novo procedimento, o rótulo mais longo, ocupa 118,44 px, sem corte.
- **Hover e foco.** Lojas sobe 2 px e recebe borda primária no hover. Pressionar Tab a partir de Lojas leva o foco a Agenda, com contorno visível de 2 px e afastamento de 2 px. As duas amostras aparecem sem sobreposição ou corte.
- **Contraste amostrado.** O rótulo normal ficou em 15,81:1 no claro e em pelo menos 13,91:1 no escuro, considerando o fundo mais claro amostrado nos atalhos. A cor aplicada ao rótulo no hover ficou em 5,38:1 e pelo menos 4,69:1, respectivamente. Para o contorno de foco contra o fundo amostrado do cartão, os resultados foram 6,06:1 e 5,49:1.
- **Contexto do Início.** Visão Executiva, busca, indicadores, Hoje e amanhã, Próximas inaugurações, Cobertura por sistema, Status dos passos, Demandas por lista, Vistos recentemente e Próximos prazos aparecem na ordem esperada. A diferença nos valores exibidos vem dos dados da demonstração. No código do componente Início, o diff da implementação ficou restrito aos links de Acesso rápido. Nenhum erro de página foi registrado.

## Capturas do React

| Estado | Claro | Escuro |
| --- | --- | --- |
| Início inteiro, captura de rolagem | [PNG](png-validacao/inicio-completo-claro.png) | [PNG](png-validacao/inicio-completo-escuro.png) |
| Acesso rápido, recorte do cartão | [PNG](png-validacao/acesso-rapido-claro.png) | [PNG](png-validacao/acesso-rapido-escuro.png) |
| Hover em Lojas | [PNG](png-validacao/hover-lojas-claro.png) | [PNG](png-validacao/hover-lojas-escuro.png) |
| Foco em Agenda | [PNG](png-validacao/foco-agenda-claro.png) | [PNG](png-validacao/foco-agenda-escuro.png) |
| Acesso rápido no viewport de 1440 × 900 | [PNG](png-validacao/viewport-acesso-rapido-claro.png) | [PNG](png-validacao/viewport-acesso-rapido-escuro.png) |

Os dois PNGs de Início inteiro têm 1440 × 2964 px e incluem a rolagem. As referências de Início têm 1440 × 2705 px e são frames de contexto sem a barra superior nem o menu lateral do React. Os recortes do cartão isolam a comparação do escopo alterado.
