import { beforeEach, describe, expect, it } from 'vitest';
import {
  atualizarSituacaoItem,
  gerarChecklist,
  obterChecklistDaLoja,
} from './checklist-servico.ts';
import { listarLojasDaLista } from './lojas-lista-servico.ts';

beforeEach(() => {
  window.localStorage.clear();
});

describe('listarLojasDaLista', () => {
  it('junta as lojas do cadastro com checklist e chamados', async () => {
    const lista = await listarLojasDaLista();
    expect(lista.length).toBeGreaterThan(1);
    const comChecklist = lista.find((i) => i.loja.id === 'loja-003');
    expect(comChecklist?.checklist.gerado).toBe(true);
    expect(comChecklist?.checklist.total).toBeGreaterThan(0);
    expect(comChecklist?.chamados).toContain('CH-0001');
    // Loja sem checklist: "não iniciado", sem itens contados.
    const semChecklist = lista.find((i) => i.loja.id === 'loja-001');
    expect(semChecklist?.checklist).toEqual({ gerado: false, concluidos: 0, total: 0 });
    expect(semChecklist?.chamados).toEqual([]);
  });

  it('checklist gerado sem conclusões é "0 de N", não "não iniciado"', async () => {
    await gerarChecklist('loja-001', '2026-12-08');
    const item = (await listarLojasDaLista()).find((i) => i.loja.id === 'loja-001');
    expect(item?.checklist).toEqual({ gerado: true, concluidos: 0, total: 9 });
  });

  it('exclui os itens "Não necessário" da contagem', async () => {
    await gerarChecklist('loja-001', '2026-12-08');
    const itens = await obterChecklistDaLoja('loja-001');
    await atualizarSituacaoItem('loja-001', itens[0]?.id ?? '', 'nao_necessario', '2026-12-08');
    await atualizarSituacaoItem('loja-001', itens[1]?.id ?? '', 'concluido', '2026-12-08');
    const item = (await listarLojasDaLista()).find((i) => i.loja.id === 'loja-001');
    expect(item?.checklist).toEqual({ gerado: true, concluidos: 1, total: 8 });
  });
});
