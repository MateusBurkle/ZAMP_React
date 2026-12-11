# 5.3c · Ficha da loja (HORSE)

Modelagem aprovada e exportada em desktop de 1440 px. [Página 5.3c no Figma](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=354-2)

| Estado | Claro | Escuro |
| --- | --- | --- |
| Aguardando dados, opcionais vazios | [355:2](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=355-2) | [355:2487](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=355-2487) |
| Pronta para envio, opcionais parcialmente preenchidos | [355:499](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=355-499) | [355:2985](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=355-2985) |
| Enviada | [355:996](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=355-996) | [355:3483](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=355-3483) |
| Sem inauguração, exemplo Subway | [355:1493](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=355-1493) | [355:3981](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=355-3981) |
| Starbucks | [355:1990](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=355-1990) | [355:4479](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=355-4479) |

## Mudanças na Ficha da loja

- Em `/lojas/:id`, o cartão **HORSE** fica no início da coluna lateral. Mostra situação, itens pendentes e prazo de envio. **Abrir** leva a `/lojas/:id/horse`. Use **Abrir HORSE da loja** como nome acessível.
- **Aguardando dados** usa selo âmbar e pode exibir **Faltam N itens**. **Pronta para envio** usa selo verde e **Enviada** usa selo azul. Os dois estados completos mostram **Nenhum item pendente**.
- Burger King e Subway mostram a data calculada a partir do prazo e-Deploy em Regras de prazo, com D-9 como padrão. No exemplo, a inauguração de 15/02/2027 corresponde ao prazo de 02/02/2027. Sem inauguração, o cartão mostra **Defina a inauguração**.
- Para Starbucks, o prazo aparece como **Netlogic · sem prazo e-Deploy**. Campos de conferência seguem **Por definir** no fluxo da 5.3a.
- **Dados do projeto** ganha um grupo **Dados opcionais** com Razão social, Nome fantasia, CNPJ, Inscrição estadual e Divisão da loja. Valores ausentes aparecem como **Não informado**. O exemplo **Pronta para envio** mostra campos preenchidos ao lado de campos vazios para explicitar que os opcionais não bloqueiam a prontidão. Nenhum dado fiscal real está nos exemplos.
- Endereço e CEP já fazem parte da Ficha no aplicativo e foram preservados na referência visual. O menu, a barra superior e os demais cartões seguem a Ficha existente. Nos exemplos pronta/enviada, os dados fictícios de IP, ID SiTef e Separação de equipamentos aparecem concluídos no checklist para mostrar a coerência com a situação da HORSE.

## Temas e referências

- **Claro** usa superfícies brancas e selos suaves. **Escuro** aplica o modo Escuro da coleção **ZAMP cores**. As mesmas alterações, estados e posições foram modelados em ambos.
- A base reaproveita a Ficha 5.1 no enquadramento de 1440 que já inclui o cartão Entrega, em [claro](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=270-289) e [escuro](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=270-1810). A navegação vem dos frames de Lojas 5.11. Situações e prazos seguem a [HORSE da loja 5.3a](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=340-2) e o [Painel HORSE 5.3b](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=346-2) aprovados.
- Fontes do projeto: `handoff/5.3-horse/orientacao.md`, item 5.3c do plano, `CartaoDadosProjeto.tsx`, `CartaoEntrega.tsx`, `ficha-loja.css`, tokens de tema e identidade Faiston.

## Pendências

- A validação dos campos e do responsável pela HORSE Starbucks segue pendente, conforme o briefing da 5.3.

## PNGs aprovados

Os dez frames foram exportados em escala 1×, com 1440 × 2139 px.

| Estado | Claro | Escuro |
| --- | --- | --- |
| Aguardando dados | [PNG claro](png/aguardando-dados-claro.png) | [PNG escuro](png/aguardando-dados-escuro.png) |
| Pronta para envio | [PNG claro](png/pronta-para-envio-claro.png) | [PNG escuro](png/pronta-para-envio-escuro.png) |
| Enviada | [PNG claro](png/enviada-claro.png) | [PNG escuro](png/enviada-escuro.png) |
| Sem inauguração | [PNG claro](png/sem-inauguracao-claro.png) | [PNG escuro](png/sem-inauguracao-escuro.png) |
| Starbucks | [PNG claro](png/starbucks-claro.png) | [PNG escuro](png/starbucks-escuro.png) |
