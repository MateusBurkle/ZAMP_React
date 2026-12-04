/**
 * Tipos do passeio rápido (tutorial). Estrutura do protótipo (const TUT_PASSOS):
 * aba, t, x[]. Aqui a aba vira a rota real do React.
 */

import type { TextoGuia } from './guia.ts';

/** Passo como está em src/dados/passeio_rapido.json (negrito marcado com **…**). */
export interface PassoPasseioBruto {
  rota: string;
  titulo: string;
  paragrafos: string[];
}

/** Passo pronto para a tela: parágrafos em trechos, sem HTML. */
export interface PassoPasseio {
  rota: string;
  titulo: string;
  paragrafos: TextoGuia[];
}
