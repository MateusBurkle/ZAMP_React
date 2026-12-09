/**
 * Ícone de cada fonte de alerta (5.7b). Os mesmos quatro ícones aparecem nos itens da lista e na
 * legenda do painel de alertas: bandeira (pendência de implantação), checklist, calendário
 * (agendamento a agendar) e relógio (prazo calculado).
 */

import type { NomeIcone } from '../../componentes/Icone.tsx';
import type { FonteAlerta } from '../../utilitarios/alertas-regras.ts';

export const ICONE_FONTE: Record<FonteAlerta, NomeIcone> = {
  pendencia: 'flag',
  checklist: 'task',
  agendamento: 'calendar',
  prazo: 'clock',
};

/** Ordem da legenda. */
export const FONTES_LEGENDA: readonly FonteAlerta[] = [
  'pendencia',
  'checklist',
  'agendamento',
  'prazo',
];
