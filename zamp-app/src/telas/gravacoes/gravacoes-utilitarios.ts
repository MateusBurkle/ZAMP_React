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
