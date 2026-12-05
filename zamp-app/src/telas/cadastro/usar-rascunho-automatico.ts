/**
 * Gravação automática do rascunho de "Novo procedimento".
 * Regra do protótipo (linha 261): grava 300 ms depois da última interação, só com o editor aberto.
 * - Rascunho vazio nunca é gravado (o serviço também recusa).
 * - Ao sair do editor (ou desmontar) com alteração pendente, grava na hora: não perde o último
 *   caractere.
 * - `cancelar()` descarta a gravação pendente (usado ao descartar o rascunho).
 * Passe `null` quando o editor não estiver aberto.
 */

import { useCallback, useEffect, useRef } from 'react';
import { guardarRascunho } from '../../servicos/rascunho-procedimento-servico.ts';
import { rascunhoEstaVazio } from './checklist-utilitarios.ts';
import type { Rascunho } from './rascunho-tipos.ts';

export const ATRASO_GRAVACAO_MS = 300;

export function useRascunhoAutomatico(
  rascunho: Rascunho | null,
  gravar: (r: Rascunho) => unknown = guardarRascunho,
): { cancelar: () => void } {
  const pendente = useRef<Rascunho | null>(null);
  const gravarRef = useRef(gravar);
  useEffect(() => {
    gravarRef.current = gravar;
  });

  const aberto = rascunho !== null;

  // Agenda a gravação a cada alteração; o timer anterior é limpo (debounce).
  useEffect(() => {
    if (!rascunho || rascunhoEstaVazio(rascunho)) {
      pendente.current = null;
      return;
    }
    pendente.current = rascunho;
    const timer = setTimeout(() => {
      if (pendente.current !== rascunho) return; // cancelado
      pendente.current = null;
      gravarRef.current(rascunho);
    }, ATRASO_GRAVACAO_MS);
    return () => clearTimeout(timer);
  }, [rascunho]);

  // Ao fechar o editor ou desmontar: grava o que ficou pendente.
  useEffect(() => {
    if (!aberto) return;
    return () => {
      const p = pendente.current;
      pendente.current = null;
      if (p) gravarRef.current(p);
    };
  }, [aberto]);

  const cancelar = useCallback(() => {
    pendente.current = null;
  }, []);

  return { cancelar };
}
