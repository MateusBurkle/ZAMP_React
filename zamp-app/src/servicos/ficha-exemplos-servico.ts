/**
 * Dados de exemplo da ficha da loja: fornecedores e procedimentos relacionados (somente
 * leitura, fictícios). O checklist de abertura passou para servicos/checklist-servico.ts (5.2).
 *
 * Provisório: a 5.4 (fornecedores) substitui estas funções por dados reais, mantendo os mesmos
 * nomes e tipos de retorno. Só lojas em implantação têm exemplo.
 */

import type { FornecedorDaLoja, ProcedimentoRelacionado } from '../tipos/ficha-loja.ts';
import exemplos from '../dados/ficha_loja_exemplo.json';
import { obterLoja } from './lojas-servico.ts';

async function temExemplo(lojaId: string): Promise<boolean> {
  const loja = await obterLoja(lojaId);
  return loja?.situacao === 'implantacao';
}

export async function obterFornecedoresDaLoja(lojaId: string): Promise<FornecedorDaLoja[]> {
  if (!(await temExemplo(lojaId))) return [];
  return (exemplos.fornecedores as FornecedorDaLoja[]).map((f) => ({ ...f }));
}

export async function obterProcedimentosDaLoja(lojaId: string): Promise<ProcedimentoRelacionado[]> {
  if (!(await temExemplo(lojaId))) return [];
  return (exemplos.procedimentos as ProcedimentoRelacionado[]).map((p) => ({ ...p }));
}
