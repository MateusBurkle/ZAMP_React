/**
 * Funções puras da ficha da loja: título, textos de prazo e validação do formulário de dados.
 */

import {
  CAMPOS_OPCIONAIS_HORSE,
  validarLoja,
  ErroValidacaoLoja,
  type CampoOpcionalHorse,
} from '../../servicos/lojas-servico.ts';
import type { DadosLoja } from '../../servicos/lojas-servico.ts';
import type { ItemChecklist } from '../../tipos/ficha-loja.ts';
import { TIPOS_PROJETO, type Loja, type TipoProjeto } from '../../tipos/loja.ts';
import { ehDataIsoValida } from '../../utilitarios/data-iso.ts';

export const NAO_INFORMADO = 'Não informado';

/** Título da ficha: marca + número. Lojas antigas, sem os dois, mostram o nome cadastrado. */
export function tituloDaLoja(loja: Pick<Loja, 'nome' | 'marca' | 'numero'>): string {
  if (loja.marca && loja.numero) return nomeGerado(loja.marca, loja.numero);
  return loja.nome;
}

/** Nome gravado na loja quando editada pela ficha (Mapa e Implantações seguem usando `nome`). */
export function nomeGerado(marca: string, numero: string): string {
  return `${marca.trim()} · Loja ${numero.trim()}`;
}

/** "faltam 69 dias", "falta 1 dia", "é hoje" ou "há 3 dias". `dias` vem de diasAte. */
export function textoPrazo(dias: number | null): string {
  if (dias === null) return '';
  if (dias === 0) return 'é hoje';
  const n = Math.abs(dias);
  const unidade = n === 1 ? 'dia' : 'dias';
  return dias > 0 ? `${n === 1 ? 'falta' : 'faltam'} ${n} ${unidade}` : `há ${n} ${unidade}`;
}

/** Valor do KPI de inauguração: "69 dias", "Hoje" ou "—". */
export function valorKpiInauguracao(dias: number | null): string {
  if (dias === null) return '—';
  if (dias === 0) return 'Hoje';
  const n = Math.abs(dias);
  return `${n} ${n === 1 ? 'dia' : 'dias'}`;
}

export interface CamposFormularioLoja extends Record<CampoOpcionalHorse, string> {
  marca: string;
  numero: string;
  cidade: string;
  uf: string;
  tipo_projeto: string;
  /** AAAA-MM-DD */
  inauguracao: string;
  montadora: string;
}

export type ChaveCampoLoja = keyof CamposFormularioLoja;
export type ErrosFormularioLoja = Partial<Record<ChaveCampoLoja, string>>;

const CAMPOS: readonly ChaveCampoLoja[] = [
  'marca',
  'numero',
  'cidade',
  'uf',
  'tipo_projeto',
  'inauguracao',
  'montadora',
  ...CAMPOS_OPCIONAIS_HORSE,
];

/** Monta os dados completos da loja a partir dos campos da ficha (mantém os demais campos). */
export function montarDadosLoja(loja: Loja, c: CamposFormularioLoja): DadosLoja {
  const { id, ...resto } = loja;
  void id;
  const dados: DadosLoja = {
    ...resto,
    nome: nomeGerado(c.marca, c.numero),
    marca: c.marca.trim(),
    numero: c.numero.trim(),
    cidade: c.cidade.trim(),
    uf: c.uf.trim(),
    tipo_projeto: c.tipo_projeto as TipoProjeto,
    inauguracao: c.inauguracao,
  };
  const montadora = c.montadora.trim();
  if (montadora) dados.montadora = montadora;
  else delete dados.montadora;
  const opcionais: Partial<Record<CampoOpcionalHorse, string>> = {};
  for (const campo of CAMPOS_OPCIONAIS_HORSE) {
    const valor = c[campo].trim();
    if (valor) opcionais[campo] = valor;
  }
  return {
    ...(Object.fromEntries(
      Object.entries(dados).filter(
        ([k]) => !(CAMPOS_OPCIONAIS_HORSE as readonly string[]).includes(k),
      ),
    ) as DadosLoja),
    ...opcionais,
  };
}

/** Valida os campos da ficha (obrigatórios) e depois as regras do serviço (limites e valores). */
export function validarCamposLoja(loja: Loja, c: CamposFormularioLoja): ErrosFormularioLoja {
  const erros: ErrosFormularioLoja = {};
  if (!c.marca.trim()) erros.marca = 'Escolha a marca.';
  if (!c.numero.trim()) erros.numero = 'Informe o número da loja.';
  if (!c.cidade.trim()) erros.cidade = 'Informe a cidade.';
  if (!c.uf.trim()) erros.uf = 'Escolha o estado.';
  if (!c.tipo_projeto.trim()) erros.tipo_projeto = 'Escolha o tipo de projeto.';
  if (!c.inauguracao || !ehDataIsoValida(c.inauguracao)) {
    erros.inauguracao = 'Informe uma data válida, no formato DD/MM/AAAA.';
  }
  if (Object.keys(erros).length > 0) return erros;

  const doServico = validarLoja(montarDadosLoja(loja, c));
  for (const campo of CAMPOS) {
    const msg = doServico[campo];
    if (msg) erros[campo] = msg;
  }
  return erros;
}

/** Converte o erro do serviço (se for de validação) em erros por campo da ficha. */
export function errosDoServico(erro: unknown): ErrosFormularioLoja | null {
  if (!(erro instanceof ErroValidacaoLoja)) return null;
  const erros: ErrosFormularioLoja = {};
  for (const campo of CAMPOS) {
    const msg = erro.campos[campo];
    if (msg) erros[campo] = msg;
  }
  return Object.keys(erros).length > 0 ? erros : null;
}

export function rotuloTipoProjeto(tipo: TipoProjeto): string {
  return TIPOS_PROJETO.find(([valor]) => valor === tipo)?.[1] ?? tipo;
}

export const idErroCampo = (id: string) => `${id}-erro`;

export type OrigemFicha = 'mapa' | 'implantacoes';

export const DESTINO_VOLTAR: Record<OrigemFicha, { para: string; rotulo: string }> = {
  mapa: { para: '/mapa', rotulo: 'Voltar ao Mapa de lojas' },
  implantacoes: { para: '/implantacoes', rotulo: 'Voltar para Implantações' },
};

/** Lê a origem do state da navegação; sem origem válida (URL direta, recarga), vale o Mapa. */
export function lerOrigem(state: unknown): OrigemFicha {
  const origem =
    typeof state === 'object' && state !== null ? (state as { origem?: unknown }).origem : null;
  return origem === 'implantacoes' ? 'implantacoes' : 'mapa';
}

/** Quantidade de próximos itens mostrados no resumo. */
export const PROXIMOS_ITENS = 4;

/** Itens em aberto (pendente ou solicitado): com prazo primeiro, do mais próximo ao mais distante. */
export function proximosItens(
  itens: readonly ItemChecklist[],
  limite = PROXIMOS_ITENS,
): ItemChecklist[] {
  return itens
    .filter((i) => i.situacao === 'pendente' || i.situacao === 'solicitado')
    .map((i, ordem) => ({ i, ordem }))
    .sort((a, b) => {
      if (a.i.prazo && b.i.prazo) return a.i.prazo.localeCompare(b.i.prazo) || a.ordem - b.ordem;
      if (a.i.prazo) return -1;
      if (b.i.prazo) return 1;
      return a.ordem - b.ordem;
    })
    .slice(0, limite)
    .map(({ i }) => i);
}
