# Diretrizes de desenvolvimento: ZAMP

> Padrão proposto. Revise e ajuste cada item marcado com **[confirmar]** antes de usar.

## 1. Objetivo

Definir como o código do ZAMP é escrito, revisado e entregue, para que o orquestrador e os agentes sigam as mesmas regras.

## 2. Stack

- Front-end: React, Vite, TypeScript, React Router. Ver `docs/plano_migracao_react.md`.
- Back-end: **[confirmar]** a definir na etapa do Back End.
- Testes: Vitest e Testing Library (componentes); Playwright (fluxos completos).
- Qualidade: ESLint e Prettier.

## 3. Organização de pastas

- Telas em `src/telas/<nome-da-tela>/`.
- Componentes reutilizáveis em `src/componentes/`.
- Dados tipados em `src/dados/`.
- Acesso a dados somente por `src/servicos/`. Telas e componentes nunca leem JSON diretamente.
- Documentação em `docs/`. Decisões técnicas em `docs/decisoes/`.

## 4. Nomenclatura

- Arquivos de componente: `PascalCase.tsx` (ex.: `CardProcedimento.tsx`).
- Arquivos utilitários e serviços: `kebab-case.ts` (ex.: `procedimentos-servico.ts`).
- Código (variáveis, funções, tipos): **[confirmar]** em inglês.
- Textos visíveis ao usuário: português do Brasil, com acentos.

## 5. Padrões de código

- TypeScript estrito. Não usar `any`. Quando inevitável, justificar em comentário.
- Componentes funcionais. Um componente por arquivo.
- Lógica de negócio fora dos componentes (em `src/servicos/` ou `src/utilitarios/`).
- Tratar estados de carregamento, erro e vazio em toda tela que busca dados.
- Acessibilidade básica: rótulos em campos, texto alternativo em imagens, navegação por teclado.
- Não deixar `console.log` de depuração no código entregue.

## 6. Fluxo de trabalho com Git

- Nada é enviado direto para a `main`.
- Cada tarefa em uma branch: `feature/<descricao>`, `fix/<descricao>` ou `docs/<descricao>`.
- Mensagens de commit no formato `tipo: descrição curta`, por exemplo `feat: adiciona tela de biblioteca`. Tipos: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`.
- Toda mudança entra por Pull Request, com descrição do que mudou e como testar.

## 7. Definição de pronto

Uma tarefa só está pronta quando:

- [ ] Atende aos critérios de aceite recebidos do orquestrador.
- [ ] `lint`, `build` e testes passam sem erro.
- [ ] Não há dados pessoais reais, segredos ou arquivos temporários no commit.
- [ ] Documentação afetada foi atualizada (README ou `docs/`).
- [ ] O resultado foi comparado com o protótipo original (`backup/prototipo_v1_funcionando.html`), quando a tela já existia.

## 8. Dados e LGPD

- Não usar dados reais de clientes, colaboradores ou gravações em exemplos, testes ou commits. Usar dados fictícios.
- Transcrições e nomes de pessoas só aparecem quando a tela exige, e nunca em logs.
- Chaves de acesso, tokens e senhas nunca vão para o repositório. Usar variáveis de ambiente, com o arquivo `.env` fora do Git.
- Exceção, só enquanto o repositório for privado: os links dos vídeos das gravações (SharePoint) e os metadados delas (título, data, código da fonte e descrição) podem ficar no repositório. Transcrições reais, dados pessoais de clientes e colaboradores, chaves e senhas continuam proibidos. Ver a decisão [0009](decisoes/0009-links-reais-das-gravacoes.md).

## 9. Revisão

- Toda mudança passa por revisão antes do merge. A revisão confere as diretrizes, os critérios de aceite e a segurança.
- O orquestrador faz a conferência final contra os critérios de aceite enviados na delegação.
