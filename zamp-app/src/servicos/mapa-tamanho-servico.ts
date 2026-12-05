/**
 * Serviço do tamanho do mapa de implantações.
 *
 * O usuário pode encolher o mapa (50% a 100% da largura da coluna dele). O valor fica
 * salvo no navegador, via armazenamento-local, em chave versionada. Valor ausente,
 * inválido ou fora dos limites volta ao padrão (100%).
 */

import { gravarJson, lerJson } from './armazenamento-local.ts';

export const CHAVE_MAPA_LARGURA = 'zamp.implantacoes.mapa-largura.v1';
export const MAPA_LARGURA_MIN = 50;
export const MAPA_LARGURA_MAX = 100;
export const MAPA_LARGURA_PADRAO = 100;

/** Valor válido: número finito entre o mínimo e o máximo. */
function valorValido(valor: unknown): valor is number {
  return (
    typeof valor === 'number' &&
    Number.isFinite(valor) &&
    valor >= MAPA_LARGURA_MIN &&
    valor <= MAPA_LARGURA_MAX
  );
}

/** Lê a largura salva (em %); retorna o padrão se não houver valor válido. */
export function lerLarguraMapa(): number {
  const valor = lerJson(CHAVE_MAPA_LARGURA);
  return valorValido(valor) ? valor : MAPA_LARGURA_PADRAO;
}

/** Limita ao intervalo permitido e arredonda; valor não numérico vira o padrão. */
export function limitarLarguraMapa(valor: number): number {
  if (!Number.isFinite(valor)) return MAPA_LARGURA_PADRAO;
  return Math.round(Math.min(MAPA_LARGURA_MAX, Math.max(MAPA_LARGURA_MIN, valor)));
}

/** Grava a largura (já limitada). Retorna a largura efetivamente gravada. */
export function gravarLarguraMapa(valor: number): number {
  const largura = limitarLarguraMapa(valor);
  gravarJson(CHAVE_MAPA_LARGURA, largura);
  return largura;
}
