/**
 * Tipos da tela Dados e papéis.
 * Formato de dados/dados_campos.json e dados/papeis.json.
 */

/** Nível de evidência de um dado ou papel (chaves de niveis_evidencia.json). */
export type NivelEvidencia =
  | 'observado'
  | 'documento-tela'
  | 'declarado'
  | 'inferencia-fonte'
  | 'parcial'
  | 'proposto'
  | 'a-validar';

/** Fluxo a que um dado pertence. */
export type FluxoDado = 'projeto' | 'desmobilizacao' | 'transversal';

/** Campo de dado: de onde vem, para que serve e quão certo é. */
export interface CampoDado {
  data: string;
  source: string;
  purpose: string;
  evidence: NivelEvidencia;
  note?: string;
  flow: FluxoDado;
  procedureId?: string;
}

/** Papel visto nas gravações (não é designação formal). */
export interface Papel {
  role: string;
  what: string;
  clue: string;
  certainty: string;
  evidence: NivelEvidencia;
}

/** Campo com dados já resolvidos para exibição. */
export interface CampoDadoExibicao extends CampoDado {
  fluxoRotulo: string;
  /** Nome do procedimento ligado, quando existe no catálogo. */
  procedimentoNome?: string;
}

/** Aspecto comparado entre Projeto e Desmobilização de Loja (dados/aspectos_solicitacao.json). */
export interface AspectoSolicitacao {
  aspect: string;
  projeto: string;
  desmobilizacao: string;
  evidence: NivelEvidencia;
  procedureIds: string[];
}
