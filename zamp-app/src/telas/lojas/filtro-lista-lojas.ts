/**
 * Regras de filtro e resumo da tela Lojas (sem React).
 * A busca olha o ID, o número da loja (texto, preservando zeros à esquerda), o nome e os números
 * dos chamados vinculados. Situação e Estado se combinam com a busca.
 */

import type { LojaDaLista } from '../../servicos/lojas-lista-servico.ts';
import { SITUACOES_LOJA, type SituacaoLoja } from '../../tipos/loja.ts';

export interface FiltroListaLojas {
  termo: string;
  /** '' = todas as situações */
  situacao: SituacaoLoja | '';
  /** Sigla da UF; '' = todos os estados */
  uf: string;
}

export const FILTRO_VAZIO: FiltroListaLojas = { termo: '', situacao: '', uf: '' };

/** Minúsculas e sem acentos, para a busca não depender de maiúsculas nem de acentuação. */
function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

function casaTermo(item: LojaDaLista, termo: string): boolean {
  const { loja, chamados } = item;
  // Comparação sempre como texto: "0124" não vira 124.
  return [loja.id, loja.numero ?? '', loja.nome, ...chamados].some((campo) =>
    normalizar(campo).includes(termo),
  );
}

export function filtrarListaLojas(
  itens: readonly LojaDaLista[],
  filtro: FiltroListaLojas,
): LojaDaLista[] {
  const termo = normalizar(filtro.termo.trim());
  return itens.filter((item) => {
    if (filtro.situacao && item.loja.situacao !== filtro.situacao) return false;
    if (filtro.uf && item.loja.uf !== filtro.uf) return false;
    return !termo || casaTermo(item, termo);
  });
}

export function temFiltroAtivo(filtro: FiltroListaLojas): boolean {
  return Boolean(filtro.termo.trim() || filtro.situacao || filtro.uf);
}

/** Contadores dos KPIs: sempre sobre o cadastro inteiro, não sobre a lista filtrada. */
export function contarPorSituacao(
  itens: readonly LojaDaLista[],
): Record<SituacaoLoja | 'todas', number> {
  const contagem: Record<SituacaoLoja | 'todas', number> = {
    todas: itens.length,
    ativa: 0,
    implantacao: 0,
    pausada: 0,
    encerrada: 0,
  };
  for (const { loja } of itens) contagem[loja.situacao] += 1;
  return contagem;
}

export function rotuloSituacao(situacao: string): string {
  return SITUACOES_LOJA.find(([valor]) => valor === situacao)?.[1] ?? situacao;
}

/** Siglas presentes no cadastro, em ordem alfabética. */
export function ufsDoCadastro(itens: readonly LojaDaLista[]): string[] {
  return [...new Set(itens.map(({ loja }) => loja.uf))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

/** Percentual (0 a 100) do checklist; sem itens aplicáveis, 0. */
export function percentualChecklist(concluidos: number, total: number): number {
  return total > 0 ? Math.round((concluidos / total) * 100) : 0;
}
