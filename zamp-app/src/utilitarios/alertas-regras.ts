/**
 * Regras puras dos alertas do Mapa de lojas (5.7): reúne as quatro fontes (pendências de
 * Implantações, itens do checklist, agendamentos "a agendar" e prazos calculados da 5.6), define o
 * nível (vencido ou vence em breve, mesmo critério da 5.5), agrupa por estado e loja, ordena,
 * monta os textos e os destinos. Sem acesso a armazenamento nem a React.
 *
 * Datas internas em AAAA-MM-DD; exibidas em DD/MM/AAAA. "Hoje" é sempre recebido por parâmetro.
 */

import type { Agendamento } from '../tipos/agenda.ts';
import type { Chamado } from '../tipos/chamado.ts';
import type { ItemChecklist } from '../tipos/ficha-loja.ts';
import type { Loja, PendenciaImplantacao } from '../tipos/loja.ts';
import type { EstadoRegras } from '../tipos/regras-prazo.ts';
import { diasEntre, isoParaTexto, statusDoPrazo } from './checklist-regras.ts';
import { ehDataIsoValida } from './data-iso.ts';
import { PREFIXO_FORNECEDOR, chaveFornecedor, prazoCalculadoDaLoja } from './prazo-regras.ts';

export type NivelAlerta = 'vencido' | 'breve';
export type FonteAlerta = 'pendencia' | 'checklist' | 'agendamento' | 'prazo';

export interface Alerta {
  /** Único por fonte: pendencia:<id>, checklist:<loja>:<item>, agendamento:<id>, prazo:<loja>:<chave> */
  id: string;
  fonte: FonteAlerta;
  nivel: NivelAlerta;
  /** AAAA-MM-DD da data limite (ausente só em pendência crítica sem prazo) */
  data?: string;
  /** Dias de hoje até a data (negativo = atraso); ausente quando não há data */
  dias?: number;
  /** Pendência crítica aberta sem prazo vencido/vencendo: alerta "breve" pela criticidade */
  critica?: true;
  lojaId: string;
  lojaNome: string;
  lojaCodigo?: string;
  cidade: string;
  uf: string;
  titulo: string;
  /** Item do checklist de destino (fonte checklist) */
  itemId?: string;
  /** Chamado ligado ao item (só na fonte checklist) */
  chamado?: { numero: string; itemId?: string };
}

export interface EntradaAlertas {
  lojas: readonly Loja[];
  pendencias: readonly PendenciaImplantacao[];
  checklists: Readonly<Record<string, readonly ItemChecklist[]>>;
  agendamentos: readonly Agendamento[];
  chamados: readonly Chamado[];
  regras: EstadoRegras;
}

/** Lojas encerradas e pausadas não alertam. */
export const lojaAlerta = (l: Pick<Loja, 'situacao'>) =>
  l.situacao !== 'encerrada' && l.situacao !== 'pausada';

function nivelDaData(data: string, hoje: string, aberto: boolean): NivelAlerta | null {
  if (!aberto || !ehDataIsoValida(data)) return null;
  const s = statusDoPrazo({ situacao: 'pendente', prazo: data }, hoje);
  return s === 'vencido' ? 'vencido' : s === 'vence_em_breve' ? 'breve' : null;
}

/** Monta todos os alertas das quatro fontes (sem agrupar nem ordenar). */
export function montarAlertas(entrada: EntradaAlertas, hoje: string): Alerta[] {
  const lojas = new Map(entrada.lojas.filter(lojaAlerta).map((l) => [l.id, l]));
  const alertas: Alerta[] = [];

  const base = (loja: Loja) => ({
    lojaId: loja.id,
    lojaNome: loja.nome,
    ...(loja.codigo ? { lojaCodigo: loja.codigo } : {}),
    cidade: loja.cidade,
    uf: loja.uf,
  });
  const adicionar = (
    loja: Loja,
    dados: Pick<Alerta, 'id' | 'fonte' | 'titulo'> & Partial<Alerta>,
    nivel: NivelAlerta,
  ) =>
    alertas.push({
      ...base(loja),
      ...dados,
      nivel,
      ...(dados.data ? { dias: diasEntre(hoje, dados.data) } : {}),
    });

  // (a) Pendências de Implantações em aberto: vencida/vencendo pelo prazo; crítica aberta sempre
  // alerta (nível "breve" quando não há prazo vencido nem vencendo)
  for (const p of entrada.pendencias) {
    const loja = lojas.get(p.loja_id);
    if (!loja || p.concluida) continue;
    const prazo = p.prazo && ehDataIsoValida(p.prazo) ? p.prazo : undefined;
    const nivel = prazo ? nivelDaData(prazo, hoje, true) : null;
    const dados = { id: `pendencia:${p.id}`, fonte: 'pendencia' as const, titulo: p.titulo };
    if (nivel) {
      adicionar(loja, { ...dados, data: prazo as string }, nivel);
    } else if (p.critica) {
      adicionar(loja, { ...dados, ...(prazo ? { data: prazo } : {}), critica: true }, 'breve');
    }
  }

  // (b) Itens do checklist: o prazo digitado vale; sem ele, vale o calculado pela regra (5.6)
  for (const [lojaId, itens] of Object.entries(entrada.checklists)) {
    const loja = lojas.get(lojaId);
    if (!loja) continue;
    for (const item of itens) {
      const prazo =
        item.prazo ?? prazoCalculadoDaLoja(entrada.regras, item.id, loja.id, loja.inauguracao);
      if (!prazo) continue;
      const status = statusDoPrazo({ ...item, prazo }, hoje);
      const nivel: NivelAlerta | null =
        status === 'vencido' ? 'vencido' : status === 'vence_em_breve' ? 'breve' : null;
      if (!nivel) continue;
      const chamado = entrada.chamados
        .filter((c) => c.loja_id === lojaId && c.item === item.titulo)
        .sort((a, b) => a.data.localeCompare(b.data) || a.numero.localeCompare(b.numero))[0];
      adicionar(
        loja,
        {
          id: `checklist:${lojaId}:${item.id}`,
          fonte: 'checklist',
          data: prazo,
          titulo: `${item.titulo} · checklist de abertura`,
          itemId: item.id,
          ...(chamado ? { chamado: { numero: chamado.numero, itemId: item.id } } : {}),
        },
        nivel,
      );
    }
  }

  // (c) Agendamentos "a agendar" com data limite próxima ou passada
  const comAgendamento = new Set<string>();
  for (const a of entrada.agendamentos) {
    const loja = lojas.get(a.lojaId);
    if (!loja) continue;
    if (a.situacao !== 'a_agendar' || !a.data) {
      if (a.situacao !== 'a_agendar') comAgendamento.add(`${a.lojaId}|${a.fornecedor}`);
      continue;
    }
    comAgendamento.add(`${a.lojaId}|${a.fornecedor}`);
    const nivel = nivelDaData(a.data, hoje, true);
    if (nivel) {
      adicionar(
        loja,
        {
          id: `agendamento:${a.id}`,
          fonte: 'agendamento',
          data: a.data,
          titulo: `${a.servico} · definir data com o fornecedor`,
        },
        nivel,
      );
    }
  }

  // (d) Prazos calculados por fornecedor (regras de prazo), só em lojas em implantação e sem
  // agendamento daquele fornecedor na loja (a agenda é a dona do prazo quando existe)
  const chaves = new Set<string>(
    [
      ...Object.keys(entrada.regras.globais),
      ...Object.values(entrada.regras.porLoja).flatMap((m) => Object.keys(m)),
    ].filter((c) => c.startsWith(PREFIXO_FORNECEDOR)),
  );
  for (const loja of lojas.values()) {
    if (loja.situacao !== 'implantacao') continue;
    for (const chave of chaves) {
      const fornecedor = chave.slice(PREFIXO_FORNECEDOR.length);
      if (comAgendamento.has(`${loja.id}|${fornecedor}`)) continue;
      const prazo = prazoCalculadoDaLoja(
        entrada.regras,
        chaveFornecedor(fornecedor),
        loja.id,
        loja.inauguracao,
      );
      const nivel = prazo ? nivelDaData(prazo, hoje, true) : null;
      if (prazo && nivel) {
        adicionar(
          loja,
          {
            id: `prazo:${loja.id}:${chave}`,
            fonte: 'prazo',
            data: prazo,
            titulo: `${fornecedor} · prazo pela regra de abertura`,
          },
          nivel,
        );
      }
    }
  }
  return alertas;
}

// ---------- Ordenação e agrupamento ----------

const PESO: Record<NivelAlerta, number> = { vencido: 0, breve: 1 };

export const maisGrave = (a: NivelAlerta, b: NivelAlerta): NivelAlerta =>
  PESO[a] <= PESO[b] ? a : b;

/** Data mais antiga primeiro; sem data (undefined) por último. */
export function compararDatas(a?: string, b?: string): number {
  if (a === b) return 0;
  if (!a) return 1;
  if (!b) return -1;
  return a.localeCompare(b);
}

/** Mais grave primeiro e, dentro do nível, data mais antiga primeiro. */
export function compararAlertas(a: Alerta, b: Alerta): number {
  return (
    PESO[a.nivel] - PESO[b.nivel] ||
    compararDatas(a.data, b.data) ||
    a.titulo.localeCompare(b.titulo, 'pt-BR')
  );
}

export type OrdemAlertas = 'antigos' | 'novos';

/**
 * Ordena pela data do alerta: 'antigos' = data mais antiga primeiro; 'novos' = mais nova primeiro.
 * Sem data (pendência crítica sem prazo) vai sempre por último; empate pelo título.
 */
export function ordenarPorData(alertas: readonly Alerta[], ordem: OrdemAlertas): Alerta[] {
  return [...alertas].sort((a, b) => {
    if (a.data !== b.data && (!a.data || !b.data)) return a.data ? -1 : 1;
    const porData = compararDatas(a.data, b.data) * (ordem === 'novos' ? -1 : 1);
    return porData || a.titulo.localeCompare(b.titulo, 'pt-BR');
  });
}

export interface Contagem {
  total: number;
  vencidos: number;
  breves: number;
}

export function contar(alertas: readonly Pick<Alerta, 'nivel'>[]): Contagem {
  const vencidos = alertas.filter((a) => a.nivel === 'vencido').length;
  return { total: alertas.length, vencidos, breves: alertas.length - vencidos };
}

export interface GrupoLoja extends Contagem {
  lojaId: string;
  lojaNome: string;
  lojaCodigo?: string;
  cidade: string;
  uf: string;
  nivel: NivelAlerta;
  /** AAAA-MM-DD do alerta mais antigo com data (ausente se nenhum tem data) */
  maisAntigo?: string;
  alertas: Alerta[];
}

export interface GrupoEstado extends Contagem {
  uf: string;
  nivel: NivelAlerta;
  maisAntigo?: string;
  lojas: GrupoLoja[];
}

function resumoDe(alertas: Alerta[]) {
  const ordenados = [...alertas].sort(compararAlertas);
  const primeiro = ordenados[0] as Alerta;
  const maisAntigo = ordenados.find((a) => a.data)?.data;
  return {
    ...contar(ordenados),
    nivel: primeiro.nivel,
    ...(maisAntigo ? { maisAntigo } : {}),
    alertas: ordenados,
  };
}

const compararGrupos = (
  a: { nivel: NivelAlerta; maisAntigo?: string; vencidos: number },
  b: { nivel: NivelAlerta; maisAntigo?: string; vencidos: number },
) =>
  PESO[a.nivel] - PESO[b.nivel] ||
  compararDatas(a.maisAntigo, b.maisAntigo) ||
  b.vencidos - a.vencidos;

/** Agrupa por loja (mais grave e mais antiga primeiro). */
export function agruparPorLoja(alertas: readonly Alerta[]): GrupoLoja[] {
  const porLoja = new Map<string, Alerta[]>();
  for (const a of alertas) porLoja.set(a.lojaId, [...(porLoja.get(a.lojaId) ?? []), a]);
  return [...porLoja.values()]
    .map((lista): GrupoLoja => {
      const { alertas: ordenados, ...resto } = resumoDe(lista);
      const a = ordenados[0] as Alerta;
      return {
        ...resto,
        alertas: ordenados,
        lojaId: a.lojaId,
        lojaNome: a.lojaNome,
        ...(a.lojaCodigo ? { lojaCodigo: a.lojaCodigo } : {}),
        cidade: a.cidade,
        uf: a.uf,
      };
    })
    .sort((a, b) => compararGrupos(a, b) || a.lojaNome.localeCompare(b.lojaNome, 'pt-BR'));
}

/** Agrupa estado → loja → alerta. O primeiro estado da lista é o "estado mais grave". */
export function agruparPorEstado(alertas: readonly Alerta[]): GrupoEstado[] {
  const porUf = new Map<string, Alerta[]>();
  for (const a of alertas) porUf.set(a.uf, [...(porUf.get(a.uf) ?? []), a]);
  return [...porUf.entries()]
    .map(([uf, lista]): GrupoEstado => {
      const { alertas: _ordenados, ...resto } = resumoDe(lista);
      void _ordenados;
      return { ...resto, uf, lojas: agruparPorLoja(lista) };
    })
    .sort((a, b) => compararGrupos(a, b) || a.uf.localeCompare(b.uf, 'pt-BR'));
}

/** Estados distintos com ao menos um alerta do nível. */
export function estadosComNivel(alertas: readonly Alerta[], nivel: NivelAlerta): number {
  return new Set(alertas.filter((a) => a.nivel === nivel).map((a) => a.uf)).size;
}

export const filtrarPorNivel = (alertas: readonly Alerta[], nivel: NivelAlerta | ''): Alerta[] =>
  nivel ? alertas.filter((a) => a.nivel === nivel) : [...alertas];

// ---------- Textos ----------

const ESTADOS_NO = new Set([
  'AC',
  'AM',
  'AP',
  'CE',
  'DF',
  'ES',
  'MA',
  'MT',
  'MS',
  'PA',
  'PI',
  'PR',
  'RJ',
  'RN',
  'RS',
  'TO',
]);
const ESTADOS_NA = new Set(['BA', 'PB']);

/** Preposição do estado: "em São Paulo", "no Ceará", "na Bahia" (ou "de/do/da" com `de`). */
export function comPreposicao(uf: string, nome: string, tipo: 'em' | 'de' = 'em'): string {
  const forma = ESTADOS_NO.has(uf) ? 'no' : ESTADOS_NA.has(uf) ? 'na' : 'em';
  if (tipo === 'em') return `${forma} ${nome}`;
  return `${forma === 'no' ? 'do' : forma === 'na' ? 'da' : 'de'} ${nome}`;
}

export const ROTULO_NIVEL: Record<NivelAlerta, string> = {
  vencido: 'Vencido',
  breve: 'Vence em breve',
};

export const ROTULO_FONTE: Record<FonteAlerta, string> = {
  pendencia: 'Pendência de implantação',
  checklist: 'Item de checklist',
  agendamento: 'Agendamento a agendar',
  prazo: 'Prazo calculado (regras de prazo)',
};

/** "Vence hoje", "Vence amanhã" ou "Vence em 2 dias" (alertas que ainda não venceram). */
export function rotuloVencimento(dias: number): string {
  if (dias <= 0) return 'Vence hoje';
  return dias === 1 ? 'Vence amanhã' : `Vence em ${dias} dias`;
}

/** Linha de prazo: "Venceu em 04/12/2026 · 5 dias de atraso" ou "Vence hoje · 09/12/2026". */
export function textoPrazoAlerta(a: Pick<Alerta, 'dias' | 'data' | 'nivel' | 'critica'>): string {
  if (a.critica) return `Crítica · ${a.data ? `prazo ${isoParaTexto(a.data)}` : 'sem prazo'}`;
  const data = isoParaTexto(a.data ?? '');
  const dias = a.dias ?? 0;
  if (a.nivel === 'vencido') {
    const atraso = -dias;
    return `Venceu em ${data} · ${atraso} ${atraso === 1 ? 'dia' : 'dias'} de atraso`;
  }
  return `${rotuloVencimento(dias)} · ${data}`;
}

/** Quando vence, sem a data nos alertas que ainda não venceram ("vence hoje", "vencido em D"). */
function quandoCurto(a: Alerta, feminino = false): string {
  const dias = a.dias ?? 0;
  if (a.nivel === 'vencido') {
    return `${feminino ? 'vencida' : 'vencido'} em ${isoParaTexto(a.data ?? '')}`;
  }
  if (dias <= 0) return 'vence hoje';
  return dias === 1 ? 'vence amanhã' : `vence em ${dias} dias`;
}

/** Como "quandoCurto", com a data também nos que ainda não venceram. */
function quando(a: Alerta, feminino = false): string {
  if (a.critica) return a.data ? `crítica, prazo ${isoParaTexto(a.data)}` : 'crítica sem prazo';
  const curto = quandoCurto(a, feminino);
  return a.nivel === 'vencido' ? curto : `${curto} em ${isoParaTexto(a.data ?? '')}`;
}

/** Título do alerta sem o complemento depois de " · ". */
const nomeCurto = (a: Alerta) => a.titulo.split(' · ')[0] ?? a.titulo;

/** Texto de acessibilidade do corpo do alerta, por fonte. */
export function rotuloAcessivel(a: Alerta): string {
  switch (a.fonte) {
    case 'pendencia':
      return `Abrir Implantações da ${a.lojaNome}, pendência ${a.titulo}, ${quando(a, true)}`;
    case 'checklist':
      return `Abrir checklist da ${a.lojaNome}, item ${nomeCurto(a)}, ${quando(a)}`;
    case 'agendamento':
      return `Abrir Agenda de fornecedores em ${isoParaTexto(a.data ?? '')}, agendamento ${nomeCurto(a)} da ${a.lojaNome}, ${quandoCurto(a)}`;
    default:
      return `Abrir ficha da ${a.lojaNome}, cartão de prazos, ${nomeCurto(a)}, ${quandoCurto(a)}, ${isoParaTexto(a.data ?? '')}`;
  }
}

/** Texto de acessibilidade do selo do chamado. */
export function rotuloAcessivelChamado(a: Alerta): string {
  return `Abrir chamado ${a.chamado?.numero ?? ''} no checklist da ${a.lojaNome}, item ${nomeCurto(a)}, ${quando(a)}`;
}

// ---------- Navegação ----------

export type FiltroNivel = NivelAlerta | '';

export interface EstadoMapa {
  /** UF escolhida; '' = Brasil todo (nenhum estado selecionado) */
  uf: string;
  nivel: FiltroNivel;
  painel: boolean;
}

/** URL do Mapa com a UF, o filtro e o painel (celular) de onde o usuário saiu. */
export function urlDoMapa({ uf, nivel, painel }: Partial<EstadoMapa> = {}): string {
  const p = new URLSearchParams();
  if (uf) p.set('uf', uf);
  if (nivel) p.set('nivel', nivel);
  if (painel) p.set('painel', '1');
  const texto = p.toString();
  return texto ? `/mapa?${texto}` : '/mapa';
}

export function lerEstadoMapa(p: URLSearchParams): EstadoMapa {
  const uf = (p.get('uf') ?? '').toUpperCase();
  const nivel = p.get('nivel');
  return {
    uf: /^[A-Z]{2}$/.test(uf) ? uf : '',
    nivel: nivel === 'vencido' || nivel === 'breve' ? nivel : '',
    painel: p.get('painel') === '1',
  };
}

/** State de navegação enviado aos destinos: para onde "Voltar ao Mapa" leva. */
export interface EstadoDestino {
  voltarAoMapa: string;
  /** Item do checklist em destaque */
  itemId?: string;
  /** Cartão da ficha em destaque */
  destaque?: 'prazos';
}

/** Lê o "Voltar ao Mapa" do state da navegação; ignora qualquer valor que não seja do Mapa. */
export function lerVoltarAoMapa(state: unknown): string | undefined {
  if (typeof state !== 'object' || state === null) return undefined;
  const v = (state as { voltarAoMapa?: unknown }).voltarAoMapa;
  return typeof v === 'string' && /^\/mapa(\?|$)/.test(v) ? v : undefined;
}

/** Item do checklist em destaque, vindo do state da navegação (ausente = nenhum). */
export function lerItemEmDestaque(state: unknown): string | undefined {
  if (typeof state !== 'object' || state === null) return undefined;
  const v = (state as { itemId?: unknown }).itemId;
  return typeof v === 'string' && v ? v : undefined;
}

/** Cartão da ficha em destaque, vindo do state da navegação. */
export function lerDestaqueFicha(state: unknown): 'prazos' | undefined {
  if (typeof state !== 'object' || state === null) return undefined;
  return (state as { destaque?: unknown }).destaque === 'prazos' ? 'prazos' : undefined;
}

export interface DestinoAlerta {
  para: string;
  state: EstadoDestino;
}

/** Destino do corpo do alerta (ou do selo do chamado, que abre o item do chamado no checklist). */
export function destinoDoAlerta(a: Alerta, voltarAoMapa: string, selo = false): DestinoAlerta {
  const id = encodeURIComponent(a.lojaId);
  if (selo || a.fonte === 'checklist') {
    const itemId = (selo ? a.chamado?.itemId : undefined) ?? a.itemId;
    return {
      para: `/lojas/${id}/checklist`,
      state: { voltarAoMapa, ...(itemId ? { itemId } : {}) },
    };
  }
  if (a.fonte === 'pendencia') {
    return { para: `/implantacoes?loja=${id}`, state: { voltarAoMapa } };
  }
  if (a.fonte === 'agendamento') {
    return { para: `/agenda-fornecedores?data=${a.data ?? ''}`, state: { voltarAoMapa } };
  }
  return { para: `/lojas/${id}`, state: { voltarAoMapa, destaque: 'prazos' } };
}
