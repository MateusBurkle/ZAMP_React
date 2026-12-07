import type { NomeIcone } from '../componentes/Icone.tsx';
import type { ContadoresSecoesBiblioteca } from '../servicos/secoes-biblioteca-servico.ts';

export interface SecaoBiblioteca {
  key: keyof ContadoresSecoesBiblioteca;
  path: string;
  label: string;
  icon: NomeIcone;
}

// Seções da barra, na ordem do protótipo (rdSub em js/app.js). "Mapa visual" fica fora.
export const secoesBiblioteca: readonly SecaoBiblioteca[] = [
  { key: 'procedimentos', path: '/biblioteca', label: 'Procedimentos', icon: 'lista-marcadores' },
  { key: 'sistemas', path: '/sistemas', label: 'Sistemas', icon: 'sys' },
  { key: 'gravacoes', path: '/gravacoes', label: 'Gravações', icon: 'video' },
  { key: 'dados', path: '/dados', label: 'Dados', icon: 'data' },
];

// Seção da Biblioteca da rota atual. Subcaminhos contam como a própria seção
// (/gravacoes/:id), exceto /biblioteca/:id, que é modo foco e não mostra a barra.
// /sistemas?sis= tem o mesmo pathname de /sistemas. /cadastro não mostra a barra.
export function getSecaoBibliotecaAtual(pathname: string): SecaoBiblioteca | null {
  const caminho = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  return (
    secoesBiblioteca.find((s) =>
      s.path === '/biblioteca'
        ? caminho === s.path
        : caminho === s.path || caminho.startsWith(s.path + '/'),
    ) ?? null
  );
}
