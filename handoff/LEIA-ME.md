# Pasta de entrega entre o Claude e o Codex

Esta pasta é o único ponto de troca entre as duas IAs.

## Quem escreve aqui

- **Codex (designer-figma e visual-validator):** escreve só nesta pasta. Entrega links e nodes do Figma, PNGs dos frames aprovados (1440, claro e escuro) e relatórios de validação.
- **Claude (frontend e orquestrador):** só lê. Não altera nada que o Codex entregou.

## Organização sugerida

- `handoff/<tela>/figma.md`: link do Figma, nodes, pendências.
- `handoff/<tela>/png/`: capturas exportadas.
- `handoff/<tela>/validacao.md`: relatório de divergências do visual-validator.

## Regras

- Nenhuma IA altera a pasta de configuração da outra (`.claude/` e a pasta do Codex). Mudanças nos agentes são feitas só pelo usuário.
- Só o Claude escreve em `zamp-app/` e no restante do código.
- Nada de senhas, tokens ou dados pessoais aqui.
- O conteúdo desta pasta não é versionado (ver `.gitignore`); só este arquivo e `.gitkeep` entram no Git.
