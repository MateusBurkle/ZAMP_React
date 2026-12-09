/** Funções puras da tela Regras de prazo: origem do link Voltar, lista fixa de regras e textos. */

import { MODELO_CHECKLIST, isoParaTexto } from '../../utilitarios/checklist-regras.ts';
import {
  chaveFornecedor,
  ehFeriadoNacional,
  somarDiasCorridos,
} from '../../utilitarios/prazo-regras.ts';
import type { OrigemFicha } from '../ficha-loja/ficha-loja-utilitarios.ts';

export interface OrigemRegras {
  /** Loja de onde o usuário veio (ficha, checklist ou agenda); ausente = modo global */
  lojaId?: string;
  /** Veio da agenda de fornecedores */
  daAgenda: boolean;
  /** Origem da ficha (Mapa ou Implantações), devolvida ao voltar */
  origemFicha?: OrigemFicha;
}

/** Lê o state da navegação (ou o parâmetro ?loja=). Sem nada válido, abre em modo global. */
export function lerOrigemRegras(state: unknown, parametroLoja?: string | null): OrigemRegras {
  const resultado: OrigemRegras = { daAgenda: false };
  if (typeof state === 'object' && state !== null) {
    const { lojaId, origem, de } = state as { lojaId?: unknown; origem?: unknown; de?: unknown };
    if (typeof lojaId === 'string' && lojaId.trim() !== '') resultado.lojaId = lojaId;
    if (origem === 'mapa' || origem === 'implantacoes') resultado.origemFicha = origem;
    if (de === 'agenda') resultado.daAgenda = true;
  }
  if (!resultado.lojaId && parametroLoja && parametroLoja.trim() !== '') {
    resultado.lojaId = parametroLoja;
  }
  return resultado;
}

export type TipoRegra = 'item' | 'fornecedor';

export interface DefinicaoRegra {
  chave: string;
  titulo: string;
  tipo: TipoRegra;
}

/** Lista fixa: os 9 itens do checklist e os fornecedores da agenda (sem "Nova regra"). */
export function listarDefinicoes(fornecedores: readonly string[]): DefinicaoRegra[] {
  return [
    ...MODELO_CHECKLIST.map((m) => ({ chave: m.id, titulo: m.titulo, tipo: 'item' as const })),
    ...fornecedores.map((f) => ({
      chave: chaveFornecedor(f),
      titulo: f,
      tipo: 'fornecedor' as const,
    })),
  ];
}

export const ROTULO_TIPO: Record<TipoRegra, string> = {
  item: 'Item do checklist',
  fornecedor: 'Fornecedor',
};

/** Catálogo fixo e fictício de "Fornecedor ou área" dos itens do checklist (texto informativo). */
export const AREA_DO_ITEM: Record<string, string> = {
  'email-loja': 'Suporte de TI',
  'documento-ambiente': 'Projetos e arquitetura',
  ip: 'Redes',
  'id-sitef': 'Meios de pagamento',
  links: 'Fornecedor de conectividade',
  'separacao-equipamentos': 'Logística',
  celular: 'Fornecedor de dispositivos',
  notebook: 'Fornecedor de dispositivos',
  impressora: 'Simpress',
};

/** "Fornecedor ou área" de uma regra: área do catálogo (item) ou o próprio fornecedor da agenda. */
export function areaDaRegra(d: DefinicaoRegra): string {
  return d.tipo === 'item' ? (AREA_DO_ITEM[d.chave] ?? '') : d.titulo;
}

const DIAS_SEMANA = [
  'domingo',
  'segunda-feira',
  'terça-feira',
  'quarta-feira',
  'quinta-feira',
  'sexta-feira',
  'sábado',
];

/** Dia da semana por extenso de uma data AAAA-MM-DD. */
export function diaDaSemana(iso: string): string {
  return DIAS_SEMANA[new Date(`${iso}T00:00:00Z`).getUTCDay()] ?? '';
}

/** "a, b e c". */
export function juntarLista(itens: readonly string[]): string {
  if (itens.length <= 1) return itens.join('');
  return `${itens.slice(0, -1).join(', ')} e ${itens[itens.length - 1]}`;
}

/** Feriados nacionais em dias de semana entre duas datas (inclusive), em DD/MM/AAAA. */
export function feriadosDoPeriodo(de: string, ate: string): string[] {
  const lista: string[] = [];
  for (let d = de; d <= ate; d = somarDiasCorridos(d, 1)) {
    const dia = new Date(`${d}T00:00:00Z`).getUTCDay();
    if (dia !== 0 && dia !== 6 && ehFeriadoNacional(d)) lista.push(isoParaTexto(d));
  }
  return lista;
}
