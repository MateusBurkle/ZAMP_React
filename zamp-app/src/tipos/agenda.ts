/**
 * Tipos da agenda de fornecedores (5.4). A agenda é a fonte única dos agendamentos: o cartão
 * Fornecedores da ficha da loja deriva dela (servicos/ficha-exemplos-servico.ts).
 */

import type { SituacaoFornecedor } from './ficha-loja.ts';

export interface Agendamento {
  id: string;
  /** Loja (id de src/dados/lojas.json) */
  lojaId: string;
  /** Nome do fornecedor (catálogo da agenda) */
  fornecedor: string;
  /** Montadora do agendamento (campo próprio, opcional); ausente = "Sem montadora" */
  montadora?: string;
  /** Serviço ou item a executar */
  servico: string;
  /** AAAA-MM-DD; ausente = "Sem data" (só "A agendar" pode ficar sem data) */
  data?: string;
  situacao: SituacaoFornecedor;
  /** Observação curta (até 200 caracteres), opcional */
  observacao?: string;
}

/** Campos editados no modal Novo/Editar agendamento. Data em AAAA-MM-DD ('' = sem data). */
export interface DadosAgendamento {
  lojaId: string;
  fornecedor: string;
  montadora?: string;
  servico: string;
  data?: string;
  situacao: SituacaoFornecedor;
  observacao?: string;
}

export type CampoAgendamento = 'lojaId' | 'fornecedor' | 'servico' | 'data' | 'observacao';
export type ErrosAgendamento = Partial<Record<CampoAgendamento, string>>;

export interface CatalogoAgenda {
  fornecedores: string[];
  montadoras: string[];
}
