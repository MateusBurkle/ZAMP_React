/** Funções puras da tela do checklist: dependência informativa e aviso dos chamados ligados. */

import type { ItemChecklist } from '../../tipos/ficha-loja.ts';

/** Nome do item do qual este depende, enquanto esse item ainda não foi resolvido. */
export function dependenciaEmAberto(
  item: ItemChecklist,
  itens: readonly ItemChecklist[],
): string | null {
  if (!item.depende_de) return null;
  const alvo = itens.find((i) => i.id === item.depende_de);
  if (!alvo) return null;
  return alvo.situacao === 'pendente' || alvo.situacao === 'solicitado' ? alvo.titulo : null;
}

/** Texto do aviso dos chamados ligados; vazio quando não há chamados. */
export function avisoChamadosLigados(n: number): string {
  if (n <= 0) return '';
  if (n === 1) return 'O chamado ligado a este checklist também será excluído.';
  return `Os ${n} chamados ligados a este checklist também serão excluídos.`;
}
