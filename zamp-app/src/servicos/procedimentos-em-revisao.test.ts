import type { Procedimento } from '../tipos/procedimento.ts';
import { describe, it, expect } from 'vitest';
import {
  obterTodosProcedimentos,
  obterEmRevisaoDoTime,
  aplicarFiltroEmRevisaoKpi,
} from './procedimentos-servico.ts';

describe('filtro KPI "Em revisão"', () => {
  const lista = obterTodosProcedimentos();

  it('sem fonte do time, não há itens em revisão', () => {
    expect(obterEmRevisaoDoTime()).toEqual([]);
  });

  it('conjunto vazio não restringe a lista', () => {
    expect(aplicarFiltroEmRevisaoKpi(lista, [])).toEqual(lista);
    expect(aplicarFiltroEmRevisaoKpi([], [])).toEqual([]);
  });

  it('com itens fictícios em revisão, restringe a eles (combinando com a lista recebida)', () => {
    const [, , a, , , b] = lista as [never, never, Procedimento, never, never, Procedimento];
    const fict = [a, b];
    expect(aplicarFiltroEmRevisaoKpi(lista, fict).map((p) => p.id)).toEqual(fict.map((p) => p.id));
    // item em revisão fora da lista já filtrada não reaparece
    const restrita = lista.slice(0, 3);
    expect(aplicarFiltroEmRevisaoKpi(restrita, fict).map((p) => p.id)).toEqual([a.id]);
  });
});
