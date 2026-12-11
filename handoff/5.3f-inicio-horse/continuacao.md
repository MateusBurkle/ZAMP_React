# Continuação · HORSE no ZAMP

## Ponto de retomada

- Branch `feature/fase5-novas-telas`, repositório `MateusBurkle/ZAMP_React`.
- As modelagens 5.3a a 5.3e foram aprovadas, exportadas e publicadas. Os handoffs estão nas respectivas pastas. Consulte também [a orientação geral](../5.3-horse/orientacao.md).
- Na 5.3f, o usuário aprovou a linha de aviso e o filtro HORSE em **Hoje e amanhã** e pediu dois ajustes adicionais. O designer-figma primeiro criou o ícone com cabeça de cavalo e depois aplicou o símbolo ao novo item HORSE no menu lateral.
- A revisão do ícone e do menu foi aprovada e os 15 PNGs finais foram exportados em escala 1×. Use os [links do handoff](figma.md#pngs-finais-aprovados).

## Referências aprovadas no Figma

- [Ícone vetorial em perfil, grade 24 × 24 e traço arredondado de 1,8 px](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=381-2).
- Menu com HORSE entre Agenda e Relatório, com estados ativo, hover e foco. HORSE fica ativo em `/horse`. Em `/lojas/:id/horse`, Lojas permanece ativo. [Claro](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=381-44) · [Escuro](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=381-2583).
- No Início, o novo ícone identifica a linha e o filtro HORSE. Os avisos entram em Todos e Prazos. O filtro HORSE mostra só os avisos de envio de hoje e amanhã. [Claro](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=381-2455) · [Escuro](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=381-4997).
- [Handoff com todos os links e critérios](figma.md). Para a entrega final, use as cópias da seção **Revisão do ícone e do menu lateral HORSE**. Elas incluem o uso do ícone no cartão da Ficha e preservam os frames anteriores como referência.

## Como continuar

1. Sincronize a branch e abra as referências da revisão. A decisão mais recente autoriza o item HORSE no menu e substitui a restrição anterior sobre esse acesso.
2. Consulte os PNGs em `handoff/5.3f-inicio-horse/png/` e use os frames da revisão final. Eles prevalecem sobre a versão anterior.
3. Faça commit e push do handoff aprovado. Encaminhe as referências ao Claude para implementação. O Codex trabalha em `handoff/` e no Figma. O Claude é responsável pelo código do ZAMP.
4. Após a implementação, faça uma passada de validação visual em 1440 px, nos temas claro e escuro, com o `visual-validator`.
