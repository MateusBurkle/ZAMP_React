/**
 * Funções puras do rascunho de "Novo procedimento" (nunca alteram o argumento).
 * Referência: procedimentos.referencia.js (procParaRascunho, passoVazio, novoVazio e as
 * ações do editor: add-step, dup-step, rm-step, up, down, add-item, rm-item).
 */

import type { Procedimento } from '../../tipos/procedimento.ts';
import type { LinhaProcedimentoTime } from '../../servicos/procedimentos-time-servico.ts';
import type { ModeloProcedimento } from './modelos-procedimento.ts';
import { obterNomeSistema } from '../../servicos/sistemas-servico.ts';
import type { ProcedimentoAnalisado } from '../../servicos/upload-inteligente-servico.ts';
import type {
  AcaoPasso,
  ChaveLista,
  PassoRascunho,
  Rascunho,
  ValidacaoPasso,
} from './rascunho-tipos.ts';

const ACOES: AcaoPasso[] = ['abrir', 'clicar', 'selecionar', 'preencher', 'observar'];

let contador = 0;
/** Id local e único de passo. */
export function novoIdPasso(): string {
  contador += 1;
  return `p${contador}`;
}

export function passoVazio(): PassoRascunho {
  return {
    id: novoIdPasso(),
    titulo: '',
    descricao: '',
    acao: 'clicar',
    valor: null,
    observacao: null,
    validacao: 'INFERIDO',
  };
}

export function novoRascunhoVazio(): Rascunho {
  return {
    nome: '',
    objetivo: '',
    sistema: '',
    categoria: '',
    pre_requisitos: [],
    lacunas: [],
    palavras_chave: [],
    passos: [passoVazio()],
    origem: { tipo: 'branco' },
  };
}

/** Como o protótipo: nome do modelo no nome, categoria e pré-requisitos do modelo, passos PENDENTE. */
export function rascunhoDeModelo(modelo: ModeloProcedimento): Rascunho {
  return {
    nome: modelo.nome,
    objetivo: '',
    sistema: '',
    categoria: modelo.cat,
    pre_requisitos: [...modelo.pre],
    lacunas: [],
    palavras_chave: [],
    passos: modelo.passos.map((p) => ({ ...p, id: novoIdPasso(), validacao: 'PENDENTE' })),
    origem: { tipo: 'modelo', nome: modelo.nome },
  };
}

function acaoValida(a: string): AcaoPasso {
  return (ACOES as string[]).includes(a) ? (a as AcaoPasso) : 'clicar';
}

/** Cópia: "(cópia)" no nome; CONFIRMADO vira INFERIDO (D6); PENDENTE e INFERIDO ficam. */
export function rascunhoDeCopia(p: Procedimento): Rascunho {
  return {
    nome: `${p.name} (cópia)`,
    objetivo: p.objective ?? '',
    sistema: p.system,
    categoria: p.category ?? '',
    pre_requisitos: [...(p.prerequisites ?? [])],
    lacunas: [...(p.gaps ?? [])],
    palavras_chave: [...(p.keywords ?? [])],
    passos: p.steps.map((s) => ({
      id: novoIdPasso(),
      titulo: s.title,
      descricao: s.body ?? '',
      acao: acaoValida(s.action),
      valor: s.value || null,
      observacao: s.note || null,
      validacao: s.validation === 'PENDENTE' ? 'PENDENTE' : 'INFERIDO',
    })),
    origem: { tipo: 'copia', nome: p.name },
  };
}

/**
 * Edição (T5b): converte a linha gravada do time em rascunho editável (`procParaRascunho` do
 * protótipo). O nome fica como está (sem "(cópia)"); o `id` local dos passos é regenerado.
 */
export function rascunhoDeLinhaDoTime(l: LinhaProcedimentoTime): Rascunho {
  return {
    nome: l.nome,
    objetivo: l.objetivo ?? '',
    sistema: l.sistema,
    categoria: l.categoria ?? '',
    pre_requisitos: [...(l.pre_requisitos ?? [])],
    lacunas: [...(l.lacunas ?? [])],
    palavras_chave: [...(l.palavras_chave ?? [])],
    passos: (l.passos ?? []).map((p) => ({
      id: novoIdPasso(),
      titulo: p.titulo,
      descricao: p.descricao ?? '',
      acao: acaoValida(p.acao),
      valor: p.valor || null,
      observacao: p.observacao || null,
      validacao: p.validacao === 'PENDENTE' ? 'PENDENTE' : 'INFERIDO',
    })),
    origem: { tipo: 'edicao', nome: l.nome },
  };
}

/** Conteúdo editável sem os ids locais dos passos (que mudam a cada conversão). */
function conteudo(r: Rascunho): string {
  return JSON.stringify([
    r.nome,
    r.objetivo,
    r.sistema,
    r.categoria,
    r.pre_requisitos,
    r.lacunas,
    r.palavras_chave,
    r.passos.map((p) => [p.titulo, p.descricao, p.acao, p.valor, p.observacao, p.validacao]),
  ]);
}

/** `true` se `atual` difere de `base` no conteúdo (ignora ids locais e a origem). */
export function rascunhoFoiAlterado(base: Rascunho, atual: Rascunho): boolean {
  return conteudo(base) !== conteudo(atual);
}

/** Garante ao menos um passo vazio. */
function comUmPasso(passos: PassoRascunho[]): PassoRascunho[] {
  return passos.length ? passos : [passoVazio()];
}

/** Insere um passo vazio logo depois de `depoisDe`; sem o índice, vai para o fim. */
export function adicionarPasso(r: Rascunho, depoisDe?: number): Rascunho {
  const passos = [...r.passos];
  passos.splice(depoisDe === undefined ? passos.length : depoisDe + 1, 0, passoVazio());
  return { ...r, passos };
}

/** Copia o passo `i` logo abaixo dele, com id novo. */
export function duplicarPasso(r: Rascunho, i: number): Rascunho {
  const origem = r.passos[i];
  if (!origem) return r;
  const passos = [...r.passos];
  passos.splice(i + 1, 0, { ...origem, id: novoIdPasso() });
  return { ...r, passos };
}

/** Remove o passo `i`; se não sobrar nenhum, entra um passo vazio. */
export function removerPasso(r: Rascunho, i: number): Rascunho {
  if (i < 0 || i >= r.passos.length) return r;
  return { ...r, passos: comUmPasso(r.passos.filter((_, k) => k !== i)) };
}

function trocar(r: Rascunho, a: number, b: number): Rascunho {
  if (a < 0 || b < 0 || a >= r.passos.length || b >= r.passos.length) return r;
  const passos = [...r.passos];
  const pa = passos[a] as PassoRascunho;
  passos[a] = passos[b] as PassoRascunho;
  passos[b] = pa;
  return { ...r, passos };
}

export const subirPasso = (r: Rascunho, i: number): Rascunho => trocar(r, i, i - 1);
export const descerPasso = (r: Rascunho, i: number): Rascunho => trocar(r, i, i + 1);

export function atualizarPasso(
  r: Rascunho,
  i: number,
  campo: 'titulo' | 'descricao',
  valor: string,
): Rascunho;
export function atualizarPasso(
  r: Rascunho,
  i: number,
  campo: 'valor' | 'observacao',
  valor: string | null,
): Rascunho;
export function atualizarPasso(r: Rascunho, i: number, campo: 'acao', valor: AcaoPasso): Rascunho;
export function atualizarPasso(
  r: Rascunho,
  i: number,
  campo: 'validacao',
  valor: ValidacaoPasso,
): Rascunho;
export function atualizarPasso(
  r: Rascunho,
  i: number,
  campo: keyof Omit<PassoRascunho, 'id'>,
  valor: string | null,
): Rascunho {
  if (!r.passos[i]) return r;
  return { ...r, passos: r.passos.map((p, k) => (k === i ? { ...p, [campo]: valor } : p)) };
}

export function adicionarItem(r: Rascunho, chave: ChaveLista): Rascunho {
  return { ...r, [chave]: [...r[chave], ''] };
}

export function atualizarItem(r: Rascunho, chave: ChaveLista, i: number, valor: string): Rascunho {
  return { ...r, [chave]: r[chave].map((x, k) => (k === i ? valor : x)) };
}

export function removerItem(r: Rascunho, chave: ChaveLista, i: number): Rascunho {
  return { ...r, [chave]: r[chave].filter((_, k) => k !== i) };
}

/** "dd/mm/aaaa" da data local do instante ISO (vazio se inválido). */
export function formatarDataBr(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getFullYear()}`;
}

/**
 * Rascunho a partir da análise aprovada no Upload inteligente. Sistema desconhecido vira 'outro'
 * (como o protótipo). Os passos entram como Inferido ou Pendente, nunca Confirmado.
 */
export function rascunhoDeAnalise(a: ProcedimentoAnalisado, arquivo: string): Rascunho {
  const sistemaConhecido = a.sistema === 'outro' || obterNomeSistema(a.sistema) !== a.sistema;
  return {
    nome: a.nome,
    objetivo: a.objetivo,
    sistema: sistemaConhecido ? a.sistema : 'outro',
    categoria: a.categoria,
    pre_requisitos: [...a.pre_requisitos],
    lacunas: [...a.lacunas],
    palavras_chave: [],
    passos: a.passos.map((p) => ({ ...p, id: novoIdPasso(), acao: acaoValida(p.acao) })),
    origem: { tipo: 'ia', nome: arquivo },
  };
}
