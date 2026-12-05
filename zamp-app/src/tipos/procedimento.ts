/**
 * Tipos para procedimentos (tela Biblioteca)
 * Schema conforme contrato em docs/contrato_frontend_backend.md
 */

export interface Passo {
  id: string;
  title: string;
  body?: string;
  action: string;
  value?: string;
  validation?: string; // 'CONFIRMADO' | 'INFERIDO' | 'PENDENTE'
  note?: string;
  // Propriedades adicionais possíveis
  evidence?: string;
  time?: string;
  origin?: string;
  destination?: string;
  captureId?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}

export interface Procedimento {
  id: string;
  system: string;
  name: string;
  objective?: string;
  prerequisites?: string[];
  category?: string;
  subcategory?: string;
  path?: string[];
  screens?: string[];
  steps: Passo[];
  videos?: Array<{ part: number; startSeconds: number; endSeconds: number | null }>;
  sources?: string[];
  reviewedAt?: string;
  gaps?: string[];
  keywords?: string[];
  // Propriedades adicionais possíveis
  kind?: string;
  role?: string;
  timeRange?: string;
  recording?: string;
  flow?: string;
  evidence?: string;
  decisions?: string[];
  /** Só nos procedimentos criados pela equipe (Novo procedimento): 'rascunho' | 'em_revisao'. */
  status?: string;
  /** Só nos criados pela equipe: código sequencial (ex.: DEMO-001). */
  codigo?: string;
  /** Marca de "criado pela equipe" (ia do protótipo). */
  time?: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}
