# 0002: Rotas da Fase 1

- Data: 2026-12-02
- Status: aceita
- Fase: 1 (base do projeto)

## Contexto

O plano de migração (`docs/plano_migracao_react.md`, seção 5) lista as telas confirmadas a partir do protótipo. O mapa de telas (`docs/mapa_telas_referencia.md`) cita também Pendências e Cobertura, ainda sem confirmação de que são telas próprias. A seção 5 do plano deixa em aberto "Mapa visual" e "Caderno".

## Decisão

- As rotas seguem a seção 5 do plano: `/`, `/biblioteca`, `/biblioteca/:id`, `/cadastro`, `/demandas`, `/mapa`, `/implantacoes`, `/sistemas`, `/gravacoes`, `/dados` e `/ajuda`, mais uma rota `*` para página não encontrada.
- `/entrar` fica fora do layout principal, sem menu.
- `/biblioteca/:id` e `/cadastro` existem, mas não aparecem no menu. O acesso é feito a partir de outras telas.
- Pendências (`/pendencias`) e Cobertura (`/cobertura`) ficam adiadas até a confirmação.
- "Mapa visual" e "Caderno" continuam em aberto e não têm rota.

## Consequências

- Na Fase 1, cada rota mostra uma tela provisória.
- Incluir Pendências, Cobertura ou "Mapa visual" depois exige atualizar `src/app/rotas.tsx`, `src/app/itens-menu.ts` e os testes de rotas.
