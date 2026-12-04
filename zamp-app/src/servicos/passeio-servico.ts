/**
 * Serviço do passeio rápido (tutorial).
 *
 * Passos: src/dados/passeio_rapido.json (textos do protótipo, negrito marcado com **…**).
 * "Já visto": mesma chave e valor do protótipo (po-tutorial-v1 = 1), gravada pelo
 * armazenamento-local. Hoje só é gravada; o protótipo a usava para abrir o passeio
 * sozinho no primeiro acesso, o que ainda não foi migrado.
 */

import passosData from '../dados/passeio_rapido.json';
import type { PassoPasseio, PassoPasseioBruto } from '../tipos/passeio.ts';
import { gravarJson, lerJson } from './armazenamento-local.ts';
import { paraTrechos } from './guia-servico.ts';

export const CHAVE_PASSEIO_VISTO = 'po-tutorial-v1';

/** Passos do passeio, na ordem. Dados estáticos: leitura síncrona. */
export function listarPassosPasseio(): PassoPasseio[] {
  return (passosData as PassoPasseioBruto[]).map((p) => ({
    rota: p.rota,
    titulo: p.titulo,
    paragrafos: p.paragrafos.map(paraTrechos),
  }));
}

export function passeioJaVisto(): boolean {
  return lerJson(CHAVE_PASSEIO_VISTO) === 1;
}

export function marcarPasseioVisto(): void {
  gravarJson(CHAVE_PASSEIO_VISTO, 1);
}
