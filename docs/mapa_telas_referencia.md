# Mapa de telas de referência (protótipo)

Use este arquivo para localizar a referência de cada tela. Cada tela tem um arquivo próprio em `referencia/telas/`, e as dependências compartilhadas estão em `referencia/compartilhado.js`. Veja `referencia/LEIA-ME.md`.

As linhas valem para o `js/app.js` atual. Se o arquivo mudar, procure pelo nome da função.

Regra de uso: o protótipo é referência de **comportamento e conteúdo**. Não copie a estrutura dele (um único script com HTML em strings). Recrie cada tela como componente React, seguindo `docs/diretrizes_desenvolvimento.md`.

| Tela | Rota sugerida | Funções de referência (linha no `js/app.js`) | Dados principais (`dados/`) |
|---|---|---|---|
| Login | `/entrar` | `loginPagina` (1386), `renderLogin` (1403) | Autenticação (Supabase; modo demonstração sem configuração) |
| Início | `/` | `homeView` (331) | `procedimentos`, `sistemas` |
| Biblioteca | `/biblioteca` | `hd4` (411), `rdKpisProc` (1443), `procNovo` (1508), `iaComposer` (575) | `procedimentos`, `procedimentos_complementares` |
| Procedimento (detalhe) | `/biblioteca/:id` | `focusView` (354) | `procedimentos`, `capturas`, `validacoes` |
| Demandas | `/demandas` | `demandasView` (784) | a definir |
| Mapa de lojas | `/mapa` | `mapaView` (961), `lojasView` (946), `mapaSvg` (917) | lojas (a definir) |
| Implantações | `/implantacoes` | `implView` (1630) | lojas em implantação (a definir) |
| Sistemas | `/sistemas` | `tabSistemas4` (418) | `sistemas` |
| Gravações | `/gravacoes` | `gravView` (1245) | `gravacoes`, `gravacao_segmentos`, `gravacao_eventos` |
| Mapa visual (Linha do tempo) | `/mapa-visual` | Funções a localizar | `gravacoes`, `gravacao_segmentos` |
| Dados e papéis | `/dados` | `tabDados4` (462) | `dados_campos`, `papeis` |
| Guia de uso | `/ajuda` | `ajudaView` (1052) | a definir |
| Pendências | `/pendencias` | `tabPendencias4` (475) | `validacoes` |
| Cobertura | `/cobertura` | `tabCobertura4` (484) | `telas_referencia` |

## Código morto (não migrar)

- `tabMapa4`: não é chamada em nenhum lugar.
- `stub` e o ramo `false` de `render`: nunca executados.

## Confirmações

- ✅ Mapa visual é uma tela própria (separada de Mapa de lojas).
- ✅ Caderno é o nome geral do sistema.

## Pendências (adiadas)

- Pendências (tela): adiada até confirmação.
- Cobertura (tela): adiada até confirmação.
- Os dados marcados como "a definir" precisam de mapeamento antes da migração.
