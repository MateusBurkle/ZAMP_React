# 0005: TypeScript fixado em ~6.0 e ESLint no lugar do oxlint

- Data: 2026-12-02
- Status: aceita
- Fase: 1 (base do projeto)

## Contexto

O template do Vite usa o oxlint como linter. O plano de migração (seção 3) e as diretrizes de desenvolvimento pedem ESLint e Prettier. Já existe o TypeScript 7, mas o typescript-eslint 8.x ainda não aceita essa versão.

## Decisão

- O TypeScript fica fixado em `~6.0` no `package.json`.
- O oxlint do template foi trocado pelo ESLint, com typescript-eslint, regras de React Hooks e React Refresh, e `eslint-config-prettier` para evitar conflito com o Prettier.

## Consequências

- `npm run lint` roda o ESLint, conforme o plano.
- A atualização para o TypeScript 7 fica bloqueada até o typescript-eslint dar suporte a ele. Quando isso acontecer, esta decisão deve ser revista.
