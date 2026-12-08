# zamp-app

Aplicação React do ZAMP, resultado da migração do protótipo HTML que fica na raiz do repositório. O plano completo está em [`../docs/plano_migracao_react.md`](../docs/plano_migracao_react.md).

Stack: Vite, React, TypeScript, React Router, ESLint, Prettier, Vitest e Testing Library.

## Requisitos

- Node.js 22 (a mesma versão usada no GitHub Actions)
- npm (vem com o Node.js)

## Instalação

Todos os comandos rodam dentro de `zamp-app/`, não na raiz do repositório.

```bash
cd zamp-app
npm ci        # instala as versões exatas do package-lock.json
npm run dev   # sobe o servidor de desenvolvimento
```

Use `npm install` apenas para adicionar ou atualizar dependências.

## Scripts

| Comando                | O que faz                                 |
| ---------------------- | ----------------------------------------- |
| `npm run dev`          | Sobe o servidor de desenvolvimento (Vite) |
| `npm run build`        | Checa os tipos e gera o build em `dist/`  |
| `npm run preview`      | Serve o build gerado                      |
| `npm run lint`         | Roda o ESLint                             |
| `npm run format`       | Formata o código com o Prettier           |
| `npm run format:check` | Confere a formatação sem alterar arquivos |
| `npm test`             | Roda os testes uma vez (Vitest)           |
| `npm run test:watch`   | Roda os testes em modo de observação      |

Antes de abrir um Pull Request, rode `lint`, `format:check`, `test` e `build`. O GitHub Actions (`.github/workflows/ci.yml`, na raiz) roda os mesmos passos em todo push e Pull Request para a `main`.

## Estrutura de pastas

```text
zamp-app/
├── public/            # Arquivos estáticos
├── src/
│   ├── app/           # Inicialização, rotas, menu e layout geral
│   ├── telas/         # Uma pasta por tela
│   ├── componentes/   # Componentes reutilizáveis
│   ├── dados/         # Dados (JSON) e tipos TypeScript
│   ├── servicos/      # Acesso a dados (telas e componentes nunca leem JSON diretamente)
│   ├── estilos/       # CSS global, tokens do tema e fontes
│   └── utilitarios/   # Funções auxiliares
└── testes/            # Testes de integração e ponta a ponta
```

Os testes de componente ficam ao lado do arquivo testado (`*.test.tsx`).

## Rotas atuais

Na Fase 1, cada rota mostra uma tela provisória. As rotas estão em `src/app/rotas.tsx` e os itens do menu em `src/app/itens-menu.ts`.

| Rota              | Tela                        | No menu              |
| ----------------- | --------------------------- | -------------------- |
| `/`               | Início                      | Sim                  |
| `/biblioteca`     | Biblioteca de procedimentos | Sim                  |
| `/biblioteca/:id` | Detalhe do procedimento     | Não                  |
| `/cadastro`       | Novo procedimento           | Não                  |
| `/demandas`       | Demandas                    | Sim                  |
| `/mapa`           | Mapa de lojas               | Sim                  |
| `/implantacoes`   | Implantações                | Sim                  |
| `/lojas/:id`      | Ficha da loja               | Não                  |
| `/sistemas`       | Sistemas                    | Não                  |
| `/gravacoes`      | Gravações                   | Não                  |
| `/dados`          | Dados e papéis              | Não                  |
| `/ajuda`          | Guia de uso                 | Sim (rodapé, Ajuda)  |
| `/entrar`         | Entrar                      | Não (fora do layout) |
| qualquer outra    | Página não encontrada       | Não                  |

Itens do menu, como no protótipo: Início, Biblioteca, Demandas, Mapa e Implantações; no rodapé, Buscar (Ctrl K), Ajuda e Tema. `/sistemas`, `/gravacoes`, `/dados` e `/cadastro` deixam a Biblioteca ativa. Ver [`0007`](../docs/decisoes/0007-marca-do-prototipo.md).

A Ficha da loja (`/lojas/:id`, fase 5.1) abre por link no Mapa de lojas e em Implantações, com `state: { origem: 'mapa' | 'implantacoes' }` para o botão Voltar. Sem origem (URL direta ou recarga), volta ao Mapa.

Serviços novos da Ficha da loja, todos com gravação no navegador até a fase de back-end:

- `src/servicos/chamados-servico.ts`: chamados da loja (número, item e data; chave `zamp.chamados.v1`; carga inicial fictícia em `src/dados/chamados.json`). Funções: `listarChamadosDaLoja`, `criarChamado`, `atualizarChamado`, `excluirChamado`, `validarChamado`. O número é único por loja. Excluir a loja apaga os chamados dela.
- `src/servicos/ficha-exemplos-servico.ts`: checklist, fornecedores e procedimentos de exemplo, somente leitura e fictícios (`obterChecklistDaLoja`, `obterFornecedoresDaLoja`, `obterProcedimentosDaLoja`). Provisório: as fases 5.2 e 5.4 substituem estas funções.
- `src/servicos/lojas-servico.ts`: a `Loja` ganhou os campos opcionais `numero` e `tipo_projeto` (`TIPOS_PROJETO` em `src/tipos/loja.ts`).

Pendências e Cobertura estão adiadas até confirmação. "Mapa visual" e "Caderno" continuam em aberto.

## Identidade visual e fontes

Cores, fontes e espaçamentos vêm do protótipo (`../css/style.css`) e estão definidos como variáveis em `src/estilos/tokens.css`. O manual de identidade visual (`../docs/identidade_visual/identidade_visual_faiston.pdf`) serve como guia da paleta.

As fontes Roboto e Roboto Slab vêm dos pacotes npm `@fontsource/roboto` (licença OFL-1.1) e `@fontsource/roboto-slab` (licença Apache-2.0). A Geist Mono, usada só no `kbd`, vem de `@fontsource/geist-mono` (licença OFL-1.1), como exceção às famílias do manual; ver [`0008`](../docs/decisoes/0008-tipografia-do-prototipo.md). Elas entram no build, sem CDN nem chamadas externas. Os imports ficam em `src/estilos/fontes.ts`: apenas o subconjunto latino e os pesos usados.

## Decisões técnicas

As decisões da Fase 1 (pasta do projeto, rotas, marca e layout do protótipo, tipografia do protótipo com texto base de 14 px e altura de linha de 22 px, conforme a [`0008`](../docs/decisoes/0008-tipografia-do-prototipo.md), que substitui a conversão de pt para px da 0004, versão do TypeScript e origem das fontes) estão registradas em [`../docs/decisoes/`](../docs/decisoes/).
