/**
 * Testes do serviço de sistemas: gravações por sistema (regra recs de sysDados).
 * Casos com dados fictícios e conferência com os dados do projeto.
 */

import { describe, it, expect } from 'vitest';
import type { Gravacao } from '../tipos/gravacao.ts';
import {
  gravacoesDoSistema,
  obterGravacoesDoSistema,
  listarSistemasEnriquecidos,
} from './sistemas-servico.ts';
import { listarRegistrosGravacao } from './registros-gravacao-servico.ts';

function gravacao(id: string, source: string, systems: string[] = []): Gravacao {
  return {
    id,
    source,
    title: `Gravação ${id}`,
    date: '2026-01-01',
    durationSeconds: 0,
    description: '',
    systems,
    hasTranscript: false,
    chapters: [],
  };
}

describe('gravacoesDoSistema', () => {
  const lista = [gravacao('a', 'F-1'), gravacao('b', 'F-2', ['sis-x']), gravacao('c', 'F-3')];

  it('liga as fontes dos registros do sistema às gravações, sem repetir', () => {
    const registros = [
      { source: 'F-3', system: 'sis-x' },
      { source: 'F-1', system: 'sis-x' },
      { source: 'F-3', system: 'sis-x' },
      { source: 'F-2', system: 'sis-y' },
    ];
    expect(gravacoesDoSistema('sis-x', registros, lista).map((g) => g.id)).toEqual(['c', 'a']);
  });

  it('ignora gravacao.systems e fontes sem gravação', () => {
    const registros = [{ source: 'F-9', system: 'sis-x' }];
    expect(gravacoesDoSistema('sis-x', registros, lista)).toEqual([]);
  });
});

describe('listarRegistrosGravacao', () => {
  it('traz 17 eventos F-06 e 22 segmentos F-07', () => {
    const r = listarRegistrosGravacao();
    expect(r.filter((x) => x.source === 'F-06')).toHaveLength(17);
    expect(r.filter((x) => x.source === 'F-07')).toHaveLength(22);
  });
});

describe('listarSistemasEnriquecidos: totalGravacoes', () => {
  it('bate com o protótipo para cada sistema', async () => {
    const sistemas = await listarSistemasEnriquecidos();
    const porId = Object.fromEntries(sistemas.map((s) => [s.id, s.gravacoes.map((g) => g.id)]));
    const f06 = 'zamp-expansao-2026-10-30';
    const f07 = 'celula-zamp-2026-11-03';
    expect(porId).toEqual({
      soma: [f06, f07],
      outlook: [f06, f07],
      excel: [f06, f07],
      'power-bi': [f06],
      visi: [f06],
      teams: [f06],
      whatsapp: [f07],
      'nota-fiscal': [f07],
      storepulse: [],
      'acesso-remoto': [],
    });
    sistemas.forEach((s) => expect(s.totalGravacoes).toBe(s.gravacoes.length));
  });
});

describe('obterGravacoesDoSistema', () => {
  it('devolve o nome e as gravações do sistema, iguais às de "Gravação relacionada"', async () => {
    const r = await obterGravacoesDoSistema('whatsapp');
    expect(r?.nome).toBe('WhatsApp Web');
    expect(r?.gravacoes.map((g) => g.id)).toEqual(['celula-zamp-2026-11-03']);
  });

  it('sistema sem gravação vem vazio e id desconhecido vem undefined', async () => {
    expect((await obterGravacoesDoSistema('storepulse'))?.gravacoes).toEqual([]);
    expect(await obterGravacoesDoSistema('nao-existe')).toBeUndefined();
  });
});
