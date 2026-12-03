/**
 * Serviço de acesso às lojas, implantações e pendências (somente leitura)
 * Fonte: dados/lojas.json e dados/implantacao_pendencias.json (dados fictícios)
 * Fase 2: dados locais. Fase 3+: integração com back-end (tabelas `lojas`
 * e `implantacao_pendencias`).
 */

import type { Loja, PendenciaImplantacao, SituacaoLoja } from '../tipos/loja.ts';
import lojasData from '../dados/lojas.json';
import pendenciasData from '../dados/implantacao_pendencias.json';

// O JSON é inferido com `string` nos campos de união; os valores são
// conferidos contra os tipos em lojas-servico.test.ts.
const lojas = lojasData as Loja[];
const pendencias = pendenciasData as PendenciaImplantacao[];

export function obterTodasAsLojas(): Loja[] {
  return lojas;
}

export function obterLojasPorUf(uf: string): Loja[] {
  const sigla = uf.trim().toUpperCase();
  return lojas.filter((l) => l.uf === sigla);
}

/** Conta lojas por UF (somente UFs com ao menos uma loja). */
export function contarLojasPorUf(situacao?: SituacaoLoja): Record<string, number> {
  const contagem: Record<string, number> = {};
  for (const loja of lojas) {
    if (situacao && loja.situacao !== situacao) {
      continue;
    }
    contagem[loja.uf] = (contagem[loja.uf] ?? 0) + 1;
  }
  return contagem;
}

/** Lojas em implantação: as que têm `etapa` preenchida (como no protótipo). */
export function obterLojasEmImplantacao(): Loja[] {
  return lojas.filter((l) => Boolean(l.etapa));
}

export function obterPendenciasDaLoja(lojaId: string): PendenciaImplantacao[] {
  return pendencias.filter((p) => p.loja_id === lojaId);
}
