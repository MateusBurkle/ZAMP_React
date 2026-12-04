/** Visões da tela Demandas e leitura de ?vista= na URL. */

import type { NomeIcone } from '../../componentes/Icone.tsx';

export type Vista = 'quadro' | 'minhas' | 'calendario';

export const VISTAS: ReadonlyArray<{ chave: Vista; rotulo: string; icone: NomeIcone }> = [
  { chave: 'quadro', rotulo: 'Quadro', icone: 'task' },
  { chave: 'minhas', rotulo: 'Minhas tarefas', icone: 'user' },
  { chave: 'calendario', rotulo: 'Calendário', icone: 'cal' },
];

/** Lê ?vista=; qualquer valor desconhecido cai no Quadro. */
export function lerVista(valor: string | null): Vista {
  return VISTAS.find((v) => v.chave === valor)?.chave ?? 'quadro';
}
