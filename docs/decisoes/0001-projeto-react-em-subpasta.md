# 0001: Projeto React na subpasta `zamp-app/`

- Data: 2026-12-02
- Status: aceita
- Fase: 1 (base do projeto)

## Contexto

A raiz do repositório guarda o protótipo HTML (`index.html`, `js/`, `css/`, `backup/`), que continua sendo a referência de comportamento e conteúdo durante a migração. Colocar o projeto React na raiz misturaria os dois e arriscaria sobrescrever arquivos do protótipo.

## Decisão

O projeto React fica em `zamp-app/`, com `package.json`, configurações e dependências próprios. A raiz mantém o protótipo sem alterações.

## Consequências

- Os comandos `npm` rodam dentro de `zamp-app/`.
- O GitHub Actions precisa de `working-directory: zamp-app` e do cache do npm apontando para `zamp-app/package-lock.json`.
- O workflow fica em `.github/workflows/` na raiz, porque o GitHub só lê workflows desse local.
- Quando a migração terminar, a mudança do protótipo para fora da raiz exige uma nova decisão.
