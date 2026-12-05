import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  CHAVE_RASCUNHO,
  guardarRascunho,
  lerRascunhoGuardado,
  limparRascunhoGuardado,
} from './rascunho-procedimento-servico.ts';
import { novoRascunhoVazio, passoVazio } from '../telas/cadastro/rascunho-utilitarios.ts';
import type { Rascunho } from '../telas/cadastro/rascunho-tipos.ts';

afterEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
});

function exemplo(): Rascunho {
  return {
    nome: 'Procedimento fictício',
    objetivo: 'Objetivo de teste',
    sistema: 'outro',
    categoria: 'Acesso',
    pre_requisitos: ['Ter acesso'],
    lacunas: ['Falta detalhe'],
    palavras_chave: ['teste'],
    passos: [
      { ...passoVazio(), titulo: 'Abrir a tela', acao: 'abrir', validacao: 'PENDENTE', valor: 'x' },
      { ...passoVazio(), titulo: 'Clicar em OK', observacao: 'Nota' },
    ],
    origem: { tipo: 'modelo', nome: 'Modelo fictício' },
  };
}

describe('rascunho-procedimento-servico', () => {
  it('usa chave versionada e começa sem rascunho', () => {
    expect(CHAVE_RASCUNHO).toBe('zamp.procedimentos.rascunho.v1');
    expect(lerRascunhoGuardado()).toBeNull();
  });

  it('grava e lê, mantendo os campos e a origem; ids dos passos não são guardados', () => {
    const r = exemplo();
    expect(guardarRascunho(r, new Date('2026-03-05T10:00:00.000Z'))).toBe(true);
    const bruto = JSON.parse(window.localStorage.getItem(CHAVE_RASCUNHO) ?? '{}');
    expect(bruto.versao).toBe(1);
    expect(bruto.em).toBe('2026-03-05T10:00:00.000Z');
    expect(bruto.rascunho.passos[0]).not.toHaveProperty('id');
    const lido = lerRascunhoGuardado();
    expect(lido?.em).toBe('2026-03-05T10:00:00.000Z');
    expect(lido?.rascunho).toEqual({
      ...r,
      passos: r.passos.map((p, i) => ({ ...p, id: lido?.rascunho.passos[i]?.id })),
    });
    expect(lido?.rascunho.passos[0]?.id).toBeTruthy();
  });

  it('não grava rascunho vazio e não apaga o anterior', () => {
    guardarRascunho(exemplo());
    expect(guardarRascunho(novoRascunhoVazio())).toBe(false);
    expect(lerRascunhoGuardado()?.rascunho.nome).toBe('Procedimento fictício');
  });

  it('ignora guardado vazio (sem nome e sem título de passo)', () => {
    window.localStorage.setItem(
      CHAVE_RASCUNHO,
      JSON.stringify({
        versao: 1,
        em: '2026-03-05T10:00:00.000Z',
        rascunho: { nome: ' ', passos: [{ titulo: '' }] },
      }),
    );
    expect(lerRascunhoGuardado()).toBeNull();
  });

  it.each([
    'texto-quebrado',
    'null',
    '[]',
    '{"versao":2}',
    '{"versao":1,"em":"xx","rascunho":{"nome":"A","passos":[]}}',
    '{"versao":1,"em":"2026-03-05T10:00:00.000Z","rascunho":{"nome":"A"}}',
    '{"versao":1,"em":"2026-03-05T10:00:00.000Z","rascunho":"A"}',
  ])('ignora dado corrompido ou de formato inesperado: %s', (valor) => {
    window.localStorage.setItem(CHAVE_RASCUNHO, valor);
    expect(() => lerRascunhoGuardado()).not.toThrow();
    expect(lerRascunhoGuardado()).toBeNull();
  });

  it('corrige campos inválidos ao ler (ação, validação, listas, origem)', () => {
    window.localStorage.setItem(
      CHAVE_RASCUNHO,
      JSON.stringify({
        versao: 1,
        em: '2026-03-05T10:00:00.000Z',
        rascunho: {
          nome: 'Fictício',
          pre_requisitos: ['a', 3],
          origem: { tipo: 'outra' },
          passos: [{ titulo: 'Passo', acao: 'voar', validacao: 'CONFIRMADO' }, 7],
        },
      }),
    );
    const r = lerRascunhoGuardado()?.rascunho;
    expect(r?.pre_requisitos).toEqual(['a']);
    expect(r?.origem).toEqual({ tipo: 'branco' });
    expect(r?.passos).toHaveLength(1);
    expect(r?.passos[0]).toMatchObject({ acao: 'clicar', validacao: 'INFERIDO' });
  });

  it('limpa o guardado', () => {
    guardarRascunho(exemplo());
    limparRascunhoGuardado();
    expect(lerRascunhoGuardado()).toBeNull();
    expect(window.localStorage.getItem(CHAVE_RASCUNHO)).toBeNull();
  });

  it('tolera localStorage indisponível sem lançar', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('cheio');
    });
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    expect(guardarRascunho(exemplo())).toBe(false);
    expect(lerRascunhoGuardado()).toBeNull();
    expect(() => limparRascunhoGuardado()).not.toThrow();
  });
});
