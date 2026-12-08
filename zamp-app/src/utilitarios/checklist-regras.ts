/**
 * Regras puras do checklist de abertura (5.2): modelo único de 9 itens, KPIs, prazos e validações.
 * Sem acesso a armazenamento nem a React; usadas pelo serviço e pela tela.
 *
 * Datas internas em AAAA-MM-DD; digitadas e exibidas em DD/MM/AAAA.
 */

import type { ItemChecklist } from '../tipos/ficha-loja.ts';
import { ehDataIsoValida } from './data-iso.ts';

/** Limite de caracteres da observação de um item. */
export const LIMITE_OBSERVACAO = 200;

/** Um prazo "vence em breve" quando faltam até este número de dias (hoje incluído). */
export const DIAS_VENCE_EM_BREVE = 2;

export const MENSAGEM_PRAZO_INVALIDO = 'Informe uma data válida, no formato DD/MM/AAAA.';
export const MENSAGEM_OBSERVACAO_LONGA = `Use no máximo ${LIMITE_OBSERVACAO} caracteres.`;

/** Modelo único: os 9 itens, na ordem de exibição, para todas as marcas e tipos de projeto. */
export const MODELO_CHECKLIST: ReadonlyArray<{ id: string; titulo: string; depende_de?: string }> =
  [
    { id: 'email-loja', titulo: 'E-mail da loja' },
    { id: 'documento-ambiente', titulo: 'Documento do ambiente' },
    { id: 'ip', titulo: 'IP' },
    { id: 'id-sitef', titulo: 'ID SiTef' },
    { id: 'links', titulo: 'Links', depende_de: 'id-sitef' },
    { id: 'separacao-equipamentos', titulo: 'Separação de equipamentos' },
    { id: 'celular', titulo: 'Celular' },
    { id: 'notebook', titulo: 'Notebook' },
    { id: 'impressora', titulo: 'Impressora (Simpress)' },
  ];

export type StatusPrazo = 'sem_prazo' | 'no_prazo' | 'vence_em_breve' | 'vencido' | 'nao_se_aplica';

const emAberto = (i: Pick<ItemChecklist, 'situacao'>) =>
  i.situacao === 'pendente' || i.situacao === 'solicitado';

/** Dias inteiros de `hoje` até `data` (ambas AAAA-MM-DD); negativo = já passou. */
export function diasEntre(hoje: string, data: string): number {
  const ms = Date.parse(`${data}T00:00:00Z`) - Date.parse(`${hoje}T00:00:00Z`);
  return Math.round(ms / 86_400_000);
}

/**
 * Situação do prazo de um item. Só itens aplicáveis e não concluídos (pendente ou solicitado)
 * podem estar "vence em breve" ou "vencido"; os demais com prazo ficam "no prazo" (concluído) ou
 * "nao_se_aplica" (não necessário).
 */
export function statusDoPrazo(
  item: Pick<ItemChecklist, 'situacao' | 'prazo'>,
  hoje: string,
  limiteDias: number = DIAS_VENCE_EM_BREVE,
): StatusPrazo {
  if (item.situacao === 'nao_necessario') return 'nao_se_aplica';
  if (!item.prazo) return 'sem_prazo';
  if (!emAberto(item)) return 'no_prazo';
  const dias = diasEntre(hoje, item.prazo);
  if (dias < 0) return 'vencido';
  return dias <= limiteDias ? 'vence_em_breve' : 'no_prazo';
}

export interface IndicadoresChecklist {
  /** Itens aplicáveis (exclui "Não necessário") */
  total: number;
  naoNecessarios: number;
  concluidos: number;
  /** Pendentes + solicitados */
  emAberto: number;
  /** Aplicáveis não concluídos com prazo anterior a hoje (subconjunto de emAberto) */
  vencidos: number;
}

/**
 * Indicadores do checklist. Todos contam só itens aplicáveis.
 * Invariante: concluidos + emAberto === total.
 */
export function calcularIndicadores(
  itens: readonly ItemChecklist[],
  hoje: string,
): IndicadoresChecklist {
  const aplicaveis = itens.filter((i) => i.situacao !== 'nao_necessario');
  return {
    total: aplicaveis.length,
    naoNecessarios: itens.length - aplicaveis.length,
    concluidos: aplicaveis.filter((i) => i.situacao === 'concluido').length,
    emAberto: aplicaveis.filter(emAberto).length,
    vencidos: aplicaveis.filter((i) => statusDoPrazo(i, hoje) === 'vencido').length,
  };
}

/** Subtexto do KPI Total: "itens aplicáveis · 1 não necessário" (0 → só "itens aplicáveis"). */
export function subtextoTotal(naoNecessarios: number): string {
  if (naoNecessarios <= 0) return 'itens aplicáveis';
  return `itens aplicáveis · ${naoNecessarios} ${naoNecessarios === 1 ? 'não necessário' : 'não necessários'}`;
}

/** AAAA-MM-DD para DD/MM/AAAA (vazio se inválido ou ausente). */
export function isoParaTexto(iso?: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
  const [a, m, d] = iso.split('-');
  return `${d}/${m}/${a}`;
}

/**
 * DD/MM/AAAA digitado para AAAA-MM-DD.
 * Retorna '' se o texto estiver vazio (sem prazo) e null se não for uma data real.
 */
export function textoParaIso(texto: string): string | null {
  const t = texto.trim();
  if (t === '') return '';
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(t);
  if (!m) return null;
  const iso = `${m[3]}-${m[2]}-${m[1]}`;
  return ehDataIsoValida(iso) ? iso : null;
}

/** Mensagem de erro do prazo digitado; '' = válido (inclusive vazio). */
export function validarPrazoTexto(texto: string): string {
  return textoParaIso(texto) === null ? MENSAGEM_PRAZO_INVALIDO : '';
}

/** Máscara de digitação: mantém só dígitos e insere as barras (DD/MM/AAAA). */
export function mascararData(valor: string): string {
  const d = valor.replace(/\D/g, '').slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

/** Mensagem de erro da observação; '' = válida. */
export function validarObservacao(texto: string): string {
  return texto.length > LIMITE_OBSERVACAO ? MENSAGEM_OBSERVACAO_LONGA : '';
}

/** Corta a observação no limite de caracteres. */
export function limitarObservacao(texto: string): string {
  return texto.slice(0, LIMITE_OBSERVACAO);
}

/** Texto do prazo sugerido (só ilustrativo; o cálculo real fica no item 5.6). */
export const PRAZO_SUGERIDO_EXEMPLO = '20/01/2027';
