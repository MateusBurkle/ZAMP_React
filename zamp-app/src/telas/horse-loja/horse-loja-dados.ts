/** Carga da tela HORSE da loja: reúne loja, registro, checklist, regras de prazo e lojas do Mapa. */

import { obterChecklistDaLoja } from '../../servicos/checklist-servico.ts';
import { obterRegistroHorse } from '../../servicos/horse-servico.ts';
import { listarLojas } from '../../servicos/lojas-servico.ts';
import { obterEstadoRegras } from '../../servicos/regras-prazo-servico.ts';
import type { ItemChecklist } from '../../tipos/ficha-loja.ts';
import type { RegistroHorse } from '../../tipos/horse.ts';
import type { Loja } from '../../tipos/loja.ts';
import type { EstadoRegras } from '../../tipos/regras-prazo.ts';
import { avaliarHorse, type AvaliacaoHorse } from '../../utilitarios/horse-regras.ts';

export interface DadosHorse {
  loja: Loja;
  registro: RegistroHorse;
  checklist: ItemChecklist[];
  regras: EstadoRegras;
  /** Todas as lojas do Mapa (inclui a própria; a busca a exclui) */
  lojas: Loja[];
}

export async function carregarHorse(id: string): Promise<DadosHorse | null> {
  const lojas = await listarLojas();
  const loja = lojas.find((l) => l.id === id);
  if (!loja) return null;
  const [registro, checklist, regras] = await Promise.all([
    obterRegistroHorse(id),
    obterChecklistDaLoja(id),
    obterEstadoRegras(),
  ]);
  return { loja, registro, checklist, regras, lojas };
}

/** Loja de referência gravada, se ainda existir no Mapa (e não for a própria loja). */
export function lojaDeReferencia(dados: DadosHorse): Loja | undefined {
  const refId = dados.registro.lojaReferenciaId;
  if (!refId || refId === dados.loja.id) return undefined;
  return dados.lojas.find((l) => l.id === refId);
}

export function avaliarDados(dados: DadosHorse): AvaliacaoHorse {
  return avaliarHorse({
    marca: dados.loja.marca,
    conferidos: dados.registro.conferidos,
    checklistConcluidos: new Set(
      dados.checklist.filter((i) => i.situacao === 'concluido').map((i) => i.id),
    ),
    temReferencia: lojaDeReferencia(dados) !== undefined,
    dataEnvio: dados.registro.dataEnvio,
  });
}
