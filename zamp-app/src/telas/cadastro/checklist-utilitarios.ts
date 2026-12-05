/**
 * Checklist "antes de enviar" do editor (T2b). Funções puras sobre o rascunho.
 * Referência: procedimentos.referencia.js, iaEditor (linhas 187-188 e 207).
 */

import type { Rascunho } from './rascunho-tipos.ts';

export interface ItemChecklist {
  chave: string;
  ok: boolean;
  texto: string;
}

/**
 * Conta trechos entre [colchetes] como o protótipo: nome, objetivo, categoria, pré-requisitos
 * e, de cada passo, título, descrição, valor e observação (as lacunas não entram).
 */
export function contarTrechosEmColchetes(r: Rascunho): number {
  const texto = [
    r.nome,
    r.objetivo,
    r.categoria,
    ...r.pre_requisitos,
    ...r.passos.flatMap((p) => [p.titulo, p.descricao, p.valor, p.observacao]),
  ].join(' ');
  return (texto.match(/\[[^\]]+\]/g) ?? []).length;
}

export function calcularChecklist(r: Rascunho): ItemChecklist[] {
  const semTitulo = r.passos.filter((p) => !p.titulo.trim()).length;
  const pendentes = r.passos.filter((p) => p.validacao === 'PENDENTE').length;
  const colchetes = contarTrechosEmColchetes(r);
  return [
    { chave: 'nome', ok: !!r.nome.trim(), texto: 'Nome definido' },
    { chave: 'sistema', ok: !!r.sistema, texto: 'Sistema escolhido' },
    { chave: 'objetivo', ok: !!r.objetivo.trim(), texto: 'Objetivo descrito' },
    {
      chave: 'titulos',
      ok: semTitulo === 0,
      texto: semTitulo ? `${semTitulo} passo(s) sem título` : 'Todos os passos têm título',
    },
    {
      chave: 'colchetes',
      ok: colchetes === 0,
      texto: colchetes
        ? `${colchetes} trecho(s) em [colchetes] por preencher`
        : 'Nada em [colchetes] por preencher',
    },
    {
      chave: 'pendentes',
      ok: pendentes === 0,
      texto: pendentes
        ? `${pendentes} passo(s) pendente(s) de confirmação`
        : 'Nenhum passo pendente',
    },
  ];
}

/** Rascunho "vazio" para o descartar: nome vazio e nenhum passo com título. */
export function rascunhoEstaVazio(r: Rascunho): boolean {
  return !r.nome.trim() && !r.passos.some((p) => p.titulo.trim());
}
