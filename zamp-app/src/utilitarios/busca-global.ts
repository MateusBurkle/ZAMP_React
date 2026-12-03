// Itens e filtro da busca global (Ctrl K). Referência: buildIdx, ckSearch e J em js/app.js.
// Nesta fase só entram os grupos "Ir para" e "Ações", que não dependem de dados.
// Procedimentos, passos, sistemas, gravações e dados entram quando as telas forem migradas.

export interface ItemBusca {
  id: string;
  group: 'Ir para' | 'Ações';
  symbol: string;
  title: string;
  subtitle: string;
  keywords: string;
  // Rota de destino, ou "tema" para a ação de alternar o tema.
  action: { type: 'navigate'; path: string } | { type: 'toggle-theme' };
}

// Mesma normalização do protótipo: sem acentos, minúsculas e sem espaços nas pontas.
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

const goTo = (id: string, title: string, path: string): ItemBusca => ({
  id,
  group: 'Ir para',
  symbol: '→',
  title,
  subtitle: 'Aba do Caderno',
  keywords: normalize(`${title} aba ir`),
  action: { type: 'navigate', path },
});

export const searchItems: readonly ItemBusca[] = [
  goTo('ir-procedimentos', 'Procedimentos', '/biblioteca'),
  goTo('ir-gravacoes', 'Gravações', '/gravacoes'),
  goTo('ir-sistemas', 'Sistemas', '/sistemas'),
  goTo('ir-mapa', 'Mapa de lojas', '/mapa'),
  goTo('ir-dados', 'Dados e papéis', '/dados'),
  {
    id: 'acao-tema',
    group: 'Ações',
    symbol: '◐',
    title: 'Alternar tema claro/escuro',
    subtitle: 'Preferência salva neste navegador',
    keywords: normalize('tema claro escuro dark light modo'),
    action: { type: 'toggle-theme' },
  },
];

// Todos os termos digitados precisam aparecer no título ou nas palavras-chave.
export function filterSearchItems(query: string): ItemBusca[] {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return [...searchItems];

  const fullQuery = normalize(query);
  const groupOrder: ItemBusca['group'][] = ['Ir para', 'Ações'];

  // Pontuação do protótipo: título igual vale mais que título que começa com o texto,
  // que vale mais que título que contém todos os termos.
  function score(item: ItemBusca): number {
    const title = normalize(item.title);
    if (title === fullQuery) return 10;
    if (title.startsWith(fullQuery)) return 6;
    if (terms.every((term) => title.includes(term))) return 4;
    return 0;
  }

  return searchItems
    .filter((item) =>
      terms.every((term) => item.keywords.includes(term) || normalize(item.title).includes(term)),
    )
    .map((item) => ({ item, value: score(item) }))
    .sort(
      (a, b) =>
        groupOrder.indexOf(a.item.group) - groupOrder.indexOf(b.item.group) || b.value - a.value,
    )
    .map(({ item }) => item);
}
