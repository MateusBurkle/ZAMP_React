/**
 * Serviço de gravações (leitura apenas, sem armazenamento local)
 * Fonte: src/dados/gravacoes.json (cópia de dados/gravacoes.json com os links de vídeo e a
 * gravação F-09 que o protótipo acrescenta por código em GV_FIXOS; 4 gravações, decisão 0009).
 * Regras do protótipo: rdKpisGrav, tabGravacoes4 (contagem de procedimentos),
 * chaptersOf, K, gvTrLinhas, gvTempo e Z (referencia/compartilhado.js).
 */

import type { Gravacao, IndicadoresGravacoes, LinhaTranscricao } from '../tipos/gravacao.ts';
import type { Procedimento } from '../tipos/procedimento.ts';
import gravacoesData from '../dados/gravacoes.json';
import { obterTodosProcedimentos } from './procedimentos-servico.ts';

/** Gravação atribuída ao procedimento sem `recording` (K do protótipo). */
export const GRAVACAO_PADRAO = 'zamp-expansao-2026-10-30';

const gravacoes = gravacoesData as Gravacao[];

/** Lista as gravações na ordem do arquivo (a mesma do protótipo). */
export async function listarGravacoes(): Promise<Gravacao[]> {
  return Promise.resolve(gravacoes);
}

/** Busca uma gravação pelo id; `undefined` se não existir. */
export async function obterGravacao(id: string): Promise<Gravacao | undefined> {
  const lista = await listarGravacoes();
  return lista.find((g) => g.id === id);
}

/** Gravação de origem do procedimento (K do protótipo). */
export function gravacaoDoProcedimento(p: Procedimento): string {
  return p.recording ?? GRAVACAO_PADRAO;
}

/**
 * Procedimentos ligados à gravação (regra de tabGravacoes4): os do catálogo cuja gravação de
 * origem é esta OU que aparecem em algum capítulo dela. Id inexistente devolve 0.
 */
export function contarProcedimentosDaGravacao(
  id: string,
  procedimentos: Procedimento[] = obterTodosProcedimentos(),
  lista: Gravacao[] = gravacoes,
): number {
  const gravacao = lista.find((g) => g.id === id);
  if (!gravacao) return 0;
  const nosCapitulos = new Set(
    gravacao.chapters.map((c) => c.procedureId).filter((pid): pid is string => !!pid),
  );
  return procedimentos.filter((p) => gravacaoDoProcedimento(p) === id || nosCapitulos.has(p.id))
    .length;
}

/** Indicadores do topo (rdKpisGrav). */
export function indicadoresGravacoes(
  lista: Gravacao[] = gravacoes,
  procedimentos: Procedimento[] = obterTodosProcedimentos(),
): IndicadoresGravacoes {
  const total = lista.length;
  const comLegenda = lista.filter((g) => g.hasTranscript).length;
  return {
    total,
    duracaoTotalSegundos: lista.reduce((a, g) => a + (g.durationSeconds || 0), 0),
    comLegenda,
    percentualComLegenda: total ? Math.round((comLegenda / total) * 100) : 0,
    capitulos: lista.reduce((a, g) => a + (g.chapters?.length ?? 0), 0),
    procedimentos: procedimentos.length,
  };
}

/**
 * Converte "1:02:03", "2:03", "02:03" ou só segundos ("75") em segundos (gvTempo).
 * Devolve `null` se o texto for inválido.
 */
export function converterTempo(texto: string | number | null | undefined): number | null {
  const t = String(texto ?? '').trim();
  if (/^\d+$/.test(t)) return Number(t);
  const m = /^(?:(\d+):)?([0-5]?\d):([0-5]\d)$/.exec(t);
  if (!m) return null;
  return Number(m[1] ?? 0) * 3600 + Number(m[2]) * 60 + Number(m[3]);
}

/** Formata segundos como "m:ss" ou "h:mm:ss" (Z do protótipo). Frações são descartadas. */
export function formatarTempo(segundos: number): string {
  const t = Math.max(0, Math.floor(segundos || 0));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = String(t % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

/**
 * Duração total do KPI ("5h22"), como rdKpisGrav. Vazio se 0.
 * Diferença do protótipo: arredonda o total de minutos antes de separar a hora,
 * para não gerar "1h60".
 */
export function formatarDuracaoTotal(segundos: number): string {
  if (!segundos) return '';
  const minutos = Math.round(segundos / 60);
  return `${Math.floor(minutos / 60)}h${String(minutos % 60).padStart(2, '0')}`;
}

/**
 * Falas da transcrição (gvTrLinhas): cada linha "[tempo] texto" vira uma fala;
 * linhas fora desse formato são ignoradas. Sem transcrição devolve [].
 * Diferença do protótipo: aceita quebra de linha \r\n (lá essas linhas eram descartadas).
 */
export function linhasTranscricao(gravacao: Pick<Gravacao, 'transcript'>): LinhaTranscricao[] {
  if (!gravacao.transcript) return [];
  const linhas: LinhaTranscricao[] = [];
  for (const linha of gravacao.transcript.split(/\r?\n/)) {
    const m = /^\[([^\]]+)\]\s*(.*)$/.exec(linha);
    if (m) linhas.push({ segundos: converterTempo(m[1]), texto: m[2] ?? '' });
  }
  return linhas;
}
