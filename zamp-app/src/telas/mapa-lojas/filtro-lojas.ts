/**
 * Regras de filtro e resumo da tela Mapa de lojas (sem React).
 * Referência: ljVisiveis, sitNome e a barra de números de lojasView (referencia/telas/mapa.js).
 */

import { nomeDoEstado } from '../../componentes/mapa-brasil-contornos.ts';
import { SITUACOES_LOJA, type Loja, type SituacaoLoja } from '../../tipos/loja.ts';

export interface FiltroLojas {
  termo: string;
  /** '' = todas as situações */
  situacao: SituacaoLoja | '';
}

/** Lojas visíveis: situação igual (se escolhida) e termo em nome, cidade, código, nome do estado ou sigla. */
export function filtrarLojas(lojas: readonly Loja[], filtro: FiltroLojas): Loja[] {
  const termo = filtro.termo.trim().toLowerCase();
  return lojas.filter((l) => {
    if (filtro.situacao && l.situacao !== filtro.situacao) return false;
    if (!termo) return true;
    const texto = [l.nome, l.cidade, l.codigo ?? '', nomeDoEstado(l.uf), l.uf]
      .join(' ')
      .toLowerCase();
    return texto.includes(termo);
  });
}

export function ordenarPorNome(lojas: readonly Loja[]): Loja[] {
  return [...lojas].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}

export function nomeDaSituacao(situacao: string): string {
  return SITUACOES_LOJA.find(([valor]) => valor === situacao)?.[1] ?? situacao;
}

export function ehSituacaoLoja(valor: string): valor is SituacaoLoja {
  return SITUACOES_LOJA.some(([v]) => v === valor);
}

export interface ResumoLojas {
  total: number;
  estados: number;
  ativas: number;
  emImplantacao: number;
}

/** Números da barra de resumo, sempre sobre todas as lojas (como no protótipo). */
export function resumirLojas(lojas: readonly Loja[]): ResumoLojas {
  return {
    total: lojas.length,
    estados: new Set(lojas.map((l) => l.uf)).size,
    ativas: lojas.filter((l) => l.situacao === 'ativa').length,
    emImplantacao: lojas.filter((l) => l.situacao === 'implantacao').length,
  };
}

/** Siglas com ao menos uma loja, da maior para a menor contagem (empate pelo nome). */
export function rankingDeEstados(contagem: Readonly<Record<string, number>>): string[] {
  return Object.keys(contagem)
    .filter((uf) => (contagem[uf] ?? 0) > 0)
    .sort(
      (a, b) =>
        (contagem[b] ?? 0) - (contagem[a] ?? 0) ||
        nomeDoEstado(a).localeCompare(nomeDoEstado(b), 'pt-BR'),
    );
}
