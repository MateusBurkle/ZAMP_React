/**
 * Serviço de sistemas (leitura apenas, sem armazenamento local)
 *
 * Carrega a lista de sistemas do arquivo src/dados/sistemas.json.
 * Cada sistema traz informações sobre: id, nome, host, propósito, selo (validação) e notas.
 */

import type { Sistema } from '../tipos/loja.ts';
import sistemasData from '../dados/sistemas.json';

/**
 * Lista todos os sistemas disponíveis.
 * @returns Promise<Sistema[]> Array de sistemas
 */
export async function listarSistemas(): Promise<Sistema[]> {
  // Simulando uma chamada assíncrona (futura integração com backend)
  return Promise.resolve(sistemasData as Sistema[]);
}

/**
 * Busca um sistema pelo ID.
 * @param id ID do sistema
 * @returns Promise<Sistema | undefined> Sistema encontrado ou undefined
 */
export async function obterSistema(id: string): Promise<Sistema | undefined> {
  const sistemas = await listarSistemas();
  return sistemas.find((s) => s.id === id);
}

/**
 * Filtra sistemas por nome (busca case-insensitive e sem acentos).
 * @param termo Termo de busca
 * @returns Promise<Sistema[]> Sistemas que contêm o termo
 */
export async function buscarSistemasPorNome(termo: string): Promise<Sistema[]> {
  const sistemas = await listarSistemas();
  const normalizar = (s: string) =>
    s
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase();
  const termoNorm = normalizar(termo);

  return sistemas.filter(
    (s) =>
      normalizar(s.name).includes(termoNorm) ||
      normalizar(s.purpose).includes(termoNorm)
  );
}
