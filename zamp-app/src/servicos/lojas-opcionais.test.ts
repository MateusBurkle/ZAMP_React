import { beforeEach, describe, expect, it } from 'vitest';
import { CHAVE_HORSE } from './horse-servico.ts';
import {
  ErroValidacaoLoja,
  LIMITES_LOJA,
  atualizarCamposOpcionais,
  excluirLoja,
  formatarCnpj,
  obterLoja,
  validarLoja,
} from './lojas-servico.ts';
import { definirConferencia, definirLojaReferencia, obterRegistroHorse } from './horse-servico.ts';

const LOJA = 'loja-001';

beforeEach(() => {
  window.localStorage.clear();
});

describe('campos opcionais da HORSE na loja', () => {
  it('a loja nasce sem os campos opcionais e eles não são obrigatórios', async () => {
    const loja = await obterLoja(LOJA);
    expect(loja).toBeDefined();
    expect(loja?.razao_social).toBeUndefined();
    const { id, ...dados } = loja as NonNullable<typeof loja>;
    void id;
    expect(validarLoja(dados)).toEqual({});
  });

  it('grava, apara e formata o CNPJ de 14 números; mantém os demais dados', async () => {
    const antes = await obterLoja(LOJA);
    const nova = await atualizarCamposOpcionais(LOJA, {
      razao_social: '  Exemplo Alimentos Ltda  ',
      nome_fantasia: 'Exemplo',
      cnpj: '11222333000181',
      inscricao_estadual: '123456789',
      divisao: '0421',
    });
    expect(nova).toMatchObject({
      razao_social: 'Exemplo Alimentos Ltda',
      nome_fantasia: 'Exemplo',
      cnpj: '11.222.333/0001-81',
      inscricao_estadual: '123456789',
      divisao: '0421',
      nome: antes?.nome,
      uf: antes?.uf,
      situacao: antes?.situacao,
    });
    expect(await obterLoja(LOJA)).toEqual(nova);
  });

  it('campo vazio remove o valor gravado', async () => {
    await atualizarCamposOpcionais(LOJA, { razao_social: 'Exemplo Ltda', divisao: '1' });
    const nova = await atualizarCamposOpcionais(LOJA, { razao_social: '   ', divisao: '1' });
    expect(nova.razao_social).toBeUndefined();
    expect(nova.divisao).toBe('1');
  });

  it('CNPJ só aceita 14 números quando preenchido', async () => {
    for (const ruim of ['123', '1122233300018', '112223330001811', 'abc']) {
      const erro = await atualizarCamposOpcionais(LOJA, { cnpj: ruim }).catch((e: unknown) => e);
      expect(erro).toBeInstanceOf(ErroValidacaoLoja);
      expect((erro as ErroValidacaoLoja).campos.cnpj).toBe('Use um CNPJ com 14 números.');
    }
    await expect(
      atualizarCamposOpcionais(LOJA, { cnpj: '11.222.333/0001-81' }),
    ).resolves.toMatchObject({ cnpj: '11.222.333/0001-81' });
    await expect(atualizarCamposOpcionais(LOJA, {})).resolves.toBeDefined();
  });

  it('limites de tamanho', async () => {
    const erro = await atualizarCamposOpcionais(LOJA, {
      razao_social: 'x'.repeat(LIMITES_LOJA.razao_social + 1),
      nome_fantasia: 'x'.repeat(LIMITES_LOJA.nome_fantasia + 1),
      inscricao_estadual: 'x'.repeat(LIMITES_LOJA.inscricao_estadual + 1),
      divisao: 'x'.repeat(LIMITES_LOJA.divisao + 1),
    }).catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(ErroValidacaoLoja);
    expect(Object.keys((erro as ErroValidacaoLoja).campos).sort()).toEqual([
      'divisao',
      'inscricao_estadual',
      'nome_fantasia',
      'razao_social',
    ]);
    expect((erro as ErroValidacaoLoja).campos.divisao).toBe('Use no máximo 20 caracteres.');
  });

  it('loja inexistente rejeita', async () => {
    await expect(atualizarCamposOpcionais('nao-existe', {})).rejects.toThrow('não encontrada');
  });

  it('formatarCnpj aceita pontuação e rejeita outros tamanhos', () => {
    expect(formatarCnpj('11.222.333/0001-81')).toBe('11.222.333/0001-81');
    expect(formatarCnpj('1122')).toBeNull();
  });

  it('excluir a loja apaga a HORSE dela e as referências a ela', async () => {
    await definirConferencia(LOJA, 'pos', true);
    await definirLojaReferencia('loja-002', LOJA);
    await excluirLoja(LOJA);
    expect(await obterRegistroHorse(LOJA)).toEqual({ conferidos: [] });
    expect((await obterRegistroHorse('loja-002')).lojaReferenciaId).toBeUndefined();
    expect(window.localStorage.getItem(CHAVE_HORSE)).not.toContain(LOJA);
  });
});
