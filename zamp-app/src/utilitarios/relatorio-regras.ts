/**
 * Regras puras do Relatório (5.10): período, filtro por datas, contagens, tabelas e conclusões.
 * Sem acesso a armazenamento nem a React. "Hoje" e as datas chegam por parâmetro.
 *
 * Duas regras de produto (decisão de 10/12/2026):
 * - A situação das lojas (totais, marcas, estados, entrega, em implantação, HORSE) é a de HOJE; o
 *   filtro De/Até vale só para itens que têm data (prazos de pendências e alertas, itens do
 *   checklist, chamados, agenda, inaugurações, evidências e validações).
 * - Itens sem data (pendência crítica sem prazo) ficam de fora do período, porque não há data
 *   para comparar.
 */

import type { Loja } from '../tipos/loja.ts';
import { PAPEIS_VALIDACAO } from '../tipos/entrega.ts';
import type {
  BarraMarca,
  CartaoResumo,
  DadosRelatorio,
  FiltroRelatorio,
  ItemPendencia,
  LinhaAtraso,
  LinhaChamado,
  LinhaChecklist,
  LinhaInauguracao,
  LinhaValidacao,
  LinhaVisita,
  Relatorio,
  ResumoHorse,
  SituacaoPorEstadoMarca,
} from '../tipos/relatorio.ts';
import { somarDias, textoQuantidade } from './agenda-regras.ts';
import { ordenarPorData, type Alerta } from './alertas-regras.ts';
import {
  calcularIndicadores,
  diasEntre,
  DIAS_VENCE_EM_BREVE,
  isoParaTexto,
} from './checklist-regras.ts';
import { ehDataIsoValida } from './data-iso.ts';
import { calcularSituacao, ROTULO_SITUACAO_ENTREGA } from './entrega-regras.ts';
import { contarPainelHorse, marcaDoPainel } from './horse-painel-regras.ts';

/** Quantidade de linhas de "Pendências e alertas" mostradas na tela antes de "Ver todas". */
export const LINHAS_PENDENCIAS_NA_TELA = 10;

/** Máximo de estados listados na tabela; o resto vira "Demais (n UF)". */
export const MAXIMO_ESTADOS_NA_TABELA = 7;

export const SEM_MARCA = 'Sem marca';

export const AVISO_PERIODO =
  'A situação das lojas e da HORSE é a de hoje; o filtro vale para itens com data (prazos, chamados, agenda, inaugurações, evidências, validações).';

export const RODAPE_FAISTON =
  'Faiston · IS Tech Serviços, Soluções e Gerenciamento Ltda. · CNPJ 04.416.977/0001-45 · Barueri/SP · faiston.com';

export const MENSAGEM_PERIODO_INVERTIDO = 'A data inicial deve ser anterior ou igual à data final.';
export const MENSAGEM_PERIODO_INVALIDO = 'Informe datas válidas, no formato DD/MM/AAAA.';

/* ---------- período ---------- */

/** Últimos 30 dias, com hoje incluído como data final. */
export function periodoPadrao(hoje: string): { de: string; ate: string } {
  return { de: somarDias(hoje, -30), ate: hoje };
}

/** Mensagem de erro do período; '' = válido. */
export function validarPeriodo(de: string, ate: string): string {
  if (!ehDataIsoValida(de) || !ehDataIsoValida(ate)) return MENSAGEM_PERIODO_INVALIDO;
  return de > ate ? MENSAGEM_PERIODO_INVERTIDO : '';
}

/** Data com valor e dentro de [de, ate], inclusive. Sem data = fora do período. */
export function estaNoPeriodo(data: string | null | undefined, de: string, ate: string): boolean {
  return Boolean(data) && (data as string) >= de && (data as string) <= ate;
}

/** Função "está dentro do período" usada em todos os blocos com data. */
type Dentro = (data: string | null | undefined) => boolean;

/**
 * Período do filtro. Quando ele inclui hoje (caso do padrão), os itens futuros também entram:
 * prazos que vencem em breve, próximas visitas e próximas inaugurações são o que a gestão olha
 * à frente. Com o período todo no passado ou todo no futuro vale só o intervalo exato.
 */
export function periodoComFuturo(hoje: string, de: string, ate: string): Dentro {
  const incluiHoje = estaNoPeriodo(hoje, de, ate);
  return (data) =>
    estaNoPeriodo(data, de, ate) || (incluiHoje && Boolean(data) && (data as string) > ate);
}

/* ---------- apoio ---------- */

/** Nome da loja como no resto do app: "Marca · Loja 0123" quando há marca e número. */
export function rotuloDaLoja(l: Pick<Loja, 'nome' | 'marca' | 'numero'>): string {
  return l.marca && l.numero ? `${l.marca.trim()} · Loja ${l.numero.trim()}` : l.nome;
}

const marcaDe = (l: Pick<Loja, 'marca'>) => l.marca?.trim() || SEM_MARCA;
const porTexto = (a: string, b: string) => a.localeCompare(b, 'pt-BR', { numeric: true });
const arredondar = (parte: number, todo: number) =>
  todo > 0 ? Math.round((parte / todo) * 100) : 0;
const alertas = (n: number) => textoQuantidade(n, 'alerta', 'alertas');

/* ---------- blocos ---------- */

function contarPorMarca(lojas: readonly Loja[]): BarraMarca[] {
  const mapa = new Map<string, number>();
  for (const l of lojas) mapa.set(marcaDe(l), (mapa.get(marcaDe(l)) ?? 0) + 1);
  return [...mapa.entries()]
    .sort((a, b) => b[1] - a[1] || porTexto(a[0], b[0]))
    .map(([marca, quantidade]) => ({
      marca,
      quantidade,
      percentual: arredondar(quantidade, lojas.length),
    }));
}

/** Tabela UF x marca: as maiores UFs (até 7) e "Demais (n UF)"; sempre com linha de total. */
export function montarEstadoMarca(lojas: readonly Loja[]): SituacaoPorEstadoMarca {
  const marcas = contarPorMarca(lojas).map((m) => m.marca);
  const porUf = new Map<string, number[]>();
  for (const l of lojas) {
    const linha = porUf.get(l.uf) ?? marcas.map(() => 0);
    const i = marcas.indexOf(marcaDe(l));
    linha[i] = (linha[i] ?? 0) + 1;
    porUf.set(l.uf, linha);
  }
  const soma = (v: number[]) => v.reduce((a, b) => a + b, 0);
  const todas = [...porUf.entries()]
    .map(([uf, porMarca]) => ({ uf, porMarca, total: soma(porMarca) }))
    .sort((a, b) => b.total - a.total || porTexto(a.uf, b.uf));
  const maisAlemDoLimite = todas.length > MAXIMO_ESTADOS_NA_TABELA + 1;
  const linhas = maisAlemDoLimite ? todas.slice(0, MAXIMO_ESTADOS_NA_TABELA) : todas;
  if (maisAlemDoLimite) {
    const resto = todas.slice(MAXIMO_ESTADOS_NA_TABELA);
    const porMarca = marcas.map((_, i) => resto.reduce((s, r) => s + (r.porMarca[i] ?? 0), 0));
    linhas.push({ uf: `Demais (${resto.length} UF)`, porMarca, total: soma(porMarca) });
  }
  return {
    marcas,
    linhas,
    totaisPorMarca: marcas.map((_, i) => todas.reduce((s, r) => s + (r.porMarca[i] ?? 0), 0)),
    total: lojas.length,
  };
}

function textoSituacaoAlerta(a: Alerta): string {
  if (a.critica) return 'Crítica · sem prazo';
  if (a.nivel === 'vencido') {
    const atraso = -(a.dias ?? 0);
    return `Vencido · ${atraso} ${atraso === 1 ? 'dia' : 'dias'}`;
  }
  return 'Vence em breve';
}

const PESO_SITUACAO_LOJA: Record<Loja['situacao'], string> = {
  ativa: 'Ativa',
  implantacao: 'Em implantação',
  pausada: 'Pausada',
  encerrada: 'Encerrada',
};

function montarResumo(
  escopoLojas: readonly Loja[],
  todasAsLojas: readonly Loja[],
  alertasPeriodo: readonly Alerta[],
  geral: boolean,
  horse: ResumoHorse,
) {
  const vencidos = alertasPeriodo.filter((a) => a.nivel === 'vencido');
  const breves = alertasPeriodo.length - vencidos.length;
  const ufsVencidas = new Set(vencidos.map((a) => a.uf)).size;
  const estadosComVencidos = ufsVencidas;
  const cartaoVencidos: CartaoResumo = {
    rotulo: 'Alertas vencidos',
    valor: String(vencidos.length),
    apoio: geral
      ? vencidos.length === 0
        ? 'sem prazo no período'
        : `em ${textoQuantidade(ufsVencidas, 'estado', 'estados')}`
      : vencidos.length === 0
        ? 'sem prazo no período'
        : 'prazo vencido',
    tom: 'vencido',
  };
  const cartaoBreves: CartaoResumo = {
    rotulo: 'Vencem em breve',
    valor: String(breves),
    apoio: breves === 0 ? 'sem prazo no período' : `em até ${DIAS_VENCE_EM_BREVE} dias`,
    tom: 'breve',
  };
  if (geral) {
    const ativas = todasAsLojas.filter((l) => l.situacao === 'ativa').length;
    const impl = todasAsLojas.filter((l) => l.situacao === 'implantacao').length;
    return {
      cartoes: [
        {
          rotulo: 'Total de lojas',
          valor: String(todasAsLojas.length),
          apoio: 'em todo o Brasil',
          tom: 'normal',
        },
        { rotulo: 'Ativas', valor: String(ativas), apoio: 'em operação', tom: 'normal' },
        {
          rotulo: 'Em implantação',
          valor: String(impl),
          apoio: 'abertura em andamento',
          tom: 'normal',
        },
        cartaoVencidos,
        cartaoBreves,
      ] as CartaoResumo[],
      estadosComVencidos,
      tituloMarcas: 'Lojas por marca',
      marcas: contarPorMarca(todasAsLojas),
      horse,
    };
  }
  const loja = escopoLojas[0];
  return {
    cartoes: [
      {
        rotulo: 'Marca',
        valor: loja ? marcaDe(loja) : '-',
        apoio: loja ? rotuloDaLoja(loja) : '',
        tom: 'normal',
        // nome de marca é texto livre e pode ser longo
        texto: true,
      },
      { rotulo: 'Estado', valor: loja?.uf ?? '-', apoio: loja?.cidade ?? '', tom: 'normal' },
      {
        rotulo: 'Situação',
        valor: loja ? PESO_SITUACAO_LOJA[loja.situacao] : '-',
        apoio: loja?.situacao === 'implantacao' ? 'abertura em andamento' : 'situação de hoje',
        tom: 'normal',
        texto: true,
      },
      cartaoVencidos,
      cartaoBreves,
    ] as CartaoResumo[],
    estadosComVencidos,
    tituloMarcas: 'Marca da loja',
    marcas: contarPorMarca(escopoLojas),
    horse,
  };
}

const TEXTO_SEM_HORSE_MARCA = 'Sem HORSE para esta marca';
const TEXTO_SEM_HORSE_LOJA = 'Sem HORSE em andamento para esta loja';

/**
 * HORSE por situação: situação atual, sem filtro de período. Geral = linhas do Painel HORSE
 * (mesma regra e mesma situação do painel, via contarPainelHorse). Por loja = a linha da loja.
 */
function montarHorse(dados: DadosRelatorio, geral: boolean, loja: Loja | undefined): ResumoHorse {
  if (geral) {
    const c = contarPainelHorse(dados.horse);
    return { contagens: { aguardando: c.aguardando, pronta: c.pronta, enviada: c.enviada } };
  }
  const linha = loja ? dados.horse.filter((l) => l.id === loja.id) : [];
  if (linha.length === 0) {
    return {
      contagens: null,
      semHorse: marcaDoPainel(loja?.marca) ? TEXTO_SEM_HORSE_LOJA : TEXTO_SEM_HORSE_MARCA,
    };
  }
  const c = contarPainelHorse(linha);
  return { contagens: { aguardando: c.aguardando, pronta: c.pronta, enviada: c.enviada } };
}

function montarPendencias(
  alertasPeriodo: readonly Alerta[],
  nomes: ReadonlyMap<string, string>,
): ItemPendencia[] {
  return ordenarPorData(alertasPeriodo, 'antigos').map((a) => ({
    lojaRotulo: nomes.get(a.lojaId) ?? a.lojaNome,
    titulo: a.titulo,
    ...(a.data ? { data: a.data } : {}),
    nivel: a.nivel,
    situacao: textoSituacaoAlerta(a),
  }));
}

function itemTemDataNoPeriodo(
  i: { prazo?: string; atualizado_em?: string },
  dentro: Dentro,
): boolean {
  return dentro(i.prazo) || dentro(i.atualizado_em);
}

function montarChecklist(
  dados: DadosRelatorio,
  escopoLojas: readonly Loja[],
  dentro: Dentro,
): LinhaChecklist[] {
  const linhas: LinhaChecklist[] = [];
  for (const l of escopoLojas) {
    const itens = dados.checklists[l.id] ?? [];
    if (!itens.some((i) => itemTemDataNoPeriodo(i, dentro))) continue;
    const ind = calcularIndicadores(itens, dados.hoje);
    if (ind.total === 0) continue;
    linhas.push({
      lojaRotulo: rotuloDaLoja(l),
      percentual: arredondar(ind.concluidos, ind.total),
      concluidos: ind.concluidos,
      total: ind.total,
    });
  }
  return linhas.sort((a, b) => a.percentual - b.percentual || porTexto(a.lojaRotulo, b.lojaRotulo));
}

function montarAgenda(
  dados: DadosRelatorio,
  ids: ReadonlySet<string>,
  nomes: ReadonlyMap<string, string>,
  dentro: Dentro,
): { visitas: LinhaVisita[]; atrasos: LinhaAtraso[] } {
  const noPeriodo = dados.agendamentos.filter((a) => ids.has(a.lojaId) && dentro(a.data));
  const visitas = noPeriodo
    .filter((a) => a.situacao === 'agendado' && (a.data as string) >= dados.hoje)
    .map((a) => ({
      data: a.data as string,
      lojaRotulo: nomes.get(a.lojaId) ?? a.lojaId,
      fornecedor: a.fornecedor,
    }))
    .sort((a, b) => a.data.localeCompare(b.data) || porTexto(a.lojaRotulo, b.lojaRotulo));
  const porFornecedor = new Map<string, number>();
  for (const a of noPeriodo) {
    if (a.situacao === 'concluido' || (a.data as string) >= dados.hoje) continue;
    porFornecedor.set(a.fornecedor, (porFornecedor.get(a.fornecedor) ?? 0) + 1);
  }
  const atrasos = [...porFornecedor.entries()]
    .map(([fornecedor, qtd]) => ({ fornecedor, atrasos: qtd }))
    .sort((a, b) => b.atrasos - a.atrasos || porTexto(a.fornecedor, b.fornecedor));
  return { visitas, atrasos };
}

function montarEntrega(
  dados: DadosRelatorio,
  escopoLojas: readonly Loja[],
  geral: boolean,
  dentro: Dentro,
) {
  // Em "Geral" só entram as lojas em implantação (a entrega é da abertura); em "Por loja", a loja.
  const paraSituacao = geral
    ? escopoLojas.filter((l) => l.situacao === 'implantacao')
    : escopoLojas;
  const situacoes = paraSituacao.map((l) => {
    const e = dados.entregas[l.id];
    return e ? calcularSituacao(e) : 'em_andamento';
  });
  const contar = (s: string) => situacoes.filter((x) => x === s).length;
  let evidencias = 0;
  let lojasComEvidencias = 0;
  const porPapel = new Map<string, number>();
  for (const l of escopoLojas) {
    const e = dados.entregas[l.id];
    if (!e) continue;
    const doPeriodo = e.evidencias.filter((ev) => dentro(ev.data));
    evidencias += doPeriodo.length;
    if (doPeriodo.length > 0) lojasComEvidencias += 1;
    if (e.validacao && dentro(e.validacao.data)) {
      porPapel.set(e.validacao.papel, (porPapel.get(e.validacao.papel) ?? 0) + 1);
    }
  }
  const validacoes: LinhaValidacao[] = PAPEIS_VALIDACAO.filter((p) => porPapel.has(p)).map((p) => ({
    papel: p,
    validacoes: porPapel.get(p) ?? 0,
  }));
  return {
    emAndamento: contar('em_andamento'),
    pronta: contar('pronta'),
    validada: contar('validada'),
    evidencias,
    lojasComEvidencias,
    validacoes,
  };
}

function montarInauguracoes(
  dados: DadosRelatorio,
  escopoLojas: readonly Loja[],
  dentro: Dentro,
): { proximas: LinhaInauguracao[]; atrasadas: LinhaInauguracao[] } {
  const proximas: LinhaInauguracao[] = [];
  const atrasadas: LinhaInauguracao[] = [];
  for (const l of escopoLojas) {
    if (l.situacao !== 'implantacao' || !dentro(l.inauguracao)) continue;
    const data = l.inauguracao as string;
    if (data >= dados.hoje) proximas.push({ lojaRotulo: rotuloDaLoja(l), data });
    else
      atrasadas.push({
        lojaRotulo: rotuloDaLoja(l),
        data,
        diasAtraso: diasEntre(data, dados.hoje),
      });
  }
  const porData = (a: LinhaInauguracao, b: LinhaInauguracao) =>
    a.data.localeCompare(b.data) || porTexto(a.lojaRotulo, b.lojaRotulo);
  return { proximas: proximas.sort(porData), atrasadas: atrasadas.sort(porData) };
}

/* ---------- conclusões ---------- */

/** Frases geradas só por regras a partir dos números do relatório; nada é inventado. */
export function gerarConclusoes(r: Omit<Relatorio, 'conclusoes'>): string[] {
  if (r.periodoVazio) {
    return [
      'Nenhum item com data no período; a situação das lojas é a de hoje.',
      'Ajuste o período para ver prazos, chamados, agenda, inaugurações, evidências e validações.',
    ];
  }
  const f: string[] = [];
  const valor = (rotulo: string) =>
    Number(r.resumo.cartoes.find((c) => c.rotulo === rotulo)?.valor ?? 0);
  const vencidos = valor('Alertas vencidos');
  const breves = valor('Vencem em breve');
  const e = r.entrega;
  if (r.escopo === 'geral') {
    if (vencidos > 0) {
      f.push(
        `${alertas(vencidos)} ${vencidos === 1 ? 'vencido' : 'vencidos'}${r.resumo.estadosComVencidos > 0 ? `, em ${textoQuantidade(r.resumo.estadosComVencidos, 'estado', 'estados')}` : ''}, ${vencidos === 1 ? 'exige' : 'exigem'} ação prioritária.`,
      );
    } else {
      f.push('Nenhum alerta vencido no período.');
    }
    if (breves > 0)
      f.push(
        `${alertas(breves)} ${breves === 1 ? 'vence' : 'vencem'} em até ${DIAS_VENCE_EM_BREVE} dias.`,
      );
    const impl = valor('Em implantação');
    if (impl > 0) {
      f.push(
        `${textoQuantidade(impl, 'loja em implantação', 'lojas em implantação')}${e.pronta > 0 ? `, das quais ${e.pronta} ${e.pronta === 1 ? 'está pronta' : 'estão prontas'} para validar` : ''}.`,
      );
    }
  } else {
    const pct = r.checklist[0]?.percentual;
    const partes: string[] = [];
    if (pct !== undefined) partes.push(`${pct}% do checklist concluído`);
    partes.push(`${vencidos} ${vencidos === 1 ? 'alerta vencido' : 'alertas vencidos'}`);
    f.push(`Loja com ${partes.join(' e ')}.`);
    const situacaoEntrega = e.validada > 0 ? 'validada' : e.pronta > 0 ? 'pronta' : 'em_andamento';
    f.push(
      `Entrega ${ROTULO_SITUACAO_ENTREGA[situacaoEntrega].toLowerCase()}: ${textoQuantidade(e.evidencias, 'evidência registrada', 'evidências registradas')} no período${situacaoEntrega === 'validada' ? '.' : ' e validação ainda não registrada.'}`,
    );
  }
  const ag = r.agenda.atrasos;
  if (ag.length > 0) {
    const topo = ag[0] as LinhaAtraso;
    if (ag.length === 1 || topo.atrasos > (ag[1] as LinhaAtraso).atrasos) {
      f.push(
        `${topo.fornecedor} concentra o maior número de atrasos na agenda do período (${topo.atrasos}).`,
      );
    } else {
      f.push(
        `Há atrasos na agenda do período em ${textoQuantidade(ag.length, 'fornecedor', 'fornecedores')}, sem concentração em um só.`,
      );
    }
  }
  const atr = r.inauguracoes.atrasadas.length;
  if (atr > 0) {
    f.push(
      `${textoQuantidade(atr, 'inauguração com data prevista vencida', 'inaugurações com data prevista vencida')}.`,
    );
  }
  if (r.escopo === 'loja' && r.inauguracoes.proximas[0]) {
    f.push(`Inauguração prevista para ${isoParaTexto(r.inauguracoes.proximas[0].data)}.`);
  }
  if (f.length === 0) f.push('Sem pontos de atenção nos números do período.');
  return f;
}

/* ---------- relatório completo ---------- */

/**
 * Monta o relatório a partir dos dados carregados e do filtro. Escopo "loja" sem loja
 * encontrada gera um relatório sem lojas (a tela pede para escolher a loja antes).
 */
export function montarRelatorio(dados: DadosRelatorio, filtro: FiltroRelatorio): Relatorio {
  const { de, ate } = filtro;
  const geral = filtro.escopo === 'geral';
  const dentro = periodoComFuturo(dados.hoje, de, ate);
  const escopoLojas = geral ? dados.lojas : dados.lojas.filter((l) => l.id === filtro.lojaId);
  const ids = new Set(escopoLojas.map((l) => l.id));
  const nomes = new Map(escopoLojas.map((l) => [l.id, rotuloDaLoja(l)]));
  const alertasPeriodo = dados.alertas.filter((a) => ids.has(a.lojaId) && dentro(a.data));
  const chamados: LinhaChamado[] = dados.chamados
    .filter((c) => ids.has(c.loja_id) && dentro(c.data))
    .sort((a, b) => a.data.localeCompare(b.data) || porTexto(a.numero, b.numero))
    .map((c) => ({ numero: c.numero, item: c.item, data: c.data }));
  const checklist = montarChecklist(dados, escopoLojas, dentro);
  const agenda = montarAgenda(dados, ids, nomes, dentro);
  const entrega = montarEntrega(dados, escopoLojas, geral, dentro);
  const inauguracoes = montarInauguracoes(dados, escopoLojas, dentro);
  const loja = geral ? undefined : escopoLojas[0];
  const temItensComData =
    alertasPeriodo.length > 0 ||
    chamados.length > 0 ||
    checklist.length > 0 ||
    agenda.visitas.length > 0 ||
    agenda.atrasos.length > 0 ||
    entrega.evidencias > 0 ||
    entrega.validacoes.length > 0 ||
    inauguracoes.proximas.length + inauguracoes.atrasadas.length > 0;
  const semConclusoes: Omit<Relatorio, 'conclusoes'> = {
    geradoEm: dados.hoje,
    de,
    ate,
    escopo: filtro.escopo,
    escopoTexto: loja ? `${rotuloDaLoja(loja)} (${loja.uf})` : 'Geral',
    subtitulo: loja ? `Por loja · ${rotuloDaLoja(loja)}` : 'Geral · todas as lojas',
    periodoVazio: !temItensComData,
    resumo: montarResumo(
      escopoLojas,
      dados.lojas,
      alertasPeriodo,
      geral,
      montarHorse(dados, geral, loja),
    ),
    estadoMarca: geral ? montarEstadoMarca(escopoLojas) : null,
    pendencias: montarPendencias(alertasPeriodo, nomes),
    checklist,
    chamados,
    agenda,
    entrega,
    inauguracoes,
  };
  return { ...semConclusoes, conclusoes: gerarConclusoes(semConclusoes) };
}
