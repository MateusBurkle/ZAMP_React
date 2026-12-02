# ZAMP

Protótipo do Caderno Técnico do grupo ZAMP: procedimentos, sistemas, gravações, mapa de lojas e implantações.

> Repositório privado. Contém processos internos.

## Estrutura

```text
ZAMP/
├── .claude/agents/        # Agentes do Claude Code (orquestrador e frontend)
├── backup/                # Protótipo original que funciona, usado como referência
├── css/style.css          # Estilos
├── dados/                 # Dados do protótipo em JSON (ver dados/mapa_dados.md)
├── docs/
│   ├── diretrizes_desenvolvimento.md
│   ├── plano_migracao_react.md
│   └── Processos_ZAMP/    # Processos documentados (fonte do conteúdo)
├── js/
│   ├── app.js             # Código da aplicação
│   └── dados.js           # Dados carregados pelo protótipo
├── index.html             # Entrada do protótipo
└── README.md
```

## Como abrir o protótipo

Abra o `index.html` no navegador. A página carrega os scripts da pasta `js/` e o CSS de `css/`.

## Aplicação React

A migração para React está em [`zamp-app/`](zamp-app/). Instalação, scripts e rotas estão no [README do zamp-app](zamp-app/README.md). As decisões técnicas ficam em `docs/decisoes/`.

## Documentação

- Regras de desenvolvimento: `docs/diretrizes_desenvolvimento.md`
- Plano de migração para React: `docs/plano_migracao_react.md`

## Fluxo de trabalho

Nada é enviado direto para a `main`. Cada tarefa tem sua branch (`feature/...`, `fix/...` ou `docs/...`) e entra por Pull Request.
