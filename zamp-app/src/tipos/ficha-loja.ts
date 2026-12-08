/**
 * Tipos dos cartões da ficha da loja: checklist de abertura (5.2, serviço de checklist),
 * fornecedores e procedimentos relacionados (dados de exemplo somente leitura, ver
 * servicos/ficha-exemplos-servico.ts; a 5.4 substitui os dois últimos).
 */

import type { Rotulo } from './loja.ts';

export type SituacaoChecklist = 'pendente' | 'solicitado' | 'concluido' | 'nao_necessario';

export type SituacaoFornecedor = 'a_agendar' | 'agendado' | 'concluido';

export interface ItemChecklist {
  id: string;
  titulo: string;
  situacao: SituacaoChecklist;
  /** Prazo opcional digitado à mão, no formato AAAA-MM-DD; ausente = sem prazo */
  prazo?: string;
  /** Observação curta (até 200 caracteres); ausente = sem observação */
  observacao?: string;
  /** Data da última alteração (AAAA-MM-DD): único histórico do item */
  atualizado_em?: string;
  /** Id do item do qual este depende (só informativo, não bloqueia) */
  depende_de?: string;
}

export interface FornecedorDaLoja {
  id: string;
  nome: string;
  /** Papel do fornecedor na loja (ex.: Montadora), opcional */
  papel?: string;
  /** Data no formato AAAA-MM-DD; ausente = sem data */
  data?: string;
  situacao: SituacaoFornecedor;
}

export interface ProcedimentoRelacionado {
  id: string;
  titulo: string;
  /** Rótulo do sistema (ex.: Sistema A) */
  sistema: string;
  /** Índice do tom do chip (0 a 5, classes .sc0 a .sc5) */
  tom: number;
  passos: number;
}

export const SITUACOES_CHECKLIST: ReadonlyArray<Rotulo<SituacaoChecklist>> = [
  ['pendente', 'Pendente'],
  ['solicitado', 'Solicitado'],
  ['concluido', 'Concluído'],
  ['nao_necessario', 'Não necessário'],
];

export const SITUACOES_FORNECEDOR: ReadonlyArray<Rotulo<SituacaoFornecedor>> = [
  ['a_agendar', 'A agendar'],
  ['agendado', 'Agendado'],
  ['concluido', 'Concluído'],
];
