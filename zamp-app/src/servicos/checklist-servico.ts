/**
 * Serviço do checklist de abertura da loja (5.2; leitura e escrita, assíncrono)
 *
 * Fase atual: gravação no navegador (chave versionada zamp.checklists.v1, um objeto
 * { [lojaId]: itens }). No primeiro uso, ou se o armazenamento estiver corrompido, os dados vêm
 * de src/dados/checklists.json (fictícios). Loja sem entrada = checklist não gerado.
 * Fase de back-end: só a implementação deste módulo muda; as telas usam as funções exportadas.
 *
 * Regras: modelo único de 9 itens (sem adicionar, remover ou regerar); só a situação, o prazo e a
 * observação de cada item mudam, e cada alteração atualiza "atualizado_em" (único histórico).
 * Excluir o checklist exclui também os chamados da loja, que dependem dele.
 */

import type { ItemChecklist, SituacaoChecklist } from '../tipos/ficha-loja.ts';
import { SITUACOES_CHECKLIST } from '../tipos/ficha-loja.ts';
import {
  MENSAGEM_OBSERVACAO_LONGA,
  MENSAGEM_PRAZO_INVALIDO,
  MODELO_CHECKLIST,
  LIMITE_OBSERVACAO,
} from '../utilitarios/checklist-regras.ts';
import { ehDataIsoValida, hojeISOLocal } from '../utilitarios/data-iso.ts';
import { gravarJson, lerJson } from './armazenamento-local.ts';
import { excluirChamadosDaLoja, listarChamadosDaLoja } from './chamados-servico.ts';
import checklistsData from '../dados/checklists.json';

/** Chave versionada no navegador. Trocar a versão se o formato mudar. */
export const CHAVE_CHECKLISTS = 'zamp.checklists.v1';

type Mapa = Record<string, ItemChecklist[]>;

/** Campos editáveis pelo modal "Editar item". Prazo em AAAA-MM-DD ('' ou ausente = sem prazo). */
export interface DadosItemChecklist {
  prazo?: string;
  observacao?: string;
}

export type ErrosValidacaoItem = Partial<Record<keyof DadosItemChecklist, string>>;

/** Erro lançado por atualizarItemChecklist quando os dados não passam na validação. */
export class ErroValidacaoChecklist extends Error {
  readonly campos: ErrosValidacaoItem;

  constructor(campos: ErrosValidacaoItem) {
    super('Os dados do item não são válidos.');
    this.name = 'ErroValidacaoChecklist';
    this.campos = campos;
  }
}

const SITUACOES_VALIDAS = new Set<string>(SITUACOES_CHECKLIST.map(([s]) => s));

const iniciais = checklistsData as Mapa;

function ehItem(v: unknown): v is ItemChecklist {
  if (typeof v !== 'object' || v === null) return false;
  const i = v as Record<string, unknown>;
  return (
    typeof i.id === 'string' &&
    typeof i.titulo === 'string' &&
    typeof i.situacao === 'string' &&
    SITUACOES_VALIDAS.has(i.situacao)
  );
}

function ehMapa(v: unknown): v is Mapa {
  return (
    typeof v === 'object' &&
    v !== null &&
    !Array.isArray(v) &&
    Object.values(v).every((l) => Array.isArray(l) && l.every(ehItem))
  );
}

function copiar(mapa: Mapa): Mapa {
  return Object.fromEntries(Object.entries(mapa).map(([k, l]) => [k, l.map((i) => ({ ...i }))]));
}

function ler(): Mapa {
  const gravado = lerJson(CHAVE_CHECKLISTS);
  return copiar(ehMapa(gravado) ? gravado : iniciais);
}

function gravar(mapa: Mapa): void {
  if (!gravarJson(CHAVE_CHECKLISTS, mapa)) {
    throw new Error('Não foi possível salvar no navegador.');
  }
}

/** Checklist da loja; lista vazia = checklist ainda não gerado. */
export async function obterChecklistDaLoja(lojaId: string): Promise<ItemChecklist[]> {
  return ler()[lojaId] ?? [];
}

/**
 * Gera o checklist com os 9 itens do modelo (pendentes, sem prazo). Se a loja já tem checklist,
 * devolve o existente sem alterá-lo (não regera).
 */
export async function gerarChecklist(
  lojaId: string,
  hoje: string = hojeISOLocal(),
): Promise<ItemChecklist[]> {
  const mapa = ler();
  const existente = mapa[lojaId];
  if (existente && existente.length > 0) return existente;
  const itens: ItemChecklist[] = MODELO_CHECKLIST.map((m) => ({
    id: m.id,
    titulo: m.titulo,
    situacao: 'pendente',
    atualizado_em: hoje,
    ...(m.depende_de ? { depende_de: m.depende_de } : {}),
  }));
  mapa[lojaId] = itens;
  gravar(mapa);
  return itens.map((i) => ({ ...i }));
}

function alterarItem(
  lojaId: string,
  itemId: string,
  alterar: (item: ItemChecklist) => ItemChecklist,
): ItemChecklist {
  const mapa = ler();
  const itens = mapa[lojaId];
  const indice = itens ? itens.findIndex((i) => i.id === itemId) : -1;
  const original = itens?.[indice];
  if (!itens || !original) throw new Error('Item do checklist não encontrado.');
  const novo = alterar(original);
  itens[indice] = novo;
  gravar(mapa);
  return { ...novo };
}

/** Altera a situação do item (editada direto na linha) e atualiza "atualizado_em". */
export async function atualizarSituacaoItem(
  lojaId: string,
  itemId: string,
  situacao: SituacaoChecklist,
  hoje: string = hojeISOLocal(),
): Promise<ItemChecklist> {
  if (!SITUACOES_VALIDAS.has(situacao)) throw new Error('Situação inválida.');
  return alterarItem(lojaId, itemId, (i) => ({ ...i, situacao, atualizado_em: hoje }));
}

/** Valida prazo (AAAA-MM-DD real, opcional) e observação (até 200 caracteres). */
export function validarDadosItem(dados: DadosItemChecklist): ErrosValidacaoItem {
  const erros: ErrosValidacaoItem = {};
  const prazo = dados.prazo?.trim() ?? '';
  if (prazo !== '' && !ehDataIsoValida(prazo)) erros.prazo = MENSAGEM_PRAZO_INVALIDO;
  if ((dados.observacao ?? '').trim().length > LIMITE_OBSERVACAO) {
    erros.observacao = MENSAGEM_OBSERVACAO_LONGA;
  }
  return erros;
}

/**
 * Substitui prazo e observação do item e atualiza "atualizado_em".
 * Rejeita com ErroValidacaoChecklist se os dados forem inválidos.
 */
export async function atualizarItemChecklist(
  lojaId: string,
  itemId: string,
  dados: DadosItemChecklist,
  hoje: string = hojeISOLocal(),
): Promise<ItemChecklist> {
  const erros = validarDadosItem(dados);
  if (Object.keys(erros).length > 0) throw new ErroValidacaoChecklist(erros);
  const prazo = dados.prazo?.trim() ?? '';
  const observacao = dados.observacao?.trim() ?? '';
  return alterarItem(lojaId, itemId, (i) => {
    const { prazo: _p, observacao: _o, ...resto } = i;
    void _p;
    void _o;
    return {
      ...resto,
      ...(prazo ? { prazo } : {}),
      ...(observacao ? { observacao } : {}),
      atualizado_em: hoje,
    };
  });
}

/**
 * "Restaurar prazo calculado": remove o prazo digitado à mão; o item volta a usar o prazo
 * calculado pela regra (5.6) e deixa de aparecer como "Ajustado manualmente".
 */
export async function restaurarPrazoCalculado(
  lojaId: string,
  itemId: string,
  hoje: string = hojeISOLocal(),
): Promise<ItemChecklist> {
  return alterarItem(lojaId, itemId, (i) => {
    const { prazo: _p, ...resto } = i;
    void _p;
    return { ...resto, atualizado_em: hoje };
  });
}

/** Quantidade de chamados ligados ao checklist da loja (todos os chamados da loja). */
export async function contarChamadosLigados(lojaId: string): Promise<number> {
  return (await listarChamadosDaLoja(lojaId)).length;
}

/**
 * Exclui o checklist e também os chamados ligados a ele (que exigem checklist gerado).
 * Retorna quantos chamados foram excluídos. Loja sem checklist não faz nada.
 */
export async function excluirChecklist(lojaId: string): Promise<number> {
  const mapa = ler();
  if (!mapa[lojaId]) return 0;
  const chamados = await contarChamadosLigados(lojaId);
  const { [lojaId]: _removido, ...resto } = mapa;
  void _removido;
  gravar(resto);
  excluirChamadosDaLoja(lojaId);
  return chamados;
}

/** Apaga o checklist da loja sem mexer nos chamados (usado ao excluir a loja). Síncrono. */
export function excluirChecklistDaLoja(lojaId: string): void {
  const mapa = ler();
  if (!mapa[lojaId]) return;
  const { [lojaId]: _removido, ...resto } = mapa;
  void _removido;
  gravar(resto);
}
