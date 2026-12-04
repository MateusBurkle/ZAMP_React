/**
 * Ao concluir ou reabrir, a linha pode mudar de grupo (e ser recriada pelo React). Este gancho
 * devolve o foco ao botão de concluir do mesmo cartão depois que a lista foi redesenhada.
 */

import { useEffect, useRef } from 'react';
import type { Demanda } from '../../tipos/demanda.ts';

export function useFocoAposAlternar(
  cartoes: readonly Demanda[],
  onAlternar: (cartao: Demanda) => Promise<boolean>,
): (cartao: Demanda) => void {
  const pendente = useRef<string | null>(null);

  useEffect(() => {
    if (!pendente.current) return;
    const id = pendente.current;
    pendente.current = null;
    document.querySelector<HTMLElement>(`[data-ck-id="${id}"]`)?.focus();
  }, [cartoes]);

  return (cartao) => {
    void onAlternar(cartao).then((ok) => {
      // Em falha nada foi redesenhado: o foco não saiu do botão.
      if (ok) pendente.current = cartao.id;
    });
  };
}
