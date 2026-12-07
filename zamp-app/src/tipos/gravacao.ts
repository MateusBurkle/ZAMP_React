/**
 * Tipos das gravações (tela Gravações)
 * Formato de dados/gravacoes.json, descrito em docs/contrato_frontend_backend.md (seção 5).
 */

/** Capítulo de uma gravação: trecho que começa em `startSeconds`. */
export interface Capitulo {
  id: string;
  /** Início do capítulo, em segundos desde o começo da gravação. */
  startSeconds: number;
  title: string;
  summary: string;
  /** Procedimento do catálogo mostrado neste trecho (quando houver). */
  procedureId?: string;
}

export interface Gravacao {
  id: string;
  /** Código da fonte (ex.: F-06). */
  source: string;
  title: string;
  /** Data no formato AAAA-MM-DD. */
  date: string;
  /** Duração em segundos (pode ter fração). */
  durationSeconds: number;
  description: string;
  /** Ids de sistemas (sistemas.json) ou 'outro'. */
  systems: string[];
  provenance?: string;
  /** "Com legenda" no protótipo. */
  hasTranscript: boolean;
  chapters: Capitulo[];
  /** Link do vídeo no SharePoint (decisão 0009). Nos dados: F-07, F-08 e F-09. */
  url?: string;
  /** Gravação ainda não mapeada (sem duração, capítulos e sistemas), como a F-09. */
  pendente?: boolean;
  /** Texto da transcrição, uma fala por linha no formato "[m:ss] texto". Ainda não existe nos dados. */
  transcript?: string;
}

/** Uma fala da transcrição (gvTrLinhas do protótipo). */
export interface LinhaTranscricao {
  /** Segundos da fala; `null` se o horário entre colchetes for inválido (como no protótipo). */
  segundos: number | null;
  texto: string;
}

/** Indicadores do topo da lista (rdKpisGrav do protótipo). */
export interface IndicadoresGravacoes {
  total: number;
  duracaoTotalSegundos: number;
  comLegenda: number;
  /** Percentual arredondado de gravações com legenda (0 se não houver gravações). */
  percentualComLegenda: number;
  capitulos: number;
  /** Procedimentos do catálogo (o protótipo mostra G.length, "gerados pelas gravações"). */
  procedimentos: number;
}
