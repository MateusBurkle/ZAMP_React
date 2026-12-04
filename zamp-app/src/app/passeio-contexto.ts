import { createContext, useContext } from 'react';

/** Permite que qualquer tela abra o passeio rápido, hospedado no LayoutPrincipal. */
export interface PasseioContexto {
  abrirPasseio: () => void;
}

export const PasseioContext = createContext<PasseioContexto>({ abrirPasseio: () => {} });

export function usePasseio(): PasseioContexto {
  return useContext(PasseioContext);
}
