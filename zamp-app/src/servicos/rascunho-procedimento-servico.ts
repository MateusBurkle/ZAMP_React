/**
 * Serviço do rascunho automático de "Novo procedimento".
 *
 * Regras do protótipo (procedimentos.referencia.js, linhas 122-125 e 261): o rascunho é gravado
 * enquanto o editor está aberto; o valor guardado leva o instante da gravação (`em`); a leitura
 * ignora rascunho sem nome e sem nenhum passo com título; o guardado é apagado ao salvar ou
 * descartar. Há um único rascunho guardado por navegador (sem login nesta fase).
 *
 * Formato guardado (chave `zamp.procedimentos.rascunho.v1`):
 *   { versao: 1, em: <ISO 8601>, rascunho: { nome, objetivo, sistema, categoria, pre_requisitos,
 *     lacunas, palavras_chave, passos: [{ titulo, descricao, acao, valor, observacao, validacao }],
 *     origem: { tipo, nome? } } }
 * O `id` local dos passos NÃO é guardado: é regenerado a cada leitura.
 *
 * Na fase de back-end só a implementação muda (ver docs/contrato_frontend_backend.md).
 */

import { gravarJson, lerJson, removerJson } from './armazenamento-local.ts';
import type {
  AcaoPasso,
  OrigemRascunho,
  PassoRascunho,
  Rascunho,
  ValidacaoPasso,
} from '../telas/cadastro/rascunho-tipos.ts';
import { rascunhoEstaVazio } from '../telas/cadastro/checklist-utilitarios.ts';
import { novoIdPasso } from '../telas/cadastro/rascunho-utilitarios.ts';

export const CHAVE_RASCUNHO = 'zamp.procedimentos.rascunho.v1';
const VERSAO = 1;
const ACOES: AcaoPasso[] = ['abrir', 'clicar', 'selecionar', 'preencher', 'observar'];

export interface RascunhoGuardado {
  rascunho: Rascunho;
  /** Instante da última gravação (ISO 8601). */
  em: string;
}

type Obj = Record<string, unknown>;

const ehObjeto = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const texto = (v: unknown): string => (typeof v === 'string' ? v : '');
const textoOuNulo = (v: unknown): string | null => (typeof v === 'string' && v !== '' ? v : null);
const lista = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];

function lerOrigem(v: unknown): OrigemRascunho {
  if (ehObjeto(v)) {
    if (v.tipo === 'modelo' && typeof v.nome === 'string') return { tipo: 'modelo', nome: v.nome };
    if (v.tipo === 'copia' && typeof v.nome === 'string') return { tipo: 'copia', nome: v.nome };
    if (v.tipo === 'ia' && typeof v.nome === 'string') return { tipo: 'ia', nome: v.nome };
  }
  return { tipo: 'branco' };
}

function lerPasso(v: unknown): PassoRascunho | null {
  if (!ehObjeto(v)) return null;
  const acao = ACOES.includes(v.acao as AcaoPasso) ? (v.acao as AcaoPasso) : 'clicar';
  const validacao: ValidacaoPasso = v.validacao === 'PENDENTE' ? 'PENDENTE' : 'INFERIDO';
  return {
    id: novoIdPasso(),
    titulo: texto(v.titulo),
    descricao: texto(v.descricao),
    acao,
    valor: textoOuNulo(v.valor),
    observacao: textoOuNulo(v.observacao),
    validacao,
  };
}

/**
 * Lê o rascunho guardado. Devolve `null` se não houver, se estiver corrompido, se o formato for
 * inesperado, se o armazenamento estiver indisponível ou se o rascunho estiver vazio. Nunca lança.
 */
export function lerRascunhoGuardado(): RascunhoGuardado | null {
  const bruto = lerJson(CHAVE_RASCUNHO);
  if (!ehObjeto(bruto) || bruto.versao !== VERSAO) return null;
  const { em, rascunho: r } = bruto;
  if (typeof em !== 'string' || Number.isNaN(Date.parse(em)) || !ehObjeto(r)) return null;
  if (!Array.isArray(r.passos)) return null;
  const passos = r.passos.map(lerPasso).filter((p): p is PassoRascunho => p !== null);
  const rascunho: Rascunho = {
    nome: texto(r.nome),
    objetivo: texto(r.objetivo),
    sistema: texto(r.sistema),
    categoria: texto(r.categoria),
    pre_requisitos: lista(r.pre_requisitos),
    lacunas: lista(r.lacunas),
    palavras_chave: lista(r.palavras_chave),
    passos,
    origem: lerOrigem(r.origem),
  };
  if (rascunhoEstaVazio(rascunho)) return null;
  return { rascunho, em };
}

/**
 * Guarda o rascunho (sobrescreve o anterior). Rascunho vazio não é gravado.
 * Retorna `false` se não gravou (vazio ou navegador sem armazenamento).
 */
export function guardarRascunho(rascunho: Rascunho, agora: Date = new Date()): boolean {
  if (rascunhoEstaVazio(rascunho)) return false;
  return gravarJson(CHAVE_RASCUNHO, {
    versao: VERSAO,
    em: agora.toISOString(),
    rascunho: {
      nome: rascunho.nome,
      objetivo: rascunho.objetivo,
      sistema: rascunho.sistema,
      categoria: rascunho.categoria,
      pre_requisitos: rascunho.pre_requisitos,
      lacunas: rascunho.lacunas,
      palavras_chave: rascunho.palavras_chave,
      passos: rascunho.passos.map((p) => ({
        titulo: p.titulo,
        descricao: p.descricao,
        acao: p.acao,
        valor: p.valor,
        observacao: p.observacao,
        validacao: p.validacao,
      })),
      origem: rascunho.origem,
    },
  });
}

/** Apaga o rascunho guardado (ao descartar ou salvar). Não lança se o armazenamento falhar. */
export function limparRascunhoGuardado(): void {
  removerJson(CHAVE_RASCUNHO);
}
