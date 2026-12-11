/**
 * Regras puras dos prazos por fornecedor (5.6): feriados nacionais, dias úteis, prazo calculado,
 * validade do cronograma e validação dos dias. Sem armazenamento nem React.
 *
 * Calendário brasileiro, só feriados nacionais: Confraternização Universal, Sexta-feira Santa
 * (móvel, pela Páscoa), Tiradentes, Dia do Trabalho, Independência, Nossa Senhora Aparecida,
 * Finados, Proclamação da República, Consciência Negra (nacional desde 2024) e Natal.
 * Carnaval e Corpus Christi são pontos facultativos e NÃO entram.
 *
 * Datas internas em AAAA-MM-DD.
 */

import { diasEntre } from './checklist-regras.ts';
import type { EstadoRegras, RegraResolvida } from '../tipos/regras-prazo.ts';
import { ehDataIsoValida } from './data-iso.ts';

export const CHAVE_EDEPLOY = 'e-deploy';
export const CHAVE_VALIDADE = 'validade-cronograma';
export const PREFIXO_FORNECEDOR = 'fornecedor:';

/**
 * Prazo padrão de envio da HORSE (e-Deploy): 9 dias úteis antes da inauguração (D-9), decidido em
 * 11/12/2026. É o valor global vigente quando não há regra e-Deploy gravada (única fonte do padrão:
 * resolverRegra); esvaziar o campo global volta a ele.
 */
export const PRAZO_PADRAO_HORSE_DIAS = 9;

export const MENSAGEM_DIAS_VAZIO = 'Informe o número de dias.';
export const mensagemDiasInvalido = (minimo: number) =>
  `Informe um número inteiro, a partir de ${minimo}.`;

const doisDigitos = (n: number) => String(n).padStart(2, '0');

/** Chave de regra de um fornecedor da agenda. */
export const chaveFornecedor = (nome: string) => `${PREFIXO_FORNECEDOR}${nome}`;

function paraIso(ano: number, mes: number, dia: number): string {
  return `${ano}-${doisDigitos(mes)}-${doisDigitos(dia)}`;
}

/** Soma (ou subtrai) dias corridos a uma data AAAA-MM-DD. */
export function somarDiasCorridos(iso: string, dias: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

/** Domingo de Páscoa do ano (algoritmo de Meeus/Jones/Butcher), em AAAA-MM-DD. */
export function pascoa(ano: number): string {
  const a = ano % 19;
  const b = Math.floor(ano / 100);
  const c = ano % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31);
  const dia = ((h + l - 7 * m + 114) % 31) + 1;
  return paraIso(ano, mes, dia);
}

/** Feriados nacionais do ano: data (AAAA-MM-DD) para nome. */
export function feriadosNacionais(ano: number): Map<string, string> {
  const mapa = new Map<string, string>([
    [paraIso(ano, 1, 1), 'Confraternização Universal'],
    [somarDiasCorridos(pascoa(ano), -2), 'Sexta-feira Santa'],
    [paraIso(ano, 4, 21), 'Tiradentes'],
    [paraIso(ano, 5, 1), 'Dia do Trabalho'],
    [paraIso(ano, 9, 7), 'Independência do Brasil'],
    [paraIso(ano, 10, 12), 'Nossa Senhora Aparecida'],
    [paraIso(ano, 11, 2), 'Finados'],
    [paraIso(ano, 11, 15), 'Proclamação da República'],
    [paraIso(ano, 12, 25), 'Natal'],
  ]);
  if (ano >= 2024) mapa.set(paraIso(ano, 11, 20), 'Dia da Consciência Negra');
  return mapa;
}

export function ehFeriadoNacional(iso: string): boolean {
  return feriadosNacionais(Number(iso.slice(0, 4))).has(iso);
}

/** Dia útil: de segunda a sexta e não feriado nacional. */
export function ehDiaUtil(iso: string): boolean {
  const dia = new Date(`${iso}T00:00:00Z`).getUTCDay();
  if (dia === 0 || dia === 6) return false;
  return !ehFeriadoNacional(iso);
}

/**
 * Subtrai N dias úteis de uma data (a data de partida não é contada). N = 0 devolve a própria
 * data. Datas ou N inválidos devolvem null.
 */
export function subtrairDiasUteis(iso: string, dias: number): string | null {
  if (!ehDataIsoValida(iso) || !Number.isInteger(dias) || dias < 0) return null;
  let atual = iso;
  let restantes = dias;
  while (restantes > 0) {
    atual = somarDiasCorridos(atual, -1);
    if (ehDiaUtil(atual)) restantes -= 1;
  }
  return atual;
}

/** Prazo calculado = inauguração menos N dias úteis; null sem inauguração ou sem regra. */
export function calcularPrazo(inauguracao: string | undefined, dias: number | undefined) {
  if (!inauguracao || dias === undefined) return null;
  return subtrairDiasUteis(inauguracao, dias);
}

export type SituacaoPrevia = 'vencido' | 'vence_hoje' | 'no_prazo';

export const ROTULO_SITUACAO_PREVIA: Record<SituacaoPrevia, string> = {
  vencido: 'Vencido',
  vence_hoje: 'Vence hoje',
  no_prazo: 'No prazo',
};

/** Situação de uma data de prazo em relação a hoje. */
export function situacaoDaPrevia(data: string, hoje: string): SituacaoPrevia {
  const dias = diasEntre(hoje, data);
  if (dias < 0) return 'vencido';
  return dias === 0 ? 'vence_hoje' : 'no_prazo';
}

export interface ResultadoDias {
  /** Mensagem de erro; '' = válido */
  erro: string;
  valor?: number;
}

/** Valida os dias digitados: inteiro, a partir de `minimo` (0 nas regras, 1 na validade). */
export function validarDias(texto: string, minimo = 0): ResultadoDias {
  const t = texto.trim();
  if (t === '') return { erro: MENSAGEM_DIAS_VAZIO };
  if (!/^\d+$/.test(t)) return { erro: mensagemDiasInvalido(minimo) };
  const valor = Number(t);
  if (!Number.isSafeInteger(valor) || valor < minimo) return { erro: mensagemDiasInvalido(minimo) };
  return { erro: '', valor };
}

/** "1 dia útil" / "5 dias úteis". */
export function textoDiasUteis(dias: number): string {
  return `${dias} ${dias === 1 ? 'dia útil' : 'dias úteis'}`;
}

/** "N dias úteis antes da inauguração". */
export function textoRegra(dias: number): string {
  return `${textoDiasUteis(dias)} antes da inauguração`;
}

/** Último dia de validade do cronograma (calculado em + dias corridos de validade). */
export function validoAte(calculadoEm: string, validadeDias: number): string {
  return somarDiasCorridos(calculadoEm, validadeDias);
}

/** Cronograma desatualizado: há validade definida e ela já passou (calendário corrido). */
export function cronogramaDesatualizado(
  calculadoEm: string,
  validadeDias: number | undefined,
  hoje: string,
): boolean {
  if (validadeDias === undefined) return false;
  return diasEntre(calculadoEm, hoje) > validadeDias;
}

export interface ContagemRecalculo {
  atualiza: number;
  preserva: number;
}

/**
 * Quantos prazos o recálculo atualiza e quantos preserva. Só entram as chaves com regra
 * definida; as ajustadas à mão (`manuais`) nunca são sobrescritas.
 */
export function contarRecalculo(
  chavesComRegra: readonly string[],
  manuais: ReadonlySet<string>,
): ContagemRecalculo {
  const preserva = chavesComRegra.filter((c) => manuais.has(c)).length;
  return { atualiza: chavesComRegra.length - preserva, preserva };
}

/**
 * Dias de uma regra: ajuste da loja, senão padrão global, senão indefinida. A regra e-Deploy
 * (prazo de envio da HORSE) nunca é indefinida: sem valor gravado, vale PRAZO_PADRAO_HORSE_DIAS.
 * A validade do cronograma é global (vale para todas as lojas): ajustes antigos por loja ficam
 * guardados, mas ignorados.
 */
export function resolverRegra(
  estado: Pick<EstadoRegras, 'globais' | 'porLoja'>,
  chave: string,
  lojaId?: string,
): RegraResolvida {
  const daLoja = lojaId && chave !== CHAVE_VALIDADE ? estado.porLoja[lojaId]?.[chave] : undefined;
  if (daLoja !== undefined) return { dias: daLoja, origem: 'loja' };
  const global = estado.globais[chave];
  if (global !== undefined) return { dias: global, origem: 'padrao' };
  if (chave === CHAVE_EDEPLOY) return { dias: PRAZO_PADRAO_HORSE_DIAS, origem: 'padrao' };
  return { origem: 'indefinida' };
}

/**
 * Prazo calculado de uma chave para a loja, sem acesso a armazenamento (regra única do Início e
 * do Mapa). Usa a inauguração do cronograma gravado (ou a atual, se ainda não houver cronograma)
 * e só calcula com a loja tendo inauguração e a regra definida; senão devolve null.
 */
export function prazoCalculadoDaLoja(
  estado: Pick<EstadoRegras, 'globais' | 'porLoja' | 'cronogramas'>,
  chave: string,
  lojaId: string,
  inauguracaoAtual: string | undefined,
): string | null {
  if (!inauguracaoAtual) return null;
  const base = estado.cronogramas[lojaId]?.inauguracao ?? inauguracaoAtual;
  return calcularPrazo(base, resolverRegra(estado, chave, lojaId).dias);
}
