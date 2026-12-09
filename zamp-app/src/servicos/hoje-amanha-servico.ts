/**
 * Agregador do Início (5.5): reúne as três fontes do cartão "Hoje e amanhã" (lojas/inaugurações,
 * agenda de fornecedores e checklists) e devolve os itens já montados. Só leitura; não grava nada.
 * Fase de back-end: só a implementação deste módulo muda; os cartões usam as funções exportadas.
 */

import type { ItemChecklist } from '../tipos/ficha-loja.ts';
import type { Loja } from '../tipos/loja.ts';
import { montarItensHoje, type ItemHoje } from '../utilitarios/hoje-amanha-regras.ts';
import { listarAgendamentos } from './agenda-servico.ts';
import { obterChecklistDaLoja } from './checklist-servico.ts';
import { listarLojas } from './lojas-servico.ts';

export interface DadosHojeAmanha {
  itens: ItemHoje[];
}

/** Itens de inauguração, agendamento e prazo de checklist de todas as lojas. */
export async function carregarItensHojeAmanha(hoje: string): Promise<DadosHojeAmanha> {
  const [lojas, agendamentos] = await Promise.all([listarLojas(), listarAgendamentos()]);
  const listas = await Promise.all(
    lojas.map(async (l) => [l.id, await obterChecklistDaLoja(l.id)] as const),
  );
  const checklists: Record<string, ItemChecklist[]> = {};
  for (const [id, itens] of listas) if (itens.length > 0) checklists[id] = itens;
  return { itens: montarItensHoje({ lojas, agendamentos, checklists }, hoje) };
}

/** Lojas em implantação para o cartão "Próximas inaugurações" (a regra de data fica na tela). */
export async function listarLojasEmImplantacao(): Promise<Loja[]> {
  return (await listarLojas()).filter((l) => l.situacao === 'implantacao');
}
