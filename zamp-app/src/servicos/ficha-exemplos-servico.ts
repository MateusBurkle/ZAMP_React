/**
 * Dados da ficha da loja: fornecedores (derivados da agenda de fornecedores, 5.4, fonte única) e
 * procedimentos relacionados (exemplo somente leitura, fictício; só lojas em implantação).
 * O checklist de abertura está em servicos/checklist-servico.ts (5.2).
 */

import type { FornecedorDaLoja, ProcedimentoRelacionado } from '../tipos/ficha-loja.ts';
import exemplos from '../dados/ficha_loja_exemplo.json';
import { listarAgendamentosDaLoja } from './agenda-servico.ts';
import { obterLoja } from './lojas-servico.ts';

async function temExemplo(lojaId: string): Promise<boolean> {
  const loja = await obterLoja(lojaId);
  return loja?.situacao === 'implantacao';
}

/** Agendamentos da loja na visão resumida da ficha (papel = montadora do agendamento). */
export async function obterFornecedoresDaLoja(lojaId: string): Promise<FornecedorDaLoja[]> {
  const itens = await listarAgendamentosDaLoja(lojaId);
  return itens
    .sort((a, b) => a.fornecedor.localeCompare(b.fornecedor, 'pt-BR') || a.id.localeCompare(b.id))
    .map((a) => ({
      id: a.id,
      nome: a.fornecedor,
      ...(a.montadora ? { papel: a.montadora } : {}),
      ...(a.data ? { data: a.data } : {}),
      situacao: a.situacao,
    }));
}

export async function obterProcedimentosDaLoja(lojaId: string): Promise<ProcedimentoRelacionado[]> {
  if (!(await temExemplo(lojaId))) return [];
  return (exemplos.procedimentos as ProcedimentoRelacionado[]).map((p) => ({ ...p }));
}
