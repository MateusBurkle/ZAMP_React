/**
 * Regras puras da HORSE da loja (5.3a): itens de conferência por bloco, destino por marca,
 * Arredondar por UF, prazo de envio e situação calculada. Sem armazenamento nem React.
 *
 * Situação: "Enviada" se há data de envio marcada à mão (Reabrir a remove); "Pronta para envio"
 * quando todos os itens obrigatórios estão conferidos E há loja de referência; senão "Aguardando
 * dados". Campos opcionais da loja (razão social, CNPJ etc.) nunca entram na conta. Starbucks
 * (Netlogic) fica sempre "Aguardando dados", sem prazo e-Deploy.
 *
 * Itens ligados ao checklist (separação de equipamentos, ID SiTef, IP) são conferidos quando o
 * item do checklist está "Concluído"; não têm caixa própria.
 *
 * Datas internas em AAAA-MM-DD.
 */

import type { EstadoRegras } from '../tipos/regras-prazo.ts';
import type { BlocoHorse, DestinoHorse, SituacaoHorse } from '../tipos/horse.ts';
import { ehDataIsoValida } from './data-iso.ts';
import {
  CHAVE_EDEPLOY,
  PRAZO_PADRAO_HORSE_DIAS,
  calcularPrazo,
  resolverRegra,
} from './prazo-regras.ts';

export interface ItemHorse {
  id: string;
  rotulo: string;
  bloco: BlocoHorse;
  /** Texto de apoio sob o rótulo */
  apoio?: string;
  /** Id do item do checklist que define o estado (somente leitura na HORSE) */
  checklist?: string;
}

export const BLOCOS_HORSE: ReadonlyArray<{ id: BlocoHorse; titulo: string }> = [
  { id: 'dados', titulo: 'Dados cadastrais' },
  { id: 'funcionamento', titulo: 'Funcionamento' },
  { id: 'equipamentos', titulo: 'Equipamentos' },
  { id: 'rede', titulo: 'Rede' },
  { id: 'fiscal', titulo: 'Fiscal' },
  { id: 'referencia', titulo: 'Loja de referência' },
  { id: 'bk-office', titulo: 'Acessos BK Office' },
];

export const ID_LOJA_REFERENCIA = 'loja-referencia';

/** Itens de conferência, na ordem de exibição. Todos são obrigatórios. */
export const ITENS_HORSE: readonly ItemHorse[] = [
  {
    id: 'identificacao',
    rotulo: 'Identificação da loja',
    bloco: 'dados',
    apoio: 'Número, nome, marca e UF',
  },
  {
    id: 'endereco',
    rotulo: 'Endereço da loja',
    bloco: 'dados',
    apoio: 'Endereço da Ficha da loja',
  },
  { id: 'operacao-24h', rotulo: 'Operação 24h', bloco: 'funcionamento' },
  { id: 'horarios', rotulo: 'Horários de funcionamento', bloco: 'funcionamento' },
  { id: 'dias', rotulo: 'Dias de funcionamento', bloco: 'funcionamento' },
  { id: 'tipo-funcionamento', rotulo: 'Tipo de funcionamento', bloco: 'funcionamento' },
  {
    id: 'separacao-equipamentos',
    rotulo: 'Separação de equipamentos',
    bloco: 'equipamentos',
    checklist: 'separacao-equipamentos',
  },
  { id: 'pos', rotulo: 'POS', bloco: 'equipamentos' },
  { id: 'kds', rotulo: 'KDS', bloco: 'equipamentos' },
  { id: 'bump-bar', rotulo: 'Bump bar', bloco: 'equipamentos' },
  { id: 'servidor', rotulo: 'Servidor', bloco: 'equipamentos' },
  { id: 'impressoras', rotulo: 'Impressoras', bloco: 'equipamentos' },
  { id: 'id-sitef', rotulo: 'ID CTF/SiTef', bloco: 'rede', checklist: 'id-sitef' },
  { id: 'ip', rotulo: 'IP', bloco: 'rede', checklist: 'ip' },
  { id: 'concentradores-tef', rotulo: 'Concentradores TEF', bloco: 'rede' },
  { id: 'ips-impressoras', rotulo: 'IPs das impressoras', bloco: 'rede' },
  { id: 'sid-token', rotulo: 'SID Token', bloco: 'fiscal' },
  { id: 'csc', rotulo: 'CSC', bloco: 'fiscal' },
  { id: 'certificado-fiscal', rotulo: 'Certificado fiscal', bloco: 'fiscal' },
  { id: ID_LOJA_REFERENCIA, rotulo: 'Loja de referência', bloco: 'referencia' },
  { id: 'usuario-bk-office', rotulo: 'Usuário BK Office', bloco: 'bk-office' },
  { id: 'senha-bk-office', rotulo: 'Senha BK Office', bloco: 'bk-office' },
];

/** Itens com caixa própria (gravados no registro da loja): nem checklist nem loja de referência. */
export const IDS_CONFERENCIA_PROPRIA: readonly string[] = ITENS_HORSE.filter(
  (i) => !i.checklist && i.id !== ID_LOJA_REFERENCIA,
).map((i) => i.id);

export const textoRegraUsuarioBkOffice = 'Usuário: "pos" + divisão';
export const textoRegraSenhaBkOffice = 'Senha: "@l" + divisão';

export const PADROES_APLICADOS: ReadonlyArray<readonly [string, string]> = [
  ['Tecnologia fiscal', 'NFC'],
  ['Configuração do SID Token', '2'],
  ['Regime tributário', 'Lucro Real'],
  ['OP Wi-Fi', 'Sim'],
  ['Interface de preços', 'Sim'],
  ['Bloqueio por tempo', '0'],
];

/* ---------- destino por marca ---------- */

const normalizarMarca = (marca: string) =>
  marca
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

const MARCAS_EDEPLOY = new Set(['burgerking', 'bk', 'subway']);

/** Burger King e Subway seguem para e-Deploy; Starbucks, para Netlogic; outras marcas, a definir. */
export function destinoDaMarca(marca: string | undefined): DestinoHorse {
  const m = normalizarMarca(marca ?? '');
  if (MARCAS_EDEPLOY.has(m)) return 'e-deploy';
  if (m === 'starbucks') return 'netlogic';
  return 'a-definir';
}

const SIGLAS_MARCA: Record<string, string> = {
  burgerking: 'BK',
  bk: 'BK',
  subway: 'SW',
  starbucks: 'SB',
};

/** "BK 0421" (sigla da marca + número); marca sem sigla ou sem número devolve só o que houver. */
export function codigoDaLoja(loja: { marca?: string; numero?: string }): string {
  const sigla = SIGLAS_MARCA[normalizarMarca(loja.marca ?? '')];
  const numero = loja.numero?.trim() ?? '';
  return [sigla, numero].filter(Boolean).join(' ');
}

/* ---------- Arredondar por UF ---------- */

export const UFS_ARREDONDAM: readonly string[] = ['SP', 'RJ', 'MG', 'ES', 'RS', 'GO', 'PE', 'MA'];

export const arredondaPorUf = (uf: string): boolean =>
  UFS_ARREDONDAM.includes(uf.trim().toUpperCase());

/* ---------- prazo de envio ---------- */

export interface PrazoEnvioHorse {
  /** Data (AAAA-MM-DD); null = sem prazo (sem inauguração ou destino sem prazo e-Deploy) */
  data: string | null;
  /** Dias úteis antes da inauguração (regra e-Deploy ou padrão D-9) */
  dias: number;
  /** A regra e-Deploy das Regras de prazo está definida (senão vale o padrão D-9) */
  regraDefinida: boolean;
}

/**
 * Prazo de envio = inauguração (do cronograma gravado, se houver, senão a atual) menos N dias
 * úteis; N = regra e-Deploy das Regras de prazo, se definida, senão o padrão D-9. Só há prazo
 * quando a loja tem inauguração atual e o destino é e-Deploy.
 */
export function calcularPrazoEnvio(
  estado: Pick<EstadoRegras, 'globais' | 'porLoja' | 'cronogramas'>,
  lojaId: string,
  inauguracao: string | undefined,
  destino: DestinoHorse,
): PrazoEnvioHorse {
  const regra = resolverRegra(estado, CHAVE_EDEPLOY, lojaId);
  const dias = regra.dias ?? PRAZO_PADRAO_HORSE_DIAS;
  const regraDefinida = regra.dias !== undefined;
  if (destino !== 'e-deploy' || !inauguracao) return { data: null, dias, regraDefinida };
  const base = estado.cronogramas[lojaId]?.inauguracao ?? inauguracao;
  return { data: calcularPrazo(base, dias), dias, regraDefinida };
}

/* ---------- avaliação (situação calculada) ---------- */

export interface EntradaHorse {
  marca?: string;
  /** Itens com caixa própria já conferidos (do registro gravado) */
  conferidos: readonly string[];
  /** Ids dos itens do checklist com situação "Concluído" */
  checklistConcluidos: ReadonlySet<string>;
  temReferencia: boolean;
  dataEnvio?: string;
}

export interface ItemAvaliado extends ItemHorse {
  conferido: boolean;
}

export interface AvaliacaoHorse {
  destino: DestinoHorse;
  situacao: SituacaoHorse;
  /** Vazio no fluxo Netlogic (Starbucks): campos por definir */
  itens: ItemAvaliado[];
  pendentes: ItemAvaliado[];
  /** Nenhum item conferido e sem loja de referência (estado "Conferência inicial") */
  nenhumaConferencia: boolean;
}

export function avaliarHorse(entrada: EntradaHorse): AvaliacaoHorse {
  const destino = destinoDaMarca(entrada.marca);
  if (destino === 'netlogic') {
    return { destino, situacao: 'aguardando', itens: [], pendentes: [], nenhumaConferencia: true };
  }
  const proprios = new Set(entrada.conferidos);
  const itens: ItemAvaliado[] = ITENS_HORSE.map((item) => ({
    ...item,
    conferido: item.checklist
      ? entrada.checklistConcluidos.has(item.checklist)
      : item.id === ID_LOJA_REFERENCIA
        ? entrada.temReferencia
        : proprios.has(item.id),
  }));
  const pendentes = itens.filter((i) => !i.conferido);
  const enviada = Boolean(entrada.dataEnvio && ehDataIsoValida(entrada.dataEnvio));
  const situacao: SituacaoHorse = enviada
    ? 'enviada'
    : pendentes.length === 0
      ? 'pronta'
      : 'aguardando';
  return {
    destino,
    situacao,
    itens,
    pendentes,
    nenhumaConferencia: pendentes.length === itens.length,
  };
}

/** "5 pendências" / "1 pendência" / "0 pendências". */
export const textoPendencias = (n: number) => `${n} ${n === 1 ? 'pendência' : 'pendências'}`;

/* ---------- busca da loja de referência ---------- */

const compactar = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

export interface LojaBuscavel {
  id: string;
  nome: string;
  marca?: string;
  numero?: string;
  codigo?: string;
}

/**
 * Lojas do Mapa que casam com a busca por BK number (ex.: "BK 0718" ou "0718") ou nome, sem
 * diferenciar maiúsculas, acentos e espaços. Nunca inclui a própria loja. Ordem alfabética.
 */
export function buscarLojasDeReferencia<T extends LojaBuscavel>(
  lojas: readonly T[],
  lojaId: string,
  busca: string,
): T[] {
  const termo = compactar(busca);
  return lojas
    .filter((l) => l.id !== lojaId)
    .filter(
      (l) =>
        termo === '' ||
        [codigoDaLoja(l), l.nome, l.numero ?? '', l.codigo ?? ''].some((campo) =>
          compactar(campo).includes(termo),
        ),
    )
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}

/** "BK 0718 · Loja Estação das Palmeiras" (sem o código, só o nome). */
export function rotuloDaLoja(loja: LojaBuscavel): string {
  const codigo = codigoDaLoja(loja);
  return codigo ? `${codigo} · ${loja.nome}` : loja.nome;
}
