/**
 * Serviço do Relatório (5.10; só leitura, assíncrono). Reúne os dados dos serviços existentes
 * (lojas e pendências, checklist, chamados, agenda, regras de prazo e entrega) e entrega o
 * relatório pronto. Não grava nada.
 *
 * Fase de back-end: só a implementação deste módulo muda; a tela usa as funções exportadas.
 * Nenhum dado novo é criado aqui, e o modelo do relatório não carrega campos sensíveis
 * (ver tipos/relatorio.ts).
 */

import type { EntregaDaLoja } from '../tipos/entrega.ts';
import type { ItemChecklist } from '../tipos/ficha-loja.ts';
import type { DadosRelatorio, FiltroRelatorio, Relatorio } from '../tipos/relatorio.ts';
import { montarAlertas } from '../utilitarios/alertas-regras.ts';
import { hojeISOLocal } from '../utilitarios/data-iso.ts';
import { montarRelatorio } from '../utilitarios/relatorio-regras.ts';
import { listarAgendamentos } from './agenda-servico.ts';
import { listarChamadosDaLoja } from './chamados-servico.ts';
import { obterChecklistDaLoja } from './checklist-servico.ts';
import { obterEntregaDaLoja } from './entrega-servico.ts';
import { carregarPainelHorse } from './horse-painel-servico.ts';
import { listarLojas, listarPendencias } from './lojas-servico.ts';
import { obterEstadoRegras } from './regras-prazo-servico.ts';

/** Carrega tudo o que o relatório lê, sem filtro (o filtro é aplicado por montarRelatorio). */
export async function carregarDadosRelatorio(
  hoje: string = hojeISOLocal(),
): Promise<DadosRelatorio> {
  const [lojas, pendencias, agendamentos, regras, horse] = await Promise.all([
    listarLojas(),
    listarPendencias(),
    listarAgendamentos(),
    obterEstadoRegras(),
    carregarPainelHorse(hoje),
  ]);
  const porLoja = await Promise.all(
    lojas.map(
      async (l) =>
        [
          l.id,
          await obterChecklistDaLoja(l.id),
          await listarChamadosDaLoja(l.id),
          await obterEntregaDaLoja(l.id),
        ] as const,
    ),
  );
  const checklists: Record<string, ItemChecklist[]> = {};
  const entregas: Record<string, EntregaDaLoja> = {};
  for (const [id, itens, , entrega] of porLoja) {
    if (itens.length > 0) checklists[id] = itens;
    entregas[id] = entrega;
  }
  const chamados = porLoja.flatMap(([, , lista]) => lista);
  return {
    hoje,
    lojas,
    chamados,
    agendamentos,
    checklists,
    entregas,
    horse,
    alertas: montarAlertas({ lojas, pendencias, checklists, agendamentos, chamados, regras }, hoje),
  };
}

/** Carrega os dados e monta o relatório do filtro. */
export async function gerarRelatorio(
  filtro: FiltroRelatorio,
  hoje: string = hojeISOLocal(),
): Promise<Relatorio> {
  return montarRelatorio(await carregarDadosRelatorio(hoje), filtro);
}
