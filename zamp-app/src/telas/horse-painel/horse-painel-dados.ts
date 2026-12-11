/** Carga do Painel HORSE: lojas candidatas, registros, checklists e regras de prazo, via serviços. */

import { obterChecklistDaLoja } from '../../servicos/checklist-servico.ts';
import { listarRegistrosHorse } from '../../servicos/horse-servico.ts';
import { listarLojas } from '../../servicos/lojas-servico.ts';
import { obterEstadoRegras } from '../../servicos/regras-prazo-servico.ts';
import { hojeISOLocal } from '../../utilitarios/data-iso.ts';
import {
  entraNoPainel,
  montarLinhasPainel,
  type LinhaPainelHorse,
} from '../../utilitarios/horse-painel-regras.ts';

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
