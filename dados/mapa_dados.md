# Mapa dos dados do protótipo

As chaves originais eram nomes minificados do `js/dados.js`. Cada uma foi convertida para JSON e renomeada. A coluna "Certeza" indica o quanto o nome foi inferido do conteúdo: confirme os itens marcados como média ou baixa antes de usá-los no React.

| Chave original | Arquivo novo | Conteúdo | Certeza |
|---|---|---|---|
| `G` | `procedimentos.json` | Procedimentos do catálogo (33) | alta |
| `R` | `procedimentos_complementares.json` | Procedimentos de demonstração do sistema Excel (9) | média |
| `at` | `sistemas.json` | Sistemas (SOMA, Excel etc.) (10) | alta |
| `X` | `gravacoes.json` | Gravações de reuniões (3) | alta |
| `ot` | `gravacao_meta_expansao.json` | Metadados da gravação de 30/10 (duplica parte de X) | média |
| `ke` | `gravacao_meta_celula.json` | Metadados da gravação de 03/11 (duplica parte de X) | média |
| `F` | `capturas.json` | Capturas de tela da gravação (19) | alta |
| `I` | `gravacao_segmentos.json` | Segmentos da linha do tempo (22) | alta |
| `et` | `gravacao_eventos.json` | Eventos observados nas gravações (17) | alta |
| `je` | `gravacao_partes.json` | Partes das gravações com início e fim (7) | alta |
| `L` | `dados_campos.json` | Campos de dados e origem (17) | alta |
| `De` | `papeis.json` | Papéis e evidências (7) | alta |
| `Oe` | `validacoes.json` | Pontos de validação com severidade (10) | alta |
| `Pe` | `aspectos_solicitacao.json` | Aspectos da solicitação com procedimentos relacionados (7) | média |
| `V` | `categorias.json` | Categorias: projeto, desmobilização, transversal | alta |
| `Xe` | `categorias_lista.json` | Mesmas categorias, em lista (duplica V) | alta |
| `Ae` | `contexto_reunioes.json` | Nomes das reuniões e gravações (3) | alta |
| `Ne` | `regra_status_validacao.json` | Regra e motivo do status de validação | média |
| `Ge` | `rotulos_status.json` | Rótulos do status de validação | média |
| `Ke` | `rotulos_status_alt.json` | Outros rótulos de status (confirmar se é duplicado) | baixa |
| `Je` | `niveis_evidencia.json` | Níveis de evidência (rótulos) | média |
| `qe` | `niveis_evidencia_alt.json` | Outros rótulos de evidência (confirmar se é duplicado) | baixa |
| `Ze` | `acoes.json` | Ações possíveis nos passos | média |
| `tt` | `telas_referencia.json` | Descrições das telas de referência (17) | média |
| `pt` | `situacao_captura.json` | Situação da captura (publicada, retida, quarentena) | alta |

Observação: nomes que diferem só por maiúsculas (ex.: `Ke` e `ke`) colidiriam no Windows, por isso todos os arquivos ganharam nomes descritivos em minúsculas.
