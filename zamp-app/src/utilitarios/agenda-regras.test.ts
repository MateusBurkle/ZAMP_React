import { describe, expect, it } from 'vitest';
import type { Agendamento } from '../tipos/agenda.ts';
import type { Loja } from '../tipos/loja.ts';
import {
  FILTROS_VAZIOS,
  agruparPorDia,
  agruparPorFornecedor,
  aplicarRegraSituacao,
  calcularIndicadores,
  diasDaSemana,
  dividirCelula,
  filtrarAgendamentos,
  filtrarPorSituacao,
  inicioDaSemana,
  itensDaCelula,
  periodoDaVisao,
  rotuloDia,
  rotuloSemana,
  somarDias,
  validarAgendamento,
} from './agenda-regras.ts';

const ag = (id: string, parcial: Partial<Agendamento> = {}): Agendamento => ({
  id,
  lojaId: 'l1',
  fornecedor: 'Fornecedor X',
  servico: 'Montagem',
  situacao: 'agendado',
  data: '2026-12-08',
  ...parcial,
});

const lojas = new Map<string, Loja>([
  [
    'l1',
    {
      id: 'l1',
      nome: 'Loja Centro',
      uf: 'SP',
      cidade: 'São Paulo',
      codigo: 'LJ-001',
      situacao: 'ativa',
    },
  ],
  [
    'l2',
    { id: 'l2', nome: 'Loja Barra', uf: 'RJ', cidade: 'Rio', codigo: 'LJ-002', situacao: 'ativa' },
  ],
]);

describe('regra situação x data', () => {
  it('data em "A agendar" vira "Agendado"', () => {
    expect(aplicarRegraSituacao('a_agendar', '2026-12-08')).toEqual({
      situacao: 'agendado',
      data: '2026-12-08',
    });
  });
  it('mantém Concluído e Agendado com data; sem data mantém só a situação', () => {
    expect(aplicarRegraSituacao('concluido', '2026-12-08')).toEqual({
      situacao: 'concluido',
      data: '2026-12-08',
    });
    expect(aplicarRegraSituacao('a_agendar', '')).toEqual({ situacao: 'a_agendar' });
  });
  it('Agendado e Concluído exigem data; A agendar não', () => {
    const base = { lojaId: 'l1', fornecedor: 'X', servico: 'S', observacao: '' };
    expect(validarAgendamento({ ...base, situacao: 'agendado', data: '' }).data).toBeTruthy();
    expect(validarAgendamento({ ...base, situacao: 'concluido' }).data).toBeTruthy();
    expect(validarAgendamento({ ...base, situacao: 'a_agendar', data: '' })).toEqual({});
  });
  it('valida obrigatórios, data real e observação de até 200 caracteres', () => {
    const erros = validarAgendamento({
      lojaId: '',
      fornecedor: '',
      servico: ' ',
      situacao: 'a_agendar',
      data: '2026-02-31',
      observacao: 'x'.repeat(201),
    });
    expect(Object.keys(erros).sort()).toEqual([
      'data',
      'fornecedor',
      'lojaId',
      'observacao',
      'servico',
    ]);
  });
});

describe('datas e período', () => {
  it('semana de segunda a domingo e rótulos em DD/MM/AAAA', () => {
    expect(inicioDaSemana('2026-12-08')).toBe('2026-12-07');
    expect(inicioDaSemana('2026-12-13')).toBe('2026-12-07');
    expect(inicioDaSemana('2026-12-07')).toBe('2026-12-07');
    expect(rotuloSemana('2026-12-07')).toBe('07/12/2026 a 13/12/2026');
    expect(rotuloDia('2026-12-08')).toBe('Terça-feira, 08/12/2026');
    expect(somarDias('2026-12-31', 1)).toBe('2027-01-01');
  });
  it('sáb. e dom. ocultos por padrão', () => {
    expect(diasDaSemana('2026-12-07', false)).toHaveLength(5);
    expect(diasDaSemana('2026-12-07', true)).toHaveLength(7);
    expect(periodoDaVisao('semana', '2026-12-10')).toEqual({
      inicio: '2026-12-07',
      fim: '2026-12-13',
    });
    expect(periodoDaVisao('dia', '2026-12-10')).toEqual({
      inicio: '2026-12-10',
      fim: '2026-12-10',
    });
  });
});

describe('KPIs e filtros', () => {
  const lista = [
    ag('1'),
    ag('2', { situacao: 'concluido' }),
    ag('3', { data: '2026-12-09' }),
    ag('4', { data: '2026-12-20' }),
    ag('5', { situacao: 'a_agendar', data: undefined }),
  ];
  it('contam o período visível mais os itens sem data', () => {
    expect(calcularIndicadores(lista, periodoDaVisao('dia', '2026-12-08'))).toEqual({
      total: 3,
      aAgendar: 1,
      agendados: 1,
      concluidos: 1,
    });
    expect(calcularIndicadores(lista, periodoDaVisao('semana', '2026-12-08')).total).toBe(4);
  });
  it('filtro por situação', () => {
    expect(filtrarPorSituacao(lista, 'total')).toHaveLength(5);
    expect(filtrarPorSituacao(lista, 'concluido').map((a) => a.id)).toEqual(['2']);
  });
  it('busca por nome ou código da loja, sem acento e sem diferenciar maiúsculas', () => {
    const l = [ag('1'), ag('2', { lojaId: 'l2' })];
    expect(filtrarAgendamentos(l, { ...FILTROS_VAZIOS, busca: 'centro' }, lojas)).toHaveLength(1);
    expect(filtrarAgendamentos(l, { ...FILTROS_VAZIOS, busca: 'lj-002' }, lojas)[0]?.id).toBe('2');
    expect(filtrarAgendamentos(l, { ...FILTROS_VAZIOS, busca: 'loja 9999' }, lojas)).toHaveLength(
      0,
    );
  });
  it('filtra por fornecedor e por montadora (inclui "Sem montadora")', () => {
    const l = [ag('1', { montadora: 'Montadora A' }), ag('2', { fornecedor: 'Fornecedor Y' })];
    expect(
      filtrarAgendamentos(l, { ...FILTROS_VAZIOS, fornecedor: 'Fornecedor Y' }, lojas)[0]?.id,
    ).toBe('2');
    expect(
      filtrarAgendamentos(l, { ...FILTROS_VAZIOS, montadora: 'Montadora A' }, lojas)[0]?.id,
    ).toBe('1');
    expect(
      filtrarAgendamentos(l, { ...FILTROS_VAZIOS, montadora: 'Sem montadora' }, lojas)[0]?.id,
    ).toBe('2');
  });
});

describe('agrupamentos e célula da grade', () => {
  it('agrupa por fornecedor (ordem alfabética) e por dia (cronológica)', () => {
    const l = [ag('1', { fornecedor: 'Fornecedor Y' }), ag('2'), ag('3', { data: '2026-12-07' })];
    expect(agruparPorFornecedor(l, lojas).map((g) => [g.fornecedor, g.itens.length])).toEqual([
      ['Fornecedor X', 2],
      ['Fornecedor Y', 1],
    ]);
    expect(agruparPorDia(l, lojas).map((g) => g.data)).toEqual(['2026-12-07', '2026-12-08']);
  });
  it('itens da célula = fornecedor e dia', () => {
    const l = [ag('1'), ag('2', { fornecedor: 'Fornecedor Y' }), ag('3', { data: '2026-12-09' })];
    expect(itensDaCelula(l, 'Fornecedor X', '2026-12-08', lojas).map((a) => a.id)).toEqual(['1']);
  });
  it('3 ou mais itens: mostra 2 e "+N mais"; menos de 3 mostra todos', () => {
    expect(dividirCelula([1, 2])).toEqual({ visiveis: [1, 2], restantes: 0 });
    expect(dividirCelula([1, 2, 3])).toEqual({ visiveis: [1, 2], restantes: 1 });
    expect(dividirCelula([1, 2, 3, 4, 5])).toEqual({ visiveis: [1, 2], restantes: 3 });
  });
});
