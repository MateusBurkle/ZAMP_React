/**
 * Serviço da tela Lojas (5.11): junta, somente para leitura, o cadastro de lojas, o progresso do
 * checklist e os números de chamado de cada loja. Os dados continuam nos serviços de origem.
 * Fase de back-end: só a implementação deste módulo muda.
 */

import type { Loja } from '../tipos/loja.ts';
import { calcularIndicadores } from '../utilitarios/checklist-regras.ts';
import { hojeISOLocal } from '../utilitarios/data-iso.ts';
import { obterChecklistDaLoja } from './checklist-servico.ts';
import { listarChamados } from './chamados-servico.ts';
import { listarLojas } from './lojas-servico.ts';

/** Progresso do checklist: só itens aplicáveis (sem "Não necessário"). */
export interface ProgressoChecklist {
  /** false = checklist ainda não gerado ("Não iniciado") */
  gerado: boolean;
  concluidos: number;
  total: number;
}

export interface LojaDaLista {
  loja: Loja;
  checklist: ProgressoChecklist;
  /** Números dos chamados vinculados (para a busca) */
  chamados: string[];
}

/** Todas as lojas do cadastro, por nome, com checklist e chamados. */
export async function listarLojasDaLista(): Promise<LojaDaLista[]> {
  const [lojas, chamados] = await Promise.all([listarLojas(), listarChamados()]);
  const hoje = hojeISOLocal();
  return Promise.all(
    lojas.map(async (loja) => {
      const itens = await obterChecklistDaLoja(loja.id);
      const { concluidos, total } = calcularIndicadores(itens, hoje);
      return {
        loja,
        checklist: { gerado: itens.length > 0, concluidos, total },
        chamados: chamados.filter((c) => c.loja_id === loja.id).map((c) => c.numero),
      };
    }),
  );
}
