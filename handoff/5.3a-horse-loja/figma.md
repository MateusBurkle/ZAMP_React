# 5.3a · HORSE da loja

Modelagem aprovada e exportada em desktop de 1440 px, nos temas claro e escuro. [Página 5.3a no Figma](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=340-2)

| Estado ou diálogo | Claro | Escuro |
| --- | --- | --- |
| Aguardando dados | [341:2](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=341-2) | [341:2500](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=341-2500) |
| Pronta para envio | [341:498](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=341-498) | [341:2997](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=341-2997) |
| Enviada | [341:980](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=341-980) | [341:3480](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=341-3480) |
| Vazio, nenhuma conferência | [341:1388](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=341-1388) | [341:3889](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=341-3889) |
| Sem inauguração, exemplo Subway | [341:1850](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=341-1850) | [341:4352](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=341-4352) |
| Starbucks, fluxo Netlogic | [341:2352](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=341-2352) | [341:4855](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=341-4855) |
| Editar campos opcionais | [342:2](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=342-2) | [342:1996](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=342-1996) |
| Buscar loja de referência | [342:535](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=342-535) | [342:2530](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=342-2530) |
| Marcar como enviada | [342:1066](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=342-1066) | [342:3062](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=342-3062) |
| Reabrir HORSE | [342:1572](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=342-1572) | [342:3569](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=342-3569) |

## Navegação e conferência

- A rota prevista é `/lojas/:id/horse`, acessível pelo cartão HORSE da Ficha da loja. **Voltar para a ficha da loja** leva à ficha correspondente. Menu lateral e barra superior seguem a navegação atual. A seção **Lojas** dá o contexto da tela.
- O resumo mostra marca, loja, situação, prazo de envio e destino. Burger King e Subway seguem para e-Deploy. O exemplo de prazo usa o padrão D-9, nove dias úteis antes da inauguração, conforme as Regras de prazo. Sem data de inauguração, o resumo mostra **Defina a inauguração** e oferece o link da ficha.
- **O que falta** fica no topo. No exemplo parcial, os atalhos levam a Bump bar, ID CTF/SiTef, Certificado fiscal, Loja de referência e Senha BK Office. No estado inicial, levam aos sete blocos para começar a conferência.
- A situação muda de **Aguardando dados** para **Pronta para envio** com os itens obrigatórios conferidos e a loja de referência selecionada. Campos opcionais ficam fora da condição. O diálogo **Marcar como enviada** registra manualmente a data e a situação **Enviada**. **Reabrir** remove a marcação de envio e recalcula a situação a partir das conferências e da loja de referência.
- Os itens têm estado textual **Pendente** ou **Conferido**. Use o rótulo do item no nome acessível do controle. Na modelagem, as linhas ligadas diretamente ao checklist exibem o estado e o atalho correspondente. O exemplo enviado mostra a conferência para consulta, com **Reabrir** como ação de retorno à edição.

| Bloco | Conteúdo modelado |
| --- | --- |
| Dados cadastrais | Identificação e endereço, com diálogo para razão social, nome fantasia, CNPJ, inscrição estadual e divisão da loja. Os cinco campos ficam opcionais e começam sem valores no exemplo. |
| Funcionamento | Operação 24h, horários, dias e tipo de funcionamento. |
| Equipamentos | POS, KDS, bump bar, servidor e impressoras. Atalho para **Separação de equipamentos** no checklist. |
| Rede | ID CTF/SiTef e IP ligados a **ID SiTef** e **IP** no checklist, além de concentradores TEF e IPs das impressoras. |
| Fiscal | Conferência de SID Token, CSC e certificado fiscal. Aviso **O ZAMP não guarda o valor; peça ao time fiscal**. |
| Loja de referência | Busca pelo BK number ou nome nas lojas do Mapa, com seleção de uma loja. O resumo da seleção mostra BK number e nome. |
| Acessos BK Office | Conferência de usuário e senha, com aviso de armazenamento limitado à conferência. Regras de formação exibidas como texto literal: `"pos" + divisão` e `"@l" + divisão`. Nenhum valor de credencial é solicitado ou exibido. |

## Padrões e variação de marca

- Em **Padrões aplicados**, os valores são somente leitura. NFC, configuração do SID Token 2, Lucro Real, OP Wi-Fi Sim, interface de preços Sim e bloqueio por tempo 0. O número 2 identifica a configuração, separado da linha de conferência do valor fiscal.
- **Arredondar** deriva da UF. Aplica **Sim** para SP, RJ, MG, ES, RS, GO, PE e MA, e **Não** para as demais. O exemplo indica **Sim · UF SP** e explica o motivo.
- **Starbucks** tem destino **Netlogic**, resumo **Sem prazo e-Deploy** e campos de conferência e responsável indicados como **Por definir**. A variação permanece **Aguardando dados** e apresenta o fluxo específico da marca.

## Temas e referências

- **Claro** usa cartões brancos, tela clara e fundos suaves para avisos e situações. **Escuro** aplica o modo Escuro da coleção **ZAMP cores**, com a mesma estrutura, ações e estados. Menu e barra vieram dos frames de [Lojas em claro](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=299-2) e [Lojas em escuro](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=299-748).
- A [Ficha da loja](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=3-2) orientou o retorno e os blocos. A [Entrega da loja](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=269-3) orientou a conferência por linhas e a situação. [Regras de prazo](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=179-3) orientou a apresentação do prazo, avisos e diálogos. Conteúdo, rótulos e exemplos seguem `handoff/5.3-horse/orientacao.md`, o item 5.3 do plano e os tokens existentes.
- Pendência: confirmação futura dos campos e do responsável pela HORSE Starbucks. As demais subfases têm handoffs próprios.

## PNGs aprovados

Os 20 frames foram exportados em escala 1× e conferidos.

| Estado ou diálogo | Dimensões | Claro | Escuro |
| --- | --- | --- | --- |
| Aguardando dados | 1440 × 1982 px | [PNG claro](png/aguardando-dados-claro.png) | [PNG escuro](png/aguardando-dados-escuro.png) |
| Pronta para envio | 1440 × 1970 px | [PNG claro](png/pronta-para-envio-claro.png) | [PNG escuro](png/pronta-para-envio-escuro.png) |
| Enviada | 1440 × 2009 px | [PNG claro](png/enviada-claro.png) | [PNG escuro](png/enviada-escuro.png) |
| Vazio, nenhuma conferência | 1440 × 2009 px | [PNG claro](png/vazio-claro.png) | [PNG escuro](png/vazio-escuro.png) |
| Sem inauguração, exemplo Subway | 1440 × 2027 px | [PNG claro](png/sem-inauguracao-claro.png) | [PNG escuro](png/sem-inauguracao-escuro.png) |
| Starbucks, fluxo Netlogic | 1440 × 900 px | [PNG claro](png/starbucks-claro.png) | [PNG escuro](png/starbucks-escuro.png) |
| Editar campos opcionais | 1440 × 900 px | [PNG claro](png/modal-campos-opcionais-claro.png) | [PNG escuro](png/modal-campos-opcionais-escuro.png) |
| Buscar loja de referência | 1440 × 900 px | [PNG claro](png/modal-buscar-loja-de-referencia-claro.png) | [PNG escuro](png/modal-buscar-loja-de-referencia-escuro.png) |
| Marcar como enviada | 1440 × 900 px | [PNG claro](png/modal-marcar-como-enviada-claro.png) | [PNG escuro](png/modal-marcar-como-enviada-escuro.png) |
| Reabrir HORSE | 1440 × 900 px | [PNG claro](png/modal-reabrir-claro.png) | [PNG escuro](png/modal-reabrir-escuro.png) |
