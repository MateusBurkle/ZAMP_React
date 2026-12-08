# Histórico da fase 4 e limpeza do plano (07 e 08/12/2026)

Registro completo do que foi feito, retirado do `PLANO_IMPLEMENTACAO.md` para o plano ficar curto: a seção "Onde parei / como continuar" (fase 4 e sessões de 07/12/2026) e, em 08/12/2026, a limpeza do plano (seção "Limpeza do plano em 08/12/2026", no fim). Cada item abaixo está sem cortes: decisões aprovadas, correções do visual-validator, medidas, commits e pendências por tela.

Quem lê o plano (orquestrador) deve abrir este arquivo quando precisar do detalhe completo de algo já feito: motivo de uma decisão, valores medidos, commit de origem ou o que o validador apontou. Para o dia a dia, o plano basta.

Índice: Limpeza do plano em 08/12/2026 (no fim do arquivo), Mapa de lojas, Implantações, Demandas (ícones e KPIs), Biblioteca e Início, contraste das insígnias, fluxo de trabalho, Sistemas, Gravações, Dados e papéis.

---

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

---

## Limpeza do plano em 08/12/2026 (conteúdo retirado do PLANO_IMPLEMENTACAO.md)

Conteúdo retirado ou resumido no plano em 08/12/2026, copiado sem cortes e com os subtítulos das seções de origem. No plano ficaram só os resumos, com a nota "detalhe em `docs/historico_fase4.md`".

### Visão geral (tabela original)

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

### Subfases concluídas (versão original, com commits)

- **Biblioteca (`/biblioteca`) e Detalhe (`/biblioteca/:id`), 2.1:** entregues com `14460c6` e `9b559ca`; refeitas na 2.6 (05/12/2026) com Favoritos e Recentes; validadas pelo usuário.
- **Mapa de lojas (`/mapa`) e Implantações (`/implantacoes`), 2.2 (03 e 04/12/2026):** commits `c8b1b43`, `e46376a` (cadastro, edição e exclusão de lojas) e `d722886` a `ab02069` (Implantações). Os ajustes da 2.5 (04/12/2026, 9 de 9 itens) foram validados pelo visual-validator; validação manual pendente.
- **Sistemas (`/sistemas`) e Início (`/`), 2.3:** validados pelo usuário em 04/12/2026 (`54c6abf` e `03b12bd`). Em 07/12/2026 ganharam gravações relacionadas (`88ba146`), cartões clicáveis no Início (`ae92282`) e KPIs clicáveis em Sistemas.
- **Demandas (`/demandas`) e Guia de uso (`/ajuda`), 2.4 (04/12/2026):** implementadas; validação manual pendente.
- **Novo procedimento (`/cadastro`), 2.6b (05/12/2026):** ponto de partida, editor, rascunho automático, salvar e edição (T1 a T5b), integrado à Biblioteca e ao Detalhe; validação manual pendente.
- **Gravações (`/gravacoes`, `/gravacoes/:id`), 2.8a (07/12/2026):** lista, detalhe com capítulos e painel de transcrição (`d6f850f`, `e6dd2e4`, `8df0a05`), com indicadores clicáveis.
- **Barra "Seções da Biblioteca" (G6, 07/12/2026, `78269af`):** aparece em `/biblioteca`, `/sistemas`, `/gravacoes` e `/dados`, inclusive nos detalhes; contadores 33, 10, 4 e 17; "Mapa visual" fica fora; aprovada pelo visual-validator, inclusive a rolagem a 390 e 320px.

### Subfases pendentes (versão original)

- **2.7 Vídeos pelo OneDrive:** adiada por decisão do usuário (junto com o back-end); escopo a definir.
- **Mapa visual:** adiado por decisão do usuário até existir desenho ou protótipo; sem escolha de biblioteca.
- **2.9 Login (`/entrar`, UI provisória):** referência `referencia/telas/login.js`; Supabase só na fase de back-end.

### Bloqueadores abertos (tabela original)

| Bloqueador                                                                                                                        | Subfase afetada                  | Próximo passo                                                                       |
| --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | ----------------------------------------------------------------------------------- |
| Mapa visual (`/mapa-visual`): ADIADO por decisão do usuário; sem protótipo em `telas_zamp/` nem `referencia/telas/mapa-visual.js` | 2.3                              | Retomar quando existir desenho ou protótipo (sem escolher biblioteca antes)         |
| Login e permissões: Supabase não configurado                                                                                      | 2.9                              | Manter a UI provisória até a fase de back-end                                       |
| Novo procedimento T6 e demais itens de back-end: API a confirmar no contrato                                                      | 2.6b (e Acesso Rápido do Início) | Tratar na fase de back-end (proposta de API em `docs/contrato_frontend_backend.md`) |

### Divergências intencionais: Implantações (2.5), linhas retiradas

Conferido no código em 08/12/2026: o mapa passou a tamanho cheio com ranking compacto sobreposto (`mapa-secao.css`), sem alças nem "Restaurar tamanho" (teste em `MapaSecao.test.tsx`); o override dos selos de etapa foi removido (nenhum `#0A6AA3` ou `#0B6F6B` no CSS); os alvos de 44px passaram a valer até 700px. "Exige atenção agora" continua faixa rolável (`cards-atencao.css`, `overflow-x: auto`) e por isso a linha foi mantida no plano. Texto original das linhas retiradas:

- Mapa em faixa de largura total, com o ranking "Principais estados" ao lado; pipeline e próximas inaugurações lado a lado, empilhando até 1024px (item 7, a confirmar visualmente pelo usuário).
- Mapa sem redimensionamento (alças, "Restaurar tamanho" e `mapa-tamanho-servico` removidos no redesign da fase 4; o histórico está em `docs/historico_plano.md`).
- "Exige atenção agora": faixa horizontal rolável, sem limite de 3 (opção A). (mantida no plano)
- Selos de etapa claros escurecidos (#0A6AA3 e #0B6F6B) e demais textos escurecidos (V8) para chegar a 4,5:1. Alvos de 44px só até 640px (V2 recusado pelo usuário).

### Divergências intencionais: Dados e papéis (2.8b), versão original

- Sem nó de destino na lista: `dados_campos.json` não tem `target`, então a coluna Destino do CSV sai vazia. Mostrar o destino exige enriquecer o JSON (ou o back-end).
- Alvos de 44px só até 700px ou em toque; rótulos `sr-only` extras ("Origem:", "Dado:", "Projeto:"); data do nome do CSV pelo relógio local.

### Divergências intencionais: Biblioteca (2.6), versão original

- KPIs "Procedimentos", "Confirmados", "Com passos a confirmar" e "Em revisão" clicáveis (no protótipo são informativos); "Procedimentos" limpa também a aba, enquanto "Limpar filtros" mantém a aba (aprovado pelo usuário).
- Favoritos e recentes por navegador, sem login (`zamp.procedimentos.favoritos.v1` e `zamp.procedimentos.recentes.v1`; limite de 12 recentes).
- A Biblioteca lista os 33 procedimentos do catálogo (e os do time, da 2.6b).

### Divergências intencionais: Novo procedimento (2.6b), versão original

- Sem Upload/IA, vídeo, "Confirmado", "Publicar" e papéis; diálogos acessíveis no lugar do toque duplo.
- Alvos de 44px e fonte de 16px só até 640px; cabeçalho do passo em 3 linhas a 390px; rodapé "Status atual" oculto até 640px (regra do protótipo).
- No editor, `.lbl3` e h1 "Novo procedimento" ("Editar procedimento" em edição), pois o protótipo não tem `header.h4x` ali.
- "Descartar" em edição não apaga o rascunho guardado (o protótipo apaga). Data local em vez de UTC. Código `DEMO-NNN` = maior número usado + 1.
- O botão primário do rodapé fica sozinho na segunda linha entre 801 e 909px com 4 botões; o item "N trecho(s) em [colchetes]" quebra em 2 linhas (métrica do webfont).
- KPIs "Confirmados" e "Com passos a confirmar" contam catálogo e time; sem vista nem aba "do time".
- Mudança GLOBAL de comportamento: rolagem ao topo e foco em `#conteudo` a cada troca de rota, no `LayoutPrincipal`.

### Decisões D1 a D9 do Novo procedimento (texto integral)

Todas aceitas como recomendadas; D5 segue o protótipo.

- D1: rota única `/cadastro` com `?passo=` e `?aba=`. D2: "Começar novo" sem aba Upload/IA. D3: IA e upload adiados para o back-end (sem chave no navegador; risco de LGPD).
- D4: sem vídeo de origem e sem minuto por passo. D5: salvar rascunho exige nome, sistema e título em todos os passos. D6: sem papéis, "Confirmado" e "Publicar"; id do time `time-<id>` e código `DEMO-NNN` crescente.
- D7: diálogos acessíveis no lugar do toque duplo. D8: chaves versionadas `zamp.procedimentos.rascunho.v1` e `zamp.procedimentos.time.v1`, sem migrar as do protótipo. D9: sem `.rd-sub` e sem `.proto-badge`.

### Pendências e decisões em aberto: Validação manual do usuário (listas originais)

- **2.4, Demandas e Guia de uso:** Chrome e Firefox, temas claro e escuro, 390px; arrastar, select dentro do cartão no Firefox, Esc durante o arrasto, rolagem horizontal ao arrastar lista; o passeio rápido.
- **2.5, Implantações:** layout do item 7 e tema escuro; lápis do "Pend" (item 8); arrasto e alças do mapa; foco visível no título da lista e barra de rolagem de "Exige atenção agora".
- **2.6b, `/cadastro`:** o usuário ainda vai testar; conferir o `git diff` antes de commitar (o `prettier --write` rodou em arquivos já modificados).
- **Início:** hover e foco do botão "Abrir" dos resultados da busca (azul no hover e no `:focus-visible`) só foram conferidos por leitura de CSS e testes.
- **Sistemas, Gravações e Dados e papéis (07/12/2026):** validação manual do usuário.

### Demandas e Guia de uso: itens resolvidos na fase 4 (retirados das pendências)

Conferido no código em 08/12/2026. Resolvido na fase 4 e retirado do plano:

- Padding duplicado entre `.layout__pagina` (`LayoutPrincipal.css:253-257`) e `.pg3` (`css/style.css:184`), que deixava o conteúdo mais estreito que o protótipo (alta): resolvido; `.layout__pagina:has(> .pg3)` zera o padding (`app/LayoutPrincipal.css`).
- Células do Calendário sobrepostas a 390px em `.dm-cel` (alta): resolvido (`demandas.css`, `.dm-cel` com `min-width: 0` e, até 640px, `aspect-ratio: auto`).
- Balão do passeio translúcido no tema escuro (`.tut-card`, alta): resolvido (`PasseioRapido.css`, fundo `var(--popover)` no escuro).
- Alvos de 44px dos botões de Demandas e do passeio até 640px: aplicados (`demandas.css`, `PasseioRapido.css`).
- V1 e V4 da passada de 04/12/2026: corrigidos e revalidados (aprovado).

Texto original da passada do visual-validator em 04/12/2026 (Demandas reprovada, Guia e passeio parcial): "padding duplicado entre `.layout__pagina` (`LayoutPrincipal.css:253-257`) e `.pg3` (`css/style.css:184`), que deixa o conteúdo mais estreito que o protótipo (alta); células do Calendário sobrepostas a 390px em `.dm-cel` (alta); balão do passeio translúcido no tema escuro (`.tut-card`, alta); contraste de etiquetas, prazo, avatar, selo e `.gd-n` no escuro (média); alvos de toque menores que 44px, placeholder da busca, título do mês e primeira lista cortados a 390px (baixas). V1 e V4 foram corrigidos e revalidados (aprovado)." Os itens de contraste e as baixas ficaram no plano por dúvida (o contraste de `.dm-prazo`, `.dm-av` e `.dm-ct` no escuro foi tratado em `demandas.css`, V5, mas os demais não foram reconferidos).

### Pendências por tela: versões originais (mantidas e encurtadas no plano)

**Sistemas**

- Fora do escopo, a decidir: fluxograma SVG, validações editáveis e botão "Novo sistema".
- `?sistema=` na Biblioteca para o link "Ver todos os procedimentos".
- `src/telas/sistemas/sistemas.css` continua só com um comentário; a remoção depende de autorização.

**Demandas e Guia de uso**

- Arrastar e soltar não funciona em toque (os botões de mover servem); sem reordenação de listas por teclado (opcional: botões "mover lista"; o protótipo também não tem).
- Cartões de lista ou quadro arquivado ficam fora das consultas; não há função para listar ou restaurar arquivados.
- Abertura automática do passeio rápido no primeiro acesso não migrada (depende de modo demonstração e login). Fundo inerte com Tab preso no passeio (divergência de acessibilidade).
- Textos do guia e do passeio citam coisas que não existem (botão "Ajuda" do menu, barra de abas e rascunho, Pendências e Cobertura, perfil de editor, Perfis e permissões); mantidos como no protótipo por decisão do usuário.
- Avisos de React sobre `stroke-dasharray` e `stroke-dashoffset` no gráfico de rosca do Início. Observação O1 (anel roxo no ícone do calendário): não reproduzida.

**Gravações e barra "Seções da Biblioteca"**

- Nenhuma gravação tem transcript; o painel de transcrição (testado só com dados fictícios) não aparece.
- Contraste no tema escuro de `.ch4 li.on` e do botão Assistir (mantido como no protótipo).
- Alvos de toque menores que 44px na régua de capítulos, no "Abrir gravação" e nos itens da barra "Seções da Biblioteca" (iguais ao protótipo). O histórico acima registra correção de alvos de 44px no celular em Gravações (`b5135de`); mantido no plano para reconferir.
- F-09 da decisão 0009 adicionada e pendente.

**Layout e acessibilidade mantidos como o protótipo**

- **Biblioteca (2.6, decisão de 05/12/2026):** V3 (anel de foco dos campos e da estrela, ~2,3:1 no claro); V4 (contraste das etiquetas de sistema, do selo "Confirmado" e da estrela favorita no claro); V6 (abas `role="tab"` sem setas); V7 (estado ativo do KPI distinto do hover só por anel de 1px); ícone `.rd-ki` de 42px contra 46px entre 768 e 1024px, pela regra global `zamp-app/src/telas/inicio/inicio.css:192-197` (restringir ao Início fica para depois).
- **Novo procedimento (2.6b):** V4 (checklist com estado só por ícone ✓/!, sem texto alternativo); V5 (placeholder 3,42:1 no claro); ícone de play ao lado do código `DEMO-NNN` no cartão do time (parece vídeo).
- **Implantações (2.5), observações sem decisão:** placeholder do campo "Nova pendência" truncado no celular; checkbox com input 18x18 (a área clicável de 44px é o rótulo); foco nos estados do SVG do mapa usa `path` (`componentes/MapaBrasil.css:74`), lido só no CSS; `letter-spacing` do h1 do cabeçalho (-0.035em contra -0.02em) e `margin` do subtítulo (8px contra 6px).
- **Adiados (2.6):** "Mais filtros", "Exportar lista", "Gravação de dd/mm" e vídeo. Não verificados pelo validador: aba Recentes com itens reais e paginação de várias páginas dentro de um KPI.
- **Adiados (2.2):** token de cor de erro em `tokens.css`; linha da loja apertada em celular; altura do select cerca de 4px maior que a da busca.

### A 320px, Observações e Dependem do back-end (versões originais)

- `/biblioteca` rola 12px na horizontal por causa dos cartões `li.pc2`/`a.pc2-m`, que ficam com 300px de largura (regra responsável não localizada).
- O menu fixo de baixo (`.menu__nav`/`.menu__rodape`) passa da largura da tela: "Implantações" aparece cortado e "Buscar" fica fora; não aumenta a largura da página; não se sabe se é intencional.
- `main#conteudo` focado a cada troca de rota pode ser anunciado como região por leitor de tela (checar manualmente).
- Alvos de 34 a 42px no menu lateral e na barra superior a 390px (layout compartilhado); chip "Demonstração / Dados só neste navegador" atrás de "Buscar em tudo" a 860px (layout compartilhado).
- Não verificados: Firefox, WebKit, leitor de tela real e `prefers-reduced-motion`. Valores do toast (96, 112, 120, 136 e 200px) fixos no CSS.
- "Em revisão" no time: regra futura `status==='em_revisao'` (`referencia/telas/biblioteca.js:120`).
- Dependem do back-end: trocar a gravação no navegador pelas APIs do contrato (`/api/lojas`, pendências, Demandas, favoritos e recentes, procedimentos do time), a confirmar em `docs/contrato_frontend_backend.md`; destino dos dados em Dados e papéis; login e permissões (só editores gravam), papéis, "Publicar", versionamento e T6 (IA, upload e prévia do Novo procedimento).

### Fase 5: forma original (tabelas e sublistas separadas)

Na limpeza, as tabelas e sublistas de 5.1 a 5.9 foram unidas em um bloco por item, sem retirar campo, situação, item ou dependência; a nota "As dependências de 5.5 a 5.9 foram aprovadas pelo usuário em 08/12/2026." virou a marca "(aprovada)" na coluna de dependência. Os "Sugerido" foram encurtados sem perder o conteúdo; o texto original deles segue:

- **Sugerido, exclusão de loja:** hoje apaga só as pendências (decisão vigente); passar a tratar também chamados, checklist e agenda da loja, com aviso antes de excluir.
- **Sugerido, Início:** os KPIs e "Próximas inaugurações" devem usar a data de inauguração da ficha, evitando duas fontes da mesma data (relaciona-se a 5.5).
- **Sugerido, Biblioteca e Detalhe:** mostrar, nos procedimentos, as lojas relacionadas e permitir abrir o procedimento a partir da ficha e do painel HORSE.
- **Sugerido, Dados e papéis:** incluir os novos campos (chamado, tipo de projeto, situações do checklist) no inventário de dados, com a LGPD em vista.
- **Sugerido, back-end:** listar os novos dados da Fase 5 em `docs/contrato_frontend_backend.md`; até lá, gravação no navegador por `src/servicos/`.

### Onde parei / como continuar: linhas retiradas

- **Quando consultar o histórico:** se precisar saber como ou por que algo foi feito, valores medidos, commits ou pendências detalhadas por tela, leia `docs/historico_fase4.md` (fase 4 e sessões de 07/12/2026) e, para o que veio antes, `docs/historico_plano.md`.
- **Pendências principais:** validação manual do usuário (Sistemas, Gravações, Dados e papéis, Mapa, Implantações, Demandas, Biblioteca, Início); texto branco sobre o roxo do tema escuro (#8B7DFF, 3,24:1) em botões primários do detalhe do procedimento e em `.gv-ass`; formulário de cadastro e exclusão de loja do Mapa (redesenho adiado); estados de carregamento e erro de Implantações; CSS de caixa de ícone repetido entre telas (extrair).
- **Adiado por decisão do usuário:** Mapa visual (até existir desenho ou protótipo), Vídeos pelo OneDrive e back-end.
