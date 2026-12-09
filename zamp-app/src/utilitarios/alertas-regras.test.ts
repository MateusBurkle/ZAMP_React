import { describe, expect, it } from 'vitest';
import type { Loja } from '../tipos/loja.ts';
import {
  agruparPorEstado,
  destinoDoAlerta,
  estadosComNivel,
  lerEstadoMapa,
  lerVoltarAoMapa,
  montarAlertas,
  rotuloAcessivel,
  rotuloAcessivelChamado,
  textoPrazoAlerta,
  urlDoMapa,
  type Alerta,
  type EntradaAlertas,
} from './alertas-regras.ts';

const HOJE = '2026-12-09';

const loja = (id: string, nome: string, uf: string, extra: Partial<Loja> = {}): Loja => ({
  id,
  nome,
  uf,
  cidade: 'Cidade Teste',
  codigo: `LJ-${id}`,
  situacao: 'implantacao',
  ...extra,
});

function entrada(parcial: Partial<EntradaAlertas> = {}): EntradaAlertas {
  return {
    lojas: [loja('a', 'Loja Alfa', 'SP'), loja('b', 'Loja Beta', 'RJ')],
    pendencias: [],
    checklists: {},
    agendamentos: [],
    chamados: [],
    regras: { globais: {}, porLoja: {}, cronogramas: {} },
    ...parcial,
  };
}

const pend = (id: string, lojaId: string, prazo: string | null, extra = {}) => ({
  id,
  loja_id: lojaId,
  titulo: `Pendência ${id}`,
  categoria: 'outros' as const,
  prazo,
  critica: false,
  concluida: false,
  ...extra,
});

describe('montarAlertas', () => {
  it('pendência: vencida ou até 2 dias alerta; concluída, longe ou sem prazo não', () => {
    const alertas = montarAlertas(
      entrada({
        pendencias: [
          pend('1', 'a', '2026-12-04'),
          pend('2', 'a', '2026-12-11'),
          pend('3', 'a', '2026-12-12'),
          pend('4', 'a', '2026-12-01', { concluida: true }),
          pend('5', 'a', null),
        ],
      }),
      HOJE,
    );
    expect(alertas.map((a) => [a.id, a.nivel, a.dias])).toEqual([
      ['pendencia:1', 'vencido', -5],
      ['pendencia:2', 'breve', 2],
    ]);
  });

  it('pendência crítica aberta sempre alerta: sem prazo e prazo distante viram "breve"', () => {
    const alertas = montarAlertas(
      entrada({
        pendencias: [
          pend('1', 'a', null, { critica: true }),
          pend('2', 'a', '2026-12-30', { critica: true }),
          pend('3', 'a', '2026-12-04', { critica: true }),
          pend('4', 'a', '2026-12-10', { critica: true }),
          pend('5', 'a', null, { critica: true, concluida: true }),
          pend('6', 'b', null),
        ],
      }),
      HOJE,
    );
    expect(alertas.map((a) => [a.id, a.nivel, a.dias, a.critica])).toEqual([
      ['pendencia:1', 'breve', undefined, true],
      ['pendencia:2', 'breve', 21, true],
      ['pendencia:3', 'vencido', -5, undefined],
      ['pendencia:4', 'breve', 1, undefined],
    ]);
    const [semPrazo, distante, vencida] = alertas;
    expect(textoPrazoAlerta(semPrazo as Alerta)).toBe('Crítica · sem prazo');
    expect(textoPrazoAlerta(distante as Alerta)).toBe('Crítica · prazo 30/12/2026');
    expect(textoPrazoAlerta(vencida as Alerta)).toBe('Venceu em 04/12/2026 · 5 dias de atraso');
    expect(rotuloAcessivel(semPrazo as Alerta)).toBe(
      'Abrir Implantações da Loja Alfa, pendência Pendência 1, crítica sem prazo',
    );
    expect(rotuloAcessivel(distante as Alerta)).toBe(
      'Abrir Implantações da Loja Alfa, pendência Pendência 2, crítica, prazo 30/12/2026',
    );
    expect(destinoDoAlerta(semPrazo as Alerta, '/mapa').para).toBe('/implantacoes?loja=a');
  });

  it('pendência crítica: loja pausada/encerrada não alerta; ordem põe sem prazo por último', () => {
    const lojas = [loja('a', 'A', 'SP'), loja('b', 'B', 'SP', { situacao: 'pausada' })];
    const alertas = montarAlertas(
      entrada({
        lojas,
        pendencias: [
          pend('1', 'a', null, { critica: true }),
          pend('2', 'b', null, { critica: true }),
          pend('3', 'a', '2026-12-30', { critica: true }),
        ],
      }),
      HOJE,
    );
    expect(alertas.map((a) => a.id)).toEqual(['pendencia:1', 'pendencia:3']);
    const [sp] = agruparPorEstado(alertas);
    expect(sp?.lojas[0]?.alertas.map((a) => a.id)).toEqual(['pendencia:3', 'pendencia:1']);
    expect(sp?.maisAntigo).toBe('2026-12-30');
    const [soSemPrazo] = agruparPorEstado([alertas[0] as Alerta]);
    expect(soSemPrazo?.maisAntigo).toBeUndefined();
    expect(soSemPrazo?.nivel).toBe('breve');
  });

  it('lojas encerradas e pausadas ficam de fora', () => {
    const alertas = montarAlertas(
      entrada({
        lojas: [
          loja('a', 'A', 'SP', { situacao: 'encerrada' }),
          loja('b', 'B', 'SP', { situacao: 'pausada' }),
          loja('c', 'C', 'SP', { situacao: 'ativa' }),
        ],
        pendencias: [
          pend('1', 'a', '2026-12-01'),
          pend('2', 'b', '2026-12-01'),
          pend('3', 'c', '2026-12-01'),
        ],
      }),
      HOJE,
    );
    expect(alertas.map((a) => a.lojaId)).toEqual(['c']);
  });

  it('checklist: só pendente/solicitado; concluído e não necessário não alertam; chamado vira selo', () => {
    const itens = [
      { id: 'ip', titulo: 'IP', situacao: 'pendente' as const, prazo: '2026-12-07' },
      { id: 'links', titulo: 'Links', situacao: 'concluido' as const, prazo: '2026-12-01' },
      {
        id: 'celular',
        titulo: 'Celular',
        situacao: 'nao_necessario' as const,
        prazo: '2026-12-01',
      },
      { id: 'notebook', titulo: 'Notebook', situacao: 'solicitado' as const, prazo: '2026-12-09' },
    ];
    const alertas = montarAlertas(
      entrada({
        checklists: { a: itens },
        chamados: [{ id: 'c1', loja_id: 'a', numero: 'CH-0001', item: 'IP', data: '2026-12-03' }],
      }),
      HOJE,
    );
    expect(alertas.map((a) => [a.itemId, a.nivel])).toEqual([
      ['ip', 'vencido'],
      ['notebook', 'breve'],
    ]);
    expect(alertas[0]?.chamado?.numero).toBe('CH-0001');
    expect(alertas[1]?.chamado).toBeUndefined();
  });

  it('checklist sem prazo digitado usa o prazo calculado; o digitado vale quando existe', () => {
    const regras = {
      globais: { ip: 5, notebook: 5 },
      porLoja: {},
      cronogramas: {},
    };
    const alertas = montarAlertas(
      entrada({
        lojas: [loja('a', 'A', 'SP', { inauguracao: '2026-12-14' })],
        regras,
        checklists: {
          a: [
            { id: 'ip', titulo: 'IP', situacao: 'pendente' },
            { id: 'notebook', titulo: 'Notebook', situacao: 'pendente', prazo: '2027-03-01' },
          ],
        },
      }),
      HOJE,
    );
    // 14/12 menos 5 dias úteis = 07/12 (vencido); o digitado de março não alerta
    expect(alertas.map((a) => [a.itemId, a.data, a.nivel])).toEqual([
      ['ip', '2026-12-07', 'vencido'],
    ]);
  });

  it('agendamento: só "a agendar" com data próxima ou passada', () => {
    const base = { lojaId: 'a', fornecedor: 'F', servico: 'Montagem' };
    const alertas = montarAlertas(
      entrada({
        agendamentos: [
          { id: '1', ...base, situacao: 'a_agendar', data: '2026-12-10' },
          { id: '2', ...base, situacao: 'a_agendar' },
          { id: '3', ...base, situacao: 'agendado', data: '2026-12-01' },
          { id: '4', ...base, situacao: 'a_agendar', data: '2027-01-30' },
        ],
      }),
      HOJE,
    );
    expect(alertas.map((a) => [a.id, a.nivel])).toEqual([['agendamento:1', 'breve']]);
  });

  it('prazo calculado por fornecedor: só em implantação e sem agendamento do fornecedor', () => {
    const regras = { globais: { 'fornecedor:Cabeamento': 5 }, porLoja: {}, cronogramas: {} };
    const lojas = [
      loja('a', 'A', 'SP', { inauguracao: '2026-12-14' }),
      loja('b', 'B', 'SP', { inauguracao: '2026-12-14' }),
      loja('c', 'C', 'SP', { inauguracao: '2026-12-14', situacao: 'ativa' }),
    ];
    const alertas = montarAlertas(
      entrada({
        lojas,
        regras,
        agendamentos: [
          {
            id: '9',
            lojaId: 'b',
            fornecedor: 'Cabeamento',
            servico: 'S',
            situacao: 'agendado',
            data: '2026-12-20',
          },
        ],
      }),
      HOJE,
    );
    expect(alertas.map((a) => [a.id, a.nivel])).toEqual([
      ['prazo:a:fornecedor:Cabeamento', 'vencido'],
    ]);
  });
});

describe('agrupamento e ordem', () => {
  it('estado → loja → alerta, mais grave primeiro, depois data mais antiga', () => {
    const alertas = montarAlertas(
      entrada({
        lojas: [
          loja('a', 'Loja Alfa', 'SP'),
          loja('b', 'Loja Beta', 'RJ'),
          loja('c', 'Loja Gama', 'MG'),
          loja('d', 'Loja Delta', 'SP'),
        ],
        pendencias: [
          pend('1', 'a', '2026-12-10'),
          pend('2', 'b', '2026-12-06'),
          pend('3', 'c', '2026-12-02'),
          pend('4', 'd', '2026-12-04'),
          pend('5', 'a', '2026-12-05'),
        ],
      }),
      HOJE,
    );
    const estados = agruparPorEstado(alertas);
    expect(estados.map((e) => [e.uf, e.total, e.vencidos, e.breves])).toEqual([
      ['MG', 1, 1, 0],
      ['SP', 3, 2, 1],
      ['RJ', 1, 1, 0],
    ]);
    const sp = estados[1];
    expect(sp?.lojas.map((l) => l.lojaNome)).toEqual(['Loja Delta', 'Loja Alfa']);
    expect(sp?.lojas[1]?.alertas.map((a) => a.id)).toEqual(['pendencia:5', 'pendencia:1']);
    expect(estadosComNivel(alertas, 'vencido')).toBe(3);
    expect(estadosComNivel(alertas, 'breve')).toBe(1);
  });
});

describe('textos e destinos', () => {
  const [alertaOuNada] = montarAlertas(
    entrada({ pendencias: [pend('1', 'a', '2026-12-04')] }),
    HOJE,
  );
  const checklistOuNada = montarAlertas(
    entrada({
      checklists: { a: [{ id: 'ip', titulo: 'IP', situacao: 'pendente', prazo: '2026-12-07' }] },
      chamados: [{ id: 'c1', loja_id: 'a', numero: 'CH-0001', item: 'IP', data: '2026-12-03' }],
    }),
    HOJE,
  )[0];

  if (!alertaOuNada || !checklistOuNada) throw new Error('alertas de teste ausentes');
  const alerta = alertaOuNada;
  const checklist = checklistOuNada;

  it('linha de prazo e rótulos acessíveis', () => {
    expect(textoPrazoAlerta(alerta)).toBe('Venceu em 04/12/2026 · 5 dias de atraso');
    expect(textoPrazoAlerta({ dias: 0, data: HOJE, nivel: 'breve' })).toBe(
      'Vence hoje · 09/12/2026',
    );
    expect(textoPrazoAlerta({ dias: 1, data: '2026-12-10', nivel: 'breve' })).toBe(
      'Vence amanhã · 10/12/2026',
    );
    expect(textoPrazoAlerta({ dias: 2, data: '2026-12-11', nivel: 'breve' })).toBe(
      'Vence em 2 dias · 11/12/2026',
    );
    expect(rotuloAcessivel(alerta)).toBe(
      'Abrir Implantações da Loja Alfa, pendência Pendência 1, vencida em 04/12/2026',
    );
    expect(rotuloAcessivel(checklist)).toBe(
      'Abrir checklist da Loja Alfa, item IP, vencido em 07/12/2026',
    );
    expect(rotuloAcessivelChamado(checklist)).toBe(
      'Abrir chamado CH-0001 no checklist da Loja Alfa, item IP, vencido em 07/12/2026',
    );
  });

  it('destino por fonte, com o retorno ao Mapa', () => {
    const volta = '/mapa?uf=SP&nivel=vencido';
    expect(destinoDoAlerta(alerta, volta)).toEqual({
      para: '/implantacoes?loja=a',
      state: { voltarAoMapa: volta },
    });
    expect(destinoDoAlerta(checklist, volta)).toEqual({
      para: '/lojas/a/checklist',
      state: { voltarAoMapa: volta, itemId: 'ip' },
    });
    expect(destinoDoAlerta(checklist, volta, true).para).toBe('/lojas/a/checklist');
    const ag = { ...alerta, fonte: 'agendamento' as const, data: '2026-12-10' };
    expect(destinoDoAlerta(ag, volta).para).toBe('/agenda-fornecedores?data=2026-12-10');
    const pz = { ...alerta, fonte: 'prazo' as const };
    expect(destinoDoAlerta(pz, volta)).toEqual({
      para: '/lojas/a',
      state: { voltarAoMapa: volta, destaque: 'prazos' },
    });
  });
});

describe('URL do Mapa', () => {
  it('guarda e lê UF, filtro e painel; ignora lixo', () => {
    const url = urlDoMapa({ uf: 'SP', nivel: 'vencido', painel: true });
    expect(url).toBe('/mapa?uf=SP&nivel=vencido&painel=1');
    expect(lerEstadoMapa(new URLSearchParams(url.split('?')[1]))).toEqual({
      uf: 'SP',
      nivel: 'vencido',
      painel: true,
    });
    expect(lerEstadoMapa(new URLSearchParams('uf=xx9&nivel=zzz'))).toEqual({
      uf: '',
      nivel: '',
      painel: false,
    });
    expect(urlDoMapa()).toBe('/mapa');
    expect(lerVoltarAoMapa({ voltarAoMapa: '/mapa?uf=SP' })).toBe('/mapa?uf=SP');
    expect(lerVoltarAoMapa({ voltarAoMapa: 'https://x.com' })).toBeUndefined();
    expect(lerVoltarAoMapa(null)).toBeUndefined();
  });
});
