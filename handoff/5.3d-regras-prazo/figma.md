# 5.3d · Regras de prazo (HORSE)

Modelagem aprovada e exportada em desktop de 1440 px. [Página 5.3d no Figma](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=360-2)

| Estado | Claro | Escuro |
| --- | --- | --- |
| Padrão inicial D-9 · tela completa | [361:2](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=361-2) | [361:1843](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=361-1843) |
| Ajustada nesta loja em D-7 · tela completa | [361:608](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=361-608) | [361:2450](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=361-2450) |
| Editar prazo · exemplo de ajuste local e ação Restaurar padrão | [361:1215](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=361-1215) | [361:3058](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=361-3058) |

## Regra e comportamento

- Em `/regras-prazo`, na aba **Regras de prazo** de **Agenda**, o cartão passa a se chamar **Prazo de envio da HORSE (e-Deploy)**. O texto indica Burger King e Subway e explica que o cálculo usa dias úteis antes da inauguração. Starbucks segue o fluxo Netlogic, sem esse prazo.
- O valor global inicial é **9 dias úteis (D-9)**, considerando o calendário de feriados nacionais já usado nas Regras de prazo. O estado padrão mostra o valor vigente. O estado ajustado mostra **Ajustada nesta loja** e o valor global ao lado. O exemplo fictício usa **D-7** para a loja selecionada e **D-9** como global vigente.
- **Editar prazo** mantém o formulário e a seleção de escopo existentes. **Para todas as lojas (padrão)** altera a regra global aplicada às marcas elegíveis. **Só para esta loja** cria ou atualiza a exceção local. O campo mantém a indicação de inteiro com mínimo zero e a prévia de data para a loja selecionada.
- **Restaurar padrão** fica no formulário quando há ajuste local. A ação remove esse ajuste e volta a aplicar o **valor global vigente**. Se o global foi editado, esse valor prevalece. O exemplo retorna a D-9 porque o padrão vigente nele é 9 dias.
- A linha da HORSE na **Prévia dos prazos** acompanha o cartão. Para inauguração em 22/01/2027, o exemplo mostra 11/01/2027 em D-9 e 13/01/2027 em D-7. Com o prazo HORSE definido, o KPI **Sem prazo** deixa de contabilizar o antigo e-Deploy como indefinido.

## Temas e referências

- Claro e escuro têm as mesmas posições e estados. A caixa de ícone do cartão reaproveita o ícone de envio da 5.6. As cores de superfície, texto, selo e foco usam os modos da coleção **ZAMP cores**.
- Menu, barra superior, abas e demais cartões seguem os frames da 5.11 em [claro](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=299-1984) e [escuro](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=299-3069). O diálogo reaproveita a edição de regra ajustada da 5.6 em [claro](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=186-2150) e [escuro](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=186-2684).
- Referências locais: `handoff/5.3-horse/orientacao.md`, plano 5.3d, identidade Faiston, `tokens.css`, `RegrasPrazo.tsx`, `PartesRegras.tsx` e `FormularioRegra.tsx`.

## PNGs aprovados

Os seis frames foram exportados em escala 1×.

| Estado | Dimensões | Claro | Escuro |
| --- | --- | --- | --- |
| Padrão inicial D-9 | 1440 × 2873 px | [PNG claro](png/padrao-claro.png) | [PNG escuro](png/padrao-escuro.png) |
| Ajustada nesta loja em D-7 | 1440 × 2873 px | [PNG claro](png/ajustada-nesta-loja-claro.png) | [PNG escuro](png/ajustada-nesta-loja-escuro.png) |
| Editar prazo e restaurar padrão | 1440 × 900 px | [PNG claro](png/modal-editar-prazo-claro.png) | [PNG escuro](png/modal-editar-prazo-escuro.png) |
