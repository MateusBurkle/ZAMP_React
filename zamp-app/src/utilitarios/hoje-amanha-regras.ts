/**
 * Regras puras do cartão "Hoje e amanhã" do Início (5.5): monta os itens a partir das três fontes
 * (inaugurações da ficha, agendamentos da agenda 5.4 e prazos do checklist 5.2), define o período
 * (Hoje e amanhã, Dia, Mês, Ano), a seção "Em atraso", o resumo por tipo, o agrupamento por dia ou
 * mês, a ordenação e o limite de itens. Sem acesso a armazenamento nem a React.
 *
 * Datas internas em AAAA-MM-DD; exibidas em DD/MM/AAAA. "Hoje" é sempre recebido por parâmetro.
 */

import type { Agendamento } from '../tipos/agenda.ts';
import type { ItemChecklist } from '../tipos/ficha-loja.ts';
import type { EstadoRegras } from '../tipos/regras-prazo.ts';
import { ETAPAS_IMPLANTACAO, SITUACOES_IMPLANTACAO, type Loja } from '../tipos/loja.ts';
import { rotuloDia, somarDias } from './agenda-regras.ts';
import { diasEntre, isoParaTexto, statusDoPrazo } from './checklist-regras.ts';
import { ehDataIsoValida } from './data-iso.ts';
import { codigoDaLoja } from './horse-regras.ts';
import type { LinhaPainelHorse } from './horse-painel-regras.ts';
import { prazoCalculadoDaLoja } from './prazo-regras.ts';

/** Itens exibidos por dia (ou por grupo) antes do "Ver todos". */
export const LIMITE_ITENS_POR_GRUPO = 5;

export type TipoItemHoje = 'inauguracao' | 'agendamento' | 'prazo' | 'horse';

export type SeloItemHoje =
  'inauguracao' | 'agendado' | 'concluido' | 'vencido' | 'vence_em_breve' | 'no_prazo';

export interface ItemHoje {
  /** Único por fonte: inauguracao:<loja>, agendamento:<id>, prazo:<loja>:<item> */
  id: string;
  tipo: TipoItemHoje;
  /** AAAA-MM-DD do evento (inauguração, agendamento ou prazo) */
  data: string;
  lojaId: string;
  lojaNome: string;
  lojaCodigo?: string;
  /** Texto principal sem o complemento da data (fornecedor · serviço, título do item, etapa) */
  detalheBase: string;
  selo: SeloItemHoje;
  concluido: boolean;
  /** Prazo de checklist pendente/solicitado com data anterior a hoje */
  vencido: boolean;
}

export interface EntradaItens {
  lojas: readonly Loja[];
  agendamentos: readonly Agendamento[];
  /** Itens do checklist por loja (lojaId -> itens) */
  checklists: Readonly<Record<string, readonly ItemChecklist[]>>;
  /**
   * Regras de prazo (5.6): item sem prazo digitado usa o prazo calculado. O digitado vale sempre.
   * Ausente = só os prazos digitados.
   */
  regras?: Pick<EstadoRegras, 'globais' | 'porLoja' | 'cronogramas'>;
  /**
   * Linhas do Painel HORSE (5.3f), já com elegibilidade, situação e prazo de envio calculados pelas
   * regras da HORSE. Ausente = sem avisos de HORSE.
   */
  horse?: readonly LinhaPainelHorse[];
}

function rotuloDe<T extends string>(lista: ReadonlyArray<readonly [T, string]>, valor?: string) {
  return lista.find(([v]) => v === valor)?.[1];
}

function detalheInauguracao(loja: Loja, data: string, hoje: string): string {
  const quando =
    data === hoje
      ? 'Inauguração hoje'
      : data === somarDias(hoje, 1)
        ? 'Inauguração amanhã'
        : 'Inauguração';
  const etapa = rotuloDe(ETAPAS_IMPLANTACAO, loja.etapa);
  const situacao = rotuloDe(SITUACOES_IMPLANTACAO, loja.situacao_impl)?.toLowerCase();
  const partes = [etapa ? `etapa ${etapa}` : '', situacao ? `implantação ${situacao}` : ''].filter(
    Boolean,
  );
  return partes.length > 0 ? `${quando} · ${partes.join(', ')}` : quando;
}

/** Texto do selo da inauguração: "Inaugura hoje", "Inaugura amanhã", "Inaugurada" ou "Inauguração". */
export function rotuloSeloInauguracao(data: string, hoje: string): string {
  if (data === hoje) return 'Inaugura hoje';
  if (data === somarDias(hoje, 1)) return 'Inaugura amanhã';
  return data < hoje ? 'Inaugurada' : 'Inauguração';
}

/**
 * Monta todos os itens com data das três fontes (sem filtrar por período).
 * - Inauguração: só lojas em situação "implantacao" com data válida.
 * - Agendamento: só "Agendado" e "Concluído" com data ("A agendar" sem data fica de fora).
 * - Prazo: itens do checklist pendentes, solicitados ou concluídos com prazo ("Não necessário" fora).
 * Itens de lojas que não existem mais são ignorados.
 */
export function montarItensHoje(entrada: EntradaItens, hoje: string): ItemHoje[] {
  const porId = new Map(entrada.lojas.map((l) => [l.id, l]));
  const itens: ItemHoje[] = [];

  for (const loja of entrada.lojas) {
    if (loja.situacao !== 'implantacao') continue;
    if (!loja.inauguracao || !ehDataIsoValida(loja.inauguracao)) continue;
    itens.push({
      id: `inauguracao:${loja.id}`,
      tipo: 'inauguracao',
      data: loja.inauguracao,
      lojaId: loja.id,
      lojaNome: loja.nome,
      ...(loja.codigo ? { lojaCodigo: loja.codigo } : {}),
      detalheBase: detalheInauguracao(loja, loja.inauguracao, hoje),
      selo: 'inauguracao',
      concluido: false,
      vencido: false,
    });
  }

  for (const a of entrada.agendamentos) {
    const loja = porId.get(a.lojaId);
    if (!loja || !a.data || !ehDataIsoValida(a.data)) continue;
    if (a.situacao !== 'agendado' && a.situacao !== 'concluido') continue;
    const concluido = a.situacao === 'concluido';
    itens.push({
      id: `agendamento:${a.id}`,
      tipo: 'agendamento',
      data: a.data,
      lojaId: loja.id,
      lojaNome: loja.nome,
      ...(loja.codigo ? { lojaCodigo: loja.codigo } : {}),
      detalheBase: `${a.fornecedor} · ${a.servico}`,
      selo: concluido ? 'concluido' : 'agendado',
      concluido,
      vencido: false,
    });
  }

  for (const [lojaId, lista] of Object.entries(entrada.checklists)) {
    const loja = porId.get(lojaId);
    if (!loja) continue;
    for (const original of lista) {
      if (original.situacao === 'nao_necessario') continue;
      const prazo =
        original.prazo ??
        (entrada.regras
          ? prazoCalculadoDaLoja(entrada.regras, original.id, loja.id, loja.inauguracao)
          : null);
      if (!prazo || !ehDataIsoValida(prazo)) continue;
      const item = { ...original, prazo };
      const concluido = item.situacao === 'concluido';
      const status = statusDoPrazo(item, hoje);
      const vencido = status === 'vencido';
      itens.push({
        id: `prazo:${lojaId}:${item.id}`,
        tipo: 'prazo',
        data: prazo,
        lojaId: loja.id,
        lojaNome: loja.nome,
        ...(loja.codigo ? { lojaCodigo: loja.codigo } : {}),
        detalheBase: item.titulo,
        selo: concluido
          ? 'concluido'
          : vencido
            ? 'vencido'
            : status === 'vence_em_breve'
              ? 'vence_em_breve'
              : 'no_prazo',
        concluido,
        vencido,
      });
    }
  }

  // HORSE: prazo de envio e-Deploy de HORSEs ainda não enviadas (Burger King e Subway). Starbucks
  // (Netlogic), loja sem inauguração e HORSE enviada não têm aviso.
  for (const l of entrada.horse ?? []) {
    if (l.destino !== 'e-deploy' || l.situacao === 'enviada') continue;
    if (!l.prazo || !ehDataIsoValida(l.prazo)) continue;
    const vencido = l.estadoPrazo === 'vencido';
    const codigo = codigoDaLoja({ marca: l.marca, numero: l.numero });
    itens.push({
      id: `horse:${l.id}`,
      tipo: 'horse',
      data: l.prazo,
      lojaId: l.id,
      lojaNome: l.nome,
      ...(codigo ? { lojaCodigo: codigo } : {}),
      detalheBase: 'Envio à e-Deploy',
      selo: vencido
        ? 'vencido'
        : l.estadoPrazo === 'vence_em_breve'
          ? 'vence_em_breve'
          : 'no_prazo',
      concluido: false,
      vencido,
    });
  }
  return itens;
}

/** Texto do selo do item. */
export function rotuloSelo(item: ItemHoje, hoje: string): string {
  switch (item.selo) {
    case 'inauguracao':
      return rotuloSeloInauguracao(item.data, hoje);
    case 'agendado':
      return 'Agendado';
    case 'concluido':
      return 'Concluído';
    case 'vencido':
      return 'Vencido';
    case 'vence_em_breve':
      return 'Vence em breve';
    default:
      return 'No prazo';
  }
}

/** Linha de detalhe: prazos ganham o complemento "prazo ..." (ou "prazo original ..." em atraso). */
export function detalheDoItem(item: ItemHoje, hoje: string, emAtraso = false): string {
  if (item.tipo !== 'prazo' && item.tipo !== 'horse') return item.detalheBase;
  const dataTexto = isoParaTexto(item.data);
  if (emAtraso) return `${item.detalheBase} · prazo original ${dataTexto}`;
  if (item.data === hoje) return `${item.detalheBase} · prazo hoje, ${dataTexto}`;
  if (item.data === somarDias(hoje, 1)) return `${item.detalheBase} · prazo amanhã, ${dataTexto}`;
  return `${item.detalheBase} · prazo ${dataTexto}`;
}

/** Rótulo do tipo (kicker do item). */
export function rotuloTipo(item: ItemHoje): string {
  if (item.tipo === 'inauguracao') return 'Inauguração';
  if (item.tipo === 'agendamento') return 'Agendamento';
  if (item.tipo === 'horse') return item.vencido ? 'HORSE vencida' : 'HORSE';
  return item.vencido ? 'Prazo vencido' : 'Prazo';
}

/** "4 dias de atraso" / "1 dia de atraso". */
export function textoAtraso(dias: number): string {
  return `${dias} ${dias === 1 ? 'dia' : 'dias'} de atraso`;
}

export interface LinkItem {
  rotulo: string;
  para: string;
}

/** Destino do item: ficha (inauguração), checklist (prazo) ou agenda no dia do item (agendamento). */
export function linkDoItem(item: ItemHoje): LinkItem {
  const id = encodeURIComponent(item.lojaId);
  if (item.tipo === 'inauguracao') return { rotulo: 'Abrir ficha', para: `/lojas/${id}` };
  if (item.tipo === 'horse') return { rotulo: 'Abrir HORSE', para: `/lojas/${id}/horse` };
  if (item.tipo === 'prazo') return { rotulo: 'Abrir checklist', para: `/lojas/${id}/checklist` };
  return { rotulo: 'Abrir agenda', para: `/agenda-fornecedores?data=${item.data}` };
}

/** Nome acessível do link: "Abrir HORSE: <loja>, prazo de envio" ou "<ação>: <loja>, <detalhe>". */
export function nomeAcessivelDoLink(item: ItemHoje): string {
  const { rotulo } = linkDoItem(item);
  return `${rotulo}: ${item.lojaNome}, ${item.tipo === 'horse' ? 'prazo de envio' : item.detalheBase}`;
}

// ---------- Período ----------

export type ModoPeriodo = 'padrao' | 'dia' | 'mes' | 'ano';

export interface PeriodoHoje {
  modo: ModoPeriodo;
  /** Dia de referência (AAAA-MM-DD); em Mês e Ano vale qualquer dia do mês/ano */
  ref: string;
}

export interface Intervalo {
  inicio: string;
  fim: string;
}

const NOMES_MES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

export function nomeDoMes(mes: number): string {
  return NOMES_MES[mes - 1] ?? '';
}

export function periodoPadrao(hoje: string): PeriodoHoje {
  return { modo: 'padrao', ref: hoje };
}

function partes(iso: string): { a: number; m: number } {
  return { a: Number(iso.slice(0, 4)), m: Number(iso.slice(5, 7)) };
}

function doisDigitos(n: number): string {
  return String(n).padStart(2, '0');
}

function ultimoDiaDoMes(ano: number, mes: number): number {
  return new Date(Date.UTC(ano, mes, 0)).getUTCDate();
}

export function intervaloDoPeriodo(p: PeriodoHoje, hoje: string): Intervalo {
  const { a, m } = partes(p.ref);
  switch (p.modo) {
    case 'padrao':
      return { inicio: hoje, fim: somarDias(hoje, 1) };
    case 'dia':
      return { inicio: p.ref, fim: p.ref };
    case 'mes':
      return {
        inicio: `${a}-${doisDigitos(m)}-01`,
        fim: `${a}-${doisDigitos(m)}-${doisDigitos(ultimoDiaDoMes(a, m))}`,
      };
    default:
      return { inicio: `${a}-01-01`, fim: `${a}-12-31` };
  }
}

/** Troca de modo mantendo a referência de hoje (o padrão ignora a referência). */
export function periodoDoModo(modo: ModoPeriodo, hoje: string): PeriodoHoje {
  return { modo, ref: hoje };
}

/** Anterior (-1) ou próximo (+1) do período; o padrão não navega. */
export function moverPeriodo(p: PeriodoHoje, passo: -1 | 1): PeriodoHoje {
  if (p.modo === 'padrao') return p;
  if (p.modo === 'dia') return { ...p, ref: somarDias(p.ref, passo) };
  const { a, m } = partes(p.ref);
  if (p.modo === 'ano') return { ...p, ref: `${a + passo}-01-01` };
  const indice = a * 12 + (m - 1) + passo;
  return { ...p, ref: `${Math.floor(indice / 12)}-${doisDigitos((indice % 12) + 1)}-01` };
}

/** "Ir para hoje" / "Este mês" / "Este ano": mesmo modo, referência em hoje. */
export function periodoAtual(p: PeriodoHoje, hoje: string): PeriodoHoje {
  return { modo: p.modo, ref: hoje };
}

export function rotuloAtual(modo: ModoPeriodo): string {
  return modo === 'dia' ? 'Ir para hoje' : modo === 'mes' ? 'Este mês' : 'Este ano';
}

export interface TituloPeriodo {
  titulo: string;
  subtitulo: string;
}

export function tituloDoPeriodo(p: PeriodoHoje, hoje: string): TituloPeriodo {
  if (p.modo === 'padrao') {
    return {
      titulo: 'Hoje e amanhã',
      subtitulo: `${isoParaTexto(hoje)} e ${isoParaTexto(somarDias(hoje, 1))}`,
    };
  }
  const { a, m } = partes(p.ref);
  if (p.modo === 'dia') return { titulo: rotuloDia(p.ref), subtitulo: 'Período escolhido' };
  if (p.modo === 'mes')
    return { titulo: `${nomeDoMes(m)} de ${a}`, subtitulo: 'Período escolhido' };
  return { titulo: String(a), subtitulo: 'Período escolhido' };
}

export function noIntervalo(item: ItemHoje, i: Intervalo): boolean {
  return item.data >= i.inicio && item.data <= i.fim;
}

// ---------- Atraso, resumo e filtro ----------

/** Dias de atraso de um prazo vencido (0 se não estiver vencido). */
export function diasDeAtraso(item: ItemHoje, hoje: string): number {
  return item.vencido ? Math.max(0, diasEntre(item.data, hoje)) : 0;
}

/**
 * Prazos vencidos (pendentes ou solicitados) e HORSEs não enviadas com prazo de envio vencido, do
 * mais atrasado ao menos; empate por loja.
 */
export function itensEmAtraso(itens: readonly ItemHoje[]): ItemHoje[] {
  return itens
    .filter((i) => (i.tipo === 'prazo' || i.tipo === 'horse') && i.vencido && !i.concluido)
    .sort((a, b) => a.data.localeCompare(b.data) || a.lojaNome.localeCompare(b.lojaNome, 'pt-BR'));
}

export type FiltroTipoHoje = 'todos' | TipoItemHoje | 'atraso';

export interface ResumoHoje {
  todos: number;
  inauguracoes: number;
  agendamentos: number;
  /** Prazos de checklist e avisos de HORSE (a HORSE é um subconjunto de Prazos) */
  prazos: number;
  /** Só os avisos de HORSE do período (subconjunto de Prazos; não soma em Todos) */
  horse: number;
  atraso: number;
}

/**
 * Contagens do período. No padrão, "Em atraso" é contado à parte (vencidos de dias anteriores) e
 * entra em "Todos"; nos demais períodos o atraso não vira tile (os vencidos do período são prazos).
 */
export function resumirItens(
  doPeriodo: readonly ItemHoje[],
  atrasados: readonly ItemHoje[],
  padrao: boolean,
): ResumoHoje {
  const atraso = padrao ? atrasados.length : 0;
  const conta = (t: TipoItemHoje) => doPeriodo.filter((i) => i.tipo === t).length;
  return {
    todos: doPeriodo.length + atraso,
    inauguracoes: conta('inauguracao'),
    agendamentos: conta('agendamento'),
    prazos: conta('prazo') + conta('horse'),
    horse: conta('horse'),
    atraso,
  };
}

/** Aplica o filtro de tipo ao conjunto do período ("atraso" não deixa nada nas colunas). */
export function filtrarPorTipo(itens: readonly ItemHoje[], filtro: FiltroTipoHoje): ItemHoje[] {
  if (filtro === 'todos') return [...itens];
  if (filtro === 'atraso') return [];
  if (filtro === 'prazo') return itens.filter((i) => i.tipo === 'prazo' || i.tipo === 'horse');
  return itens.filter((i) => i.tipo === filtro);
}

// ---------- Ordenação, grupos e limite ----------

const ORDEM_TIPO: Record<TipoItemHoje, number> = {
  inauguracao: 1,
  agendamento: 2,
  prazo: 3,
  horse: 3,
};

function posicaoNoDia(i: ItemHoje): number {
  return i.vencido && !i.concluido ? 0 : ORDEM_TIPO[i.tipo];
}

/**
 * Ordem dentro do dia: pendentes antes de concluídos; em cada bloco, vencidos, inauguração,
 * agendamento, prazo; empate por nome da loja. O limite de 5 itens usa esta mesma ordem, então
 * mostra primeiro os pendentes de todos os tipos e só depois os concluídos.
 */
export function ordenarDoDia(itens: readonly ItemHoje[]): ItemHoje[] {
  return [...itens].sort(
    (a, b) =>
      Number(a.concluido) - Number(b.concluido) ||
      posicaoNoDia(a) - posicaoNoDia(b) ||
      a.lojaNome.localeCompare(b.lojaNome, 'pt-BR') ||
      a.id.localeCompare(b.id),
  );
}

export interface GrupoDia {
  data: string;
  itens: ItemHoje[];
  concluidos: number;
}

export function agruparPorDia(itens: readonly ItemHoje[]): GrupoDia[] {
  const mapa = new Map<string, ItemHoje[]>();
  for (const i of itens) mapa.set(i.data, [...(mapa.get(i.data) ?? []), i]);
  return [...mapa.keys()].sort().map((data) => {
    const ordenados = ordenarDoDia(mapa.get(data) ?? []);
    return { data, itens: ordenados, concluidos: ordenados.filter((i) => i.concluido).length };
  });
}

export interface GrupoMes {
  mes: number;
  nome: string;
  dias: GrupoDia[];
  total: number;
  concluidos: number;
}

/** Os 12 meses do ano, com os dias de cada um (meses sem itens vêm vazios). */
export function agruparPorMes(itens: readonly ItemHoje[]): GrupoMes[] {
  return Array.from({ length: 12 }, (_, k) => {
    const mes = k + 1;
    const doMes = itens.filter((i) => Number(i.data.slice(5, 7)) === mes);
    const dias = agruparPorDia(doMes);
    return {
      mes,
      nome: nomeDoMes(mes),
      dias,
      total: doMes.length,
      concluidos: doMes.filter((i) => i.concluido).length,
    };
  });
}

/** "8 itens · 3 concluídos", "3 itens", "1 item · 1 concluído", "sem itens". */
export function resumoDoGrupo(total: number, concluidos: number): string {
  if (total === 0) return 'sem itens';
  const base = `${total} ${total === 1 ? 'item' : 'itens'}`;
  if (concluidos === 0) return base;
  return `${base} · ${concluidos} ${concluidos === 1 ? 'concluído' : 'concluídos'}`;
}

/** Itens visíveis do grupo: tudo se expandido ou se não passa do limite; senão os 5 primeiros. */
export function limitarItens<T>(itens: readonly T[], expandido: boolean): T[] {
  return expandido || itens.length <= LIMITE_ITENS_POR_GRUPO
    ? [...itens]
    : itens.slice(0, LIMITE_ITENS_POR_GRUPO);
}

/** Rótulo do dia no cabeçalho do grupo: "Terça-feira" + data + (hoje)/(amanhã). */
export function rotuloGrupoDia(
  data: string,
  hoje: string,
): { nome: string; data: string; marca: string } {
  const [nome = ''] = rotuloDia(data).split(',');
  return {
    nome,
    data: isoParaTexto(data),
    marca: data === hoje ? '(hoje)' : data === somarDias(hoje, 1) ? '(amanhã)' : '',
  };
}
