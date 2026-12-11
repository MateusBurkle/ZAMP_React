# 5.11 · Menu lateral, Lojas e Agenda

Modelagem aprovada em desktop de 1440 px. Os frames de revisão têm 1440 × 900 px e estão na [página 5.11 do Figma](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=298-2).

| Entrega | Claro | Escuro |
| --- | --- | --- |
| Lojas · lista | [299:2](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=299-2) | [299:748](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=299-748) |
| Lojas · busca sem resultado | [299:369](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=299-369) | [299:1116](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=299-1116) |
| Lojas · vazio | [299:559](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=299-559) | [299:1307](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=299-1307) |
| Agenda · aba Agenda | [299:1497](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=299-1497) | [299:2581](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=299-2581) |
| Agenda · aba Regras de prazo | [299:1984](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=299-1984) | [299:3069](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=299-3069) |
| Menu lateral · ativo, hover e foco | [300:30](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=300-30) | [300:349](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=300-349) |

## Menu lateral

- Ordem **Início, Biblioteca, Demandas, Mapa, Implantações, Lojas, Agenda, Relatório**.
- A marca **Fidax · Caderno Técnico Operacional**, o layout da barra superior e o rodapé do menu (**Buscar**, **Ajuda**, **Tema**) seguem o layout existente. A trilha usa o nome da seção atual.
- Ícones propostos a partir de `Icone.tsx`: fachada `store` para Lojas e calendário com dias `calendar-days` para Agenda. Traço de 1,8 px e área de 21 px no menu.
- Ativo usa o gradiente existente. Hover usa fundo suave e texto de maior contraste. Foco visível usa contorno de 2 px com afastamento de 2 px na cor de foco do tema.
- **Agenda** abre `/agenda-fornecedores` e fica ativa também em `/regras-prazo`.
- **Lojas** abre `/lojas` e fica ativa em `/lojas/:id`, `/lojas/:id/checklist` e `/lojas/:id/entrega`.
- Importar planilha permanece no Mapa. Painel HORSE segue fora da navegação.

## Agenda e Regras de prazo

- Acima do conteúdo, **Agenda** corresponde a `/agenda-fornecedores` e **Regras de prazo** a `/regras-prazo`. A aba atual tem fundo suave, texto em destaque e sublinhado.
- Os frames mostram a primeira dobra do conteúdo existente com as abas adicionadas. O conteúdo original foi reaproveitado, incluindo os retornos para a Ficha visíveis no exemplo com contexto de loja. A entrada direta no menu usa `/agenda-fornecedores` sem contexto de loja.
- Origens: [Agenda clara](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=76-2), [Agenda escura](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=76-1118), [Regras claras](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=179-3) e [Regras escuras](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=179-485).

## Lojas

- Cabeçalho com eyebrow **Operações de loja**. KPIs clicáveis **Todas as lojas, Ativa, Em implantação, Pausada e Encerrada**. Os KPIs representam o cadastro e aplicam o mesmo filtro do campo **Situação**, enquanto **Todas as lojas** limpa apenas esse filtro. Estado e busca podem ser combinados com a situação.
- Busca pelo ID, número da loja, nome da loja ou número do chamado vinculado. O campo exibe **Buscar por ID, número, nome ou chamado**. Campos de filtro **Situação** e **Estado**.
- A lista mostra **ID**, nome, marca, UF, situação, inauguração, checklist e ações. Os exemplos fictícios vão de `loja-001` a `loja-006`. O ID é a string `Loja.id`, usada em `:id` nas três rotas e distinta de `Loja.numero` e `Loja.codigo`. A busca pelo número da loja preserva os zeros à esquerda. Um travessão representa data de inauguração ausente.
- Os valores de **ID** e **Inauguração** usam Roboto Regular 400, 12 px, entrelinha de 16 px, espaçamento entre letras de 0% e largura normal. Os cabeçalhos mantêm a hierarquia da tabela. [Referência de tipo no Mapa](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=248-175).
- IDs longos podem ser UUIDs. Permita a leitura integral com quebra de linha ou com reticências que revelem o valor completo também pelo teclado. Mantenha o tamanho da fonte e use sempre o valor integral na rota e na busca.
- O checklist usa contagem e barra de progresso dos itens aplicáveis, excluindo os marcados **Não necessário**. A lista distingue **0 de N concluídos** de **Não iniciado**, usado no exemplo sem checklist.
- Ações por loja: **Ficha** em `/lojas/:id`, **Checklist** em `/lojas/:id/checklist` e **Entrega** em `/lojas/:id/entrega`.
- A busca sem resultado mantém o termo no campo e oferece **Limpar filtros**. O cadastro vazio mostra contadores zerados e **Abrir Mapa** para acessar o cadastro existente.
- O bloco da lista reaproveita o ícone de fachada do [Mapa 5.7c](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=248-247) na caixa de 36 px. A fração do checklist deriva do [indicador da Ficha de loja 5.1](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=3-39). A navegação parte dos frames de Relatório com menu em [claro](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=293-2) e [escuro](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=293-496).

## Temas e status

- **Claro**: fundo claro, cartões brancos, selos e destaques suaves, foco roxo e gradiente no item ativo.
- **Escuro**: mesmas informações e interações, aplicando o modo Escuro da coleção **ZAMP cores** a textos, superfícies, bordas, selos e foco.
- **Status**: modelagem aprovada e exportada. As ações e rotas estão especificadas para implementação.

## PNGs aprovados

Os 12 arquivos foram exportados do Figma em escala 1× e conferidos em 1440 × 900 px.

| Entrega | Claro | Escuro |
| --- | --- | --- |
| Lojas · lista | [PNG claro](png/lojas-lista-claro.png) | [PNG escuro](png/lojas-lista-escuro.png) |
| Lojas · busca sem resultado | [PNG claro](png/lojas-busca-sem-resultado-claro.png) | [PNG escuro](png/lojas-busca-sem-resultado-escuro.png) |
| Lojas · vazio | [PNG claro](png/lojas-vazio-claro.png) | [PNG escuro](png/lojas-vazio-escuro.png) |
| Agenda · aba Agenda | [PNG claro](png/agenda-aba-agenda-claro.png) | [PNG escuro](png/agenda-aba-agenda-escuro.png) |
| Agenda · aba Regras de prazo | [PNG claro](png/agenda-aba-regras-de-prazo-claro.png) | [PNG escuro](png/agenda-aba-regras-de-prazo-escuro.png) |
| Menu lateral · ativo, hover e foco | [PNG claro](png/menu-estados-claro.png) | [PNG escuro](png/menu-estados-escuro.png) |
