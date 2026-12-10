/**
 * Serviço da entrega da loja (5.9; leitura e escrita, assíncrono)
 *
 * Fase atual: gravação no navegador (chave versionada zamp.entrega.v1, um registro por loja).
 * Sem registro (ou com armazenamento corrompido) a entrega começa vazia: nenhuma evidência,
 * todos os parceiros do catálogo fixo da Agenda (5.4) como Pendente e sem validação.
 * A situação geral nunca é gravada: é calculada (utilitarios/entrega-regras.ts). Se uma mudança
 * deixa a entrega fora de "Pronta para validar", a validação é descartada na própria gravação.
 * Fase de back-end: só a implementação deste módulo muda; as telas usam as funções exportadas.
 *
 * Apagar a loja apaga também o registro de entrega dela (excluirEntregaDaLoja, chamada por excluirLoja).
 */

import {
  SITUACOES_PARCEIRO,
  TIPOS_EVIDENCIA,
  type DadosEvidencia,
  type EntregaDaLoja,
  type ErrosEvidencia,
  type Evidencia,
  type PapelValidacao,
  type ParceiroEntrega,
  type ResumoEntrega,
  type SituacaoParceiro,
  type ValidacaoEntrega,
} from '../tipos/entrega.ts';
import { ehDataIsoValida, hojeISOLocal } from '../utilitarios/data-iso.ts';
import {
  ehPapelValido,
  normalizarValidacao,
  resumirEntrega,
  validarEvidencia,
  validarRegistroValidacao,
} from '../utilitarios/entrega-regras.ts';
import { obterCatalogoAgenda } from './agenda-servico.ts';
import { gravarJson, lerJson } from './armazenamento-local.ts';

/** Chave versionada no navegador. Trocar a versão se o formato mudar. */
export const CHAVE_ENTREGA = 'zamp.entrega.v1';

export class ErroValidacaoEvidencia extends Error {
  readonly campos: ErrosEvidencia;

  constructor(campos: ErrosEvidencia) {
    super('Os dados da evidência não são válidos.');
    this.name = 'ErroValidacaoEvidencia';
    this.campos = campos;
  }
}

export class ErroValidacaoEntrega extends Error {
  readonly campos: { papel?: string; data?: string; geral?: string };

  constructor(campos: { papel?: string; data?: string; geral?: string }) {
    super('Os dados da validação não são válidos.');
    this.name = 'ErroValidacaoEntrega';
    this.campos = campos;
  }
}

/** Formato gravado de uma loja. Parceiros só aparecem aqui depois de alterados. */
interface RegistroGravado {
  evidencias: Evidencia[];
  parceiros: Record<string, { situacao: SituacaoParceiro; atualizado_em?: string }>;
  validacao?: ValidacaoEntrega;
}

const TIPOS_VALIDOS = new Set<string>(TIPOS_EVIDENCIA.map(([t]) => t));
const SITUACOES_VALIDAS = new Set<string>(SITUACOES_PARCEIRO.map(([s]) => s));

function ehObjeto(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function ehEvidencia(v: unknown): v is Evidencia {
  if (!ehObjeto(v)) return false;
  return (
    typeof v.id === 'string' &&
    typeof v.titulo === 'string' &&
    typeof v.tipo === 'string' &&
    TIPOS_VALIDOS.has(v.tipo) &&
    typeof v.url === 'string' &&
    typeof v.data === 'string'
  );
}

function lerRegistro(bruto: unknown): RegistroGravado | null {
  if (
    !ehObjeto(bruto) ||
    !Array.isArray(bruto.evidencias) ||
    !bruto.evidencias.every(ehEvidencia)
  ) {
    return null;
  }
  if (!ehObjeto(bruto.parceiros)) return null;
  const parceiros: RegistroGravado['parceiros'] = {};
  for (const [nome, p] of Object.entries(bruto.parceiros)) {
    if (!ehObjeto(p) || typeof p.situacao !== 'string' || !SITUACOES_VALIDAS.has(p.situacao)) {
      return null;
    }
    const atualizado = typeof p.atualizado_em === 'string' ? p.atualizado_em : undefined;
    parceiros[nome] = {
      situacao: p.situacao as SituacaoParceiro,
      ...(atualizado ? { atualizado_em: atualizado } : {}),
    };
  }
  let validacao: ValidacaoEntrega | undefined;
  if (bruto.validacao !== undefined) {
    const v = bruto.validacao;
    if (!ehObjeto(v) || !ehPapelValido(v.papel) || typeof v.data !== 'string') return null;
    validacao = { papel: v.papel, data: v.data };
  }
  return {
    evidencias: bruto.evidencias.map((e) => ({ ...e })),
    parceiros,
    ...(validacao ? { validacao } : {}),
  };
}

function lerTudo(): Record<string, RegistroGravado> {
  const bruto = lerJson(CHAVE_ENTREGA);
  if (!ehObjeto(bruto)) return {};
  const tudo: Record<string, RegistroGravado> = {};
  for (const [lojaId, registro] of Object.entries(bruto)) {
    const valido = lerRegistro(registro);
    if (valido) tudo[lojaId] = valido;
  }
  return tudo;
}

function gravarTudo(tudo: Record<string, RegistroGravado>): void {
  if (!gravarJson(CHAVE_ENTREGA, tudo)) throw new Error('Não foi possível salvar no navegador.');
}

async function fornecedoresDoCatalogo(): Promise<string[]> {
  return (await obterCatalogoAgenda()).fornecedores;
}

function montar(registro: RegistroGravado | undefined, fornecedores: readonly string[]) {
  const parceiros: ParceiroEntrega[] = fornecedores.map((fornecedor) => {
    const gravado = registro?.parceiros[fornecedor];
    return {
      fornecedor,
      situacao: gravado?.situacao ?? 'pendente',
      ...(gravado?.atualizado_em ? { atualizado_em: gravado.atualizado_em } : {}),
    };
  });
  const entrega: EntregaDaLoja = {
    evidencias: (registro?.evidencias ?? []).map((e) => ({ ...e })),
    parceiros,
    ...(registro?.validacao ? { validacao: { ...registro.validacao } } : {}),
  };
  return normalizarValidacao(entrega);
}

/** Grava o registro da loja já normalizado (validação cai se a entrega deixou de estar pronta). */
async function salvar(
  lojaId: string,
  alterar: (registro: RegistroGravado) => void,
): Promise<EntregaDaLoja> {
  const fornecedores = await fornecedoresDoCatalogo();
  const tudo = lerTudo();
  const registro: RegistroGravado = tudo[lojaId] ?? { evidencias: [], parceiros: {} };
  alterar(registro);
  const normalizada = montar(registro, fornecedores);
  if (!normalizada.validacao) delete registro.validacao;
  tudo[lojaId] = registro;
  gravarTudo(tudo);
  return normalizada;
}

export async function obterEntregaDaLoja(lojaId: string): Promise<EntregaDaLoja> {
  return montar(lerTudo()[lojaId], await fornecedoresDoCatalogo());
}

/** Resumo da entrega para o cartão da ficha da loja. */
export async function obterResumoEntrega(lojaId: string): Promise<ResumoEntrega> {
  return resumirEntrega(await obterEntregaDaLoja(lojaId));
}

function proximoId(evidencias: readonly Evidencia[]): string {
  const maior = evidencias.reduce((m, e) => {
    const n = /^ev-(\d+)$/.exec(e.id);
    return n ? Math.max(m, Number(n[1])) : m;
  }, 0);
  return `ev-${String(maior + 1).padStart(3, '0')}`;
}

function dadosLimpos(dados: DadosEvidencia): DadosEvidencia {
  const erros = validarEvidencia(dados);
  if (Object.keys(erros).length > 0) throw new ErroValidacaoEvidencia(erros);
  return {
    titulo: dados.titulo.trim(),
    tipo: dados.tipo,
    url: dados.url.trim(),
    data: dados.data,
  };
}

export async function adicionarEvidencia(
  lojaId: string,
  dados: DadosEvidencia,
): Promise<EntregaDaLoja> {
  const limpos = dadosLimpos(dados);
  return salvar(lojaId, (r) => {
    r.evidencias.push({ id: proximoId(r.evidencias), ...limpos });
  });
}

export async function atualizarEvidencia(
  lojaId: string,
  id: string,
  dados: DadosEvidencia,
): Promise<EntregaDaLoja> {
  const limpos = dadosLimpos(dados);
  return salvar(lojaId, (r) => {
    const indice = r.evidencias.findIndex((e) => e.id === id);
    if (indice < 0) throw new Error('Evidência não encontrada.');
    r.evidencias[indice] = { id, ...limpos };
  });
}

export async function removerEvidencia(lojaId: string, id: string): Promise<EntregaDaLoja> {
  return salvar(lojaId, (r) => {
    r.evidencias = r.evidencias.filter((e) => e.id !== id);
  });
}

export async function atualizarSituacaoParceiro(
  lojaId: string,
  fornecedor: string,
  situacao: SituacaoParceiro,
  hoje: string = hojeISOLocal(),
): Promise<EntregaDaLoja> {
  if (!SITUACOES_VALIDAS.has(situacao)) throw new Error('Situação inválida.');
  if (!(await fornecedoresDoCatalogo()).includes(fornecedor)) {
    throw new Error('Fornecedor fora do catálogo da agenda.');
  }
  return salvar(lojaId, (r) => {
    const atual = r.parceiros[fornecedor];
    if ((atual?.situacao ?? 'pendente') === situacao) return;
    r.parceiros[fornecedor] = { situacao, atualizado_em: hoje };
  });
}

/** Registra a validação (papel e data). Só vale com a entrega em "Pronta para validar". */
export async function registrarValidacao(
  lojaId: string,
  papel: PapelValidacao | string,
  data: string,
): Promise<EntregaDaLoja> {
  const atual = await obterEntregaDaLoja(lojaId);
  const erros = validarRegistroValidacao(atual, { papel, data });
  if (Object.keys(erros).length > 0) throw new ErroValidacaoEntrega(erros);
  if (!ehDataIsoValida(data) || !ehPapelValido(papel)) throw new Error('Dados inválidos.');
  return salvar(lojaId, (r) => {
    r.validacao = { papel, data };
  });
}

/** Apaga o registro de entrega da loja (cascata de excluirLoja). Sem registro não faz nada. */
export function excluirEntregaDaLoja(lojaId: string): void {
  const tudo = lerTudo();
  if (!tudo[lojaId]) return;
  const { [lojaId]: _removido, ...resto } = tudo;
  void _removido;
  gravarTudo(resto);
}
