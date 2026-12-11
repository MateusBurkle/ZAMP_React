import { describe, expect, it } from 'vitest';
import type { Agendamento } from '../tipos/agenda.ts';
import type { ItemChecklist } from '../tipos/ficha-loja.ts';
import type { Loja } from '../tipos/loja.ts';
import type { LinhaPainelHorse } from './horse-painel-regras.ts';
import {
  agruparPorDia,
  agruparPorMes,
  detalheDoItem,
  diasDeAtraso,
  filtrarPorTipo,
  intervaloDoPeriodo,
  itensEmAtraso,
  limitarItens,
  linkDoItem,
  nomeAcessivelDoLink,
  rotuloTipo,
  moverPeriodo,
  montarItensHoje,
  noIntervalo,
  ordenarDoDia,
  periodoAtual,
  periodoPadrao,
  resumirItens,
  resumoDoGrupo,
  rotuloSelo,
  tituloDoPeriodo,
  type ItemHoje,
} from './hoje-amanha-regras.ts';

const HOJE = '2026-12-08';

const lojas: Loja[] = [
  {
    id: 'l1',
    nome: 'Loja Barra',
    uf: 'RJ',
    cidade: 'Rio',
    codigo: 'LJ-012',
    situacao: 'implantacao',
    etapa: 'obras',
    situacao_impl: 'ativa',
    inauguracao: HOJE,
  },
  { id: 'l2', nome: 'Loja Ativa', uf: 'SP', cidade: 'SP', situacao: 'ativa', inauguracao: HOJE },
  {
    id: 'l3',
    nome: 'Loja Vila',
    uf: 'SP',
    cidade: 'SP',
    codigo: 'LJ-003',
    situacao: 'implantacao',
    inauguracao: '2027-05-15',
  },
  { id: 'l4', nome: 'Loja Sem Data', uf: 'SP', cidade: 'SP', situacao: 'implantacao' },
];

const agendamentos: Agendamento[] = [
  {
    id: 'a1',
    lojaId: 'l1',
    fornecedor: 'Forn X',
    servico: 'Montagem',
    data: HOJE,
    situacao: 'agendado',
  },
  {
    id: 'a2',
    lojaId: 'l3',
    fornecedor: 'Forn Y',
    servico: 'Vistoria',
    data: HOJE,
    situacao: 'concluido',
  },
  { id: 'a3', lojaId: 'l1', fornecedor: 'Forn Z', servico: 'Medição', situacao: 'a_agendar' },
  {
    id: 'a4',
    lojaId: 'removida',
    fornecedor: 'Forn Z',
    servico: 'Outro',
    data: HOJE,
    situacao: 'agendado',
  },
];

const checklist: ItemChecklist[] = [
  { id: 'ip', titulo: 'IP', situacao: 'solicitado', prazo: '2026-12-09' },
  { id: 'sitef', titulo: 'ID SiTef', situacao: 'pendente', prazo: '2026-12-04' },
  { id: 'doc', titulo: 'Documento', situacao: 'concluido', prazo: '2026-12-03' },
  { id: 'nb', titulo: 'Notebook', situacao: 'nao_necessario', prazo: HOJE },
  { id: 'cel', titulo: 'Celular', situacao: 'pendente' },
  { id: 'links', titulo: 'Links', situacao: 'pendente', prazo: '2026-12-18' },
];

const todos = montarItensHoje({ lojas, agendamentos, checklists: { l3: checklist } }, HOJE);
const porId = (id: string) => todos.find((i) => i.id === id) as ItemHoje;

function item(parcial: Partial<ItemHoje> & { id: string }): ItemHoje {
  return {
    tipo: 'agendamento',
    data: HOJE,
    lojaId: 'x',
    lojaNome: 'Loja A',
    detalheBase: 'd',
    selo: 'agendado',
    concluido: false,
    vencido: false,
    ...parcial,
  };
}

describe('montarItensHoje', () => {
  it('inauguração conta só para lojas em implantação com data', () => {
    const inaug = todos.filter((i) => i.tipo === 'inauguracao');
    expect(inaug.map((i) => i.lojaId).sort()).toEqual(['l1', 'l3']);
    expect(porId('inauguracao:l1').detalheBase).toBe(
      'Inauguração hoje · etapa Obras, implantação ativa',
    );
  });

  it('agendamentos: A agendar (sem data) e loja removida ficam fora; concluído ganha selo', () => {
    const ag = todos.filter((i) => i.tipo === 'agendamento');
    expect(ag.map((i) => i.id).sort()).toEqual(['agendamento:a1', 'agendamento:a2']);
    expect(porId('agendamento:a2')).toMatchObject({ concluido: true, selo: 'concluido' });
  });

  it('prazos: não necessário e sem prazo ficam fora; concluídos entram', () => {
    const pr = todos.filter((i) => i.tipo === 'prazo').map((i) => i.id.split(':')[2]);
    expect(pr.sort()).toEqual(['doc', 'ip', 'links', 'sitef']);
    expect(porId('prazo:l3:doc')).toMatchObject({
      concluido: true,
      vencido: false,
      selo: 'concluido',
    });
  });

  it('selos dos prazos: vencido, vence em breve (até 2 dias) e no prazo', () => {
    expect(porId('prazo:l3:sitef')).toMatchObject({ vencido: true, selo: 'vencido' });
    expect(porId('prazo:l3:ip').selo).toBe('vence_em_breve');
    expect(porId('prazo:l3:links').selo).toBe('no_prazo');
    expect(rotuloSelo(porId('prazo:l3:ip'), HOJE)).toBe('Vence em breve');
    expect(rotuloSelo(porId('inauguracao:l1'), HOJE)).toBe('Inaugura hoje');
  });

  it('detalhes e links por tipo', () => {
    expect(detalheDoItem(porId('prazo:l3:ip'), HOJE)).toBe('IP · prazo amanhã, 09/12/2026');
    expect(detalheDoItem(porId('prazo:l3:links'), HOJE)).toBe('Links · prazo 18/12/2026');
    expect(detalheDoItem(porId('prazo:l3:sitef'), HOJE, true)).toBe(
      'ID SiTef · prazo original 04/12/2026',
    );
    expect(linkDoItem(porId('inauguracao:l1'))).toEqual({
      rotulo: 'Abrir ficha',
      para: '/lojas/l1',
    });
    expect(linkDoItem(porId('prazo:l3:ip'))).toEqual({
      rotulo: 'Abrir checklist',
      para: '/lojas/l3/checklist',
    });
    expect(linkDoItem(porId('agendamento:a1'))).toEqual({
      rotulo: 'Abrir agenda',
      para: '/agenda-fornecedores?data=2026-12-08',
    });
  });
});

describe('prazo calculado (regra única com o Mapa)', () => {
  const lojas = [
    {
      id: 'z1',
      nome: 'Loja Z',
      uf: 'SP',
      cidade: 'Campinas',
      situacao: 'implantacao' as const,
      inauguracao: '2026-12-14',
    },
  ];
  const regras = { globais: { ip: 5, links: 5 }, porLoja: {}, cronogramas: {} };
  const checklists = {
    z1: [
      { id: 'ip', titulo: 'IP', situacao: 'pendente' as const },
      { id: 'links', titulo: 'Links', situacao: 'pendente' as const, prazo: '2027-01-30' },
      { id: 'celular', titulo: 'Celular', situacao: 'pendente' as const },
    ],
  };

  it('item sem prazo digitado usa o calculado; o digitado vale; sem regra continua fora', () => {
    const itens = montarItensHoje({ lojas, agendamentos: [], checklists, regras }, HOJE).filter(
      (i) => i.tipo === 'prazo',
    );
    // 14/12 menos 5 dias úteis = 07/12 (vencido)
    expect(itens.map((i) => [i.id, i.data, i.vencido])).toEqual([
      ['prazo:z1:ip', '2026-12-07', true],
      ['prazo:z1:links', '2027-01-30', false],
    ]);
  });

  it('sem regras na entrada só valem os prazos digitados', () => {
    const itens = montarItensHoje({ lojas, agendamentos: [], checklists }, HOJE).filter(
      (i) => i.tipo === 'prazo',
    );
    expect(itens.map((i) => i.id)).toEqual(['prazo:z1:links']);
  });
});

describe('período', () => {
  it('intervalos do padrão, dia, mês e ano', () => {
    expect(intervaloDoPeriodo(periodoPadrao(HOJE), HOJE)).toEqual({
      inicio: HOJE,
      fim: '2026-12-09',
    });
    expect(intervaloDoPeriodo({ modo: 'dia', ref: '2026-12-10' }, HOJE)).toEqual({
      inicio: '2026-12-10',
      fim: '2026-12-10',
    });
    expect(intervaloDoPeriodo({ modo: 'mes', ref: '2028-02-15' }, HOJE)).toEqual({
      inicio: '2028-02-01',
      fim: '2028-02-29',
    });
    expect(intervaloDoPeriodo({ modo: 'ano', ref: '2026-06-01' }, HOJE)).toEqual({
      inicio: '2026-01-01',
      fim: '2026-12-31',
    });
  });

  it('navega: dia a dia, mês com virada de ano e ano; o padrão não navega', () => {
    expect(moverPeriodo({ modo: 'dia', ref: '2026-12-31' }, 1).ref).toBe('2027-01-01');
    expect(moverPeriodo({ modo: 'mes', ref: '2026-12-08' }, 1).ref).toBe('2027-01-01');
    expect(moverPeriodo({ modo: 'mes', ref: '2027-01-15' }, -1).ref).toBe('2026-12-01');
    expect(moverPeriodo({ modo: 'ano', ref: '2026-12-08' }, -1).ref).toBe('2025-01-01');
    expect(moverPeriodo(periodoPadrao(HOJE), 1)).toEqual(periodoPadrao(HOJE));
    expect(periodoAtual({ modo: 'mes', ref: '2030-01-01' }, HOJE)).toEqual({
      modo: 'mes',
      ref: HOJE,
    });
  });

  it('títulos', () => {
    expect(tituloDoPeriodo(periodoPadrao(HOJE), HOJE)).toEqual({
      titulo: 'Hoje e amanhã',
      subtitulo: '08/12/2026 e 09/12/2026',
    });
    expect(tituloDoPeriodo({ modo: 'mes', ref: HOJE }, HOJE).titulo).toBe('Dezembro de 2026');
    expect(tituloDoPeriodo({ modo: 'dia', ref: '2026-12-10' }, HOJE).titulo).toBe(
      'Quinta-feira, 10/12/2026',
    );
    expect(tituloDoPeriodo({ modo: 'ano', ref: HOJE }, HOJE).titulo).toBe('2026');
  });

  it('noIntervalo respeita as pontas', () => {
    const i = { inicio: '2026-12-08', fim: '2026-12-09' };
    expect(noIntervalo(item({ id: 'a', data: '2026-12-09' }), i)).toBe(true);
    expect(noIntervalo(item({ id: 'b', data: '2026-12-10' }), i)).toBe(false);
  });
});

describe('atraso e resumo', () => {
  it('em atraso: só prazos pendentes/solicitados vencidos, mais atrasado primeiro', () => {
    const extra = [
      ...todos,
      item({
        id: 'p1',
        tipo: 'prazo',
        data: '2026-11-20',
        vencido: true,
        lojaNome: 'Z',
        selo: 'vencido',
      }),
      item({
        id: 'p2',
        tipo: 'prazo',
        data: '2026-11-20',
        vencido: true,
        lojaNome: 'B',
        selo: 'vencido',
      }),
    ];
    expect(itensEmAtraso(extra).map((i) => i.id)).toEqual(['p2', 'p1', 'prazo:l3:sitef']);
    expect(diasDeAtraso(porId('prazo:l3:sitef'), HOJE)).toBe(4);
    expect(diasDeAtraso(porId('prazo:l3:ip'), HOJE)).toBe(0);
  });

  it('resumo no padrão: atraso à parte e dentro de Todos', () => {
    const doPeriodo = todos.filter((i) => noIntervalo(i, { inicio: HOJE, fim: '2026-12-09' }));
    const atrasados = itensEmAtraso(todos);
    const r = resumirItens(doPeriodo, atrasados, true);
    expect(r).toEqual({
      todos: 5,
      inauguracoes: 1,
      agendamentos: 2,
      prazos: 1,
      horse: 0,
      atraso: 1,
    });
  });

  it('resumo fora do padrão: sem tile de atraso; os vencidos do período contam em Prazos', () => {
    const doMes = todos.filter((i) => noIntervalo(i, { inicio: '2026-12-01', fim: '2026-12-31' }));
    const r = resumirItens(doMes, itensEmAtraso(todos), false);
    expect(r.atraso).toBe(0);
    expect(r.prazos).toBe(4);
    expect(r.todos).toBe(doMes.length);
  });

  it('filtro por tipo; "atraso" esvazia as colunas', () => {
    expect(filtrarPorTipo(todos, 'inauguracao').every((i) => i.tipo === 'inauguracao')).toBe(true);
    expect(filtrarPorTipo(todos, 'atraso')).toEqual([]);
    expect(filtrarPorTipo(todos, 'todos')).toHaveLength(todos.length);
  });
});

describe('ordenação, grupos e limite', () => {
  it('ordem do dia: vencido, inauguração, agendamento, prazo; empate por loja; concluídos no fim', () => {
    const itens = [
      item({ id: 'c', tipo: 'prazo', lojaNome: 'A', selo: 'vence_em_breve' }),
      item({ id: 'g2', tipo: 'agendamento', lojaNome: 'B' }),
      item({ id: 'g1', tipo: 'agendamento', lojaNome: 'A' }),
      item({ id: 'i', tipo: 'inauguracao', lojaNome: 'Z', selo: 'inauguracao' }),
      item({ id: 'v', tipo: 'prazo', lojaNome: 'Z', vencido: true, selo: 'vencido' }),
      item({ id: 'k', tipo: 'inauguracao', lojaNome: 'A', concluido: true }),
    ];
    expect(ordenarDoDia(itens).map((i) => i.id)).toEqual(['v', 'i', 'g1', 'g2', 'c', 'k']);
  });

  it('limite de 5 mostra primeiro os pendentes de todos os tipos e depois os concluídos', () => {
    const itens = ordenarDoDia([
      item({ id: 'c1', tipo: 'agendamento', concluido: true, lojaNome: 'A', selo: 'concluido' }),
      item({ id: 'c2', tipo: 'agendamento', concluido: true, lojaNome: 'B', selo: 'concluido' }),
      item({ id: 'p1', tipo: 'prazo', lojaNome: 'A', selo: 'vence_em_breve' }),
      item({ id: 'p2', tipo: 'prazo', lojaNome: 'B', selo: 'vence_em_breve' }),
      item({ id: 'a1', tipo: 'agendamento', lojaNome: 'A' }),
      item({ id: 'a2', tipo: 'agendamento', lojaNome: 'B' }),
      item({ id: 'i1', tipo: 'inauguracao', lojaNome: 'A', selo: 'inauguracao' }),
    ]);
    const visiveis = limitarItens(itens, false);
    expect(visiveis.map((i) => i.id)).toEqual(['i1', 'a1', 'a2', 'p1', 'p2']);
    expect(visiveis.some((i) => i.concluido)).toBe(false);
    expect(limitarItens(itens, true)).toHaveLength(7);
    expect(limitarItens(itens.slice(0, 5), false)).toHaveLength(5);
  });

  it('agrupa por dia (ordenado) com contagem de concluídos e por mês (12 meses)', () => {
    const itens = [
      item({ id: 'a', data: '2026-12-09' }),
      item({ id: 'b', data: '2026-12-08', concluido: true }),
      item({ id: 'c', data: '2026-10-01' }),
    ];
    const dias = agruparPorDia(itens);
    expect(dias.map((g) => g.data)).toEqual(['2026-10-01', '2026-12-08', '2026-12-09']);
    expect(dias[1]?.concluidos).toBe(1);
    const meses = agruparPorMes(itens);
    expect(meses).toHaveLength(12);
    expect(meses[9]).toMatchObject({ nome: 'Outubro', total: 1 });
    expect(meses[11]).toMatchObject({ total: 2, concluidos: 1 });
    expect(meses[0]?.total).toBe(0);
  });

  it('texto de resumo do grupo', () => {
    expect(resumoDoGrupo(0, 0)).toBe('sem itens');
    expect(resumoDoGrupo(1, 0)).toBe('1 item');
    expect(resumoDoGrupo(1, 1)).toBe('1 item · 1 concluído');
    expect(resumoDoGrupo(8, 3)).toBe('8 itens · 3 concluídos');
  });
});

describe('avisos de HORSE (5.3f)', () => {
  const linha = (extra: Partial<LinhaPainelHorse> = {}): LinhaPainelHorse => ({
    id: 'h1',
    marca: 'Burger King',
    numero: '0421',
    nome: 'Loja Vila das Palmeiras',
    uf: 'SP',
    inauguracao: '2026-12-22',
    situacao: 'aguardando',
    destino: 'e-deploy',
    faltam: 3,
    prazo: '2026-12-09',
    estadoPrazo: 'vence_em_breve',
    atrasada: false,
    ...extra,
  });
  const monta = (linhas: LinhaPainelHorse[]) =>
    montarItensHoje({ lojas: [], agendamentos: [], checklists: {}, horse: linhas }, HOJE);

  it('monta o aviso com código da loja, selo e link para a HORSE da loja', () => {
    const [item] = monta([linha()]);
    expect(item).toMatchObject({
      id: 'horse:h1',
      tipo: 'horse',
      data: '2026-12-09',
      lojaCodigo: 'BK 0421',
      selo: 'vence_em_breve',
      vencido: false,
    });
    if (!item) throw new Error('sem item');
    expect(rotuloSelo(item, HOJE)).toBe('Vence em breve');
    expect(rotuloTipo(item)).toBe('HORSE');
    expect(detalheDoItem(item, HOJE)).toBe('Envio à e-Deploy · prazo amanhã, 09/12/2026');
    expect(linkDoItem(item)).toEqual({ rotulo: 'Abrir HORSE', para: '/lojas/h1/horse' });
    expect(nomeAcessivelDoLink(item)).toBe('Abrir HORSE: Loja Vila das Palmeiras, prazo de envio');
  });

  it('não gera aviso para enviada, Netlogic ou loja sem prazo', () => {
    expect(
      monta([
        linha({ situacao: 'enviada', estadoPrazo: 'enviada' }),
        linha({ id: 'h2', destino: 'netlogic', prazo: null, estadoPrazo: 'sem_prazo' }),
        linha({ id: 'h3', prazo: null, estadoPrazo: 'sem_inauguracao' }),
      ]),
    ).toEqual([]);
  });

  it('é subconjunto de Prazos: entra em Prazos e no filtro HORSE, sem somar em Todos', () => {
    const itens = monta([linha(), linha({ id: 'h2', nome: 'Outra', prazo: HOJE })]);
    const r = resumirItens(itens, [], true);
    expect(r).toMatchObject({ todos: 2, prazos: 2, horse: 2 });
    expect(filtrarPorTipo(itens, 'horse')).toHaveLength(2);
    expect(filtrarPorTipo(itens, 'prazo')).toHaveLength(2);
    expect(filtrarPorTipo(itens, 'inauguracao')).toEqual([]);
  });

  it('HORSE vencida segue a lógica do Em atraso, com dias de atraso e "prazo original"', () => {
    const itens = monta([linha({ prazo: '2026-12-04', estadoPrazo: 'vencido', atrasada: true })]);
    const atrasados = itensEmAtraso(itens);
    expect(atrasados.map((i) => i.id)).toEqual(['horse:h1']);
    const [item] = atrasados;
    if (!item) throw new Error('sem item');
    expect(item.selo).toBe('vencido');
    expect(rotuloTipo(item)).toBe('HORSE vencida');
    expect(diasDeAtraso(item, HOJE)).toBe(4);
    expect(detalheDoItem(item, HOJE, true)).toBe('Envio à e-Deploy · prazo original 04/12/2026');
  });
});
