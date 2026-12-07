/**
 * Indica se a janela está na faixa de celular (até 700px, como o Mapa de lojas).
 * Em ambientes sem matchMedia (testes) devolve false, ou seja, o layout de desktop.
 */

import { useSyncExternalStore } from 'react';

const CONSULTA = '(max-width: 700px)';

function assinar(aviso: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => {};
  const lista = window.matchMedia(CONSULTA);
  lista.addEventListener?.('change', aviso);
  return () => lista.removeEventListener?.('change', aviso);
}

function ler(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia(CONSULTA).matches;
}

export function useCelular(): boolean {
  return useSyncExternalStore(assinar, ler, () => false);
}

/** Rola até o elemento e leva o foco a ele, respeitando prefers-reduced-motion. */
export function irPara(el: HTMLElement | null, bloco: ScrollLogicalPosition = 'start'): void {
  if (!el) return;
  el.focus({ preventScroll: true });
  const reduzir =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView?.({ behavior: reduzir ? 'auto' : 'smooth', block: bloco });
}
