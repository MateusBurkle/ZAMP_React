/**
 * Serviço do Guia de uso (leitura apenas).
 *
 * Carrega as seções de src/dados/guia_uso.json. Nos textos, o negrito é marcado
 * com **…** e convertido em trechos ({ texto, negrito }), para a tela não usar HTML.
 */

import guiaData from '../dados/guia_uso.json';
import type { SecaoGuia, SecaoGuiaBruta, TextoGuia } from '../tipos/guia.ts';

/** Normaliza: sem acentos, minúsculas e sem espaços nas pontas. */
function normalizar(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/** Converte "texto **negrito** texto" em trechos. */
export function paraTrechos(marcado: string): TextoGuia {
  return marcado
    .split('**')
    .map((texto, i) => ({ texto, negrito: i % 2 === 1 }))
    .filter((t) => t.texto !== '');
}

/** Texto corrido de um conjunto de trechos, sem marcação. */
export function textoSimples(texto: TextoGuia): string {
  return texto.map((t) => t.texto).join('');
}

function converter(bruta: SecaoGuiaBruta): SecaoGuia {
  return {
    ...bruta,
    passos: bruta.passos.map(paraTrechos),
    dicas: bruta.dicas.map(paraTrechos),
  };
}

/** Lista as seções do guia, na ordem de leitura. */
export async function listarSecoesGuia(): Promise<SecaoGuia[]> {
  return Promise.resolve((guiaData as SecaoGuiaBruta[]).map(converter));
}

/** Texto pesquisável de uma seção (título, resumo, passos e dicas, sem marcação). */
function textoDaSecao(s: SecaoGuia): string {
  return normalizar(
    [s.titulo, s.resumo, ...s.passos.map(textoSimples), ...s.dicas.map(textoSimples)].join(' '),
  );
}

/**
 * Filtra as seções pelo termo (ignora acentos e caixa; termo vazio devolve todas).
 * Função pura, síncrona, usada a cada tecla na tela.
 */
export function filtrarSecoesGuia(secoes: SecaoGuia[], termo: string): SecaoGuia[] {
  const t = normalizar(termo);
  return t ? secoes.filter((s) => textoDaSecao(s).includes(t)) : secoes;
}
