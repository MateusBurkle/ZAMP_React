/** Tipos das regras de prazo por fornecedor (5.6). */

/** Regras definidas: chave da regra (id do item do checklist, "fornecedor:<nome>", e-deploy ou validade) para dias. */
export type MapaDias = Record<string, number>;

/** Base do cronograma de uma loja: a inauguração usada no cálculo e quando foi calculado. */
export interface Cronograma {
  /** AAAA-MM-DD: inauguração usada nos prazos calculados */
  inauguracao: string;
  /** AAAA-MM-DD: data do último cálculo (base da validade) */
  calculadoEm: string;
}

export interface EstadoRegras {
  /** Regras padrão (todas as lojas); chave ausente = "Não definido" */
  globais: MapaDias;
  /** Regras ajustadas por loja ("Ajustada nesta loja") */
  porLoja: Record<string, MapaDias>;
  cronogramas: Record<string, Cronograma>;
}

export type OrigemRegra = 'padrao' | 'loja' | 'indefinida';

export interface RegraResolvida {
  dias?: number;
  origem: OrigemRegra;
}
