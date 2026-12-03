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
  '/ajuda': 'Guia de uso',
};

export function getSectionTitle(pathname: string): string | null {
  return sectionTitles[pathname] ?? null;
}

// Indica se o item do menu fica ativo na rota atual (rdAtivo em js/app.js).
export function isMenuItemActive(item: ItemMenu, pathname: string): boolean {
  if (item.path === '/') return pathname === '/';
  if (pathname === item.path) return true;
  return item.relatedPaths?.includes(pathname) ?? false;
}

// /biblioteca/:id abre o procedimento em "modo foco": menu estreito e sem cabeçalho.
export function isFocusRoute(pathname: string): boolean {
  return /^\/biblioteca\/[^/]+\/?$/.test(pathname);
}
