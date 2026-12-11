/**
 * Tipos da HORSE da loja (5.3a). O ZAMP guarda só "conferido" por item, a loja de referência e a
 * data de envio. NUNCA guarda valor de senha, SID Token, CSC ou certificado.
 */

import type { Rotulo } from './loja.ts';

/** Registro gravado por loja. A situação (aguardando, pronta, enviada) é sempre calculada. */
export interface RegistroHorse {
  /** Ids dos itens conferidos à mão (catálogo em utilitarios/horse-regras.ts) */
  conferidos: string[];
  /** Id da loja de referência, escolhida entre as lojas do Mapa */
  lojaReferenciaId?: string;
  /** Data do envio (AAAA-MM-DD), marcada manualmente; ausente = não enviada */
  dataEnvio?: string;
}

export type SituacaoHorse = 'aguardando' | 'pronta' | 'enviada';

export type DestinoHorse = 'e-deploy' | 'netlogic' | 'a-definir';

export type BlocoHorse =
  'dados' | 'funcionamento' | 'equipamentos' | 'rede' | 'fiscal' | 'referencia' | 'bk-office';

export const SITUACOES_HORSE: ReadonlyArray<Rotulo<SituacaoHorse>> = [
  ['aguardando', 'Aguardando dados'],
  ['pronta', 'Pronta para envio'],
  ['enviada', 'Enviada'],
];

export const ROTULO_DESTINO_HORSE: Record<DestinoHorse, string> = {
  'e-deploy': 'e-Deploy',
  netlogic: 'Netlogic',
  'a-definir': 'A definir',
};
