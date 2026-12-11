# 5.12 · Acesso rápido no Início

Modelagem de desktop em 1440 px aprovada e exportada. [Página 5.12 no Figma](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=317-2)

| Entrega | Figma |
| --- | --- |
| Acesso rápido · Hover e foco pelo teclado · claro | [318:2](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=318-2) |
| Acesso rápido · Hover e foco pelo teclado · escuro | [318:841](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=318-841) |
| Início completo · contexto em claro | [318:143](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=318-143) |
| Início completo · contexto em escuro | [332:2](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=332-2) |

## Ordem e destinos

| Ordem | Atalho | Rota | Ícone de `Icone.tsx` |
| --- | --- | --- | --- |
| 1 | Novo procedimento | `/cadastro` | `arquivo` |
| 2 | Lojas | `/lojas` | `store` |
| 3 | Agenda | `/agenda-fornecedores` | `calendar-days` |
| 4 | Mapa de lojas | `/mapa` | `map` |
| 5 | Implantações | `/implantacoes` | `rocket` |
| 6 | Importar lojas | `/importar` | `table` (planilha) |
| 7 | Biblioteca | `/biblioteca` | `book` |

- Os sete atalhos formam uma linha no frame de referência. Cada bloco mantém o rótulo centralizado e usa um ícone de 20 px com traço de 1,8 px. A caixa de 36 px no cabeçalho foi reaproveitada.
- Cada link usa o próprio rótulo visível como nome acessível.
- Demandas, Gravações e Sistemas saíram de Acesso rápido. Biblioteca ocupa o último atalho e Relatório segue acessível pelo menu lateral. Os frames de contexto preservam os demais blocos do Início, inclusive Hoje e amanhã.

## Temas

- **Claro**: cartão branco, atalhos com fundo suave, ícones roxos.
- **Escuro**: mesmas posições e medidas com a coleção **ZAMP cores** no modo Escuro. Ícones, bordas e foco usam os valores do tema.
- **Hover**: elevação de 2 px e borda primária, conforme os atalhos atuais. **Foco pelo teclado**: contorno de 2 px, afastado 2 px, na cor de foco do tema.

## Referências

- Foram reaproveitados os frames 5.5 do Início [claro](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=107-2) e [escuro](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=107-568), com o cartão [Hoje e amanhã](https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=156-4).
- Referências de projeto consultadas: `AGENTS.md`, fluxo obrigatório de `PLANO_IMPLEMENTACAO.md`, `docs/colaboracao_claude_codex.md`, manual de identidade Faiston, `tokens.css` e Acesso rápido de `Inicio.tsx`. O plano consultado não traz uma seção 5.12. As definições desta entrega seguem o briefing.

## PNGs aprovados

Exportações em escala 1×.

| Entrega | Dimensões | Arquivo |
| --- | --- | --- |
| Acesso rápido · claro | 1440 × 418 px | [PNG](png/acesso-rapido-claro.png) |
| Acesso rápido · escuro | 1440 × 418 px | [PNG](png/acesso-rapido-escuro.png) |
| Início completo · claro | 1440 × 2705 px | [PNG](png/inicio-completo-claro.png) |
| Início completo · escuro | 1440 × 2705 px | [PNG](png/inicio-completo-escuro.png) |
