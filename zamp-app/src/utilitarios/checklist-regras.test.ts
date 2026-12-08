import { describe, expect, it } from 'vitest';
import type { ItemChecklist, SituacaoChecklist } from '../tipos/ficha-loja.ts';
import {
  DIAS_VENCE_EM_BREVE,
  LIMITE_OBSERVACAO,
  MENSAGEM_OBSERVACAO_LONGA,
  MENSAGEM_PRAZO_INVALIDO,
  MODELO_CHECKLIST,
  calcularIndicadores,
  diasEntre,
  isoParaTexto,
  limitarObservacao,
  mascararData,
  statusDoPrazo,
  subtextoTotal,
  textoParaIso,
  validarObservacao,
  validarPrazoTexto,
} from './checklist-regras.ts';

const HOJE = '2026-12-08';

function item(situacao: SituacaoChecklist, prazo?: string, id = 'x'): ItemChecklist {
  return { id, titulo: id, situacao, ...(prazo ? { prazo } : {}) };
}

describe('MODELO_CHECKLIST', () => {
  it('tem os 9 itens do modelo único, com ids únicos', () => {
    expect(MODELO_CHECKLIST).toHaveLength(9);
    expect(new Set(MODELO_CHECKLIST.map((m) => m.id)).size).toBe(9);
    expect(MODELO_CHECKLIST.map((m) => m.titulo)).toEqual([
      'E-mail da loja',
      'Documento do ambiente',
      'IP',
      'ID SiTef',
      'Links',
      'Separação de equipamentos',
      'Celular',
      'Notebook',
      'Impressora (Simpress)',
    ]);
  });
});

describe('statusDoPrazo', () => {
  it('sem prazo', () => {
    expect(statusDoPrazo(item('pendente'), HOJE)).toBe('sem_prazo');
  });

  it('vencido: prazo anterior a hoje em item pendente ou solicitado', () => {
    expect(statusDoPrazo(item('pendente', '2026-12-07'), HOJE)).toBe('vencido');
    expect(statusDoPrazo(item('solicitado', '2026-12-04'), HOJE)).toBe('vencido');
  });

  it('o prazo de hoje ainda não está vencido: vence em breve', () => {
    expect(statusDoPrazo(item('pendente', HOJE), HOJE)).toBe('vence_em_breve');
  });

  it('vence em breve até o limite parametrizado e no prazo depois dele', () => {
    expect(DIAS_VENCE_EM_BREVE).toBe(2);
    expect(statusDoPrazo(item('solicitado', '2026-12-10'), HOJE)).toBe('vence_em_breve');
    expect(statusDoPrazo(item('solicitado', '2026-12-11'), HOJE)).toBe('no_prazo');
    expect(statusDoPrazo(item('solicitado', '2026-12-11'), HOJE, 3)).toBe('vence_em_breve');
  });

  it('concluído nunca fica vencido nem vence em breve', () => {
    expect(statusDoPrazo(item('concluido', '2026-12-02'), HOJE)).toBe('no_prazo');
    expect(statusDoPrazo(item('concluido', '2026-12-09'), HOJE)).toBe('no_prazo');
  });

  it('não necessário não se aplica, mesmo com prazo passado', () => {
    expect(statusDoPrazo(item('nao_necessario', '2026-01-01'), HOJE)).toBe('nao_se_aplica');
  });

  it('diasEntre conta dias inteiros, inclusive na virada de mês e ano', () => {
    expect(diasEntre('2026-12-08', '2026-12-10')).toBe(2);
    expect(diasEntre('2026-12-31', '2027-01-01')).toBe(1);
    expect(diasEntre('2026-12-08', '2026-12-07')).toBe(-1);
  });
});

describe('calcularIndicadores', () => {
  const invariante = (itens: ItemChecklist[]) => {
    const ind = calcularIndicadores(itens, HOJE);
    expect(ind.concluidos + ind.emAberto).toBe(ind.total);
    expect(ind.vencidos).toBeLessThanOrEqual(ind.emAberto);
    expect(ind.total + ind.naoNecessarios).toBe(itens.length);
    return ind;
  };

  it('exemplo do Figma: 9 itens, 1 não necessário', () => {
    const ind = invariante([
      item('concluido', '2026-12-02', 'a'),
      item('concluido', '2026-12-03', 'b'),
      item('solicitado', '2026-12-10', 'c'),
      item('solicitado', '2026-12-04', 'd'),
      item('pendente', '2026-12-18', 'e'),
      item('pendente', undefined, 'f'),
      item('concluido', '2026-12-05', 'g'),
      item('pendente', undefined, 'h'),
      item('nao_necessario', undefined, 'i'),
    ]);
    expect(ind).toEqual({
      total: 8,
      naoNecessarios: 1,
      concluidos: 3,
      emAberto: 5,
      vencidos: 1,
    });
  });

  it('sem itens: tudo zero, invariante mantida', () => {
    expect(invariante([])).toEqual({
      total: 0,
      naoNecessarios: 0,
      concluidos: 0,
      emAberto: 0,
      vencidos: 0,
    });
  });

  it('nenhum não necessário: total = 9', () => {
    const itens = MODELO_CHECKLIST.map((m) => item('pendente', undefined, m.id));
    const ind = invariante(itens);
    expect(ind.total).toBe(9);
    expect(ind.naoNecessarios).toBe(0);
  });

  it('vários não necessários saem de todas as contagens, inclusive de vencidos', () => {
    const ind = invariante([
      item('nao_necessario', '2026-01-01', 'a'),
      item('nao_necessario', '2026-01-01', 'b'),
      item('nao_necessario', undefined, 'c'),
      item('concluido', undefined, 'd'),
      item('pendente', '2026-12-01', 'e'),
    ]);
    expect(ind).toEqual({ total: 2, naoNecessarios: 3, concluidos: 1, emAberto: 1, vencidos: 1 });
  });

  it('todos não necessários: total 0 e nada em aberto', () => {
    const ind = invariante(MODELO_CHECKLIST.map((m) => item('nao_necessario', '2020-01-01', m.id)));
    expect(ind).toEqual({
      total: 0,
      naoNecessarios: 9,
      concluidos: 0,
      emAberto: 0,
      vencidos: 0,
    });
  });

  it('concluído com prazo passado não conta como vencido', () => {
    const ind = invariante([
      item('concluido', '2026-01-01', 'a'),
      item('pendente', undefined, 'b'),
    ]);
    expect(ind.vencidos).toBe(0);
  });

  it('invariante em todas as combinações de situação de 3 itens', () => {
    const situacoes: SituacaoChecklist[] = [
      'pendente',
      'solicitado',
      'concluido',
      'nao_necessario',
    ];
    for (const a of situacoes) {
      for (const b of situacoes) {
        for (const c of situacoes) {
          invariante([
            item(a, '2026-12-01', '1'),
            item(b, undefined, '2'),
            item(c, '2027-01-01', '3'),
          ]);
        }
      }
    }
  });
});

describe('subtextoTotal', () => {
  it('singular, plural e zero', () => {
    expect(subtextoTotal(0)).toBe('itens aplicáveis');
    expect(subtextoTotal(1)).toBe('itens aplicáveis · 1 não necessário');
    expect(subtextoTotal(2)).toBe('itens aplicáveis · 2 não necessários');
  });
});

describe('datas digitadas', () => {
  it('converte entre AAAA-MM-DD e DD/MM/AAAA', () => {
    expect(isoParaTexto('2026-12-18')).toBe('18/12/2026');
    expect(isoParaTexto(undefined)).toBe('');
    expect(textoParaIso('18/12/2026')).toBe('2026-12-18');
    expect(textoParaIso('')).toBe('');
    expect(textoParaIso('   ')).toBe('');
  });

  it('rejeita datas inexistentes e formatos errados', () => {
    for (const ruim of [
      '31/02/2026',
      '2026-12-18',
      '18/12/26',
      '32/01/2026',
      '00/01/2026',
      'abc',
    ]) {
      expect(textoParaIso(ruim)).toBeNull();
      expect(validarPrazoTexto(ruim)).toBe(MENSAGEM_PRAZO_INVALIDO);
    }
    expect(textoParaIso('29/02/2028')).toBe('2028-02-29');
    expect(textoParaIso('29/02/2027')).toBeNull();
  });

  it('prazo vazio é válido (opcional)', () => {
    expect(validarPrazoTexto('')).toBe('');
    expect(validarPrazoTexto('18/12/2026')).toBe('');
  });

  it('máscara insere as barras e ignora o que não é dígito', () => {
    expect(mascararData('1')).toBe('1');
    expect(mascararData('181')).toBe('18/1');
    expect(mascararData('18122026')).toBe('18/12/2026');
    expect(mascararData('18/12/20269999')).toBe('18/12/2026');
    expect(mascararData('ab1c8')).toBe('18');
  });
});

describe('observação (200 caracteres)', () => {
  it('aceita até o limite e rejeita acima', () => {
    expect(LIMITE_OBSERVACAO).toBe(200);
    expect(validarObservacao('a'.repeat(200))).toBe('');
    expect(validarObservacao('a'.repeat(201))).toBe(MENSAGEM_OBSERVACAO_LONGA);
  });

  it('limitarObservacao corta o excedente', () => {
    expect(limitarObservacao('b'.repeat(250))).toHaveLength(200);
    expect(limitarObservacao('curta')).toBe('curta');
  });
});
