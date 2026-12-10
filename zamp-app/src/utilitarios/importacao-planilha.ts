/**
 * Regras puras da importação de planilha (5.8): lista branca de colunas, validação das linhas,
 * mapeamentos, chave anti-duplicata, diferenças e plano de checklist/chamados.
 * Sem acesso a armazenamento, a React nem a arquivos: o serviço lê o .xlsx e grava.
 *
 * Privacidade: só as colunas da lista branca chegam a este módulo (o leitor descarta as demais).
 * Mesmo as colunas permitidas de checklist (IP, ID SiTef, e-mail, links) viram apenas uma
 * situação (e números de chamado): o valor em si nunca entra na prévia.
 */

import type { Chamado } from '../tipos/chamado.ts';
import type { ItemChecklist, SituacaoChecklist } from '../tipos/ficha-loja.ts';
import {
  SITUACOES_LOJA,
  TIPOS_PROJETO,
  UFS_BRASIL,
  type Loja,
  type SituacaoLoja,
  type TipoProjeto,
} from '../tipos/loja.ts';
import { formatarCep } from './cep.ts';
import { MODELO_CHECKLIST } from './checklist-regras.ts';
import { ehDataIsoValida } from './data-iso.ts';

/* ---------- colunas ---------- */

/** Colunas lidas (lista branca). */
export type ColunaPermitida =
  | 'loja'
  | 'cidade'
  | 'uf'
  | 'numero'
  | 'marca'
  | 'inauguracao'
  | 'projeto'
  | 'montadora'
  | 'endereco'
  | 'cep'
  | 'inaugurada'
  | 'email'
  | 'ip'
  | 'id_sitef'
  | 'link1'
  | 'link2'
  | 'status_links'
  | 'separacao'
  | 'celular'
  | 'notebook'
  | 'impressora'
  | 'data_chamado_email'
  | 'data_chamado_sitef';

export const COLUNAS_OBRIGATORIAS: readonly ColunaPermitida[] = [
  'marca',
  'numero',
  'loja',
  'cidade',
  'uf',
];

/** Cabeçalhos aceitos (já normalizados) para cada coluna da lista branca. */
const CABECALHOS_PERMITIDOS: Record<string, ColunaPermitida> = {
  LOJA: 'loja',
  CIDADE: 'cidade',
  UF: 'uf',
  'BKN/PLKN/STARN': 'numero',
  BKN: 'numero',
  PLKN: 'numero',
  STARN: 'numero',
  MARCA: 'marca',
  INAUGURACAO: 'inauguracao',
  'DATA DE INAUGURACAO': 'inauguracao',
  PROJETO: 'projeto',
  MONTADORA: 'montadora',
  ENDERECO: 'endereco',
  CEP: 'cep',
  'INAUGURADA?': 'inaugurada',
  'E-MAIL': 'email',
  IP: 'ip',
  'ID SITEF': 'id_sitef',
  'LINK 1': 'link1',
  'LINK 2': 'link2',
  'STATUS DOS LINKS': 'status_links',
  'SEPARACAO EQUIPAMENTOS': 'separacao',
  CELULAR: 'celular',
  NOTEBOOK: 'notebook',
  'IMPRESSORA SIMPRESS': 'impressora',
  'DATA CHAMADO E-MAIL': 'data_chamado_email',
  'DATA CHAMADO ID SITEF': 'data_chamado_sitef',
};

export type CategoriaIgnorada =
  'dados_pessoais' | 'fiscais' | 'credenciais' | 'valores_financeiros' | 'outros';

export const ROTULOS_CATEGORIA_IGNORADA: Record<CategoriaIgnorada, string> = {
  dados_pessoais: 'Dados pessoais',
  fiscais: 'Dados fiscais',
  credenciais: 'Credenciais',
  valores_financeiros: 'Valores financeiros',
  outros: 'Fora do escopo da importação',
};

export type ClassificacaoColuna =
  | { tipo: 'permitida'; coluna: ColunaPermitida }
  | { tipo: 'ignorada'; categoria: CategoriaIgnorada; motivo: string };

/** Coluna não importada: só o NOME do cabeçalho é guardado, nunca valores. */
export interface ColunaRelatada {
  nome: string;
  categoria: CategoriaIgnorada;
  motivo: string;
}

/** Remove acentos, apara, põe em maiúsculas e junta espaços repetidos. */
export function normalizarTexto(valor: unknown): string {
  if (valor === null || valor === undefined) return '';
  return String(valor)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();
}

/** Normaliza o cabeçalho: como o texto, e sem espaços em volta de "/". */
export function normalizarCabecalho(valor: unknown): string {
  return normalizarTexto(valor).replace(/\s*\/\s*/g, '/');
}

const PADROES_IGNORADOS: ReadonlyArray<[RegExp, CategoriaIgnorada]> = [
  [/SENHA|PASSWORD|LOGIN|USUARIO|TOKEN|DVR|CREDENCIAL|\bPIN\b/, 'credenciais'],
  [/CNPJ|\bCPF\b|\bI\.?E\.?\b|INSCRICAO|RAZAO SOCIAL|\bNF\b/, 'fiscais'],
  [
    /GERENTE|COORDENADOR|RESPONSAVEL|SUPERVISOR|CONTATO|TELEFONE|\bTEL\b|FUNCIONARIO|COLABORADOR|DIRETOR/,
    'dados_pessoais',
  ],
  [
    /CENTRO DE CUSTO|\bPEP\b|CAPEX|OPEX|\bRFP\b|VALOR|ORCAMENTO|\bR\$|INVESTIMENTO|CUSTO/,
    'valores_financeiros',
  ],
];

/** Classifica um cabeçalho (texto original) em permitida ou ignorada (com motivo). */
export function classificarColuna(cabecalho: unknown): ClassificacaoColuna {
  const n = normalizarCabecalho(cabecalho);
  const coluna = CABECALHOS_PERMITIDOS[n];
  if (coluna) return { tipo: 'permitida', coluna };
  for (const [padrao, categoria] of PADROES_IGNORADOS) {
    if (padrao.test(n)) {
      return { tipo: 'ignorada', categoria, motivo: ROTULOS_CATEGORIA_IGNORADA[categoria] };
    }
  }
  return { tipo: 'ignorada', categoria: 'outros', motivo: ROTULOS_CATEGORIA_IGNORADA.outros };
}

/** Quantos cabeçalhos reconhecidos (permitidos) há na lista: acha a linha de cabeçalho. */
export function contarCabecalhosReconhecidos(cabecalhos: readonly unknown[]): number {
  return cabecalhos.filter((c) => classificarColuna(c).tipo !== 'ignorada').length;
}

export interface MapaCabecalhos {
  /** Posição da coluna (0 = A) para cada coluna permitida (a primeira ocorrência vale) */
  posicoes: Map<number, ColunaPermitida>;
  ignoradas: ColunaRelatada[];
  obrigatoriasAusentes: ColunaPermitida[];
}

const TAMANHO_MAXIMO_NOME_COLUNA = 60;

/** Monta o mapa de colunas a partir da linha de cabeçalho (posição → texto do cabeçalho). */
export function mapearCabecalhos(cabecalhos: ReadonlyMap<number, string>): MapaCabecalhos {
  const posicoes = new Map<number, ColunaPermitida>();
  const jaVistas = new Set<ColunaPermitida>();
  const ignoradas: ColunaRelatada[] = [];
  const ordenadas = [...cabecalhos.entries()].sort((a, b) => a[0] - b[0]);
  for (const [posicao, texto] of ordenadas) {
    const nome = texto.trim().slice(0, TAMANHO_MAXIMO_NOME_COLUNA);
    if (!nome) continue;
    const c = classificarColuna(texto);
    if (c.tipo === 'permitida') {
      if (jaVistas.has(c.coluna)) {
        ignoradas.push({ nome, categoria: 'outros', motivo: 'Coluna repetida' });
      } else {
        jaVistas.add(c.coluna);
        posicoes.set(posicao, c.coluna);
      }
    } else {
      ignoradas.push({ nome, categoria: c.categoria, motivo: c.motivo });
    }
  }
  return {
    posicoes,
    ignoradas,
    obrigatoriasAusentes: COLUNAS_OBRIGATORIAS.filter((c) => !jaVistas.has(c)),
  };
}

/* ---------- linha bruta ---------- */

/** Valor de célula já lido (data do Excel vira Date). */
export type CelulaBruta = string | number | boolean | Date | null;

/** Uma linha da planilha só com as colunas da lista branca. `numeroLinha` é a linha do Excel. */
export interface LinhaBruta {
  numeroLinha: number;
  celulas: Partial<Record<ColunaPermitida, CelulaBruta>>;
}

/* ---------- conversões ---------- */

function textoDaCelula(c: CelulaBruta | undefined): string {
  if (c === null || c === undefined) return '';
  if (c instanceof Date) return '';
  if (typeof c === 'boolean') return c ? 'VERDADEIRO' : '';
  if (typeof c === 'number') return Number.isFinite(c) ? String(c) : '';
  return c.trim();
}

/** Número da loja como texto (preserva zeros à esquerda de texto; número inteiro vira texto). */
export function converterNumeroLoja(c: CelulaBruta | undefined): string {
  return textoDaCelula(c);
}

function dataDeSerial(serial: number): string | null {
  if (!Number.isFinite(serial) || serial < 1 || serial > 2958465) return null;
  const ms = Date.UTC(1899, 11, 30) + Math.floor(serial) * 86_400_000;
  const iso = new Date(ms).toISOString().slice(0, 10);
  return ehDataIsoValida(iso) ? iso : null;
}

/**
 * Converte a célula em AAAA-MM-DD. Aceita Date, serial do Excel, DD/MM/AAAA e AAAA-MM-DD.
 * Vazio retorna '' (sem data); valor que não é data real retorna null.
 */
export function converterData(c: CelulaBruta | undefined): string | null {
  if (c === null || c === undefined) return '';
  if (c instanceof Date) {
    if (Number.isNaN(c.getTime())) return null;
    const iso = c.toISOString().slice(0, 10);
    return ehDataIsoValida(iso) ? iso : null;
  }
  if (typeof c === 'number') return dataDeSerial(c);
  if (typeof c === 'boolean') return null;
  const t = c.trim();
  if (t === '') return '';
  const br = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(t);
  if (br) {
    const iso = `${br[3]}-${br[2]?.padStart(2, '0')}-${br[1]?.padStart(2, '0')}`;
    return ehDataIsoValida(iso) ? iso : null;
  }
  const isoTexto = /^(\d{4}-\d{2}-\d{2})(?:[T ].*)?$/.exec(t);
  if (isoTexto?.[1]) return ehDataIsoValida(isoTexto[1]) ? isoTexto[1] : null;
  return null;
}

const PROJETOS: Record<string, TipoProjeto> = {
  ABERTURA: 'abertura',
  ABERTURAS: 'abertura',
  REIMAGEM: 'reimagem',
  REIM: 'reimagem',
  REFORMA: 'reforma',
  REFM: 'reforma',
  REALOCACAO: 'realocacao',
  DESMOBILIZACAO: 'desmobilizacao',
  DESM: 'desmobilizacao',
};

/** PROJETO da planilha para tipo_projeto; vazio = '' e valor desconhecido = null. */
export function mapearProjeto(c: CelulaBruta | undefined): TipoProjeto | '' | null {
  const n = normalizarTexto(textoDaCelula(c));
  if (n === '') return '';
  return PROJETOS[n] ?? null;
}

/** Marca como o app usa: texto aparado e em maiúsculas (BKB, SBUX, PLK). */
export function normalizarMarca(c: CelulaBruta | undefined): string {
  return textoDaCelula(c).replace(/\s+/g, ' ').toLocaleUpperCase('pt-BR');
}

/** Montadora: texto aparado e em maiúsculas. */
export function normalizarMontadora(c: CelulaBruta | undefined): string {
  return textoDaCelula(c).replace(/\s+/g, ' ').toLocaleUpperCase('pt-BR');
}

/** INAUGURADA?: marca de verificação (ou "sim") = ativa; vazio ou outro valor = implantação. */
export function mapearInaugurada(c: CelulaBruta | undefined): SituacaoLoja {
  if (c === true) return 'ativa';
  const texto = textoDaCelula(c);
  if (/[✔✓✅☑]/u.test(texto)) return 'ativa';
  return ['SIM', 'S', 'X', 'OK', 'VERDADEIRO', 'TRUE'].includes(normalizarTexto(texto))
    ? 'ativa'
    : 'implantacao';
}

/** Chave anti-duplicata: marca + número da loja. */
export function chaveDaLoja(marca: string | undefined, numero: string | undefined): string {
  return `${normalizarTexto(marca)}|${normalizarTexto(numero)}`;
}

/* ---------- checklist e chamados ---------- */

const COLUNA_PARA_ITEM: ReadonlyArray<[ColunaPermitida, string]> = [
  ['email', 'email-loja'],
  ['ip', 'ip'],
  ['id_sitef', 'id-sitef'],
  ['link1', 'links'],
  ['link2', 'links'],
  ['status_links', 'links'],
  ['separacao', 'separacao-equipamentos'],
  ['celular', 'celular'],
  ['notebook', 'notebook'],
  ['impressora', 'impressora'],
];

const DATA_CHAMADO_DO_ITEM: Record<string, ColunaPermitida> = {
  'email-loja': 'data_chamado_email',
  'id-sitef': 'data_chamado_sitef',
};

const PADRAO_CHAMADO = /\b(?:RITM|SC|INC)\d+\b/gi;

/** Números de chamado (RITM, SC ou INC + dígitos) encontrados no texto, em maiúsculas e sem repetir. */
export function extrairChamados(texto: string): string[] {
  const achados = texto.match(PADRAO_CHAMADO) ?? [];
  return [...new Set(achados.map((a) => a.toUpperCase()))];
}

export interface SituacaoLida {
  situacao: SituacaoChecklist;
  chamados: string[];
}

/**
 * Situação de um valor de checklist. Retorna null se vazio (não altera o item).
 * O valor em si (IP, ID, e-mail, link) é descartado: sai só a situação e os números de chamado.
 */
export function classificarSituacao(c: CelulaBruta | undefined): SituacaoLida | null {
  const texto = textoDaCelula(c);
  if (texto === '') return null;
  const chamados = extrairChamados(texto);
  if (chamados.length > 0) return { situacao: 'solicitado', chamados };
  const n = normalizarTexto(texto);
  if (n === 'CANCELADO' || n === 'CANCELADA') return { situacao: 'nao_necessario', chamados: [] };
  if (n === 'PENDENTE') return { situacao: 'pendente', chamados: [] };
  if (n === 'NAO NECESSARIO' || n === 'N/A' || n === 'NA' || n === 'NAO SE APLICA') {
    return { situacao: 'nao_necessario', chamados: [] };
  }
  return { situacao: 'concluido', chamados: [] };
}

const ORDEM_MESCLAGEM: SituacaoChecklist[] = [
  'solicitado',
  'pendente',
  'concluido',
  'nao_necessario',
];

function mesclar(lidas: SituacaoLida[]): SituacaoLida | null {
  if (lidas.length === 0) return null;
  const chamados = [...new Set(lidas.flatMap((l) => l.chamados))];
  for (const s of ORDEM_MESCLAGEM) {
    if (lidas.some((l) => l.situacao === s)) return { situacao: s, chamados };
  }
  return null;
}

export interface ChamadoPlanejado {
  numero: string;
  /** Título do item do checklist */
  item: string;
  /** AAAA-MM-DD */
  data: string;
  /** Já existe na loja (não será criado) */
  existe: boolean;
}

export interface ItemPlanejado {
  itemId: string;
  titulo: string;
  /** Situação lida da planilha */
  situacao: SituacaoChecklist;
  /** "sera_preenchido": o item será alterado; "mantido": já tem outra situação e não muda */
  estado: 'sera_preenchido' | 'mantido';
}

/* ---------- prévia ---------- */

export type StatusLinha = 'nova' | 'atualizar' | 'erro' | 'ignorada';

export type CampoDiferenca =
  | 'nome'
  | 'cidade'
  | 'uf'
  | 'inauguracao'
  | 'tipo_projeto'
  | 'montadora'
  | 'endereco'
  | 'cep'
  | 'situacao';

export type EstadoDiferenca = 'sera_preenchido' | 'mantido' | 'sera_trocado';

export interface DiferencaCampo {
  campo: CampoDiferenca;
  rotulo: string;
  /** Valor atual para exibição; null = vazio */
  atual: string | null;
  /** Valor da planilha para exibição */
  novo: string;
  /** Valor da planilha como é gravado */
  valor: string;
  estado: EstadoDiferenca;
}

/** Dados da loja vindos da linha (já validados). `situacao` só existe se INAUGURADA? tiver marca. */
export interface DadosDaLinha {
  nome: string;
  cidade: string;
  uf: string;
  marca: string;
  numero: string;
  inauguracao?: string;
  tipo_projeto?: TipoProjeto;
  montadora?: string;
  /** Endereço (até 120 caracteres) e CEP (00000-000); ausentes se vazios ou inválidos */
  endereco?: string;
  cep?: string;
  /** Situação lida de INAUGURADA?: 'ativa' (✔) ou 'implantacao' (vazio) */
  situacao: SituacaoLoja;
  /** INAUGURADA? tinha marca (só então a situação de uma loja existente é considerada) */
  situacaoInformada: boolean;
}

export interface LinhaPrevia {
  numeroLinha: number;
  status: StatusLinha;
  /** Motivo do erro ou da linha ignorada */
  motivo?: string;
  /** Todos os motivos de erro da linha */
  motivos: string[];
  /** Chave marca+número (só em linhas válidas) */
  chave?: string;
  dados?: DadosDaLinha;
  /** Id da loja existente (Atualizar) */
  lojaId?: string;
  diferencas: DiferencaCampo[];
  /** Há ao menos uma diferença "será trocado" (só aplicada se o usuário marcar Sobrescrever) */
  temTroca: boolean;
  itens: ItemPlanejado[];
  chamados: ChamadoPlanejado[];
  /** Linha existente sem nada a gravar (idempotência) */
  semAlteracoes: boolean;
  avisos: string[];
}

export interface TotaisPrevia {
  novas: number;
  atualizar: number;
  erros: number;
  ignoradas: number;
}

export interface EntradaPrevia {
  linhas: readonly LinhaBruta[];
  /** Linhas vazias que o leitor já descartou (contam como ignoradas) */
  linhasVazias?: number;
  lojas: readonly Loja[];
  checklists: Readonly<Record<string, readonly ItemChecklist[]>>;
  chamados: Readonly<Record<string, readonly Chamado[]>>;
  /** AAAA-MM-DD usada quando falta a data do chamado */
  hoje: string;
  /** Validação extra (limites do cadastro); retorna mensagens de erro, [] = válido */
  validarLoja?: (dados: DadosDaLinha) => string[];
}

const ROTULOS_CAMPO: Record<CampoDiferenca, string> = {
  nome: 'Nome',
  cidade: 'Cidade',
  uf: 'UF',
  inauguracao: 'Inauguração',
  tipo_projeto: 'Projeto',
  montadora: 'Montadora',
  endereco: 'Endereço',
  cep: 'CEP',
  situacao: 'Situação',
};

function rotuloDe(lista: ReadonlyArray<readonly [string, string]>, valor: string): string {
  return lista.find(([v]) => v === valor)?.[1] ?? valor;
}

function exibir(campo: CampoDiferenca, valor: string): string {
  if (campo === 'tipo_projeto') return rotuloDe(TIPOS_PROJETO, valor);
  if (campo === 'situacao') return rotuloDe(SITUACOES_LOJA, valor);
  if (campo === 'inauguracao') {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor);
    return m ? `${m[3]}/${m[2]}/${m[1]}` : valor;
  }
  return valor;
}

/** Valores de loja que são comparados pelo texto normalizado (ignora caixa e acentos). */
function iguais(campo: CampoDiferenca, a: string, b: string): boolean {
  if (campo === 'nome' || campo === 'cidade' || campo === 'montadora' || campo === 'endereco') {
    return normalizarTexto(a) === normalizarTexto(b);
  }
  return a.trim() === b.trim();
}

/** Diferenças entre a loja existente e a linha (só campos que a linha informa). */
export function calcularDiferencas(existente: Loja, dados: DadosDaLinha): DiferencaCampo[] {
  const candidatos: Array<[CampoDiferenca, string | undefined, string | undefined]> = [
    ['nome', existente.nome, dados.nome],
    ['cidade', existente.cidade, dados.cidade],
    ['uf', existente.uf, dados.uf],
    ['inauguracao', existente.inauguracao, dados.inauguracao],
    ['tipo_projeto', existente.tipo_projeto, dados.tipo_projeto],
    ['montadora', existente.montadora, dados.montadora],
    ['endereco', existente.endereco, dados.endereco],
    ['cep', existente.cep, dados.cep],
    ['situacao', existente.situacao, dados.situacaoInformada ? dados.situacao : undefined],
  ];
  const lista: DiferencaCampo[] = [];
  for (const [campo, atual, novo] of candidatos) {
    if (!novo) continue;
    const atualTexto = (atual ?? '').trim();
    const estado: EstadoDiferenca =
      atualTexto === ''
        ? 'sera_preenchido'
        : iguais(campo, atualTexto, novo)
          ? 'mantido'
          : 'sera_trocado';
    lista.push({
      campo,
      rotulo: ROTULOS_CAMPO[campo],
      atual: atualTexto === '' ? null : exibir(campo, atualTexto),
      novo: exibir(campo, novo),
      valor: novo,
      estado,
    });
  }
  return lista;
}

/**
 * Dados da loja existente depois de aplicar a linha: preenche os vazios e só troca os
 * campos já preenchidos se `sobrescrever` for verdadeiro. Retorna null se nada muda.
 */
export function aplicarDiferencas(
  existente: Loja,
  diferencas: readonly DiferencaCampo[],
  sobrescrever: boolean,
): Loja | null {
  const novo: Loja = { ...existente };
  let mudou = false;
  for (const d of diferencas) {
    if (d.estado === 'mantido') continue;
    if (d.estado === 'sera_trocado' && !sobrescrever) continue;
    (novo as unknown as Record<string, string>)[d.campo] = d.valor;
    mudou = true;
  }
  return mudou ? novo : null;
}

/** Dados de uma loja nova a partir da linha (id e cliente ficam por conta do serviço). */
export function montarLojaNova(dados: DadosDaLinha): Omit<Loja, 'id'> {
  return {
    nome: dados.nome,
    uf: dados.uf,
    cidade: dados.cidade,
    marca: dados.marca,
    numero: dados.numero,
    situacao: dados.situacao,
    // Implantações só lista lojas com etapa: loja nova em implantação começa em Planejamento.
    // Lojas existentes nunca mudam de etapa (aplicarDiferencas não toca nesse campo).
    ...(dados.situacao === 'implantacao' ? { etapa: 'planejamento' as const } : {}),
    ...(dados.inauguracao ? { inauguracao: dados.inauguracao } : {}),
    ...(dados.tipo_projeto ? { tipo_projeto: dados.tipo_projeto } : {}),
    ...(dados.montadora ? { montadora: dados.montadora } : {}),
    ...(dados.endereco ? { endereco: dados.endereco } : {}),
    ...(dados.cep ? { cep: dados.cep } : {}),
  };
}

interface SituacoesDaLinha {
  itens: Map<string, SituacaoLida>;
  /** Chamados por item, com a data lida (ou a de hoje) */
  chamados: Array<{ itemId: string; numero: string; data: string; avisoData: boolean }>;
}

function lerSituacoes(linha: LinhaBruta, hoje: string): SituacoesDaLinha {
  const itens = new Map<string, SituacaoLida>();
  const chamados: SituacoesDaLinha['chamados'] = [];
  const porItem = new Map<string, SituacaoLida[]>();
  for (const [coluna, itemId] of COLUNA_PARA_ITEM) {
    const lida = classificarSituacao(linha.celulas[coluna]);
    if (lida) porItem.set(itemId, [...(porItem.get(itemId) ?? []), lida]);
  }
  const vistos = new Set<string>();
  for (const [itemId, lidas] of porItem) {
    const mesclada = mesclar(lidas);
    if (!mesclada) continue;
    itens.set(itemId, mesclada);
    const colunaData = DATA_CHAMADO_DO_ITEM[itemId];
    const dataLida = colunaData ? converterData(linha.celulas[colunaData]) : '';
    for (const numero of mesclada.chamados) {
      if (vistos.has(numero)) continue;
      vistos.add(numero);
      chamados.push({
        itemId,
        numero,
        data: dataLida || hoje,
        avisoData: Boolean(colunaData) && dataLida === null,
      });
    }
  }
  return { itens, chamados };
}

const TITULO_DO_ITEM = new Map(MODELO_CHECKLIST.map((m) => [m.id, m.titulo]));

function vazia(linha: LinhaBruta): boolean {
  return Object.values(linha.celulas).every(
    (c) => c === null || c === undefined || (typeof c === 'string' && c.trim() === ''),
  );
}

function linhaIgnorada(numeroLinha: number, motivo: string): LinhaPrevia {
  return {
    numeroLinha,
    status: 'ignorada',
    motivo,
    motivos: [motivo],
    diferencas: [],
    temTroca: false,
    itens: [],
    chamados: [],
    semAlteracoes: false,
    avisos: [],
  };
}

/** Limite do endereço (o mesmo do cadastro de loja). */
export const LIMITE_ENDERECO = 120;

/**
 * Valida a linha. Retorna os dados (válidos), os motivos de erro e os avisos (a linha entra):
 * CEP fora do formato é ignorado e endereço longo demais é cortado em 120 caracteres.
 */
export function validarLinha(linha: LinhaBruta): {
  dados?: DadosDaLinha;
  motivos: string[];
  avisos: string[];
} {
  const c = linha.celulas;
  const motivos: string[] = [];

  const marca = normalizarMarca(c.marca);
  const numero = converterNumeroLoja(c.numero);
  const nome = textoDaCelula(c.loja).replace(/\s+/g, ' ');
  const cidade = textoDaCelula(c.cidade).replace(/\s+/g, ' ');
  const uf = normalizarTexto(textoDaCelula(c.uf));
  const avisos: string[] = [];

  if (!marca) motivos.push('Marca ausente');
  if (!numero) motivos.push('Número da loja ausente');
  if (!nome) motivos.push('Nome da loja ausente');
  if (!cidade) motivos.push('Cidade ausente');
  if (!UFS_BRASIL.includes(uf)) motivos.push('UF inválida');

  const inauguracao = converterData(c.inauguracao);
  if (inauguracao === null) motivos.push('Data de inauguração inválida');

  const projeto = mapearProjeto(c.projeto);
  if (projeto === null) motivos.push('Projeto inválido');

  if (motivos.length > 0) return { motivos, avisos };

  const montadora = normalizarMontadora(c.montadora);
  let endereco = textoDaCelula(c.endereco).replace(/\s+/g, ' ');
  if (endereco.length > LIMITE_ENDERECO) {
    endereco = endereco.slice(0, LIMITE_ENDERECO).trim();
    avisos.push(`Endereço cortado em ${LIMITE_ENDERECO} caracteres`);
  }
  const cepTexto = textoDaCelula(c.cep);
  const cep = cepTexto ? formatarCep(cepTexto) : '';
  if (cepTexto && !cep) avisos.push('CEP inválido, não importado');
  const dados: DadosDaLinha = {
    nome,
    cidade,
    uf,
    marca,
    numero,
    situacao: mapearInaugurada(c.inaugurada),
    situacaoInformada: mapearInaugurada(c.inaugurada) === 'ativa',
    ...(inauguracao ? { inauguracao } : {}),
    ...(projeto ? { tipo_projeto: projeto } : {}),
    ...(montadora ? { montadora } : {}),
    ...(endereco ? { endereco } : {}),
    ...(cep ? { cep } : {}),
  };
  return { dados, motivos, avisos };
}

/** Monta a prévia de todas as linhas (Nova, Atualizar, Erro ou Ignorada). */
export function construirPrevia(entrada: EntradaPrevia): {
  linhas: LinhaPrevia[];
  totais: TotaisPrevia;
} {
  const existentes = new Map<string, Loja>();
  for (const l of entrada.lojas) {
    if (l.marca && l.numero) existentes.set(chaveDaLoja(l.marca, l.numero), l);
  }
  const chavesVistas = new Set<string>();
  const linhas: LinhaPrevia[] = [];

  for (const bruta of entrada.linhas) {
    if (vazia(bruta)) {
      linhas.push(linhaIgnorada(bruta.numeroLinha, 'Linha vazia'));
      continue;
    }
    const { dados, motivos: erros, avisos: avisosLinha } = validarLinha(bruta);
    const extras = dados && entrada.validarLoja ? entrada.validarLoja(dados) : [];
    const motivos = [...erros, ...extras];
    if (!dados || motivos.length > 0) {
      linhas.push({
        ...linhaIgnorada(bruta.numeroLinha, ''),
        status: 'erro',
        motivo: motivos.join('; '),
        motivos,
      });
      continue;
    }

    const chave = chaveDaLoja(dados.marca, dados.numero);
    if (chavesVistas.has(chave)) {
      linhas.push({ ...linhaIgnorada(bruta.numeroLinha, 'Duplicada no arquivo'), chave });
      continue;
    }
    chavesVistas.add(chave);

    const existente = existentes.get(chave);
    const situacoes = lerSituacoes(bruta, entrada.hoje);
    const itensAtuais = existente ? (entrada.checklists[existente.id] ?? []) : [];
    const chamadosAtuais = existente ? (entrada.chamados[existente.id] ?? []) : [];
    const numerosExistentes = new Set(chamadosAtuais.map((x) => x.numero.trim().toUpperCase()));

    const avisos: string[] = [...avisosLinha];
    const itens: ItemPlanejado[] = [];
    for (const m of MODELO_CHECKLIST) {
      const lida = situacoes.itens.get(m.id);
      if (!lida) continue;
      const atual = itensAtuais.find((i) => i.id === m.id);
      const alteravel = !atual || atual.situacao === 'pendente';
      const muda = alteravel && lida.situacao !== (atual?.situacao ?? 'pendente');
      itens.push({
        itemId: m.id,
        titulo: m.titulo,
        situacao: lida.situacao,
        estado: muda ? 'sera_preenchido' : 'mantido',
      });
    }
    const chamados: ChamadoPlanejado[] = situacoes.chamados.map((ch) => {
      if (ch.avisoData) avisos.push(`Data do chamado ${ch.numero} inválida: usada a data de hoje`);
      return {
        numero: ch.numero,
        item: TITULO_DO_ITEM.get(ch.itemId) ?? ch.itemId,
        data: ch.data,
        existe: numerosExistentes.has(ch.numero),
      };
    });

    const diferencas = existente ? calcularDiferencas(existente, dados) : [];
    const algoNovo =
      diferencas.some((d) => d.estado !== 'mantido') ||
      itens.some((i) => i.estado === 'sera_preenchido') ||
      chamados.some((x) => !x.existe) ||
      (existente !== undefined && itensAtuais.length === 0);

    linhas.push({
      numeroLinha: bruta.numeroLinha,
      status: existente ? 'atualizar' : 'nova',
      motivos: [],
      chave,
      dados,
      ...(existente ? { lojaId: existente.id } : {}),
      diferencas,
      temTroca: diferencas.some((d) => d.estado === 'sera_trocado'),
      itens,
      chamados,
      semAlteracoes: existente !== undefined && !algoNovo,
      avisos,
    });
  }

  const totais: TotaisPrevia = {
    novas: linhas.filter((l) => l.status === 'nova').length,
    atualizar: linhas.filter((l) => l.status === 'atualizar').length,
    erros: linhas.filter((l) => l.status === 'erro').length,
    ignoradas: linhas.filter((l) => l.status === 'ignorada').length + (entrada.linhasVazias ?? 0),
  };
  return { linhas, totais };
}
