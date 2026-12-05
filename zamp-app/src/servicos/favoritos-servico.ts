/**
 * Serviço de favoritos e recentes dos procedimentos.
 *
 * Regra do protótipo (js/app.js, linhas 172-180): a lista é por navegador (global, sem login).
 * - Favoritar põe o id no INÍCIO da lista; desfavoritar remove (`toggleFav`).
 * - Abrir o detalhe de um procedimento registra "recente": vai para o INÍCIO, sem duplicar,
 *   e a lista guarda no máximo 12 itens (`trackRecent`).
 * Nesta fase a gravação é no navegador, via armazenamento-local, em chaves versionadas.
 * Na fase de back-end só a implementação muda (ver docs/contrato_frontend_backend.md).
 */

import { gravarJson, lerJson } from './armazenamento-local.ts';

export const CHAVE_FAVORITOS = 'zamp.procedimentos.favoritos.v1';
export const CHAVE_RECENTES = 'zamp.procedimentos.recentes.v1';
export const LIMITE_RECENTES = 12;

export interface RegistroRecente {
  id: string;
  /** Instante do último acesso, em milissegundos (Date.now). */
  ts: number;
}

/** Lista os ids favoritos, do mais recente para o mais antigo. Dado inválido vira lista vazia. */
export function listarFavoritos(): string[] {
  const valor = lerJson(CHAVE_FAVORITOS);
  if (!Array.isArray(valor)) return [];
  const ids = valor.filter((x): x is string => typeof x === 'string' && x !== '');
  return [...new Set(ids)];
}

export function ehFavorito(id: string): boolean {
  return listarFavoritos().includes(id);
}

/** Liga ou desliga o favorito. Retorna a nova lista de favoritos. */
export function alternarFavorito(id: string): string[] {
  const atuais = listarFavoritos();
  const novos = atuais.includes(id) ? atuais.filter((x) => x !== id) : [id, ...atuais];
  gravarJson(CHAVE_FAVORITOS, novos);
  return novos;
}

/** Lista os recentes, do mais recente para o mais antigo (no máximo 12). */
export function listarRecentes(): RegistroRecente[] {
  const valor = lerJson(CHAVE_RECENTES);
  if (!Array.isArray(valor)) return [];
  const vistos = new Set<string>();
  const lista: RegistroRecente[] = [];
  for (const item of valor as unknown[]) {
    if (typeof item !== 'object' || item === null) continue;
    const { id, ts } = item as { id?: unknown; ts?: unknown };
    if (typeof id !== 'string' || id === '' || vistos.has(id)) continue;
    vistos.add(id);
    lista.push({ id, ts: typeof ts === 'number' && Number.isFinite(ts) ? ts : 0 });
  }
  return lista.slice(0, LIMITE_RECENTES);
}

/** Registra a abertura do procedimento: vai para o início, sem duplicar, limitado a 12. */
export function registrarRecente(id: string, agora: number = Date.now()): RegistroRecente[] {
  if (!id) return listarRecentes();
  const novos = [{ id, ts: agora }, ...listarRecentes().filter((r) => r.id !== id)].slice(
    0,
    LIMITE_RECENTES,
  );
  gravarJson(CHAVE_RECENTES, novos);
  return novos;
}
