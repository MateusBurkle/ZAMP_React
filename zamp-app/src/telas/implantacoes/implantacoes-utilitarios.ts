/**
 * Funções puras para cálculos de KPIs, filtros e ordenação de lojas e pendências
 * Usadas pelos componentes da tela Implantações.
 *
 * Nenhuma função aqui faz I/O; todas recebem dados já carregados.
 * Nunca acessam serviços ou localStorage diretamente.
 */

import type { Loja, PendenciaImplantacao } from '../../tipos/loja.ts';

// ========== Utilitários de formatação ==========

/** Extrai as primeiras letras de cada palavra (máximo 2 caracteres) */
export function ini(texto: string): string {
  if (!texto) return '';
  return texto
    .trim()
    .split(' ')
    .map((palavra) => palavra[0]?.toUpperCase() || '')
    .join('')
    .slice(0, 2);
}

/** Cores padrão das etapas de implantação */
export const IMP_COR = {
  planejamento: '#8B7DFF', // roxo
  aprovacao: '#5B8CFF', // azul
  obras: '#B15CFF', // magenta
  equipamentos: '#2FB4FF', // ciano
  pre_inauguracao: '#16C5C0', // turquesa
  pos_inauguracao: '#12B981', // verde
} as const;

// ========== Tipos de suporte ==========

/** Filtros extras acionados pelos indicadores (não têm campo próprio na lista). */
export type FiltroExtra = '' | 'prazo7' | 'prazo15' | 'prazo30' | 'risco' | 'vencidas' | 'pos';

export interface FiltrosImplantacoes {
  uf: string;
  cliente: string;
  marca: string;
  etapa: string;
  risco: string;
  montadora: string;
  situacao: string;
  busca: string;
  agrupamento?: boolean;
  extra: FiltroExtra;
}

export const FILTROS_INICIAIS: FiltrosImplantacoes = {
  uf: '',
  cliente: '',
  marca: '',
  etapa: '',
  risco: '',
  montadora: '',
  situacao: '',
  busca: '',
  agrupamento: false,
  extra: '',
};

/** Opções do filtro Situação. '' é o padrão ("Não concluídas"). */
export const OPCOES_SITUACAO: ReadonlyArray<readonly [string, string]> = [
  ['', 'Não concluídas'],
  ['implantacao', 'Em aberto'],
  ['ativa', 'Ativas'],
  ['concluida', 'Concluídas'],
  ['todas', 'Todas'],
];

export function rotuloSituacao(situacao: string): string {
  return OPCOES_SITUACAO.find(([v]) => v === situacao)?.[1] ?? 'Não concluídas';
}

export const ROTULOS_EXTRA: Record<Exclude<FiltroExtra, ''>, string> = {
  prazo7: 'Inauguram em até 7 dias',
  prazo15: 'Inauguram em até 15 dias',
  prazo30: 'Inauguram em até 30 dias',
  risco: 'Em risco ou escaladas',
  vencidas: 'Com pendências vencidas',
  pos: 'Com pendências pós-inauguração',
};

/** Singular ou plural: plural(2, 'loja', 'lojas') */
export function pluralizar(n: number, singular: string, plural: string): string {
  return n === 1 ? singular : plural;
}

// ========== Cálculos de KPI ==========

/** Conta lojas com situacao === 'implantacao' */
export function contarLojasAbertas(lojas: Loja[]): number {
  return lojas.filter((l) => l.situacao === 'implantacao').length;
}

/** Conta lojas ativas que têm dados de implantação (etapa preenchida) */
export function contarLojasAtivas(lojas: Loja[]): number {
  return lojas.filter((l) => l.situacao === 'ativa' && l.etapa).length;
}

/** Conta lojas que inauguram em até N dias a partir de hoje */
export function contarLojasPorPrazo(lojas: Loja[], dias: number, hoje?: string): number {
  const dataHoje = hoje || new Date().toISOString().split('T')[0] || '';
  const dataLimite = new Date(`${dataHoje}T00:00:00Z`);
  dataLimite.setDate(dataLimite.getDate() + dias);

  return lojas.filter((l) => {
    if (!l.inauguracao) return false;
    const dataInauguracao = new Date(`${l.inauguracao}T00:00:00Z`);
    return dataInauguracao >= new Date(`${dataHoje}T00:00:00Z`) && dataInauguracao <= dataLimite;
  }).length;
}

/** Conta lojas com risco === 'alto' */
export function contarEmRisco(lojas: Loja[]): number {
  return lojas.filter((l) => l.risco === 'alto').length;
}

/** Conta pendências vencidas (prazo < hoje e não concluídas) */
export function contarPendenciasVencidas(
  pendencias: PendenciaImplantacao[],
  hoje?: string,
): number {
  const dataHoje = hoje || new Date().toISOString().split('T')[0] || '';
  return pendencias.filter((p) => p.prazo && p.prazo < dataHoje && !p.concluida).length;
}

/** Conta pendências pós-inauguração (lojas em pos_inauguracao que têm pendências não concluídas) */
export function contarPendenciasPosPosInauguracao(
  pendencias: PendenciaImplantacao[],
  lojas: Loja[],
): number {
  const lojasPos = new Set(
    lojas
      .filter((l) => l.situacao_impl === 'concluida' || l.etapa === 'pos_inauguracao')
      .map((l) => l.id),
  );
  return pendencias.filter((p) => lojasPos.has(p.loja_id) && !p.concluida).length;
}

/** Conta itens que precisam de atenção: pendências críticas não concluídas + lojas em risco */
export function contarItensAtencao(lojas: Loja[]): number {
  return lojas.filter((l) => l.risco === 'alto' || l.escalada).length;
}

/**
 * Calcula score de atenção para uma loja (0-100).
 * Retorna score e lista de mensagens com tipologia (bad/warn/info) que justificam o score.
 */
export function calcularScoreAtencao(
  loja: Loja,
  pendencias: PendenciaImplantacao[],
  hoje?: string,
): { score: number; mensagens: Array<[string, string]> } {
  const dataHoje = hoje || new Date().toISOString().split('T')[0] || '';
  const mensagens: Array<[string, string]> = [];
  let score = 0;

  const pendenciasLoja = pendencias.filter((p) => p.loja_id === loja.id);
  const pendenciasAbertasOuCriticas = pendenciasLoja.filter(
    (p) => !p.concluida && (p.critica || (p.prazo && p.prazo < dataHoje)),
  );

  if (loja.risco === 'alto') {
    score += 50;
    mensagens.push(['bad', 'Risco alto']);
  } else if (loja.risco === 'medio') {
    score += 25;
  }

  if (loja.escalada) {
    score += 30;
    mensagens.push(['bad', 'Escalada']);
  }

  if (pendenciasAbertasOuCriticas.length > 0) {
    score += Math.min(20, pendenciasAbertasOuCriticas.length * 5);
    const nCriticas = pendenciasAbertasOuCriticas.length;
    mensagens.push([
      'bad',
      `${nCriticas} ${nCriticas === 1 ? 'pendência crítica' : 'pendências críticas'}`,
    ]);
  }

  // Verificar atrasos de inauguração e prazos futuros
  const dias = diasAte(loja.inauguracao || '', dataHoje);
  if (dias !== null && dias < 0 && loja.etapa !== 'pos_inauguracao') {
    // Inauguração atrasada
    mensagens.push(['bad', `Inauguração atrasada há ${-dias} dia${dias === -1 ? '' : 's'}`]);
  } else if (
    dias !== null &&
    dias >= 0 &&
    dias <= 7 &&
    loja.etapa &&
    ['planejamento', 'aprovacao', 'obras', 'equipamentos'].includes(loja.etapa)
  ) {
    // Inauguração próxima (até 7 dias)
    mensagens.push([
      'warn',
      dias === 0 ? 'Inaugura hoje' : `Inaugura em ${dias} dia${dias === 1 ? '' : 's'}`,
    ]);
  }

  // Verificar pendências de montadora vencidas
  if (
    pendenciasLoja.some(
      (p) => p.categoria === 'montadora' && !p.concluida && p.prazo && p.prazo < dataHoje,
    )
  ) {
    mensagens.push(['warn', 'Montadora atrasada']);
  }

  // Verificar pendências vencidas
  const vencidas = pendenciasLoja.filter(
    (p) => !p.concluida && p.prazo && p.prazo < dataHoje,
  ).length;
  if (vencidas > 0) {
    mensagens.push([
      'warn',
      `${vencidas} pendência${vencidas === 1 ? '' : 's'} vencida${vencidas === 1 ? '' : 's'}`,
    ]);
  }

  // Documentação pendente (info)
  if (pendenciasLoja.some((p) => p.categoria === 'documentacao' && !p.concluida)) {
    mensagens.push(['info', 'Documentação pendente']);
  }

  return {
    score: Math.min(100, score),
    mensagens,
  };
}

/**
 * Calcula a cor de marca (0-5) baseado em hash da string
 * Retorna um número entre 0 e 5 para ser usado em sc0, sc1, ..., sc5
 */
export function rdCor(id: string): number {
  if (!id) return 0;
  let h = 0;
  for (const ch of String(id)) {
    h = (h * 31 + ch.charCodeAt(0)) % 6;
  }
  return h;
}

// ========== Filtros ==========

export function filtrarPorEstado(lojas: Loja[], uf: string): Loja[] {
  if (!uf) return lojas;
  return lojas.filter((l) => l.uf === uf.toUpperCase());
}

export function filtrarPorCliente(lojas: Loja[], cliente: string): Loja[] {
  if (!cliente) return lojas;
  return lojas.filter((l) => l.cliente?.toLowerCase().includes(cliente.toLowerCase()));
}

export function filtrarPorMarca(lojas: Loja[], marca: string): Loja[] {
  if (!marca) return lojas;
  return lojas.filter((l) => l.marca?.toLowerCase().includes(marca.toLowerCase()));
}

export function filtrarPorEtapa(lojas: Loja[], etapa: string): Loja[] {
  if (!etapa) return lojas;
  return lojas.filter((l) => l.etapa === etapa);
}

export function filtrarPorRisco(lojas: Loja[], risco: string): Loja[] {
  if (!risco) return lojas;
  return lojas.filter((l) => l.risco === risco);
}

export function filtrarPorMontadora(lojas: Loja[], montadora: string): Loja[] {
  if (!montadora) return lojas;
  return lojas.filter((l) => l.montadora?.toLowerCase().includes(montadora.toLowerCase()));
}

/**
 * Situação: '' = não concluídas (padrão), 'todas' = sem filtro,
 * 'concluida' = implantação concluída; os demais valores comparam a situação da loja.
 */
export function filtrarPorSituacao(lojas: Loja[], situacao: string): Loja[] {
  if (situacao === 'todas') return lojas;
  if (!situacao) return lojas.filter((l) => l.situacao_impl !== 'concluida');
  if (situacao === 'concluida') return lojas.filter((l) => l.situacao_impl === 'concluida');
  return lojas.filter((l) => l.situacao === situacao);
}

export interface ContextoFiltros {
  pendencias: PendenciaImplantacao[];
  hoje?: string;
}

/** Filtro extra dos indicadores (prazo, risco, pendências vencidas ou pós-inauguração). */
export function filtrarPorExtra(lojas: Loja[], extra: FiltroExtra, ctx: ContextoFiltros): Loja[] {
  if (!extra) return lojas;
  const hoje = ctx.hoje || new Date().toISOString().split('T')[0] || '';
  if (extra === 'risco') return lojas.filter((l) => l.risco === 'alto' || l.escalada);
  if (extra === 'vencidas') {
    const ids = new Set(
      ctx.pendencias.filter((p) => p.prazo && p.prazo < hoje && !p.concluida).map((p) => p.loja_id),
    );
    return lojas.filter((l) => ids.has(l.id));
  }
  if (extra === 'pos') {
    const ids = new Set(ctx.pendencias.filter((p) => !p.concluida).map((p) => p.loja_id));
    return lojas.filter(
      (l) => (l.situacao_impl === 'concluida' || l.etapa === 'pos_inauguracao') && ids.has(l.id),
    );
  }
  const dias = Number(extra.replace('prazo', ''));
  return lojasNoPrazo(lojas, dias, hoje);
}

/** Lojas em implantação que inauguram de hoje até hoje + N dias. */
export function lojasNoPrazo(lojas: Loja[], dias: number, hoje?: string): Loja[] {
  const dataHoje = hoje || new Date().toISOString().split('T')[0] || '';
  const limite = new Date(`${dataHoje}T00:00:00Z`);
  limite.setUTCDate(limite.getUTCDate() + dias);
  const limiteIso = limite.toISOString().split('T')[0] || '';
  return lojas.filter(
    (l) =>
      l.situacao === 'implantacao' &&
      !!l.etapa &&
      !!l.inauguracao &&
      l.inauguracao >= dataHoje &&
      l.inauguracao <= limiteIso,
  );
}

export function filtrarPorBusca(lojas: Loja[], termo: string): Loja[] {
  if (!termo) return lojas;
  const t = termo.toLowerCase();
  return lojas.filter(
    (l) =>
      l.nome.toLowerCase().includes(t) ||
      l.codigo?.toLowerCase().includes(t) ||
      l.cidade.toLowerCase().includes(t),
  );
}

export function aplicarTodosFiltros(
  lojas: Loja[],
  filtros: FiltrosImplantacoes,
  ctx: ContextoFiltros = { pendencias: [] },
): Loja[] {
  let resultado = lojas;
  resultado = filtrarPorEstado(resultado, filtros.uf);
  resultado = filtrarPorCliente(resultado, filtros.cliente);
  resultado = filtrarPorMarca(resultado, filtros.marca);
  resultado = filtrarPorEtapa(resultado, filtros.etapa);
  resultado = filtrarPorRisco(resultado, filtros.risco);
  resultado = filtrarPorMontadora(resultado, filtros.montadora);
  resultado = filtrarPorSituacao(resultado, filtros.situacao);
  resultado = filtrarPorBusca(resultado, filtros.busca);
  resultado = filtrarPorExtra(resultado, filtros.extra, ctx);
  return resultado;
}

// ========== Ordenação ==========

export function ordenarLojas(
  lojas: Loja[],
  modo: 'nome' | 'atencao' | 'inauguracao',
  pendencias?: PendenciaImplantacao[],
  hoje?: string,
): Loja[] {
  const copia = [...lojas];

  if (modo === 'nome') {
    return copia.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  }

  if (modo === 'atencao' && pendencias) {
    return copia.sort((a, b) => {
      const scoreA = calcularScoreAtencao(a, pendencias, hoje).score;
      const scoreB = calcularScoreAtencao(b, pendencias, hoje).score;
      return scoreB - scoreA;
    });
  }

  if (modo === 'inauguracao') {
    return copia.sort((a, b) => {
      if (!a.inauguracao && !b.inauguracao) return 0;
      if (!a.inauguracao) return 1;
      if (!b.inauguracao) return -1;
      return a.inauguracao.localeCompare(b.inauguracao);
    });
  }

  return copia;
}

// ========== Agrupamento ==========

export function agruparPorMarca(lojas: Loja[]): Map<string, Loja[]> {
  const grupos = new Map<string, Loja[]>();
  for (const loja of lojas) {
    const marca = loja.marca || 'Sem marca';
    const grupo = grupos.get(marca);
    if (grupo) {
      grupo.push(loja);
    } else {
      grupos.set(marca, [loja]);
    }
  }
  return grupos;
}

export function extrairValoresUnicos(lojas: Loja[], campo: keyof Loja): string[] {
  const valores = new Set<string>();
  for (const loja of lojas) {
    const valor = loja[campo];
    if (typeof valor === 'string' && valor) {
      valores.add(valor);
    }
  }
  return Array.from(valores).sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

// ========== Utilitários de data ==========

/**
 * Calcula dias até uma data alvo a partir de hoje.
 * Retorna null se a data for inválida.
 */
export function diasAte(dataAlvo: string, hoje?: string): number | null {
  try {
    const h = hoje
      ? new Date(`${hoje}T00:00:00Z`)
      : new Date(new Date().toISOString().split('T')[0] + 'T00:00:00Z');
    const alvo = new Date(`${dataAlvo}T00:00:00Z`);
    if (Number.isNaN(alvo.getTime())) return null;
    const msPerDay = 24 * 60 * 60 * 1000;
    return Math.ceil((alvo.getTime() - h.getTime()) / msPerDay);
  } catch {
    return null;
  }
}

/** Verifica se uma data é anterior a hoje (vencida) */
export function ehVencido(prazo: string, hoje?: string): boolean {
  const h = hoje || new Date().toISOString().split('T')[0] || '';
  return prazo < h;
}

/** Formata data de AAAA-MM-DD para DD/MM/AAAA */
export function formatarData(data: string): string {
  if (!data || !/^\d{4}-\d{2}-\d{2}$/.test(data)) return '';
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
}

/** Retorna N lojas com data de inauguração mais próxima */
export function proximasInaugurações(lojas: Loja[], limite: number = 5, hoje?: string): Loja[] {
  const h = hoje || new Date().toISOString().split('T')[0] || '';
  return lojas
    .filter((l) => l.inauguracao && l.inauguracao >= h)
    .sort((a, b) => (a.inauguracao || '').localeCompare(b.inauguracao || ''))
    .slice(0, limite);
}

// ========== Próximas inaugurações (lista completa com filtros) ==========

/** Data de hoje (hora local) em AAAA-MM-DD. Função isolada para poder ser injetada em testes. */
export function hojeISOLocal(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

const ISO_DATA = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Todas as inaugurações futuras (data >= hoje), da mais próxima para a mais distante.
 * Ignora lojas sem data ou com data fora do formato AAAA-MM-DD. Empate: ordem por nome.
 */
export function inauguracoesFuturas(lojas: Loja[], hoje: string): Loja[] {
  return lojas
    .filter((l) => !!l.inauguracao && ISO_DATA.test(l.inauguracao) && l.inauguracao >= hoje)
    .sort(
      (a, b) =>
        (a.inauguracao as string).localeCompare(b.inauguracao as string) ||
        a.nome.localeCompare(b.nome, 'pt-BR'),
    );
}

export interface FiltroInauguracao {
  ano: string;
  mes: string;
  dia: string;
}

export const FILTRO_INAUGURACAO_VAZIO: FiltroInauguracao = { ano: '', mes: '', dia: '' };

/** Aplica ano, mês e dia (combinados). Dia só vale com mês e ano escolhidos. */
export function filtrarInauguracoes(lojas: Loja[], f: FiltroInauguracao): Loja[] {
  return lojas.filter((l) => {
    const [a, m, d] = (l.inauguracao || '').split('-');
    if (f.ano && a !== f.ano) return false;
    if (f.mes && m !== f.mes) return false;
    if (f.mes && f.dia && d !== f.dia) return false;
    return true;
  });
}

/** Valores distintos (ordenados) de ano, mês ou dia existentes nas lojas, dado o filtro acima deles. */
export function opcoesInauguracao(
  lojas: Loja[],
  nivel: 'ano' | 'mes' | 'dia',
  f: FiltroInauguracao,
): string[] {
  const base = filtrarInauguracoes(
    lojas,
    nivel === 'ano'
      ? FILTRO_INAUGURACAO_VAZIO
      : nivel === 'mes'
        ? { ano: f.ano, mes: '', dia: '' }
        : { ano: f.ano, mes: f.mes, dia: '' },
  );
  const idx = nivel === 'ano' ? 0 : nivel === 'mes' ? 1 : 2;
  const set = new Set(base.map((l) => (l.inauguracao as string).split('-')[idx] as string));
  return Array.from(set).sort();
}

// ========== Indicadores como filtro ==========

export type ChaveKpi = 'abertas' | 'ativas' | FiltroExtra;

/** Situação que cada indicador impõe à lista. */
const SITUACAO_DO_KPI: Record<Exclude<ChaveKpi, ''>, string> = {
  abertas: 'implantacao',
  ativas: 'ativa',
  prazo7: 'implantacao',
  prazo15: 'implantacao',
  prazo30: 'implantacao',
  risco: 'implantacao',
  vencidas: 'todas',
  pos: 'todas',
};

/** O indicador está ativo? Deriva dos filtros, então fica sincronizado com os selects. */
export function kpiAtivo(f: FiltrosImplantacoes, chave: Exclude<ChaveKpi, ''>): boolean {
  if (chave === 'abertas') return !f.extra && f.situacao === 'implantacao';
  if (chave === 'ativas') return !f.extra && f.situacao === 'ativa';
  return f.extra === chave;
}

/** Liga ou desliga um indicador: clicar de novo volta ao padrão (Não concluídas). */
export function alternarKpi(
  f: FiltrosImplantacoes,
  chave: Exclude<ChaveKpi, ''>,
): FiltrosImplantacoes {
  if (kpiAtivo(f, chave)) return { ...f, extra: '', situacao: '' };
  const extra: FiltroExtra = chave === 'abertas' || chave === 'ativas' ? '' : chave;
  return { ...f, extra, situacao: SITUACAO_DO_KPI[chave] };
}

/** Quantos filtros (além da busca) estão ativos, para o contador do botão "Filtros". */
export function contarFiltrosAtivos(f: FiltrosImplantacoes): number {
  return [f.cliente, f.marca, f.etapa, f.risco, f.situacao, f.extra, f.uf, f.montadora].filter(
    Boolean,
  ).length;
}
