import { describe, expect, it } from 'vitest';
import type { LojaDaLista } from '../../servicos/lojas-lista-servico.ts';
import type { Loja } from '../../tipos/loja.ts';
import {
  FILTRO_VAZIO,
  contarPorSituacao,
  filtrarListaLojas,
  percentualChecklist,
  temFiltroAtivo,
  ufsDoCadastro,
} from './filtro-lista-lojas.ts';

function item(
  loja: Partial<Loja> & Pick<Loja, 'id' | 'nome'>,
  chamados: string[] = [],
): LojaDaLista {
  return {
    loja: { uf: 'SP', cidade: 'Cidade Teste', situacao: 'ativa', ...loja },
    checklist: { gerado: false, concluidos: 0, total: 0 },
    chamados,
  };
}

const itens = [
  item({ id: 'loja-a', nome: 'Aurora Norte', numero: '0124', situacao: 'implantacao' }, [
    'CH-0001',
  ]),
  item({ id: '3f2b8c1e-aaaa-4bbb-8ccc-123456789abc', nome: 'Parque São João', uf: 'PR' }),
  item({ id: 'loja-c', nome: 'Vale', uf: 'PR', situacao: 'pausada' }),
  item({ id: 'loja-d', nome: 'Praça', uf: 'MG', situacao: 'encerrada' }),
];

describe('filtrarListaLojas', () => {
  it('sem filtro devolve todas', () => {
    expect(filtrarListaLojas(itens, FILTRO_VAZIO)).toHaveLength(4);
  });

  it('busca pelo ID, inclusive UUID inteiro ou parte dele', () => {
    expect(filtrarListaLojas(itens, { ...FILTRO_VAZIO, termo: 'loja-a' })).toHaveLength(1);
    const uuid = '3f2b8c1e-aaaa-4bbb-8ccc-123456789abc';
    expect(filtrarListaLojas(itens, { ...FILTRO_VAZIO, termo: uuid })[0]?.loja.nome).toBe(
      'Parque São João',
    );
  });

  it('busca pelo número preservando os zeros à esquerda', () => {
    expect(filtrarListaLojas(itens, { ...FILTRO_VAZIO, termo: '0124' })).toHaveLength(1);
    // "124" é parte do texto "0124", mas "00124" não existe.
    expect(filtrarListaLojas(itens, { ...FILTRO_VAZIO, termo: '00124' })).toHaveLength(0);
  });

  it('busca pelo nome, sem diferenciar maiúsculas nem acentos', () => {
    expect(filtrarListaLojas(itens, { ...FILTRO_VAZIO, termo: 'sao joao' })).toHaveLength(1);
    expect(filtrarListaLojas(itens, { ...FILTRO_VAZIO, termo: 'AURORA' })).toHaveLength(1);
  });

  it('busca pelo número do chamado vinculado', () => {
    expect(filtrarListaLojas(itens, { ...FILTRO_VAZIO, termo: 'ch-0001' })[0]?.loja.id).toBe(
      'loja-a',
    );
    expect(filtrarListaLojas(itens, { ...FILTRO_VAZIO, termo: 'CH-009999' })).toHaveLength(0);
  });

  it('combina busca, situação e estado', () => {
    expect(filtrarListaLojas(itens, { termo: '', situacao: 'pausada', uf: 'PR' })).toHaveLength(1);
    expect(filtrarListaLojas(itens, { termo: 'vale', situacao: 'ativa', uf: '' })).toHaveLength(0);
    expect(filtrarListaLojas(itens, { termo: '', situacao: '', uf: 'PR' })).toHaveLength(2);
  });
});

describe('resumos', () => {
  it('conta o cadastro inteiro por situação', () => {
    expect(contarPorSituacao(itens)).toEqual({
      todas: 4,
      ativa: 1,
      implantacao: 1,
      pausada: 1,
      encerrada: 1,
    });
  });

  it('lista as UFs presentes, em ordem', () => {
    expect(ufsDoCadastro(itens)).toEqual(['MG', 'PR', 'SP']);
  });

  it('temFiltroAtivo ignora termo só com espaços', () => {
    expect(temFiltroAtivo({ ...FILTRO_VAZIO, termo: '   ' })).toBe(false);
    expect(temFiltroAtivo({ ...FILTRO_VAZIO, uf: 'SP' })).toBe(true);
  });

  it('percentualChecklist trata total zero', () => {
    expect(percentualChecklist(0, 0)).toBe(0);
    expect(percentualChecklist(3, 9)).toBe(33);
    expect(percentualChecklist(8, 8)).toBe(100);
  });
});
