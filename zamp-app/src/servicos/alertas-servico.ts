/**
 * Serviço de leitura dos alertas do Mapa de lojas (5.7). Reúne lojas, pendências, checklists,
 * agendamentos, chamados e regras de prazo e devolve os alertas já montados. Só leitura: não
 * grava nada (nem o cronograma das regras de prazo).
 * Fase de back-end: só a implementação deste módulo muda; a tela usa as funções exportadas.
 */

import type { ItemChecklist } from '../tipos/ficha-loja.ts';
import type { Loja } from '../tipos/loja.ts';
import { montarAlertas, type Alerta } from '../utilitarios/alertas-regras.ts';
import { hojeISOLocal } from '../utilitarios/data-iso.ts';
import { listarAgendamentos } from './agenda-servico.ts';
import { obterChecklistDaLoja } from './checklist-servico.ts';
import { listarChamadosDaLoja } from './chamados-servico.ts';
import { listarLojas, listarPendencias } from './lojas-servico.ts';
import { obterEstadoRegras } from './regras-prazo-servico.ts';

export interface DadosAlertas {
  /** Data usada no cálculo (AAAA-MM-DD) */
  hoje: string;
  lojas: Loja[];
  alertas: Alerta[];
}

/** Alertas de todas as lojas ativas ou em implantação, nas quatro fontes. */
export async function carregarAlertas(hoje: string = hojeISOLocal()): Promise<DadosAlertas> {
  const [lojas, pendencias, agendamentos, regras] = await Promise.all([
    listarLojas(),
    listarPendencias(),
    listarAgendamentos(),
    obterEstadoRegras(),
  ]);
  const porLoja = await Promise.all(
    lojas.map(
      async (l) =>
        [l.id, await obterChecklistDaLoja(l.id), await listarChamadosDaLoja(l.id)] as const,
    ),
  );
  const checklists: Record<string, ItemChecklist[]> = {};
  for (const [id, itens] of porLoja) if (itens.length > 0) checklists[id] = itens;
  const chamados = porLoja.flatMap(([, , lista]) => lista);
  return {
    hoje,
    lojas,
    alertas: montarAlertas({ lojas, pendencias, checklists, agendamentos, chamados, regras }, hoje),
  };
}
