/** Funções puras da tela Importar planilha (rótulos, textos e filtros da prévia). */

import type { ColunaPermitida } from '../../utilitarios/importacao-planilha.ts';
import { ROTULOS_CATEGORIA_IGNORADA } from '../../utilitarios/importacao-planilha.ts';
import type {
  ColunaRelatada,
  LinhaPrevia,
  StatusLinha,
} from '../../servicos/importacao-servico.ts';
import { TIPOS_PROJETO } from '../../tipos/loja.ts';

export type FiltroPrevia = 'todas' | StatusLinha;

export const ROTULO_STATUS: Record<StatusLinha, string> = {
  nova: 'Nova',
  atualizar: 'Atualizar',
  erro: 'Erro',
  ignorada: 'Ignorada',
};

/** Rótulo do filtro ativo (chip acima da tabela) */
export const ROTULO_FILTRO: Record<StatusLinha, string> = {
  nova: 'Novas',
  atualizar: 'A atualizar',
  erro: 'Com erro',
  ignorada: 'Ignoradas',
};

export const SUBTITULO_FILTRO: Record<FiltroPrevia, string> = {
  todas: '',
  nova: 'Lojas que serão criadas.',
  atualizar: 'Lojas que já existem: só campos vazios são preenchidos.',
  erro: 'Corrija estas linhas na planilha para incluí-las.',
  ignorada: 'Linhas em branco ou repetidas na planilha.',
};

export function formatarTamanho(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}

export const plural = (n: number, um: string, varios: string): string =>
  `${n} ${n === 1 ? um : varios}`;

export function filtrarLinhas(linhas: readonly LinhaPrevia[], filtro: FiltroPrevia): LinhaPrevia[] {
  return filtro === 'todas' ? [...linhas] : linhas.filter((l) => l.status === filtro);
}

/** "6 itens · 2 chamados", "4 itens · sem chamados"; "—" quando a linha não tem dados. */
export function textoChecklist(linha: LinhaPrevia): string {
  if (!linha.dados) return '—';
  const itens = plural(linha.itens.length, 'item', 'itens');
  const chamados =
    linha.chamados.length === 0
      ? 'sem chamados'
      : plural(linha.chamados.length, 'chamado', 'chamados');
  return `${itens} · ${chamados}`;
}

export function dataParaTexto(iso: string | undefined): string {
  const m = iso ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso) : null;
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '—';
}

export function projetoParaTexto(tipo: string | undefined): string {
  return TIPOS_PROJETO.find(([v]) => v === tipo)?.[1] ?? '—';
}

/** Chips de "Colunas reconhecidas": obrigatórias primeiro (destaque), na ordem do Figma. */
const GRUPOS_COLUNAS: ReadonlyArray<{
  rotulo: string;
  colunas: readonly ColunaPermitida[];
  obrigatoria: boolean;
}> = [
  { rotulo: 'Marca', colunas: ['marca'], obrigatoria: true },
  { rotulo: 'Número', colunas: ['numero'], obrigatoria: true },
  { rotulo: 'Loja', colunas: ['loja'], obrigatoria: true },
  { rotulo: 'Cidade', colunas: ['cidade'], obrigatoria: true },
  { rotulo: 'UF', colunas: ['uf'], obrigatoria: true },
  { rotulo: 'Inauguração', colunas: ['inauguracao'], obrigatoria: false },
  { rotulo: 'Projeto', colunas: ['projeto'], obrigatoria: false },
  { rotulo: 'Montadora', colunas: ['montadora'], obrigatoria: false },
  { rotulo: 'Endereço', colunas: ['endereco'], obrigatoria: false },
  { rotulo: 'CEP', colunas: ['cep'], obrigatoria: false },
  { rotulo: 'Inaugurada?', colunas: ['inaugurada'], obrigatoria: false },
  { rotulo: 'E-mail', colunas: ['email'], obrigatoria: false },
  { rotulo: 'IP', colunas: ['ip'], obrigatoria: false },
  { rotulo: 'ID SiTef', colunas: ['id_sitef'], obrigatoria: false },
  { rotulo: 'Links', colunas: ['link1', 'link2', 'status_links'], obrigatoria: false },
  { rotulo: 'Separação de equipamentos', colunas: ['separacao'], obrigatoria: false },
  { rotulo: 'Celular', colunas: ['celular'], obrigatoria: false },
  { rotulo: 'Notebook', colunas: ['notebook'], obrigatoria: false },
  { rotulo: 'Impressora', colunas: ['impressora'], obrigatoria: false },
  {
    rotulo: 'Datas de chamado',
    colunas: ['data_chamado_email', 'data_chamado_sitef'],
    obrigatoria: false,
  },
];

export function chipsReconhecidos(lidas: readonly ColunaPermitida[]) {
  return GRUPOS_COLUNAS.filter((g) => g.colunas.some((c) => lidas.includes(c)));
}

/** Motivo curto da coluna ignorada, só pela categoria (nunca por valores). */
export function motivoIgnorada(coluna: ColunaRelatada): string {
  return ROTULOS_CATEGORIA_IGNORADA[coluna.categoria].toLowerCase();
}

/** Linhas "Atualizar" com campos já preenchidos que mudariam: a caixa Sobrescrever só vale nelas. */
export function contarSobrescritas(
  linhas: readonly LinhaPrevia[],
  sobrescrever: Readonly<Record<number, boolean>>,
): number {
  return linhas.filter((l) => l.status === 'atualizar' && l.temTroca && sobrescrever[l.numeroLinha])
    .length;
}
