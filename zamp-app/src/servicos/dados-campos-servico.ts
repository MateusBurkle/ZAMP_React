/**
 * Serviço dos campos de dados e dos papéis (leitura apenas, sem armazenamento local).
 * Fontes: src/dados/dados_campos.json (L no protótipo), papeis.json (De), niveis_evidencia*.json.
 * Referência: referencia/telas/dados.js (tabDados4).
 */

import dadosCamposData from '../dados/dados_campos.json';
import aspectosData from '../dados/aspectos_solicitacao.json';
import papeisData from '../dados/papeis.json';
import descricoesEvidencia from '../dados/niveis_evidencia.json';
import rotulosEvidencia from '../dados/niveis_evidencia_rotulos.json';
import type {
  AspectoSolicitacao,
  CampoDado,
  CampoDadoExibicao,
  FluxoDado,
  NivelEvidencia,
  Papel,
} from '../tipos/dados.ts';
import { obterProcedimentoPorId } from './procedimentos-servico.ts';

/** Fluxos na ordem do protótipo (Xe) e seus rótulos (V). */
export const FLUXOS: ReadonlyArray<{ id: FluxoDado; rotulo: string }> = [
  { id: 'projeto', rotulo: 'Projeto' },
  { id: 'desmobilizacao', rotulo: 'Desmobilização de Loja' },
  { id: 'transversal', rotulo: 'Comum aos fluxos' },
];

const campos = dadosCamposData as CampoDado[];
const papeis = papeisData as Papel[];
const aspectos = aspectosData as AspectoSolicitacao[];

const normalizar = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

/** Rótulo do fluxo (cai no próprio id se desconhecido). */
export function rotuloFluxo(fluxo: string): string {
  return FLUXOS.find((f) => f.id === fluxo)?.rotulo ?? fluxo;
}

/** Rótulo curto do nível de evidência. */
export function rotuloEvidencia(nivel: NivelEvidencia): string {
  return (rotulosEvidencia as Record<string, string>)[nivel] ?? nivel;
}

/** Explicação do nível de evidência (usada como dica). */
export function descricaoEvidencia(nivel: NivelEvidencia): string {
  return (descricoesEvidencia as Record<string, string>)[nivel] ?? '';
}

/** Total de campos de dados (L.length no protótipo). */
export async function contarDadosCampos(): Promise<number> {
  return Promise.resolve(campos.length);
}

/** Campos de dados com fluxo e procedimento resolvidos, na ordem do arquivo. */
export async function listarDadosCampos(): Promise<CampoDadoExibicao[]> {
  return Promise.resolve(
    campos.map((c) => ({
      ...c,
      fluxoRotulo: rotuloFluxo(c.flow),
      procedimentoNome: c.procedureId ? obterProcedimentoPorId(c.procedureId)?.name : undefined,
    })),
  );
}

/** Papéis vistos nas gravações, na ordem do arquivo. */
export async function listarPapeis(): Promise<Papel[]> {
  return Promise.resolve(papeis.map((p) => ({ ...p })));
}

/** Filtro do protótipo: todos os termos em dado, origem, finalidade, observação ou fluxo. */
export function filtrarDadosCampos(
  lista: CampoDadoExibicao[],
  filtro: { termo?: string; fluxo?: string },
): CampoDadoExibicao[] {
  const termos = normalizar(filtro.termo ?? '')
    .split(/\s+/)
    .filter(Boolean);
  const fluxo = FLUXOS.some((f) => f.id === filtro.fluxo) ? filtro.fluxo : '';
  return lista.filter((c) => {
    if (fluxo && c.flow !== fluxo) return false;
    const texto = normalizar([c.data, c.source, c.purpose, c.note ?? '', c.fluxoRotulo].join(' '));
    return termos.every((t) => texto.includes(t));
  });
}

/** Aspectos comparados entre Projeto e Desmobilização de Loja, na ordem do arquivo (Pe no protótipo). */
export async function listarAspectos(): Promise<AspectoSolicitacao[]> {
  return Promise.resolve(aspectos.map((a) => ({ ...a, procedureIds: [...a.procedureIds] })));
}

/** Iniciais do papel (ini do protótipo): sem símbolos, 2 primeiras palavras, 1ª letra de cada. */
export function iniciais(papel: string): string {
  return papel
    .replace(/[^A-Za-zÀ-ú0-9 ]/g, ' ')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] ?? '')
    .join('')
    .toUpperCase();
}

const CABECALHO_CSV = [
  'Dado',
  'Origem',
  'Destino',
  'Finalidade',
  'Evidência',
  'Fluxo',
  'Observação',
  'Procedimento',
];

function celulaCsv(valor: string): string {
  return /[;"\n\r]/.test(valor) ? `"${valor.replace(/"/g, '""')}"` : valor;
}

/**
 * CSV do caderno de dados: BOM UTF-8, separador ";", quebras \r\n. Sempre todas as linhas
 * (ignora filtros). "Destino" fica vazia: dados_campos.json não tem destino.
 */
export function montarCsv(lista: CampoDadoExibicao[]): string {
  const linhas = lista.map((c) => [
    c.data,
    c.source,
    '',
    c.purpose,
    rotuloEvidencia(c.evidence),
    c.fluxoRotulo,
    c.note ?? '',
    c.procedimentoNome ?? '',
  ]);
  return '\uFEFF' + [CABECALHO_CSV, ...linhas].map((l) => l.map(celulaCsv).join(';')).join('\r\n');
}
