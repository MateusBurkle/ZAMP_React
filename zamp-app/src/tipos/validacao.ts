/**
 * Tipos para validações de procedimentos
 * Fonte: dados/validacoes.json
 */

export interface Validacao {
  id: string;
  severity: string; // 'alta' | 'média' | 'baixa'
  issue: string;
  reason: string;
  next: string;
}
