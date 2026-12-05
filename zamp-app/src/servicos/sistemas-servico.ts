/**
 * Serviço de sistemas (leitura apenas, sem armazenamento local)
 *
 * Carrega a lista de sistemas do arquivo src/dados/sistemas.json.
 * Enriquece os dados com procedimentos, gravações e contagem de passos.
 */

import type { Sistema } from '../tipos/loja.ts';
import type { Procedimento } from '../tipos/procedimento.ts';
import sistemasData from '../dados/sistemas.json';
import { obterTodosProcedimentos } from './procedimentos-servico.ts';

/** Status de validação dos passos de um sistema */
export interface ValidacaoSistema {
  CONFIRMADO: number;
  INFERIDO: number;
  PENDENTE: number;
}

/** Sistema enriquecido com procedimentos e dados de gravação */
export interface SistemaEnriquecido extends Sistema {
  procedimentos: Procedimento[];
  validacao: ValidacaoSistema;
  totalProcedimentos: number;
  totalGravacoes: number;
}

/** Normaliza string removendo acentos e convertendo para minúsculas */
function normalizar(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

/** Calcula status de validação de um sistema baseado nos procedimentos */
function calcularValidacao(procedimentos: Procedimento[]): ValidacaoSistema {
  const validacao: ValidacaoSistema = {
    CONFIRMADO: 0,
    INFERIDO: 0,
    PENDENTE: 0,
  };

  procedimentos.forEach((proc) => {
    proc.steps?.forEach((passo) => {
      const status = (passo.validation || 'PENDENTE') as keyof ValidacaoSistema;
      if (status in validacao) {
        validacao[status]++;
      }
    });
  });

  return validacao;
}

/** Nome de exibição do sistema (como o protótipo, W(id).name). Síncrona; cai no id se não achar. */
export function obterNomeSistema(id: string): string {
  return (sistemasData as Sistema[]).find((s) => s.id === id)?.name ?? id;
}

/**
 * Lista todos os sistemas disponíveis.
 * @returns Promise<Sistema[]> Array de sistemas
 */
export async function listarSistemas(): Promise<Sistema[]> {
  return Promise.resolve(sistemasData as Sistema[]);
}

/**
 * Lista todos os sistemas enriquecidos com procedimentos e validações.
 * @returns Promise<SistemaEnriquecido[]> Array de sistemas com dados calculados
 */
export async function listarSistemasEnriquecidos(): Promise<SistemaEnriquecido[]> {
  const sistemas = await listarSistemas();
  // Catálogo (33), como no protótipo (G + GX, com GX vazio)
  const procedimentos = obterTodosProcedimentos();

  const enriquecidos = sistemas.map((sistema) => {
    const procsSistema = procedimentos.filter((p) => p.system === sistema.id);
    const validacao = calcularValidacao(procsSistema);

    return {
      ...sistema,
      procedimentos: procsSistema,
      validacao,
      totalProcedimentos: procsSistema.length,
      totalGravacoes: 0, // Será calculado quando houver serviço de gravações
    };
  });

  // Ordem do protótipo (sysDados): mais procedimentos primeiro, depois nome em pt-BR
  return enriquecidos.sort(
    (a, b) =>
      b.totalProcedimentos - a.totalProcedimentos || a.name.localeCompare(b.name, 'pt-BR')
  );
}

/**
 * Busca um sistema pelo ID.
 * @param id ID do sistema
 * @returns Promise<Sistema | undefined> Sistema encontrado ou undefined
 */
export async function obterSistema(id: string): Promise<Sistema | undefined> {
  const sistemas = await listarSistemas();
  return sistemas.find((s) => s.id === id);
}

/**
 * Busca um sistema enriquecido pelo ID.
 * @param id ID do sistema
 * @returns Promise<SistemaEnriquecido | undefined> Sistema enriquecido ou undefined
 */
export async function obterSistemaEnriquecido(id: string): Promise<SistemaEnriquecido | undefined> {
  const sistemas = await listarSistemasEnriquecidos();
  return sistemas.find((s) => s.id === id);
}

/** Verifica se o sistema contém o termo no nome, propósito ou host (sem acentos). */
function correspondeAoTermo(s: Sistema, termo: string): boolean {
  const termoNorm = normalizar(termo);
  return normalizar(`${s.name} ${s.purpose || ''} ${s.host || ''}`).includes(termoNorm);
}

/**
 * Filtra sistemas por nome, propósito ou host (busca case-insensitive e sem acentos).
 * @param termo Termo de busca
 * @returns Promise<Sistema[]> Sistemas que contêm o termo
 */
export async function buscarSistemasPorNome(termo: string): Promise<Sistema[]> {
  const sistemas = await listarSistemas();
  return sistemas.filter((s) => correspondeAoTermo(s, termo));
}

/**
 * Filtra uma lista já carregada por termo e por presença de procedimentos
 * (mesma regra de sysGrade no protótipo). Síncrona, para uso direto na tela.
 */
export function filtrarSistemas<T extends SistemaEnriquecido>(
  sistemas: T[],
  opcoes: { termo?: string; procedimentos?: 'com' | 'sem' | '' }
): T[] {
  const termo = (opcoes.termo || '').trim();
  return sistemas.filter(
    (s) =>
      (!termo || correspondeAoTermo(s, termo)) &&
      (!opcoes.procedimentos ||
        (opcoes.procedimentos === 'com') === (s.totalProcedimentos > 0))
  );
}

/**
 * Filtra sistemas por tipo de procedimento.
 * @param tipo 'com' para com procedimentos, 'sem' para sem procedimentos
 * @returns Promise<SistemaEnriquecido[]> Sistemas filtrados
 */
export async function filtrarSistemasPorProcedimentos(
  tipo: 'com' | 'sem'
): Promise<SistemaEnriquecido[]> {
  const sistemas = await listarSistemasEnriquecidos();

  if (tipo === 'com') {
    return sistemas.filter((s) => s.totalProcedimentos > 0);
  } else {
    return sistemas.filter((s) => s.totalProcedimentos === 0);
  }
}
