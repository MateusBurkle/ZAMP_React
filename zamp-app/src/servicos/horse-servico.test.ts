import { beforeEach, describe, expect, it } from 'vitest';
import {
  CHAVE_HORSE,
  ErroValidacaoHorse,
  definirConferencia,
  definirLojaReferencia,
  excluirHorseDaLoja,
  marcarComoEnviada,
  obterRegistroHorse,
  reabrirHorse,
} from './horse-servico.ts';
import { IDS_CONFERENCIA_PROPRIA, ITENS_HORSE } from '../utilitarios/horse-regras.ts';

const LOJA = 'loja-x';
const HOJE = '2026-12-11';

const gravado = () => JSON.parse(window.localStorage.getItem(CHAVE_HORSE) ?? 'null') as unknown;

beforeEach(() => {
  window.localStorage.clear();
});

describe('horse-servico: leitura e conferências', () => {
  it('loja sem registro: nada conferido, sem referência e sem envio', async () => {
    expect(await obterRegistroHorse(LOJA)).toEqual({ conferidos: [] });
    expect(window.localStorage.getItem(CHAVE_HORSE)).toBeNull();
  });

  it('confere e desconfere um item, sem duplicar', async () => {
    await definirConferencia(LOJA, 'bump-bar', true);
    await definirConferencia(LOJA, 'bump-bar', true);
    expect((await obterRegistroHorse(LOJA)).conferidos).toEqual(['bump-bar']);
    await definirConferencia(LOJA, 'pos', true);
    await definirConferencia(LOJA, 'bump-bar', false);
    expect((await obterRegistroHorse(LOJA)).conferidos).toEqual(['pos']);
  });

  it('recusa itens do checklist, a loja de referência e ids desconhecidos', async () => {
    for (const id of ['id-sitef', 'ip', 'separacao-equipamentos', 'loja-referencia', 'xyz']) {
      await expect(definirConferencia(LOJA, id, true)).rejects.toThrow('inválido');
    }
  });

  it('as conferências de uma loja não vazam para outra', async () => {
    await definirConferencia(LOJA, 'pos', true);
    expect((await obterRegistroHorse('outra')).conferidos).toEqual([]);
  });
});

describe('horse-servico: loja de referência', () => {
  it('define, troca e remove; não aceita a própria loja', async () => {
    await definirLojaReferencia(LOJA, 'ref-1');
    expect((await obterRegistroHorse(LOJA)).lojaReferenciaId).toBe('ref-1');
    await definirLojaReferencia(LOJA, 'ref-2');
    expect((await obterRegistroHorse(LOJA)).lojaReferenciaId).toBe('ref-2');
    await expect(definirLojaReferencia(LOJA, LOJA)).rejects.toThrow('própria loja');
    await definirLojaReferencia(LOJA, null);
    expect((await obterRegistroHorse(LOJA)).lojaReferenciaId).toBeUndefined();
  });

  it('excluir uma loja limpa o registro dela e as referências a ela', async () => {
    await definirConferencia('a', 'pos', true);
    await definirLojaReferencia('b', 'a');
    await definirLojaReferencia('c', 'z');
    excluirHorseDaLoja('a');
    expect(await obterRegistroHorse('a')).toEqual({ conferidos: [] });
    expect((await obterRegistroHorse('b')).lojaReferenciaId).toBeUndefined();
    expect((await obterRegistroHorse('c')).lojaReferenciaId).toBe('z');
  });
});

describe('horse-servico: envio e reabertura', () => {
  it('marca como enviada com a data e Reabrir remove só a marcação', async () => {
    await definirConferencia(LOJA, 'pos', true);
    await definirLojaReferencia(LOJA, 'ref-1');
    await marcarComoEnviada(LOJA, '2026-12-08', HOJE);
    expect(await obterRegistroHorse(LOJA)).toEqual({
      conferidos: ['pos'],
      lojaReferenciaId: 'ref-1',
      dataEnvio: '2026-12-08',
    });
    await reabrirHorse(LOJA);
    expect(await obterRegistroHorse(LOJA)).toEqual({
      conferidos: ['pos'],
      lojaReferenciaId: 'ref-1',
    });
  });

  it('valida a data: real e não futura', async () => {
    await expect(marcarComoEnviada(LOJA, '2026-02-31', HOJE)).rejects.toBeInstanceOf(
      ErroValidacaoHorse,
    );
    await expect(marcarComoEnviada(LOJA, 'ontem', HOJE)).rejects.toThrow('data válida');
    await expect(marcarComoEnviada(LOJA, '2026-12-12', HOJE)).rejects.toThrow('futura');
    expect((await obterRegistroHorse(LOJA)).dataEnvio).toBeUndefined();
    await marcarComoEnviada(LOJA, HOJE, HOJE);
    expect((await obterRegistroHorse(LOJA)).dataEnvio).toBe(HOJE);
  });

  it('enviada: conferências e referência ficam travadas até reabrir', async () => {
    await marcarComoEnviada(LOJA, '2026-12-08', HOJE);
    await expect(definirConferencia(LOJA, 'pos', true)).rejects.toThrow('enviada');
    await expect(definirLojaReferencia(LOJA, 'ref-1')).rejects.toThrow('enviada');
    await reabrirHorse(LOJA);
    await definirConferencia(LOJA, 'pos', true);
    expect((await obterRegistroHorse(LOJA)).conferidos).toEqual(['pos']);
  });
});

describe('horse-servico: nunca grava valores sigilosos', () => {
  it('o armazenado só tem conferidos (ids do catálogo), a referência e a data', async () => {
    for (const id of IDS_CONFERENCIA_PROPRIA) await definirConferencia(LOJA, id, true);
    await definirLojaReferencia(LOJA, 'ref-1');
    await marcarComoEnviada(LOJA, '2026-12-08', HOJE);

    const mapa = gravado() as Record<string, Record<string, unknown>>;
    const registro = mapa[LOJA] as Record<string, unknown>;
    expect(Object.keys(mapa)).toEqual([LOJA]);
    expect(Object.keys(registro).sort()).toEqual(['conferidos', 'dataEnvio', 'lojaReferenciaId']);
    const ids = new Set(ITENS_HORSE.map((i) => i.id));
    expect((registro.conferidos as string[]).every((id) => ids.has(id))).toBe(true);
    // Os itens sigilosos aparecem só como "conferido": o id, nunca um valor
    expect(registro.conferidos).toEqual(
      expect.arrayContaining(['sid-token', 'csc', 'certificado-fiscal', 'senha-bk-office']),
    );
    for (const valor of Object.values(registro)) {
      expect(['string', 'object']).toContain(typeof valor);
    }
  });

  it('dados estranhos já no armazenamento (valor de senha, token) são descartados ao regravar', async () => {
    window.localStorage.setItem(
      CHAVE_HORSE,
      JSON.stringify({
        [LOJA]: {
          conferidos: ['pos', 'senha-bk-office', 'item-inventado'],
          lojaReferenciaId: 'ref-1',
          senha: 'segredo-123',
          sidToken: 'TOKEN-ABC',
          csc: 'CSC-999',
          certificado: 'MIIB...',
          valores: { csc: 'CSC-999' },
        },
      }),
    );
    expect(await obterRegistroHorse(LOJA)).toEqual({
      conferidos: ['pos', 'senha-bk-office'],
      lojaReferenciaId: 'ref-1',
    });
    await definirConferencia(LOJA, 'kds', true);
    const texto = window.localStorage.getItem(CHAVE_HORSE) ?? '';
    for (const sigiloso of ['segredo-123', 'TOKEN-ABC', 'CSC-999', 'MIIB', 'item-inventado']) {
      expect(texto).not.toContain(sigiloso);
    }
    expect(Object.keys((gravado() as Record<string, object>)[LOJA] ?? {}).sort()).toEqual([
      'conferidos',
      'lojaReferenciaId',
    ]);
  });

  it('armazenamento corrompido é tratado como vazio', async () => {
    window.localStorage.setItem(CHAVE_HORSE, '{não é json');
    expect(await obterRegistroHorse(LOJA)).toEqual({ conferidos: [] });
    window.localStorage.setItem(CHAVE_HORSE, '[1,2]');
    expect(await obterRegistroHorse(LOJA)).toEqual({ conferidos: [] });
  });
});
