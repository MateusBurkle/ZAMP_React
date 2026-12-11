# 5.3f · Início (HORSE)

Revisão final aprovada e exportada em desktop de 1440 px, nos temas claro e escuro. Use as cópias da seção **Revisão do ícone e do menu lateral HORSE** e os PNGs finais para implementação. [Página 5.3f no Figma](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=371-2)

| Entrega | Claro | Escuro |
| --- | --- | --- |
| Início completo · 1440 × 2705 | [371:3](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=371-3) | [371:972](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=371-972) |
| Cartão Hoje e amanhã · recorte 1440 × 991 | [371:672](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=371-672) | [371:1641](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=371-1641) |
| Filtro HORSE selecionado e com foco · recorte 1440 × 464 | [377:46](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=377-46) | [377:357](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=377-357) |
| Linha HORSE no contexto da tela | [371:653](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=371-653) | [371:1622](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=371-1622) |

## Linha HORSE vence em breve

- Em **Hoje e amanhã**, a linha mantém o padrão visual dos prazos. Caixa de ícone de relógio de 36 px, tipo **HORSE**, nome e número da loja, detalhe do envio, selo **Vence em breve** e ação **Abrir HORSE** para `/lojas/:id/horse`. Nome acessível sugerido: **Abrir HORSE: Loja Vila das Palmeiras, prazo de envio**.
- O exemplo fictício mostra **Loja Vila das Palmeiras · BK 0421** em **Amanhã**. Com inauguração em 22/12/2026 e a regra vigente D-9, o prazo de envio é 09/12/2026. A data vem da regra e-Deploy da loja, incluindo eventual ajuste local ou global. D-9 é o padrão inicial.
- No modo padrão do cartão, entram os prazos que caem na data de Hoje ou de Amanhã e pertencem a HORSEs ainda não enviadas de Burger King e Subway. Starbucks segue a Netlogic. O exemplo mantém **Em atraso** como no cartão existente e não traz para o Início o recorte mais amplo de alertas do Painel HORSE.
- A linha entra em **Todos** e **Prazos** e tem o filtro próprio **HORSE**, entre Prazos e Em atraso. Na amostra, **Todos** mostra 13, **Prazos** mostra 5 e **HORSE** mostra 1. A coluna **Amanhã** tem 4 itens em Todos. A ordem, o limite de itens e os demais modos do cartão seguem o padrão existente. A modelagem mostra o modo **Hoje e amanhã**.

## Filtro HORSE

- Na versão inicial, o filtro usava um ícone de envio de 18 px e a linha usava o relógio de prazo. A revisão final aplica o ícone HORSE aos dois. A contagem mostra os avisos HORSE dentro de Hoje e Amanhã. A contagem representa um subconjunto de **Prazos**. Ela não soma um item extra em **Todos**.
- Quando **HORSE** está selecionado, o cartão mostra só esses avisos. A seção **Em atraso** sai da área de resultados e os filtros permanecem disponíveis. No exemplo, **Hoje** mostra “Nada previsto para hoje” e **Amanhã** mostra só a HORSE da Loja Vila das Palmeiras.
- A seleção segue o contorno interno de 2 px e `aria-pressed` dos filtros atuais. O exemplo mostra foco por teclado com contorno externo de 2 px e afastamento de 2 px. Acionar o filtro selecionado volta para **Todos**, como os demais.

## Temas e referências

- **Claro** e **Escuro** reutilizam a linha de prazo da 5.5 nos respectivos modos da coleção **ZAMP cores**, com a mesma hierarquia, relógio e selo âmbar.
- A base integral em [claro](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=318-143) e [escuro](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=332-2) vem do Início 5.12 aprovado. Os demais blocos e o Acesso rápido estão preservados. Os frames seguem o enquadramento de conteúdo da 5.12. Menu lateral e barra superior ficam fora do recorte, sem mudança de navegação.
- Referências: `handoff/5.3-horse/orientacao.md`, plano 5.3f, identidade Faiston, `Inicio.tsx`, `CartaoHojeAmanha.tsx`, `ItemHojeLinha.tsx`, `hoje-amanha-regras.ts`, [Hoje e amanhã 5.5](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=93-2) e [Regras de prazo HORSE 5.3d](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=360-2).

## Revisão do ícone e do menu lateral HORSE

A revisão está em [Ícone e navegação no Figma](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=379-2). [Prancha de proposta](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=381-2) · [Matriz vetorial 24 × 24](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=380-2).

| Cópia para revisão | Claro | Escuro |
| --- | --- | --- |
| Painel HORSE · item ativo | [381:44](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=381-44) | [381:2583](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=381-2583) |
| HORSE da loja · Lojas ativa | [381:385](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=381-385) | [381:2925](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=381-2925) |
| Ficha da loja · cartão HORSE | [381:893](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=381-893) | [381:3434](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=381-3434) |
| Menu · ativo, hover e foco | [381:1403](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=381-1403) | [381:3945](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=381-3945) |
| Início completo | [381:1446](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=381-1446) | [381:3988](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=381-3988) |
| Hoje e amanhã · recorte | [381:2135](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=381-2135) | [381:4677](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=381-4677) |
| Hoje e amanhã · filtro selecionado | [381:2455](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=381-2455) | [381:4997](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=381-4997) |

- O ícone é uma cabeça de cavalo em perfil, monocromática, na grade 24 × 24. O traço é de 1,8 px, sem preenchimento e com terminais e junções arredondados. As amostras mostram o ícone nos tamanhos de menu, linha e filtro.
- A ordem proposta é **Início, Biblioteca, Demandas, Mapa, Implantações, Lojas, Agenda, HORSE, Relatório**. **HORSE** abre `/horse` e fica ativo nessa rota. Em `/lojas/:id/horse`, **Lojas** fica ativo e **HORSE** aparece disponível no menu.
- O item ativo usa o gradiente existente e ícone branco. Hover usa fundo suave e texto de maior contraste. Foco usa contorno de 2 px com afastamento de 2 px na cor de foco do tema.
- A cabeça de cavalo identifica a linha e o filtro HORSE no cartão **Hoje e amanhã**, e o cartão HORSE da Ficha. O KPI **Prazos** mantém o relógio e as outras ações conservam seus ícones funcionais.
- As cópias desta revisão foram aprovadas e prevalecem sobre os quadros anteriores. Os originais permanecem como registro da versão anterior.

## PNGs finais aprovados

Os 15 PNGs foram exportados em escala 1×. [Prancha do ícone HORSE](png/icone-horse.png) (1440 × 320 px).

| Referência | Dimensões | Claro | Escuro |
| --- | --- | --- | --- |
| Painel HORSE | 1440 × 900 px | [PNG claro](png/painel-horse-claro.png) | [PNG escuro](png/painel-horse-escuro.png) |
| HORSE da loja | 1440 × 1982 px | [PNG claro](png/horse-da-loja-claro.png) | [PNG escuro](png/horse-da-loja-escuro.png) |
| Ficha da loja | 1440 × 2139 px | [PNG claro](png/ficha-da-loja-claro.png) | [PNG escuro](png/ficha-da-loja-escuro.png) |
| Estados do menu | 1440 × 250 px | [PNG claro](png/menu-estados-claro.png) | [PNG escuro](png/menu-estados-escuro.png) |
| Início completo | 1440 × 2705 px | [PNG claro](png/inicio-completo-claro.png) | [PNG escuro](png/inicio-completo-escuro.png) |
| Hoje e amanhã | 1440 × 991 px | [PNG claro](png/hoje-e-amanha-claro.png) | [PNG escuro](png/hoje-e-amanha-escuro.png) |
| Filtro HORSE selecionado | 1440 × 464 px | [PNG claro](png/filtro-horse-selecionado-claro.png) | [PNG escuro](png/filtro-horse-selecionado-escuro.png) |
