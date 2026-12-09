/**
 * Indica se a janela é estreita demais para as três colunas dos alertas (até 1279px): nela o
 * painel de alertas abre em tela cheia. Sem matchMedia (testes) devolve false (três colunas).
 */

import { useSyncExternalStore } from 'react';

const CONSULTA = '(max-width: 1279px)';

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

export function useCompacto(): boolean {
  return useSyncExternalStore(assinar, ler, () => false);
}
