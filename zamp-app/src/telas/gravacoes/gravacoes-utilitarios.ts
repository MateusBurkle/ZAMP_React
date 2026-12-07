/**
 * Utilitários da tela Gravações.
 */

/** Converte AAAA-MM-DD em DD/MM/AAAA (Fe do protótipo). */
export function formatarDataGravacao(data: string): string {
  return String(data ?? '')
    .split('-')
    .reverse()
    .join('/');
}

/**
 * Posição pedida na URL (?t=), em segundos (t0 de tabGravacoes4).
 * Texto ausente, inválido, infinito ou negativo vira 0.
 */
export function lerPosicao(t: string | null | undefined): number {
  const n = Number(t ?? 0);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** Capítulo atual: o último com início <= posição (cur de tabGravacoes4). */
export function capituloAtual<C extends { startSeconds: number }>(
  capitulos: readonly C[],
  posicao: number,
): C | undefined {
  return capitulos.filter((c) => c.startSeconds <= posicao).pop();
}

/** Filtros da lista de gravações, ligados aos indicadores do topo. */
export type FiltroGravacoes = '' | 'legenda' | 'capitulos' | 'procedimentos';

export const PARAM_FILTRO_GRAVACOES = 'filtro';

/** Lê o filtro da URL (?filtro=); valor desconhecido vira '' (sem filtro). */
export function lerFiltroGravacoes(valor: string | null | undefined): FiltroGravacoes {
  return valor === 'legenda' || valor === 'capitulos' || valor === 'procedimentos' ? valor : '';
}

/**
 * Indica se a gravação entra no filtro. `procedimentos` é a contagem de procedimentos
 * ligados a ela (contarProcedimentosDaGravacao).
 */
export function gravacaoCombinaComFiltro(
  g: { hasTranscript: boolean; chapters: readonly unknown[] },
  procedimentos: number,
  filtro: FiltroGravacoes,
): boolean {
  if (filtro === 'legenda') return g.hasTranscript;
  if (filtro === 'capitulos') return g.chapters.length > 0;
  if (filtro === 'procedimentos') return procedimentos > 0;
  return true;
}

/** Parâmetro de URL do filtro por sistema (?sistema=<id>), vindo do detalhe de Sistemas. */
export const PARAM_SISTEMA_GRAVACOES = 'sistema';
