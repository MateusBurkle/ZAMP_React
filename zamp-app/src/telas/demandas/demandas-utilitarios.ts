/**
 * Funções de apoio da tela Demandas (visão Quadro).
 * Origem: protótipo (CORES, COR_ESC, iniciais, Fe e chipPrazo em referencia/telas/demandas.js
 * e referencia/compartilhado.js).
 */

import type { CSSProperties } from 'react';
import {
  ErroValidacaoDemanda,
  ehMeu,
  estaAtrasado,
  filtrarCartoes,
  hojeISO,
  somarDias,
} from '../../servicos/demandas-servico.ts';
import type {
  CorEtiqueta,
  Demanda,
  Etiqueta,
  FiltroDemandas,
  SituacaoDemanda,
} from '../../tipos/demanda.ts';
import type { Vista } from './vistas.ts';

/** Hexadecimais das 8 cores de etiqueta (CORES do protótipo). */
export const CORES_HEX: Record<CorEtiqueta, string> = {
  azul: '#0054EC',
  indigo: '#2226C0',
  ciano: '#00FAFB',
  magenta: '#FD11A4',
  coral: '#FD5665',
  roxo: '#960A9C',
  grafite: '#4A4E5E',
  cinza: '#C9CCD6',
};

/**
 * Cores em que o texto da etiqueta fica escuro (#151720). Além das claras do protótipo (ciano, cinza),
 * magenta (4,93:1) e coral (5,70:1) usam texto escuro, pois o branco dá só 3,63:1 e 3,14:1 (mínimo 4,5:1).
 */
const CORES_CLARAS: ReadonlySet<CorEtiqueta> = new Set<CorEtiqueta>([
  'ciano',
  'cinza',
  'magenta',
  'coral',
]);

/** Variáveis CSS --c (fundo) e --t (texto) usadas por `.dm-etq`. */
export function estiloEtiqueta(etiqueta: Etiqueta): CSSProperties {
  return {
    '--c': CORES_HEX[etiqueta.cor] ?? CORES_HEX.azul,
    '--t': CORES_CLARAS.has(etiqueta.cor) ? '#151720' : '#fff',
  } as CSSProperties;
}

/** Iniciais de um nome ou e-mail (até 2 letras). */
export function iniciais(nome: string): string {
  const partes = (nome || '?')
    .replace(/@.*/, '')
    .split(/[\s._-]+/)
    .filter(Boolean);
  return `${partes[0]?.[0] ?? '?'}${partes[1]?.[0] ?? ''}`.toUpperCase();
}

/** AAAA-MM-DD para DD/MM/AAAA. */
export function formatarData(iso: string): string {
  return iso.split('-').reverse().join('/');
}

/** Data e hora ISO para DD/MM/AAAA HH:mm, no horário local. Texto inválido volta como veio. */
export function formatarDataHora(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** Classe do selo de prazo: concluída = ok, vencido = late, até amanhã = soon. */
export function classePrazo(
  cartao: Demanda,
  hoje: string = hojeISO(),
): '' | 'ok' | 'late' | 'soon' {
  if (!cartao.prazo) return '';
  if (cartao.concluida) return 'ok';
  if (estaAtrasado(cartao, hoje)) return 'late';
  return cartao.prazo <= somarDias(hoje, 1) ? 'soon' : '';
}

/** Texto de erro para o usuário a partir de uma falha do serviço. */
export function mensagemDeErro(falha: unknown, padrao: string): string {
  if (falha instanceof ErroValidacaoDemanda) {
    const mensagens = Object.values(falha.campos).filter(Boolean);
    if (mensagens.length) return mensagens.join(' ');
  }
  const detalhe = falha instanceof Error && falha.message ? ` ${falha.message}` : '';
  return `${padrao}${detalhe}`;
}

/** Rótulo (chip e anúncio) e trecho da mensagem de vazio de cada filtro de situação. */
export const SITUACOES: Record<SituacaoDemanda, { rotulo: string; vazio: string }> = {
  concluidas: { rotulo: 'Concluídas', vazio: 'Nenhum cartão concluído' },
  abertas: { rotulo: 'Em aberto', vazio: 'Nenhum cartão em aberto' },
  atrasadas: { rotulo: 'Atrasadas', vazio: 'Nenhum cartão atrasado' },
};

/** Quantos cartões a visão mostra com os filtros (Minhas tarefas conta só os do usuário). */
export function contarVisiveis(
  vista: Vista,
  doQuadro: readonly Demanda[],
  deTodos: readonly Demanda[],
  filtro: FiltroDemandas,
  hoje: string,
): number {
  const base = vista === 'quadro' ? doQuadro : vista === 'minhas' ? deTodos.filter(ehMeu) : deTodos;
  return filtrarCartoes(base, filtro, hoje).length;
}
