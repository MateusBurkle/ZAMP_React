/** Textos e classes compartilhados pelos blocos da tela Entrega da loja. */

import type { SituacaoEntrega } from '../../tipos/entrega.ts';

/** Variante de cor do selo (.ficha-status--*) de cada situação geral. */
export const CLASSE_SITUACAO_ENTREGA: Record<SituacaoEntrega, string> = {
  em_andamento: 'solicitado',
  pronta: 'pendente',
  validada: 'concluido',
};

export function textoEvidencias(n: number): string {
  if (n === 0) return 'nenhum link registrado';
  return n === 1 ? 'link registrado' : 'links registrados';
}
