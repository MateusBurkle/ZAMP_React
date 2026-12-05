/**
 * Serviço dos procedimentos do time (criados em "Novo procedimento").
 *
 * Regras do protótipo (procedimentos.referencia.js: `salvar` 137-148, `salvarDemo`, `carregarDemo`,
 * `linhaParaProc`): as mesmas 4 validações, na ordem, valem para "Salvar rascunho" e "Enviar para
 * revisão"; a linha gravada fica no INÍCIO da lista; o código é `DEMO-NNN` pela contagem + 1.
 * Diferenças decididas (D4, D6, D8): sem vídeo, sem `publicado`/`revisado_em`, sem `validado_*`;
 * id `time-<base36 do timestamp>` (sem dois-pontos, cabe na URL); chave versionada.
 * Fase de back-end: só este módulo muda (ver docs/contrato_frontend_backend.md, "Procedimentos do time").
 */

import type { Procedimento } from '../tipos/procedimento.ts';
import type { Rascunho } from '../telas/cadastro/rascunho-tipos.ts';
import { gravarJson, lerJson } from './armazenamento-local.ts';
import { obterNomeSistema } from './sistemas-servico.ts';

export const CHAVE_PROCEDIMENTOS_TIME = 'zamp.procedimentos.time.v1';

export type StatusTime = 'rascunho' | 'em_revisao';

export interface PassoLinha {
  titulo: string;
  descricao: string;
  acao: string;
  valor: string | null;
  observacao: string | null;
  validacao: string;
  tempo: number | null;
}

/** Linha gravada (snake_case, como a futura tabela `procedimentos`). */
export interface LinhaProcedimentoTime {
  id: string;
  codigo: string;
  nome: string;
  objetivo: string;
  sistema: string;
  categoria: string | null;
  pre_requisitos: string[];
  lacunas: string[];
  palavras_chave: string[];
  passos: PassoLinha[];
  status: StatusTime;
  origem: 'manual';
  criado_em: string;
  atualizado_em: string;
  versao: number;
}

export type CampoInvalido = 'nome' | 'sistema' | 'passo_titulo' | 'passos';

export interface ErroValidacao {
  campo: CampoInvalido;
  /** Só em `passo_titulo`: id local do passo sem título. */
  passoId?: string;
  mensagem: string;
}

export interface ResultadoValidacao {
  /** Primeiro erro na ordem do protótipo; `null` se válido. */
  primeiro: ErroValidacao | null;
  /** Todos os campos inválidos, para marcar na tela. */
  todos: ErroValidacao[];
}

export const MENSAGENS_VALIDACAO = {
  nome: 'Dê um nome ao procedimento',
  sistema: 'Escolha o sistema',
  passoSemTitulo: 'Há passos sem título',
  semPassos: 'Inclua pelo menos um passo',
} as const;

export type ResultadoSalvar =
  | { ok: true; linha: LinhaProcedimentoTime }
  | { ok: false; motivo: 'validacao'; erro: ErroValidacao; todos: ErroValidacao[] }
  | { ok: false; motivo: 'armazenamento' };

/** Validação pura. Ordem: nome, sistema, passos sem título, nenhum passo. */
export function validarRascunhoParaSalvar(r: Rascunho): ResultadoValidacao {
  const todos: ErroValidacao[] = [];
  if (!r.nome.trim()) todos.push({ campo: 'nome', mensagem: MENSAGENS_VALIDACAO.nome });
  if (!r.sistema) todos.push({ campo: 'sistema', mensagem: MENSAGENS_VALIDACAO.sistema });
  for (const p of r.passos) {
    if (!p.titulo.trim()) {
      todos.push({
        campo: 'passo_titulo',
        passoId: p.id,
        mensagem: MENSAGENS_VALIDACAO.passoSemTitulo,
      });
    }
  }
  if (r.passos.length === 0) {
    todos.push({ campo: 'passos', mensagem: MENSAGENS_VALIDACAO.semPassos });
  }
  return { primeiro: todos[0] ?? null, todos };
}

/* ---------- armazenamento ---------- */

function ehLinha(v: unknown): v is LinhaProcedimentoTime {
  if (typeof v !== 'object' || v === null) return false;
  const l = v as Record<string, unknown>;
  return (
    typeof l.id === 'string' &&
    typeof l.codigo === 'string' &&
    typeof l.nome === 'string' &&
    typeof l.sistema === 'string' &&
    Array.isArray(l.passos) &&
    (l.status === 'rascunho' || l.status === 'em_revisao')
  );
}

/** Lista as linhas gravadas (mais novo primeiro). Dado ausente ou corrompido vira lista vazia. */
export function listarProcedimentosDoTime(): LinhaProcedimentoTime[] {
  const v = lerJson(CHAVE_PROCEDIMENTOS_TIME);
  return Array.isArray(v) ? v.filter(ehLinha) : [];
}

export function obterProcedimentoDoTimePorId(id: string): LinhaProcedimentoTime | undefined {
  return listarProcedimentosDoTime().find((l) => l.id === id);
}

/** Exclui a linha. Retorna `false` se o navegador recusar a gravação; id inexistente é `true`. */
export function excluirProcedimentoDoTime(id: string): boolean {
  const lista = listarProcedimentosDoTime();
  if (!lista.some((l) => l.id === id)) return true;
  return gravarJson(
    CHAVE_PROCEDIMENTOS_TIME,
    lista.filter((l) => l.id !== id),
  );
}

function proximoCodigo(lista: readonly LinhaProcedimentoTime[]): string {
  // Contagem + 1 (protótipo); o maior número já usado evita repetir código depois de excluir.
  const maior = lista.reduce((m, l) => {
    const n = /^DEMO-(\d+)$/.exec(l.codigo);
    return n ? Math.max(m, Number(n[1])) : m;
  }, 0);
  return `DEMO-${String(Math.max(lista.length, maior) + 1).padStart(3, '0')}`;
}

function proximoId(lista: readonly LinhaProcedimentoTime[], agora: Date): string {
  const usados = new Set(lista.map((l) => l.id));
  let t = agora.getTime();
  while (usados.has(`time-${t.toString(36)}`)) t += 1;
  return `time-${t.toString(36)}`;
}

type CamposEditaveis = Pick<
  LinhaProcedimentoTime,
  | 'nome'
  | 'objetivo'
  | 'sistema'
  | 'categoria'
  | 'pre_requisitos'
  | 'lacunas'
  | 'palavras_chave'
  | 'passos'
>;

/** Campos gravados a partir do rascunho (texto aparado, listas sem itens vazios). */
function montarCampos(r: Rascunho): CamposEditaveis {
  return {
    nome: r.nome.trim(),
    objetivo: r.objetivo.trim(),
    sistema: r.sistema,
    categoria: r.categoria.trim() || null,
    pre_requisitos: r.pre_requisitos.map((x) => x.trim()).filter(Boolean),
    lacunas: r.lacunas.map((x) => x.trim()).filter(Boolean),
    palavras_chave: [...r.palavras_chave],
    passos: r.passos.map((p) => ({
      titulo: p.titulo.trim(),
      descricao: (p.descricao || '').trim(),
      acao: p.acao,
      valor: p.valor?.trim() || null,
      observacao: p.observacao?.trim() || null,
      validacao: p.validacao,
      tempo: null,
    })),
  };
}

/** Valida e grava o rascunho como procedimento do time (novo, no início da lista). Nunca lança. */
export function salvarProcedimentoDoTime(
  r: Rascunho,
  status: StatusTime,
  agora: Date = new Date(),
): ResultadoSalvar {
  const { primeiro, todos } = validarRascunhoParaSalvar(r);
  if (primeiro) return { ok: false, motivo: 'validacao', erro: primeiro, todos };

  const lista = listarProcedimentosDoTime();
  const iso = agora.toISOString();
  const linha: LinhaProcedimentoTime = {
    ...montarCampos(r),
    id: proximoId(lista, agora),
    codigo: proximoCodigo(lista),
    status,
    origem: 'manual',
    criado_em: iso,
    atualizado_em: iso,
    versao: 1,
  };
  if (!gravarJson(CHAVE_PROCEDIMENTOS_TIME, [linha, ...lista])) {
    return { ok: false, motivo: 'armazenamento' };
  }
  return { ok: true, linha };
}

export type ResultadoAtualizar = ResultadoSalvar | { ok: false; motivo: 'inexistente' };

/**
 * Edição (T5b): valida e grava uma NOVA VERSÃO da linha `id`. Mantém `id`, `codigo`, `criado_em`,
 * `origem` e a posição na lista; soma 1 em `versao`; atualiza `atualizado_em`; define `status`
 * (rascunho ou em_revisao, conforme o botão). Nunca lança.
 */
export function atualizarProcedimentoDoTime(
  id: string,
  r: Rascunho,
  status: StatusTime,
  agora: Date = new Date(),
): ResultadoAtualizar {
  const { primeiro, todos } = validarRascunhoParaSalvar(r);
  if (primeiro) return { ok: false, motivo: 'validacao', erro: primeiro, todos };

  const lista = listarProcedimentosDoTime();
  const anterior = lista.find((l) => l.id === id);
  if (!anterior) return { ok: false, motivo: 'inexistente' };

  const linha: LinhaProcedimentoTime = {
    ...montarCampos(r),
    id: anterior.id,
    codigo: anterior.codigo,
    status,
    origem: anterior.origem,
    criado_em: anterior.criado_em,
    atualizado_em: agora.toISOString(),
    versao: (Number.isFinite(anterior.versao) ? anterior.versao : 0) + 1,
  };
  if (
    !gravarJson(
      CHAVE_PROCEDIMENTOS_TIME,
      lista.map((l) => (l.id === id ? linha : l)),
    )
  ) {
    return { ok: false, motivo: 'armazenamento' };
  }
  return { ok: true, linha };
}

/* ---------- conversão para o tipo do React ---------- */

function formatarTempo(seg: number): string {
  const t = Math.max(0, Math.floor(seg));
  const dois = (n: number) => String(n).padStart(2, '0');
  return `${dois(Math.floor(t / 3600))}:${dois(Math.floor((t % 3600) / 60))}:${dois(t % 60)}`;
}

/** `linhaParaProc` do protótipo: sistema fora da lista vira 'outro'; mapa de campos em inglês. */
export function linhaParaProcedimento(l: LinhaProcedimentoTime): Procedimento {
  const sistema = l.sistema || 'outro';
  const nomeSistema = obterNomeSistema(sistema);
  return {
    id: l.id,
    time: true,
    ia: true,
    status: l.status,
    codigo: l.codigo,
    system: sistema,
    name: l.nome,
    objective: l.objetivo || '',
    category: l.categoria || '',
    subcategory: '',
    prerequisites: [...(l.pre_requisitos ?? [])],
    gaps: [...(l.lacunas ?? [])],
    keywords: [...(l.palavras_chave ?? [])],
    decisions: [],
    path: [nomeSistema, l.categoria || 'Criado pela equipe'],
    screens: [],
    videos: [],
    sources: ['Criado pela equipe'],
    reviewedAt: (l.atualizado_em || l.criado_em || '').slice(0, 10),
    origem: l.origem,
    criado_em: l.criado_em,
    atualizado_em: l.atualizado_em,
    versao: l.versao,
    steps: (l.passos ?? []).map((p, i) => ({
      id: `s${i + 1}`,
      title: p.titulo,
      body: p.descricao,
      action: p.acao,
      value: p.valor ?? undefined,
      note: p.observacao ?? undefined,
      validation: p.validacao || 'PENDENTE',
      time:
        typeof p.tempo === 'number' && Number.isFinite(p.tempo)
          ? formatarTempo(p.tempo)
          : undefined,
    })),
  };
}
