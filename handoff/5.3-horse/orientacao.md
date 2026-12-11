# Orientação 5.3: Painel HORSE (Claude para o Codex)

Criado em 11/12/2026. Fonte da verdade do escopo: `PLANO_IMPLEMENTACAO.md` (item 5.3). Este arquivo organiza o trabalho entre quem modela e quem codifica.

## 1. Papéis

| Quem | Faz | Não faz |
| ---- | --- | ------- |
| **Codex** | Modelagem das telas (somente 1440, claro e escuro) de cada subfase e entrega do material para aprovação | Não escreve código do app |
| **Frontend** | Implementa só o que o usuário aprovou, com testes; roda tsc, eslint, prettier e a suíte | Não decide produto nem modela |
| **Usuário** | Aprova a modelagem de cada subfase, valida na aplicação e autoriza commit e push | n/a |

Sem aprovação da modelagem, não há código. Commit e push só com autorização expressa do usuário. Detalhes do fluxo: seção "Fluxo obrigatório" do plano. Entrega do Codex, por subfase, conforme `handoff/LEIA-ME.md`: `handoff/5.3-horse/figma.md` (link do Figma com node-id de cada frame e pendências), `handoff/5.3-horse/png/` (1440, claro e escuro, só depois da aprovação) e `handoff/5.3-horse/validacao.md` (relatório do visual-validator). O Claude só lê essas entregas; este arquivo de orientação é a exceção, escrito a pedido do usuário em 11/12/2026.

## 2. O que é a HORSE

Documento enviado à e-Deploy para criar o ambiente lógico de novas lojas Burger King e Subway. Starbucks tem HORSE própria, enviada à Netlogic (sem prazo e-Deploy).

Categorias de informação: dados cadastrais; funcionamento; acessos BK Office; equipamentos; rede; fiscal; loja de referência; tributação; configurações adicionais.

## 3. Decisões aprovadas (11/12/2026)

1. HORSE vale para Burger King e Subway (e-Deploy). Starbucks entra no painel sem prazo e-Deploy. Conflito conhecido: o procedimento `PROC-ZT-HORSE-BK` manda ignorar o bloco BK Office e o treinamento diz que Subway usa StorePulse3S; o usuário decidiu seguir o documento HORSE recebido.
2. Prazo de envio = prazo e-Deploy das Regras de prazo, **D-9** (9 dias úteis antes da inauguração). O cartão passa a se chamar "Prazo de envio da HORSE (e-Deploy)". Pendente: usar 9 como valor padrão ou digitar na tela (perguntado ao usuário; até resposta, não assumir padrão).
3. Campos opcionais, que não barram a HORSE: razão social, nome fantasia, CNPJ, inscrição estadual, divisão da loja.
4. Credenciais e fiscal (usuário e senha BK Office, SID Token, CSC, certificado): o ZAMP guarda só "conferido", **nunca o valor**. Usuário e senha aparecem só como regra de formação: usuário "pos" + divisão; senha "@l" + divisão (minúsculas).
5. Situações: **Aguardando dados**, **Pronta para envio**, **Enviada**.
6. Loja de referência (BK number e nome) é obrigatória para ficar "pronta".
7. Projeto Arredondar derivado do estado: Sim em SP, RJ, MG, ES, RS, GO, PE, MA; Não nos demais.
8. Padrões exibidos sem digitação: modelo fiscal NFC, SID Token 2, tributação Lucro Real, OP Wi-Fi Sim, interface de preços Sim, hora de bloqueio por tempo 0.
9. Tela nova sem item no menu lateral (regra da Fase 4); acesso pelo cartão HORSE da ficha. A entrada no menu fica para a 5.11.

Situação calculada: **Pronta** = itens obrigatórios conferidos + loja de referência definida. Razão social, nome fantasia, CNPJ, inscrição estadual e divisão **não** entram como obrigatórios. **Enviada** = marcação manual com data, com opção "Reabrir".

## 4. Subfases (do mais complexo ao mais simples)

Cada subfase segue: modelagem (Codex) → aprovação → frontend → validação do usuário. Uma por vez, nesta ordem.

### 5.3a HORSE da loja (`/lojas/:id/horse`)

**Modelagem (Codex):**
- Resumo: marca, loja, situação, prazo de envio, destino (e-Deploy ou Netlogic).
- Lista "O que falta" no topo.
- 7 blocos, cada item Pendente/Conferido: dados cadastrais; funcionamento (24h, horários, dias, tipo); equipamentos (POS, KDS, bump bar, servidor, impressoras); rede (ID CTF/SiTef, IP, concentradores TEF, IPs das impressoras); fiscal (só "conferido", aviso "O ZAMP não guarda o valor; peça ao time fiscal"); loja de referência (busca entre as lojas do Mapa); acessos BK Office (só a regra de formação, com aviso).
- Faixa "Padrões aplicados" (somente leitura); Arredondar com o motivo.
- Modal dos campos opcionais; "Marcar como enviada" (com data) e "Reabrir".
- Variação Starbucks (Netlogic, sem prazo e-Deploy, campos e responsável por definir).
- Estados: vazio, sem inauguração.

**Frontend:**
- Tipos e serviço novos (conferências, loja de referência, campos opcionais, situação calculada, data de envio), gravação no navegador por `src/servicos/` como as demais telas.
- Ligação com itens do checklist: "Separação de equipamentos", "ID SiTef", "IP" (leitura de `servicos/checklist-servico.ts`).
- Rota, teste da situação calculada, do Arredondar por UF e de que nenhum valor sigiloso é gravado.
- Atualizar o teste de `telas/checklist/Checklist.test.tsx` que afirma que HORSE não aparece, se a modelagem pedir link.

### 5.3b Painel HORSE (`/horse`)

**Modelagem:** cabeçalho com eyebrow; KPIs clicáveis (Aguardando dados, Pronta para envio, Enviada, Atrasadas); filtros por marca e situação e busca; lista (marca, número, nome, UF, inauguração, situação, "faltam N itens", prazo com selo vence em breve/vencido, botão Abrir); estados "Defina a inauguração", Starbucks sem prazo, vazio.

**Frontend:** tela, filtros, leitura do prazo e-Deploy por `prazoEDeploy` em `servicos/regras-prazo-servico.ts`.

### 5.3c Ficha da loja

**Modelagem:** cartão "HORSE" (situação, faltam N itens, prazo, botão Abrir) e campos opcionais no cartão de dados ("Não informado" quando vazios).

**Frontend:** cartão e campos novos em `Loja` (`tipos/loja.ts`), cadastro e edição.

### 5.3d Regras de prazo

**Modelagem:** cartão "Prazo e-Deploy" renomeado "Prazo de envio da HORSE (e-Deploy)", com texto de que vale para Burger King e Subway e D-9 como exemplo.

**Frontend:** renomear em `telas/regras-prazo/` (RegrasPrazo, PartesRegras, FormularioRegra) e ajustar `RegrasPrazo.test.tsx`. A chave interna `e-deploy` não muda.

### 5.3e Relatório

**Modelagem:** cartão "HORSE por situação".

**Frontend:** contagens em `servicos/relatorio-servico.ts` e na impressão A4.

### 5.3f Início ("Hoje e amanhã")

**Modelagem:** linha "HORSE vence em breve".

**Frontend:** leitura do prazo em `servicos/hoje-amanha-servico.ts`.

## 5. Critérios de aceite (todas as subfases)

- Só desktop 1440, claro e escuro; sem celular nas telas novas.
- Menu lateral e barra superior inalterados.
- Nenhum valor de senha, SID Token, CSC ou certificado é pedido, gravado ou exibido.
- Campos opcionais nunca impedem "Pronta para envio".
- Loja sem loja de referência nunca fica "Pronta".
- Starbucks nunca recebe prazo e-Deploy.
- tsc, eslint, prettier, build e suíte passando.

## 6. Fora do escopo

Guardar valores de senha, SID Token, CSC e certificado; gerar o arquivo da HORSE; enviar à e-Deploy por e-mail ou API; mudar o menu lateral.

## 7. Pendências para o usuário

- Prazo D-9 como valor padrão no cartão ou digitado na tela.
- Responsável pelos campos da HORSE Starbucks (Netlogic), ainda indefinido nos procedimentos.

## 8. Andamento

| Subfase | Modelagem | Aprovada | Código | Validada |
| ------- | --------- | -------- | ------ | -------- |
| 5.3a | pendente | não | não | não |
| 5.3b | pendente | não | não | não |
| 5.3c | pendente | não | não | não |
| 5.3d | pendente | não | não | não |
| 5.3e | pendente | não | não | não |
| 5.3f | pendente | não | não | não |

Obs.: uma tentativa anterior de modelar no Figma pelo agente do Claude foi interrompida; o que ficou no arquivo (página "5.3 Painel HORSE") não foi verificado e não vale como modelagem.
