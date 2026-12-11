/**
 * Tipos para lojas e implantações (telas Mapa de lojas e Implantações)
 * Nomes de campo seguem o protótipo (tabelas `lojas` e `implantacao_pendencias`)
 * para casar com as tabelas futuras do back-end.
 */

export type SituacaoLoja = 'ativa' | 'implantacao' | 'pausada' | 'encerrada';

export type EtapaImplantacao =
  'planejamento' | 'aprovacao' | 'obras' | 'equipamentos' | 'pre_inauguracao' | 'pos_inauguracao';

export type RiscoImplantacao = 'baixo' | 'medio' | 'alto';

export type SituacaoImplantacao = 'aberto' | 'analise' | 'ativa' | 'acompanhamento' | 'concluida';

export type CategoriaPendencia =
  'documentacao' | 'montadora' | 'obras' | 'equipamentos' | 'licencas' | 'outros';

export type TipoProjeto = 'abertura' | 'reimagem' | 'reforma' | 'realocacao' | 'desmobilizacao';

export interface Loja {
  id: string;
  nome: string;
  /** Sigla da UF (27 UFs, incluindo DF) */
  uf: string;
  cidade: string;
  codigo?: string;
  situacao: SituacaoLoja;
  observacao?: string;
  /** Preenchida quando a loja está em implantação */
  etapa?: EtapaImplantacao;
  risco?: RiscoImplantacao;
  /** Data no formato AAAA-MM-DD */
  inauguracao?: string;
  situacao_impl?: SituacaoImplantacao;
  cliente?: string;
  marca?: string;
  montadora?: string;
  escalada?: boolean;
  /** Número da loja (texto, para preservar zeros à esquerda). Opcional em lojas antigas. */
  numero?: string;
  /** Tipo de projeto da ficha da loja. Opcional em lojas antigas. */
  tipo_projeto?: TipoProjeto;
  /** Endereço (texto livre, até 120 caracteres). Opcional. */
  endereco?: string;
  /** CEP com hífen (00000-000). Opcional. */
  cep?: string;
  /** Campos opcionais da HORSE (5.3a): nunca barram a HORSE. */
  razao_social?: string;
  nome_fantasia?: string;
  /** CNPJ com máscara (00.000.000/0000-00); só aceita 14 dígitos quando preenchido. */
  cnpj?: string;
  inscricao_estadual?: string;
  /** Divisão da loja (base da regra de formação do acesso ao BK Office). */
  divisao?: string;
}

export interface PendenciaImplantacao {
  id: string;
  loja_id: string;
  titulo: string;
  categoria: CategoriaPendencia;
  /** Data no formato AAAA-MM-DD */
  prazo?: string | null;
  critica: boolean;
  concluida: boolean;
  pos_inauguracao?: boolean;
}

/** Par [valor, rótulo] na ordem de exibição do protótipo */
export type Rotulo<T extends string> = readonly [T, string];

export const SITUACOES_LOJA: ReadonlyArray<Rotulo<SituacaoLoja>> = [
  ['ativa', 'Ativa'],
  ['implantacao', 'Em implantação'],
  ['pausada', 'Pausada'],
  ['encerrada', 'Encerrada'],
];

export const ETAPAS_IMPLANTACAO: ReadonlyArray<Rotulo<EtapaImplantacao>> = [
  ['planejamento', 'Planejamento'],
  ['aprovacao', 'Aprovação'],
  ['obras', 'Obras'],
  ['equipamentos', 'Equipamentos'],
  ['pre_inauguracao', 'Pré-inauguração'],
  ['pos_inauguracao', 'Pós-inauguração'],
];

export const RISCOS_IMPLANTACAO: ReadonlyArray<Rotulo<RiscoImplantacao>> = [
  ['baixo', 'Baixo'],
  ['medio', 'Médio'],
  ['alto', 'Alto'],
];

export const SITUACOES_IMPLANTACAO: ReadonlyArray<Rotulo<SituacaoImplantacao>> = [
  ['aberto', 'Em aberto'],
  ['analise', 'Em análise'],
  ['ativa', 'Ativa'],
  ['acompanhamento', 'Em acompanhamento'],
  ['concluida', 'Concluída'],
];

export const CATEGORIAS_PENDENCIA: ReadonlyArray<Rotulo<CategoriaPendencia>> = [
  ['documentacao', 'Documentação'],
  ['montadora', 'Montadora'],
  ['obras', 'Obras'],
  ['equipamentos', 'Equipamentos'],
  ['licencas', 'Licenças'],
  ['outros', 'Outros'],
];

export const TIPOS_PROJETO: ReadonlyArray<Rotulo<TipoProjeto>> = [
  ['abertura', 'Abertura'],
  ['reimagem', 'Reimagem'],
  ['reforma', 'Reforma'],
  ['realocacao', 'Realocação'],
  ['desmobilizacao', 'Desmobilização'],
];

/** Siglas das 27 UFs (26 estados e o Distrito Federal), em ordem alfabética */
export const UFS_BRASIL: readonly string[] = [
  'AC',
  'AL',
  'AM',
  'AP',
  'BA',
  'CE',
  'DF',
  'ES',
  'GO',
  'MA',
  'MG',
  'MS',
  'MT',
  'PA',
  'PB',
  'PE',
  'PI',
  'PR',
  'RJ',
  'RN',
  'RO',
  'RR',
  'RS',
  'SC',
  'SE',
  'SP',
  'TO',
];

/** Status/selo do sistema (validação) */
export type SealSistema = 'DECLARADO' | 'VALIDAR';

export interface Sistema {
  id: string;
  name: string;
  host: string | null;
  purpose: string;
  seal: SealSistema;
  notes: string[];
}

export const SEALS_SISTEMA: ReadonlyArray<Rotulo<SealSistema>> = [
  ['DECLARADO', 'Declarado'],
  ['VALIDAR', 'Validar'],
];
