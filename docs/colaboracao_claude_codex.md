# Colaboração entre Claude e Codex

Duas IAs trabalham neste repositório. Esta página explica quem faz o quê e como elas trocam arquivos.

## Divisão de trabalho

| IA | Agentes usados | O que faz |
| --- | --- | --- |
| **Codex** | `designer-figma`, `visual-validator` (perfis em `.codex/agents/`) | Modela no Figma, exporta PNGs, valida o visual com Playwright e escreve relatórios. **Não escreve código.** |
| **Claude** | `orquestrador`, `frontend` (perfis em `.claude/agents/`) | Planeja, escreve o código em `zamp-app/`, roda testes, lint e build. |

O Codex também tem perfis `orquestrador` e `frontend`, mas por decisão do usuário (11/12/2026) eles não são usados por ora: **só o Claude escreve código**, para as duas IAs nunca editarem os mesmos arquivos.

## Regras

1. **Nenhuma IA altera a configuração da outra.** O Codex não mexe em `.claude/`; o Claude não mexe em `.codex/` nem em `AGENTS.md`. Mudanças nos agentes são feitas só pelo usuário.
2. **Só o Claude escreve em `zamp-app/`** e no restante do código e dos documentos do projeto.
3. **O Codex escreve só em `handoff/<tela>/`** (PNGs, links do Figma, relatórios). O Claude só lê essa pasta.
4. O conteúdo de `handoff/` não vai para o Git (só o `LEIA-ME.md`), conforme o `.gitignore`.
5. Commit e push só com autorização expressa do usuário.
6. Sem senhas, tokens ou dados pessoais em nenhum arquivo trocado.

## Fluxo de uma tela nova

1. **Claude (orquestrador):** apresenta as decisões numeradas com recomendação; o usuário responde.
2. **Usuário → Codex:** cola o briefing da modelagem (o Claude deixa pronto) e aciona o `designer-figma`.
3. **Codex (designer-figma):** modela em 1440, claro e escuro, e grava os links com `node-id` em `handoff/<tela>/figma.md`.
4. **Usuário:** aprova a modelagem. Sem aprovação, não há código.
5. **Codex (designer-figma):** exporta os PNGs aprovados para `handoff/<tela>/png/`.
6. **Claude (frontend):** lê os PNGs e o `figma.md`, implementa com testes e roda tsc, eslint, prettier e a suíte.
7. **Codex (visual-validator):** uma passada em 1440 e grava `handoff/<tela>/validacao.md`.
8. **Claude (frontend):** corrige o que o relatório apontar.
9. **Usuário:** valida manualmente; o Claude corrige só o apontado.
10. **Commit e push** com autorização do usuário.

## Como acionar cada IA

- **Codex:** peça pelo nome do agente, por exemplo: "Use o designer-figma para modelar a tela X conforme o briefing abaixo." Cole o briefing e diga a pasta de saída (`handoff/<tela>/`).
- **Claude:** peça ao `orquestrador` o briefing, ou ao `frontend` a implementação, informando o caminho `handoff/<tela>/`.

## Modelo de briefing para o Codex

```
Agente: designer-figma (ou visual-validator)
Tela: <nome e rota>
Objetivo: <resultado esperado>
Destino no Figma: <arquivo/página>
Estados e ações: <lista>
Referências: PLANO_IMPLEMENTACAO.md, manual de identidade visual, zamp-app/src/estilos/tokens.css
Padrão: 1440 px, temas claro e escuro
Saída: handoff/<tela>/ (figma.md, png/, validacao.md)
Não altere nada fora de handoff/.
```

## Em caso de dúvida ou conflito

Pare e pergunte ao usuário. Antes de começar, rode `git pull` para ter a versão mais recente da branch.
