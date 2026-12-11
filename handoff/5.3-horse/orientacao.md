# Orientação 5.3: Painel HORSE

Escrita pelo Claude (orquestrador) a pedido do usuário em 11/12/2026. Escopo e decisões: `PLANO_IMPLEMENTACAO.md` (item 5.3). Regras de convivência: `docs/colaboracao_claude_codex.md`.

## 1. Quem faz o quê

| IA | Agente | Na 5.3 |
| -- | ------ | ------ |
| Codex | `designer-figma` | Modela cada subfase em 1440, claro e escuro; grava links com `node-id` em `handoff/<subfase>/figma.md`; depois da aprovação, exporta PNGs para `handoff/<subfase>/png/` |
| Codex | `visual-validator` | Uma passada em 1440 após o código; grava `handoff/<subfase>/validacao.md` |
| Claude | `orquestrador` | Decisões, briefings, conferência dos critérios de aceite |
| Claude | `frontend` | Único que escreve código (`zamp-app/`), com testes; corrige o que o validador apontar |
| Usuário | n/a | Cola o briefing no Codex, aprova a modelagem, valida na aplicação, autoriza commit e push |

Nenhuma IA altera a pasta da outra (`.claude/`, `.codex/`, `AGENTS.md`).

## 2. Fluxo de cada subfase (uma por vez, do mais complexo ao mais simples)

1. Claude: decisões aprovadas (seção 3) e briefing (seção 5).
2. Usuário cola o briefing no Codex e aciona o `designer-figma`.
3. Codex modela e grava `handoff/<subfase>/figma.md`.
4. Usuário aprova. Sem aprovação, não há código.
5. Codex exporta os PNGs aprovados para `handoff/<subfase>/png/`.
6. Claude (frontend) lê `figma.md` e os PNGs, implementa com testes, roda tsc, eslint, prettier, build e a suíte.
7. Codex (`visual-validator`): uma passada em 1440 e grava `validacao.md`.
8. Claude (frontend) corrige o que o relatório apontar.
9. Usuário valida manualmente; o frontend corrige só o apontado.
10. Commit e push só com autorização expressa do usuário.

Ordem: 5.3a, 5.3b, 5.3c, 5.3d, 5.3e, 5.3f.

**Decisão do usuário (11/12/2026), para economizar tokens:** os passos 7 a 9 (passada do `visual-validator`, correções e validação manual) são feitos **uma única vez, no fim de todas as subfases (depois da 5.3f)**, e não por subfase. Durante o desenvolvimento, o frontend segue rodando só as verificações próprias (tsc, eslint, prettier, suíte, build e captura em 1440). A modelagem e a aprovação continuam por subfase, antes do código de cada uma.

## 3. Decisões aprovadas (11/12/2026)

1. HORSE vale para Burger King e Subway (e-Deploy). Starbucks entra no painel sem prazo e-Deploy (HORSE própria, enviada à Netlogic). Conflito conhecido: `PROC-ZT-HORSE-BK` manda ignorar o bloco BK Office e o treinamento diz que Subway usa StorePulse3S; o usuário decidiu seguir o documento HORSE recebido.
2. Prazo de envio = prazo e-Deploy das Regras de prazo, **D-9** (9 dias úteis antes da inauguração). Cartão renomeado "Prazo de envio da HORSE (e-Deploy)". **Decidido em 11/12/2026: 9 dias úteis é o valor padrão** do cartão (editável na tela, com "Restaurar padrão"); hoje o e-Deploy nasce sem valor, e isso muda.
3. Campos opcionais, que não barram a HORSE: razão social, nome fantasia, CNPJ, inscrição estadual, divisão da loja.
4. Credenciais e fiscal (usuário e senha BK Office, SID Token, CSC, certificado): o ZAMP guarda só "conferido", nunca o valor. Usuário e senha aparecem só como regra de formação: "pos" + divisão e "@l" + divisão.
5. Situações: Aguardando dados, Pronta para envio, Enviada (esta por marcação manual com data e "Reabrir").
6. Loja de referência (BK number e nome) obrigatória para ficar "pronta". Pronta = itens obrigatórios conferidos + loja de referência; os campos opcionais não entram.
7. Arredondar derivado do estado: Sim em SP, RJ, MG, ES, RS, GO, PE, MA; Não nos demais.
8. Padrões somente leitura: NFC, SID Token 2, Lucro Real, OP Wi-Fi Sim, interface de preços Sim, bloqueio por tempo 0.
9. Tela nova sem item no menu; acesso pelo cartão HORSE da ficha.

## 4. Critérios de aceite (todas as subfases)

- Só 1440, claro e escuro. Menu lateral e barra superior inalterados.
- Nenhum valor de senha, SID Token, CSC ou certificado é pedido, gravado ou exibido.
- Campos opcionais nunca impedem "Pronta"; sem loja de referência nunca fica "Pronta"; Starbucks nunca recebe prazo e-Deploy.
- Dados fictícios na modelagem (sem CNPJ, senha ou nome reais).
- tsc, eslint, prettier, build e suíte passando.

Fora do escopo: guardar valores sigilosos, gerar o arquivo da HORSE, enviar à e-Deploy por e-mail ou API.

## 5. Briefings para colar no Codex

Destino no Figma de todos: arquivo https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp, uma página nova por subfase. Referências comuns: `PLANO_IMPLEMENTACAO.md`, `docs/identidade_visual/identidade_visual_faiston.pdf`, `zamp-app/src/estilos/tokens.css`, `handoff/5.3-horse/orientacao.md` (decisões da seção 3). Padrão: 1440 px, claro e escuro. Não altere nada fora de `handoff/`.

### 5.3a HORSE da loja

```
Agente: designer-figma
Tela: HORSE da loja (/lojas/:id/horse)
Objetivo: conferir tudo que a HORSE exige de uma loja e mostrar o que falta para ficar pronta.
Destino no Figma: página "5.3a HORSE da loja"
Estados e ações:
- Resumo: marca, loja, situação, prazo de envio, destino (e-Deploy ou Netlogic); lista "O que falta" no topo.
- 7 blocos, cada item Pendente/Conferido: dados cadastrais; funcionamento (24h, horários, dias, tipo); equipamentos (POS, KDS, bump bar, servidor, impressoras; liga ao item "Separação de equipamentos" do checklist); rede (ID CTF/SiTef e IP ligados aos itens "ID SiTef" e "IP" do checklist, concentradores TEF, IPs das impressoras); fiscal (só "conferido", aviso "O ZAMP não guarda o valor; peça ao time fiscal"); loja de referência (busca entre as lojas do Mapa; obrigatória); acessos BK Office (só a regra de formação, com aviso de que o ZAMP não guarda senha).
- Faixa "Padrões aplicados" (somente leitura) e Arredondar com o motivo.
- Modal dos campos opcionais; "Marcar como enviada" (com data) e "Reabrir".
- Variação Starbucks (Netlogic, sem prazo e-Deploy, campos e responsável por definir).
- Estados: vazio e sem inauguração ("Defina a inauguração").
Referências: telas Ficha da loja, Entrega da loja e Regras de prazo em zamp-app/src/telas/.
Saída: handoff/5.3a-horse-loja/ (figma.md, depois png/)
```

### 5.3b Painel HORSE

```
Agente: designer-figma
Tela: Painel HORSE (/horse)
Objetivo: ver todas as lojas por situação da HORSE e o prazo de envio.
Destino no Figma: página "5.3b Painel HORSE"
Estados e ações: cabeçalho com eyebrow; KPIs clicáveis como filtro (Aguardando dados, Pronta para envio, Enviada, Atrasadas); filtros por marca e situação e busca; lista (marca, número, nome, UF, inauguração, situação, "faltam N itens", prazo com selo vence em breve/vencido, botão Abrir); estados "Defina a inauguração", Starbucks "Netlogic (sem prazo e-Deploy)" e vazio.
Referências: Mapa de lojas, Lojas, Agenda e Relatório em zamp-app/src/telas/; KPIs em zamp-app/src/estilos/indicadores.css.
Saída: handoff/5.3b-painel-horse/ (figma.md, depois png/)
```

### 5.3c Ficha da loja

```
Agente: designer-figma
Tela: ajuste na Ficha da loja (/lojas/:id)
Objetivo: mostrar a situação da HORSE e dar acesso à tela 5.3a.
Destino no Figma: página "5.3c Ficha da loja (HORSE)"; reaproveitar os frames da página da 5.1
Estados e ações: cartão "HORSE" (situação, faltam N itens, prazo, botão Abrir); campos opcionais no cartão de dados (razão social, nome fantasia, CNPJ, inscrição estadual, divisão), com "Não informado" quando vazios.
Referências: zamp-app/src/telas/ficha-loja/ e zamp-app/src/telas/lojas/.
Saída: handoff/5.3c-ficha-horse/
```

### 5.3d Regras de prazo

```
Agente: designer-figma
Tela: ajuste em Regras de prazo (aba dentro da Agenda, conforme a 5.11)
Objetivo: renomear o prazo e-Deploy como prazo de envio da HORSE.
Destino no Figma: página "5.3d Regras de prazo (HORSE)"; reaproveitar a página da 5.6
Estados e ações: cartão "Prazo de envio da HORSE (e-Deploy)", texto de que vale para Burger King e Subway, valor padrão 9 dias úteis (D-9), editável, com ação para restaurar o padrão; estados padrão e ajustado.
Referências: zamp-app/src/telas/regras-prazo/
Saída: handoff/5.3d-regras-prazo/
```

### 5.3e Relatório

```
Agente: designer-figma
Tela: ajuste no Relatório
Objetivo: mostrar a HORSE por situação.
Destino no Figma: página "5.3e Relatório (HORSE)"; reaproveitar a página da 5.10
Estados e ações: cartão "HORSE por situação" (aguardando, pronta, enviada), na tela e na versão de impressão A4.
Referências: zamp-app/src/telas/relatorio/
Saída: handoff/5.3e-relatorio-horse/
```

### 5.3f Início

```
Agente: designer-figma
Tela: ajuste no "Hoje e amanhã" do Início
Objetivo: avisar quando uma HORSE está perto do prazo.
Destino no Figma: página "5.3f Início (HORSE)"; reaproveitar a página da 5.5
Estados e ações: linha "HORSE vence em breve" no padrão das demais; claro e escuro.
Referências: zamp-app/src/telas/inicio/
Saída: handoff/5.3f-inicio-horse/
```

## 6. Pendências para o usuário

- Responsável pelos campos da HORSE Starbucks (Netlogic), indefinido nos procedimentos.
- Resíduo possível da página "5.3 Painel HORSE" no Figma, de uma tentativa anterior do agente do Claude: não vale como modelagem; o Codex deve ignorá-la ou removê-la.

## 7. Andamento

| Subfase | Modelagem | Aprovada | Código | Validador | Validada |
| ------- | --------- | -------- | ------ | --------- | -------- |
| 5.3a | feita (Codex) | sim, 11/12/2026 | em andamento | no fim da 5.3 | no fim da 5.3 |
| 5.3b | feita (Codex) | sim, 11/12/2026 | em andamento | no fim da 5.3 | no fim da 5.3 |
| 5.3c | feita (Codex) | sim, 11/12/2026 | em andamento | no fim da 5.3 | no fim da 5.3 |
| 5.3d | feita (Codex) | sim, 11/12/2026 | em andamento | no fim da 5.3 | no fim da 5.3 |
| 5.3e | feita (Codex) | sim, 11/12/2026 | em andamento | no fim da 5.3 | no fim da 5.3 |
| 5.3f | feita (Codex) | sim, 11/12/2026 | em andamento | no fim da 5.3 | no fim da 5.3 |
