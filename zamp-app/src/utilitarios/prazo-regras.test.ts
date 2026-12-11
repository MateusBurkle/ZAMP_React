import { describe, expect, it } from 'vitest';
import {
  calcularPrazo,
  CHAVE_EDEPLOY,
  PRAZO_PADRAO_HORSE_DIAS,
  chaveFornecedor,
  contarRecalculo,
  cronogramaDesatualizado,
  ehDiaUtil,
  ehFeriadoNacional,
  feriadosNacionais,
  pascoa,
  resolverRegra,
  situacaoDaPrevia,
  subtrairDiasUteis,
  textoRegra,
  validarDias,
  validoAte,
} from './prazo-regras.ts';

describe('feriados nacionais', () => {
  it('calcula a Páscoa', () => {
    expect(pascoa(2025)).toBe('2025-04-20');
    expect(pascoa(2026)).toBe('2026-04-05');
    expect(pascoa(2027)).toBe('2027-03-28');
  });

  it('inclui fixos e Sexta-feira Santa, sem Carnaval nem Corpus Christi', () => {
    const f = feriadosNacionais(2026);
    expect(f.get('2026-04-03')).toBe('Sexta-feira Santa');
    expect(f.has('2026-04-21')).toBe(true);
    expect(f.has('2026-12-25')).toBe(true);
    expect(f.has('2026-02-17')).toBe(false); // Carnaval
    expect(f.has('2026-06-04')).toBe(false); // Corpus Christi
    expect(f.size).toBe(10);
  });

  it('Consciência Negra só é nacional a partir de 2024', () => {
    expect(ehFeriadoNacional('2023-11-20')).toBe(false);
    expect(ehFeriadoNacional('2024-11-20')).toBe(true);
  });
});

describe('dias úteis', () => {
  it('fim de semana e feriado não são úteis', () => {
    expect(ehDiaUtil('2026-12-12')).toBe(false); // sábado
    expect(ehDiaUtil('2026-12-25')).toBe(false); // Natal (sexta)
    expect(ehDiaUtil('2026-12-24')).toBe(true);
  });

  it('subtrai dias úteis pulando fins de semana', () => {
    // 2026-12-14 é segunda: 1 dia útil antes = sexta 11; 5 = segunda 7
    expect(subtrairDiasUteis('2026-12-14', 1)).toBe('2026-12-11');
    expect(subtrairDiasUteis('2026-12-14', 5)).toBe('2026-12-07');
  });

  it('pula feriados e atravessa o ano', () => {
    // 2027-01-04 (segunda): 1 útil antes pula 01/01 (feriado) e o fim de semana -> 2026-12-31
    expect(subtrairDiasUteis('2027-01-04', 1)).toBe('2026-12-31');
    // Sexta-feira Santa 2026-04-03: segunda 06/04 menos 1 útil = quinta 02/04
    expect(subtrairDiasUteis('2026-04-06', 1)).toBe('2026-04-02');
  });

  it('zero dias devolve a própria data; entradas inválidas, null', () => {
    expect(subtrairDiasUteis('2026-12-12', 0)).toBe('2026-12-12');
    expect(subtrairDiasUteis('2026-02-31', 3)).toBeNull();
    expect(subtrairDiasUteis('2026-12-14', -1)).toBeNull();
    expect(subtrairDiasUteis('2026-12-14', 1.5)).toBeNull();
  });
});

describe('prazo calculado e situação', () => {
  it('sem inauguração ou sem regra, nada é calculado', () => {
    expect(calcularPrazo(undefined, 5)).toBeNull();
    expect(calcularPrazo('2026-12-14', undefined)).toBeNull();
    expect(calcularPrazo('2026-12-14', 5)).toBe('2026-12-07');
  });

  it('classifica vencido, vence hoje e no prazo', () => {
    expect(situacaoDaPrevia('2026-12-08', '2026-12-09')).toBe('vencido');
    expect(situacaoDaPrevia('2026-12-09', '2026-12-09')).toBe('vence_hoje');
    expect(situacaoDaPrevia('2026-12-10', '2026-12-09')).toBe('no_prazo');
  });

  it('formata o texto da regra', () => {
    expect(textoRegra(1)).toBe('1 dia útil antes da inauguração');
    expect(textoRegra(10)).toBe('10 dias úteis antes da inauguração');
    expect(chaveFornecedor('Fornecedor A')).toBe('fornecedor:Fornecedor A');
  });
});

describe('validação dos dias', () => {
  it('aceita inteiro a partir do mínimo', () => {
    expect(validarDias('0')).toEqual({ erro: '', valor: 0 });
    expect(validarDias(' 12 ')).toEqual({ erro: '', valor: 12 });
    expect(validarDias('1', 1).valor).toBe(1);
  });

  it('rejeita vazio, decimal, negativo, texto e abaixo do mínimo', () => {
    expect(validarDias('').erro).toBe('Informe o número de dias.');
    for (const t of ['1,5', '-1', 'abc', '2.0']) expect(validarDias(t).erro).not.toBe('');
    expect(validarDias('0', 1).erro).toBe('Informe um número inteiro, a partir de 1.');
  });
});

describe('validade do cronograma', () => {
  it('só fica desatualizado com validade definida e vencida', () => {
    expect(cronogramaDesatualizado('2026-12-01', undefined, '2027-06-01')).toBe(false);
    expect(cronogramaDesatualizado('2026-12-01', 7, '2026-12-08')).toBe(false);
    expect(cronogramaDesatualizado('2026-12-01', 7, '2026-12-09')).toBe(true);
    expect(validoAte('2026-12-01', 7)).toBe('2026-12-08');
  });
});

describe('contagem do recálculo', () => {
  it('atualiza os não ajustados e preserva os manuais', () => {
    expect(contarRecalculo(['a', 'b', 'c'], new Set(['b', 'z']))).toEqual({
      atualiza: 2,
      preserva: 1,
    });
    expect(contarRecalculo([], new Set())).toEqual({ atualiza: 0, preserva: 0 });
  });
});

describe('regra do prazo de envio da HORSE (e-deploy)', () => {
  const vazio = { globais: {}, porLoja: {} };

  it('sem regra gravada vale o padrão D-9; as demais chaves continuam indefinidas', () => {
    expect(PRAZO_PADRAO_HORSE_DIAS).toBe(9);
    expect(resolverRegra(vazio, CHAVE_EDEPLOY, 'l1')).toEqual({ dias: 9, origem: 'padrao' });
    expect(resolverRegra(vazio, 'ip', 'l1')).toEqual({ origem: 'indefinida' });
    expect(resolverRegra(vazio, 'validade-cronograma')).toEqual({ origem: 'indefinida' });
  });

  it('global gravado prevalece sobre o padrão e o ajuste da loja prevalece sobre o global', () => {
    const estado = { globais: { 'e-deploy': 5 }, porLoja: { l1: { 'e-deploy': 0 } } };
    expect(resolverRegra(estado, CHAVE_EDEPLOY)).toEqual({ dias: 5, origem: 'padrao' });
    expect(resolverRegra(estado, CHAVE_EDEPLOY, 'l1')).toEqual({ dias: 0, origem: 'loja' });
    expect(resolverRegra(estado, CHAVE_EDEPLOY, 'l2')).toEqual({ dias: 5, origem: 'padrao' });
  });
});
