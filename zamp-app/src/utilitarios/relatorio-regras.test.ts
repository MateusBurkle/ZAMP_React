import { describe, expect, it } from 'vitest';
import type { DadosRelatorio } from '../tipos/relatorio.ts';
import type { Loja } from '../tipos/loja.ts';
import type { Alerta } from './alertas-regras.ts';
import type { LinhaPainelHorse } from './horse-painel-regras.ts';
import {
  estaNoPeriodo,
  montarEstadoMarca,
  montarRelatorio,
  periodoPadrao,
  rotuloDaLoja,
  validarPeriodo,
} from './relatorio-regras.ts';

const HOJE = '2026-12-10';
const loja = (id: string, extra: Partial<Loja> = {}): Loja => ({
  id,
  nome: `Loja ${id}`,
  uf: 'SP',
  cidade: 'São Paulo',
  situacao: 'ativa',
  marca: 'Marca A',
  numero: id,
  ...extra,
});
const alerta = (
  id: string,
  lojaId: string,
  data: string | undefined,
  nivel: 'vencido' | 'breve',
  dias = 0,
): Alerta => ({
  id,
  fonte: 'pendencia',
  nivel,
  ...(data ? { data } : {}),
  dias,
  lojaId,
  lojaNome: `Loja ${lojaId}`,
  cidade: 'X',
  uf: lojaId === '2' ? 'RJ' : 'SP',
  titulo: `Pendência ${id}`,
});

function dados(): DadosRelatorio {
  return {
    hoje: HOJE,
    lojas: [
      loja('1', { situacao: 'implantacao', inauguracao: '2026-12-20' }),
      loja('2', { marca: 'Marca B', uf: 'RJ', situacao: 'implantacao', inauguracao: '2026-12-01' }),
      loja('3', { marca: undefined }),
    ],
    alertas: [
      alerta('a', '1', '2026-12-04', 'vencido', -6),
      alerta('b', '2', '2026-12-09', 'vencido', -1),
      alerta('c', '1', '2026-12-11', 'breve', 1),
      alerta('d', '1', '2026-01-02', 'vencido', -342),
      alerta('e', '1', undefined, 'breve'),
    ],
    checklists: {
      '1': [
        { id: 'x', titulo: 'IP', situacao: 'concluido', atualizado_em: '2026-12-05' },
        { id: 'y', titulo: 'Links', situacao: 'pendente', prazo: '2026-12-12' },
      ],
    },
    chamados: [
      { id: 'c1', loja_id: '1', numero: 'INC0001', item: 'IP', data: '2026-12-03' },
      { id: 'c2', loja_id: '2', numero: 'RITM0002', item: 'Links', data: '2026-01-03' },
    ],
    agendamentos: [
      {
        id: 'g1',
        lojaId: '1',
        fornecedor: 'Fornecedor A',
        servico: 's',
        data: '2026-12-15',
        situacao: 'agendado',
      },
      {
        id: 'g2',
        lojaId: '1',
        fornecedor: 'Fornecedor B',
        servico: 's',
        data: '2026-12-02',
        situacao: 'a_agendar',
      },
      {
        id: 'g3',
        lojaId: '2',
        fornecedor: 'Fornecedor B',
        servico: 's',
        data: '2026-12-03',
        situacao: 'agendado',
      },
      {
        id: 'g4',
        lojaId: '2',
        fornecedor: 'Fornecedor A',
        servico: 's',
        data: '2026-12-01',
        situacao: 'concluido',
      },
    ],
    horse: [],
    entregas: {
      '1': {
        evidencias: [
          { id: 'ev-001', titulo: 't', tipo: 'foto', url: 'https://x.com/a', data: '2026-12-05' },
        ],
        parceiros: [{ fornecedor: 'Fornecedor A', situacao: 'entregue' }],
        validacao: { papel: 'Gerente regional', data: '2026-12-08' },
      },
      '2': { evidencias: [], parceiros: [{ fornecedor: 'Fornecedor A', situacao: 'pendente' }] },
    },
  };
}
const filtro = { de: '2026-11-10', ate: HOJE, escopo: 'geral' as const };

describe('período', () => {
  it('padrão são os últimos 30 dias, com hoje no fim', () => {
    expect(periodoPadrao(HOJE)).toEqual({ de: '2026-11-10', ate: HOJE });
  });
  it('valida datas e ordem', () => {
    expect(validarPeriodo('2026-11-10', HOJE)).toBe('');
    expect(validarPeriodo(HOJE, '2026-11-10')).toMatch(/anterior ou igual/);
    expect(validarPeriodo('', HOJE)).toMatch(/válidas/);
  });
  it('inclui as pontas e exclui sem data', () => {
    expect(estaNoPeriodo('2026-11-10', '2026-11-10', HOJE)).toBe(true);
    expect(estaNoPeriodo(HOJE, '2026-11-10', HOJE)).toBe(true);
    expect(estaNoPeriodo('2026-11-09', '2026-11-10', HOJE)).toBe(false);
    expect(estaNoPeriodo(undefined, '2026-11-10', HOJE)).toBe(false);
  });
});

describe('montarRelatorio (geral)', () => {
  const r = montarRelatorio(dados(), filtro);

  it('resumo é a situação de hoje; alertas respeitam o período e ignoram os sem data', () => {
    const v = Object.fromEntries(r.resumo.cartoes.map((c) => [c.rotulo, c.valor]));
    expect(v).toMatchObject({
      'Total de lojas': '3',
      Ativas: '1',
      'Em implantação': '2',
      'Alertas vencidos': '2',
      'Vencem em breve': '1',
    });
    expect(r.resumo.estadosComVencidos).toBe(2);
    expect(r.resumo.marcas.map((m) => m.marca)).toContain('Sem marca');
  });

  it('pendências: mais antigas primeiro e só do período', () => {
    expect(r.pendencias.map((p) => p.titulo)).toEqual([
      'Pendência a',
      'Pendência b',
      'Pendência c',
    ]);
    expect(r.pendencias[0]?.situacao).toBe('Vencido · 6 dias');
    expect(r.pendencias[2]?.situacao).toBe('Vence em breve');
  });

  it('tabela UF x marca soma o total de hoje, sem filtro de datas', () => {
    expect(r.estadoMarca?.total).toBe(3);
    expect(r.estadoMarca?.linhas.find((l) => l.uf === 'SP')?.total).toBe(2);
  });

  it('chamados, agenda, entrega e inaugurações só com itens do período', () => {
    expect(r.chamados.map((c) => c.numero)).toEqual(['INC0001']);
    expect(r.agenda.visitas.map((v) => v.fornecedor)).toEqual(['Fornecedor A']);
    expect(r.agenda.atrasos).toEqual([{ fornecedor: 'Fornecedor B', atrasos: 2 }]);
    expect(r.entrega).toMatchObject({
      emAndamento: 1,
      pronta: 0,
      validada: 1,
      evidencias: 1,
      lojasComEvidencias: 1,
    });
    expect(r.entrega.validacoes).toEqual([{ papel: 'Gerente regional', validacoes: 1 }]);
    expect(r.inauguracoes.proximas).toHaveLength(1);
    expect(r.inauguracoes.atrasadas[0]).toMatchObject({ data: '2026-12-01', diasAtraso: 9 });
    expect(r.checklist[0]).toMatchObject({ percentual: 50 });
  });

  it('conclusões vêm dos números', () => {
    expect(r.conclusoes).toContain('2 alertas vencidos, em 2 estados, exigem ação prioritária.');
    expect(r.conclusoes).toContain(
      'Fornecedor B concentra o maior número de atrasos na agenda do período (2).',
    );
  });

  it('período sem itens com data: vazio, mas a situação de hoje continua', () => {
    const vazio = montarRelatorio(dados(), { ...filtro, de: '2025-01-01', ate: '2025-01-15' });
    expect(vazio.periodoVazio).toBe(true);
    expect(vazio.resumo.cartoes[0]?.valor).toBe('3');
    expect(vazio.estadoMarca?.total).toBe(3);
    expect(vazio.pendencias).toEqual([]);
    expect(vazio.conclusoes[0]).toMatch(/Nenhum item com data no período/);
  });
});

describe('montarRelatorio (por loja)', () => {
  const r = montarRelatorio(dados(), { ...filtro, escopo: 'loja', lojaId: '1' });
  it('omite estado x marca e filtra pela loja', () => {
    expect(r.estadoMarca).toBeNull();
    expect(r.escopoTexto).toBe('Marca A · Loja 1 (SP)');
    expect(r.pendencias.every((p) => p.lojaRotulo === 'Marca A · Loja 1')).toBe(true);
    expect(r.chamados).toHaveLength(1);
    expect(r.resumo.cartoes[0]).toMatchObject({ rotulo: 'Marca', valor: 'Marca A' });
  });
});

describe('apoio', () => {
  it('rótulo da loja', () => {
    expect(rotuloDaLoja({ nome: 'Loja Centro' })).toBe('Loja Centro');
  });
  it('agrupa estados excedentes em "Demais"', () => {
    const ufs = ['SP', 'RJ', 'MG', 'PR', 'RS', 'BA', 'SC', 'GO', 'DF', 'PE'];
    const t = montarEstadoMarca(ufs.map((uf, i) => loja(String(i), { uf })));
    expect(t.linhas.at(-1)?.uf).toBe('Demais (3 UF)');
    expect(t.total).toBe(10);
  });
});

describe('HORSE por situação (5.3e)', () => {
  const linhaHorse = (
    id: string,
    situacao: LinhaPainelHorse['situacao'],
    marca: LinhaPainelHorse['marca'] = 'Burger King',
  ): LinhaPainelHorse => ({
    id,
    marca,
    numero: id,
    nome: `Loja ${id}`,
    uf: 'SP',
    situacao,
    destino: marca === 'Starbucks' ? 'netlogic' : 'e-deploy',
    faltam: 0,
    prazo: null,
    estadoPrazo: 'sem_prazo',
    atrasada: false,
  });
  const comHorse = (): DadosRelatorio => ({
    ...dados(),
    lojas: [
      loja('1', { marca: 'Burger King', situacao: 'implantacao' }),
      loja('2', { marca: 'Subway', situacao: 'implantacao' }),
      loja('3', { marca: 'Starbucks', situacao: 'implantacao' }),
      loja('4', { marca: 'Popeyes', situacao: 'implantacao' }),
      loja('5', { marca: 'Burger King', situacao: 'ativa' }),
    ],
    horse: [
      linhaHorse('1', 'aguardando'),
      linhaHorse('2', 'enviada', 'Subway'),
      linhaHorse('3', 'aguardando', 'Starbucks'),
    ],
  });

  it('geral: conta as linhas do painel por situação, sem depender do período', () => {
    const d = comHorse();
    d.horse.push(linhaHorse('6', 'pronta'));
    const esperado = { aguardando: 2, pronta: 1, enviada: 1 };
    expect(montarRelatorio(d, filtro).resumo.horse).toEqual({ contagens: esperado });
    // período sem nenhum item com data: a HORSE continua a de hoje
    const outroPeriodo = { de: '2020-01-01', ate: '2020-01-31', escopo: 'geral' as const };
    expect(montarRelatorio(d, outroPeriodo).resumo.horse.contagens).toEqual(esperado);
  });

  it('por loja: 1 na situação da loja e 0 nas outras', () => {
    const d = comHorse();
    const r = (lojaId: string) =>
      montarRelatorio(d, { ...filtro, escopo: 'loja', lojaId }).resumo.horse;
    expect(r('1').contagens).toEqual({ aguardando: 1, pronta: 0, enviada: 0 });
    expect(r('2').contagens).toEqual({ aguardando: 0, pronta: 0, enviada: 1 });
  });

  it('Starbucks fica em Aguardando dados', () => {
    const d = comHorse();
    expect(
      montarRelatorio(d, { ...filtro, escopo: 'loja', lojaId: '3' }).resumo.horse.contagens,
    ).toEqual({ aguardando: 1, pronta: 0, enviada: 0 });
  });

  it('por loja: marca fora do painel mostra "Sem HORSE para esta marca"', () => {
    const h = montarRelatorio(comHorse(), { ...filtro, escopo: 'loja', lojaId: '4' }).resumo.horse;
    expect(h).toEqual({ contagens: null, semHorse: 'Sem HORSE para esta marca' });
  });

  it('por loja: marca elegível mas fora do painel não mostra zeros enganosos', () => {
    const h = montarRelatorio(comHorse(), { ...filtro, escopo: 'loja', lojaId: '5' }).resumo.horse;
    expect(h.contagens).toBeNull();
    expect(h.semHorse).toBe('Sem HORSE em andamento para esta loja');
  });
});
