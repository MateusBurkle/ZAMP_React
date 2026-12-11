/**
 * Carga das linhas do Painel HORSE (5.3b), via serviços. Fica em servicos/ para o Painel e o
 * Relatório (5.3e) lerem exatamente as mesmas linhas, com a mesma regra de elegibilidade e de
 * situação (utilitarios/horse-painel-regras.ts). Só leitura.
 */

import { hojeISOLocal } from '../utilitarios/data-iso.ts';
import {
  entraNoPainel,
  montarLinhasPainel,
  type LinhaPainelHorse,
} from '../utilitarios/horse-painel-regras.ts';
import { obterChecklistDaLoja } from './checklist-servico.ts';
import { listarRegistrosHorse } from './horse-servico.ts';
import { listarLojas } from './lojas-servico.ts';
import { obterEstadoRegras } from './regras-prazo-servico.ts';

export async function carregarPainelHorse(
  hoje: string = hojeISOLocal(),
): Promise<LinhaPainelHorse[]> {
  const [lojas, registros, regras] = await Promise.all([
    listarLojas(),
    listarRegistrosHorse(),
    obterEstadoRegras(),
  ]);
  const ids = new Set(lojas.map((l) => l.id));
  const candidatas = lojas.filter((l) => entraNoPainel(l, registros[l.id]));
  const entradas = await Promise.all(
    candidatas.map(async (loja) => {
      const registro = registros[loja.id];
      const checklist = await obterChecklistDaLoja(loja.id);
      const refId = registro?.lojaReferenciaId;
      return {
        loja,
        registro,
        checklistConcluidos: new Set(
          checklist.filter((i) => i.situacao === 'concluido').map((i) => i.id),
        ),
        temReferencia: Boolean(refId && refId !== loja.id && ids.has(refId)),
      };
    }),
  );
  return montarLinhasPainel(entradas, regras, hoje);
}
