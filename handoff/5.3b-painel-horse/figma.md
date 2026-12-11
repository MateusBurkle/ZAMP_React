# 5.3b · Painel HORSE

Modelagem aprovada e exportada da rota `/horse`, em desktop de 1440 × 900 px. [Página 5.3b no Figma](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=346-2)

| Estado | Claro | Escuro |
| --- | --- | --- |
| Lista com lojas | [347:2](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=347-2) | [347:907](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=347-907) |
| KPI Atrasadas selecionado | [347:331](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=347-331) | [347:1237](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=347-1237) |
| Busca sem resultado | [347:550](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=347-550) | [347:1457](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=347-1457) |
| Nenhuma loja para acompanhar | [347:730](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=347-730) | [347:1638](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=347-1638) |

## Painel e filtros

- Cabeçalho **Operações de loja** e **Painel HORSE**. Menu lateral e barra superior seguem o layout atual. A rota `/horse` fica disponível para acesso direto, sem item próprio selecionado no menu. O ponto de entrada global pelo aplicativo ficou fora desta modelagem.
- Os KPIs **Aguardando dados**, **Pronta para envio**, **Enviada** e **Atrasadas** funcionam como filtros. Os três primeiros correspondem ao mesmo campo **Situação**. **Atrasadas** filtra HORSEs que ainda aguardam envio e cujo prazo e-Deploy já passou. Uma loja atrasada continua na contagem da própria situação. Os KPIs mostram o total do painel enquanto os filtros refinam a lista.
- Busca pelo número ou nome da loja, com filtros de **Marca** e **Situação**. Marcas do escopo: Burger King, Subway e Starbucks. As opções de situação são Aguardando dados, Pronta para envio e Enviada. No exemplo, selecionar **Atrasadas** aplica fundo e borda ao KPI, acrescenta a identificação do filtro e oferece **Limpar filtros**. O padrão de seleção, hover e foco segue `indicadores.css`, com `aria-pressed` nos KPIs.
- As linhas mostram marca, número, nome, UF, inauguração, situação, itens que faltam e prazo de envio. A ação **Abrir** leva a `/lojas/:id/horse`, com nome acessível que identifica a loja. O número mostra o número operacional da loja e preserva zeros à esquerda. O destino da ação usa o identificador efetivo da rota.
- Os dados apresentados são fictícios. As datas e números usam Roboto Regular 12/16, conforme a referência do Mapa também adotada em Lojas.

## Prazos e estados

- Burger King e Subway usam o prazo das Regras de prazo, com D-9 (nove dias úteis antes da inauguração) como padrão. O painel exibe a data calculada. O exemplo em 10/12/2026 mostra **Vencido** em 09/12/2026 e **Vence em breve** em 11/12/2026.
- A modelagem aplica a faixa do Mapa para **Vence em breve** (hoje até dois dias à frente), conforme `DIAS_VENCE_EM_BREVE`. O exemplo enviado conserva a data de prazo para consulta e fica fora dos alertas de pendência.
- Sem inauguração, a coluna de data mostra um travessão e o prazo mostra **Defina a inauguração**. A ação da linha continua abrindo HORSE da loja.
- Starbucks aparece com **Netlogic** e **Sem prazo e-Deploy**. O número de itens fica **Por definir**, alinhado à 5.3a. Essa linha não entra em **Atrasadas**.
- **Nenhuma loja encontrada** mantém a busca visível e oferece **Limpar filtros**. **Nenhuma loja para acompanhar** mostra os quatro KPIs zerados e orienta que as lojas aparecem após o cadastro.

## Temas e referências

- **Claro** usa fundo claro, cartões brancos e selos suaves de situação e prazo. **Escuro** aplica o modo Escuro da coleção **ZAMP cores** à mesma estrutura. Os quatro KPIs usam caixas de ícone de 36 px.
- Navegação e tabela seguem [Lojas 5.11](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=299-2). KPIs e filtros seguem [Agenda 5.4](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=76-2). Os alertas seguem o [Mapa 5.7c](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=248-3). O cabeçalho segue o padrão do [Relatório 5.10](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=282-2). Situações, prazo e destino foram alinhados à [HORSE da loja 5.3a aprovada](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=340-2).
- Referências do projeto: `handoff/5.3-horse/orientacao.md`, item 5.3b do plano, identidade Faiston, `tokens.css`, `indicadores.css` e as telas existentes de Mapa, Lojas, Agenda e Relatório.

## Pendências

- A HORSE Starbucks mantém campos de conferência e responsável por definir, conforme o briefing.

## PNGs aprovados

Os oito frames foram exportados em escala 1×, com 1440 × 900 px.

| Estado | Claro | Escuro |
| --- | --- | --- |
| Lista com lojas | [PNG claro](png/lista-claro.png) | [PNG escuro](png/lista-escuro.png) |
| KPI Atrasadas selecionado | [PNG claro](png/filtro-atrasadas-claro.png) | [PNG escuro](png/filtro-atrasadas-escuro.png) |
| Busca sem resultado | [PNG claro](png/busca-sem-resultado-claro.png) | [PNG escuro](png/busca-sem-resultado-escuro.png) |
| Nenhuma loja para acompanhar | [PNG claro](png/vazio-claro.png) | [PNG escuro](png/vazio-escuro.png) |
