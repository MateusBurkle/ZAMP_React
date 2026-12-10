import { describe, expect, it } from 'vitest';
import type { Loja } from '../tipos/loja.ts';
import {
  chaveDaLoja,
  classificarColuna,
  classificarSituacao,
  construirPrevia,
  converterData,
  mapearCabecalhos,
  mapearInaugurada,
  mapearProjeto,
  normalizarCabecalho,
  type CelulaBruta,
  type ColunaPermitida,
  type LinhaBruta,
} from './importacao-planilha.ts';

const HOJE = '2026-12-10';

function bruta(
  numeroLinha: number,
  celulas: Partial<Record<ColunaPermitida, CelulaBruta>>,
): LinhaBruta {
  return { numeroLinha, celulas };
}

const BASE: Partial<Record<ColunaPermitida, CelulaBruta>> = {
  loja: 'Loja Ficticia',
  cidade: 'Cidade Ficticia',
  uf: 'MG',
  numero: 7,
  marca: 'PLK',
};

function previa(linhas: LinhaBruta[], lojas: Loja[] = []) {
  return construirPrevia({ linhas, lojas, checklists: {}, chamados: {}, hoje: HOJE });
}

describe('cabeçalhos e lista branca', () => {
  it('normaliza cabeçalho (acentos, caixa, espaços)', () => {
    expect(normalizarCabecalho('  Separação   Equipamentos ')).toBe('SEPARACAO EQUIPAMENTOS');
    expect(normalizarCabecalho('BKN / PLKN / STARN')).toBe('BKN/PLKN/STARN');
  });

  it('classifica permitidas e ignoradas com categoria', () => {
    expect(classificarColuna('Inauguração')).toEqual({ tipo: 'permitida', coluna: 'inauguracao' });
    expect(classificarColuna('data de inauguração')).toEqual({
      tipo: 'permitida',
      coluna: 'inauguracao',
    });
    expect(classificarColuna('Data Chamado ID SITEF')).toEqual({
      tipo: 'permitida',
      coluna: 'data_chamado_sitef',
    });
    expect(classificarColuna('CEP')).toEqual({ tipo: 'permitida', coluna: 'cep' });
    expect(classificarColuna('Endereço')).toEqual({ tipo: 'permitida', coluna: 'endereco' });
    const cat = (n: string) => {
      const c = classificarColuna(n);
      return c.tipo === 'ignorada' ? c.categoria : c.tipo;
    };
    expect(cat('COORDENADOR OPS')).toBe('dados_pessoais');
    expect(cat('I.E')).toBe('fiscais');
    expect(cat('CNPJ')).toBe('fiscais');
    expect(cat('CENTRO DE CUSTO')).toBe('valores_financeiros');
    expect(cat('PEP')).toBe('valores_financeiros');
    expect(cat('VALOR TOTAL')).toBe('valores_financeiros');
    expect(cat('DVR')).toBe('credenciais');
    expect(cat('HORSE')).toBe('outros');
  });

  it('mapeia colunas: primeira ocorrência vale e informa obrigatórias ausentes', () => {
    const m = mapearCabecalhos(
      new Map([
        [0, 'LOJA'],
        [1, 'UF'],
        [2, 'UF'],
        [3, 'DVR'],
      ]),
    );
    expect([...m.posicoes.values()]).toEqual(['loja', 'uf']);
    expect(m.ignoradas.map((c) => c.nome)).toEqual(['UF', 'DVR']);
    expect(m.obrigatoriasAusentes).toEqual(['marca', 'numero', 'cidade']);
  });
});

describe('mapeamentos', () => {
  it('projeto', () => {
    expect(mapearProjeto('ABERTURAS')).toBe('abertura');
    expect(mapearProjeto('Reim')).toBe('reimagem');
    expect(mapearProjeto('REFM')).toBe('reforma');
    expect(mapearProjeto('Realocação')).toBe('realocacao');
    expect(mapearProjeto('DESM')).toBe('desmobilizacao');
    expect(mapearProjeto('desmobilização')).toBe('desmobilizacao');
    expect(mapearProjeto(null)).toBe('');
    expect(mapearProjeto('OUTRO')).toBeNull();
  });

  it('datas: Date, serial, DD/MM/AAAA e AAAA-MM-DD', () => {
    expect(converterData(new Date(Date.UTC(2027, 0, 31)))).toBe('2027-01-31');
    expect(converterData(46_000)).toBe('2025-12-09');
    expect(converterData('05/03/2027')).toBe('2027-03-05');
    expect(converterData('2027-03-05')).toBe('2027-03-05');
    expect(converterData('')).toBe('');
    expect(converterData('31/02/2027')).toBeNull();
    expect(converterData('amanhã')).toBeNull();
  });

  it('INAUGURADA?: marca = ativa; vazio = implantação', () => {
    expect(mapearInaugurada('✔')).toBe('ativa');
    expect(mapearInaugurada(null)).toBe('implantacao');
    expect(mapearInaugurada('SEM')).toBe('implantacao');
  });

  it('situação do checklist', () => {
    expect(classificarSituacao(null)).toBeNull();
    expect(classificarSituacao('PENDENTE')?.situacao).toBe('pendente');
    expect(classificarSituacao('Não necessário')?.situacao).toBe('nao_necessario');
    expect(classificarSituacao('N/A')?.situacao).toBe('nao_necessario');
    expect(classificarSituacao('CANCELADO')?.situacao).toBe('nao_necessario');
    expect(classificarSituacao('OK')?.situacao).toBe('concluido');
    expect(classificarSituacao('10.1.1.1')).toEqual({ situacao: 'concluido', chamados: [] });
    expect(classificarSituacao('aberto ritm001 e SC22')).toEqual({
      situacao: 'solicitado',
      chamados: ['RITM001', 'SC22'],
    });
  });

  it('chave = marca + número, sem diferenciar caixa', () => {
    expect(chaveDaLoja(' bkb ', '007')).toBe(chaveDaLoja('BKB', '007'));
    expect(chaveDaLoja('BKB', '7')).not.toBe(chaveDaLoja('BKB', '8'));
  });
});

describe('construirPrevia: validação', () => {
  it('motivos de erro das obrigatórias e inválidos', () => {
    const { linhas, totais } = previa([
      bruta(2, { ...BASE, numero: undefined }),
      bruta(3, { ...BASE, uf: 'ZZ' }),
      bruta(4, { ...BASE, uf: undefined }),
      bruta(5, { ...BASE, inauguracao: '32/13/2027' }),
      bruta(6, { ...BASE, cidade: undefined }),
      bruta(7, { ...BASE, marca: undefined }),
      bruta(8, { ...BASE, loja: undefined }),
      bruta(9, { ...BASE, projeto: 'XYZ' }),
    ]);
    expect(linhas.map((l) => l.motivo)).toEqual([
      'Número da loja ausente',
      'UF inválida',
      'UF inválida',
      'Data de inauguração inválida',
      'Cidade ausente',
      'Marca ausente',
      'Nome da loja ausente',
      'Projeto inválido',
    ]);
    expect(totais.erros).toBe(8);
  });

  it('aceita as 27 UFs, inclusive DF', () => {
    expect(previa([bruta(2, { ...BASE, uf: 'df' })]).linhas[0]?.status).toBe('nova');
  });

  it('linha vazia é ignorada, sem contar como erro', () => {
    const { linhas, totais } = previa([bruta(2, {}), bruta(3, { loja: '  ' })]);
    expect(linhas.map((l) => [l.status, l.motivo])).toEqual([
      ['ignorada', 'Linha vazia'],
      ['ignorada', 'Linha vazia'],
    ]);
    expect(totais).toMatchObject({ erros: 0, ignoradas: 2 });
  });

  it('chave repetida no arquivo: a primeira vale; erro anterior não conta como primeira', () => {
    const { linhas } = previa([
      bruta(2, { ...BASE, uf: 'ZZ' }),
      bruta(3, BASE),
      bruta(4, { ...BASE, loja: 'Outra', marca: 'plk', numero: '7' }),
      bruta(5, { ...BASE, numero: 8 }),
    ]);
    expect(linhas.map((l) => l.status)).toEqual(['erro', 'nova', 'ignorada', 'nova']);
    expect(linhas[2]?.motivo).toBe('Duplicada no arquivo');
  });
});

describe('construirPrevia: Nova x Atualizar e diferenças', () => {
  const existente: Loja = {
    id: 'loja-x',
    nome: 'Nome Atual',
    uf: 'MG',
    cidade: 'Cidade Ficticia',
    situacao: 'ativa',
    marca: 'PLK',
    numero: '7',
    montadora: 'MONTADORA A',
  };

  it('existente = Atualizar com estados por campo', () => {
    const { linhas } = previa(
      [
        bruta(2, {
          ...BASE,
          loja: 'Nome Novo',
          montadora: 'montadora a',
          inauguracao: '2027-01-02',
          projeto: 'REFORMA',
          inaugurada: '✔',
        }),
      ],
      [existente],
    );
    const l = linhas[0];
    expect(l?.status).toBe('atualizar');
    const d = Object.fromEntries(l?.diferencas.map((x) => [x.campo, x]) ?? []);
    expect(d.nome).toMatchObject({
      atual: 'Nome Atual',
      novo: 'Nome Novo',
      estado: 'sera_trocado',
    });
    expect(d.cidade?.estado).toBe('mantido');
    expect(d.montadora?.estado).toBe('mantido');
    expect(d.inauguracao).toMatchObject({
      atual: null,
      novo: '02/01/2027',
      estado: 'sera_preenchido',
    });
    expect(d.tipo_projeto?.estado).toBe('sera_preenchido');
    expect(d.situacao?.estado).toBe('mantido');
    expect(l?.temTroca).toBe(true);
  });

  it('INAUGURADA? vazio não propõe mudar a situação de loja existente', () => {
    const { linhas } = previa([bruta(2, BASE)], [{ ...existente, situacao: 'ativa' }]);
    expect(linhas[0]?.diferencas.some((d) => d.campo === 'situacao')).toBe(false);
  });
});
