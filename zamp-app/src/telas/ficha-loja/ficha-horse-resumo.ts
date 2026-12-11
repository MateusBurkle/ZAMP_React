/**
 * Resumo da HORSE para o cartão da Ficha (5.3c). Reaproveita as regras da 5.3a/5.3b
 * (avaliarHorse e calcularPrazoEnvio); aqui só se montam os textos do cartão.
 */

import type { ItemChecklist } from '../../tipos/ficha-loja.ts';
import type { RegistroHorse, SituacaoHorse } from '../../tipos/horse.ts';
import type { Loja } from '../../tipos/loja.ts';
import type { EstadoRegras } from '../../tipos/regras-prazo.ts';
import { isoParaTexto } from '../../utilitarios/checklist-regras.ts';
import { avaliarHorse, calcularPrazoEnvio } from '../../utilitarios/horse-regras.ts';

export interface ResumoHorseFicha {
  situacao: SituacaoHorse;
  /** Texto da linha "Itens pendentes" */
  itensPendentes: string;
  /** Texto da linha "Prazo de envio" */
  prazo: string;
}

interface EntradaResumoHorse {
  loja: Loja;
  registro: RegistroHorse;
  checklist: readonly ItemChecklist[];
  regras: EstadoRegras;
  /** Ids de todas as lojas do Mapa (valida a loja de referência) */
  idsLojas: ReadonlySet<string>;
}

export function montarResumoHorse({
  loja,
  registro,
  checklist,
  regras,
  idsLojas,
}: EntradaResumoHorse): ResumoHorseFicha {
  const refId = registro.lojaReferenciaId;
  const avaliacao = avaliarHorse({
    marca: loja.marca,
    conferidos: registro.conferidos,
    checklistConcluidos: new Set(
      checklist.filter((i) => i.situacao === 'concluido').map((i) => i.id),
    ),
    temReferencia: Boolean(refId && refId !== loja.id && idsLojas.has(refId)),
    dataEnvio: registro.dataEnvio,
  });
  const { destino, situacao, pendentes } = avaliacao;
  const prazoCalculado = calcularPrazoEnvio(regras, loja.id, loja.inauguracao, destino);

  let itensPendentes = 'Nenhum item pendente';
  if (destino === 'netlogic') itensPendentes = 'Por definir';
  else if (situacao === 'aguardando') {
    itensPendentes = pendentes.length === 1 ? 'Falta 1 item' : `Faltam ${pendentes.length} itens`;
  }

  let prazo = prazoCalculado.data ? isoParaTexto(prazoCalculado.data) : 'Defina a inauguração';
  if (destino === 'netlogic') prazo = 'Netlogic · sem prazo e-Deploy';
  else if (destino === 'a-definir') prazo = 'Sem prazo de envio';

  return { situacao, itensPendentes, prazo };
}
