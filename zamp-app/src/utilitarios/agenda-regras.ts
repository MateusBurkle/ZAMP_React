/**
 * Regras puras da agenda de fornecedores (5.4): situação x data, período (dia e semana), filtros,
 * KPIs, agrupamentos e a célula da grade semanal. Sem acesso a armazenamento nem a React.
 * Datas internas em AAAA-MM-DD; exibidas em DD/MM/AAAA.
 */

import type { Agendamento, DadosAgendamento, ErrosAgendamento } from '../tipos/agenda.ts';
import type { SituacaoFornecedor } from '../tipos/ficha-loja.ts';
import type { Loja } from '../tipos/loja.ts';
import { LIMITE_OBSERVACAO, isoParaTexto } from './checklist-regras.ts';
import { ehDataIsoValida } from './data-iso.ts';

export const SEM_MONTADORA = 'Sem montadora';
export const MENSAGEM_LOJA = 'Selecione a loja.';
export const MENSAGEM_FORNECEDOR = 'Selecione o fornecedor.';
export const MENSAGEM_SERVICO = 'Informe o serviço ou item.';
export const MENSAGEM_DATA_INVALIDA = 'Informe uma data válida, no formato DD/MM/AAAA.';
export const MENSAGEM_DATA_OBRIGATORIA = 'Informe a data para Agendado ou Concluído.';
export const MENSAGEM_OBSERVACAO = `Use no máximo ${LIMITE_OBSERVACAO} caracteres.`;
/** Itens por célula da grade a partir dos quais aparece o chip "+N mais" (mostra 2). */
export const LIMITE_CELULA = 3;
export const ITENS_VISIVEIS_CELULA = 2;

// ---------- Situação x data ----------

/**
 * Regra de situação: "A agendar" não tem data; "Agendado" e "Concluído" exigem data; informar
 * uma data em "A agendar" passa o item a "Agendado".
 */
export function aplicarRegraSituacao(
  situacao: SituacaoFornecedor,
  data: string | undefined,
): { situacao: SituacaoFornecedor; data?: string } {
  const d = data?.trim() ?? '';
  if (d && situacao === 'a_agendar') return { situacao: 'agendado', data: d };
  return d ? { situacao, data: d } : { situacao };
}

export function validarAgendamento(dados: DadosAgendamento): ErrosAgendamento {
  const erros: ErrosAgendamento = {};
  if (!dados.lojaId.trim()) erros.lojaId = MENSAGEM_LOJA;
  if (!dados.fornecedor.trim()) erros.fornecedor = MENSAGEM_FORNECEDOR;
  if (!dados.servico.trim()) erros.servico = MENSAGEM_SERVICO;
  const data = dados.data?.trim() ?? '';
  if (data && !ehDataIsoValida(data)) erros.data = MENSAGEM_DATA_INVALIDA;
  else if (!data && dados.situacao !== 'a_agendar') erros.data = MENSAGEM_DATA_OBRIGATORIA;
  if ((dados.observacao ?? '').trim().length > LIMITE_OBSERVACAO) {
    erros.observacao = MENSAGEM_OBSERVACAO;
  }
  return erros;
}

// ---------- Datas ----------

const MS_DIA = 86_400_000;
const NOMES_DIA = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
];
const ABREVIACOES_DIA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export function somarDias(iso: string, dias: number): string {
  return new Date(Date.parse(`${iso}T00:00:00Z`) + dias * MS_DIA).toISOString().slice(0, 10);
}

/** 0 = domingo ... 6 = sábado. */
export function diaDaSemana(iso: string): number {
  return new Date(`${iso}T00:00:00Z`).getUTCDay();
}

/** Segunda-feira da semana que contém a data. */
export function inicioDaSemana(iso: string): string {
  const d = diaDaSemana(iso);
  return somarDias(iso, d === 0 ? -6 : 1 - d);
}

export function nomeDoDia(iso: string): string {
  return NOMES_DIA[diaDaSemana(iso)] ?? '';
}

export function abreviacaoDoDia(iso: string): string {
  return ABREVIACOES_DIA[diaDaSemana(iso)] ?? '';
}

/** "Terça-feira, 08/12/2026". */
export function rotuloDia(iso: string): string {
  return `${nomeDoDia(iso)}, ${isoParaTexto(iso)}`;
}

/** "07/12/2026 a 13/12/2026" (semana de segunda a domingo). */
export function rotuloSemana(inicio: string): string {
  return `${isoParaTexto(inicio)} a ${isoParaTexto(somarDias(inicio, 6))}`;
}

/** "07/12" a partir de AAAA-MM-DD. */
export function diaMes(iso: string): string {
  return isoParaTexto(iso).slice(0, 5);
}

/** Dias exibidos na grade: segunda a sexta, ou os 7 dias com "Exibir sáb. e dom.". */
export function diasDaSemana(inicio: string, fimDeSemana: boolean): string[] {
  return Array.from({ length: fimDeSemana ? 7 : 5 }, (_, i) => somarDias(inicio, i));
}

// ---------- Período, filtros e KPIs ----------

export type Visao = 'dia' | 'semana';
export type FiltroSituacao = 'total' | SituacaoFornecedor;

export interface Periodo {
  inicio: string;
  fim: string;
}

export function periodoDaVisao(visao: Visao, data: string): Periodo {
  if (visao === 'dia') return { inicio: data, fim: data };
  const inicio = inicioDaSemana(data);
  return { inicio, fim: somarDias(inicio, 6) };
}

export function estaNoPeriodo(a: Agendamento, p: Periodo): boolean {
  return !!a.data && a.data >= p.inicio && a.data <= p.fim;
}

export function ehSemData(a: Agendamento): boolean {
  return !a.data;
}

export interface FiltrosAgenda {
  busca: string;
  fornecedor: string;
  montadora: string;
}

export const FILTROS_VAZIOS: FiltrosAgenda = { busca: '', fornecedor: '', montadora: '' };

export function temFiltroAtivo(f: FiltrosAgenda): boolean {
  return f.busca.trim() !== '' || f.fornecedor !== '' || f.montadora !== '';
}

function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/** Texto da loja para a busca: nome, marca + número e código. */
function textoDaLoja(loja: Loja | undefined): string {
  if (!loja) return '';
  return [loja.nome, loja.marca, loja.numero, loja.codigo].filter(Boolean).join(' ');
}

/** Busca por loja (nome ou código), fornecedor e montadora. "Sem montadora" filtra os sem montadora. */
export function filtrarAgendamentos(
  lista: readonly Agendamento[],
  filtros: FiltrosAgenda,
  lojas: ReadonlyMap<string, Loja>,
): Agendamento[] {
  const busca = normalizar(filtros.busca);
  return lista.filter((a) => {
    if (filtros.fornecedor && a.fornecedor !== filtros.fornecedor) return false;
    if (filtros.montadora) {
      const m = a.montadora ?? '';
      if (filtros.montadora === SEM_MONTADORA ? m !== '' : m !== filtros.montadora) return false;
    }
    if (busca && !normalizar(textoDaLoja(lojas.get(a.lojaId))).includes(busca)) return false;
    return true;
  });
}

export interface IndicadoresAgenda {
  total: number;
  aAgendar: number;
  agendados: number;
  concluidos: number;
}

/**
 * KPIs: itens do período visível mais os itens sem data. Não dependem da busca nem dos filtros
 * de fornecedor e montadora (o KPI ativo é que filtra as listas).
 */
export function calcularIndicadores(
  lista: readonly Agendamento[],
  periodo: Periodo,
): IndicadoresAgenda {
  const base = lista.filter((a) => ehSemData(a) || estaNoPeriodo(a, periodo));
  return {
    total: base.length,
    aAgendar: base.filter((a) => a.situacao === 'a_agendar').length,
    agendados: base.filter((a) => a.situacao === 'agendado').length,
    concluidos: base.filter((a) => a.situacao === 'concluido').length,
  };
}

export function filtrarPorSituacao(
  lista: readonly Agendamento[],
  filtro: FiltroSituacao,
): Agendamento[] {
  return filtro === 'total' ? [...lista] : lista.filter((a) => a.situacao === filtro);
}

// ---------- Agrupamentos ----------

function ordenar(lista: readonly Agendamento[], lojas: ReadonlyMap<string, Loja>): Agendamento[] {
  const chave = (a: Agendamento) => textoDaLoja(lojas.get(a.lojaId)) || a.lojaId;
  return [...lista].sort(
    (x, y) =>
      (x.data ?? '').localeCompare(y.data ?? '') ||
      chave(x).localeCompare(chave(y), 'pt-BR') ||
      x.servico.localeCompare(y.servico, 'pt-BR'),
  );
}

export interface GrupoFornecedor {
  fornecedor: string;
  itens: Agendamento[];
}

export function agruparPorFornecedor(
  lista: readonly Agendamento[],
  lojas: ReadonlyMap<string, Loja>,
): GrupoFornecedor[] {
  const mapa = new Map<string, Agendamento[]>();
  for (const a of ordenar(lista, lojas))
    mapa.set(a.fornecedor, [...(mapa.get(a.fornecedor) ?? []), a]);
  return [...mapa.entries()]
    .sort(([a], [b]) => a.localeCompare(b, 'pt-BR'))
    .map(([fornecedor, itens]) => ({ fornecedor, itens }));
}

export interface GrupoDia {
  data: string;
  itens: Agendamento[];
}

/** Itens com data agrupados por dia (só dias com itens), em ordem cronológica. */
export function agruparPorDia(
  lista: readonly Agendamento[],
  lojas: ReadonlyMap<string, Loja>,
): GrupoDia[] {
  const mapa = new Map<string, Agendamento[]>();
  for (const a of ordenar(lista, lojas)) {
    if (a.data) mapa.set(a.data, [...(mapa.get(a.data) ?? []), a]);
  }
  return [...mapa.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([data, itens]) => ({ data, itens }));
}

/** Itens de um fornecedor num dia (célula da grade). */
export function itensDaCelula(
  lista: readonly Agendamento[],
  fornecedor: string,
  data: string,
  lojas: ReadonlyMap<string, Loja>,
): Agendamento[] {
  return ordenar(
    lista.filter((a) => a.fornecedor === fornecedor && a.data === data),
    lojas,
  );
}

/** 3 ou mais itens: mostra 2 e o chip "+N mais" com o restante; menos de 3, mostra todos. */
export function dividirCelula<T>(itens: readonly T[]): { visiveis: T[]; restantes: number } {
  if (itens.length < LIMITE_CELULA) return { visiveis: [...itens], restantes: 0 };
  return {
    visiveis: itens.slice(0, ITENS_VISIVEIS_CELULA),
    restantes: itens.length - ITENS_VISIVEIS_CELULA,
  };
}

export function textoQuantidade(n: number, singular: string, plural: string): string {
  return `${n} ${n === 1 ? singular : plural}`;
}
