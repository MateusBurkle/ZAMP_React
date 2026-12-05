import { afterEach, describe, expect, it } from 'vitest';
import {
  aplicarFiltroEmRevisaoKpi,
  filtrarProcedimentos,
  obterEmRevisaoDoTime,
  obterProcedimentoPorId,
  obterProcedimentoPorIdComTime,
  obterProcedimentosDaBiblioteca,
  obterProcedimentosDoTime,
  obterTodosProcedimentos,
} from './procedimentos-servico.ts';
import {
  excluirProcedimentoDoTime,
  salvarProcedimentoDoTime,
} from './procedimentos-time-servico.ts';
import { novoRascunhoVazio, passoVazio } from '../telas/cadastro/rascunho-utilitarios.ts';
import type { StatusTime } from './procedimentos-time-servico.ts';

afterEach(() => window.localStorage.clear());

function salvar(nome: string, status: StatusTime, minuto: number, sistema = 'outro') {
  const r = {
    ...novoRascunhoVazio(),
    nome,
    sistema,
    categoria: 'Categoria fictícia',
    passos: [{ ...passoVazio(), titulo: 'Passo fictício' }],
  };
  const res = salvarProcedimentoDoTime(r, status, new Date(2026, 11, 5, 10, minuto));
  if (!res.ok) throw new Error('falha ao salvar');
  return res.linha;
}

describe('procedimentos do time na biblioteca (serviço)', () => {
  it('sem itens do time: só o catálogo e nada em revisão', () => {
    expect(obterProcedimentosDoTime()).toEqual([]);
    expect(obterProcedimentosDaBiblioteca()).toEqual(obterTodosProcedimentos());
    expect(obterEmRevisaoDoTime()).toEqual([]);
  });

  it('lista = time (mais novo primeiro) + catálogo; o catálogo não muda', () => {
    const a = salvar('Primeiro fictício', 'rascunho', 1);
    const b = salvar('Segundo fictício', 'em_revisao', 2);
    const lista = obterProcedimentosDaBiblioteca();
    expect(lista).toHaveLength(35);
    expect(lista.slice(0, 2).map((p) => p.id)).toEqual([b.id, a.id]);
    expect(lista[0]).toMatchObject({ time: true, status: 'em_revisao', codigo: b.codigo });
    expect(obterTodosProcedimentos()).toHaveLength(33);
  });

  it('em revisão só devolve os do time com status em_revisao', () => {
    salvar('Rascunho fictício', 'rascunho', 1);
    const b = salvar('Em revisão fictício', 'em_revisao', 2);
    expect(obterEmRevisaoDoTime().map((p) => p.id)).toEqual([b.id]);
    const base = obterProcedimentosDaBiblioteca();
    expect(aplicarFiltroEmRevisaoKpi(base, obterEmRevisaoDoTime()).map((p) => p.id)).toEqual([
      b.id,
    ]);
  });

  it('obterProcedimentoPorIdComTime resolve time e catálogo; o antigo segue só no catálogo', () => {
    const a = salvar('Item fictício', 'rascunho', 1);
    expect(obterProcedimentoPorIdComTime(a.id)?.name).toBe('Item fictício');
    expect(obterProcedimentoPorId(a.id)).toBeUndefined();
    const cat = obterTodosProcedimentos()[0];
    expect(obterProcedimentoPorIdComTime(cat?.id ?? '')).toBe(cat);
    expect(obterProcedimentoPorIdComTime('time-inexistente')).toBeUndefined();
  });

  it('item excluído some da lista e da busca por id', () => {
    const a = salvar('Item fictício', 'rascunho', 1);
    expect(excluirProcedimentoDoTime(a.id)).toBe(true);
    expect(obterProcedimentoPorIdComTime(a.id)).toBeUndefined();
    expect(obterProcedimentosDaBiblioteca()).toHaveLength(33);
  });

  it('filtrar aceita a base com o time: termo, categoria, sistema e validação', () => {
    const a = salvar('Zebra fictícia', 'rascunho', 1);
    const base = obterProcedimentosDaBiblioteca();
    expect(filtrarProcedimentos({ base, termo: 'zebra' }).map((p) => p.id)).toEqual([a.id]);
    expect(filtrarProcedimentos({ termo: 'zebra' })).toEqual([]);
    expect(filtrarProcedimentos({ base, categoria: 'Categoria fictícia' })).toHaveLength(1);
    expect(filtrarProcedimentos({ base, sistema: 'outro' }).some((p) => p.id === a.id)).toBe(true);
    expect(filtrarProcedimentos({ base, validacao: 'INFERIDO' }).some((p) => p.id === a.id)).toBe(
      true,
    );
  });
});
