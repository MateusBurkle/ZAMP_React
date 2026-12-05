import { afterEach, describe, expect, it } from 'vitest';
import {
  CHAVE_FAVORITOS,
  CHAVE_RECENTES,
  LIMITE_RECENTES,
  alternarFavorito,
  ehFavorito,
  listarFavoritos,
  listarRecentes,
  registrarRecente,
} from './favoritos-servico.ts';

afterEach(() => window.localStorage.clear());

describe('favoritos-servico: favoritos', () => {
  it('começa vazio e usa chave versionada', () => {
    expect(listarFavoritos()).toEqual([]);
    expect(CHAVE_FAVORITOS).toBe('zamp.procedimentos.favoritos.v1');
  });

  it('favorita no início da lista, desfavorita e persiste', () => {
    alternarFavorito('A');
    expect(alternarFavorito('B')).toEqual(['B', 'A']);
    expect(JSON.parse(window.localStorage.getItem(CHAVE_FAVORITOS) ?? '[]')).toEqual(['B', 'A']);
    expect(ehFavorito('A')).toBe(true);
    expect(alternarFavorito('A')).toEqual(['B']);
    expect(ehFavorito('A')).toBe(false);
  });

  it.each(['texto-quebrado', '{"a":1}', 'null', '[1,null,""]'])(
    'conteúdo inválido (%s) vira lista vazia',
    (texto) => {
      window.localStorage.setItem(CHAVE_FAVORITOS, texto);
      expect(listarFavoritos()).toEqual([]);
    },
  );
});

describe('favoritos-servico: recentes', () => {
  it('registra no início, sem duplicar', () => {
    registrarRecente('A', 1);
    registrarRecente('B', 2);
    expect(registrarRecente('A', 3)).toEqual([
      { id: 'A', ts: 3 },
      { id: 'B', ts: 2 },
    ]);
    expect(listarRecentes().map((r) => r.id)).toEqual(['A', 'B']);
    expect(CHAVE_RECENTES).toBe('zamp.procedimentos.recentes.v1');
  });

  it('guarda no máximo 12, descartando o mais antigo', () => {
    for (let i = 1; i <= 15; i += 1) registrarRecente(`P${i}`, i);
    const ids = listarRecentes().map((r) => r.id);
    expect(ids).toHaveLength(LIMITE_RECENTES);
    expect(ids[0]).toBe('P15');
    expect(ids).not.toContain('P3');
  });

  it('ignora id vazio e conteúdo inválido', () => {
    registrarRecente('');
    expect(listarRecentes()).toEqual([]);
    window.localStorage.setItem(CHAVE_RECENTES, '[1,{"id":"X"},{"id":"X"},"a"]');
    expect(listarRecentes()).toEqual([{ id: 'X', ts: 0 }]);
  });
});
