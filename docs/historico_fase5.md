# Histórico da Fase 5 e detalhes de referência

**Criado em:** 10/12/2026

Material movido de `PLANO_IMPLEMENTACAO.md` para deixá-lo curto. Nada foi apagado: o plano traz só o estado atual e o que falta; aqui ficam as decisões, os links do Figma, as divergências e as pendências de baixa prioridade. Para o detalhe da Fase 4: `docs/historico_fase4.md`.

Conteúdo: registros de "Onde parei" da 5.7b e 5.7c; subfases concluídas da Fase 2; entradas completas dos itens 5.1, 5.2 e 5.4; decisões e estado de 5.2, 5.1, 5.6, 5.7 e 5.7b; divergências intencionais em relação ao protótipo; decisões D1 a D9; pendências de baixa prioridade e observações.

---

## Registros de "Onde parei" (5.7b e 5.7c)

- **5.7b Mapa com nova disposição (09/12/2026):** modelagem aprovada e IMPLEMENTADA em 09/12/2026 (commit `9b13518`), conforme a seção "5.7b Mapa com alertas: nova disposição". Suíte: 77 arquivos, 1128 testes ok, 4 ignorados; tsc, eslint e prettier ok. `LojasAlertas.tsx` e `ListaEstados.tsx` foram removidos (sem uso). **Validação manual do usuário PENDENTE.** Mudanças de comportamento: estado único na URL (`?uf=`), sem `uf` abre no estado mais grave, clicar de novo volta ao Brasil todo; mapa mostra alertas por estado (cor por gravidade); abas no lugar do select de situação. Mapa no 1440 com SVG até 450px e cartão de ~640px (decisão j). Não conferido: 768px, 320px, Firefox, leitor de tela e carregando em 390. Divergências do Figma: rótulo sem "· ANTIGO MAPA", rodapé de regras mais completo, selo CH-xxxx com 44px no celular, vazio/sem alerta/carregando abrem em "Brasil todo". **Próximo passo:** usuário valida e aponta divergências; frontend corrige só o apontado. Depois, 5.8 Importação de planilha ou retomar a 5.3.
- **5.7c Ajustes do Mapa (09/12/2026):** após validar a 5.7b, o usuário pediu ajustes; modelagem aprovada no Figma (página "5.7c Ajustes do Mapa", id 248:2; frames 248:3, 248:590, 248:1177, 248:1764, 248:2351, 248:2771) e IMPLEMENTADA. Mapa único com `tom` azul (lojas), vermelho (Vencidos) e marrom (Vence em breve), mesmas faixas 0, 1, 2–3, 4–9, 10+; ao entrar não há estado selecionado (sem `uf` = Brasil todo) e a linha de baixo mostra "Lojas do Brasil todo" e "Alertas do Brasil todo"; com filtro Vencidos ou Vence em breve, clicar no estado mostra só ele e clicar de novo volta a todos; alertas filtrados também pelo tipo do filtro; select "Ordenar:" (padrão: mais antigos primeiro); botão "Ver a lista dos 27 estados" removido; ícone da "Pendência de implantação" trocado por prancheta com exclamação (nome mantido). Suíte: 77 arquivos, 1136 testes ok, 4 ignorados; tsc, eslint e prettier ok. Divergências conhecidas: texto "Toque de novo para ver todos" sob os KPIs de alerta (não está no Figma); fundo do KPI ativo levemente azulado; "Em implantação" também pinta o mapa de azul. Não conferido: 768px, 320px, tema escuro, Firefox. **Validação manual do usuário FEITA E APROVADA.**
- **Ajuste de tamanho do mapa (10/12/2026, commit `6739072`):** o SVG do mapa passou de 250px para 560px no 1440 (520px de 701 a 1279px; 420px no celular), colunas `1,6fr 1fr` e altura mínima da linha de 700px; "Estados com alertas" ficou mais estreito e rola por dentro. Só `alertas-mapa.css`. Suíte: 77 arquivos, 1136 testes ok, 4 ignorados.
- Observação: o caminho `/tmp/claude-1000/...` citado na 5.7b abaixo era de uma sessão antiga; os PNGs podem ser re-exportados dos nodes pelo designer-figma.

---

## ✅ Subfases concluídas (Fase 2)

Commits por tela: `docs/historico_fase4.md`.

- **Biblioteca e Detalhe (2.1, 2.6):** refeitas em 05/12/2026 com Favoritos e Recentes; validadas pelo usuário.
- **Mapa e Implantações (2.2, 2.5):** 03 e 04/12/2026; ajustes da 2.5 (9 de 9) validados pelo visual-validator; validação manual pendente.
- **Sistemas e Início (2.3):** validados pelo usuário em 04/12/2026; em 07/12/2026, gravações relacionadas, cartões e KPIs clicáveis.
- **Demandas e Guia de uso (2.4):** 04/12/2026; validação manual pendente.
- **Novo procedimento (2.6b, `/cadastro`):** 05/12/2026; T1 a T5b integrados à Biblioteca e ao Detalhe; validação manual pendente.
- **Gravações (2.8a):** 07/12/2026; lista, detalhe com capítulos e transcrição, indicadores clicáveis.
- **Barra "Seções da Biblioteca" (G6, 07/12/2026):** em `/biblioteca`, `/sistemas`, `/gravacoes` e `/dados` (inclusive detalhes); contadores 33, 10, 4 e 17; "Mapa visual" fora; aprovada, inclusive a rolagem a 390 e 320px.

---

## 🆕 Fase 5: detalhe por item

### Entradas completas dos itens 5.1, 5.2 e 5.4 (como estavam no plano)

> Atualização de 10/12/2026: a 5.2 foi validada manualmente pelo usuário; o texto "validação manual PENDENTE" abaixo é o registro de 08/12/2026.

- **5.1 Ficha da loja** (tela nova, rota `/lojas/:id`; sem item no menu, por causa da regra da Fase 4; acesso por link a partir do Mapa e de Implantações). Dependência: nenhuma. Status: ✅ Concluída e aprovada pelo usuário em 08/12/2026 (modelagem, implementação, validação visual e manual); enviada na branch `feature/fase5-novas-telas` (commits `8398ce7` e `875d564`). Link "Abrir ficha" com ícone "+" em Mapa e Implantações. Cartões Procedimentos, Checklist e Fornecedores usam dados fictícios somente leitura até a 5.2 e a 5.4.
  - Figma: https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp (página "5.1 Ficha da loja"). Decisões aprovadas na subseção abaixo. Sem back-end; gravação no navegador por `src/servicos/`.
  - Dados: marca, número da loja, cidade, UF, tipo de projeto (abertura, reimagem, reforma, realocação, desmobilização), data de inauguração e montadora.
  - Vários chamados por loja, cada um ligado a um item, com número e data.
  - Checklist, fornecedores e procedimentos relacionados.
- **5.2 Checklist de abertura.** Dependência: 5.1 ✔. Status: 🟡 IMPLEMENTADA em 08/12/2026 e aprovada pelo visual-validator (Modo C, revalidação final; 3 ajustes baixos do estado vazio e do esqueleto aplicados depois, sem nova passada). **Validação manual do usuário PENDENTE.** Commits `74a1ab8` e o seguinte (ajustes do vazio e do esqueleto). Modelagem aprovada (Modo B) no Figma https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp (página "5.2 Checklist de abertura"). Rota `/lojas/:id/checklist`; código em `zamp-app/src/telas/checklist/`, regras em `utilitarios/checklist-regras.ts`, serviço em `servicos/checklist-servico.ts` (chave `zamp.checklists.v1`). Decisões de 08/12/2026: KPIs contam só itens aplicáveis (excluem "Não necessário"; concluídos + em aberto = total; vencidos é subconjunto de em aberto); excluir o checklist exclui os chamados ligados; "Gerar checklist" fica no estado vazio; borda de campo da 5.2 usa `--cor-campo` (#7f83a0 claro), a 5.1 mantém `--ficha-borda-campo`; "vence em breve" = até 2 dias (constante `DIAS_VENCE_EM_BREVE`); alvos de 44px até 768px. Pendências: conferir a ficha 5.1 a 768px (breakpoint de toque passou de 700 para 768px); esqueleto de carregamento e rolagem do modal a 390px sem comparação visual; PNGs de modais no Figma exportados com Total antigo (9). Para validar: Implantações ou Mapa de lojas > "Abrir ficha" em Loja Vila Nova (`loja-003`) > cartão Checklist de abertura > "Ver checklist completo"; atalhos `/lojas/loja-003/checklist` (preenchido), `/lojas/loja-001/checklist` (vazio), `/lojas/loja-004/checklist` (vazio com 1 chamado). Conferir também a borda dos campos em Implantações, Mapa e menu (`--cor-campo` ficou mais escuro no claro para todo o app) e a ficha 5.1 a 768px. Fora do escopo, já existentes: itens do menu e Buscar com 43px a 768/390, "Fidax · Caderno" 34px.
  - Modelo por marca, gerado no cadastro da loja.
  - Situações: pendente, solicitado, concluído, não necessário.
  - Itens: e-mail da loja, documento do ambiente, IP, ID SiTef, links, separação de equipamentos, celular, notebook e impressora (Simpress).
  - Prazos e dependências (ex.: HORSE aguardando ID SiTef).
- **5.4 Agenda de fornecedores** (tela nova). Dependência: 5.1. Status: ✅ Implementada em 09/12/2026 (modelagem aprovada, visual-validator Modo C aprovado, B3 aceito, B4 e B5 mantidos). Figma: https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp (página "5.4 Agenda de fornecedores", node 61:2). Rota `/agenda-fornecedores` (sem item no menu; acesso pelo cartão Fornecedores da ficha); código em `zamp-app/src/telas/agenda-fornecedores/`, regras em `utilitarios/agenda-regras.ts`, serviço em `servicos/agenda-servico.ts` (chave `zamp.agenda.v1`). A agenda é a fonte única; o cartão Fornecedores da ficha deriva dela. Fora do escopo: atalho no Início (5.5), exclusão em cascata ao apagar loja (hoje "Loja removida"), regras de prazo (5.6). Suíte: 65 arquivos, 1009 testes ok, 4 ignorados.
  - Visão diária e semanal por fornecedor e montadora.
  - Situações: a agendar, agendado, concluído.
  - Datas informadas manualmente até a 5.6.

### 5.2 Checklist de abertura: decisões aprovadas em 08/12/2026

- Tela própria `/lojas/:id/checklist`, aberta pelo link "Ver checklist completo" do cartão da ficha, que vira resumo (contagens e próximos itens). Sem item no menu.
- Modelo único com os 9 itens para todas as marcas e todos os tipos de projeto; cada item pode ser "Não necessário" por loja. Sem adicionar/remover itens, sem modelo por marca (regra da Subway não decidida) e sem edição de modelos.
- Situações iguais às da ficha: pendente, solicitado, concluído, não necessário.
- Prazo digitado à mão (opcional), com destaque de "vence em breve" e "vencido" e um "Prazo sugerido" de exemplo; o cálculo real pela inauguração fica para o 5.6 (prazo e-Deploy e validade do cronograma em aberto).
- Dependências só informativas (ex.: "Aguardando: ID SiTef"), sem bloqueio. HORSE aparece só no painel 5.3.
- Coexiste com as pendências de Implantações (sem alterá-las). Sem controle por papel agora: perfis e permissões serão tratados no back-end.
- Observação curta por item (até 200 caracteres), com aviso para não registrar senhas, tokens ou dados pessoais. Histórico só com "Atualizado em DD/MM/AAAA".
- Situação editada direto na linha; modal "Editar item" para prazo e observação. Não regera: só "Excluir checklist" com confirmação (avisa os chamados ligados). Chamados continuam exigindo checklist gerado.

### 5.1 Ficha da loja: decisões aprovadas em 08/12/2026

- Dados: marca, número, cidade, UF, tipo de projeto, data de inauguração e montadora (opcional).
- Tipo de projeto com 5 selos: Abertura (primária), Reimagem (info), Reforma (aviso), Realocação (ciano #067E9B, selo cheio, texto branco), Desmobilização (perigo). Selos suaves, exceto Realocação. Chips de sistema em 6 tons (sc0 a sc5), texto branco.
- Fundo escuro plano. Botão Voltar dinâmico ("Voltar ao Mapa de lojas" ou "Voltar para Implantações", conforme a origem).
- Chamados exigem checklist gerado. "Adicionar chamado" fica desabilitado, com a dica "Crie o checklist da loja para cadastrar chamados.", enquanto não houver checklist. Item obrigatório (vem do checklist). Número digitado (placeholder CH-0000), único por loja ("Já existe um chamado com este número nesta loja."). Data obrigatória e válida. Chamado sem situação (só número, item e data). Editar e excluir por linha (confirmação "Esta ação não pode ser desfeita.", padrão do diálogo de Implantações).
- KPI de fornecedores: "agendados ou concluídos". KPIs 2x2 em 768 e 390. Ordem dos cartões em todas as larguras: Dados do projeto, Chamados, Procedimentos relacionados, Checklist de abertura, Fornecedores.
- Modais: borda de campo de 1,5px em cor neutro (≥3:1); asterisco vermelho e legenda "* Campo obrigatório"; botão de envio desabilitado também com erro de validação visível; select abre para cima se faltar espaço; a 390px, max-height com rolagem e margem de 16px.
- Estados: preenchido, vazio, carregando (esqueleto resumido, `aria-busy`) e erro ("Loja não encontrada"). Hover e foco não modelados: usar o padrão do projeto.

### 5.6 Regras de prazo: decisões e estado (09/12/2026)

- Modelagem aprovada no Figma https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp (página "5.6 Regras de prazo", node 179:2; tela principal 179:3, 179:485, 179:967, 179:1486; modais 186:2, 187:2, 187:2170, 187:4274, 187:6390; estados 193:2, 193:561, 193:1056, 193:6330; checklist 195:2; agenda 195:1790). Rota `/regras-prazo` (sem item no menu; acesso pela ficha da loja, pelo checklist e pela agenda). Código em `zamp-app/src/telas/regras-prazo/`, regras puras em `utilitarios/prazo-regras.ts`, serviço em `servicos/regras-prazo-servico.ts` (chave `zamp.regras-prazo.v1`, carga inicial vazia em `dados/regras_prazo.json`).
- Decisões: regra = item ou fornecedor + N dias úteis antes da inauguração (calendário brasileiro, só feriados nacionais; Carnaval e Corpus Christi fora); regras padrão globais e ajuste por loja; lista fixa, sem "Nova regra"; prazo e-Deploy e validade do cronograma editáveis e sem valor padrão (nada é calculado enquanto indefinidos); validade global, em dias corridos; e-Deploy em dias úteis; prazo digitado à mão vira "Ajustado manualmente" e nunca é sobrescrito, com "Restaurar prazo calculado"; loja sem inauguração: "Defina a inauguração"; mudança de inauguração: pergunta "Recalcular prazos?" (só os não ajustados); Salvar sempre habilitado, validação ao salvar; prévia mostra data e situação.
- Integrações: o "Prazo sugerido" fixo do checklist foi substituído pelo prazo calculado; a agenda mostra "Sugestão" com "Usar sugestão".
- Aceito: coluna "Fornecedor ou área" com catálogo fixo fictício; grupo da agenda mostra 3 regras (um por fornecedor), contra 4 no Figma.
- Remodelagem dos cartões (09/12/2026, aprovada pelo usuário): cartões "Prazo e-Deploy" e "Validade do cronograma" e estado vazio redesenhados no padrão do Mapa de lojas (Figma, página "5.6 Regras de prazo", área nova y≥33000, nodes 204:702 a 204:1392); sem borda tracejada, valor em Roboto Slab, botões primário/secundário por estado, insígnia de situação do cronograma; implementado em `telas/regras-prazo/PartesRegras.tsx` e `regras-prazo.css`.
- Pendências: o Início ("Hoje e amanhã", 5.5) ainda usa só o prazo digitado; nenhuma outra tela consome o e-Deploy; valores reais de dias a informar pelo usuário; a implementação passou por duas rodadas de correção contra o Figma e não teve a passada final do validador, por decisão do usuário; esta última rodada não foi conferida em navegador (contraste do selo no escuro, tabela e prévia a 390, modal da validade).

### 5.7 Alertas no Mapa: decisões e estado (09/12/2026)

- Figma https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp, página "5.7 Alertas no Mapa" (nodes 208:3, 208:301, 208:599, 208:780, 208:961, 208:1089, 213:138, 213:275, 214:2; estados 211:* e 212:*).
- Alerta = ação pendente vencida ou que vence em até 2 dias (mesmo critério da 5.5). Fontes: pendências de Implantações (por prazo; e TODA pendência crítica aberta de loja ativa, independente da data: sem prazo ou com prazo distante vira nível "Vence em breve" com o rótulo "Crítica · sem prazo" ou "Crítica · prazo DD/MM/AAAA", decisão do usuário em 09/12/2026), itens do checklist (prazo digitado ou calculado), agendamentos "a agendar" com data, prazos calculados por fornecedor (5.6; só lojas em implantação e sem agendamento do fornecedor). Chamado é só selo CH-xxxx nos itens do checklist. Encerradas e pausadas ficam fora.
- Código: regras em `utilitarios/alertas-regras.ts`, serviço `servicos/alertas-servico.ts`, UI em `telas/mapa-lojas/` (SecaoAlertas, FaixaAlertas, EstadosAlertas, LojasAlertas, PainelAlertas, ItemAlerta, EsqueletoAlertas, alertas-mapa.css). UF, filtro e painel ficam na URL (`/mapa?uf=SP&nivel=vencido&painel=1`). Destinos recebem `state.voltarAoMapa` e mostram "Voltar ao Mapa" (`componentes/VoltarAoMapa`); Implantações abre a loja por `?loja=<id>`; checklist destaca o item (`state.itemId`).
- Início (5.5) passou a usar o prazo calculado (`prazoCalculadoDaLoja`, regra única).
- Divergências conhecidas: o Mapa mantém o conteúdo anterior (KPIs de lojas, mapa de lojas e painel de cadastro) abaixo dos alertas; a ficha não tem "cartão de prazos", então o destino do prazo calculado realça o cartão Fornecedores; o selo CH aparece só em itens do checklist (o Figma mostra também em pendência e agendamento); mapa do Brasil dos alertas é compacto (150px); tela cheia no celular vale até 1279px. Essas divergências de layout (ordem da página, mapa compacto, recuo) são tratadas pela 5.7b abaixo.

### 5.7b Mapa com alertas: nova disposição (09/12/2026)

- **Motivo:** após validar a 5.7 na aplicação, o usuário pediu a remodelagem do layout. O conteúdo antigo do Mapa (KPIs, mapa do Brasil, painel de lojas e cadastro) ficou abaixo dos alertas, havia recuo lateral grande e as listas cresciam demais.
- **Figma:** arquivo https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp, página "5.7b Mapa com alertas (nova disposição)" (id 220:2). Use links no formato com nome no caminho: https://www.figma.com/design/Ozq6NPbloa7QPlptjHrqGp/Document?node-id=<a>-<b>. Atenção: existe também a página "5.7 Alertas no Mapa" (208:2), que é a versão ANTERIOR e substituída, e 24 frames anteriores (211:_, 212:_, 213:*, 214:2) estão perdidos na página "5.1 Ficha da loja" em y >= 27163; não usar como referência.
- **Frames aprovados** (node-id, nome curto, PNG v2 em `/tmp/claude-1000/s/146377212839/scratchpad/export57b/`):
  - 220:3 principal 1440 claro (`principal_1440_claro_v2.png`)
  - 220:535 principal 1440 escuro (`principal_1440_escuro_v2.png`)
  - 220:1067 principal 390 claro (`principal_390_claro_v2.png`)
  - 220:1432 principal 390 escuro (`principal_390_escuro_v2.png`)
  - 220:1797 painel de alertas em tela cheia 390 claro (`painel-tela-cheia_390_claro.png`)
  - 220:1984 painel em tela cheia 390 escuro (`painel-tela-cheia_390_escuro.png`)
  - 221:2 vazio 1440 claro (`vazio_1440_claro_v2.png`); 221:750 vazio 390 claro (`vazio_390_claro_v2.png`)
  - 221:24 sem alerta 1440 claro (`sem-alerta_1440_claro_v2.png`); 221:772 sem alerta 390 claro (`sem-alerta_390_claro_v2.png`)
  - 221:354 carregando 1440 claro (`carregando_1440_claro_v2.png`); 221:1063 carregando 390 claro (`carregando_390_claro_v2.png`)
  - Observação: a pasta do scratchpad pode ser apagada; se faltar, re-exportar dos nodes acima. Somente o designer-figma tem ferramenta Figma; o orquestrador não tem.
- **Disposição aprovada (1440), de cima para baixo:**
  - Cabeçalho: eyebrow "OPERAÇÃO", título "Mapa de lojas" em Roboto Slab Bold 34px no 1440 e 28px no 390, descrição original "Onde estão as lojas atendidas, estado por estado. Clique em um estado para ver as lojas ou cadastrar uma nova." e botão "Cadastrar loja".
  - Uma linha com os 4 KPIs do Mapa antigo (Lojas, Estados atendidos, Ativas, Em implantação; rótulo de grupo "Resumo das lojas") e, ao lado, os totais Vencidos / Vence em breve (rótulo "Alertas pendentes"), que continuam sendo o filtro.
  - Linha com o cartão "Lojas por estado" (mapa do Brasil com cor por gravidade, legenda Vencido / Vence em breve / Sem alerta e botão "Ver a lista dos 27 estados") à esquerda e o cartão "Estados com alertas", com rolagem interna, à direita.
  - Linha final com "Lojas em <estado>" à esquerda (chip da UF, busca, abas Todas/Ativas/Em implantação, lista com rolagem e botão "Cadastrar loja em <UF>") e "Alertas em <estado>" à direita (contagem total, vencidos e vencem em breve, legenda de ícones por fonte, lista com rolagem e rodapé com as regras).
  - Recuo lateral de 24px, sem largura máxima, só nesta tela. Alturas do Figma: mapa e "Estados com alertas" 440px; painéis de baixo 500px.
- **Itens de alerta compactos:** ícone da fonte no lugar do eyebrow (pendência de implantação = bandeira; item de checklist = checklist; agendamento a agendar = calendário; prazo calculado = relógio), com o nome completo no aria-label e em tooltip; linha de meta "Loja · cidade · data DD/MM/AAAA · atraso"; selo de gravidade; selo CH-xxxx quando houver. A legenda dos 4 ícones fica no painel de alertas. O tooltip aparece só com mouse ou foco, posicionado sem cobrir texto; no toque valem a legenda e o aria-label.
- **Mapa:** UM só mapa do Brasil. Reutilizar o componente real `componentes/MapaBrasil` (contornos em `componentes/mapa-brasil-contornos.ts`, que já aceita cor por gravidade) e REMOVER o mapa compacto da seção de alertas. O mapa do Figma foi refeito com os contornos reais, mas serve só de referência de cor e posição; vale o componente. O quadro do mapa tem fundo (cor/cartao com borda) como o componente real.
- **Celular (390):** coluna única; 4 KPIs em grade 2x2 e 2 totais de alertas; mapa; "Estados com alertas" com rolagem; "Lojas em <estado>" inline com rolagem e ações ficha/editar/excluir em 44px; botão fixo "Ver N alertas de <estado>" abre o painel de alertas em TELA CHEIA (voltar 44px, totais como filtro, legenda, lista, "Voltar ao Mapa"). O painel de alertas não fica inline no 390. Alvos de 44px até 768px; a tela cheia no celular segue valendo até 1279px conforme a 5.7, salvo ajuste.
- **Estados:** vazio (sem lojas: cartão "Nenhuma loja cadastrada ainda" com botão "Cadastrar a primeira loja"; a seção de alertas não aparece), sem alerta (totais 0/0, mapa neutro), carregando (esqueletos nos totais, em Estados com alertas e na lista de alertas) e preenchido. No Figma, vazio, sem alerta e carregando existem só em tema claro; no escuro seguir os mesmos tokens.
- **Decisões aprovadas pelo usuário em 09/12/2026** (ele respondeu "Está aprovado" às propostas recomendadas):
  - (a) Erro: manter a mensagem atual por seção ("Não foi possível carregar..."), para o erro de alertas não esconder o Mapa antigo.
  - (b) Alertas em lista plana, ordenada por loja e data, sem cabeçalho "Loja X (n)".
  - (c) Remover a coluna "Lojas com alerta" da 5.7; o painel de lojas do estado ocupa o lugar.
  - (d) Sem estado selecionado, mostrar alertas do Brasil todo com a UF em cada linha (comportamento atual).
  - (e) Manter "Ver a lista dos 27 estados" sob o mapa e também acionável pelo KPI "Estados atendidos".
  - (f) Tooltip só com mouse ou foco.
  - (g) Alturas 440/500 mantidas.
  - (h) Quadro do mapa com fundo e borda mantido.
  - (i) Título em 34px (1440) e 28px (390).
  - (j) No 1440, aumentar o mapa (cartão mais alto) para as siglas ficarem legíveis. Este ajuste NÃO está no Figma: o frontend aplica na implementação mantendo o padrão visual e avisa a medida usada.
- **O que NÃO muda:** regras de alerta, fontes, filtros (totais como filtro), destinos dos cliques, "Voltar ao Mapa", estados vazio/sem alerta/carregando, pendência crítica sempre alerta, cadastro/edição/exclusão/ficha da loja e testes existentes (devem continuar passando). A URL continua guardando UF, filtro e painel (`/mapa?uf=SP&nivel=vencido&painel=1`).
- **Código a mexer (referência):** `zamp-app/src/telas/mapa-lojas/` (MapaLojas.tsx, SecaoAlertas.tsx, FaixaAlertas.tsx, EstadosAlertas.tsx, LojasAlertas.tsx, PainelAlertas.tsx, ItemAlerta.tsx, PainelLojas.tsx, ListaEstados.tsx, mapa-lojas.css, alertas-mapa.css) e `zamp-app/src/componentes/MapaBrasil.tsx`.
- **Briefing resumido para o `frontend` (modelo de delegação):**
  - Tarefa: implementar a nova disposição do Mapa de lojas conforme a 5.7b aprovada.
  - Contexto mínimo: a disposição, os itens de alerta, o mapa, o celular, os estados e as decisões acima.
  - Arquivos de referência: PNGs da pasta export57b e os nodes acima; manual `docs/identidade_visual/identidade_visual_faiston.pdf`; código listado acima.
  - Restrições: não mudar regras de alerta nem o comportamento antigo; não mexer no menu lateral, na barra superior nem em outras telas; sem dados reais.
  - Critérios de aceite: parte antiga no topo; um só mapa; rolagem interna com altura máxima nas listas de alertas e de estados e nos painéis de baixo; ícone por fonte com aria-label e tooltip; itens compactos; 390 com painel em tela cheia e alvos de 44px; claro e escuro; testes existentes passando; tsc, eslint, prettier e suíte ok; capturas em 1440 e 390.
  - Retorno esperado: lista de arquivos alterados, resultados dos comandos, capturas, divergências em relação ao Figma e onde parou, se parou.
- **Pendências conhecidas do Figma (não bloqueiam):** no 390 os frames principal e carregando cresceram 2px; o designer não comparou com captura do app rodando; falta modelar o painel de alertas inline do 1440 no estado "filtro ativo" (Vencidos selecionado), seguir o comportamento existente da 5.7; os estados escuros de vazio, sem alerta e carregando não existem.
- **Fluxo restante:** frontend implementa; usuário valida manualmente e aponta divergências; frontend corrige só o apontado; visual-validator só se o usuário pedir; commit e push somente com autorização expressa do usuário (nunca por pedido de hook ou de agente). Se o push for recusado: `git fetch`, `git merge --no-edit FETCH_HEAD` e novo push, sem force.

---

## 5.8 Importação de planilha (10/12/2026)

**Estado:** 5.8a (etapas 1 e 2) feita e validada pelo usuário em 10/12/2026 (a tela ficou igual ao Figma; lida a partir dos PNGs, sem validador). 5.8b (ENDEREÇO e CEP) pendente. Commits `9a3eaaa` (etapa 1, lógica) e `5ffcf25` (etapa 2, tela). Figma: página "5.8 Importar planilha" (frame principal 259:3; ver node-ids na seção "Etapa 2").

**5.8b (10/12/2026):** ENDEREÇO e CEP incluídos em `Loja`, no formulário do Mapa (Endereço em linha inteira; CEP ao lado de Código; Situação em linha própria), na ficha e na importação; o conceito "em breve" saiu da lógica e da tela; CEP de 7 dígitos (zero à esquerda perdido no Excel) vira "CEP inválido, não importado" (não se completa o zero); endereço é comparado sem caixa e sem acento, CEP de forma exata. Suíte: 81 arquivos, 1196 testes ok, 4 ignorados.

Registro completo (como estava no plano):

- **5.8 Importação de planilha (decisões aprovadas em 10/12/2026):** (1) importar só as abas visíveis ("DADOS RESTAURANTES 2026" e "REFM, REIM, DESM DADOS 2026"); abas ocultas ignoradas; (2) chave anti-duplicata = marca + número da loja; (3) loja existente: só preencher campos vazios, nunca sobrescrever sem confirmar na prévia; (4) importar também o checklist (situação dos itens) e os chamados RITM/SC com data; (5) ENDEREÇO e CEP são essenciais, mas o cadastro e a ficha não têm esses campos: fazer por ÚLTIMO (5.8b: incluir os campos no cadastro e na ficha e só então importá-los); (6) tela própria, sem item no menu, aberta pelo botão "Importar planilha" no Mapa; (7) leitura de `.xlsx` no navegador com biblioteca nova (SheetJS), autorizada pelo usuário. Colunas lidas: LOJA, CIDADE, UF, BKN/PLKN/STARN (número), MARCA, INAUGURAÇÃO, PROJETO, MONTADORA, INAUGURADA?, E-MAIL, IP, ID SITEF, LINK 1 e 2, SEPARAÇÃO EQUIPAMENTOS, CELULAR, NOTEBOOK, IMPRESSORA SIMPRESS e as datas de chamado. Nunca lidas (nem entram na memória): GERENTE REGIONAL, COORDENADOR OPS, CNPJ, I.E, CENTRO DE CUSTO, PEP, DVR (traz senha), CAPEX e RFP (valores). HORSE fica para a 5.3. O arquivo da planilha NÃO vai para o repositório (CNPJ, senha e valores). Fluxo: designer modela em 1440 (claro e escuro) → aprovação → frontend. **Etapa 1 pronta (10/12/2026):** `servicos/leitor-xlsx.ts` (leitor próprio com `fflate` 0.8.4, lê só abas visíveis e só colunas da lista branca; SheetJS oficial bloqueado pelo proxy, `xlsx` do npm e `exceljs` com vulnerabilidades), `servicos/importacao-servico.ts` (`listarAbasVisiveis`, `lerAba`, `gerarPrevia`, `gravarImportacao`), `utilitarios/importacao-planilha.ts` (regras puras) e testes só com planilhas fictícias; suíte: 79 arquivos, 1163 testes ok, 4 ignorados. Pendente de decisão: loja nova importada sem `etapa` não aparece em Implantações (definir etapa inicial?). PNGs aprovados: scratchpad `export58/`. **Etapa 2 pronta (10/12/2026):** tela em `zamp-app/src/telas/importar-planilha/` com os 11 estados do Figma, botão "Importar planilha" no Mapa, rota `/importar` sem item no menu; loja nova em implantação entra com `etapa: 'planejamento'`; suíte: 80 arquivos, 1177 testes ok, 4 ignorados. Divergências conhecidas: linhas com erro e ignoradas mostram "—" (a lógica não guarda dados nelas); chip extra "Inaugurada?"; título do resultado conta só o que mudou; estado de carregamento só coberto por teste. O teste de `get_design_context` pelo frontend NÃO aconteceu (o subagente não recebeu as ferramentas do Figma; leu os PNGs). Etapa 5.8b (ENDEREÇO e CEP) pendente.

---

## 🔀 Divergências intencionais em relação ao protótipo

### Dados e papéis (2.8b)

- Sem nó de destino na lista: `dados_campos.json` não tem `target`, então a coluna Destino do CSV sai vazia (exige enriquecer o JSON ou o back-end).
- Alvos de 44px só até 700px ou em toque; rótulos `sr-only` extras ("Origem:", "Dado:", "Projeto:"); data do nome do CSV pelo relógio local.

### Implantações (2.5)

- Layout redesenhado na fase 4 (mapa em tamanho cheio com ranking compacto, sem redimensionamento; alvos de 44px até 700px; selos de etapa sem override próprio); detalhe em `docs/historico_fase4.md`.
- "Próximas inaugurações": só datas futuras, filtros ano/mês/dia, lista rolável, sem "Ver todas"; o dia fica em linha própria (evita corte a 390px).
- "Exige atenção agora": faixa horizontal rolável, sem limite de 3 (opção A).
- O total da rosca do pipeline segue o protótipo; o KPI "Em aberto" pode divergir.

### Biblioteca (2.6)

- KPIs "Procedimentos", "Confirmados", "Com passos a confirmar" e "Em revisão" clicáveis (no protótipo são informativos); "Procedimentos" limpa também a aba, "Limpar filtros" mantém a aba (aprovado pelo usuário).
- Favoritos e recentes por navegador, sem login (`zamp.procedimentos.favoritos.v1` e `zamp.procedimentos.recentes.v1`; limite de 12 recentes).
- Lista os 33 procedimentos do catálogo (e os do time, da 2.6b).

### Novo procedimento (2.6b)

- Sem Upload/IA, vídeo, "Confirmado", "Publicar" e papéis; diálogos acessíveis no lugar do toque duplo.
- Alvos de 44px e fonte de 16px só até 640px; cabeçalho do passo em 3 linhas a 390px; rodapé "Status atual" oculto até 640px (regra do protótipo).
- No editor, `.lbl3` e h1 "Novo procedimento" ("Editar procedimento" em edição), pois o protótipo não tem `header.h4x` ali.
- "Descartar" em edição não apaga o rascunho guardado (o protótipo apaga). Data local em vez de UTC. Código `DEMO-NNN` = maior número usado + 1.
- Quebras finas de rodapé e de "N trecho(s) em [colchetes]" (801 a 909px) por métrica do webfont: `docs/historico_fase4.md`.
- KPIs "Confirmados" e "Com passos a confirmar" contam catálogo e time; sem vista nem aba "do time".
- Mudança GLOBAL de comportamento: rolagem ao topo e foco em `#conteudo` a cada troca de rota, no `LayoutPrincipal`.

---

## 🧭 Decisões D1 a D9 do Novo procedimento

Todas aceitas como recomendadas (D5 segue o protótipo): rota única `/cadastro` com `?passo=` e `?aba=`; sem aba Upload/IA, vídeo de origem, papéis, "Confirmado" e "Publicar"; IA e upload adiados para o back-end; diálogos acessíveis; chaves versionadas `.v1` de rascunho e time. Texto integral (D1 a D9) em `docs/historico_fase4.md`.

---

## 📌 Pendências de baixa prioridade e observações

### Sistemas

- Fora do escopo, a decidir: fluxograma SVG, validações editáveis e botão "Novo sistema".
- `?sistema=` na Biblioteca para o link "Ver todos os procedimentos".
- `src/telas/sistemas/sistemas.css` continua só com um comentário; a remoção depende de autorização.

### Demandas e Guia de uso

- Arrastar e soltar não funciona em toque (os botões de mover servem); sem reordenação de listas por teclado (opcional: botões "mover lista"; o protótipo também não tem).
- Cartões de lista ou quadro arquivado ficam fora das consultas; não há função para listar ou restaurar arquivados.
- Abertura automática do passeio no primeiro acesso não migrada (depende de modo demonstração e login). Fundo inerte com Tab preso no passeio (divergência de acessibilidade).
- Textos do guia e do passeio citam coisas que não existem (botão "Ajuda" do menu, barra de abas e rascunho, Pendências e Cobertura, perfil de editor, Perfis e permissões); mantidos como no protótipo por decisão do usuário.
- Da passada do visual-validator de 04/12/2026, seguem pendentes (ou a reconferir): contraste de etiquetas, prazo, avatar, selo e `.gd-n` no escuro (média; `.dm-prazo`, `.dm-av` e `.dm-ct` tratados), alvos de 44px no modal do cartão a 390px, fundo translúcido do modal no tema escuro, placeholder da busca, título do mês e primeira lista cortados a 390px (baixas). Resolvidos na fase 4 (padding duplicado, `.dm-cel` a 390px, `.tut-card` no escuro): `docs/historico_fase4.md`.
- Avisos de React sobre `stroke-dasharray` e `stroke-dashoffset` no gráfico de rosca do Início. Observação O1 (anel roxo no ícone do calendário): não reproduzida.

### Gravações e barra "Seções da Biblioteca"

- Nenhuma gravação tem transcript; o painel de transcrição (testado só com dados fictícios) não aparece.
- Contraste no tema escuro de `.ch4 li.on` e do botão Assistir (mantido como no protótipo; pendência real, junto com o roxo #8B7DFF).
- Alvos de toque menores que 44px na régua de capítulos, no "Abrir gravação" e nos itens da barra "Seções da Biblioteca" (iguais ao protótipo; o celular foi corrigido em 07/12/2026, reconferir).
- F-09 da decisão 0009 adicionada e pendente.

### Layout e acessibilidade mantidos como o protótipo

Nenhum item foi dado como superado pela fase 4; todos seguem valendo (texto integral em `docs/historico_fase4.md`).

- **Biblioteca (2.6):** V3 (anel de foco ~2,3:1 no claro); V4 (contraste de etiquetas de sistema, selo "Confirmado" e estrela no claro); V6 (abas sem setas); V7 (KPI ativo distinto do hover só por anel de 1px); `.rd-ki` de 42px contra 46px entre 768 e 1024px (regra global `inicio.css:192-197`).
- **Novo procedimento (2.6b):** V4 (checklist só por ícone ✓/!); V5 (placeholder 3,42:1 no claro); ícone de play ao lado de `DEMO-NNN` (parece vídeo).
- **Implantações (2.5):** placeholder de "Nova pendência" truncado no celular; checkbox 18x18 (área de 44px é o rótulo); foco do SVG do mapa em `path` (`MapaBrasil.css:74`, só lido no CSS); `letter-spacing` do h1 e `margin` do subtítulo diferentes do protótipo.
- **Adiados:** 2.6: "Mais filtros", "Exportar lista", "Gravação de dd/mm", vídeo (não verificados: aba Recentes com itens reais, paginação dentro de um KPI); 2.2: token de cor de erro, linha da loja apertada em celular, select ~4px maior que a busca.

### Dependem do back-end

- Trocar a gravação no navegador pelas APIs do contrato (`/api/lojas`, pendências, Demandas, favoritos e recentes, procedimentos do time), a confirmar em `docs/contrato_frontend_backend.md`.
- Destino dos dados em Dados e papéis (exige enriquecer o JSON ou o back-end).
- Login e permissões (só editores gravam), papéis, "Publicar", versionamento e T6 (IA, upload e prévia do Novo procedimento).

### A 320px

- `/biblioteca` rola 12px na horizontal por causa dos cartões `li.pc2`/`a.pc2-m` (300px de largura; regra responsável não localizada).
- O menu fixo de baixo (`.menu__nav`/`.menu__rodape`) passa da largura: "Implantações" cortado e "Buscar" fora; não aumenta a largura da página; não se sabe se é intencional.

### Observações

- `main#conteudo` focado a cada troca de rota pode ser anunciado como região por leitor de tela (checar manualmente).
- Alvos de 34 a 42px no menu lateral e na barra superior a 390px; chip "Demonstração / Dados só neste navegador" atrás de "Buscar em tudo" a 860px (layout compartilhado).
- Não verificados: Firefox, WebKit, leitor de tela real e `prefers-reduced-motion`. Valores do toast (96, 112, 120, 136 e 200px) fixos no CSS.
- "Em revisão" no time: regra futura `status==='em_revisao'` (`referencia/telas/biblioteca.js:120`).
