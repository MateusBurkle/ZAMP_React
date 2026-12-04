/**
 * Tipos do Guia de uso (tela /ajuda).
 * Estrutura do protótipo (const GUIA): id, t, ic, r, p[], d[], ir.
 */

import type { NomeIcone } from '../componentes/Icone.tsx';

/** Trecho de texto; `negrito` marca o destaque (substitui o <b> do protótipo). */
export interface TrechoTexto {
  texto: string;
  negrito: boolean;
}

/** Um parágrafo ou item: lista de trechos, sem HTML. */
export type TextoGuia = TrechoTexto[];

/** Botão "Ir para …" no fim da seção (rota real do React). */
export interface DestinoGuia {
  rota: string;
  rotulo: string;
}

/** Seção como está em src/dados/guia_uso.json (negrito marcado com **…**). */
export interface SecaoGuiaBruta {
  id: string;
  titulo: string;
  icone: NomeIcone;
  resumo: string;
  passos: string[];
  dicas: string[];
  destino: DestinoGuia | null;
}

/** Seção pronta para a tela. */
export interface SecaoGuia {
  id: string;
  titulo: string;
  icone: NomeIcone;
  resumo: string;
  passos: TextoGuia[];
  dicas: TextoGuia[];
  destino: DestinoGuia | null;
}
