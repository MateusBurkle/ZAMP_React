/**
 * Agregador do Início (5.5): reúne as três fontes (o prazo do checklist vale o digitado ou, sem ele, o calculado pela regra de prazo, a mesma do Mapa) do cartão "Hoje e amanhã" (lojas/inaugurações,
 * agenda de fornecedores, checklists e prazos de envio da HORSE) e devolve os itens já montados. Só leitura; não grava nada.
 * Fase de back-end: só a implementação deste módulo muda; os cartões usam as funções exportadas.
 */

import type { ItemChecklist } from '../tipos/ficha-loja.ts';
import type { Loja } from '../tipos/loja.ts';
import { montarItensHoje, type ItemHoje } from '../utilitarios/hoje-amanha-regras.ts';
import { listarAgendamentos } from './agenda-servico.ts';
import { obterChecklistDaLoja } from './checklist-servico.ts';
import { listarLojas } from './lojas-servico.ts';
import { carregarPainelHorse } from './horse-painel-servico.ts';
import { obterEstadoRegras } from './regras-prazo-servico.ts';

export interface DadosHojeAmanha {
  itens: ItemHoje[];
}

/** Itens de inauguração, agendamento e prazo de checklist de todas as lojas. */
export async function carregarItensHojeAmanha(hoje: string): Promise<DadosHojeAmanha> {
  // Os avisos de HORSE usam a mesma carga do Painel (elegibilidade, situação e prazo de envio).
  const [lojas, agendamentos, regras, horse] = await Promise.all([
    listarLojas(),
    listarAgendamentos(),
    obterEstadoRegras(),
    carregarPainelHorse(hoje),
  ]);
  const listas = await Promise.all(
    lojas.map(async (l) => [l.id, await obterChecklistDaLoja(l.id)] as const),
  );
  const checklists: Record<string, ItemChecklist[]> = {};
  for (const [id, itens] of listas) if (itens.length > 0) checklists[id] = itens;
  return { itens: montarItensHoje({ lojas, agendamentos, checklists, regras, horse }, hoje) };
}

/** Lojas em implantação para o cartão "Próximas inaugurações" (a regra de data fica na tela). */
export async function listarLojasEmImplantacao(): Promise<Loja[]> {
  return (await listarLojas()).filter((l) => l.situacao === 'implantacao');
}
