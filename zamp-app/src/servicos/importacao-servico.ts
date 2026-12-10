/**
 * Serviço da importação de planilha (5.8, etapa 1: lógica, sem tela).
 *
 * Fluxo da tela: listarAbasVisiveis(arquivo) → lerAba(arquivo, aba) → gerarPrevia(planilha)
 * → o usuário confirma (e marca "Sobrescrever" por linha) → gravarImportacao(previa, opcoes).
 * A leitura do .xlsx acontece só no navegador (leitor-xlsx.ts, biblioteca carregada sob demanda);
 * a gravação passa pelos serviços de lojas, checklist e chamados.
 *
 * Fase de back-end: este módulo muda para enviar a prévia confirmada à API; as regras puras
 * ficam em utilitarios/importacao-planilha.ts.
 */

import type { Chamado } from '../tipos/chamado.ts';
import type { ItemChecklist } from '../tipos/ficha-loja.ts';
import {
  aplicarDiferencas,
  calcularDiferencas,
  chaveDaLoja,
  construirPrevia,
  montarLojaNova,
  type DadosDaLinha,
  type LinhaPrevia,
  type TotaisPrevia,
} from '../utilitarios/importacao-planilha.ts';
import { hojeISOLocal } from '../utilitarios/data-iso.ts';
import { criarChamado, listarChamadosDaLoja } from './chamados-servico.ts';
import {
  atualizarSituacaoItem,
  gerarChecklist,
  obterChecklistDaLoja,
} from './checklist-servico.ts';
import { atualizarLoja, criarLoja, listarLojas, validarLoja } from './lojas-servico.ts';
import type { PlanilhaLida } from './leitor-xlsx.ts';

export { ErroPlanilha, lerAba, listarAbasVisiveis } from './leitor-xlsx.ts';
export type { ArquivoXlsx, PlanilhaLida } from './leitor-xlsx.ts';
export type {
  CampoDiferenca,
  ChamadoPlanejado,
  ColunaRelatada,
  DiferencaCampo,
  EstadoDiferenca,
  ItemPlanejado,
  LinhaPrevia,
  StatusLinha,
  TotaisPrevia,
} from '../utilitarios/importacao-planilha.ts';

export interface PreviaImportacao {
  aba: string;
  linhas: LinhaPrevia[];
  totais: TotaisPrevia;
  /** Nomes (só nomes) das colunas não importadas, com o motivo */
  colunasIgnoradas: PlanilhaLida['colunasIgnoradas'];
  /** ENDEREÇO e CEP: reconhecidas, serão importadas na 5.8b */
  colunasEmBreve: string[];
  /** Colunas obrigatórias que não existem na aba (todas as linhas ficam com erro) */
  obrigatoriasAusentes: PlanilhaLida['obrigatoriasAusentes'];
  /** Data (AAAA-MM-DD) usada ao gerar a prévia */
  geradaEm: string;
}

function mensagensDeValidacao(dados: DadosDaLinha): string[] {
  const erros = validarLoja(montarLojaNova(dados));
  return Object.values(erros).filter((m): m is string => Boolean(m));
}

/**
 * Compara a planilha lida com as lojas, checklists e chamados existentes e monta a prévia
 * (por linha: Nova, Atualizar, Erro ou Ignorada). Não grava nada.
 */
export async function gerarPrevia(
  planilha: PlanilhaLida,
  hoje: string = hojeISOLocal(),
): Promise<PreviaImportacao> {
  const lojas = await listarLojas();
  const checklists: Record<string, ItemChecklist[]> = {};
  const chamados: Record<string, Chamado[]> = {};
  for (const loja of lojas) {
    checklists[loja.id] = await obterChecklistDaLoja(loja.id);
    chamados[loja.id] = await listarChamadosDaLoja(loja.id);
  }
  const { linhas, totais } = construirPrevia({
    linhas: planilha.linhas,
    linhasVazias: planilha.linhasVazias,
    lojas,
    checklists,
    chamados,
    hoje,
    validarLoja: mensagensDeValidacao,
  });
  return {
    aba: planilha.aba,
    linhas,
    totais,
    colunasIgnoradas: planilha.colunasIgnoradas,
    colunasEmBreve: planilha.colunasEmBreve,
    obrigatoriasAusentes: planilha.obrigatoriasAusentes,
    geradaEm: hoje,
  };
}

export interface OpcoesGravacao {
  /** Número da linha do Excel → sobrescrever os campos já preenchidos diferentes (padrão: não) */
  sobrescrever?: Readonly<Record<number, boolean>>;
  /** AAAA-MM-DD usada em "atualizado_em" e nos chamados sem data */
  hoje?: string;
}

export interface FalhaLinha {
  numeroLinha: number;
  motivo: string;
}

export interface ResultadoGravacao {
  lojasCriadas: number;
  lojasAtualizadas: number;
  /** Linhas existentes em que não havia nada a gravar */
  lojasSemAlteracao: number;
  /** Linhas ignoradas na prévia (vazias ou duplicadas no arquivo) */
  ignoradas: number;
  /** Linhas com erro na prévia somadas às que falharam ao gravar */
  comErro: number;
  chamadosCriados: number;
  /** Itens criados ao gerar o checklist de uma loja que ainda não tinha */
  itensChecklistCriados: number;
  /** Itens de checklist que mudaram de situação */
  itensChecklistAtualizados: number;
  /** Falhas ao gravar (as demais linhas continuam) */
  falhas: FalhaLinha[];
}

const mensagemDe = (e: unknown): string =>
  e instanceof Error ? e.message : 'Erro desconhecido ao gravar.';

/**
 * Grava a prévia confirmada: lojas novas e atualizações (só preenche vazios; troca os campos
 * preenchidos apenas nas linhas com `sobrescrever`), checklist e chamados. Se uma linha falhar,
 * ela é relatada e as outras continuam. Gravar duas vezes a mesma prévia não duplica nada: a
 * loja é procurada de novo pela chave marca + número no momento da gravação.
 */
export async function gravarImportacao(
  previa: PreviaImportacao,
  opcoes: OpcoesGravacao = {},
): Promise<ResultadoGravacao> {
  const hoje = opcoes.hoje ?? hojeISOLocal();
  const r: ResultadoGravacao = {
    lojasCriadas: 0,
    lojasAtualizadas: 0,
    lojasSemAlteracao: 0,
    ignoradas: previa.totais.ignoradas,
    comErro: previa.totais.erros,
    chamadosCriados: 0,
    itensChecklistCriados: 0,
    itensChecklistAtualizados: 0,
    falhas: [],
  };

  for (const linha of previa.linhas) {
    if ((linha.status !== 'nova' && linha.status !== 'atualizar') || !linha.dados) continue;
    try {
      await gravarLinha(
        linha,
        linha.dados,
        opcoes.sobrescrever?.[linha.numeroLinha] === true,
        hoje,
        r,
      );
    } catch (e) {
      r.comErro++;
      r.falhas.push({ numeroLinha: linha.numeroLinha, motivo: mensagemDe(e) });
    }
  }
  return r;
}

async function gravarLinha(
  linha: LinhaPrevia,
  dados: DadosDaLinha,
  sobrescrever: boolean,
  hoje: string,
  r: ResultadoGravacao,
): Promise<void> {
  const chave = chaveDaLoja(dados.marca, dados.numero);
  const lojas = await listarLojas();
  const existente = lojas.find(
    (l) => l.marca && l.numero && chaveDaLoja(l.marca, l.numero) === chave,
  );

  let lojaId: string;
  let mudouLoja = false;
  if (existente) {
    lojaId = existente.id;
    const novo = aplicarDiferencas(existente, calcularDiferencas(existente, dados), sobrescrever);
    if (novo) {
      const { id: _id, ...resto } = novo;
      void _id;
      await atualizarLoja(existente.id, resto);
      mudouLoja = true;
    }
  } else {
    const criada = await criarLoja(montarLojaNova(dados));
    lojaId = criada.id;
    r.lojasCriadas++;
  }

  let mudouOutros: boolean;
  try {
    mudouOutros = await gravarChecklistEChamados(linha, lojaId, hoje, r);
  } catch (e) {
    // A loja já foi gravada: conta como gravada e relata a falha do checklist/chamados.
    if (existente && mudouLoja) r.lojasAtualizadas++;
    r.falhas.push({
      numeroLinha: linha.numeroLinha,
      motivo: `Loja gravada, mas o checklist ou os chamados falharam: ${mensagemDe(e)}`,
    });
    return;
  }

  if (existente) {
    if (mudouLoja || mudouOutros) r.lojasAtualizadas++;
    else r.lojasSemAlteracao++;
  }
}

/** Gera o checklist da loja (se faltar), ajusta só itens pendentes e cria chamados novos. */
async function gravarChecklistEChamados(
  linha: LinhaPrevia,
  lojaId: string,
  hoje: string,
  r: ResultadoGravacao,
): Promise<boolean> {
  let mudou = false;

  const antes = await obterChecklistDaLoja(lojaId);
  const itens = antes.length > 0 ? antes : await gerarChecklist(lojaId, hoje);
  if (antes.length === 0) {
    r.itensChecklistCriados += itens.length;
    mudou = true;
  }

  for (const plano of linha.itens) {
    const atual = itens.find((i) => i.id === plano.itemId);
    if (!atual || atual.situacao !== 'pendente' || plano.situacao === 'pendente') continue;
    await atualizarSituacaoItem(lojaId, plano.itemId, plano.situacao, hoje);
    r.itensChecklistAtualizados++;
    mudou = true;
  }

  const existentes = new Set(
    (await listarChamadosDaLoja(lojaId)).map((c) => c.numero.trim().toUpperCase()),
  );
  for (const ch of linha.chamados) {
    if (existentes.has(ch.numero)) continue;
    await criarChamado(lojaId, { numero: ch.numero, item: ch.item, data: ch.data });
    existentes.add(ch.numero);
    r.chamadosCriados++;
    mudou = true;
  }
  return mudou;
}
