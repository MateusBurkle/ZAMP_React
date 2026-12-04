/**
 * Serviço de acesso às capturas de gravação
 * Fonte: dados/capturas.json
 * Fase 1-2: dados locais. Fase 3+: integração com backend.
 */

import type { Captura } from '../tipos/captura.ts';
import capturasData from '../dados/capturas.json';

let cache: Captura[] | null = null;

export function obterTodasAsCapturas(): Captura[] {
  if (cache) {
    return cache;
  }
  cache = capturasData;
  return cache;
}

export function obterCapturaPorId(id: string): Captura | undefined {
  return obterTodasAsCapturas().find((c) => c.id === id);
}

export function obterCapturasDoSistema(system: string): Captura[] {
  return obterTodasAsCapturas().filter((c) => c.system === system);
}
