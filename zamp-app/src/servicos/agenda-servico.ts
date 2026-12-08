/**
 * Serviço da agenda de fornecedores (5.4; leitura e escrita, assíncrono)
 *
 * Fase atual: gravação no navegador (chave versionada zamp.agenda.v1, lista de agendamentos).
 * No primeiro uso, ou se o armazenamento estiver corrompido, os dados vêm de
 * src/dados/agenda.json (fictícios). A agenda é a fonte única dos agendamentos: o cartão
 * Fornecedores da ficha da loja deriva dela.
 * Fase de back-end: só a implementação deste módulo muda; as telas usam as funções exportadas.
 */

import type {
  Agendamento,
  CatalogoAgenda,
  DadosAgendamento,
  ErrosAgendamento,
} from '../tipos/agenda.ts';
import { SITUACOES_FORNECEDOR, type SituacaoFornecedor } from '../tipos/ficha-loja.ts';
import { aplicarRegraSituacao, validarAgendamento } from '../utilitarios/agenda-regras.ts';
import { gravarJson, lerJson } from './armazenamento-local.ts';
import agendaData from '../dados/agenda.json';

/** Chave versionada no navegador. Trocar a versão se o formato mudar. */
export const CHAVE_AGENDA = 'zamp.agenda.v1';

/** Erro lançado quando os dados não passam na validação (ou quando a situação exige data). */
export class ErroValidacaoAgenda extends Error {
  readonly campos: ErrosAgendamento;

  constructor(campos: ErrosAgendamento) {
    super('Os dados do agendamento não são válidos.');
    this.name = 'ErroValidacaoAgenda';
    this.campos = campos;
  }
}

const SITUACOES_VALIDAS = new Set<string>(SITUACOES_FORNECEDOR.map(([s]) => s));
const iniciais = agendaData.agendamentos as Agendamento[];

function ehAgendamento(v: unknown): v is Agendamento {
  if (typeof v !== 'object' || v === null) return false;
  const a = v as Record<string, unknown>;
  return (
    typeof a.id === 'string' &&
    typeof a.lojaId === 'string' &&
    typeof a.fornecedor === 'string' &&
    typeof a.servico === 'string' &&
    typeof a.situacao === 'string' &&
    SITUACOES_VALIDAS.has(a.situacao)
  );
}

function copiar(lista: readonly Agendamento[]): Agendamento[] {
  return lista.map((a) => ({ ...a }));
}

function ler(): Agendamento[] {
  const gravado = lerJson(CHAVE_AGENDA);
  return copiar(Array.isArray(gravado) && gravado.every(ehAgendamento) ? gravado : iniciais);
}

function gravar(lista: Agendamento[]): void {
  if (!gravarJson(CHAVE_AGENDA, lista)) throw new Error('Não foi possível salvar no navegador.');
}

/** Fornecedores e montadoras disponíveis nos filtros e no modal (catálogo fictício fixo). */
export async function obterCatalogoAgenda(): Promise<CatalogoAgenda> {
  return {
    fornecedores: [...agendaData.fornecedores],
    montadoras: [...agendaData.montadoras],
  };
}

export async function listarAgendamentos(): Promise<Agendamento[]> {
  return ler();
}

export async function listarAgendamentosDaLoja(lojaId: string): Promise<Agendamento[]> {
  return ler().filter((a) => a.lojaId === lojaId);
}

function proximoId(lista: readonly Agendamento[]): string {
  const maior = lista.reduce((m, a) => {
    const n = /^ag-(\d+)$/.exec(a.id);
    return n ? Math.max(m, Number(n[1])) : m;
  }, 0);
  return `ag-${String(maior + 1).padStart(3, '0')}`;
}

/** Monta o registro aplicando a regra de situação (data em "A agendar" vira "Agendado"). */
function montar(id: string, dados: DadosAgendamento): Agendamento {
  const erros = validarAgendamento(dados);
  if (Object.keys(erros).length > 0) throw new ErroValidacaoAgenda(erros);
  const { situacao, data } = aplicarRegraSituacao(dados.situacao, dados.data);
  const montadora = dados.montadora?.trim() ?? '';
  const observacao = dados.observacao?.trim() ?? '';
  return {
    id,
    lojaId: dados.lojaId.trim(),
    fornecedor: dados.fornecedor.trim(),
    ...(montadora ? { montadora } : {}),
    servico: dados.servico.trim(),
    ...(data ? { data } : {}),
    situacao,
    ...(observacao ? { observacao } : {}),
  };
}

export async function criarAgendamento(dados: DadosAgendamento): Promise<Agendamento> {
  const lista = ler();
  const novo = montar(proximoId(lista), dados);
  lista.push(novo);
  gravar(lista);
  return { ...novo };
}

export async function atualizarAgendamento(
  id: string,
  dados: DadosAgendamento,
): Promise<Agendamento> {
  const lista = ler();
  const indice = lista.findIndex((a) => a.id === id);
  if (indice < 0) throw new Error('Agendamento não encontrado.');
  const novo = montar(id, dados);
  lista[indice] = novo;
  gravar(lista);
  return { ...novo };
}

/**
 * Altera a situação direto na linha. Para "Agendado" e "Concluído" o item precisa ter data
 * (rejeita com ErroValidacaoAgenda; a data se informa em "Editar"). Para "A agendar" a data é
 * removida (o item vai para "Sem data").
 */
export async function atualizarSituacaoAgendamento(
  id: string,
  situacao: SituacaoFornecedor,
): Promise<Agendamento> {
  if (!SITUACOES_VALIDAS.has(situacao)) throw new Error('Situação inválida.');
  const lista = ler();
  const indice = lista.findIndex((a) => a.id === id);
  const atual = lista[indice];
  if (!atual) throw new Error('Agendamento não encontrado.');
  if (situacao !== 'a_agendar' && !atual.data) {
    throw new ErroValidacaoAgenda({ data: 'Informe a data em Editar para Agendado ou Concluído.' });
  }
  const { data: _data, ...resto } = atual;
  void _data;
  const novo: Agendamento =
    situacao === 'a_agendar' ? { ...resto, situacao } : { ...atual, situacao };
  lista[indice] = novo;
  gravar(lista);
  return { ...novo };
}

export async function excluirAgendamento(id: string): Promise<void> {
  const lista = ler();
  if (!lista.some((a) => a.id === id)) return;
  gravar(lista.filter((a) => a.id !== id));
}
