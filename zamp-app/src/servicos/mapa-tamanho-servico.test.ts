import { afterEach, describe, expect, it } from 'vitest';
import {
  CHAVE_MAPA_LARGURA,
  gravarLarguraMapa,
  lerLarguraMapa,
  limitarLarguraMapa,
} from './mapa-tamanho-servico.ts';

afterEach(() => window.localStorage.clear());

describe('mapa-tamanho-servico', () => {
  it('usa 100% quando nada foi salvo', () => {
    expect(lerLarguraMapa()).toBe(100);
  });

  it('grava e lê a largura com a chave versionada', () => {
    expect(gravarLarguraMapa(70)).toBe(70);
    expect(window.localStorage.getItem(CHAVE_MAPA_LARGURA)).toBe('70');
    expect(CHAVE_MAPA_LARGURA).toBe('zamp.implantacoes.mapa-largura.v1');
    expect(lerLarguraMapa()).toBe(70);
  });

  it('limita ao intervalo de 50 a 100 ao gravar', () => {
    expect(gravarLarguraMapa(20)).toBe(50);
    expect(gravarLarguraMapa(250)).toBe(100);
    expect(limitarLarguraMapa(Number.NaN)).toBe(100);
  });

  it.each(['"abc"', '30', '101', 'null', '{"a":1}', 'texto-quebrado'])(
    'valor salvo inválido (%s) volta ao padrão',
    (texto) => {
      window.localStorage.setItem(CHAVE_MAPA_LARGURA, texto);
      expect(lerLarguraMapa()).toBe(100);
    },
  );
});
