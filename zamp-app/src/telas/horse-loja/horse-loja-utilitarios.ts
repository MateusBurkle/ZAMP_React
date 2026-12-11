/** Ids e textos compartilhados da tela HORSE da loja. */

import type { BlocoHorse } from '../../tipos/horse.ts';

/** Id do controle do item (caixa, atalho do checklist ou botão da loja de referência). */
export const idControleItem = (itemId: string) => `hs-item-${itemId}`;

/** Id do título do bloco (recebe o foco nos atalhos da conferência inicial). */
export const idBloco = (bloco: BlocoHorse) => `hs-bloco-${bloco}-titulo`;

export const AVISO_FISCAL = 'O ZAMP não guarda o valor; peça ao time fiscal.';
export const AVISO_BK_OFFICE =
  'O ZAMP registra somente a conferência. A senha do BK Office não é guardada.';
