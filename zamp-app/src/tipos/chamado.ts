/**
 * Chamado de uma loja (ficha da loja, item 5.1).
 * O número vem de outro sistema e é digitado pelo usuário. Não há situação: só número,
 * item do checklist e data.
 */

export interface Chamado {
  id: string;
  loja_id: string;
  /** Número digitado (ex.: CH-0001), único dentro da loja */
  numero: string;
  /** Nome do item do checklist ao qual o chamado pertence */
  item: string;
  /** Data no formato AAAA-MM-DD */
  data: string;
}
