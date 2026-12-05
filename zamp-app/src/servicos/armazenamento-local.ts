/**
 * Acesso ao armazenamento do navegador (localStorage) usado pelos serviços.
 * Único ponto do código que toca o localStorage dos dados de negócio: na fase de
 * back-end, os serviços deixam de usar este módulo e passam a chamar a API.
 */

/**
 * Lê e interpreta um valor JSON gravado na chave.
 * Retorna `undefined` se a chave não existir, o conteúdo estiver corrompido
 * ou o armazenamento não estiver disponível.
 */
export function lerJson(chave: string): unknown {
  try {
    const texto = window.localStorage.getItem(chave);
    if (texto === null) return undefined;
    return JSON.parse(texto) as unknown;
  } catch {
    return undefined;
  }
}

/** Apaga a chave. Retorna `false` se o armazenamento não estiver disponível. */
export function removerJson(chave: string): boolean {
  try {
    window.localStorage.removeItem(chave);
    return true;
  } catch {
    return false;
  }
}

/** Grava o valor como JSON. Retorna `false` se o navegador recusar a gravação. */
export function gravarJson(chave: string, valor: unknown): boolean {
  try {
    window.localStorage.setItem(chave, JSON.stringify(valor));
    return true;
  } catch {
    return false;
  }
}
