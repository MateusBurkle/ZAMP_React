/**
 * Tipos para Demandas (quadros, listas e cartões no estilo Kanban)
 * Nomes de campo seguem o protótipo (tabelas `quadros`, `listas` e `demandas`)
 * para casar com as tabelas futuras do back-end.
 */

/** As 8 cores de etiqueta do protótipo. Os valores hexadecimais ficam na tela. */
export const CORES_ETIQUETA = [
  'azul',
  'indigo',
  'ciano',
  'magenta',
  'coral',
  'roxo',
  'grafite',
  'cinza',
] as const;

export type CorEtiqueta = (typeof CORES_ETIQUETA)[number];

export interface Etiqueta {
  id: string;
  nome: string;
  cor: CorEtiqueta;
}

export interface ItemChecklist {
  texto: string;
  feito: boolean;
}

export interface Comentario {
  autor: string;
  /** Data e hora ISO (AAAA-MM-DDTHH:mm:ss.sssZ) */
  em: string;
  texto: string;
}

export interface Quadro {
  id: string;
  nome: string;
  etiquetas: Etiqueta[];
  arquivado: boolean;
  criado_por: string;
  /** Data e hora ISO */
  criado_em: string;
}

export interface Lista {
  id: string;
  quadro_id: string;
  nome: string;
  /** Número decimal; a ordem é crescente (passo inicial 1024) */
  posicao: number;
  arquivada: boolean;
}

/** Cartão de demanda. */
export interface Demanda {
  id: string;
  quadro_id: string;
  lista_id: string;
  /** Número decimal dentro da lista (passo inicial 1024) */
  posicao: number;
  titulo: string;
  descricao: string;
  /** Ids de etiquetas do quadro */
  etiquetas: string[];
  /** Nomes ou e-mails dos membros */
  responsaveis: string[];
  /** Data AAAA-MM-DD ou null */
  prazo: string | null;
  concluida: boolean;
  checklist: ItemChecklist[];
  comentarios: Comentario[];
  /** Id de um procedimento (PROC-...) ou null */
  procedimento_ref: string | null;
  arquivada: boolean;
  criado_por: string;
  criado_em: string;
  atualizado_em: string;
}

/** Campos do cartão que o usuário edita (não inclui lista, posição nem comentários). */
export type DadosDemanda = Pick<
  Demanda,
  | 'titulo'
  | 'descricao'
  | 'etiquetas'
  | 'responsaveis'
  | 'prazo'
  | 'concluida'
  | 'checklist'
  | 'procedimento_ref'
>;

/** Filtro usado nas três visões. Campos vazios não filtram. */
/** Situação do cartão usada pelos KPIs do topo como filtro. */
export type SituacaoDemanda = 'concluidas' | 'abertas' | 'atrasadas';

export interface FiltroDemandas {
  /** Procura no título e na descrição, sem diferenciar maiúsculas */
  texto?: string;
  /** Id de etiqueta */
  etiqueta?: string;
  /** Nome do membro, ou SEM_MEMBRO para cartões sem membro */
  membro?: string;
  /** Concluídos, em aberto ou atrasados (prazo vencido e não concluídos); vazio = todos */
  situacao?: SituacaoDemanda;
}

/** Grupos da visão "Minhas tarefas". */
export interface MinhasTarefas {
  atrasados: Demanda[];
  hoje: Demanda[];
  proximos7Dias: Demanda[];
  depois: Demanda[];
  semPrazo: Demanda[];
  concluidos: Demanda[];
}

export interface ResumoDemandas {
  total: number;
  abertos: number;
  atrasados: number;
}

/**
 * Formato dos cartões em src/dados/demandas.json: o prazo vem em dias a partir de
 * hoje (negativo = atrasado), para a carga inicial sempre ter prazos variados.
 */
export type DemandaInicial = Omit<Demanda, 'prazo'> & { prazo_em_dias: number | null };
