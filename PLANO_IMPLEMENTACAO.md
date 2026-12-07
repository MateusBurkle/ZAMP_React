# Plano de implementação: migração das telas

**Branch:** `feature/fase-3-inicio` (a Fase 2 foi desenvolvida em `feature/fase-2-telas-agrupadas`, mantida como histórico)  
**Criado em:** 02/12/2026  
**Última atualização:** 07/12/2026  
**Status geral:** ⏳ Em andamento

Nota: o nome do branch diz "fase-3", mas as subfases são 2.x; a "Fase 3" do plano geral (dados e serviços) já foi feita junto com as telas.

Histórico completo (commits por tela, resumos de sessão, critérios de aceite, contagens de testes antigas): `docs/historico_plano.md`.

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

---

## ▶️ Onde parei / como continuar

- **Data:** 07/12/2026.
- **Ponto de interrupção:** a execução anterior foi interrompida por limite do plano no commit `05c2bc5` ("mudancas feita nos indicadores", feito pelo usuário). Tudo antes dele está concluído.
- **Feito depois dele** (commits locais `eef8c00` e `ee17129`, ainda sem push por falha de acesso ao GitHub):
  - **Sistemas, grade:** os 4 KPIs são clicáveis (`?tut=com`, `?fk=grav`, `?fk=val`), com `aria-pressed`, linha "Mostrando N de M" e botão "Limpar filtros".
  - **Sistemas, detalhe:** KPIs com `?dk=` (`fluxos`, `pend`, `grav`); "Gravações" só destaca a seção.
  - **Gravações:** os 4 indicadores são clicáveis (`?filtro=legenda|capitulos|procedimentos`), com `aria-pressed`, "Limpar filtro" e estado vazio; "Duração total" é informativa.
- **Correções do validador (07/12/2026):** Gravações (`b5135de`) e Sistemas (`0f300c6`): alvos de 44px no celular, KPI ativo distinto do hover e rótulo sem corte.
- **Dados e papéis (`/dados`), 2.8b (07/12/2026, sem commit ainda): concluída e igual ao protótipo.** Cabeçalho com ícone de setas, h1 "Por onde a informação passa" e "Exportar dados" (CSV; ícone "baixar"), atalhos `.jump4`, lista `.fl4` com busca `?dq=` e filtro `?fluxo=` (chip "Comum aos fluxos"), comparação `.cmp4` (fonte `src/dados/aspectos_solicitacao.json`) e cartões `.rl4`. Correções do visual-validator aplicadas: ícone do cabeçalho (h1 em x=108px relativo ao conteúdo a 1280px), h2 "Fluxo de dados" só para leitores de tela, selo de evidência em contorno fino (contraste mínimo 5,3:1 no claro e 6,8:1 no escuro), botão em `.h4x-r`, gap 2px, ícone do link 14px, iniciais `.av4` em branco no escuro (10,5:1). Validado com Playwright em 1280/1024/768/390px, claro e escuro, sem transbordo.
- **Novidades (07/12/2026):** `?sistema=<id>` em Gravações (o KPI "Gravações" do detalhe de Sistemas virou link); KPIs clicáveis unificados em `src/estilos/indicadores.css` (hover forte, ativo com fundo tingido); verde de sucesso do tema claro `#137553`.
- **Validações visuais de Sistemas e Gravações:** resultado corrigido (alvos de 44px no celular, KPI ativo distinto do hover, rótulo sem corte).
- **Fase 4, redesign do Mapa de lojas (07/12/2026; branch `feature/fase-4-ajustes-mapas`, commit `a25af58` + KPIs clicáveis):** proposta aprovada no Figma (arquivo `IHnWGgJMzibzp3jb78wT7b`, página "Proposta"). Só o conteúdo da tela mudou (shell e Implantações intactos). Desktop ≥1360px em 2 colunas (mapa grande com legenda e ranking compacto sobreposto | painel de lojas com busca, situação, chips e lista rolável); abaixo disso, 1 coluna; celular com KPIs 2x2, ranking recolhível e alvos de 44px. Legenda mantém as faixas do código (Sem lojas, 1, 2 a 3, 4 a 9, 10 ou mais). KPIs clicáveis: Ativas e Em implantação filtram a situação (sincronizados com chips e select), Lojas limpa a situação, Estados atendidos abre a lista dos 27 estados. Pendentes: formulário e exclusão redesenhados (adiado), validação de estado vazio/erro/hover, validação manual do usuário.
- **Fase 4, redesign de Implantações (07/12/2026; proposta aprovada no Figma, arquivo `BnoIlGCbrNFUyJeUQbKEf6`):** só o conteúdo da tela mudou. Cadastro de loja fica só no Mapa (link "Cadastrar loja no Mapa"; "Nova implantação" removido). 6 KPIs-filtro ("Inauguram em" com 7/15/30 dias), pipeline (linhas e rosca) e mapa/ranking filtram a lista; cartões de atenção, próximas inaugurações e linhas da lista abrem o painel de pendências (rola e foca). Tabela sem rolagem horizontal; no celular a lista vira cartões. Situação "Não concluídas" passa a filtrar de fato (lista de 10 para 9 lojas). Corrigido: checkbox de concluir pendência reabria; modais de pendência com `role=dialog`, foco e retorno. Validado pelo visual-validator (1440 a 390, claro e escuro). Decisões aprovadas pelo usuário (07/12/2026): "Não concluídas" filtra de fato; KPIs "Vencidas"/"Pós-inaug." listam as lojas com pendências; largura útil de 1044px a 1440; 2 colunas em 1280 e 3 cartões e meio de atenção a 1440; formulário de pendência com Categoria e Prazo em duas linhas. Pendentes: estados de carregamento e erro e fluxos de pendência no celular sem captura; validação manual do usuário.
- **Fase 4, ícones da tela Demandas (07/12/2026):** padrão de Implantações aplicado só ao conteúdo da tela: ícones de traço 1,8px em 16/18/20px, um ícone por conceito (quadro, lista e calendário distintos; prazo = calendário, atraso = relógio), caixas suaves em KPIs e cabeçalhos, "×" e "✓" trocados por ícones e botões só-ícone com nome acessível; 12 ícones novos em `componentes/Icone.tsx`. Validado pelo visual-validator (1440 a 390, claro e escuro). Pendentes: prop `tamanho` do `Icone` anulada pelo `.icone{width:18px}` do `global.css` (Demandas contorna em `demandas.css`; correção definitiva no componente alteraria os ícones de 20px de Implantações de 18 para 20), alvos de 44px no modal do cartão a 390px, fundo translúcido do modal no tema escuro. Próximas: mesmos ícones em Biblioteca e Início.
- **Fase 4, KPIs de Demandas como filtro (07/12/2026):** cabeçalho sem quadrado de ícone (eyebrow "Gestão do time" mantido) e KPIs no padrão de Implantações. Concluídas, Em aberto e Atrasadas filtram os cartões (Demandas limpa), combinam com busca, etiqueta e membro, valem em Quadro, Minhas tarefas e Calendário; chip "Situação: X" com "Remover situação" e anúncio por `aria-live`. KPI pressionado com fundo marcado e barra lateral. Validado pelo visual-validator (1440 a 390, claro e escuro); ajustes finos feitos depois sem nova captura. Pendente: validação manual do usuário.
- **Fase 4, ícones de Biblioteca e Início (07/12/2026):** padrão de Implantações/Demandas aplicado só ao conteúdo: cabeçalhos com eyebrow (Catálogo, Panorama) sem quadrado de ícone, KPIs e cabeçalhos de cartões com caixa de 36px e ícone de 20px, abas, busca, paginação (chevrons), estrela de favorito e acessos rápidos como `Icone`; novos `estrela` e `pie-chart`. Corrigido o quadrado do cabeçalho da Biblioteca (regra do cadastro vencia), alvos de 44px em Início e Demandas no celular, espaço de 24px após o cabeçalho. Validado pelo visual-validator (1440 a 390, claro e escuro); espaçamento do Início ajustado depois sem nova captura. Pendentes: classes de caixa de ícone duplicadas entre telas (extrair CSS compartilhado), validação manual do usuário.
- **Fase 4, contraste das insígnias de sistema (07/12/2026):** texto branco sobre os selos `.sc1`, `.sc2`, `.sc4` e `.sc5` reprovava 4,5:1 (3,39 a 3,97). Cores escurecidas mantendo o matiz (#0A6FE6, #0B8359, #C74C09, #067E9B; todas 4,70 a 4,77) como sobreposição em `src/estilos/global.css`, sem editar `css/style.css` (decisão do usuário: o arquivo não é movido nem alterado); override redundante de Implantações removido. Medido e aprovado pelo visual-validator nos dois temas. Pendentes: texto branco sobre o roxo do tema escuro (#8B7DFF, 3,24:1) nos botões primários do detalhe do procedimento e em `.gv-ass`; sombra fixa em índigo em `.sy-head .av4.xl`.
- **Fluxo de trabalho (decisão do usuário, 07/12/2026):** o visual-validator mede e aponta primeiro, o frontend corrige só o que foi apontado, e o validador confere antes de cada commit. Próximo passo: protocolo HORSE, a ser explicado pelo usuário.
- **Adiado por decisão do usuário:** Mapa visual (até existir desenho ou protótipo; sem escolha de biblioteca), Vídeos pelo OneDrive e back-end.
- **Suíte (07/12/2026):** 56 arquivos, 804 passaram, 4 ignorados, 0 falhas; lint, typecheck, build e prettier ok.
- **Pendente:** validação manual do usuário de Sistemas, Gravações e Dados e papéis.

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
- **Histórico do plano (arquivo morto):** `docs/historico_plano.md`
- **Decisões de arquitetura:** `docs/decisoes/`
