import type { NomeIcone } from '../componentes/Icone.tsx';

export interface ItemMenu {
  path: string;
  label: string;
  icon: NomeIcone;
  // Outras rotas que também deixam este item ativo (mesmo grupo no protótipo).
  relatedPaths?: readonly string[];
}

// Itens do menu lateral, na ordem do protótipo (const SEC em js/app.js).
export const menuItems: readonly ItemMenu[] = [
  { path: '/', label: 'Início', icon: 'home' },
  {
    path: '/biblioteca',
    label: 'Biblioteca',
    icon: 'book',
    // Grupo da Biblioteca no protótipo (rdGrupo): procedimentos, sistemas, gravações e dados.
    relatedPaths: ['/cadastro', '/sistemas', '/gravacoes', '/dados'],
  },
  { path: '/demandas', label: 'Demandas', icon: 'task' },
  { path: '/mapa', label: 'Mapa', icon: 'map' },
  { path: '/implantacoes', label: 'Implantações', icon: 'rocket' },
  // Lojas: lista em /lojas; ficha, checklist e entrega (/lojas/:id...) mantêm o item ativo.
  { path: '/lojas', label: 'Lojas', icon: 'store', relatedPaths: ['/lojas'] },
  // Agenda: fica ativa também nas regras de prazo (segunda aba da mesma área).
  {
    path: '/agenda-fornecedores',
    label: 'Agenda',
    icon: 'calendar-days',
    relatedPaths: ['/regras-prazo'],
  },
  // HORSE: Painel em /horse. A HORSE de uma loja (/lojas/:id/horse) mantém Lojas ativo.
  { path: '/horse', label: 'HORSE', icon: 'horse' },
  { path: '/relatorio', label: 'Relatório', icon: 'relatorio' },
];

// Rota do item "Ajuda", no rodapé do menu.
export const helpPath = '/ajuda';

// Complemento do breadcrumb por rota (const SECT e rdGrupo em js/app.js).
// Rotas da Biblioteca recebem o prefixo "Biblioteca / ".
const sectionTitles: Record<string, string> = {
  '/biblioteca': 'Biblioteca / Procedimentos',
  '/cadastro': 'Biblioteca / Procedimentos',
  '/sistemas': 'Biblioteca / Sistemas',
  '/gravacoes': 'Biblioteca / Gravações',
  '/dados': 'Biblioteca / Dados e papéis',
  '/demandas': 'Demandas',
  '/mapa': 'Mapa de lojas',
  '/implantacoes': 'Implantações',
  '/lojas': 'Lojas',
  '/agenda-fornecedores': 'Agenda',
  '/regras-prazo': 'Agenda',
  '/relatorio': 'Relatório',
  '/ajuda': 'Guia de uso',
};

// Remove a barra final ("/biblioteca/" vira "/biblioteca"), como getSecaoBibliotecaAtual.
function semBarraFinal(pathname: string): string {
  return pathname.length > 1 ? pathname.replace(/\/+$/, '') || '/' : pathname;
}

// Rotas com subcaminho herdam o título da seção (ex.: /gravacoes/:id usa o de /gravacoes).
// /biblioteca/:id não passa por aqui: é rota de modo foco, sem cabeçalho.
export function getSectionTitle(rota: string): string | null {
  const pathname = semBarraFinal(rota);
  const exato = sectionTitles[pathname];
  if (exato) return exato;
  const secao = '/' + (pathname.split('/')[1] ?? '');
  return pathname.startsWith(secao + '/') ? (sectionTitles[secao] ?? null) : null;
}

function casaCaminho(pathname: string, caminho: string): boolean {
  return pathname === caminho || pathname.startsWith(caminho + '/');
}

// Indica se o item do menu fica ativo na rota atual (rdAtivo em js/app.js).
export function isMenuItemActive(item: ItemMenu, rota: string): boolean {
  const pathname = semBarraFinal(rota);
  if (item.path === '/') return pathname === '/';
  if (pathname === item.path) return true;
  return item.relatedPaths?.some((p) => casaCaminho(pathname, p)) ?? false;
}

// Telas da área Agenda, que mostram as abas "Agenda" e "Regras de prazo".
export function ehRotaDaAgenda(rota: string): boolean {
  const pathname = semBarraFinal(rota);
  return pathname === '/agenda-fornecedores' || pathname === '/regras-prazo';
}

// /biblioteca/:id abre o procedimento em "modo foco": menu estreito e sem cabeçalho.
export function isFocusRoute(pathname: string): boolean {
  return /^\/biblioteca\/[^/]+\/?$/.test(pathname);
}
