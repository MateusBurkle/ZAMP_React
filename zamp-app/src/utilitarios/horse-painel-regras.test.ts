import { describe, expect, it } from 'vitest';
import type { RegistroHorse } from '../tipos/horse.ts';
import type { Loja } from '../tipos/loja.ts';
import type { EstadoRegras } from '../tipos/regras-prazo.ts';
import { IDS_CONFERENCIA_PROPRIA } from './horse-regras.ts';
import {
  FILTRO_PAINEL_VAZIO,
  contarPainelHorse,
  entraNoPainel,
  filtrarLinhasPainel,
  marcaDoPainel,
  montarLinhaPainel,
  montarLinhasPainel,
  textoItensQueFaltam,
  type EntradaLinhaPainel,
  type LinhaPainelHorse,
} from './horse-painel-regras.ts';

const HOJE = '2026-12-10';
const regras: EstadoRegras = { globais: {}, porLoja: {}, cronogramas: {} };

const loja = (extra: Partial<Loja> = {}): Loja => ({
  id: 'l1',
  nome: 'Loja Teste',
  uf: 'SP',
  cidade: 'São Paulo',
  situacao: 'implantacao',
  marca: 'Burger King',
  numero: '0421',
  inauguracao: '2026-12-22',
  ...extra,
});

const completo: RegistroHorse = {
  conferidos: [...IDS_CONFERENCIA_PROPRIA],
  lojaReferenciaId: 'ref',
};
const TODOS_CHECKLIST = new Set(['separacao-equipamentos', 'id-sitef', 'ip']);

const entrada = (l: Loja, registro?: RegistroHorse, pronta = false): EntradaLinhaPainel => ({
  loja: l,
  registro,
  checklistConcluidos: pronta ? TODOS_CHECKLIST : new Set(),
  temReferencia: pronta,
});

describe('quais lojas entram', () => {
  it('marcas do escopo (com variações) e fora do escopo', () => {
    expect(marcaDoPainel('Burger King')).toBe('Burger King');
    expect(marcaDoPainel('BK')).toBe('Burger King');
    expect(marcaDoPainel('subway')).toBe('Subway');
    expect(marcaDoPainel('Starbucks')).toBe('Starbucks');
    expect(marcaDoPainel('Outra')).toBeUndefined();
    expect(marcaDoPainel(undefined)).toBeUndefined();
  });

  it('implantação entra; ativa só com dado de HORSE; marca fora nunca entra', () => {
    expect(entraNoPainel(loja(), undefined)).toBe(true);
    expect(entraNoPainel(loja({ situacao: 'ativa' }), undefined)).toBe(false);
    expect(entraNoPainel(loja({ situacao: 'ativa' }), { conferidos: ['pos'] })).toBe(true);
    expect(
      entraNoPainel(loja({ situacao: 'ativa' }), { conferidos: [], lojaReferenciaId: 'x' }),
    ).toBe(true);
    expect(
      entraNoPainel(loja({ situacao: 'ativa' }), { conferidos: [], dataEnvio: '2026-12-01' }),
    ).toBe(true);
    expect(entraNoPainel(loja({ marca: 'Outra' }), completo)).toBe(false);
    expect(montarLinhaPainel(entrada(loja({ marca: 'Outra' })), regras, HOJE)).toBeNull();
  });
});

describe('linha do painel: prazo e selos', () => {
  it('D-9: vencido, vence em breve e no prazo', () => {
    const vencido = montarLinhaPainel(entrada(loja()), regras, HOJE);
    expect(vencido).toMatchObject({ prazo: '2026-12-09', estadoPrazo: 'vencido', atrasada: true });
    const breve = montarLinhaPainel(entrada(loja({ inauguracao: '2026-12-24' })), regras, HOJE);
    expect(breve).toMatchObject({
      prazo: '2026-12-11',
      estadoPrazo: 'vence_em_breve',
      atrasada: false,
    });
    const ok = montarLinhaPainel(entrada(loja({ inauguracao: '2026-12-29' })), regras, HOJE);
    expect(ok).toMatchObject({ prazo: '2026-12-15', estadoPrazo: 'no_prazo', atrasada: false });
  });

  it('pronta com prazo vencido também é atrasada e continua contada como pronta', () => {
    const l = montarLinhaPainel(entrada(loja(), completo, true), regras, HOJE);
    expect(l).toMatchObject({ situacao: 'pronta', atrasada: true });
  });

  it('enviada: data sem selo e nunca atrasada', () => {
    const l = montarLinhaPainel(
      entrada(loja(), { ...completo, dataEnvio: '2026-12-01' }, true),
      regras,
      HOJE,
    );
    expect(l).toMatchObject({
      situacao: 'enviada',
      prazo: '2026-12-09',
      estadoPrazo: 'enviada',
      atrasada: false,
    });
  });

  it('sem inauguração: sem prazo e fora de Atrasadas', () => {
    const l = montarLinhaPainel(entrada(loja({ inauguracao: undefined })), regras, HOJE);
    expect(l).toMatchObject({ prazo: null, estadoPrazo: 'sem_inauguracao', atrasada: false });
  });

  it('Starbucks: Netlogic, sem prazo, itens por definir, nunca atrasada', () => {
    const l = montarLinhaPainel(
      entrada(loja({ marca: 'Starbucks', inauguracao: '2026-12-01' })),
      regras,
      HOJE,
    );
    expect(l).toMatchObject({
      destino: 'netlogic',
      prazo: null,
      estadoPrazo: 'sem_prazo',
      faltam: null,
      situacao: 'aguardando',
      atrasada: false,
    });
    expect(textoItensQueFaltam(l as LinhaPainelHorse)).toBe('Por definir');
  });

  it('textos de itens que faltam', () => {
    const aguardando = montarLinhaPainel(entrada(loja()), regras, HOJE);
    expect(textoItensQueFaltam(aguardando as LinhaPainelHorse)).toBe('Faltam 22 itens');
    expect(textoItensQueFaltam({ faltam: 1, situacao: 'aguardando' })).toBe('Falta 1 item');
    expect(textoItensQueFaltam({ faltam: 0, situacao: 'pronta' })).toBe('Nenhum');
    expect(textoItensQueFaltam({ faltam: 3, situacao: 'enviada' })).toBe('Nenhum');
  });
});

describe('contagens, ordem e filtros', () => {
  const linhas = montarLinhasPainel(
    [
      { ...entrada(loja({ id: 'a', nome: 'Zeta', numero: '0421' })) },
      {
        ...entrada(
          loja({
            id: 'b',
            nome: 'Beta',
            marca: 'Subway',
            numero: '0184',
            inauguracao: '2026-12-24',
          }),
          completo,
          true,
        ),
      },
      {
        ...entrada(
          loja({ id: 'c', nome: 'Gama', numero: '0297' }),
          { ...completo, dataEnvio: '2026-12-01' },
          true,
        ),
      },
      { ...entrada(loja({ id: 'd', nome: 'Delta', numero: '0148', inauguracao: undefined })) },
      { ...entrada(loja({ id: 'e', nome: 'Eta', marca: 'Starbucks', numero: '0248' })) },
    ],
    regras,
    HOJE,
  );

  it('KPIs sobre o painel inteiro; atrasada continua na própria situação', () => {
    expect(contarPainelHorse(linhas)).toEqual({
      aguardando: 3,
      pronta: 1,
      enviada: 1,
      atrasadas: 1,
    });
    expect(contarPainelHorse([])).toEqual({ aguardando: 0, pronta: 0, enviada: 0, atrasadas: 0 });
  });

  it('ordem: com prazo, enviadas, sem inauguração, Starbucks', () => {
    expect(linhas.map((l) => l.id)).toEqual(['a', 'b', 'c', 'd', 'e']);
  });

  it('filtros combinam: busca por número (zeros) ou nome, marca, situação e Atrasadas', () => {
    const f = (p: Partial<typeof FILTRO_PAINEL_VAZIO>) =>
      filtrarLinhasPainel(linhas, { ...FILTRO_PAINEL_VAZIO, ...p }).map((l) => l.id);
    expect(f({})).toHaveLength(5);
    expect(f({ termo: '0184' })).toEqual(['b']);
    expect(f({ termo: ' ZETA ' })).toEqual(['a']);
    expect(f({ marca: 'Subway' })).toEqual(['b']);
    expect(f({ situacao: 'aguardando' })).toEqual(['a', 'd', 'e']);
    expect(f({ atrasadas: true })).toEqual(['a']);
    expect(f({ atrasadas: true, situacao: 'pronta' })).toEqual([]);
    expect(f({ termo: 'inexistente' })).toEqual([]);
  });
});
