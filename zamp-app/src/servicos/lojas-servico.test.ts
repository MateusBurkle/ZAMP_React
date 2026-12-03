import { describe, expect, it } from 'vitest';
import {
  contarLojasPorUf,
  obterLojasEmImplantacao,
  obterLojasPorUf,
  obterPendenciasDaLoja,
  obterTodasAsLojas,
} from './lojas-servico.ts';
import {
  CATEGORIAS_PENDENCIA,
  ETAPAS_IMPLANTACAO,
  RISCOS_IMPLANTACAO,
  SITUACOES_IMPLANTACAO,
  SITUACOES_LOJA,
} from '../tipos/loja.ts';

const UFS = [
  'AC',
  'AL',
  'AM',
  'AP',
  'BA',
  'CE',
  'DF',
  'ES',
  'GO',
  'MA',
  'MG',
  'MS',
  'MT',
  'PA',
  'PB',
  'PE',
  'PI',
  'PR',
  'RJ',
  'RN',
  'RO',
  'RR',
  'RS',
  'SC',
  'SE',
  'SP',
  'TO',
];
const DATA = /^\d{4}-\d{2}-\d{2}$/;
const valores = (lista: ReadonlyArray<readonly [string, string]>) => lista.map(([v]) => v);

function todasAsPendencias() {
  return obterLojasEmImplantacao().flatMap((l) => obterPendenciasDaLoja(l.id));
}

describe('lojas-servico', () => {
  describe('obterTodasAsLojas', () => {
    it('retorna as lojas com ids únicos e campos válidos', () => {
      const lojas = obterTodasAsLojas();
      expect(lojas.length).toBeGreaterThanOrEqual(20);
      expect(new Set(lojas.map((l) => l.id)).size).toBe(lojas.length);

      for (const l of lojas) {
        expect(UFS).toContain(l.uf);
        expect(l.nome).toBeTruthy();
        expect(l.cidade).toBeTruthy();
        expect(valores(SITUACOES_LOJA)).toContain(l.situacao);
        if (l.etapa !== undefined) expect(valores(ETAPAS_IMPLANTACAO)).toContain(l.etapa);
        if (l.risco !== undefined) expect(valores(RISCOS_IMPLANTACAO)).toContain(l.risco);
        if (l.situacao_impl !== undefined) {
          expect(valores(SITUACOES_IMPLANTACAO)).toContain(l.situacao_impl);
        }
        if (l.inauguracao !== undefined) expect(l.inauguracao).toMatch(DATA);
      }
    });

    it('cobre todas as situações de loja', () => {
      const situacoes = new Set(obterTodasAsLojas().map((l) => l.situacao));
      expect([...situacoes].sort()).toEqual(valores(SITUACOES_LOJA).sort());
    });
  });

  describe('obterLojasPorUf', () => {
    it('retorna somente lojas da UF pedida', () => {
      const sp = obterLojasPorUf('SP');
      expect(sp.length).toBeGreaterThan(0);
      expect(sp.every((l) => l.uf === 'SP')).toBe(true);
    });

    it('aceita sigla em minúsculas', () => {
      expect(obterLojasPorUf('rj')).toEqual(obterLojasPorUf('RJ'));
    });

    it('retorna lista vazia para UF sem lojas', () => {
      expect(obterLojasPorUf('AC')).toEqual([]);
    });
  });

  describe('contarLojasPorUf', () => {
    it('soma o total de lojas e bate com obterLojasPorUf', () => {
      const contagem = contarLojasPorUf();
      const total = Object.values(contagem).reduce((a, b) => a + b, 0);
      expect(total).toBe(obterTodasAsLojas().length);
      for (const [uf, n] of Object.entries(contagem)) {
        expect(obterLojasPorUf(uf)).toHaveLength(n);
      }
    });

    it('cobre as faixas da legenda do mapa (1, 2-3, 4-9, 10+)', () => {
      const n = Object.values(contarLojasPorUf());
      expect(n.some((x) => x === 1)).toBe(true);
      expect(n.some((x) => x >= 2 && x <= 3)).toBe(true);
      expect(n.some((x) => x >= 4 && x <= 9)).toBe(true);
      expect(n.some((x) => x >= 10)).toBe(true);
    });

    it('filtra pela situação informada', () => {
      const contagem = contarLojasPorUf('implantacao');
      const total = Object.values(contagem).reduce((a, b) => a + b, 0);
      expect(total).toBe(obterTodasAsLojas().filter((l) => l.situacao === 'implantacao').length);
      expect(contarLojasPorUf('encerrada').AC).toBeUndefined();
    });
  });

  describe('obterLojasEmImplantacao', () => {
    it('retorna somente lojas com etapa preenchida', () => {
      const imp = obterLojasEmImplantacao();
      expect(imp.length).toBeGreaterThanOrEqual(8);
      expect(imp.every((l) => Boolean(l.etapa))).toBe(true);
      expect(imp).toHaveLength(obterTodasAsLojas().filter((l) => l.etapa).length);
    });

    it('cobre todas as etapas, riscos e situações de implantação', () => {
      const imp = obterLojasEmImplantacao();
      expect(new Set(imp.map((l) => l.etapa)).size).toBe(ETAPAS_IMPLANTACAO.length);
      expect(new Set(imp.map((l) => l.risco)).size).toBe(RISCOS_IMPLANTACAO.length);
      expect(new Set(imp.map((l) => l.situacao_impl)).size).toBe(SITUACOES_IMPLANTACAO.length);
      expect(imp.some((l) => l.escalada)).toBe(true);
    });

    it('tem inaugurações passadas e futuras em 2026-2027', () => {
      const datas = obterLojasEmImplantacao()
        .map((l) => l.inauguracao)
        .filter((d): d is string => Boolean(d));
      expect(datas.every((d) => d.startsWith('2026') || d.startsWith('2027'))).toBe(true);
      expect(datas.some((d) => d < '2026-12-01')).toBe(true);
      expect(datas.some((d) => d > '2026-12-31')).toBe(true);
    });
  });

  describe('obterPendenciasDaLoja', () => {
    it('retorna somente pendências da loja pedida', () => {
      const pend = obterPendenciasDaLoja('loja-012');
      expect(pend.length).toBeGreaterThan(0);
      expect(pend.every((p) => p.loja_id === 'loja-012')).toBe(true);
    });

    it('retorna lista vazia para loja sem pendências', () => {
      expect(obterPendenciasDaLoja('loja-001')).toEqual([]);
      expect(obterPendenciasDaLoja('inexistente')).toEqual([]);
    });

    it('tem pendências válidas cobrindo categorias, críticas, concluídas e vencidas', () => {
      const pend = todasAsPendencias();
      expect(pend.length).toBeGreaterThanOrEqual(12);
      expect(new Set(pend.map((p) => p.id)).size).toBe(pend.length);
      for (const p of pend) {
        expect(valores(CATEGORIAS_PENDENCIA)).toContain(p.categoria);
        expect(p.titulo).toBeTruthy();
        if (p.prazo) expect(p.prazo).toMatch(DATA);
      }
      expect(new Set(pend.map((p) => p.categoria)).size).toBe(CATEGORIAS_PENDENCIA.length);
      expect(pend.some((p) => p.critica)).toBe(true);
      expect(pend.some((p) => p.concluida)).toBe(true);
      // vencida = não concluída com prazo anterior à data de referência
      expect(pend.some((p) => !p.concluida && p.prazo && p.prazo < '2026-12-01')).toBe(true);
    });
  });

  describe('rótulos', () => {
    it('exporta rótulos em português como no protótipo', () => {
      expect(new Map(SITUACOES_LOJA).get('implantacao')).toBe('Em implantação');
      expect(new Map(ETAPAS_IMPLANTACAO).get('pre_inauguracao')).toBe('Pré-inauguração');
      expect(new Map(SITUACOES_IMPLANTACAO).get('analise')).toBe('Em análise');
      expect(new Map(CATEGORIAS_PENDENCIA).get('licencas')).toBe('Licenças');
      expect(new Map(RISCOS_IMPLANTACAO).get('medio')).toBe('Médio');
    });
  });
});
