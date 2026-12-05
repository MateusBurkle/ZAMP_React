/**
 * Serviço de acesso aos procedimentos
 * Fonte: dados/procedimentos.json e dados/procedimentos_complementares.json
 * Fase 1-2: dados locais. Fase 3+: integração com backend.
 */

import type { Procedimento } from '../tipos/procedimento.ts';
import procedimentosData from '../dados/procedimentos.json';
import procedimentosComplementaresData from '../dados/procedimentos_complementares.json';
import { linhaParaProcedimento, listarProcedimentosDoTime } from './procedimentos-time-servico.ts';

// Catálogo (33 procedimentos únicos), como o protótipo (G). A lista do time (GX) vem de
// procedimentos-time-servico.ts; `obterTodosProcedimentos` devolve só o catálogo (Início,
// Sistemas e Demandas dependem disso). A Biblioteca e o Detalhe usam as funções "DaBiblioteca"/"ComTime".
// Os "complementares" (PROC-CZ-*) repetem ids e conteúdo do catálogo; não são do time.
// Servem apenas às "Perguntas por procedimento" e ficam em função separada.
let cache: Procedimento[] | null = null;

export function obterTodosProcedimentos(): Procedimento[] {
  if (cache) {
    return cache;
  }

  cache = [...procedimentosData];
  return cache;
}

export function obterProcedimentosComplementares(): Procedimento[] {
  return [...procedimentosComplementaresData];
}

export function obterProcedimentoPorId(id: string): Procedimento | undefined {
  return obterTodosProcedimentos().find((p) => p.id === id);
}

/** Procedimentos do time (GX do protótipo), do mais novo para o mais antigo, no tipo do React. */
export function obterProcedimentosDoTime(): Procedimento[] {
  return listarProcedimentosDoTime().map(linhaParaProcedimento);
}

/** Lista da Biblioteca: `[...time, ...catálogo]` (time primeiro, como o protótipo). */
export function obterProcedimentosDaBiblioteca(): Procedimento[] {
  return [...obterProcedimentosDoTime(), ...obterTodosProcedimentos()];
}

/** Catálogo ou time (ids `time-...`). `obterProcedimentoPorId` segue só com o catálogo. */
export function obterProcedimentoPorIdComTime(id: string): Procedimento | undefined {
  return obterProcedimentoPorId(id) ?? obterProcedimentosDoTime().find((p) => p.id === id);
}

export function buscarProcedimentos(
  termo: string,
  base: Procedimento[] = obterTodosProcedimentos(),
): Procedimento[] {
  const termosNormalizados = termo.toLowerCase().split(/\s+/).filter(Boolean);

  if (termosNormalizados.length === 0) {
    return base;
  }

  return base.filter((proc) => {
    const conteudo =
      `${proc.name} ${proc.objective} ${proc.system} ${(proc.keywords || []).join(' ')}`.toLowerCase();
    return termosNormalizados.every((termo) => conteudo.includes(termo));
  });
}

export function obterCategorias(base: Procedimento[] = obterTodosProcedimentos()): string[] {
  const categorias = new Set<string>();
  base.forEach((p) => {
    if (p.category) {
      categorias.add(p.category);
    }
  });
  return Array.from(categorias).sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

export function obterSistemas(base: Procedimento[] = obterTodosProcedimentos()): string[] {
  const sistemas = new Set(base.map((p) => p.system).filter(Boolean));
  return Array.from(sistemas).sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

export type EstadoValidacao = 'CONFIRMADO' | 'INFERIDO' | 'PENDENTE';

/**
 * Estado geral do procedimento, regra do protótipo (overall, compartilhado.js linha 51):
 * qualquer passo PENDENTE -> PENDENTE; senão qualquer INFERIDO -> INFERIDO; senão CONFIRMADO.
 */
export function estadoValidacao(p: Procedimento): EstadoValidacao {
  const v = p.steps.map((s) => s.validation);
  if (v.includes('PENDENTE')) return 'PENDENTE';
  if (v.includes('INFERIDO')) return 'INFERIDO';
  return 'CONFIRMADO';
}

/** KPI "Confirmados" (rdKpisProc): tem passos e todos CONFIRMADO. Mesma regra do número e do filtro. */
export function ehConfirmadoKpi(p: Procedimento): boolean {
  return p.steps.length > 0 && p.steps.every((s) => s.validation === 'CONFIRMADO');
}

/** KPI "Com passos a confirmar" (rdKpisProc): ao menos um passo PENDENTE. */
export function temPassoPendenteKpi(p: Procedimento): boolean {
  return p.steps.some((s) => s.validation === 'PENDENTE');
}

/** Procedimentos do time com status === 'em_revisao' (referencia/telas/biblioteca.js:120). */
export function obterEmRevisaoDoTime(): Procedimento[] {
  return obterProcedimentosDoTime().filter((p) => p.status === 'em_revisao');
}

/**
 * Critério do KPI "Em revisão" (função pura). Com itens em revisão, restringe a lista a eles;
 * sem nenhum, não restringe (a lista segue como estaria sem o filtro de KPI).
 */
export function aplicarFiltroEmRevisaoKpi(
  lista: Procedimento[],
  emRevisao: Procedimento[],
): Procedimento[] {
  if (emRevisao.length === 0) return lista;
  const ids = new Set(emRevisao.map((p) => p.id));
  return lista.filter((p) => ids.has(p.id));
}

export function filtrarProcedimentos(opcoes: {
  termo?: string;
  categoria?: string;
  sistema?: string;
  validacao?: EstadoValidacao;
  /** Lista de partida (ex.: `obterProcedimentosDaBiblioteca()`); padrão: só o catálogo. */
  base?: Procedimento[];
}): Procedimento[] {
  let resultado = opcoes.base ?? obterTodosProcedimentos();

  if (opcoes.termo) {
    resultado = buscarProcedimentos(opcoes.termo, resultado);
  }

  if (opcoes.categoria) {
    resultado = resultado.filter((p) => p.category === opcoes.categoria);
  }

  if (opcoes.sistema) {
    resultado = resultado.filter((p) => p.system === opcoes.sistema);
  }

  if (opcoes.validacao) {
    const alvo = opcoes.validacao;
    resultado = resultado.filter((p) => estadoValidacao(p) === alvo);
  }

  return resultado;
}
