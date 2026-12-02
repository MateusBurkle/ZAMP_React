# 0004: Conversão de pt para px nos tamanhos de fonte

- Data: 2026-12-02
- Status: substituída por [0008](0008-tipografia-do-prototipo.md)
- Fase: 1 (base do projeto)

## Contexto

O manual de identidade visual define os tamanhos de fonte em pontos (pt), uma unidade de material impresso. Na tela, a conversão tipográfica (1 pt = 1,333 px) deixaria os títulos grandes demais para a interface.

## Decisão

Os tamanhos em pt do manual valem 1 pt = 1 px: 26 px, 20 px e 16 px, nessa ordem de hierarquia. Os valores ficam em `zamp-app/src/estilos/tokens.css`.

## Consequências

- A proporção 26 : 20 : 16 do manual é mantida.
- O texto base de 16 px coincide com o padrão dos navegadores.
- Novos tamanhos devem seguir a mesma regra e ser criados como tokens.
