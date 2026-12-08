/** Funções puras da tela Agenda de fornecedores: origem do link Voltar e apresentação. */

import type { Agendamento } from '../../tipos/agenda.ts';
import { SITUACOES_FORNECEDOR, type SituacaoFornecedor } from '../../tipos/ficha-loja.ts';
import type { Loja } from '../../tipos/loja.ts';
import { tituloDaLoja, type OrigemFicha } from '../ficha-loja/ficha-loja-utilitarios.ts';

export interface OrigemAgenda {
  /** Loja da ficha de onde o usuário veio; ausente = sem origem (Início) */
  lojaId?: string;
  /** Origem da própria ficha (Mapa ou Implantações), devolvida ao voltar */
  origemFicha?: OrigemFicha;
}

/** Lê o state da navegação. Sem loja válida (URL direta, recarga), o Voltar leva ao Início. */
export function lerOrigemAgenda(state: unknown): OrigemAgenda {
  if (typeof state !== 'object' || state === null) return {};
  const { lojaId, origem } = state as { lojaId?: unknown; origem?: unknown };
  const resultado: OrigemAgenda = {};
  if (typeof lojaId === 'string' && lojaId.trim() !== '') resultado.lojaId = lojaId;
  if (origem === 'mapa' || origem === 'implantacoes') resultado.origemFicha = origem;
  return resultado;
}

export const ROTULO_SITUACAO = Object.fromEntries(SITUACOES_FORNECEDOR) as Record<
  SituacaoFornecedor,
  string
>;

/** Classe de cor do controle de situação (mesmas cores do checklist: âmbar, azul, verde). */
export const CLASSE_SITUACAO: Record<SituacaoFornecedor, string> = {
  a_agendar: 'pendente',
  agendado: 'solicitado',
  concluido: 'concluido',
};

export function tituloLojaAgenda(loja: Loja | undefined): string {
  return loja ? tituloDaLoja(loja) : 'Loja removida';
}

export function codigoLoja(loja: Loja | undefined): string {
  return loja?.codigo ?? loja?.numero ?? '';
}

export function resumoAgendamento(a: Agendamento, loja: Loja | undefined): string {
  return `${a.servico} da ${tituloLojaAgenda(loja)}`;
}
