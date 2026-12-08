# Plano de implementação: migração das telas

**Branch:** `feature/fase-3-inicio` (a Fase 2 foi desenvolvida em `feature/fase-2-telas-agrupadas`, mantida como histórico)  
**Criado em:** 02/12/2026  
**Última atualização:** 08/12/2026  
**Status geral:** ⏳ Em andamento

Nota: o nome do branch diz "fase-3", mas as subfases são 2.x; a "Fase 3" do plano geral (dados e serviços) já foi feita junto com as telas.

Histórico: `docs/historico_fase4.md` (detalhe completo da fase 4 e das sessões de 07/12/2026) e `docs/historico_plano.md` (commits por tela, resumos de sessão, critérios de aceite e contagens antigas). O orquestrador lê só este plano e abre os históricos quando precisar do detalhe de algo já feito.

---

## 🎯 Visão geral

| Subfase  | Status                                                                                                       | Telas                                               |
| -------- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------- |
| **2.1**  | ✅ Concluída                                                                                                 | Biblioteca e Detalhe                                |
| **2.2**  | ✅ Concluída                                                                                                 | Mapa de lojas e Implantações                        |
| **2.3**  | 🟡 Parcial: Início e Sistemas validados pelo usuário em 04/12/2026; Mapa visual ADIADO                       | Início, Sistemas e Mapa visual                      |
| **2.4**  | 🟡 Implementada em 04/12/2026; validação manual pendente                                                     | Demandas e Guia de uso                              |
| **2.5**  | ✅ Concluída em 04/12/2026; validação manual pendente                                                        | Implantações: ajustes estéticos e de acessibilidade |
| **2.6**  | ✅ Concluída em 05/12/2026                                                                                   | Biblioteca                                          |
| **2.6b** | 🟡 Implementada em 05/12/2026; validação manual pendente; T6 depende de back-end                             | Novo procedimento (`/cadastro`)                     |
| **2.7**  | ❌ Adiada por decisão do usuário (junto com o back-end)                                                      | Vídeos pelo OneDrive                                |
| **2.8**  | ✅ Gravações e Dados e papéis concluídas em 07/12/2026 (Dados igual ao protótipo); validação manual pendente | Dados e papéis e Gravações                          |
| **2.9**  | ❌ Pendente (aguarda back-end/Supabase)                                                                      | Login                                               |
| **5**    | ❌ Pendente (registrada em 08/12/2026; ver "Fase 5")                                                         | Novas funcionalidades operacionais (5.1 a 5.9)      |

---

## ▶️ Onde parei / como continuar

- **Data:** 07/12/2026. **Branch de trabalho:** `feature/fase-4-ajustes-mapas` (tudo commitado e enviado). Suíte: 56 arquivos, 810 testes ok, 4 ignorados; tsc, eslint e prettier ok.
- **Fase 4 (redesign e padronização de ícones, só no conteúdo das páginas; nunca no menu lateral, na barra superior, no nome do sistema nem no layout):** concluída para Mapa de lojas, Implantações, Demandas, Biblioteca e Início, e contraste das insígnias de sistema, tudo validado pelo visual-validator (1440 a 390, claro e escuro). O que mudou em cada tela, as decisões aprovadas e as medições estão em `docs/historico_fase4.md`.
- **Padrão visual aprovado:** ícones de traço 1,8px (`componentes/Icone.tsx`, tamanhos 16/18/20 via prop `tamanho`), um ícone por conceito, caixa de ícone de 36px com fundo suave e ícone de 20px, cabeçalho com eyebrow sem quadrado de ícone, KPIs clicáveis como filtro (`src/estilos/indicadores.css`), alvos de 44px só ≤700px ou em toque, cores de insígnia em `src/estilos/global.css` (o `css/style.css` não é movido nem alterado, decisão do usuário).
- **Fluxo de trabalho (decisão do usuário):** o visual-validator mede e aponta primeiro, o frontend corrige só o que foi apontado, o validador confere, e só então o commit. Próximo passo combinado: protocolo HORSE, que o usuário vai explicar.
- **Quando consultar o histórico:** se precisar saber como ou por que algo foi feito, valores medidos, commits ou pendências detalhadas por tela, leia `docs/historico_fase4.md` (fase 4 e sessões de 07/12/2026) e, para o que veio antes, `docs/historico_plano.md`.
- **Pendências principais:** validação manual do usuário (Sistemas, Gravações, Dados e papéis, Mapa, Implantações, Demandas, Biblioteca, Início); texto branco sobre o roxo do tema escuro (#8B7DFF, 3,24:1) em botões primários do detalhe do procedimento e em `.gv-ass`; formulário de cadastro e exclusão de loja do Mapa (redesenho adiado); estados de carregamento e erro de Implantações; CSS de caixa de ícone repetido entre telas (extrair).
- **Adiado por decisão do usuário:** Mapa visual (até existir desenho ou protótipo), Vídeos pelo OneDrive e back-end.

### Decisões vigentes

- Dados fictícios em JSON como carga inicial, gravados no navegador. As telas nunca acessam o `localStorage`: tudo passa por `src/servicos/` (`src/servicos/armazenamento-local.ts` é o único ponto de acesso).
- Lojas: cadastro, edição e exclusão no Mapa; excluir uma loja apaga as pendências dela. Pendências: criar, editar, concluir/reabrir e excluir em Implantações.
- Diálogo reutilizável de bloqueio de fundo: `src/utilitarios/usar-bloqueio-de-fundo.ts`.
- O Acesso Rápido "Novo procedimento" vai direto a `/cadastro` (a abordagem `/biblioteca?novo=1` foi descartada).
- Gravações: links do SharePoint e metadados ficam no repositório só enquanto ele for privado (decisão 0009, `docs/decisoes/0009-links-reais-das-gravacoes.md`).
- Protótipo de referência: `backup/prototipo_v1_funcionando.html` (carrega `style_atual.css` desde 04/12/2026, alteração do usuário).
- Integração real, login e permissões ficam para a fase de back-end.
- Commits: o orquestrador só commita com autorização expressa do usuário.

---

## ✅ Subfases concluídas

- **Biblioteca (`/biblioteca`) e Detalhe (`/biblioteca/:id`), 2.1:** entregues com `14460c6` e `9b559ca`; refeitas na 2.6 (05/12/2026) com Favoritos e Recentes; validadas pelo usuário.
- **Mapa de lojas (`/mapa`) e Implantações (`/implantacoes`), 2.2 (03 e 04/12/2026):** commits `c8b1b43`, `e46376a` (cadastro, edição e exclusão de lojas) e `d722886` a `ab02069` (Implantações). Os ajustes da 2.5 (04/12/2026, 9 de 9 itens) foram validados pelo visual-validator; validação manual pendente.
- **Sistemas (`/sistemas`) e Início (`/`), 2.3:** validados pelo usuário em 04/12/2026 (`54c6abf` e `03b12bd`). Em 07/12/2026 ganharam gravações relacionadas (`88ba146`), cartões clicáveis no Início (`ae92282`) e KPIs clicáveis em Sistemas.
- **Demandas (`/demandas`) e Guia de uso (`/ajuda`), 2.4 (04/12/2026):** implementadas; validação manual pendente.
- **Novo procedimento (`/cadastro`), 2.6b (05/12/2026):** ponto de partida, editor, rascunho automático, salvar e edição (T1 a T5b), integrado à Biblioteca e ao Detalhe; validação manual pendente.
- **Gravações (`/gravacoes`, `/gravacoes/:id`), 2.8a (07/12/2026):** lista, detalhe com capítulos e painel de transcrição (`d6f850f`, `e6dd2e4`, `8df0a05`), com indicadores clicáveis.
- **Barra "Seções da Biblioteca" (G6, 07/12/2026, `78269af`):** aparece em `/biblioteca`, `/sistemas`, `/gravacoes` e `/dados`, inclusive nos detalhes; contadores 33, 10, 4 e 17; "Mapa visual" fica fora; aprovada pelo visual-validator, inclusive a rolagem a 390 e 320px.

---

## ⏳ Subfases pendentes

- **2.7 Vídeos pelo OneDrive:** adiada por decisão do usuário (junto com o back-end); escopo a definir.
- **Mapa visual:** adiado por decisão do usuário até existir desenho ou protótipo; sem escolha de biblioteca.
- **2.9 Login (`/entrar`, UI provisória):** referência `referencia/telas/login.js`; Supabase só na fase de back-end.

---

## 🆕 Fase 5: Novas funcionalidades operacionais

**Origem:** reunião de 03/12/2026 e planilha da operação. **Registrada em:** 08/12/2026. Nada foi implementado; todos os itens estão pendentes.

### Prioridade alta

| Id  | Item                                                      | Dependência | Status      |
| --- | --------------------------------------------------------- | ----------- | ----------- |
| 5.1 | **Ficha da loja** (tela nova, rota sugerida `/lojas/:id`) | nenhuma     | ⏳ Pendente |
| 5.2 | **Checklist de abertura**                                 | 5.1         | ⏳ Pendente |
| 5.3 | **Painel HORSE** (tela nova)                              | 5.2         | ⏳ Pendente |
| 5.4 | **Agenda de fornecedores** (tela nova)                    | 5.1         | ⏳ Pendente |

- **5.1 Ficha da loja:**
  - Dados: marca, número da loja, cidade, UF, tipo de projeto (abertura, reimagem, reforma, realocação, desmobilização), data de inauguração e montadora.
  - Vários chamados por loja, cada um ligado a um item, com número e data.
  - Checklist, fornecedores e procedimentos relacionados.
- **5.2 Checklist de abertura:**
  - Modelo por marca, gerado no cadastro da loja.
  - Situações: pendente, solicitado, concluído, não necessário.
  - Itens: e-mail da loja, documento do ambiente, IP, ID SiTef, links, separação de equipamentos, celular, notebook e impressora (Simpress).
  - Prazos e dependências (ex.: HORSE aguardando ID SiTef).
- **5.3 Painel HORSE:**
  - Lojas por situação: aguardando dados, pronta para envio, enviada.
  - Mostra o que falta em cada loja e o prazo de envio.
  - Considera o documento de cada marca, conforme os procedimentos.
- **5.4 Agenda de fornecedores:**
  - Visão diária e semanal por fornecedor e montadora.
  - Situações: a agendar, agendado, concluído.
  - Datas informadas manualmente até a 5.6.

### Prioridade média

| Id  | Item                                                                                                                               | Dependência | Status      |
| --- | ---------------------------------------------------------------------------------------------------------------------------------- | ----------- | ----------- |
| 5.5 | **"Hoje e amanhã" no Início:** inaugurações, agendamentos e prazos vencendo                                                        | 5.1 e 5.4   | ⏳ Pendente |
| 5.6 | **Regras de prazo por fornecedor,** calculadas pela data de inauguração e editáveis                                                | 5.1 e 5.4   | ⏳ Pendente |
| 5.7 | **Alertas no Mapa:** pendências por estado, clicáveis, com loja e chamado                                                          | 5.1         | ⏳ Pendente |
| 5.8 | **Importação de planilha:** só colunas necessárias; ignora abas ocultas, credenciais e valores financeiros; prévia antes de gravar | 5.1         | ⏳ Pendente |

### Prioridade baixa

| Id  | Item                                                                                                                              | Dependência | Status      |
| --- | --------------------------------------------------------------------------------------------------------------------------------- | ----------- | ----------- |
| 5.9 | **Entrega da loja:** links das evidências, checklist dos parceiros e quem validou (exemplos com papel ou função, sem nomes reais) | 5.1 e 5.2   | ⏳ Pendente |

As dependências de 5.5 a 5.9 foram aprovadas pelo usuário em 08/12/2026.

### Fluxo obrigatório de cada funcionalidade

1. O orquestrador prepara o briefing e delega ao designer-figma.
2. O designer-figma modela no Figma e exporta as imagens.
3. O visual-validator valida a modelagem; se reprovar, volta ao designer-figma.
4. O usuário aprova. Sem aprovação, não há desenvolvimento.
5. O orquestrador delega a implementação ao frontend, com testes.
6. O visual-validator compara o React com o Figma aprovado.
7. O usuário valida manualmente; commit somente com autorização.

Para telas novas, a referência visual é o Figma aprovado, pois não há protótipo.

Agentes envolvidos: orquestrador, designer-figma, visual-validator e frontend (`.claude/agents/designer-figma.md`).

### Fora do escopo

- Acompanhamento de logística (expedição, transporte, entrega).
- Integrações por API (Braslog, SOMA).
- Armazenamento de senhas, tokens ou certificados.
- O chamado de separação de equipamentos fica apenas como item do checklist.

### Decisões em aberto (a decidir pelo usuário)

Em 08/12/2026, o usuário decidiu que estas 8 decisões serão vistas depois. Nenhuma foi assumida; todas continuam abertas e não bloqueiam o registro da fase.

- [ ] Prazo da e-Deploy: D-1 (reunião), D-3 (procedimento) ou D-9 (planilha).
- [ ] Som (VTT) em Popeyes e Subway: a reunião diz que é padrão, o procedimento diz que não têm.
- [ ] Validade dos prazos do cronograma da planilha.
- [ ] Papel da Netlogic: fornecedor de sistema e/ou montadora.
- [ ] Checklist e situações da Subway.
- [ ] Menu das telas novas: a regra da Fase 4 impede alterar o menu lateral.
- [ ] Relação entre as pendências atuais de Implantações e o novo checklist.
- [ ] Ferramentas do Figma: o agente `designer-figma` passa a ter as ferramentas do Figma declaradas (decisão do usuário em 08/12/2026); os demais agentes seguem sem elas.

### Ajustes em telas existentes

Somente anotados; não executar sem ordem do usuário.

- **Mapa de lojas:** tipo de projeto no cadastro, aviso de loja duplicada e acesso à ficha.
- **Implantações:** acesso à ficha, unificação com o checklist e confirmação manual de loja inaugurada.
- **Demandas:** permitir vincular um cartão a uma loja.
- **Busca (Ctrl K):** encontrar loja por número ou chamado.
- **Menu e rotas:** incluir as telas novas, após decisão (ver decisões em aberto).
- **Guia de uso:** documentar as novas funcionalidades.
- **Sugerido, exclusão de loja:** hoje apaga só as pendências (decisão vigente); passar a tratar também chamados, checklist e agenda da loja, com aviso antes de excluir.
- **Sugerido, Início:** os KPIs e "Próximas inaugurações" devem usar a data de inauguração da ficha, evitando duas fontes da mesma data (relaciona-se a 5.5).
- **Sugerido, Biblioteca e Detalhe:** mostrar, nos procedimentos, as lojas relacionadas e permitir abrir o procedimento a partir da ficha e do painel HORSE.
- **Sugerido, Dados e papéis:** incluir os novos campos (chamado, tipo de projeto, situações do checklist) no inventário de dados, com a LGPD em vista.
- **Sugerido, back-end:** listar os novos dados da Fase 5 em `docs/contrato_frontend_backend.md`; até lá, gravação no navegador por `src/servicos/`.

---

## 🔀 Divergências intencionais em relação ao protótipo

### Dados e papéis (2.8b)

- Sem nó de destino na lista: `dados_campos.json` não tem `target`, então a coluna Destino do CSV sai vazia. Mostrar o destino exige enriquecer o JSON (ou o back-end).
- Alvos de 44px só até 700px ou em toque; rótulos `sr-only` extras ("Origem:", "Dado:", "Projeto:"); data do nome do CSV pelo relógio local.

### Implantações (2.5)

- Mapa em faixa de largura total, com o ranking "Principais estados" ao lado; pipeline e próximas inaugurações lado a lado, empilhando até 1024px (item 7, a confirmar visualmente pelo usuário).
- Mapa sem redimensionamento (alças, "Restaurar tamanho" e `mapa-tamanho-servico` removidos no redesign da fase 4; o histórico está em `docs/historico_plano.md`).
- "Próximas inaugurações": só datas futuras, filtros ano/mês/dia, lista rolável, sem "Ver todas"; o dia fica em linha própria (evita corte a 390px).
- "Exige atenção agora": faixa horizontal rolável, sem limite de 3 (opção A).
- Selos de etapa claros escurecidos (#0A6AA3 e #0B6F6B) e demais textos escurecidos (V8) para chegar a 4,5:1. Alvos de 44px só até 640px (V2 recusado pelo usuário).
- O total da rosca do pipeline segue o protótipo; o KPI "Em aberto" pode divergir.

### Biblioteca (2.6)

- KPIs "Procedimentos", "Confirmados", "Com passos a confirmar" e "Em revisão" clicáveis (no protótipo são informativos); "Procedimentos" limpa também a aba, enquanto "Limpar filtros" mantém a aba (aprovado pelo usuário).
- Favoritos e recentes por navegador, sem login (`zamp.procedimentos.favoritos.v1` e `zamp.procedimentos.recentes.v1`; limite de 12 recentes).
- A Biblioteca lista os 33 procedimentos do catálogo (e os do time, da 2.6b).

### Novo procedimento (2.6b)

- Sem Upload/IA, vídeo, "Confirmado", "Publicar" e papéis; diálogos acessíveis no lugar do toque duplo.
- Alvos de 44px e fonte de 16px só até 640px; cabeçalho do passo em 3 linhas a 390px; rodapé "Status atual" oculto até 640px (regra do protótipo).
- No editor, `.lbl3` e h1 "Novo procedimento" ("Editar procedimento" em edição), pois o protótipo não tem `header.h4x` ali.
- "Descartar" em edição não apaga o rascunho guardado (o protótipo apaga). Data local em vez de UTC. Código `DEMO-NNN` = maior número usado + 1.
- O botão primário do rodapé fica sozinho na segunda linha entre 801 e 909px com 4 botões; o item "N trecho(s) em [colchetes]" quebra em 2 linhas (métrica do webfont).
- KPIs "Confirmados" e "Com passos a confirmar" contam catálogo e time; sem vista nem aba "do time".
- Mudança GLOBAL de comportamento: rolagem ao topo e foco em `#conteudo` a cada troca de rota, no `LayoutPrincipal`.

---

## 🧭 Decisões D1 a D9 do Novo procedimento

Todas aceitas como recomendadas; D5 segue o protótipo.

- D1: rota única `/cadastro` com `?passo=` e `?aba=`. D2: "Começar novo" sem aba Upload/IA. D3: IA e upload adiados para o back-end (sem chave no navegador; risco de LGPD).
- D4: sem vídeo de origem e sem minuto por passo. D5: salvar rascunho exige nome, sistema e título em todos os passos. D6: sem papéis, "Confirmado" e "Publicar"; id do time `time-<id>` e código `DEMO-NNN` crescente.
- D7: diálogos acessíveis no lugar do toque duplo. D8: chaves versionadas `zamp.procedimentos.rascunho.v1` e `zamp.procedimentos.time.v1`, sem migrar as do protótipo. D9: sem `.rd-sub` e sem `.proto-badge`.

---

## 📌 Pendências e decisões em aberto

Nenhuma bloqueia o próximo passo.

### Validação manual do usuário (2.4, 2.5 e 2.6b)

- **2.4, Demandas e Guia de uso:** Chrome e Firefox, temas claro e escuro, 390px; arrastar, select dentro do cartão no Firefox, Esc durante o arrasto, rolagem horizontal ao arrastar lista; o passeio rápido.
- **2.5, Implantações:** layout do item 7 e tema escuro; lápis do "Pend" (item 8); arrasto e alças do mapa; foco visível no título da lista e barra de rolagem de "Exige atenção agora".
- **2.6b, `/cadastro`:** o usuário ainda vai testar; conferir o `git diff` antes de commitar (o `prettier --write` rodou em arquivos já modificados).
- **Início:** hover e foco do botão "Abrir" dos resultados da busca (azul no hover e no `:focus-visible`) só foram conferidos por leitura de CSS e testes.
- **Sistemas, Gravações e Dados e papéis (07/12/2026):** validação manual do usuário.

### Sistemas

- Fora do escopo, a decidir: fluxograma SVG, validações editáveis e botão "Novo sistema".
- `?sistema=` na Biblioteca para o link "Ver todos os procedimentos".
- `src/telas/sistemas/sistemas.css` continua só com um comentário; a remoção depende de autorização.

### Demandas e Guia de uso

- Arrastar e soltar não funciona em toque (os botões de mover servem); sem reordenação de listas por teclado (opcional: botões "mover lista"; o protótipo também não tem).
- Cartões de lista ou quadro arquivado ficam fora das consultas; não há função para listar ou restaurar arquivados.
- Abertura automática do passeio rápido no primeiro acesso não migrada (depende de modo demonstração e login). Fundo inerte com Tab preso no passeio (divergência de acessibilidade).
- Textos do guia e do passeio citam coisas que não existem (botão "Ajuda" do menu, barra de abas e rascunho, Pendências e Cobertura, perfil de editor, Perfis e permissões); mantidos como no protótipo por decisão do usuário.
- Passada do visual-validator em 04/12/2026 (Demandas reprovada, Guia e passeio parcial), com pendências de decisão do usuário: padding duplicado entre `.layout__pagina` (`LayoutPrincipal.css:253-257`) e `.pg3` (`css/style.css:184`), que deixa o conteúdo mais estreito que o protótipo (alta); células do Calendário sobrepostas a 390px em `.dm-cel` (alta); balão do passeio translúcido no tema escuro (`.tut-card`, alta); contraste de etiquetas, prazo, avatar, selo e `.gd-n` no escuro (média); alvos de toque menores que 44px, placeholder da busca, título do mês e primeira lista cortados a 390px (baixas). V1 e V4 foram corrigidos e revalidados (aprovado).
- Avisos de React sobre `stroke-dasharray` e `stroke-dashoffset` no gráfico de rosca do Início. Observação O1 (anel roxo no ícone do calendário): não reproduzida.

### Gravações e barra "Seções da Biblioteca"

- Nenhuma gravação tem transcript; o painel de transcrição (testado só com dados fictícios) não aparece.
- Contraste no tema escuro de `.ch4 li.on` e do botão Assistir (mantido como no protótipo).
- Alvos de toque menores que 44px na régua de capítulos, no "Abrir gravação" e nos itens da barra "Seções da Biblioteca" (iguais ao protótipo).
- F-09 da decisão 0009 adicionada e pendente.

### Layout e acessibilidade mantidos como o protótipo

- **Biblioteca (2.6, decisão de 05/12/2026):** V3 (anel de foco dos campos e da estrela, ~2,3:1 no claro); V4 (contraste das etiquetas de sistema, do selo "Confirmado" e da estrela favorita no claro); V6 (abas `role="tab"` sem setas); V7 (estado ativo do KPI distinto do hover só por anel de 1px); ícone `.rd-ki` de 42px contra 46px entre 768 e 1024px, pela regra global `zamp-app/src/telas/inicio/inicio.css:192-197` (restringir ao Início fica para depois).
- **Novo procedimento (2.6b):** V4 (checklist com estado só por ícone ✓/!, sem texto alternativo); V5 (placeholder 3,42:1 no claro); ícone de play ao lado do código `DEMO-NNN` no cartão do time (parece vídeo).
- **Implantações (2.5), observações sem decisão:** placeholder do campo "Nova pendência" truncado no celular; checkbox com input 18x18 (a área clicável de 44px é o rótulo); foco nos estados do SVG do mapa usa `path` (`componentes/MapaBrasil.css:74`), lido só no CSS; `letter-spacing` do h1 do cabeçalho (-0.035em contra -0.02em) e `margin` do subtítulo (8px contra 6px).
- **Adiados (2.6):** "Mais filtros", "Exportar lista", "Gravação de dd/mm" e vídeo. Não verificados pelo validador: aba Recentes com itens reais e paginação de várias páginas dentro de um KPI.
- **Adiados (2.2):** token de cor de erro em `tokens.css`; linha da loja apertada em celular; altura do select cerca de 4px maior que a da busca.

### A 320px

- `/biblioteca` rola 12px na horizontal por causa dos cartões `li.pc2`/`a.pc2-m`, que ficam com 300px de largura (regra responsável não localizada).
- O menu fixo de baixo (`.menu__nav`/`.menu__rodape`) passa da largura da tela: "Implantações" aparece cortado e "Buscar" fica fora; não aumenta a largura da página; não se sabe se é intencional.

### Observações

- `main#conteudo` focado a cada troca de rota pode ser anunciado como região por leitor de tela (checar manualmente).
- Alvos de 34 a 42px no menu lateral e na barra superior a 390px (layout compartilhado); chip "Demonstração / Dados só neste navegador" atrás de "Buscar em tudo" a 860px (layout compartilhado).
- Não verificados: Firefox, WebKit, leitor de tela real e `prefers-reduced-motion`. Valores do toast (96, 112, 120, 136 e 200px) fixos no CSS.
- "Em revisão" no time: regra futura `status==='em_revisao'` (`referencia/telas/biblioteca.js:120`).

### Dependem do back-end

- Trocar a gravação no navegador pelas APIs do contrato (`/api/lojas`, pendências, Demandas, favoritos e recentes, procedimentos do time), a confirmar em `docs/contrato_frontend_backend.md`.
- Destino dos dados em Dados e papéis (exige enriquecer o JSON ou o back-end).
- Login e permissões (só editores gravam), papéis, "Publicar", versionamento e T6 (IA, upload e prévia do Novo procedimento).

---

## 🚨 Bloqueadores abertos

| Bloqueador                                                                                                                        | Subfase afetada                  | Próximo passo                                                                       |
| --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | ----------------------------------------------------------------------------------- |
| Mapa visual (`/mapa-visual`): ADIADO por decisão do usuário; sem protótipo em `telas_zamp/` nem `referencia/telas/mapa-visual.js` | 2.3                              | Retomar quando existir desenho ou protótipo (sem escolher biblioteca antes)         |
| Login e permissões: Supabase não configurado                                                                                      | 2.9                              | Manter a UI provisória até a fase de back-end                                       |
| Novo procedimento T6 e demais itens de back-end: API a confirmar no contrato                                                      | 2.6b (e Acesso Rápido do Início) | Tratar na fase de back-end (proposta de API em `docs/contrato_frontend_backend.md`) |

Bloqueadores resolvidos ficam só em `docs/historico_plano.md`.

---

## 📐 Padrões

Padrões de código, pastas, nomes e Git: `docs/diretrizes_desenvolvimento.md`.

---

## 🔗 Referências rápidas

- **Mapa de telas e referências:** `docs/mapa_telas_referencia.md`
- **Contrato Front-end ↔ Back-end:** `docs/contrato_frontend_backend.md`
- **Diretrizes de código:** `docs/diretrizes_desenvolvimento.md`
- **Plano geral da migração:** `docs/plano_migracao_react.md`
- **Dados disponíveis:** `dados/mapa_dados.md`
- **Protótipo para referência:** `backup/prototipo_v1_funcionando.html`
- **Histórico da fase 4 e das sessões de 07/12/2026:** `docs/historico_fase4.md`
- **Histórico do plano (arquivo morto):** `docs/historico_plano.md`
- **Decisões de arquitetura:** `docs/decisoes/`
