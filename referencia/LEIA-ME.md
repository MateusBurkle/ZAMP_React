# Referência das telas do protótipo

Arquivos gerados a partir de `js/app.js` do protótipo, para o agente de Front-end.

- `telas/<tela>.js`: código de entrada de uma tela, com cabeçalho contendo rota, dados e a lista de dependências. Leia este arquivo primeiro.
- `compartilhado.js`: funções, constantes e dados que as telas usam em comum. Cada bloco traz a linha original. Leia só os blocos listados no cabeçalho da tela.

Regras:

- Este código é referência de comportamento e conteúdo, não modelo de estrutura.
- Não inclui manipuladores de evento nem roteamento (`render`, `nav`). Implemente as interações pelo comportamento descrito.
- As dependências são identificadas por nome. Podem existir pequenas diferenças, então confirme qualquer bloco antes de reaproveitá-lo.
- Os dados usados estão em `dados/`.
