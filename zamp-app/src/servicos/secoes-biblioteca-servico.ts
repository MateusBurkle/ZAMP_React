/**
 * Contadores da barra "Seções da Biblioteca" (rdSub no protótipo).
 * Procedimentos = catálogo + time (G.length + GX.length), Sistemas = at.length,
 * Gravações = X.length e Dados = L.length.
 */

import { contarDadosCampos } from './dados-campos-servico.ts';
import { listarGravacoes } from './gravacoes-servico.ts';
import { obterProcedimentosDaBiblioteca } from './procedimentos-servico.ts';
import { listarSistemas } from './sistemas-servico.ts';

export interface ContadoresSecoesBiblioteca {
  procedimentos: number;
  sistemas: number;
  gravacoes: number;
  dados: number;
}

export async function contarSecoesBiblioteca(): Promise<ContadoresSecoesBiblioteca> {
  const [sistemas, gravacoes, dados] = await Promise.all([
    listarSistemas(),
    listarGravacoes(),
    contarDadosCampos(),
  ]);
  return {
    procedimentos: obterProcedimentosDaBiblioteca().length,
    sistemas: sistemas.length,
    gravacoes: gravacoes.length,
    dados,
  };
}
