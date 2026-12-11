/**
 * Serviço das regras de prazo por fornecedor (5.6; leitura e escrita, assíncrono)
 *
 * Fase atual: gravação no navegador (chave versionada zamp.regras-prazo.v1). A carga inicial
 * (src/dados/regras_prazo.json) vem VAZIA: as regras ficam "Não definido" até o usuário definir,
 * exceto o prazo de envio da HORSE (chave interna e-deploy), cujo global vigente é D-9
 * (PRAZO_PADRAO_HORSE_DIAS, aplicado em resolverRegra). Guarda as regras padrão, os ajustes por loja e o cronograma de cada loja (a
 * inauguração usada no cálculo e a data do cálculo, base da validade).
 * Fase de back-end: só a implementação deste módulo muda; as telas usam as funções exportadas.
 *
 * Prazo calculado = inauguração do cronograma menos N dias úteis. O prazo digitado à mão
 * (item do checklist com `prazo`) nunca é sobrescrito: ver obterPrazosDaLoja e o recálculo.
 */

import type { Cronograma, EstadoRegras, MapaDias, RegraResolvida } from '../tipos/regras-prazo.ts';
import { hojeISOLocal } from '../utilitarios/data-iso.ts';
import {
  CHAVE_EDEPLOY,
  CHAVE_VALIDADE,
  calcularPrazo,
  cronogramaDesatualizado,
  resolverRegra,
  validarDias,
} from '../utilitarios/prazo-regras.ts';
import { gravarJson, lerJson } from './armazenamento-local.ts';
import regrasData from '../dados/regras_prazo.json';

/** Chave versionada no navegador. Trocar a versão se o formato mudar. */
export const CHAVE_REGRAS_PRAZO = 'zamp.regras-prazo.v1';

/** Erro lançado quando os dias digitados não passam na validação. */
export class ErroValidacaoRegras extends Error {
  readonly mensagem: string;

  constructor(mensagem: string) {
    super(mensagem);
    this.name = 'ErroValidacaoRegras';
    this.mensagem = mensagem;
  }
}

const ehMapaDias = (v: unknown): v is MapaDias =>
  typeof v === 'object' &&
  v !== null &&
  !Array.isArray(v) &&
  Object.values(v).every((n) => Number.isInteger(n) && (n as number) >= 0);

function ehEstado(v: unknown): v is EstadoRegras {
  if (typeof v !== 'object' || v === null) return false;
  const e = v as Record<string, unknown>;
  const porLoja = e.porLoja as Record<string, unknown> | undefined;
  const cron = e.cronogramas as Record<string, unknown> | undefined;
  return (
    ehMapaDias(e.globais) &&
    typeof porLoja === 'object' &&
    porLoja !== null &&
    Object.values(porLoja).every(ehMapaDias) &&
    typeof cron === 'object' &&
    cron !== null &&
    Object.values(cron).every((c) => {
      const x = c as Partial<Cronograma> | null;
      return typeof x?.inauguracao === 'string' && typeof x.calculadoEm === 'string';
    })
  );
}

function copiar(e: EstadoRegras): EstadoRegras {
  return {
    globais: { ...e.globais },
    porLoja: Object.fromEntries(Object.entries(e.porLoja).map(([k, m]) => [k, { ...m }])),
    cronogramas: Object.fromEntries(Object.entries(e.cronogramas).map(([k, c]) => [k, { ...c }])),
  };
}

function ler(): EstadoRegras {
  const gravado = lerJson(CHAVE_REGRAS_PRAZO);
  return copiar(ehEstado(gravado) ? gravado : (regrasData as EstadoRegras));
}

function gravar(estado: EstadoRegras): void {
  if (!gravarJson(CHAVE_REGRAS_PRAZO, estado)) {
    throw new Error('Não foi possível salvar no navegador.');
  }
}

export async function obterEstadoRegras(): Promise<EstadoRegras> {
  return ler();
}

/** Mínimo de dias da regra: a validade do cronograma exige pelo menos 1; as demais, 0. */
export const minimoDias = (chave: string) => (chave === CHAVE_VALIDADE ? 1 : 0);

/**
 * Define os dias de uma regra, no padrão global ou, com `lojaId`, só para a loja ("Ajustada nesta
 * loja"). Rejeita com ErroValidacaoRegras se não for inteiro ou estiver abaixo do mínimo.
 * Texto vazio (só espaços) NÃO é erro: remove a regra ("Não definido"); com `lojaId`, remove o
 * ajuste da loja e volta ao padrão (como "Restaurar padrão").
 */
export async function definirRegra(
  chave: string,
  textoDias: string,
  lojaId?: string,
): Promise<EstadoRegras> {
  if (textoDias.trim() === '') return limparRegra(chave, lojaId);
  const { erro, valor } = validarDias(textoDias, minimoDias(chave));
  if (erro || valor === undefined) throw new ErroValidacaoRegras(erro);
  const estado = ler();
  if (lojaId) estado.porLoja[lojaId] = { ...estado.porLoja[lojaId], [chave]: valor };
  else estado.globais[chave] = valor;
  gravar(estado);
  return estado;
}

/**
 * Remove a regra padrão (volta a "Não definido"; no prazo da HORSE, ao padrão D-9) ou, com
 * `lojaId`, o ajuste da loja.
 */
async function limparRegra(chave: string, lojaId?: string): Promise<EstadoRegras> {
  if (lojaId) return restaurarPadrao(lojaId, chave);
  const estado = ler();
  if (chave in estado.globais) {
    const { [chave]: _removida, ...resto } = estado.globais;
    void _removida;
    estado.globais = resto;
    gravar(estado);
  }
  return estado;
}

/** "Restaurar padrão": remove o ajuste da loja e volta ao padrão global. */
export async function restaurarPadrao(lojaId: string, chave: string): Promise<EstadoRegras> {
  const estado = ler();
  const mapa = estado.porLoja[lojaId];
  if (mapa && chave in mapa) {
    const { [chave]: _removida, ...resto } = mapa;
    void _removida;
    const { [lojaId]: _antigo, ...outras } = estado.porLoja;
    void _antigo;
    estado.porLoja = Object.keys(resto).length > 0 ? { ...outras, [lojaId]: resto } : outras;
    gravar(estado);
  }
  return estado;
}

/** Apaga regras e cronograma da loja (usado ao excluir a loja). Síncrono. */
export function excluirRegrasDaLoja(lojaId: string): void {
  const estado = ler();
  if (!(lojaId in estado.porLoja) && !(lojaId in estado.cronogramas)) return;
  const { [lojaId]: _ajustes, ...porLoja } = estado.porLoja;
  const { [lojaId]: _cronograma, ...cronogramas } = estado.cronogramas;
  void _ajustes;
  void _cronograma;
  gravar({ ...estado, porLoja, cronogramas });
}

/** Situação dos prazos de uma loja: regras resolvidas e base do cronograma. */
export interface PrazosDaLoja {
  estado: EstadoRegras;
  lojaId: string;
  /** Inauguração atual da loja (AAAA-MM-DD); ausente = "Defina a inauguração" */
  inauguracao?: string;
  /** Cronograma gravado (base dos prazos calculados) */
  cronograma?: Cronograma;
  /** A inauguração da loja mudou desde o último cálculo: oferecer "Recalcular prazos?" */
  inauguracaoMudou: boolean;
  /** A validade do cronograma passou: "Cronograma desatualizado" */
  desatualizado: boolean;
  /** Validade em dias (regra resolvida), se definida */
  validade?: number;
}

/**
 * Prazos da loja. Se a loja tem inauguração e ainda não tem cronograma, grava o primeiro
 * (inauguração atual, calculado hoje). Depois disso, mudar a inauguração NÃO muda os prazos até
 * o usuário confirmar o recálculo.
 */
export async function obterPrazosDaLoja(
  lojaId: string,
  inauguracao: string | undefined,
  hoje: string = hojeISOLocal(),
): Promise<PrazosDaLoja> {
  const estado = ler();
  if (inauguracao && !estado.cronogramas[lojaId]) {
    estado.cronogramas[lojaId] = { inauguracao, calculadoEm: hoje };
    gravar(estado);
  }
  const cronograma = estado.cronogramas[lojaId];
  const validade = resolverRegra(estado, CHAVE_VALIDADE, lojaId).dias;
  return {
    estado,
    lojaId,
    inauguracao,
    cronograma,
    inauguracaoMudou: Boolean(inauguracao && cronograma && cronograma.inauguracao !== inauguracao),
    desatualizado: cronograma
      ? cronogramaDesatualizado(cronograma.calculadoEm, validade, hoje)
      : false,
    validade,
  };
}

/** Atualiza o cronograma para a inauguração atual e para hoje (os prazos manuais ficam como estão). */
export async function recalcularCronograma(
  lojaId: string,
  inauguracao: string,
  hoje: string = hojeISOLocal(),
): Promise<void> {
  const estado = ler();
  estado.cronogramas[lojaId] = { inauguracao, calculadoEm: hoje };
  gravar(estado);
}

export interface PrazoCalculado extends RegraResolvida {
  /** Prazo calculado (AAAA-MM-DD); null = nada calculado (sem regra ou sem inauguração) */
  data: string | null;
}

/** Regra e prazo calculado de uma chave, para a loja (usa a inauguração do cronograma). */
export function prazoDaChave(prazos: PrazosDaLoja, chave: string): PrazoCalculado {
  const regra = resolverRegra(prazos.estado, chave, prazos.lojaId);
  const base = prazos.cronograma?.inauguracao ?? prazos.inauguracao;
  // Sem inauguração atual, nada é calculado (mesmo com cronograma antigo gravado)
  const data = prazos.inauguracao ? calcularPrazo(base, regra.dias) : null;
  return { ...regra, data };
}

/** Prazo de envio da HORSE (e-Deploy) da loja: regra vigente (ajuste, global ou D-9) e data. */
export const prazoEDeploy = (prazos: PrazosDaLoja) => prazoDaChave(prazos, CHAVE_EDEPLOY);
