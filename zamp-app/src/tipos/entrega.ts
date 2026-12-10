/**
 * Tipos da entrega da loja (5.9): links de evidências, checklist dos parceiros e validação por
 * papel. Nunca guarda nome de pessoa: a validação registra só o papel e a data.
 */

import type { Rotulo } from './loja.ts';

export type TipoEvidencia = 'foto' | 'termo' | 'relatorio_testes' | 'outro';

export type SituacaoParceiro = 'pendente' | 'entregue' | 'nao_se_aplica';

/** Situação geral da entrega, sempre calculada (nunca gravada). */
export type SituacaoEntrega = 'em_andamento' | 'pronta' | 'validada';

export const PAPEIS_VALIDACAO = [
  'Coordenador de operações',
  'Gerente regional',
  'Responsável da operação',
  'Engenharia e obras',
  'TI Faiston',
] as const;

export type PapelValidacao = (typeof PAPEIS_VALIDACAO)[number];

export const TIPOS_EVIDENCIA: ReadonlyArray<Rotulo<TipoEvidencia>> = [
  ['foto', 'Foto'],
  ['termo', 'Termo'],
  ['relatorio_testes', 'Relatório de testes'],
  ['outro', 'Outro'],
];

export const SITUACOES_PARCEIRO: ReadonlyArray<Rotulo<SituacaoParceiro>> = [
  ['pendente', 'Pendente'],
  ['entregue', 'Entregue'],
  ['nao_se_aplica', 'Não se aplica'],
];

export interface Evidencia {
  id: string;
  titulo: string;
  tipo: TipoEvidencia;
  /** Link https, sem usuário nem senha embutidos */
  url: string;
  /** AAAA-MM-DD */
  data: string;
}

/** Campos digitados no modal. Data em AAAA-MM-DD. */
export type DadosEvidencia = Omit<Evidencia, 'id'>;

export type CampoEvidencia = 'titulo' | 'tipo' | 'url' | 'data';
export type ErrosEvidencia = Partial<Record<CampoEvidencia, string>>;

export interface ParceiroEntrega {
  /** Nome do fornecedor (catálogo da Agenda) */
  fornecedor: string;
  situacao: SituacaoParceiro;
  /** AAAA-MM-DD da última mudança de situação; ausente = nunca alterado */
  atualizado_em?: string;
}

export interface ValidacaoEntrega {
  papel: PapelValidacao;
  /** AAAA-MM-DD */
  data: string;
}

/** Entrega da loja como as telas a veem: parceiros na ordem do catálogo. */
export interface EntregaDaLoja {
  evidencias: Evidencia[];
  parceiros: ParceiroEntrega[];
  validacao?: ValidacaoEntrega;
}

/** Resumo para o cartão da ficha. */
export interface ResumoEntrega {
  evidencias: number;
  resolvidos: number;
  /** Total de parceiros do catálogo */
  total: number;
  situacao: SituacaoEntrega;
}
