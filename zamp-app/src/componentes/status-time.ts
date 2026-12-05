/** `stChip` do protótipo (ST_L/ST_C): rótulo e cor (classe .b3d) por status do time. */
export const STATUS_TIME: Record<string, { texto: string; cor: 'mute' | 'warn' | 'ok' }> = {
  rascunho: { texto: 'Rascunho', cor: 'mute' },
  em_revisao: { texto: 'Em revisão', cor: 'warn' },
  publicado: { texto: 'Publicado', cor: 'ok' },
  arquivado: { texto: 'Arquivado', cor: 'mute' },
};

/** Rótulo do status do time (o mesmo do chip), por exemplo "Em revisão". */
export function rotuloStatusTime(status: string): string {
  return STATUS_TIME[status]?.texto ?? status;
}
