/**
 * Tipos do Relatório (5.10). O relatório é uma fotografia calculada a partir dos serviços
 * existentes: nada é gravado. Datas internas em AAAA-MM-DD; a tela formata em DD/MM/AAAA.
 *
 * LGPD: o modelo NÃO tem campos para gerentes, coordenadores, CNPJ de clientes, centro de custo,
 * PEP, valores, senhas nem IP, ID, e-mail ou links dos chamados.
 */

import type { Agendamento } from './agenda.ts';
import type { Chamado } from './chamado.ts';
import type { EntregaDaLoja, PapelValidacao } from './entrega.ts';
import type { ItemChecklist } from './ficha-loja.ts';
import type { Loja } from './loja.ts';
import type { Alerta } from '../utilitarios/alertas-regras.ts';
import type { LinhaPainelHorse } from '../utilitarios/horse-painel-regras.ts';

export type EscopoRelatorio = 'geral' | 'loja';

export interface FiltroRelatorio {
  /** AAAA-MM-DD, início do período (inclusive) */
  de: string;
  /** AAAA-MM-DD, fim do período (inclusive) */
  ate: string;
  escopo: EscopoRelatorio;
  /** Obrigatório quando o escopo é "loja" */
  lojaId?: string;
}

/** Tudo o que o relatório lê, já carregado dos serviços (sem filtro aplicado). */
export interface DadosRelatorio {
  /** Data de hoje (AAAA-MM-DD) usada nos cálculos */
  hoje: string;
  lojas: Loja[];
  alertas: Alerta[];
  checklists: Record<string, ItemChecklist[]>;
  chamados: Chamado[];
  agendamentos: Agendamento[];
  entregas: Record<string, EntregaDaLoja>;
  /** Linhas do Painel HORSE (mesma regra e mesma situação do painel; situação atual) */
  horse: LinhaPainelHorse[];
}

export type TomCartao = 'normal' | 'vencido' | 'breve';

export interface CartaoResumo {
  rotulo: string;
  valor: string;
  apoio: string;
  tom: TomCartao;
  /** Valor em texto longo (ex.: "Em implantação"): fonte menor */
  texto?: boolean;
}

export interface BarraMarca {
  marca: string;
  quantidade: number;
  /** 0 a 100, arredondado */
  percentual: number;
}

export interface LinhaEstado {
  uf: string;
  /** Mesma ordem de `marcas` */
  porMarca: number[];
  total: number;
}

export interface SituacaoPorEstadoMarca {
  marcas: string[];
  linhas: LinhaEstado[];
  totaisPorMarca: number[];
  total: number;
}

export interface ItemPendencia {
  lojaRotulo: string;
  titulo: string;
  /** AAAA-MM-DD; ausente em pendência crítica sem prazo */
  data?: string;
  nivel: 'vencido' | 'breve';
  /** "Vencido · 8 dias" ou "Vence em breve" */
  situacao: string;
}

export interface LinhaChecklist {
  lojaRotulo: string;
  /** 0 a 100, arredondado */
  percentual: number;
  concluidos: number;
  total: number;
}

export interface LinhaChamado {
  numero: string;
  /** Item do checklist ao qual o chamado pertence (só o nome do item) */
  item: string;
  data: string;
}

export interface LinhaVisita {
  data: string;
  lojaRotulo: string;
  fornecedor: string;
}

export interface LinhaAtraso {
  fornecedor: string;
  atrasos: number;
}

export interface LinhaValidacao {
  papel: PapelValidacao;
  validacoes: number;
}

export interface LinhaInauguracao {
  lojaRotulo: string;
  data: string;
  /** Dias de atraso (só nas atrasadas) */
  diasAtraso?: number;
}

/**
 * HORSE por situação (5.3e): situação ATUAL, sem filtro de período. `contagens` é null quando a
 * loja do escopo "Por loja" não está no Painel HORSE; `semHorse` traz o motivo.
 */
export interface ResumoHorse {
  contagens: { aguardando: number; pronta: number; enviada: number } | null;
  /** Texto exibido no lugar das contagens (só quando `contagens` é null) */
  semHorse?: string;
}

export interface Relatorio {
  geradoEm: string;
  de: string;
  ate: string;
  escopo: EscopoRelatorio;
  /** Texto do escopo no cabeçalho: "Geral" ou "BKB · Loja 0123 (SP)" */
  escopoTexto: string;
  /** Linha abaixo do título: "Geral · todas as lojas" ou "Por loja · BKB · Loja 0123" */
  subtitulo: string;
  /** Nenhum item com data caiu no período */
  periodoVazio: boolean;
  resumo: {
    cartoes: CartaoResumo[];
    /** Estados distintos com alerta vencido no período */
    estadosComVencidos: number;
    tituloMarcas: string;
    marcas: BarraMarca[];
    horse: ResumoHorse;
  };
  /** Ausente no escopo "Por loja" */
  estadoMarca: SituacaoPorEstadoMarca | null;
  pendencias: ItemPendencia[];
  checklist: LinhaChecklist[];
  chamados: LinhaChamado[];
  agenda: { visitas: LinhaVisita[]; atrasos: LinhaAtraso[] };
  entrega: {
    emAndamento: number;
    pronta: number;
    validada: number;
    evidencias: number;
    lojasComEvidencias: number;
    validacoes: LinhaValidacao[];
  };
  inauguracoes: { proximas: LinhaInauguracao[]; atrasadas: LinhaInauguracao[] };
  conclusoes: string[];
}
