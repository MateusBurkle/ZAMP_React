import { afterEach, describe, expect, it } from 'vitest';
import {
  CHAVE_PASSEIO_VISTO,
  listarPassosPasseio,
  marcarPasseioVisto,
  passeioJaVisto,
} from './passeio-servico.ts';

afterEach(() => window.localStorage.clear());

describe('passeio-servico', () => {
  it('traz os 8 passos do protótipo, com negrito em trechos', () => {
    const passos = listarPassosPasseio();
    expect(passos.map((p) => p.titulo)).toEqual([
      'Bem-vindo ao Fidax',
      'Comece pela pergunta',
      'Biblioteca: procedimentos',
      'Demandas do time',
      'Consultar o que foi levantado',
      'Mapa de lojas',
      'Implantações',
      'Tudo pronto',
    ]);
    expect(passos.every((p) => p.paragrafos.length > 0)).toBe(true);
    expect(passos[0]?.paragrafos[0]?.some((t) => t.negrito)).toBe(true);
    expect(JSON.stringify(passos)).not.toContain('**');
  });

  it('marca como visto com a mesma chave e valor do protótipo', () => {
    expect(passeioJaVisto()).toBe(false);
    marcarPasseioVisto();
    expect(window.localStorage.getItem(CHAVE_PASSEIO_VISTO)).toBe('1');
    expect(passeioJaVisto()).toBe(true);
  });
});
