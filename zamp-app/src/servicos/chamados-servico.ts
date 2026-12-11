/**
 * Serviço de chamados da loja (leitura e escrita, assíncrono)
 *
 * Fase atual: gravação no navegador (chave versionada zamp.chamados.v1). No primeiro uso,
 * ou se o armazenamento estiver corrompido, os dados vêm de src/dados/chamados.json (fictícios).
 * Fase de back-end: só a implementação deste módulo muda; as telas usam as funções exportadas.
 *
 * Regras: número, item e data obrigatórios; data real em AAAA-MM-DD; número único por loja
 * (sem diferenciar maiúsculas de minúsculas). O chamado não tem situação.
 */

import type { Chamado } from '../tipos/chamado.ts';
import { ehDataIsoValida } from '../utilitarios/data-iso.ts';
import { gravarJson, lerJson } from './armazenamento-local.ts';
import chamadosData from '../dados/chamados.json';

/** Dados de um chamado sem o id (o id é gerado pelo serviço). */
export type DadosChamado = Omit<Chamado, 'id'>;

/** Mensagem de erro por campo. Objeto vazio = dados válidos. */
export type ErrosValidacaoChamado = Partial<Record<keyof DadosChamado, string>>;

/** Erro lançado por criarChamado/atualizarChamado quando os dados não passam na validação. */
export class ErroValidacaoChamado extends Error {
  readonly campos: ErrosValidacaoChamado;

  constructor(campos: ErrosValidacaoChamado) {
    super('Os dados do chamado não são válidos.');
    this.name = 'ErroValidacaoChamado';
    this.campos = campos;
  }
}

/** Chave versionada no navegador. Trocar a versão se o formato mudar. */
export const CHAVE_CHAMADOS = 'zamp.chamados.v1';

export const LIMITES_CHAMADO = {
  numero: 20,
  item: 80,
} as const;

export const MENSAGEM_NUMERO_DUPLICADO = 'Já existe um chamado com este número nesta loja.';

const chamadosIniciais = chamadosData as Chamado[];

function ehLista(v: unknown): v is Chamado[] {
  return (
    Array.isArray(v) &&
    v.every(
      (c) =>
        typeof c === 'object' &&
        c !== null &&
        typeof (c as Record<string, unknown>).id === 'string' &&
        typeof (c as Record<string, unknown>).loja_id === 'string' &&
        typeof (c as Record<string, unknown>).numero === 'string' &&
        typeof (c as Record<string, unknown>).item === 'string' &&
        typeof (c as Record<string, unknown>).data === 'string',
    )
  );
}

function lerChamados(): Chamado[] {
  const gravado = lerJson(CHAVE_CHAMADOS);
  const lista = ehLista(gravado) ? gravado : chamadosIniciais;
  return lista.map((c) => ({ ...c }));
}

function gravar(chamados: Chamado[]): void {
  if (!gravarJson(CHAVE_CHAMADOS, chamados)) {
    throw new Error('Não foi possível salvar no navegador.');
  }
}

function gerarId(existentes: ReadonlySet<string>): string {
  let id: string;
  do {
    id =
      globalThis.crypto?.randomUUID?.() ??
      `chamado-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  } while (existentes.has(id));
  return id;
}

const aparar = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');

function normalizar(dados: DadosChamado): DadosChamado {
  return {
    loja_id: aparar(dados.loja_id),
    numero: aparar(dados.numero),
    item: aparar(dados.item),
    data: aparar(dados.data),
  };
}

/**
 * Valida os dados de um chamado (após aparar os textos).
 * `idIgnorado` é o id do chamado em edição, para não contar como duplicado de si mesmo.
 * Retorna a mensagem de cada campo inválido; objeto vazio = válido.
 */
export function validarChamado(dados: DadosChamado, idIgnorado?: string): ErrosValidacaoChamado {
  const d = normalizar(dados);
  const erros: ErrosValidacaoChamado = {};

  if (!d.loja_id) erros.loja_id = 'Informe o id da loja.';

  if (!d.numero) erros.numero = 'Informe o número do chamado.';
  else if (d.numero.length > LIMITES_CHAMADO.numero) {
    erros.numero = `Use no máximo ${LIMITES_CHAMADO.numero} caracteres.`;
  } else {
    const chave = d.numero.toLocaleLowerCase('pt-BR');
    const duplicado = lerChamados().some(
      (c) =>
        c.loja_id === d.loja_id &&
        c.id !== idIgnorado &&
        c.numero.trim().toLocaleLowerCase('pt-BR') === chave,
    );
    if (duplicado) erros.numero = MENSAGEM_NUMERO_DUPLICADO;
  }

  if (!d.item) erros.item = 'Escolha o item do checklist.';
  else if (d.item.length > LIMITES_CHAMADO.item) {
    erros.item = `Use no máximo ${LIMITES_CHAMADO.item} caracteres.`;
  }

  if (!d.data || !ehDataIsoValida(d.data)) erros.data = 'Informe uma data válida.';

  return erros;
}

function validarOuFalhar(dados: DadosChamado, idIgnorado?: string): DadosChamado {
  const erros = validarChamado(dados, idIgnorado);
  if (Object.keys(erros).length > 0) throw new ErroValidacaoChamado(erros);
  return normalizar(dados);
}

/** Todos os chamados de todas as lojas (para a lista de Lojas). */
export async function listarChamados(): Promise<Chamado[]> {
  return lerChamados();
}

/** Chamados da loja, por data e depois por número. */
export async function listarChamadosDaLoja(lojaId: string): Promise<Chamado[]> {
  return lerChamados()
    .filter((c) => c.loja_id === lojaId)
    .sort(
      (a, b) =>
        a.data.localeCompare(b.data) ||
        a.numero.localeCompare(b.numero, 'pt-BR', { numeric: true }),
    );
}

/** Cria o chamado com id único. Rejeita com ErroValidacaoChamado se os dados forem inválidos. */
export async function criarChamado(
  lojaId: string,
  dados: Omit<DadosChamado, 'loja_id'>,
): Promise<Chamado> {
  const normal = validarOuFalhar({ ...dados, loja_id: lojaId });
  const chamados = lerChamados();
  const chamado: Chamado = { id: gerarId(new Set(chamados.map((c) => c.id))), ...normal };
  gravar([...chamados, chamado]);
  return { ...chamado };
}

/**
 * Substitui número, item e data do chamado (id e loja são mantidos).
 * Rejeita se o chamado não existir ou com ErroValidacaoChamado se os dados forem inválidos.
 */
export async function atualizarChamado(
  id: string,
  dados: Omit<DadosChamado, 'loja_id'>,
): Promise<Chamado> {
  const chamados = lerChamados();
  const indice = chamados.findIndex((c) => c.id === id);
  const original = chamados[indice];
  if (!original) throw new Error('Chamado não encontrado.');
  const normal = validarOuFalhar({ ...dados, loja_id: original.loja_id }, id);
  const chamado: Chamado = { id, ...normal };
  chamados[indice] = chamado;
  gravar(chamados);
  return { ...chamado };
}

/** Exclui o chamado. Id inexistente não faz nada. */
export async function excluirChamado(id: string): Promise<void> {
  const chamados = lerChamados();
  if (!chamados.some((c) => c.id === id)) return;
  gravar(chamados.filter((c) => c.id !== id));
}

/** Apaga todos os chamados da loja (usado ao excluir a loja). Síncrono para entrar na mesma rotina. */
export function excluirChamadosDaLoja(lojaId: string): void {
  const chamados = lerChamados();
  if (!chamados.some((c) => c.loja_id === lojaId)) return;
  gravar(chamados.filter((c) => c.loja_id !== lojaId));
}
