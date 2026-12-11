# Agentes do ZAMP no Codex

Os perfis do projeto ficam em `.codex/agents/`. Para usar um deles, peça ao Codex pelo nome, por exemplo: “Use o orquestrador e peça ao designer-figma para modelar o item Teste abaixo de Relatório no menu lateral.”

| Agente | Quando chamar |
| --- | --- |
| `orquestrador` | Planejar, preparar briefings e conferir os critérios de aceite. |
| `designer-figma` | Modelar uma tela ou ajuste visual no Figma. |
| `frontend` | Implementar uma tarefa de React, Vite e TypeScript. |
| `visual-validator` | Conferir visualmente uma tela e relatar divergências. |

Quando o usuário pedir um agente pelo nome, delegue ao perfil correspondente. Se a sessão não oferecer seleção de perfis por nome, leia o TOML e forneça suas `developer_instructions` ao subagente, identificando o papel e a tarefa. Se não houver delegação disponível, informe a limitação.

Quando o usuário solicitar uma cadeia de agentes, encaminhe o briefing devolvido pelo orquestrador ao especialista indicado. A sessão principal coordena esse encaminhamento, inclusive quando subagentes não podem delegar. Respeite a etapa solicitada e a aprovação do usuário antes de implementar uma nova modelagem.

Siga `docs/diretrizes_desenvolvimento.md` e `PLANO_IMPLEMENTACAO.md`. Os perfis do Claude continuam em `.claude/agents/`.

## Convivência com o Claude

Neste projeto, só o Claude escreve código (`zamp-app/` e demais arquivos). Os agentes `designer-figma` e `visual-validator` gravam suas entregas somente em `handoff/<tela>/`. Nenhum agente do Codex altera `.claude/`. Veja `docs/colaboracao_claude_codex.md`.
