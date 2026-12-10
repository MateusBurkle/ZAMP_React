/**
 * Regras puras da entrega da loja (5.9): validação de link e de evidência, situação calculada,
 * contadores e validação por papel. Sem acesso a armazenamento nem a React.
 *
 * Datas internas em AAAA-MM-DD; digitadas e exibidas em DD/MM/AAAA (ver checklist-regras.ts).
 */

import {
  PAPEIS_VALIDACAO,
  TIPOS_EVIDENCIA,
  type DadosEvidencia,
  type EntregaDaLoja,
  type ErrosEvidencia,
  type PapelValidacao,
  type ParceiroEntrega,
  type ResumoEntrega,
  type SituacaoEntrega,
} from '../tipos/entrega.ts';
import { ehDataIsoValida } from './data-iso.ts';

export const LIMITE_TITULO_EVIDENCIA = 80;
export const LIMITE_URL = 500;

export const MENSAGEM_LINK_HTTPS = 'Informe um link que comece com https://';
export const MENSAGEM_LINK_CREDENCIAL = 'Remova usuário e senha do link. Informe só o endereço.';
export const AVISO_LINKS = 'Não cole links com senha ou token. Registre apenas links https.';

/** Função da empresa de cada fornecedor do catálogo fixo da Agenda (subtítulo da linha). */
export const FUNCAO_FORNECEDOR: Readonly<Record<string, string>> = {
  'Fornecedor X': 'Montadora',
  'Fornecedor Y': 'Rede e conectividade',
  'Fornecedor Z': 'Equipamentos',
};

/**
 * Valida o link de uma evidência. Retorna '' se válido. Aceita só https, rejeita usuário ou
 * senha embutidos (https://usuario:senha@host) e texto com espaços.
 */
export function validarLink(texto: string): string {
  const url = texto.trim();
  if (!/^https:\/\//i.test(url) || url.length > LIMITE_URL || /\s/.test(url)) {
    return MENSAGEM_LINK_HTTPS;
  }
  let analisada: URL;
  try {
    analisada = new URL(url);
  } catch {
    return MENSAGEM_LINK_HTTPS;
  }
  if (analisada.protocol !== 'https:' || analisada.hostname === '') return MENSAGEM_LINK_HTTPS;
  if (analisada.username !== '' || analisada.password !== '') return MENSAGEM_LINK_CREDENCIAL;
  return '';
}

const TIPOS_VALIDOS = new Set<string>(TIPOS_EVIDENCIA.map(([t]) => t));

/** Erros por campo de uma evidência. Objeto vazio = válida. */
export function validarEvidencia(dados: DadosEvidencia): ErrosEvidencia {
  const erros: ErrosEvidencia = {};
  const titulo = dados.titulo.trim();
  if (titulo === '') erros.titulo = 'Informe o título.';
  else if (titulo.length > LIMITE_TITULO_EVIDENCIA) {
    erros.titulo = `Use no máximo ${LIMITE_TITULO_EVIDENCIA} caracteres.`;
  }
  if (!TIPOS_VALIDOS.has(dados.tipo)) erros.tipo = 'Selecione o tipo.';
  const link = validarLink(dados.url);
  if (link) erros.url = link;
  if (!ehDataIsoValida(dados.data)) erros.data = 'Informe uma data válida, no formato DD/MM/AAAA.';
  return erros;
}

export function ehPapelValido(valor: unknown): valor is PapelValidacao {
  return typeof valor === 'string' && (PAPEIS_VALIDACAO as readonly string[]).includes(valor);
}

/** Parceiros resolvidos: Entregue ou Não se aplica. */
export function contarResolvidos(parceiros: readonly ParceiroEntrega[]): number {
  return parceiros.filter((p) => p.situacao !== 'pendente').length;
}

export function contarPendentes(parceiros: readonly ParceiroEntrega[]): number {
  return parceiros.length - contarResolvidos(parceiros);
}

/**
 * "Pronta para validar": todos os parceiros aplicáveis Entregue ou Não se aplica e pelo menos
 * uma evidência. Sem parceiros no catálogo, só a evidência conta.
 */
export function estaPronta(entrega: Pick<EntregaDaLoja, 'evidencias' | 'parceiros'>): boolean {
  return entrega.evidencias.length >= 1 && contarPendentes(entrega.parceiros) === 0;
}

/** Situação geral calculada. A validação só vale enquanto a entrega continua pronta. */
export function calcularSituacao(entrega: EntregaDaLoja): SituacaoEntrega {
  if (!estaPronta(entrega)) return 'em_andamento';
  return entrega.validacao ? 'validada' : 'pronta';
}

/** Descarta a validação se a entrega deixou de estar pronta (parceiro voltou a Pendente etc.). */
export function normalizarValidacao(entrega: EntregaDaLoja): EntregaDaLoja {
  if (!entrega.validacao || estaPronta(entrega)) return entrega;
  const { validacao: _descartada, ...resto } = entrega;
  void _descartada;
  return resto;
}

export function resumirEntrega(entrega: EntregaDaLoja): ResumoEntrega {
  return {
    evidencias: entrega.evidencias.length,
    resolvidos: contarResolvidos(entrega.parceiros),
    total: entrega.parceiros.length,
    situacao: calcularSituacao(entrega),
  };
}

/** Erros da validação por papel. Papel e data são obrigatórios e a entrega precisa estar pronta. */
export function validarRegistroValidacao(
  entrega: EntregaDaLoja,
  validacao: { papel: string; data: string },
): { papel?: string; data?: string; geral?: string } {
  const erros: { papel?: string; data?: string; geral?: string } = {};
  if (!ehPapelValido(validacao.papel)) erros.papel = 'Selecione o papel de quem validou.';
  if (!ehDataIsoValida(validacao.data))
    erros.data = 'Informe uma data válida, no formato DD/MM/AAAA.';
  if (!estaPronta(entrega)) erros.geral = 'A entrega precisa estar pronta para validar.';
  return erros;
}

export const ROTULO_SITUACAO_ENTREGA: Readonly<Record<SituacaoEntrega, string>> = {
  em_andamento: 'Em andamento',
  pronta: 'Pronta para validar',
  validada: 'Validada',
};
