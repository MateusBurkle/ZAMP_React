/**
 * Regras puras do Painel HORSE (5.3b): quais lojas entram, linhas da tabela, prazo com selo,
 * "Atrasadas", contagens dos KPIs e filtros. Reaproveita a situação, o destino e o prazo de envio
 * da HORSE da loja (horse-regras.ts). Sem armazenamento nem React.
 *
 * Entram as lojas das marcas Burger King, Subway e Starbucks que estão em implantação OU que já
 * têm dado de HORSE gravado (conferência, loja de referência ou envio). Outras marcas não entram.
 *
 * Atrasada = situação "Aguardando dados" ou "Pronta para envio" (ainda não enviada) com prazo
 * e-Deploy já vencido. Starbucks e loja sem inauguração nunca entram. A loja atrasada continua
 * contada na própria situação.
 */

import type { EstadoRegras } from '../tipos/regras-prazo.ts';
import type { DestinoHorse, RegistroHorse, SituacaoHorse } from '../tipos/horse.ts';
import type { Loja } from '../tipos/loja.ts';
import { DIAS_VENCE_EM_BREVE, diasEntre } from './checklist-regras.ts';
import { avaliarHorse, calcularPrazoEnvio } from './horse-regras.ts';

export const MARCAS_PAINEL_HORSE = ['Burger King', 'Subway', 'Starbucks'] as const;
export type MarcaPainelHorse = (typeof MARCAS_PAINEL_HORSE)[number];

const chaveMarca = (marca: string | undefined) =>
  (marca ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

const MARCA_POR_CHAVE: Record<string, MarcaPainelHorse> = {
  burgerking: 'Burger King',
  bk: 'Burger King',
  subway: 'Subway',
  starbucks: 'Starbucks',
};

/** Marca canônica do painel; undefined = marca fora do escopo (não entra no painel). */
export const marcaDoPainel = (marca: string | undefined): MarcaPainelHorse | undefined =>
  MARCA_POR_CHAVE[chaveMarca(marca)];

/** Há dado de HORSE gravado na loja (conferência, referência ou envio). */
export const temDadoDeHorse = (r: RegistroHorse | undefined): boolean =>
  Boolean(r && (r.conferidos.length > 0 || r.lojaReferenciaId || r.dataEnvio));

/** A loja entra no painel (marca do escopo + implantação ou dado de HORSE gravado). */
export const entraNoPainel = (loja: Loja, registro: RegistroHorse | undefined): boolean =>
  marcaDoPainel(loja.marca) !== undefined &&
  (loja.situacao === 'implantacao' || temDadoDeHorse(registro));

export type EstadoPrazoPainel =
  | 'vencido'
  | 'vence_em_breve'
  | 'no_prazo'
  /** Enviada: só a data, sem selo nem alerta */
  | 'enviada'
  | 'sem_inauguracao'
  /** Starbucks (Netlogic): sem prazo e-Deploy */
  | 'sem_prazo';

export interface LinhaPainelHorse {
  id: string;
  marca: MarcaPainelHorse;
  numero: string;
  nome: string;
  uf: string;
  /** AAAA-MM-DD ou undefined */
  inauguracao?: string;
  situacao: SituacaoHorse;
  destino: DestinoHorse;
  /** Itens que faltam; null = por definir (Starbucks) */
  faltam: number | null;
  /** Prazo de envio (AAAA-MM-DD) ou null */
  prazo: string | null;
  estadoPrazo: EstadoPrazoPainel;
  atrasada: boolean;
}

/** Dados de uma loja candidata, já lidos dos serviços. */
export interface EntradaLinhaPainel {
  loja: Loja;
  registro: RegistroHorse | undefined;
  /** Ids dos itens do checklist com situação "Concluído" */
  checklistConcluidos: ReadonlySet<string>;
  /** Id da loja de referência gravada que ainda existe no Mapa */
  temReferencia: boolean;
}

export function estadoDoPrazo(
  prazo: string | null,
  situacao: SituacaoHorse,
  destino: DestinoHorse,
  hoje: string,
  temInauguracao: boolean,
): EstadoPrazoPainel {
  if (destino === 'netlogic') return 'sem_prazo';
  if (!temInauguracao || !prazo) {
    return destino === 'e-deploy' && situacao !== 'enviada' ? 'sem_inauguracao' : 'sem_prazo';
  }
  if (situacao === 'enviada') return 'enviada';
  const dias = diasEntre(hoje, prazo);
  if (dias < 0) return 'vencido';
  return dias <= DIAS_VENCE_EM_BREVE ? 'vence_em_breve' : 'no_prazo';
}

export function montarLinhaPainel(
  entrada: EntradaLinhaPainel,
  regras: Pick<EstadoRegras, 'globais' | 'porLoja' | 'cronogramas'>,
  hoje: string,
): LinhaPainelHorse | null {
  const { loja, registro } = entrada;
  const marca = marcaDoPainel(loja.marca);
  if (!marca) return null;
  const avaliacao = avaliarHorse({
    marca: loja.marca,
    conferidos: registro?.conferidos ?? [],
    checklistConcluidos: entrada.checklistConcluidos,
    temReferencia: entrada.temReferencia,
    dataEnvio: registro?.dataEnvio,
  });
  const { data } = calcularPrazoEnvio(regras, loja.id, loja.inauguracao, avaliacao.destino);
  const estadoPrazo = estadoDoPrazo(
    data,
    avaliacao.situacao,
    avaliacao.destino,
    hoje,
    Boolean(loja.inauguracao),
  );
  return {
    id: loja.id,
    marca,
    numero: loja.numero?.trim() || '',
    nome: loja.nome,
    uf: loja.uf,
    inauguracao: loja.inauguracao,
    situacao: avaliacao.situacao,
    destino: avaliacao.destino,
    faltam: avaliacao.destino === 'netlogic' ? null : avaliacao.pendentes.length,
    prazo: data,
    estadoPrazo,
    atrasada: estadoPrazo === 'vencido' && avaliacao.situacao !== 'enviada',
  };
}

/**
 * Ordem da tabela: não enviadas com prazo (prazo mais próximo primeiro), enviadas, sem
 * inauguração e Starbucks por último; empate por nome.
 */
function grupoDeOrdem(l: LinhaPainelHorse): number {
  if (l.destino === 'netlogic') return 3;
  if (l.situacao === 'enviada') return 1;
  return l.prazo ? 0 : 2;
}

export function ordenarLinhasPainel(linhas: readonly LinhaPainelHorse[]): LinhaPainelHorse[] {
  return [...linhas].sort(
    (a, b) =>
      grupoDeOrdem(a) - grupoDeOrdem(b) ||
      (grupoDeOrdem(a) === 0 ? (a.prazo ?? '').localeCompare(b.prazo ?? '') : 0) ||
      a.nome.localeCompare(b.nome, 'pt-BR'),
  );
}

/** Monta e ordena as linhas do painel a partir das lojas candidatas (já filtradas por entraNoPainel). */
export function montarLinhasPainel(
  entradas: readonly EntradaLinhaPainel[],
  regras: Pick<EstadoRegras, 'globais' | 'porLoja' | 'cronogramas'>,
  hoje: string,
): LinhaPainelHorse[] {
  const linhas: LinhaPainelHorse[] = [];
  for (const e of entradas) {
    const linha = montarLinhaPainel(e, regras, hoje);
    if (linha) linhas.push(linha);
  }
  return ordenarLinhasPainel(linhas);
}

/* ---------- KPIs ---------- */

export interface ContagemPainelHorse {
  aguardando: number;
  pronta: number;
  enviada: number;
  atrasadas: number;
}

/** Contagens dos 4 KPIs sobre o painel inteiro (não sobre a lista filtrada). */
export function contarPainelHorse(linhas: readonly LinhaPainelHorse[]): ContagemPainelHorse {
  const c: ContagemPainelHorse = { aguardando: 0, pronta: 0, enviada: 0, atrasadas: 0 };
  for (const l of linhas) {
    if (l.situacao === 'aguardando') c.aguardando += 1;
    else if (l.situacao === 'pronta') c.pronta += 1;
    else c.enviada += 1;
    if (l.atrasada) c.atrasadas += 1;
  }
  return c;
}

/* ---------- filtros ---------- */

export interface FiltroPainelHorse {
  termo: string;
  /** '' = todas as marcas */
  marca: MarcaPainelHorse | '';
  /** '' = todas as situações */
  situacao: SituacaoHorse | '';
  atrasadas: boolean;
}

export const FILTRO_PAINEL_VAZIO: FiltroPainelHorse = {
  termo: '',
  marca: '',
  situacao: '',
  atrasadas: false,
};

const normalizar = (texto: string) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Situação (KPI ou seletor) e Atrasadas aplicados; a busca e a marca não contam. */
export const temFiltroDeKpi = (f: FiltroPainelHorse): boolean => Boolean(f.situacao || f.atrasadas);

/** Busca por número (texto, preserva zeros) ou nome; combina com marca, situação e Atrasadas. */
export function filtrarLinhasPainel(
  linhas: readonly LinhaPainelHorse[],
  filtro: FiltroPainelHorse,
): LinhaPainelHorse[] {
  const termo = normalizar(filtro.termo.trim());
  return linhas.filter((l) => {
    if (filtro.marca && l.marca !== filtro.marca) return false;
    if (filtro.situacao && l.situacao !== filtro.situacao) return false;
    if (filtro.atrasadas && !l.atrasada) return false;
    return !termo || normalizar(l.numero).includes(termo) || normalizar(l.nome).includes(termo);
  });
}

export const textoItensQueFaltam = (l: Pick<LinhaPainelHorse, 'faltam' | 'situacao'>): string => {
  if (l.faltam === null) return 'Por definir';
  if (l.situacao !== 'aguardando' || l.faltam === 0) return 'Nenhum';
  return l.faltam === 1 ? 'Falta 1 item' : `Faltam ${l.faltam} itens`;
};
