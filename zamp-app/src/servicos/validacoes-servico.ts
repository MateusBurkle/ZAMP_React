/**
 * Serviço de acesso às validações de procedimentos
 * Fonte: dados/validacoes.json
 * Fase 1-2: dados locais. Fase 3+: integração com backend.
 */

import type { Validacao } from '../tipos/validacao.ts';
import validacoesData from '../dados/validacoes.json';

let cache: Validacao[] | null = null;

export function obterTodasAsValidacoes(): Validacao[] {
  if (cache) {
    return cache;
  }
  cache = validacoesData;
  return cache;
}

export function obterValidacaoPorId(id: string): Validacao | undefined {
  return obterTodasAsValidacoes().find((v) => v.id === id);
}

export function obterValidacoesPorSeveridade(severity: string): Validacao[] {
  return obterTodasAsValidacoes().filter((v) => v.severity === severity);
}

export function obterValidacoesAltas(): Validacao[] {
  return obterValidacoesPorSeveridade('alta');
}
