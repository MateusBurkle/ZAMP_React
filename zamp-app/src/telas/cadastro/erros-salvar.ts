/**
 * Apoio compartilhado do salvar (novo procedimento e edição): mensagens de sucesso, conversão dos
 * erros da validação para o formato do editor e id do campo que recebe o foco.
 */

import type { ErroValidacao, StatusTime } from '../../servicos/procedimentos-time-servico.ts';
import type { ErrosEditor } from './EditorProcedimento.tsx';

export const MENSAGEM_SUCESSO: Record<StatusTime, string> = {
  rascunho: 'Rascunho salvo',
  em_revisao: 'Enviado para revisão',
};

export const MENSAGEM_ERRO_GRAVACAO =
  'Não foi possível salvar: o navegador não permitiu gravar. Seu rascunho continua na tela.';

const MENSAGEM_PASSO_SEM_TITULO = 'Dê um título a este passo';

export function chaveErro(e: ErroValidacao): string {
  return `${e.campo}:${e.passoId ?? ''}`;
}

/** Converte os erros da validação para o formato do editor (marca todos os campos inválidos). */
export function errosParaEditor(lista: ErroValidacao[]): ErrosEditor {
  const erros: ErrosEditor = {};
  for (const e of lista) {
    if (e.campo === 'nome') erros.nome = e.mensagem;
    else if (e.campo === 'sistema') erros.sistema = e.mensagem;
    else if (e.campo === 'passo_titulo' && e.passoId) {
      erros.passos = { ...erros.passos, [e.passoId]: MENSAGEM_PASSO_SEM_TITULO };
    }
  }
  return erros;
}

/** Id do elemento que recebe o foco para o erro. */
export function idDoCampo(e: ErroValidacao): string {
  if (e.campo === 'nome') return 'ia-f-nome';
  if (e.campo === 'sistema') return 'ia-f-sistema';
  if (e.campo === 'passo_titulo' && e.passoId) return `ia-p-${e.passoId}-t`;
  return 'ia-add-passo';
}
