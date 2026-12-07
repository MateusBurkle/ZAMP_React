# 0009: Links reais dos vídeos das gravações no repositório privado

- Data: 2026-12-07
- Status: aceita
- Fase: 3 (tela Gravações)

## Contexto

A seção 8 de `docs/diretrizes_desenvolvimento.md` proíbe usar dados reais de gravações em exemplos, testes ou commits. O protótipo (`backup/prototipo_v1_funcionando.html`, bloco `GV_BASE`, `GV_ARQ` e `GV_FIXOS`) coloca por código os links dos vídeos no SharePoint em duas gravações (F-07 e F-08) e acrescenta uma gravação nova, a F-09 ("Treinamento BK é Fogo"), ainda não mapeada e também com link. Sem esses dados, a tela `/gravacoes` não mostra o botão "Assistir" nem a F-09, e fica diferente do protótipo.

O usuário confirmou que o repositório é privado e autorizou a mudança da diretriz.

## Decisão

- Enquanto o repositório for privado, podem ficar nele os links dos vídeos das gravações (SharePoint) e os metadados delas: título, data, código da fonte e descrição.
- Os links ficam em `zamp-app/src/dados/gravacoes.json`, no campo `url`, já codificados como o `GV_ARQ` do protótipo gera (`encodeURIComponent` no nome do arquivo). Estão em F-07, F-08 e F-09.
- A F-09 entra no mesmo arquivo com os campos do protótipo, incluindo `pendente: true`, duração 0, sem capítulos e sem sistemas. O tipo `Gravacao` ganha o campo opcional `pendente`.
- Continuam proibidos: transcrições reais, dados pessoais de clientes e colaboradores, chaves, tokens e senhas.
- A seção 8 da diretriz mantém a regra geral e registra esta exceção, com link para esta decisão.

## Consequências

- A lista de gravações passa a ter 4 itens; os indicadores mostram 4 gravações e 25% com legenda, e o botão "Assistir" aparece em F-07, F-08 e F-09.
- Os links dão acesso ao vídeo para quem tiver permissão no SharePoint. Quem tiver acesso ao repositório vê os endereços (incluindo o caminho da pasta pessoal onde os vídeos estão).
- Quando houver back-end, o `url` deve vir da API, e os links podem sair do JSON.

## Se o repositório deixar de ser privado

Antes de mudar a visibilidade:

1. Remover os campos `url` de `zamp-app/src/dados/gravacoes.json` (e de qualquer outro arquivo versionado que os contenha, como o protótipo em `backup/`) e trocar por dados fictícios ou pela leitura da API.
2. Reescrever o histórico do Git para tirar os links de todos os commits (por exemplo, com `git filter-repo`), porque apagar só na versão atual deixa os links nos commits antigos.
3. Rever esta decisão e a exceção da seção 8 da diretriz, marcando a decisão como substituída.
