# Protótipo separado por tela

Gerado em 04/12/2026 a partir de `prototipo_v1_funcionando.html` e `style_atual.css`. Os originais não foram alterados.

## Como usar
Abra qualquer `.html` no navegador (mantenha a estrutura de pastas). São fotografias estáticas da tela: sem scripts, botões e filtros não funcionam.
Para ver o tema escuro, troque `data-mode="light"` por `data-mode="dark"` na tag `<html>`.

Ordem do CSS: `00-compartilhado/compartilhado.css`, depois o da tela, depois `00-compartilhado/icones.css`.

## Telas
| Pasta | Arquivo HTML | O que mostra |
|---|---|---|
| 00-compartilhado | busca.html | Busca Ctrl+K |
| 00-compartilhado | tutorial.html | Tutorial de primeiro acesso |
| 01-login | login.html | Tela de entrada |
| 02-inicio | inicio.html | Início |
| 03-procedimentos | lista.html | Lista de procedimentos |
| 03-procedimentos | novo-inicio.html | Novo procedimento: escolha do ponto de partida |
| 03-procedimentos | novo-upload.html | Começar novo: upload inteligente |
| 03-procedimentos | novo-manual.html | Começar novo: manual |
| 03-procedimentos | novo-previa.html | Prévia da IA (exemplo montado do catálogo, sem chamar IA) |
| 03-procedimentos | editor.html | Editor aberto a partir do primeiro modelo |
| 04-procedimento-etapas | etapas.html | Passo a passo (modo foco) |
| 05-sistemas | cartoes.html | Cartões de sistemas |
| 05-sistemas | detalhe.html | Página do sistema |
| 05-sistemas | formulario.html | Novo sistema |
| 05-sistemas | editor-fluxograma.html | Editor de fluxograma |
| 06-gravacoes | lista.html | Lista de gravações |
| 06-gravacoes | detalhe.html | Detalhe de gravação |
| 06-gravacoes | formulario.html | Nova gravação |
| 07-dados | dados.html | Dados e papéis |
| 08-demandas | quadro-vazio.html | Quadro sem dados |
| 08-demandas | quadro.html | Quadro (dados fictícios) |
| 08-demandas | cartao-aberto.html | Cartão aberto (fictício) |
| 08-demandas | minhas-tarefas.html | Minhas tarefas (dados fictícios) |
| 08-demandas | calendario.html | Calendário (dados fictícios) |
| 09-mapa | mapa.html | Mapa de lojas |
| 09-mapa | formulario-loja.html | Cadastro de loja |
| 10-implantacoes | vazio.html | Sem implantações |
| 10-implantacoes | com-exemplos.html | Com os exemplos fictícios do modo demonstração |
| 11-pendencias | pendencias.html | Pendências |
| 12-cobertura | cobertura.html | Cobertura |
| 13-guia-de-uso | guia.html | Guia de uso |

## Regras de CSS por arquivo
| Pasta | Regras |
|---|---|
| 00-compartilhado | 616 |
| 01-login | 59 |
| 02-inicio | 97 |
| 03-procedimentos | 201 |
| 04-procedimento-etapas | 275 |
| 05-sistemas | 341 |
| 06-gravacoes | 98 |
| 07-dados | 26 |
| 08-demandas | 96 |
| 09-mapa | 77 |
| 10-implantacoes | 154 |
| 11-pendencias | 24 |
| 12-cobertura | 30 |
| 13-guia-de-uso | 16 |
| Total | 2110 |

As duas primeiras linhas do CSS original (Tailwind compilado, temas) estão inteiras no compartilhado e não entram nessa contagem.
Uma regra fica na pasta da tela só quando é usada por ela e a separação não altera a ordem de aplicação. Nos demais casos fica no compartilhado.

## Arquivos .referencia.js
Cópias das funções do protótipo, agrupadas por tela. Não rodam sozinhas. A divisão segue os blocos do código original e pode haver funções auxiliares usadas por outras telas.
Versões substituídas estão marcadas com `VERSÃO SUBSTITUÍDA` (homeView, focusView e tabSistemas4).

## Conferência feita
31 estados, em 1366 px e 390 px, temas claro e escuro: 124 comparações com o protótipo.
Estilos calculados e capturas iguais, exceto no editor de fluxograma, onde o protótipo sorteia o identificador dos degradês a cada abertura (1 pixel de diferença em um dos casos).

Não conferido: passar o mouse, foco, arrastar, impressão, mensagens de erro, telas que exigem Supabase ou Groq e os estados não listados acima. Serviços externos foram bloqueados na captura.

## Dados de exemplo
Demandas (quadro, lista e cartão) e Implantações (com-exemplos) usam dados fictícios. A prévia da IA foi montada a partir do catálogo, sem chamar IA. O editor foi aberto pelo primeiro modelo.
Datas e saudações refletem o momento da captura.

## Pendências para decisão
- Menu "Mapa", topo "Mapa visual" e conteúdo "Mapa de lojas".
- `tabMapa4` e outras versões antigas: nada foi removido do original.
- Marca "Fidax" mantida.
- O script inicial do protótipo força o tema claro mesmo com o escuro salvo.
- `docs/mapa_telas_referencia.md` não foi consultado.

## Atenção
Os HTMLs e `dados.referencia.js` contêm dados do Caderno. Manter apenas em local ou repositório privado.

## Seletores sem uso nas telas capturadas (144)
Ficaram no compartilhado. Isso não prova que sejam código morto: podem aparecer em estados não capturados.

```
.acct
.b3-pend
.b3-pend .b3-ul
.b3-ul.plain li
.brand
.cf-arr
.cf-arr::after
.cf-f1
.cf-form
.cf-form .fx-acts
.cf-form .ia-in
.cf-form .sel4
.cf-form>h2
.cf-formw
.cf-locs
.cf-mv
.cf-n
.cf-n.ini
.cf-no
.cf-no .sel4
.cf-nos
.cf-num
.cf-prev
.cf-sec
.cf-sec legend
.cf-st.sujo
.cf-tag.deveria
.cf-tag.outro
.cf-v
.ck-empty
.cr-ia
.cr-ia .cr-ic
.cr-ia .gv-drop
.cr-ia .ia-in
.cr-ia .mp-2
.cr-ia .sel4
.cr-ia>*
.dm-card.arrastando
.dm-ind
.dm-list.arrastando
.dm-list.sobre
.dm-prazo.soon
.empty-state
.en-drop.arrasta
.en-sc
.en-sc .tl
.en-tela
.fl-n.fl-fim rect
.fl-n.fl-fim text
.flash
.fx-noshot
.fx-noshot p
.gv-caps
.gv-chk
.gv-chk label
.gv-drop.arrasta
.gv-sis
.gv-sis label
.gv-sis legend
.gv-trb
.ia-drop
.ia-drop .i3
.ia-drop:focus-within
.ia-drop:hover
.ia-gen
.ia-gen h2
.ia-gen p
.ia-go
.ia-grid
.ia-how
.ia-how li
.ia-how li::before
.ia-how span
.ia-meta
.ia-orb
.ia-orb .i3
.ia-priv
.ia-priv .i3
.ia-priv b
.ia-side
.ia-side>h3
.ia-skel
.ia-skel i
.ia-skel i:nth-child(2)
.ia-skel i:nth-child(3)
.ia-skel i:nth-child(4)
.ia-src pre
.ia-src summary
.modal
.modal-back
.mp-sit.s-ativa
.mp-sit.s-implantacao
.mp-sit.s-pausada
.mp-top
.nav
.nav a
.nav a:hover
.nav a[aria-current=page]
.nav::-webkit-scrollbar
.pg2-e
.pl4
.pl4 .t
.pl4 a
.pl4 a:hover
.pl4 a>.i3
.pl4 b
.pl4 small
.pl4x
.pl4x b
.pl4x p
.pr .foot
.pr .meta
.pr h1
.pr h2
.pr table
.pr td
.pr th
.pr tr
.sb
.sb-search
.sb-search kbd
.sb-search span
.sb-search:hover
.sc3
.shell
.si-concluida
.space
.space button
.space button[aria-checked=true]
.sy-st.none
.sy-v.none
.t3-eu
.t3-eu svg
.t3-eut
.t3-in
.tab
.tab[aria-selected=true]
.tablist
.theme-btn
.toast
[data-mode=dark] .btn.btn-primary
[data-mode=dark] .cf-st.sujo
[data-mode=dark] .modal
main .card-lift
```
