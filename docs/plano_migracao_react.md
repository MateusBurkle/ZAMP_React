# Plano de migração: protótipo ZAMP para React

**Status:** aprovado. Migração a iniciar. Protótipo continua em HTML até a Fase 1 começar.
**Decisão atual:** o protótipo continua em HTML puro até a aprovação deste plano.

---

## 0. Ativos já produzidos e onde entram

Estes ativos já existem e devem ser reaproveitados. Nenhum deles precisa ser refeito.

| Ativo já pronto | Onde está | Entra na fase | Como é usado |
|---|---|---|---|
| Dados em JSON, com nomes descritivos (25 grupos) | `dados/` e `mapa_dados.md` | Fase 3 | Viram `src/dados/` no React, com tipos TypeScript |
| Estilos atuais | `css/style.css` | Fase 1 | Base visual inicial. Cores e fontes são convertidas para os valores do manual de identidade visual |
| Manual de identidade visual | `docs/identidade_visual/` (a incluir) | Fase 1 | Define tokens de cor, tipografia e espaçamento antes da primeira tela |
| Mapa de telas e referências | `docs/mapa_telas_referencia.md` | Fase 2 | Lista as telas e a origem de cada uma |
| Um arquivo de referência por tela | `referencia/telas/*.js` | Fase 2 | Entrada de cada tarefa do Front-end. Cada arquivo traz as dependências |
| Dependências compartilhadas | `referencia/compartilhado.js` | Fase 2 | Lidas apenas pelos blocos listados em cada tela |
| Protótipo funcionando (backup) | `backup/prototipo_v1_funcionando.html` | Fase 4 | Referência visual e de comportamento nos testes lado a lado |
| Entrada do protótipo | `index.html`, `js/app.js`, `js/dados.js` | Somente referência | Não é migrado como estrutura. Serve de comparação |

Ordem de uso: manual e `css/style.css` antes da primeira tela; dados em JSON antes de qualquer tela que os use; referências por tela durante a Fase 2.

## 1. Objetivo

Transformar o protótipo em uma aplicação web mantível, com telas separadas, dados fora do código e base pronta para testes e para integração com um backend.

## 2. Por que React

| Situação atual (HTML puro) | Com React + Vite + TypeScript |
|---|---|
| Menu e cabeçalho repetidos em cada página | Um único layout compartilhado |
| Estado espalhado (`localStorage`, URL, variáveis globais) | Estado organizado por componente e por contexto |
| Erros só aparecem em tempo de execução | TypeScript aponta erros de dados e de chamadas antes de rodar |
| Código em um arquivo de ~440 KB | Componentes pequenos, cada um em seu arquivo |
| Testes difíceis de montar | Vitest e Testing Library com ferramentas prontas |

## 3. Stack proposta

- **Build:** Vite
- **Linguagem:** TypeScript
- **Interface:** React
- **Rotas:** React Router
- **Estilo:** manter o CSS atual como ponto de partida e, depois, avaliar Tailwind CSS ou um conjunto de componentes (ex.: shadcn/ui), já que o protótipo usa classes utilitárias
- **Qualidade:** ESLint, Prettier
- **Testes:** Vitest + Testing Library (componentes) e Playwright (fluxos completos)
- **Integração contínua:** GitHub Actions (testes e build a cada push e pull request)

## 4. Estrutura de pastas alvo

```text
zamp-app/
├── public/                  # Arquivos estáticos (ícone, imagens)
├── src/
│   ├── app/                 # Inicialização, rotas e layout geral
│   ├── telas/               # Uma pasta por tela (ver seção 5)
│   ├── componentes/         # Componentes reutilizáveis (botões, cards, tabelas)
│   ├── dados/               # Dados carregados (JSON) e tipos TypeScript
│   ├── servicos/            # Acesso a dados e API (hoje, arquivos locais)
│   ├── estilos/             # CSS global e variáveis de tema
│   └── utilitarios/         # Funções auxiliares
├── testes/                  # Testes de integração e ponta a ponta
├── docs/                    # Documentação e decisões técnicas
│   ├── Processos_ZAMP/      # Processos documentados (fonte do conteúdo)
│   └── decisoes/            # Registros de decisões (ADR)
├── package.json
├── tsconfig.json
└── README.md
```

## 5. Mapa de rotas (telas)

Telas confirmadas a partir do protótipo atual. Cada uma vira uma rota e um componente.

| Rota | Tela | Observação |
|---|---|---|
| `/` | Início | Painel inicial |
| `/biblioteca` | Biblioteca de procedimentos | Lista e busca de processos |
| `/biblioteca/:id` | Detalhe do procedimento | Passos, pré-requisitos, evidências |
| `/demandas` | Demandas | Tarefas e pendências |
| `/mapa` | Mapa de lojas | Mapa do Brasil por estado |
| `/mapa-visual` | Mapa visual (Linha do tempo) | Visualização em linha do tempo de gravações e implantações |
| `/implantacoes` | Implantações | Acompanhamento de lojas em implantação |
| `/sistemas` | Sistemas | Lista e página de cada sistema |
| `/gravacoes` | Gravações | Gravações e transcrições |
| `/dados` | Dados e papéis | Consulta de dados e perfis |
| `/ajuda` | Guia de uso | Ajuda do sistema |
| `/cadastro` (ou `/procedimentos/novo`) | Novo procedimento | Formulário de criação |

**Confirmações:**
- ✅ "Mapa visual" (linha do tempo) é uma tela separada de "Mapa de lojas".
- ✅ "Caderno" é o nome geral do sistema, não uma tela própria.

## 6. Dados

- **Hoje:** os dados estão em `js/dados.js` (objeto `window.__D`).
- **Alvo:** arquivos JSON em `src/dados/`, com tipos TypeScript para cada entidade (procedimento, passo, sistema, loja, gravação).
- **Processos documentados:** o conteúdo de `docs/Processos_ZAMP/` deve virar fonte de dados. A ideia é que atualizar um processo não exija alterar código.
- **Camada de serviço:** toda leitura passa por `src/servicos/`. Na fase inicial, ela lê os JSON locais. Quando houver backend, só essa camada muda.

## 7. Backend e perfis de acesso

O protótipo já prevê perfis (por exemplo, editor e superior podem cadastrar e editar lojas). Em produção:

- A regra de acesso deve ser validada no servidor, não apenas escondendo botões na tela.
- Opções: Supabase (banco, autenticação e regras de acesso prontos) ou uma API própria com autenticação.
- Dados pessoais e transcrições de gravações exigem tratamento conforme a LGPD: finalidade, controle de acesso, registro de quem acessou e prazo de retenção.

Este item não bloqueia a migração do front-end. Pode ser feito depois, desde que a camada de serviço (seção 6) esteja separada.

## 8. Fases

**Fase 1: Base do projeto**
- Criar o projeto com Vite, TypeScript, ESLint e Prettier.
- Configurar o layout com menu e rotas vazias.
- Configurar Git, README e GitHub Actions.

**Fase 2: Migração das telas**
- Migrar uma tela por vez, na ordem de maior uso (sugestão: Biblioteca e Detalhe do procedimento, depois Mapa e Implantações).
- Para cada tela: componentes, dados tipados, comparação visual com o protótipo.

**Fase 3: Dados e serviços**
- Mover os dados para JSON tipado.
- Criar a camada de serviço.

**Fase 4: Qualidade**
- Testes de componentes para as telas principais.
- Testes ponta a ponta dos fluxos: consultar procedimento, cadastrar loja, filtrar implantações.

**Fase 5: Backend e perfis** (quando houver necessidade de dados reais e múltiplos usuários)

## 9. Critérios de aceite por tela

- Mesmo conteúdo e comportamento do protótipo (comparação lado a lado).
- Sem erros no console do navegador.
- Funciona em telas de celular e de desktop.
- Textos e acentos corretos (UTF-8).
- Testes de componentes passando.

## 10. Riscos e cuidados

| Risco | Como reduzir |
|---|---|
| Migração longa e custosa | Fazer por telas, com o protótipo funcionando como referência até o fim |
| Divergência visual | Comparar cada tela com o protótipo antes de aceitar |
| Dados sensíveis expostos | Não publicar dados reais no repositório público; revisar antes de cada publicação |
| Dependência de uma só pessoa | Documentar decisões em `docs/decisoes/` e manter README atualizado |
| Escopo crescendo sem controle | Só migrar o que está no mapa de rotas; novas ideias vão para uma lista à parte |

## 11. Próximos passos

1. Aprovar este plano e a stack proposta.
2. Confirmar o mapa de rotas (seção 5), incluindo os dois pontos em aberto.
3. Continuar a separação em HTML por enquanto, usando a lista de telas como base.
4. Quando a decisão for tomada, começar a Fase 1.
