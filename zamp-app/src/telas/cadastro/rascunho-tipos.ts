/**
 * Modelo de dados do rascunho de "Novo procedimento".
 * Referência: procedimentos.referencia.js (procParaRascunho, passoVazio, novoVazio).
 * Sem vídeo (D4) e sem "CONFIRMADO" (D6): quem cria só marca Inferido ou Pendente.
 * O `id` do passo é local (chave do React e foco); a T3 não precisa gravá-lo.
 */

import type { AcaoModelo } from './modelos-procedimento.ts';

export type AcaoPasso = AcaoModelo;
export type ValidacaoPasso = 'INFERIDO' | 'PENDENTE';

export interface PassoRascunho {
  id: string;
  titulo: string;
  descricao: string;
  acao: AcaoPasso;
  valor: string | null;
  observacao: string | null;
  validacao: ValidacaoPasso;
}

/** Origem do rascunho; o banner do editor muda conforme ela. */
export type OrigemRascunho =
  | { tipo: 'branco' }
  | { tipo: 'modelo'; nome: string }
  | { tipo: 'copia'; nome: string }
  /** Preenchido pelo Upload inteligente depois de aprovado na prévia; `nome` é o arquivo. */
  | { tipo: 'ia'; nome: string }
  /** Edição de um procedimento do time já salvo (T5b); nunca é gravada como rascunho automático. */
  | { tipo: 'edicao'; nome: string };

export interface Rascunho {
  nome: string;
  objetivo: string;
  /** Id de um sistema de sistemas.json, 'outro' ou '' (não escolhido). */
  sistema: string;
  categoria: string;
  pre_requisitos: string[];
  lacunas: string[];
  palavras_chave: string[];
  passos: PassoRascunho[];
  origem: OrigemRascunho;
}

/** Listas de texto editáveis do rascunho. */
export type ChaveLista = 'pre_requisitos' | 'lacunas';
