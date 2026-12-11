import { describe, expect, it } from 'vitest';
import { getSectionTitle, isMenuItemActive, menuItems } from './itens-menu.ts';

function ativos(rota: string): string[] {
  return menuItems.filter((item) => isMenuItemActive(item, rota)).map((item) => item.label);
}

describe('itens-menu: ordem e rotas', () => {
  it('segue a ordem aprovada, com HORSE entre Agenda e Relatório', () => {
    expect(menuItems.map((i) => [i.label, i.path])).toEqual([
      ['Início', '/'],
      ['Biblioteca', '/biblioteca'],
      ['Demandas', '/demandas'],
      ['Mapa', '/mapa'],
      ['Implantações', '/implantacoes'],
      ['Lojas', '/lojas'],
      ['Agenda', '/agenda-fornecedores'],
      ['HORSE', '/horse'],
      ['Relatório', '/relatorio'],
    ]);
  });

  it.each([
    ['/lojas', 'Lojas'],
    ['/lojas/loja-001', 'Lojas'],
    ['/lojas/loja-001/checklist', 'Lojas'],
    ['/lojas/loja-001/entrega', 'Lojas'],
    ['/lojas/', 'Lojas'],
    ['/agenda-fornecedores', 'Agenda'],
    ['/regras-prazo', 'Agenda'],
    ['/mapa', 'Mapa'],
    ['/horse', 'HORSE'],
    ['/lojas/loja-001/horse', 'Lojas'],
  ])('%s deixa só "%s" ativo', (rota, item) => {
    expect(ativos(rota)).toEqual([item]);
  });

  it('não confunde rotas parecidas com Lojas ou Agenda', () => {
    expect(ativos('/lojasx')).toEqual([]);
    expect(ativos('/importar')).toEqual([]);
  });
});

describe('itens-menu: títulos do breadcrumb', () => {
  it.each([
    ['/lojas', 'Lojas'],
    ['/lojas/loja-001', 'Lojas'],
    ['/lojas/loja-001/checklist', 'Lojas'],
    ['/agenda-fornecedores', 'Agenda'],
    ['/regras-prazo', 'Agenda'],
  ])('%s usa "%s"', (rota, titulo) => {
    expect(getSectionTitle(rota)).toBe(titulo);
  });
});
