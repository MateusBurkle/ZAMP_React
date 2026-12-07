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
