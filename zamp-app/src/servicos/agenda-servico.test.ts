import { beforeEach, describe, expect, it } from 'vitest';
import {
  CHAVE_AGENDA,
  ErroValidacaoAgenda,
  atualizarAgendamento,
  atualizarSituacaoAgendamento,
  criarAgendamento,
  excluirAgendamento,
  listarAgendamentos,
  listarAgendamentosDaLoja,
  obterCatalogoAgenda,
} from './agenda-servico.ts';
import { obterFornecedoresDaLoja } from './ficha-exemplos-servico.ts';

beforeEach(() => {
  window.localStorage.clear();
});

const dados = {
  lojaId: 'loja-001',
  fornecedor: 'Fornecedor X',
  servico: 'Montagem de mobiliário',
  situacao: 'a_agendar' as const,
};

describe('agenda-servico', () => {
  it('carga inicial fictícia: dia 08/12/2026 com 5 itens com data, 3 sem data, 11 na semana', async () => {
    const lista = await listarAgendamentos();
    expect(lista.filter((a) => a.data === '2026-12-08')).toHaveLength(5);
    expect(lista.filter((a) => !a.data)).toHaveLength(3);
    expect(
      lista.filter((a) => a.data && a.data >= '2026-12-07' && a.data <= '2026-12-13'),
    ).toHaveLength(11);
    expect((await obterCatalogoAgenda()).fornecedores).toEqual([
      'Fornecedor X',
      'Fornecedor Y',
      'Fornecedor Z',
    ]);
  });

  it('cria, grava na chave versionada e gera id sequencial', async () => {
    const novo = await criarAgendamento({
      ...dados,
      montadora: 'Montadora A',
      observacao: ' leve kit ',
    });
    expect(novo.id).toBe('ag-017');
    expect(novo.observacao).toBe('leve kit');
    expect(novo.data).toBeUndefined();
    expect(window.localStorage.getItem(CHAVE_AGENDA)).toContain('ag-017');
    expect(await listarAgendamentosDaLoja('loja-001')).toHaveLength(1);
  });

  it('data em "A agendar" grava como "Agendado"', async () => {
    const novo = await criarAgendamento({ ...dados, data: '2026-12-15' });
    expect(novo.situacao).toBe('agendado');
  });

  it('rejeita dados inválidos e "Agendado" sem data', async () => {
    await expect(criarAgendamento({ ...dados, lojaId: '' })).rejects.toBeInstanceOf(
      ErroValidacaoAgenda,
    );
    await expect(criarAgendamento({ ...dados, situacao: 'agendado' })).rejects.toMatchObject({
      campos: { data: expect.any(String) },
    });
  });

  it('atualiza e exclui', async () => {
    const novo = await criarAgendamento(dados);
    const editado = await atualizarAgendamento(novo.id, {
      ...dados,
      servico: 'Vistoria',
      situacao: 'concluido',
      data: '2026-12-09',
    });
    expect(editado).toMatchObject({
      servico: 'Vistoria',
      situacao: 'concluido',
      data: '2026-12-09',
    });
    await excluirAgendamento(novo.id);
    expect((await listarAgendamentos()).some((a) => a.id === novo.id)).toBe(false);
    await expect(atualizarAgendamento('ag-999', dados)).rejects.toThrow();
  });

  it('situação direto na linha: Agendado exige data; A agendar remove a data', async () => {
    const semData = await criarAgendamento(dados);
    await expect(atualizarSituacaoAgendamento(semData.id, 'agendado')).rejects.toBeInstanceOf(
      ErroValidacaoAgenda,
    );
    const comData = (await listarAgendamentos()).find((a) => a.id === 'ag-002');
    expect(comData?.data).toBe('2026-12-08');
    const voltou = await atualizarSituacaoAgendamento('ag-002', 'a_agendar');
    expect(voltou.data).toBeUndefined();
    expect(voltou.situacao).toBe('a_agendar');
  });

  it('armazenamento corrompido volta à carga inicial', async () => {
    window.localStorage.setItem(CHAVE_AGENDA, '{ruim');
    expect(await listarAgendamentos()).toHaveLength(16);
    window.localStorage.setItem(CHAVE_AGENDA, JSON.stringify([{ id: 1 }]));
    expect(await listarAgendamentos()).toHaveLength(16);
  });

  it('o cartão Fornecedores da ficha deriva da agenda', async () => {
    const f = await obterFornecedoresDaLoja('loja-003');
    expect(f.map((x) => [x.nome, x.situacao])).toEqual([
      ['Fornecedor X', 'agendado'],
      ['Fornecedor Y', 'a_agendar'],
      ['Fornecedor Z', 'concluido'],
    ]);
    await excluirAgendamento('ag-013');
    expect(await obterFornecedoresDaLoja('loja-003')).toHaveLength(2);
    expect(await obterFornecedoresDaLoja('loja-001')).toEqual([]);
  });
});
