/** Testes do serviço do Guia de uso (busca pura e conversão de negrito). */

import { describe, it, expect } from 'vitest';
import { filtrarSecoesGuia, listarSecoesGuia, paraTrechos, textoSimples } from './guia-servico.ts';

describe('guia-servico', () => {
  it('carrega 11 seções com id único e passos', async () => {
    const secoes = await listarSecoesGuia();
    expect(secoes).toHaveLength(11);
    expect(new Set(secoes.map((s) => s.id)).size).toBe(11);
    expect(secoes.every((s) => s.passos.length > 0)).toBe(true);
  });

  it('paraTrechos separa o negrito sem deixar marcação', () => {
    expect(paraTrechos('Use o **menu** agora')).toEqual([
      { texto: 'Use o ', negrito: false },
      { texto: 'menu', negrito: true },
      { texto: ' agora', negrito: false },
    ]);
    expect(textoSimples(paraTrechos('a **b** c'))).toBe('a b c');
  });

  it('filtra ignorando acentos e caixa', async () => {
    const secoes = await listarSecoesGuia();
    const porAcento = filtrarSecoesGuia(secoes, 'GRAVACOES');
    expect(porAcento.map((s) => s.id)).toContain('consultas');
    expect(filtrarSecoesGuia(secoes, 'gravações')).toEqual(porAcento);
  });

  it('termo vazio ou só espaços devolve todas; sem correspondência devolve vazio', async () => {
    const secoes = await listarSecoesGuia();
    expect(filtrarSecoesGuia(secoes, '')).toHaveLength(11);
    expect(filtrarSecoesGuia(secoes, '   ')).toHaveLength(11);
    expect(filtrarSecoesGuia(secoes, 'zzzzzz')).toHaveLength(0);
  });

  it('a busca não casa com a marcação ** do JSON', async () => {
    const secoes = await listarSecoesGuia();
    expect(filtrarSecoesGuia(secoes, '**')).toHaveLength(0);
  });
});
