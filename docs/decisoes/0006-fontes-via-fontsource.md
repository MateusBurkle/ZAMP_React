# 0006: Fontes Roboto e Roboto Slab via @fontsource

- Data: 2026-12-02
- Status: aceita
- Fase: 1 (base do projeto)

## Contexto

O manual de identidade visual (página 8) exige Roboto e Roboto Slab. Carregar as fontes de uma CDN cria dependência de um serviço externo e envia dados de acesso a terceiros.

## Decisão

As fontes vêm dos pacotes npm `@fontsource/roboto` (licença OFL-1.1) e `@fontsource/roboto-slab` (licença Apache-2.0). Elas entram no build, sem CDN. São importados apenas o subconjunto latino, que inclui os acentos do português, e os pesos usados (Roboto 300, 400 e 500; Roboto Slab 400 e 700), em `zamp-app/src/estilos/fontes.ts`.

## Consequências

- A aplicação não faz chamadas externas para carregar fontes.
- As licenças permitem o uso e a distribuição junto com a aplicação.
- Um peso ou subconjunto novo exige um import novo em `fontes.ts`.

## Nota

A decisão [0008](0008-tipografia-do-prototipo.md) acrescenta a Geist Mono (`@fontsource/geist-mono`, licença OFL-1.1, peso 500, subconjunto latino) para o `kbd`, como exceção às famílias do manual.
