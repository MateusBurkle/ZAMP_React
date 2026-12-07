/** Testes do serviço de gravações (leitura, indicadores, tempo e transcrição). */

import { describe, it, expect } from 'vitest';
import {
  contarProcedimentosDaGravacao,
  converterTempo,
  formatarDuracaoTotal,
  formatarTempo,
  indicadoresGravacoes,
  linhasTranscricao,
  listarGravacoes,
  obterGravacao,
} from './gravacoes-servico.ts';
import type { Gravacao } from '../tipos/gravacao.ts';
import type { Procedimento } from '../tipos/procedimento.ts';

/** Gravação fictícia para os testes de transcrição e indicadores. */
function gravacaoFicticia(extra: Partial<Gravacao> = {}): Gravacao {
  return {
    id: 'grav-teste',
    source: 'F-99',
    title: 'Reunião de exemplo',
    date: '2026-01-01',
    durationSeconds: 90,
    description: 'Gravação fictícia.',
    systems: ['sistema-a'],
    hasTranscript: false,
    chapters: [],
    ...extra,
  };
}

describe('gravacoes-servico', () => {
  it('lista as 4 gravações com capítulos ordenados por horário', async () => {
    const lista = await listarGravacoes();
    expect(lista.map((g) => g.id)).toEqual([
      'zamp-expansao-2026-10-30',
      'celula-zamp-2026-11-03',
      'treinamento-zamp-2026-11-04',
      'bk-e-fogo-2026-11-05',
    ]);
    lista.forEach((g) => {
      const inicios = g.chapters.map((c) => c.startSeconds);
      expect(inicios).toEqual([...inicios].sort((a, b) => a - b));
    });
  });

  it('obtém por id e devolve undefined para id inexistente', async () => {
    const g = await obterGravacao('celula-zamp-2026-11-03');
    expect(g?.source).toBe('F-07');
    expect(g?.chapters).toHaveLength(22);
    expect(await obterGravacao('nao-existe')).toBeUndefined();
  });

  it('tem url do vídeo em F-07, F-08 e F-09, codificada como GV_ARQ do protótipo', async () => {
    const lista = await listarGravacoes();
    expect(lista.filter((g) => g.url).map((g) => g.source)).toEqual(['F-07', 'F-08', 'F-09']);
    lista
      .filter((g) => g.url)
      .forEach((g) => {
        expect(g.url).toMatch(/^https:\/\/[^\s]+\.mp4$/);
        expect(g.url).not.toMatch(/ /);
      });
    const f09 = await obterGravacao('bk-e-fogo-2026-11-05');
    expect(decodeURIComponent(f09?.url ?? '')).toMatch(
      /\/TREINAMENTO BK É FOGO-20261105_174535-Gravação de Reunião\.mp4$/,
    );
  });

  it('F-09 está pendente: sem duração, capítulos, sistemas nem legenda', async () => {
    const g = await obterGravacao('bk-e-fogo-2026-11-05');
    expect(g).toMatchObject({
      source: 'F-09',
      title: 'Treinamento BK é Fogo',
      date: '2026-11-05',
      durationSeconds: 0,
      systems: [],
      chapters: [],
      hasTranscript: false,
      pendente: true,
    });
    expect((await obterGravacao('celula-zamp-2026-11-03'))?.pendente).toBeUndefined();
  });

  it('conta procedimentos como o protótipo (origem ou capítulo)', () => {
    expect(contarProcedimentosDaGravacao('zamp-expansao-2026-10-30')).toBe(8);
    expect(contarProcedimentosDaGravacao('celula-zamp-2026-11-03')).toBe(9);
    expect(contarProcedimentosDaGravacao('treinamento-zamp-2026-11-04')).toBe(16);
    expect(contarProcedimentosDaGravacao('bk-e-fogo-2026-11-05')).toBe(0);
    expect(contarProcedimentosDaGravacao('nao-existe')).toBe(0);
  });

  it('procedimento sem recording conta para a gravação padrão; capítulo também conta', () => {
    const procs = [
      { id: 'P1', system: 'x', name: 'Um', steps: [] },
      { id: 'P2', system: 'x', name: 'Dois', steps: [], recording: 'grav-teste' },
      { id: 'P3', system: 'x', name: 'Três', steps: [], recording: 'outra' },
    ] as Procedimento[];
    const lista = [
      gravacaoFicticia({
        chapters: [{ id: 'c1', startSeconds: 0, title: 'Início', summary: '', procedureId: 'P3' }],
      }),
    ];
    expect(contarProcedimentosDaGravacao('grav-teste', procs, lista)).toBe(2);
  });

  it('calcula os indicadores como rdKpisGrav', () => {
    const k = indicadoresGravacoes();
    expect(k.total).toBe(4);
    expect(k.comLegenda).toBe(1);
    expect(k.percentualComLegenda).toBe(25);
    expect(k.capitulos).toBe(16 + 22 + 28);
    expect(k.duracaoTotalSegundos).toBeCloseTo(8540.416 + 3798.592 + 8801.3125 + 0, 3);
    expect(k.procedimentos).toBe(33);
    expect(formatarDuracaoTotal(k.duracaoTotalSegundos)).toBe('5h52');
  });

  it('indicadores de lista vazia não dividem por zero', () => {
    const k = indicadoresGravacoes([], []);
    expect(k).toEqual({
      total: 0,
      duracaoTotalSegundos: 0,
      comLegenda: 0,
      percentualComLegenda: 0,
      capitulos: 0,
      procedimentos: 0,
    });
    expect(formatarDuracaoTotal(0)).toBe('');
  });

  it('formata tempo como Z do protótipo', () => {
    expect(formatarTempo(0)).toBe('0:00');
    expect(formatarTempo(65)).toBe('1:05');
    expect(formatarTempo(3723)).toBe('1:02:03');
    expect(formatarTempo(8540.416)).toBe('2:22:20');
    expect(formatarTempo(-5)).toBe('0:00');
  });

  it('converte texto em segundos como gvTempo', () => {
    expect(converterTempo('1:02:03')).toBe(3723);
    expect(converterTempo('2:03')).toBe(123);
    expect(converterTempo('75')).toBe(75);
    expect(converterTempo('1:75')).toBeNull();
    expect(converterTempo('')).toBeNull();
  });

  it('gravação sem transcrição devolve lista vazia', async () => {
    const g = await obterGravacao('treinamento-zamp-2026-11-04');
    expect(g?.hasTranscript).toBe(true);
    expect(g?.transcript).toBeUndefined();
    expect(linhasTranscricao(g ?? gravacaoFicticia())).toEqual([]);
    expect(linhasTranscricao(gravacaoFicticia())).toEqual([]);
  });

  it('lê as falas "[tempo] texto" e ignora linhas fora do formato', () => {
    const g = gravacaoFicticia({
      transcript: [
        '[0:05] Bom dia, vamos abrir o sistema.',
        'linha sem horário',
        '[1:02:03]   Agora o cadastro de exemplo.\r',
        '[xx] Horário inválido',
      ].join('\n'),
    });
    expect(linhasTranscricao(g)).toEqual([
      { segundos: 5, texto: 'Bom dia, vamos abrir o sistema.' },
      { segundos: 3723, texto: 'Agora o cadastro de exemplo.' },
      { segundos: null, texto: 'Horário inválido' },
    ]);
  });
});
