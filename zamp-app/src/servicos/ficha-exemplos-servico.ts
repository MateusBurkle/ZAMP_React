/**
 * Dados de exemplo da ficha da loja: checklist de abertura, fornecedores e procedimentos
 * relacionados (somente leitura, fictícios).
 *
 * Provisório: a 5.2 (checklist) e a 5.4 (fornecedores) substituem estas funções por dados
 * reais, mantendo os mesmos nomes e tipos de retorno. Só lojas em implantação têm exemplo;
 * as demais aparecem "sem checklist", o que também desabilita o cadastro de chamados.
 */

import type {
  FornecedorDaLoja,
  ItemChecklist,
  ProcedimentoRelacionado,
} from '../tipos/ficha-loja.ts';
import exemplos from '../dados/ficha_loja_exemplo.json';
import { obterLoja } from './lojas-servico.ts';

async function temExemplo(lojaId: string): Promise<boolean> {
  const loja = await obterLoja(lojaId);
  return loja?.situacao === 'implantacao';
}

/** Checklist de abertura da loja; lista vazia = checklist ainda não gerado. */
export async function obterChecklistDaLoja(lojaId: string): Promise<ItemChecklist[]> {
  if (!(await temExemplo(lojaId))) return [];
  return (exemplos.checklist as ItemChecklist[]).map((i) => ({ ...i }));
}

export async function obterFornecedoresDaLoja(lojaId: string): Promise<FornecedorDaLoja[]> {
  if (!(await temExemplo(lojaId))) return [];
  return (exemplos.fornecedores as FornecedorDaLoja[]).map((f) => ({ ...f }));
}

export async function obterProcedimentosDaLoja(lojaId: string): Promise<ProcedimentoRelacionado[]> {
  if (!(await temExemplo(lojaId))) return [];
  return (exemplos.procedimentos as ProcedimentoRelacionado[]).map((p) => ({ ...p }));
}
